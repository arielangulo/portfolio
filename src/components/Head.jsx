import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { seoFor } from "../seo";

// En el cliente, mantiene título, idioma y descripción al navegar.
// El HTML inicial de cada ruta ya viene con todo esto desde el prerender.
export default function Head() {
  const { pathname } = useLocation();

  useEffect(() => {
    const s = seoFor(pathname);
    document.title = s.title;
    document.documentElement.lang = s.lang;
    document.querySelector('meta[name="description"]')?.setAttribute("content", s.description);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", s.canonical);
  }, [pathname]);

  return null;
}
