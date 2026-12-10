import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/literata/600.css";
import "@fontsource/source-sans-3/400.css";
import "@fontsource/source-sans-3/600.css";
import "./estilos.css";
import { Publica } from "./paginas/Publica";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Publica />
  </StrictMode>,
);
