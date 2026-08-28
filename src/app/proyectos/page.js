import Menu from "../../components/Menu";

export default function Proyectos() {
  return (
    <>
      <Menu />
      {/* padding-top: deja hueco para la barra fija de Menu; página
          placeholder, se quitará cuando haya diseño real. */}
      <main style={{ paddingTop: 'clamp(80px, 12vw, 120px)' }}>
        <h1>Proyectos</h1>
      </main>
    </>
  );
}
