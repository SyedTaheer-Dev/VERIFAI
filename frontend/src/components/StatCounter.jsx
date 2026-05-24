import { useEffect, useRef, useState } from 'react';

export default function StatCounter({ value, suffix = '', label }) {
  const [current, setCurrent] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const duration = 1200;
    const start = performance.now();
    const animate = now => {
      const progress = Math.min(1, (now - start) / duration);
      setCurrent(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [value]);

  return (
    <div className="stat-counter">
      <strong>{current.toLocaleString()}{suffix}</strong>
      <span>{label}</span>
    </div>
  );
}
