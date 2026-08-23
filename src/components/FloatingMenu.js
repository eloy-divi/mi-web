'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { gsap } from 'gsap';

import AnimateHeadingsByPhrase from './AnimateHeadingsByPhrase';
import styles from './FloatingMenu.module.css';

const LINKS = [
  { label: 'Inicio', href: '/' },
  { label: 'Proyectos', href: '/proyectos' },
  { label: 'Contacto', href: '/contacto' },
];

// Dimensiones del panel en cada estado. El cerrado (píldora) se define aquí
// como valores fijos (no "auto") para que GSAP tenga un número concreto al
// que volver al cerrar.
const CLOSED = { width: 132, height: 48, borderRadius: 999 };

export default function FloatingMenu() {
  const wrapperRef = useRef(null);
  const panelRef = useRef(null);
  const circleRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [showLinks, setShowLinks] = useState(false);
  const timelineRef = useRef(null);
  const isOpenRef = useRef(false);
  // Portal a #fixed-layer (fuera de #smooth-content): con ScrollSmoother
  // activo, este menú fixed dejaría de estarlo si se quedara dentro del
  // contenido transformado.
  const [portalTarget, setPortalTarget] = useState(null);

  useEffect(() => {
    setPortalTarget(document.getElementById('fixed-layer'));
  }, []);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  // Centrado horizontal + estado inicial: se fija por GSAP (xPercent, no un
  // transform por CSS) para que siga centrado aunque el ancho del panel
  // cambie al abrir/cerrar (ver comentario en FloatingMenu.module.css).
  useEffect(() => {
    // No corre hasta que el portal a #fixed-layer ha montado de verdad:
    // antes de eso wrapperRef/circleRef todavía no apuntan a ningún nodo.
    if (!portalTarget) return;
    gsap.set(wrapperRef.current, { xPercent: -50, y: 16 });
    gsap.set(circleRef.current, { xPercent: -50, scale: 0, transformOrigin: '50% 100%' });
  }, [portalTarget]);

  // El menú aparece al superar un pequeño umbral de scroll (no en el primer
  // píxel, para que no salte de golpe) y vuelve a ocultarse si se sube de
  // nuevo hasta arriba del todo. Mientras está abierto no se oculta, para no
  // hacerlo desaparecer a media interacción.
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const SHOW_THRESHOLD = 120;
    let visible = false;
    let ticking = false;

    const applyState = (shouldShow) => {
      if (shouldShow === visible) return;
      if (!shouldShow && isOpenRef.current) return;
      visible = shouldShow;

      if (shouldShow) wrapperRef.current?.style.setProperty('visibility', 'visible');

      if (reduceMotion) {
        gsap.set(wrapperRef.current, { y: shouldShow ? 0 : 16, opacity: shouldShow ? 1 : 0 });
        if (!shouldShow) wrapperRef.current?.style.setProperty('visibility', 'hidden');
        return;
      }

      gsap.to(wrapperRef.current, {
        y: shouldShow ? 0 : 16,
        opacity: shouldShow ? 1 : 0,
        duration: 0.7,
        ease: shouldShow ? 'power2.out' : 'power2.in',
        onComplete: () => {
          if (!shouldShow) wrapperRef.current?.style.setProperty('visibility', 'hidden');
        },
      });
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        applyState(window.scrollY > SHOW_THRESHOLD);
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const close = () => {
    if (!isOpen) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    timelineRef.current?.kill();
    setShowLinks(false);
    setIsOpen(false);

    if (reduceMotion) {
      gsap.set(circleRef.current, { scale: 0 });
      gsap.set(panelRef.current, { ...CLOSED });
      return;
    }

    const tl = gsap.timeline();
    tl.to(circleRef.current, { scale: 0, duration: 0.3, ease: 'power3.in' }, 0);
    tl.to(panelRef.current, { ...CLOSED, duration: 0.4, ease: 'power3.inOut' }, 0.05);
    timelineRef.current = tl;
  };

  const open = () => {
    if (isOpen) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    timelineRef.current?.kill();
    setIsOpen(true);

    const target = {
      width: Math.min(window.innerWidth * 0.86, 420),
      height: Math.min(window.innerWidth * 0.86, 420),
      borderRadius: 32,
    };

    if (reduceMotion) {
      gsap.set(panelRef.current, target);
      gsap.set(circleRef.current, { scale: 1 });
      setShowLinks(true);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => setShowLinks(true),
    });
    tl.to(panelRef.current, { ...target, duration: 0.45, ease: 'power3.inOut' }, 0);
    tl.to(circleRef.current, { scale: 1, duration: 0.55, ease: 'power3.out' }, 0.1);
    timelineRef.current = tl;
  };

  const toggle = () => (isOpen ? close() : open());

  // Clic fuera del menú abierto lo cierra.
  useEffect(() => {
    if (!isOpen) return undefined;
    const handlePointerDown = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        close();
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!portalTarget) return null;

  return createPortal(
    <div ref={wrapperRef} className={styles.wrapper}>
      <div
        ref={panelRef}
        className={`${styles.panel} ${isOpen ? styles.panelOpen : styles.panelClosed}`}
      >
        <div ref={circleRef} className={styles.circle} aria-hidden="true" />

        {showLinks && (
          <nav className={styles.links} aria-label="Menú principal">
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'contents' }}>
              {LINKS.map((item) => (
                <li key={item.href} className={styles.linkItem}>
                  <Link href={item.href} className={styles.link} data-split-phrases onClick={close}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <AnimateHeadingsByPhrase
              selector={`.${styles.links} [data-split-phrases]`}
              phraseStagger={0}
              wordStagger={0}
            />
          </nav>
        )}

        <button
          type="button"
          onClick={toggle}
          className={styles.toggle}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
        >
          <span>Menu</span>
          <span className={`${styles.iconWrap} ${isOpen ? styles.iconOpen : ''}`}>
            <span className={styles.iconLine} />
            <span className={styles.iconLine} />
          </span>
        </button>
      </div>
    </div>,
    portalTarget,
  );
}
