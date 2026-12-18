import React, { useEffect, useState } from 'react';
import { useShowcase, ViewSection } from '../context/ShowcaseContext';
import { Search, Bookmark, SlidersHorizontal, Menu, X, Shield, Sun, Moon, Languages, Home, Compass, History } from 'lucide-react';
import { useLang, setLang, t } from '../utils/i18n';

export const Navbar: React.FC = () => {
  const { activeView, setActiveView, setIsSearchOpen, favorites, compareItems } = useShowcase();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const lang = useLang();
  // Day (light) / dark theme. The inline script in index.html sets the
  // initial class before first paint; this state mirrors it for the toggle.
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('light')
      ? 'light'
      : 'dark'
  );
  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  // Header = journeys only (mockup V1.1 no-duplication rule). The complete
  // destination list lives once in the desktop sidebar / mobile drawer.
  const navLinks: { label: string; view: ViewSection }[] = [
    { label: t(lang, 'Home', 'হোম'), view: 'dashboard' },
    { label: t(lang, 'Explore', 'ঘুরে দেখুন'), view: 'explore' },
    { label: t(lang, 'Forces', 'বাহিনী'), view: 'forces' },
    { label: t(lang, 'Collections', 'সংগ্রহ'), view: 'equipment' },
    { label: t(lang, 'History', 'ইতিহাস'), view: 'history' },
  ];

  const drawerGroups: { heading: string; links: { label: string; view: ViewSection }[] }[] = [
    { heading: t(lang, 'Discover', 'আবিষ্কার করুন'), links: [
      { label: t(lang, 'Home', 'হোম'), view: 'dashboard' },
      { label: t(lang, 'Explore Everything', 'সব ঘুরে দেখুন'), view: 'explore' },
      { label: t(lang, 'Three Armed Services', 'তিন বাহিনী'), view: 'forces' },
    ]},
    { heading: t(lang, 'Collections', 'সংগ্রহ'), links: [
      { label: t(lang, 'Equipment', 'সরঞ্জাম'), view: 'equipment' },
      { label: t(lang, 'Ranks & Insignia', 'পদমর্যাদা'), view: 'ranks' },
      { label: t(lang, 'Uniforms', 'ইউনিফর্ম'), view: 'uniforms' },
      { label: t(lang, 'Badges & Medals', 'ব্যাজ ও পদক'), view: 'badges' },
      { label: t(lang, 'Posts & Roles', 'পদ ও দায়িত্ব'), view: 'posts' },
      { label: t(lang, 'Capabilities', 'সক্ষমতা'), view: 'capabilities' },
    ]},
    { heading: t(lang, 'History & Museum', 'ইতিহাস ও জাদুঘর'), links: [
      { label: t(lang, 'History', 'ইতিহাস'), view: 'history' },
      { label: t(lang, 'Museum & Archive', 'জাদুঘর ও আর্কাইভ'), view: 'archive' },
    ]},
    { heading: t(lang, 'Interactive', 'ইন্টারঅ্যাক্টিভ'), links: [
      { label: t(lang, 'Personnel Experience', 'পার্সোনেল অভিজ্ঞতা'), view: 'personnel' },
      { label: t(lang, 'Exam Simulator', 'পরীক্ষা সিমুলেটর'), view: 'simulator' },
      { label: t(lang, 'Careers & ISSB', 'ক্যারিয়ার ও ISSB'), view: 'careers' },
    ]},
    { heading: t(lang, 'My Collection', 'আমার সংগ্রহ'), links: [
      { label: t(lang, 'Favorites', 'পছন্দের তালিকা'), view: 'favorites' },
      { label: t(lang, 'Compare', 'তুলনা'), view: 'compare' },
      { label: t(lang, 'About & FAQ', 'সম্পর্কে ও প্রশ্নোত্তর'), view: 'about' },
    ]},
  ];

  const bottomLinks: { label: string; view: ViewSection; Icon: typeof Home }[] = [
    { label: t(lang, 'Home', 'হোম'), view: 'dashboard', Icon: Home },
    { label: t(lang, 'Explore', 'ঘুরে দেখুন'), view: 'explore', Icon: Compass },
    { label: t(lang, 'Forces', 'বাহিনী'), view: 'forces', Icon: Shield },
    { label: t(lang, 'Stories', 'গল্প'), view: 'history', Icon: History },
  ];

  // Close the drawer when navigation happens from elsewhere (search,
  // guide, in-page links) and on Escape.
  useEffect(() => { setMobileMenuOpen(false); }, [activeView]);
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMobileMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  const handleNavClick = (view: ViewSection) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  };

  return (
    <>
    <header className="sticky top-0 z-50 w-full border-b border-stone-800/80 bg-[#060a08]/95 backdrop-blur-md">
      <div className="max-w-7xl 2xl:max-w-[1680px] mx-auto px-2 min-[360px]:px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-1.5 min-[360px]:gap-2 sm:gap-4 2xl:gap-6 h-16 min-w-0">
          {/* Zone 1: Single text wordmark */}
          <button
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-2 min-[420px]:gap-2.5 text-left focus:outline-none group shrink-0 min-h-11"
            aria-label="Go BD Army — go to dashboard"
          >
            <div className="flex w-8 h-8 shrink-0 rounded-lg bg-emerald-950 border border-emerald-700/60 items-center justify-center text-[#c5a059] group-hover:border-[#c5a059] transition-colors">
              <Shield className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-[15px] min-[360px]:text-lg sm:text-xl font-bold tracking-tight min-[360px]:tracking-wider text-stone-100 font-display whitespace-nowrap">
              GO BD <span className="text-[#c5a059] font-normal">ARMY</span>
            </div>
          </button>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav className="hidden xl:flex items-center gap-5 text-sm font-medium text-stone-300 min-w-0" aria-label="Primary">
            {navLinks.map((link) => {
              const isActive = activeView === link.view;
              return (
                <button
                  key={link.view}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleNavClick(link.view)}
                  className={`min-h-11 relative py-1 transition-colors whitespace-nowrap cursor-pointer hover:text-white ${
                    isActive ? 'text-[#c5a059] font-semibold' : 'text-stone-300'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#c5a059] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action + Utility Triggers */}
          <div className="flex items-center gap-1 min-[360px]:gap-1.5 sm:gap-2.5 shrink-0">
            {/* Quick Global Search Trigger */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="flex items-center justify-center gap-2 min-h-11 min-w-11 px-0 sm:px-3 py-1.5 rounded-lg bg-stone-900/90 hover:bg-stone-800 border border-stone-700/80 text-xs text-stone-300 hover:text-white transition-colors cursor-pointer shadow-sm"
              title="Search Defense Catalog (Cmd+K)"
              aria-label="Search catalog"
            >
              <Search className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline 2xl:hidden min-[1680px]:inline">{t(lang, 'Search Catalog', 'খুঁজুন')}</span>
              <kbd className="hidden md:inline 2xl:hidden min-[1680px]:inline text-[10px] bg-stone-800 px-1.5 py-0.5 rounded text-stone-400 font-mono">
                ⌘K
              </kbd>
            </button>

            {/* Compare items badge trigger */}
            <button
              onClick={() => setActiveView('compare')}
              className={`relative p-2 min-h-11 min-w-11 items-center justify-center rounded-lg border transition-colors cursor-pointer hidden sm:flex ${
                activeView === 'compare'
                  ? 'bg-[#c5a059]/20 border-[#c5a059] text-[#c5a059]'
                  : 'bg-stone-900/80 border-stone-800 text-stone-300 hover:text-white'
              }`}
              title="Comparison Matrix"
              aria-label="Comparison matrix"
            >
              <SlidersHorizontal className="w-4 h-4" />
              {compareItems.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#c5a059] text-stone-950 font-bold text-[10px] flex items-center justify-center">
                  {compareItems.length}
                </span>
              )}
            </button>

            {/* Favorites Counter Trigger */}
            <button
              onClick={() => setActiveView('favorites')}
              className={`relative p-2 min-h-11 min-w-11 items-center justify-center rounded-lg border transition-colors cursor-pointer hidden sm:flex ${
                activeView === 'favorites'
                  ? 'bg-[#c5a059]/20 border-[#c5a059] text-[#c5a059]'
                  : 'bg-stone-900/80 border-stone-800 text-stone-300 hover:text-white'
              }`}
              title="Saved Favorites"
              aria-label="Saved favorites"
            >
              <Bookmark className="w-4 h-4" />
              {favorites.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 text-stone-950 font-bold text-[10px] flex items-center justify-center">
                  {favorites.length}
                </span>
              )}
            </button>

            {/* Day / dark theme toggle */}
            <button
              onClick={() => { const next = theme === 'light' ? 'dark' : 'light'; setTheme(next); try { localStorage.setItem('gobdarmy_theme', next); } catch { /* private mode */ } }}
              className="hidden sm:flex items-center justify-center gap-1.5 min-h-11 min-w-11 p-2 rounded-lg bg-stone-900/80 border border-stone-800 text-stone-300 hover:text-white transition-colors cursor-pointer"
              title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light (day) mode'}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              aria-pressed={theme === 'light'}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              <span className="hidden sm:inline text-xs font-medium">{theme === 'light' ? t(lang,'Dark','রাত') : t(lang,'Day','দিন')}</span>
            </button>

            {/* Language toggle English / বাংলা */}
            <button
              onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
              className="hidden sm:flex items-center justify-center gap-1.5 min-h-11 min-w-11 p-2 rounded-lg bg-stone-900/80 border border-stone-800 text-stone-300 hover:text-white transition-colors cursor-pointer"
              title={lang === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন'}
              aria-label={lang === 'bn' ? 'Switch to English' : 'Switch to Bangla'}
              aria-pressed={lang === 'bn'}
            >
              <Languages className="w-4 h-4" />
              <span className="hidden sm:inline text-xs font-medium">{lang === 'bn' ? 'EN' : 'বাংলা'}</span>
            </button>

            {/* Mobile Hamburger Menu */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden flex items-center justify-center min-h-11 min-w-11 p-2 rounded-lg bg-stone-900 border border-stone-800 text-stone-300"
              aria-label="Toggle navigation menu" aria-expanded={mobileMenuOpen} aria-controls="mobile-drawer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer — grouped destinations, every route reachable */}
      {mobileMenuOpen && (
        <div id="mobile-drawer" className="xl:hidden border-t border-stone-800 bg-[#090f0c] px-3 sm:px-4 py-3 sm:py-4 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain">
          <button onClick={() => { setMobileMenuOpen(false); setIsSearchOpen(true); }} className="w-full min-h-11 flex items-center gap-2 px-3 py-2 mb-3 rounded-lg bg-stone-900 border border-stone-700/80 text-sm text-stone-300">
            <Search className="w-4 h-4 text-emerald-400" />{t(lang, 'Search Catalog', 'তালিকা খুঁজুন')}
          </button>
          <div className="mb-3 grid grid-cols-2 gap-2 sm:hidden">
            <button onClick={() => { const next = theme === 'light' ? 'dark' : 'light'; setTheme(next); try { localStorage.setItem('gobdarmy_theme', next); } catch { /* private mode */ } }} aria-pressed={theme === 'light'}
              className="min-h-11 flex items-center justify-center gap-2 rounded-lg bg-stone-900 border border-stone-700/80 text-sm text-stone-200">
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}{theme === 'light' ? t(lang,'Dark','রাত') : t(lang,'Day','দিন')}
            </button>
            <button onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')} aria-pressed={lang === 'bn'}
              className="min-h-11 flex items-center justify-center gap-2 rounded-lg bg-stone-900 border border-stone-700/80 text-sm text-stone-200">
              <Languages className="w-4 h-4" />{lang === 'bn' ? 'English' : 'বাংলা'}
            </button>
          </div>
          {drawerGroups.map((group) => (
            <div key={group.heading} className="mb-3">
              <div className="px-3 pb-1 text-[11px] font-mono uppercase tracking-wider text-[#c5a059]">{group.heading}</div>
              <div className="space-y-1">
                {group.links.map((link) => (
                  <button key={link.view} aria-current={activeView === link.view ? 'page' : undefined} onClick={() => handleNavClick(link.view)}
                    className={`w-full min-h-11 flex items-center text-left px-3 py-2 rounded-lg text-sm transition-colors ${activeView === link.view ? 'bg-emerald-950 text-[#c5a059] font-medium' : 'text-stone-300 hover:bg-stone-800'}`}>
                    {link.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

    </header>

      {/* Mobile bottom navigation (mockup V1.1) — outside header so backdrop-filter cannot trap fixed positioning */}
      <nav aria-label={t(lang, 'Primary mobile', 'মোবাইল প্রধান')} className="xl:hidden fixed inset-x-0 bottom-0 z-50 border-t border-stone-800 bg-[#060a08]/97 backdrop-blur-md pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5">
          {bottomLinks.map(({ label, view, Icon }) => (
            <button key={view} aria-current={activeView === view ? 'page' : undefined} onClick={() => handleNavClick(view)}
              className={`relative min-h-14 flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${activeView === view ? 'text-[#c5a059]' : 'text-stone-400'}`}>
              {activeView === view && <span aria-hidden="true" className="absolute top-0 h-0.5 w-8 rounded-full bg-[#c5a059]" />}
              <Icon className="w-5 h-5" />{label}
            </button>
          ))}
          <button aria-expanded={mobileMenuOpen} aria-controls="mobile-drawer" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`min-h-14 flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${mobileMenuOpen ? 'text-[#c5a059]' : 'text-stone-400'}`}>
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}{t(lang, 'Menu', 'মেনু')}
          </button>
        </div>
      </nav>
    </>
  );
};
