import React, { useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';
import { useApp } from '../context/AppState';
import { useScrollLock } from '../context/SmoothScroll';
import { FadeIn, Rule, SectionHead, SlideArrow } from './ui/primitives';
import { EASE, EASE_IN_OUT, pad, prefersReducedMotion, splitTitle } from '../lib/motion';
import { skills, projects } from '../data/portfolio';

const CATEGORY_LABELS = {
  frontend: 'Frontend',
  backend: 'Backend',
  databases: 'Data',
  cloudDevOps: 'Cloud/DevOps',
  aiIntegration: 'AI / ML',
};

const MARQUEE_A = ['React', 'Next.js', 'NestJS', 'TypeScript', 'Node.js', 'React Native', 'FastAPI'];
const MARQUEE_B = ['PostgreSQL', 'Redis', 'Docker', 'Kubernetes', 'AWS', 'LLMs', 'pgvector', 'WebSockets'];

// Skill name ↔ project tech list. Direct inclusion first, then significant-word overlap,
// so "Whisper ASR" still finds "Whisper AI" and "AWS (EC2…)" finds "AWS".
const matchesTech = (skillName, techList) => {
  const sn = skillName.toLowerCase();
  const snWords = sn.split(/[\s/(),.+]+/).filter((w) => w.length >= 4);
  return techList.some((tech) => {
    const t = tech.toLowerCase();
    if (t === sn || t.includes(sn) || sn.includes(t)) return true;
    const tWords = t.split(/[\s/(),.+]+/).filter((w) => w.length >= 4);
    return snWords.some((sw) => tWords.some((tw) => tw === sw || tw.startsWith(sw) || sw.startsWith(tw)));
  });
};

const wrap = (min, max, v) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

/** Infinite marquee whose speed and direction follow scroll velocity. */
const VelocityMarquee = ({ items, baseVelocity = 3, outline = false }) => {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [0, 1000], [0, 5], { clamp: false });
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);
  const dir = useRef(1);
  const [reduced] = useState(prefersReducedMotion);

  useAnimationFrame((_, delta) => {
    if (reduced) return;
    let move = dir.current * baseVelocity * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    move += dir.current * move * Math.abs(f);
    baseX.set(baseX.get() + move);
  });

  const row = (
    <span className="flex shrink-0 items-center">
      {items.map((it) => (
        <span key={it} className="flex items-center">
          <span className={`px-[0.28em] ${outline ? 'text-outline' : ''}`}>{it}</span>
          <span className="mx-[0.2em] inline-block h-[0.14em] w-[0.14em] rounded-full bg-accent" />
        </span>
      ))}
    </span>
  );

  return (
    <div className="flex overflow-hidden whitespace-nowrap" aria-hidden="true">
      <motion.div style={{ x }} className="flex">
        {row}
        {row}
        {row}
        {row}
      </motion.div>
    </div>
  );
};

const SkillProjects = ({ skill, onClose }) => {
  const { openProject } = useApp();
  const matched = projects.filter((p) => matchesTech(skill, p.technologies));
  useScrollLock(true);

  React.useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <motion.div className="fixed inset-0 z-[140] flex items-end justify-end md:items-stretch" role="dialog" aria-modal="true">
      <motion.div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.aside
        data-lenis-prevent
        className="relative max-h-[85svh] w-full overflow-y-auto rounded-t-3xl bg-canvas p-6 sm:p-10 md:max-h-none md:w-[520px] md:rounded-none md:rounded-l-3xl"
        initial={{ x: '100%' }}
        animate={{ x: '0%' }}
        exit={{ x: '100%' }}
        transition={{ duration: 0.8, ease: EASE_IN_OUT }}
      >
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="eyebrow text-accent">Projects using</p>
            <h3 className="mt-3 text-4xl font-medium tracking-[-0.04em]">{skill}</h3>
          </div>
          <button
            onClick={onClose}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-fg/15 transition-colors hover:border-fg/40"
            aria-label="Close"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="mt-10">
          {matched.length === 0 ? (
            <p className="text-muted">No project lists this technology explicitly — yet.</p>
          ) : (
            matched.map((p, i) => (
              <motion.button
                key={p.id}
                onClick={() => {
                  onClose();
                  setTimeout(() => openProject(p), 350);
                }}
                className="group flex w-full items-center gap-5 border-t border-fg/10 py-5 text-left"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.25 + i * 0.05 }}
              >
                <span className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-raised">
                  {p.media?.thumbnail ? (
                    <img src={p.media.thumbnail} alt="" className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <span className="serif-i grid h-full w-full place-items-center bg-accent text-xl text-white">
                      {splitTitle(p.title).name[0]}
                    </span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-lg font-medium tracking-tight transition-transform duration-500 ease-expo group-hover:translate-x-1">
                    {splitTitle(p.title).name}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted">
                    {p.category} · {p.date}
                  </span>
                </span>
                <SlideArrow className="h-4 w-4 shrink-0" />
              </motion.button>
            ))
          )}
        </div>
      </motion.aside>
    </motion.div>
  );
};

const Skills = () => {
  const [selected, setSelected] = useState(null);
  const counts = useMemo(() => {
    const out = {};
    Object.values(skills)
      .flat()
      .forEach((s) => {
        out[s.name] = projects.filter((p) => matchesTech(s.name, p.technologies)).length;
      });
    return out;
  }, []);

  return (
    <section id="stack" className="relative py-28 md:py-40">
      <div className="shell">
        <SectionHead index="04" label="Capabilities" note="Tools I reach for" />
      </div>

      <div className="mt-16 select-none space-y-2 text-[clamp(3.25rem,9vw,9rem)] font-medium leading-[1.02] tracking-[-0.05em] md:mt-24">
        <VelocityMarquee items={MARQUEE_A} baseVelocity={-2.2} />
        <VelocityMarquee items={MARQUEE_B} baseVelocity={2.2} outline />
      </div>

      <div className="shell mt-20 md:mt-28">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h3 className="text-[clamp(1.75rem,3vw,2.75rem)] font-medium tracking-[-0.04em]">
            The full <span className="serif-i text-muted">toolkit</span>
          </h3>
          <p className="eyebrow">Select a skill to see where it shipped</p>
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-5">
          {Object.entries(skills).map(([cat, items], ci) => (
            <FadeIn key={cat} delay={ci * 0.08}>
              <div className="flex items-baseline justify-between pb-4">
                <span className="eyebrow text-fg">
                  <span className="text-accent">{pad(ci + 1)}</span>&nbsp;&nbsp;{CATEGORY_LABELS[cat] ?? cat}
                </span>
                <span className="font-mono text-[11px] text-muted">{pad(items.length)}</span>
              </div>
              <Rule delay={ci * 0.08} />
              <ul>
                {items.map((s) => (
                  <li key={s.name}>
                    <button
                      onClick={() => setSelected(s.name)}
                      className="group flex w-full items-baseline justify-between gap-3 border-b border-fg/[0.07] py-3 text-left"
                    >
                      <span className="text-[15px] text-fg/85 transition-all duration-500 ease-expo group-hover:translate-x-1.5 group-hover:text-accent">
                        {s.name}
                      </span>
                      {counts[s.name] > 0 && (
                        <span className="font-mono text-[10px] text-muted transition-colors group-hover:text-fg">
                          {counts[s.name]}×
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </FadeIn>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selected && <SkillProjects key="skill" skill={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </section>
  );
};

export default Skills;
