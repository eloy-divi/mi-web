'use client';

import { useRef } from 'react';

import useLinesReveal from '@/hooks/useLinesReveal';
import styles from './LogosSection.module.css';

// Placeholder: sustituir por los logotipos reales (imágenes) cuando estén
// disponibles. Mismo criterio que el resto del copy del proyecto: contenido
// de prueba hasta tener el definitivo.
const COMPANIES = [
  'Empresa Uno',
  'Empresa Dos',
  'Empresa Tres',
  'Empresa Cuatro',
  'Empresa Cinco',
  'Empresa Seis',
  'Empresa Siete',
  'Empresa Ocho',
];

export default function LogosSection() {
  const sectionRef = useRef(null);
  const eyebrowRef = useRef(null);
  const titleRef = useRef(null);

  useLinesReveal(sectionRef, [eyebrowRef, titleRef]);

  // El track se duplica una vez: animando de 0 a -50% de su propio ancho, la
  // segunda copia ocupa exactamente el hueco que deja la primera al salir,
  // así el loop no se nota (marquee CSS clásico, sin librería de carrusel).
  const track = [...COMPANIES, ...COMPANIES];

  return (
    <section ref={sectionRef} className={styles.section}>
      <div className={styles.heading}>
        <p ref={eyebrowRef} className={styles.eyebrow}>Desde 2019</p>
        <h2 ref={titleRef} className={styles.title}>He trabajado con</h2>
      </div>

      <div className={styles.marquee}>
        <div className={styles.track}>
          {track.map((name, i) => (
            <span key={`${name}-${i}`} className={styles.logo}>
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
