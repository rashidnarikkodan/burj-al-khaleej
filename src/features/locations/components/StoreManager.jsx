import React, { useState } from 'react';
import { MapPin, Plus, Edit2, Trash2, Loader2 } from 'lucide-react';
import { useLocations, useDeleteLocation } from '../hooks';
import StoreModal from './StoreModal';

const StoreManager = ({ lang, showToast, showConfirm }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStore, setEditingStore] = useState(null);
  const { data: stores, isLoading } = useLocations();
  const delMutation = useDeleteLocation();

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-row items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-bold text-surface-900 dark:text-surface-50 truncate">
            {lang === 'ar' ? 'الفروع' : 'Stores'}
          </h1>
          <p className="text-xs sm:text-sm text-surface-500 dark:text-surface-400 mt-0.5 truncate">
            {lang === 'ar' ? 'إدارة فروع المخبز ومعلومات التواصل' : 'Manage bakery outlets and contact details'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingStore(null);
            setIsModalOpen(true);
          }}
          className="btn-primary shrink-0 text-xs sm:text-sm py-2 px-3.5 sm:py-2.5 sm:px-5"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة فرع' : 'Add Store'}</span>
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-40">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600 dark:text-accent-saffron" />
        </div>
      ) : stores?.length === 0 ? (
        <div className="text-center py-16">
          <MapPin className="w-12 h-12 text-surface-300 dark:text-surface-700 mx-auto mb-3" />
          <p className="text-surface-500 text-sm font-medium">{lang === 'ar' ? 'لا يوجد فروع' : 'No stores found'}</p>
        </div>
      ) : (
        <div className="divide-y divide-surface-200 dark:divide-surface-800/70">
          {stores?.map((store) => (
            <div
              key={store.id}
              className="py-3.5 sm:py-4 flex items-center justify-between gap-4 hover:bg-surface-100/50 dark:hover:bg-surface-900/40 px-2 -mx-2 rounded-xl transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-primary-500/10 flex items-center justify-center text-primary-600 dark:text-accent-saffron shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-surface-900 dark:text-surface-50 text-sm sm:text-base truncate">{store.name}</h3>
                  <p className="text-xs text-surface-500 dark:text-surface-400 truncate mt-0.5">
                    {store.region} · {store.phone}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingStore(store);
                    setIsModalOpen(true);
                  }}
                  className="p-2 rounded-lg text-surface-400 hover:text-primary-600 dark:hover:text-accent-saffron hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
                  aria-label="Edit store"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    showConfirm(
                      lang === 'ar' ? 'حذف الفرع؟' : 'Delete Store?',
                      lang === 'ar'
                        ? `هل أنت متأكد من حذف فرع "${store.name}"؟`
                        : `Are you sure you want to delete "${store.name}"?`,
                      () => {
                        delMutation.mutate(store.id, {
                          onSuccess: () => showToast(lang === 'ar' ? 'تم حذف الفرع' : 'Store deleted'),
                          onError: () => showToast(lang === 'ar' ? 'خطأ في حذف الفرع' : 'Error deleting store', 'error')
                        });
                      }
                    );
                  }}
                  disabled={delMutation.isPending}
                  className="p-2 rounded-lg text-surface-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                  aria-label="Delete store"
                >
                  {delMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <StoreModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          store={editingStore}
          lang={lang}
          showToast={showToast}
        />
      )}
    </div>
  );
};

export default StoreManager;
