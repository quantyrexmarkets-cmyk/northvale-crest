import { getDb } from "../_lib/mongodb.js";
import { requireAuth } from "../_lib/auth.js";
import { ObjectId } from "mongodb";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.status(200).end();

  const auth = requireAuth(req, res);
  if (!auth) return;

  const userId = new ObjectId(auth.userId);
  const { action } = req.query;

  try {
    const db = await getDb();
    const col = db.collection("notifications");

    // ─────────── GET ───────────
    if (req.method === "GET") {
      if (action === "list") {
        const items = await col
          .find({ userId })
          .sort({ createdAt: -1 })
          .limit(50)
          .toArray();
        return res.status(200).json({
          notifications: items.map((n) => ({
            id: n._id.toString(),
            type: n.type || "info",
            title: n.title || "",
            message: n.message || "",
            link: n.link || null,
            read: !!n.read,
            createdAt: n.createdAt,
          })),
        });
      }

      // default: unread count
      const count = await col.countDocuments({ userId, read: false });
      return res.status(200).json({ count });
    }

    // ─────────── POST ───────────
    if (req.method === "POST") {
      if (action === "mark-read") {
        const { id } = req.body || {};
        if (!id) return res.status(400).json({ error: "Notification id required" });
        await col.updateOne(
          { _id: new ObjectId(id), userId },
          { $set: { read: true, readAt: new Date() } }
        );
        return res.status(200).json({ success: true });
      }

      if (action === "wipe") {
        await col.deleteMany({ userId });
        return res.status(200).json({ success: true });
      }

      if (action === "seed") {
        const samples = [
          {
            type: "deposit",
            title: "Deposit Confirmed",
            preview: "INR 50,000 credited via bank wire",
            message: "Your bank wire deposit of INR 50,000 has been successfully processed and credited to your Northvale Crest account. The funds are now available for transfers, payments, and withdrawals.",
            link: "/dashboard",
            read: false,
          },
          {
            type: "kyc",
            title: "Identity Verification Approved",
            preview: "Your KYC documents have been approved",
            message: "Your identity verification has been successfully completed. All account features — including international transfers, higher transaction limits, and card issuance — are now fully unlocked.",
            link: "/dashboard/profile",
            read: false,
          },
          {
            type: "transfer_in",
            title: "Funds Received",
            preview: "INR 12,500 received from NC-7821-9034-2156",
            message: "You have received an incoming transfer of INR 12,500 from Northvale Crest account NC-7821-9034-2156. The funds have been instantly credited to your available balance.",
            link: "/dashboard/statements",
            read: false,
          },
          {
            type: "card",
            title: "Virtual Card Activated",
            preview: "Your Mastercard is ready to use",
            message: "Your Northvale Crest Mastercard World virtual card has been issued and is now active. You can view your card details, manage spending limits, and request a physical card from the Cards section.",
            link: "/dashboard/cards",
            read: true,
          },
          {
            type: "security",
            title: "New Device Sign-in",
            preview: "A new device accessed your account",
            message: "A new sign-in was detected on your Northvale Crest account. If this was you, no action is required. If you do not recognize this activity, secure your account immediately by changing your password.",
            link: "/dashboard/profile",
            read: true,
          },
        ];
        const now = Date.now();
        const docs = samples.map((s, i) => ({
          ...s,
          userId,
          createdAt: new Date(now - i * 1000 * 60 * 60 * 3),
        }));
        await col.insertMany(docs);
        return res.status(200).json({ success: true, inserted: docs.length });
      }

      if (action === "mark-all-read") {
        await col.updateMany(
          { userId, read: false },
          { $set: { read: true, readAt: new Date() } }
        );
        return res.status(200).json({ success: true });
      }

      return res.status(400).json({ error: "Unknown action" });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error("Notifications error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
