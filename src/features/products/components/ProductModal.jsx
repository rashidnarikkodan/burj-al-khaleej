import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, Loader2, Image as ImageIcon, X } from 'lucide-react';
import { useAddProduct, useUpdateProduct } from '../hooks';
import { uploadToCloudinary, deleteFromCloudinary, validateImageFile, optimizeImageUrl } from '../../../lib/cloudinary';
import { autoTranslateBilingual, toBilingualObject } from '../../../lib/i18n';

const ProductModal = ({ product, onClose, categories, defaultCategoryId, lang, showToast }) => {
  const isEditing = Boolean(product);
  const initialName = toBilingualObject(product?.name);
  const initialDesc = toBilingualObject(product?.description);

  // Add mode: single input (auto-translated on submit)
  const [singleName, setSingleName] = useState('');
  const [singleDescription, setSingleDescription] = useState('');

  // Edit mode: both EN & AR editable
  const [nameEn, setNameEn] = useState(initialName.en);
  const [nameAr, setNameAr] = useState(initialName.ar);
  const [descEn, setDescEn] = useState(initialDesc.en);
  const [descAr, setDescAr] = useState(initialDesc.ar);

  const [price, setPrice] = useState(product?.price || '');
  const [categoryId, setCategoryId] = useState(product?.categoryId || defaultCategoryId || '');
  const [servingSize, setServingSize] = useState(product?.servingSize || '');
  const [prepTime, setPrepTime] = useState(product?.prepTime || '');
  const [allergens, setAllergens] = useState(product?.allergens || '');
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(product?.imageUrl ? optimizeImageUrl(product.imageUrl, { width: 400 }) : '');
  const [isSaving, setIsSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const addMutation = useAddProduct();
  const updateMutation = useUpdateProduct();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      validateImageFile(file);
      setImageFile(file);
      setPreview(URL.createObjectURL(file));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setUploadProgress(0);
    try {
      let imageUrl = product?.imageUrl || '';
      let imagePublicId = product?.imagePublicId || '';
      let imageDeleteToken = product?.imageDeleteToken || '';

      if (imageFile) {
        const uploaded = await uploadToCloudinary(imageFile, {
          onProgress: (pct) => setUploadProgress(pct),
        });
        imageUrl = uploaded.url;
        imagePublicId = uploaded.publicId || '';
        imageDeleteToken = uploaded.deleteToken || '';
      }

      let nameObj;
      let descObj;

      if (isEditing) {
        nameObj = { en: nameEn.trim(), ar: nameAr.trim() };
        descObj = { en: descEn.trim(), ar: descAr.trim() };
      } else {
        const [translatedName, translatedDesc] = await Promise.all([
          autoTranslateBilingual(singleName),
          autoTranslateBilingual(singleDescription),
        ]);
        nameObj = translatedName;
        descObj = translatedDesc;
      }

      const data = {
        name: nameObj,
        description: descObj,
        price: parseFloat(price),
        categoryId,
        servingSize: servingSize.trim(),
        prepTime: prepTime.trim(),
        allergens: allergens.trim(),
        imageUrl,
        imagePublicId,
        imageDeleteToken,
        isAvailable: product ? product.isAvailable : true
      };

      if (isEditing) {
        await updateMutation.mutateAsync({ id: product.id, data });
        if (imageFile && product.imageUrl && product.imageUrl !== imageUrl) {
          deleteFromCloudinary({
            imageUrl: product.imageUrl,
            publicId: product.imagePublicId,
            deleteToken: product.imageDeleteToken,
          });
        }
        showToast(lang === 'ar' ? 'تم تحديث المنتج بنجاح' : 'Product updated successfully');
      } else {
        await addMutation.mutateAsync(data);
        showToast(lang === 'ar' ? 'تم إضافة المنتج وترجمته بنجاح' : 'Product added & translated successfully');
      }
      onClose();
    } catch (err) {
      console.error("Error saving product:", err);
      showToast(lang === 'ar' ? 'خطأ في حفظ المنتج' : 'Error saving product', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-surface-950/60 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white dark:bg-surface-900 w-full max-w-xl rounded-[32px] p-6 sm:p-8 shadow-2xl overflow-y-auto max-h-[90vh] border border-surface-100 dark:border-surface-800"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl sm:text-2xl font-bold text-surface-900 dark:text-white tracking-tight">
            {isEditing ? (lang === 'ar' ? 'تعديل المنتج' : 'Edit Product') : (lang === 'ar' ? 'إضافة منتج جديد' : 'Add New Product')}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-surface-100 dark:hover:bg-surface-800 rounded-xl transition-colors text-surface-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex flex-col items-center gap-4 p-4 sm:p-6 border-2 border-dashed border-surface-200 dark:border-white/10 rounded-2xl bg-surface-50 dark:bg-black/20">
            {preview ? (
              <img src={preview} alt="Preview" className="w-32 h-32 sm:w-40 sm:h-40 object-cover rounded-2xl shadow-lg" />
            ) : (
              <div className="w-32 h-32 sm:w-40 sm:h-40 bg-surface-200 dark:bg-white/5 rounded-2xl flex items-center justify-center">
                <ImageIcon className="w-10 h-10 sm:w-12 sm:h-12 text-surface-400 dark:text-surface-600" />
              </div>
            )}
            <label className="btn-secondary text-sm cursor-pointer py-2 px-4">
              <Upload className="w-4 h-4" />
              {lang === 'ar' ? 'رفع صورة' : 'Upload Image'}
              <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
            </label>
            {isSaving && imageFile && (
              <div className="w-full max-w-xs space-y-1">
                <div className="h-1.5 w-full bg-surface-200 dark:bg-surface-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary-600 dark:bg-accent-saffron transition-all duration-200"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-[11px] text-center text-surface-500 font-medium">
                  {lang === 'ar' ? `جاري الرفع ${uploadProgress}%` : `Optimizing & uploading ${uploadProgress}%`}
                </p>
              </div>
            )}
          </div>

          {isEditing ? (
            <>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-surface-700 dark:text-surface-300 mb-2">
                    {lang === 'ar' ? 'الاسم (إنجليزي)' : 'Name (English)'}
                  </label>
                  <input required value={nameEn} onChange={(e) => setNameEn(e.target.value)} className="input-field" placeholder="Chocolate Mousse Cake" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-surface-700 dark:text-surface-300 mb-2">
                    {lang === 'ar' ? 'الاسم (عربي)' : 'Name (Arabic)'}
                  </label>
                  <input required dir="rtl" value={nameAr} onChange={(e) => setNameAr(e.target.value)} className="input-field font-arabic" placeholder="كيك موس الشوكولاتة" />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-surface-700 dark:text-surface-300 mb-2">
                    {lang === 'ar' ? 'الوصف (إنجليزي)' : 'Description (English)'}
                  </label>
                  <textarea rows="3" value={descEn} onChange={(e) => setDescEn(e.target.value)} className="input-field" placeholder="Rich layers of dark chocolate sponge..." />
                </div>
                <div>
                  <label className="block text-sm font-bold text-surface-700 dark:text-surface-300 mb-2">
                    {lang === 'ar' ? 'الوصف (عربي)' : 'Description (Arabic)'}
                  </label>
                  <textarea rows="3" dir="rtl" value={descAr} onChange={(e) => setDescAr(e.target.value)} className="input-field font-arabic" placeholder="طبقات غنية من كيك الشوكولاتة..." />
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-sm font-bold text-surface-700 dark:text-surface-300 mb-2">
                  {lang === 'ar' ? 'اسم المنتج' : 'Product Name'}
                </label>
                <input required value={singleName} onChange={(e) => setSingleName(e.target.value)} className="input-field" placeholder={lang === 'ar' ? 'مثال: كيك موس الشوكولاتة' : 'e.g. Chocolate Mousse Cake'} />
              </div>

              <div>
                <label className="block text-sm font-bold text-surface-700 dark:text-surface-300 mb-2">
                  {lang === 'ar' ? 'الوصف' : 'Description'}
                </label>
                <textarea rows="3" value={singleDescription} onChange={(e) => setSingleDescription(e.target.value)} className="input-field" placeholder={lang === 'ar' ? 'سيتم الترجمة تلقائياً للإنجليزية والعربية عند الحفظ...' : 'Auto-translated to English & Arabic on save...'} />
              </div>
            </>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-surface-700 dark:text-surface-300 mb-2">{lang === 'ar' ? 'السعر' : 'Price'}</label>
              <input required type="number" step="0.001" value={price} onChange={(e) => setPrice(e.target.value)} className="input-field" placeholder="0.000" />
            </div>
            <div>
              <label className="block text-sm font-bold text-surface-700 dark:text-surface-300 mb-2">{lang === 'ar' ? 'الفئة' : 'Category'}</label>
              <select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="input-field">
                <option value="">{lang === 'ar' ? 'اختر فئة' : 'Select a category'}</option>
                {categories?.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-surface-700 dark:text-surface-300 mb-2">{lang === 'ar' ? 'حجم التقديم / الوزن' : 'Serving Size / Weight'}</label>
              <input value={servingSize} onChange={(e) => setServingSize(e.target.value)} className="input-field" placeholder={lang === 'ar' ? 'مثال: 1 كجم / 8 قطع' : 'e.g. 1 Kg / 8 Slices'} />
            </div>
            <div>
              <label className="block text-sm font-bold text-surface-700 dark:text-surface-300 mb-2">{lang === 'ar' ? 'وقت التحضير' : 'Preparation Time'}</label>
              <input value={prepTime} onChange={(e) => setPrepTime(e.target.value)} className="input-field" placeholder={lang === 'ar' ? 'مثال: جاهز / طلب مسبق' : 'e.g. Ready / 24h Pre-order'} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-surface-700 dark:text-surface-300 mb-2">{lang === 'ar' ? 'مسببات الحساسية' : 'Allergens'}</label>
            <input value={allergens} onChange={(e) => setAllergens(e.target.value)} className="input-field" placeholder={lang === 'ar' ? 'مثال: قمح، حليب، مكسرات' : 'e.g. Wheat, Dairy, Pistachio'} />
          </div>

          <div className="flex gap-4 pt-4">
            <button type="button" onClick={onClose} disabled={isSaving} className="btn-secondary flex-1">{lang === 'ar' ? 'إلغاء' : 'Cancel'}</button>
            <button type="submit" disabled={isSaving} className="btn-primary flex-[2]">
              {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : isEditing ? (lang === 'ar' ? 'تحديث' : 'Update') : (lang === 'ar' ? 'إضافة' : 'Add Product')}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default ProductModal;
