'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  x: (i - 7) * 22,
  y: -30 - (i % 4) * 18,
  rotate: i * 40,
}));

export function ConfettiBurst({ active }: { active: boolean }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!active) {
      setVisible(false);
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 1200);
    return () => clearTimeout(timer);
  }, [active]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'relative',
        height: 0,
        overflow: 'visible',
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      {PARTICLES.map((p) => (
        <motion.span
          key={p.id}
          initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
          animate={{ opacity: 0, x: p.x, y: p.y, scale: 0.4, rotate: p.rotate }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            width: 8,
            height: 8,
            borderRadius: '2px',
            backgroundColor: p.id % 2 === 0 ? 'var(--safe)' : 'var(--primary)',
          }}
        />
      ))}
    </div>
  );
}
