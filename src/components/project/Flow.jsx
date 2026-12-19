// Pasos de la arquitectura, en orden, unidos por una línea.
export default function Flow({ steps }) {
  if (!steps?.length) return null;
  return (
    <ol className="flow">
      {steps.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ol>
  );
}
