import { useMemo, useCallback } from "react";
import Particles, { ParticlesProvider, useParticlesProvider } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";

// Fondo de partículas conectadas: se lee como una topología de red /
// mapa de tráfico, coherente con el perfil de networking + cloud.
// El provider envuelve solo el fondo: si envolviera toda la app, nada se
// renderizaría hasta cargar el engine (y el prerender saldría vacío).
const initEngine = async (engine) => {
  await loadSlim(engine);
};

export default function NetworkField() {
  return (
    <ParticlesProvider init={initEngine}>
      <Field />
    </ParticlesProvider>
  );
}

function Field() {
  const { loaded } = useParticlesProvider();

  const options = useMemo(
    () => ({
      fullScreen: { enable: false },
      background: { color: "transparent" },
      fpsLimit: 60,
      detectRetina: true,
      particles: {
        number: {
          value: 50,
          density: { enable: true, area: 900 },
        },
        color: { value: ["#7C9473", "#EDE8DA", "#4E5F45"] },
        opacity: { value: { min: 0.12, max: 0.45 } },
        size: { value: { min: 1, max: 2.6 } },
        twinkle: {
          particles: {
            enable: true,
            color: "#A8C398",
            frequency: 0.04,
            opacity: 0.8,
          },
        },
        links: {
          enable: true,
          distance: 135,
          color: "#4E5F45",
          opacity: 0.28,
          width: 1,
        },
        move: {
          enable: true,
          speed: 0.7,
          direction: "none",
          random: true,
          straight: false,
          outModes: { default: "bounce" },
        },
      },
      interactivity: {
        events: {
          onHover: { enable: true, mode: "grab" },
          resize: { enable: true },
        },
        modes: {
          grab: { distance: 150, links: { opacity: 0.55 } },
        },
      },
    }),
    []
  );

  const particlesLoaded = useCallback(async () => {}, []);

  if (!loaded) return null;

  return (
    <Particles
      id="network-field"
      className="network-field"
      options={options}
      particlesLoaded={particlesLoaded}
    />
  );
}