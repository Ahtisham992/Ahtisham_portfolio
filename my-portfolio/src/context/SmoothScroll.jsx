/* eslint-disable react-refresh/only-export-components -- provider + its hook live together by design */
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import Lenis from 'lenis';
import { prefersReducedMotion } from '../lib/motion';

const ScrollCtx = createContext({ lenis: null, scrollTo: () => {} });

export const SmoothScroll = ({ children }) => {
  const [lenis, setLenis] = useState(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const instance = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      autoRaf: true,
    });
    // Lenis is an external system; exposing the live instance through context is intended.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLenis(instance);
    return () => {
      instance.destroy();
      setLenis(null);
    };
  }, []);

  const scrollTo = useCallback(
    (target, opts = {}) => {
      let el = target;
      if (typeof target === 'string') {
        el = document.getElementById(target.replace(/^#/, ''));
        if (!el) return;
      }
      if (lenis) {
        lenis.scrollTo(el, { duration: 1.6, ...opts });
      } else if (typeof el === 'number') {
        window.scrollTo({ top: el, behavior: opts.immediate ? 'auto' : 'smooth' });
      } else {
        el?.scrollIntoView({ behavior: opts.immediate ? 'auto' : 'smooth' });
      }
    },
    [lenis]
  );

  return <ScrollCtx.Provider value={{ lenis, scrollTo }}>{children}</ScrollCtx.Provider>;
};

export const useSmoothScroll = () => useContext(ScrollCtx);

// Reference-counted so stacked overlays (palette over modal, etc.) unlock correctly.
let lockCount = 0;
export const useScrollLock = (active) => {
  const { lenis } = useSmoothScroll();
  useEffect(() => {
    if (!active) return undefined;
    lockCount += 1;
    lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      lockCount -= 1;
      if (lockCount <= 0) {
        lockCount = 0;
        lenis?.start();
        document.documentElement.style.overflow = '';
      }
    };
  }, [active, lenis]);
};
