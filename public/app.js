// LinguaTrack front-end – vanilla JS single-page app (hash routing).
import { renderLanding } from './landing.js';
const $app = document.getElementById('app');
const state = { me: null, enrollment: null, languages: [], ai: null };

// ------------------------------------------------------------------ utils
const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const fmtDate = (s) => (s ? new Date(s.replace(' ', 'T') + 'Z').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '');
const words = (t) => (t.trim().match(/\S+/g) || []).length;

async function api(path, opts = {}) {
  const res = await fetch('/api' + path, {
    method: opts.method || 'GET',
    headers: opts.body ? { 'Content-Type': 'application/json' } : {},
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    credentials: 'same-origin',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && !location.hash.startsWith('#/login') && !location.hash.startsWith('#/register')) location.hash = '#/login';
    throw new Error(data.error || 'Request failed');
  }
  return data;
}
function toast(msg, err = false) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.className = 'toast' + (err ? ' err' : ''); t.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), 3800);
}
const bar = (p, cls = '') => `<div class="bar ${cls}"><span style="width:${Math.max(0, Math.min(100, p))}%"></span></div>`;

// ------------------------------------------------------------------ speech (browser APIs)
let ttsLang = 'en-US';
function speak(text, rate = 1) {
  if (!('speechSynthesis' in window)) return toast('Your browser does not support audio playback (speech synthesis).', true);
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = ttsLang; u.rate = rate;
  const v = speechSynthesis.getVoices().find((x) => x.lang === ttsLang) || speechSynthesis.getVoices().find((x) => x.lang.startsWith(ttsLang.slice(0, 2)));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function listen({ continuous = false } = {}) {
  return new Promise((resolve, reject) => {
    if (!SR) return reject(new Error('Speech recognition is not available in this browser. Use Chrome or Edge, or type your answer.'));
    const r = new SR();
    r.lang = ttsLang; r.interimResults = false; r.continuous = continuous; r.maxAlternatives = 1;
    let text = '';
    r.onresult = (e) => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) text += e.results[i][0].transcript + ' '; };
    r.onerror = (e) => reject(new Error(e.error === 'not-allowed' ? 'Microphone permission denied.' : 'Could not capture audio: ' + e.error));
    r.onend = () => resolve(text.trim());
    r.start();
    listen.current = r;
  });
}
// Word-level comparison of a target sentence with what the learner said.
function compareSpeech(target, said) {
  const norm = (s) => s.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9'\s]/g, ' ').split(/\s+/).filter(Boolean);
  const t = norm(target), s = norm(said);
  const dp = Array.from({ length: t.length + 1 }, () => Array(s.length + 1).fill(0));
  for (let i = 1; i <= t.length; i++) for (let j = 1; j <= s.length; j++) dp[i][j] = t[i - 1] === s[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  const hit = new Set(); let i = t.length, j = s.length;
  while (i > 0 && j > 0) { if (t[i - 1] === s[j - 1]) { hit.add(i - 1); i--; j--; } else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--; }
  const html = t.map((w, k) => `<span class="${hit.has(k) ? 'w-ok' : 'w-miss'}">${h(w)}</span>`).join(' ');
  return { score: pct(hit.size, t.length), html };
}

// ------------------------------------------------------------------ shared components
// Practice questions: shuffle options each time so answers are never in a fixed position.
function shuffleItem(it) {
  const order = it.options.map((_, k) => k).sort(() => Math.random() - 0.5);
  return { ...it, options: order.map((k) => it.options[k]), answer: order.indexOf(it.answer) };
}
function questionBlock(items, { id, showFrom = false } = {}) {
  items = items.map(shuffleItem);
  // Renders multiple-choice questions with immediate feedback. Returns html; call wireQuestions after render.
  return `<div class="questions" data-qid="${id}">${items.map((it, i) => `
    <div class="question" data-i="${i}" data-answer="${it.answer}">
      ${showFrom && it.from ? `<div class="from">From: ${h(it.from)}</div>` : ''}
      ${it.passage ? `<div class="passage small">${h(it.passage)}</div>` : ''}
      ${it.audio ? `<div class="row" style="margin-bottom:.4rem"><button class="ghost small" data-say="${h(it.audio)}">▶ Listen</button><button class="ghost small" data-say-slow="${h(it.audio)}">🐢 Slower</button></div>` : ''}
      <div class="q">${i + 1}. ${h(it.q)}</div>
      <div class="options">${it.options.map((o, k) => `<button class="option" data-k="${k}">${h(o)}</button>`).join('')}</div>
    </div>`).join('')}
    <div class="qscore muted small"></div></div>`;
}
function wireQuestions(root, id, onChange) {
  const box = root.querySelector(`[data-qid="${id}"]`);
  if (!box) return;
  const total = box.querySelectorAll('.question').length;
  let answered = 0, correct = 0;
  box.querySelectorAll('.question').forEach((qEl) => {
    qEl.querySelectorAll('.option').forEach((btn) => btn.addEventListener('click', () => {
      if (qEl.dataset.done) return;
      qEl.dataset.done = '1'; answered++;
      const ans = Number(qEl.dataset.answer), k = Number(btn.dataset.k);
      if (k === ans) { correct++; btn.classList.add('correct'); } else { btn.classList.add('wrong'); qEl.querySelector(`.option[data-k="${ans}"]`).classList.add('correct'); }
      box.querySelector('.qscore').textContent = `${correct}/${answered} correct` + (answered === total ? ` · ${pct(correct, total)}%` : '');
      onChange?.({ answered, correct, total, pct: pct(correct, total), complete: answered === total });
    }));
  });
  wireAudio(box);
}
function wireAudio(root) {
  root.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', () => speak(b.dataset.say, 0.95)));
  root.querySelectorAll('[data-say-slow]').forEach((b) => b.addEventListener('click', () => speak(b.dataset.saySlow, 0.7)));
}

// Feedback view for writing / speaking corrections, with "fix it yourself" and rewrite.
function feedbackHtml(fb, text) {
  if (!fb) return '';
  // Find non-overlapping ranges of each quoted error in the original text, then build safe HTML.
  const ranges = [];
  const reEsc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const iss of [...(fb.issues || [])].filter((i) => i.original && i.original.trim()).sort((a, b) => b.original.length - a.original.length)) {
    const wordy = /^\w/.test(iss.original) && /\w$/.test(iss.original);
    const re = new RegExp((wordy ? '\\b' : '') + reEsc(iss.original) + (wordy ? '\\b' : ''), 'g');
    let mm;
    while ((mm = re.exec(text))) {
      const s0 = mm.index, e0 = s0 + mm[0].length;
      if (!ranges.some((r) => s0 < r.e && e0 > r.s)) ranges.push({ s: s0, e: e0, iss });
      if (!mm[0].length) re.lastIndex++;
    }
  }
  ranges.sort((x, y) => x.s - y.s);
  let annotated = '', pos = 0;
  for (const r of ranges) {
    annotated += h(text.slice(pos, r.s)) + `<mark title="${h(r.iss.correction + ' — ' + r.iss.explanation)}">${h(text.slice(r.s, r.e))}</mark>`;
    pos = r.e;
  }
  annotated += h(text.slice(pos));
  const p = Math.round(fb.score || 0);
  return `
  <div class="card">
    <div class="row" style="gap:1.2rem;align-items:flex-start">
      <div class="score-ring" style="--p:${p}"><span>${p}</span></div>
      <div style="flex:1">
        <div class="row"><h2 style="margin:0">Feedback</h2><span class="tag">Estimated ${h(fb.cefr_estimate || '')}</span>
        ${fb.engine === 'basic' ? '<span class="tag warn">basic checker</span>' : '<span class="tag ok">AI teacher</span>'}</div>
        <p style="margin-top:.4rem">${h(fb.summary)}</p>
      </div>
    </div>
  </div>
  <div class="grid g2">
    <div class="card"><h3>Your text <span class="muted small">(hover the marked parts)</span></h3><div class="annotated">${annotated}</div></div>
    <div class="card"><h3>Corrected version</h3><div class="corrected">${h(fb.corrected_text)}</div></div>
  </div>
  <div class="card">
    <h3>Corrections (${(fb.issues || []).length}) — try to fix them yourself first</h3>
    ${(fb.issues || []).length ? fb.issues.map((iss, i) => `
      <div class="issue" data-fix="${i}">
        <div class="spread"><span class="tag ${iss.category === 'spelling' || iss.category === 'punctuation' ? 'grey' : 'bad'}">${h(iss.category)}</span></div>
        <div class="from-to" style="margin-top:.3rem"><del>${h(iss.original)}</del></div>
        <div class="fix-input"><input placeholder="Type the correct version…" data-correct="${h(iss.correction)}"><button class="small ghost" data-check>Check</button><button class="small link" data-reveal>Show</button></div>
        <div class="answer small" hidden><ins>✓ ${h(iss.correction)}</ins> — ${h(iss.explanation)}</div>
      </div>`).join('') : '<p class="muted">No errors found. Excellent!</p>'}
  </div>
  <div class="grid g3">
    <div class="card"><h3>Strengths</h3><ul>${(fb.strengths || []).map((s) => `<li>${h(s)}</li>`).join('') || '<li class="muted">—</li>'}</ul></div>
    <div class="card"><h3>Practise next</h3><ul>${(fb.next_steps || []).map((s) => `<li>${h(s)}</li>`).join('') || '<li class="muted">—</li>'}</ul></div>
    <div class="card"><h3>Level up your text</h3><ul>${(fb.upgrade_suggestions || []).map((s) => `<li>${h(s)}</li>`).join('') || '<li class="muted">—</li>'}</ul></div>
  </div>`;
}
function wireFeedback(root) {
  const normalize = (s) => s.toLowerCase().replace(/[’']/g, "'").replace(/[^\w'\s]/g, '').replace(/\s+/g, ' ').trim();
  root.querySelectorAll('[data-fix]').forEach((el) => {
    const input = el.querySelector('input'), ans = el.querySelector('.answer');
    el.querySelector('[data-check]').addEventListener('click', () => {
      const ok = normalize(input.value) === normalize(input.dataset.correct);
      input.style.borderColor = ok ? 'var(--ok)' : 'var(--bad)';
      if (ok) { ans.hidden = false; toast('Correct! 👏'); } else toast('Not quite — try again or click Show.', true);
    });
    el.querySelector('[data-reveal]').addEventListener('click', () => (ans.hidden = false));
  });
}

// ------------------------------------------------------------------ layout
const NAV = [
  ['#/', '🏠', 'Dashboard'], ['#/track', '🧭', 'My track'], ['#/review', '🔁', 'Review', 'cards'],
  ['#/writing', '✍️', 'Writing Lab'], ['#/speaking', '🎙️', 'Speaking'], ['#/challenges', '🏆', 'Weekly challenge'],
  ['#/community', '💬', 'Community'], ['#/resources', '📚', 'Resources'],
];
function layout(content, { badges = {} } = {}) {
  const cur = location.hash.split('?')[0] || '#/';
  const isActive = (href) => (href === '#/' ? cur === '#/' || cur === '' : cur.startsWith(href));
  const langOpts = state.languages.map((l) => `<option value="${l.code}" ${l.code === state.me.target_lang ? 'selected' : ''} ${l.available ? '' : 'disabled'}>${h(l.name)}${l.available ? '' : ' (soon)'}</option>`).join('');
  $app.innerHTML = `
  <div class="shell">
    <aside class="sidebar">
      <div class="brand"><div class="logo">LT</div>LinguaTrack</div>
      <nav class="nav">
        ${NAV.map(([href, icon, label, b]) => `<a href="${href}" class="${isActive(href) ? 'active' : ''}"><span>${icon}</span>${label}${b && badges[b] ? `<span class="badge">${badges[b]}</span>` : ''}</a>`).join('')}
        ${state.me.role === 'admin' ? `<div class="sep">Administration</div><a href="#/admin" class="${isActive('#/admin') ? 'active' : ''}"><span>⚙️</span>Admin panel</a>` : ''}
      </nav>
      <div class="foot">
        <div>Studying</div>
        <select id="langSel">${langOpts}</select>
        <div style="margin-top:.8rem"><a href="#/profile" style="color:#fff">${h(state.me.name)}</a>${state.enrollment?.level ? ` · <span class="level-pill">${state.enrollment.level}</span>` : ''}</div>
        <button class="link" id="logout" style="color:#9fb4ca;margin-top:.3rem">Log out</button>
      </div>
    </aside>
    <main id="main">${content}</main>
  </div>`;
  document.getElementById('logout').onclick = async () => { await api('/logout', { method: 'POST' }); state.me = null; location.hash = '#/welcome'; };
  document.getElementById('langSel').onchange = async (e) => {
    try { await api('/me', { method: 'PUT', body: { target_lang: e.target.value } }); await loadMe(); route(); toast('Track switched.'); }
    catch (err) { toast(err.message, true); e.target.value = state.me.target_lang; }
  };
  return document.getElementById('main');
}

// ------------------------------------------------------------------ pages
async function pageAuth(mode) {
  $app.innerHTML = `
  <div class="auth">
    <div class="pitch">
      <h1>Learn a language with a clear plan.</h1>
      <p>LinguaTrack is a structured, teacher-style platform for adults, aligned with the CEFR levels (A1 → C2).</p>
      <ul>
        <li><b>Placement test</b> to start exactly at your level</li>
        <li><b>Learning track</b> with reading, listening, speaking, writing, vocabulary, grammar and pronunciation</li>
        <li><b>Homework</b> and <b>spiral review</b>: every class revisits what you learned before</li>
        <li><b>Spaced-repetition</b> flashcards and repeatable quizzes</li>
        <li><b>Writing Lab</b> with automatic correction and rewriting</li>
        <li><b>Weekly challenges</b> and a <b>community</b> to share achievements — all in English</li>
      </ul>
    </div>
    <div class="form"><div class="card">
      <a href="#/welcome" class="small">← Back to home</a>
      <h2 style="margin-top:.6rem">${mode === 'login' ? 'Log in' : 'Create your account'}</h2>
      <form id="f">
        ${mode === 'register' ? '<div class="field"><label>Name</label><input name="name" required autocomplete="name"></div>' : ''}
        <div class="field"><label>Email</label><input name="email" type="email" required autocomplete="email"></div>
        <div class="field"><label>Password</label><input name="password" type="password" required minlength="${mode === 'register' ? 8 : 1}" autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}"></div>
        <button style="width:100%;justify-content:center">${mode === 'login' ? 'Log in' : 'Create account'}</button>
      </form>
      <p class="small muted" style="margin-top:1rem">${mode === 'login' ? 'New here? <a href="#/register">Create an account</a>' : 'Already have an account? <a href="#/login">Log in</a>'}</p>
    </div></div>
  </div>`;
  document.getElementById('f').onsubmit = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    try { await api('/' + mode, { method: 'POST', body }); await loadMe(); location.hash = state.enrollment ? '#/' : '#/placement'; }
    catch (err) { toast(err.message, true); }
  };
}

async function pageDashboard() {
  if (!state.enrollment) return (location.hash = '#/placement');
  const d = await api('/dashboard');
  const m = layout('', { badges: { cards: d.cardsDue } });
  const lp = d.levelProgress;
  m.innerHTML = `
  <div class="topline"><div><h1>Hello, ${h(d.user.name.split(' ')[0])} 👋</h1><div class="muted">${h(d.language.name)} track · ${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</div></div>
    <div class="row"><span class="tag">🔥 ${d.streak}-day streak</span><span class="tag ok">${d.xpWeek} XP this week</span></div></div>
  <div class="card hero">
    <div class="spread">
      <div>
        <div class="muted small">YOUR LEVEL</div>
        <div style="font-size:1.6rem;font-weight:800">${h(d.enrollment.level)} · ${h(d.levelInfo?.name || '')}</div>
        <div class="muted" style="max-width:560px">${h(d.levelInfo?.can || '')}</div>
      </div>
      <div style="min-width:260px">
        ${d.next ? `<div class="muted small">NEXT LESSON</div><div style="font-weight:700;margin-bottom:.5rem">${h(d.next.title)}</div><a class="btn" style="background:#fff;color:var(--primary)" href="#/lesson/${d.next.id}">Start lesson →</a>`
    : lp.allDone ? `<div style="font-weight:700;margin-bottom:.5rem">You finished all ${h(d.enrollment.level)} lessons!</div><a class="btn" style="background:#fff;color:var(--primary)" href="#/level-exam">Take the level exam →</a>`
      : '<div>No more lessons available yet. Keep reviewing!</div>'}
      </div>
    </div>
    <div style="margin-top:1rem"><div class="small muted">${lp.done}/${lp.total} lessons in ${h(d.enrollment.level)}</div>${bar(pct(lp.done, lp.total))}</div>
  </div>
  <div class="grid g4">
    <div class="card"><div class="stat-label">Weekly goal</div><div class="stat">${d.lessonsThisWeek}/${d.weeklyGoal}</div><div class="small muted">lessons this week</div>${bar(pct(d.lessonsThisWeek, d.weeklyGoal), 'ok')}</div>
    <div class="card"><div class="stat-label">Review due</div><div class="stat">${d.cardsDue}</div><div class="small muted">of ${d.cardsTotal} flashcards</div><a href="#/review" class="small">Review now →</a></div>
    <div class="card"><div class="stat-label">Homework</div><div class="stat">${d.homework.length}</div><div class="small muted">pending tasks</div></div>
    <div class="card"><div class="stat-label">Overall track</div><div class="stat">${pct(d.totalProgress.done, d.totalProgress.total)}%</div><div class="small muted">${d.totalProgress.done}/${d.totalProgress.total} lessons</div></div>
  </div>
  <div class="grid g2">
    <div>
      <div class="card"><h2>📝 Homework for your next class</h2>
        ${d.homework.length ? d.homework.map((hw) => `<div class="issue"><div class="small muted">${fmtDate(hw.created_at)}</div><div>${h(hw.task)}</div>
          <details style="margin-top:.4rem"><summary class="small">Submit my homework</summary>
          <textarea data-hw="${hw.id}" placeholder="Write your homework here (it will be corrected automatically)…" style="min-height:110px;margin-top:.4rem"></textarea>
          <button class="small" data-hwsend="${hw.id}" style="margin-top:.4rem">Submit</button><div data-hwfb="${hw.id}"></div></details></div>`).join('') : '<p class="muted">No pending homework. 🎉</p>'}
      </div>
      <div class="card"><h2>🏆 This week's challenges</h2>
        ${d.challenges.length ? d.challenges.map((c) => `<div class="issue"><div class="spread"><b>${h(c.title)}</b><span class="tag ${c.submitted ? 'ok' : ''}">${c.submitted ? 'submitted' : c.kind}</span></div><div class="small muted">until ${h(c.ends_on)}</div></div>`).join('') + '<a href="#/challenges" class="small">Go to challenges →</a>' : '<p class="muted">No active challenge.</p>'}
      </div>
    </div>
    <div>
      <div class="card"><h2>📊 Skills</h2>
        ${Object.values(d.skills).map((s) => `<div class="skill-row"><span>${h(s.label)}</span>${s.avg == null ? '<div class="bar"></div><span class="muted small">—</span>' : bar(s.avg) + `<b>${s.avg}</b>`}</div>`).join('')}
        <p class="small muted" style="margin-top:.6rem">Averages from your lessons and corrected texts.</p>
      </div>
      <div class="card"><h2>✍️ Recent writing</h2>
        ${d.recentWritings.length ? `<table class="data">${d.recentWritings.map((w) => `<tr><td><a href="#/writing/${w.id}">${h((w.prompt || w.kind).slice(0, 60))}</a> ${w.version > 1 ? `<span class="tag grey">v${w.version}</span>` : ''}</td><td><b>${w.score ?? '—'}</b></td><td class="muted small">${fmtDate(w.created_at)}</td></tr>`).join('')}</table>` : '<p class="muted">Nothing yet. Try the <a href="#/writing">Writing Lab</a>.</p>'}
      </div>
    </div>
  </div>`;
  m.querySelectorAll('[data-hwsend]').forEach((b) => b.addEventListener('click', async () => {
    const id = b.dataset.hwsend; const text = m.querySelector(`[data-hw="${id}"]`).value.trim();
    if (!text) return toast('Write something first.', true);
    b.disabled = true; b.textContent = 'Correcting…';
    try {
      const r = await api('/homework/' + id, { method: 'POST', body: { response: text } });
      const box = m.querySelector(`[data-hwfb="${id}"]`);
      box.innerHTML = r.feedback ? feedbackHtml(r.feedback, text) : '<p class="small">Saved ✓</p>';
      wireFeedback(box); toast('Homework submitted ✓'); b.remove();
    } catch (e) { toast(e.message, true); b.disabled = false; b.textContent = 'Submit'; }
  }));
}

async function pagePlacement() {
  const d = await api('/placement');
  ttsLang = d.ttsLang;
  const m = layout('');
  let step = 'intro';
  const answers = {};
  const render = () => {
    if (step === 'intro') {
      m.innerHTML = `<h1>Placement test</h1><p class="muted">About 15–20 minutes. It tells us where your track should start.</p>
      <div class="card"><h2>How it works</h2>
        <p>The test has <b>${d.items.length} questions</b> that get progressively harder, from A1 to C2 (CEFR scale). It covers grammar, vocabulary, reading and listening (press ▶ to hear the audio).</p>
        <p>Don't guess wildly: if you don't know, pick <i>"I don't know"</i>. This makes your result more accurate. You can retake the test later from your profile.</p>
        <div class="grid g2">
          <div class="field"><label>How would you describe your level?</label><select id="self">
            <option value="">— choose —</option>${d.levels.map((l) => `<option value="${l.code}">${l.code} · ${h(l.name)} — ${h(l.can.slice(0, 70))}…</option>`).join('')}</select></div>
          <div class="field"><label>Your main goal</label><input id="goal" placeholder="e.g. work meetings, travel, exam, moving abroad"></div>
        </div>
        <button id="start">Start the test →</button></div>
      <div class="card"><h3>The CEFR levels</h3><table class="data">${d.levels.map((l) => `<tr><td><span class="level-pill">${l.code}</span></td><td><b>${h(l.name)}</b></td><td>${h(l.can)}</td></tr>`).join('')}</table></div>`;
      m.querySelector('#start').onclick = () => { answers.self = m.querySelector('#self').value; answers.goal = m.querySelector('#goal').value; step = 0; render(); };
      return;
    }
    if (typeof step === 'number') {
      const it = d.items[step];
      m.innerHTML = `<div class="spread"><h1>Placement test</h1><span class="muted">Question ${step + 1} of ${d.items.length}</span></div>${bar(pct(step, d.items.length))}
      <div class="card" style="margin-top:1rem">
        <div class="row" style="margin-bottom:.5rem"><span class="tag grey">${h(it.skill)}</span></div>
        ${it.passage ? `<div class="passage">${h(it.passage)}</div>` : ''}
        ${it.audio ? `<div class="row" style="margin-bottom:.8rem"><button class="ghost" data-say="${h(it.audio)}">▶ Play audio</button><button class="ghost" data-say-slow="${h(it.audio)}">🐢 Slower</button></div>` : ''}
        <div class="q" style="font-weight:600;font-size:1.08rem;margin-bottom:.6rem">${h(it.q)}</div>
        <div class="options">${it.options.map((o, k) => `<button class="option ${answers[it.i] === k ? 'selected' : ''}" data-k="${k}">${h(o)}</button>`).join('')}
          <button class="option ${answers[it.i] === -1 ? 'selected' : ''}" data-k="-1"><i>I don't know</i></button></div>
        <div class="spread" style="margin-top:1rem"><button class="ghost" id="back" ${step === 0 ? 'disabled' : ''}>← Back</button><span class="muted small">Choose an answer to continue</span></div>
      </div>`;
      wireAudio(m);
      if (it.audio) setTimeout(() => speak(it.audio), 300);
      m.querySelectorAll('.option').forEach((b) => (b.onclick = () => { answers[it.i] = Number(b.dataset.k); step = step + 1 < d.items.length ? step + 1 : 'submit'; render(); }));
      m.querySelector('#back').onclick = () => { step--; render(); };
      return;
    }
    if (step === 'submit') {
      m.innerHTML = '<div class="empty">Calculating your level…</div>';
      const payload = { answers: Object.fromEntries(Object.entries(answers).filter(([k]) => /^\d+$/.test(k))), selfAssessment: answers.self, goal: answers.goal };
      api('/placement', { method: 'POST', body: payload }).then(async (r) => {
        await loadMe();
        const lv = d.levels.find((l) => l.code === r.start);
        m.innerHTML = `<h1>Your result</h1>
        <div class="card hero"><div class="muted small">ESTIMATED LEVEL</div><div style="font-size:2rem;font-weight:800">${h(r.estimated)}</div>
          <p>Your track starts at <b>${h(r.start)} · ${h(lv?.name || '')}</b>. ${h(lv?.can || '')}</p>
          ${r.selfAssessment && r.selfAssessment !== r.estimated ? `<p class="muted">You described yourself as ${h(r.selfAssessment)}. The test result is used for the track; an administrator can adjust it.</p>` : ''}
          <a class="btn" style="background:#fff;color:var(--primary)" href="#/">Go to my dashboard →</a></div>
        <div class="grid g2">
          <div class="card"><h3>By level</h3>${Object.entries(r.byLevel).map(([k, v]) => `<div class="skill-row"><span>${k}</span>${bar(pct(v.correct, v.total))}<b>${v.correct}/${v.total}</b></div>`).join('')}</div>
          <div class="card"><h3>By skill</h3>${Object.entries(r.bySkill).map(([k, v]) => `<div class="skill-row"><span style="text-transform:capitalize">${k}</span>${bar(pct(v.correct, v.total))}<b>${pct(v.correct, v.total)}%</b></div>`).join('')}
          <p class="small muted">Speaking and writing are assessed inside each lesson and in the Writing Lab.</p></div>
        </div>`;
      }).catch((e) => toast(e.message, true));
    }
  };
  render();
}

async function pageTrack() {
  const d = await api('/track');
  const m = layout('');
  const byLevel = {};
  d.items.forEach((i) => (byLevel[i.level] ??= []).push(i));
  m.innerHTML = `<div class="topline"><div><h1>My ${h(d.language.name)} track</h1><div class="muted">Lessons follow the CEFR levels. Each lesson unlocks the next one and creates homework.</div></div>
    ${d.enrollment ? `<a class="btn ghost" href="#/level-exam">Level exam (${h(d.enrollment.level)})</a>` : ''}</div>
  ${d.levels.map((lv) => `<div class="level-block card">
    <div class="level-head"><span class="level-pill">${lv.code}</span><h2 style="margin:0">${h(lv.name)}</h2><span class="muted small">${h(lv.hours)}</span></div>
    <p class="muted small">${h(lv.can)}</p>
    ${(byLevel[lv.code] || []).map((it, n) => {
    const icon = it.status === 'completed' ? '✓' : it.status === 'locked' ? '🔒' : n + 1;
    const right = it.status === 'completed' ? `<span class="tag ok">${it.score}%</span> <a class="btn small ghost" href="#/lesson/${it.id}">Redo</a>`
      : it.status === 'current' ? `<a class="btn small" href="#/lesson/${it.id}">Start</a>`
        : it.status === 'placed-out' ? `<span class="tag grey">placed out</span> <a class="btn small ghost" href="#/lesson/${it.id}">Open</a>` : '<span class="tag grey">locked</span>';
    return `<div class="lesson-item ${it.status}"><div class="num">${icon}</div><div class="grow"><div class="small muted">${h(it.unit || '')}</div><b>${h(it.title)}</b></div>${right}</div>`;
  }).join('') || '<p class="muted small">Lessons for this level are being prepared.</p>'}
  </div>`).join('')}`;
}

async function pageLesson(id) {
  const d = await api('/lessons/' + id);
  ttsLang = d.ttsLang;
  const L = d.lesson;
  const m = layout('');
  const scores = {}; // skill -> pct
  const steps = [
    ['warmup', 'Warm-up & review'], ['vocabulary', 'Vocabulary'], ['grammar', 'Grammar'], ['reading', 'Reading'],
    ['listening', 'Listening'], ['speaking', 'Pronunciation & speaking'], ['writing', 'Writing'], ['finish', 'Summary & homework'],
  ];
  let cur = 0; const visited = new Set([0]);
  const header = () => `<div class="topline"><div><div class="muted small">${h(L.unit || '')} · <span class="level-pill">${h(L.level)}</span></div><h1>${h(L.title)}</h1></div><a href="#/track" class="small">← Back to track</a></div>
    <div class="stepper">${steps.map(([k, t], i) => `<button data-step="${i}" class="${i === cur ? 'active' : visited.has(i) ? 'done' : ''}">${i + 1}. ${t}</button>`).join('')}</div>`;
  const nav = () => `<div class="spread" style="margin-top:1rem"><button class="ghost" data-prev ${cur === 0 ? 'disabled' : ''}>← Previous</button>${cur < steps.length - 1 ? '<button data-next>Next →</button>' : ''}</div>`;

  const sections = {
    warmup: () => `
      <div class="card"><h2>Objectives</h2><ul class="objectives">${(L.objectives || []).map((o) => `<li>${h(o)}</li>`).join('')}</ul></div>
      ${d.previousHomework ? `<div class="card"><h2>📝 Homework check</h2><p>${h(d.previousHomework.task)}</p>
        ${d.previousHomework.done ? '<span class="tag ok">Done ✓</span>' : `<div class="notice">You haven't submitted this homework yet. You can submit it from your dashboard — doing it before the class reinforces what you learned.</div>`}</div>` : ''}
      <div class="card"><h2>🔁 Remember the previous lessons</h2>
        ${d.review.length ? `<p class="muted small">Quick spiral review: content from earlier lessons comes back so you never stop practising it.</p>${questionBlock(d.review, { id: 'review', showFrom: true })}` : '<p class="muted">This is your first lesson — nothing to review yet.</p>'}</div>`,
    vocabulary: () => `<div class="card"><h2>Key vocabulary</h2><p class="muted small">Listen, repeat aloud, and read the example. These words will go into your flashcard deck when you finish the lesson.</p>
      <table class="vocab-table"><thead><tr><th>Expression</th><th>Meaning</th><th>Example</th><th></th></tr></thead><tbody>
      ${(L.vocabulary || []).map((v) => `<tr><td><b>${h(v.term)}</b></td><td>${h(v.meaning)}</td><td><i>${h(v.example)}</i></td><td><button class="ghost small" data-say="${h(v.term + '. ' + v.example)}">▶</button></td></tr>`).join('')}</tbody></table></div>`,
    grammar: () => `<div class="card"><h2>${h(L.grammar?.title)}</h2><div class="rule">${h(L.grammar?.explanation)}</div>
      <h3>Examples</h3><ul class="examples">${(L.grammar?.examples || []).map((e) => `<li>${h(e)} <button class="link small" data-say="${h(e)}">▶</button></li>`).join('')}</ul></div>
      <div class="card"><h2>Practice</h2>${questionBlock(L.grammar?.exercise || [], { id: 'grammar' })}</div>`,
    reading: () => `<div class="card"><h2>📖 ${h(L.reading?.title || 'Reading')}</h2><div class="passage">${h(L.reading?.text)}</div>
      <button class="ghost small" data-say="${h(L.reading?.text)}">▶ Listen to the text</button></div>
      <div class="card"><h2>Comprehension</h2>${questionBlock(L.reading?.questions || [], { id: 'reading' })}</div>`,
    listening: () => `<div class="card"><h2>🎧 ${h(L.listening?.title || 'Listening')}</h2>
      <p class="muted small">Listen first without reading. Use "slower" if you need it, then answer. Reveal the transcript only at the end.</p>
      <div class="row"><button data-say="${h(L.listening?.script)}">▶ Play</button><button class="ghost" data-say-slow="${h(L.listening?.script)}">🐢 Slower</button></div>
      <details style="margin-top:.8rem"><summary class="small">Show transcript</summary><div class="passage small" style="margin-top:.5rem">${h(L.listening?.script)}</div></details></div>
      <div class="card"><h2>Questions</h2>${questionBlock(L.listening?.questions || [], { id: 'listening' })}</div>`,
    speaking: () => `<div class="card"><h2>🗣️ Pronunciation focus</h2><div class="rule"><b>${h(L.pronunciation?.focus)}</b><br>${h(L.pronunciation?.tip)}</div></div>
      <div class="card"><h2>Repeat after the model</h2>
        ${SR ? '<p class="muted small">Press ▶ to hear, then 🎙️ and say the sentence. Green words were recognised; red words need work.</p>' : '<div class="notice">Speech recognition works in Chrome or Edge. In this browser you can listen and repeat, then rate yourself.</div>'}
        ${(L.speaking?.repeat || []).map((s, i) => `<div class="say" data-rep="${i}"><span class="txt">${h(s)}</span><button class="ghost small" data-say="${h(s)}">▶</button>
          ${SR ? `<button class="small" data-rec="${i}">🎙️ Speak</button>` : `<button class="small ghost" data-self="${i}">I said it ✓</button>`}<div class="result"></div></div>`).join('')}
      </div>
      <div class="card"><h2>Free speaking</h2><p><b>Task:</b> ${h(L.speaking?.prompt)}</p>
        <div class="row">${SR ? '<button id="freeRec">🎙️ Start speaking</button>' : ''}<span class="muted small" id="recState"></span></div>
        <textarea id="freeText" placeholder="${SR ? 'Your transcript appears here (you can also type).' : 'Type what you said.'}" style="min-height:110px;margin-top:.6rem"></textarea>
        <button id="freeSend" style="margin-top:.5rem">Get feedback on my speaking</button><div id="freeFb"></div></div>`,
    writing: () => `<div class="card"><h2>✍️ Writing task</h2><p>${h(L.writing?.prompt)}</p>
      <textarea id="wText" placeholder="Write here…"></textarea><div class="spread small muted"><span id="wCount">0 words</span><span>Minimum ${L.writing?.minWords || 30} words</span></div>
      <button id="wSend" style="margin-top:.5rem">Submit for correction</button></div><div id="wFb"></div>`,
    finish: () => {
      const vals = Object.values(scores);
      const avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
      return `<div class="card"><h2>Lesson summary</h2>
        ${Object.keys(scores).length ? Object.entries(scores).map(([k, v]) => `<div class="skill-row"><span style="text-transform:capitalize">${k}</span>${bar(v)}<b>${v}</b></div>`).join('') : '<p class="muted">Complete the activities to see your scores.</p>'}
        <p style="margin-top:.6rem">Lesson score: <b>${avg}%</b></p></div>
        <div class="card"><h2>📝 Homework for next class</h2><div class="rule">${h(L.homework)}</div>
        <p class="muted small">It will appear on your dashboard. The next lesson starts by checking it and reviewing today's content.</p></div>
        <button id="complete">✓ Complete lesson</button> <span class="muted small">You can redo the lesson later to improve your score.</span>`;
    },
  };

  const render = () => {
    const key = steps[cur][0];
    m.innerHTML = header() + sections[key]() + nav();
    wireAudio(m);
    m.querySelectorAll('[data-step]').forEach((b) => (b.onclick = () => { cur = Number(b.dataset.step); visited.add(cur); render(); scrollTo(0, 0); }));
    m.querySelector('[data-prev]')?.addEventListener('click', () => { cur--; render(); scrollTo(0, 0); });
    m.querySelector('[data-next]')?.addEventListener('click', () => { cur++; visited.add(cur); render(); scrollTo(0, 0); });
    const record = (skill) => (r) => { if (r.complete) scores[skill] = r.pct; };
    wireQuestions(m, 'review', (r) => r.complete && (scores.review = r.pct));
    wireQuestions(m, 'grammar', record('grammar'));
    wireQuestions(m, 'reading', record('reading'));
    wireQuestions(m, 'listening', record('listening'));
    if (key === 'vocabulary') scores.vocabulary ??= 100;
    if (key === 'speaking') wireSpeaking();
    if (key === 'writing') wireWriting();
    if (key === 'finish') m.querySelector('#complete').onclick = complete;
  };

  const repScores = {};
  function wireSpeaking() {
    m.querySelectorAll('[data-rec]').forEach((b) => (b.onclick = async () => {
      const i = Number(b.dataset.rec), box = m.querySelector(`[data-rep="${i}"] .result`);
      b.innerHTML = '<span class="rec-dot"></span> Listening…'; b.disabled = true;
      try {
        const said = await listen();
        const c = compareSpeech(L.speaking.repeat[i], said);
        repScores[i] = Math.max(repScores[i] || 0, c.score);
        box.innerHTML = `${c.html} <span class="tag ${c.score >= 80 ? 'ok' : c.score >= 50 ? 'warn' : 'bad'}">${c.score}%</span> <span class="muted">heard: “${h(said || '…')}”</span>`;
        const v = Object.values(repScores); scores.pronunciation = Math.round(v.reduce((a, x) => a + x, 0) / L.speaking.repeat.length);
      } catch (e) { toast(e.message, true); }
      b.innerHTML = '🎙️ Again'; b.disabled = false;
    }));
    m.querySelectorAll('[data-self]').forEach((b) => (b.onclick = () => { repScores[b.dataset.self] = 80; b.textContent = '✓'; scores.pronunciation = Math.round(Object.values(repScores).reduce((a, x) => a + x, 0) / L.speaking.repeat.length); }));
    const recBtn = m.querySelector('#freeRec');
    if (recBtn) recBtn.onclick = async () => {
      if (listen.current && recBtn.dataset.on) { listen.current.stop(); return; }
      recBtn.dataset.on = '1'; recBtn.innerHTML = '⏹ Stop'; m.querySelector('#recState').innerHTML = '<span class="rec-dot"></span> recording…';
      try { const t = await listen({ continuous: true }); const ta = m.querySelector('#freeText'); ta.value = (ta.value + ' ' + t).trim(); } catch (e) { toast(e.message, true); }
      delete recBtn.dataset.on; recBtn.innerHTML = '🎙️ Continue speaking'; m.querySelector('#recState').textContent = '';
    };
    m.querySelector('#freeSend').onclick = async (e) => {
      const text = m.querySelector('#freeText').value.trim();
      if (words(text) < 5) return toast('Say (or type) at least a few sentences.', true);
      e.target.disabled = true; e.target.textContent = 'Analysing…';
      try {
        const r = await api('/writing', { method: 'POST', body: { kind: 'speaking', ref: L.id, prompt: L.speaking.prompt, text } });
        scores.speaking = r.feedback.score;
        const box = m.querySelector('#freeFb'); box.innerHTML = feedbackHtml(r.feedback, text); wireFeedback(box);
      } catch (err) { toast(err.message, true); }
      e.target.disabled = false; e.target.textContent = 'Get feedback on my speaking';
    };
  }
  function wireWriting() {
    const ta = m.querySelector('#wText');
    ta.oninput = () => (m.querySelector('#wCount').textContent = words(ta.value) + ' words');
    m.querySelector('#wSend').onclick = async (e) => {
      const text = ta.value.trim();
      if (words(text) < (L.writing?.minWords || 30)) return toast(`Write at least ${L.writing?.minWords || 30} words.`, true);
      e.target.disabled = true; e.target.textContent = 'Correcting…';
      try {
        const r = await api('/writing', { method: 'POST', body: { kind: 'lesson', ref: L.id, prompt: L.writing.prompt, text } });
        scores.writing = r.feedback.score;
        const box = m.querySelector('#wFb');
        box.innerHTML = feedbackHtml(r.feedback, text) + `<div class="card"><b>Want to practise more?</b> <a href="#/writing/${r.id}">Open in the Writing Lab to rewrite it</a> and compare versions.</div>`;
        wireFeedback(box);
      } catch (err) { toast(err.message, true); }
      e.target.disabled = false; e.target.textContent = 'Submit again';
    };
  }
  async function complete() {
    try {
      const r = await api(`/lessons/${L.id}/complete`, { method: 'POST', body: { skills: scores } });
      m.innerHTML = `<div class="card hero center" style="padding:2rem"><div style="font-size:2.4rem">🎉</div><h1 style="color:#fff">Lesson complete!</h1><p>Score: <b>${r.score}%</b>. New words were added to your flashcards.</p>
        <div class="row" style="justify-content:center">${d.next ? `<a class="btn" style="background:#fff;color:var(--primary)" href="#/">Back to dashboard</a>` : ''}
        ${r.levelComplete ? `<a class="btn" style="background:#fff;color:var(--primary)" href="#/level-exam">You finished ${h(r.level)} — take the level exam →</a>` : ''}
        <button class="ghost" id="share">Share this achievement</button></div></div>
        <div class="card"><h2>📝 Your homework</h2><p>${h(r.homework)}</p></div>`;
      m.querySelector('#share').onclick = async () => {
        try { const p = await api('/posts', { method: 'POST', body: { category: 'achievement', title: `I completed "${L.title}" (${L.level})`, body: `I just finished the lesson "${L.title}" with a score of ${r.score}%. Next step: doing my homework!` } }); location.hash = '#/community/' + p.id; }
        catch (e) { toast(e.message, true); }
      };
      loadMe();
    } catch (e) { toast(e.message, true); }
  }
  render();
}

async function pageLevelExam() {
  const d = await api('/level-exam');
  ttsLang = d.ttsLang;
  const m = layout('');
  const answers = {};
  m.innerHTML = `<h1>Level exam · ${h(d.level)}</h1><p class="muted">Score 70% or more to move up to the next CEFR level. Answers are revealed only at the end.</p>
    <div class="card"><form id="ex">${d.items.map((it, i) => `<div class="question">
      ${it.passage ? `<div class="passage small">${h(it.passage)}</div>` : ''}${it.audio ? `<button type="button" class="ghost small" data-say="${h(it.audio)}">▶ Listen</button>` : ''}
      <div class="q">${i + 1}. ${h(it.q)}</div>
      <div class="options">${it.options.map((o, k) => `<label class="option" style="font-weight:500"><input type="radio" name="q${i}" value="${k}" style="width:auto;margin-right:.5rem">${h(o)}</label>`).join('')}</div></div>`).join('')}
      <button>Submit exam</button></form></div>`;
  wireAudio(m);
  m.querySelector('#ex').onsubmit = async (e) => {
    e.preventDefault();
    new FormData(e.target).forEach((v, k) => (answers[k.slice(1)] = Number(v)));
    if (Object.keys(answers).length < d.items.length && !confirm('Some questions are unanswered. Submit anyway?')) return;
    const r = await api('/level-exam', { method: 'POST', body: { answers } });
    await loadMe();
    m.innerHTML = `<div class="card ${r.passed ? 'hero' : ''} center" style="padding:2rem"><h1 ${r.passed ? 'style="color:#fff"' : ''}>${r.passed ? `🎓 Congratulations! You are now ${h(r.level)}` : 'Not yet — keep practising!'}</h1>
      <p>You scored <b>${r.pct}%</b> (${r.correct}/${r.total}).</p>
      ${r.passed ? '<a class="btn" style="background:#fff;color:var(--primary)" href="#/track">See your new lessons →</a>' : '<a class="btn" href="#/review">Review and try again →</a>'}</div>`;
  };
}

async function pageReview() {
  const [cards, quizInfo] = await Promise.all([api('/review/cards'), api('/review/quiz').catch(() => null)]);
  ttsLang = cards.ttsLang;
  const m = layout('', { badges: { cards: cards.due.length } });
  let tab = 'cards';
  const render = () => {
    m.innerHTML = `<h1>Review</h1><p class="muted">Spaced repetition brings each word back right before you would forget it. Quizzes mix content from all the lessons you completed.</p>
    <div class="tabs"><button data-tab="cards" class="${tab === 'cards' ? 'active' : ''}">Flashcards (${cards.due.length} due)</button><button data-tab="quiz" class="${tab === 'quiz' ? 'active' : ''}">Review quizzes</button></div><div id="pane"></div>`;
    m.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { tab = b.dataset.tab; render(); }));
    const pane = m.querySelector('#pane');
    if (tab === 'cards') flashcards(pane); else quizzes(pane);
  };
  function flashcards(pane) {
    let i = 0, flipped = false;
    const show = () => {
      const c = cards.due[i];
      if (!c) { pane.innerHTML = `<div class="card empty">${cards.total ? '✅ All caught up! Come back tomorrow.' : 'Complete lessons to build your deck.'}<br><span class="small">${cards.total} cards in your deck.</span></div>`; return; }
      pane.innerHTML = `<div class="muted small">Card ${i + 1} of ${cards.due.length}</div>
        <div class="card flashcard" id="fc"><div>${h(c.front)}${flipped ? `<div class="back">${h(c.back)}<br><i>${h(c.example)}</i></div>` : '<div class="back small">Say the meaning aloud, then click to reveal</div>'}</div></div>
        <div class="row" style="justify-content:center"><button class="ghost" id="hear">▶ Hear it</button>
        ${flipped ? '<button class="danger" data-g="0">Again</button><button class="ghost" data-g="1">Hard</button><button data-g="2">Good</button><button class="ghost" data-g="3">Easy</button>' : '<button id="flip">Show answer</button>'}</div>`;
      pane.querySelector('#fc').onclick = () => { flipped = true; show(); };
      pane.querySelector('#flip')?.addEventListener('click', () => { flipped = true; show(); });
      pane.querySelector('#hear').onclick = () => speak(c.front + '. ' + (flipped ? c.example : ''));
      pane.querySelectorAll('[data-g]').forEach((b) => (b.onclick = async () => {
        await api('/review/cards/grade', { method: 'POST', body: { card_id: c.card_id, grade: Number(b.dataset.g) } });
        if (b.dataset.g === '0') cards.due.push(c);
        i++; flipped = false; show();
      }));
    };
    show();
  }
  async function quizzes(pane) {
    if (!quizInfo) { pane.innerHTML = '<div class="card empty">Complete at least one lesson to unlock review quizzes.</div>'; return; }
    pane.innerHTML = `<div class="card"><div class="row"><label style="margin:0">Quiz on:</label><select id="ql" style="width:auto"><option value="">Mixed review (all completed lessons)</option>
      ${quizInfo.lessons.map((l) => `<option value="${l.id}">${l.level} · ${h(l.title)}</option>`).join('')}</select><button id="qgo">New quiz</button></div></div><div id="qbox"></div>`;
    const go = async () => {
      const sel = pane.querySelector('#ql').value;
      const qd = await api('/review/quiz' + (sel ? '?lesson=' + sel : ''));
      const box = pane.querySelector('#qbox');
      box.innerHTML = `<div class="card">${questionBlock(qd.items, { id: 'rq', showFrom: true })}</div>`;
      wireQuestions(box, 'rq', (r) => { if (r.complete) { api('/review/quiz', { method: 'POST', body: { pct: r.pct } }); toast(`Quiz finished: ${r.pct}%`); } });
    };
    pane.querySelector('#qgo').onclick = go;
    go();
  }
  render();
}

async function pageWriting(id) {
  const m = layout('');
  if (id) {
    const w = await api('/writing/' + id);
    m.innerHTML = `<div class="topline"><div><a href="#/writing" class="small">← Writing Lab</a><h1>${h(w.kind === 'speaking' ? 'Speaking feedback' : 'Writing feedback')} · v${w.version}</h1><div class="muted">${h(w.prompt || '')}</div></div>
      <div class="row">${w.versions.map((v) => `<a class="btn small ${String(v.id) === String(w.id) ? '' : 'ghost'}" href="#/writing/${v.id}">v${v.version} · ${v.score ?? '—'}</a>`).join('')}</div></div>
      ${feedbackHtml(w.feedback, w.text)}
      <div class="card"><h2>✏️ Rewrite it</h2><p class="muted small">Rewrite your text applying the corrections — but try not to copy the corrected version; use your own words. Your new version will be scored and saved as v${w.versions.length + 1}.</p>
      <textarea id="rw">${h(w.text)}</textarea><div class="small muted" id="rwc"></div><button id="rwSend" style="margin-top:.5rem">Submit new version</button></div>`;
    wireFeedback(m);
    const ta = m.querySelector('#rw');
    ta.oninput = () => (m.querySelector('#rwc').textContent = words(ta.value) + ' words');
    m.querySelector('#rwSend').onclick = async (e) => {
      e.target.disabled = true; e.target.textContent = 'Correcting…';
      try { const r = await api('/writing', { method: 'POST', body: { kind: w.kind, ref: w.ref, prompt: w.prompt, text: ta.value, parent_id: w.id } }); toast(`Version ${r.version}: ${r.feedback.score} points (before: ${w.score})`); location.hash = '#/writing/' + r.id; }
      catch (err) { toast(err.message, true); e.target.disabled = false; e.target.textContent = 'Submit new version'; }
    };
    return;
  }
  const d = await api('/writing');
  const levels = Object.keys(d.prompts);
  m.innerHTML = `<h1>Writing Lab</h1><p class="muted">Write, get automatic correction, fix the mistakes yourself, rewrite and compare versions. Writing is where many learners stop progressing — practise it often.</p>
    ${state.ai && !state.ai.configured ? '<div class="notice">AI correction is not connected; a basic checker is used. Ask the administrator to configure it.</div>' : ''}
    <div class="grid g2">
      <div class="card"><h2>New text</h2>
        <div class="field"><label>Prompt</label><select id="pr"><option value="">Free writing (my own topic)</option>
          ${levels.map((lv) => `<optgroup label="${lv}${lv === d.level ? ' (your level)' : ''}">${d.prompts[lv].map((p) => `<option ${lv === d.level ? '' : ''}>${h(p)}</option>`).join('')}</optgroup>`).join('')}</select></div>
        <div class="field" id="ownWrap"><label>Your topic / task</label><input id="own" placeholder="e.g. An email to my landlord about a broken heater"></div>
        <textarea id="tx" placeholder="Start writing…"></textarea><div class="small muted" id="cnt">0 words</div>
        <button id="send" style="margin-top:.5rem">Correct my text</button>
      </div>
      <div class="card"><h2>My texts</h2>
        ${d.history.length ? `<table class="data"><tr><th>Text</th><th>Score</th><th>Date</th></tr>${d.history.map((w) => `<tr><td><a href="#/writing/${w.id}">${h(w.excerpt.slice(0, 70))}…</a><div class="small muted">${h(w.kind)}${w.version > 1 ? ' · v' + w.version : ''}</div></td><td><b>${w.score ?? '—'}</b></td><td class="small muted">${fmtDate(w.created_at)}</td></tr>`).join('')}</table>` : '<p class="muted">No texts yet.</p>'}
      </div>
    </div>`;
  const pr = m.querySelector('#pr'), tx = m.querySelector('#tx');
  const pick = d.prompts[d.level]; if (pick) pr.value = pick[0];
  const syncOwn = () => (m.querySelector('#ownWrap').hidden = !!pr.value);
  pr.onchange = syncOwn; syncOwn();
  tx.oninput = () => (m.querySelector('#cnt').textContent = words(tx.value) + ' words');
  m.querySelector('#send').onclick = async (e) => {
    e.target.disabled = true; e.target.textContent = 'Correcting…';
    try { const r = await api('/writing', { method: 'POST', body: { kind: 'writing', prompt: pr.value || m.querySelector('#own').value, text: tx.value } }); location.hash = '#/writing/' + r.id; }
    catch (err) { toast(err.message, true); e.target.disabled = false; e.target.textContent = 'Correct my text'; }
  };
}

async function pageSpeaking() {
  const me = await api('/me'); ttsLang = (me.languages.find((l) => l.code === me.user.target_lang) || {}).ttsLang || 'en-US';
  const m = layout('');
  const topics = ['Describe your job and a typical day at work.', 'Talk about a book, film or series you recommend and why.', 'Describe a problem you solved recently.', 'What are the pros and cons of living in a big city?', 'Tell a story about a memorable trip.', 'Explain a process you know well, step by step.', 'Give your opinion on artificial intelligence at work.'];
  m.innerHTML = `<h1>Speaking practice</h1><p class="muted">Speak freely about a topic. Your speech is transcribed and corrected like a text, so you can see your grammar and vocabulary mistakes in spoken English.</p>
    ${SR ? '' : '<div class="notice">Speech recognition works in Chrome or Edge. In this browser, type what you said or practise shadowing below.</div>'}
    <div class="card"><div class="field"><label>Topic</label><select id="tp">${topics.map((t) => `<option>${h(t)}</option>`).join('')}</select></div>
      <p class="small muted">Tip: plan for 30 seconds, then speak for 1–2 minutes without stopping. Don't worry about mistakes.</p>
      <div class="row">${SR ? '<button id="rec">🎙️ Start</button>' : ''}<span id="st" class="muted small"></span></div>
      <textarea id="tx" style="margin-top:.6rem;min-height:120px" placeholder="Transcript…"></textarea>
      <button id="send" style="margin-top:.5rem">Get feedback</button></div>
    <div class="card"><h2>Shadowing</h2><p class="muted small">Shadowing = listen and repeat at the same time, copying rhythm and intonation. Paste any sentence or short paragraph (e.g. from a lesson or a BBC / TED transcript).</p>
      <textarea id="sh" style="min-height:80px">I've been meaning to tell you: the meeting has been moved to Thursday afternoon, so we'll have a bit more time to prepare.</textarea>
      <div class="row" style="margin-top:.5rem"><button class="ghost" id="shp">▶ Normal</button><button class="ghost" id="shs">🐢 Slow</button>${SR ? '<button id="shr">🎙️ Shadow & check</button>' : ''}</div><div id="shres" class="small" style="margin-top:.5rem"></div></div>`;
  const recBtn = m.querySelector('#rec');
  if (recBtn) recBtn.onclick = async () => {
    if (recBtn.dataset.on) { listen.current?.stop(); return; }
    recBtn.dataset.on = '1'; recBtn.textContent = '⏹ Stop'; m.querySelector('#st').innerHTML = '<span class="rec-dot"></span> recording…';
    try { const t = await listen({ continuous: true }); const ta = m.querySelector('#tx'); ta.value = (ta.value + ' ' + t).trim(); } catch (e) { toast(e.message, true); }
    delete recBtn.dataset.on; recBtn.textContent = '🎙️ Continue'; m.querySelector('#st').textContent = '';
  };
  m.querySelector('#send').onclick = async (e) => {
    const text = m.querySelector('#tx').value.trim();
    if (words(text) < 5) return toast('Speak a little more first.', true);
    e.target.disabled = true; e.target.textContent = 'Analysing…';
    try { const r = await api('/writing', { method: 'POST', body: { kind: 'speaking', prompt: m.querySelector('#tp').value, text } }); location.hash = '#/writing/' + r.id; }
    catch (err) { toast(err.message, true); e.target.disabled = false; e.target.textContent = 'Get feedback'; }
  };
  m.querySelector('#shp').onclick = () => speak(m.querySelector('#sh').value, 1);
  m.querySelector('#shs').onclick = () => speak(m.querySelector('#sh').value, 0.7);
  m.querySelector('#shr')?.addEventListener('click', async () => {
    try { m.querySelector('#shres').innerHTML = '<span class="rec-dot"></span> listening…'; const said = await listen({ continuous: true }); const c = compareSpeech(m.querySelector('#sh').value, said); m.querySelector('#shres').innerHTML = `${c.html} <span class="tag">${c.score}%</span>`; }
    catch (e) { toast(e.message, true); }
  });
}

async function pageChallenges() {
  const d = await api('/challenges');
  const m = layout('');
  m.innerHTML = `<h1>Weekly challenges</h1><p class="muted">A new communication challenge every week. Submit, get feedback, and share your result with the community.</p>
    ${d.active.length ? d.active.map((c) => `<div class="card"><div class="spread"><h2 style="margin:0">${c.kind === 'speaking' ? '🎙️' : '✍️'} ${h(c.title)}</h2><span class="tag ${c.submitted ? 'ok' : ''}">${c.submitted ? 'submitted' : 'until ' + h(c.ends_on)}</span></div>
      <p style="margin-top:.5rem">${h(c.description)}</p>
      ${c.kind === 'speaking' && SR ? `<button class="ghost small" data-rec="${c.id}">🎙️ Record</button>` : ''}
      <textarea data-ch="${c.id}" placeholder="${c.kind === 'speaking' ? 'Your transcript (record or type)…' : 'Write your answer…'}" style="margin-top:.5rem"></textarea>
      <button data-send="${c.id}" data-kind="${c.kind}" data-title="${h(c.title)}" style="margin-top:.5rem">Submit${c.submitted ? ' again' : ''}</button></div>`).join('') : '<div class="card empty">No active challenge this week.</div>'}
    ${d.mine.length ? `<div class="card"><h2>My submissions</h2><table class="data">${d.mine.map((w) => `<tr><td><a href="#/writing/${w.id}">Submission #${w.id}</a></td><td><b>${w.score ?? '—'}</b></td><td class="small muted">${fmtDate(w.created_at)}</td></tr>`).join('')}</table></div>` : ''}`;
  ttsLang = (state.languages.find((l) => l.code === state.me.target_lang) || {}).ttsLang || 'en-US';
  m.querySelectorAll('[data-rec]').forEach((b) => (b.onclick = async () => {
    if (b.dataset.on) { listen.current?.stop(); return; }
    b.dataset.on = '1'; b.textContent = '⏹ Stop';
    try { const t = await listen({ continuous: true }); const ta = m.querySelector(`[data-ch="${b.dataset.rec}"]`); ta.value = (ta.value + ' ' + t).trim(); } catch (e) { toast(e.message, true); }
    delete b.dataset.on; b.textContent = '🎙️ Record more';
  }));
  m.querySelectorAll('[data-send]').forEach((b) => (b.onclick = async () => {
    const text = m.querySelector(`[data-ch="${b.dataset.send}"]`).value;
    b.disabled = true; b.textContent = 'Correcting…';
    try { const r = await api('/writing', { method: 'POST', body: { kind: b.dataset.kind === 'speaking' ? 'speaking' : 'challenge', ref: 'challenge:' + b.dataset.send, prompt: b.dataset.title, text } }); location.hash = '#/writing/' + r.id; }
    catch (e) { toast(e.message, true); b.disabled = false; b.textContent = 'Submit'; }
  }));
}

async function pageCommunity(id) {
  const m = layout('');
  if (id) {
    const d = await api('/posts/' + id);
    const p = d.post;
    m.innerHTML = `<a href="#/community" class="small">← Community</a>
      <div class="card" style="margin-top:.6rem"><div class="row"><span class="tag">${h(p.category)}</span>${p.pinned ? '<span class="tag warn">pinned</span>' : ''}</div>
        <h1 style="margin-top:.5rem">${h(p.title)}</h1><div class="small muted">by ${h(p.author)} · ${fmtDate(p.created_at)}</div>
        <p style="margin-top:1rem;white-space:pre-wrap">${h(p.body)}</p>
        <div class="row"><button class="ghost small" id="like">${p.liked ? '💙' : '🤍'} ${p.likes}</button>
        ${p.user_id === state.me.id || state.me.role === 'admin' ? '<button class="ghost small" id="del">Delete</button>' : ''}
        ${state.me.role === 'admin' ? `<button class="ghost small" id="pin">${p.pinned ? 'Unpin' : 'Pin'}</button>` : ''}</div></div>
      <div class="card"><h2>Replies (${d.comments.length})</h2>
        ${d.comments.map((c) => `<div class="comment"><div class="small muted"><b>${h(c.author)}</b>${c.author_role === 'admin' ? ' <span class="tag">team</span>' : ''} · ${fmtDate(c.created_at)} ${c.user_id === state.me.id || state.me.role === 'admin' ? `<button class="link small" data-dc="${c.id}">delete</button>` : ''}</div><div style="white-space:pre-wrap">${h(c.body)}</div></div>`).join('') || '<p class="muted">Be the first to reply.</p>'}
        <hr><textarea id="cm" style="min-height:90px" placeholder="Write a reply in English…"></textarea><button id="send" style="margin-top:.5rem">Reply</button></div>`;
    m.querySelector('#like').onclick = async () => { await api(`/posts/${p.id}/like`, { method: 'POST' }); pageCommunity(id); };
    m.querySelector('#del')?.addEventListener('click', async () => { if (confirm('Delete this post?')) { await api('/posts/' + p.id, { method: 'DELETE' }); location.hash = '#/community'; } });
    m.querySelector('#pin')?.addEventListener('click', async () => { await api(`/admin/posts/${p.id}/pin`, { method: 'POST' }); pageCommunity(id); });
    m.querySelectorAll('[data-dc]').forEach((b) => (b.onclick = async () => { await api('/comments/' + b.dataset.dc, { method: 'DELETE' }); pageCommunity(id); }));
    m.querySelector('#send').onclick = async () => {
      try { await api(`/posts/${p.id}/comments`, { method: 'POST', body: { body: m.querySelector('#cm').value } }); pageCommunity(id); } catch (e) { toast(e.message, true); }
    };
    return;
  }
  const cat = new URLSearchParams(location.hash.split('?')[1] || '').get('c') || '';
  const d = await api('/posts' + (cat ? '?category=' + cat : ''));
  m.innerHTML = `<div class="topline"><div><h1>Community</h1><div class="muted">Share achievements, ask questions and discuss — <b>in English only</b>. Be kind: everyone here is learning.</div></div><button id="new">+ New post</button></div>
    <div class="tabs"><a href="#/community" class="${!cat ? 'active' : ''}">All</a>${d.categories.map((c) => `<a href="#/community?c=${c}" class="${cat === c ? 'active' : ''}" style="text-transform:capitalize">${c}</a>`).join('')}</div>
    <div class="card" id="form" hidden><div class="grid g2"><div class="field"><label>Title</label><input id="t"></div><div class="field"><label>Category</label><select id="c">${d.categories.map((c) => `<option ${c === cat ? 'selected' : ''}>${c}</option>`).join('')}</select></div></div>
      <textarea id="b" placeholder="Write in English…"></textarea><button id="pub" style="margin-top:.5rem">Publish</button></div>
    <div class="card">${d.posts.map((p) => `<div class="post"><div class="row"><span class="tag">${h(p.category)}</span>${p.pinned ? '<span class="tag warn">pinned</span>' : ''}</div>
      <h3 style="margin:.35rem 0"><a href="#/community/${p.id}">${h(p.title)}</a></h3>
      <div class="small muted">${h(p.author)}${p.author_level ? ` <span class="level-pill">${h(p.author_level)}</span>` : ''} · ${fmtDate(p.created_at)} · 💬 ${p.comments} · ${p.liked ? '💙' : '🤍'} ${p.likes}</div></div>`).join('') || '<div class="empty">No posts yet. Start a discussion!</div>'}</div>`;
  m.querySelector('#new').onclick = () => (m.querySelector('#form').hidden = !m.querySelector('#form').hidden);
  m.querySelector('#pub').onclick = async () => {
    try { const r = await api('/posts', { method: 'POST', body: { title: m.querySelector('#t').value, category: m.querySelector('#c').value, body: m.querySelector('#b').value } }); location.hash = '#/community/' + r.id; }
    catch (e) { toast(e.message, true); }
  };
}

async function pageResources() {
  const d = await api('/dashboard');
  const all = (await api('/me')).languages;
  const m = layout('');
  const res = d.resources;
  m.innerHTML = `<h1>Resources</h1><p class="muted">Reputable, free materials from recognised institutions, selected for your level (${h(d.enrollment?.level || '')}). They open on the original websites.</p>
    <div class="grid g2">${res.map((r) => `<div class="card"><h3><a href="${h(r.url)}" target="_blank" rel="noopener">${h(r.title)} ↗</a></h3><p class="muted small">${h(r.kind)}</p><div class="row">${r.levels.map((l) => `<span class="tag grey">${l}</span>`).join('')}</div></div>`).join('')}</div>
    <div class="card"><h2>How to use them with your track</h2><ul>
      <li><b>Listening:</b> after each lesson, one BBC Learning English or VOA episode at your level (with transcript after the 2nd listen).</li>
      <li><b>Speaking:</b> use YouGlish to hear difficult words in real contexts, then shadow them in the Speaking area.</li>
      <li><b>Writing:</b> do the lesson task here, rewrite it, then post your best paragraph in the Community.</li>
      <li><b>Vocabulary:</b> check new words in the Cambridge Dictionary — it shows the CEFR level of each word.</li></ul></div>
    <p class="small muted">Other languages in preparation: ${all.filter((l) => !l.available).map((l) => h(l.name)).join(', ')}.</p>`;
}

async function pageProfile() {
  const m = layout('');
  const enr = state.enrollment;
  m.innerHTML = `<h1>Profile</h1>
    <div class="card"><div class="grid g2"><div class="field"><label>Name</label><input id="n" value="${h(state.me.name)}"></div>
      <div class="field"><label>Weekly goal (lessons)</label><input id="g" type="number" min="1" max="14" value="${state.me.weekly_goal}"></div></div>
      <button id="save">Save</button></div>
    <div class="card"><h2>Placement</h2>${enr ? `<p>Current level: <span class="level-pill">${h(enr.level)}</span> · placed on ${fmtDate(enr.placed_at)}</p>` : '<p>No placement yet.</p>'}
      <a class="btn ghost" href="#/placement">${enr ? 'Retake the placement test' : 'Take the placement test'}</a></div>`;
  m.querySelector('#save').onclick = async () => {
    try { await api('/me', { method: 'PUT', body: { name: m.querySelector('#n').value, weekly_goal: m.querySelector('#g').value } }); await loadMe(); toast('Saved ✓'); pageProfile(); } catch (e) { toast(e.message, true); }
  };
}

// ------------------------------------------------------------------ admin
async function pageAdmin() {
  const tab = new URLSearchParams(location.hash.split('?')[1] || '').get('t') || 'overview';
  const m = layout('');
  const tabs = [['overview', 'Overview'], ['users', 'Users'], ['lessons', 'Lessons'], ['challenges', 'Challenges'], ['writings', 'Submissions']];
  m.innerHTML = `<h1>Admin panel</h1><div class="tabs">${tabs.map(([k, t]) => `<a href="#/admin?t=${k}" class="${tab === k ? 'active' : ''}">${t}</a>`).join('')}</div><div id="pane"><div class="empty">Loading…</div></div>`;
  const pane = m.querySelector('#pane');

  if (tab === 'overview') {
    const d = await api('/admin/overview');
    pane.innerHTML = `<div class="grid g4">${[['Users', d.users], ['Active (7 days)', d.activeWeek], ['Lessons completed', d.lessonsCompleted], ['Texts corrected', d.writings]].map(([l, v]) => `<div class="card"><div class="stat-label">${l}</div><div class="stat">${v}</div></div>`).join('')}</div>
      <div class="grid g2"><div class="card"><h2>Students by level</h2><table class="data"><tr><th>Language</th><th>Level</th><th>Students</th></tr>${d.byLevel.map((r) => `<tr><td>${h(r.lang)}</td><td>${h(r.level || '—')}</td><td>${r.n}</td></tr>`).join('') || '<tr><td colspan=3 class="muted">No data</td></tr>'}</table></div>
      <div class="card"><h2>Automatic correction</h2><p>Model: <code>${h(d.ai.model)}</code></p><p>${d.ai.configured ? '<span class="tag ok">configured</span> (if a correction fails, the basic checker is used and the error is logged on the server)' : '<span class="tag warn">not configured</span> — using the basic rule-based checker.'}</p>
      <p class="small muted">To enable AI correction, start the server with Anthropic credentials (see README).</p></div></div>`;
  }
  if (tab === 'users') {
    const users = await api('/admin/users');
    pane.innerHTML = `<div class="card" style="overflow-x:auto"><table class="data"><tr><th>Name</th><th>Email</th><th>Role</th><th>Level</th><th>Lessons</th><th>Writing avg</th><th>Last active</th><th></th></tr>
      ${users.map((u) => `<tr><td>${h(u.name)}</td><td class="small">${h(u.email)}</td>
        <td><select data-role="${u.id}" style="width:auto"><option ${u.role === 'student' ? 'selected' : ''}>student</option><option ${u.role === 'admin' ? 'selected' : ''}>admin</option></select></td>
        <td><select data-level="${u.id}" style="width:auto"><option value="">—</option>${['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((l) => `<option ${u.level === l ? 'selected' : ''}>${l}</option>`).join('')}</select></td>
        <td>${u.lessons}</td><td>${u.writing_avg ?? '—'}</td><td class="small muted">${fmtDate(u.last_active)}</td>
        <td><button class="small ${u.active ? 'ghost' : ''}" data-active="${u.id}" data-v="${u.active ? 0 : 1}">${u.active ? 'Deactivate' : 'Activate'}</button>
        <button class="small link" data-reset="${u.id}">reset test</button></td></tr>`).join('')}</table></div>`;
    const upd = async (id, body) => { try { await api('/admin/users/' + id, { method: 'PUT', body }); toast('Updated ✓'); pageAdmin(); } catch (e) { toast(e.message, true); } };
    pane.querySelectorAll('[data-role]').forEach((s) => (s.onchange = () => upd(s.dataset.role, { role: s.value })));
    pane.querySelectorAll('[data-level]').forEach((s) => (s.onchange = () => s.value && upd(s.dataset.level, { level: s.value })));
    pane.querySelectorAll('[data-active]').forEach((b) => (b.onclick = () => upd(b.dataset.active, { active: b.dataset.v === '1' })));
    pane.querySelectorAll('[data-reset]').forEach((b) => (b.onclick = () => confirm('Reset this student\'s placement? They will take the test again.') && upd(b.dataset.reset, { resetPlacement: true })));
  }
  if (tab === 'lessons') {
    const d = await api('/admin/lessons?lang=en');
    const editor = (lesson, isNew) => `<div class="card"><h2>${isNew ? 'New lesson' : 'Edit lesson'}</h2>
      <p class="small muted">Lessons are JSON. Required: <code>level</code> (A1–C2), <code>title</code>, <code>order</code>. Sections: vocabulary, grammar (with exercise), reading, listening (script is read by speech synthesis), pronunciation, speaking, writing, homework. Saving a built-in lesson creates an override; deleting the override restores the original.</p>
      <div class="field"><label>Lesson id</label><input id="lid" value="${h(lesson.id || 'en-' + Date.now())}" ${isNew ? '' : 'readonly'}></div>
      <textarea class="code" id="ljson">${h(JSON.stringify({ ...lesson, id: undefined, source: undefined }, null, 2))}</textarea>
      <div class="row" style="margin-top:.5rem"><button id="lsave">Save lesson</button><button class="ghost" id="lcancel">Cancel</button></div></div>`;
    const list = () => {
      pane.innerHTML = `<div class="spread" style="margin-bottom:.8rem"><span class="muted">${d.lessons.length} lessons (English)</span><button id="newL">+ New lesson</button></div>
        <div class="card"><table class="data"><tr><th>Level</th><th>#</th><th>Title</th><th>Source</th><th></th></tr>
        ${d.lessons.map((l) => `<tr><td><span class="level-pill">${h(l.level)}</span></td><td>${l.order ?? ''}</td><td>${h(l.title)}</td><td><span class="tag ${l.source === 'custom' ? 'ok' : 'grey'}">${l.source}</span></td>
        <td><button class="small ghost" data-edit="${h(l.id)}">Edit</button> ${l.source === 'custom' ? `<button class="small link" data-del="${h(l.id)}">delete</button>` : ''} <a class="small" href="#/lesson/${h(l.id)}">preview</a></td></tr>`).join('')}</table></div>`;
      pane.querySelector('#newL').onclick = () => openEditor({ ...d.template, title: 'New lesson', order: 99 }, true);
      pane.querySelectorAll('[data-edit]').forEach((b) => (b.onclick = () => openEditor(d.lessons.find((l) => l.id === b.dataset.edit), false)));
      pane.querySelectorAll('[data-del]').forEach((b) => (b.onclick = async () => { if (confirm('Delete this custom lesson / override?')) { await api('/admin/lessons/' + b.dataset.del, { method: 'DELETE' }); pageAdmin(); } }));
    };
    const openEditor = (lesson, isNew) => {
      pane.innerHTML = editor(lesson, isNew);
      pane.querySelector('#lcancel').onclick = list;
      pane.querySelector('#lsave').onclick = async () => {
        let data; try { data = JSON.parse(pane.querySelector('#ljson').value); } catch (e) { return toast('Invalid JSON: ' + e.message, true); }
        try { await api('/admin/lessons/' + encodeURIComponent(pane.querySelector('#lid').value), { method: 'PUT', body: { lang: 'en', data } }); toast('Lesson saved ✓'); pageAdmin(); } catch (e) { toast(e.message, true); }
      };
    };
    list();
  }
  if (tab === 'challenges') {
    const list = await api('/admin/challenges');
    const monday = new Date(); monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6);
    const iso = (d) => d.toISOString().slice(0, 10);
    pane.innerHTML = `<div class="card"><h2>New weekly challenge</h2>
      <div class="grid g4"><div class="field"><label>Type</label><select id="k"><option>writing</option><option>speaking</option></select></div>
      <div class="field"><label>Level</label><select id="lv"><option value="">All levels</option>${['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((l) => `<option>${l}</option>`).join('')}</select></div>
      <div class="field"><label>Starts</label><input type="date" id="s" value="${iso(monday)}"></div><div class="field"><label>Ends</label><input type="date" id="e" value="${iso(sunday)}"></div></div>
      <div class="field"><label>Title</label><input id="t"></div><div class="field"><label>Instructions</label><textarea id="dsc" style="min-height:90px"></textarea></div><button id="add">Create challenge</button></div>
      <div class="card"><table class="data"><tr><th>Period</th><th>Type</th><th>Level</th><th>Title</th><th>Submissions</th><th></th></tr>
      ${list.map((c) => `<tr><td class="small">${h(c.starts_on)} → ${h(c.ends_on)}</td><td>${h(c.kind)}</td><td>${h(c.level || 'all')}</td><td>${h(c.title)}</td><td>${c.submissions}</td><td><button class="small link" data-del="${c.id}">delete</button></td></tr>`).join('')}</table></div>`;
    pane.querySelector('#add').onclick = async () => {
      try { await api('/admin/challenges', { method: 'POST', body: { kind: pane.querySelector('#k').value, level: pane.querySelector('#lv').value, starts_on: pane.querySelector('#s').value, ends_on: pane.querySelector('#e').value, title: pane.querySelector('#t').value, description: pane.querySelector('#dsc').value } }); toast('Challenge created ✓'); pageAdmin(); }
      catch (e) { toast(e.message, true); }
    };
    pane.querySelectorAll('[data-del]').forEach((b) => (b.onclick = async () => { if (confirm('Delete challenge?')) { await api('/admin/challenges/' + b.dataset.del, { method: 'DELETE' }); pageAdmin(); } }));
  }
  if (tab === 'writings') {
    const list = await api('/admin/writings');
    pane.innerHTML = `<div class="card"><table class="data"><tr><th>Student</th><th>Type</th><th>Excerpt</th><th>Score</th><th>Date</th></tr>
      ${list.map((w) => `<tr><td>${h(w.name)}</td><td>${h(w.kind)}${w.version > 1 ? ' v' + w.version : ''}</td><td><a href="#/writing/${w.id}">${h(w.excerpt)}…</a></td><td><b>${w.score ?? '—'}</b></td><td class="small muted">${fmtDate(w.created_at)}</td></tr>`).join('') || '<tr><td colspan=5 class="muted">No submissions yet.</td></tr>'}</table></div>`;
  }
}

// ------------------------------------------------------------------ router
async function loadMe() {
  const d = await api('/me');
  state.me = d.user; state.enrollment = d.enrollment; state.languages = d.languages; state.ai = d.ai;
}
async function route() {
  const hash = location.hash || '#/';
  const [path] = hash.slice(1).split('?');
  const parts = path.split('/').filter(Boolean);
  if (!state.me && !['login', 'register', 'welcome'].includes(parts[0])) { location.hash = '#/welcome'; return; }
  if (state.me && ['login', 'register', 'welcome'].includes(parts[0])) { location.hash = '#/'; return; }
  if (state.me && !state.enrollment && !['placement', 'profile', 'admin', 'community'].includes(parts[0])) { location.hash = '#/placement'; return; }
  try {
    switch (parts[0]) {
      case 'welcome': scrollTo(0, 0); return renderLanding($app);
      case 'login': return pageAuth('login');
      case 'register': return pageAuth('register');
      case undefined: return pageDashboard();
      case 'placement': return pagePlacement();
      case 'track': return pageTrack();
      case 'lesson': return pageLesson(parts[1]);
      case 'level-exam': return pageLevelExam();
      case 'review': return pageReview();
      case 'writing': return pageWriting(parts[1]);
      case 'speaking': return pageSpeaking();
      case 'challenges': return pageChallenges();
      case 'community': return pageCommunity(parts[1]);
      case 'resources': return pageResources();
      case 'profile': return pageProfile();
      case 'admin': return state.me.role === 'admin' ? pageAdmin() : (location.hash = '#/');
      default: location.hash = '#/';
    }
  } catch (e) {
    toast(e.message, true);
    if (!document.getElementById('main')) layout(`<div class="card empty">${h(e.message)}</div>`);
  }
}
window.addEventListener('hashchange', () => { speechSynthesis?.cancel?.(); route(); });
(async () => { try { await loadMe(); } catch { state.me = null; } route(); })();
