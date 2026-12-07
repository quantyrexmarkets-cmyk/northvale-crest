const fs = require('fs');
const path = require('path');
const os = require('os');

const downloadsDir = path.join(os.homedir(), 'Downloads');
const targetDir = path.join(process.cwd(), 'public', 'images');

if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

// Find the latest WhatsApp image in Downloads
const files = fs.readdirSync(downloadsDir)
  .filter(f => /WhatsApp.*(12\.39|image|\.jpg|\.jpeg|\.png)/i.test(f))
  .map(f => ({ name: f, time: fs.statSync(path.join(downloadsDir, f)).mtime.getTime() }))
  .sort((a, b) => b.time - a.time);

if (files.length > 0) {
  const latestImg = path.join(downloadsDir, files[0].name);
  const targetImg = path.join(targetDir, 'bank-beyond-boundaries.jpg');
  fs.copyFileSync(latestImg, targetImg);
  console.log(`✅ Successfully copied '${files[0].name}' to 'public/images/bank-beyond-boundaries.jpg'!`);
} else {
  console.log("⚠️ Could not find the WhatsApp image in Downloads.");
  console.log("Please save the image manually into: public\\images\\bank-beyond-boundaries.jpg");
}
