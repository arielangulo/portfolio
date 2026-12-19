export default function ProjectTechStack({ tech }) {
  if (!tech?.length) return null;
  return (
    <ul className="tags">
      {tech.map((name) => (
        <li key={name}>{name}</li>
      ))}
    </ul>
  );
}
