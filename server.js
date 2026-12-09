// LinguaTrack – language learning platform (MVP)
// Zero-framework Node server: node:http + SQLite (local) or Postgres/Supabase (DATABASE_URL). Run with `npm start`.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { openDb } from './db.js';
import { languages, LEVELS } from './content/index.js';
import { correctText, aiStatus } from './ai.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const DB_PATH = process.env.LT_DB || path.join(__dirname, 'data', 'linguatrack.db');

// ------------------------------------------------------------------ DB
const db = await openDb({ url: process.env.DATABASE_URL, sqlitePath: DB_PATH });
console.log(`[db] using ${db.dialect}`);
await db.exec(`
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, pass TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student', target_lang TEXT NOT NULL DEFAULT 'en',
  active INTEGER NOT NULL DEFAULT 1, weekly_goal INTEGER NOT NULL DEFAULT 3,
  created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS enrollments (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, lang TEXT NOT NULL,
  level TEXT, start_level TEXT, placement TEXT, placed_at TEXT, PRIMARY KEY (user_id, lang));
CREATE TABLE IF NOT EXISTS progress (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, lesson_id TEXT NOT NULL, lang TEXT NOT NULL,
  score INTEGER, skills TEXT, completed_at TEXT DEFAULT (datetime('now')), attempts INTEGER DEFAULT 1,
  PRIMARY KEY (user_id, lesson_id));
CREATE TABLE IF NOT EXISTS homework (
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, lang TEXT NOT NULL,
  lesson_id TEXT NOT NULL, task TEXT NOT NULL, response TEXT, done INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')), done_at TEXT);
CREATE TABLE IF NOT EXISTS srs (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, lang TEXT NOT NULL, card_id TEXT NOT NULL,
  lesson_id TEXT, front TEXT, back TEXT, example TEXT,
  ease REAL DEFAULT 2.5, ivl INTEGER DEFAULT 0, reps INTEGER DEFAULT 0, lapses INTEGER DEFAULT 0,
  due TEXT DEFAULT (date('now')), PRIMARY KEY (user_id, card_id));
CREATE TABLE IF NOT EXISTS writings (
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, lang TEXT NOT NULL,
  kind TEXT NOT NULL, ref TEXT, prompt TEXT, text TEXT NOT NULL, feedback TEXT, score INTEGER,
  parent_id INTEGER, version INTEGER DEFAULT 1, created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS activity (
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL, xp INTEGER DEFAULT 0, meta TEXT, created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS challenges (
  id INTEGER PRIMARY KEY, lang TEXT NOT NULL DEFAULT 'en', level TEXT, kind TEXT NOT NULL DEFAULT 'writing',
  title TEXT NOT NULL, description TEXT NOT NULL, starts_on TEXT NOT NULL, ends_on TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, lang TEXT NOT NULL DEFAULT 'en',
  category TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL, pinned INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY, post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, body TEXT NOT NULL, created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS likes (post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE, user_id INTEGER NOT NULL, PRIMARY KEY (post_id, user_id));
CREATE TABLE IF NOT EXISTS custom_lessons (id TEXT PRIMARY KEY, lang TEXT NOT NULL, data TEXT NOT NULL, updated_at TEXT DEFAULT (datetime('now')));
`);

const { all, get, run, insert } = db;
const J = (s, d = null) => { try { return s ? JSON.parse(s) : d; } catch { return d; } };
const today = () => new Date().toISOString().slice(0, 10);
const addDays = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };

// Seed a weekly challenge so the area is never empty.
if (!await get('SELECT id FROM challenges LIMIT 1')) {
  const monday = (() => { const d = new Date(); const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day); return d.toISOString().slice(0, 10); })();
  await run(`INSERT INTO challenges (lang, level, kind, title, description, starts_on, ends_on) VALUES (?,?,?,?,?,?,?)`,
    'en', null, 'writing', 'Tell us about a goal you achieved',
    'Write about something you achieved this year (at work, in your studies or personal life). Explain what you did, the difficulties and how you feel now. A1-A2: 60-80 words · B1-B2: 150-200 words · C1-C2: 250+ words.',
    monday, addDays(monday, 6));
  await run(`INSERT INTO challenges (lang, level, kind, title, description, starts_on, ends_on) VALUES (?,?,?,?,?,?,?)`,
    'en', null, 'speaking', 'One-minute pitch',
    'Speak for one minute presenting yourself professionally, as if you were in an interview. Use the Speaking recorder: your speech is transcribed and corrected.',
    monday, addDays(monday, 6));
}

// ------------------------------------------------------------------ Auth helpers
function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  return salt + ':' + crypto.scryptSync(pw, salt, 64).toString('hex');
}
function checkPassword(pw, stored) {
  const [salt, hash] = stored.split(':');
  const a = Buffer.from(hash, 'hex');
  const b = crypto.scryptSync(pw, salt, 64);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function parseCookies(req) {
  return Object.fromEntries((req.headers.cookie || '').split(';').map(c => c.trim().split('=').map(decodeURIComponent)).filter(p => p[0]));
}
async function currentUser(req) {
  const token = parseCookies(req).lt_session;
  if (!token) return null;
  return await get(`SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND u.active = 1`, token) || null;
}
function publicUser(u) {
  if (!u) return null;
  const { pass, ...rest } = u;
  return rest;
}

// ------------------------------------------------------------------ Content helpers
function lang(code) { return languages[code] || languages.en; }
async function lessonsFor(code) {
  const base = lang(code).lessons.map(l => ({ ...l, source: 'built-in' }));
  const custom = (await all('SELECT id, data FROM custom_lessons WHERE lang = ?', code)).map(r => ({ ...J(r.data, {}), id: r.id, source: 'custom' }));
  const map = new Map(base.map(l => [l.id, l]));
  for (const c of custom) map.set(c.id, c); // custom lesson with same id overrides built-in
  return [...map.values()].sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) || (a.order || 0) - (b.order || 0));
}
async function enrollment(userId, code) {
  return await get('SELECT * FROM enrollments WHERE user_id = ? AND lang = ?', userId, code);
}

// Build the learning track for a user: each lesson with status.
async function track(user) {
  const code = user.target_lang;
  const enr = await enrollment(user.id, code);
  const done = new Map((await all('SELECT lesson_id, score, completed_at FROM progress WHERE user_id = ? AND lang = ?', user.id, code)).map(r => [r.lesson_id, r]));
  const lessons = await lessonsFor(code);
  const startIdx = enr?.start_level ? LEVELS.indexOf(enr.start_level) : 0;
  let nextFound = false;
  const items = lessons.map((l) => {
    const p = done.get(l.id);
    const below = LEVELS.indexOf(l.level) < startIdx;
    let status;
    if (p) status = 'completed';
    else if (below) status = 'placed-out';
    else if (!nextFound) { status = 'current'; nextFound = true; }
    else status = 'locked';
    return { id: l.id, level: l.level, unit: l.unit, title: l.title, order: l.order, status, score: p?.score ?? null, source: l.source };
  });
  return { enrollment: enr, items };
}

// Spiral review: questions built from vocabulary + grammar of earlier lessons.
async function spiralReview(user, lesson) {
  const lessons = await lessonsFor(user.target_lang);
  const idx = lessons.findIndex(l => l.id === lesson.id);
  const completed = new Set((await all('SELECT lesson_id FROM progress WHERE user_id = ?', user.id)).map(r => r.lesson_id));
  let prev = lessons.slice(0, idx).filter(l => completed.has(l.id)).slice(-3);
  if (!prev.length) prev = lessons.slice(Math.max(0, idx - 2), idx); // placed-out learners still review the previous lessons
  const items = [];
  for (const p of prev) {
    const vocab = shuffle([...(p.vocabulary || [])]).slice(0, 2);
    for (const v of vocab) {
      const distractors = shuffle(lessons.flatMap(l => l.vocabulary || []).filter(x => x.term !== v.term)).slice(0, 2).map(x => x.meaning);
      const options = shuffle([v.meaning, ...distractors]);
      items.push({ from: p.title, q: `What does "${v.term}" mean?`, options, answer: options.indexOf(v.meaning), skill: 'vocabulary' });
    }
    const g = shuffle([...(p.grammar?.exercise || [])])[0];
    if (g) items.push({ from: p.title, ...g, skill: 'grammar' });
  }
  return shuffle(items).slice(0, 6);
}
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

async function addActivity(userId, kind, xp, meta) {
  await run('INSERT INTO activity (user_id, kind, xp, meta) VALUES (?,?,?,?)', userId, kind, xp, meta ? JSON.stringify(meta) : null);
}
async function streak(userId) {
  const days = (await all(`SELECT DISTINCT substr(created_at, 1, 10) d FROM activity WHERE user_id = ? ORDER BY d DESC LIMIT 400`, userId)).map(r => r.d);
  if (!days.length) return 0;
  let s = 0; let cursor = today();
  if (days[0] !== cursor) { cursor = addDays(cursor, -1); if (days[0] !== cursor) return 0; }
  for (const d of days) { if (d === cursor) { s++; cursor = addDays(cursor, -1); } else break; }
  return s;
}

// ------------------------------------------------------------------ HTTP helpers
function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
  res.end(JSON.stringify(data));
}
async function body(req) {
  let raw = '';
  for await (const chunk of req) { raw += chunk; if (raw.length > 1e6) throw new Error('Body too large'); }
  return raw ? JSON.parse(raw) : {};
}
class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const need = (cond, status, msg) => { if (!cond) throw new HttpError(status, msg); };
const clean = (s, max = 5000) => String(s ?? '').trim().slice(0, max);

const routes = [];
const route = (method, pattern, handler, opts = {}) => {
  const keys = [];
  const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '$');
  routes.push({ method, re, keys, handler, ...opts });
};

// ------------------------------------------------------------------ Routes: auth
const isHttps = (req) => req.headers['x-forwarded-proto'] === 'https' || req.socket.encrypted;
const sessionCookie = (req, token) => `lt_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${isHttps(req) ? '; Secure' : ''}`;
route('POST', '/api/register', async ({ req, res }) => {
  const b = await body(req);
  const name = clean(b.name, 80), email = clean(b.email, 200).toLowerCase(), password = String(b.password || '');
  need(name && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email), 400, 'Please enter your name and a valid email.');
  need(password.length >= 8, 400, 'Password must have at least 8 characters.');
  need(!await get('SELECT id FROM users WHERE email = ?', email), 409, 'This email is already registered.');
  // ADMIN_EMAIL (comma-separated) decides who is admin. Without it (local use), the first account is admin.
  const adminEmails = (process.env.ADMIN_EMAIL || '').toLowerCase().split(',').map(e => e.trim()).filter(Boolean);
  const isAdmin = adminEmails.length ? adminEmails.includes(email) : !await get('SELECT id FROM users LIMIT 1');
  const newId = await insert('INSERT INTO users (name, email, pass, role) VALUES (?,?,?,?)', name, email, hashPassword(password), isAdmin ? 'admin' : 'student');
  const token = crypto.randomBytes(32).toString('hex');
  await run('INSERT INTO sessions (token, user_id) VALUES (?,?)', token, newId);
  send(res, 200, { user: publicUser(await get('SELECT * FROM users WHERE id = ?', newId)) }, { 'Set-Cookie': sessionCookie(req, token) });
}, { public: true });

route('POST', '/api/login', async ({ req, res }) => {
  const b = await body(req);
  const u = await get('SELECT * FROM users WHERE email = ?', clean(b.email).toLowerCase());
  need(u && checkPassword(String(b.password || ''), u.pass), 401, 'Wrong email or password.');
  need(u.active, 403, 'This account is deactivated. Contact the administrator.');
  const token = crypto.randomBytes(32).toString('hex');
  await run('INSERT INTO sessions (token, user_id) VALUES (?,?)', token, u.id);
  send(res, 200, { user: publicUser(u) }, { 'Set-Cookie': sessionCookie(req, token) });
}, { public: true });

route('POST', '/api/logout', async ({ req, res }) => {
  const token = parseCookies(req).lt_session;
  if (token) await run('DELETE FROM sessions WHERE token = ?', token);
  send(res, 200, { ok: true }, { 'Set-Cookie': 'lt_session=; Path=/; Max-Age=0' });
}, { public: true });

route('GET', '/api/me', async ({ res, user }) => {
  const enr = user ? await enrollment(user.id, user.target_lang) : null;
  send(res, 200, {
    user: publicUser(user), enrollment: enr,
    languages: Object.values(languages).map(l => l.meta),
    ai: aiStatus(),
  });
}, { public: true });

route('PUT', '/api/me', async ({ req, res, user }) => {
  const b = await body(req);
  if (b.target_lang) {
    need(languages[b.target_lang]?.meta.available, 400, 'This language is coming soon.');
    await run('UPDATE users SET target_lang = ? WHERE id = ?', b.target_lang, user.id);
  }
  if (b.weekly_goal) await run('UPDATE users SET weekly_goal = ? WHERE id = ?', Math.max(1, Math.min(14, Number(b.weekly_goal) || 3)), user.id);
  if (b.name) await run('UPDATE users SET name = ? WHERE id = ?', clean(b.name, 80), user.id);
  send(res, 200, { user: publicUser(await get('SELECT * FROM users WHERE id = ?', user.id)) });
});

// ------------------------------------------------------------------ Placement test
// Options are shuffled with a per-user seed so the correct answer is never in a
// predictable position, and the same order is used when grading.
function seededPerm(seed, n) {
  const idx = [...Array(n).keys()];
  let x = parseInt(crypto.createHash('sha256').update(seed).digest('hex').slice(0, 8), 16);
  for (let i = n - 1; i > 0; i--) { x = (x * 1103515245 + 12345) >>> 0; const j = x % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx; // idx[displayPos] = originalIndex
}
const presentOptions = (item, seed) => seededPerm(seed, item.options.length).map(k => item.options[k]);
const isCorrect = (item, seed, chosen) => { const perm = seededPerm(seed, item.options.length); return Number.isInteger(chosen) && chosen >= 0 && perm[chosen] === item.answer; };

route('GET', '/api/placement', async ({ res, user }) => {
  const L = lang(user.target_lang);
  // answers are not sent to the client
  send(res, 200, { levels: L.levels, ttsLang: L.meta.ttsLang, items: L.placement.map((p, i) => ({ i, level: p.level, skill: p.skill, q: p.q, passage: p.passage, audio: p.audio, options: presentOptions(p, `${user.id}:placement:${i}`) })) });
});

route('POST', '/api/placement', async ({ req, res, user }) => {
  const b = await body(req);
  const L = lang(user.target_lang);
  const answers = b.answers || {};
  const byLevel = {};
  const bySkill = {};
  L.placement.forEach((p, i) => {
    const ok = isCorrect(p, `${user.id}:placement:${i}`, Number(answers[i]));
    byLevel[p.level] ??= { correct: 0, total: 0 };
    byLevel[p.level].total++; if (ok) byLevel[p.level].correct++;
    bySkill[p.skill] ??= { correct: 0, total: 0 };
    bySkill[p.skill].total++; if (ok) bySkill[p.skill].correct++;
  });
  // Estimated level = highest level reached with >= 60% in it and every level below it.
  let estimated = null;
  for (const lv of LEVELS) {
    const r = byLevel[lv]; if (!r) break;
    if (r.correct / r.total >= 0.6) estimated = lv; else break;
  }
  // Track starts at the estimated level, unless it was clearly mastered (>= 80%), then the next one.
  let start = estimated || 'A1';
  if (estimated) {
    const r = byLevel[estimated];
    const idx = LEVELS.indexOf(estimated);
    if (r.correct / r.total >= 0.8 && idx < LEVELS.length - 1) start = LEVELS[idx + 1];
  }
  const result = { byLevel, bySkill, estimated: estimated || 'Pre-A1', start, selfAssessment: b.selfAssessment || null, goal: clean(b.goal, 300) };
  await run(`INSERT INTO enrollments (user_id, lang, level, start_level, placement, placed_at) VALUES (?,?,?,?,?,datetime('now'))
       ON CONFLICT(user_id, lang) DO UPDATE SET level = excluded.level, start_level = excluded.start_level, placement = excluded.placement, placed_at = excluded.placed_at`,
  user.id, user.target_lang, start, start, JSON.stringify(result));
  await addActivity(user.id, 'placement', 50, { start });
  send(res, 200, result);
});

// ------------------------------------------------------------------ Dashboard & track
route('GET', '/api/dashboard', async ({ res, user }) => {
  const code = user.target_lang;
  const t = await track(user);
  const L = lang(code);
  const current = t.items.find(i => i.status === 'current');
  const level = t.enrollment?.level;
  const levelItems = t.items.filter(i => i.level === level);
  const levelDone = levelItems.filter(i => i.status === 'completed').length;
  const skillRows = (await all('SELECT skills FROM progress WHERE user_id = ? AND lang = ?', user.id, code)).map(r => J(r.skills, {}));
  const skills = {};
  for (const s of L.skills) {
    const vals = skillRows.map(r => r[s.key]).filter(v => typeof v === 'number');
    skills[s.key] = { label: s.label, avg: vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null, n: vals.length };
  }
  const writingAvg = await get(`SELECT ROUND(AVG(score)) a, COUNT(*) n FROM writings WHERE user_id = ? AND lang = ? AND kind IN ('writing','challenge','homework','lesson')`, user.id, code);
  if (writingAvg.n) skills.writing = { ...skills.writing, avg: Math.round(((skills.writing.avg ?? writingAvg.a) + writingAvg.a) / 2), n: (skills.writing.n || 0) + writingAvg.n };
  const weekStart = addDays(today(), -((new Date().getUTCDay() + 6) % 7));
  send(res, 200, {
    user: publicUser(user),
    language: L.meta,
    enrollment: t.enrollment,
    levelInfo: L.levels.find(l => l.code === level) || null,
    levelProgress: { done: levelDone, total: levelItems.length, allDone: levelItems.length > 0 && levelDone === levelItems.length },
    totalProgress: { done: t.items.filter(i => i.status === 'completed').length, total: t.items.length },
    next: current || null,
    homework: await all('SELECT h.*, 0 AS x FROM homework h WHERE user_id = ? AND lang = ? AND done = 0 ORDER BY created_at DESC', user.id, code),
    cardsDue: (await get(`SELECT COUNT(*) n FROM srs WHERE user_id = ? AND lang = ? AND due <= date('now')`, user.id, code)).n,
    cardsTotal: (await get('SELECT COUNT(*) n FROM srs WHERE user_id = ? AND lang = ?', user.id, code)).n,
    streak: await streak(user.id),
    xpWeek: (await get(`SELECT COALESCE(SUM(xp),0) xp FROM activity WHERE user_id = ? AND substr(created_at, 1, 10) >= ?`, user.id, weekStart)).xp,
    lessonsThisWeek: (await get(`SELECT COUNT(*) n FROM progress WHERE user_id = ? AND substr(completed_at, 1, 10) >= ?`, user.id, weekStart)).n,
    weeklyGoal: user.weekly_goal,
    challenges: await activeChallenges(user),
    skills,
    recentWritings: await all(`SELECT id, kind, prompt, score, version, created_at FROM writings WHERE user_id = ? AND lang = ? ORDER BY id DESC LIMIT 5`, user.id, code),
    resources: L.resources.filter(r => !level || r.levels.includes(level)),
  });
});

route('GET', '/api/track', async ({ res, user }) => {
  const L = lang(user.target_lang);
  send(res, 200, { language: L.meta, levels: L.levels, ...(await track(user)) });
});

route('GET', '/api/lessons/:id', async ({ res, user, params }) => {
  const lessons = await lessonsFor(user.target_lang);
  const lesson = lessons.find(l => l.id === params.id);
  need(lesson, 404, 'Lesson not found.');
  const t = await track(user);
  const item = t.items.find(i => i.id === lesson.id);
  need(item.status !== 'locked' || user.role === 'admin', 403, 'Finish the previous lesson first.');
  const idx = lessons.indexOf(lesson);
  const prevLesson = lessons[idx - 1];
  const prevHomework = prevLesson ? await get('SELECT * FROM homework WHERE user_id = ? AND lesson_id = ? ORDER BY id DESC LIMIT 1', user.id, prevLesson.id) : null;
  send(res, 200, {
    lesson, status: item.status, ttsLang: lang(user.target_lang).meta.ttsLang,
    review: await spiralReview(user, lesson),
    previousHomework: prevHomework || null,
    progress: await get('SELECT * FROM progress WHERE user_id = ? AND lesson_id = ?', user.id, lesson.id) || null,
    next: lessons[idx + 1] ? { id: lessons[idx + 1].id, title: lessons[idx + 1].title } : null,
  });
});

route('POST', '/api/lessons/:id/complete', async ({ req, res, user, params }) => {
  const b = await body(req);
  const code = user.target_lang;
  const lesson = (await lessonsFor(code)).find(l => l.id === params.id);
  need(lesson, 404, 'Lesson not found.');
  const skills = {};
  for (const [k, v] of Object.entries(b.skills || {})) if (typeof v === 'number') skills[k] = Math.max(0, Math.min(100, Math.round(v)));
  const vals = Object.values(skills);
  const score = vals.length ? Math.round(vals.reduce((a, c) => a + c, 0) / vals.length) : 0;
  const existing = await get('SELECT * FROM progress WHERE user_id = ? AND lesson_id = ?', user.id, lesson.id);
  if (existing) await run('UPDATE progress SET score = ?, skills = ?, attempts = attempts + 1, completed_at = datetime(\'now\') WHERE user_id = ? AND lesson_id = ?', Math.max(existing.score || 0, score), JSON.stringify(skills), user.id, lesson.id);
  else await run('INSERT INTO progress (user_id, lesson_id, lang, score, skills) VALUES (?,?,?,?,?)', user.id, lesson.id, code, score, JSON.stringify(skills));
  // Vocabulary goes into spaced-repetition deck
  for (const v of lesson.vocabulary || []) {
    await run(`INSERT INTO srs (user_id, lang, card_id, lesson_id, front, back, example) VALUES (?,?,?,?,?,?,?) ON CONFLICT DO NOTHING`,
      user.id, code, `${lesson.id}:${v.term}`, lesson.id, v.term, v.meaning, v.example || '');
  }
  // Homework for the next class
  if (!existing && lesson.homework) await run('INSERT INTO homework (user_id, lang, lesson_id, task) VALUES (?,?,?,?)', user.id, code, lesson.id, lesson.homework);
  await addActivity(user.id, 'lesson', existing ? 10 : 100, { lesson: lesson.id, score });
  const levelItems = (await track(user)).items.filter(i => i.level === lesson.level);
  const levelComplete = levelItems.every(i => i.status === 'completed');
  send(res, 200, { score, skills, homework: lesson.homework, levelComplete, level: lesson.level });
});

// Level exam: placement items of the level + grammar exercises of its lessons.
route('GET', '/api/level-exam', async ({ res, user }) => {
  const enr = await enrollment(user.id, user.target_lang);
  need(enr, 400, 'Take the placement test first.');
  const L = lang(user.target_lang);
  const items = [
    ...L.placement.filter(p => p.level === enr.level),
    ...(await lessonsFor(user.target_lang)).filter(l => l.level === enr.level).flatMap(l => [...(l.grammar?.exercise || []), ...(l.reading?.questions || []).slice(0, 1).map(qq => ({ ...qq, passage: l.reading.text }))]),
  ];
  send(res, 200, { level: enr.level, ttsLang: L.meta.ttsLang, items: items.map((it, i) => ({ i, q: it.q, passage: it.passage, audio: it.audio, options: presentOptions(it, `${user.id}:exam:${enr.level}:${i}`) })) });
});
route('POST', '/api/level-exam', async ({ req, res, user }) => {
  const b = await body(req);
  const enr = await enrollment(user.id, user.target_lang);
  need(enr, 400, 'Take the placement test first.');
  const L = lang(user.target_lang);
  const items = [
    ...L.placement.filter(p => p.level === enr.level),
    ...(await lessonsFor(user.target_lang)).filter(l => l.level === enr.level).flatMap(l => [...(l.grammar?.exercise || []), ...(l.reading?.questions || []).slice(0, 1)]),
  ];
  const correct = items.filter((it, i) => isCorrect(it, `${user.id}:exam:${enr.level}:${i}`, Number(b.answers?.[i]))).length;
  const pct = Math.round((correct / Math.max(1, items.length)) * 100);
  const passed = pct >= 70;
  let newLevel = enr.level;
  if (passed) {
    const idx = LEVELS.indexOf(enr.level);
    if (idx < LEVELS.length - 1) newLevel = LEVELS[idx + 1];
    // passing the exam proves mastery: earlier unfinished lessons count as placed out
    await run('UPDATE enrollments SET level = ?, start_level = ? WHERE user_id = ? AND lang = ?', newLevel, newLevel, user.id, user.target_lang);
    await addActivity(user.id, 'level-up', 300, { from: enr.level, to: newLevel });
  } else await addActivity(user.id, 'level-exam', 20, { pct });
  send(res, 200, { pct, passed, correct, total: items.length, from: enr.level, level: newLevel });
});

// ------------------------------------------------------------------ Homework
route('POST', '/api/homework/:id', async ({ req, res, user, params }) => {
  const b = await body(req);
  const hw = await get('SELECT * FROM homework WHERE id = ? AND user_id = ?', Number(params.id), user.id);
  need(hw, 404, 'Homework not found.');
  const response = clean(b.response, 8000);
  let feedback = null;
  if (response.split(/\s+/).length >= 8) {
    const enr = await enrollment(user.id, user.target_lang);
    feedback = await correctText({ text: response, level: enr?.level || 'A1', task: hw.task, language: lang(user.target_lang).meta.name });
    await run('INSERT INTO writings (user_id, lang, kind, ref, prompt, text, feedback, score) VALUES (?,?,?,?,?,?,?,?)', user.id, hw.lang, 'homework', hw.lesson_id, hw.task, response, JSON.stringify(feedback), feedback.score);
  }
  await run(`UPDATE homework SET response = ?, done = 1, done_at = datetime('now') WHERE id = ?`, response, hw.id);
  await addActivity(user.id, 'homework', 40, { id: hw.id });
  send(res, 200, { ok: true, feedback });
});
route('GET', '/api/homework', async ({ res, user }) => {
  send(res, 200, await all('SELECT * FROM homework WHERE user_id = ? AND lang = ? ORDER BY done, id DESC', user.id, user.target_lang));
});

// ------------------------------------------------------------------ Review (SRS + quizzes)
route('GET', '/api/review/cards', async ({ res, user }) => {
  send(res, 200, {
    due: await all(`SELECT * FROM srs WHERE user_id = ? AND lang = ? AND due <= date('now') ORDER BY due, RANDOM() LIMIT 30`, user.id, user.target_lang),
    total: (await get('SELECT COUNT(*) n FROM srs WHERE user_id = ? AND lang = ?', user.id, user.target_lang)).n,
    ttsLang: lang(user.target_lang).meta.ttsLang,
  });
});
route('POST', '/api/review/cards/grade', async ({ req, res, user }) => {
  const b = await body(req);
  const card = await get('SELECT * FROM srs WHERE user_id = ? AND card_id = ?', user.id, String(b.card_id));
  need(card, 404, 'Card not found.');
  // SM-2 (simplified). grade: 0 again, 1 hard, 2 good, 3 easy
  const g = Math.max(0, Math.min(3, Number(b.grade)));
  let { ease, ivl: interval, reps, lapses } = card;
  if (g === 0) { reps = 0; interval = 0; lapses++; ease = Math.max(1.3, ease - 0.2); }
  else {
    reps++;
    if (reps === 1) interval = g === 3 ? 3 : 1;
    else if (reps === 2) interval = g === 1 ? 3 : 6;
    else interval = Math.round(interval * (g === 1 ? 1.2 : g === 3 ? ease * 1.3 : ease));
    ease = Math.max(1.3, ease + (g === 1 ? -0.15 : g === 3 ? 0.15 : 0));
  }
  await run('UPDATE srs SET ease = ?, ivl = ?, reps = ?, lapses = ?, due = ? WHERE user_id = ? AND card_id = ?', ease, interval, reps, lapses, addDays(today(), interval), user.id, card.card_id);
  await addActivity(user.id, 'card', 2);
  send(res, 200, { interval });
});
route('GET', '/api/review/quiz', async ({ res, user, url }) => {
  const lessonId = url.searchParams.get('lesson');
  const completed = new Set((await all('SELECT lesson_id FROM progress WHERE user_id = ? AND lang = ?', user.id, user.target_lang)).map(r => r.lesson_id));
  const pool = (await lessonsFor(user.target_lang)).filter(l => lessonId ? l.id === lessonId : completed.has(l.id));
  need(pool.length, 400, 'Complete at least one lesson to unlock review quizzes.');
  const items = shuffle(pool.flatMap(l => [
    ...(l.grammar?.exercise || []).map(x => ({ ...x, skill: 'grammar', from: l.title })),
    ...(l.reading?.questions || []).map(x => ({ ...x, skill: 'reading', from: l.title, passage: l.reading.text })),
    ...(l.listening?.questions || []).map(x => ({ ...x, skill: 'listening', from: l.title, audio: l.listening.script })),
    ...(l.vocabulary || []).map(v => {
      const others = shuffle(pool.flatMap(p => p.vocabulary || []).filter(o => o.term !== v.term)).slice(0, 3).map(o => o.term);
      const opts = shuffle([v.term, ...others]);
      return { q: `Complete: "${v.example.replace(new RegExp(v.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '_____')}"`, options: opts, answer: opts.indexOf(v.term), skill: 'vocabulary', from: l.title };
    }).filter(x => x.q.includes('_____')),
  ])).slice(0, lessonId ? 20 : 12);
  send(res, 200, { items, ttsLang: lang(user.target_lang).meta.ttsLang, lessons: (await lessonsFor(user.target_lang)).filter(l => completed.has(l.id)).map(l => ({ id: l.id, title: l.title, level: l.level })) });
});
route('POST', '/api/review/quiz', async ({ req, res, user }) => {
  const b = await body(req);
  const pct = Math.max(0, Math.min(100, Number(b.pct) || 0));
  await addActivity(user.id, 'quiz', 20 + Math.round(pct / 10), { pct });
  send(res, 200, { ok: true });
});

// ------------------------------------------------------------------ Writing Lab
route('GET', '/api/writing', async ({ res, user }) => {
  const enr = await enrollment(user.id, user.target_lang);
  send(res, 200, {
    prompts: lang(user.target_lang).writingPrompts,
    level: enr?.level || 'A1',
    history: await all(`SELECT id, kind, ref, prompt, score, version, parent_id, created_at, substr(text,1,140) excerpt FROM writings WHERE user_id = ? AND lang = ? ORDER BY id DESC LIMIT 100`, user.id, user.target_lang),
  });
});
route('GET', '/api/writing/:id', async ({ res, user, params }) => {
  const w = await get('SELECT * FROM writings WHERE id = ?', Number(params.id));
  need(w && (w.user_id === user.id || user.role === 'admin'), 404, 'Not found.');
  const root = w.parent_id || w.id;
  const versions = await all('SELECT id, version, score, created_at FROM writings WHERE id = ? OR parent_id = ? ORDER BY version', root, root);
  send(res, 200, { ...w, feedback: J(w.feedback), versions });
});
route('POST', '/api/writing', async ({ req, res, user }) => {
  const b = await body(req);
  const text = clean(b.text, 8000);
  need(text.split(/\s+/).filter(Boolean).length >= 5, 400, 'Write at least a few sentences.');
  const kind = ['writing', 'speaking', 'challenge', 'lesson'].includes(b.kind) ? b.kind : 'writing';
  const enr = await enrollment(user.id, user.target_lang);
  const level = enr?.level || 'A1';
  let parent = null, version = 1;
  if (b.parent_id) {
    const p = await get('SELECT * FROM writings WHERE id = ? AND user_id = ?', Number(b.parent_id), user.id);
    need(p, 404, 'Original text not found.');
    parent = p.parent_id || p.id;
    version = (await get('SELECT MAX(version) v FROM writings WHERE id = ? OR parent_id = ?', parent, parent)).v + 1;
  }
  const prompt = clean(b.prompt, 1000);
  const feedback = await correctText({ text, level, task: prompt, mode: kind === 'speaking' ? 'speaking' : 'writing', language: lang(user.target_lang).meta.name });
  const newId = await insert('INSERT INTO writings (user_id, lang, kind, ref, prompt, text, feedback, score, parent_id, version) VALUES (?,?,?,?,?,?,?,?,?,?)',
    user.id, user.target_lang, kind, clean(b.ref, 100) || null, prompt, text, JSON.stringify(feedback), feedback.score, parent, version);
  await addActivity(user.id, kind, version > 1 ? 30 : 50, { id: newId });
  send(res, 200, { id: newId, version, feedback });
});

// ------------------------------------------------------------------ Weekly challenges
async function activeChallenges(user) {
  const enr = await enrollment(user.id, user.target_lang);
  const rows = await all(`SELECT * FROM challenges WHERE lang = ? AND date('now') BETWEEN starts_on AND ends_on AND (level IS NULL OR level = ?) ORDER BY id DESC`, user.target_lang, enr?.level || '');
  return Promise.all(rows.map(async c => ({ ...c, submitted: !!(await get(`SELECT id FROM writings WHERE user_id = ? AND kind = 'challenge' AND ref = ?`, user.id, 'challenge:' + c.id)) })));
}
route('GET', '/api/challenges', async ({ res, user }) => {
  send(res, 200, {
    active: await activeChallenges(user),
    past: await all(`SELECT * FROM challenges WHERE lang = ? AND ends_on < date('now') ORDER BY ends_on DESC LIMIT 10`, user.target_lang),
    mine: await all(`SELECT id, ref, score, created_at FROM writings WHERE user_id = ? AND kind = 'challenge' ORDER BY id DESC`, user.id),
  });
});

// ------------------------------------------------------------------ Community
const CATEGORIES = ['achievement', 'discussion', 'question', 'resources'];
route('GET', '/api/posts', async ({ res, user, url }) => {
  const cat = url.searchParams.get('category');
  const rows = await all(`SELECT p.*, u.name author, u.role author_role,
      (SELECT level FROM enrollments e WHERE e.user_id = u.id AND e.lang = p.lang) author_level,
      (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) comments,
      (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) likes,
      EXISTS(SELECT 1 FROM likes l WHERE l.post_id = p.id AND l.user_id = ?) liked
    FROM posts p JOIN users u ON u.id = p.user_id
    WHERE p.lang = ? ${cat && CATEGORIES.includes(cat) ? 'AND p.category = ?' : ''}
    ORDER BY p.pinned DESC, p.id DESC LIMIT 100`, ...[user.id, user.target_lang, ...(cat && CATEGORIES.includes(cat) ? [cat] : [])]);
  send(res, 200, { posts: rows, categories: CATEGORIES });
});
route('POST', '/api/posts', async ({ req, res, user }) => {
  const b = await body(req);
  const title = clean(b.title, 160), text = clean(b.body, 5000);
  need(title && text, 400, 'Title and text are required.');
  const category = CATEGORIES.includes(b.category) ? b.category : 'discussion';
  const newId = await insert('INSERT INTO posts (user_id, lang, category, title, body) VALUES (?,?,?,?,?)', user.id, user.target_lang, category, title, text);
  await addActivity(user.id, 'post', 10);
  send(res, 200, { id: newId });
});
route('GET', '/api/posts/:id', async ({ res, user, params }) => {
  const p = await get(`SELECT p.*, u.name author, (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) likes,
    EXISTS(SELECT 1 FROM likes l WHERE l.post_id = p.id AND l.user_id = ?) liked FROM posts p JOIN users u ON u.id = p.user_id WHERE p.id = ?`, user.id, Number(params.id));
  need(p, 404, 'Post not found.');
  send(res, 200, { post: p, comments: await all('SELECT c.*, u.name author, u.role author_role FROM comments c JOIN users u ON u.id = c.user_id WHERE post_id = ? ORDER BY c.id', p.id) });
});
route('POST', '/api/posts/:id/comments', async ({ req, res, user, params }) => {
  const b = await body(req);
  const text = clean(b.body, 3000);
  need(text, 400, 'Write a comment.');
  need(await get('SELECT id FROM posts WHERE id = ?', Number(params.id)), 404, 'Post not found.');
  await run('INSERT INTO comments (post_id, user_id, body) VALUES (?,?,?)', Number(params.id), user.id, text);
  await addActivity(user.id, 'comment', 5);
  send(res, 200, { ok: true });
});
route('POST', '/api/posts/:id/like', async ({ res, user, params }) => {
  const id = Number(params.id);
  if (await get('SELECT 1 FROM likes WHERE post_id = ? AND user_id = ?', id, user.id)) await run('DELETE FROM likes WHERE post_id = ? AND user_id = ?', id, user.id);
  else await run('INSERT INTO likes (post_id, user_id) VALUES (?,?)', id, user.id);
  send(res, 200, { ok: true });
});
route('DELETE', '/api/posts/:id', async ({ res, user, params }) => {
  const p = await get('SELECT * FROM posts WHERE id = ?', Number(params.id));
  need(p && (p.user_id === user.id || user.role === 'admin'), 403, 'Not allowed.');
  await run('DELETE FROM posts WHERE id = ?', p.id);
  send(res, 200, { ok: true });
});
route('DELETE', '/api/comments/:id', async ({ res, user, params }) => {
  const c = await get('SELECT * FROM comments WHERE id = ?', Number(params.id));
  need(c && (c.user_id === user.id || user.role === 'admin'), 403, 'Not allowed.');
  await run('DELETE FROM comments WHERE id = ?', c.id);
  send(res, 200, { ok: true });
});

// ------------------------------------------------------------------ Admin
route('GET', '/api/admin/overview', async ({ res }) => {
  send(res, 200, {
    users: (await get('SELECT COUNT(*) n FROM users')).n,
    activeWeek: (await get(`SELECT COUNT(DISTINCT user_id) n FROM activity WHERE created_at >= ?`, new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 19).replace('T', ' '))).n,
    lessonsCompleted: (await get('SELECT COUNT(*) n FROM progress')).n,
    writings: (await get('SELECT COUNT(*) n FROM writings')).n,
    posts: (await get('SELECT COUNT(*) n FROM posts')).n,
    byLevel: await all('SELECT lang, level, COUNT(*) n FROM enrollments GROUP BY lang, level ORDER BY lang, level'),
    ai: aiStatus(),
  });
}, { admin: true });
route('GET', '/api/admin/users', async ({ res }) => {
  send(res, 200, await all(`SELECT u.id, u.name, u.email, u.role, u.active, u.target_lang, u.created_at,
    (SELECT level FROM enrollments e WHERE e.user_id = u.id AND e.lang = u.target_lang) level,
    (SELECT COUNT(*) FROM progress p WHERE p.user_id = u.id) lessons,
    (SELECT ROUND(AVG(score)) FROM writings w WHERE w.user_id = u.id) writing_avg,
    (SELECT MAX(created_at) FROM activity a WHERE a.user_id = u.id) last_active
    FROM users u ORDER BY u.id`));
}, { admin: true });
route('PUT', '/api/admin/users/:id', async ({ req, res, user, params }) => {
  const b = await body(req);
  const id = Number(params.id);
  const target = await get('SELECT * FROM users WHERE id = ?', id);
  need(target, 404, 'User not found.');
  if (b.role && ['student', 'admin'].includes(b.role)) {
    need(!(id === user.id && b.role !== 'admin'), 400, 'You cannot remove your own admin role.');
    await run('UPDATE users SET role = ? WHERE id = ?', b.role, id);
  }
  if (typeof b.active === 'boolean') {
    need(id !== user.id, 400, 'You cannot deactivate yourself.');
    await run('UPDATE users SET active = ? WHERE id = ?', b.active ? 1 : 0, id);
    if (!b.active) await run('DELETE FROM sessions WHERE user_id = ?', id);
  }
  if (b.level && LEVELS.includes(b.level)) {
    await run(`INSERT INTO enrollments (user_id, lang, level, start_level, placed_at) VALUES (?,?,?,?,datetime('now'))
      ON CONFLICT(user_id, lang) DO UPDATE SET level = excluded.level, start_level = excluded.start_level`, id, target.target_lang, b.level, b.level);
  }
  if (b.resetPlacement) await run('DELETE FROM enrollments WHERE user_id = ? AND lang = ?', id, target.target_lang);
  send(res, 200, { ok: true });
}, { admin: true });
route('GET', '/api/admin/lessons', async ({ res, url }) => {
  const code = url.searchParams.get('lang') || 'en';
  send(res, 200, { lessons: await lessonsFor(code), template: lang('en').lessons[0] });
}, { admin: true });
route('PUT', '/api/admin/lessons/:id', async ({ req, res, params }) => {
  const b = await body(req);
  const data = b.data;
  need(data && typeof data === 'object', 400, 'Invalid lesson JSON.');
  need(LEVELS.includes(data.level) && data.title, 400, 'Lesson needs at least "level" (A1-C2) and "title".');
  await run(`INSERT INTO custom_lessons (id, lang, data) VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, lang = excluded.lang, updated_at = datetime('now')`,
    params.id, b.lang || 'en', JSON.stringify({ ...data, id: params.id }));
  send(res, 200, { ok: true });
}, { admin: true });
route('DELETE', '/api/admin/lessons/:id', async ({ res, params }) => {
  await run('DELETE FROM custom_lessons WHERE id = ?', params.id);
  send(res, 200, { ok: true });
}, { admin: true });
route('GET', '/api/admin/challenges', async ({ res }) => send(res, 200, await all('SELECT c.*, (SELECT COUNT(*) FROM writings w WHERE w.ref = \'challenge:\' || c.id) submissions FROM challenges c ORDER BY starts_on DESC')), { admin: true });
route('POST', '/api/admin/challenges', async ({ req, res }) => {
  const b = await body(req);
  need(clean(b.title) && clean(b.description) && b.starts_on && b.ends_on, 400, 'Fill in all fields.');
  await run('INSERT INTO challenges (lang, level, kind, title, description, starts_on, ends_on) VALUES (?,?,?,?,?,?,?)',
    b.lang || 'en', LEVELS.includes(b.level) ? b.level : null, b.kind === 'speaking' ? 'speaking' : 'writing', clean(b.title, 160), clean(b.description, 3000), b.starts_on, b.ends_on);
  send(res, 200, { ok: true });
}, { admin: true });
route('DELETE', '/api/admin/challenges/:id', async ({ res, params }) => { await run('DELETE FROM challenges WHERE id = ?', Number(params.id)); send(res, 200, { ok: true }); }, { admin: true });
route('GET', '/api/admin/writings', async ({ res }) => {
  send(res, 200, await all(`SELECT w.id, w.kind, w.ref, w.prompt, w.score, w.version, w.created_at, u.name, substr(w.text,1,160) excerpt FROM writings w JOIN users u ON u.id = w.user_id ORDER BY w.id DESC LIMIT 200`));
}, { admin: true });
route('POST', '/api/admin/posts/:id/pin', async ({ res, params }) => {
  await run('UPDATE posts SET pinned = 1 - pinned WHERE id = ?', Number(params.id));
  send(res, 200, { ok: true });
}, { admin: true });

// ------------------------------------------------------------------ Static files & server
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
function serveStatic(req, res, pathname) {
  const pub = path.join(__dirname, 'public');
  let file = path.normalize(path.join(pub, pathname));
  if (!file.startsWith(pub)) { res.writeHead(403); return res.end(); }
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(pub, 'index.html');
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  fs.createReadStream(file).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (!url.pathname.startsWith('/api/')) return serveStatic(req, res, url.pathname);
  try {
    // basic CSRF protection: state-changing requests must be same-origin JSON
    if (req.method !== 'GET') {
      const origin = req.headers.origin;
      need(!origin || new URL(origin).host === req.headers.host, 403, 'Cross-origin request blocked.');
    }
    for (const r of routes) {
      if (r.method !== req.method) continue;
      const m = url.pathname.match(r.re);
      if (!m) continue;
      const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
      const user = await currentUser(req);
      if (!r.public) need(user, 401, 'Please log in.');
      if (r.admin) need(user.role === 'admin', 403, 'Administrators only.');
      return await r.handler({ req, res, user, params, url });
    }
    send(res, 404, { error: 'Not found' });
  } catch (err) {
    if (!(err instanceof HttpError)) console.error(err);
    send(res, err.status || 500, { error: err instanceof HttpError ? err.message : 'Unexpected server error.' });
  }
});

server.listen(PORT, () => console.log(`LinguaTrack running at http://localhost:${PORT}`));
