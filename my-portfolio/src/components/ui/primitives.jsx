import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView } from 'framer-motion';
import { EASE } from '../../lib/motion';

export const Arrow = ({ className = 'w-4 h-4', diagonal = false }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`${className} ${diagonal ? '-rotate-45' : ''}`}
    aria-hidden="true"
  >
    <path d="M4 12h16M14 6l6 6-6 6" />
  </svg>
);

/** Arrow that slides out and a twin that slides in on group hover. */
export const SlideArrow = ({ diagonal = false, className = 'w-4 h-4' }) => (
  <span className={`relative inline-flex overflow-hidden ${className}`}>
    <span className="absolute inset-0 transition-transform duration-500 ease-expo group-hover:translate-x-[120%] group-hover:-translate-y-0">
      <Arrow className="w-full h-full" diagonal={diagonal} />
    </span>
    <span className="absolute inset-0 -translate-x-[120%] transition-transform duration-500 ease-expo group-hover:translate-x-0">
      <Arrow className="w-full h-full" diagonal={diagonal} />
    </span>
  </span>
);

export const FadeIn = ({ children, delay = 0, y = 24, className = '', as = 'div', once = true }) => {
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1, ease: EASE, delay }}
    >
      {children}
    </Comp>
  );
};

/** Hairline that draws from the left when it enters the viewport. */
export const Rule = ({ className = '', delay = 0 }) => (
  <motion.div
    className={`h-px w-full origin-left bg-fg/[0.14] ${className}`}
    initial={{ scaleX: 0 }}
    whileInView={{ scaleX: 1 }}
    viewport={{ once: true, margin: '0px 0px -5% 0px' }}
    transition={{ duration: 1.4, ease: EASE, delay }}
  />
);

/** "10+" counts up from 0 and keeps its suffix. */
export const CountUp = ({ value, className = '' }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const match = String(value).match(/^(\d+)(.*)$/);
  const target = match ? parseInt(match[1], 10) : 0;
  const suffix = match ? match[2] : '';
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView || !match) return undefined;
    const controls = animate(0, target, {
      duration: 1.8,
      ease: EASE,
      onUpdate: (v) => setN(Math.round(v)),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, target]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {match ? n : value}
      {suffix}
    </span>
  );
};

/** Section header: (01) — Label ............ right note */
export const SectionHead = ({ index, label, note }) => (
  <div className="relative">
    <div className="flex items-center justify-between gap-6 pb-5">
      <div className="flex items-center gap-4">
        <span className="eyebrow text-accent">({index})</span>
        <span className="eyebrow text-fg">{label}</span>
      </div>
      {note && <span className="eyebrow hidden sm:block">{note}</span>}
    </div>
    <Rule />
  </div>
);
