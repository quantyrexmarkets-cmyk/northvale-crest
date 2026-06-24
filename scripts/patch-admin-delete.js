import fs from 'fs';

const FILE = 'api/services.js';
let src = fs.readFileSync(FILE, 'utf8');

if (src.includes('admin-delete-user')) {
  console.log('• Already patched');
  process.exit(0);
}

// Inject the delete action right after admin-reject-user
const deleteBlock = `
    // ── ADMIN: HARD DELETE a user (nukes everything) ──
    if (req.method === "POST" && action === "admin-delete-user") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const { targetUserId, confirmEmail } = req.body || {};
      if (!targetUserId) return res.status(400).json({ error: "targetUserId required" });

      const targetId = new ObjectId(targetUserId);
      const target = await db.collection("users").findOne({ _id: targetId });
      if (!target) return res.status(404).json({ error: "User not found" });

      // Safety: require email confirmation
      if (!confirmEmail || confirmEmail.toLowerCase() !== target.email) {
        return res.status(400).json({ error: "Email confirmation does not match" });
      }

      // Don't allow deleting admin accounts
      if (target.role === "admin") {
        return res.status(403).json({ error: "Cannot delete admin accounts" });
      }

      // Nuke everything related to this user
      const collections = [
        "accounts",
        "transactions",
        "transfers",
        "external_transfers",
        "deposits",
        "crypto_cashouts",
        "kyc_submissions",
        "notifications",
        "linked_banks",
        "bills",
        "loans",
      ];

      const deletionStats = {};
      for (const col of collections) {
        try {
          const r = await db.collection(col).deleteMany({ userId: targetId });
          deletionStats[col] = r.deletedCount;
        } catch (e) {
          console.error(\`[admin-delete-user] failed to clean \${col}:\`, e?.message);
        }
      }

      // Finally, delete the user
      const userResult = await db.collection("users").deleteOne({ _id: targetId });
      deletionStats.users = userResult.deletedCount;

      console.log(\`[admin-delete-user] Deleted \${target.email}:\`, deletionStats);

      return res.status(200).json({
        success: true,
        deletedEmail: target.email,
        stats: deletionStats,
      });
    }

`;

// Inject after admin-reject-user block ends
src = src.replace(
  /(if \(req\.method === "POST" && action === "admin-reject-user"\) \{[\s\S]*?return res\.status\(200\)\.json\(\{ success: true \}\);\s*\})/,
  `$1\n${deleteBlock}`
);

fs.writeFileSync(FILE, src);
console.log('✅ admin-delete-user action added');
