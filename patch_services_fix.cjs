const fs = require('fs');
const path = require('path');

const filePath = path.join(process.cwd(), 'api/services.js');
let code = fs.readFileSync(filePath, 'utf8');

// The single unified, clean handler
const cleanHandler = `
    // ── USER: detail for a single wire transfer ──
    if (req.method === "GET" && action === "user-transfer-detail") {
      try {
        const { id } = req.query;
        if (!id) return res.status(400).json({ error: "id required" });

        // Normalize ID: Remove common prefixes and whitespace
        const cleanId = String(id).replace(/^(wire_|gtx_|tx-)/, "").trim();
        const rawId = String(id).trim();

        // 1. Build a flexible list of possible ID matches
        const { ObjectId } = require("mongodb");
        const idMatches = [
          { _id: rawId },
          { _id: cleanId },
          { id: rawId },
          { id: cleanId },
          { reference: rawId },
          { reference: cleanId },
          { wireId: rawId },
          { wireId: cleanId }
        ];

        // Add MongoDB ObjectId versions if the strings are valid 24-char hex
        if (cleanId.length === 24 && /^[0-9a-fA-F]{24}$/.test(cleanId)) {
          try { idMatches.push({ _id: new ObjectId(cleanId) }); } catch (e) {}
        }
        if (rawId.length === 24 && /^[0-9a-fA-F]{24}$/.test(rawId)) {
          try { idMatches.push({ _id: new ObjectId(rawId) }); } catch (e) {}
        }

        // 2. Query 'external_transfers' (Main Wire table)
        let tr = await db.collection("external_transfers").findOne({ $or: idMatches });

        // 3. Fallback to 'transactions' (General history table) if not found
        if (!tr) {
          const txMatch = await db.collection("transactions").findOne({ $or: idMatches });
          if (txMatch) {
            tr = {
              _id: txMatch._id,
              amount: txMatch.amount,
              currency: txMatch.currency || "INR",
              status: txMatch.status || "completed",
              createdAt: txMatch.createdAt || txMatch.date,
              bankDetails: {
                bankName: txMatch.bankName || txMatch.merchant || "Bank Transfer",
                holderName: txMatch.beneficiaryName || txMatch.title || "Beneficiary",
                accountNumber: txMatch.accountNumber || "N/A"
              },
              reason: txMatch.note || txMatch.memo || "Wire Transfer",
              requirement: txMatch.requirement || null
            };
          }
        }

        if (!tr) {
          return res.status(404).json({ error: "Transfer not found" });
        }

        // 4. Check for Deposit/Validation requirements
        let paymentSettings = null;
        if (tr.requirement && tr.requirement.status === "pending") {
          try {
            paymentSettings = await db.collection("settings").findOne({ _id: "payment_methods" });
          } catch (e) {}
        }

        return res.status(200).json({
          transfer: {
            id: (tr._id || tr.id || cleanId).toString(),
            amount: tr.amount || 0,
            currency: tr.currency || "INR",
            status: tr.status || "processing",
            bankDetails: tr.bankDetails || {},
            reason: tr.reason || null,
            decisionNote: tr.decisionNote || null,
            decidedAt: tr.decidedAt || null,
            createdAt: tr.createdAt || new Date().toISOString(),
            updatedAt: tr.updatedAt || null,
            requirement: tr.requirement || null,
          },
          paymentMethods: paymentSettings ? (paymentSettings.wire || null) : null
        });
      } catch (err) {
        console.error("user-transfer-detail error:", err);
        return res.status(500).json({ error: "Internal server error fetching transfer details" });
      }
    }
`;

// Locate start of first block and end of last block
const targetStr = 'action === "user-transfer-detail"';
const firstOccur = code.indexOf(targetStr);
const lastOccur = code.lastIndexOf(targetStr);

console.log(`First occurrence index: ${firstOccur}`);
console.log(`Last occurrence index: ${lastOccur}`);

if (firstOccur === -1) {
  console.error("user-transfer-detail not found in file.");
  process.exit(1);
}

// Find line start before first occurrence
let startPos = code.lastIndexOf('\n', firstOccur);
if (startPos === -1) startPos = firstOccur;

// Find the end of the last block matching action === "user-transfer-detail"
const searchAfter = code.indexOf('return res.status(500)', lastOccur);
let endPos = code.indexOf('}', searchAfter) + 1;
// Consume closing brace and space/newline if present
if (code[endPos] === '\n') endPos++;

console.log(`Replacing range from index ${startPos} to ${endPos}...`);

const newCode = code.substring(0, startPos) + "\n" + cleanHandler + "\n" + code.substring(endPos);
fs.writeFileSync(filePath, newCode, 'utf8');
console.log("Successfully replaced duplicate blocks with single clean user-transfer-detail handler!");
