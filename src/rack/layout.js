// Geometría del rack, compartida por el SVG prerenderizado (RackSvg.jsx) y la
// escena 3D (scene.js). Como los dos parten de estos mismos números, el canvas
// calza exacto encima del SVG y los cables salen por el mismo punto del borde.
//
// Solo usa sumas, multiplicaciones y raíces (nada aleatorio) para que servidor
// y navegador generen el mismo markup.

// Cámara isométrica: mira al origen desde CAMERA.
export const CAMERA = [10, 9.2, 10];
const R2 = Math.SQRT1_2;
const FLAT = Math.hypot(CAMERA[0], CAMERA[2]);
const LEN = Math.hypot(FLAT, CAMERA[1]);
const SIN = CAMERA[1] / LEN;
const COS = FLAT / LEN;

// Punto del mundo a unidades de pantalla (x a la derecha, y hacia abajo).
export const project = (x, y, z) => [(x - z) * R2, (x + z) * R2 * SIN - y * COS];
// Direcciones de los ejes x, z e y del mundo en pantalla.
export const AXIS = { x: [R2, R2 * SIN], z: [-R2, R2 * SIN], y: [0, -COS] };

export const DEVICE_H = 0.96;
export const CABLE_R = 0.1;
export const FLOOR = CABLE_R + 0.01;

// Encuadre en unidades de pantalla: [izquierda, arriba, ancho, alto].
// `k` es la diagonal (x - z) por la que cada cable baja y sale del cuadro.
const WIDE = {
  view: [-4.5, -5.75, 13.8, 11.06],
  slots: {
    1: [{ x: 1.4, z: 0, w: 7.2, d: 4, port: 1, k: -5.9 }],
    2: [
      { x: -1.4, z: -3.9, w: 6.6, d: 3.6, port: 1, k: -5.5 },
      { x: 2.6, z: 1.4, w: 6.6, d: 3.6, port: 1, k: -4.2 },
    ],
    3: [
      { x: -2.4, z: -4.4, w: 6.4, d: 3.6, port: 1, k: -5.15 },
      { x: 1.2, z: 0.8, w: 6.4, d: 3.6, port: 1, k: -4.0 },
      { x: 4.75, z: -3.7, w: 4.8, d: 3.2, port: 6, k: 6.9 },
    ],
  },
  links: { 1: [], 2: [], 3: [[0, 9, 2, 0], [1, 9, 2, 4]] },
};
const TALL = {
  view: [-4.75, -5.95, 8.7, 12.7],
  slots: {
    1: [{ x: 0, z: 0, w: 6, d: 3.6, port: 1, k: -5.7 }],
    2: [
      { x: -2.3, z: -2.3, w: 6, d: 3.6, port: 1, k: -6.0 },
      { x: 2, z: 2, w: 6, d: 3.6, port: 1, k: -5.2 },
    ],
    3: [
      { x: -4.2, z: -4.2, w: 6, d: 3.6, port: 1, k: -6.1 },
      { x: 0, z: 0, w: 6, d: 3.6, port: 1, k: -5.3 },
      { x: 4.2, z: 4.2, w: 6, d: 3.6, port: 1, k: -4.5 },
    ],
  },
  links: { 1: [], 2: [], 3: [] },
};
// Un solo equipo o dos en vertical no necesitan el cuadro completo.
const TALL_VIEW = { 1: [-4.75, -2.9, 8.7, 6.6], 2: [-4.75, -4.4, 8.7, 9.6], 3: TALL.view };

// Puertos: 12 columnas por 2 filas, medidas en unidades del mundo.
export const PORT = { w: 0.27, h: 0.2, first: 0.62, tail: 1.28, rows: [0.13, -0.13] };
// Rejilla de ventilación de la tapa: franja perforada en la parte de atrás.
export const GRILLE = { inset: 0.42, depth: 7, step: 0.115, r: 0.033 };
export const grilleCols = (w) => Math.floor((w - GRILLE.inset * 2) / GRILLE.step);
export const portsFor = (w) => Math.round((w - PORT.first - PORT.tail) / 0.41) + 1;

function device(slot, i) {
  const count = portsFor(slot.w);
  const left = slot.x - slot.w / 2;
  const step = (slot.w - PORT.first - PORT.tail) / (count - 1);
  return {
    ...slot,
    i,
    count,
    left,
    front: slot.z + slot.d / 2,
    portX: (n) => left + PORT.first + n * step,
  };
}

// Curva suave (Catmull-Rom centrípeta) muestreada: los dos renderizadores usan
// estos mismos puntos.
function smooth(points, per = 14) {
  const p = [extend(points[1], points[0]), ...points, extend(points.at(-2), points.at(-1))];
  const out = [];
  for (let i = 1; i < p.length - 2; i++) {
    const [a, b, c, d] = [p[i - 1], p[i], p[i + 1], p[i + 2]];
    const t1 = knot(a, b);
    const t2 = t1 + knot(b, c);
    const t3 = t2 + knot(c, d);
    for (let s = 0; s < per; s++) {
      const t = t1 + ((t2 - t1) * s) / per;
      const A1 = mix(a, b, t / t1);
      const A2 = mix(b, c, (t - t1) / (t2 - t1));
      const A3 = mix(c, d, (t - t2) / (t3 - t2));
      const B1 = mix(A1, A2, t / t2);
      const B2 = mix(A2, A3, (t - t1) / (t3 - t1));
      out.push(mix(B1, B2, (t - t1) / (t2 - t1)));
    }
  }
  out.push(points.at(-1));
  return out;
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const extend = (a, b) => b.map((v, i) => 2 * v - a[i]);
const knot = (a, b) => Math.sqrt(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]));

const PLUG = 0.46; // lo que sobresale el conector
const plugAt = (d, n) => [d.portX(n), DEVICE_H / 2 + PORT.rows[1], d.front + 0.04];
const leave = ([x, y, z]) => [[x, y, z + PLUG - 0.08], [x, y - 0.03, z + PLUG + 0.5]];

// Cable que baja hasta el piso, se alinea con su diagonal y sale del cuadro.
function dropCable(d, bottom) {
  const start = plugAt(d, d.port);
  const [x, , z] = start;
  const k0 = x - z;
  const reach = Math.max(1.5, Math.abs(d.k - k0) * 0.75);
  const z1 = z + 1.55 + (d.k < k0 ? 0 : 0.3);
  const z2 = z1 + reach;
  // z donde la diagonal cruza el borde inferior, con margen para salir.
  const zEnd = (bottom / (R2 * SIN) - d.k) / 2 + 1.2;
  const mid = k0 + (d.k - k0) * 0.45;
  return {
    from: d.i,
    color: d.i,
    start,
    points: smooth([...leave(start), [z1 + mid, FLOOR, z1], [z2 + d.k, FLOOR, z2], [(z2 + zEnd) / 2 + d.k, FLOOR, (z2 + zEnd) / 2], [zEnd + d.k, FLOOR, zEnd]]),
  };
}

// Cable corto entre dos equipos.
function linkCable(a, an, b, bn) {
  const s = plugAt(a, an);
  const e = plugAt(b, bn);
  const far = Math.max(s[2], e[2]) + 1.35;
  const side = s[2] > e[2];
  const mids = side
    ? [[s[0] + 0.5, FLOOR, far], [a.x + a.w / 2 + 0.7, FLOOR, far - 0.8], [a.x + a.w / 2 + 0.95, FLOOR, e[2] + 1.9]]
    : [[(s[0] * 2 + e[0]) / 3, FLOOR, s[2] + 1.25], [(s[0] + e[0] * 2) / 3, FLOOR, e[2] + 1.3]];
  return {
    from: a.i,
    to: b.i,
    color: 3 + (a.i % 2), // blanco u oscuro, nunca el color de un proyecto
    start: s,
    end: e,
    points: smooth([...leave(s), ...mids, ...leave(e).reverse()]),
  };
}

export function buildRack(count, shape) {
  const n = Math.min(Math.max(count, 1), 3);
  const cfg = shape === "tall" ? TALL : WIDE;
  const view = shape === "tall" ? TALL_VIEW[n] : cfg.view;
  const devices = cfg.slots[n].map(device);
  const bottom = view[1] + view[3];
  return {
    view,
    devices,
    drops: devices.map((d) => dropCable(d, bottom)),
    links: cfg.links[n].map(([a, an, b, bn]) => linkCable(devices[a], an, devices[b], bn)),
    // Fracción del ancho por la que cada cable cruza el borde inferior.
    exits: devices.map((d) => (d.k * R2 - view[0]) / view[2]),
    cableWidth: (CABLE_R * 2) / view[2],
  };
}
