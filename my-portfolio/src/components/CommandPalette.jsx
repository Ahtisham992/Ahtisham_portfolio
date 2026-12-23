import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppState';
import { useScrollLock } from '../context/SmoothScroll';
import { NAV_LINKS, useSectionNav } from '../lib/nav';
import { EASE, splitTitle } from '../lib/motion';
import { personalInfo, projects } from '../data/portfolio';

const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [sel, setSel] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const { theme, toggleTheme } = useTheme();
  const { openProject } = useApp();
  const goTo = useSectionNav();
  const navigate = useNavigate();
  useScrollLock(open);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('open-palette', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('open-palette', onOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSel(0);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  const run = (fn) => () => {
    setOpen(false);
    setTimeout(fn, 120);
  };

  const groups = useMemo(
    () => [
      {
        name: 'Navigate',
        items: [
          ...NAV_LINKS.map((l) => ({ id: l.id, title: l.name, hint: 'Section', action: run(() => goTo(l.id)) })),
          { id: 'archive', title: 'Project archive', hint: 'Page', action: run(() => navigate('/gallery')) },
        ],
      },
      {
        name: 'Projects',
        items: projects.map((p) => ({
          id: `p-${p.id}`,
          title: splitTitle(p.title).name,
          hint: p.category,
          action: run(() => openProject(p)),
        })),
      },
      {
        name: 'Actions',
        items: [
          {
            id: 'theme',
            title: `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`,
            hint: 'Theme',
            action: run(() => toggleTheme()),
          },
          {
            id: 'email',
            title: 'Copy email address',
            hint: personalInfo.email,
            action: run(() => navigator.clipboard?.writeText(personalInfo.email)),
          },
          { id: 'resume', title: 'Open résumé', hint: 'PDF', action: run(() => window.open(personalInfo.resumeUrl, '_blank')) },
          { id: 'gh', title: 'GitHub', hint: 'External', action: run(() => window.open(personalInfo.social.github, '_blank')) },
          { id: 'li', title: 'LinkedIn', hint: 'External', action: run(() => window.open(personalInfo.social.linkedin, '_blank')) },
        ],
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return groups
      .map((g) => ({ ...g, items: g.items.filter((i) => !q || `${i.title} ${i.hint}`.toLowerCase().includes(q)) }))
      .filter((g) => g.items.length);
  }, [groups, query]);

  const flat = filtered.flatMap((g) => g.items);

  useEffect(() => setSel(0), [query]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${sel}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [sel]);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSel((s) => (s + 1) % Math.max(flat.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSel((s) => (s - 1 + flat.length) % Math.max(flat.length, 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      flat[sel]?.action();
    }
  };

  let idx = -1;
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[160]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command menu"
            className="relative mx-auto mt-[14vh] w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-2xl border border-fg/10 bg-canvas shadow-2xl"
            initial={{ y: -16, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: -10, scale: 0.98 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <div className="flex items-center gap-3 border-b border-fg/10 px-5">
              <svg viewBox="0 0 24 24" className="h-4 w-4 text-muted" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search projects, sections, actions…"
                className="h-14 flex-1 bg-transparent text-[15px] text-fg outline-none placeholder:text-muted"
              />
              <kbd className="rounded border border-fg/15 px-1.5 py-0.5 font-mono text-[10px] text-muted">ESC</kbd>
            </div>
            <div ref={listRef} className="max-h-[52vh] overflow-y-auto p-2" data-lenis-prevent>
              {flat.length === 0 && <p className="px-4 py-10 text-center text-sm text-muted">Nothing matches “{query}”.</p>}
              {filtered.map((g) => (
                <div key={g.name} className="mb-2">
                  <p className="eyebrow px-3 pb-1 pt-3">{g.name}</p>
                  {g.items.map((item) => {
                    idx += 1;
                    const i = idx;
                    const active = i === sel;
                    return (
                      <button
                        key={item.id}
                        data-idx={i}
                        onClick={item.action}
                        onMouseMove={() => setSel(i)}
                        className={`relative flex w-full items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                          active ? 'text-fg' : 'text-fg/70'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="palette-sel"
                            className="absolute inset-0 rounded-lg bg-fg/[0.07]"
                            transition={{ duration: 0.25, ease: EASE }}
                          />
                        )}
                        <span className="relative flex items-center gap-3">
                          <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-accent' : 'bg-fg/20'}`} />
                          {item.title}
                        </span>
                        <span className="relative truncate font-mono text-[11px] text-muted">{item.hint}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-fg/10 px-5 py-3 font-mono text-[10px] text-muted">
              <span>↑↓ navigate · ↵ select</span>
              <span>⌘K / Ctrl K</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;
