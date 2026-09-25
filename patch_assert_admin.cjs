const fs = require('fs');
const filePath = 'api/services.js';
let code = fs.readFileSync(filePath, 'utf8');

const oldAssert = `const assertAdmin = async () => {
      const u = await db.collection("users").findOne({ _id: userId });
      if (!u) return { ok: false, error: "User not found" };
      const isAdmin = u.role === "admin" || (u.email || "").toLowerCase() === ADMIN_EMAIL.toLowerCase();
      if (!isAdmin) return { ok: false, error: "Admin access required" };
      // Auto-promote hardcoded admin
      if ((u.email || "").toLowerCase() === ADMIN_EMAIL.toLowerCase() && u.role !== "admin") {
        await db.collection("users").updateOne({ _id: userId }, { $set: { role: "admin" } });
      }
      return { ok: true, user: u };
    };`;

const newAssert = `const assertAdmin = async () => {
      const rawId = String(auth?.userId || "").trim();
      const idQueries = [{ _id: rawId }];
      if (rawId.length === 24 && /^[0-9a-fA-F]{24}$/.test(rawId)) {
        try { idQueries.push({ _id: new ObjectId(rawId) }); } catch (e) {}
      }
      const u = await db.collection("users").findOne({ $or: idQueries });
      if (!u) return { ok: false, error: "User not found" };
      const isAdmin = u.role === "admin" || (u.email || "").toLowerCase() === ADMIN_EMAIL.toLowerCase();
      if (!isAdmin) return { ok: false, error: "Admin access required" };
      if ((u.email || "").toLowerCase() === ADMIN_EMAIL.toLowerCase() && u.role !== "admin") {
        await db.collection("users").updateOne({ _id: u._id }, { $set: { role: "admin" } });
      }
      return { ok: true, user: u };
    };`;

if (code.includes(oldAssert)) {
  code = code.replace(oldAssert, newAssert);
  fs.writeFileSync(filePath, code, 'utf8');
  console.log("Successfully patched assertAdmin in api/services.js!");
} else {
  console.log("assertAdmin match not exact, replacing via regex...");
  const regex = /const assertAdmin = async \(\) => \{[\s\S]*?return \{ ok: true, user: u \};[\s\S]*?\};/;
  code = code.replace(regex, newAssert);
  fs.writeFileSync(filePath, code, 'utf8');
  console.log("Successfully replaced assertAdmin via regex!");
}
