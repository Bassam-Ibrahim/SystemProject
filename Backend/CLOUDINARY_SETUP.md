# Cloud image storage setup

New profile pictures, lost/found item photos, and claim-evidence photos are uploaded by the backend directly to Cloudinary from Multer's in-memory buffer. The application server does not write new image files to `Backend/uploads`, and MongoDB stores only the Cloudinary HTTPS URL plus its public ID.

## 1. Create or use a Cloudinary account

In the Cloudinary Console, open **Dashboard** and copy the Product Environment credentials:

- Cloud name
- API Key
- API Secret

Keep the API Secret private. Do not put Cloudinary credentials in frontend `VITE_` variables and do not commit `Backend/.env`.

## 2. Configure `Backend/.env`

Add these values:

```env
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
CLOUDINARY_UPLOAD_FOLDER=campus-lost-and-found
```

The three Cloudinary credential values are required. The upload folder is optional and defaults to `campus-lost-and-found`.

## 3. Migrate existing local image URLs

After MongoDB access is working and the old `Backend/uploads` files are present on this machine, run from the `Backend` directory:

```powershell
npm run migrate:images:cloudinary
```

The script uploads legacy profile, item, and claim-evidence images, then replaces their local `/uploads/...` URLs in MongoDB with Cloudinary HTTPS URLs. It is safe to rerun: already-migrated HTTPS URLs are not re-uploaded. Missing local files are reported and left unchanged. The script intentionally keeps local files as a rollback backup; remove them only after verifying the images in the app.

## 4. Test

```powershell
npm run dev
```

Upload a profile picture, create a lost/found post with an image, and submit claim evidence. The API responses should contain `https://res.cloudinary.com/...` URLs. The `image`/`profileImage` fields in MongoDB should contain strings, not binary image data.
