// Primitivo compartido por las secciones del Case Study: título a la izquierda,
// contenido a la derecha.
export default function Section({ title, children, id }) {
  if (!children) return null;
  return (
    <section className="case-section" id={id}>
      <h2>{title}</h2>
      <div className="case-section__body">{children}</div>
    </section>
  );
}
