// Shared motion language. One easing family keeps every transition feeling related.
export const EASE = [0.16, 1, 0.3, 1]; // expo-out: reveals, entrances
export const EASE_IN_OUT = [0.76, 0, 0.24, 1]; // curtains, wipes
export const EASE_SOFT = [0.22, 1, 0.36, 1];

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isFinePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** "Prismora AI – Smart Podcast Summarisation" -> { name, tagline } */
export const splitTitle = (title = '') => {
  const parts = title.split(/\s+[–—-]\s+/);
  return { name: parts[0], tagline: parts.slice(1).join(' — ') };
};

export const hostOf = (url) => {
  try {
    return new URL(url).host.replace(/^www\./, '');
  } catch {
    return '';
  }
};

export const isVideo = (src) => /\.(mp4|webm|ogg|mov)$/i.test(src ?? '');

export const pad = (n, l = 2) => String(n).padStart(l, '0');

const SOCIAL_LABELS = { github: 'GitHub', linkedin: 'LinkedIn', instagram: 'Instagram' };
export const socialLabel = (key) => SOCIAL_LABELS[key] ?? key.charAt(0).toUpperCase() + key.slice(1);
