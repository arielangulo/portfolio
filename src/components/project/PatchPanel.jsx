import PageLink from "../PageLink";
import ProjectStatus from "./ProjectStatus";
import ProjectButtons from "./ProjectButtons";
import { useLanguage } from "../../context/LanguageContext";

// Proyectos que no van en el rack: un patch panel con un puerto por proyecto.
export default function PatchPanel({ title, projects, labels }) {
  const { path } = useLanguage();
  return (
    <section className="section more" aria-labelledby="more-title">
      <div className="container">
        <h2 id="more-title" className="h3">{title}</h2>
        <ul className="panel">
          {projects.map((p) => (
            <li key={p.slug} id={`project-${p.slug}`}>
              <Jack />
              <div>
                <h3>
                  <PageLink to={path(`/projects/${p.slug}`)}>{p.title}</PageLink>
                </h3>
                <ProjectStatus status={p.status} />
                <p className="panel__summary">{p.summary}</p>
                {p.tech?.length > 0 && <p className="panel__tech">{p.tech.join(", ")}</p>}
                <ProjectButtons links={p.links} title={p.title} labels={labels} compact />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// Puerto RJ45 visto de frente.
function Jack() {
  return (
    <svg className="jack" viewBox="0 0 64 60" width="64" height="60" aria-hidden="true">
      <rect className="jack__plate" x="1" y="1" width="62" height="58" rx="7" />
      <path className="jack__hole" d="M11 14h42v28H43v6H21v-6H11z" />
      <path className="jack__pins" d="M18 14v8M22 14v8M26 14v8M30 14v8M34 14v8M38 14v8M42 14v8M46 14v8" />
      <circle className="jack__led" cx="12" cy="51" r="3" />
      <circle className="jack__led jack__led--off" cx="52" cy="51" r="3" />
    </svg>
  );
}
