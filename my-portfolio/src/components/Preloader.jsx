import React, { useEffect, useState } from 'react';
import { AnimatePresence, animate, motion } from 'framer-motion';
import { useApp } from '../context/AppState';
import { useScrollLock } from '../context/SmoothScroll';
import { EASE, EASE_IN_OUT, pad, prefersReducedMotion } from '../lib/motion';
import { personalInfo } from '../data/portfolio';

const WORDS = ['Architect', 'Engineer', 'Ship'];

const Preloader = () => {
  const { setIntroDone } = useApp();
  const [skip] = useState(() => {
    try {
      return prefersReducedMotion() || sessionStorage.getItem('intro-seen') === '1';
    } catch {
      return false;
    }
  });
  const [count, setCount] = useState(0);
  const [visible, setVisible] = useState(!skip);
  useScrollLock(visible);

  useEffect(() => {
    if (skip) {
      setIntroDone(true);
      return undefined;
    }
    let t;
    const controls = animate(0, 100, {
      duration: 2.1,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => setCount(Math.round(v)),
      onComplete: () => {
        t = setTimeout(() => {
          setVisible(false);
          setIntroDone(true);
          try {
            sessionStorage.setItem('intro-seen', '1');
          } catch {
            /* ignore */
          }
        }, 200);
      },
    });
    return () => {
      controls.stop();
      clearTimeout(t);
    };
  }, [skip, setIntroDone]);

  const word = WORDS[Math.min(WORDS.length - 1, Math.floor((count / 100) * WORDS.length))];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          className="fixed inset-0 z-[200] bg-canvas text-fg"
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          transition={{ duration: 1.1, ease: EASE_IN_OUT }}
          aria-hidden="true"
        >
          <motion.div
            className="shell flex h-full flex-col justify-between py-6 sm:py-8"
            exit={{ y: -80, opacity: 0.4 }}
            transition={{ duration: 1.1, ease: EASE_IN_OUT }}
          >
            <div className="flex items-start justify-between">
              <span className="eyebrow text-fg">{personalInfo.name}</span>
              <span className="eyebrow">Portfolio — ©{new Date().getFullYear()}</span>
            </div>

            <div className="flex items-end justify-between gap-6">
              <div className="relative h-[1.1em] w-[5.2em] overflow-hidden text-[clamp(2.5rem,7vw,6rem)] leading-none">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={word}
                    className="serif-i block"
                    initial={{ y: '100%' }}
                    animate={{ y: '0%' }}
                    exit={{ y: '-100%' }}
                    transition={{ duration: 0.7, ease: EASE }}
                  >
                    {word}.
                  </motion.span>
                </AnimatePresence>
              </div>
              <div className="display font-mono text-[clamp(4.5rem,16vw,15rem)] font-light tabular-nums tracking-[-0.06em] leading-[0.8]">
                {pad(count, 3)}
              </div>
            </div>

            <div className="relative h-px w-full bg-fg/10">
              <div className="absolute inset-y-0 left-0 bg-accent" style={{ width: `${count}%` }} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Preloader;
