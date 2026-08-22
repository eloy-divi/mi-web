'use client';

import { useEffect, useRef } from 'react';

import styles from './DotGrid.module.css';

const SPACING = 26;
const BASE_RADIUS = 1.5;
const MAX_RADIUS = 3.6;
const INFLUENCE_RADIUS = 140;
const LERP_SPEED = 0.15;
const OPACITY = 0.4;

export default function DotGrid() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dotColor = getComputedStyle(document.documentElement)
      .getPropertyValue('--color-secondary')
      .trim() || '#D9D9D9';

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let dots = [];
    // Fuera de pantalla por defecto: sin esto, un grid recién construido
    // (tras un resize) leería mouse (0,0) y agrandaría de golpe la esquina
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

      dots = [];
      const cols = Math.ceil(width / SPACING) + 1;
      const rows = Math.ceil(height / SPACING) + 1;
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          dots.push({ x: i * SPACING, y: j * SPACING, r: BASE_RADIUS });
        }
      }
    };

    buildGrid();

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = OPACITY;
      ctx.fillStyle = dotColor;
      dots.forEach((dot) => {
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, BASE_RADIUS, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    let rafId = null;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = OPACITY;
      ctx.fillStyle = dotColor;
      for (let i = 0; i < dots.length; i += 1) {
        const dot = dots[i];
        const dx = dot.x - mouse.x;
        const dy = dot.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        let target = BASE_RADIUS;
        if (dist < INFLUENCE_RADIUS) {
          const strength = 1 - dist / INFLUENCE_RADIUS;
          target = BASE_RADIUS + (MAX_RADIUS - BASE_RADIUS) * strength;
        }
        dot.r += (target - dot.r) * LERP_SPEED;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };

    const handleMouseMove = (event) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
    };

    // Al salir de la ventana del navegador (no solo de un elemento interno)
    // se manda el ratón fuera de rango para que los puntos vuelvan a su
    // tamaño base en vez de quedarse agrandados.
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
      drawStatic();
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
  }, []);

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />;
}
