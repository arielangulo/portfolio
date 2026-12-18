import { FiGithub, FiLinkedin, FiMail, FiCheckCircle } from "react-icons/fi";
import NetworkField from "./NetworkField";
import { meta, content } from "../data/content";
import { useLanguage } from "../context/LanguageContext";

export default function Hero() {
  const { lang } = useLanguage();
  const { profile, ui } = content[lang];

  return (
    <section id="top" className="hero">
      <NetworkField />
      <div className="hero__scanline" aria-hidden="true" />
      <div className="container hero__inner">
        <p className="eyebrow hero__eyebrow">
          <span className="hero__pulse" aria-hidden="true" />
          {meta.location} · {ui.hero.eyebrowSuffix}
        </p>
        <div className="hero__identity">
          {meta.photo && (
            <div className="hero__photo">
              <img src={meta.photo} alt={meta.fullName} width="96" height="96" />
            </div>
          )}
          <h1 className="hero__title">{meta.fullName}</h1>
        </div>
        <p className="hero__role">{profile.role}</p>
        <p className="hero__tagline">{profile.tagline}</p>
        <p className="hero__badge">
          <FiCheckCircle aria-hidden="true" />
          {ui.hero.badge}
        </p>
        <div className="hero__actions">
          <a className="btn btn-solid" href="#projects">
            {ui.hero.viewProjects}
          </a>
          <a className="btn" href="#contact">
            {ui.hero.contactMe}
          </a>
          <div className="hero__social">
            <a href={meta.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <FiLinkedin aria-hidden="true" />
            </a>
            <a href={meta.github} target="_blank" rel="noreferrer" aria-label="GitHub">
              <FiGithub aria-hidden="true" />
            </a>
            <a href={`mailto:${meta.email}`} aria-label="Email">
              <FiMail aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
      <a className="hero__scroll" href="#about" aria-hidden="true" tabIndex={-1}>
        <span />
      </a>
    </section>
  );
}
