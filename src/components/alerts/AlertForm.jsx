import { useId, useState } from "react";
import { validateAlert } from "../../utils/validate.js";
import FormField from "../ui/FormField.jsx";

export default function AlertForm({ initial, currentPrice, onSave, onCancel }) {
  const directionId = useId();
  const [form, setForm] = useState({
    direction: initial ? initial.direction : "above",
    price: initial ? String(initial.price) : "",
  });
  const [errors, setErrors] = useState({});

  function handleSubmit(e) {
    e.preventDefault();
    const found = validateAlert(form, currentPrice);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    onSave({
      direction: form.direction,
      price: Number(form.price),
    });

    if (!initial) {
      setForm({ direction: "above", price: "" });
      setErrors({});
    }
  }

  return (
    <form className="alert-form" onSubmit={handleSubmit} noValidate>
      <div className="alert-form-fields">
        <div className="fGroup">
          <label htmlFor={directionId}>Condition</label>
          <select
            id={directionId}
            name="direction"
            className="alert-select"
            value={form.direction}
            onChange={(e) => setForm({ ...form, direction: e.target.value })}
          >
            <option value="above">Goes above</option>
            <option value="below">Goes below</option>
          </select>
        </div>

        <FormField
          label="Target price"
          icon="bi-currency-dollar"
          name="price"
          type="number"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          error={errors.price}
          placeholder="0.00"
        />
      </div>

      <div className="alert-form-actions">
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary">
          {initial ? "Save" : "Add alert"}
        </button>
      </div>
    </form>
  );
}
