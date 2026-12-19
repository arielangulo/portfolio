import { content } from "../data/content";
import { useLanguage } from "../context/LanguageContext";

export default function Skills() {
  const { lang } = useLanguage();
  const { skills, ui } = content[lang];

  return (
    <section id="skills" className="section">
      <div className="container">
        <h2>{ui.sections.skills}</h2>
        <div className="skills">
          {skills.groups.map((g) => (
            <div key={g.key}>
              <h3>{g.label}</h3>
              <ul>
                {g.items.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
