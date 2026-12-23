import React, { useMemo, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { EASE } from '../../lib/motion';

/**
 * Masked word-by-word rise. Mini markup: wrap words in *asterisks* for the
 * italic serif accent, and use \n for a hard line break.
 *   <SplitReveal text={'Selected\n*work*'} />
 * Triggers when scrolled into view, or when `when` becomes true if provided.
 */
const SplitReveal = ({
  text,
  as = 'div',
  className = '',
  delay = 0,
  stagger = 0.06,
  duration = 1.1,
  when,
  once = true,
}) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once, margin: '0px 0px -12% 0px' });
  const show = when === undefined ? inView : when;
  const Comp = motion[as];

  const lines = useMemo(
    () =>
      text.split('\n').map((line) =>
        line
          .split(/(\*[^*]+\*)/)
          .filter(Boolean)
          .flatMap((chunk) => {
            const accent = chunk.startsWith('*') && chunk.endsWith('*');
            return chunk
              .replace(/\*/g, '')
              .split(' ')
              .filter(Boolean)
              .map((w) => ({ w, accent }));
          })
      ),
    [text]
  );

  let index = 0;
  return (
    <Comp ref={ref} className={className} aria-label={text.replace(/\*/g, '').replace(/\n/g, ' ')}>
      {lines.map((words, li) => (
        <span key={li} className="block" aria-hidden="true">
          {words.map(({ w, accent }, wi) => {
            const i = index++;
            return (
              <span
                key={wi}
                className="relative inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] pr-[0.06em] -mr-[0.06em] align-top"
              >
                <motion.span
                  className={`inline-block will-change-transform ${accent ? 'serif-i' : ''}`}
                  initial={{ y: '110%', rotate: 4 }}
                  animate={show ? { y: '0%', rotate: 0 } : { y: '110%', rotate: 4 }}
                  transition={{ duration, ease: EASE, delay: delay + i * stagger }}
                >
                  {w}
                </motion.span>
                {wi < words.length - 1 && '\u00A0'}
              </span>
            );
          })}
        </span>
      ))}
    </Comp>
  );
};

export default SplitReveal;
