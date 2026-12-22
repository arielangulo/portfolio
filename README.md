# Ariel Angulo Méndez — Portfolio

Personal site of Ariel Angulo Méndez, Computer Science Engineer and Cloud Services Engineer at Akamai, based in Costa Rica.

**Live site:** https://www.arielangulo.com

## Built with

- **React + Vite**, prerendered to static HTML for every route in English (`/`) and Spanish (`/es`)
- **Three.js** for the 3D rack in the hero, loaded after the page. Without WebGL, or with reduced motion, the prerendered SVG of the same rack stays in place
- **Host Grotesk**, self-hosted
- Light and dark themes: they follow the system, and the nav button overrides it

## Structure

- `src/data/content.js`: all the text, projects and links. Start here to edit the site; the template for a new project is at the top
- `src/rack/`: the rack. `layout.js` holds the geometry shared by the static SVG, the 3D scene and the cables that run down the page
- `src/styles/intro.css` and `src/intro.js`: the entrance animation of the home page. Pure CSS over the prerendered SVG; skipped with reduced motion, without JS and when arriving at a section link
- `src/styles/tokens.css`: colors and type sizes for both themes
- `scripts/prerender.mjs` and `src/seo.js`: static HTML, metadata, sitemap

The first three projects with `featured: true` are shown as devices in the rack, each with a cable to its card. The rest go to "More projects".

## Commands

```bash
npm run dev
npm run build
```

## Contact

- Email: arielangulomendez@gmail.com
- LinkedIn: https://www.linkedin.com/in/ariel-angulo-mendez
- GitHub: https://github.com/arielangulo
