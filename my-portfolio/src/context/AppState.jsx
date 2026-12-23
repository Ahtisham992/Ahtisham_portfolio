/* eslint-disable react-refresh/only-export-components -- provider + its hook live together by design */
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import CaseStudyModal from '../components/CaseStudyModal';
import { projects } from '../data/portfolio';

const AppCtx = createContext(null);

export const useApp = () => useContext(AppCtx);

export const AppStateProvider = ({ children }) => {
  // Hero entrance waits for the preloader curtain.
  const [introDone, setIntroDone] = useState(false);
  const [activeProjectId, setActiveProjectId] = useState(null);

  const openProject = useCallback((project) => setActiveProjectId(project?.id ?? null), []);
  const closeProject = useCallback(() => setActiveProjectId(null), []);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) ?? null,
    [activeProjectId]
  );

  const value = useMemo(
    () => ({ introDone, setIntroDone, openProject, closeProject }),
    [introDone, openProject, closeProject]
  );

  return (
    <AppCtx.Provider value={value}>
      {children}
      <AnimatePresence>
        {activeProject && (
          <CaseStudyModal
            key="case-study"
            project={activeProject}
            onClose={closeProject}
            onNavigate={openProject}
          />
        )}
      </AnimatePresence>
    </AppCtx.Provider>
  );
};
