import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { SmoothScroll, useSmoothScroll } from './context/SmoothScroll';
import { AppStateProvider } from './context/AppState';
import Preloader from './components/Preloader';
import Cursor from './components/Cursor';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import Experience from './components/Experience';
import Skills from './components/Skills';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ProjectGallery from './components/ProjectGallery';
import CommandPalette from './components/CommandPalette';
import PortfolioChatbot from './components/PortfolioChatbot';
import { EASE_IN_OUT } from './lib/motion';

const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  return <motion.div style={{ scaleX }} className="fixed inset-x-0 top-0 z-[95] h-[2px] origin-left bg-accent" />;
};

const HomePage = () => (
  <main id="main">
    <Hero />
    <About />
    <Projects />
    <Experience />
    <Skills />
    <Contact />
  </main>
);

// Curtain wipe between routes.
const Page = ({ children }) => (
  <>
    {children}
    <motion.div
      className="pointer-events-none fixed inset-0 z-[120] origin-bottom bg-accent"
      initial={{ scaleY: 1 }}
      animate={{ scaleY: 0, transition: { duration: 0.9, ease: EASE_IN_OUT, delay: 0.05 } }}
      exit={{ scaleY: 0 }}
      aria-hidden="true"
    />
    <motion.div
      className="pointer-events-none fixed inset-0 z-[120] origin-top bg-accent"
      initial={{ scaleY: 0 }}
      animate={{ scaleY: 0 }}
      exit={{ scaleY: 1, transition: { duration: 0.6, ease: EASE_IN_OUT } }}
      aria-hidden="true"
    />
  </>
);

const AnimatedRoutes = () => {
  const location = useLocation();
  const { lenis } = useSmoothScroll();

  // Reset scroll once the old page is fully covered by the curtain.
  const resetScroll = () => {
    lenis?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  };

  return (
    <AnimatePresence mode="wait" initial={false} onExitComplete={resetScroll}>
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <Page>
              <HomePage />
            </Page>
          }
        />
        <Route
          path="/gallery"
          element={
            <Page>
              <ProjectGallery />
            </Page>
          }
        />
        <Route
          path="*"
          element={
            <Page>
              <HomePage />
            </Page>
          }
        />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <ThemeProvider>
      <Router>
        <SmoothScroll>
          <MotionConfig reducedMotion="user">
            <AppStateProvider>
              <div className="relative min-h-screen bg-canvas text-fg">
                <a
                  href="#main"
                  className="fixed left-4 top-4 z-[400] -translate-y-24 rounded-full bg-accent px-4 py-2 text-sm font-medium text-white transition-transform focus:translate-y-0"
                >
                  Skip to content
                </a>
                <Preloader />
                <Cursor />
                <ScrollProgress />
                <Navbar />
                <AnimatedRoutes />
                <Footer />
                <CommandPalette />
                <PortfolioChatbot />
                <div className="grain" aria-hidden="true" />
              </div>
            </AppStateProvider>
          </MotionConfig>
        </SmoothScroll>
      </Router>
    </ThemeProvider>
  );
}

export default App;
