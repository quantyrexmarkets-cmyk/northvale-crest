import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env.local') });

console.log('🧪 Testing import of api/auth/me.js handler...');

try {
  const mod = await import('../api/auth/me.js');
  console.log('✅ me.js imports OK');
  console.log('   default export:', typeof mod.default);

  // Now test actually running the handler with a fake resend-code request
  console.log('\n🧪 Calling handler with resend-code action...');
  const fakeReq = {
    method: 'POST',
    query: { action: 'resend-code' },
    body: { email: 'kelvinreqp@gmail.com' },
    headers: {},
  };
  const fakeRes = {
    statusCode: 200,
    headers: {},
    setHeader(k, v) { this.headers[k] = v; },
    status(code) { this.statusCode = code; return this; },
    json(data) { console.log('   Response:', this.statusCode, data); return this; },
    end() { console.log('   Response ended:', this.statusCode); return this; },
  };

  await mod.default(fakeReq, fakeRes);
  console.log('✅ Handler ran without throwing');
} catch (err) {
  console.error('💥 CAUGHT ERROR:', err.message);
  console.error('Stack:', err.stack);
}
