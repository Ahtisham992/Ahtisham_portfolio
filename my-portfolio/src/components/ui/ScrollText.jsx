import React, { useMemo, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

const Word = ({ children, progress, range, accent }) => {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <span className="relative inline-block mr-[0.24em]">
      <motion.span style={{ opacity }} className={accent ? 'serif-i text-accent' : ''}>
        {children}
      </motion.span>
    </span>
  );
};

/** Paragraph whose words light up as it scrolls through the viewport. *word* = accent. */
const ScrollText = ({ text, className = '' }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });

  const words = useMemo(
    () =>
      text
        .split(/(\*[^*]+\*)/)
        .filter(Boolean)
        .flatMap((chunk) => {
          const accent = chunk.startsWith('*');
          return chunk
            .replace(/\*/g, '')
            .split(' ')
            .filter(Boolean)
            .map((w) => ({ w, accent }));
        }),
    [text]
  );

  return (
    <p ref={ref} className={className} aria-label={text.replace(/\*/g, '')}>
      <span aria-hidden="true">
        {words.map(({ w, accent }, i) => {
          const start = i / words.length;
          return (
            <Word key={i} progress={scrollYProgress} range={[start, start + 1 / words.length]} accent={accent}>
              {w}
            </Word>
          );
        })}
      </span>
    </p>
  );
};

export default ScrollText;
