import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useScrollLock } from '../context/SmoothScroll';
import { SlideArrow } from './ui/primitives';
import { EASE, EASE_IN_OUT, hostOf, isVideo, pad, splitTitle } from '../lib/motion';
import { projects } from '../data/portfolio';

const Media = ({ src, alt, className = '' }) =>
  isVideo(src) ? (
    <video src={src} controls playsInline preload="metadata" className={`block h-full w-full bg-black object-contain ${className}`} />
  ) : (
    <img src={src} alt={alt} loading="lazy" decoding="async" className={`block h-full w-full object-cover object-top ${className}`} />
  );

const Block = ({ label, children, className = '' }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '0px 0px -8% 0px' }}
    transition={{ duration: 0.9, ease: EASE }}
  >
    <p className="eyebrow mb-6">{label}</p>
    {children}
  </motion.div>
);

const Gallery = ({ items, name }) => {
  const track = useRef(null);
  const [idx, setIdx] = useState(0);

  const go = (dir) => {
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(items.length - 1, idx + dir));
    const child = el.children[next];
    if (child) el.scrollTo({ left: child.offsetLeft - el.offsetLeft, behavior: 'smooth' });
  };

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    let best = 0;
    let bestD = Infinity;
    [...el.children].forEach((c, i) => {
      const d = Math.abs(c.offsetLeft - el.offsetLeft - el.scrollLeft);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    setIdx(best);
  };

  return (
    <div>
      <div className="mb-6 flex items-end justify-between">
        <p className="eyebrow">Gallery</p>
        <div className="flex items-center gap-4">
          <span className="font-mono text-xs tabular-nums text-muted">
            {pad(idx + 1)} / {pad(items.length)}
          </span>
          <div className="flex gap-2">
            {[-1, 1].map((d) => (
              <button
                key={d}
                onClick={() => go(d)}
                disabled={(d < 0 && idx === 0) || (d > 0 && idx === items.length - 1)}
                className="grid h-10 w-10 place-items-center rounded-full border border-fg/15 transition-colors hover:border-fg/40 disabled:opacity-30"
                aria-label={d < 0 ? 'Previous image' : 'Next image'}
              >
                <SlideArrow className={`h-4 w-4 ${d < 0 ? 'rotate-180' : ''}`} />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div
        ref={track}
        onScroll={onScroll}
        className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12"
        data-lenis-prevent
      >
        {items.map((src, i) => (
          <div
            key={src + i}
            className="aspect-[16/10] w-[85%] shrink-0 snap-start overflow-hidden rounded-2xl border border-fg/10 bg-raised md:w-[62%]"
          >
            <Media src={src} alt={`${name} screenshot ${i + 1}`} className={isVideo(src) ? '' : 'object-contain'} />
          </div>
        ))}
      </div>
    </div>
  );
};

const CaseStudyModal = ({ project, onClose, onNavigate }) => {
  const scroller = useRef(null);
  useScrollLock(true);
  const { name, tagline } = splitTitle(project.title);
  const index = projects.findIndex((p) => p.id === project.id);
  const next = projects[(index + 1) % projects.length];
  const nextTitle = splitTitle(next.title);
  const hero = project.media?.cover?.[0] ?? project.media?.images?.find((s) => !isVideo(s)) ?? project.media?.thumbnail;
  const gallery = [...new Set([...(project.media?.images ?? []), ...(project.media?.cover ?? [])])].filter(Boolean);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [project.id]);

  const meta = [
    { k: 'Year', v: project.date },
    { k: 'Discipline', v: project.category },
    { k: 'Stack', v: `${project.technologies.length} technologies` },
    { k: 'Live', v: project.liveDemo ? hostOf(project.liveDemo) : '—', href: project.liveDemo },
  ];

  return (
    <motion.div className="fixed inset-0 z-[150]" role="dialog" aria-modal="true" aria-label={`${name} case study`}>
      <motion.div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6 }}
        onClick={onClose}
      />
      <motion.div
        ref={scroller}
        data-lenis-prevent
        className="absolute inset-x-0 bottom-0 top-3 overflow-y-auto overscroll-contain rounded-t-[24px] bg-canvas md:top-6 md:rounded-t-[32px]"
        initial={{ y: '100%' }}
        animate={{ y: '0%' }}
        exit={{ y: '100%' }}
        transition={{ duration: 0.95, ease: EASE_IN_OUT }}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-20 border-b border-fg/10 bg-canvas/80 backdrop-blur-xl">
          <div className="shell flex h-16 items-center justify-between">
            <span className="eyebrow">
              Case study <span className="text-accent">{pad(index + 1)}</span> — {name}
            </span>
            <button
              onClick={onClose}
              className="group flex items-center gap-3 rounded-full border border-fg/15 py-1.5 pl-4 pr-1.5 text-xs font-medium transition-colors hover:border-fg/40"
            >
              Close <span className="hidden font-mono text-muted sm:inline">ESC</span>
              <span className="grid h-7 w-7 place-items-center rounded-full bg-fg text-canvas transition-transform duration-500 ease-expo group-hover:rotate-90">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </span>
            </button>
          </div>
        </div>

        <motion.div
          key={project.id}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 0.25 }}
        >
          {/* Title */}
          <header className="shell pb-12 pt-14 md:pb-16 md:pt-24">
            <h2 className="display max-w-[14ch] text-[clamp(3rem,9vw,9rem)]">{name}</h2>
            {tagline && <p className="serif-i mt-4 text-[clamp(1.5rem,3vw,2.75rem)] leading-tight text-muted">{tagline}</p>}

            <div className="mt-12 grid grid-cols-2 border-t border-fg/10 md:grid-cols-4">
              {meta.map((m) => (
                <div key={m.k} className="border-b border-fg/10 py-5 pr-4 md:border-b-0">
                  <p className="eyebrow mb-2">{m.k}</p>
                  {m.href ? (
                    <a href={m.href} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1.5 text-[15px]">
                      <span className="link-u truncate">{m.v}</span>
                      <SlideArrow diagonal className="h-3 w-3 shrink-0" />
                    </a>
                  ) : (
                    <p className="text-[15px]">{m.v}</p>
                  )}
                </div>
              ))}
            </div>
          </header>

          {hero && (
            <div className="shell">
              <div className="overflow-hidden rounded-2xl border border-fg/10 bg-raised md:rounded-3xl">
                <img src={hero} alt={`${name} overview`} className="block w-full" decoding="async" />
              </div>
            </div>
          )}

          <div className="shell grid grid-cols-1 gap-16 py-20 md:grid-cols-12 md:py-28">
            <Block label="Overview" className="md:col-span-7">
              <p className="text-[clamp(1.25rem,1.8vw,1.6rem)] leading-[1.45] tracking-[-0.015em] text-fg">
                {project.description}
              </p>
            </Block>
            <Block label="Links & stack" className="md:col-span-4 md:col-start-9">
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                {project.liveDemo && (
                  <a
                    href={project.liveDemo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-canvas transition-colors hover:bg-accent hover:text-white"
                  >
                    Visit live <SlideArrow diagonal className="h-3.5 w-3.5" />
                  </a>
                )}
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 rounded-full border border-fg/20 px-5 py-2.5 text-sm font-medium transition-colors hover:border-fg/50"
                  >
                    Source code <SlideArrow diagonal className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </Block>

            {project.highlights?.length > 0 && (
              <Block label="Engineering highlights" className="md:col-span-12">
                <ol className="grid grid-cols-1 gap-x-12 md:grid-cols-2">
                  {project.highlights.map((h, i) => (
                    <li key={h} className="flex gap-6 border-t border-fg/10 py-6">
                      <span className="serif-i text-3xl leading-none text-accent">{pad(i + 1)}</span>
                      <span className="text-[17px] leading-relaxed text-fg">{h}</span>
                    </li>
                  ))}
                </ol>
              </Block>
            )}

            <Block label={`Features (${pad(project.features.length)})`} className="md:col-span-12">
              <ul className="grid grid-cols-1 gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
                {project.features.map((f, i) => (
                  <li key={f} className="flex gap-4 border-t border-fg/10 py-5 text-[15px] leading-relaxed text-fg/80">
                    <span className="font-mono text-xs text-muted">{pad(i + 1)}</span>
                    {f}
                  </li>
                ))}
              </ul>
            </Block>
          </div>

          {gallery.length > 0 && (
            <div className="shell pb-24">
              <Gallery items={gallery} name={name} />
            </div>
          )}

          {/* Next project */}
          <button
            onClick={() => onNavigate(next)}
            className="group block w-full border-t border-fg/10 text-left"
            data-cursor="Next"
          >
            <div className="shell flex flex-col gap-6 py-16 md:flex-row md:items-end md:justify-between md:py-24">
              <div>
                <p className="eyebrow mb-4">Next project</p>
                <p className="display text-[clamp(2.75rem,8vw,8rem)] transition-transform duration-700 ease-expo group-hover:translate-x-4">
                  {nextTitle.name}
                </p>
              </div>
              <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full border border-fg/20 transition-colors duration-500 group-hover:border-accent group-hover:bg-accent group-hover:text-white md:h-28 md:w-28">
                <SlideArrow className="h-6 w-6" />
              </span>
            </div>
          </button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default CaseStudyModal;
