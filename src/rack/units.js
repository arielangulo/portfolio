// Reparte los proyectos de content.js: los primeros 3 con `featured: true` van
// como equipos en el rack; todos los demás, en "Más proyectos".
export const RACK_MAX = 3;

export function splitProjects(projects) {
  const racked = projects.filter((p) => p.featured).slice(0, RACK_MAX);
  return { racked, rest: projects.filter((p) => !racked.includes(p)) };
}

// Rótulos del equipo. `rackLabel` es opcional: si falta, se usa el título hasta
// el guion. El tamaño se ajusta para que un nombre largo no se salga de la tapa.
export function rackUnits(racked) {
  return racked.map((p) => {
    const label = p.rackLabel ?? p.title.split(/\s[—–-]\s/)[0];
    const short = label.length > 22 ? `${label.slice(0, 21).trimEnd()}…` : label;
    return {
      label: short,
      size: Math.min(74, Math.round(820 / short.length)),
      specs: fit(p.tech ?? [], 40),
    };
  });
}

function fit(tech, max) {
  let out = "";
  for (const t of tech) {
    const next = out ? `${out}   ${t}` : t;
    if (next.length > max) break;
    out = next;
  }
  return out;
}
