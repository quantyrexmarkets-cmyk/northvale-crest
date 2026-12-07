import { getDb } from "./_lib/mongodb.js";
import { requireAuth } from "./_lib/auth.js";
import { uploadToCloudinary } from "./_lib/cloudinary.js";
import { ObjectId } from "mongodb";
import { sendEmail } from "./_lib/email.js";
import { depositPendingEmail } from "./_lib/emailTemplates/depositPending.js";

export const config = {
  api: { bodyParser: { sizeLimit: "10mb" } },
};

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") return res.status(200).end();

  const auth = requireAuth(req, res);
  if (!auth) return;

  const db = await getDb();
  const userId = new ObjectId(auth.userId);

  try {
    // ── LIST: GET /api/deposits ──
    if (req.method === "GET") {
      const list = await db.collection("deposits")
        .find({ userId })
        .sort({ createdAt: -1 })
        .limit(50)
        .toArray();
      return res.status(200).json({
        deposits: list.map((d) => ({
          id: d._id.toString(),
          method: d.method,
          amount: d.amount,
          currency: d.currency,
          reference: d.reference,
          proofUrl: d.proofUrl,
          status: d.status,
          adminNote: d.adminNote || null,
          createdAt: d.createdAt,
          approvedAt: d.approvedAt || null,
        })),
      });
    }

    // ── CREATE: POST /api/deposits ──
    if (req.method === "POST") {
      const { method, amount, reference, proofBase64 } = req.body || {};

      if (!method || !["wire", "crypto"].includes(method)) {
        return res.status(400).json({ error: "Invalid deposit method" });
      }
      const amt = Number(amount);
      if (!amt || amt <= 0) {
        return res.status(400).json({ error: "Invalid amount" });
      }

      const account = await db.collection("accounts").findOne({ userId, status: "active" });
      if (!account) return res.status(404).json({ error: "Account not found" });

      let proofUrl = null;
      if (proofBase64) {
        try {
          const base64 = proofBase64.replace(/^data:.*;base64,/, "");
          const buffer = Buffer.from(base64, "base64");
          const upload = await uploadToCloudinary(buffer, `Northvale Crest/deposits/${auth.userId}`);
          proofUrl = upload.secure_url;
        } catch (err) {
          console.warn("Proof upload failed:", err.message);
        }
      }

      const now = new Date();
      const deposit = {
        userId,
        accountId: account.accountId,
        method,
        amount: amt,
        currency: account.currency,
        reference: reference?.trim() || null,
        proofUrl,
        status: "pending",
        createdAt: now,
      };

      const result = await db.collection("deposits").insertOne(deposit);

      await db.collection("notifications").insertOne({
        userId,
        type: "deposit_submitted",
        title: "Deposit submitted",
        message: `${account.currency} ${amt.toLocaleString()} deposit pending review`,
        read: false,
        createdAt: now,
      });

      // 📧 Send deposit pending email (non-blocking)
      try {
        const user = await db.collection("users").findOne(
          { _id: userId },
          { projection: { email: 1, firstName: 1, lastName: 1 } }
        );
        if (user?.email) {
          const tpl = depositPendingEmail({
            name: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
            amount: amt,
            currency: account.currency,
            method: method === "wire" ? "Bank Wire" : "Crypto",
            reference: reference?.trim() || null,
          });
          sendEmail({ to: user.email, subject: tpl.subject, html: tpl.html })
            .catch(e => console.error("[deposits] email failed:", e?.message));
        }
      } catch (e) {
        console.error("[deposits] email build failed:", e?.message);
      }

      return res.status(201).json({
        success: true,
        depositId: result.insertedId.toString(),
        status: "pending",
        amount: amt,
        currency: account.currency,
      });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error("Deposits error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
