// scripts/patch-services-approval.js
// Add admin-pending-queue + admin-approve-user actions to api/services.js
import fs from 'fs';

const FILE = 'api/services.js';
let src = fs.readFileSync(FILE, 'utf8');

let changes = 0;

// 1) Add import for accountApprovedEmail (if not already)
if (!src.includes('accountApprovedEmail')) {
  src = src.replace(
    /(import { depositConfirmedEmail } from "\.\/_lib\/emailTemplates\/depositConfirmed\.js";)/,
    `$1\nimport { accountApprovedEmail } from "./_lib/emailTemplates/accountApproved.js";`
  );
  changes++;
  console.log('✅ Import added');
}

// 2) Inject new admin actions BEFORE "// ── ADMIN: list KYC queue ──"
const adminBlock = `
    // ── ADMIN: list users awaiting approval (email verified, not yet admin-approved) ──
    if (req.method === "GET" && action === "admin-pending-queue") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const list = await db.collection("users").find({
        emailVerified: true,
        adminApproved: false,
        role: { $ne: "admin" },
      }).sort({ createdAt: -1 }).toArray();

      return res.status(200).json({
        users: list.map(u => ({
          id: u._id.toString(),
          name: \`\${u.firstName || ""} \${u.lastName || ""}\`.trim(),
          email: u.email,
          country: u.country,
          phone: u.phone,
          emailVerifiedAt: u.emailVerifiedAt,
          createdAt: u.createdAt,
        })),
      });
    }

    // ── ADMIN: approve a pending user ──
    if (req.method === "POST" && action === "admin-approve-user") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const { targetUserId } = req.body || {};
      if (!targetUserId) return res.status(400).json({ error: "targetUserId required" });

      const targetId = new ObjectId(targetUserId);
      const target = await db.collection("users").findOne({ _id: targetId });
      if (!target) return res.status(404).json({ error: "User not found" });
      if (target.adminApproved) return res.status(400).json({ error: "Already approved" });

      const now = new Date();
      await db.collection("users").updateOne(
        { _id: targetId },
        { $set: { adminApproved: true, adminApprovedAt: now, adminApprovedBy: userId, updatedAt: now } }
      );

      const account = await db.collection("accounts").findOne({ userId: targetId });

      await db.collection("notifications").insertOne({
        userId: targetId,
        type: "account_approved",
        title: "Account Approved",
        preview: "Your account has been approved",
        message: "Your CrownBridge Pro account has been reviewed and approved. You can now sign in and start banking.",
        link: "/signin",
        read: false,
        createdAt: now,
      });

      // 📧 Send approval email
      try {
        if (target.email) {
          const tpl = accountApprovedEmail({
            name: \`\${target.firstName || ""} \${target.lastName || ""}\`.trim(),
            accountId: account?.accountId || null,
          });
          sendEmail({ to: target.email, subject: tpl.subject, html: tpl.html })
            .catch(e => console.error("[admin-approve-user] email failed:", e?.message));
        }
      } catch (e) { console.error("[admin-approve-user] email build failed:", e?.message); }

      return res.status(200).json({ success: true });
    }

    // ── ADMIN: reject a pending user (deletes account + sends email) ──
    if (req.method === "POST" && action === "admin-reject-user") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const { targetUserId, reason } = req.body || {};
      if (!targetUserId) return res.status(400).json({ error: "targetUserId required" });

      const targetId = new ObjectId(targetUserId);
      const target = await db.collection("users").findOne({ _id: targetId });
      if (!target) return res.status(404).json({ error: "User not found" });

      // Soft-reject: mark as rejected (don't delete in case of mistake)
      await db.collection("users").updateOne(
        { _id: targetId },
        { $set: { adminApproved: false, rejected: true, rejectedAt: new Date(), rejectionReason: reason || null, suspended: true, updatedAt: new Date() } }
      );

      return res.status(200).json({ success: true });
    }
`;

if (!src.includes('action === "admin-pending-queue"')) {
  src = src.replace(
    /(\/\/ ── ADMIN: list KYC queue ──)/,
    `${adminBlock}\n    $1`
  );
  changes++;
  console.log('✅ Admin pending-queue + approve + reject actions injected');
} else {
  console.log('• Admin actions already present');
}

fs.writeFileSync(FILE, src);
console.log('🎉 Done — ' + changes + ' patches applied');
