'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';

import styles from './ProjectsArchive.module.css';

// Placeholder: sustituir por los proyectos reales (número, título, servicios
// e imagen propia de cada uno) cuando estén disponibles. Se reutilizan las
// dos imágenes de PresentationSection porque todavía no hay fotos de
// proyecto, mismo criterio que el resto del copy del sitio.
const PROJECTS = [
  { numero: '001', titulo: 'Proyecto Uno', servicios: 'Branding, Paid Media, Estrategia', imagen: '/images/presentacion.jpg' },
  { numero: '002', titulo: 'Proyecto Dos', servicios: 'Paid Media, Analítica', imagen: '/images/presentacion2.jpg' },
  { numero: '003', titulo: 'Proyecto Tres', servicios: 'Analítica, Automatización, Consultoría', imagen: '/images/presentacion.jpg' },
  { numero: '004', titulo: 'Proyecto Cuatro', servicios: 'E-commerce, Paid Media, Formación', imagen: '/images/presentacion2.jpg' },
  { numero: '005', titulo: 'Proyecto Cinco', servicios: 'Automatización, Consultoría', imagen: '/images/presentacion.jpg' },
];

export default function ProjectsArchive() {
  const listRef = useRef(null);
  const rowRefs = useRef([]);

  useEffect(() => {
    const list = listRef.current;
    const rows = rowRefs.current.filter(Boolean);
    if (!list || !rows.length) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return undefined;

    gsap.set(rows, { opacity: 0, y: 24 });

    // A diferencia de un fade independiente por fila (que con muchas filas
    // cabiendo a la vez en pantallas grandes se nota poco, al cruzar el
    // umbral casi todas juntas), aquí UN solo observer en la lista dispara
    // un stagger sobre todas las filas: el 001 siempre aparece antes que el
    // 002, sin importar cuántas quepan ya en el viewport.
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;

      gsap.to(rows, {
        opacity: 1,
        y: 0,
        duration: 1.1,
        ease: 'power2.out',
        stagger: 0.25,
      });

      io.disconnect();
    }, { rootMargin: '0px 0px -35% 0px', threshold: 0.1 });

    io.observe(list);

    return () => io.disconnect();
  }, []);

  return (
    <section className={styles.section}>
      <ul ref={listRef} className={styles.list}>
        {PROJECTS.map((project, i) => (
          <li
            key={project.numero}
            ref={(el) => { rowRefs.current[i] = el; }}
            className={styles.row}
          >
            <span className={styles.numero}>{project.numero}</span>

            <div className={styles.thumb}>
              <Image
                src={project.imagen}
                alt={project.titulo}
                fill
                sizes="72px"
                className={styles.thumbImage}
              />
            </div>

            <h3 className={styles.titulo}>{project.titulo}</h3>

            <span className={styles.servicios}>{project.servicios}</span>

            <span className={styles.button} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 17 17 7" />
                <path d="M9 7h8v8" />
              </svg>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
