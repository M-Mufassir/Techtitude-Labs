import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Fade out the loading screen (see index.html) once the page has loaded, keeping it up long enough to watch the animation, also on slow phones.
const splash = document.getElementById("splash");
const hideSplash = () =>
  setTimeout(() => {
    splash?.classList.add("done");
    window.dispatchEvent(new Event("splash:done"));
    setTimeout(() => splash?.remove(), 800);
  }, Math.max(2500, 4500 - performance.now()));
if (document.readyState === "complete") hideSplash();
else window.addEventListener("load", hideSplash, { once: true });