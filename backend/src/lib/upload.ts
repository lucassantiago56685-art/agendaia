import path from "path";
import crypto from "crypto";
import multer from "multer";

const AVATAR_DIR = path.join(__dirname, "..", "..", "uploads", "avatars");

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, AVATAR_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const userId = (req as unknown as { userId?: string }).userId || "user";
    cb(null, `${userId}-${crypto.randomBytes(6).toString("hex")}${ext}`);
  },
});

const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);

export const avatarUpload = multer({
  storage,
  limits: { fileSize: 4 * 1024 * 1024 }, // 4MB
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_TYPES.has(file.mimetype)) {
      cb(new Error("Formato de imagem não suportado. Use PNG, JPG, WEBP ou GIF."));
      return;
    }
    cb(null, true);
  },
});
