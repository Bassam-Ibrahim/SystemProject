import { deleteUploadedItemImage, uploadItemImage } from '../api/itemsApi';

// Upload is called by a parent form only after the user presses its submit button.
export async function uploadImage(file) {
  return uploadItemImage(file);
}

export async function cleanupUploadedImage(url) {
  if (!url) return;
  return deleteUploadedItemImage(url);
}
