import { useEffect, useRef } from 'react';

export default function NeuralBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrame;
    let width = 0;
    let height = 0;
    let points = [];
    let mouse = { x: -9999, y: -9999 };

    const resize = () => {
      width = canvas.width = window.innerWidth * window.devicePixelRatio;
      height = canvas.height = Math.max(window.innerHeight, 760) * window.devicePixelRatio;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${Math.max(window.innerHeight, 760)}px`;
      const count = Math.min(95, Math.floor(window.innerWidth / 15));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: (Math.random() * 1.4 + 0.8) * window.devicePixelRatio
      }));
    };

    const moveMouse = event => {
      mouse.x = event.clientX * window.devicePixelRatio;
      mouse.y = event.clientY * window.devicePixelRatio;
    };

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      const gradient = ctx.createRadialGradient(width * 0.5, height * 0.2, 0, width * 0.5, height * 0.2, width * 0.8);
      gradient.addColorStop(0, 'rgba(0, 212, 255, 0.12)');
      gradient.addColorStop(0.6, 'rgba(0, 255, 157, 0.04)');
      gradient.addColorStop(1, 'rgba(6, 10, 16, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      points.forEach(point => {
        point.x += point.vx * window.devicePixelRatio;
        point.y += point.vy * window.devicePixelRatio;
        if (point.x < 0 || point.x > width) point.vx *= -1;
        if (point.y < 0 || point.y > height) point.vy *= -1;
      });

      for (let i = 0; i < points.length; i += 1) {
        for (let j = i + 1; j < points.length; j += 1) {
          const a = points[i];
          const b = points[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const limit = 150 * window.devicePixelRatio;
          if (distance < limit) {
            ctx.strokeStyle = `rgba(0, 212, 255, ${0.16 * (1 - distance / limit)})`;
            ctx.lineWidth = window.devicePixelRatio * 0.75;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      points.forEach(point => {
        const dx = point.x - mouse.x;
        const dy = point.y - mouse.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        ctx.fillStyle = distance < 190 * window.devicePixelRatio ? 'rgba(0, 255, 157, 0.9)' : 'rgba(0, 212, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(point.x, point.y, point.r, 0, Math.PI * 2);
        ctx.fill();
      });

      if (mouse.x > 0) {
        const cursor = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 230 * window.devicePixelRatio);
        cursor.addColorStop(0, 'rgba(0, 212, 255, 0.2)');
        cursor.addColorStop(1, 'rgba(0, 212, 255, 0)');
        ctx.fillStyle = cursor;
        ctx.fillRect(mouse.x - 240 * window.devicePixelRatio, mouse.y - 240 * window.devicePixelRatio, 480 * window.devicePixelRatio, 480 * window.devicePixelRatio);
      }

      animationFrame = requestAnimationFrame(animate);
    };

    resize();
    animate();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', moveMouse);
    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', moveMouse);
    };
  }, []);

  return <canvas ref={canvasRef} className="neural-background" aria-hidden="true" />;
}
