"use client";

import { useEffect, useRef } from "react";
import { useAppContext } from "@/context/AppContext";

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  alpha: number;
  crystal: boolean;
  rotation: number;
  vRot: number;
}

/**
 * Full-screen lightweight canvas snowfall overlay displayed on all pages.
 * Runs at 0% CPU when toggled off via the Header or TV toolbar snow button.
 */
export function SnowfallOverlay() {
  const { hydrated, snowEnabled } = useAppContext();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const active = hydrated && snowEnabled;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!active) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId: number | null = null;
    let flakes: Snowflake[] = [];

    const createFlake = (randomY: boolean): Snowflake => {
      const depth = Math.random();
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -12 - Math.random() * 40,
        radius: 1.4 + depth * 3.1,
        speedY: 0.45 + depth * 1.15,
        swayAmp: 0.35 + depth * 0.9,
        swaySpeed: 0.008 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + depth * 0.55,
        crystal: depth > 0.68,
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.02,
      };
    };

    const syncSizeAndFlakes = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 640 ? 40 : width < 1280 ? 64 : 82;
      if (flakes.length === 0) {
        flakes = Array.from({ length: targetCount }, () => createFlake(true));
      } else if (flakes.length < targetCount) {
        while (flakes.length < targetCount) {
          flakes.push(createFlake(true));
        }
      } else if (flakes.length > targetCount) {
        flakes.length = targetCount;
      }
    };

    syncSizeAndFlakes();
    window.addEventListener("resize", syncSizeAndFlakes);

    const drawCrystal = (f: Snowflake) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rotation);
      ctx.strokeStyle = `rgba(255, 255, 255, ${f.alpha})`;
      ctx.lineWidth = 1.05;
      ctx.lineCap = "round";
      const r = f.radius * 1.45;
      for (let i = 0; i < 3; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(-r, 0);
        ctx.lineTo(r, 0);
        ctx.stroke();
      }
      ctx.restore();
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += f.swaySpeed;
        f.y += f.speedY;
        f.x += Math.sin(f.phase) * f.swayAmp;
        f.rotation += f.vRot;

        if (f.y > height + 14) {
          flakes[i] = createFlake(false);
          continue;
        }
        if (f.x < -16) f.x = width + 14;
        if (f.x > width + 16) f.x = -14;

        if (f.crystal) {
          drawCrystal(f);
        } else {
          ctx.beginPath();
          ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
          ctx.shadowColor = "rgba(186, 230, 253, 0.45)";
          ctx.shadowBlur = 4;
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("resize", syncSizeAndFlakes);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      ctx.clearRect(0, 0, width, height);
    };
  }, [active]);

  if (!active) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      id="global-snowfall-canvas"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[45] h-full w-full"
    />
  );
}
