import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import Modal from "../ui/Modal.jsx";
import Orb from "../ui/Orb.jsx";

const STEPS = [
  { orb: "you", title: "Welcome to RISE", text: "You have $100,000 of practice money. Nothing here is real, so every mistake is a free lesson." },
  {
    orb: "you",
    title: "Four words to start",
    text: "A share is a tiny piece of a company. You buy shares hoping the price rises, and sell them later. Your portfolio is everything you own. The Learn page explains every other word.",
  },
  { orb: "you", title: "Make your first trade", text: "Open Trade, pick a stock, choose how many shares and press Buy. Sell later to see your profit or loss." },
  {
    orb: "coach",
    title: "This is your coach",
    text: "The coach lives on the Trade page. Ask it anything in plain words, or tap a ? next to a word. It explains, it never trades.",
  },
  {
    orb: "bot",
    title: "This is Nova",
    text: "Nova is your AI companion. It trades its own $10,000 with a style you pick and tells you why it made each move. Watch it to learn.",
  },
  { orb: "bot", title: "Start with the basics", text: "Next, a two-minute read of the words you will see everywhere. Then make your first trade, and later take on Nova in the Arena." },
];

export default function Onboarding() {
  const { closeTour } = useAuth();
  const navigate = useNavigate();
  const [i, setI] = useState(0);
  const step = STEPS[i];
  const last = i === STEPS.length - 1;

  useEffect(function () {
    function onKey(e) {
      if (e.key === "Escape") {
        closeTour();
      }
    }
    document.addEventListener("keydown", onKey);
    return function () {
      document.removeEventListener("keydown", onKey);
    };
  }, [closeTour]);

  function finish() {
    closeTour();
    navigate("/learn");
  }

  return (
    <Modal title={step.title} className="tour">
      <Orb key={step.orb} kind={step.orb} size="96px" />
      <p>{step.text}</p>
      <div className="tour-dots" aria-label={"Step " + (i + 1) + " of " + STEPS.length}>
        {STEPS.map((s, n) => <span key={s.title} className={n === i ? "is-active" : ""}></span>)}
      </div>
      <div className="tour-actions">
        <button type="button" className="btn btn-secondary" onClick={closeTour}>Skip</button>
        {i > 0 && <button type="button" className="btn btn-secondary" onClick={() => setI(i - 1)}>Back</button>}
        <button type="button" className="btn btn-primary" onClick={last ? finish : () => setI(i + 1)}>
          {last ? "Learn the basics" : "Next"}
        </button>
      </div>
    </Modal>
  );
}
