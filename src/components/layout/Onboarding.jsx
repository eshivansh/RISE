import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import Modal from "../ui/Modal.jsx";
import Orb from "../ui/Orb.jsx";

const STEPS = [
  { orb: "you", title: "Welcome to RISE", text: "You have $100,000 of practice money. Nothing here is real, so every mistake is a free lesson." },
  { orb: "you", title: "Make your first trade", text: "Open Trade, pick a stock, choose how many shares and press Buy. Sell later to see your profit or loss." },
  { orb: "bot", title: "Meet Nova", text: "Nova is your AI companion. It practises with its own $10,000 and tells you why it buys or sells." },
  { orb: "coach", title: "Ask, then play", text: "Ask the coach anything on the Trade page. When you feel ready, take on Nova in the Arena." },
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
    navigate("/dashboard");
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
          {last ? "Start trading" : "Next"}
        </button>
      </div>
    </Modal>
  );
}
