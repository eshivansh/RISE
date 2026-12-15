import { useCallback, useEffect, useRef, useState } from "react";
import { ToastContext } from "./ToastContext.js";

const SHOW_MS = 4000;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);
  const timers = useRef([]);

  const showToast = useCallback((text, tone = "info") => {
    const id = nextId.current++;
    setToasts((list) => [...list.slice(-2), { id, text, tone }]);
    timers.current.push(setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), SHOW_MS));
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={"toast is-" + t.tone}>
            <i className={t.tone === "loss" ? "bi bi-arrow-down-right" : t.tone === "gain" ? "bi bi-arrow-up-right" : "bi bi-info-circle"} aria-hidden="true"></i>
            {t.text}
            <button type="button" className="toast-close" aria-label="Dismiss" onClick={() => setToasts((list) => list.filter((x) => x.id !== t.id))}>
              <i className="bi bi-x" aria-hidden="true"></i>
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
