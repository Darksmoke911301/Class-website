'use strict';

// BeFit: a gym accountability demo. Everything stays in this browser, and the friends are simulated.

const KEY = 'befit-demo-v1';
const NEED = 2; // friend approvals needed before a gym day counts
const PLATES = ['#D42A2A', '#2354C6', '#F2BF1A', '#2C9A4C', '#D42A2A', '#2354C6', '#F2BF1A'];
const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'];

const PEOPLE = {
  me: { name: 'You', c: '#18191B', i: '#ECEDE8' },
  maya: { name: 'Maya', c: '#D42A2A', i: '#FFFFFF' },
  jordan: { name: 'Jordan', c: '#2354C6', i: '#FFFFFF' },
  sam: { name: 'Sam', c: '#F2BF1A', i: '#18191B' },
  priya: { name: 'Priya', c: '#2C9A4C', i: '#FFFFFF' },
  leo: { name: 'Leo', c: '#8E959C', i: '#18191B' },
};
const STAKES = ['Loser buys everyone Chipotle', 'Everyone pays the winner $5', 'Loser buys the protein shakes', 'No stake, just the win'];
const QUOTES = [
  'Short workouts count. Going is the goal.',
  'Nobody regrets going. Most people regret skipping.',
  'Your friends are counting on you today.',
  'Twenty minutes counts.',
  'Streaks are built on ordinary days.',
  'The hardest part is walking in the door.',
  'Go today so your streak is safe tomorrow.',
];
const REPLIES = ['Nice work.', 'See you there.', 'Going tonight too.', 'Good job keeping the streak.', "I'll check your photo when you post it."];

// ---------- helpers ----------
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const iso = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => iso();
const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
const name = id => PEOPLE[id].name;
const pick = a => a[Math.floor(Math.random() * a.length)];
const ordinal = n => ['1st', '2nd', '3rd'][n - 1] || `${n}th`;
const clock = t => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase();
const weekday = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short' }); };

function ago(t) {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h} hr ago` : `${Math.round(h / 24)} days ago`;
}
function liveStreak(p) { return p.last === today() || p.last === daysAgo(1) ? p.streak : 0; }
function weekDays() { // the last 7 days, oldest first
  return Array.from({ length: 7 }, (_, i) => daysAgo(6 - i));
}
function seasonEnd() { // a one-year season that started two months ago
  const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 2); d.setFullYear(d.getFullYear() + 1); d.setDate(0);
  return d;
}
function quote() {
  const n = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 864e5);
  return QUOTES[n % QUOTES.length];
}

// Stand-in photos for the simulated friends, drawn as SVG so the demo needs no image files.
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
  } else { // a couch, so there is a photo to mark "Not a gym"
    art = `<rect x="170" y="150" width="260" height="150" rx="6" fill="#0c0c0f"/><rect x="180" y="160" width="240" height="130" rx="3" fill="hsl(210 70% 55%)" opacity=".75"/>
      <rect x="80" y="470" width="440" height="120" rx="30" fill="hsl(${hue} 42% 36%)"/><rect x="60" y="560" width="480" height="90" rx="24" fill="hsl(${hue} 42% 30%)"/>
      <rect x="40" y="520" width="70" height="140" rx="26" fill="hsl(${hue} 42% 26%)"/><rect x="490" y="520" width="70" height="140" rx="26" fill="hsl(${hue} 42% 26%)"/>
      <rect x="298" y="565" width="4" height="70" fill="hsl(${hue} 42% 22%)"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750"><defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${hue} 18% 24%)"/><stop offset="1" stop-color="hsl(${hue} 22% 11%)"/></linearGradient></defs><rect width="600" height="620" fill="url(#w)"/><rect y="620" width="600" height="130" fill="hsl(${hue} 10% 8%)"/>${art}</svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

// Shrink a camera photo so it fits in this browser's storage.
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
    tab: 'welcome',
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
      crew: { name: 'Gym Crew', members: ['me', 'maya', 'jordan', 'sam'], stake: STAKES[0], streak: 3, invitedBy: 'Maya', joined: true },
      home: { name: 'Roommates', members: ['me', 'priya', 'leo'], stake: STAKES[1], streak: 0, invitedBy: 'Priya', joined: true },
    },
    posts: [
      { id: 'p1', by: 'sam', at: now - 35 * 60e3, where: 'Campus Rec', photo: ['treadmill', 250], yes: ['maya'], no: [], status: 'pending' },
      { id: 'p2', by: 'jordan', at: now - 80 * 60e3, where: 'Home', photo: ['couch', 20], yes: [], no: ['sam'], status: 'pending' },
      { id: 'p3', by: 'leo', at: now - 130 * 60e3, where: 'LA Fitness', photo: ['rack', 200], yes: ['priya'], no: [], status: 'pending' },
    ],
    chat: {
      crew: [
        { by: 'maya', text: 'Going at 6 tomorrow morning if anyone wants to come.', at: now - 5 * 36e5 },
        { by: 'jordan', text: "I'm in. I need to get my days up.", at: now - 4.5 * 36e5 },
        { by: 'sam', text: 'Same. See you there.', at: now - 4.4 * 36e5 },
        { by: 'system', text: 'Maya checked in at Planet Fitness, +22 points', at: now - 3 * 36e5 },
      ],
      home: [
        { by: 'priya', text: 'Leo, want to go together after class?', at: now - 6 * 36e5 },
        { by: 'leo', text: 'Yes, 4:30 works.', at: now - 5.8 * 36e5 },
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
let simTimer = null;  // simulated friends checking your photo
let fresh = false;    // a plate was just loaded; animate it on the Today screen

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
    if (g.members.includes(id)) S.chat[gid].push({ by: 'system', text: `${name(id)} checked in at ${where}, +${pts} points`, at: Date.now() });
  }
  return pts;
}

function vote(id, ok) {
  const p = S.posts.find(x => x.id === id);
  if (!p || p.status !== 'pending') return;
  (ok ? p.yes : p.no).push('me');
  if (p.yes.length >= NEED) {
    p.status = 'approved';
    countVisit(p.by, p.where);
    toast(`Approved. ${name(p.by)}'s gym day counts.`);
  } else if (p.no.length >= NEED) {
    p.status = 'rejected';
    toast(`Marked as not a gym. ${name(p.by)} gets no points.`);
  } else {
    toast(ok ? 'Approved. One more friend needs to check it.' : 'Marked as not a gym. One more friend needs to check it.');
  }
  save(); render();
}

function sendPost(fallback = 'the gym') {
  if (!draft) return;
  const where = ($('#where')?.value || '').trim() || fallback;
  S.posts.unshift({ id: 'p' + Date.now(), by: 'me', at: Date.now(), where, img: draft, reviewers: ['maya', 'sam'], yes: [], no: [], status: 'pending' });
  draft = null;
  toast(save() ? 'Sent to friends. Maya and Sam will check it.' : 'Sent to friends. The photo is too big to keep after a reload.');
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
    const r = p.reviewers.find(x => !p.yes.includes(x));
    p.yes.push(r);
    if (p.yes.length >= NEED) {
      p.status = 'approved';
      p.pts = countVisit('me', p.where);
      fresh = true;
      toast(`Counted. +${p.pts} points.`);
    } else {
      toast(`${name(r)} approved your photo.`);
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
const avatar = (id, went) => `<span class="av" style="--c:${PEOPLE[id].c};--i:${PEOPLE[id].i}" aria-hidden="true">${PEOPLE[id].name[0]}${went ? '<i>✓</i>' : ''}</span>`;
const joined = () => Object.entries(S.groups).filter(([, g]) => g.joined);
const friends = () => new Set(joined().flatMap(([, g]) => g.members));
const forMe = () => S.posts.filter(p => p.by !== 'me' && friends().has(p.by) && p.status === 'pending' && !p.yes.includes('me') && !p.no.includes('me'));
const myToday = () => S.posts.find(p => p.by === 'me' && iso(new Date(p.at)) === today() && p.status !== 'rejected');
const groupTabs = () => `<div class="seg">${joined().map(([id, g]) => `<button data-group="${id}" aria-pressed="${id === S.group}">${esc(g.name)}</button>`).join('')}</div>`;
const photoOf = p => p.img || svgPhoto(...p.photo);

function barbell(count, goal, animate) {
  const shown = Math.min(count, goal);
  const plates = Array.from({ length: goal }, (_, i) => i < shown
    ? `<span class="plate${animate && i === shown - 1 ? ' new' : ''}" style="background:${PLATES[i]}"></span>`
    : '<span class="plate empty"></span>').join('');
  return `<div class="bar${animate ? ' thunk' : ''}" style="--pw:${goal > 5 ? 12 : 15}px" aria-hidden="true">
    <span class="end l"></span><div class="sleeve l">${plates}</div><span class="collar"></span>
    <span class="shaft"></span>
    <span class="collar"></span><div class="sleeve r">${plates}</div><span class="end"></span>
  </div>`;
}

function myProof(p) {
  const waiting = p.reviewers.filter(r => !p.yes.includes(r)).map(name);
  const status = p.status === 'approved'
    ? `Counted. +${p.pts} points. Come back tomorrow to keep your streak.`
    : p.yes.length ? `${name(p.yes[0])} approved. Waiting on ${waiting.join(' and ')}.` : `${waiting.join(' and ')} are checking your photo.`;
  return `<section>
    <div class="photo"><img src="${p.img}" alt="Your gym photo"><span class="tag">${esc(p.where)}, ${clock(p.at)}</span></div>
    <div class="checks">${p.reviewers.map(r => `<div class="check${p.yes.includes(r) ? ' ok' : ''}"><i>${p.yes.includes(r) ? '✓' : ''}</i>${name(r)}</div>`).join('')}</div>
    <p class="status">${status}</p>
  </section>`;
}

function viewHome() {
  const me = S.people.me;
  const loaded = weekDays().filter(d => S.myDays.includes(d));
  const left = Math.max(0, S.goal - loaded.length);
  const animate = fresh; fresh = false;
  const g = S.groups[S.group];
  const rank = g.members.map(id => ({ id, ...S.people[id] })).sort((a, b) => b.days - a.days || b.points - a.points).findIndex(r => r.id === 'me') + 1;
  const mine = myToday();

  let proof;
  if (draft) {
    proof = `<form id="draftForm" class="draft">
      <div class="photo"><img src="${draft}" alt="Your gym photo"></div>
      <label class="field">Where are you?<input id="where" maxlength="40" placeholder="Planet Fitness" autocomplete="off"></label>
      <div class="pair"><button type="button" class="btn line" data-act="retake">Retake</button><button class="btn">Send to friends</button></div>
    </form>`;
  } else if (mine) {
    proof = myProof(mine);
  } else {
    proof = `<section class="start">
      <button class="btn big" data-act="snap">Post today's proof</button>
      <p class="hint">Take a photo at the gym. Two friends check it, then your plate goes on.</p>
      <button class="link" data-act="sample">No camera? Use a sample photo</button>
    </section>`;
  }

  return `
    <section class="week">
      <h1>${left === 0 ? 'Bar loaded' : loaded.length === 0 ? 'Load your first plate' : `${COUNT[left]} plate${left > 1 ? 's' : ''} to go`}</h1>
      <p>${left === 0 ? `Goal hit: ${loaded.length} gym days in the last 7. Anything more is bonus points.` : `Each gym day your friends approve loads a plate. Your goal is ${S.goal} days in any 7.`}</p>
      ${barbell(loaded.length, S.goal, animate)}
      <div class="loaded">
        <span>Last 7 days: <b>${loaded.length ? loaded.map(weekday).join(', ') : 'none yet'}</b></span>
        <span class="goal">Goal <button data-act="goal-" aria-label="Lower the weekly goal">−</button><b>${S.goal}</b><button data-act="goal+" aria-label="Raise the weekly goal">+</button></span>
      </div>
    </section>
    <p class="quote">${quote()}</p>
    <div class="stats">
      <div><b>${liveStreak(me)}</b><span>day streak</span></div>
      <div><b>${me.days}</b><span>gym days this season</span></div>
      <div><b>${ordinal(rank)}</b><span>in ${esc(g.name)}</span></div>
    </div>
    ${proof}`;
}

function viewReview() {
  const list = forMe();
  const reviewed = S.posts.filter(p => p.by !== 'me' && (p.yes.includes('me') || p.no.includes('me')));
  const result = p => p.status === 'approved' ? 'Counted.' : p.status === 'rejected' ? 'No points.' : 'Waiting on one more friend.';
  return `
    <div class="page-head"><h1>Check your friends</h1><p>Is this photo really at a gym? A gym day counts after ${NEED} friends approve it.</p></div>
    ${list.length ? list.map(p => `
      <article class="post">
        <div class="photo"><img src="${photoOf(p)}" alt="Gym photo from ${esc(name(p.by))}"><span class="tag">${esc(p.where)}, ${ago(p.at)}</span></div>
        <div class="person">${avatar(p.by)}<div><b>${esc(name(p.by))}</b><span>${p.yes.length} of ${NEED} approvals so far</span></div></div>
        <div class="pair"><button class="btn line" data-vote="no" data-id="${p.id}">Not a gym</button><button class="btn" data-vote="yes" data-id="${p.id}">Approve</button></div>
      </article>`).join('') : '<p class="empty">You checked every photo. New ones show up here.</p>'}
    ${reviewed.length ? `<section><h2 class="section-title">You checked</h2><ul class="done">${reviewed.map(p => `
      <li>${avatar(p.by)}<span>${esc(name(p.by))}: you ${p.yes.includes('me') ? 'approved it' : 'marked it not a gym'}. ${result(p)}</span></li>`).join('')}</ul></section>` : ''}`;
}

function viewBoard() {
  const g = S.groups[S.group], t = today();
  const rows = g.members.map(id => ({ id, ...S.people[id] })).sort((a, b) => b.days - a.days || b.points - a.points);
  const end = seasonEnd(), daysLeft = Math.ceil((end - Date.now()) / 864e5);
  const went = g.members.filter(id => S.people[id].last === t);
  const gStreak = g.streak + (went.length === g.members.length ? 1 : 0);
  const i = rows.findIndex(r => r.id === 'me');
  const standing = i === 0 ? `You're in 1st, ${rows[0].days - rows[1].days} days ahead.` : `You're ${ordinal(i + 1)}, ${rows[0].days - rows[i].days} days behind ${name(rows[0].id)}.`;
  const streakText = n => n ? `${n}-day streak` : 'no streak';
  return `
    ${groupTabs()}
    <section class="season">
      <h1>Most gym days wins</h1>
      <p class="sub">The season ends ${end.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}. ${daysLeft} days left.</p>
      <p class="standing">${standing}</p>
      <label class="field">Stake<select data-act="stake">${STAKES.map(s => `<option ${s === g.stake ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></label>
    </section>
    <section class="gstreak">
      <div><b>${gStreak}</b><span>day group streak</span></div>
      <div class="avatars">${g.members.map(id => avatar(id, went.includes(id))).join('')}</div>
    </section>
    <p class="gnote">Everyone has to go each day to keep it. A check means they went today.</p>
    <ol class="ranks">${rows.map((r, n) => `
      <li class="${r.id === 'me' ? 'me' : ''}"><span class="rank">${n + 1}</span>${avatar(r.id)}
        <span class="who"><b>${esc(name(r.id))}</b><small>${r.points} points, ${streakText(liveStreak(r))}</small></span>
        <span class="days"><b>${r.days}</b>days</span></li>`).join('')}
    </ol>
    <button class="link" data-act="reset">Reset demo</button>`;
}

function viewChat() {
  const g = S.groups[S.group];
  return `
    ${groupTabs()}
    <div class="msgs">${S.chat[S.group].map(m => m.by === 'system'
      ? `<p class="sys">${esc(m.text)}</p>`
      : `<div class="msg ${m.by === 'me' ? 'mine' : ''}">${m.by === 'me' ? '' : avatar(m.by)}<div class="bubble">${m.by === 'me' ? '' : `<b>${esc(name(m.by))}</b>`}${esc(m.text)}</div></div>`).join('')}
    </div>
    <form id="chatForm" class="composer"><input id="msg" maxlength="200" autocomplete="off" placeholder="Message ${esc(g.name)}" aria-label="Message ${esc(g.name)}"><button class="btn">Send</button></form>`;
}

function viewWelcome() {
  return `
    <section class="welcome">
      ${barbell(3, 5, false)}
      <h1>Go to the gym. Your friends keep you honest.</h1>
      <p class="sub">BeFit is for anyone who wants to get in shape but keeps skipping the gym.</p>
      <ol class="how">
        <li><span><b>Go</b> and take a photo at the gym.</span></li>
        <li><span><b>Two friends check it</b> to make sure you really went.</span></li>
        <li><span><b>The day counts.</b> Most gym days this season wins.</span></li>
      </ol>
      <button class="btn big" data-act="getstarted">Get started</button>
    </section>`;
}

function viewSetup() {
  const none = !joined().length;
  return `
    <div class="page-head"><h1>Set up your week</h1><p>You can change both of these later.</p></div>
    <fieldset>
      <legend>How many days a week will you go?</legend>
      <div class="pick">${[1, 2, 3, 4, 5, 6, 7].map(n => `<button data-goal="${n}" aria-pressed="${S.goal === n}" aria-label="${n} days a week">${n}</button>`).join('')}</div>
    </fieldset>
    <section>
      <h2 class="section-title">Friend groups</h2>
      <p class="sub">Friends in your groups check your gym photos and compete with you.</p>
      <ul class="groups">${Object.entries(S.groups).map(([id, g]) => `
        <li><span class="avs">${g.members.filter(m => m !== 'me').map(m => avatar(m)).join('')}</span>
          <span class="gi"><b>${esc(g.name)}</b><span>${g.invitedBy} invited you. ${g.members.length - 1} friends.</span></span>
          <button class="btn small ${g.joined ? '' : 'line'}" data-join="${id}" aria-pressed="${g.joined}">${g.joined ? 'Joined' : 'Join'}</button></li>`).join('')}
      </ul>
      <button class="link" data-act="invite">Invite more friends</button>
    </section>
    <button class="btn big" data-act="start" ${none ? 'disabled' : ''}>Start my first week</button>
    ${none ? '<p class="sub">Join at least one group so friends can check your photos.</p>' : ''}`;
}

const VIEWS = { welcome: viewWelcome, setup: viewSetup, home: viewHome, review: viewReview, board: viewBoard, chat: viewChat };

// ---------- presentation guide (shown beside the phone on big screens) ----------
const STEPS = [
  { key: 'welcome', title: 'Welcome', text: 'A new user sees what BeFit does and taps Get started.', labels: ['Barbell: the app\'s picture of a week of gym days', 'How it works in three steps', 'Get started button'] },
  { key: 'setup', title: 'Set up', text: 'They pick a weekly goal and join the friend groups that invited them.', labels: ['Weekly goal, 1 to 7 days', 'Friend groups to join', 'Invite more friends'] },
  { key: 'home', title: 'Today', text: 'The home screen shows the week as a barbell. Each approved gym day loads a plate.', labels: ['Barbell: gym days in the last 7 days against the goal', 'Goal buttons to change the weekly goal', 'Streak, gym days this season and rank in the group', 'Post today\'s proof button'] },
  { key: 'post', title: 'Post proof', text: 'At the gym, the camera opens. They take a photo and say where they are.', labels: ['Photo from the camera', 'Where are you? field', 'Send to friends button'] },
  { key: 'check', title: 'Friends check it', text: 'Two friends approve the photo. The day counts, a plate loads and points are added.', labels: ['Approval status for each friend', 'Points: 10 plus 2 per streak day', 'The plate loads on the barbell'] },
  { key: 'review', title: 'Review friends', text: 'They check their friends\' photos: Approve, or Not a gym.', labels: ['Red count on the tab: photos waiting', 'Friend\'s photo, place and time', 'Approve and Not a gym buttons'] },
  { key: 'board', title: 'Board', text: 'Each group has a season. Whoever goes the most days wins the stake.', labels: ['Season end date and days left', 'Stake, for example the loser buys Chipotle', 'Group streak: checks show who went today', 'Ranking by gym days'] },
  { key: 'chat', title: 'Chat', text: 'Each group has a chat. Check-ins show up there on their own.', labels: ['Group switcher', 'Check-in messages', 'Message box'] },
];
const MARKS = ['#D42A2A', '#2354C6', '#F2BF1A', '#2C9A4C'];

function currentStep() {
  if (S.tab !== 'home') return S.tab;
  return draft ? 'post' : myToday() ? 'check' : 'home';
}
function renderGuide() {
  const cur = currentStep();
  $('#steps').innerHTML = STEPS.map((s, i) => `
    <li class="${s.key === cur ? 'on' : ''}">
      <button data-step="${s.key}" ${s.key === cur ? 'aria-current="step"' : ''}><span class="n">${i + 1}</span><span><b>${s.title}</b><span class="t">${s.text}</span></span></button>
      ${s.key === cur ? `<ul class="labels">${s.labels.map((l, j) => `<li style="--c:${MARKS[j % 4]}">${esc(l)}</li>`).join('')}</ul>` : ''}
    </li>`).join('');
}
function goStep(key) {
  if (key === 'home') { S.tab = 'home'; draft = null; }
  else if (key === 'post') { S.tab = 'home'; if (!myToday() && !draft) draft = svgPhoto('rack', 145); }
  else if (key === 'check') {
    S.tab = 'home';
    if (!myToday()) { if (!draft) draft = svgPhoto('rack', 145); render(); sendPost("Gold's Gym"); }
  } else S.tab = key;
  save(); $('#app').scrollTop = 0; render();
}

function render() {
  const a = document.activeElement;
  const keep = a && a.id && a.tagName === 'INPUT' ? { id: a.id, v: a.value } : null;
  if (!S.groups[S.group]?.joined && joined().length) S.group = joined()[0][0];
  const onboarding = S.tab === 'welcome' || S.tab === 'setup';
  $('#tabs').hidden = onboarding;
  $('#ptsBox').hidden = onboarding;
  $('#view').innerHTML = VIEWS[S.tab]();
  renderGuide();
  document.querySelectorAll('.tabs button').forEach(b => b.dataset.tab === S.tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  const n = forMe().length, count = $('#reviewCount');
  count.textContent = n; count.hidden = !n;
  $('#pts').textContent = S.people.me.points;
  if (keep) { const el = document.getElementById(keep.id); if (el) { el.value = keep.v; el.focus(); } }
  if (S.tab === 'chat') $('#app').scrollTop = $('#app').scrollHeight;
}

// ---------- events ----------
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.tab) { S.tab = b.dataset.tab; save(); $('#app').scrollTop = 0; render(); return; }
  if (b.dataset.group) { S.group = b.dataset.group; save(); render(); return; }
  if (b.dataset.vote) { vote(b.dataset.id, b.dataset.vote === 'yes'); return; }
  if (b.dataset.step) { goStep(b.dataset.step); return; }
  if (b.dataset.goal) { S.goal = Number(b.dataset.goal); save(); render(); return; }
  if (b.dataset.join) { const g = S.groups[b.dataset.join]; g.joined = !g.joined; save(); render(); return; }
  switch (b.dataset.act) {
    case 'getstarted': S.tab = 'setup'; $('#app').scrollTop = 0; break;
    case 'start': S.tab = 'home'; $('#app').scrollTop = 0; break;
    case 'invite': toast('In the real app, this shares an invite link.'); return;
    case 'goal-': S.goal = Math.max(1, S.goal - 1); break;
    case 'goal+': S.goal = Math.min(7, S.goal + 1); break;
    case 'snap': $('#photoInput').click(); return;
    case 'sample': draft = svgPhoto('rack', 145); break;
    case 'retake': draft = null; break;
    case 'reset':
      clearTimeout(simTimer); simTimer = null; draft = null; fresh = false;
      S = seed(); $('#app').scrollTop = 0; toast('Demo reset.');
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
    try { draft = await readPhoto(f); S.tab = 'home'; render(); } catch { toast("That file isn't a photo. Try another one."); }
  } else if (el.dataset.act === 'stake') {
    S.groups[S.group].stake = el.value;
    S.chat[S.group].push({ by: 'system', text: `You changed the stake: ${el.value}`, at: Date.now() });
    save(); toast('Stake changed.');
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
