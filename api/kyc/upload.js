import { getDb } from "../_lib/mongodb.js";
import { requireAuth } from "../_lib/auth.js";
import { uploadToCloudinary } from "../_lib/cloudinary.js";
import { ObjectId } from "mongodb";
import { sendEmail } from "../_lib/email.js";
import { kycSubmittedEmail } from "../_lib/emailTemplates/kycSubmitted.js";

// Allow larger payloads for document uploads
export const config = {
  api: { bodyParser: { sizeLimit: "10mb" } },
};

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const auth = requireAuth(req, res);
  if (!auth) return;

  try {
    const { fileBase64, documentType } = req.body || {};
    if (!fileBase64 || !documentType) {
      return res.status(400).json({ error: "Missing file or document type" });
    }

    // Strip data URL prefix if present
    const base64Data = fileBase64.replace(/^data:.*;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");

    const uploadResult = await uploadToCloudinary(buffer, `Northvale Crest/kyc/${auth.userId}`);

    const db = await getDb();
    await db.collection("kyc_submissions").insertOne({
      userId: new ObjectId(auth.userId),
      documentType,
      documentUrl: uploadResult.secure_url,
      cloudinaryId: uploadResult.public_id,
      status: "pending",
      submittedAt: new Date(),
    });

    // Check if this is the first submission (avoid email spam on multi-doc uploads)
    const priorCount = await db.collection("kyc_submissions").countDocuments({
      userId: new ObjectId(auth.userId),
    });

    // Mark user KYC as submitted + fetch user for email
    const usersCol = db.collection("users");
    await usersCol.updateOne(
      { _id: new ObjectId(auth.userId) },
      { $set: { kycStatus: "submitted", updatedAt: new Date() } }
    );

    // 📧 Send KYC submitted email — only on the first doc submission
    if (priorCount <= 1) {
      try {
        const user = await usersCol.findOne(
          { _id: new ObjectId(auth.userId) },
          { projection: { email: 1, firstName: 1, lastName: 1 } }
        );
        if (user?.email) {
          const tpl = kycSubmittedEmail({
            name: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
          });
          sendEmail({ to: user.email, subject: tpl.subject, html: tpl.html })
            .catch(e => console.error("[kyc-upload] email failed:", e?.message));
        }
      } catch (e) {
        console.error("[kyc-upload] email build failed:", e?.message);
      }
    }

    return res.status(200).json({
      success: true,
      documentUrl: uploadResult.secure_url,
    });
  } catch (err) {
    console.error("KYC upload error:", err);
    return res.status(500).json({ error: "Upload failed" });
  }
}
