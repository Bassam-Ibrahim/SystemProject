import { uploadItemImage } from '../api/itemsApi';

// Uploads the file to the backend and returns the saved image path
// (for example /uploads/items/xxx.jpg). Only this path is stored in MongoDB.
export async function uploadImage(file) {
  return uploadItemImage(file);
}
