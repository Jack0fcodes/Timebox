import React from "react";
import { createRoot } from "react-dom/client";
import TimeboxCalendar from "./TimeboxCalendar.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <TimeboxCalendar />
  </React.StrictMode>
);

// Register the service worker under the same GitHub Pages base path as the app.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .catch((error) => {
        console.error("Timebox service worker registration failed:", error);
      });
  });
}
