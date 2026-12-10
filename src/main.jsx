import React from "react";
import { createRoot } from "react-dom/client";
import TimeboxCalendar from "./TimeboxCalendar.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <TimeboxCalendar />
  </React.StrictMode>
);

// Register the service worker for installability and app-shell offline support.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.error("Timebox service worker registration failed:", error);
    });
  });
}
