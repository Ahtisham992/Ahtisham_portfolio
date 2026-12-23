import { useLocation, useNavigate } from 'react-router-dom';
import { useSmoothScroll } from '../context/SmoothScroll';

export const NAV_LINKS = [
  { name: 'About', id: 'about' },
  { name: 'Work', id: 'work' },
  { name: 'Experience', id: 'experience' },
  { name: 'Stack', id: 'stack' },
  { name: 'Contact', id: 'contact' },
];

/** Calls back once an element with this id is in the DOM (route transitions mount pages late). */
export const whenMounted = (id, cb, tries = 0) => {
  const el = document.getElementById(id);
  if (el) {
    requestAnimationFrame(() => cb(el));
  } else if (tries < 300) {
    requestAnimationFrame(() => whenMounted(id, cb, tries + 1));
  }
};

export const useSectionNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { scrollTo } = useSmoothScroll();
  return (id) => {
    if (location.pathname === '/') {
      scrollTo(`#${id}`);
    } else {
      navigate('/');
      whenMounted(id, (el) => scrollTo(el, { immediate: true, force: true }));
    }
  };
};
