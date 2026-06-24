// scripts/upload-logo-to-cloudinary.js
// Generates the "crownbridge" wordmark as SVG and uploads to Cloudinary.
// Uses Quicksand-style geometry baked into the SVG paths.

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { v2 as cloudinary } from 'cloudinary';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
dotenv.config({ path: path.join(projectRoot, '.env.local') });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ── SVG of "crownbridge" wordmark ──
// We use the Quicksand font via Google Fonts inside the SVG, so when Cloudinary
// rasterizes it to PNG, the font is embedded properly.
// Color = navy (#0a1226), weight = 300 (light)
const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="280" height="44" viewBox="0 0 280 44">
  <defs>
    <style type="text/css"><![CDATA[
      @import url('https://fonts.googleapis.com/css2?family=Quicksand:wght@300;400&display=swap');
      .wordmark {
        font-family: 'Quicksand', 'Helvetica Neue', Helvetica, Arial, sans-serif;
        font-weight: 300;
        font-size: 28px;
        fill: #0a1226;
        letter-spacing: 0.5px;
      }
    ]]></style>
  </defs>
  <text x="0" y="32" class="wordmark">crownbridge</text>
</svg>`;

async function main() {
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    console.error('❌ Cloudinary env vars missing in .env.local');
    process.exit(1);
  }

  console.log('📤 Uploading wordmark SVG to Cloudinary...');

  try {
    // Upload as PNG (Cloudinary auto-rasterizes SVG)
    const buffer = Buffer.from(svg, 'utf8');
    const dataUri = `data:image/svg+xml;base64,${buffer.toString('base64')}`;

    const result = await cloudinary.uploader.upload(dataUri, {
      folder: 'crownbridge/brand',
      public_id: 'wordmark-navy',
      overwrite: true,
      format: 'png',
      transformation: [
        { width: 560, crop: 'scale' }, // hi-res for retina
        { background: 'transparent' },
      ],
    });

    console.log('\n✅ Uploaded!');
    console.log('   URL:', result.secure_url);
    console.log('   Width:', result.width, 'Height:', result.height);
    console.log('\n📋 Copy this URL into api/_lib/emailTemplates/_base.js:');
    console.log('   const WORDMARK_URL =', JSON.stringify(result.secure_url) + ';');
  } catch (err) {
    console.error('❌ Upload failed:', err?.message || err);
    process.exit(1);
  }
}

main();
