import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiMenu, FiX } from "react-icons/fi";
import { meta, content } from "../data/content";
import { useLanguage } from "../context/LanguageContext";

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { lang, toggleLang, path } = useLanguage();
  const t = content[lang].ui;
  const home = path("/");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: `${home}#about`, label: t.nav.profile },
    { href: `${home}#experience`, label: t.nav.experience },
    { href: `${home}#projects`, label: t.nav.projects },
    { href: `${home}#skills`, label: t.nav.skills },
    { href: `${home}#contact`, label: t.nav.contact },
  ];

  return (
    <header className={`nav ${scrolled || open ? "nav--scrolled" : ""}`}>
      <div className="container nav__inner">
        <Link to={home} className="nav__brand" aria-label={meta.fullName} onClick={() => setOpen(false)}>
          <span className="nav__brand-mark">AA</span>
          <span className="nav__brand-name">{meta.fullName}</span>
        </Link>
        <nav
          id="main-nav"
          className={`nav__links ${open ? "is-open" : ""}`}
          aria-label={lang === "es" ? "Navegación principal" : "Main navigation"}
        >
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="nav__actions">
          <button
            type="button"
            className="lang-toggle"
            onClick={toggleLang}
            aria-label="Cambiar idioma / Switch language"
          >
            <span className={lang === "es" ? "is-active" : ""}>ES</span>
            <span className="lang-toggle__sep">/</span>
            <span className={lang === "en" ? "is-active" : ""}>EN</span>
          </button>
          <a className="btn nav__cta" href={lang === "es" ? meta.cvUrlEs : meta.cvUrl}>
            {t.nav.cv}
          </a>
          <button
            type="button"
            className="nav__menu"
            aria-expanded={open}
            aria-controls="main-nav"
            aria-label={t.nav.menu}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
