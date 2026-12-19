// Imagen del proyecto: logo o captura (`image`) o un mosaico con las piezas del
// sistema (`mosaic`). Sin ninguno de los dos, arma el mosaico con `tech`.
export default function ProjectMedia({ project, eager = false }) {
  const { slug, title, image, imageAlt, imageFit, imageBg = "dark", mosaic, tech } = project;
  const style = { viewTransitionName: `media-${slug}` };

  if (!image) {
    return (
      <ul className="media media--mosaic" style={style}>
        {(mosaic ?? tech ?? []).slice(0, 4).map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    );
  }
  return (
    <div className={`media media--${imageBg} ${imageFit === "cover" ? "media--cover" : ""}`} style={style}>
      <img src={image} alt={imageAlt ?? title} loading={eager ? "eager" : "lazy"} decoding="async" />
    </div>
  );
}
