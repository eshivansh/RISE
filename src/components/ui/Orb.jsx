/**
 * File: src/components/ui/Orb.jsx
 * A player's orb (you, bot, coach) in a galaxy palette.
 * live: draws the WebGL grain orb (lib/grainOrb.js) over the CSS orb; without WebGL the CSS orb stays.
 * Without live it is the light CSS version (rotating colour swirl, drifting blobs, grain), for small sizes.
 * Used by: home/Hero.jsx, home/Players.jsx, pages/Bot.jsx
 */
import { useEffect, useRef } from "react";
import { createGrainOrb } from "../../lib/grainOrb.js";

// Six colours per player, from deep space to starlight.
const PALETTES = {
  you: ["#1B1F6E", "#2F5BEA", "#8FD3FF", "#5B2A9E", "#3FA9F5", "#E3F1FF"],
  bot: ["#3A0F4A", "#C2241E", "#FFB347", "#7A1E5A", "#F0582A", "#FFE0B0"],
  coach: ["#21155A", "#6F4BD8", "#C7B6FF", "#C2449A", "#FF8FC8", "#F1E4FF"],
};

export default function Orb({ kind, size, label, live = false, state = "idle" }) {
  const canvasRef = useRef(null);
  const orbRef = useRef(null);

  useEffect(() => {
    if (!live || !canvasRef.current) return undefined;
    const orb = createGrainOrb(canvasRef.current, { palette: PALETTES[kind], state });
    orbRef.current = orb;
    const holder = canvasRef.current.parentElement;
    if (orb) holder.classList.add("is-live");
    return () => {
      holder.classList.remove("is-live");
      if (orb) orb.destroy();
      orbRef.current = null;
    };
    // state changes are passed in the next effect without rebuilding the orb
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, kind]);

  useEffect(() => {
    if (orbRef.current) orbRef.current.setState(state);
  }, [state]);

  return (
    <span className={"orb is-" + kind} style={size ? { width: size, height: size } : undefined} aria-hidden={label ? undefined : "true"}>
      <i></i>
      <i></i>
      <i></i>
      {live && <canvas ref={canvasRef} className="orb-canvas" />}
      {label && <span className="orb-label">{label}</span>}
    </span>
  );
}
