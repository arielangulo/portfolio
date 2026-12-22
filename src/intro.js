// Animación de entrada de la portada. El script de index.html pone data-intro en
// <html> antes de pintar y styles/intro.css hace el resto, así arranca sin
// esperar a React. Aquí solo se sabe cuándo terminó, para quitar la marca (que no
// se repita al volver de un proyecto) y para que el 3D no compita con ella.
let done;

export function introDone() {
  done ??= wait();
  return done;
}

async function wait() {
  const root = document.documentElement;
  if (!("intro" in root.dataset)) return;
  const hero = document.getElementById("top");
  await Promise.allSettled((hero?.getAnimations({ subtree: true }) ?? []).map((a) => a.finished));
  delete root.dataset.intro;
}
