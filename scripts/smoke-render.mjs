import React from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

const server = await createServer({
  configFile: "./vite.config.js",
  server: { middlewareMode: true },
  appType: "custom"
});

try {
  const { default: TimeboxCalendar } = await server.ssrLoadModule("/src/TimeboxCalendar.jsx");
  const html = renderToString(React.createElement(TimeboxCalendar));
  if (!html || !html.includes("Time-Boxing") || !html.includes("Finance")) {
    throw new Error("Timebox rendered, but expected calendar and finance UI were missing.");
  }
  console.log("Timebox render smoke test passed.");
} finally {
  await server.close();
}
