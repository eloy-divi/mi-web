'use client';

import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * "Pinta" el texto de gris a negro PALABRA A PALABRA, en el mismo orden en
 * que se lee (izquierda a derecha, fila a fila), a medida que se scrollea
 * por la sección (scrub, no once). SplitText reparte el texto en palabras
 * en orden de lectura -- el propio orden del DOM, que ya sigue las filas
 * visuales aunque el texto salte de línea por el ancho del contenedor -- así
 * que un stagger simple sobre ese array basta, sin calcular posiciones a
 * mano ni depender de un gradiente rectangular que ignoraba los saltos de
 * línea (lo que hacía el efecto anterior).
 *
 * `iconRef` (opcional) se desvanece y escala a la vez que la última tanda de
 * palabras, para que remate justo cuando termina el barrido.
 *
 * @param {React.RefObject<HTMLElement>} sectionRef - dispara/gobierna el scrub.
 * @param {React.RefObject<HTMLElement>} textRef - texto a repartir en palabras.
 * @param {React.RefObject<HTMLElement>} [iconRef]
 * @param {object} [options]
 * @param {string} [options.start]
 * @param {string} [options.end]
 * @param {number} [options.scrub]
 */
export default function useTextPaintReveal(sectionRef, textRef, iconRef, {
  start = 'top 85%',
  end = 'bottom 55%',
  scrub = 0.8,
} = {}) {
  useEffect(() => {
    const section = sectionRef.current;
    const text = textRef.current;
    const icon = iconRef?.current;
    if (!section || !text) return undefined;

    // Se lee del propio section (no de :root): así una sección puede pintar
    // en otros colores (p. ej. sobre fondo oscuro) solo con CSS, definiendo
    // --text-paint-color / --text-paint-unpainted-color localmente — si no
    // los define, caen a los --color-primary/--color-secondary globales.
    const sectionStyles = getComputedStyle(section);
    const paintedColor = sectionStyles.getPropertyValue('--text-paint-color').trim()
      || sectionStyles.getPropertyValue('--color-primary').trim();
    const unpaintedColor = sectionStyles.getPropertyValue('--text-paint-unpainted-color').trim()
      || sectionStyles.getPropertyValue('--color-secondary').trim();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Se reconstruye en cada (re)split: autoSplit puede volver a repartir las
    // palabras si el ancho del contenedor cambia (p. ej. por el swap de la
    // fuente), y un tween ya creado quedaría apuntando a spans viejos.
    let tl = null;

    const split = SplitText.create(text, {
      type: 'words',
      autoSplit: true,
      onSplit: (self) => {
        tl?.scrollTrigger?.kill();
        tl?.kill();

        if (reduceMotion) {
          gsap.set(self.words, { color: paintedColor });
          if (icon) gsap.set(icon, { opacity: 1, scale: 1 });
          return undefined;
        }

        gsap.set(self.words, { color: unpaintedColor });

        tl = gsap.timeline({
          scrollTrigger: {
            trigger: section, start, end, scrub,
          },
        });

        // Duration mayor que el stagger: cada palabra se solapa con la
        // siguiente en vez de encenderse de golpe, así el barrido se lee
        // como una ola continua en lugar de una serie de saltos.
        tl.to(self.words, {
          color: paintedColor,
          duration: 1.4,
          stagger: 0.5,
          ease: 'sine.inOut',
        }, 0);

        if (icon) {
          tl.fromTo(icon, {
            opacity: 0.25,
            scale: 0.8,
          }, {
            opacity: 1,
            scale: 1,
            ease: 'sine.inOut',
          }, '-=1.4');
        }

        return tl;
      },
    });

    return () => {
      tl?.scrollTrigger?.kill();
      tl?.kill();
      split.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
