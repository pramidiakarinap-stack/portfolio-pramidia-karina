// ================================================================
// PRAMIDIA KARINA — PORTFOLIO SERVER (Express)
// Melayani index.html, admin.html, css/, js/, assets/ sebagai file
// statis, plus API untuk baca/tulis data.json dan upload gambar
// proyek ke assets/images/.
// ================================================================

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs/promises');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 1717;

const DATA_FILE = path.join(__dirname, 'data.json');
const IMAGES_DIR = path.join(__dirname, 'assets', 'images');
const ALLOWED_IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg']);

// ---------- Login admin (username/password tetap, tanpa database) ----------
const ADMIN_USERNAME = 'iyenggendut';
const ADMIN_PASSWORD = '172000';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 jam

// Sesi login aktif disimpan di memori server: token -> waktu login dibuat.
// Cukup untuk panel admin single-user ini; direset kalau server di-restart
// (pengguna tinggal login ulang).
const activeSessions = new Map();

function createSessionToken(){
  const token = crypto.randomBytes(32).toString('hex');
  activeSessions.set(token, Date.now());
  return token;
}

function isValidSession(token){
  if (!token || !activeSessions.has(token)) return false;
  const createdAt = activeSessions.get(token);
  if (Date.now() - createdAt > SESSION_TTL_MS) {
    activeSessions.delete(token);
    return false;
  }
  return true;
}

function getBearerToken(req){
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7).trim() : null;
}

// Lindungi endpoint yang mengubah data (upload gambar & simpan data.json) —
// wajib header "Authorization: Bearer <token>" dari sesi login yang valid.
function requireAuth(req, res, next){
  if (isValidSession(getBearerToken(req))) return next();
  res.status(401).json({ error: 'Sesi tidak valid — silakan login kembali.' });
}

app.use(express.json({ limit: '2mb' }));

// Cegah file internal server (source code / data mentah) diakses langsung lewat URL.
const BLOCKED_PATHS = new Set(['/server.js', '/package.json', '/package-lock.json', '/data.json']);
app.use((req, res, next) => {
  if (BLOCKED_PATHS.has(req.path) || req.path.startsWith('/node_modules')) {
    return res.status(404).send('Not found');
  }
  next();
});

// Rute eksplisit untuk "/" — memastikan index.html selalu terkirim di
// lingkungan serverless (mis. Vercel) walau static file serving bawaan
// bermasalah, supaya tidak muncul error "Cannot GET /".
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Rute clean URL untuk panel admin — bisa diakses lewat /admin (tanpa
// ekstensi .html), tetap melayani admin.html yang sama.
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

// Sajikan seluruh halaman & aset statis (index.html, admin.html, css/, js/, assets/).
app.use(express.static(__dirname, { index: 'index.html' }));

// ---------- Upload gambar (Multer) ----------
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, IMAGES_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_IMAGE_EXT.has(ext) ? ext : '';
    cb(null, crypto.randomUUID() + safeExt);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Hanya file gambar yang diperbolehkan.'));
    }
    cb(null, true);
  }
});

// ---------- API: autentikasi admin ----------
app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    return res.json({ success: true, token: createSessionToken() });
  }
  res.status(401).json({ success: false, error: 'Username atau password salah!' });
});

app.post('/api/logout', (req, res) => {
  const token = getBearerToken(req);
  if (token) activeSessions.delete(token);
  res.json({ success: true });
});

// Dipakai frontend admin.html untuk memverifikasi token tersimpan di
// localStorage masih valid (mis. setelah server restart / sesi kedaluwarsa)
// sebelum menampilkan dashboard.
app.get('/api/verify', requireAuth, (req, res) => {
  res.json({ success: true });
});

// ---------- API: data portofolio ----------
app.get('/api/data', async (req, res) => {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf-8');
    res.type('application/json').send(raw);
  } catch (err) {
    console.error('Gagal membaca data.json:', err);
    res.status(500).json({ error: 'Gagal membaca data.json' });
  }
});

app.post('/api/data', requireAuth, async (req, res) => {
  const data = req.body;
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return res.status(400).json({ error: 'Payload data tidak valid.' });
  }
  try {
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    res.json({ success: true });
  } catch (err) {
    console.error('Gagal menulis data.json:', err);
    res.status(500).json({ error: 'Gagal menyimpan data.json' });
  }
});

// ---------- API: upload gambar ----------
app.post('/api/upload', requireAuth, (req, res) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, error: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Tidak ada file yang diunggah.' });
    }
    res.json({ success: true, url: '/assets/images/' + req.file.filename });
  });
});

// app.listen() cuma dijalankan saat server.js dieksekusi langsung (mis.
// `node server.js` / `npm start` lokal) — bukan saat di-require sebagai
// serverless function handler oleh Vercel (@vercel/node).
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server portofolio berjalan di http://localhost:${PORT}`);
  });
}

module.exports = app;
