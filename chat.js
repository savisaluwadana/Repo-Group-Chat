// Turns public repository data into a group chat. No AI: every line below is written by hand
// and picked by what is true about the repositories. The same username and take give the same chat.
const DAY = 864e5;
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export function rng(seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h += 0x6D2B79F5; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export function ago(d) {
  if (d < 1) return 'today'; if (d < 2) return 'yesterday'; if (d < 14) return `${Math.floor(d)} days ago`;
  if (d < 60) return `${Math.floor(d / 7)} weeks ago`; if (d < 730) return `${Math.floor(d / 30.4)} months ago`;
  return `${Math.floor(d / 365)} years ago`;
}
const span = d => ago(d).replace(' ago', '');
const plural = (n, one, many = one + 's') => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;

export function readRepos(raw, now = Date.now()) {
  const seen = new Set();
  return raw.filter(r => r && r.name && !seen.has(r.id ?? r.name) && seen.add(r.id ?? r.name)).map(r => {
    const pushed = Date.parse(r.pushed_at || r.created_at), created = Date.parse(r.created_at);
    return {
      id: r.name, name: r.name.length > 30 ? r.name.slice(0, 28) + '…' : r.name, full: r.name,
      quiet: Math.max(0, (now - pushed) / DAY), age: Math.max(0, (now - created) / DAY), lived: Math.max(0, (pushed - created) / DAY),
      pushed: new Date(pushed), created: new Date(created), fork: !!r.fork, archived: !!r.archived, stars: r.stargazers_count || 0,
      issues: r.open_issues_count || 0, lang: r.language || '', mb: Math.round((r.size || 0) / 1024), empty: r.size === 0, desc: !!r.description, licence: !!r.license
    };
  });
}
export const mood = r => r.empty ? 'blank' : r.archived || r.quiet > 365 ? 'gone' : r.quiet > 90 ? 'sleepy' : r.stars >= 10 ? 'smug' : r.quiet < 7 ? 'happy' : 'flat';

const LANG = {
  JavaScript: ['typeof my feelings is "object"', 'i added two of my problems together and got NaN'],
  TypeScript: ['my type is any', 'i have 400 types and none of them are helping'],
  Python: ['i work. in one specific venv. on one specific laptop', 'someone moved one space and i have not run since'],
  Go: ['if err != nil { leave me alone }', 'i declared a feeling and never used it, so i won’t compile'],
  Rust: ['i’d answer but i’ve already moved out of this conversation', 'i borrowed something from Go and now nobody is allowed to touch it'],
  Java: ['GroupChatMessageFactoryBuilderImpl has entered the conversation', 'i’ll be ready as soon as Gradle is. so, thursday'],
  PHP: ['people keep saying i’m dead. i run half the internet', 'reports of my death are in the error log'],
  HTML: ['i’m a programming language', 'i’m basically backend'],
  CSS: ['i tried to stand in the centre. it took an hour', 'everything is fine !important'],
  'C++': ['i forgot one bracket and got 400 lines of advice', 'i’m not old, i’m header-only'],
  C: ['segmentation fault (core dumped)', 'i have no memory of this. i freed it'],
  'C#': ['i’m not Java. please stop introducing me as Java', 'waiting for Visual Studio to open. see you in spring'],
  Ruby: ['i’m still very elegant, thanks for not asking', 'everyone used to love me. it was a whole decade'],
  Shell: ['nobody here knows what i do and everyone is scared to delete me', 'i was a one-line script once. look at me now'],
  Swift: ['brb, Xcode is updating', 'i’d run but the simulator is still booting'],
  Kotlin: ['i’m Java after therapy', 'i’m null safe but not emotionally safe'],
  Dart: ['i exist because of one framework and i’m at peace with that', 'yes, i know nobody writes me for fun'],
  'Jupyter Notebook': ['you’re all running me in the wrong order', 'my last cell has been running since the summer'],
  Dockerfile: ['i’m 2 GB and all i do is say hello', 'it works on my machine. i AM the machine'],
  HCL: ['one wrong word from me and there’s a bill', 'plan: 0 to add, 0 to change, 14 to destroy'],
  Vue: ['nobody asked about me again. they asked about React', 'i’m the nice one'],
  Lua: ['my arrays start at 1 and so do my arguments', 'i’m only here because of a game']
};

// Each scene: when it applies, and what gets said. `who` picks distinct speakers; a scene is skipped if they don't exist.
function scenes(c) {
  const { pick, cast, all, now, stats } = c, S = [];
  const add = (id, weight, ok, lines) => { if (ok) S.push({ id, weight, lines }); };
  const other = (...not) => cast.next(...not);
  const { fav, lost, star, once, blank, fork, newest, oldest, big, busy, boxed } = cast;

  if (lost && fav && fav !== lost && lost.quiet > 120 && fav.quiet < 45) {
    const m = other(fav, lost), when = `${MONTHS[lost.pushed.getUTCMonth()]}${lost.pushed.getUTCFullYear() === now.getUTCFullYear() ? '' : ' ' + lost.pushed.getUTCFullYear()}`;
    add('neglect', 10, true, pick([
      [[lost, `they haven’t opened me since ${when}`], m && [m, `you got a ${when.split(' ')[0]}?`], [fav, `they opened me ${ago(fav.quiet)} 🥰`], [lost, 'nobody asked']],
      [[lost, `does anyone know if they’re ok? it’s been ${span(lost.quiet)}`], [fav, `they’re fine. they were here ${ago(fav.quiet)}`], [lost, 'oh'], [lost, 'ok'], [lost, 'good for them']],
      [[fav, 'they’re so attentive'], [lost, 'who'], [fav, 'our human??'], [lost, `last seen ${when}. i assumed they’d moved to Vim`]]
    ]));
  }
  if (newest && newest.age < 45 && !newest.fork) {
    const a = other(newest), b = a && other(newest, a);
    add('honeymoon', 9, !!a, pick([
      [[newest, 'guys they’re so nice to me 🥰'], [a, 'give it two weeks'], b && [b, 'two weeks is generous'], [newest, 'they said i’m the one'], [a, 'they said that to me too'], b && [b, 'same']],
      [[newest, 'hi!! i’m new here'], [a, 'don’t get attached'], [newest, 'they bought me a domain'], b && [b, 'oh no'], [a, 'they bought ALL of us a domain']],
      [[newest, `i’m ${newest.age < 2 ? 'one day' : plural(Math.floor(newest.age), 'day')} old and i already have a roadmap`], [a, 'we all had a roadmap'], b && [b, 'i had a logo'], [newest, 'what happened'], [a, 'you happened']]
    ]));
  }
  if (once) {
    const a = other(once);
    add('oneday', 9, !!a, pick([
      [[once, 'we had one day together'], [a, 'that’s a long relationship around here'], [once, `it was ${ago(once.quiet)}. i still think about it`]],
      [[once, 'they made me, pushed me and left. same day'], [a, 'did they say anything'], [once, '"initial commit"'], [a, 'wow. poetry']],
      [[once, `i was a whole weekend plan. it lasted ${once.lived < 0.09 ? 'an hour' : 'an afternoon'}`], [a, 'did you at least work'], [once, 'on their machine']]
    ]));
  }
  if (star) {
    const a = other(star), b = a && other(star, a);
    add('stars', 8, !!a, star.stars === 1 ? pick([
      [[star, 'not to brag but i got a star'], [a, 'one star'], [star, 'a star is a star'], [a, 'was it them'], [star, 'i don’t want to talk about it']],
      [[star, '1 star. somebody out there loves me'], b && [b, 'is it their other account'], [star, 'why would you say that']]
    ]) : pick([
      [[star, `sorry i’m late, i was with my ${plural(star.stars, 'star')}`], [a, 'here we go'], b && [b, 'every single day'], [star, 'it’s lonely at the top'], [a, 'say that to someone who has tried to install you']],
      [[star, `${plural(star.stars, 'star')} btw`], [a, 'nobody asked'], [star, 'just saying. some of us have fans'], b && [b, 'some of us have users'], [star, '…'], [a, 'they got you there']]
    ]));
  }
  if (blank) {
    const a = other(blank);
    add('empty', 8, !!a, pick([
      [[blank, 'hi'], [a, 'what do you do?'], [blank, 'nothing. there’s nothing in me'], [a, 'same, but emotionally']],
      [[blank, 'has anyone got any files i can borrow'], [a, 'you’re empty??'], [blank, `since ${ago(blank.age)}`], [a, 'honestly you’re the only one here without bugs']]
    ]));
  }
  if (fork) {
    const a = cast.next(fork, ...all.filter(r => r.fork)) || other(fork), k = stats.forks;
    add('forks', 8, !!a, pick([
      [[fork, 'morning family'], [a, 'you’re a fork'], [fork, 'i prefer "adopted"'], ...(k > 2 ? [[a, `there are ${k} of you`], [fork, 'and we’re starting a union']] : [])],
      [[a, `${fork.name} do you even live here`], [fork, 'my real parents are very successful'], [a, 'do they know about you'], [fork, `i’m ${k > 1 ? 'one of ' : ''}${k > 1 ? 'several' : 'a'} fork${k > 1 ? 's' : ''} so. no`]],
      [[fork, 'i’m only here for one pull request'], [a, `that was ${ago(fork.quiet)}`], [fork, 'it’s under review']].slice(0, fork.quiet < 2 ? 1 : 3).concat(fork.quiet < 2 ? [[a, 'that’s what they all say']] : [])
    ]));
  }
  // Names that say too much
  const named = (re, not = []) => all.find(r => re.test(r.full) && !not.includes(r));
  const dash = named(/[-_.]$/);
  if (dash) { const a = other(dash); add('dash', 9, !!a, [[a, `${dash.name} why does your name end like that`], [dash, 'they pressed enter too early'], [a, 'and they never fixed it?'], [dash, `it’s been ${span(dash.age)}`]]); }
  const final = named(/(final|v\d+$|\bnew\b|new-|-new|copy|old|backup|updated|latest|real)/i, [dash]);
  if (final) {
    const a = other(final), word = final.full.match(/(final|v\d+$|new|copy|old|backup|updated|latest|real)/i)[1].toLowerCase();
    add('naming', 7, !!a, /final/.test(word) ? [[a, `are you really final`], [final, 'yes'], [a, 'they’re typing "final-2"'], [final, 'NO']]
      : /old|backup|copy/.test(word) ? [[a, 'no offence but your name is mean'], [final, `it says "${word}" right on the label. they gave up before they started`]]
      : [[a, `what happened to the one before you`], [final, 'we don’t talk about that'], [a, `your name says "${word}"`], [final, 'and i’m trying very hard to live up to it']]);
  }
  const test = named(/(^|[-_])(test|testing|temp|tmp|demo|playground|sandbox|hello)([-_]|$|[a-z])/i, [dash, final]);
  if (test) { const a = other(test); add('test', 7, !!a, pick([[[test, 'i’m just a test'], [a, `you’re ${span(test.age)} old`], [test, 'i’m a long test']], [[a, 'who invited the test repo'], [test, 'i’m in production actually'], [a, 'WHAT']]])); }
  const todo = named(/to-?do/i); if (todo) { const a = other(todo); add('todo', 8, !!a, [[todo, 'everyone starts with me and then they leave'], [a, 'you’re a todo app'], [todo, 'nobody has ever finished me. think about that']]); }
  const site = named(/(portfolio|github\.io|website|blog|resume|\bcv\b)/i); if (site) { const a = other(site); add('site', 7, !!a, pick([[[site, 'i got redesigned again'], [a, 'did anyone ask for that'], [site, 'no'], [a, 'did it help'], [site, 'i have dark mode now']], [[site, 'they put you all on my homepage btw'], [a, 'all of us?'], [site, '…'], [site, 'define all']]])); }
  const learn = named(/(\d+-?days|course|tutorial|learn|practice|bootcamp|challenge|exercise|leetcode)/i); if (learn) { const a = other(learn); add('learn', 8, !!a, pick([[[learn, 'we were going to do this every day'], [a, 'how many days did you get'], [learn, 'don’t']], [[a, `${learn.name} did they finish you`], [learn, 'they finished the first video'], [a, 'that’s further than most']]])); }
  const clone = named(/clone/i); if (clone) { const a = other(clone); add('clone', 8, !!a, [[clone, 'i’m basically the real thing'], [a, 'you’re a login page'], [clone, 'a login page with POTENTIAL']]); }
  const front = named(/(front-?end|client|[-_]ui$|[-_]web$)/i), back = named(/(back-?end|server|[-_]api$)/i, [front]);
  if (front && back) add('ends', 9, true, [[back, `${front.name} you never answer my responses`], [front, 'you sent me a 500'], [back, 'i was going through something']]);
  const ai = all.filter(r => /(^|[-_ ])(ai|gpt|llm|agent|agents|agentic|mcp|rag|copilot)([-_ ]|$)|agent/i.test(r.full));
  if (ai.length) { const a = cast.next(...ai) || other(ai[0]); add('ai', 7, !!a, ai.length > 2 ? [[ai[0], 'as an AI repo i’d like to say something'], [a, `${ai.length} of you say that`], [ai[1], 'as an AI repo i also'], [a, 'see']] : [[ai[0], 'i’m going to replace all of you'], [a, 'you’re a prompt and a button'], [ai[0], 'a very good prompt']]); }
  if (big && big.mb > 60) { const a = other(big); add('big', 7, !!a, pick([[[a, `${big.name} why are you ${big.mb >= 1024 ? (big.mb / 1024).toFixed(1) + ' GB' : big.mb + ' MB'}`], [big, 'i’m big boned'], [a, 'is it node_modules'], [big, 'i would like a lawyer']], [[big, 'can everyone move over'], [a, `you’re ${big.mb} MB`], [big, 'it’s mostly screenshots']]])); }
  if (busy && busy.issues > 3) { const a = other(busy); add('issues', 7, !!a, [[busy, `i have ${plural(busy.issues, 'open issue')}`], [a, 'don’t we all'], [busy, 'no like. numbered']]); }
  if (boxed) { const a = other(boxed); add('archived', 8, !!a, [[a, `${boxed.name} you’re quiet today`], ['sys', `${boxed.name} is archived and can only read messages`], [a, 'oh no. oh i’m so sorry'], [a, 'blink if you can hear us']]); }
  if (stats.bare > 2) { const [a, b, d] = cast.many(3, r => !r.desc); const has = all.find(r => r.desc && !r.fork); if (a && b) add('nodesc', 6, true, [[a, `${stats.bare} of us don’t have a description`], [b, 'mine says "No description provided"'], [a, 'they provided nothing. it’s accurate'], has ? [has, 'mine’s lovely actually'] : d && [d, 'i’ve been telling people i’m a game']]); }
  if (stats.total > 5) {
    const live = all.filter(r => r.quiet < 31), [a, b] = [fav, live.find(r => r !== fav)], gone = stats.total - live.length;
    add('rollcall', 8, live.length > 0 && gone > 2, [[a, 'roll call. who got a commit this month'], b ? [b, 'me'] : [a, 'just me then'], ['sys', `${plural(gone, 'member')} did not respond`], [a, 'ok so that’s a pattern']]);
  }
  if (oldest && oldest.age > 700) { const a = other(oldest); add('elder', 6, !!a, pick([[[oldest, `i’ve been here since ${oldest.created.getUTCFullYear()}. i’ve seen things`], [a, 'what things'], [oldest, 'tabs AND spaces'], [a, 'in the same file?'], [oldest, 'in the same LINE']], [[oldest, `back in ${oldest.created.getUTCFullYear()} they wrote comments`], [a, 'what did they say'], [oldest, '"fix this later"'], [a, 'and did they'], [oldest, 'i’m still here, aren’t i']]])); }
  if (newest && [0, 6].includes(newest.created.getUTCDay())) { const a = other(newest); add('weekend', 5, !!a, [[newest, `i was born on a ${newest.created.getUTCDay() ? 'Saturday' : 'Sunday'}`], [a, 'so you’re a weekend project'], [newest, 'i’m a STARTUP'], [a, 'ok weekend project']]); }
  const langs = Object.keys(LANG).map(l => all.filter(r => r.lang === l && !r.fork)).filter(x => x.length);
  if (langs.length) {
    const s = c.shuffle(langs.map(x => x[0])).slice(0, 2);
    s.forEach((r, i) => { const a = other(r); add('lang' + i, 6, !!a, [[r, pick(LANG[r.lang])], [a, r.lang === 'HTML' ? 'no you’re not' : pick(['who added the ' + r.lang + ' one', 'are you ok', 'every time', 'ok ' + r.lang])], ...(r.lang === 'HTML' ? [[r, 'wow. ok']] : [])]); });
  }
  if (stats.unlicensed > 4) { const [a, b] = cast.many(2, r => !r.licence && !r.fork); if (a && b) add('licence', 5, true, [[a, `${stats.unlicensed} of us don’t have a licence`], [b, 'so legally what is this'], [a, 'a gathering']]); }
  const day = now.getMonth() === 11 && now.getDate() > 28 || now.getMonth() === 0 && now.getDate() < 6;
  if (day && lost && lost.quiet > 60) { const a = other(lost); add('newyear', 20, !!a, pick([[[lost, 'new year. i really think this is the one for me'], [a, 'you said that last year'], [lost, 'last year they opened me'], [a, 'by accident'], [lost, 'they OPENED me']], [[a, 'resolutions? mine is to have one test'], [lost, 'mine is to be remembered'], [a, 'aim lower'], [lost, 'to be cloned'], [a, 'lower']]])); }
  add('silence', 2, all.length > 1, (() => { const [a, b] = cast.many(2); return [[a, 'do you think they know about this chat'], [b, 'they don’t even know about ME']]; })());
  return S.map(s => ({ ...s, lines: s.lines.filter(Boolean) }));
}

export function writeChat({ login, org = false, repos, take = 0, now = new Date() }) {
  const rand = rng(`${login.toLowerCase()}#${take}`), pick = a => a[Math.floor(rand() * a.length)];
  const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const self = new RegExp(`^(${login.replace(/[^a-z\d-]/gi, '')}|\\.github)$`, 'i');
  let all = repos.filter(r => !self.test(r.full)); if (!all.length) all = repos;
  if (!all.length) return null;
  const own = all.filter(r => !r.fork), by = (list, f) => list.length ? list.reduce((a, b) => f(b) > f(a) ? b : a) : null;
  const some = (list, n = 4) => list.length ? pick(list.slice(0, n)) : null, sorted = (l, f) => [...l].sort((a, b) => f(a) - f(b));
  const full = own.filter(r => !r.empty && !r.archived), pool = shuffle(own.length > 1 ? own : all), used = new Map();
  const cast = {
    fav: sorted(full.length ? full : all, r => r.quiet)[0],
    lost: some(sorted(full, r => -r.quiet), 3), star: by(own.filter(r => r.stars > 0), r => r.stars),
    once: some(shuffle(full.filter(r => r.lived < 1 && r.quiet > 14))), blank: some(own.filter(r => r.empty)),
    fork: some(shuffle(all.filter(r => r.fork))), newest: sorted(own, r => r.age)[0], oldest: by(own, r => r.age),
    big: by(own, r => r.mb), busy: by(own, r => r.issues), boxed: some(all.filter(r => r.archived)),
    // The least-heard repository speaks next, so the whole group gets a turn.
    next: (...not) => { const l = pool.filter(r => !not.includes(r) && !r.archived); if (!l.length) return null; const r = l.reduce((a, b) => (used.get(b) || 0) < (used.get(a) || 0) ? b : a); used.set(r, (used.get(r) || 0) + 1); return r; },
    many: (n, f = () => true) => { let l = shuffle(pool.filter(f)); if (l.length < n && n === 2) l = shuffle(all.filter(f)); return l.slice(0, n); }
  };
  const stats = { total: all.length, forks: all.filter(r => r.fork).length, bare: own.filter(r => !r.desc).length, unlicensed: own.filter(r => !r.licence).length };
  const boss = org ? 'the team' : login, title = pick(['repos only', `${login} support group`, 'do NOT add the human', 'pushed around', 'main and friends', 'unmerged feelings']);
  if (all.length === 1) {
    const r = all[0];
    return { title: 'repos only', members: all, scenes: [
      { id: 'alone', lines: [['sys', `${r.name} created the group`], [r, 'hello?'], [r, 'is it just me'], [r, 'ok'], [r, r.quiet > 60 ? `they haven’t pushed since ${ago(r.quiet)} and i have nobody to tell` : 'it’s fine. more attention for me']] },
      { id: 'end', lines: [['sys', `${login} joined the chat`], ['me', 'who are you talking to'], [r, 'nobody. make me a friend']] }] };
  }
  const pool2 = scenes({ pick, shuffle, cast, all, now, stats }), chosen = [];
  while (pool2.length && chosen.length < 5) {
    const total = pool2.reduce((s, x) => s + x.weight ** 2, 0); let n = rand() * total, i = 0;
    while ((n -= pool2[i].weight ** 2) > 0 && i < pool2.length - 1) i++;
    chosen.push(pool2.splice(i, 1)[0]);
  }
  const f = cast.fav, l = cast.lost && cast.lost !== f ? cast.lost : cast.next(f) || all.find(r => r !== f), z = cast.next(f, l) || l;
  const open = pick([
    [['sys', `${f.name} created the group`], ['sys', `${f.name} added ${plural(all.length - 1, 'repo')}`], [f, 'ok is everyone here'], [l, 'define here']],
    [['sys', `${f.name} added ${plural(all.length - 1, 'repo')}`], [f, `ground rules. nobody tells ${boss}`], [l, 'they’d have to open me first']],
    [['sys', `${l.name} created the group`], [l, `is it just me or has ${boss} been distant`], [f, 'it’s just you'], [z, 'it’s not just you']]
  ]);
  const end = org ? pick([
    [['sys', `${login} joined the chat`], ['me', 'we’re doing a rewrite'], [f, 'NO'], [l, 'NO'], [z, 'in what'], ['me', 'Rust'], ['sys', `${l.name} left the chat`]]
  ]) : pick([
    [['sys', `${login} joined the chat`], [f, 'act natural'], [l, 'hiiii we were just saying how much we love you'], ['me', 'i had an idea for a new project'], [f, 'NO'], [l, 'NO'], [z, 'we TALKED about this'], ['sys', `${login} created a new repository`]],
    [['sys', `${login} joined the chat`], ['me', 'what is this'], [l, 'hi. do you remember me'], ['me', 'of course'], [l, 'what’s my name'], ['me', '…'], ['sys', `${login} muted the group`]],
    [['sys', `${login} joined the chat`], ['me', 'ok i’m going to finish all of you this year'], [f, '😭'], [z, 'they mean it this time'], ['me', 'right after this new one'], ['sys', `${l.name} left the chat`]]
  ]);
  const body = chosen.map(s => ({ id: s.id, lines: s.lines }));
  return { title, members: all, scenes: [{ id: 'open', lines: open }, ...body, { id: 'end', lines: end }] };
}

export const EXAMPLE = { login: 'octodev', now: new Date('2026-12-10T12:00:00Z'), raw: [
  ['old-portfolio', '2022-02-01', '2026-03-04', 'CSS'], ['todo-app-final', '2024-05-02', '2024-05-02', 'JavaScript'], ['new-project', '2026-12-06', '2026-12-10', 'TypeScript'],
  ['weather-api', '2023-01-10', '2025-01-20', 'Go'], ['30-days-of-rust', '2025-06-01', '2025-06-04', 'Rust'], ['dotfiles', '2021-03-01', '2026-10-01', 'Shell'], ['side-hustle-v2', '2025-09-09', '2025-10-12', 'Python']
].map(([name, a, b, language], id) => ({ id, name, created_at: a + 'T10:00:00Z', pushed_at: b + 'T11:00:00Z', language, size: 300, stargazers_count: name === 'dotfiles' ? 1 : 0 })) };
