import { Suspense, useEffect } from "react";
import { meta, content } from "../data/content";
import { useLanguage } from "../context/LanguageContext";
import RackStage from "../rack/RackStage";
import { rackUnits, splitProjects } from "../rack/units";
import { introDone } from "../intro";

export default function Hero() {
  const { lang } = useLanguage();
  const { profile, projects, ui } = content[lang];
  const { racked } = splitProjects(projects);

  useEffect(() => {
    introDone();
  }, []);

  return (
    <section id="top" className="hero">
      <div className="hero__text">
        {/* Nombre en la primera línea, segundo apellido abajo; el texto del h1 no cambia. */}
        <h1>
          <span>{meta.name}</span>
          <span>{meta.fullName.slice(meta.name.length)}</span>
        </h1>
        <p className="hero__role">{profile.role}</p>
        <p className="hero__tagline">{profile.tagline}</p>
        <div className="hero__actions">
          <a className="btn btn--solid" href="#projects">
            {ui.hero.viewProjects}
          </a>
          <a className="btn" href="#contact">
            {ui.hero.contactMe}
          </a>
        </div>
      </div>
      <Suspense>
        <RackStage units={rackUnits(racked)} slugs={racked.map((p) => p.slug)} />
      </Suspense>
    </section>
  );
}
