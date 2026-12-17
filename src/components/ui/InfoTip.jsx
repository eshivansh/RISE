import { useEffect, useRef, useState } from "react";

const WIDTH = 240;

// Fixed positioning keeps the bubble out of any card that clips its overflow.
export default function InfoTip({ text }) {
  const ref = useRef(null);
  const [pos, setPos] = useState(null);
  const open = pos !== null;

  function place() {
    const box = ref.current.getBoundingClientRect();
    const left = Math.min(Math.max(8, box.left + box.width / 2 - WIDTH / 2), window.innerWidth - WIDTH - 8);
    const below = box.top < 120;
    setPos({ left, top: below ? box.bottom + 8 : box.top - 8, below });
  }

  useEffect(() => {
    if (!open) return undefined;
    window.addEventListener("scroll", place);
    return () => window.removeEventListener("scroll", place);
  }, [open]);

  return (
    <span
      ref={ref}
      className="info-tip"
      tabIndex={0}
      role="note"
      aria-label={text}
      onMouseEnter={place}
      onMouseLeave={() => setPos(null)}
      onFocus={place}
      onBlur={() => setPos(null)}
    >
      <i className="bi bi-info" aria-hidden="true"></i>
      {pos && (
        <span
          className={pos.below ? "info-tip-text is-below" : "info-tip-text"}
          style={{ left: pos.left, top: pos.top, width: WIDTH }}
          aria-hidden="true"
        >
          {text}
        </span>
      )}
    </span>
  );
}
