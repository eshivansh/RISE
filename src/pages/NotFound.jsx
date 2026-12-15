/**
 * File: src/pages/NotFound.jsx
 * Shown for any address that is not a page in the app.
 * Used by: App.jsx
 */
import { Link } from "react-router-dom";
import "../styles/appshell.css";

export default function NotFound() {
  return (
    <main className="appshell-main">
      <section className="appshell-todo">
        <h2>Page not found</h2>
        <p>
          This address is not a page in RISE. <Link to="/">Go to the home page</Link>.
        </p>
      </section>
    </main>
  );
}
