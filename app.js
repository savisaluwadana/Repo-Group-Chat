import { readRepos, writeChat, EXAMPLE } from '/chat.js';
import { avatar, colours, picture } from '/draw.js';
const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const site = /^(localhost|127\.)/.test(location.hostname) ? '' : location.host;
let run = 0, chat = null, who = null, take = 0, at = 0, finish = null;
const say = (id, t, bad) => { $(id).textContent = t; $(id).classList.toggle('bad', !!bad); };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

async function play(c, login, { quick = still, example = false } = {}) {
  const id = ++run, col = colours(c.members), log = $('log'); let skip = quick, prev = null, wake = null; chat = c;
  log.replaceChildren(); $('faces').replaceChildren(...c.members.slice(0, 3).map(r => { const i = el('i'); i.append(avatar(r, col(r).skin, 32)); return i; }));
  $('title').textContent = c.title; $('count').textContent = `${c.members.length} ${c.members.length === 1 ? 'repo' : 'repos'}, ${example ? 'example chat' : login + ' not invited'}`;
  $('skip').hidden = false; $('again').hidden = true; $('share').hidden = true;
  finish = () => { skip = true; wake?.(); };
  const wait = ms => skip ? null : new Promise(r => { wake = r; setTimeout(r, ms); });
  for (const [from, text] of c.scenes.flatMap(s => s.lines)) {
    const sys = from === 'sys', me = from === 'me';
    if (!sys) $('typing').textContent = `${me ? login : from.name} is typing`;
    await wait(sys ? 650 : Math.min(1700, 520 + text.length * 24)); if (id !== run) return;
    $('typing').textContent = ''; let node;
    if (sys) node = el('p', 'sys', text); else if (me) node = el('p', 'me', text);
    else { node = el('div', 'm' + (from !== prev ? ' first' : '')); if (from !== prev) node.append(avatar(from, col(from).skin), el('b', '', from.name)); node.append(el('p', '', text)); }
    if (!skip) node.classList.add('new'); const low = log.scrollHeight - log.scrollTop - log.clientHeight < 90; log.append(node); if (low || skip) log.scrollTop = log.scrollHeight; prev = from;
    await wait(sys ? 250 : 380); if (id !== run) return;
  }
  $('skip').hidden = true; if (example) return;
  $('again').hidden = false; $('share').hidden = false; at = Math.max(0, c.scenes.length > 3 ? 1 : 0); await document.fonts.load('700 40px Gabarito'); show();
}
const show = () => { picture($('pic'), chat, at, { login: who.login, site }); $('where').textContent = `${at + 1} of ${chat.scenes.length}`; $('pic').setAttribute('aria-label', 'Picture of the chat: ' + chat.scenes[at].lines.map(([w, t]) => `${w === 'sys' ? '' : (w === 'me' ? who.login : w.name) + ': '}${t}`).join('. ')); };

const api = async path => { const r = await fetch('https://api.github.com/' + path, { headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(15000) }); if (!r.ok) throw Object.assign(new Error(), { status: r.status }); return r.json(); };
const memo = new Map();
async function load(login) {
  const key = login.toLowerCase(); if (memo.has(key)) return memo.get(key);
  const u = await api('users/' + login), list = `users/${login}/repos?per_page=100&type=owner&sort=pushed&direction=`;
  // Newest and oldest hundred: enough for the favourite and the forgotten ones.
  const [a, b] = await Promise.all([api(list + 'desc'), u.public_repos > 100 ? api(list + 'asc') : []]);
  const out = { login: u.login, org: u.type === 'Organization', repos: readRepos([...a, ...b]) }; memo.set(key, out); return out;
}
async function start(name, n = 0) {
  const login = name.trim().replace(/^(https?:\/\/)?(www\.)?github\.com\//i, '').replace(/^@/, '').split(/[/?#]/)[0]; $('user').value = login;
  if (!/^[a-z\d](?:[a-z\d-]{0,38})$/i.test(login)) return say('msg', 'Enter a GitHub username, such as torvalds.', true);
  $('go').disabled = true; say('msg', 'Finding the chat.');
  try {
    who = await load(login); take = n; const c = writeChat({ ...who, take });
    if (!c) say('msg', `${who.login} has no public repos, so there is nobody to gossip.`, true);
    else {
      say('msg', ''); history.replaceState(null, '', `?u=${encodeURIComponent(who.login)}${take ? `&chat=${take}` : ''}`); play(c, who.login);
      if (matchMedia('(max-width:920px)').matches) document.querySelector('.chat').scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    }
  } catch (e) { say('msg', e.status === 404 ? `There is no GitHub user called ${login}. Check the spelling.` : e.status === 403 || e.status === 429 ? 'GitHub limits how many chats you can read in an hour. Try again later.' : 'GitHub did not answer. Check your connection and try again.', true); }
  $('go').disabled = false;
}
$('form').addEventListener('submit', e => { e.preventDefault(); start($('user').value); });
$('skip').onclick = () => finish?.(); $('again').onclick = () => start(who.login, take + 1);
$('next').onclick = () => { at = (at + 1) % chat.scenes.length; show(); }; $('prev').onclick = () => { at = (at + chat.scenes.length - 1) % chat.scenes.length; show(); };
const blob = () => new Promise(r => $('pic').toBlob(r, 'image/png')), copy = () => navigator.clipboard.write([new ClipboardItem({ 'image/png': blob() })]);
$('save').onclick = async () => { const a = document.createElement('a'); a.href = URL.createObjectURL(await blob()); a.download = `${who.login}-repo-group-chat.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); say('smsg', 'Picture saved.'); };
$('copy').onclick = () => copy().then(() => say('smsg', 'Picture copied.'), () => say('smsg', 'This browser cannot copy pictures. Save it instead.', true));
$('post').onclick = async () => {
  const done = copy().then(() => true, () => false), text = `my repos have a group chat and i wasn’t invited${site ? `\n\nhttps://${site}` : ''}`;
  window.open('https://x.com/intent/post?text=' + encodeURIComponent(text), '_blank', 'noopener');
  say('smsg', await done ? 'Picture copied. Paste it into your post.' : 'Save the picture and attach it to your post.');
};
const q = new URLSearchParams(location.search), u = q.get('u');
if (u) start(u, Math.max(0, Math.min(9999, parseInt(q.get('chat')) || 0)));
else play(writeChat({ login: EXAMPLE.login, repos: readRepos(EXAMPLE.raw, +EXAMPLE.now), now: EXAMPLE.now, take: 4 }), EXAMPLE.login, { example: true });
