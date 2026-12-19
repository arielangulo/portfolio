import { startTransition, useEffect, useRef, useState } from "react";
import { buildRack } from "./layout";
import { CableBody } from "./RackSvg";
import { TALL_QUERY } from "./RackStage";

// Continuación de los cables del rack: salen del borde inferior del hero en el
// mismo punto y con el mismo grosor, bajan por el margen derecho y se enchufan
// en el puerto de cada tarjeta. Se mide el DOM, así que funciona con cualquier
// alto de tarjeta y con 1, 2 o 3 proyectos.
function measure(section, count) {
  const stage = document.getElementById("rack");
  const ports = [...section.querySelectorAll("[data-port]")];
  if (!stage || ports.length !== count) return null;
  const s = stage.getBoundingClientRect();
  const r = section.getBoundingClientRect();
  if (!s.width || !r.width) return null;
  const rack = buildRack(count, window.matchMedia(TALL_QUERY).matches ? "tall" : "wide");
  const w = Math.max(6, rack.cableWidth * s.width);
  const gap = w * 1.75;
  const top = s.bottom - r.top - 0.5;
  const bend = Math.min(w * 1.9, 24);
  const gutter = section.querySelector("[data-gutter]").getBoundingClientRect();
  const lane0 = gutter.left - r.left + (gutter.width - gap * (count - 1)) / 2;

  return {
    w,
    wires: ports.map((port, i) => {
      const p = port.getBoundingClientRect();
      const x0 = s.left - r.left + rack.exits[i] * s.width;
      const lane = lane0 + i * gap;
      const bus = top + w * 2.2 + (count - 1 - i) * gap;
      const y = p.top - r.top + p.height / 2;
      const x1 = p.left - r.left + p.width * 0.55;
      const f = (v) => v.toFixed(1);
      const dir = lane > x0 ? 1 : -1;
      const b = Math.min(bend, Math.abs(lane - x0) / 2);
      const path = (from) =>
          `M${f(x0)} ${f(from)}V${f(bus - b)}Q${f(x0)} ${f(bus)} ${f(x0 + dir * b)} ${f(bus)}` +
          `H${f(lane - dir * b)}Q${f(lane)} ${f(bus)} ${f(lane)} ${f(bus + b)}` +
          `V${f(y - bend)}Q${f(lane)} ${f(y)} ${f(lane - bend)} ${f(y)}H${f(x1 + w * 1.6)}`;
      // La sombra va corrida hacia abajo: empieza más arriba para no dejar hueco.
      return { x1, y, d: path(top), shadow: path(top - w * 0.5) };
    }),
  };
}

export default function Wires({ count }) {
  const root = useRef(null);
  const [geo, setGeo] = useState(null);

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
              <g key={i} className={`rk-c${i}`}>
                <path className="rk-cable-shadow" d={c.shadow} strokeWidth={geo.w * 1.1} transform={`translate(${geo.w * 0.35} ${geo.w * 0.5})`} />
                <CableBody d={c.d} w={geo.w} />
                <rect className="rk-plug-front" x={c.x1} y={c.y - geo.w * 0.72} width={geo.w * 2} height={geo.w * 1.44} rx={geo.w * 0.22} />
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
