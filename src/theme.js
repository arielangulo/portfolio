// Tema claro/oscuro. Por defecto sigue al sistema; el botón fija una preferencia
// para este sitio. El valor vive en <meta name="color-scheme"> y el CSS lo lee
// con :has(), así que sin JS igual funciona la preferencia del sistema.
const KEY = "color-scheme";
const meta = () => document.querySelector('meta[name="color-scheme"]');
// Color de la barra del navegador en móvil: [claro, oscuro], iguales a --bg.
const BAR = ["#e1e4ea", "#05191c"];
const paintBar = () => {
  const forced = { light: 0, dark: 1 }[meta().content];
  document.querySelectorAll('meta[name="theme-color"]').forEach((m, i) => (m.content = BAR[forced ?? i]));
};
const system = () => window.matchMedia("(prefers-color-scheme: dark)");

export function isDark() {
  const v = meta()?.content;
  return v === "dark" || (v !== "light" && system().matches);
}

export function toggleTheme() {
  const next = isDark() ? "light" : "dark";
  // Si coincide con el sistema se vuelve a "seguir al sistema".
  const follows = (next === "dark") === system().matches;
  meta().content = follows ? "light dark" : next;
  paintBar();
  try {
    if (follows) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
  } catch {
    // Sin almacenamiento, el cambio vale solo para esta visita.
  }
  window.dispatchEvent(new Event("themechange"));
}

export function onThemeChange(cb) {
  const run = () => cb(isDark());
  const fromOtherTab = (e) => {
    if (e.key !== KEY) return;
    meta().content = e.newValue ?? "light dark";
    paintBar();
    window.dispatchEvent(new Event("themechange"));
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
