import { useState } from "react";
import { useAuth } from "../../context/useAuth.js";
import { validateLogin } from "../../utils/validate.js";
import FormField from "../ui/FormField.jsx";
import SocialButtons from "./SocialButtons.jsx";

export default function LoginForm({ onSwitchTab }) {
  const { login } = useAuth();

  const [form, setForm] = useState({ email: "", pass: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateLogin(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    const error = await login(form.email, form.pass);
    setLoading(false);
    if (error) {
      setErrors({ pass: error });
    }
  }

  return (
    <div>
      <h2>Welcome back</h2>
      <p className="sub">
        Don't have an account?{" "}
        <a href="#" onClick={(e) => { e.preventDefault(); onSwitchTab(); }}>
          Sign up free
        </a>
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Email Address"
          icon="bi-envelope"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          placeholder="you@example.com"
        />

        <FormField
          label="Password"
          icon="bi-lock"
          name="pass"
          type="password"
          value={form.pass}
          onChange={handleChange}
          error={errors.pass}
          placeholder="Enter your password"
        />

        <div className="options">
          <label className="remember">
            <input type="checkbox" /> Remember me
          </label>
          <a href="#" className="forgot" onClick={(e) => e.preventDefault()}>
            Forgot password?
          </a>
        </div>

        <button type="submit" className="submitButton" disabled={loading}>
          <span className="textButton">{loading ? "Signing in…" : "Login to RISE"}</span>
        </button>
      </form>

      <div className="demo">
        Demo login: <strong>demo@rise.com</strong> / <strong>demo1234</strong>
      </div>

      <SocialButtons />
    </div>
  );
}
