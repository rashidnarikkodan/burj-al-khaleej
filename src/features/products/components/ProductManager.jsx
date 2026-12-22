import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Plus, Edit2, Trash2, CheckCircle2, XCircle, Loader2, Search, SlidersHorizontal, X } from 'lucide-react';
import { useProducts, useDeleteProduct, useToggleAvailability } from '../hooks';
import { useCategories } from '../../categories/hooks';
import { useLanguage } from '../../../context/LanguageContext';
import { optimizeImageUrl, deleteFromCloudinary } from '../../../lib/cloudinary';
import { getLocalizedText } from '../../../lib/i18n';
import ProductModal from './ProductModal';

const ToggleBtn = ({ product, lang }) => {
  const toggle = useToggleAvailability();
  return (
    <button
      type="button"
      onClick={() => toggle.mutate({ id: product.id, currentStatus: product.isAvailable })}
      disabled={toggle.isPending}
      className={`px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${product.isAvailable
        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20'
        : 'bg-red-500/10 text-red-700 dark:text-red-400 hover:bg-red-500/20'
        }`}
    >
      {toggle.isPending ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : product.isAvailable ? (
        <CheckCircle2 className="w-3.5 h-3.5" />
      ) : (
        <XCircle className="w-3.5 h-3.5" />
      )}
      <span>{product.isAvailable ? (lang === 'ar' ? 'متوفر' : 'Available') : (lang === 'ar' ? 'نفذت' : 'Sold Out')}</span>
    </button>
  );
};

const DeleteBtn = ({ product, showConfirm, showToast, lang }) => {
  const del = useDeleteProduct();
  const productName = getLocalizedText(product.name, lang);
  return (
    <button
      type="button"
      onClick={() => {
        showConfirm(
          lang === 'ar' ? 'حذف المنتج؟' : 'Delete Product?',
          lang === 'ar' ? `هل أنت متأكد من حذف "${productName}"؟` : `Are you sure you want to delete "${productName}"?`,
          () => {
            del.mutate(product.id, {
              onSuccess: () => {
                if (product.imageUrl) {
                  deleteFromCloudinary({
                    imageUrl: product.imageUrl,
                    publicId: product.imagePublicId,
                    deleteToken: product.imageDeleteToken,
                  });
                }
                showToast(lang === 'ar' ? 'تم حذف المنتج' : 'Product deleted successfully');
              },
              onError: () => showToast(lang === 'ar' ? 'فشل حذف المنتج' : 'Failed to delete product', 'error')
            });
          }
        );
      }}
      disabled={del.isPending}
      className="p-2 rounded-lg text-surface-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
      aria-label="Delete product"
    >
      {del.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
    </button>
  );
};

const ProductManager = ({ lang, showToast, showConfirm }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const { data: products, isLoading } = useProducts(selectedCategoryId);
  const { data: categories } = useCategories();
  const { formatPrice } = useLanguage();

  useEffect(() => {
    if (!isFilterOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFilterOpen]);

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    let list = [...products];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((p) => {
        const nEn = getLocalizedText(p.name, 'en').toLowerCase();
        const nAr = getLocalizedText(p.name, 'ar').toLowerCase();
        const dEn = getLocalizedText(p.description, 'en').toLowerCase();
        const dAr = getLocalizedText(p.description, 'ar').toLowerCase();
        return nEn.includes(q) || nAr.includes(q) || dEn.includes(q) || dAr.includes(q);
      });
    }

    if (statusFilter === 'available') list = list.filter((p) => p.isAvailable);
    else if (statusFilter === 'soldout') list = list.filter((p) => !p.isAvailable);

    list.sort((a, b) => {
      switch (sortBy) {
        case 'name-asc':
          return getLocalizedText(a.name, lang).localeCompare(getLocalizedText(b.name, lang));
        case 'name-desc':
          return getLocalizedText(b.name, lang).localeCompare(getLocalizedText(a.name, lang));
        case 'price-low':
          return (parseFloat(a.price) || 0) - (parseFloat(b.price) || 0);
        case 'price-high':
          return (parseFloat(b.price) || 0) - (parseFloat(a.price) || 0);
        default:
          return 0;
      }
    });

    return list;
  }, [products, searchQuery, statusFilter, sortBy, lang]);

  const activeFilterCount =
    (selectedCategoryId !== null ? 1 : 0) +
    (statusFilter !== 'all' ? 1 : 0) +
    (sortBy !== 'newest' ? 1 : 0);

  const resetFilters = () => {
    setSelectedCategoryId(null);
    setStatusFilter('all');
    setSortBy('newest');
  };

  return (
    <div className="w-full space-y-6">
      {/* Header Row */}
      <div className="flex flex-row items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-bold text-surface-900 dark:text-surface-50 truncate">
            {lang === 'ar' ? 'المنتجات' : 'Products'}
          </h1>
          <p className="text-xs sm:text-sm text-surface-500 dark:text-surface-400 mt-0.5 truncate">
            {lang === 'ar'
              ? `عرض ${filteredProducts.length} من ${products?.length || 0} صنف`
              : `${filteredProducts.length} of ${products?.length || 0} items`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingProduct(null);
            setIsModalOpen(true);
          }}
          className="btn-primary shrink-0 text-xs sm:text-sm py-2 px-3.5 sm:py-2.5 sm:px-5"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة منتج' : 'Add Product'}</span>
        </button>
      </div>

      {/* Search + Filter Button */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className={`absolute ${lang === 'ar' ? 'right-3.5' : 'left-3.5'} top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={lang === 'ar' ? 'ابحث باسم المنتج...' : 'Search products...'}
            className="input-field input-with-icon-left py-2.5 text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className={`absolute ${lang === 'ar' ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-700 dark:hover:text-surface-200`}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsFilterOpen(true)}
          className={`h-[42px] px-4 sm:px-5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors shrink-0 ${activeFilterCount > 0
            ? 'bg-primary-600 dark:bg-primary-500 text-white dark:text-surface-950'
            : 'bg-white dark:bg-surface-900 text-surface-800 dark:text-surface-100 border border-surface-200 dark:border-surface-800 hover:bg-surface-100 dark:hover:bg-surface-800'
            }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>{lang === 'ar' ? 'تصفية' : 'Filter'}</span>
          {activeFilterCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-white/25 dark:bg-black/25 text-[11px] font-bold flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Flat Product Rows */}
      {isLoading ? (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600 dark:text-accent-saffron" />
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-12 h-12 text-surface-300 dark:text-surface-700 mx-auto mb-3" />
          <p className="text-surface-500 text-sm font-medium mb-3">
            {lang === 'ar' ? 'لم يتم العثور على منتجات مطابقة' : 'No matching products found.'}
          </p>
          {(activeFilterCount > 0 || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                resetFilters();
                setSearchQuery('');
              }}
              className="text-xs font-semibold text-primary-600 dark:text-accent-saffron hover:underline"
            >
              {lang === 'ar' ? 'إلغاء التصفية' : 'Clear filters'}
            </button>
          )}
        </div>
      ) : (
        <div className="divide-y divide-surface-200 dark:divide-surface-800/70">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6 hover:bg-surface-100/50 dark:hover:bg-surface-900/40 px-2 -mx-2 rounded-xl transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                <img
                  src={optimizeImageUrl(product.imageUrl, { width: 200 }) || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=400'}
                  alt={getLocalizedText(product.name, lang)}
                  loading="lazy"
                  decoding="async"
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover shrink-0 bg-surface-200 dark:bg-surface-800"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-surface-900 dark:text-surface-50 text-sm sm:text-base truncate">
                      {getLocalizedText(product.name, lang)}
                    </h3>
                  </div>
                  <p className="text-xs text-surface-500 dark:text-surface-400 truncate mt-0.5">
                    {categories?.find((c) => c.id === product.categoryId)?.name || (lang === 'ar' ? 'بدون فئة' : 'Uncategorized')}
                    {' · '}
                    <span className="font-semibold text-primary-700 dark:text-accent-saffron">{formatPrice(product.price)}</span>
                    {product.servingSize ? ` · ${product.servingSize}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                <ToggleBtn product={product} lang={lang} />
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(product);
                      setIsModalOpen(true);
                    }}
                    className="p-2 rounded-lg text-surface-400 hover:text-primary-600 dark:hover:text-accent-saffron hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
                    aria-label="Edit product"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <DeleteBtn product={product} showConfirm={showConfirm} showToast={showToast} lang={lang} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Draggable Bottom-Up Filter Modal */}
      <AnimatePresence>
        {isFilterOpen && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFilterOpen(false)}
              className="fixed inset-0 bg-surface-950/60 backdrop-blur-sm"
            />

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

              <div className="px-5 sm:px-6 pb-4 shrink-0">
                <h2 className="text-lg sm:text-xl font-bold text-surface-900 dark:text-surface-50">
                  {lang === 'ar' ? 'تصفية المنتجات' : 'Filter & Sort'}
                </h2>
              </div>

              <div className="px-5 sm:px-6 pb-6 overflow-y-auto space-y-6">
                {/* Category */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-surface-500 dark:text-surface-400 mb-3">
                    {lang === 'ar' ? 'الفئة' : 'Category'}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCategoryId(null)}
                      className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${selectedCategoryId === null
                        ? 'bg-primary-600 dark:bg-primary-500 text-white dark:text-surface-950'
                        : 'bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-200'
                        }`}
                    >
                      {lang === 'ar' ? 'الكل' : 'All'}
                    </button>
                    {categories?.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategoryId(cat.id)}
                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${selectedCategoryId === cat.id
                          ? 'bg-primary-600 dark:bg-primary-500 text-white dark:text-surface-950'
                          : 'bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-200'
                          }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Availability Status */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-surface-500 dark:text-surface-400 mb-3">
                    {lang === 'ar' ? 'الحالة' : 'Availability'}
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'all', label: lang === 'ar' ? 'الكل' : 'All' },
                      { id: 'available', label: lang === 'ar' ? 'متوفر' : 'Available' },
                      { id: 'soldout', label: lang === 'ar' ? 'نفذت' : 'Sold Out' },
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setStatusFilter(st.id)}
                        className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${statusFilter === st.id
                          ? 'bg-primary-600 dark:bg-primary-500 text-white dark:text-surface-950'
                          : 'bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-200'
                          }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sort By */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-surface-500 dark:text-surface-400 mb-3">
                    {lang === 'ar' ? 'الترتيب' : 'Sort By'}
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'newest', label: lang === 'ar' ? 'الأحدث' : 'Newest' },
                      { id: 'name-asc', label: lang === 'ar' ? 'الاسم: أ - ي' : 'Name: A–Z' },
                      { id: 'name-desc', label: lang === 'ar' ? 'الاسم: ي - أ' : 'Name: Z–A' },
                      { id: 'price-low', label: lang === 'ar' ? 'السعر: الأقل' : 'Price: Low–High' },
                      { id: 'price-high', label: lang === 'ar' ? 'السعر: الأعلى' : 'Price: High–Low' },
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSortBy(s.id)}
                        className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-start transition-colors ${sortBy === s.id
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

              <div className="px-5 sm:px-6 py-4 bg-surface-50 dark:bg-surface-950/60 flex items-center gap-3 shrink-0">
                <button type="button" onClick={resetFilters} className="btn-secondary px-5 py-3 text-sm">
                  {lang === 'ar' ? 'مسح' : 'Reset'}
                </button>
                <button type="button" onClick={() => setIsFilterOpen(false)} className="btn-primary flex-1 py-3 text-sm">
                  {lang === 'ar' ? `عرض النتائج (${filteredProducts.length})` : `Show ${filteredProducts.length} Items`}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {isModalOpen && (
        <ProductModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          product={editingProduct}
          categories={categories}
          defaultCategoryId={selectedCategoryId}
          lang={lang}
          showToast={showToast}
        />
      )}
    </div>
  );
};

export default ProductManager;
