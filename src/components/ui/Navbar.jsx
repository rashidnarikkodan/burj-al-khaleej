import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import LanguageToggle from './LanguageToggle';
import { useLanguage } from '../../context/LanguageContext';
import { translations } from '../../lib/translations';

const Navbar = ({ isMenuPage = false }) => {
  const { lang } = useLanguage();
  const t = translations[lang] || translations.en;
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const onDarkHero = !isMenuPage && !scrolled;

  const headerBg = scrolled
    ? isMenuPage
      ? 'bg-surface-50/80 dark:bg-surface-950/80 backdrop-blur-md'
      : 'bg-surface-950/75 backdrop-blur-md'
    : 'bg-transparent';

  const textTone = onDarkHero || (scrolled && !isMenuPage)
    ? 'text-white'
    : 'text-surface-900 dark:text-surface-50';

  const mutedTone = onDarkHero || (scrolled && !isMenuPage)
    ? 'text-white/75 hover:text-white'
    : 'text-surface-600 dark:text-surface-300 hover:text-surface-900 dark:hover:text-white';

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${headerBg}`}>
      <div className="w-full px-4 sm:px-8 lg:px-12 h-16 sm:h-20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-5 sm:gap-8 lg:gap-10 min-w-0">
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <img
              src="/logo-round.png"
              alt="Burj Al Khaleej"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover"
            />
            <span className={`text-sm sm:text-lg font-semibold tracking-tight font-heading truncate ${textTone}`}>
              {lang === 'ar' ? 'برج الخليج' : 'Burj Al Khaleej'}
            </span>
          </Link>

          <nav className="flex items-center gap-4 sm:gap-6">
            <Link
              to="/"
              className={`text-xs sm:text-sm font-medium transition-colors ${
                isActive('/') ? 'text-accent-saffron' : mutedTone
              }`}
            >
              {t.nav.home}
            </Link>
            <Link
              to="/menu"
              className={`text-xs sm:text-sm font-medium transition-colors ${
                isActive('/menu') ? 'text-accent-saffron' : mutedTone
              }`}
            >
              {t.nav.menu}
            </Link>
          </nav>
        </div>

        <div className={`flex items-center gap-1 sm:gap-2 shrink-0 ${textTone}`}>
          <LanguageToggle className={textTone} />
          <ThemeToggle className={textTone} />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
