import { FiGithub, FiLinkedin } from "react-icons/fi";
import { meta, content } from "../data/content";
import { useLanguage } from "../context/LanguageContext";

export default function Contact() {
  const { lang } = useLanguage();
  const { contact } = content[lang].ui;

  return (
    <section id="contact" className="contact">
      <div className="container">
        <h2>{contact.title}</h2>
        <p>{contact.text}</p>
        <a className="contact__mail" href={`mailto:${meta.email}`}>
          {meta.email}
        </a>
        <div className="actions">
          <a className="btn" href={meta.linkedin} target="_blank" rel="noreferrer">
            <FiLinkedin aria-hidden="true" />
            LinkedIn
          </a>
          <a className="btn" href={meta.github} target="_blank" rel="noreferrer">
            <FiGithub aria-hidden="true" />
            GitHub
          </a>
        </div>
      </div>
    </section>
  );
}
