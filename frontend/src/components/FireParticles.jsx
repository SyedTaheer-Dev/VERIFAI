import { useEffect, useRef } from 'react';

export default function FireParticles() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let frame;
    let width = 0;
    let height = 0;
    let particles = [];
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = Math.max(1, Math.floor(width * window.devicePixelRatio));
      canvas.height = Math.max(1, Math.floor(height * window.devicePixelRatio));
      ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
      particles = Array.from({ length: prefersReducedMotion ? 12 : 56 }, () => createParticle(true));
    };

    const createParticle = (randomY = false) => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + Math.random() * 80,
      r: 1.3 + Math.random() * 3.8,
      speed: 0.35 + Math.random() * 1.15,
      sway: -0.35 + Math.random() * 0.7,
      alpha: 0.18 + Math.random() * 0.62,
      hue: Math.random() > 0.5 ? 26 : 40,
    });

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        gradient.addColorStop(0, `hsla(${p.hue}, 100%, 58%, ${p.alpha})`);
        gradient.addColorStop(1, 'rgba(255, 107, 0, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
        ctx.fill();
        if (!prefersReducedMotion) {
          p.y -= p.speed;
          p.x += p.sway;
          p.alpha -= 0.0015;
          if (p.y < -40 || p.alpha <= 0) Object.assign(p, createParticle(false));
        }
      }
      frame = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas className="fire-particles" ref={canvasRef} aria-hidden="true" />;
}
