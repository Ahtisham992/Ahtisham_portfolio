import React, { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import SplitReveal from './ui/SplitReveal';
import { FadeIn, SectionHead, SlideArrow } from './ui/primitives';
import { useApp } from '../context/AppState';
import { EASE, pad, splitTitle } from '../lib/motion';
import { projects } from '../data/portfolio';

const FILTERS = [
  { label: 'All', test: () => true },
  { label: 'AI / ML', test: (p) => /\bAI\b|ML/i.test(p.category) },
  { label: 'Full stack', test: (p) => /full stack/i.test(p.category) },
  { label: 'Mobile', test: (p) => /mobile/i.test(p.category) || p.technologies.some((t) => /react native/i.test(t)) },
  { label: 'Systems', test: (p) => /systems|saas/i.test(p.category) },
];

const Card = ({ project, index }) => {
  const { openProject } = useApp();
  const { name, tagline } = splitTitle(project.title);
  const img = project.media?.cover?.[0] ?? project.media?.thumbnail;

  return (
    <motion.button
      layout
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.8, ease: EASE, delay: Math.min(index * 0.05, 0.4) }}
      onClick={() => openProject(project)}
      data-cursor="Open"
      className="group text-left"
    >
      <div className="relative aspect-[16/11] overflow-hidden rounded-2xl border border-fg/10 bg-raised">
        {img ? (
          <img
            src={img}
            alt={`${name} preview`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top transition-transform duration-[1.2s] ease-expo group-hover:scale-[1.05]"
          />
        ) : (
          <div className="grid h-full w-full place-items-center bg-accent text-white">
            <span className="serif-i text-7xl">{name.split(/\s+/).map((w) => w[0]).join('').slice(0, 3)}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
        <span className="absolute left-4 top-4 rounded-full bg-canvas/85 px-3 py-1 font-mono text-[10px] tracking-wider text-fg backdrop-blur">
          {pad(projects.indexOf(project) + 1)}
        </span>
        <span className="absolute bottom-4 right-4 grid h-11 w-11 translate-y-3 place-items-center rounded-full bg-accent text-white opacity-0 transition-all duration-500 ease-expo group-hover:translate-y-0 group-hover:opacity-100">
          <SlideArrow diagonal className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-5 flex items-start justify-between gap-6">
        <div className="min-w-0">
          <h3 className="text-2xl font-medium tracking-[-0.035em]">{name}</h3>
          {tagline && <p className="mt-1 truncate text-[15px] text-muted">{tagline}</p>}
        </div>
        <span className="eyebrow shrink-0 pt-2">{project.date}</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {project.technologies.slice(0, 4).map((t) => (
          <span key={t} className="chip">
            {t}
          </span>
        ))}
      </div>
    </motion.button>
  );
};

const ProjectGallery = () => {
  const [filter, setFilter] = useState('All');
  const list = useMemo(() => projects.filter(FILTERS.find((f) => f.label === filter).test), [filter]);

  return (
    <main id="main" className="min-h-screen pb-32 pt-[calc(var(--nav-h)+48px)]">
      <div className="shell">
        <Link to="/" className="group mb-12 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-fg">
          <SlideArrow className="h-4 w-4 rotate-180" />
          Back home
        </Link>

        <SectionHead index="A" label="Archive" note={`${projects.length} projects`} />

        <div className="mt-14 grid grid-cols-1 items-end gap-10 md:mt-20 md:grid-cols-12">
          <SplitReveal
            as="h1"
            text={'Everything\nI\u2019ve *built*'}
            className="display text-[clamp(3.75rem,11vw,11rem)] md:col-span-9"
          />
          <FadeIn delay={0.3} className="md:col-span-3 md:pb-4">
            <p className="text-fg/70">
              Every project, case study and experiment — filter by discipline and open any one for the full story.
            </p>
          </FadeIn>
        </div>

        <FadeIn delay={0.4} className="mt-14 flex flex-wrap items-center gap-2 md:mt-20">
          <LayoutGroup>
            {FILTERS.map((f) => {
              const count = projects.filter(f.test).length;
              const active = filter === f.label;
              return (
                <button
                  key={f.label}
                  onClick={() => setFilter(f.label)}
                  className={`relative rounded-full px-4 py-2 text-sm transition-colors ${
                    active ? 'text-canvas' : 'text-fg/70 hover:text-fg'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="filter-pill"
                      className="absolute inset-0 rounded-full bg-fg"
                      transition={{ duration: 0.6, ease: EASE }}
                    />
                  )}
                  <span className="relative">
                    {f.label} <span className="font-mono text-[10px] opacity-60">{pad(count)}</span>
                  </span>
                </button>
              );
            })}
          </LayoutGroup>
        </FadeIn>

        <motion.div layout className="mt-12 grid grid-cols-1 gap-x-8 gap-y-16 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <Card key={p.id} project={p} index={i} />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </main>
  );
};

export default ProjectGallery;
