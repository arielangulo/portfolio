// Tema claro/oscuro. Por defecto sigue al sistema; el botón fija una preferencia
// para este sitio en <html data-theme>. Sin JS sigue funcionando la del sistema.
const KEY = "color-scheme";
// Color de la barra del navegador en móvil: [claro, oscuro], iguales a --bg.
const BAR = ["#e1e4ea", "#05191c"];

function apply(theme) {
  const root = document.documentElement;
  if (theme) root.dataset.theme = theme;
  else delete root.dataset.theme;
  document.querySelector('meta[name="color-scheme"]').content = theme ?? "light dark";
  const forced = { light: 0, dark: 1 }[theme];
  document.querySelectorAll('meta[name="theme-color"]').forEach((m, i) => (m.content = BAR[forced ?? i]));
  window.dispatchEvent(new Event("themechange"));
}
const system = () => window.matchMedia("(prefers-color-scheme: dark)");

export function isDark() {
  const { theme } = document.documentElement.dataset;
  return theme ? theme === "dark" : system().matches;
}

export function toggleTheme() {
  const next = isDark() ? "light" : "dark";
  // Si coincide con el sistema se vuelve a "seguir al sistema".
  const follows = (next === "dark") === system().matches;
  try {
    if (follows) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
  } catch {
    // Sin almacenamiento, el cambio vale solo para esta visita.
  }
  apply(follows ? null : next);
}

export function onThemeChange(cb) {
  const run = () => cb(isDark());
  const fromOtherTab = (e) => {
    if (e.key === KEY) apply(e.newValue);
  };
  const mq = system();
  window.addEventListener("themechange", run);
  window.addEventListener("storage", fromOtherTab);
  mq.addEventListener("change", run);
  return () => {
    window.removeEventListener("themechange", run);
    window.removeEventListener("storage", fromOtherTab);
    mq.removeEventListener("change", run);
  };
}
