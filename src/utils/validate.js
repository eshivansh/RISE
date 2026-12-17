export function validateLogin(form) {
  const errors = {};
  if (!form.email.trim()) errors.email = "Email is required";
  if (!form.pass) errors.pass = "Password is required";
  return errors;
}

export function validateSignup(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Full name is required";

  const email = form.email.trim();
  const at = email.indexOf("@");
  const dot = email.lastIndexOf(".");
  if (at < 1 || dot <= at + 1 || dot === email.length - 1) {
    errors.email = "Enter a valid email";
  }

  if (form.pass.length < 8) errors.pass = "At least 8 characters";
  if (form.pass !== form.confirm) errors.confirm = "Passwords do not match";
  return errors;
}

export function validateAlert(form, currentPrice) {
  const errors = {};
  const price = Number(form.price);
  if (form.price === "" || form.price === null || form.price === undefined || !Number.isFinite(price) || price <= 0) {
    errors.price = "Enter a price above 0";
    return errors;
  }
  if (form.direction === "above" && price <= currentPrice) {
    errors.price = "This alert would fire straight away";
  } else if (form.direction === "below" && price >= currentPrice) {
    errors.price = "This alert would fire straight away";
  }
  return errors;
}
