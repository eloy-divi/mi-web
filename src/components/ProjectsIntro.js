'use client';

import { useRef } from 'react';

import useTextPaintReveal from '@/hooks/useTextPaintReveal';
import styles from './ProjectsIntro.module.css';

export default function ProjectsIntro() {
  const sectionRef = useRef(null);
  const textRef = useRef(null);

  useTextPaintReveal(sectionRef, textRef);

  return (
    <section ref={sectionRef} className={styles.section}>
      <p ref={textRef} className={styles.text}>
        A lo largo de este camino han sido muchos los proyectos, y en cada
        uno de ellos he aportado mi creatividad, estrategia y experiencia. A
        eso me gusta llamarlo &quot;mi huella&quot;.
      </p>
    </section>
  );
}
