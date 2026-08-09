import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const DB_FILE = path.join(DATA_DIR, 'progress.json');
const QUESTIONS_FILE = path.join(DATA_DIR, 'custom-questions.json');

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ updatedAt: null, progress: null }, null, 2));
  }
  if (!fs.existsSync(QUESTIONS_FILE)) {
    fs.writeFileSync(
      QUESTIONS_FILE,
      JSON.stringify({ version: 1, updatedAt: null, questions: [] }, null, 2),
    );
  }
}

function readDb() {
  ensureStore();
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch {
    return { updatedAt: null, progress: null };
  }
}

function writeDb(progress) {
  ensureStore();
  const payload = {
    updatedAt: new Date().toISOString(),
    progress,
  };
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(payload, null, 2));
  fs.renameSync(tmp, DB_FILE);
  return payload;
}

function readQuestionsDb() {
  ensureStore();
  try {
    const raw = JSON.parse(fs.readFileSync(QUESTIONS_FILE, 'utf8'));
    const questions = Array.isArray(raw?.questions) ? raw.questions : Array.isArray(raw) ? raw : [];
    return {
      version: 1,
      updatedAt: raw?.updatedAt || null,
      questions,
    };
  } catch {
    return { version: 1, updatedAt: null, questions: [] };
  }
}

function writeQuestionsDb(questions) {
  ensureStore();
  const payload = {
    version: 1,
    updatedAt: new Date().toISOString(),
    questions: Array.isArray(questions) ? questions : [],
  };
  const tmp = `${QUESTIONS_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(payload, null, 2));
  fs.renameSync(tmp, QUESTIONS_FILE);
  return payload;
}

export function createPersistApi() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, store: DB_FILE, questionsStore: QUESTIONS_FILE });
  });

  app.get('/api/progress', (_req, res) => {
    const db = readDb();
    res.json({
      ok: true,
      updatedAt: db.updatedAt,
      progress: db.progress,
      path: 'data/progress.json',
    });
  });

  app.put('/api/progress', (req, res) => {
    if (!req.body || typeof req.body !== 'object') {
      res.status(400).json({ ok: false, error: 'Expected progress JSON body' });
      return;
    }
    const saved = writeDb(req.body);
    res.json({ ok: true, updatedAt: saved.updatedAt, path: 'data/progress.json' });
  });

  app.get('/api/custom-questions', (_req, res) => {
    const db = readQuestionsDb();
    res.json({
      ok: true,
      version: db.version,
      updatedAt: db.updatedAt,
      questions: db.questions,
      path: 'data/custom-questions.json',
    });
  });

  app.put('/api/custom-questions', (req, res) => {
    const body = req.body;
    const list = Array.isArray(body)
      ? body
      : Array.isArray(body?.questions)
        ? body.questions
        : null;
    if (!list) {
      res.status(400).json({ ok: false, error: 'Expected { questions: [...] } JSON body' });
      return;
    }
    const saved = writeQuestionsDb(list);
    res.json({
      ok: true,
      version: saved.version,
      updatedAt: saved.updatedAt,
      count: saved.questions.length,
      path: 'data/custom-questions.json',
    });
  });

  return app;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number(process.env.PORT || 8787);
  const app = createPersistApi();
  app.listen(port, '0.0.0.0', () => {
    console.log(`[cfa-db] durable store at ${DB_FILE}`);
    console.log(`[cfa-db] questions store at ${QUESTIONS_FILE}`);
    console.log(`[cfa-db] listening on http://localhost:${port}`);
  });
}
