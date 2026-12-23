import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { EASE, splitTitle } from '../lib/motion';
import { personalInfo, experience, education, projects, skills } from '../data/portfolio';

// Answers are composed from portfolio.js so they never drift from the rest of the site.
const [current, ...past] = experience;
const topProjects = projects
  .filter((p) => p.media?.cover)
  .slice(0, 4)
  .map((p) => splitTitle(p.title).name);

const ANSWERS = {
  skills: `Core stack: ${[...skills.frontend.slice(0, 2), ...skills.backend.slice(0, 3), ...skills.databases.slice(0, 2)]
    .map((s) => s.name)
    .join(', ')} — plus applied AI (LLM APIs, Whisper, Transformers) and cloud (AWS, Docker, Kubernetes).`,
  projects: `Highlights: ${topProjects.join(', ')}. Open any of them in the Work section for a full case study.`,
  contact: `Email ${personalInfo.email} — or use the form in the Contact section.`,
  available: `Open to conversations about full-time roles — remote, hybrid or on-site. The fastest route is ${personalInfo.email}.`,
  experience: `Currently ${current.title} at ${current.company.split('|')[0].trim()}. Before that: ${past
    .map((p) => `${p.title} at ${p.company}`)
    .join('; ')}.`,
  education: `${education.degree}, ${education.institution} (${education.period}).`,
  github: `${personalInfo.social.github} — most projects here link to their source.`,
  fallback: `I'm a small rule-based assistant. Try "skills", "projects" or "experience" — or email ${personalInfo.email}.`,
};

const RULES = [
  [/skill|stack|tech/i, 'skills'],
  [/project|built|work on/i, 'projects'],
  [/contact|email|reach|phone/i, 'contact'],
  [/availab|hire|hiring|open to|job|role/i, 'available'],
  [/experience|intern|career|company|job history/i, 'experience'],
  [/educat|universit|degree|fast|study/i, 'education'],
  [/github|code|repo/i, 'github'],
];

const reply = (q) => ANSWERS[RULES.find(([re]) => re.test(q))?.[1] ?? 'fallback'];
const SUGGESTIONS = ['Skills', 'Projects', 'Experience', 'Available?'];

const PortfolioChatbot = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { role: 'bot', text: `Hi — I can answer quick questions about ${personalInfo.name.split(' ')[1]}'s work.` },
  ]);
  const endRef = useRef(null);
  const inputRef = useRef(null);
  const { pathname } = useLocation();
  const { scrollY } = useScroll();
  const [pastHero, setPastHero] = useState(false);
  useMotionValueEvent(scrollY, 'change', (y) => setPastHero(y > window.innerHeight * 0.7));
  const showLauncher = open || pastHero || pathname !== '/';

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages]);
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 200);
  }, [open]);

  const send = (text) => {
    const q = (text ?? input).trim();
    if (!q) return;
    setInput('');
    setMessages((m) => [...m, { role: 'you', text: q }]);
    setTimeout(() => setMessages((m) => [...m, { role: 'bot', text: reply(q) }]), 420);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed bottom-24 right-4 z-[65] flex w-[min(360px,calc(100vw-2rem))] origin-bottom-right flex-col overflow-hidden rounded-2xl border border-fg/10 bg-canvas/95 shadow-2xl backdrop-blur-xl sm:right-6"
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.45, ease: EASE }}
            role="dialog"
            aria-label="Ask about Ahtisham"
          >
            <div className="flex items-center justify-between border-b border-fg/10 px-4 py-3">
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span className="eyebrow text-fg">Ask me anything</span>
              </span>
              <button onClick={() => setOpen(false)} className="eyebrow hover:text-fg" aria-label="Close chat">
                Close
              </button>
            </div>
            <div className="max-h-[340px] min-h-[180px] space-y-3 overflow-y-auto p-4" data-lenis-prevent>
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                  className={`flex ${m.role === 'you' ? 'justify-end' : 'justify-start'}`}
                >
                  <p
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed ${
                      m.role === 'you' ? 'rounded-br-sm bg-fg text-canvas' : 'rounded-bl-sm bg-raised text-fg'
                    }`}
                  >
                    {m.text}
                  </p>
                </motion.div>
              ))}
              <div ref={endRef} />
            </div>
            {messages.length <= 1 && (
              <div className="flex flex-wrap gap-2 px-4 pb-3">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => send(s)} className="chip transition-colors hover:border-accent hover:text-accent">
                    {s}
                  </button>
                ))}
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="flex items-center gap-2 border-t border-fg/10 p-3"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a question…"
                className="flex-1 bg-transparent px-2 text-sm text-fg outline-none placeholder:text-muted"
                aria-label="Your question"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="grid h-8 w-8 place-items-center rounded-full bg-accent text-white transition-opacity disabled:opacity-30"
                aria-label="Send"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => setOpen((o) => !o)}
        className="group fixed bottom-5 right-4 z-[65] flex items-center gap-2.5 rounded-full border border-fg/10 bg-canvas/80 py-2 pl-2 pr-4 shadow-lg backdrop-blur-xl sm:bottom-6 sm:right-6"
        initial={{ opacity: 0, y: 20 }}
        animate={showLauncher ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.7, ease: EASE }}
        style={{ pointerEvents: showLauncher ? 'auto' : 'none' }}
        tabIndex={showLauncher ? 0 : -1}
        aria-expanded={open}
        aria-label={open ? 'Close chat' : 'Ask about me'}
      >
        <span className="relative grid h-8 w-8 place-items-center overflow-hidden rounded-full bg-fg text-canvas">
          <img src="/Ahtisham.webp" alt="" className="h-full w-full object-cover object-[50%_25%]" />
          <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full border border-canvas bg-emerald-500" />
        </span>
        <span className="text-[13px] font-medium">{open ? 'Close' : 'Ask about me'}</span>
      </motion.button>
    </>
  );
};

export default PortfolioChatbot;
