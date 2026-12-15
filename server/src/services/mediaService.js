import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import { getCloudinaryClient, isCloudinaryConfigured } from '../config/cloudinary.js';
import { resolveConfinedPath, sanitizePlainText } from '../validators/validation.js';

const __servicesDir = path.dirname(fileURLToPath(import.meta.url));
export const UPLOADS_DIR = path.resolve(__servicesDir, '../../uploads');

if (process.env.VERCEL !== '1' && !fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_RESUME_MIMES = new Set(['application/pdf']);
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.pdf']);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB

// Use memoryStorage so uploads work identically on local Node.js AND read-only Vercel serverless functions
export const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const isImage = ALLOWED_IMAGE_MIMES.has(file.mimetype) && ['.jpg', '.jpeg', '.png', '.webp'].includes(ext);
    const isPdf = ALLOWED_RESUME_MIMES.has(file.mimetype) && ext === '.pdf';
    if ((isImage || isPdf) && ALLOWED_EXTENSIONS.has(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, WebP images and PDF files up to 5MB are allowed.'));
    }
  },
});

export function getMediaStorageStatus() {
  const cloudConfigured = isCloudinaryConfigured();
  const isServerless = process.env.VERCEL === '1';
  return {
    provider: cloudConfigured ? 'cloudinary' : isServerless ? 'unconfigured-serverless' : 'local-disk',
    permanentCloudConfigured: cloudConfigured,
    message: cloudConfigured
      ? 'Cloudinary persistent object storage is active.'
      : isServerless
        ? 'Cloudinary credentials are required for permanent file uploads on Vercel. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.'
        : 'Running in local development mode (storing uploads in server/uploads). Configure Cloudinary env vars before deploying to Vercel.',
  };
}

function uploadBufferToCloudinary(cloudinaryClient, buffer, { folder, publicId, resourceType }) {
  return new Promise((resolve, reject) => {
    const stream = cloudinaryClient.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        resource_type: resourceType,
        overwrite: false,
      },
      (err, result) => {
        if (err || !result) {
          reject(err || new Error('Cloudinary upload failed.'));
          return;
        }
        resolve(result);
      }
    );
    stream.end(buffer);
  });
}

function hasValidMagicBytes(buffer, mimeType) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return false;
  if (mimeType === 'image/png') {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (mimeType === 'application/pdf') {
    return buffer.length >= 5 && buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  return false;
}

export async function persistUploadedFile(file, rawCategory) {
  if (!hasValidMagicBytes(file.buffer, file.mimetype)) {
    const err = new Error('Invalid file content: binary signature does not match the declared file type.');
    err.statusCode = 400;
    throw err;
  }

  const category =
    rawCategory === 'resume' ? 'resume' : rawCategory === 'project' ? 'project' : 'image';
  const ext = path.extname(file.originalname || '').toLowerCase();
  const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '';
  const generatedName = `${crypto.randomUUID()}${safeExt}`;
  const originalName = sanitizePlainText(file.originalname, 120) || generatedName;

  const cloudinaryClient = getCloudinaryClient();
  if (cloudinaryClient) {
    const resourceType = file.mimetype === 'application/pdf' ? 'raw' : 'image';
    const result = await uploadBufferToCloudinary(cloudinaryClient, file.buffer, {
      folder: `onkar_portfolio/${category}`,
      publicId: crypto.randomUUID(),
      resourceType,
    });
    return {
      mediaItem: {
        id: `med-${crypto.randomUUID().slice(0, 8)}`,
        fileName: result.public_id,
        originalName,
        mimeType: file.mimetype,
        sizeBytes: file.size,
        url: result.secure_url,
        category,
        storageProvider: 'cloudinary',
        uploadedAt: new Date().toISOString(),
      },
      storageNotice: null,
    };
  }

  // On Vercel serverless, NEVER pretend ephemeral /tmp storage is permanent
  if (process.env.VERCEL === '1') {
    const err = new Error(
      'Permanent cloud storage is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in Vercel project settings to enable uploads.'
    );
    err.statusCode = 503;
    throw err;
  }

  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  const destination = resolveConfinedPath(UPLOADS_DIR, generatedName);
  if (!destination) {
    throw new Error('Invalid upload filename.');
  }
  fs.writeFileSync(destination, file.buffer);

  return {
    mediaItem: {
      id: `med-${crypto.randomUUID().slice(0, 8)}`,
      fileName: generatedName,
      originalName,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      url: `/uploads/${generatedName}`,
      category,
      storageProvider: 'local-disk',
      uploadedAt: new Date().toISOString(),
    },
    storageNotice:
      'Saved locally in server/uploads for development. Configure Cloudinary credentials for permanent production storage on Vercel.',
  };
}

export async function removeStoredFile(mediaItem) {
  if (!mediaItem) return;

  if (mediaItem.url?.startsWith('https://res.cloudinary.com/') || mediaItem.storageProvider === 'cloudinary') {
    const cloudinaryClient = getCloudinaryClient();
    if (cloudinaryClient && mediaItem.fileName) {
      const resourceType = mediaItem.mimeType === 'application/pdf' ? 'raw' : 'image';
      try {
        await cloudinaryClient.uploader.destroy(mediaItem.fileName, { resource_type: resourceType });
      } catch (err) {
        console.warn('[Media] Cloudinary delete warning:', err instanceof Error ? err.message : err);
      }
    }
    return;
  }

  if (mediaItem.url?.startsWith('/uploads/') && process.env.VERCEL !== '1') {
    const confined = resolveConfinedPath(UPLOADS_DIR, mediaItem.fileName);
    if (confined && fs.existsSync(confined)) {
      fs.unlinkSync(confined);
    }
  }
}
