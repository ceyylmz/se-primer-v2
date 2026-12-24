import dotenv from 'dotenv';
dotenv.config({ path: ['.env.local', '.env'], quiet: true });
import express from 'express';
import path from 'node:path';
import { askTutor, parseRequest } from './server/tutor.ts';

const PORT = Number(process.env.PORT ?? 3000);
const app = express();
app.use(express.json({ limit: '4kb' }));

// Anahtar sunucuda kalır. Basit sınır: IP başına dakikada 20 istek. Mesajlar kaydedilmez.
const hits = new Map<string, number[]>();
app.post('/api/tutor', async (req, res) => {
  const now = Date.now(), ip = req.ip ?? '';
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  const limit = Number(process.env.TUTOR_RATE_LIMIT ?? 20);
  if (recent.length >= limit) { res.status(429).json({ error: 'Çok hızlı soru soruyorsun. Biraz bekle.' }); return; }
  if (hits.size > 5000) hits.clear();
  hits.set(ip, [...recent, now]);
  const r = parseRequest(req.body);
  if (!r) { res.status(400).json({ error: 'Geçersiz istek' }); return; }
  const out = await askTutor(r);
  if (out.source === 'hazir') console.warn(`tutor: hazır soruya düşüldü (${out.reason})`);
  res.json(out);
});

if (process.env.NODE_ENV === 'production') {
  const dist = path.join(process.cwd(), 'dist');
  app.use(express.static(dist));
  app.get('*', (_req, res) => { res.sendFile(path.join(dist, 'index.html')); });
} else {
  const { createServer } = await import('vite');
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
  app.use(vite.middlewares);
}
app.listen(PORT, '0.0.0.0', () => console.log(`SE Primer: http://localhost:${PORT} (tutor: ${process.env.GEMINI_API_KEY ? 'Gemini' : 'hazır sorular, anahtar yok'})`));
