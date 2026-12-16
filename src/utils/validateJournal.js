export function validateJournal(form) {
  const errors = {};

  if (!form.symbol || !form.symbol.trim()) {
    errors.symbol = "Symbol is required";
  }

  if (!form.feeling) {
    errors.feeling = "Choose how you felt";
  }

  if (!form.reason || form.reason.trim().length < 10) {
    errors.reason = "Write at least one full sentence";
  }

  return errors;
}
