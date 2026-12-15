/**
 * File: src/context/useAuth.js
 * Hook to read the login context.
 * Used by: components/auth/LoginForm.jsx, components/auth/SignupForm.jsx, components/auth/SocialButtons.jsx, components/layout/ProtectedRoutes.jsx, components/layout/Sidebar.jsx, components/welcome/WelcomeHero.jsx, pages/Login.jsx
 */
import { useContext } from "react";
import { AuthContext } from "./AuthContext.js";

export function useAuth() {
  return useContext(AuthContext);
}
