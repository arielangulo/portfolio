import Section from "./Section";

export default function ChallengeSection({ title, challenges, labels }) {
  if (!challenges || challenges.length === 0) return null;
  return (
    <Section title={title}>
      {challenges.map((c, i) => (
        <div className="challenge" key={i}>
          <div>
            <h3>{labels.problem}</h3>
            <p>{c.problem}</p>
          </div>
          <div>
            <h3>{labels.solution}</h3>
            <p>{c.solution}</p>
          </div>
        </div>
      ))}
    </Section>
  );
}
