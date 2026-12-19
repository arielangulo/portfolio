import { content } from "../data/content";
import { useLanguage } from "../context/LanguageContext";

export default function Experience() {
  const { lang } = useLanguage();
  const { experience, ui } = content[lang];

  return (
    <section id="experience" className="section">
      <div className="container">
        <h2>{ui.sections.experience}</h2>
        <ol className="jobs">
          {experience.map((item) => (
            <li key={item.org}>
              <div>
                <h3>{item.org}</h3>
                <p className="jobs__period">{item.period}</p>
              </div>
              <div>
                <p className="jobs__role">{item.role}</p>
                <p>{item.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
