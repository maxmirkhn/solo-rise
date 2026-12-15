// Entry point: the first file that runs. It mounts <App /> into <div id="root">.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./planner.css";
import "./index.css"; // Tailwind + our design tokens

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
