import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../../.env.local") });

const hasCloudinary = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

function detectMimeType(buffer) {
  if (!buffer || buffer.length < 4) return "image/jpeg";
  // PNG
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return "image/png";
  }
  // JPEG
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }
  // PDF
  if (buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46) {
    return "application/pdf";
  }
  // WebP
  if (buffer[8] === 0x57 && buffer[9] === 0x45 && buffer[10] === 0x42 && buffer[11] === 0x50) {
    return "image/webp";
  }
  return "image/jpeg";
}

export async function uploadToCloudinary(fileBuffer, folder = "northvale_crest") {
  // If buffer is already base64 string
  let buf = fileBuffer;
  let rawBase64 = null;
  if (typeof fileBuffer === "string") {
    rawBase64 = fileBuffer.replace(/^data:.*;base64,/, "");
    buf = Buffer.from(rawBase64, "base64");
  } else if (Buffer.isBuffer(fileBuffer)) {
    rawBase64 = fileBuffer.toString("base64");
  }

  // 1. Try Cloudinary if keys exist
  if (hasCloudinary) {
    try {
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: folder.replace(/\s+/g, "_"), resource_type: "auto" },
          (err, res) => {
            if (err) reject(err);
            else resolve(res);
          }
        );
        stream.end(buf);
      });
      return result;
    } catch (err) {
      console.warn("⚠️ Cloudinary upload failed, falling back to direct secure storage:", err.message);
    }
  }

  // 2. Direct storage fallback (Data URI)
  const mime = detectMimeType(buf);
  const dataUri = `data:${mime};base64,${rawBase64}`;
  const publicId = `local_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  return {
    secure_url: dataUri,
    url: dataUri,
    public_id: publicId,
    format: mime.split("/")[1] || "jpeg",
    resource_type: mime.startsWith("image") ? "image" : "raw",
  };
}

export default cloudinary;
