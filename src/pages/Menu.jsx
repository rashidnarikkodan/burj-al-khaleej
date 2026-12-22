import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useProducts } from '../features/products/hooks';
import { useCategories } from '../features/categories/hooks';
import {
  MessageSquare,
  Search,
  SlidersHorizontal,
  X,
  Clock,
  Scale,
  AlertCircle,
  Check,
  RotateCcw,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/ui/Navbar';
import ProductDetailModal from '../features/products/components/ProductDetailModal';
import { useLanguage } from '../context/LanguageContext';
import { getWhatsAppNumber } from '../config/constants';
import { optimizeImageUrl } from '../lib/cloudinary';
import { getLocalizedText } from '../lib/i18n';

const Menu = () => {
  const { lang, formatPrice, region } = useLanguage();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'price-asc' | 'price-desc' | 'name-asc'

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeModalProduct, setActiveModalProduct] = useState(null);
  const [visibleCount, setVisibleCount] = useState(20);
  const loadMoreRef = useRef(null);

  // Lock background page scroll while filter sheet is open
  useEffect(() => {
    if (!isFilterOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFilterOpen]);

  const { data: categories, isLoading: categoriesLoading } = useCategories();
  const { data: products, isLoading: productsLoading } = useProducts(selectedCategory);

  const whatsappPhone = getWhatsAppNumber(region);

  const getCategoryName = (catId) => {
    return categories?.find((c) => c.id === catId)?.name || '';
  };

  const activeFilterCount =
    (selectedCategory ? 1 : 0) +
    (onlyAvailable ? 1 : 0) +
    (sortBy !== 'default' ? 1 : 0);

  const resetFilters = () => {
    setSelectedCategory(null);
    setOnlyAvailable(false);
    setSortBy('default');
  };

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    let list = [...products];

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          getLocalizedText(p.name, 'en').toLowerCase().includes(q) ||
          getLocalizedText(p.name, 'ar').toLowerCase().includes(q) ||
          getLocalizedText(p.description, 'en').toLowerCase().includes(q) ||
          getLocalizedText(p.description, 'ar').toLowerCase().includes(q) ||
          p.allergens?.toLowerCase().includes(q)
      );
    }

    if (onlyAvailable) list = list.filter((p) => p.isAvailable);

    if (sortBy === 'price-asc') {
      list.sort((a, b) => (parseFloat(a.price) || 0) - (parseFloat(b.price) || 0));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => (parseFloat(b.price) || 0) - (parseFloat(a.price) || 0));
    } else if (sortBy === 'name-asc') {
      list.sort((a, b) => getLocalizedText(a.name, lang).localeCompare(getLocalizedText(b.name, lang)));
    }

    return list;
  }, [products, onlyAvailable, sortBy, searchQuery, lang]);

  // Order products by category first so automated scroll reveals category sections cleanly
  const orderedProducts = useMemo(() => {
    if (!filteredProducts.length) return [];
    if (selectedCategory) return filteredProducts;

    const result = [];
    const seen = new Set();

    (categories || []).forEach((cat) => {
      filteredProducts.forEach((p) => {
        if (p.categoryId === cat.id) {
          result.push(p);
          seen.add(p.id);
        }
      });
    });

    filteredProducts.forEach((p) => {
      if (!seen.has(p.id)) result.push(p);
    });

    return result;
  }, [filteredProducts, categories, selectedCategory]);

  // Reset progressive scroll count when search or filters change
  useEffect(() => {
    setVisibleCount(20);
  }, [searchQuery, selectedCategory, onlyAvailable, sortBy]);

  const hasMore = visibleCount < orderedProducts.length;

  // Automated infinite scroll loading when reaching the bottom
  useEffect(() => {
    if (!hasMore || !loadMoreRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + 20, orderedProducts.length));
        }
      },
      { rootMargin: '250px' }
    );

    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [hasMore, orderedProducts.length]);

  // Segregate visible products within the page by category
  const visibleSections = useMemo(() => {
    const slice = orderedProducts.slice(0, visibleCount);
    if (!slice.length) return [];

    if (selectedCategory) {
      const cat = categories?.find((c) => c.id === selectedCategory);
      return [
        {
          id: selectedCategory,
          title: cat?.name || (lang === 'ar' ? 'القائمة' : 'Menu'),
          items: slice,
        },
      ];
    }

    const sections = [];
    const seenIds = new Set();

    (categories || []).forEach((cat) => {
      const items = slice.filter((p) => p.categoryId === cat.id);
      if (items.length > 0) {
        sections.push({ id: cat.id, title: cat.name, items });
        items.forEach((item) => seenIds.add(item.id));
      }
    });

    const other = slice.filter((p) => !seenIds.has(p.id));
    if (other.length > 0) {
      sections.push({
        id: 'other',
        title: lang === 'ar' ? 'اختيارات أخرى' : 'Other Selections',
        items: other,
      });
    }

    return sections;
  }, [orderedProducts, visibleCount, categories, selectedCategory, lang]);

  return (
    <div className={`min-h-screen bg-surface-50 dark:bg-surface-950 transition-colors duration-300 flex flex-col ${lang === 'ar' ? 'font-arabic' : ''}`}>
      <Navbar isMenuPage={true} />

      <main className="w-full px-4 sm:px-8 lg:px-12 pt-24 sm:pt-28 pb-16 flex-1">
        {/* Top Bar: Only Search + Filter Button */}
        <div className="w-full flex items-center gap-3 mb-6 sm:mb-8">
          <div className="relative flex-1">
            <Search className={`absolute ${lang === 'ar' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-surface-400`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={lang === 'ar' ? 'ابحث عن كيك، حلويات، قهوة...' : 'Search cakes, sweets, pastries, coffee...'}
              className="input-field input-with-icon-left h-12 sm:h-13 text-sm sm:text-base"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className={`absolute ${lang === 'ar' ? 'left-3.5' : 'right-3.5'} top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-700 dark:hover:text-surface-200 p-1.5`}
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsFilterOpen(true)}
            className={`relative h-12 sm:h-13 px-4 sm:px-6 rounded-xl font-semibold text-sm sm:text-base flex items-center gap-2 transition-all shrink-0 active:scale-[0.98] ${activeFilterCount > 0
              ? 'bg-primary-600 dark:bg-primary-500 text-white dark:text-surface-950 shadow-md'
              : 'bg-white dark:bg-surface-900 text-surface-800 dark:text-surface-100 border border-surface-200 dark:border-surface-800 hover:bg-surface-100 dark:hover:bg-surface-800'
              }`}
          >
            <SlidersHorizontal className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>{lang === 'ar' ? 'تصفية' : 'Filter'}</span>
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-white/25 dark:bg-black/25 text-[11px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Full-Width Stretched Menu Grid */}
        {productsLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-3.5 gap-y-6 sm:gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="bg-white dark:bg-surface-900 rounded-2xl overflow-hidden shadow-sm flex flex-col">
                <div className="w-full aspect-[4/3] bg-surface-200 dark:bg-surface-800 animate-pulse" />
                <div className="p-4 sm:p-5 space-y-3">
                  <div className="h-5 w-3/4 bg-surface-200 dark:bg-surface-800 rounded animate-pulse" />
                  <div className="h-4 w-full bg-surface-200 dark:bg-surface-800 rounded animate-pulse" />
                  <div className="h-6 w-1/3 bg-surface-200 dark:bg-surface-800 rounded animate-pulse mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleSections.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-surface-900 rounded-2xl">
            <MessageSquare className="w-12 h-12 text-surface-300 dark:text-surface-700 mx-auto mb-4" />
            <h3 className="text-lg sm:text-xl font-bold text-surface-900 dark:text-white mb-2">
              {lang === 'ar' ? 'لا توجد أصناف مطابقة' : 'No menu items found'}
            </h3>
            <p className="text-surface-500 dark:text-surface-400 text-sm mb-5">
              {lang === 'ar' ? 'جرب تعديل البحث أو إزالة الفلاتر' : 'Try adjusting your search or clearing active filters.'}
            </p>
            {(activeFilterCount > 0 || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  resetFilters();
                  setSearchQuery('');
                }}
                className="btn-primary mx-auto text-sm px-5 py-2.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{lang === 'ar' ? 'إعادة ضبط' : 'Reset All'}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-12 sm:space-y-14">
            {visibleSections.map((section) => (
              <section key={section.id}>
                <div className="flex items-baseline gap-3 mb-5">
                  <h2 className="text-2xl sm:text-3xl font-bold text-surface-900 dark:text-surface-50">
                    {section.title}
                  </h2>
                  <span className="text-xs font-semibold text-primary-600 dark:text-accent-saffron">
                    ({section.items.length})
                  </span>
                </div>

                <motion.div
                  layout
                  className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-3.5 gap-y-6 sm:gap-x-6 sm:gap-y-10"
                >
                  <AnimatePresence mode="popLayout">
                    {section.items.map((product) => (
                      <motion.article
                        layout
                        key={product.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ duration: 0.22 }}
                        onClick={() => setActiveModalProduct(product)}
                        className="group flex flex-col cursor-pointer"
                      >
                        {/* Clean Unobstructed Image */}
                        <div className="w-full aspect-[4/3] rounded-2xl bg-surface-200 dark:bg-surface-800 overflow-hidden mb-3">
                          <img
                            src={optimizeImageUrl(product.imageUrl, { width: 640 }) || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=800'}
                            alt={getLocalizedText(product.name, lang)}
                            loading="lazy"
                            decoding="async"
                            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${!product.isAvailable ? 'opacity-60 grayscale-[30%]' : ''
                              }`}
                          />
                        </div>

                        {/* Flat Content & Badges Below Image */}
                        <div className="flex flex-col flex-1">
                          {!product.isAvailable && (
                            <div className="mb-2">
                              <span className="px-2.5 py-0.5 rounded-full bg-red-600/15 text-red-600 dark:text-red-400 text-[10px] font-bold uppercase tracking-wider">
                                {lang === 'ar' ? 'نفذت الكمية' : 'Sold Out'}
                              </span>
                            </div>
                          )}
                          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-2 mb-1">
                            <h3 className="text-sm sm:text-base font-bold text-surface-900 dark:text-surface-50 leading-snug group-hover:text-primary-600 dark:group-hover:text-accent-saffron transition-colors">
                              {getLocalizedText(product.name, lang)}
                            </h3>
                            <span className="text-xs sm:text-base font-bold text-primary-700 dark:text-accent-saffron whitespace-nowrap shrink-0">
                              {formatPrice(product.price)}
                            </span>
                          </div>

                          <p className="text-xs sm:text-sm text-surface-600 dark:text-surface-400 leading-relaxed line-clamp-2 mb-2.5">
                            {getLocalizedText(product.description, lang) || (lang === 'ar' ? 'محضر طازجاً يومياً في مطبخنا.' : 'Prepared fresh daily in our kitchen.')}
                          </p>

                          {(product.servingSize || product.prepTime || product.allergens) && (
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-surface-500 dark:text-surface-400 mb-3">
                              {product.servingSize && (
                                <span className="inline-flex items-center gap-1">
                                  <Scale className="w-3 h-3 text-primary-600 dark:text-accent-saffron shrink-0" />
                                  {product.servingSize}
                                </span>
                              )}
                              {product.prepTime && (
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-primary-600 dark:text-accent-saffron shrink-0" />
                                  {product.prepTime}
                                </span>
                              )}
                              {product.allergens && (
                                <span className="inline-flex items-center gap-1">
                                  <AlertCircle className="w-3 h-3 text-primary-600 dark:text-accent-saffron shrink-0" />
                                  {product.allergens}
                                </span>
                              )}
                            </div>
                          )}

                          {product.isAvailable && (
                            <div className="mt-auto pt-1">
                              <a
                                href={`https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
                                  lang === 'ar'
                                    ? `مرحباً، أود طلب: ${getLocalizedText(product.name, lang)}`
                                    : `Hello, I'd like to order: ${getLocalizedText(product.name, lang)}`
                                )}`}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-700 dark:text-accent-saffron hover:underline"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                                <span>{lang === 'ar' ? 'اطلب عبر واتساب' : 'Order on WhatsApp'}</span>
                              </a>
                            </div>
                          )}
                        </div>
                      </motion.article>
                    ))}
                  </AnimatePresence>
                </motion.div>
              </section>
            ))}

            {/* Automated Infinite Scroll Sentinel */}
            {hasMore && (
              <div ref={loadMoreRef} className="flex items-center justify-center py-8 gap-2 text-xs sm:text-sm text-surface-500 dark:text-surface-400">
                <div className="w-5 h-5 border-2 border-primary-600 dark:border-accent-saffron border-t-transparent rounded-full animate-spin" />
                <span>{lang === 'ar' ? 'جاري تحميل المزيد...' : 'Loading more items...'}</span>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Draggable Bottom Sheet Filter Modal */}
      <AnimatePresence>
        {isFilterOpen && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFilterOpen(false)}
              className="fixed inset-0 bg-surface-950/60 backdrop-blur-sm"
            />

            {/* Draggable Bottom Sheet */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.45 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 110 || info.velocity.y > 450) {
                  setIsFilterOpen(false);
                }
              }}
              className="relative z-10 w-full max-w-2xl bg-white dark:bg-surface-900 rounded-t-3xl shadow-2xl max-h-[85vh] flex flex-col overflow-hidden"
            >
              {/* Drag Handle */}
              <div className="pt-3 pb-2 flex justify-center cursor-grab active:cursor-grabbing shrink-0">
                <div className="w-12 h-1.5 rounded-full bg-surface-300 dark:bg-surface-700" />
              </div>

              {/* Sheet Header */}
              <div className="px-5 sm:px-6 pb-4 shrink-0">
                <h2 className="text-lg sm:text-xl font-bold text-surface-900 dark:text-surface-50">
                  {lang === 'ar' ? 'تصفية القائمة' : 'Filter & Sort'}
                </h2>
              </div>

              {/* Scrollable Filter Options */}
              <div className="px-5 sm:px-6 pb-6 overflow-y-auto space-y-6">
                {/* Categories */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-surface-500 dark:text-surface-400 mb-3">
                    {lang === 'ar' ? 'الأقسام' : 'Category'}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(null)}
                      className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${selectedCategory === null
                        ? 'bg-primary-600 dark:bg-primary-500 text-white dark:text-surface-950'
                        : 'bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-200'
                        }`}
                    >
                      {lang === 'ar' ? 'الكل' : 'All'}
                    </button>
                    {!categoriesLoading &&
                      categories?.map((cat) => (
                        <button
                          type="button"
                          key={cat.id}
                          onClick={() => setSelectedCategory(cat.id)}
                          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${selectedCategory === cat.id
                            ? 'bg-primary-600 dark:bg-primary-500 text-white dark:text-surface-950'
                            : 'bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-200'
                            }`}
                        >
                          {cat.name}
                        </button>
                      ))}
                  </div>
                </div>

                {/* Availability */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-surface-500 dark:text-surface-400 mb-3">
                    {lang === 'ar' ? 'التوفر' : 'Availability'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setOnlyAvailable((v) => !v)}
                    className={`w-full sm:w-auto px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-between gap-4 transition-colors ${
                      onlyAvailable
                        ? 'bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-accent-saffron ring-1 ring-primary-500'
                        : 'bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-200'
                    }`}
                  >
                    <span>{lang === 'ar' ? 'المتوفر فقط' : 'Available Only'}</span>
                    {onlyAvailable && <Check className="w-4 h-4" />}
                  </button>
                </div>

                {/* Sort By */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-surface-500 dark:text-surface-400 mb-3">
                    {lang === 'ar' ? 'الترتيب' : 'Sort By'}
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { id: 'default', label: lang === 'ar' ? 'الافتراضي' : 'Default' },
                      { id: 'price-asc', label: lang === 'ar' ? 'السعر: الأقل أولاً' : 'Price: Low to High' },
                      { id: 'price-desc', label: lang === 'ar' ? 'السعر: الأعلى أولاً' : 'Price: High to Low' },
                      { id: 'name-asc', label: lang === 'ar' ? 'الاسم: أ - ي' : 'Name: A to Z' },
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSortBy(s.id)}
                        className={`px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold text-start transition-colors ${sortBy === s.id
                          ? 'bg-primary-600 dark:bg-primary-500 text-white dark:text-surface-950'
                          : 'bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-200'
                          }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sticky Sheet Footer */}
              <div className="px-5 sm:px-6 py-4 bg-surface-50 dark:bg-surface-950/60 flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="btn-secondary px-5 py-3 text-sm"
                >
                  {lang === 'ar' ? 'مسح' : 'Reset'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsFilterOpen(false)}
                  className="btn-primary flex-1 py-3 text-sm"
                >
                  {lang === 'ar'
                    ? `عرض النتائج (${filteredProducts.length})`
                    : `Show ${filteredProducts.length} Items`}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ProductDetailModal
        product={activeModalProduct}
        categoryName={activeModalProduct ? getCategoryName(activeModalProduct.categoryId) : ''}
        isOpen={Boolean(activeModalProduct)}
        onClose={() => setActiveModalProduct(null)}
      />

      <footer className="py-7 px-4 sm:px-8 lg:px-12 bg-surface-100 dark:bg-surface-950 text-surface-900 dark:text-surface-100 transition-colors duration-300">
        <div className="w-full flex flex-col sm:flex-row justify-between items-center gap-3 text-center sm:text-start">
          <div className="flex items-center gap-2.5">
            <img src="/logo-round.png" alt="Burj Al Khaleej" className="w-7 h-7 rounded-full object-cover" />
            <span className="text-sm font-bold tracking-tight">Burj Al Khaleej</span>
          </div>
          <div className="flex items-center gap-5 text-xs text-surface-500">
            <span>&copy; {new Date().getFullYear()} Burj Al Khaleej</span>
            <Link to="/login" className="hover:text-primary-600 dark:hover:text-accent-saffron font-medium transition-colors">
              {lang === 'ar' ? 'بوابة الموظفين' : 'Staff Portal'}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Menu;
