/**
 * File: src/components/ui/ErrorBoundary.jsx
 * Catches a crash while drawing a page and shows a calm message with a way back, instead of a blank screen.
 * React only supports this as a class component (componentDidCatch / getDerivedStateFromError).
 * Used by: App.jsx
 */
import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Page crashed:", error, info.componentStack);
  }

  render() {
    if (!this.state.error) {
      return this.props.children;
    }
    return (
      <main className="page-state" role="alert">
        <h1>Something went wrong on this page</h1>
        <p>Your practice account is safe. Reload the page, or go back to your home screen.</p>
        <div className="page-state-actions">
          <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Reload</button>
          <a className="btn btn-secondary" href="/welcome">Go to home</a>
        </div>
      </main>
    );
  }
}
