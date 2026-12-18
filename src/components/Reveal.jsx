import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Aparición suave al hacer scroll. El contenido es visible por defecto (y en
// el HTML prerenderizado); solo se oculta si JS está activo y el usuario no
// pidió reducir movimiento.
export default function Reveal() {
  const { pathname } = useLocation();

  useEffect(() => {
    const els = [...document.querySelectorAll(".reveal:not(.is-visible)")];
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    document.documentElement.classList.add("has-reveal");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return null;
}
