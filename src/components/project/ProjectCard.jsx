import PageLink from "../PageLink";
import ProjectStatus from "./ProjectStatus";
import ProjectButtons from "./ProjectButtons";
import ProjectMedia from "./ProjectMedia";
import Flow from "./Flow";
import { useLanguage } from "../../context/LanguageContext";

// Tarjeta de un proyecto del rack. El cable llega al puerto de la derecha.
// Todo el detalle técnico vive en el Case Study (/projects/:slug).
export default function ProjectCard({ project, index, labels }) {
  const { path } = useLanguage();
  const { slug, title, status, summary, links, flow } = project;

  return (
    <article className={`unit rk-c${index}`} id={`project-${slug}`}>
      <ProjectMedia project={project} />
      <div className="unit__text">
        <ProjectStatus status={status} />
        <h3>
          <PageLink to={path(`/projects/${slug}`)}>{title}</PageLink>
        </h3>
        <p className="unit__summary">{summary}</p>
        <Flow steps={flow} />
        <ProjectButtons slug={slug} title={title} links={links} labels={labels} />
      </div>
      <span className="unit__port" data-port aria-hidden="true">
        <i style={{ "--i": index }} />
      </span>
    </article>
  );
}
