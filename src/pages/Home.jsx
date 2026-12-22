import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  ChevronRight,
  MapPin,
  Phone,
  Instagram,
  ArrowRight,
  Star,
  Clock,
  Heart,
  Award,
  Facebook,
  Twitter,
  Mail,
  Coffee,
} from 'lucide-react';
import { motion, useScroll, useSpring } from 'framer-motion';
import Navbar from '../components/ui/Navbar';
import OutletMap from '../components/ui/OutletMap';
import { useLanguage, regions } from '../context/LanguageContext';
import { translations } from '../lib/translations';
import { useLocations } from '../features/locations/hooks';
import { useCategories } from '../features/categories/hooks';
import { CONTACT_INFO, SOCIAL_LINKS, getWhatsAppNumber } from '../config/constants';
import { optimizeImageUrl } from '../lib/cloudinary';

const WhatsappIcon = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
  </svg>
);

const Home = () => {
  const { lang, region } = useLanguage();
  const t = translations[lang] || translations.en;
  const [activeLocation, setActiveLocation] = useState(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 25, restDelta: 0.001 });

  const { data: dynamicCategories, isLoading: categoriesLoading } = useCategories();
  const { data: dynamicLocations } = useLocations(region);

  const whatsappPhone = getWhatsAppNumber(region);
  const categories = dynamicCategories || [];
  const locations = dynamicLocations || [];

  const specialties = lang === 'ar'
    ? [
      'كيك المناسبات والأعراس الفاخر',
      'كيك الزعفران والرد فيلفيت',
      'القهوة العمانية بالهيل والإسبريسو',
      'الحلوى العمانية والكنافة بالفستق',
      'كرواسون ومعجنات طازجة يومياً',
      'شاي كرك ومشروبات باردة',
    ]
    : [
      'Custom Wedding & Birthday Cakes',
      'Saffron Milk & Red Velvet Cakes',
      'Omani Cardamom Kahwa & Espresso',
      'Artisan Pistachio Kunafa & Halwa',
      'Freshly Baked Croissants & Breads',
      'Karak Chai & Signature Drinks',
    ];

  const signatureHighlights = [
    {
      tag: lang === 'ar' ? 'كيك المناسبات' : 'Celebration Cakes',
      title: lang === 'ar' ? 'كيك فاخر لكل مناسباتكم' : 'Custom & Signature Cakes',
      desc: lang === 'ar'
        ? 'من كيك الزفاف والأعياد إلى كيك الزعفران والفستق والرد فيلفيت المحضر يومياً.'
        : 'From multi-tier wedding and birthday cakes to our signature Saffron Milk, Pistachio, and Red Velvet.',
      image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=85&w=900',
    },
    {
      tag: lang === 'ar' ? 'مخبوزات طازجة' : 'Artisan Bakery',
      title: lang === 'ar' ? 'كرواسون ومعجنات ذهبية' : 'Warm Pastries & Breads',
      desc: lang === 'ar'
        ? 'مخبوزات هشة بالزبدة والهيل تخرج من الأفران طازجة كل صباح.'
        : 'Flaky, golden croissants, brioche, and artisan loaves baked fresh from our ovens every morning.',
      image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=85&w=900',
    },
    {
      tag: lang === 'ar' ? 'حلويات شرقية وعمانية' : 'Omani & Arabic Sweets',
      title: lang === 'ar' ? 'حلويات أصيلة وكنافة' : 'Kunafa, Baklava & Halwa',
      desc: lang === 'ar'
        ? 'تشكيلة غنية من الحلويات الشرقية المقرمشة بالفستق والقطر والزعفران.'
        : 'Rich pistachio baklava, warm cheese kunafa, and traditional Gulf sweets crafted with pure saffron.',
      image: 'https://images.unsplash.com/photo-1519676867240-f03562e64548?auto=format&fit=crop&q=85&w=900',
    },
    {
      tag: lang === 'ar' ? 'القهوة والمشروبات' : 'Coffee & Karak',
      title: lang === 'ar' ? 'قهوة مختصة وكرك عماني' : 'Specialty Coffee & Kahwa',
      desc: lang === 'ar'
        ? 'إسبريسو محمص بعناية، قهوة عربية بالهيل، وشاي كرك دافئ يكمل حلاوة كل قطعة.'
        : 'Freshly pulled espresso, cardamom-infused Arabic kahwa, and spiced karak chai to pair with every slice.',
      image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=85&w=900',
    },
  ];

  const heroStagger = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const heroItem = {
    hidden: { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }
  };

  return (
    <div className={`min-h-screen bg-surface-50 dark:bg-surface-950 transition-colors duration-300 overflow-x-hidden ${lang === 'ar' ? 'font-arabic' : ''}`}>
      {/* Scroll Progress Bar */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-primary-600 via-accent-saffron to-primary-500 origin-left z-[60]"
      />

      <Navbar />

      {/* Full-Bleed Big Single Background Hero */}
      <section className="relative min-h-[100dvh] flex items-center pt-20 pb-8 sm:pt-24 sm:pb-12 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=85&w=1800"
          alt="Burj Al Khaleej Coffee & Patisserie"
          className="absolute inset-0 w-full h-full object-cover scale-105"
        />
        {/* Charcoal Scrim aligned with logo for crisp contrast */}
        <div
          className="absolute inset-0"
          style={{
            background: lang === 'ar'
              ? 'linear-gradient(270deg, rgba(17, 18, 20, 0.90) 0%, rgba(17, 18, 20, 0.68) 55%, rgba(17, 18, 20, 0.35) 100%)'
              : 'linear-gradient(90deg, rgba(17, 18, 20, 0.90) 0%, rgba(17, 18, 20, 0.68) 55%, rgba(17, 18, 20, 0.35) 100%)'
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full relative z-10">
          <div className="grid lg:grid-cols-12 gap-10 items-end">
            <motion.div
              variants={heroStagger}
              initial="hidden"
              animate="visible"
              className="lg:col-span-7"
            >
              <motion.div variants={heroItem} className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-accent-saffron text-xs sm:text-sm font-semibold mb-6">
                <Coffee className="w-3.5 h-3.5" />
                <span>{t.hero.tagline}</span>
              </motion.div>

              <motion.h1 variants={heroItem} className="text-3xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-white leading-[1.1] mb-4 sm:mb-6">
                {lang === 'ar' ? (
                  <>عالم من <span className="text-accent-saffron">الكيك</span> والقهوة والحلويات الفاخرة</>
                ) : (
                  <>Cakes, <span className="text-accent-saffron">Coffee</span> &amp; Artisan Sweets Crafted Daily</>
                )}
              </motion.h1>

              <motion.p variants={heroItem} className="text-sm sm:text-lg lg:text-xl text-surface-200 mb-6 sm:mb-9 max-w-xl leading-relaxed">
                {t.hero.desc}
              </motion.p>

              <motion.div variants={heroItem} className="flex flex-col sm:flex-row gap-3 mb-6 sm:mb-10">
                <Link to="/menu" className="btn-primary px-8 py-4 text-base group">
                  <span>{t.hero.explore}</span>
                  <ArrowRight className={`w-4 h-4 transition-transform ${lang === 'ar' ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`} />
                </Link>
                <a
                  href={`https://wa.me/${whatsappPhone}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-8 py-4 rounded-xl bg-white/10 hover:bg-white/20 text-white backdrop-blur-md font-semibold transition-all active:scale-[0.98] flex items-center justify-center gap-2 text-base"
                >
                  <WhatsappIcon className="w-4 h-4 text-accent-saffron" />
                  <span>{t.hero.whatsapp}</span>
                </a>
              </motion.div>

              <motion.div variants={heroItem} className="flex flex-wrap items-center gap-6 text-sm text-surface-200">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-accent-saffron animate-pulse" />
                  <span className="font-semibold text-white">{t.hero.fresh}</span>
                  <span className="text-surface-400">·</span>
                  <span>{t.hero.bakedDaily}</span>
                </div>
              </motion.div>
            </motion.div>

            {/* Quick Visual Highlights inside Hero */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="lg:col-span-5 hidden sm:grid grid-cols-2 gap-3"
            >
              {signatureHighlights.map((item, idx) => (
                <Link
                  key={idx}
                  to="/menu"
                  className="group relative rounded-2xl overflow-hidden bg-surface-900/70 backdrop-blur-md p-3 flex items-center gap-3 hover:bg-surface-900/90 transition-all hover:-translate-y-1 shadow-lg"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-accent-saffron block truncate">
                      {item.tag}
                    </span>
                    <p className="text-xs font-bold text-white leading-snug line-clamp-2">
                      {item.title}
                    </p>
                  </div>
                </Link>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Specialties Marquee Strip */}
      <div className="bg-surface-100/90 dark:bg-surface-900 py-4 overflow-hidden">
        <div className="animate-marquee items-center gap-8">
          {[...specialties, ...specialties].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-8 text-xs sm:text-sm font-semibold text-surface-700 dark:text-surface-200 whitespace-nowrap">
              <span>{item}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-accent-saffron" />
            </span>
          ))}
        </div>
      </div>

      {/* Signature Offerings Showcase (Cakes, Pastries, Sweets, Coffee) */}
      <section className="py-16 lg:py-24 bg-surface-50 dark:bg-surface-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-12"
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400 mb-2 block">
                {lang === 'ar' ? 'إبداعاتنا اليومية' : 'Everything We Craft'}
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-surface-900 dark:text-surface-50">
                {lang === 'ar' ? 'كيك، حلويات، مخبوزات وقهوة مختصة' : 'Cakes, Sweets, Pastries & Coffee'}
              </h2>
            </div>
            <Link to="/menu" className="text-sm font-semibold text-primary-600 dark:text-primary-400 hover:underline inline-flex items-center gap-1.5 shrink-0 group">
              <span>{lang === 'ar' ? 'تصفح القائمة الكاملة' : 'Explore Full Menu'}</span>
              <ChevronRight className={`w-4 h-4 transition-transform ${lang === 'ar' ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`} />
            </Link>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {signatureHighlights.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                whileHover={{ y: -6 }}
              >
                <Link
                  to="/menu"
                  className="group bg-white dark:bg-surface-900 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full"
                >
                  <div className="relative h-52 overflow-hidden bg-surface-200 dark:bg-surface-800">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#111214]/70 via-transparent to-transparent" />
                    <span className={`absolute bottom-3 ${lang === 'ar' ? 'right-3' : 'left-3'} px-3 py-1 rounded-full bg-surface-950/80 backdrop-blur-md text-accent-saffron text-[11px] font-bold uppercase tracking-wider`}>
                      {item.tag}
                    </span>
                  </div>
                  <div className="p-6 flex flex-col flex-grow">
                    <h3 className="text-lg font-bold text-surface-900 dark:text-surface-50 mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm text-surface-600 dark:text-surface-400 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Strip */}
      <section className="py-16 lg:py-22 bg-surface-50 dark:bg-surface-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: <Clock className="w-5 h-5" />, title: t.features.freshTitle, desc: t.features.freshDesc },
              { icon: <Award className="w-5 h-5" />, title: t.features.premiumTitle, desc: t.features.premiumDesc },
              { icon: <Heart className="w-5 h-5" />, title: t.features.heartTitle, desc: t.features.heartDesc }
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.45, delay: i * 0.1 }}
                whileHover={{ y: -6 }}
                className="bg-white dark:bg-surface-900 rounded-2xl p-6 sm:p-8 group relative overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
              >
                <div className="w-12 h-12 bg-primary-50 dark:bg-primary-950/60 rounded-xl flex items-center justify-center text-primary-600 dark:text-primary-400 mb-5 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-surface-900 dark:text-surface-50 mb-2">{feature.title}</h3>
                <p className="text-sm sm:text-base text-surface-600 dark:text-surface-400 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 lg:py-24 bg-surface-100/70 dark:bg-surface-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-12"
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400 mb-2 block">
                {lang === 'ar' ? 'قائمتنا المختارة' : 'Curated Selection'}
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-surface-900 dark:text-surface-50 mb-2">{t.categories.title}</h2>
              <p className="text-base sm:text-lg text-surface-600 dark:text-surface-400 max-w-2xl">{t.categories.desc}</p>
            </div>
            <Link to="/menu" className="text-sm font-semibold text-primary-700 dark:text-primary-400 hover:text-primary-800 inline-flex items-center gap-1.5 shrink-0 group">
              <span>{t.categories.viewAll}</span>
              <ChevronRight className={`w-4 h-4 transition-transform ${lang === 'ar' ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`} />
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categoriesLoading ? (
              <div className="col-span-full flex justify-center py-16">
                <div className="w-10 h-10 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : categories.length === 0 ? (
              <div className="col-span-full text-center py-16 bg-white dark:bg-surface-900 rounded-2xl">
                <ShoppingBag className="w-12 h-12 text-surface-300 dark:text-surface-700 mx-auto mb-3" />
                <p className="text-surface-500 font-semibold">{lang === 'ar' ? 'لا توجد فئات حالياً' : 'No categories found yet'}</p>
              </div>
            ) : (
              categories.map((cat, idx) => (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  whileHover={{ y: -6 }}
                >
                  <Link
                    to="/menu"
                    className="group relative h-[380px] rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow block"
                  >
                    <img
                      src={optimizeImageUrl(cat.imageUrl, { width: 800 }) || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=800'}
                      alt={cat.name}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#111214]/95 via-[#111214]/35 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <span className="text-accent-saffron text-xs font-bold uppercase tracking-wider mb-1 block">
                        {lang === 'ar' ? 'فئة' : 'Category'}
                      </span>
                      <h3 className="text-2xl font-bold text-white mb-3">{cat.name}</h3>
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/90 group-hover:text-accent-saffron transition-colors">
                        <span>{t.categories.viewAll}</span>
                        <ChevronRight className={`w-4 h-4 transition-transform ${lang === 'ar' ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`} />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Stores & Map Section */}
      <section className="py-16 lg:py-24 bg-surface-50 dark:bg-surface-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-10 sm:mb-12 max-w-2xl"
          >
            <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400 mb-2 block">
              {lang === 'ar' ? 'فروعنا في سلطنة عمان' : 'Across Oman'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-surface-900 dark:text-surface-50 mb-2">{t.stores.title}</h2>
            <p className="text-base sm:text-lg text-surface-600 dark:text-surface-400">{t.stores.desc}</p>
          </motion.div>

          <div className="w-full h-[400px] lg:h-[480px] rounded-2xl overflow-hidden shadow-md">
            <OutletMap locations={locations} activeLocation={activeLocation} />
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-8">
            {locations.map((loc) => {
              const isSelected = activeLocation?.id === loc.id;
              return (
                <motion.button
                  type="button"
                  key={loc.id || loc.name}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setActiveLocation(loc)}
                  className={`bg-white dark:bg-surface-900 rounded-2xl p-6 text-start group shadow-sm hover:shadow-md transition-all ${isSelected ? 'ring-2 ring-primary-500/40 shadow-md' : ''
                    }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h4 className="text-lg font-bold text-surface-900 dark:text-surface-50">{loc.name}</h4>
                    <MapPin className={`w-4 h-4 shrink-0 mt-1 ${isSelected ? 'text-primary-600 dark:text-primary-400' : 'text-surface-400'}`} />
                  </div>
                  <p className="text-surface-600 dark:text-surface-400 text-sm mb-4">{loc.desc}</p>
                  <span className="text-primary-600 dark:text-primary-400 text-sm font-semibold inline-flex items-center gap-1.5">
                    <span>{t.stores.openMaps}</span>
                    <ArrowRight className={`w-4 h-4 transition-transform ${lang === 'ar' ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`} />
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 bg-surface-50 dark:bg-surface-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative rounded-3xl p-8 sm:p-12 lg:p-16 overflow-hidden bg-surface-100 dark:bg-gradient-to-br dark:from-[#18191d] dark:via-[#212228] dark:to-[#111214] text-surface-900 dark:text-surface-50 shadow-lg dark:shadow-2xl transition-colors duration-300"
          >
            <div
              className="absolute inset-0 pointer-events-none opacity-45"
              style={{ background: 'radial-gradient(circle at 85% 20%, rgba(212, 168, 67, 0.22), transparent 50%)' }}
            />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-2xl">
                <span className="inline-block text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-accent-saffron mb-3">
                  {lang === 'ar' ? 'اطلب الآن من أقرب فرع' : 'Fresh from our ovens'}
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 text-surface-900 dark:text-white">{t.cta.title}</h2>
                <p className="text-base sm:text-lg text-surface-600 dark:text-surface-200">{t.cta.desc}</p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <a
                  href={`tel:${locations[0]?.phone || CONTACT_INFO.PHONE}`}
                  className="btn-primary px-6 py-3.5 shadow-md"
                >
                  <Phone className="w-4 h-4" />
                  <span>{t.cta.callUs}</span>
                </a>
                <a
                  href={`https://wa.me/${whatsappPhone}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-6 py-3.5 rounded-xl bg-white hover:bg-surface-50 text-surface-900 border border-surface-200 dark:border-transparent dark:bg-white/10 dark:hover:bg-white/20 dark:text-white font-semibold transition-all active:scale-[0.98] inline-flex items-center gap-2 shadow-sm dark:shadow-none"
                >
                  <WhatsappIcon className="w-4 h-4" />
                  <span>{t.cta.whatsapp}</span>
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="pt-12 pb-8 sm:pt-16 sm:pb-10 bg-surface-100 dark:bg-surface-950 text-surface-900 dark:text-surface-100 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-12 gap-8 sm:gap-10 mb-10 sm:mb-14">
            <div className="col-span-2 md:col-span-5">
              <div className="flex items-center gap-3 mb-4">
                <img src="/logo-round.png" alt="Burj Al Khaleej Logo" className="w-10 h-10 rounded-full object-cover shrink-0" />
                <div>
                  <h3 className="text-base sm:text-lg font-bold tracking-tight text-surface-900 dark:text-white">Burj Al Khaleej</h3>
                  <p className="text-primary-600 dark:text-accent-saffron text-[11px] font-semibold uppercase tracking-wider">{lang === 'ar' ? 'مخبز وحلويات' : 'Artisan Bakery & Coffee'}</p>
                </div>
              </div>
              <p className="text-surface-600 dark:text-surface-400 mb-5 max-w-sm text-xs sm:text-sm leading-relaxed">
                {lang === 'ar' ? 'نصنع الحلويات والقهوة بحب وشغف لنجعل كل لحظاتكم مميزة وطعم لا ينسى.' : 'Crafting specialty coffee, cakes, and traditional Omani sweets with passion to make every moment memorable.'}
              </p>
              <div className="flex items-center gap-2.5">
                <a href={SOCIAL_LINKS.INSTAGRAM} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-white dark:bg-surface-900 shadow-sm flex items-center justify-center text-surface-700 dark:text-surface-300 hover:text-primary-600 dark:hover:text-accent-saffron transition-colors">
                  <Instagram className="w-4 h-4" />
                </a>
                <a href={SOCIAL_LINKS.FACEBOOK} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-white dark:bg-surface-900 shadow-sm flex items-center justify-center text-surface-700 dark:text-surface-300 hover:text-primary-600 dark:hover:text-accent-saffron transition-colors">
                  <Facebook className="w-4 h-4" />
                </a>
                <a href={SOCIAL_LINKS.TWITTER} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-white dark:bg-surface-900 shadow-sm flex items-center justify-center text-surface-700 dark:text-surface-300 hover:text-primary-600 dark:hover:text-accent-saffron transition-colors">
                  <Twitter className="w-4 h-4" />
                </a>
                <a href={`mailto:${CONTACT_INFO.SUPPORT_EMAIL}`} className="w-9 h-9 rounded-full bg-white dark:bg-surface-900 shadow-sm flex items-center justify-center text-surface-700 dark:text-surface-300 hover:text-primary-600 dark:hover:text-accent-saffron transition-colors">
                  <Mail className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="col-span-1 md:col-span-2 md:col-start-8">
              <h4 className="text-[11px] font-bold text-surface-900 dark:text-surface-200 uppercase tracking-wider mb-3.5">{t.footer.links}</h4>
              <ul className="space-y-2.5">
                <li><Link to="/" className="text-surface-600 dark:text-surface-400 hover:text-primary-600 dark:hover:text-accent-saffron text-xs sm:text-sm transition-colors">{t.nav.home}</Link></li>
                <li><Link to="/menu" className="text-surface-600 dark:text-surface-400 hover:text-primary-600 dark:hover:text-accent-saffron text-xs sm:text-sm transition-colors">{t.nav.menu}</Link></li>
              </ul>
            </div>

            <div className="col-span-1 md:col-span-3">
              <h4 className="text-[11px] font-bold text-surface-900 dark:text-surface-200 uppercase tracking-wider mb-3.5">{lang === 'ar' ? 'تواصل معنا' : 'Contact'}</h4>
              <ul className="space-y-2.5">
                <li className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary-600 dark:text-accent-saffron shrink-0 mt-0.5" />
                  <span className="text-surface-600 dark:text-surface-400 text-xs sm:text-sm leading-snug">{locations[0]?.name || 'Main Outlet'}, {regions[region]?.name || ''}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary-600 dark:text-accent-saffron shrink-0" />
                  <a href={`tel:${locations[0]?.phone || CONTACT_INFO.PHONE}`} className="text-surface-600 dark:text-surface-400 hover:text-primary-600 dark:hover:text-accent-saffron text-xs sm:text-sm transition-colors break-all">
                    {locations[0]?.phone || CONTACT_INFO.PHONE}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary-600 dark:text-accent-saffron shrink-0" />
                  <a href={`mailto:${CONTACT_INFO.EMAIL}`} className="text-surface-600 dark:text-surface-400 hover:text-primary-600 dark:hover:text-accent-saffron text-xs sm:text-sm transition-colors break-all">
                    {CONTACT_INFO.EMAIL}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-5 flex flex-row justify-between items-center gap-4 text-xs">
            <p className="text-surface-500">&copy; {new Date().getFullYear()} Burj Al Khaleej</p>
            <Link to="/login" className="text-surface-500 hover:text-primary-600 dark:hover:text-accent-saffron font-medium transition-colors">
              {lang === 'ar' ? 'دخول الموظفين' : 'Staff Login'}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
