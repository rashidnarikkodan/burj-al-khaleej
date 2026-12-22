import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Package, Grid, LogOut, ChevronLeft, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import ThemeToggle from '../components/ui/ThemeToggle';
import LanguageToggle from '../components/ui/LanguageToggle';
import { useLanguage } from '../context/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Toast from '../components/ui/Toast';

import ProductManager from '../features/products/components/ProductManager';
import CategoryManager from '../features/categories/components/CategoryManager';
import StoreManager from '../features/locations/components/StoreManager';

const Admin = () => {
  const { logout } = useAuth();
  const { lang } = useLanguage();
  const [activeTab, setActiveTab] = useState('products');

  const [confirmData, setConfirmData] = useState({ isOpen: false, title: '', message: '', onConfirm: () => { } });
  const [toastData, setToastData] = useState({ isOpen: false, message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToastData({ isOpen: true, message, type });
  };

  const showConfirm = (title, message, onConfirm) => {
    setConfirmData({ isOpen: true, title, message, onConfirm });
  };

  const tabs = [
    { id: 'products', label: lang === 'ar' ? 'المنتجات' : 'Products', icon: Package },
    { id: 'categories', label: lang === 'ar' ? 'الفئات' : 'Categories', icon: Grid },
    { id: 'stores', label: lang === 'ar' ? 'الفروع' : 'Stores', icon: MapPin },
  ];

  return (
    <div className={`min-h-screen bg-surface-50 dark:bg-surface-950 flex flex-col lg:flex-row transition-colors duration-300 ${lang === 'ar' ? 'font-arabic' : ''}`}>
      {/* Mobile Top Header (like user Navbar) */}
      <header className="lg:hidden sticky top-0 z-40 w-full bg-surface-50/85 dark:bg-surface-950/85 backdrop-blur-md">
        <div className="w-full px-4 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src="/logo-round.png"
              alt="Burj Al Khaleej"
              className="w-9 h-9 rounded-full object-cover"
            />
            <span className="text-sm font-semibold tracking-tight font-heading text-surface-900 dark:text-surface-50">
              {lang === 'ar' ? 'برج الخليج' : 'Burj Al Khaleej'}
            </span>
          </Link>

          <div className="flex items-center gap-1 text-surface-900 dark:text-surface-50 shrink-0">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex w-60 bg-surface-100/70 dark:bg-surface-900/60 flex-col fixed inset-y-0 ${lang === 'ar' ? 'right-0' : 'left-0'} z-40`}>
        <div className="px-5 pt-6 pb-4">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-surface-500 hover:text-primary-600 dark:hover:text-accent-saffron transition-colors mb-5">
            <ChevronLeft className={`w-3.5 h-3.5 ${lang === 'ar' ? 'rotate-180' : ''}`} />
            <span>{lang === 'ar' ? 'العودة للرئيسية' : 'Back to Site'}</span>
          </Link>

          <div className="flex items-center gap-3">
            <img src="/logo-round.png" alt="Burj Al Khaleej" className="w-9 h-9 rounded-full object-cover" />
            <div>
              <h2 className="text-sm font-bold text-surface-900 dark:text-surface-50 font-heading leading-tight">
                {lang === 'ar' ? 'برج الخليج' : 'Burj Al Khaleej'}
              </h2>
              <span className="text-[11px] font-medium text-primary-600 dark:text-accent-saffron">
                {lang === 'ar' ? 'لوحة الإدارة' : 'Admin Portal'}
              </span>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${isActive
                  ? 'bg-primary-600 dark:bg-primary-500 text-white dark:text-surface-950 font-semibold'
                  : 'text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800/70 hover:text-surface-900 dark:hover:text-white'
                  }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 space-y-2">
          <div className="flex items-center justify-between px-2 py-1 text-surface-700 dark:text-surface-200">
            <LanguageToggle />
            <ThemeToggle />
          </div>

          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>{lang === 'ar' ? 'تسجيل الخروج' : 'Logout'}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className={`flex-1 px-4 sm:px-8 lg:px-10 pt-6 pb-24 lg:py-8 ${lang === 'ar' ? 'lg:mr-60' : 'lg:ml-60'}`}>
        <AnimatePresence mode="wait">
          {activeTab === 'products' ? (
            <motion.div key="products" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
              <ProductManager lang={lang} showToast={showToast} showConfirm={showConfirm} />
            </motion.div>
          ) : activeTab === 'categories' ? (
            <motion.div key="categories" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
              <CategoryManager lang={lang} showToast={showToast} showConfirm={showConfirm} />
            </motion.div>
          ) : (
            <motion.div key="stores" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
              <StoreManager lang={lang} showToast={showToast} showConfirm={showConfirm} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Navbar — 4 items only (Products, Categories, Stores, Logout) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-50/95 dark:bg-surface-950/95 backdrop-blur-md border-t border-surface-200 dark:border-surface-800 px-2 py-2 grid grid-cols-4 gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[11px] font-semibold transition-colors ${isActive
                ? 'text-primary-600 dark:text-accent-saffron'
                : 'text-surface-500 dark:text-surface-400'
                }`}
            >
              <Icon className="w-5 h-5" />
              <span>{tab.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={logout}
          className="flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[11px] font-semibold text-red-600 dark:text-red-400"
        >
          <LogOut className="w-5 h-5" />
          <span>{lang === 'ar' ? 'خروج' : 'Logout'}</span>
        </button>
      </nav>

      <ConfirmDialog
        isOpen={confirmData.isOpen}
        onClose={() => setConfirmData((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmData.onConfirm}
        title={confirmData.title}
        message={confirmData.message}
      />
      <Toast
        isOpen={toastData.isOpen}
        message={toastData.message}
        type={toastData.type}
        onClose={() => setToastData((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};

export default Admin;
