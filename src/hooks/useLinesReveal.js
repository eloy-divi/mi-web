'use client';

import { useEffect } from 'react';
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

/**
 * Revela por líneas (máscara SplitText) los elementos de `elementRefs`, en
 * ese mismo orden, cuando `triggerRef` entra en el viewport. Mismo lenguaje
 * visual que el segundo título del Hero (líneas ocultas bajo su máscara que
 * suben a su sitio), pero como reveal simple al entrar en pantalla, no
 * scrubbed/pineado: pensado para reutilizar en cualquier bloque de texto,
 * no solo en el Hero.
 *
 * Usa IntersectionObserver (no ScrollTrigger) para decidir CUÁNDO disparar:
 * esta sección va justo después del Hero, que tarda unos segundos en montar
 * su pin (fonts.ready + intro) y solo entonces añade el espacio de scroll
 * extra que ese pin necesita. Un ScrollTrigger con posiciones en % creado
 * antes de que eso pase calcula su punto de entrada contra un documento más
 * corto del que habrá luego, y si el usuario scrollea durante esa ventana
 * puede "entrar" sin haber llegado visualmente a la sección. Un
 * IntersectionObserver, en cambio, solo mira si el elemento intersecta el
 * viewport AHORA MISMO, así que da igual cuánto cambie el documento por
 * debajo o por encima: nunca dispara en falso por una posición ya obsoleta.
 *
 * @param {React.RefObject<HTMLElement>} triggerRef - elemento que dispara el reveal al entrar en pantalla.
 * @param {React.RefObject<HTMLElement>[]} elementRefs - elementos a revelar, en orden.
 * @param {object} [options]
 * @param {string} [options.rootMargin] - margen del root del IntersectionObserver (ver docs de la API).
 * @param {number} [options.threshold]
 * @param {number} [options.lineStagger] - retraso entre líneas de un mismo elemento.
 * @param {number} [options.elementGap] - retraso entre el inicio de un elemento y el siguiente.
 * @param {number} [options.duration] - duración del tween de cada línea.
 * @param {string} [options.ease]
 */
export default function useLinesReveal(triggerRef, elementRefs, {
  rootMargin = '0px 0px -35% 0px',
  threshold = 0.1,
  lineStagger = 0.05,
  elementGap = 0.15,
  duration = 0.7,
  ease = 'power3.out',
} = {}) {
  useEffect(() => {
    const trigger = triggerRef.current;
    const els = elementRefs.map((r) => r.current).filter(Boolean);
    if (!trigger || els.length === 0) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return undefined;

    let io = null;

    const ctx = gsap.context(() => {
      const splits = els.map((el) => SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) => gsap.set(self.lines, { yPercent: 100 }),
      }));

      io = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;

        const tl = gsap.timeline();
        splits.forEach((split, i) => {
          tl.to(split.lines, {
            yPercent: 0,
            duration,
            ease,
            stagger: lineStagger,
          }, i * elementGap);
        });

        io.disconnect();
      }, { rootMargin, threshold });

      io.observe(trigger);
    }, trigger);

    return () => {
      io?.disconnect();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
