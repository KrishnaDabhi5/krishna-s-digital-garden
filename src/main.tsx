import { createRoot, hydrateRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";

const container = document.getElementById("root")!;
const app = (
  <HelmetProvider>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App />
    </BrowserRouter>
  </HelmetProvider>
);

// Prerendered pages arrive with markup to hydrate; dev and the legacy fallback page arrive empty.
if (container.firstElementChild) hydrateRoot(container, app);
else createRoot(container).render(app);
// The app has started: scroll reveals wait for the reader instead of the no-script 3 s fallback.
document.documentElement.classList.add("hydrated");
