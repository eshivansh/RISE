/**
 * File: src/components/auth/SignupForm.jsx
 * Create-account form with validation; starts the new user with fresh practice data.
 * Used by: pages/Login.jsx
 */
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
  const { loginUser } = useAuth();
  const dispatch = useDispatch();

  const [form, setForm] = useState({ name: "", email: "", pass: "", confirm: "" });
  const [errors, setErrors] = useState({});

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const found = validateSignup(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    // A new account starts with a fresh demo portfolio, watchlist, lesson, coach chat, bot, trade history, missions and risk notice.
    dispatch(reset());
    dispatch(resetWatchlist());
    dispatch(resetLesson());
    dispatch(clearChat());
    dispatch(resetBot());
    dispatch(clearOrders());
    dispatch(resetProgress());
    dispatch(resetSettings());
    loginUser({ name: form.name.trim(), email: form.email.trim(), pass: form.pass });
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

        <button type="submit" className="submitButton">
          <span className="textButton">Create Account</span>
        </button>
      </form>

      <SocialButtons />
    </div>
  );
}
