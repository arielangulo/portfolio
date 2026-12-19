import { meta } from "../data/content";

// Sin año: el HTML viene prerenderizado, y un año calculado en el navegador
// dejaría de coincidir (error de hidratación) al pasar el 1 de enero.
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <span>© {meta.fullName}</span>
        <span>{meta.location}</span>
      </div>
    </footer>
  );
}
