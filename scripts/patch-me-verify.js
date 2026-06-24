// scripts/patch-me-verify.js
// Add verify-email + resend-code actions to api/auth/me.js
import fs from 'fs';

const FILE = 'api/auth/me.js';
const BACKUP = 'api/auth/me.js.bak';

let src = fs.readFileSync(FILE, 'utf8');
if (!fs.existsSync(BACKUP)) {
  fs.writeFileSync(BACKUP, src);
  console.log('✅ Backup created at ' + BACKUP);
}

// 1) Add imports
if (!src.includes('emailVerificationEmail')) {
  src = src.replace(
    /(import { passwordChangedEmail } from "\.\.\/_lib\/emailTemplates\/passwordChanged\.js";)/,
    `$1
import { emailVerificationEmail } from "../_lib/emailTemplates/emailVerification.js";
import { accountApprovedEmail } from "../_lib/emailTemplates/accountApproved.js";
import { signToken } from "../_lib/auth.js";`
  );
  console.log('✅ Imports added');
}

// 2) Inject new actions BEFORE "// ── Upload avatar ──"
// We're inserting two new action blocks: verify-email (public, no auth) and resend-code (public, no auth)
// IMPORTANT: these need to bypass requireAuth, so we handle them at the top of the POST handler.

// Strategy: inject a pre-auth check at the very start of the handler that catches these two actions.
const preAuthBlock = `
  // ── PUBLIC ACTIONS (no auth required) ──
  if (req.method === "POST" && (req.query.action === "verify-email" || req.query.action === "resend-code")) {
    const db = await getDb();
    const users = db.collection("users");
    const accounts = db.collection("accounts");
    const action = req.query.action;

    try {
      // ── VERIFY EMAIL ──
      if (action === "verify-email") {
        const { email, code } = req.body || {};
        if (!email || !code) return res.status(400).json({ error: "Email and code required" });

        const user = await users.findOne({ email: String(email).toLowerCase() });
        if (!user) return res.status(404).json({ error: "Account not found" });
        if (user.emailVerified) return res.status(400).json({ error: "Email already verified" });
        if (!user.emailVerificationCode) return res.status(400).json({ error: "No code on file. Request a new one." });
        if (user.emailVerificationExpires && new Date(user.emailVerificationExpires) < new Date()) {
          return res.status(400).json({ error: "Code expired. Request a new one." });
        }
        if (String(code).trim() !== String(user.emailVerificationCode)) {
          return res.status(401).json({ error: "Invalid code" });
        }

        await users.updateOne(
          { _id: user._id },
          {
            $set: {
              emailVerified: true,
              emailVerifiedAt: new Date(),
              updatedAt: new Date(),
            },
            $unset: {
              emailVerificationCode: "",
              emailVerificationExpires: "",
            },
          }
        );

        // Notify admin queue (via notification or just status flag — already in DB)
        return res.status(200).json({
          success: true,
          message: "Email verified. Your account is now pending admin review.",
          adminApproved: !!user.adminApproved,
        });
      }

      // ── RESEND CODE ──
      if (action === "resend-code") {
        const { email } = req.body || {};
        if (!email) return res.status(400).json({ error: "Email required" });

        const user = await users.findOne({ email: String(email).toLowerCase() });
        if (!user) return res.status(404).json({ error: "Account not found" });
        if (user.emailVerified) return res.status(400).json({ error: "Email already verified" });

        // Throttle: don't allow resend within 60 seconds of last issue
        if (user.emailVerificationExpires) {
          const issuedAt = new Date(user.emailVerificationExpires).getTime() - 15 * 60 * 1000;
          if (Date.now() - issuedAt < 60 * 1000) {
            return res.status(429).json({ error: "Please wait a moment before requesting another code." });
          }
        }

        const newCode = String(Math.floor(100000 + Math.random() * 900000));
        const newExpires = new Date(Date.now() + 15 * 60 * 1000);

        await users.updateOne(
          { _id: user._id },
          {
            $set: {
              emailVerificationCode: newCode,
              emailVerificationExpires: newExpires,
              updatedAt: new Date(),
            },
          }
        );

        // Send email
        try {
          const tpl = emailVerificationEmail({
            name: \`\${user.firstName || ""} \${user.lastName || ""}\`.trim(),
            code: newCode,
          });
          sendEmail({ to: user.email, subject: tpl.subject, html: tpl.html })
            .catch(e => console.error("[resend-code] email failed:", e?.message));
        } catch (e) {
          console.error("[resend-code] email build failed:", e?.message);
        }

        return res.status(200).json({ success: true, message: "Code resent." });
      }
    } catch (err) {
      console.error("verify-email/resend-code error:", err);
      return res.status(500).json({ error: "Internal server error" });
    }
  }

`;

if (!src.includes('// ── PUBLIC ACTIONS (no auth required) ──')) {
  // Inject right after the OPTIONS handler, before requireAuth
  src = src.replace(
    /(if \(req\.method === "OPTIONS"\) return res\.status\(200\)\.end\(\);)/,
    `$1\n${preAuthBlock}`
  );
  console.log('✅ Public actions injected');
} else {
  console.log('• Public actions already present');
}

fs.writeFileSync(FILE, src);
console.log('🎉 Done');
