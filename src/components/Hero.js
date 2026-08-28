'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

import HighlightText from './HighlightText';
import highlightStyles from './HighlightText.module.css';
import styles from './Hero.module.css';

gsap.registerPlugin(ScrollTrigger, SplitText);

// useLayoutEffect no hace nada en el servidor (y React avisa por consola si
// se usa tal cual en un componente que también se renderiza en SSR). Aquí
// hace falta la variante síncrona en cliente: posiciona los iconos antes del
// primer pintado para que nunca se vean amontonados en el centro.
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const ICONS = [
  'bigquery',
  'clarity',
  'claude-code',
  'claude',
  'data-studio',
  'ga4',
  'gemini',
  'gohighlevel',
  'google-ads',
  'linkedin',
  'meta',
  'openai',
  'search-console',
  'shopify',
  'tiktok',
];

export default function Hero() {
  const sectionRef = useRef(null);
  const fieldRef = useRef(null);
  const ringRef = useRef(null);
  const outerRefs = useRef([]);
  const innerRefs = useRef([]);
  const textGroupRef = useRef(null);
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);
  const title2Ref = useRef(null);
  const title2GroupRef = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const section = sectionRef.current;
    const outers = outerRefs.current.filter(Boolean);
    const inners = innerRefs.current.filter(Boolean);
    if (!section || !outers.length) return;

    const n = outers.length;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let scatter = [];
    let line = [];
    let circle = [];
    let circleRotation = [];

    const computeLayouts = () => {
      const w = section.offsetWidth;
      const h = section.offsetHeight;
      const iconSize = outers[0].getBoundingClientRect().width || 56;

      scatter = outers.map(() => ({
        x: gsap.utils.random(-w * 0.42, w * 0.42),
        y: gsap.utils.random(-h * 0.36, h * 0.36),
        rotation: gsap.utils.random(-50, 50),
      }));

      const lineGap = Math.min((w * 0.88) / (n - 1), 70);
      const lineWidth = lineGap * (n - 1);
      line = outers.map((_, i) => ({
        x: -lineWidth / 2 + i * lineGap,
        y: 0,
      }));

      // El radio se calcula a partir del tamaño real del bloque de texto
      // inicial (título + subtítulo) para que el anillo de iconos lo rodee
      // sin taparlo. El segundo texto solo aparece cuando los iconos ya
      // están formando el círculo, así que no participa en este cálculo.
      const textBox = textGroupRef.current?.getBoundingClientRect();
      const textHalfDiagonal = textBox
        ? Math.hypot(textBox.width / 2, textBox.height / 2)
        : 0;
      const textClearance = textHalfDiagonal + iconSize / 2 + 12;

      const overlapFreeRadius = (iconSize * 1.15 * n) / (2 * Math.PI);
      const baselineRadius = Math.min(w, h) * 0.3;
      const maxRadius = Math.min(w, h) / 2 - iconSize / 2 - 8;
      const radius = Math.min(
        Math.max(baselineRadius, overlapFreeRadius, textClearance),
        maxRadius,
      );
      // Rotación "pétalo": cada icono se inclina siguiendo la tangente de
      // su posición en el círculo, en vez de quedarse siempre derecho.
      // El offset de arranque (arriba-derecha, no arriba del todo) marca
      // dónde está la "costura" del círculo: el icono i=0 (primero en
      // moverse, ya que el stagger sigue el orden del array) empieza ahí,
      // igual que en la referencia.
      const circleAngleStart = (-35 * Math.PI) / 180;
      circle = outers.map((_, i) => {
        const angle = (i / n) * Math.PI * 2 + circleAngleStart;
        return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
      });
      circleRotation = outers.map((_, i) => {
        const angle = (i / n) * Math.PI * 2 + circleAngleStart;
        return (angle * 180) / Math.PI + 90;
      });
    };

    computeLayouts();

    // Se aplica ya (síncrono, antes del primer pintado gracias a
    // useIsomorphicLayoutEffect) para que los iconos nunca se vean
    // amontonados en el centro mientras se espera a document.fonts.ready
    // para construir la animación de entrada. .field arranca con opacity:0
    // por CSS (ver Hero.module.css) para cubrir también el hueco entre el
    // HTML que llega ya renderizado desde el servidor y el momento en que
    // React hidrata y este efecto llega a ejecutarse.
    if (reduceMotion) {
      gsap.set(outers, {
        x: (i) => circle[i].x,
        y: (i) => circle[i].y,
        rotation: (i) => circleRotation[i],
      });
    } else {
      gsap.set(outers, {
        x: (i) => scatter[i].x,
        y: (i) => scatter[i].y,
        rotation: (i) => scatter[i].rotation,
      });
      gsap.set(inners, { opacity: 0 });
    }
    gsap.set(fieldRef.current, { opacity: 1 });

    let textRevealed = reduceMotion;
    const onLinesSplit = (splitInstance) => {
      gsap.set(splitInstance.lines, { yPercent: textRevealed ? 0 : 100 });
    };
    const titleSplit = SplitText.create(titleRef.current, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit: onLinesSplit,
    });
    const subtitleSplit = SplitText.create(subtitleRef.current, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit: onLinesSplit,
    });
    // El segundo texto se revela al ritmo del scroll (scrub), no una sola
    // vez: sus líneas siempre arrancan ocultas y el propio scrollTl decide
    // cuánto se muestran según la posición de scroll.
    //
    // autoSplit también observa el ancho del elemento (ResizeObserver) y
    // puede volver a repartir las líneas si cambia levemente después del
    // layout inicial (p. ej. por el swap de la fuente). Si eso pasa DESPUÉS
    // de construir el scrollTl, el tween ya creado queda apuntando a
    // elementos de línea viejos. Por eso, si ya existe un scrollTl activo,
    // el propio onSplit reconstruye el tween apuntando a las líneas nuevas.
    let scrollTlRef = null;
    // Punto de "parada" para el snap en móvil (ver más abajo, en
    // buildScrollTimeline): fracción de progreso del scrollTl en la que el
    // texto 2 ya está revelado y subrayado del todo, justo antes de que
    // empiece a desaparecer. Se recalcula en buildTitle2Tween (depende de
    // hideStart, que a su vez depende de lines.length) cada vez que se
    // (re)construye, incluida la primera vez.
    let snapProgress = 1;
    // Se guardan TODOS los tweens creados (no solo el último) porque un
    // resplit puede llegar antes de que el anterior haya sido reemplazado
    // por completo; matar solo "el último" dejaba tweens huérfanos vivos
    // apuntando a líneas ya desmontadas.
    let title2Tweens = [];
    // SplitText (type: 'lines') reparte el contenido en fragmentos por línea:
    // una frase de HighlightText que cruzara un salto de línea terminaría en
    // varios spans ".mark" independientes, así que el trazo no puede
    // animarse con una única ref (queda obsoleta en cuanto SplitText
    // reconstruye el DOM) — hay que volver a consultarlos por clase cada vez
    // que se (re)parte el texto y animarlos todos a la vez.
    let markTweens = [];
    const getMarkEls = () => title2Ref.current.querySelectorAll(`.${highlightStyles.mark}`);
    const buildTitle2Tween = (splitInstance) => {
      title2Tweens.forEach((t) => t.kill());
      markTweens.forEach((t) => t.kill());

      const lines = splitInstance.lines;
      const revealStart = 0.3;
      const revealDuration = 0.4;
      const revealStagger = 0.04;
      const revealEnd = revealStart + revealDuration + (lines.length - 1) * revealStagger;

      // El rotulador se "pinta" de izquierda a derecha (0 -> 1) justo
      // después de que las líneas de arriba terminan de revelarse
      // (0.3 + 0.4 = 0.7), no a la vez que el texto.
      const markStart = 0.7;
      const markDuration = 0.25;
      const markEnd = markStart + markDuration;

      // Hueco de lectura antes de que el texto empiece a desaparecer: sin
      // esto, la desaparición arrancaba justo al terminar de revelarse, sin
      // tiempo para leerlo.
      const holdDuration = 0.5;
      const hideStart = Math.max(revealEnd, markEnd) + holdDuration;
      const hideDuration = 0.4;
      const hideStagger = 0.04;

      const revealTween = scrollTlRef.to(lines, {
        yPercent: 0,
        duration: revealDuration,
        ease: 'none',
        stagger: revealStagger,
      }, revealStart);

      // Desaparece con la misma animación (mismas duración/stagger/ease)
      // que usa para aparecer, continuando hacia arriba en vez de volver
      // hacia abajo: sigue el mismo sentido de la revelación (100 -> 0),
      // solo que un tramo más allá (0 -> -100), saliendo por arriba de su
      // máscara.
      const hideTween = scrollTlRef.to(lines, {
        yPercent: -100,
        duration: hideDuration,
        ease: 'none',
        stagger: hideStagger,
      }, hideStart);

      title2Tweens = [revealTween, hideTween];

      // El trazo del rotulador se queda dibujado (no se retira cuando el
      // texto desaparece).
      const markEls = getMarkEls();
      gsap.set(markEls, { '--mark-progress': 0 });
      const markTween = scrollTlRef.to(markEls, {
        '--mark-progress': 1,
        duration: markDuration,
        ease: 'none',
      }, markStart);

      markTweens = [markTween];

      // hideStart / duration total del scrollTl: el instante en que el
      // texto ya está completo (revelado + subrayado) y a punto de empezar
      // a desaparecer, como fracción 0-1 del progreso de scroll del pin.
      snapProgress = hideStart / scrollTlRef.duration();

      return revealTween;
    };
    const title2Split = SplitText.create(title2Ref.current, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit: (splitInstance) => {
        gsap.set(splitInstance.lines, { yPercent: 100 });
        // El contenedor arranca con opacity:0 por CSS (igual que .field) y
        // solo se revela aquí, una vez sus líneas ya están enmascaradas: así
        // nunca se ve el texto sin dividir en líneas ocultas.
        gsap.set(title2GroupRef.current, { opacity: 1 });
        if (scrollTlRef) {
          buildTitle2Tween(splitInstance);
          // Un hijo agregado a un timeline que ya tenía progreso no se
          // renderiza hasta el próximo cambio de progreso del padre. Forzar
          // un re-render inmediato (mismo valor) evita que quede "colgado"
          // hasta el siguiente tick de scroll.
          scrollTlRef.progress(scrollTlRef.progress());
        }
      },
    });

    // autoSplit re-reparte las líneas cuando las fuentes terminan de
    // cargar (evento nativo "loadingdone" de document.fonts). Si eso pasa
    // después de crear un tween que apunta a titleSplit.lines/etc., el
    // tween queda enganchado a elementos de línea viejos y ya desmontados.
    // Esperar a que las fuentes estén listas antes de construir cualquier
    // timeline evita esa carrera.
    let cancelled = false;
    let ctx = null;

    const startIntro = () => {
      ctx = gsap.context((self) => {
        // Rotación continua en bucle del anillo de iconos (todo el conjunto
        // gira como un cuerpo rígido: cada icono conserva su ángulo relativo
        // dentro del círculo, así que la inclinación "pétalo" ya calculada en
        // circleRotation sigue viéndose tangencial mientras gira). Arranca en
        // cuanto el círculo termina de formarse y se acelera progresivamente
        // durante el scroll (ver onUpdate en buildScrollTimeline) en vez de
        // detenerse en seco.
        let loopTween = null;
        const startLoop = () => {
          loopTween = gsap.to(ringRef.current, {
            rotation: '+=360',
            duration: 34,
            ease: 'none',
            repeat: -1,
          });
        };

        // Creado solo cuando los iconos ya están en su posición de círculo:
        // si el ScrollTrigger (scrub) se crea antes, su render inicial a
        // progreso 0 captura el valor "from" en ese instante y lo reimpone
        // en cada refresh, pisando la animación de entrada todavía en curso.
        const buildScrollTimeline = () => {
          // La coreografía (fade de iconos, cambio de título, trazo del
          // rotulador) está definida en segundos de timeline fijos, no en
          // fracciones de scroll: da igual el pixelaje del pin, siempre se
          // recorre la misma. Por eso, con el mismo "+=60%" en móvil que en
          // desktop, el usuario tiene que hacer mucho más scroll (relativo al
          // contenido, más pequeño) para atravesar el pin, y esa sección se
          // siente como un hueco vacío antes de llegar a la siguiente. En
          // pantallas estrechas se acorta la distancia de scroll del pin para
          // que la transición a PresentationSection sea más próxima, como en
          // la referencia.
          const isNarrow = window.innerWidth <= 700;
          // Se dobla respecto al valor "base" (35%/60%) porque
          // buildTitle2Tween añade un hueco de lectura + la desaparición del
          // segundo título, que juntos suman aprox. tanto contenido de
          // timeline como el que había antes (fade de iconos + reveal +
          // rotulador) — así cada fase mantiene el mismo ritmo físico de
          // scroll de antes y el hueco/desaparición nuevos se llevan
          // justo el scroll extra añadido, en vez de comprimir todo lo demás.
          const end = isNarrow ? '+=90%' : '+=120%';
          // Solo en móvil: el scroll táctil (más brusco, por inercia) hacía
          // que toda la coreografía se sintiera atropellada al ir ligada 1:1
          // al scroll continuo. En vez de eso, se snappea a dos paradas: un
          // primer scroll lleva suavemente hasta snapProgress (texto 2 ya
          // completo y subrayado, con tiempo de leerlo) y se queda ahí; un
          // segundo scroll continúa hasta el final del pin, dando paso a
          // PresentationSection. snapProgress se recalcula en
          // buildTitle2Tween (empieza en 1, así que hasta que se calcule de
          // verdad esta primera vez no hay parada intermedia todavía).
          const snap = isNarrow ? {
            snapTo: (progress) => {
              const points = [0, snapProgress, 1];
              return points.reduce((closest, point) => (
                Math.abs(progress - point) < Math.abs(progress - closest) ? point : closest
              ), points[0]);
            },
            duration: { min: 0.2, max: 0.5 },
            ease: 'power1.inOut',
          } : undefined;

          const scrollTl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end,
              scrub: 0.6,
              pin: true,
              anticipatePin: 1,
              snap,
            },
          });

          // El anillo se acelera con el progreso del scroll (hasta 2.5x),
          // en vez de detenerse en cuanto se empieza a scrollear.
          scrollTl.eventCallback('onUpdate', () => {
            if (loopTween) loopTween.timeScale(1 + scrollTl.progress() * 1.5);
          });

          // Los iconos se alejan del centro (radialmente hacia fuera desde su
          // posición en el círculo) y se desvanecen, igual que el texto, para
          // dar paso al segundo texto.
          scrollTl.to(outers, {
            x: (i) => circle[i].x * 2.2,
            y: (i) => circle[i].y * 2.2,
            scale: 1.4,
            opacity: 0,
            duration: 0.6,
            ease: 'power1.in',
            stagger: 0.02,
          }, 0);

          scrollTl.to([titleRef.current, subtitleRef.current], {
            opacity: 0,
            y: -16,
            duration: 0.35,
            ease: 'none',
          }, 0);

          scrollTlRef = scrollTl;
          buildTitle2Tween(title2Split);

          // El pin de esta sección inserta un "spacer" que añade una buena
          // porción de scroll extra al documento. Ese spacer se crea aquí,
          // de forma asíncrona (tras fonts.ready + la intro), así que
          // cualquier otro ScrollTrigger de la página (p. ej. el de
          // PresentationSection) que se haya creado antes tiene posiciones
          // calculadas contra un documento más corto del que hay ahora.
          // Forzamos un refresh global para que todos recalculen.
          ScrollTrigger.refresh();
        };

        if (reduceMotion) {
          buildScrollTimeline();
        } else {
          const intro = gsap.timeline({
            delay: 0.2,
            onComplete: () => {
              startLoop();
              self.add(buildScrollTimeline);
            },
          });

          intro.to(inners, {
            opacity: 1,
            duration: 1.3,
            ease: 'power2.out',
            stagger: { each: 0.05, from: 'random' },
            onComplete: () => gsap.set(inners, { clearProps: 'opacity' }),
          }, 0);

          intro.to(outers, {
            x: (i) => line[i].x,
            y: (i) => line[i].y,
            rotation: 0,
            duration: 0.9,
            ease: 'power3.inOut',
            stagger: 0.015,
          }, 0.9);

          intro.to(outers, {
            x: (i) => circle[i].x,
            y: (i) => circle[i].y,
            rotation: (i) => circleRotation[i],
            duration: 1,
            ease: 'power3.inOut',
            stagger: 0.015,
          }, '+=0.3');

          // Reveal de líneas (título primero, subtítulo con un pequeño
          // desfase) en vez de un simple fade. Se registra vía self.add()
          // porque intro.call() lo dispara de forma asíncrona, fuera de la
          // ejecución síncrona de gsap.context().
          intro.call(() => {
            self.add(() => {
              gsap.timeline({ onComplete: () => { textRevealed = true; } })
                .to(titleSplit.lines, {
                  yPercent: 0,
                  duration: 0.8,
                  ease: 'power3.out',
                  stagger: 0.08,
                })
                .to(subtitleSplit.lines, {
                  yPercent: 0,
                  duration: 0.7,
                  ease: 'power3.out',
                  stagger: 0.06,
                }, '-=0.45');
            });
          }, [], '-=0.5');
        }
      }, section);
    };

    document.fonts.ready.then(() => {
      if (!cancelled) startIntro();
    });

    let resizeTimeout;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        computeLayouts();
        ScrollTrigger.refresh();
      }, 200);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelled = true;
      window.removeEventListener('resize', handleResize);
      clearTimeout(resizeTimeout);
      ctx?.revert();
      titleSplit.revert();
      subtitleSplit.revert();
      title2Split.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} id="hero-section" className={styles.hero}>
      <div ref={fieldRef} className={styles.field} aria-hidden="true">
        <div className={styles.ring} ref={ringRef}>
          {ICONS.map((name, i) => (
            <div
              key={name}
              className={styles.iconOuter}
              ref={(el) => { outerRefs.current[i] = el; }}
            >
              <span
                className={styles.iconInner}
                ref={(el) => { innerRefs.current[i] = el; }}
              >
                <Image
                  src={`/icons/${name}.png`}
                  alt=""
                  width={56}
                  height={56}
                  sizes="(max-width: 480px) 32px, (max-width: 900px) 44px, 56px"
                  className={styles.icon}
                />
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.textLayer}>
        <div ref={textGroupRef} className={styles.textGroup}>
          <h1 ref={titleRef} className={styles.title}>
            <span className={styles.titleSemibold}>eloyblanco</span>
            <span className={styles.titleLight}>&co</span>
          </h1>
          <p ref={subtitleRef} className={`${styles.subtitle} ${styles.subtitleSecondary}`}>
            Combino las mejores herramientas para hacer crecer tus anuncios.
          </p>
        </div>
        <div ref={title2GroupRef} className={`${styles.textGroup} ${styles.textGroupSecondary}`}>
          <h2 ref={title2Ref} className={`${styles.title} ${styles.titleMedium}`}>
            Ayudo a <HighlightText>agencias y empresas</HighlightText> a
            generar más oportunidades de negocio mediante{' '}
            Paid Media, analítica y automatización.
          </h2>
        </div>
      </div>
    </section>
  );
}
