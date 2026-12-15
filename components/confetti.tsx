"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#e07a2f", "#0f766e", "#8f3048", "#1d4ed8", "#a21caf", "#f4d35e", "#fffaf4"];

export function Confetti({ burst }: { burst: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!burst) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pieces = Array.from({ length: 72 }, () => ({
      x: 0.15 + Math.random() * 0.7,
      y: -0.05 - Math.random() * 0.4,
      size: 5 + Math.random() * 6,
      vy: 0.0035 + Math.random() * 0.005,
      vx: -0.002 + Math.random() * 0.004,
      rot: Math.random() * Math.PI,
      spin: -0.08 + Math.random() * 0.16,
      color: COLORS[Math.floor(Math.random() * COLORS.length)] ?? "#e07a2f",
    }));

    let frame = 0;
    let raf = 0;
    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      frame += 1;
      for (const piece of pieces) {
        piece.y += piece.vy;
        piece.x += piece.vx;
        piece.rot += piece.spin;
        ctx.save();
        ctx.translate(piece.x * width, piece.y * height);
        ctx.rotate(piece.rot);
        ctx.fillStyle = piece.color;
        ctx.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
        ctx.restore();
      }
      if (frame < 150) raf = window.requestAnimationFrame(draw);
    };
    raf = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(raf);
  }, [burst]);

  if (!burst) return null;
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />;
}
