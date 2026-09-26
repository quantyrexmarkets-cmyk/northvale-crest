const fs = require('fs');
const filePath = 'api/services.js';
let code = fs.readFileSync(filePath, 'utf8');

// Patch admin-update-tax-code
const oldTaxCodeAction = `if (req.method === "POST" && action === "admin-update-tax-code") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });
      const { userId, taxCode } = req.body || {};
      if (!userId) return res.status(400).json({ error: "Missing user ID" });

      await db.collection("users").updateOne(
        { _id: new ObjectId(userId) },
        { $set: { taxCode: taxCode || null } }
      );

      return res.status(200).json({ success: true, taxCode });
    }`;

const newTaxCodeAction = `if (req.method === "POST" && action === "admin-update-tax-code") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });
      const { userId, taxCode } = req.body || {};
      if (!userId) return res.status(400).json({ error: "Missing user ID" });

      const rawId = String(userId).trim();
      const idQueries = [{ _id: rawId }];
      if (rawId.length === 24 && /^[0-9a-fA-F]{24}$/.test(rawId)) {
        try { idQueries.push({ _id: new ObjectId(rawId) }); } catch (e) {}
      }

      const newCode = taxCode ? String(taxCode).trim().toUpperCase() : null;

      await db.collection("users").updateOne(
        { $or: idQueries },
        { $set: { taxCode: newCode, updatedAt: new Date() } }
      );

      return res.status(200).json({ success: true, taxCode: newCode });
    }`;

if (code.includes(oldTaxCodeAction)) {
  code = code.replace(oldTaxCodeAction, newTaxCodeAction);
} else {
  // Regex fallback
  const regex = /if \(req\.method === "POST" && action === "admin-update-tax-code"\) \{[\s\S]*?return res\.status\(200\)\.json\(\{ success: true, taxCode \}\);[\s\S]*?\}/;
  code = code.replace(regex, newTaxCodeAction);
}

// Patch admin-user-detail to support string or ObjectId
const oldUserDetail = `const u = await db.collection("users").findOne({ _id: new ObjectId(id) });`;
const newUserDetail = `const rawId = String(id).trim();
      const idQueries = [{ _id: rawId }];
      if (rawId.length === 24 && /^[0-9a-fA-F]{24}$/.test(rawId)) {
        try { idQueries.push({ _id: new ObjectId(rawId) }); } catch (e) {}
      }
      const u = await db.collection("users").findOne({ $or: idQueries });`;

code = code.replace(oldUserDetail, newUserDetail);

fs.writeFileSync(filePath, code, 'utf8');
console.log("Successfully patched admin-update-tax-code and admin-user-detail in api/services.js!");
