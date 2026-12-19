import { flushSync } from "react-dom";
import { Link, useNavigate } from "react-router-dom";

// Link con transición entre páginas (View Transitions). Donde no existe, o si
// el usuario pidió menos movimiento, navega normal.
export default function PageLink({ to, onClick, ...props }) {
  const navigate = useNavigate();
  return (
    <Link
      {...props}
      to={to}
      onClick={(e) => {
        onClick?.(e);
        const plain = e.button === 0 && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);
        if (e.defaultPrevented || !plain || !document.startViewTransition) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        e.preventDefault();
        document.startViewTransition(() => flushSync(() => navigate(to)));
      }}
    />
  );
}
