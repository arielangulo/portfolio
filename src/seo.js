// Metadatos por ruta. Los usa el prerender (scripts/prerender.mjs) para
// escribir el <head> de cada página, y el cliente para actualizar el título.
import { meta, content } from "./data/content.js";

export const SITE_URL = "https://www.arielangulo.com";

const descriptions = {
  en: `${meta.fullName} — Cloud Services Engineer at Akamai, Costa Rica. AWS Certified Solutions Architect – Associate. Projects in CI/CD, network traffic analysis and web development.`,
  es: `${meta.fullName} — Cloud Services Engineer en Akamai, Costa Rica. AWS Certified Solutions Architect – Associate. Proyectos de CI/CD, análisis de tráfico de red y desarrollo web.`,
};

export function routesFor() {
  const slugs = content.en.projects.map((p) => p.slug);
  const bases = ["/", ...slugs.map((s) => `/projects/${s}`)];
  return bases.flatMap((b) => [b, b === "/" ? "/es" : `/es${b}`]);
}

function toEn(path) {
  const p = path.replace(/^\/es(?=\/|$)/, "");
  return p === "" ? "/" : p;
}
function toEs(path) {
  const en = toEn(path);
  return en === "/" ? "/es" : `/es${en}`;
}

export function seoFor(path) {
  const lang = path === "/es" || path.startsWith("/es/") ? "es" : "en";
  const base = toEn(path);
  const match = base.match(/^\/projects\/([^/]+)$/);
  const project = match && content[lang].projects.find((p) => p.slug === match[1]);
  const tagline = lang === "es" ? "Cloud & Networking" : "Cloud & Networking";

  const title = project
    ? `${project.title} · ${meta.fullName}`
    : `${meta.fullName} · ${tagline}`;
  const description = project ? project.summary : descriptions[lang];

  return {
    lang,
    title,
    description,
    canonical: SITE_URL + (path === "/" ? "/" : path),
    alternates: {
      en: SITE_URL + toEn(path),
      es: SITE_URL + toEs(path),
    },
    image: SITE_URL + "/og-image.png",
    imageAlt: `${meta.fullName}, ${content.en.profile.role.replace(/\.$/, "")}`,
  };
}

export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: meta.fullName,
    alternateName: meta.name,
    url: SITE_URL + "/",
    image: SITE_URL + meta.photo,
    jobTitle: "Cloud Services Engineer",
    worksFor: { "@type": "Organization", name: "Akamai Technologies" },
    address: { "@type": "PostalAddress", addressCountry: "CR" },
    sameAs: [meta.linkedin, meta.github],
  };
}
