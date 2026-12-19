import Section from "./Section";
import Flow from "../project/Flow";

export default function ArchitectureSection({ title, text, diagram, flow }) {
  if (!text) return null;
  return (
    <Section title={title}>
      <p>{text}</p>
      <Flow steps={flow} />
      {diagram && <img className="case-diagram" src={diagram} alt="" loading="lazy" />}
    </Section>
  );
}
