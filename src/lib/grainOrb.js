/**
 * File: src/lib/grainOrb.js
 * WebGL "grain orb": one fragment shader draws a soft sphere of drifting colour (14 blurred colour
 * blobs mixed in OKLab, domain-warped noise, a sphere lens, slow swirl, film grain and a sheen).
 * createGrainOrb(canvas, { palette }) starts it on a <canvas> and returns { setState, destroy }.
 * palette: six hex colours. States: "idle" (slow breathing) and "thinking" (slow spin, orbiting shimmer).
 * Pauses when off screen or the tab is hidden; draws one still frame for reduced motion.
 * Used by: components/ui/Orb.jsx
 */

export function createGrainOrb(canvas, options) {
  var palette = options.palette;
  var stage = canvas.parentElement || canvas;
  var motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function reducedMotion() { return !!(motionQuery && motionQuery.matches); }

  var gl = null;
  try {
    var opts = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power", preserveDrawingBuffer: false };
    gl = canvas.getContext("webgl", opts) || canvas.getContext("experimental-webgl", opts);
  } catch {
    gl = null;
  }
  if (!gl) return null;

  var PALETTE = palette;
  // (x, y, sigma along, sigma across, angle, slot), texture units, y down.
  var LAYOUT = [
    [0.412, 0.162, 0.18, 0.119, -0.14, 3],
    [0.627, 0.099, 0.226, 0.182, -0.5, 1],
    [0.821, 0.111, 0.226, 0.161, 0.02, 3],
    [0.114, 0.32, 0.187, 0.168, 1.21, 0],
    [0.321, 0.435, 0.176, 0.11, -0.37, 2],
    [0.643, 0.343, 0.237, 0.177, 1.22, 4],
    [0.867, 0.432, 0.209, 0.168, 0.68, 5],
    [0.173, 0.666, 0.217, 0.144, -0.1, 2],
    [0.362, 0.624, 0.186, 0.125, -1.1, 3],
    [0.646, 0.572, 0.218, 0.147, -0.35, 0],
    [0.882, 0.598, 0.226, 0.186, -0.31, 1],
    [0.171, 0.823, 0.226, 0.17, 0.6, 0],
    [0.397, 0.919, 0.213, 0.128, 1.38, 4],
    [0.592, 0.922, 0.221, 0.139, -0.97, 5]
  ];
  // The app sharpens blobs by 5 and then blurs the image by 0.042 of its side;
  // without the blur pass a lower sharpness gives the same soft blends.
  var SHARPNESS = 3.4;

  function toOklab(hex) {
    function lin(c) { return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
    var r = lin(parseInt(hex.slice(1, 3), 16) / 255);
    var g = lin(parseInt(hex.slice(3, 5), 16) / 255);
    var b = lin(parseInt(hex.slice(5, 7), 16) / 255);
    var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    var m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    var s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
      0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    ];
  }
  function f(x) { var s = (+x).toFixed(5); return s.indexOf('.') < 0 ? s + '.0' : s; }

  var labs = PALETTE.map(toOklab);
  var blobCode = LAYOUT.map(function (b) {
    var c = Math.cos(b[4]), s = Math.sin(b[4]);
    var lab = labs[b[5]];
    return '  BLOB(' + [f(b[0]), f(b[1]), f(c), f(s), f(SHARPNESS / (2 * b[2] * b[2])), f(SHARPNESS / (2 * b[3] * b[3])),
      'vec3(' + f(lab[0]) + ',' + f(lab[1]) + ',' + f(lab[2]) + ')'].join(', ') + ');';
  }).join('\n');

  // ---------------------------------------------------------------------------
  // Shaders
  // ---------------------------------------------------------------------------
  var highp = (function () {
    var fmt = gl.getShaderPrecisionFormat && gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    return !!(fmt && fmt.precision > 0);
  })();

  var VERT = 'attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.0,1.0);}';

  var FRAG = [
    highp ? 'precision highp float;' : 'precision mediump float;',
    'uniform vec2 uRes;',
    'uniform vec4 uClock;',   // warp time, grain seed, opacity, grain cell (px)
    'uniform vec4 uAudio;',   // level, energy, highlight, history phase (0..1 of a bin)
    'uniform vec4 uTilt;',    // tilt (x, y), oval (cos, sin)
    'uniform vec4 uRings;',   // breathing (0,1), (0,2), ring mode (0,5), swirl angle (rad)
    'uniform vec4 uOnset;',   // age 1 (s), amplitude 1, age 2, amplitude 2
    'uniform vec4 uSrcA;',    // source 1 xy, source 2 xy (disc units, y down)
    'uniform vec4 uSrcB;',    // source 3 xy, poke xy
    'uniform vec4 uSrcPh;',   // phases of sources 1-3, poke age (s)
    'uniform vec4 uMisc;',    // swirl speed (rad/s), palette offset x, y, poke amplitude
    'uniform vec4 uState;',   // disc scale, rim pulse, spin angle (rad), sheen gain
    'uniform vec4 uState2;',  // lean (x, y), shimmer amount, shimmer angle (rad)
    'uniform float uWaveGain;', // ring waves on/off with the presence of sound
    'uniform sampler2D uHist;', // r: mid-band drive, a: high-band drive; newest at u = 0
    'uniform float uTime;',

    'const float WAVE_C = 0.75;',   // wave speed, orb radii per second
    'const float HIST_SPAN = 1.6;',
    'const float DAMP = 3.0;',      // wave damping per second

    'vec2 hash2(vec2 p){',
    '  vec3 q = fract(vec3(p.x, p.y, p.x + p.y) * vec3(0.1347, 0.2193, 0.1813));',
    '  q += dot(q, q.zxy + 19.27);',
    '  return fract(vec2(q.x * q.y, q.y * q.z) * 47.31) * 2.0 - 1.0;',
    '}',
    'float gnoise(vec2 p){',
    '  vec2 i = floor(p); vec2 f = p - i;',
    '  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);',
    '  float a = dot(hash2(i), f);',
    '  float b = dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));',
    '  float c = dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));',
    '  float d = dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));',
    '  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);',
    '}',
    'const mat2 OCTAVE = mat2(1.6, 1.2, -1.2, 1.6);',
    'float fbm(vec2 p){ return 0.5 * gnoise(p) + 0.25 * gnoise(OCTAVE * p); }',
    'vec2 warp(vec2 p, float t){',
    '  vec2 q = vec2(fbm(p + t * vec2(0.11, 0.07)),',
    '                fbm(p + vec2(5.2, 1.3) + t * vec2(-0.09, 0.12)));',
    '  return vec2(fbm(p + 1.6 * q + vec2(1.7, 9.2) + t * vec2(0.13, -0.05)),',
    '              fbm(p + 1.6 * q + vec2(8.3, 2.8) + t * vec2(-0.06, -0.11)));',
    '}',
    'float grainHash(vec2 c, float seed){',
    '  vec3 q = fract(vec3(c, seed) * vec3(0.1031, 0.1030, 0.0973));',
    '  q += dot(q, q.yzx + 33.33);',
    '  return fract((q.x + q.y) * q.z);',
    '}',
    'float grain(vec2 frag, float cell, float seed){',
    '  vec2 c = frag / cell;',
    '  if (cell <= 1.0) return grainHash(floor(c), seed);',
    '  vec2 i = floor(c - 0.5); vec2 f = c - 0.5 - i;',
    '  return mix(mix(grainHash(i, seed), grainHash(i + vec2(1.0, 0.0), seed), f.x),',
    '             mix(grainHash(i + vec2(0.0, 1.0), seed), grainHash(i + vec2(1.0, 1.0), seed), f.x), f.y);',
    '}',
    'vec2 mirrored(vec2 uv){ return 1.0 - abs(1.0 - mod(uv, 2.0)); }',

    // The drive that left a source `delay` seconds ago: r = mid band, a = high band.
    'vec2 hist(float delay){',
    '  float u = (delay / HIST_SPAN) + uAudio.w / 64.0;',
    '  if (u >= 1.0) return vec2(0.0);',
    '  vec4 h = texture2D(uHist, vec2(u * (63.0 / 64.0) + 0.5 / 64.0, 0.5));',
    '  return vec2(h.r, h.a);',
    '}',

    // A ring wave from point s: adds slope (xy) and curvature (z). `band`
    // picks the drive: (1, 0) mid, (0, 1) high.
    'void ringWave(inout vec3 surf, vec2 p, vec2 s, float amp, float omega, float phase, vec2 band){',
    '  vec2 d = p - s; float dist = length(d) + 1e-4;',
    '  float delay = dist / WAVE_C;',
    '  float a = amp * dot(hist(delay), band) * exp(-DAMP * delay) * smoothstep(0.0, 0.06, dist);',
    '  float k = omega / WAVE_C;',
    '  float ph = k * dist - omega * uTime + phase;',
    '  surf.xy += a * k * cos(ph) * d / dist;',
    '  surf.z += -a * k * k * sin(ph);',
    '}',

    '#define BLOB(bx, by, c, s, ka, kb, lab) { vec2 dd = uv - vec2(bx, by); float u_ = dd.x * c + dd.y * s; float v_ = -dd.x * s + dd.y * c; float w_ = exp(-(u_ * u_ * ka + v_ * v_ * kb)) + 1e-6; acc += w_ * lab; tot += w_; }',
    'vec3 toSrgb(vec3 c){',
    '  c = clamp(c, 0.0, 1.0);',
    '  vec3 lo = c * 12.92; vec3 hi = 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055;',
    '  return mix(lo, hi, step(vec3(0.0031308), c));',
    '}',
    'vec3 field(vec2 uv){',
    '  vec3 acc = vec3(0.0); float tot = 0.0;',
    blobCode,
    '  vec3 lab = acc / tot;',
    '  float l_ = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;',
    '  float m_ = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;',
    '  float s_ = lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z;',
    '  l_ = l_ * l_ * l_; m_ = m_ * m_ * m_; s_ = s_ * s_ * s_;',
    '  return toSrgb(vec3(',
    '     4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,',
    '    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,',
    '    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.7076147010 * s_));',
    '}',

    'void main(){',
    '  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);', // y down, as in the app
    '  float halfSide = 0.5 * min(uRes.x, uRes.y);',
    '  float radiusPx = halfSide * 0.95 * uState.x;',
    '  vec2 p = (frag - 0.5 * uRes) / radiusPx;',
    '  float r2 = dot(p, p); float r = sqrt(r2);',
    '  float outer = 1.028;',
    '  float ring = clamp((outer - r) * radiusPx + 0.5, 0.0, 1.0) * clamp((r - 1.0) * radiusPx + 0.5, 0.0, 1.0);',
    '  float coverage = clamp((1.0 - r) * radiusPx + 0.5, 0.0, 1.0);',
    '  float outlineA = 0.043 * uAudio.z;',
    '  if (coverage <= 0.0) { gl_FragColor = vec4(0.0, 0.0, 0.0, outlineA * ring) * uClock.z; return; }',

    '  float level = uAudio.x; float energy = uAudio.y;',

    // 1. Sphere lens, leaning towards the pointer (the bulge follows it).
    '  float depth = sqrt(max(1.0 - r2, 0.0));',
    '  vec2 q = (p - uState2.xy * 0.22 * depth) * 1.1 / (depth + 1.0);',
    // 2. Domain-warped fBm.
    '  q += 0.75 * warp(q * 0.7, uClock.x);',
    // 3. Rigid spin (thinking), then the differential swirl, fastest at mid radius.
    '  float cs0 = cos(uState.z); float sn0 = sin(uState.z);',
    '  q = mat2(cs0, sn0, -sn0, cs0) * q;',
    '  float sw = uRings.w * 4.0 * r * (1.0 - r);',
    '  float cs = cos(sw); float sn = sin(sw);',
    '  q = mat2(cs, sn, -sn, cs) * q;',
    '  float speed = abs(uMisc.x) * 4.0 * r2 * (1.0 - r);',

    // 4. Water surface: slope (xy) and curvature (z).
    '  vec3 surf = vec3(0.0);',
    '  if (uWaveGain > 0.001) {',
    // fine ripples: the middle (mid band, 2.3 Hz) and three sources (mid, high, mid)
    '    ringWave(surf, p, vec2(0.0), 0.085, 14.45, 0.0, vec2(1.0, 0.0));',
    '    ringWave(surf, p, uSrcA.xy, 0.045, 12.6, uSrcPh.x, vec2(1.0, 0.0));',
    '    ringWave(surf, p, uSrcA.zw, 0.040, 21.0, uSrcPh.y, vec2(0.0, 1.0));',
    '    ringWave(surf, p, uSrcB.xy, 0.035, 10.7, uSrcPh.z, vec2(1.0, 0.0));',
    // a broad ring raised at 0.32 R by each onset, running outwards
    '    for (int i = 0; i < 2; i++) {',
    '      float age = i == 0 ? uOnset.x : uOnset.z;',
    '      float amp = i == 0 ? uOnset.y : uOnset.w;',
    '      float rr = 0.32 + 0.63 * age;',
    '      float dr = r - rr;',
    '      float g = amp * exp(-dr * dr / 0.0128) * exp(-2.2 * age) * (1.0 - smoothstep(0.75, 1.0, r));',
    '      surf.xy += g * (-dr / 0.0064) * p / (r + 1e-4);',
    '      surf.z += g * (dr * dr / 0.0064 - 1.0) / 0.0064 * 0.02;',
    '    }',
    '    surf *= uWaveGain;',
    '  }',
    // a ripple from a click or tap
    '  if (uMisc.w > 0.0) {',
    '    vec2 d = p - uSrcB.zw; float dist = length(d) + 1e-4;',
    '    float age = uSrcPh.w; float front = WAVE_C * age;',
    '    float env = uMisc.w * exp(-(dist - front) * (dist - front) / 0.02) * exp(-1.6 * age);',
    '    float ph = 19.0 * (dist - front);',
    '    surf.xy += env * 19.0 * cos(ph) * d / dist;',
    '    surf.z += -env * 361.0 * sin(ph);',
    '  }',
    // sloshing modes of the dish (broad motion)
    '  surf.xy += uTilt.xy * (1.0 - 0.35 * r2) - 0.7 * dot(uTilt.xy, p) * p;',
    '  surf.xy += 2.0 * vec2(uTilt.z * p.x + uTilt.w * p.y, -uTilt.z * p.y + uTilt.w * p.x);',
    '  vec2 radial = p / (r + 1e-4);',
    '  surf.xy += radial * (-3.14159 * uRings.x * sin(3.14159 * r) - 6.28318 * uRings.y * sin(6.28318 * r));',
    '  surf.xy += radial * (-15.708 * uRings.z * sin(15.708 * r)) * smoothstep(0.2, 0.6, r);',
    '  surf.z += -9.87 * uRings.x * cos(3.14159 * r) - 39.5 * uRings.y * cos(6.28318 * r);',
    // the middle, which the lens magnifies, is calmer
    '  surf *= mix(0.4, 1.0, smoothstep(0.0, 0.4, r));',
    '  q -= surf.xy * 0.13;',

    // 5. Colour field, mirrored outside the unit square as the app samples its texture.
    '  vec3 col = field(mirrored(q * 0.5 + 0.5 + uMisc.yz));',

    // 6. Static grain (multiply, centred on 1), then grading.
    '  vec3 g = vec3(grain(frag, uClock.w, uClock.y));',
    '  vec3 gc = vec3(grain(frag, uClock.w, uClock.y + 1013.0), grain(frag, uClock.w, uClock.y + 2027.0), grain(frag, uClock.w, uClock.y + 3041.0));',
    '  g = mix(g, gc, 0.6);',
    '  col *= 1.0 + 0.19 * (g - 0.5);',
    '  col = (col - 0.5) * 1.2 + 0.5;',
    '  col *= 0.9659;',                       // exposure -0.05 stops
    '  col *= vec3(1.0105, 0.986, 0.965);',   // warmth 0.035
    '  col *= 1.0 - 0.04 * smoothstep(0.75, 1.0, r);',

    // Light: soft shading of slopes from the upper left, caustics on crests,
    // the sheen (change in a soft window's reflection on the dome), a pulsing
    // rim, an orbiting shimmer and a faint fixed rim light.
    '  vec3 tint = vec3(0.98, 0.95, 1.0);',
    '  vec3 n = normalize(vec3(-surf.xy * 0.6, 1.0));',
    '  const vec3 L = vec3(-0.3714, -0.5571, 0.7428);',
    '  col *= 1.0 + 0.12 * (dot(n, L) - L.z);',
    '  float caustic = 0.006 * surf.z;',
    '  col *= 1.0 + 0.35 * min(caustic, 0.0);',
    '  vec3 ns = normalize(vec3(p * 0.8, depth + 0.3));',
    '  vec3 nw = normalize(ns + vec3(-surf.xy * 0.45, 0.0));',
    '  const vec3 W = vec3(-0.5145, -0.6860, 0.5145);',
    '  float still = smoothstep(0.55, 1.0, 2.0 * ns.z * dot(ns, W) - W.z);',
    '  float moved = smoothstep(0.55, 1.0, 2.0 * nw.z * dot(nw, W) - W.z);',
    '  float sheen = max(moved - still, 0.0) * smoothstep(0.15, 0.6, r);',
    '  float light = max(caustic, 0.0) + sheen * 0.8 * uState.w + smoothstep(0.3, 1.2, speed) * 0.12;',
    '  float rimBand = smoothstep(0.78, 1.0, r);',
    '  light += 0.06 * rimBand * max(dot(radial, vec2(-0.55, -0.83)), 0.0);',
    '  light += uState.y * rimBand;',
    '  if (uState2.z > 0.001) {',
    '    float da = atan(p.y, p.x) - uState2.w;',
    '    da = mod(da + 3.14159, 6.28318) - 3.14159;',
    '    light += uState2.z * exp(-da * da / 0.35) * smoothstep(0.45, 1.0, r);',
    '  }',
    '  col = mix(col, tint, clamp(light, 0.0, 0.7));',
    '  float lift = energy * 0.55 * (0.45 + 0.55 * smoothstep(0.2, 0.85, r));',
    '  col += clamp(lift, 0.0, 0.6) * vec3(0.30, 0.22, 0.14);',
    '  col = clamp(col, 0.0, 1.0);',

    // 7. Rim and outline (premultiplied).
    '  float a = coverage * uClock.z;',
    '  gl_FragColor = vec4(col * a, a) + vec4(0.0, 0.0, 0.0, outlineA * ring * uClock.z) * (1.0 - a);',
    '}'
  ].join('\n');

  function compile(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      if (window.console) console.warn('Orb shader:', gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  }
  var vs = compile(gl.VERTEX_SHADER, VERT);
  var fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;
  var prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.bindAttribLocation(prog, 0, 'aPos');
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  var U = {};
  ['uRes', 'uClock', 'uAudio', 'uTilt', 'uRings', 'uOnset', 'uSrcA', 'uSrcB', 'uSrcPh', 'uMisc', 'uState', 'uState2', 'uWaveGain', 'uHist', 'uTime'].forEach(function (k) {
    U[k] = gl.getUniformLocation(prog, k);
  });

  // Drive history: 64 bins of 25 ms (1.6 s), newest first; luminance = mid, alpha = high.
  var HIST_N = 64, HIST_DT = 0.025;
  var histData = new Uint8Array(HIST_N * 2);
  var histTex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, histTex);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE_ALPHA, HIST_N, 1, 0, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, histData);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(U.uHist, 0);

  var seed = (Math.random() * 1e6) | 0;
  function rng() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function ease(v, target, dt, tau) { return v + (target - v) * (1 - Math.exp(-dt / tau)); }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  function Osc(hz, zeta) { this.w = 2 * Math.PI * hz; this.z = zeta; this.x = 0; this.v = 0; }
  // Semi-implicit Euler is only stable for small w*dt: at 20 fps (dt 0.05 s) the
  // 4.2 Hz ring mode diverged, the orb filled with noise and never recovered.
  // Sub-steps keep w*h <= 0.5 at any frame rate; a non-finite value resets.
  Osc.prototype.step = function (dt, force) {
    var n = Math.max(1, Math.ceil(dt * this.w / 0.5));
    var h = dt / n;
    for (var i = 0; i < n; i++) {
      this.v += (force - this.w * this.w * this.x - 2 * this.z * this.w * this.v) * h;
      this.x += this.v * h;
    }
    if (!isFinite(this.x) || !isFinite(this.v) || Math.abs(this.x) > 10) { this.x = 0; this.v = 0; }
  };

  // Per-state targets; the live values ease towards them (tau 0.45 s).
  //  drift: warp speed factor   breath: lens breathing   rim: pulsing rim
  //  spin: rigid rotation       shimmer: orbiting light  lean: towards pointer
  //  sheen: sheen gain          ripple: ring waves       zeta: mode damping
  var STATES = {
    idle:      { drift: 1.0,  breath: 1.0, rim: 0.0, spin: 0.0, shimmer: 0.0, lean: 0.0, sheen: 1.0, ripple: 0.0, zeta: 0.5 },
    listening: { drift: 1.15, breath: 0.4, rim: 1.0, spin: 0.0, shimmer: 0.0, lean: 1.0, sheen: 1.0, ripple: 1.0, zeta: 0.6 },
    thinking:  { drift: 0.5,  breath: 0.3, rim: 0.0, spin: 1.0, shimmer: 1.0, lean: 0.0, sheen: 0.6, ripple: 0.0, zeta: 0.7 },
    speaking:  { drift: 1.0,  breath: 0.15, rim: 0.0, spin: 0.0, shimmer: 0.0, lean: 0.25, sheen: 1.0, ripple: 1.0, zeta: 0.9 },
    done:      { drift: 0.8,  breath: 1.6, rim: 0.35, spin: 0.0, shimmer: 0.0, lean: 0.0, sheen: 1.0, ripple: 0.0, zeta: 0.8 }
  };
  var stateName = 'idle';
  var P = {};
  Object.keys(STATES.idle).forEach(function (k) { P[k] = STATES.idle[k]; });

  var m = {
    time: 0, warp: (rng() * 1000) * 0.37, opacity: 0,
    level: 0, energy: 0, highlight: 0, hovering: false, presence: 0,
    tiltX: new Osc(1.1, 0.5), tiltY: new Osc(1.15, 0.5),
    ovalC: new Osc(1.6, 0.5), ovalS: new Osc(1.65, 0.5),
    breathe: new Osc(1.9, 0.5), breathe2: new Osc(2.6, 0.5), ringMode: new Osc(4.2, 0.5),
    swirl: new Osc(0.6, 0.7),
    onsets: [{ age: 9, amp: 0 }, { age: 9, amp: 0 }],
    poke: { x: 0, y: 0, age: 9, amp: 0 },
    src: [], srcPh: [rng() * 6.28, rng() * 6.28, rng() * 6.28],
    histPhase: 0,
    shiftX: 0, shiftY: 0, shiftTX: 0, shiftTY: 0,
    grainSeed: (rng() * 997) | 0,
    np: [rng() * 9, rng() * 9, rng() * 9, rng() * 9, rng() * 9, rng() * 9],
    spin: 0, shimmerAngle: -2.2, kick: 0, leanX: 0, leanY: 0,
    disc: 1, rimPulse: 0, sheenGain: 1, waveGain: 0,
    low: 0, mid: 0, high: 0
  };
  function placeSource(i) {
    var rad = 0.25 + 0.45 * rng(), ang = rng() * Math.PI * 2;
    m.src[i] = [rad * Math.cos(ang), rad * Math.sin(ang)];
  }
  placeSource(0); placeSource(1); placeSource(2);

  var source = null;        // fn(dt) -> {level, low, mid, high, onset} while speaking/listening
  var pointer = { x: 0, y: 0, vx: 0, vy: 0, inside: false, near: false, lastT: 0, activity: 0 };

  function noiseForce(i, t) {
    var a = m.np[i];
    return Math.sin(t * 1.7 + a) * 0.6 + Math.sin(t * 2.9 + a * 1.3) * 0.4;
  }

  function onset(strength) {
    var o = m.onsets[1];
    m.onsets[1] = m.onsets[0];
    m.onsets[0] = o;
    o.age = 0; o.amp = 0.11 * strength;
    m.kick = Math.max(m.kick, 0.018 * strength); // a short swell of the lens
    m.breathe.v += 0.16 * strength;
    var dir = rng() < 0.5 ? -1 : 1;
    m.swirl.v += dir * (0.3 + 0.3 * rng()) * strength;
    placeSource((rng() * 3) | 0);
  }

  // Input features for this frame, by state.
  var room = 0;
  function features(dt) {
    if ((stateName === 'speaking' || stateName === 'listening') && source) {
      var fx = source(dt);
      if (fx) return fx;
    }
    if (stateName === 'listening') {
      // No microphone: the room's quiet murmur plus the pointer's activity.
      room += dt;
      var murmur = 0.06 + 0.04 * Math.max(0, Math.sin(room * 1.3) * Math.sin(room * 3.1 + 1));
      var lv = clamp01(murmur + pointer.activity);
      return { level: lv, low: lv, mid: lv * 0.8, high: lv * 0.5, onset: false };
    }
    return null;
  }

  var IDLE_DRIFT = 2.6, AUDIO_DRIFT = 3.25, HOVER_DRIFT = 1.35;
  var histAcc = 0;
  var lastOnsetT = -9;
  function advance(dt) {
    m.time += dt;
    var t = m.time;
    m.opacity = Math.min(1, m.opacity + dt * 2.5);

    // Cross-fade the state parameters.
    var target = STATES[stateName] || STATES.idle;
    for (var k in target) P[k] = ease(P[k], target[k], dt, 0.45);

    var fx = features(dt);
    var lvT = fx ? clamp01(fx.level) : 0;
    var speakingNow = stateName === 'speaking';
    m.level = ease(m.level, lvT, dt, lvT > m.level ? 0.03 : (speakingNow ? 0.1 : 0.22));
    m.low = ease(m.low, fx ? clamp01(fx.low) : 0, dt, 0.08);
    m.mid = ease(m.mid, fx ? clamp01(fx.mid) : 0, dt, 0.05);
    m.high = ease(m.high, fx ? clamp01(fx.high) : 0, dt, 0.05);
    m.energy = ease(m.energy, m.level, dt, m.level > m.energy ? 0.45 : 4.0);
    m.highlight = ease(m.highlight, m.hovering ? 1 : 0, dt, 0.15);
    // Ring waves follow the presence of sound; in pauses they settle in ~0.25 s.
    m.presence = ease(m.presence, m.level > 0.08 ? 1 : 0, dt, m.level > 0.08 ? 0.03 : 0.1);
    m.waveGain = P.ripple * m.presence;

    if (fx && fx.onset && t - lastOnsetT > 0.1) {
      onset(Math.min(1, 0.4 + m.level * 0.8) * (speakingNow ? 1 : 0.6));
      lastOnsetT = t;
    }

    var hover = 1 + (HOVER_DRIFT - 1) * m.highlight;
    m.warp += dt * IDLE_DRIFT * P.drift * hover * (1 + AUDIO_DRIFT * m.level);

    // Broad motion: sloshing modes driven by the low band (and the pointer).
    var zeta = P.zeta;
    [m.tiltX, m.tiltY, m.ovalC, m.ovalS, m.breathe, m.breathe2, m.ringMode].forEach(function (o) { o.z = zeta; });
    var lowF = m.low * (speakingNow ? 1.0 : 0.6);
    m.tiltX.step(dt, lowF * 4.0 * noiseForce(0, t) + pointer.vx * 1.6);
    m.tiltY.step(dt, lowF * 4.0 * noiseForce(1, t) + pointer.vy * 1.6);
    m.ovalC.step(dt, lowF * 6.0 * noiseForce(2, t));
    m.ovalS.step(dt, lowF * 6.0 * noiseForce(3, t));
    m.breathe.step(dt, lowF * 2.0 * (0.4 + noiseForce(4, t)));
    m.breathe2.step(dt, m.mid * 3.0 * noiseForce(5, t));
    m.ringMode.step(dt, m.high * 8.0 * Math.sin(t * 26.4));
    var tang = pointer.inside ? (pointer.x * pointer.vy - pointer.y * pointer.vx) : 0;
    m.swirl.step(dt, tang * 1.2 + m.level * 1.5 * noiseForce(2, t * 0.5));
    pointer.vx *= Math.exp(-dt / 0.08);
    pointer.vy *= Math.exp(-dt / 0.08);
    pointer.activity *= Math.exp(-dt / 0.35);

    // State signatures.
    m.kick *= Math.exp(-dt / 0.14);
    m.disc = 1 + P.breath * 0.009 * Math.sin(t * 2 * Math.PI * 0.21) + m.kick;
    m.energy = Math.max(m.energy, P.breath * 0.05 * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 0.21 - 0.6)));
    m.rimPulse = P.rim * (0.08 + 0.06 * Math.sin(t * 2 * Math.PI * 1.1)) * (0.7 + 0.8 * m.level);
    m.spin += dt * 0.32 * P.spin;
    m.shimmerAngle += dt * 1.25;
    var leanTX = (pointer.near ? Math.max(-1.2, Math.min(1.2, pointer.x)) : 0) * P.lean;
    var leanTY = (pointer.near ? Math.max(-1.2, Math.min(1.2, pointer.y)) : 0) * P.lean;
    m.leanX = ease(m.leanX, leanTX, dt, 0.35);
    m.leanY = ease(m.leanY, leanTY, dt, 0.35);
    m.sheenGain = P.sheen * (speakingNow ? 0.7 + 1.1 * m.high : 1);

    for (var i = 0; i < 2; i++) m.onsets[i].age += dt;
    m.poke.age += dt;
    if (m.poke.age > 3) m.poke.amp = 0;

    // Drive history: push a bin every 25 ms (mid -> luminance, high -> alpha).
    histAcc += dt;
    while (histAcc >= HIST_DT) {
      histAcc -= HIST_DT;
      histData.copyWithin(2, 0, HIST_N * 2 - 2);
      var gate = P.ripple * m.presence;
      histData[0] = Math.round(clamp01(Math.max(m.mid, m.level * 0.6) * gate) * 255);
      histData[1] = Math.round(clamp01(m.high * gate) * 255);
    }
    m.histPhase = histAcc / HIST_DT;

    m.shiftX = ease(m.shiftX, m.shiftTX, dt, 0.9);
    m.shiftY = ease(m.shiftY, m.shiftTY, dt, 0.9);
  }

  var quality = window.innerWidth < 600 ? 1.0 : 1.25;
  var cssToCanvas = 1;
  function resize() {
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, quality);
    var px = Math.max(64, Math.min(1024, Math.round(rect.width * dpr)));
    if (canvas.width !== px || canvas.height !== px) {
      canvas.width = px;
      canvas.height = px;
      gl.viewport(0, 0, px, px);
    }
    cssToCanvas = rect.width > 0 ? px / rect.width : 1;
  }

  function draw() {
    resize();
    gl.bindTexture(gl.TEXTURE_2D, histTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, HIST_N, 1, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, histData);
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform4f(U.uClock, m.warp, m.grainSeed, m.opacity, Math.max(1, cssToCanvas));
    gl.uniform4f(U.uAudio, m.level, m.energy, m.highlight, m.histPhase);
    gl.uniform4f(U.uTilt, m.tiltX.x, m.tiltY.x, m.ovalC.x, m.ovalS.x);
    gl.uniform4f(U.uRings, m.breathe.x, m.breathe2.x, m.ringMode.x, m.swirl.x);
    gl.uniform4f(U.uOnset, m.onsets[0].age, m.onsets[0].amp, m.onsets[1].age, m.onsets[1].amp);
    gl.uniform4f(U.uSrcA, m.src[0][0], m.src[0][1], m.src[1][0], m.src[1][1]);
    gl.uniform4f(U.uSrcB, m.src[2][0], m.src[2][1], m.poke.x, m.poke.y);
    gl.uniform4f(U.uSrcPh, m.srcPh[0], m.srcPh[1], m.srcPh[2], m.poke.age);
    gl.uniform4f(U.uMisc, m.swirl.v, m.shiftX, m.shiftY, m.poke.amp);
    gl.uniform4f(U.uState, m.disc, m.rimPulse, m.spin, m.sheenGain);
    gl.uniform4f(U.uState2, m.leanX, m.leanY, P.shimmer * 0.32, m.shimmerAngle);
    gl.uniform1f(U.uWaveGain, m.waveGain);
    gl.uniform1f(U.uTime, m.time % 1000);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  var state = { running: false, visible: true, paused: false, raf: 0, last: 0, slow: 0, frames: 0, cpu: 0 };

  function frame(now) {
    state.raf = 0;
    if (!state.running) return;
    var dt = state.last ? Math.min(1 / 20, (now - state.last) / 1000) : 1 / 60;
    state.last = now;
    var t0 = performance.now();
    advance(dt);
    draw();
    state.cpu = state.cpu * 0.95 + (performance.now() - t0) * 0.05;
    state.frames++;
    if (dt > 1 / 40 && state.frames > 60) state.slow++;
    if (state.slow > 24 && quality > 0.75) { quality = Math.max(0.75, quality * 0.8); state.slow = 0; }
    state.raf = requestAnimationFrame(frame);
  }

  function shouldRun() {
    return state.visible && !state.paused && !document.hidden && !reducedMotion();
  }
  function update() {
    var run = shouldRun();
    if (run && !state.running) {
      state.running = true;
      state.last = 0;
      state.raf = requestAnimationFrame(frame);
    } else if (!run && state.running) {
      state.running = false;
      if (state.raf) cancelAnimationFrame(state.raf);
      state.raf = 0;
    }
  }
  function stillFrame() {
    // A fixed frame: the state's parameters applied at once, no motion.
    var target = STATES[stateName] || STATES.idle;
    for (var k in target) P[k] = target[k];
    m.opacity = 1;
    m.energy = Math.max(m.energy, stateName === 'speaking' ? 0.35 : 0.2);
    m.disc = 1; m.rimPulse = P.rim * 0.1; m.sheenGain = P.sheen;
    draw();
  }

  var observer = null;
  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(function (entries) {
      state.visible = entries[entries.length - 1].isIntersecting;
      update();
    }, { rootMargin: "64px" });
    observer.observe(canvas);
  }
  function onMotion() { update(); if (!state.running) stillFrame(); }
  document.addEventListener("visibilitychange", update);
  if (motionQuery && motionQuery.addEventListener) motionQuery.addEventListener("change", onMotion);

  // Pointer: hover speeds the drift a little; a click sends a ripple.
  function toDisc(e) {
    var r = canvas.getBoundingClientRect();
    var rad = 0.5 * Math.min(r.width, r.height) * 0.95;
    return [(e.clientX - (r.left + r.width / 2)) / rad, (e.clientY - (r.top + r.height / 2)) / rad];
  }
  function onMove(e) {
    var d = toDisc(e);
    var now = performance.now();
    var dtp = Math.max(0.008, Math.min(0.1, (now - (pointer.lastT || now - 16)) / 1000));
    var inside = d[0] * d[0] + d[1] * d[1] < 1;
    if (inside && pointer.inside) {
      pointer.vx = ease(pointer.vx, (d[0] - pointer.x) / dtp * 0.25, dtp, 0.03);
      pointer.vy = ease(pointer.vy, (d[1] - pointer.y) / dtp * 0.25, dtp, 0.03);
    }
    pointer.x = d[0]; pointer.y = d[1]; pointer.lastT = now; pointer.inside = inside; pointer.near = true;
    m.hovering = inside;
  }
  function onLeave() { m.hovering = false; pointer.inside = false; pointer.near = false; }
  function onDown(e) {
    var d = toDisc(e);
    if (d[0] * d[0] + d[1] * d[1] >= 1) return;
    m.poke.x = d[0]; m.poke.y = d[1]; m.poke.age = 0; m.poke.amp = 0.04;
    m.breathe.v += 0.05;
  }
  stage.addEventListener("pointermove", onMove, { passive: true });
  stage.addEventListener("pointerleave", onLeave);
  stage.addEventListener("pointerdown", onDown);

  m.opacity = reducedMotion() ? 1 : 0;
  stateName = options.state || "idle";
  draw();
  update();
  if (!state.running) stillFrame();

  return {
    setState: function (name) {
      if (!STATES[name]) return;
      stateName = name;
      if (!state.running) stillFrame();
    },
    destroy: function () {
      state.running = false;
      if (state.raf) cancelAnimationFrame(state.raf);
      if (observer) observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      if (motionQuery && motionQuery.removeEventListener) motionQuery.removeEventListener("change", onMotion);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      stage.removeEventListener("pointerdown", onDown);
      // Free GPU objects but keep the context: React may mount again on the same canvas (StrictMode).
      gl.deleteTexture(histTex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}
