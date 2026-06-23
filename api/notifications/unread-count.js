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

      if (action === "seed") {
        const samples = [
          { type: "deposit", title: "Deposit confirmed", message: "Your bank wire of 50,000.00 INR has been credited to your account.", link: "/dashboard", read: false },
          { type: "kyc", title: "Identity verified", message: "Your KYC documents have been approved. You now have full account access.", link: "/dashboard/profile", read: false },
          { type: "transfer_in", title: "Funds received", message: "You received 12,500.00 INR from CB-7821-9034-2156.", link: "/dashboard/statements", read: false },
          { type: "card", title: "Virtual card issued", message: "Your CrownBridge Mastercard is now active and ready to use.", link: "/dashboard/cards", read: true },
          { type: "security", title: "New sign-in detected", message: "A new device signed in to your account. If this wasn't you, secure your account immediately.", link: "/dashboard/profile", read: true },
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
