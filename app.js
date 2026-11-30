'use strict';

// GymProof demo. Everything lives in this browser (localStorage); friends are simulated.

const KEY = 'gymproof-demo-v1';
const NEED = 2; // friend approvals needed before a visit counts

const PEOPLE = {
  me: { name: 'You', color: '#d4ff3a' },
  maya: { name: 'Maya', color: '#ff8a5c' },
  jordan: { name: 'Jordan', color: '#5cb3ff' },
  sam: { name: 'Sam', color: '#b892ff' },
  priya: { name: 'Priya', color: '#ffd25c' },
  leo: { name: 'Leo', color: '#4fe0a0' },
};
const STAKES = [
  'Loser buys everyone Chipotle 🌯',
  'Everyone pays the winner $5 💵',
  'Loser buys the protein shakes 🥤',
  'Just bragging rights 🏆',
];
const QUOTES = [
  "You don't have to go hard. You just have to go.",
  'Nobody regrets the gym trip. Everybody regrets the skip.',
  'Your friends are watching. Show up.',
  "20 minutes counts. Zero minutes doesn't.",
  'Streaks are built on boring days.',
  'The hardest rep is walking through the door.',
  'Go today so tomorrow-you has a streak to protect.',
];
const REPLIES = ["let's gooo 💪", 'see you there', "ok ok i'm going tonight", 'streak check 🔥', "proof or it didn't happen 📸", 'respect'];

// ---------- helpers ----------
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const iso = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => iso();
const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
const name = id => PEOPLE[id].name;
const pick = a => a[Math.floor(Math.random() * a.length)];

function ago(t) {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
}
function liveStreak(p) { return p.last === today() || p.last === daysAgo(1) ? p.streak : 0; }
function weekDays() {
  const d = new Date();
  d.setDate(d.getDate() - (d.getDay() + 6) % 7); // back to Monday
  return Array.from({ length: 7 }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() + i); return iso(x); });
}
function seasonEnd() { // a one-year season that started two months ago
  const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 2); d.setFullYear(d.getFullYear() + 1); d.setDate(0);
  return d;
}
function quote() {
  const n = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 864e5);
  return QUOTES[n % QUOTES.length];
}

// Stand-in "photos" for the fake friends, drawn as SVG so the demo needs no image files.
function svgPhoto(kind, hue) {
  const db = (x, y) => `<rect x="${x}" y="${y}" width="20" height="36" rx="5" fill="#141418"/><rect x="${x + 50}" y="${y}" width="20" height="36" rx="5" fill="#141418"/><rect x="${x + 20}" y="${y + 14}" width="30" height="8" rx="2" fill="#9a9aa2"/>`;
  let art = '';
  if (kind === 'rack') {
    art = `<rect x="40" y="110" width="520" height="300" rx="6" fill="hsl(${hue} 22% 40%)" opacity=".5"/>
      <rect x="60" y="440" width="480" height="14" rx="4" fill="#4a4a52"/><rect x="60" y="560" width="480" height="14" rx="4" fill="#4a4a52"/>
      <rect x="72" y="440" width="14" height="230" fill="#33333a"/><rect x="514" y="440" width="14" height="230" fill="#33333a"/>
      ${[0, 1, 2, 3, 4].map(i => db(98 + i * 88, 404) + db(98 + i * 88, 524)).join('')}`;
  } else if (kind === 'treadmill') {
    art = `<rect x="60" y="80" width="480" height="300" rx="8" fill="hsl(${hue} 60% 72%)" opacity=".35"/>
      <rect x="296" y="80" width="8" height="300" fill="hsl(${hue} 18% 18%)"/>
      <path d="M100 660 L490 660 L478 612 L130 622 Z" fill="#1c1c21"/><rect x="134" y="612" width="330" height="14" fill="#2c2c33"/>
      <path d="M436 616 L478 404 L498 408 L460 622 Z" fill="#2a2a30"/><rect x="330" y="424" width="150" height="10" rx="5" fill="#3a3a42"/>
      <rect x="436" y="364" width="116" height="50" rx="10" fill="#2f2f37"/><rect x="452" y="376" width="64" height="24" rx="4" fill="hsl(${hue} 80% 60%)"/>`;
  } else { // couch: the "trust me i went" post
    art = `<rect x="170" y="150" width="260" height="150" rx="6" fill="#0c0c0f"/><rect x="180" y="160" width="240" height="130" rx="3" fill="hsl(210 70% 55%)" opacity=".75"/>
      <rect x="80" y="470" width="440" height="120" rx="30" fill="hsl(${hue} 42% 36%)"/><rect x="60" y="560" width="480" height="90" rx="24" fill="hsl(${hue} 42% 30%)"/>
      <rect x="40" y="520" width="70" height="140" rx="26" fill="hsl(${hue} 42% 26%)"/><rect x="490" y="520" width="70" height="140" rx="26" fill="hsl(${hue} 42% 26%)"/>
      <rect x="298" y="565" width="4" height="70" fill="hsl(${hue} 42% 22%)"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800"><defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${hue} 18% 24%)"/><stop offset="1" stop-color="hsl(${hue} 22% 11%)"/></linearGradient></defs><rect width="600" height="620" fill="url(#w)"/><rect y="620" width="600" height="180" fill="hsl(${hue} 10% 8%)"/>${art}</svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

// Shrink a camera photo so it fits in localStorage.
function readPhoto(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, 900 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('not an image')); };
    img.src = url;
  });
}

// ---------- state ----------
function seed() {
  const now = Date.now();
  return {
    seededOn: today(),
    tab: 'home',
    group: 'crew',
    goal: 5,
    myDays: [daysAgo(1), daysAgo(2), daysAgo(4), daysAgo(6)],
    people: {
      me: { days: 31, points: 420, streak: 2, last: daysAgo(1) },
      maya: { days: 38, points: 512, streak: 6, last: today() },
      jordan: { days: 27, points: 350, streak: 0, last: daysAgo(3) },
      sam: { days: 24, points: 305, streak: 1, last: daysAgo(1) },
      priya: { days: 35, points: 468, streak: 4, last: today() },
      leo: { days: 20, points: 248, streak: 0, last: daysAgo(2) },
    },
    groups: {
      crew: { name: 'Gym Crew', members: ['me', 'maya', 'jordan', 'sam'], stake: STAKES[0], streak: 3 },
      home: { name: 'Roommates', members: ['me', 'priya', 'leo'], stake: STAKES[1], streak: 0 },
    },
    posts: [
      { id: 'p1', by: 'sam', at: now - 35 * 60e3, where: 'Campus Rec', photo: ['treadmill', 250], yes: ['maya'], no: [], status: 'pending' },
      { id: 'p2', by: 'jordan', at: now - 80 * 60e3, where: 'trust me i went 💀', photo: ['couch', 20], yes: [], no: ['sam'], status: 'pending' },
      { id: 'p3', by: 'leo', at: now - 130 * 60e3, where: 'LA Fitness', photo: ['rack', 200], yes: ['priya'], no: [], status: 'pending' },
    ],
    chat: {
      crew: [
        { by: 'maya', text: '6am crew where you at 😤', at: now - 5 * 36e5 },
        { by: 'jordan', text: 'does my couch count as a gym', at: now - 4.5 * 36e5 },
        { by: 'sam', text: 'no.', at: now - 4.4 * 36e5 },
        { by: 'system', text: 'Maya checked in at Planet Fitness ✓ +22', at: now - 3 * 36e5 },
      ],
      home: [
        { by: 'priya', text: "leo you're slipping 👀", at: now - 6 * 36e5 },
        { by: 'leo', text: 'going after class i swear', at: now - 5.8 * 36e5 },
      ],
    },
  };
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.seededOn === today()) return s; // the demo story starts fresh each day
  } catch { /* fall through */ }
  return seed();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { return false; }
}

let S = load();
let draft = null;     // photo picked but not sent yet
let simTimer = null;  // fake friends reviewing your post

// ---------- actions ----------
function countVisit(id, where) {
  const p = S.people[id], t = today();
  if (p.last === t) return 0;
  p.streak = p.last === daysAgo(1) ? p.streak + 1 : 1;
  p.last = t;
  p.days += 1;
  const pts = 10 + 2 * Math.min(p.streak, 10); // longer streak, more points
  p.points += pts;
  if (id === 'me') S.myDays.push(t);
  for (const [gid, g] of Object.entries(S.groups)) {
    if (g.members.includes(id)) S.chat[gid].push({ by: 'system', text: `${name(id)} checked in at ${where} ✓ +${pts}`, at: Date.now() });
  }
  return pts;
}

function vote(id, ok) {
  const p = S.posts.find(x => x.id === id);
  if (!p || p.status !== 'pending') return;
  (ok ? p.yes : p.no).push('me');
  if (p.yes.length >= NEED) {
    p.status = 'approved';
    const pts = countVisit(p.by, p.where);
    toast(`${name(p.by)}'s visit counted · +${pts} pts for them`);
  } else if (p.no.length >= NEED) {
    p.status = 'rejected';
    toast(`${name(p.by)}'s post was rejected. No points.`);
  } else {
    toast(ok ? 'Approved. Waiting on one more friend.' : 'Flagged. Waiting on one more friend.');
  }
  save(); render();
}

function sendPost() {
  if (!draft) return;
  const where = ($('#where')?.value || '').trim() || 'the gym';
  S.posts.unshift({ id: 'p' + Date.now(), by: 'me', at: Date.now(), where, img: draft, yes: [], no: [], status: 'pending' });
  draft = null;
  toast(save() ? 'Sent! Your friends got a ping to check it.' : 'Sent (photo too big to keep after a reload).');
  render();
  simulateFriends();
}

function simulateFriends() {
  if (simTimer) return;
  const mine = S.posts.find(p => p.by === 'me' && p.status === 'pending');
  if (!mine) return;
  simTimer = setTimeout(() => {
    simTimer = null;
    const p = S.posts.find(x => x.id === mine.id);
    if (!p || p.status !== 'pending') return;
    const r = ['maya', 'sam', 'jordan'].find(x => !p.yes.includes(x));
    p.yes.push(r);
    if (p.yes.length >= NEED) {
      p.status = 'approved';
      toast(`Your visit counted! +${countVisit('me', p.where)} pts`);
    } else {
      toast(`${name(r)} approved your gym proof`);
    }
    save(); render(); simulateFriends();
  }, 2600);
}

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

// ---------- views ----------
const avatar = (id, went) => `<span class="av" style="--c:${PEOPLE[id].color}">${PEOPLE[id].name[0]}${went ? '<i>✓</i>' : ''}</span>`;
const forMe = () => S.posts.filter(p => p.by !== 'me' && p.status === 'pending' && !p.yes.includes('me') && !p.no.includes('me'));
const groupChips = () => `<div class="chips">${Object.entries(S.groups).map(([id, g]) => `<button class="chip ${id === S.group ? 'on' : ''}" data-group="${id}">${esc(g.name)}</button>`).join('')}</div>`;

function statusLine(p) {
  if (p.status === 'approved') return `<span class="status ok">✓ Counted · approved by ${p.yes.map(name).join(' & ')}</span>`;
  if (p.status === 'rejected') return `<span class="status bad">✕ Rejected by friends. No points.</span>`;
  return `<span class="status wait"><span class="pulse"></span>${p.yes.length} of ${NEED} friends approved</span>`;
}

function postCard(p, voting) {
  return `<article class="post">
    <div class="photo"><img src="${p.img || svgPhoto(...p.photo)}" alt="Gym photo from ${esc(name(p.by))}">
      <div class="cap">${avatar(p.by)}<div><b>${esc(name(p.by))}</b><small>${esc(p.where)} · ${ago(p.at)}</small></div></div>
    </div>
    <div class="post-foot">${statusLine(p)}${voting ? `
      <div class="vote"><button class="btn ghost" data-vote="no" data-id="${p.id}">Not a gym</button><button class="btn" data-vote="yes" data-id="${p.id}">Approve</button></div>` : ''}
    </div>
  </article>`;
}

function viewHome() {
  const me = S.people.me, t = today(), week = weekDays();
  const done = week.filter(d => S.myDays.includes(d)).length;
  const mine = S.posts.find(p => p.by === 'me' && iso(new Date(p.at)) === t && p.status !== 'rejected');
  let proof;
  if (draft) {
    proof = `<form id="draftForm" class="card draft">
      <div class="photo"><img src="${draft}" alt="Your gym photo"></div>
      <label class="field"><span class="label">Where are you?</span><input id="where" maxlength="40" placeholder="Planet Fitness" autocomplete="off"></label>
      <div class="vote"><button type="button" class="btn ghost" data-act="retake">Retake</button><button class="btn">Send to friends</button></div>
    </form>`;
  } else if (mine) {
    proof = postCard(mine) + `<p class="sub center">${mine.status === 'approved' ? 'Done for today. Come back tomorrow to keep the streak.' : 'Your friends are checking your photo.'}</p>`;
  } else {
    proof = `<section class="card cta">
      <button class="btn big" data-act="snap">📸 Post gym proof</button>
      <p class="sub">Snap a photo at the gym. When ${NEED} friends approve it, you get points.</p>
      <button class="link" data-act="sample">No camera? Use a sample photo</button>
    </section>`;
  }
  return `
    <section class="card">
      <div class="goal-head"><span class="label">This week's goal</span>
        <span class="stepper"><button data-act="goal-" aria-label="Lower goal">−</button><b>${S.goal}</b>days<button data-act="goal+" aria-label="Raise goal">+</button></span>
      </div>
      <div class="week">${week.map((d, i) => `<span class="dot ${S.myDays.includes(d) ? 'on' : ''} ${d === t ? 'today' : ''}">${'MTWTFSS'[i]}</span>`).join('')}</div>
      <p class="goal-line">${done >= S.goal ? 'Goal hit this week 🎉' : `${done} of ${S.goal} done · ${S.goal - done} to go`}</p>
    </section>
    <p class="motivation">“${quote()}”</p>
    <div class="stats">
      <div><b>🔥 ${liveStreak(me)}</b><span>day streak</span></div>
      <div><b>${me.points}</b><span>points</span></div>
      <div><b>${me.days}</b><span>gym days this season</span></div>
    </div>
    ${proof}`;
}

function viewReview() {
  const list = forMe();
  const reviewed = S.posts.filter(p => p.by !== 'me' && (p.yes.includes('me') || p.no.includes('me')));
  return `
    <div><h2>Check your friends</h2><p class="sub">Is this really the gym? ${NEED} friends must approve before it counts.</p></div>
    ${list.length ? list.map(p => postCard(p, true)).join('') : '<div class="card empty">All caught up. Nobody is waiting on you.</div>'}
    ${reviewed.length ? `<section class="card reviewed"><span class="label">You reviewed</span>${reviewed.map(p => `<p>${avatar(p.by)}<span>${esc(name(p.by))} · ${p.yes.includes('me') ? 'you approved' : 'you flagged'} · ${p.status === 'approved' ? 'counted ✓' : p.status === 'rejected' ? 'rejected' : 'waiting'}</span></p>`).join('')}</section>` : ''}`;
}

function viewBoard() {
  const g = S.groups[S.group], t = today();
  const rows = g.members.map(id => ({ id, ...S.people[id] })).sort((a, b) => b.days - a.days || b.points - a.points);
  const end = seasonEnd(), left = Math.ceil((end - Date.now()) / 864e5);
  const went = g.members.filter(id => S.people[id].last === t);
  const gStreak = g.streak + (went.length === g.members.length ? 1 : 0);
  const myRank = rows.findIndex(r => r.id === 'me');
  const standing = myRank === 0 ? `You're in 1st, ${rows[0].days - rows[1].days} days ahead.` : `You're #${myRank + 1}, ${rows[0].days - rows[myRank].days} days behind ${name(rows[0].id)}.`;
  return `
    ${groupChips()}
    <section class="card season">
      <span class="label">Season challenge</span>
      <h2>Most gym days wins</h2>
      <p class="sub">Ends ${end.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} · ${left} days left</p>
      <p class="standing">${standing}</p>
      <label class="stake"><span class="label">Stake</span><select data-act="stake">${STAKES.map(s => `<option ${s === g.stake ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></label>
    </section>
    <section class="card gstreak">
      <div><b>🔥 ${gStreak}</b><span class="sub">group streak · everyone goes, every day</span></div>
      <div class="avatars">${g.members.map(id => avatar(id, went.includes(id))).join('')}</div>
    </section>
    <ol class="ranks">${rows.map((r, i) => `
      <li class="${r.id === 'me' ? 'me' : ''}"><span class="rank">${i + 1}</span>${avatar(r.id)}
        <span class="who">${esc(name(r.id))}<small>${r.points} pts · 🔥 ${liveStreak(r)}</small></span>
        <span class="days"><b>${r.days}</b>days</span></li>`).join('')}
    </ol>
    <button class="link" data-act="reset">Reset demo</button>`;
}

function viewChat() {
  const g = S.groups[S.group];
  return `
    ${groupChips()}
    <div class="msgs">${S.chat[S.group].map(m => m.by === 'system'
      ? `<p class="sys">${esc(m.text)}</p>`
      : `<div class="msg ${m.by === 'me' ? 'mine' : ''}">${m.by === 'me' ? '' : avatar(m.by)}<div class="bubble">${m.by === 'me' ? '' : `<b>${esc(name(m.by))}</b>`}${esc(m.text)}</div></div>`).join('')}
    </div>
    <form id="chatForm" class="composer"><input id="msg" maxlength="200" autocomplete="off" placeholder="Message ${esc(g.name)}"><button class="btn">Send</button></form>`;
}

const VIEWS = { home: viewHome, review: viewReview, board: viewBoard, chat: viewChat };

function render() {
  const a = document.activeElement;
  const keep = a && a.id && 'value' in a ? { id: a.id, v: a.value } : null;
  $('#view').innerHTML = VIEWS[S.tab]();
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
  const n = forMe().length, badge = $('#reviewBadge');
  badge.textContent = n; badge.hidden = !n;
  $('#pointsPill').textContent = `${S.people.me.points} pts`;
  if (keep) { const el = document.getElementById(keep.id); if (el) { el.value = keep.v; el.focus(); } }
  if (S.tab === 'chat') window.scrollTo(0, document.body.scrollHeight);
}

// ---------- events ----------
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.tab) { S.tab = b.dataset.tab; save(); window.scrollTo(0, 0); render(); return; }
  if (b.dataset.group) { S.group = b.dataset.group; save(); render(); return; }
  if (b.dataset.vote) { vote(b.dataset.id, b.dataset.vote === 'yes'); return; }
  switch (b.dataset.act) {
    case 'goal-': S.goal = Math.max(1, S.goal - 1); break;
    case 'goal+': S.goal = Math.min(7, S.goal + 1); break;
    case 'snap': $('#photoInput').click(); return;
    case 'sample': draft = svgPhoto('rack', 145); break;
    case 'retake': draft = null; break;
    case 'reset':
      clearTimeout(simTimer); simTimer = null; draft = null;
      S = seed(); S.tab = 'home'; window.scrollTo(0, 0); toast('Demo reset');
      break;
    default: return;
  }
  save(); render();
});

document.addEventListener('change', async e => {
  const el = e.target;
  if (el.id === 'photoInput') {
    const f = el.files[0];
    el.value = '';
    if (!f) return;
    try { draft = await readPhoto(f); S.tab = 'home'; render(); } catch { toast("Couldn't read that photo"); }
  } else if (el.dataset.act === 'stake') {
    S.groups[S.group].stake = el.value;
    S.chat[S.group].push({ by: 'system', text: `You set the stake: ${el.value}`, at: Date.now() });
    save(); toast('Stake updated');
  }
});

document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'draftForm') { sendPost(); return; }
  if (e.target.id !== 'chatForm') return;
  const input = $('#msg'), text = input.value.trim();
  if (!text) return;
  const gid = S.group;
  S.chat[gid].push({ by: 'me', text, at: Date.now() });
  input.value = '';
  save(); render();
  setTimeout(() => { // a friend answers
    S.chat[gid]?.push({ by: pick(S.groups[gid].members.filter(m => m !== 'me')), text: pick(REPLIES), at: Date.now() });
    save();
    if (S.tab === 'chat' && S.group === gid) render();
  }, 1500);
});

save();
render();
simulateFriends();
