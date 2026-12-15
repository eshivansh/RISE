/**
 * File: src/pages/Arena.jsx
 * Arena: you and the bot side by side on the same stocks, with the coach reviewing both. (Being built.)
 * Used by: App.jsx
 */
import AppHeader from "../components/layout/AppHeader.jsx";

export default function Arena() {
  return (
    <div className="appshell-page">
      <AppHeader title="Arena" />
      <main className="appshell-main">
        <section className="appshell-todo">
          <h2>Arena is being built</h2>
          <p>You and the bot will trade side by side here, and the coach will review both.</p>
        </section>
      </main>
    </div>
  );
}
