import { content } from "../data/content";
import { useLanguage } from "../context/LanguageContext";

export default function Skills() {
  const { lang } = useLanguage();
  const { skills, certifications, ui } = content[lang];

  return (
    <section id="skills" className="section">
      <div className="container">
        <div className="section-head reveal">
          <span className="section-tag"><span className="section-num">04</span>{ui.sections.skills}</span>
          <span className="section-rule" />
        </div>
        <div className="skills__grid">
          {skills.groups.map((g) => (
            <div className="card skills__card reveal" key={g.key}>
              <h3 className="skills__label">{g.label}</h3>
              <div className="tag-row">
                {g.items.map((s) => (
                  <span className="tag" key={s}>
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="certs reveal">
          <h3 className="skills__label">{ui.sections.certifications}</h3>
          <ul className="certs__list">
            {certifications.map((c) => (
              <li key={c.name} className="certs__item">
                <span className={`certs__dot ${c.done ? "certs__dot--done" : ""}`} aria-hidden="true" />
                <span>
                  {c.url ? (
                    <a href={c.url} target="_blank" rel="noreferrer">
                      {c.name}
                    </a>
                  ) : (
                    c.name
                  )}
                </span>
                <span className={`tag ${c.done ? "tag--done" : ""}`}>{c.status}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
