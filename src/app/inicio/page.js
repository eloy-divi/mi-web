import DotGrid from "../../components/DotGrid";
import FloatingMenu from "../../components/FloatingMenu";
import Hero from "../../components/Hero";
import PresentationSection from "../../components/PresentationSection";
import LogosSection from "../../components/LogosSection";
import ProjectsIntro from "../../components/ProjectsIntro";
import ProjectsArchive from "../../components/ProjectsArchive";

export default function Inicio() {
  return (
    <>
      <DotGrid />
      <FloatingMenu />
      <Hero />
      <PresentationSection />
      <LogosSection />
      <ProjectsIntro />
      <ProjectsArchive />
      {/* Placeholder temporal: solo para dar recorrido de scroll debajo de
          PresentationSection y poder ver/ajustar su efecto con margen.
          Quitar cuando haya contenido real ahí debajo. */}
      <section
        style={{
          height: '150vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--color-secondary)',
        }}
      >
        Próximo contenido
      </section>
    </>
  );
}
