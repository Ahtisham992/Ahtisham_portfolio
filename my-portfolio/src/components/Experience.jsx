import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import SplitReveal from './ui/SplitReveal';
import { FadeIn, Rule, SectionHead } from './ui/primitives';
import { pad } from '../lib/motion';
import { experience, education } from '../data/portfolio';

const Row = ({ index, period, title, org, location, points, tag }) => (
  <div className="group relative">
    <Rule delay={0.05} />
    <div className="absolute inset-0 origin-bottom scale-y-0 bg-raised transition-transform duration-700 ease-expo group-hover:scale-y-100" />
    <FadeIn y={20} className="relative grid grid-cols-12 gap-x-4 gap-y-4 px-0 py-8 md:px-4 md:py-10">
      <div className="col-span-12 flex items-center gap-4 md:col-span-3 md:block">
        <span className="font-mono text-xs text-accent">{pad(index)}</span>
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted md:mt-3">{period}</p>
        {tag && <span className="chip md:mt-4">{tag}</span>}
      </div>
      <div className="col-span-12 md:col-span-5">
        <h3 className="text-[clamp(1.5rem,2.6vw,2.4rem)] font-medium leading-[1.05] tracking-[-0.04em] transition-transform duration-700 ease-expo group-hover:translate-x-2">
          {title}
        </h3>
        <p className="mt-3 text-[15px] text-fg/80">{org}</p>
        <p className="mt-1 text-sm text-muted">{location}</p>
      </div>
      <ul className="col-span-12 space-y-3 md:col-span-4">
        {points.map((pt) => (
          <li key={pt} className="flex gap-3 text-[15px] leading-relaxed text-fg/70">
            <span className="mt-[0.6em] h-px w-3 shrink-0 bg-accent" />
            {pt}
          </li>
        ))}
      </ul>
    </FadeIn>
  </div>
);

const Experience = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.7', 'end 0.6'] });
  const line = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  return (
    <section id="experience" className="relative py-28 md:py-40">
      <div className="shell">
        <SectionHead index="03" label="Experience" note={`${experience.length} roles · 1 degree`} />

        <div className="mt-14 grid grid-cols-1 gap-12 md:mt-20 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+40px)]">
              <SplitReveal as="h2" text={'Where I\u2019ve\n*worked*'} className="display text-[clamp(3.25rem,7vw,7rem)]" />
              <FadeIn delay={0.3}>
                <p className="mt-8 max-w-xs text-fg/70">
                  From internship to full-time engineering — shipping production software for teams in Pakistan and
                  Europe.
                </p>
                <div className="mt-10 hidden items-center gap-4 lg:flex">
                  <span className="font-mono text-xs text-muted">2024</span>
                  <span className="relative h-px flex-1 bg-fg/10">
                    <motion.span style={{ width: line }} className="absolute inset-y-0 left-0 bg-accent" />
                  </span>
                  <span className="font-mono text-xs text-muted">Now</span>
                </div>
              </FadeIn>
            </div>
          </div>

          <div ref={ref} className="lg:col-span-8">
            {experience.map((job, i) => (
              <Row
                key={job.company + job.period}
                index={i + 1}
                period={job.period}
                title={job.title}
                org={job.company}
                location={job.location}
                points={job.responsibilities}
                tag={i === 0 ? 'Current' : undefined}
              />
            ))}
            <Row
              index={experience.length + 1}
              period={education.period}
              title={education.degree}
              org={education.institution}
              location={education.location}
              points={education.details}
              tag="Education"
            />
            <Rule />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Experience;
