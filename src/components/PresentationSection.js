'use client';

import { useRef } from 'react';
import Image from 'next/image';

import useFadeInView from '@/hooks/useFadeInView';
import useLinesReveal from '@/hooks/useLinesReveal';
import styles from './PresentationSection.module.css';

export default function PresentationSection() {
  const sectionRef = useRef(null);
  const imageOneRef = useRef(null);
  const contentRef = useRef(null);
  const imageTwoRef = useRef(null);
  const eyebrowRef = useRef(null);
  const titleRef = useRef(null);
  const paragraph1Ref = useRef(null);
  const paragraph2Ref = useRef(null);
  const paragraph3Ref = useRef(null);

  // Cada imagen hace fade (solo opacity) por su cuenta en cuanto ELLA entra
  // en el viewport, no cuando lo hace la sección: como están a distinta
  // altura (imageOne más abajo, imageTwo más arriba), no se disparan a la
  // vez.
  useFadeInView(imageOneRef);
  useFadeInView(imageTwoRef);

  // La sensación de "acercamiento" al texto ya no es un ScrollTrigger
  // manual: la lleva ScrollSmoother (ver SmoothScrollProvider), vía el
  // atributo data-speed en el JSX de abajo. Con effects:true, cualquier
  // elemento con data-speed > 1 se mueve más rápido que el scroll normal
  // mientras atraviesa el viewport, adelantándose al resto del contenido.

  // Mismo efecto que el segundo título del Hero (líneas bajo máscara que
  // suben a su sitio), aplicado en orden: eyebrow -> título -> párrafos.
  // Cada párrafo se pasa por separado (no el contenedor .body entero):
  // SplitText reparte en líneas el CONTENIDO de cada elemento que recibe,
  // así que partir el bloque completo de un tirón fusionaba las líneas de
  // los 3 <p> en una sola secuencia y se comía el margen entre párrafos.
  //
  // El trigger es contentRef, no sectionRef: la sección entera es mucho más
  // alta que el bloque de texto (las imágenes se salen por arriba/abajo de
  // ella), así que disparar en cuanto la sección asomaba dejaba el texto
  // revelado casi en el borde de la pantalla, apenas visible.
  useLinesReveal(contentRef, [eyebrowRef, titleRef, paragraph1Ref, paragraph2Ref, paragraph3Ref]);

  return (
    <section ref={sectionRef} className={styles.section}>
      <div ref={imageOneRef} className={styles.imageOne} data-speed="1.3">
        <Image
          src="/images/presentacion.jpg"
          alt="Eloy Blanco trabajando"
          fill
          sizes="(max-width: 860px) 90vw, 32vw"
          className={styles.image}
        />
      </div>

      <div ref={contentRef} className={styles.content} data-speed="1">
        <p ref={eyebrowRef} className={styles.eyebrow}>El arte del marketing.</p>
        <h2 ref={titleRef} className={styles.title}>Storytelling</h2>
        <div className={styles.body}>
          <p ref={paragraph1Ref}>
            Texto de ejemplo: llevo varios años ayudando a agencias y empresas a
            ordenar su publicidad digital y a convertir datos dispersos en
            decisiones claras. Este párrafo es un placeholder para probar cómo
            se comporta el layout con un bloque de longitud real.
          </p>
          <p ref={paragraph2Ref}>
            Combino Paid Media, analítica y automatización para que cada euro
            invertido tenga un porqué. En vez de mirar cada canal por separado,
            construyo el hilo que conecta el anuncio con el dato y el dato con
            la siguiente decisión.
          </p>
          <p ref={paragraph3Ref}>
            El resultado no es una plantilla cerrada, sino un sistema que se
            adapta al negocio: paneles a medida, automatizaciones de reporting y
            una forma de trabajar que prioriza lo que de verdad mueve la aguja.
          </p>
        </div>
      </div>

      <div ref={imageTwoRef} className={styles.imageTwo} data-speed="1.3">
        <Image
          src="/images/presentacion2.jpg"
          alt="Detalle de trabajo"
          fill
          sizes="(max-width: 860px) 90vw, 32vw"
          className={styles.image}
        />
      </div>
    </section>
  );
}
