import { v2 as cloudinary } from 'cloudinary';
import { isPlaceholderSecret, loadEnvironment } from './env.js';

let configured = false;

export function isCloudinaryConfigured() {
  loadEnvironment();
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim() &&
      !isPlaceholderSecret(process.env.CLOUDINARY_CLOUD_NAME) &&
      !isPlaceholderSecret(process.env.CLOUDINARY_API_KEY) &&
      !isPlaceholderSecret(process.env.CLOUDINARY_API_SECRET)
  );
}

export function getCloudinaryClient() {
  if (!isCloudinaryConfigured()) {
    return null;
  }
  if (!configured) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME.trim(),
      api_key: process.env.CLOUDINARY_API_KEY.trim(),
      api_secret: process.env.CLOUDINARY_API_SECRET.trim(),
      secure: true,
    });
    configured = true;
  }
  return cloudinary;
}
