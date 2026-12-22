import { startTransition, useEffect, useLayoutEffect, useRef, useState } from "react";
import { buildRack } from "./layout";
import { CableBody } from "./RackSvg";
import { TALL_QUERY } from "./RackStage";

// Continuación de los cables del rack: salen del borde inferior del hero en el
// mismo punto y con el mismo grosor, bajan por el margen derecho y se enchufan
// en el puerto de cada tarjeta. Se mide el DOM, así que funciona con cualquier
// alto de tarjeta y con 1, 2 o 3 proyectos.
//
// El cable no aparece puesto: baja con el scroll, con el conector en la punta, y
// se enchufa cuando su tarjeta está a la vista. Una vez conectado, queda.
function measure(section, count) {
  const stage = document.getElementById("rack");
  const ports = [...section.querySelectorAll("[data-port]")];
  if (!stage || ports.length !== count) return null;
  const s = stage.getBoundingClientRect();
  const r = section.getBoundingClientRect();
  if (!s.width || !r.width) return null;
  const rack = buildRack(count, window.matchMedia(TALL_QUERY).matches ? "tall" : "wide");
  const w = Math.max(6, rack.cableWidth * s.width);
  const top = s.bottom - r.top - 0.5;
  const bend = Math.min(w * 1.9, 24);
  const gutter = section.querySelector("[data-gutter]").getBoundingClientRect();
  const boxes = ports.map((port) => port.getBoundingClientRect());
  let gap = w * 1.75;
  let lane0 = gutter.left - r.left + (gutter.width - gap * (count - 1)) / 2;
  let depth = 0.55; // cuánto del puerto queda libre a la izquierda del conector
  // Hasta dónde llega el cable: el resto, hasta el puerto, lo cubre el conector.
  const tip = (p) => p.left - r.left + p.width * depth + w * 1.6;
  // En un teléfono el margen es angosto y el primer cable no tiene lugar para
  // doblar: entra más en el puerto y los carriles se corren hacia el borde.
  const lack = () => Math.max(...boxes.map(tip)) + bend + w * 0.3 - lane0;
  if (lack() > 0) {
    depth = 0.3;
    gap = w * 1.6;
    lane0 = Math.min(lane0 + Math.max(0, lack()), r.width - w * 1.1 - gap * (count - 1));
  }

  return {
    w,
    wires: boxes.map((p, i) => {
      const x0 = s.left - r.left + rack.exits[i] * s.width;
      const lane = lane0 + i * gap;
      const bus = top + w * 2.2 + (count - 1 - i) * gap;
      const y = p.top - r.top + p.height / 2;
      const x1 = tip(p);
      const f = (v) => v.toFixed(1);
      const dir = lane > x0 ? 1 : -1;
      const b = Math.min(bend, Math.abs(lane - x0) / 2);
      const e = Math.min(bend, Math.max(0, lane - x1)); // nunca se pasa del puerto
      const path = (from) =>
          `M${f(x0)} ${f(from)}V${f(bus - b)}Q${f(x0)} ${f(bus)} ${f(x0 + dir * b)} ${f(bus)}` +
          `H${f(lane - dir * b)}Q${f(lane)} ${f(bus)} ${f(lane)} ${f(bus + b)}` +
          `V${f(y - e)}Q${f(lane)} ${f(y)} ${f(lane - e)} ${f(y)}H${f(x1)}`;
      // La sombra va corrida hacia abajo: empieza más arriba para no dejar hueco.
      return { x0, top, bus, run: Math.abs(lane - x0), y, d: path(top), shadow: path(top - w * 0.5) };
    }),
  };
}

// Largo del cable (en px) cuando la punta va por la altura y. No hace falta que
// sea exacto en las curvas: solo dice hacia dónde ir.
const lengthAt = (c, y, total) => (y >= c.y ? total : Math.min(total, y - c.top + (y > c.bus ? c.run : 0)));

// En la animación de entrada, el cable del rack todavía viene bajando: el de la
// página arranca justo cuando esa punta cruza el borde.
function rackArrived(i) {
  if (!("intro" in document.documentElement.dataset)) return true;
  const shape = window.matchMedia(TALL_QUERY).matches ? "tall" : "wide";
  const cable = document.querySelector(`.stage__svg--${shape} [data-drop="${i}"] .rk-cable--edge`);
  if (!cable) return true;
  const drawn = 1 - parseFloat(getComputedStyle(cable).strokeDashoffset);
  const { y, height } = cable.ownerSVGElement.viewBox.baseVal;
  return cable.getPointAtLength(cable.getTotalLength() * drawn).y >= y + height;
}

// Mueve las puntas. Devuelve la función que lo detiene.
function runWires(root, geo, state) {
  const section = root.parentElement;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ports = section.querySelectorAll("[data-port]");
  const packets = root.querySelectorAll(".packet");
  const wires = [...root.querySelectorAll("[data-wire]")].map((el, i) => {
    const path = el.querySelector(".rk-cable--edge");
    state[i] ??= { len: -geo.w * 1.6, speed: 0, on: still, started: false };
    return { el, path, plug: el.querySelector("[data-plug]"), total: path.getTotalLength(), c: geo.wires[i], s: state[i] };
  });

  function draw({ el, path, plug, total, c, s }, i) {
    if (s.on) s.len = total;
    const len = Math.max(0, s.len);
    const p = s.len < 0 ? { x: c.x0, y: c.top + s.len } : path.getPointAtLength(len);
    // Hacia dónde apunta el conector: se mide un poco atrás y adelante, así gira
    // suave. Al llegar se mide cada vez más cerca, para que entre derecho.
    const back = Math.max(0.5, Math.min(geo.w, total - len));
    const a = path.getPointAtLength(Math.max(0, len - back));
    const b = path.getPointAtLength(Math.min(total, len + geo.w));
    const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
    plug.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${angle})`);
    el.style.setProperty("--draw", len / total);
    el.toggleAttribute("data-started", s.started || s.on);
    for (const o of [el, ports[i], packets[i]]) o?.toggleAttribute("data-on", s.on);
  }

  let frame = 0;
  let last = 0;
  function step(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const top = root.getBoundingClientRect().top;
    const vh = window.innerHeight;
    // Arriba del todo las puntas esperan fuera de la pantalla; al bajar, van
    // apareciendo y guían hacia las tarjetas.
    const scrolled = Math.min(1, window.scrollY / (vh * 0.5));
    let busy = false;
    wires.forEach((w, i) => {
      const { s, c, total } = w;
      if (s.on) return;
      if (!s.started && !(s.started = rackArrived(i))) {
        busy = true;
        return;
      }
      const line = vh * (1.08 - scrolled * (0.26 + i * 0.05)) - top;
      // Con el puerto a la vista se conecta; y si asoma el borde del rack, el
      // conector ya cuelga de ahí.
      const goal = c.y < vh * 0.92 - top && scrolled ? total : Math.max(geo.w * 1.5, lengthAt(c, line, total));
      // Lo que quedó arriba de la pantalla ya no se ve: la punta entra por el borde.
      const from = Math.max(s.len, lengthAt(c, -geo.w * 3 - top, total));
      const left = goal - from;
      if (left > 0.5) {
        s.speed = Math.min(s.speed + 5000 * dt, Math.max(1500, vh * 2), Math.max(left * 6, 80));
        s.len = Math.min(goal, from + s.speed * dt);
        busy = true;
      } else {
        s.len = from;
        s.speed = 0;
      }
      s.on = s.len >= total - 0.5;
      draw(w, i);
    });
    frame = busy ? requestAnimationFrame(step) : 0;
  }
  const wake = () => {
    if (frame || wires.every((w) => w.s.on)) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  wires.forEach(draw);
  wake();
  window.addEventListener("scroll", wake, { passive: true });
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", wake);
  };
}

export default function Wires({ count }) {
  const root = useRef(null);
  const progress = useRef([]); // sobrevive a un cambio de tamaño
  const [geo, setGeo] = useState(null);

  useLayoutEffect(() => {
    if (geo) return runWires(root.current, geo, progress.current);
  }, [geo]);

  useEffect(() => {
    const section = root.current.parentElement;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const next = measure(section, count);
        startTransition(() => setGeo(next));
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(section);
    const stage = document.getElementById("rack");
    if (stage) ro.observe(stage);
    document.fonts.ready.then(update);
    // Los paquetes solo se mueven con la sección a la vista.
    const io = new IntersectionObserver(([e]) => section.toggleAttribute("data-running", e.isIntersecting));
    io.observe(section);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
    };
  }, [count]);

  return (
    <div className="wires" ref={root} aria-hidden="true">
      {geo && (
        <>
          <svg>
            {geo.wires.map((c, i) => (
              <g key={i} className={`rk-c${i}`} data-wire>
                <path className="rk-cable-shadow" pathLength="1" d={c.shadow} strokeWidth={geo.w * 1.1} transform={`translate(${geo.w * 0.35} ${geo.w * 0.5})`} />
                <CableBody d={c.d} w={geo.w} />
                <rect className="rk-plug-front" data-plug x={geo.w * -0.4} y={geo.w * -0.72} width={geo.w * 2} height={geo.w * 1.44} rx={geo.w * 0.22} />
              </g>
            ))}
          </svg>
          {geo.wires.map((c, i) => (
            <i key={i} className="packet" style={{ offsetPath: `path("${c.d}")`, width: geo.w * 3.2, height: geo.w * 0.42, "--i": i }} />
          ))}
        </>
      )}
    </div>
  );
}
