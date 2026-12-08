import { uploadItemImage } from '../api/itemsApi';

// Uploads through the backend to Cloudinary and returns its public HTTPS URL.
// MongoDB stores this URL; image bytes are not stored in MongoDB or on the app server.
export async function uploadImage(file) {
  return uploadItemImage(file);
}
