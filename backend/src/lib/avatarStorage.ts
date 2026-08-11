import fs from "fs";
import path from "path";
import crypto from "crypto";

// backend/uploads/avatars — only reachable on hosts with a persistent, writable
// filesystem (e.g. local dev, Render with a disk). On Vercel this is skipped
// in favor of Vercel Blob, since the filesystem there is read-only/ephemeral.
const AVATAR_DIR = path.join(__dirname, "..", "..", "uploads", "avatars");

const EXT_BY_MIME: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

function randomFilename(userId: string, mimetype: string) {
  const ext = EXT_BY_MIME[mimetype] || "";
  return `${userId}-${crypto.randomBytes(6).toString("hex")}${ext}`;
}

export async function saveAvatar(file: Express.Multer.File, userId: string): Promise<string> {
  const filename = randomFilename(userId, file.mimetype);

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`avatars/${filename}`, file.buffer, {
      access: "public",
      contentType: file.mimetype,
    });
    return blob.url;
  }

  fs.mkdirSync(AVATAR_DIR, { recursive: true });
  fs.writeFileSync(path.join(AVATAR_DIR, filename), file.buffer);
  return `/uploads/avatars/${filename}`;
}

export async function deleteAvatar(avatarUrl: string): Promise<void> {
  if (/^https?:\/\//.test(avatarUrl)) {
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const { del } = await import("@vercel/blob");
      await del(avatarUrl).catch(() => {});
    }
    return;
  }

  const localPath = path.join(__dirname, "..", "..", avatarUrl.replace(/^\/+/, ""));
  fs.unlink(localPath, () => {});
}
