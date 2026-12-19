import { FiArrowLeft } from "react-icons/fi";
import PageLink from "../PageLink";
import ProjectStatus from "../project/ProjectStatus";
import ProjectButtons from "../project/ProjectButtons";
import ProjectMedia from "../project/ProjectMedia";
import ArchitectureSection from "./ArchitectureSection";
import ContributionSection from "./ContributionSection";
import ChallengeSection from "./ChallengeSection";
import ResultsSection from "./ResultsSection";
import LessonsSection from "./LessonsSection";
import TechStackSection from "./TechStackSection";
import ProjectGallery from "./ProjectGallery";
import Section from "./Section";
import { useLanguage } from "../../context/LanguageContext";

export default function CaseStudyLayout({ project, labels }) {
  const { path } = useLanguage();
  const { title, status, summary, tech, links, flow, caseStudy } = project;
  const media = caseStudy.heroImage ? { ...project, image: caseStudy.heroImage, imageFit: "cover" } : project;

  return (
    <article className="case container">
      <PageLink to={path("/") + "#projects"} className="text-link case__back">
        <FiArrowLeft aria-hidden="true" />
        {labels.back}
      </PageLink>
      <header className="case__head">
        <div>
          <ProjectStatus status={status} />
          <h1>{title}</h1>
          <p className="case__summary">{summary}</p>
          <ProjectButtons title={title} links={links} labels={labels} />
        </div>
        <ProjectMedia project={media} eager />
      </header>

      <Section title={labels.objective}>
        <p>{caseStudy.objective}</p>
      </Section>
      <ArchitectureSection
        title={labels.architecture}
        text={caseStudy.architecture}
        diagram={caseStudy.architectureDiagram}
        flow={flow}
      />
      <TechStackSection title={labels.techStack} tech={tech} />
      <ContributionSection title={labels.contribution} text={caseStudy.contribution} />
      <ChallengeSection title={labels.challenges} challenges={caseStudy.challenges} labels={labels} />
      <ResultsSection title={labels.results} text={caseStudy.results} />
      <ProjectGallery title={labels.gallery} images={caseStudy.gallery} />
      <LessonsSection title={labels.lessons} text={caseStudy.lessons} />
    </article>
  );
}
