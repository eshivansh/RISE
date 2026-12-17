import { useState } from "react";
import { useDispatch } from "react-redux";
import { useAuth } from "../../context/useAuth.js";
import { validateSignup } from "../../utils/validate.js";
import FormField from "../ui/FormField.jsx";
import SocialButtons from "./SocialButtons.jsx";
import { reset } from "../../store/portfolioSlice.js";
import { resetWatchlist } from "../../store/watchlistSlice.js";
import { resetLesson } from "../../store/lessonSlice.js";
import { clearChat } from "../../store/coachSlice.js";
import { resetBot } from "../../store/botSlice.js";
import { clearOrders } from "../../store/ordersSlice.js";
import { resetProgress } from "../../store/progressSlice.js";
import { resetSettings } from "../../store/settingsSlice.js";

export default function SignupForm({ onSwitchTab }) {
  const { signup } = useAuth();
  const dispatch = useDispatch();

  const [form, setForm] = useState({ name: "", email: "", pass: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateSignup(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    const error = await signup(form.name, form.email, form.pass);
    setLoading(false);
    if (error) {
      setErrors({ email: error });
      return;
    }

    dispatch(reset());
    dispatch(resetWatchlist());
    dispatch(resetLesson());
    dispatch(clearChat());
    dispatch(resetBot());
    dispatch(clearOrders());
    dispatch(resetProgress());
    dispatch(resetSettings());
  }

  return (
    <div>
      <h2>Create account</h2>
      <p className="sub">
        Already have one?{" "}
        <a href="#" onClick={(e) => { e.preventDefault(); onSwitchTab(); }}>
          Sign in
        </a>
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Full Name"
          icon="bi-person"
          name="name"
          type="text"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          placeholder="John Doe"
        />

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
          placeholder="Create a strong password"
        />

        <FormField
          label="Confirm Password"
          icon="bi-lock"
          name="confirm"
          type="password"
          value={form.confirm}
          onChange={handleChange}
          error={errors.confirm}
          placeholder="Repeat your password"
        />

        <button type="submit" className="submitButton" disabled={loading}>
          <span className="textButton">{loading ? "Creating account…" : "Create Account"}</span>
        </button>
      </form>

      <SocialButtons />
    </div>
  );
}
