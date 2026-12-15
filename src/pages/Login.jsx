/**
 * File: src/pages/Login.jsx
 * Sign in / create account page.
 * Used by: App.jsx
 */
import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import "../styles/login.css";
import AuthInfoPanel from "../components/auth/AuthInfoPanel.jsx";
import LoginForm from "../components/auth/LoginForm.jsx";
import SignupForm from "../components/auth/SignupForm.jsx";
import Logo from "../components/ui/Logo.jsx";

export default function Login() {
  const { user } = useAuth();
  const location = useLocation();
  const [tab, setTab] = useState("login");

  // Signed in (or just logged in): go to the page the user wanted, or Welcome.
  if (user) {
    return <Navigate to={location.state?.from || "/welcome"} replace />;
  }

  function tabClass(name) {
    if (tab === name) {
      return "auth-tab active";
    }
    return "auth-tab";
  }

  return (
    <div className="loginPage">
      <header className="site-header">
        <div className="site-header-inner">
          <Link to="/" className="brand">
            <Logo showName={false} />
            <span className="brand-title">RISE</span>
          </Link>
          <Link to="/" className="btn btn-secondary site-header-end">Back to home</Link>
        </div>
      </header>

      <main>
        <AuthInfoPanel />

        <div className="rightPanel">
          <div className="formCard">
            <div className="tabs">
              <button className={tabClass("login")} onClick={() => setTab("login")}>Sign In</button>
              <button className={tabClass("register")} onClick={() => setTab("register")}>Create Account</button>
            </div>

            {tab === "login"
              ? <LoginForm onSwitchTab={() => setTab("register")} />
              : <SignupForm onSwitchTab={() => setTab("login")} />
            }
          </div>
        </div>
      </main>

      <footer>Developed by <span>Team RISE®</span> | &copy; 2026 RISE. All rights reserved.</footer>
    </div>
  );
}
