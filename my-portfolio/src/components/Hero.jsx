import React, { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import HeroShader from './HeroShader';
import Magnetic from './ui/Magnetic';
import { SlideArrow } from './ui/primitives';
import { useApp } from '../context/AppState';
import { useSmoothScroll } from '../context/SmoothScroll';
import { useLocalTime } from '../lib/useLocalTime';
import { EASE, isFinePointer, prefersReducedMotion } from '../lib/motion';
import { personalInfo, siteMetadata, experience } from '../data/portfolio';

/*
 * Letters thicken as the pointer approaches (variable font weight axis).
 * Each glyph also rises out of a mask when the intro curtain lifts.
 */
const ProximityWord = ({ word, show, delay = 0, className = '' }) => {
  const refs = useRef([]);

  useEffect(() => {
    if (!isFinePointer() || prefersReducedMotion()) return undefined;
    const weights = word.split('').map(() => 480);
    const targets = [...weights];
    let mx = -9999;
    let my = -9999;
    let raf = 0;
    let running = false;

    const tick = () => {
      let moving = false;
      refs.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2));
        const falloff = Math.max(0, 1 - d / 320);
        targets[i] = 480 + 330 * falloff * falloff;
        weights[i] += (targets[i] - weights[i]) * 0.14;
        if (Math.abs(targets[i] - weights[i]) > 0.5) moving = true;
        el.style.fontVariationSettings = `'wght' ${weights[i].toFixed(1)}`;
      });
      if (moving) raf = requestAnimationFrame(tick);
      else running = false;
    };
    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [word]);

  return (
    <span className={`flex ${className}`} aria-hidden="true">
      {word.split('').map((ch, i) => (
        <span key={i} className="relative inline-block overflow-hidden pb-[0.06em] -mb-[0.06em]">
          <motion.span
            ref={(el) => (refs.current[i] = el)}
            className="inline-block will-change-transform"
            style={{ fontVariationSettings: "'wght' 480" }}
            initial={{ y: '105%' }}
            animate={show ? { y: '0%' } : { y: '105%' }}
            transition={{ duration: 1.25, ease: EASE, delay: delay + i * 0.045 }}
          >
            {ch}
          </motion.span>
        </span>
      ))}
    </span>
  );
};

const Fade = ({ show, delay = 0, children, className = '', y = 16 }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y }}
    transition={{ duration: 1.1, ease: EASE, delay }}
  >
    {children}
  </motion.div>
);

// Isolated so the per-second tick doesn't re-render the whole hero.
const Clock = () => {
  const time = useLocalTime();
  return <>{time}</>;
};

const Hero = () => {
  const { introDone } = useApp();
  const { scrollTo } = useSmoothScroll();
  const sectionRef = useRef(null);
  const [first, ...rest] = personalInfo.name.split(' ');
  const last = rest.join(' ');
  const current = experience[0];

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const x1 = useTransform(scrollYProgress, [0, 1], ['0%', '-14%']);
  const x2 = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const fieldOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.15]);
  const fieldScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const metaOpacity = useTransform(scrollYProgress, [0, 0.35], [1, 0]);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative h-[100svh] min-h-[620px] overflow-hidden"
      aria-label={`${personalInfo.name} — ${siteMetadata.hero.subheading}`}
    >
      <motion.div style={{ opacity: fieldOpacity, scale: fieldScale }} className="absolute inset-0">
        <HeroShader start={introDone} />
      </motion.div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-canvas to-transparent" />

      <div className="shell relative z-10 flex h-full flex-col pb-6 pt-[calc(var(--nav-h)+20px)] sm:pb-8">
        {/* Meta row */}
        <motion.div style={{ opacity: metaOpacity }} className="grid grid-cols-2 gap-y-3 md:grid-cols-12">
          <Fade show={introDone} delay={0.5} className="col-span-2 md:col-span-4">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              <span className="eyebrow whitespace-nowrap text-fg">{siteMetadata.hero.statusText}</span>
            </div>
          </Fade>
          <Fade show={introDone} delay={0.58} className="col-span-1 md:col-span-3">
            <p className="eyebrow">Currently</p>
            <p className="eyebrow mt-1 text-fg">{current.title.replace(/\s*\(.*\)/, '')}</p>
          </Fade>
          <Fade show={introDone} delay={0.66} className="col-span-1 text-right md:col-span-3 md:text-left">
            <p className="eyebrow">Based in</p>
            <p className="eyebrow mt-1 text-fg">Islamabad, PK <span className="hidden text-muted xl:inline">— 33.68°N</span></p>
          </Fade>
          <Fade show={introDone} delay={0.74} className="hidden text-right md:col-span-2 md:block">
            <p className="eyebrow">Local time</p>
            <p className="eyebrow mt-1 tabular-nums text-fg"><Clock /> PKT</p>
          </Fade>
        </motion.div>

        <div className="flex-1" />

        {/* Name */}
        <h1 className="sr-only">
          {personalInfo.name} — {siteMetadata.hero.subheading}
        </h1>
        <div className="display select-none text-[clamp(3.6rem,16.4vw,16.5rem)] text-fg">
          <motion.div style={{ x: x1 }}>
            <ProximityWord word={first} show={introDone} delay={0.05} />
          </motion.div>
          <div className="mt-[0.02em] flex items-end justify-between gap-6">
            <Fade
              show={introDone}
              delay={0.85}
              className="hidden pb-[0.14em] text-[clamp(1rem,1.5vw,1.35rem)] font-normal leading-[1.15] tracking-[-0.01em] lg:block"
            >
              <span className="serif-i block text-[1.6em] leading-[0.95] text-accent">Full-stack</span>
              <span className="block text-fg">software engineer</span>
            </Fade>
            <motion.div style={{ x: x2 }} className="ml-auto">
              <ProximityWord word={last} show={introDone} delay={0.18} className="justify-end" />
            </motion.div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="relative mt-5 sm:mt-7">
          <motion.div
            className="h-px w-full origin-left bg-fg/15"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: introDone ? 1 : 0 }}
            transition={{ duration: 1.6, ease: EASE, delay: 0.7 }}
          />
          <div className="grid grid-cols-12 items-center gap-x-6 gap-y-5 pt-5 sm:pt-6">
            <Fade show={introDone} delay={0.95} className="col-span-12 md:col-span-6 xl:col-span-5">
              <p className="max-w-[34rem] text-[15px] leading-relaxed text-fg/70 sm:text-base">
                <span className="text-fg lg:hidden">
                  <span className="serif-i text-accent">Full-stack</span> software engineer.{' '}
                </span>
                {siteMetadata.hero.description}
              </p>
            </Fade>
            <Fade
              show={introDone}
              delay={1.05}
              className="col-span-12 flex flex-wrap items-center gap-6 md:col-span-6 md:justify-end xl:col-span-4 xl:justify-center"
            >
              <Magnetic strength={0.25}>
                <a
                  href="#work"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo('#work');
                  }}
                  className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-fg py-3.5 pl-6 pr-5 text-sm font-medium text-canvas"
                >
                  <span className="absolute inset-0 translate-y-full rounded-full bg-accent transition-transform duration-500 ease-expo group-hover:translate-y-0" />
                  <span className="relative">See selected work</span>
                  <SlideArrow className="relative h-4 w-4 rotate-90" />
                </a>
              </Magnetic>
              <a
                href={personalInfo.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 text-sm font-medium text-fg"
              >
                <span className="link-u">Résumé</span>
                <SlideArrow diagonal className="h-3.5 w-3.5" />
              </a>
            </Fade>
            <Fade show={introDone} delay={1.15} className="col-span-12 hidden items-center justify-end gap-5 xl:col-span-3 xl:flex">
              {[
                ['GitHub', personalInfo.social.github],
                ['LinkedIn', personalInfo.social.linkedin],
                ['Instagram', personalInfo.social.instagram],
              ].map(([label, href]) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="eyebrow link-u transition-colors hover:text-fg"
                >
                  {label}
                </a>
              ))}
            </Fade>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
