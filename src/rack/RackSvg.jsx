import { AXIS, DEVICE_H, GRILLE, PORT, CABLE_R, buildRack, grilleCols, project } from "./layout";

// Versión estática del rack: viene en el HTML prerenderizado, se ve mientras
// carga el 3D y queda como imagen definitiva si no hay WebGL o el usuario pidió
// menos movimiento. Los colores salen de variables CSS, así sigue al tema.
const S = 100; // unidades del SVG por unidad de pantalla
const n = (v) => Math.round(v * S * 10) / 10;
const pt = (p) => `${n(p[0])} ${n(p[1])}`;
const poly = (...ps) => `M${ps.map((p) => pt(project(...p))).join("L")}Z`;
const line = (points) => `M${points.map((p) => pt(project(...p))).join("L")}`;
// Dibuja en el plano de una cara: u y v son las direcciones del texto.
const plane = (u, v, origin) =>
  `matrix(${[...u, ...v].map((x) => x.toFixed(4)).join(" ")} ${pt(project(...origin))})`;

// Contorno del equipo en líneas. Solo se ve en la animación de entrada: se traza
// en el piso, sube hasta la altura del equipo y le marca el lugar.
function Trace({ d }) {
  const x0 = d.left;
  const x1 = d.left + d.w;
  const z0 = d.front - d.d;
  const z1 = d.front;
  const loop = (y) => poly([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]);
  return (
    <g className={`rk-trace rk-c${d.i}`}>
      <path d={loop(0)} pathLength="1" />
      <path className="rk-trace-top" d={loop(DEVICE_H)} style={{ "--rise": `${-n(project(0, DEVICE_H, 0)[1])}px` }} />
      {[[x0, z1], [x1, z1], [x1, z0]].map(([x, z]) => (
        <path key={`${x} ${z}`} className="rk-trace-post" d={line([[x, 0, z], [x, DEVICE_H, z]])} pathLength="1" />
      ))}
    </g>
  );
}

function Device({ d, unit, id }) {
  const x0 = d.left;
  const x1 = d.left + d.w;
  const z0 = d.front - d.d;
  const z1 = d.front;
  const H = DEVICE_H;
  const panel = (a, b, lo, hi) => poly([a, hi, z1], [b, hi, z1], [b, lo, z1], [a, lo, z1]);
  const cols = Array.from({ length: d.count }, (_, i) => d.portX(i));
  const mid = H / 2;
  const ports = PORT.rows
    .flatMap((r) => cols.map((c) => panel(c - PORT.w / 2, c + PORT.w / 2, mid + r - PORT.h / 2, mid + r + PORT.h / 2)))
    .join("");
  const contacts = PORT.rows
    .flatMap((r) => cols.map((c) => panel(c - 0.08, c + 0.08, mid + r + 0.035, mid + r + 0.065)))
    .join("");
  const vents = Array.from({ length: Math.floor((d.d - 1.1) / 0.2) }, (_, i) => {
    const z = z1 - 0.6 - i * 0.2;
    return poly([x1, mid + 0.17, z], [x1, mid + 0.17, z - 0.08], [x1, mid - 0.17, z - 0.08], [x1, mid - 0.17, z]);
  }).join("");

  return (
    <g className="rk-device" style={{ "--i": d.i }}>
      <path className="rk-shadow" d={poly([x0 + 0.1, 0, z0], [x1 + 0.75, 0, z0 - 0.15], [x1 + 0.75, 0, z1 - 0.2], [x1, 0, z1 + 0.25], [x0, 0, z1 + 0.25])} filter={`url(#${id}-blur)`} />
      <Trace d={d} />
      <g className="rk-unit">
        <path className="rk-front" d={poly([x0, 0, z1], [x1, 0, z1], [x1, H, z1], [x0, H, z1])} />
        <path className="rk-side" d={poly([x1, 0, z1], [x1, 0, z0], [x1, H, z0], [x1, H, z1])} />
        <path className="rk-top" d={poly([x0, H, z1], [x1, H, z1], [x1, H, z0], [x0, H, z0])} />
        <path className="rk-edge" d={line([[x0, H, z1], [x1, H, z1], [x1, H, z0]])} />
        <rect transform={plane(AXIS.x, AXIS.z, [x0 + GRILLE.inset, H, z0 + GRILLE.inset])} width={n(grilleCols(d.w) * GRILLE.step)} height={n(GRILLE.depth * GRILLE.step)} fill={`url(#${id}-grille)`} />
        <path className="rk-panel" d={panel(x0 + 0.24, x1 - 0.24, 0.18, H - 0.18)} />
        <path className="rk-port" d={ports} />
        <path className="rk-contact" d={contacts} />
        <path className="rk-vent" d={vents} />
        {cols.map((c, i) => {
          const [cx, cy] = project(c, H - 0.235, z1);
          return i % 3 === 1 ? <circle key={c} className="rk-led" style={{ "--n": i }} cx={n(cx)} cy={n(cy)} r="2.6" /> : null;
        })}
        {[0, 1, 2].map((i) => {
          const [cx, cy] = project(x1 - 0.78 + i * 0.18, mid, z1);
          return <circle key={i} className={i ? "rk-led rk-led--dim" : `rk-led rk-c${d.i}`} style={{ "--n": d.count + i }} cx={n(cx)} cy={n(cy)} r="5" />;
        })}
        <g transform={plane(AXIS.x, AXIS.z, [x0 + 0.34, H, z1 - 0.34])}>
          <text className="rk-label" y={unit.specs ? -34 : 0} fontSize={unit.size}>{unit.label}</text>
          {unit.specs && <text className="rk-specs" fontSize="23">{unit.specs}</text>}
        </g>
      </g>
    </g>
  );
}

const PLUG_W = 0.13;
function Plug({ at: [x, y, z], color }) {
  const z1 = z + 0.46;
  const h = 0.11;
  return (
    <g className={color}>
      <path className="rk-plug-side" d={poly([x + PLUG_W, y - h, z], [x + PLUG_W, y - h, z1], [x + PLUG_W, y + h, z1], [x + PLUG_W, y + h, z])} />
      <path className="rk-plug-front" d={poly([x - PLUG_W, y - h, z1], [x + PLUG_W, y - h, z1], [x + PLUG_W, y + h, z1], [x - PLUG_W, y + h, z1])} />
      <path className="rk-plug-top" d={poly([x - PLUG_W, y + h, z], [x + PLUG_W, y + h, z], [x + PLUG_W, y + h, z1], [x - PLUG_W, y + h, z1])} />
    </g>
  );
}

// Tres trazos para que se lea como un tubo: canto, cuerpo y brillo.
export function CableBody({ d, w }) {
  return (
    <>
      <path className="rk-cable rk-cable--edge" pathLength="1" d={d} strokeWidth={w} />
      <path className="rk-cable" pathLength="1" d={d} strokeWidth={w * 0.72} transform={`translate(${-w * 0.07} ${-w * 0.07})`} />
      <path className="rk-cable-light" pathLength="1" d={d} strokeWidth={w * 0.2} transform={`translate(${-w * 0.15} ${-w * 0.13})`} />
    </>
  );
}

function Cable({ cable, color }) {
  const d = line(cable.points);
  const w = CABLE_R * 2 * S;
  return (
    <g className={`rk-line ${color}`} style={{ "--i": cable.color }} data-drop={cable.end ? undefined : cable.from}>
      <path className="rk-cable-shadow" pathLength="1" d={line(cable.points.map(([x, , z]) => [x + 0.14, 0, z + 0.02]))} strokeWidth={w * 1.1} />
      <CableBody d={d} w={w} />
      <Plug at={cable.start} color="rk-plug" />
      {cable.end && <Plug at={cable.end} color="rk-plug rk-plug--end" />}
    </g>
  );
}

export default function RackSvg({ units, shape, className }) {
  const rack = buildRack(units.length, shape);
  // De atrás hacia adelante; cada cable se dibuja después del último equipo que toca.
  const order = [...rack.devices].sort((a, b) => a.x + a.z - (b.x + b.z));
  const rank = (i) => order.findIndex((d) => d.i === i);
  const cablesAfter = (pos) => [...rack.links, ...rack.drops].filter((c) => Math.max(rank(c.from), rank(c.to ?? c.from)) === pos);
  const id = `rk-${shape}`; // los dos tamaños conviven en la página
  const [x, y, w, h] = rack.view;

  return (
    <svg className={className} viewBox={`${n(x)} ${n(y)} ${n(w)} ${n(h)}`} aria-hidden="true" focusable="false">
      <defs>
        <filter id={`${id}-blur`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="13" />
        </filter>
        <pattern id={`${id}-grille`} width={n(GRILLE.step)} height={n(GRILLE.step)} patternUnits="userSpaceOnUse">
          <circle className="rk-grille" cx={n(GRILLE.step / 2)} cy={n(GRILLE.step / 2)} r={n(GRILLE.r)} />
        </pattern>
      </defs>
      {order.map((d, pos) => (
        <g key={d.i}>
          <Device d={d} unit={units[d.i]} id={id} />
          {cablesAfter(pos).map((c, i) => (
            <Cable key={i} cable={c} color={`rk-c${c.color}`} />
          ))}
        </g>
      ))}
    </svg>
  );
}
