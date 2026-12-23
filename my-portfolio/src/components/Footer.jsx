import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Magnetic from './ui/Magnetic';
import { useSmoothScroll } from '../context/SmoothScroll';
import { useSectionNav, NAV_LINKS } from '../lib/nav';
import { personalInfo } from '../data/portfolio';
import { socialLabel } from '../lib/motion';

const Footer = () => {
  const ref = useRef(null);
  const { scrollTo } = useSmoothScroll();
  const goTo = useSectionNav();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const y = useTransform(scrollYProgress, [0, 1], ['45%', '0%']);
  const lastName = personalInfo.name.split(' ').slice(-1)[0];

  return (
    <footer ref={ref} className="relative overflow-hidden border-t border-fg/10 pt-16">
      <div className="shell">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-12">
          <div className="col-span-2 md:col-span-5">
            <p className="max-w-sm text-lg leading-relaxed text-fg/70">
              Engineering robust, scalable software and AI products. Open to remote and on-site opportunities.
            </p>
          </div>
          <div className="md:col-span-2 md:col-start-8">
            <p className="eyebrow mb-4">Index</p>
            <ul className="space-y-2">
              {NAV_LINKS.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      goTo(l.id);
                    }}
                    className="link-u text-[15px]"
                  >
                    {l.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-2">
            <p className="eyebrow mb-4">Social</p>
            <ul className="space-y-2">
              {Object.entries(personalInfo.social).map(([k, v]) => (
                <li key={k}>
                  <a href={v} target="_blank" rel="noopener noreferrer" className="link-u text-[15px]">
                    {socialLabel(k)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-span-2 flex items-start md:col-span-1 md:justify-end">
            <Magnetic strength={0.4}>
              <button
                onClick={() => scrollTo(0, { duration: 2.2 })}
                className="group grid h-14 w-14 place-items-center rounded-full border border-fg/20 transition-colors hover:border-accent hover:bg-accent hover:text-white"
                aria-label="Back to top"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform duration-500 ease-expo group-hover:-translate-y-0.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <path d="M12 20V4M6 10l6-6 6 6" />
                </svg>
              </button>
            </Magnetic>
          </div>
        </div>
      </div>

      <div className="relative mt-16 select-none" aria-hidden="true">
        <motion.div
          style={{ y }}
          className="display whitespace-nowrap text-center text-[23vw] leading-[0.8] tracking-[-0.065em] text-fg"
        >
          {lastName}
          <span className="text-accent">.</span>
        </motion.div>
      </div>

      <div className="shell relative flex flex-col gap-2 border-t border-fg/10 py-6 sm:flex-row sm:items-center sm:justify-between">
        <span className="eyebrow">
          © {new Date().getFullYear()} {personalInfo.name}
        </span>
        <span className="eyebrow">Designed &amp; engineered in Islamabad</span>
      </div>
    </footer>
  );
};

export default Footer;
