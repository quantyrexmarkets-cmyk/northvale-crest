import { Resend } from "resend";

export const EMAIL_CONFIG = {
  from: process.env.FROM_EMAIL || "Northvale Crest Capital <security@northvalecrestpro.cc>",
  supportEmail: "support@northvalecrestpro.cc",
  appName: "Northvale Crest Capital",
  bankName: "Northvale Crest Capital",
  shortName: "Northvale Crest",
  websiteUrl: "https://northvalecrestpro.cc",
  appUrl: "https://northvalecrestpro.cc",
  logoUrl: "https://northvalecrestpro.cc/images/logo.png",
  year: new Date().getFullYear(),
};

let resendClient = null;

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("⚠️ [email] RESEND_API_KEY is not set in environment.");
    return null;
  }
  if (!resendClient) {
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

export async function sendEmail({ to, subject, html, text, from }) {
  try {
    const client = getResendClient();
    if (!client) {
      console.warn(`⚠️ [email] Skipped sending to ${to} (No API Key)`);
      return { success: false, error: "RESEND_API_KEY not configured" };
    }

    const sender = from || EMAIL_CONFIG.from;

    const result = await client.emails.send({
      from: sender,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      text: text || undefined,
    });

    console.log(`✅ [email] Sent successfully to ${to}: ${result?.data?.id || "OK"}`);
    return { success: true, data: result };
  } catch (err) {
    console.error(`❌ [email] Error sending to ${to}:`, err?.message || err);
    return { success: false, error: err?.message || String(err) };
  }
}
