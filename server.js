import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Dynamic API Handler for all /api routes
app.all('/api/*', async (req, res) => {
  try {
    const rawPath = req.path.replace(/^\/api\/?/, '');
    
    // Check possible matching file paths:
    // 1. api/{path}.js
    // 2. api/{path}/index.js
    let targetFile = path.join(__dirname, 'api', `${rawPath}.js`);
    if (!fs.existsSync(targetFile)) {
      targetFile = path.join(__dirname, 'api', rawPath, 'index.js');
    }

    if (fs.existsSync(targetFile)) {
      const moduleUrl = pathToFileURL(targetFile).href;
      const handlerModule = await import(moduleUrl);
      const handler = handlerModule.default || handlerModule;
      if (typeof handler === 'function') {
        return await handler(req, res);
      }
    }

    res.status(404).json({ error: 'API endpoint not found' });
  } catch (err) {
    console.error(`[API Error] ${req.method} ${req.path}:`, err);
    if (!res.headersSent) {
      res.status(500).json({ error: err.message || 'Internal server error' });
    }
  }
});

// Serve frontend static build files
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));

// SPA fallback: send dist/index.html for any frontend route
app.get('*', (req, res) => {
  const indexHtml = path.join(distPath, 'index.html');
  if (fs.existsSync(indexHtml)) {
    res.sendFile(indexHtml);
  } else {
    res.status(500).send('Frontend not built. Please run "npm run build" first.');
  }
});

app.listen(PORT, () => {
  console.log(`🚀 CrownBridge Pro running on port ${PORT}`);
});
