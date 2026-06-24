// scripts/patch-services-emails.js
// Precise patcher v2 — matches exact text in api/services.js
import fs from 'fs';

const FILE = 'api/services.js';
const BACKUP = 'api/services.js.bak';

let src = fs.readFileSync(FILE, 'utf8');

if (!fs.existsSync(BACKUP)) {
  fs.writeFileSync(BACKUP, src);
  console.log('✅ Backup created at ' + BACKUP);
}

let changes = 0;

function patch(label, finder, replacer) {
  const before = src;
  src = src.replace(finder, replacer);
  if (src !== before) {
    changes++;
    console.log('✅ Patched: ' + label);
  } else {
    console.warn('⚠ No change for: ' + label + ' (already patched or marker missing)');
  }
}

// ─────────────────────────────────────────────────────
// 1. admin-kyc-decide
// Find the notification insertOne() block, then add email before the return.
// ─────────────────────────────────────────────────────
patch(
  'admin-kyc-decide',
  /(action === "admin-kyc-decide"[\s\S]*?await db\.collection\("notifications"\)\.insertOne\(\{[\s\S]*?\}\);)(\s*)(return res\.status\(200\)\.json\(\{ success: true \}\);)/,
  (m, notif, gap, ret) => {
    if (m.includes('kycApprovedEmail(')) return m;
    return notif + `

      // 📧 Email user about KYC decision
      try {
        const u = await db.collection("users").findOne(
          { _id: targetId },
          { projection: { email: 1, firstName: 1, lastName: 1 } }
        );
        if (u?.email) {
          const tpl = decision === "approved"
            ? kycApprovedEmail({ name: \`\${u.firstName || ""} \${u.lastName || ""}\`.trim() })
            : kycRejectedEmail({ name: \`\${u.firstName || ""} \${u.lastName || ""}\`.trim(), reason: note || null });
          sendEmail({ to: u.email, subject: tpl.subject, html: tpl.html })
            .catch(e => console.error("[admin-kyc-decide] email failed:", e?.message));
        }
      } catch (e) { console.error("[admin-kyc-decide] email build failed:", e?.message); }

      ` + ret;
  }
);

// ─────────────────────────────────────────────────────
// 2. admin-fee-enable
// ─────────────────────────────────────────────────────
patch(
  'admin-fee-enable',
  /(action === "admin-fee-enable"[\s\S]*?await db\.collection\("notifications"\)\.insertOne\(\{[\s\S]*?\}\);)(\s*)(return res\.status\(200\)\.json\(\{ success: true \}\);)/,
  (m, notif, gap, ret) => {
    if (m.includes('complianceFeeEmail(')) return m;
    return notif + `

      // 📧 Email user about new compliance fee
      try {
        const u = await db.collection("users").findOne(
          { _id: new ObjectId(targetUserId) },
          { projection: { email: 1, firstName: 1, lastName: 1 } }
        );
        if (u?.email) {
          const tpl = complianceFeeEmail({
            name: \`\${u.firstName || ""} \${u.lastName || ""}\`.trim(),
            feeName: String(feeType).replace(/_/g, " ").replace(/\\b\\w/g, c => c.toUpperCase()),
            amount: Number(amount),
            currency: currency || "USD",
            reason: reason || null,
          });
          sendEmail({ to: u.email, subject: tpl.subject, html: tpl.html })
            .catch(e => console.error("[admin-fee-enable] email failed:", e?.message));
        }
      } catch (e) { console.error("[admin-fee-enable] email build failed:", e?.message); }

      ` + ret;
  }
);

// ─────────────────────────────────────────────────────
// 3. admin-wire-decide
// ─────────────────────────────────────────────────────
patch(
  'admin-wire-decide',
  /(action === "admin-wire-decide"[\s\S]*?await db\.collection\("notifications"\)\.insertOne\(\{[\s\S]*?\}\);)/,
  (m, notif) => {
    if (m.includes('wireApprovedEmail(') || m.includes('wireRejectedEmail(')) return m;
    return notif + `

      // 📧 Email user about wire decision
      try {
        const u = await db.collection("users").findOne(
          { _id: tr.userId },
          { projection: { email: 1, firstName: 1, lastName: 1 } }
        );
        if (u?.email) {
          const beneficiary = tr?.bankDetails?.holderName || null;
          const ref = tr._id.toString().slice(-10).toUpperCase();
          const tpl = decision === "completed"
            ? wireApprovedEmail({
                name: \`\${u.firstName || ""} \${u.lastName || ""}\`.trim(),
                amount: tr.amount, currency: tr.currency,
                beneficiary, reference: ref,
              })
            : wireRejectedEmail({
                name: \`\${u.firstName || ""} \${u.lastName || ""}\`.trim(),
                amount: tr.amount, currency: tr.currency,
                reason: note || null, reference: ref,
              });
          sendEmail({ to: u.email, subject: tpl.subject, html: tpl.html })
            .catch(e => console.error("[admin-wire-decide] email failed:", e?.message));
        }
      } catch (e) { console.error("[admin-wire-decide] email build failed:", e?.message); }
`;
  }
);

// ─────────────────────────────────────────────────────
// 4. admin-cashout-decide
// ─────────────────────────────────────────────────────
patch(
  'admin-cashout-decide',
  /(action === "admin-cashout-decide"[\s\S]*?await db\.collection\("notifications"\)\.insertOne\(\{[\s\S]*?\}\);)/,
  (m, notif) => {
    if (m.includes('cryptoCashoutApprovedEmail(') || m.includes('cryptoCashoutRejectedEmail(')) return m;
    return notif + `

      // 📧 Email user about crypto cashout decision
      try {
        const u = await db.collection("users").findOne(
          { _id: co.userId },
          { projection: { email: 1, firstName: 1, lastName: 1 } }
        );
        if (u?.email) {
          const ref = co._id.toString().slice(-10).toUpperCase();
          const tpl = decision === "completed"
            ? cryptoCashoutApprovedEmail({
                name: \`\${u.firstName || ""} \${u.lastName || ""}\`.trim(),
                amount: co.amount, currency: co.currency,
                asset: co.network, network: co.network,
                walletAddress: co.walletAddress,
                reference: ref,
              })
            : cryptoCashoutRejectedEmail({
                name: \`\${u.firstName || ""} \${u.lastName || ""}\`.trim(),
                amount: co.amount, currency: co.currency,
                asset: co.network,
                reason: note || null, reference: ref,
              });
          sendEmail({ to: u.email, subject: tpl.subject, html: tpl.html })
            .catch(e => console.error("[admin-cashout-decide] email failed:", e?.message));
        }
      } catch (e) { console.error("[admin-cashout-decide] email build failed:", e?.message); }
`;
  }
);

// ─────────────────────────────────────────────────────
// 5. admin-deposit-decide  (only on approve)
// ─────────────────────────────────────────────────────
patch(
  'admin-deposit-decide',
  /(action === "admin-deposit-decide"[\s\S]*?await db\.collection\("notifications"\)\.insertOne\(\{[\s\S]*?\}\);)/,
  (m, notif) => {
    if (m.includes('depositConfirmedEmail(')) return m;
    return notif + `

      // 📧 Email user when deposit is confirmed
      try {
        if (decision === "completed") {
          const u = await db.collection("users").findOne(
            { _id: dep.userId },
            { projection: { email: 1, firstName: 1, lastName: 1 } }
          );
          if (u?.email) {
            const acct = await db.collection("accounts").findOne({ userId: dep.userId, status: "active" });
            const ref = dep._id.toString().slice(-10).toUpperCase();
            const tpl = depositConfirmedEmail({
              name: \`\${u.firstName || ""} \${u.lastName || ""}\`.trim(),
              amount: dep.amount,
              currency: dep.currency,
              newBalance: acct?.balance ?? dep.amount,
              method: dep.method === "wire" ? "Bank Wire" : "Crypto",
              reference: ref,
            });
            sendEmail({ to: u.email, subject: tpl.subject, html: tpl.html })
              .catch(e => console.error("[admin-deposit-decide] email failed:", e?.message));
          }
        }
      } catch (e) { console.error("[admin-deposit-decide] email build failed:", e?.message); }
`;
  }
);

fs.writeFileSync(FILE, src);
console.log('\n🎉 Done — ' + changes + ' patch(es) applied');
