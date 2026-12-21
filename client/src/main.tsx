// Style globalne MUSZĄ być pierwszym importem: Tailwind ustala tu kolejność warstw CSS
// (theme, base, components, utilities). Gdyby wcześniej trafił CSS strony głównej
// (@layer components), warstwa base nadpisywałaby jej style.
import "./index.css";
import { createRoot } from "react-dom/client";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";
import { installLinkTracking } from "./lib/analytics";

installLinkTracking();

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
