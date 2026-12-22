import axios from 'axios';

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const DELETE_ENDPOINT = import.meta.env.VITE_CLOUDINARY_DELETE_ENDPOINT;

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB raw limit
const DEFAULT_MAX_DIMENSION = 1600;
const DEFAULT_QUALITY = 0.85;

/**
 * Validates that the selected file is a supported image within size limits.
 */
export const validateImageFile = (file) => {
  if (!file) throw new Error('No file selected');
  if (!file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file (JPG, PNG, WebP)');
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('Image size must be under 15 MB');
  }
};

const loadImageElement = (file) =>
  new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to decode image'));
    };
    img.src = objectUrl;
  });

/**
 * Resizes and compresses an image client-side to WebP (with JPEG fallback)
 * before uploading, dramatically reducing bandwidth and upload time.
 */
export const processImageFile = async (
  file,
  { maxDimension = DEFAULT_MAX_DIMENSION, quality = DEFAULT_QUALITY } = {}
) => {
  validateImageFile(file);

  // Skip SVGs or already tiny WebP files
  if (file.type === 'image/svg+xml' || (file.type === 'image/webp' && file.size <= 200 * 1024)) {
    return file;
  }

  let source;
  let width;
  let height;

  if (typeof createImageBitmap === 'function') {
    try {
      source = await createImageBitmap(file);
      width = source.width;
      height = source.height;
    } catch {
      source = await loadImageElement(file);
      width = source.naturalWidth;
      height = source.naturalHeight;
    }
  } else {
    source = await loadImageElement(file);
    width = source.naturalWidth;
    height = source.naturalHeight;
  }

  const scale = Math.min(1, maxDimension / Math.max(width, height));
  const targetWidth = Math.max(1, Math.round(width * scale));
  const targetHeight = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) return file;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, targetWidth, targetHeight);

  if (typeof source.close === 'function') {
    source.close();
  }

  const toBlob = (mimeType) =>
    new Promise((resolve) => canvas.toBlob(resolve, mimeType, quality));

  let blob = await toBlob('image/webp');
  let ext = 'webp';

  if (!blob || blob.type !== 'image/webp') {
    blob = await toBlob('image/jpeg');
    ext = 'jpg';
  }

  if (!blob) return file;

  // Keep original if compression somehow made it larger and no resize occurred
  if (scale === 1 && blob.size >= file.size) {
    return file;
  }

  const baseName = file.name.replace(/\.[^/.]+$/, '');
  return new File([blob], `${baseName}.${ext}`, { type: blob.type });
};

/**
 * Processes (resizes + compresses) and uploads an image to Cloudinary with progress tracking.
 */
export const uploadToCloudinary = async (file, { onProgress, maxDimension, quality } = {}) => {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    console.error('Cloudinary config missing:', { CLOUD_NAME, UPLOAD_PRESET });
    throw new Error('Cloudinary configuration is missing in .env');
  }

  const processedFile = await processImageFile(file, { maxDimension, quality });

  const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
  const formData = new FormData();
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('file', processedFile);

  try {
    const { data } = await axios.post(url, formData, {
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percent);
        }
      },
    });

    return {
      url: data.secure_url,
      publicId: data.public_id || null,
      deleteToken: data.delete_token || null,
    };
  } catch (error) {
    const apiMessage = error.response?.data?.error?.message;
    if (apiMessage?.includes('unsigned')) {
      console.error(
        `CRITICAL: Your Cloudinary Upload Preset "${UPLOAD_PRESET}" must be set to UNSIGNED in Cloudinary Settings > Upload.`
      );
    }
    console.error('Cloudinary Upload Error:', apiMessage || error.message);
    throw new Error(apiMessage || error.message || 'Failed to upload image');
  }
};

/**
 * Extracts the Cloudinary public_id from a standard Cloudinary delivery URL.
 */
export const extractCloudinaryPublicId = (imageUrl) => {
  if (!imageUrl || !imageUrl.includes('res.cloudinary.com') || !imageUrl.includes('/image/upload/')) {
    return null;
  }
  const afterUpload = imageUrl.split('/image/upload/')[1];
  if (!afterUpload) return null;
  const parts = afterUpload.split('/');
  // Strip optional transformation and version segments (e.g. f_auto,q_auto / v123456)
  const publicParts = parts.filter((seg, idx) => {
    if (idx === 0 && (seg.includes(',') || /^(f_|q_|w_|h_|c_)/.test(seg))) return false;
    if (/^v\d+$/.test(seg)) return false;
    return true;
  });
  return publicParts.join('/').replace(/\.[^/.]+$/, '') || null;
};

/**
 * Best-effort deletion of an old Cloudinary image on update/delete.
 * Uses delete_by_token (if available & within 10m window) or VITE_CLOUDINARY_DELETE_ENDPOINT.
 */
export const deleteFromCloudinary = async ({ imageUrl, publicId, deleteToken } = {}) => {
  const resolvedPublicId = publicId || extractCloudinaryPublicId(imageUrl);
  if (!resolvedPublicId && !deleteToken) return false;

  if (deleteToken && CLOUD_NAME) {
    try {
      await axios.post(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/delete_by_token`, {
        token: deleteToken,
      });
      return true;
    } catch (err) {
      console.warn('Cloudinary delete_by_token skipped/expired:', err.response?.data?.error?.message || err.message);
    }
  }

  if (DELETE_ENDPOINT && resolvedPublicId) {
    try {
      await axios.post(DELETE_ENDPOINT, { publicId: resolvedPublicId, imageUrl });
      return true;
    } catch (err) {
      console.warn('Cloudinary server delete endpoint failed:', err.message);
    }
  }

  return false;
};

/**
 * Injects Cloudinary delivery transformations (f_auto, q_auto, responsive width)
 * for fast, crisp rendering on mobile and desktop.
 */
export const optimizeImageUrl = (url, { width = 800, height, crop = 'limit' } = {}) => {
  if (!url || typeof url !== 'string') return url;

  const marker = '/image/upload/';
  if (url.includes('res.cloudinary.com') && url.includes(marker)) {
    const [prefix, rest] = url.split(marker);
    // Avoid duplicating transformations if already present
    if (/^(f_auto|q_auto|w_\d+)/.test(rest)) {
      return url;
    }
    const transforms = ['f_auto', 'q_auto', width ? `w_${width}` : null, height ? `h_${height}` : null, `c_${crop}`]
      .filter(Boolean)
      .join(',');
    return `${prefix}${marker}${transforms}/${rest}`;
  }

  return url;
};
