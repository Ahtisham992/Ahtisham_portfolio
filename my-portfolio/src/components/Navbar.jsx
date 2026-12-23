import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { NAV_LINKS, useSectionNav, whenMounted } from '../lib/nav';
import { useTheme } from '../context/ThemeContext';
import { useSmoothScroll, useScrollLock } from '../context/SmoothScroll';
import ScrambleText from './ui/ScrambleText';
import Magnetic from './ui/Magnetic';
import { EASE, EASE_IN_OUT, pad, socialLabel } from '../lib/motion';
import { personalInfo } from '../data/portfolio';

const ThemeIcon = ({ theme }) => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <circle cx="12" cy="12" r="8.25" />
    <motion.path
      d="M12 3.75a8.25 8.25 0 0 1 0 16.5z"
      fill="currentColor"
      stroke="none"
      animate={{ rotate: theme === 'dark' ? 0 : 180 }}
      style={{ originX: '50%', originY: '50%' }}
      transition={{ duration: 0.8, ease: EASE }}
    />
  </svg>
);

const Navbar = () => {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const goTo = useSectionNav();
  const { scrollTo } = useSmoothScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeId, setActive] = useState('');
  const active = location.pathname === '/' ? activeId : '';
  const [hoverKey, setHoverKey] = useState({});
  const { scrollY } = useScroll();
  useScrollLock(open);

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    setHidden(y > 160 && y > prev && !open);
  });

  useEffect(() => {
    if (location.pathname !== '/') return undefined;
    let io;
    let cancelled = false;
    // The home page mounts only after the previous route's exit animation.
    whenMounted(NAV_LINKS[NAV_LINKS.length - 1].id, () => {
      if (cancelled) return;
      setActive('');
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) setActive(e.target.id);
          });
        },
        { rootMargin: '-45% 0px -50% 0px' }
      );
      NAV_LINKS.forEach((l) => {
        const el = document.getElementById(l.id);
        if (el) io.observe(el);
      });
    });
    return () => {
      cancelled = true;
      io?.disconnect();
    };
  }, [location.pathname]);

  const handleNav = (e, id) => {
    e.preventDefault();
    setOpen(false);
    goTo(id);
  };

  const openPalette = () => window.dispatchEvent(new CustomEvent('open-palette'));

  return (
    <>
      <motion.header
        initial={{ y: 0 }}
        animate={{ y: hidden ? '-110%' : '0%' }}
        transition={{ duration: 0.6, ease: EASE }}
        className="fixed inset-x-0 top-0 z-[80]"
      >
        <div
          className={`absolute inset-0 border-b transition-all duration-500 ${
            scrolled && !open ? 'border-fg/10 bg-canvas/70 backdrop-blur-xl' : 'border-transparent bg-transparent'
          }`}
        />
        <nav className="shell relative grid h-[var(--nav-h)] grid-cols-2 items-center md:grid-cols-12" aria-label="Primary">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              setOpen(false);
              if (location.pathname === '/') scrollTo(0);
              else goTo('home');
            }}
            className="group col-span-1 flex items-center gap-3 md:col-span-3"
            aria-label="Home"
          >
            <span className="relative grid h-8 w-8 place-items-center overflow-hidden rounded-full bg-fg text-canvas">
              <span className="serif-i text-[17px] leading-none transition-transform duration-500 ease-expo group-hover:-translate-y-8">
                a
              </span>
              <span className="serif-i absolute translate-y-8 text-[17px] leading-none transition-transform duration-500 ease-expo group-hover:translate-y-0">
                a
              </span>
            </span>
            <span className="hidden text-sm font-medium tracking-tight sm:block">{personalInfo.name}</span>
          </a>

          <ul className="col-span-6 hidden items-center justify-center gap-1 md:flex">
            {NAV_LINKS.map((link, i) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  onClick={(e) => handleNav(e, link.id)}
                  onMouseEnter={() => setHoverKey((k) => ({ ...k, [link.id]: (k[link.id] ?? 0) + 1 }))}
                  className={`relative flex items-center gap-1.5 rounded-full px-3 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${
                    active === link.id ? 'text-fg' : 'text-muted hover:text-fg'
                  }`}
                >
                  <span className="text-[9px] text-accent/80">{pad(i + 1)}</span>
                  <ScrambleText text={link.name} play={hoverKey[link.id] ?? 0} />
                  {active === link.id && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent"
                      transition={{ duration: 0.6, ease: EASE }}
                    />
                  )}
                </a>
              </li>
            ))}
          </ul>

          <div className="col-span-1 flex items-center justify-end gap-2 md:col-span-3">
            <button
              onClick={openPalette}
              className="hidden items-center gap-1.5 rounded-full border border-fg/15 px-3 py-1.5 font-mono text-[11px] text-muted transition-colors hover:border-fg/40 hover:text-fg lg:flex"
              aria-label="Open command menu"
            >
              <span className="text-[13px] leading-none">⌘</span>K
            </button>
            <button
              onClick={toggleTheme}
              className="grid h-9 w-9 place-items-center rounded-full text-fg transition-colors hover:bg-fg/10"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              <ThemeIcon theme={theme} />
            </button>
            <Magnetic strength={0.3} className="hidden md:inline-block">
              <a
                href="#contact"
                onClick={(e) => handleNav(e, 'contact')}
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-fg px-4 py-2 text-[13px] font-medium text-canvas"
              >
                <span className="absolute inset-0 translate-y-full rounded-full bg-accent transition-transform duration-500 ease-expo group-hover:translate-y-0" />
                <span className="relative">Let&rsquo;s talk</span>
              </a>
            </Magnetic>
            <button
              onClick={() => setOpen((o) => !o)}
              className="relative grid h-9 w-9 place-items-center rounded-full md:hidden"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
            >
              <span
                className={`absolute h-px w-5 bg-fg transition-transform duration-500 ease-expo ${
                  open ? 'rotate-45' : '-translate-y-[4px]'
                }`}
              />
              <span
                className={`absolute h-px w-5 bg-fg transition-transform duration-500 ease-expo ${
                  open ? '-rotate-45' : 'translate-y-[4px]'
                }`}
              />
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[70] flex flex-col bg-canvas md:hidden"
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.8, ease: EASE_IN_OUT }}
          >
            <div className="shell flex flex-1 flex-col justify-between pb-8 pt-[calc(var(--nav-h)+32px)]">
              <ul className="space-y-1">
                {NAV_LINKS.map((link, i) => (
                  <li key={link.id} className="overflow-hidden">
                    <motion.a
                      href={`#${link.id}`}
                      onClick={(e) => handleNav(e, link.id)}
                      className="flex items-baseline gap-4 py-1 text-[clamp(2.6rem,12vw,4.5rem)] font-medium leading-[1.05] tracking-[-0.045em]"
                      initial={{ y: '100%' }}
                      animate={{ y: '0%' }}
                      exit={{ y: '100%' }}
                      transition={{ duration: 0.8, ease: EASE, delay: 0.15 + i * 0.06 }}
                    >
                      <span className="font-mono text-xs tracking-normal text-accent">{pad(i + 1)}</span>
                      {link.name}
                    </motion.a>
                  </li>
                ))}
              </ul>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                className="space-y-4"
              >
                <a href={`mailto:${personalInfo.email}`} className="block text-lg">
                  {personalInfo.email}
                </a>
                <div className="flex gap-5">
                  {Object.entries(personalInfo.social).map(([k, v]) => (
                    <a key={k} href={v} target="_blank" rel="noopener noreferrer" className="eyebrow text-fg">
                      {socialLabel(k)}
                    </a>
                  ))}
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
