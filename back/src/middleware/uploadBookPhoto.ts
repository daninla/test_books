import createHttpError from "http-errors";
import multer from "multer";

const MAX_BOOK_PHOTO_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const uploadBookPhoto = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_BOOK_PHOTO_SIZE,
    files: 1,
  },
  fileFilter: (_request, file, callback) => {
    if (!ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
      callback(createHttpError(400, "Book photo must be JPEG, PNG, or WebP"));
      return;
    }

    callback(null, true);
  },
}).single("photo");
