import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Globe } from 'lucide-react';
import { motion } from 'framer-motion';

const LanguageToggle = ({ className = '' }) => {
  const { lang, toggleLang } = useLanguage();

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.94 }}
      onClick={toggleLang}
      className={`px-2.5 py-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 ${className}`}
      aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
    >
      <Globe className="w-4 h-4 opacity-80" />
      <span className={lang === 'ar' ? 'font-sans' : 'font-arabic'}>
        {lang === 'ar' ? 'EN' : 'عربي'}
      </span>
    </motion.button>
  );
};

export default LanguageToggle;
