/* Bottoms Up leaderboard: a Cloudflare Pages Function backed by a D1 database bound as DB.
   GET    /api/leaderboard              the top 5 runs (scores are out of 100, one decimal)
   POST   /api/leaderboard              add a run (name, sample picture, time zone, and the grades it came from)
   DELETE /api/leaderboard?id=N         remove a run; needs the ADMIN_KEY secret in an "x-admin-key" header
   The tables create themselves on first use, so there is nothing to run by hand. */

const TOP = 5, KEEP = 25, MAX_IMG = 60000, MIN_GAP = 20, MAX_PER_DAY = 40;
// must match WTS in games/bottoms-up/index.html
// percent each stage counts for; plating matters most
const WTS = { Cleaving: 8, Taping: 8, Recipe: 7, Prewet: 15, Robot: 12, Plating: 35, 'Rinse and dry': 5, Inspection: 10 };
// words that block a name anywhere in it, and short ones that only block the whole name (so Dickson or Hancock still work)
const BLOCK = ['fuck', 'shit', 'bitch', 'cunt', 'nigg', 'faggot', 'whore', 'hitler', 'retard', 'pussy', 'porn'];
const EXACT = ['dick', 'cock', 'cum', 'anal', 'sex', 'tits', 'boob', 'boobs', 'penis', 'rape', 'nazi', 'kkk', 'slut', 'twat', 'wank', 'fag', 'spic', 'kike', 'chink', 'ass', 'butt', 'poop', 'pee'];

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

async function ready(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT, first TEXT NOT NULL, last TEXT NOT NULL,
      score REAL NOT NULL, ts INTEGER NOT NULL, tz TEXT NOT NULL, img TEXT NOT NULL, ip TEXT)`),
    db.prepare('CREATE INDEX IF NOT EXISTS scores_rank ON scores (score DESC, ts ASC)'),
    db.prepare('CREATE TABLE IF NOT EXISTS hits (ip TEXT NOT NULL, ts INTEGER NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS hits_ip ON hits (ip, ts)')
  ]);
}

async function top(db) {
  const { results } = await db.prepare('SELECT id, first, last, score, ts, tz, img FROM scores ORDER BY score DESC, ts ASC LIMIT ?').bind(TOP).all();
  return results;
}

async function ipHash(req) {
  const ip = req.headers.get('cf-connecting-ip') || 'unknown';
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('bottoms-up:' + ip));
  return [...new Uint8Array(d)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
}

const clean = s => String(s || '').normalize('NFKC').replace(/\s+/g, ' ').trim();
const rude = (f, l) => { const t = f.toLowerCase().replace(/[^a-z]/g, ''); return BLOCK.some(w => (t + l.toLowerCase()).includes(w)) || EXACT.includes(t); };

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ error: 'Leaderboard is not set up yet.' }, 503);
  await ready(env.DB);
  return json({ top: await top(env.DB) });
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'Leaderboard is not set up yet.' }, 503);
  let b;
  try { b = await request.json(); } catch { return json({ error: 'Bad request.' }, 400); }

  // name: first name and one last initial
  const first = clean(b.first).slice(0, 10), last = clean(b.last).slice(0, 1).toUpperCase();
  if (!/^[\p{L}][\p{L}'.\- ]{0,15}$/u.test(first)) return json({ error: 'Use letters for your first name.' }, 400);
  if (!/^\p{L}$/u.test(last)) return json({ error: 'Use one letter for your last initial.' }, 400);
  if (rude(first, last)) return json({ error: 'Pick a different name.' }, 400);

  // time zone, as the player's browser reports it
  let tz = clean(b.tz).slice(0, 40);
  try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); } catch { tz = 'UTC'; }
  if (!tz) tz = 'UTC';

  // picture of the sample: a small JPEG made by the game
  const img = String(b.img || '');
  if (!img.startsWith('data:image/jpeg;base64,') || img.length > MAX_IMG || !/^[A-Za-z0-9+/=]+$/.test(img.slice(23))) return json({ error: 'Sample picture is missing.' }, 400);

  // the score has to follow from the grades, the same way the game adds it up
  const r = b.run || {}, sc = r.sc || {};
  let a = 0, w = 0;
  for (const k in WTS) {
    const v = sc[k];
    if (!Number.isInteger(v) || v < 0 || v > 100) return json({ error: 'That run does not add up.' }, 400);
    a += v * WTS[k]; w += WTS[k];
  }
  // score out of 100 with one decimal: the weighted grades, plus 2 for clearing a challenge sample
  const chal = r.chal ? 1 : 0, bd = r.bd ? 1 : 0;
  if (bd && (!chal || sc.Plating < 70)) return json({ error: 'That run does not add up.' }, 400);
  const score = Math.min(100, Math.round((Math.round(a / w * 10) / 10 + (bd ? 2 : 0)) * 10) / 10);
  if (typeof b.score !== 'number' || Math.abs(score - b.score) > .05) return json({ error: 'That run does not add up.' }, 400);

  const db = env.DB;
  await ready(db);
  const now = Date.now(), ip = await ipHash(request);
  const recent = await db.prepare('SELECT MAX(ts) AS last, COUNT(*) AS n FROM hits WHERE ip = ? AND ts > ?').bind(ip, now - 864e5).first();
  if (recent && recent.last && now - recent.last < MIN_GAP * 1000) return json({ error: 'Slow down a little, then try again.' }, 429);
  if (recent && recent.n >= MAX_PER_DAY) return json({ error: 'That is plenty for today. Come back tomorrow.' }, 429);

  const ins = await db.prepare('INSERT INTO scores (first, last, score, ts, tz, img, ip) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(first, last, score, now, tz, img, ip).run();
  await db.batch([
    db.prepare('INSERT INTO hits (ip, ts) VALUES (?, ?)').bind(ip, now),
    db.prepare('DELETE FROM hits WHERE ts < ?').bind(now - 864e5),
    db.prepare('DELETE FROM scores WHERE id NOT IN (SELECT id FROM scores ORDER BY score DESC, ts ASC LIMIT ?)').bind(KEEP)
  ]);
  const id = ins.meta && ins.meta.last_row_id, list = await top(db);
  return json({ id, rank: list.findIndex(x => x.id === id) + 1 || null, top: list });
}

export async function onRequestDelete({ request, env }) {
  if (!env.DB || !env.ADMIN_KEY || request.headers.get('x-admin-key') !== env.ADMIN_KEY) return json({ error: 'Not allowed.' }, 403);
  const id = parseInt(new URL(request.url).searchParams.get('id'), 10);
  if (!id) return json({ error: 'Which id?' }, 400);
  await ready(env.DB);
  await env.DB.prepare('DELETE FROM scores WHERE id = ?').bind(id).run();
  return json({ ok: true, top: await top(env.DB) });
}
