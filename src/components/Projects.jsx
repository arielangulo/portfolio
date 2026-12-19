import { content } from "../data/content";
import { useLanguage } from "../context/LanguageContext";
import Wires from "../rack/Wires";
import { splitProjects } from "../rack/units";
import ProjectCard from "./project/ProjectCard";
import PatchPanel from "./project/PatchPanel";

export default function Projects() {
  const { lang } = useLanguage();
  const { projects, ui } = content[lang];
  const { racked, rest } = splitProjects(projects);

  return (
    <>
      <section id="projects" className="projects">
        {racked.length > 0 && <Wires count={racked.length} />}
        <div className="container projects__grid">
          <h2>{ui.sections.projects}</h2>
          <div className="projects__cards">
            {racked.map((p, i) => (
              <ProjectCard key={p.slug} project={p} index={i} labels={ui.project} />
            ))}
          </div>
          <div className="projects__gutter" data-gutter aria-hidden="true" />
        </div>
      </section>
      {rest.length > 0 && <PatchPanel title={ui.sections.moreProjects} projects={rest} labels={ui.project} />}
    </>
  );
}
