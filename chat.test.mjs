import test from 'node:test';
import assert from 'node:assert/strict';
import { readRepos, writeChat, ago, EXAMPLE } from './chat.js';
const now = new Date('2026-12-31T17:00:00Z');
const row = ([name, fork, stars, issues, language, size, a, b, desc]) => ({ id: name, name, fork: !!fork, stargazers_count: stars, open_issues_count: issues, language, size, created_at: a + 'T10:00:00Z', pushed_at: b + 'T12:00:00Z', description: desc ? 'x' : null });
export const real = [
  ['Repo-Group-Chat',0,0,0,null,0,'2026-12-31','2026-12-31'],['savisaluwadana.github.io',0,0,1,'HTML',3656,'2024-11-06','2026-12-31'],['platform-mesh',1,0,0,'Go',29471,'2026-12-16','2026-12-30',1],
  ['growth-engine',0,2,0,'Python',601,'2026-12-29','2026-12-29'],['openriti',1,0,0,'Go',53633,'2026-12-21','2026-12-23',1],['engineering-resource-library',0,0,0,'Go',38,'2026-12-19','2026-12-19'],
  ['savisaluwadana',0,0,0,null,20,'2026-12-05','2026-12-08'],['RETRACT',0,0,0,'Python',961,'2026-12-02','2026-12-03'],['KiroFrankenstein',0,0,1,'Go',64127,'2026-11-10','2026-12-01',1],['swarmforge',0,0,0,'Python',728,'2026-11-26','2026-11-26',1],
  ['Pain-Point-Analyzer',0,1,10,'Rust',1872,'2026-03-25','2026-11-20',1],['student-management-system-saas',0,1,0,'TypeScript',900,'2025-10-01','2026-10-21'],['golang-projects',0,0,0,'Go',50,'2025-12-01','2026-01-09'],['ansible-playbook-examples',0,0,0,null,10,'2025-02-01','2025-02-01'],['final-year-project-',0,0,0,'Python',90,'2026-12-20','2026-12-27']
].map(row);
const make = (raw, take = 0, extra = {}) => writeChat({ login: 'savisaluwadana', repos: readRepos(raw, +now), take, now, ...extra });
const each = (chat, f) => chat.scenes.forEach(s => s.lines.forEach(f));

test('the same username and take always give the same chat', () => assert.deepEqual(make(real, 3), make(real, 3)));
test('a different take gives a different chat', () => assert.notDeepEqual(make(real, 1), make(real, 2)));
test('no broken lines across many takes and repo mixes', () => {
  for (let t = 0; t < 400; t++) for (const raw of [real, real.slice(0, 2), real.slice(0, 1), real.slice(0, 3), real.filter(r => r.fork), real.map(r => ({ ...r, archived: true })), real.map(r => ({ ...r, size: 0 })), EXAMPLE.raw]) {
    const chat = make(raw, t);
    each(chat, ([who, text]) => {
      assert.ok(text && !/undefined|null|NaN days|\[object/.test(text), text);
      assert.ok(who === 'sys' || who === 'me' || who.name, 'speaker missing: ' + text);
    });
    for (const s of chat.scenes) assert.ok(s.lines.length <= 8, s.id);
  }
});
test('nobody answers themselves in a two-person joke', () => {
  for (let t = 0; t < 200; t++) for (const s of make(real, t).scenes) if (s.id !== 'end') assert.ok(new Set(s.lines.map(l => l[0]).filter(w => w !== 'sys')).size > 1, s.id);
});
test('claims match the data', () => {
  for (let t = 0; t < 300; t++) each(make(real, t), ([who, text]) => {
    const m = text.match(/(\d+) stars?/); if (m && who.stars !== undefined && /with my|btw/.test(text)) assert.equal(+m[1], who.stars);
    if (/we had one day|same day/.test(text)) assert.ok(who.lived < 1);
    if (/nothing in me/.test(text)) assert.ok(who.empty);
  });
});
test('no repositories gives no chat', () => assert.equal(make([]), null));
test('relative dates', () => assert.deepEqual([0.2, 1.5, 9, 20, 100, 900].map(ago), ['today', 'yesterday', '9 days ago', '2 weeks ago', '3 months ago', '2 years ago']));
