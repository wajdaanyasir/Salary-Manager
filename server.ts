import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), 'server_db.json');

app.use(express.json({ limit: '10mb' }));

// Helper to read server DB
function readServerDb() {
  if (fs.existsSync(DB_FILE)) {
    try {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(content);
    } catch (e) {
      console.error('Failed to parse server_db.json:', e);
    }
  }
  return null;
}

// Helper to write server DB
function writeServerDb(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (e) {
    console.error('Failed to write server_db.json:', e);
    return false;
  }
}

// API Routes
app.get('/api/db', (req, res) => {
  const dbData = readServerDb();
  if (dbData) {
    res.json({ success: true, data: dbData });
  } else {
    res.json({ success: true, data: null });
  }
});

app.post('/api/db', (req, res) => {
  const data = req.body;
  if (!data || typeof data !== 'object') {
    return res.status(400).json({ success: false, error: 'Invalid data format' });
  }
  const success = writeServerDb(data);
  if (success) {
    res.json({ success: true, message: 'Server database updated successfully' });
  } else {
    res.status(500).json({ success: false, error: 'Failed to write to database' });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
