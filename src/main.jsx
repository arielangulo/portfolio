import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./styles/global.css";
import "./styles/layout.css";
import "./styles/rack.css";
import "./styles/project.css";
import "./styles/caseStudy.css";
import "./styles/intro.css";
import App from "./App.jsx";

const tree = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

const root = document.getElementById("root");
// Las páginas vienen prerenderizadas: se hidratan. En `npm run dev` no hay
// HTML previo, así que se monta normal.
if (root.hasChildNodes()) hydrateRoot(root, tree);
else createRoot(root).render(tree);
