'use client';

import {
  useEffect, useLayoutEffect, useRef, useState,
} from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { SplitText } from 'gsap/SplitText';

import styles from './Menu.module.css';

gsap.registerPlugin(ScrollSmoother, SplitText);

const LINKS = [
  { href: '/inicio', label: 'Inicio' },
  { href: '/proyectos', label: 'Proyectos' },
  { href: '/contacto', label: 'Contacto' },
];

export default function Menu() {
  // Portal a #fixed-layer (fuera de #smooth-content): con ScrollSmoother
  // activo, un `position: fixed` que quedara dentro del contenido
  // transformado dejaría de comportarse como fijo (ver DotGrid.js/layout.js).
  const [portalTarget, setPortalTarget] = useState(null);
  const [open, setOpen] = useState(false);
  const [overHero, setOverHero] = useState(false);

  const overlayRef = useRef(null);
  const line1Ref = useRef(null);
  const line2Ref = useRef(null);
  const buttonRef = useRef(null);
  const linkRefs = useRef([]);
  const splitsRef = useRef([]);

  useEffect(() => {
    setPortalTarget(document.getElementById('fixed-layer'));
  }, []);

  // El logo se oculta mientras el Hero está en pantalla (ya muestra
  // "eloyblanco&co" grande y centrado, tenerlo también arriba a la
  // izquierda sobra ahí) y reaparece en cuanto se avanza a la siguiente
  // sección. Genérico vía id, no vía prop: en páginas sin Hero (proyectos,
  // contacto, 404) sencillamente no encuentra el elemento y no hace nada.
  //
  // useLayoutEffect (no useEffect) + estado inicial fijado a mano: layout.js
  // fuerza el scroll a 0 en cada carga, así que el Hero siempre está visible
  // al entrar — se parte de overHero=true de forma síncrona, ANTES del
  // primer pintado, en vez de esperar al primer callback (asíncrono) del
  // IntersectionObserver. Sin esto el logo se veía un instante en cada
  // recarga antes de ocultarse.
  useLayoutEffect(() => {
    const hero = document.getElementById('hero-section');
    if (!hero) return undefined;

    setOverHero(true);

    const io = new IntersectionObserver(
      ([entry]) => setOverHero(entry.isIntersecting),
      { threshold: 0.15 },
    );
    io.observe(hero);

    return () => io.disconnect();
  }, []);

  // Hover del icono: encoge las dos líneas y las deja reaparecer (scaleX
  // 1 -> 0 -> 1 con un pequeño stagger), no un hover CSS sostenido.
  useEffect(() => {
    const button = buttonRef.current;
    if (!button || !portalTarget) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return undefined;

    const lines = [line1Ref.current, line2Ref.current];
    const tl = gsap.timeline({ paused: true })
      .to(lines, {
        scaleX: 0, duration: 0.2, stagger: 0.05, ease: 'power2.in',
      })
      .to(lines, {
        scaleX: 1, duration: 0.25, stagger: 0.05, ease: 'power2.out',
      });

    const handleEnter = () => tl.restart();
    button.addEventListener('mouseenter', handleEnter);

    return () => {
      button.removeEventListener('mouseenter', handleEnter);
      tl.kill();
    };
  }, [portalTarget]);

  // Los enlaces se reparten en líneas UNA sola vez (no en cada apertura):
  // useLinesReveal (usado en los textos de PresentationSection) dispara una
  // vez con scroll y ya no sirve para un panel que se abre y cierra varias
  // veces, así que aquí se guarda el split y el reveal se repite a mano en
  // el efecto de abajo cada vez que `open` pasa a true.
  useEffect(() => {
    if (!portalTarget) return undefined;
    const els = linkRefs.current.filter(Boolean);
    if (!els.length) return undefined;

    const splits = els.map((el) => SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      onSplit: (self) => gsap.set(self.lines, { yPercent: 100 }),
    }));
    splitsRef.current = splits;

    return () => splits.forEach((split) => split.revert());
  }, [portalTarget]);

  // Abrir/cerrar: el overlay se despliega de 0 a 100vh, el icono gira a una
  // X, los enlaces se revelan con stagger, y el scroll de la página (y el
  // propio ScrollSmoother) se bloquean mientras está abierto.
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return undefined;

    document.documentElement.style.overflow = open ? 'hidden' : '';
    document.body.style.overflow = open ? 'hidden' : '';
    ScrollSmoother.get()?.paused(open);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    gsap.to(overlay, {
      height: open ? '100vh' : 0,
      duration: reduceMotion ? 0 : 0.7,
      ease: 'power3.inOut',
    });

    gsap.to(line1Ref.current, {
      rotate: open ? 45 : 0,
      y: open ? 4 : 0,
      duration: reduceMotion ? 0 : 0.3,
      ease: 'power2.inOut',
    });
    gsap.to(line2Ref.current, {
      rotate: open ? -45 : 0,
      y: open ? -4 : 0,
      duration: reduceMotion ? 0 : 0.3,
      ease: 'power2.inOut',
    });

    if (open) {
      const allLines = splitsRef.current.flatMap((split) => split.lines);
      gsap.set(allLines, { yPercent: 100 });
      gsap.to(allLines, {
        yPercent: 0,
        duration: reduceMotion ? 0 : 0.7,
        ease: 'power3.out',
        stagger: 0.06,
        delay: reduceMotion ? 0 : 0.25,
      });
    }

    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [open]);

  // Cerrar con Escape, estándar en cualquier panel a pantalla completa.
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open]);

  if (!portalTarget) return null;

  return createPortal(
    <>
      <header className={styles.bar}>
        <span className={`${styles.logo} ${overHero ? styles.logoHidden : ''}`}>
          <span className={styles.logoMain}>eloyblanco</span>
          <span className={styles.logoSuffix}>&amp;co</span>
        </span>

        <button
          ref={buttonRef}
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setOpen((value) => !value)}
        >
          <span ref={line1Ref} className={styles.line} />
          <span ref={line2Ref} className={styles.line} />
        </button>
      </header>

      <div className={`${styles.overlay} ${open ? styles.overlayOpen : ''}`} ref={overlayRef}>
        <nav className={styles.nav}>
          {LINKS.map((link, i) => (
            <Link
              key={link.href}
              href={link.href}
              ref={(el) => { linkRefs.current[i] = el; }}
              className={styles.navLink}
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </>,
    portalTarget,
  );
}
