'use client';

import { useEffect } from 'react';
import { gsap } from 'gsap';

/**
 * Fade de entrada (solo opacity), disparado de forma independiente para
 * CADA elemento cuando entra en su propio viewport (no cuando lo hace un
 * contenedor/sección compartida). Empieza en opacity:0 y anima a
 * opacity:1 una sola vez.
 *
 * El desplazamiento vertical y el escalado de estas imágenes viven en
 * useGrowCloserOnScroll (scrub, ligado al scroll todo el rato) — separarlos
 * de este fade hacía que el "sube" (una sola vez, rápido) y el "crece"
 * (scrub, más lento) no se sintieran como el mismo movimiento; ahora este
 * hook solo aporta la aparición y todo el movimiento va junto en el otro.
 *
 * Usa IntersectionObserver (no ScrollTrigger) para decidir cuándo
 * disparar, por el mismo motivo que useLinesReveal: esta sección va justo
 * después del Hero, que tarda unos segundos en montar su pin y solo
 * entonces añade el espacio de scroll extra que ese pin necesita. Un
 * ScrollTrigger con `start` en % creado antes de que eso pase calcula su
 * punto de entrada contra un documento más corto del que habrá luego, y
 * con `once: true` esa entrada prematura se queda fija para siempre. Un
 * IntersectionObserver solo mira si el elemento intersecta el viewport
 * AHORA MISMO, así que no dispara en falso por una posición ya obsoleta,
 * y aquí sí se corta la observación tras la primera vez de verdad (no hace
 * falta reversar nada).
 *
 * @param {React.RefObject<HTMLElement>} ref
 * @param {object} [options]
 * @param {number} [options.duration]
 * @param {string} [options.ease]
 * @param {number} [options.threshold] - fracción visible del elemento para considerarlo "entrado".
 * @param {string} [options.rootMargin]
 */
export default function useFadeInView(ref, {
  duration = 0.8,
  ease = 'power2.out',
  threshold = 0.15,
  rootMargin = '0px',
} = {}) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return undefined;

    gsap.set(el, { opacity: 0 });

    const io = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      gsap.to(el, { opacity: 1, duration, ease });
      io.disconnect();
    }, { rootMargin, threshold });

    io.observe(el);

    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
