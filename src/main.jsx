import React from "react";
import { createRoot } from "react-dom/client";
import TimeboxCalendar from "./TimeboxCalendar.jsx";
import "./styles.css";

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Timebox failed to render:", error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <main style={{ minHeight: "100vh", background: "#111", color: "#f2f2f2", padding: 24, fontFamily: "system-ui, sans-serif" }}>
          <h1 style={{ fontSize: 22 }}>Timebox couldn't load</h1>
          <p style={{ color: "#bbb" }}>A startup error stopped the interface from rendering. Please share this error so it can be fixed:</p>
          <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", background: "#242424", padding: 14, borderRadius: 10, color: "#ffb4ab" }}>{String(this.state.error?.stack || this.state.error)}</pre>
          <button onClick={() => window.location.reload()} style={{ marginTop: 12, padding: "10px 16px", borderRadius: 8 }}>Reload Timebox</button>
        </main>
      );
    }
    return this.props.children;
  }
}

const root = createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <AppErrorBoundary>
      <TimeboxCalendar />
    </AppErrorBoundary>
  </React.StrictMode>
);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`, { updateViaCache: "none" })
      .then((registration) => registration.update().catch(() => {}))
      .catch((error) => console.error("Timebox service worker registration failed:", error));
  });
}
