import { useEffect, useRef } from "react";
import { createGrainOrb } from "../../lib/grainOrb.js";

const PALETTES = {
  you: ["#1B1F6E", "#2F5BEA", "#8FD3FF", "#5B2A9E", "#3FA9F5", "#E3F1FF"],
  bot: ["#3A0F4A", "#C2241E", "#FFB347", "#7A1E5A", "#F0582A", "#FFE0B0"],
  coach: ["#21155A", "#6F4BD8", "#C7B6FF", "#C2449A", "#FF8FC8", "#F1E4FF"],
};

export default function Orb({ kind, size, state = "idle" }) {
  const canvasRef = useRef(null);
  const orbRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const orb = createGrainOrb(canvas, { palette: PALETTES[kind], state });
    orbRef.current = orb;
    // No WebGL: the CSS gradient under the canvas stays as the fallback.
    if (orb) canvas.parentElement.classList.add("is-live");
    return () => {
      canvas.parentElement.classList.remove("is-live");
      if (orb) orb.destroy();
      orbRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  useEffect(() => {
    if (orbRef.current) orbRef.current.setState(state);
  }, [state]);

  return (
    <span className={"orb is-" + kind} style={size ? { width: size, height: size } : undefined} aria-hidden="true">
      <canvas ref={canvasRef} className="orb-canvas" />
    </span>
  );
}
