import { useEffect, useRef } from "react";
import RackSvg from "./RackSvg";
import { isDark, onThemeChange } from "../theme";
import { introDone } from "../intro";

export const TALL_QUERY = "(max-width: 699px)";

// Menos movimiento o ahorro de datos: queda el SVG. (Si falta WebGL, la escena
// falla al crearse y también queda el SVG.)
const prefersStatic = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches || Boolean(navigator.connection?.saveData);

// En pantallas chicas el 3D arranca con el primer gesto: la carga queda libre y
// hasta entonces se ve el SVG, que es casi idéntico.
const GESTURES = ["scroll", "pointerdown", "touchstart", "keydown"];
function whenTouched(cb) {
  const off = () => GESTURES.forEach((g) => window.removeEventListener(g, run));
  const run = () => {
    off();
    cb();
  };
  // Si ya hizo scroll antes de que React hidratara esta parte, no espera otro.
  if (window.scrollY > 0) cb();
  else GESTURES.forEach((g) => window.addEventListener(g, run, { passive: true }));
  return off;
}

// Espera a que la página haya cargado y el navegador esté libre.
function whenIdle(cb) {
  let id;
  let cancelled = false;
  const idle = window.requestIdleCallback ?? ((f) => setTimeout(f, 300));
  const start = () => {
    if (!cancelled) id = idle(cb, { timeout: 3000 });
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
  return () => {
    cancelled = true;
    window.removeEventListener("load", start);
    (window.cancelIdleCallback ?? clearTimeout)(id);
  };
}

export default function RackStage({ units, slugs }) {
  const stage = useRef(null);
  const key = units.map((u) => u.label).join("|");

  useEffect(() => {
    const el = stage.current;
    if (!units.length || prefersStatic()) return;
    const tall = window.matchMedia(TALL_QUERY);
    let rack = null;
    let run = 0;
    let visible = true;

    const sync = () => (visible && !document.hidden ? rack?.play() : rack?.pause());
    const onScroll = () => rack?.setScroll(Math.min(1, Math.max(0, window.scrollY / (el.offsetHeight || 1))));

    async function mount() {
      const mine = ++run;
      const { createRack } = await import("./scene");
      await document.fonts.ready;
      if (mine !== run) return;
      // Un canvas nuevo por escena: un contexto WebGL no se puede reutilizar.
      const canvas = document.createElement("canvas");
      canvas.className = "stage__canvas";
      canvas.setAttribute("aria-hidden", "true");
      el.append(canvas);
      let next;
      try {
        next = await createRack({
          canvas,
          units,
          shape: tall.matches ? "tall" : "wide",
          dark: isDark(),
          onPick: (i) => document.getElementById(`project-${slugs[i]}`)?.scrollIntoView({ behavior: "smooth", block: "center" }),
        });
      } catch {
        canvas.remove();
        return; // queda el SVG
      }
      if (mine !== run) {
        next.dispose();
        canvas.remove();
        return;
      }
      rack = next;
      rack.canvas = canvas;
      onScroll();
      sync();
      el.dataset.live = "";
      canvas.addEventListener("webglcontextlost", unmount, { once: true });
    }
    function unmount() {
      run++;
      delete el.dataset.live;
      rack?.dispose();
      rack?.canvas.remove();
      rack = null;
    }
    const remount = () => {
      unmount();
      mount();
    };

    const cancels = [];
    // El 3D entra cuando el SVG terminó de armarse: calza encima y no se nota.
    let gone = false;
    cancels.push(() => (gone = true));
    const start = () => introDone().then(() => gone || cancels.push(whenIdle(mount)));
    if (tall.matches) cancels.push(whenTouched(start));
    else start();
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(el);
    const offTheme = onThemeChange((dark) => rack?.setTheme(dark));
    tall.addEventListener("change", remount);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancels.forEach((off) => off());
      io.disconnect();
      offTheme();
      tall.removeEventListener("change", remount);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", sync);
      unmount();
    };
    // La escena se rehace solo si cambian los rótulos (otro idioma u otro contenido).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (!units.length) return null;
  return (
    <div className="stage" id="rack" ref={stage}>
      <RackSvg units={units} shape="wide" className="stage__svg stage__svg--wide" />
      <RackSvg units={units} shape="tall" className="stage__svg stage__svg--tall" />
    </div>
  );
}
