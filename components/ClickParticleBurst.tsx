"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  shape: "circle" | "diamond";
  rotation: number;
  vRot: number;
}

const BURST_COLORS = [
  "#EAB308", // Turmeric gold
  "#FACC15", // Bright gold
  "#C84B47", // Brocade crimson
  "#34D399", // Highland emerald
  "#38BDF8", // Digital cyan
  "#FAF6EE", // Warm cream spark
];

/**
 * Lightweight global canvas particle burst triggered on any click/tap.
 * Idles at 0% CPU when no particles are active.
 */
export function ClickParticleBurst() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particles: Particle[] = [];
    let rafId: number | null = null;
    let dpr = 1;
    let width = 0;
    let height = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.93;
        p.vy = p.vy * 0.93 + 0.11;
        p.rotation += p.vRot;
        p.alpha -= p.decay;

        if (p.alpha <= 0.02) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === "diamond") {
          const r = p.size * (0.45 + 0.55 * p.alpha);
          ctx.beginPath();
          ctx.moveTo(0, -r * 1.35);
          ctx.lineTo(r * 0.9, 0);
          ctx.lineTo(0, r * 1.35);
          ctx.lineTo(-r * 0.9, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * (0.4 + 0.6 * p.alpha), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (particles.length > 0) {
        rafId = window.requestAnimationFrame(drawFrame);
      } else {
        rafId = null;
      }
    };

    const spawnBurst = (clientX: number, clientY: number) => {
      const count = 14;
      for (let i = 0; i < count; i++) {
        const angle =
          (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.42;
        const speed = 2.1 + Math.random() * 3.6;
        particles.push({
          x: clientX,
          y: clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          size: 2.3 + Math.random() * 2.6,
          color: BURST_COLORS[i % BURST_COLORS.length],
          alpha: 1,
          decay: 0.024 + Math.random() * 0.016,
          shape: i % 2 === 0 ? "diamond" : "circle",
          rotation: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 0.22,
        });
      }

      // Cap total particles if rapid clicking occurs
      if (particles.length > 140) {
        particles.splice(0, particles.length - 140);
      }

      if (rafId === null) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      // Ignore non-primary mouse buttons (e.g. right click)
      if (e.pointerType === "mouse" && e.button !== 0) return;
      spawnBurst(e.clientX, e.clientY);
    };

    window.addEventListener("pointerdown", handlePointerDown, { passive: true });

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", handlePointerDown);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9998] h-full w-full"
    />
  );
}
