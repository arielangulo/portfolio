import { useEffect, useState } from "react";
import { FiMenu, FiMoon, FiSun, FiX } from "react-icons/fi";
import { meta, content } from "../data/content";
import { useLanguage } from "../context/LanguageContext";
import { toggleTheme } from "../theme";
import PageLink from "./PageLink";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const { lang, toggleLang, path } = useLanguage();
  const t = content[lang].ui.nav;
  const home = path("/");
  const cv = lang === "es" ? meta.cvUrlEs : meta.cvUrl;

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = [
    { href: `${home}#projects`, label: t.projects },
    { href: `${home}#about`, label: t.profile },
    { href: `${home}#experience`, label: t.experience },
    { href: `${home}#skills`, label: t.skills },
    { href: `${home}#contact`, label: t.contact },
  ];

  return (
    <header className="nav">
      <a className="skip" href="#main">
        {t.skip}
      </a>
      <div className="container nav__inner">
        <PageLink to={home} className="nav__brand" onClick={() => setOpen(false)}>
          {meta.name}
        </PageLink>
        <nav
          id="main-nav"
          className={open ? "nav__links is-open" : "nav__links"}
          aria-label={lang === "es" ? "Navegación principal" : "Main navigation"}
        >
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <a className="nav__links-cv" href={cv}>
            {t.cv}
          </a>
        </nav>
        <div className="nav__actions">
          <button type="button" className="lang" onClick={toggleLang} aria-label={lang === "es" ? "ES / EN, switch to English" : "ES / EN, cambiar a español"}>
            <span className={lang === "es" ? "is-active" : undefined}>ES</span>
            <span aria-hidden="true">/</span>
            <span className={lang === "en" ? "is-active" : undefined}>EN</span>
          </button>
          {/* Los dos estados están en el HTML; el CSS muestra el que corresponde. */}
          <button type="button" className="icon-btn" onClick={toggleTheme}>
            <span className="only-light">
              <FiMoon aria-hidden="true" />
              <span className="sr-only">{t.toDark}</span>
            </span>
            <span className="only-dark">
              <FiSun aria-hidden="true" />
              <span className="sr-only">{t.toLight}</span>
            </span>
          </button>
          <a className="btn nav__cv" href={cv}>
            {t.cv}
          </a>
          <button
            type="button"
            className="icon-btn nav__menu"
            aria-expanded={open}
            aria-controls="main-nav"
            aria-label={t.menu}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
