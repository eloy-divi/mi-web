'use client';

import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

/**
 * Envuelve toda la app en el wrapper/content que ScrollSmoother necesita y
 * lo inicializa. ScrollSmoother aplica un transform al #smooth-content para
 * suavizar el scroll — por eso cualquier `position: fixed` que quede DENTRO
 * de él deja de comportarse como fijo respecto al viewport (el transform
 * en un ancestro lo convierte en su containing block). DotGrid y
 * FloatingMenu esquivan esto haciendo portal a #fixed-layer, un nodo
 * hermano de este wrapper (ver layout.js).
 */
export default function SmoothScrollProvider({ children }) {
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return undefined;

    const smoother = ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: '#smooth-content',
      smooth: 1.5,
      // Sin esto, smoothDuration da 0 en touch (ver ScrollSmoother.js) y el
      // scroll nativo no interpola: los elementos con data-speed (effects)
      // leen esa posición sin suavizar y dan saltos entre las ráfagas del
      // scroll táctil. Un valor bajo mantiene la sensación de scroll nativo
      // pero deja que el parallax viaje sobre una posición interpolada.
      smoothTouch: 0.2,
      effects: true,
    });

    return () => smoother.kill();
  }, []);

  return (
    <div id="smooth-wrapper">
      <div id="smooth-content">
        {children}
      </div>
    </div>
  );
}
