import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContext.js";
import { hashPassword } from "../utils/password.js";

const DEMO_EMAIL = "demo@rise.com";
const ACCOUNTS_KEY = "rise_accounts";

function readAccounts() {
  const raw = localStorage.getItem(ACCOUNTS_KEY);
  if (!raw) return [];
  return JSON.parse(raw);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (localStorage.getItem("rise_loggedIn") === "true") {
      return JSON.parse(localStorage.getItem("rise_user"));
    }
    return null;
  });

  const [tourOpen, setTourOpen] = useState(false);

  useEffect(function () {
    async function seedDemo() {
      const accounts = readAccounts();
      if (accounts.length > 0) return;
      const hash = await hashPassword("demo1234");
      localStorage.setItem(
        ACCOUNTS_KEY,
        JSON.stringify([{ name: "Demo Trader", email: DEMO_EMAIL, hash }])
      );
    }
    seedDemo();
  }, []);

  function loginUser(userData) {
    const safeUser = { name: userData.name, email: userData.email };
    setUser(safeUser);
    setTourOpen(safeUser.email === DEMO_EMAIL);
    localStorage.setItem("rise_user", JSON.stringify(safeUser));
    localStorage.setItem("rise_loggedIn", "true");
  }

  async function signup(name, email, pass) {
    const cleanEmail = email.trim();
    const lowerEmail = cleanEmail.toLowerCase();
    const accounts = readAccounts();
    const taken = accounts.some((a) => a.email.toLowerCase() === lowerEmail);
    if (taken) {
      return "An account with this email already exists";
    }
    const hash = await hashPassword(pass);
    const cleanName = name.trim();
    const next = accounts.concat({ name: cleanName, email: cleanEmail, hash });
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(next));
    loginUser({ name: cleanName, email: cleanEmail });
    return "";
  }

  async function login(email, pass) {
    const cleanEmail = email.trim().toLowerCase();
    const hash = await hashPassword(pass);
    const accounts = readAccounts();
    const match = accounts.find(
      (a) => a.email.toLowerCase() === cleanEmail && a.hash === hash
    );
    if (!match) {
      return "Invalid email or password";
    }
    loginUser({ name: match.name, email: match.email });
    return "";
  }

  function logoutUser() {
    setUser(null);
    localStorage.removeItem("rise_loggedIn");
    setTourOpen(false);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        signup,
        loginUser,
        logoutUser,
        tourOpen,
        closeTour: () => setTourOpen(false),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
