import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import emailjs from '@emailjs/browser';
import SplitReveal from './ui/SplitReveal';
import Magnetic from './ui/Magnetic';
import { FadeIn, Rule, SectionHead, SlideArrow } from './ui/primitives';
import { useLocalTime } from '../lib/useLocalTime';
import { EASE, socialLabel } from '../lib/motion';
import { personalInfo } from '../data/portfolio';

const Field = ({ id, label, index, textarea, ...props }) => {
  const Comp = textarea ? 'textarea' : 'input';
  return (
    <label htmlFor={id} className="group relative block">
      <span className="eyebrow flex items-center gap-3">
        <span className="text-accent">{index}</span>
        {label}
      </span>
      <Comp
        id={id}
        {...props}
        className="mt-3 w-full resize-none border-0 border-b border-fg/15 bg-transparent px-0 pb-4 pt-1 text-xl text-fg outline-none transition-colors placeholder:text-fg/25 focus:border-fg/15 md:text-2xl"
      />
      <span className="pointer-events-none absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-700 ease-expo group-focus-within:scale-x-100" />
    </label>
  );
};

const Clock = () => <>{useLocalTime(false)}</>;

const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('idle');
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${personalInfo.email}`;
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      await emailjs.send(
        'service_ntd8qaa',
        'template_we8jt3l',
        {
          from_name: form.name,
          from_email: form.email,
          subject: 'Message from Portfolio',
          message: form.message,
        },
        { publicKey: 'HF9NDuUkZ7bfuNXto' }
      );
      setStatus('success');
      setForm({ name: '', email: '', message: '' });
      setTimeout(() => setStatus('idle'), 5000);
    } catch (err) {
      console.error('EmailJS Error:', err);
      setStatus('error');
      setTimeout(() => setStatus('idle'), 5000);
    }
  };

  const label = {
    idle: 'Send message',
    sending: 'Sending…',
    success: 'Message sent — thank you',
    error: 'Something broke — try email',
  }[status];

  return (
    <section id="contact" className="relative overflow-hidden pb-20 pt-28 md:pt-40">
      <div className="shell">
        <SectionHead index="05" label="Contact" note="Usually replies within a day" />

        <div className="mt-14 md:mt-20">
          <SplitReveal
            as="h2"
            text={'Let\u2019s build\nsomething *remarkable.*'}
            stagger={0.08}
            className="display text-[clamp(3.5rem,11vw,11rem)]"
          />
        </div>

        <div className="mt-14 flex flex-col gap-10 md:mt-20 md:flex-row md:items-center md:justify-between">
          <FadeIn>
            <p className="eyebrow mb-4">Write to me</p>
            <button
              onClick={copyEmail}
              data-cursor={copied ? 'Copied' : 'Copy'}
              className="group relative text-left text-[clamp(1.5rem,3.6vw,3.25rem)] font-medium tracking-[-0.04em]"
              aria-label={`Copy email address ${personalInfo.email}`}
            >
              <span className="link-u">{personalInfo.email}</span>
              <AnimatePresence>
                {copied && (
                  <motion.span
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.4, ease: EASE }}
                    className="absolute -top-8 left-0 rounded-full bg-accent px-3 py-1 font-mono text-[11px] tracking-wider text-white"
                  >
                    COPIED TO CLIPBOARD
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </FadeIn>
          <FadeIn delay={0.15}>
            <Magnetic strength={0.45}>
              <a
                href={`mailto:${personalInfo.email}`}
                className="group relative grid h-36 w-36 place-items-center overflow-hidden rounded-full bg-accent text-white md:h-44 md:w-44"
              >
                <span className="absolute inset-0 scale-0 rounded-full bg-fg transition-transform duration-700 ease-expo group-hover:scale-100" />
                <span className="relative text-center text-sm font-medium transition-colors duration-500 group-hover:text-canvas">
                  Get in
                  <br />
                  <span className="serif-i text-2xl">touch</span>
                </span>
              </a>
            </Magnetic>
          </FadeIn>
        </div>

        <div className="mt-24 grid grid-cols-1 gap-16 md:mt-32 lg:grid-cols-12">
          <form onSubmit={submit} className="space-y-10 lg:col-span-7">
            <div className="grid grid-cols-1 gap-10 sm:grid-cols-2">
              <Field
                id="name"
                index="01"
                label="Your name"
                required
                autoComplete="name"
                placeholder="Jane Doe"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <Field
                id="email"
                index="02"
                label="Your email"
                type="email"
                required
                autoComplete="email"
                placeholder="jane@company.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <Field
              id="message"
              index="03"
              label="Your message"
              textarea
              rows={4}
              required
              placeholder="Tell me about the role or project…"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
            <button
              type="submit"
              disabled={status === 'sending' || status === 'success'}
              className="group relative inline-flex items-center gap-4 overflow-hidden rounded-full bg-fg py-4 pl-7 pr-5 text-[15px] font-medium text-canvas disabled:opacity-70"
            >
              <span
                className={`absolute inset-0 rounded-full transition-transform duration-500 ease-expo ${
                  status === 'error' ? 'translate-y-0 bg-red-600' : 'translate-y-full bg-accent group-hover:translate-y-0'
                }`}
              />
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={status}
                  className="relative"
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -14, opacity: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  {label}
                </motion.span>
              </AnimatePresence>
              <SlideArrow className="relative h-4 w-4" />
            </button>
          </form>

          <div className="lg:col-span-4 lg:col-start-9">
            <p className="eyebrow mb-4">Elsewhere</p>
            {Object.entries(personalInfo.social).map(([name, href], i) => (
              <div key={name}>
                <Rule delay={i * 0.06} />
                <a href={href} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between py-5">
                  <span className="text-lg transition-transform duration-500 ease-expo group-hover:translate-x-2">
                    {socialLabel(name)}
                  </span>
                  <SlideArrow diagonal className="h-4 w-4" />
                </a>
              </div>
            ))}
            <Rule />
            <a
              href={personalInfo.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between py-5"
            >
              <span className="text-lg transition-transform duration-500 ease-expo group-hover:translate-x-2">
                Résumé <span className="font-mono text-xs text-muted">PDF</span>
              </span>
              <SlideArrow diagonal className="h-4 w-4" />
            </a>
            <Rule />
            <div className="grid grid-cols-2 gap-6 pt-8">
              <div>
                <p className="eyebrow mb-2">Location</p>
                <p className="text-[15px]">{personalInfo.location}</p>
              </div>
              <div>
                <p className="eyebrow mb-2">Local time</p>
                <p className="text-[15px] tabular-nums">
                  <Clock /> PKT
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
