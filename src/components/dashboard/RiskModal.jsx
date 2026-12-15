/**
 * File: src/components/dashboard/RiskModal.jsx
 * Risk notice. The first time, the learner must tick the box to continue; after that it opens read-only from "Risk info".
 * Used by: pages/Dashboard.jsx
 */
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { acceptRisk } from "../../store/settingsSlice.js";
import Modal from "../ui/Modal.jsx";

const risks = [
  "RISE is an educational demo. All money here is virtual and prices are sample data.",
  "Do not trade real money based on anything you see in this app.",
  "Stock prices can fall quickly and you can lose more than you expect.",
  "Past performance and predictions never guarantee future results.",
  "Real trading involves taxes, fees and sometimes leverage. Understand them first.",
  "Talk to a licensed financial adviser before investing real money.",
];

export default function RiskModal({ onClose }) {
  const dispatch = useDispatch();
  const acceptedOn = useSelector((state) => state.settings.riskAcceptedOn);
  const alreadyAccepted = acceptedOn !== "";
  const [agreed, setAgreed] = useState(alreadyAccepted);

  function handleContinue() {
    if (!alreadyAccepted) {
      dispatch(acceptRisk());
    }
    onClose();
  }

  // Escape closes the notice, but the first time only after the box is ticked.
  useEffect(function () {
    function onKey(e) {
      if (e.key !== "Escape" || !agreed) {
        return;
      }
      if (!alreadyAccepted) {
        dispatch(acceptRisk());
      }
      onClose();
    }
    document.addEventListener("keydown", onKey);
    return function () {
      document.removeEventListener("keydown", onKey);
    };
  }, [agreed, alreadyAccepted, dispatch, onClose]);

  let acceptedText = "";
  if (alreadyAccepted) {
    acceptedText = new Date(acceptedOn).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
  }

  return (
    <Modal title="Before you start trading">
      <ul className="risk-list">
        {risks.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ul>

      <label className={alreadyAccepted ? "risk-check is-done" : "risk-check"}>
        <input
          type="checkbox"
          checked={agreed}
          disabled={alreadyAccepted}
          onChange={(e) => setAgreed(e.target.checked)}
        />
        <span>
          I understand this is a demo and not financial advice.
          {alreadyAccepted && <span className="risk-date">Accepted on {acceptedText}.</span>}
        </span>
      </label>

      <button type="button" className="btn-continue" disabled={!agreed} onClick={handleContinue}>
        {alreadyAccepted ? "Close" : "Continue"}
      </button>
    </Modal>
  );
}
