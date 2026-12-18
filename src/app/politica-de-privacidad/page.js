import Menu from "../../components/Menu";

export const metadata = {
  title: "Política de privacidad",
  description: "Cómo trata eloyblanco&co los datos personales y los datos de las cuentas publicitarias de sus clientes.",
};

const wrap = {
  paddingTop: "clamp(80px, 12vw, 120px)",
  paddingBottom: "80px",
  paddingLeft: "24px",
  paddingRight: "24px",
  maxWidth: "760px",
  margin: "0 auto",
  lineHeight: 1.6,
};

const h2 = { marginTop: "2.2em", marginBottom: "0.5em", fontSize: "1.3rem" };

export default function PoliticaDePrivacidad() {
  return (
    <>
      <Menu />
      <main style={wrap}>
        <h1>Política de privacidad</h1>
        <p>Última actualización: 18 de diciembre de 2026.</p>

        <h2 style={h2}>1. Quién es el responsable</h2>
        <p>
          El responsable del tratamiento de los datos es Eloy Blanco (eloyblanco&amp;co), profesional de
          marketing digital y publicidad online. Para cualquier cuestión sobre privacidad puedes escribir a{" "}
          <a href="mailto:hola@eloyblanco.com">hola@eloyblanco.com</a>.
        </p>

        <h2 style={h2}>2. Qué datos tratamos y para qué</h2>
        <p>
          <strong>Contacto.</strong> Si nos escribes por correo electrónico, usamos tu nombre, tu dirección de
          correo y lo que nos cuentes solo para responderte y, si llegamos a un acuerdo, para prestar el servicio.
          La base legal es tu consentimiento al escribirnos y, en su caso, la relación contractual.
        </p>
        <p>
          <strong>Clientes.</strong> Para gestionar las campañas de nuestros clientes tratamos los datos de
          contacto y facturación necesarios para la relación profesional, que se conservan mientras dure y
          durante los plazos que exige la normativa fiscal.
        </p>
        <p>
          <strong>Navegación.</strong> Esta web no tiene formularios ni herramientas de analítica o publicidad,
          y no instala cookies propias. El proveedor de alojamiento puede registrar datos técnicos (como la
          dirección IP) para el funcionamiento y la seguridad del servicio.
        </p>

        <h2 style={h2}>3. Datos de Google (Google Ads API)</h2>
        <p>
          Usamos una aplicación propia, conectada con la Google Ads API mediante OAuth, para consultar y
          gestionar las cuentas de Google Ads que nuestros clientes nos han dado acceso a administrar. Con ella
          leemos datos de esas cuentas (campañas, presupuestos, métricas, términos de búsqueda y conversiones)
          y, solo con autorización, aplicamos los cambios acordados con el cliente.
        </p>
        <p>
          Estos datos se usan únicamente para prestar el servicio de gestión publicitaria y preparar informes al
          propio cliente. No se venden, no se ceden a terceros con fines publicitarios y no se usan para
          entrenar modelos de inteligencia artificial generalistas. El uso y la transferencia de la información
          recibida de las API de Google se ajustan a la{" "}
          <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer">
            Política de datos de usuario de los servicios de las API de Google
          </a>
          , incluidos los requisitos de uso limitado.
        </p>
        <p>
          Puedes retirar el acceso en cualquier momento desde la página de permisos de tu cuenta de Google
          (myaccount.google.com/permissions) o escribiéndonos.
        </p>

        <h2 style={h2}>4. Con quién se comparten</h2>
        <p>
          No cedemos datos a terceros salvo obligación legal. Usamos proveedores que actúan como encargados del
          tratamiento (alojamiento web, correo electrónico, almacenamiento en la nube y herramientas de gestión),
          con las garantías que exige el Reglamento General de Protección de Datos.
        </p>

        <h2 style={h2}>5. Tus derechos</h2>
        <p>
          Puedes pedir el acceso, la rectificación, la supresión, la oposición, la limitación o la portabilidad
          de tus datos escribiendo a <a href="mailto:hola@eloyblanco.com">hola@eloyblanco.com</a>. Si crees que
          no hemos atendido bien tu solicitud, puedes reclamar ante la Agencia Española de Protección de Datos
          (www.aepd.es).
        </p>

        <h2 style={h2}>6. Cambios</h2>
        <p>
          Si cambiamos esta política, publicaremos aquí la versión nueva con su fecha de actualización.
        </p>
      </main>
    </>
  );
}
