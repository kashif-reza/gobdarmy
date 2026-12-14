import { useEffect, useState } from 'react';

/**
 * Minimal language toggle (English / বাংলা), added 15 Dec 2026.
 * Least-disruption approach: no routing/architecture change. Choice is
 * persisted in localStorage like the theme, broadcast via a window event,
 * and components that opt in re-render with Bangla labels. Long catalogue
 * descriptions remain in English (proper nouns + specs) with Bangla
 * headings, summaries and navigation around them — see Explore view.
 */
export type Lang = 'en' | 'bn';

export function getLang(): Lang {
  try {
    return localStorage.getItem('gobdarmy_lang') === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

export function setLang(lang: Lang) {
  try { localStorage.setItem('gobdarmy_lang', lang); } catch { /* private mode */ }
  document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
  window.dispatchEvent(new CustomEvent('gobdarmy-lang', { detail: lang }));
}

export function useLang(): Lang {
  const [lang, setLangState] = useState<Lang>(getLang);
  useEffect(() => {
    const on = (e: Event) => setLangState((e as CustomEvent<Lang>).detail);
    window.addEventListener('gobdarmy-lang', on);
    return () => window.removeEventListener('gobdarmy-lang', on);
  }, []);
  return lang;
}

/** Pick Bangla text when lang is bn, else English. */
export const t = (lang: Lang, en: string, bn: string) => (lang === 'bn' ? bn : en);
