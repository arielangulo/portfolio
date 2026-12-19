// Genera un HTML estático por ruta (inglés en "/", español en "/es"),
// más sitemap.xml y robots.txt. Así Google lee el contenido sin ejecutar JS.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const dist = path.resolve("dist");
const ssrEntry = path.resolve("dist-ssr/entry-server.js");
const { render, routesFor, seoFor, personJsonLd, SITE_URL } = await import(
  pathToFileURL(ssrEntry).href
);

const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const routes = routesFor();
for (const route of routes) {
  const s = seoFor(route);
  const head = [
    `<link rel="alternate" hreflang="en" href="${s.alternates.en}" />`,
    `<link rel="alternate" hreflang="es" href="${s.alternates.es}" />`,
    `<link rel="alternate" hreflang="x-default" href="${s.alternates.en}" />`,
    `<meta property="og:type" content="${route.includes("/projects/") ? "article" : "profile"}" />`,
    `<meta property="og:title" content="${esc(s.title)}" />`,
    `<meta property="og:description" content="${esc(s.description)}" />`,
    `<meta property="og:url" content="${s.canonical}" />`,
    `<meta property="og:image" content="${s.image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(s.imageAlt)}" />`,
    `<meta property="og:locale" content="${s.lang === "es" ? "es_CR" : "en_US"}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<script type="application/ld+json">${JSON.stringify(personJsonLd())}</script>`,
  ].join("\n    ");

  const html = template
    .replace(/<html lang="[^"]*">/, `<html lang="${s.lang}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(s.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(s.description)}" />`)
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${s.canonical}" />`)
    .replace("<!--seo-->", head)
    .replace('<div id="root"></div>', `<div id="root">${render(route)}</div>`);

  // "/es" -> es.html; con "cleanUrls" en vercel.json se sirve como /es.
  const out = route === "/" ? path.join(dist, "index.html") : path.join(dist, `${route.slice(1)}.html`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
}

const today = new Date().toISOString().slice(0, 10);
const urls = routes
  .map((r) => {
    const s = seoFor(r);
    return `  <url>
    <loc>${s.canonical}</loc>
    <lastmod>${today}</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="${s.alternates.en}"/>
    <xhtml:link rel="alternate" hreflang="es" href="${s.alternates.es}"/>
  </url>`;
  })
  .join("\n");
fs.writeFileSync(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`
);
fs.writeFileSync(path.join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
fs.rmSync(path.resolve("dist-ssr"), { recursive: true, force: true });
console.log(`Prerendered ${routes.length} routes + sitemap.xml + robots.txt`);
