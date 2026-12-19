import { FiArrowUpRight } from "react-icons/fi";
import { meta, content } from "../data/content";
import { useLanguage } from "../context/LanguageContext";

export default function About() {
  const { lang } = useLanguage();
  const { about, certifications, ui } = content[lang];

  return (
    <section id="about" className="section">
      <div className="container about">
        <picture>
          <source srcSet={meta.photoWebp} type="image/webp" />
          <img className="about__photo" src={meta.photo} alt={meta.fullName} width="560" height="560" loading="lazy" decoding="async" />
        </picture>
        <div className="about__body">
          <h2>{about.lede}</h2>
          {about.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <h3 className="sr-only">{ui.sections.certifications}</h3>
          <ul className="certs">
            {certifications.map((c) => (
              <li key={c.name}>
                {c.url ? (
                  <a href={c.url} target="_blank" rel="noreferrer">
                    {c.name}
                    <FiArrowUpRight aria-hidden="true" />
                  </a>
                ) : (
                  c.name
                )}
                <span>{c.status}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
