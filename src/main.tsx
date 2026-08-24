import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./app/App.tsx";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { RouteProvider } from "./app/routes.ts";

const convexUrl = import.meta.env.VITE_CONVEX_URL || "https://placeholder.convex.cloud";
const convex = new ConvexReactClient(convexUrl);

createRoot(document.getElementById("root")!).render(
  <ConvexProvider client={convex}>
    <RouteProvider>
      <App />
    </RouteProvider>
  </ConvexProvider>
);

