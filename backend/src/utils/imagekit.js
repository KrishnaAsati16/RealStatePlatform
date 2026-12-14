import ImageKit from "imagekit";
import fs from "node:fs";
import path from "node:path";

export function isImageKitConfigured() {
  const { IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, IMAGEKIT_URL_ENDPOINT } = process.env;
  return Boolean(
    IMAGEKIT_PUBLIC_KEY &&
    IMAGEKIT_PRIVATE_KEY &&
    IMAGEKIT_URL_ENDPOINT &&
    !IMAGEKIT_PUBLIC_KEY.includes("replace_")
  );
}

export function getImageKit() {
  const { IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, IMAGEKIT_URL_ENDPOINT } = process.env;
  if (!isImageKitConfigured()) {
    throw new Error("ImageKit is not configured. Add your credentials to backend .env.");
  }
  return new ImageKit({
    publicKey: IMAGEKIT_PUBLIC_KEY,
    privateKey: IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: IMAGEKIT_URL_ENDPOINT
  });
}

export async function uploadImageFile(file, req) {
  if (isImageKitConfigured()) {
    const uploaded = await getImageKit().upload({
      file: file.buffer,
      fileName: `${Date.now()}-${file.originalname}`,
      folder: "/realestate"
    });
    return { url: uploaded.url, fileId: uploaded.fileId };
  }

  // Graceful local upload fallback for local development
  const uploadsDir = path.resolve("uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  const cleanName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const filePath = path.join(uploadsDir, cleanName);
  fs.writeFileSync(filePath, file.buffer);

  const protocol = req?.protocol || "http";
  const host = req?.get("host") || "localhost:5000";
  const url = `${protocol}://${host}/uploads/${cleanName}`;
  return { url, fileId: `local-${cleanName}` };
}
