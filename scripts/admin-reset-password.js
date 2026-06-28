// scripts/admin-reset-password.js
// Usage: node scripts/admin-reset-password.js <email> <new-password>
import { MongoClient } from "mongodb";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env.local") });

const [email, newPassword] = process.argv.slice(2);

if (!email || !newPassword) {
  console.error("Usage: node scripts/admin-reset-password.js <email> <new-password>");
  process.exit(1);
}

if (newPassword.length < 8) {
  console.error("Password must be at least 8 characters.");
  process.exit(1);
}

if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI not set in .env.local");
  process.exit(1);
}

const client = new MongoClient(process.env.MONGODB_URI);

try {
  await client.connect();
  const db = client.db("crownbridge");
  const users = db.collection("users");

  const user = await users.findOne({ email: email.toLowerCase() });
  if (!user) {
    console.error(`✗ No user found with email: ${email}`);
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);

  const result = await users.updateOne(
    { _id: user._id },
    {
      $set: {
        passwordHash,
        passwordResetAt: new Date(),
        passwordResetBy: "admin-script",
      },
      $unset: { loginChallenge: "" },
    }
  );

  if (result.modifiedCount === 1) {
    console.log("");
    console.log("✓ Password reset successfully");
    console.log("  User:       " + (user.firstName || "") + " " + (user.lastName || "") + " (" + user.email + ")");
    console.log("  Account ID: " + (user.role === "admin" ? "(admin)" : ""));
    console.log("  New password: " + newPassword);
    console.log("");
    console.log("Give this password to the user and instruct them to change it after login.");
  } else {
    console.error("✗ Update failed");
  }
} catch (err) {
  console.error("✗ Error:", err.message);
  process.exit(1);
} finally {
  await client.close();
}
