'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import styles from './PresentationSection.module.css';

gsap.registerPlugin(ScrollTrigger);

// Nº de peldaños del borde superior y separación (en progreso 0-1) entre el
// arranque de la revelación de cada uno: cuanto más grande el delay, más
// "escalonada" se ve la transición. El retraso de cada columna se mide por
// su distancia a la columna central, así que el escalón del medio se
// revela primero y el efecto se expande hacia los dos lados a la vez.
const COLUMNS = 5;
const CENTER_COLUMN = Math.floor(COLUMNS / 2);
const MAX_DISTANCE = Math.max(CENTER_COLUMN, COLUMNS - 1 - CENTER_COLUMN);
const COLUMN_DELAY = 0.12;

// Construye un clip-path poligonal con un borde superior en forma de
// escalera a partir de un progreso 0 (oculto del todo) a 1 (rectángulo
// recto, imagen visible entera). Cada columna tiene su propio progreso
// local, desfasado según su distancia al centro, así que a medio camino
// las columnas quedan a alturas distintas -> silueta de escalones que
// crece desde el centro hacia los bordes.
function buildStairClipPath(progress) {
  const totalDelay = MAX_DISTANCE * COLUMN_DELAY;
  const colWidth = 100 / COLUMNS;
  const ys = [];
  for (let i = 0; i < COLUMNS; i += 1) {
    const delay = Math.abs(i - CENTER_COLUMN) * COLUMN_DELAY;
    const local = gsap.utils.clamp(0, 1, (progress - delay) / (1 - totalDelay));
    ys.push(100 * (1 - local));
  }

  const points = ['0% 100%'];
  for (let i = 0; i < COLUMNS; i += 1) {
    const xStart = i * colWidth;
    const xEnd = (i + 1) * colWidth;
    points.push(`${xStart}% ${ys[i]}%`);
    points.push(`${xEnd}% ${ys[i]}%`);
  }
  points.push('100% 100%');

  return `polygon(${points.join(', ')})`;
}

export default function PresentationSection() {
  const sectionRef = useRef(null);
  const frameRef = useRef(null);
  const imageWrapRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const frame = frameRef.current;
    const imageWrap = imageWrapRef.current;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion) {
      frame.style.clipPath = buildStairClipPath(1);
      return undefined;
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top 90%',
        // Distancia fija (en alturas de viewport) desde el start, en vez de
        // una posición compuesta tipo 'center top+=X%': es la forma estándar
        // de GSAP para un offset relativo y evita ambigüedades al combinar
        // una palabra clave con un porcentaje en el mismo string.
        end: () => `+=${window.innerHeight * 2}`,
        onUpdate: (self) => {
          frame.style.clipPath = buildStairClipPath(self.progress);
        },
      });

      // Parallax: la imagen se mueve más despacio que el resto del scroll
      // (recorre menos distancia que la propia sección), dando sensación
      // de profundidad.
      gsap.fromTo(
        imageWrap,
        { y: -50 },
        {
          y: 50,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        },
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className={styles.section}>
      <div className={styles.backdrop} aria-hidden="true" />
      <div ref={frameRef} className={styles.frame}>
        <div ref={imageWrapRef} className={styles.imageWrap}>
          <Image
            src="/images/presentacion.jpg"
            alt="Presentación"
            fill
            sizes="100vw"
            className={styles.image}
          />
        </div>
      </div>
    </section>
  );
}
