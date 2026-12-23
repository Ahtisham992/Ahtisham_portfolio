import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import SplitReveal from './ui/SplitReveal';
import Magnetic from './ui/Magnetic';
import { FadeIn, Rule, SectionHead, SlideArrow } from './ui/primitives';
import { useApp } from '../context/AppState';
import { EASE, hostOf, isFinePointer, pad, splitTitle } from '../lib/motion';
import { projects } from '../data/portfolio';

const featured = projects.filter((p) => p.media?.cover?.length);
const rest = projects.filter((p) => !p.media?.cover?.length);

/* ---------- Browser frame used for screenshots ---------- */
export const BrowserFrame = ({ src, url, className = '', alt = '' }) => (
  <div
    className={`overflow-hidden rounded-xl border border-white/10 bg-[#0d0d0c] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.55)] ${className}`}
  >
    <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
      <span className="flex gap-1.5">
        <i className="h-2 w-2 rounded-full bg-white/20" />
        <i className="h-2 w-2 rounded-full bg-white/20" />
        <i className="h-2 w-2 rounded-full bg-white/20" />
      </span>
      {url && (
        <span className="mx-auto max-w-[60%] truncate rounded-md bg-white/5 px-3 py-0.5 font-mono text-[10px] text-white/50">
          {url}
        </span>
      )}
    </div>
    <img src={src} alt={alt} loading="lazy" decoding="async" className="block w-full" />
  </div>
);

/* ---------- Featured stacking card ---------- */
const FeaturedCard = ({ project, i, total, progress }) => {
  const { openProject } = useApp();
  const ref = useRef(null);
  const { name, tagline } = splitTitle(project.title);
  const [main, second] = project.media.cover;

  const targetScale = 1 - (total - i) * 0.04;
  const scale = useTransform(progress, [i / total, 1], [1, targetScale]);
  const dim = useTransform(progress, [i / total, (i + 1) / total], [0, i === total - 1 ? 0 : 0.35]);

  const { scrollYProgress: local } = useScroll({ target: ref, offset: ['start end', 'start start'] });
  const mainY = useTransform(local, [0, 1], ['18%', '0%']);
  const secondY = useTransform(local, [0, 1], ['60%', '0%']);
  const numY = useTransform(local, [0, 1], ['30%', '0%']);

  return (
    <div ref={ref} className="sticky top-0 flex h-[100svh] items-center justify-center">
      <motion.article
        style={{ scale, top: `calc(-4vh + ${i * 18}px)` }}
        className="relative flex h-[min(84svh,880px)] w-full origin-top flex-col-reverse overflow-hidden rounded-[22px] border border-fg/10 bg-raised md:rounded-[28px] lg:flex-row"
      >
        {/* Copy */}
        <div className="relative z-10 flex flex-col justify-between gap-6 p-6 sm:p-8 lg:w-[42%] lg:p-12">
          <div className="flex items-center justify-between gap-4">
            <span className="whitespace-nowrap font-mono text-xs text-fg">
              {pad(i + 1)} <span className="text-muted">/ {pad(total)}</span>
            </span>
            <div className="flex items-center gap-2">
              <span className="chip hidden sm:inline-flex">{project.category}</span>
              <span className="chip">{project.date}</span>
            </div>
          </div>

          <div>
            <h3 className="text-[clamp(2.2rem,4.6vw,4.6rem)] font-medium leading-[0.95] tracking-[-0.05em] text-fg">
              {name}
            </h3>
            {tagline && <p className="serif-i mt-3 text-[clamp(1.25rem,1.9vw,1.75rem)] leading-tight text-muted">{tagline}</p>}
            <p className="mt-6 line-clamp-3 max-w-[34rem] text-[15px] leading-relaxed text-fg/70 lg:line-clamp-4">
              {project.description}
            </p>
            <div className="mt-6 hidden flex-wrap gap-2 sm:flex">
              {project.technologies.slice(0, 6).map((t) => (
                <span key={t} className="chip">
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              onClick={() => openProject(project)}
              className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-fg py-3 pl-5 pr-4 text-sm font-medium text-canvas"
            >
              <span className="absolute inset-0 translate-y-full rounded-full bg-accent transition-transform duration-500 ease-expo group-hover:translate-y-0" />
              <span className="relative">Case study</span>
              <SlideArrow className="relative h-4 w-4" />
            </button>
            {project.liveDemo && (
              <a
                href={project.liveDemo}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 text-sm text-fg"
              >
                <span className="link-u">Live</span>
                <SlideArrow diagonal className="h-3.5 w-3.5" />
              </a>
            )}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 text-sm text-fg"
              >
                <span className="link-u">Code</span>
                <SlideArrow diagonal className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Visual */}
        <button
          onClick={() => openProject(project)}
          data-cursor="Open"
          aria-label={`Open ${name} case study`}
          className="group relative min-h-0 flex-1 overflow-hidden bg-canvas/60 lg:m-3 lg:ml-0 lg:rounded-[20px]"
        >
          <motion.span
            style={{ y: numY }}
            className="serif-i pointer-events-none absolute -bottom-[0.18em] right-4 select-none text-[clamp(8rem,22vw,22rem)] leading-none text-fg/[0.05]"
            aria-hidden="true"
          >
            {pad(i + 1)}
          </motion.span>
          <div
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                'radial-gradient(rgb(var(--fg) / 0.09) 1px, transparent 1px)',
              backgroundSize: '18px 18px',
            }}
          />
          <motion.div
            style={{ y: mainY }}
            className="absolute left-[6%] right-[-8%] top-[8%] lg:left-[10%] lg:top-[12%]"
          >
            <div className="transition-transform duration-700 ease-expo group-hover:-translate-y-2">
              <BrowserFrame src={main} url={hostOf(project.liveDemo)} alt={`${name} screenshot`} />
            </div>
          </motion.div>
          {second && (
            <motion.div
              style={{ y: secondY }}
              className="absolute bottom-[4%] left-[3%] w-[50%] lg:bottom-[7%] lg:left-[4%] lg:w-[44%]"
            >
              <div className="transition-transform duration-700 ease-expo group-hover:-translate-y-4">
                <BrowserFrame src={second} alt={`${name} detail`} />
              </div>
            </motion.div>
          )}
        </button>

        <motion.div style={{ opacity: dim }} className="pointer-events-none absolute inset-0 z-20 bg-canvas" />
      </motion.article>
    </div>
  );
};

/* ---------- Index list with cursor-following preview ---------- */
const Cover = ({ project, className = '' }) => {
  const src = project.media?.thumbnail;
  if (src) return <img src={src} alt="" className={`h-full w-full object-cover ${className}`} loading="lazy" decoding="async" />;
  const initials = splitTitle(project.title)
    .name.split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 3);
  return (
    <div className={`grid h-full w-full place-items-center bg-accent text-white ${className}`}>
      <span className="serif-i text-6xl">{initials}</span>
    </div>
  );
};

const ProjectIndex = () => {
  const { openProject } = useApp();
  const [hovered, setHovered] = useState(null);
  const [fine] = useState(isFinePointer);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });
  const rotate = useSpring(0, { stiffness: 200, damping: 20 });
  const last = useRef(0);

  const onMove = (e) => {
    x.set(e.clientX);
    y.set(e.clientY);
    const dx = e.clientX - last.current;
    last.current = e.clientX;
    rotate.set(Math.max(-12, Math.min(12, dx * 0.6)));
  };

  return (
    <div className="mt-24 md:mt-32">
      <div className="mb-6 flex items-end justify-between">
        <h3 className="text-[clamp(1.75rem,3vw,2.75rem)] font-medium tracking-[-0.04em]">
          More <span className="serif-i text-muted">projects</span>
        </h3>
        <span className="eyebrow">({pad(rest.length)})</span>
      </div>

      <ul onPointerMove={onMove} onPointerLeave={() => setHovered(null)} className="group/list">
        {rest.map((p, i) => {
          const { name } = splitTitle(p.title);
          return (
            <li key={p.id}>
              <Rule delay={i * 0.05} />
              <button
                onClick={() => openProject(p)}
                onPointerEnter={(e) => {
                  x.set(e.clientX);
                  y.set(e.clientY);
                  if (!hovered) {
                    sx.jump(e.clientX);
                    sy.jump(e.clientY);
                    last.current = e.clientX;
                  }
                  setHovered(p);
                }}
                data-cursor={fine ? 'View' : undefined}
                className="group/row grid w-full grid-cols-12 items-center gap-4 py-6 text-left transition-opacity duration-500 group-hover/list:opacity-40 hover:!opacity-100 md:py-8"
              >
                <span className="col-span-2 font-mono text-xs text-muted md:col-span-1">{pad(featured.length + i + 1)}</span>
                <span className="col-span-10 flex items-center gap-4 md:col-span-6">
                  {!fine && (
                    <span className="h-12 w-16 shrink-0 overflow-hidden rounded-md">
                      <Cover project={p} />
                    </span>
                  )}
                  <span className="text-[clamp(1.4rem,2.8vw,2.6rem)] font-medium leading-tight tracking-[-0.04em] transition-transform duration-700 ease-expo group-hover/row:translate-x-3">
                    {name}
                  </span>
                </span>
                <span className="col-span-6 col-start-3 text-sm text-muted md:col-span-3 md:col-start-auto">{p.category}</span>
                <span className="col-span-4 flex items-center justify-end gap-4 md:col-span-2">
                  <span className="font-mono text-xs text-muted">{p.date}</span>
                  <span className="grid h-9 w-9 place-items-center rounded-full border border-fg/15 transition-colors duration-500 group-hover/row:border-accent group-hover/row:bg-accent group-hover/row:text-white">
                    <SlideArrow diagonal className="h-3.5 w-3.5" />
                  </span>
                </span>
              </button>
            </li>
          );
        })}
        <Rule />
      </ul>

      {fine && (
        <motion.div
          style={{ x: sx, y: sy, rotate }}
          className="pointer-events-none fixed left-0 top-0 z-[60] -ml-[150px] -mt-[100px] h-[200px] w-[300px]"
          aria-hidden="true"
        >
          <AnimatePresence>
            {hovered && (
              <motion.div
                key={hovered.id}
                className="absolute inset-0 overflow-hidden rounded-xl shadow-2xl"
                initial={{ opacity: 0, scale: 0.85, clipPath: 'inset(50% 0% 50% 0%)' }}
                animate={{ opacity: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <Cover project={hovered} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
};

const Projects = () => {
  const stackRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: stackRef, offset: ['start start', 'end end'] });

  return (
    <section id="work" className="relative pb-28 pt-28 md:pb-40 md:pt-40">
      <div className="shell">
        <SectionHead index="02" label="Selected work" note="2024 — Present" />

        <div className="mt-14 grid grid-cols-1 items-end gap-10 md:mt-20 md:grid-cols-12">
          <SplitReveal
            as="h2"
            text={'Selected\n*work*'}
            className="display text-[clamp(4rem,13vw,12.5rem)] md:col-span-8"
          />
          <FadeIn delay={0.3} className="md:col-span-4 md:pb-6">
            <p className="max-w-sm text-lg leading-relaxed text-fg/70">
              Products I designed, architected and shipped — from multi-tenant AI platforms to enterprise ERPs. Each one
              has a case study.
            </p>
            <Link
              to="/gallery"
              className="group mt-6 inline-flex items-center gap-2 text-sm font-medium text-fg"
            >
              <span className="link-u">Full archive ({projects.length})</span>
              <SlideArrow className="h-4 w-4" />
            </Link>
          </FadeIn>
        </div>

        <div ref={stackRef} className="relative mt-10 md:mt-16">
          {featured.map((p, i) => (
            <FeaturedCard key={p.id} project={p} i={i} total={featured.length} progress={scrollYProgress} />
          ))}
        </div>

        <ProjectIndex />

        <div className="mt-20 flex justify-center">
          <Magnetic strength={0.4}>
            <Link
              to="/gallery"
              className="group relative grid h-40 w-40 place-items-center overflow-hidden rounded-full border border-fg/20 text-center md:h-48 md:w-48"
              data-cursor="Archive"
            >
              <span className="absolute inset-0 scale-0 rounded-full bg-accent transition-transform duration-700 ease-expo group-hover:scale-100" />
              <span className="relative text-sm font-medium leading-snug transition-colors duration-500 group-hover:text-white">
                View the
                <br />
                <span className="serif-i text-2xl">full archive</span>
              </span>
            </Link>
          </Magnetic>
        </div>
      </div>
    </section>
  );
};

export default Projects;
