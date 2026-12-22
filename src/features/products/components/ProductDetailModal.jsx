import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../../../context/LanguageContext';
import { getWhatsAppOrderUrl } from '../../../config/constants';
import { optimizeImageUrl } from '../../../lib/cloudinary';
import { getLocalizedText } from '../../../lib/i18n';
import { CheckCircle2, XCircle, MessageSquare, Clock, Scale, AlertCircle } from 'lucide-react';

const ProductDetailModal = ({ product, categoryName, isOpen, onClose }) => {
  const { lang, formatPrice, region } = useLanguage();

  useEffect(() => {
    if (!isOpen || !product) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, product]);

  const productName = getLocalizedText(product?.name, lang);
  const productDescription = getLocalizedText(product?.description, lang);

  const orderMsg = product
    ? lang === 'ar'
      ? `مرحباً، أود طلب: ${productName}`
      : `Hello, I'd like to order: ${productName}`
    : '';

  const whatsappUrl = getWhatsAppOrderUrl(region, orderMsg);

  return (
    <AnimatePresence>
      {isOpen && product && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-surface-950/65 backdrop-blur-sm"
          />

          {/* Draggable Bottom Sheet (slides from bottom to top) */}
          <motion.div
            initial={{ y: '100%', opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.9 }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.45 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 450) {
                onClose();
              }
            }}
            className="relative z-10 bg-white dark:bg-surface-900 w-full sm:max-w-lg max-h-[90vh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Draggable Handle */}
            <div className="pt-3 pb-3 flex justify-center cursor-grab active:cursor-grabbing shrink-0 bg-white dark:bg-surface-900">
              <div className="w-12 h-1.5 rounded-full bg-surface-300 dark:bg-surface-700" />
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto px-5 sm:px-7 pb-6 space-y-5">
              {/* Clean Image */}
              <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden bg-surface-200 dark:bg-surface-800">
                <img
                  src={optimizeImageUrl(product.imageUrl, { width: 1000 }) || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=800'}
                  alt={productName}
                  decoding="async"
                  className={`w-full h-full object-cover ${!product.isAvailable ? 'opacity-60 grayscale-[30%]' : ''}`}
                />
              </div>

              {/* Badges & Title */}
              <div>
                {categoryName && (
                  <div className="mb-2.5">
                    <span className="inline-block px-3 py-1 bg-primary-500/10 text-primary-700 dark:text-accent-saffron rounded-full text-xs font-bold uppercase tracking-wider">
                      {categoryName}
                    </span>
                  </div>
                )}

                <h2 className="text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white leading-tight break-words">
                  {productName}
                </h2>

                {productDescription && (
                  <p className="text-surface-600 dark:text-surface-300 text-sm sm:text-base leading-relaxed mt-2.5 break-words">
                    {productDescription}
                  </p>
                )}

                {(product.servingSize || product.prepTime || product.allergens) && (
                  <div className="mt-4 pt-4 border-t border-surface-200 dark:border-surface-800 space-y-2 text-xs sm:text-sm text-surface-600 dark:text-surface-300">
                    {product.servingSize && (
                      <div className="flex items-center gap-2">
                        <Scale className="w-4 h-4 text-primary-600 dark:text-accent-saffron shrink-0" />
                        <span className="font-semibold">{lang === 'ar' ? 'الحجم:' : 'Serving:'}</span>
                        <span>{product.servingSize}</span>
                      </div>
                    )}
                    {product.prepTime && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-primary-600 dark:text-accent-saffron shrink-0" />
                        <span className="font-semibold">{lang === 'ar' ? 'التحضير:' : 'Prep:'}</span>
                        <span>{product.prepTime}</span>
                      </div>
                    )}
                    {product.allergens && (
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-primary-600 dark:text-accent-saffron shrink-0" />
                        <span className="font-semibold">{lang === 'ar' ? 'مسببات الحساسية:' : 'Allergens:'}</span>
                        <span>{product.allergens}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Price & Availability */}
              <div className="flex items-center justify-between border-t border-b border-surface-200 dark:border-surface-800 py-4">
                <div>
                  <span className="text-xs text-surface-400 font-bold uppercase tracking-wider block">
                    {lang === 'ar' ? 'السعر' : 'Price'}
                  </span>
                  <span className="text-2xl font-bold text-primary-700 dark:text-accent-saffron">
                    {formatPrice(product.price)}
                  </span>
                </div>
                <div>
                  {product.isAvailable ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full">
                      <CheckCircle2 className="w-4 h-4" />
                      {lang === 'ar' ? 'متوفر' : 'Available'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 dark:text-red-400 bg-red-500/10 px-3 py-1.5 rounded-full">
                      <XCircle className="w-4 h-4" />
                      {lang === 'ar' ? 'غير متوفر' : 'Sold Out'}
                    </span>
                  )}
                </div>
              </div>

              {product.isAvailable && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary w-full py-3.5 text-base flex items-center justify-center gap-2.5"
                >
                  <MessageSquare className="w-5 h-5" />
                  <span>{lang === 'ar' ? 'اطلب عبر واتساب' : 'Order via WhatsApp'}</span>
                </a>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ProductDetailModal;
