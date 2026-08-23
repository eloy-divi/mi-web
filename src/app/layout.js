import "./globals.css";
import { funnelDisplay, bricolageGrotesque, syne } from "./fonts" // ✅ este sí existe
import SmoothScrollProvider from "../components/SmoothScrollProvider";

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.eloyblanco.com"),
  title: {
    default: "Eloy Blanco",
    template: "%s · Eloy Blanco",
  },
  description: "Portfolio y servicios.",
  openGraph: {
    type: "website",
    url: "/",
    title: "Eloy Blanco",
    description: "Portfolio y servicios.",
    siteName: "Eloy Blanco",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="es"
      className={`${funnelDisplay.className} ${bricolageGrotesque.variable} ${syne.variable}`}
    >
      <head>
        {/* El navegador restaura la posición de scroll al recargar (scroll
            restoration); esto lo desactiva y fuerza el inicio en la parte
            de arriba en cada carga, en vez de quedarse donde se refrescó.
            Tiene que ir en un <script> síncrono en <head>, antes de que el
            navegador aplique su propia restauración. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "if('scrollRestoration' in history){history.scrollRestoration='manual';}window.scrollTo(0,0);",
          }}
        />
      </head>
      <body>
        <SmoothScrollProvider>
          <main>{children}</main>
        </SmoothScrollProvider>
        {/* Fuera de #smooth-wrapper a propósito: ScrollSmoother transforma
            #smooth-content para suavizar el scroll, y un transform en un
            ancestro rompe `position: fixed` en sus descendientes (pasan a
            comportarse como `position: absolute` respecto a él). DotGrid y
            FloatingMenu, que sí deben quedarse fijos al viewport, hacen
            portal aquí en vez de renderizarse dentro de {children}. */}
        <div id="fixed-layer" />
      </body>
    </html>
  );
}

