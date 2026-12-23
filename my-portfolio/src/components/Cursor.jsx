import React, { useEffect, useRef, useState } from 'react';
import { isFinePointer, prefersReducedMotion } from '../lib/motion';

/*
 * Two-part cursor: an exact dot and a trailing ring (difference blend so it
 * reads on any surface). Elements with data-cursor="Label" turn the ring into
 * a solid accent disc with that label.
 */
const Cursor = () => {
  const [enabled] = useState(() => isFinePointer() && !prefersReducedMotion());
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    if (!enabled) return undefined;
    const root = document.documentElement;
    root.classList.add('has-cursor');

    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let mode = 'default';
    let raf = 0;
    let shown = false;

    const setMode = (next, text = '') => {
      if (next === mode && label.textContent === text) return;
      mode = next;
      ring.dataset.mode = next;
      dot.dataset.mode = next;
      label.textContent = text;
    };

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!shown) {
        shown = true;
        rx = mx;
        ry = my;
        ring.style.opacity = '1';
        dot.style.opacity = '1';
      }
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;

      const t = e.target instanceof Element ? e.target : null;
      const labelled = t?.closest('[data-cursor]');
      if (labelled) {
        setMode('label', labelled.getAttribute('data-cursor'));
      } else if (t?.closest('input, textarea, select')) {
        setMode('text');
      } else if (t?.closest('a, button, [role="button"], label')) {
        setMode('hover');
      } else {
        setMode('default');
      }
    };

    const loop = () => {
      rx += (mx - rx) * 0.2;
      ry += (my - ry) * 0.2;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onDown = () => ring.classList.add('is-down');
    const onUp = () => ring.classList.remove('is-down');
    const onLeave = () => {
      shown = false;
      ring.style.opacity = '0';
      dot.style.opacity = '0';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    document.addEventListener('pointerleave', onLeave);

    return () => {
      root.classList.remove('has-cursor');
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <style>{`
        .c-ring, .c-dot { position: fixed; left: 0; top: 0; pointer-events: none; z-index: 300; opacity: 0; transition: opacity .3s; }
        .c-ring > div { position: absolute; left: 0; top: 0; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 999px;
          border: 1px solid rgba(255,255,255,.7); mix-blend-mode: difference; display: flex; align-items: center; justify-content: center;
          transition: width .5s cubic-bezier(.16,1,.3,1), height .5s cubic-bezier(.16,1,.3,1), margin .5s cubic-bezier(.16,1,.3,1),
                      background-color .4s, border-color .4s, transform .3s cubic-bezier(.16,1,.3,1); }
        .c-ring span { font: 500 11px/1 'Geist Mono Variable', monospace; letter-spacing: .14em; text-transform: uppercase; color: #fff; opacity: 0;
          transition: opacity .3s; white-space: nowrap; }
        .c-ring[data-mode="hover"] > div { width: 58px; height: 58px; margin: -29px 0 0 -29px; background: #fff; border-color: #fff; }
        .c-ring[data-mode="text"] > div { width: 4px; height: 26px; margin: -13px 0 0 -2px; background: #fff; border-color: transparent; border-radius: 2px; }
        .c-ring[data-mode="label"] > div { width: 104px; height: 104px; margin: -52px 0 0 -52px; background: rgb(var(--accent)); border-color: transparent; mix-blend-mode: normal; }
        .c-ring[data-mode="label"] span { opacity: 1; }
        .c-ring.is-down > div { transform: scale(.82); }
        .c-dot > div { position: absolute; left: 0; top: 0; width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 999px; background: #fff;
          mix-blend-mode: difference; transition: transform .3s cubic-bezier(.16,1,.3,1); }
        .c-dot[data-mode="label"] > div, .c-dot[data-mode="hover"] > div, .c-dot[data-mode="text"] > div { transform: scale(0); }
      `}</style>
      <div ref={ringRef} className="c-ring" data-mode="default" aria-hidden="true">
        <div>
          <span ref={labelRef} />
        </div>
      </div>
      <div ref={dotRef} className="c-dot" data-mode="default" aria-hidden="true">
        <div />
      </div>
    </>
  );
};

export default Cursor;
