import { useState } from "react";
import FormField from "../ui/FormField.jsx";
import { validateJournal } from "../../utils/validateJournal.js";

const FEELINGS = [
  { id: "calm", label: "Calm" },
  { id: "excited", label: "Excited" },
  { id: "nervous", label: "Nervous" },
  { id: "unsure", label: "Unsure" },
];

export default function JournalForm({ initial, onSave, onCancel }) {
  const isFromOrder = Boolean(initial && initial.orderTime);

  const [form, setForm] = useState({
    symbol: (initial && initial.symbol) || "",
    side: (initial && initial.side) || "",
    orderTime: (initial && initial.orderTime) || "",
    feeling: (initial && initial.feeling) || "",
    reason: (initial && initial.reason) || "",
    lesson: (initial && initial.lesson) || "",
  });
  const [errors, setErrors] = useState({});

  function handleSymbolChange(e) {
    if (isFromOrder) {
      return;
    }
    setForm({ ...form, symbol: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validateJournal(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    onSave({
      ...form,
      symbol: form.symbol.trim().toUpperCase(),
      reason: form.reason.trim(),
      lesson: form.lesson.trim(),
    });
  }

  return (
    <form className="journal-form" onSubmit={handleSubmit} noValidate>
      <div className={isFromOrder ? "symbol-locked" : ""}>
        <FormField
          label="Symbol"
          icon="bi-graph-up"
          name="symbol"
          type="text"
          value={form.symbol}
          onChange={handleSymbolChange}
          error={errors.symbol}
          placeholder="e.g. AAPL"
        />
      </div>

      <div className="fGroup">
        <span className="journal-field-label">How did you feel?</span>
        <div className="feeling-options" role="radiogroup" aria-label="Feeling">
          {FEELINGS.map((f) => (
            <label key={f.id} className="feeling-option">
              <input
                type="radio"
                name="feeling"
                value={f.id}
                checked={form.feeling === f.id}
                onChange={(e) => setForm({ ...form, feeling: e.target.value })}
              />
              <span>{f.label}</span>
            </label>
          ))}
        </div>
        <div className={errors.feeling ? "field-error visible" : "field-error"}>
          <i className="bi bi-exclamation-circle"></i>
          <span>{errors.feeling}</span>
        </div>
      </div>

      <div className="fGroup">
        <label htmlFor="reason">Why did you make this trade?</label>
        <textarea
          id="reason"
          name="reason"
          value={form.reason}
          onChange={(e) => setForm({ ...form, reason: e.target.value })}
          placeholder="Write why you entered or exited this trade..."
        />
        <div className={errors.reason ? "field-error visible" : "field-error"}>
          <i className="bi bi-exclamation-circle"></i>
          <span>{errors.reason}</span>
        </div>
      </div>

      <div className="fGroup">
        <label htmlFor="lesson">What would you do differently?</label>
        <textarea
          id="lesson"
          name="lesson"
          value={form.lesson}
          onChange={(e) => setForm({ ...form, lesson: e.target.value })}
          placeholder="Optional takeaway for next time..."
        />
      </div>

      <div className="journal-form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          Save note
        </button>
      </div>
    </form>
  );
}
