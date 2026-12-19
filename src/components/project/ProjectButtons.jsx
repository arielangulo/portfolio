import { FiBookOpen, FiGlobe, FiGithub, FiFileText } from "react-icons/fi";
import PageLink from "../PageLink";
import { useLanguage } from "../../context/LanguageContext";

// Cada enlace aparece solo si el proyecto lo tiene en content.js. `slug` agrega
// el botón al caso de estudio. El título va oculto para lectores de pantalla:
// varios proyectos tienen un botón "GitHub" y así se distinguen.
export default function ProjectButtons({ slug, title, links, labels, compact = false }) {
  const { path } = useLanguage();
  const extra = [
    [links?.site, FiGlobe, labels.site],
    [links?.github, FiGithub, labels.github],
    [links?.docs, FiFileText, labels.docs],
  ].filter(([href]) => href);
  if (!slug && !extra.length) return null;
  const cls = compact ? "text-link" : "btn";

  return (
    <div className="actions">
      {slug && (
        <PageLink to={path(`/projects/${slug}`)} className="btn btn--solid">
          <FiBookOpen aria-hidden="true" />
          {labels.caseStudy}
          <span className="sr-only">: {title}</span>
        </PageLink>
      )}
      {extra.map(([href, Icon, label]) => (
        <a key={href} href={href} target="_blank" rel="noreferrer" className={cls}>
          <Icon aria-hidden="true" />
          {label}
          <span className="sr-only">: {title}</span>
        </a>
      ))}
    </div>
  );
}
