const fs = require('fs');
const path = require('path');

const filePath = path.join(process.cwd(), 'api/services.js');
let code = fs.readFileSync(filePath, 'utf8');

// The unified, clean version of the code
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

// Identify the start of the first block and the end of the last block
const firstOccur = code.indexOf('if (req.method === "GET" && action === "user-transfer-detail")');
const lastOccur = code.lastIndexOf('if (req.method === "GET" && action === "user-transfer-detail")');

if (firstOccur === -1) {
  console.log("Could not find the target block to replace.");
  process.exit(1);
}

// Find the end of that final block by looking for the last res.status(500) block after it
const endSearchStr = 'return res.status(500).json({ error: err.message || "Failed to fetch transfer detail" });';
const lastEndPos = code.indexOf('}', code.lastIndexOf(endSearchStr)) + 1;

const newCode = code.substring(0, firstOccur) + cleanHandler + code.substring(lastEndPos);
fs.writeFileSync(filePath, newCode);
console.log("Successfully removed all duplicates and applied clean handler.");
