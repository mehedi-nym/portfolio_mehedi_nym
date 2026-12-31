"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, X } from "lucide-react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
};

type Rocket = {
  x: number;
  y: number;
  targetY: number;
  speed: number;
  color: string;
};

const colors = ["#63e6be", "#ffd166", "#ff7aa2", "#8ec5ff", "#c4a7ff"];

export function NewYearPopup() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [open, setOpen] = useState(true);
  const year = new Date().getFullYear();

  useEffect(() => {
    if (!open || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    if (!context) return;

    let frame = 0;
    let lastLaunch = 0;
    const rockets: Rocket[] = [];
    const particles: Particle[] = [];

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * ratio;
      canvas.height = window.innerHeight * ratio;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const explode = (rocket: Rocket) => {
      for (let i = 0; i < 42; i += 1) {
        const angle = (Math.PI * 2 * i) / 42;
        const speed = 1.2 + Math.random() * 3.2;
        particles.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 42 + Math.random() * 25,
          color: rocket.color,
        });
      }
    };

    const launch = () => {
      rockets.push({
        x: window.innerWidth * (0.12 + Math.random() * 0.76),
        y: window.innerHeight + 10,
        targetY: window.innerHeight * (0.16 + Math.random() * 0.4),
        speed: 5 + Math.random() * 2,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    };

    const animate = (time: number) => {
      context.fillStyle = "rgba(4, 10, 24, 0.18)";
      context.fillRect(0, 0, window.innerWidth, window.innerHeight);

      if (time - lastLaunch > 650) {
        launch();
        lastLaunch = time;
      }

      rockets.forEach((rocket, index) => {
        rocket.y -= rocket.speed;
        context.fillStyle = rocket.color;
        context.beginPath();
        context.arc(rocket.x, rocket.y, 2, 0, Math.PI * 2);
        context.fill();
        if (rocket.y <= rocket.targetY) {
          explode(rocket);
          rockets.splice(index, 1);
        }
      });

      particles.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.035;
        particle.life -= 1;
        context.globalAlpha = Math.max(particle.life / 65, 0);
        context.fillStyle = particle.color;
        context.beginPath();
        context.arc(particle.x, particle.y, 1.7, 0, Math.PI * 2);
        context.fill();
        if (particle.life <= 0) particles.splice(index, 1);
      });
      context.globalAlpha = 1;
      frame = window.requestAnimationFrame(animate);
    };

    resize();
    window.addEventListener("resize", resize);
    frame = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [open]);

  const dismiss = () => {
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#030817]/75 px-5 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-labelledby="new-year-title">
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative w-full max-w-md px-7 py-10 text-center text-white sm:px-10">
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close New Year message"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white"
        >
          <X size={18} />
        </button>
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-accent">
          <Sparkles size={25} />
        </div>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.24em] text-accent">A fresh chapter begins</p>
        <h1 id="new-year-title" className="mt-3 font-[family-name:var(--font-display)] text-6xl leading-none text-white">
          Happy New Year
        </h1>
        <p className="mt-4 text-2xl font-semibold text-white/90">{year}</p>
        <p className="mx-auto mt-5 max-w-xs text-sm leading-6 text-white/65">
          Wishing you bold ideas, meaningful progress, and wonderful things ahead.
        </p>
        <button
          type="button"
          onClick={dismiss}
          className="mt-8 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:bg-white"
        >
          Begin the year
        </button>
      </div>
    </div>
  );
}
