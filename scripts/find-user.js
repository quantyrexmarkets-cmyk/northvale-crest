import { MongoClient } from "mongodb";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env.local") });

const email = process.argv[2];
if (!email) { console.error("Usage: node scripts/find-user.js <email>"); process.exit(1); }

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const db = client.db("crownbridge");

const exact = await db.collection("users").findOne({ email });
const lower = await db.collection("users").findOne({ email: email.toLowerCase() });
const regex = await db.collection("users").find({ email: { $regex: email.split('@')[0], $options: 'i' } }).limit(5).toArray();

console.log("Exact match:", exact ? `✓ ${exact.email} (id: ${exact._id})` : "✗ none");
console.log("Lowercase match:", lower ? `✓ ${lower.email} (id: ${lower._id})` : "✗ none");
console.log("Regex (similar):", regex.length, "results");
regex.forEach(u => console.log("  -", u.email));

await client.close();
