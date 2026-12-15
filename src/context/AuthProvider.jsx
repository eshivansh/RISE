import { useState } from "react";
import { AuthContext } from "./AuthContext.js";

const DEMO_EMAIL = "demo@rise.com";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (localStorage.getItem("rise_loggedIn") === "true") {
      return JSON.parse(localStorage.getItem("rise_user"));
    }
    return null;
  });

  const [tourOpen, setTourOpen] = useState(false);

  function loginUser(userData) {
    setUser(userData);
    setTourOpen(userData.email === DEMO_EMAIL);
    localStorage.setItem("rise_user", JSON.stringify(userData));
    localStorage.setItem("rise_loggedIn", "true");
  }

  function logoutUser() {
    setUser(null);
    localStorage.removeItem("rise_loggedIn");
    setTourOpen(false);
  }

  return (
    <AuthContext.Provider value={{ user, loginUser, logoutUser, tourOpen, closeTour: () => setTourOpen(false) }}>
      {children}
    </AuthContext.Provider>
  );
}