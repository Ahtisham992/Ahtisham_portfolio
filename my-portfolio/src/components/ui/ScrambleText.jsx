import React, { useCallback, useEffect, useRef, useState } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_#';

/**
 * Decodes its text glyph-by-glyph. Plays on hover, or whenever `play` changes.
 * Use with a monospace font so the width never jitters.
 */
const ScrambleText = ({ text, play, className = '', speed = 28 }) => {
  const [out, setOut] = useState(text);
  const frame = useRef(0);
  const timer = useRef(null);

  const run = useCallback(() => {
    clearInterval(timer.current);
    frame.current = 0;
    const total = text.length * 2 + 4;
    timer.current = setInterval(() => {
      frame.current += 1;
      const f = frame.current;
      setOut(
        text
          .split('')
          .map((ch, i) => {
            if (ch === ' ') return ' ';
            if (i < f / 2 - 1) return ch;
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join('')
      );
      if (f >= total) {
        clearInterval(timer.current);
        setOut(text);
      }
    }, speed);
  }, [text, speed]);

  useEffect(() => {
    if (play === undefined || play === 0) return;
    run();
  }, [play, run]);

  useEffect(() => () => clearInterval(timer.current), []);

  return (
    <span className={className} onMouseEnter={play === undefined ? run : undefined} aria-label={text}>
      <span aria-hidden="true">{out}</span>
    </span>
  );
};

export default ScrambleText;
