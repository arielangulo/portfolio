import { createContext, useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";

// El idioma sale de la URL: inglés en "/", español bajo "/es".
// Así Google indexa las dos versiones por separado.
const LanguageContext = createContext(null);

export const DEFAULT_LANG = "en";

export function langFromPath(pathname) {
  return pathname === "/es" || pathname.startsWith("/es/") ? "es" : "en";
}

export function stripLang(pathname) {
  const p = pathname.replace(/^\/es(?=\/|$)/, "");
  return p === "" ? "/" : p;
}

export function localize(lang, path) {
  if (lang === "en") return path;
  return path === "/" ? "/es" : `/es${path}`;
}

export function LanguageProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const lang = langFromPath(location.pathname);

  const setLang = (next) => {
    if (next === lang) return;
    const base = stripLang(location.pathname);
    navigate(localize(next, base) + location.hash);
  };
  const toggleLang = () => setLang(lang === "es" ? "en" : "es");
  const path = (p) => localize(lang, p);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, path }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage debe usarse dentro de LanguageProvider");
  return ctx;
}
