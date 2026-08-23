'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import styles from './DotGrid.module.css';

const SPACING = 26;
const INFLUENCE_RADIUS = 140;
const MAX_DISPLACEMENT = 18;
const LERP_SPEED = 0.15;
const OPACITY = 0.3;
const LINE_WIDTH = 1;

export default function DotGrid() {
  const canvasRef = useRef(null);
  // Portal a #fixed-layer (fuera de #smooth-content): con ScrollSmoother
  // activo, este canvas fixed dejaría de estarlo si se quedara dentro del
  // contenido transformado. Se resuelve en un efecto (no en el render)
  // porque el nodo lo pinta layout.js y solo existe una vez montado.
  const [portalTarget, setPortalTarget] = useState(null);

  useEffect(() => {
    setPortalTarget(document.getElementById('fixed-layer'));
  }, []);

  useEffect(() => {
    // No corre hasta que el portal a #fixed-layer ha montado de verdad:
    // antes de eso canvasRef todavía no apunta a ningún nodo.
    if (!portalTarget) return undefined;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lineColor = getComputedStyle(document.documentElement)
      .getPropertyValue('--color-secondary')
      .trim() || '#D9D9D9';

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    // Malla indexada [columna][fila]: cada nodo guarda su posición base fija
    // (baseX/baseY, la de la cuadrícula) y su posición actual (x/y), que se
    // acerca a la base o se aleja de ella (repulsión) mediante lerp.
    let nodes = [];
    // Fuera de pantalla por defecto: sin esto, una malla recién construida
    // (tras un resize) leería mouse (0,0) y repelería de golpe la esquina
    // superior izquierda aunque el ratón esté en otro sitio.
    const mouse = { x: -9999, y: -9999 };

    const buildGrid = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / SPACING) + 1;
      rows = Math.ceil(height / SPACING) + 1;
      nodes = [];
      for (let i = 0; i < cols; i += 1) {
        const column = [];
        for (let j = 0; j < rows; j += 1) {
          const x = i * SPACING;
          const y = j * SPACING;
          column.push({ baseX: x, baseY: y, x, y });
        }
        nodes.push(column);
      }
    };

    buildGrid();

    // Dibuja la malla completa (horizontales + verticales) en un único
    // path/stroke: conecta los nodos por su posición ACTUAL (ya desplazada),
    // así la línea se ve como una malla continua deformándose, no puntos
    // sueltos moviéndose.
    const strokeGrid = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = OPACITY;
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = LINE_WIDTH;
      ctx.beginPath();
      for (let j = 0; j < rows; j += 1) {
        for (let i = 0; i < cols; i += 1) {
          const node = nodes[i][j];
          if (i === 0) ctx.moveTo(node.x, node.y);
          else ctx.lineTo(node.x, node.y);
        }
      }
      for (let i = 0; i < cols; i += 1) {
        for (let j = 0; j < rows; j += 1) {
          const node = nodes[i][j];
          if (j === 0) ctx.moveTo(node.x, node.y);
          else ctx.lineTo(node.x, node.y);
        }
      }
      ctx.stroke();
    };

    let rafId = null;
    const draw = () => {
      for (let i = 0; i < cols; i += 1) {
        for (let j = 0; j < rows; j += 1) {
          const node = nodes[i][j];
          const dx = node.baseX - mouse.x;
          const dy = node.baseY - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          let targetX = node.baseX;
          let targetY = node.baseY;
          if (dist < INFLUENCE_RADIUS && dist > 0.001) {
            // Repulsión: el nodo se aleja del cursor en línea recta desde
            // él, con más desplazamiento cuanto más cerca está (strength
            // 1 en el centro del radio de influencia, 0 en el borde).
            const strength = 1 - dist / INFLUENCE_RADIUS;
            const push = MAX_DISPLACEMENT * strength;
            targetX = node.baseX + (dx / dist) * push;
            targetY = node.baseY + (dy / dist) * push;
          }
          node.x += (targetX - node.x) * LERP_SPEED;
          node.y += (targetY - node.y) * LERP_SPEED;
        }
      }
      strokeGrid();
      rafId = requestAnimationFrame(draw);
    };

    const handleMouseMove = (event) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
    };

    // Al salir de la ventana del navegador (no solo de un elemento interno)
    // se manda el ratón fuera de rango para que la malla vuelva a su forma
    // base en vez de quedarse deformada.
    const handleMouseOut = (event) => {
      if (!event.relatedTarget) {
        mouse.x = -9999;
        mouse.y = -9999;
      }
    };

    let resizeTimeout;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(buildGrid, 150);
    };

    window.addEventListener('resize', handleResize);

    if (reduceMotion) {
      strokeGrid();
    } else {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
      window.addEventListener('mouseout', handleMouseOut);
      draw();
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseout', handleMouseOut);
      window.removeEventListener('resize', handleResize);
      clearTimeout(resizeTimeout);
    };
  }, [portalTarget]);

  if (!portalTarget) return null;

  return createPortal(
    <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />,
    portalTarget,
  );
}
