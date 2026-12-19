import { Suspense, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { LanguageProvider } from "./context/LanguageContext";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import About from "./components/About";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import Skills from "./components/Skills";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import ProjectCaseStudy from "./pages/ProjectCaseStudy";
import Head from "./components/Head";

function Home() {
  // Al volver de un caso de estudio a "/#projects", React Router cambia la URL
  // pero no baja hasta la sección.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, []);

  return (
    <>
      <Hero />
      {/* Nada suspende: cada límite hace que React hidrate esa parte en una tarea
          aparte, así la carga no bloquea el teléfono de un solo golpe. */}
      <Suspense>
        <Projects />
      </Suspense>
      <Suspense>
        <About />
        <Experience />
      </Suspense>
      <Suspense>
        <Skills />
        <Contact />
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <Head />
      <Nav />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects/:slug" element={<ProjectCaseStudy />} />
          <Route path="/es" element={<Home />} />
          <Route path="/es/projects/:slug" element={<ProjectCaseStudy />} />
        </Routes>
      </main>
      <Footer />
    </LanguageProvider>
  );
}
