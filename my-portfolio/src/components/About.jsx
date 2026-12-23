import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import ScrollText from './ui/ScrollText';
import { CountUp, FadeIn, Rule, SectionHead } from './ui/primitives';
import { EASE_IN_OUT } from '../lib/motion';
import { personalInfo, education, certifications, experience } from '../data/portfolio';

const MANIFESTO =
  "I'm a software engineer who treats architecture as a design discipline. I've shipped *multi-tenant SaaS* with database-level isolation, *AI pipelines* that turn hours of audio into minutes, and ERPs running on 50+ APIs — caring about the invisible parts as much as the interface.";

const Portrait = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);

  return (
    <div ref={ref} className="relative">
      <motion.div
        className="relative aspect-[4/5] overflow-hidden rounded-[20px] bg-raised"
        initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
        viewport={{ once: true, margin: '0px 0px -15% 0px' }}
        transition={{ duration: 1.4, ease: EASE_IN_OUT }}
      >
        <motion.img
          src="/Ahtisham.webp"
          alt={`Portrait of ${personalInfo.name}`}
          style={{ y, scale: 1.18 }}
          className="h-full w-full object-cover object-[50%_30%] [filter:saturate(.82)_contrast(1.04)] transition-[filter] duration-700 hover:[filter:saturate(1)_contrast(1)]"
          loading="lazy"
          decoding="async"
        />
        <div className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-white/10" />
      </motion.div>
      <div className="mt-4 flex justify-between">
        <span className="eyebrow">{personalInfo.name}</span>
        <span className="eyebrow">Islamabad — 2026</span>
      </div>
    </div>
  );
};

const About = () => {
  const [current, ...previous] = experience;
  const facts = [
    { k: 'Currently', v: `${current.title.replace(/\s*\(.*\)/, '')} — ${current.company.split('|')[0].trim()}` },
    { k: 'Previously', v: previous.map((p) => p.company.split('|')[0].trim()).join(' · ') },
    { k: 'Education', v: `${education.degree}, ${education.institution}` },
    { k: 'Focus', v: 'Distributed systems · LLM agents · SaaS architecture' },
    { k: 'Based in', v: personalInfo.location },
  ];
  const stats = [
    { v: personalInfo.stats.projects, l: 'Projects shipped' },
    { v: personalInfo.stats.technologies, l: 'Technologies' },
    { v: personalInfo.stats.certificates, l: 'Certifications' },
    { v: String(experience.length), l: 'Engineering roles' },
  ];

  return (
    <section id="about" className="relative py-28 md:py-40">
      <div className="shell">
        <SectionHead index="01" label="About" note="Who I am" />

        <ScrollText
          text={MANIFESTO}
          className="mt-14 max-w-[26ch] text-[clamp(1.85rem,4.4vw,4.4rem)] font-medium leading-[1.06] tracking-[-0.038em] md:mt-20"
        />

        <div className="mt-24 grid grid-cols-1 gap-14 md:mt-36 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5 lg:col-span-4">
            <Portrait />
          </div>

          <div className="flex flex-col md:col-span-7 md:col-start-6 lg:col-span-7 lg:col-start-6">
            <FadeIn>
              <p className="max-w-[40rem] text-lg leading-relaxed text-fg/75 md:text-xl">{personalInfo.bio}</p>
            </FadeIn>

            <dl className="mt-12">
              {facts.map((f, i) => (
                <div key={f.k}>
                  <Rule delay={i * 0.06} />
                  <FadeIn delay={0.1 + i * 0.06} y={10} className="grid grid-cols-12 gap-4 py-4">
                    <dt className="eyebrow col-span-4 pt-1 sm:col-span-3">{f.k}</dt>
                    <dd className="col-span-8 text-[15px] text-fg sm:col-span-9">{f.v}</dd>
                  </FadeIn>
                </div>
              ))}
              <Rule />
            </dl>

            <div className="mt-auto grid grid-cols-2 gap-x-6 gap-y-10 pt-14 sm:grid-cols-4">
              {stats.map((s, i) => (
                <FadeIn key={s.l} delay={i * 0.08}>
                  <div className="display text-[clamp(3rem,5.5vw,5rem)] text-fg">
                    <CountUp value={s.v} />
                  </div>
                  <div className="eyebrow mt-3">{s.l}</div>
                </FadeIn>
              ))}
            </div>
          </div>
        </div>

        {/* Certifications */}
        <div className="mt-28 md:mt-40">
          <div className="mb-8 flex items-end justify-between">
            <h3 className="text-[clamp(1.75rem,3vw,2.75rem)] font-medium tracking-[-0.04em]">
              Certifications <span className="serif-i text-muted">&amp; badges</span>
            </h3>
            <span className="eyebrow">({String(certifications.length).padStart(2, '0')})</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-12">
            {certifications.map((c, i) => (
              <div key={c.title} className="group">
                <Rule delay={(i % 2) * 0.1} />
                <FadeIn delay={(i % 2) * 0.1} y={8} className="flex items-baseline justify-between gap-6 py-5">
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium text-fg transition-transform duration-500 ease-expo group-hover:translate-x-2">
                      {c.title}
                    </p>
                    <p className="mt-1 text-sm text-muted">{c.issuer}</p>
                  </div>
                  <span className="eyebrow shrink-0">{c.date}</span>
                </FadeIn>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
