import React, { useState } from 'react';
import { Grid, Plus, Edit2, Trash2, Loader2 } from 'lucide-react';
import { useCategories, useDeleteCategory } from '../hooks';
import { optimizeImageUrl, deleteFromCloudinary } from '../../../lib/cloudinary';
import CategoryModal from './CategoryModal';

const CategoryManager = ({ lang, showToast, showConfirm }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const { data: categories, isLoading } = useCategories();
  const delMutation = useDeleteCategory();

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-row items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-bold text-surface-900 dark:text-surface-50 truncate">
            {lang === 'ar' ? 'الفئات' : 'Categories'}
          </h1>
          <p className="text-xs sm:text-sm text-surface-500 dark:text-surface-400 mt-0.5 truncate">
            {lang === 'ar' ? 'تنظيم أصناف القائمة حسب الفئة' : 'Organize your menu items by category'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingCategory(null);
            setIsModalOpen(true);
          }}
          className="btn-primary shrink-0 text-xs sm:text-sm py-2 px-3.5 sm:py-2.5 sm:px-5"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة فئة' : 'Add Category'}</span>
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-40">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600 dark:text-accent-saffron" />
        </div>
      ) : categories?.length === 0 ? (
        <div className="text-center py-16">
          <Grid className="w-12 h-12 text-surface-300 dark:text-surface-700 mx-auto mb-3" />
          <p className="text-surface-500 text-sm font-medium">{lang === 'ar' ? 'لا توجد فئات' : 'No categories found'}</p>
        </div>
      ) : (
        <div className="divide-y divide-surface-200 dark:divide-surface-800/70">
          {categories?.map((cat) => (
            <div
              key={cat.id}
              className="py-3.5 sm:py-4 flex items-center justify-between gap-4 hover:bg-surface-100/50 dark:hover:bg-surface-900/40 px-2 -mx-2 rounded-xl transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-surface-200 dark:bg-surface-800 shrink-0">
                  {cat.imageUrl ? (
                    <img src={optimizeImageUrl(cat.imageUrl, { width: 200 })} alt={cat.name} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-primary-500/10 flex items-center justify-center text-primary-600 dark:text-accent-saffron font-bold uppercase">
                      {cat.name.charAt(0)}
                    </div>
                  )}
                </div>
                <h3 className="font-semibold text-surface-900 dark:text-surface-50 text-sm sm:text-base truncate">{cat.name}</h3>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingCategory(cat);
                    setIsModalOpen(true);
                  }}
                  className="p-2 rounded-lg text-surface-400 hover:text-primary-600 dark:hover:text-accent-saffron hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
                  aria-label="Edit category"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    showConfirm(
                      lang === 'ar' ? 'حذف الفئة؟' : 'Delete Category?',
                      lang === 'ar'
                        ? `هل أنت متأكد من حذف فئة "${cat.name}"؟`
                        : `Are you sure you want to delete "${cat.name}"?`,
                      () => {
                        delMutation.mutate(cat.id, {
                          onSuccess: () => {
                            if (cat.imageUrl) {
                              deleteFromCloudinary({
                                imageUrl: cat.imageUrl,
                                publicId: cat.imagePublicId,
                                deleteToken: cat.imageDeleteToken,
                              });
                            }
                            showToast(lang === 'ar' ? 'تم حذف الفئة' : 'Category deleted');
                          },
                          onError: () => showToast(lang === 'ar' ? 'خطأ في حذف الفئة' : 'Failed to delete category', 'error')
                        });
                      }
                    );
                  }}
                  disabled={delMutation.isPending}
                  className="p-2 rounded-lg text-surface-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                  aria-label="Delete category"
                >
                  {delMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <CategoryModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingCategory(null);
          }}
          category={editingCategory}
          lang={lang}
          showToast={showToast}
        />
      )}
    </div>
  );
};

export default CategoryManager;
