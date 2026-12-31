// Faces and the shareable picture. Both use the same drawing code, so the picture matches the page.
import { mood } from './chat.js';
export const INK = '#2A0F2E', PINK = '#FFB9D4', GREEN = '#0F5C46', CREAM = '#FFF4F8';
const SKINS = ['#FFD23F', '#7BDFF2', '#B2F7A5', '#FF9B71', '#C9A7FF', '#FF7096', '#8AB6FF', '#F2E86D', '#5FD6B4', '#E3B587'];
const NAMES = ['#8A5A00', '#04647A', '#23701A', '#A63C0C', '#6536B8', '#B01242', '#1D4FB0', '#6B6300', '#00705A', '#7A4A17'];
const hash = s => [...s].reduce((h, c) => Math.imul(h, 31) + c.charCodeAt(0) | 0, 7) >>> 0;
// Neighbours in the group never share a colour until all ten are used.
export function colours(members) { const m = new Map(); members.forEach((r, i) => m.set(r, (hash(members[0].full) + i) % SKINS.length)); return r => ({ skin: SKINS[m.get(r) ?? 0], name: NAMES[m.get(r) ?? 0] }); }

export function face(c, r, x, y, s, skin) {
  const m = mood(r), h = hash(r.full), u = s / 100, at = (a, b) => [x + a * u, y + b * u];
  c.save(); c.lineWidth = 5 * u; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = INK;
  // Ears, horns or an aerial, so repositories are easy to tell apart.
  const top = h % 4; c.beginPath();
  if (top === 0) { c.moveTo(...at(16, 30)); c.lineTo(...at(20, 4)); c.lineTo(...at(42, 20)); c.moveTo(...at(84, 30)); c.lineTo(...at(80, 4)); c.lineTo(...at(58, 20)); }
  if (top === 1) { c.moveTo(...at(50, 20)); c.lineTo(...at(50, 7)); }
  if (top === 2) { c.moveTo(...at(30, 18)); c.lineTo(...at(24, 5)); c.moveTo(...at(70, 18)); c.lineTo(...at(76, 5)); }
  c.save(); if (top === 0) { c.fillStyle = skin; c.fill(); } c.restore(); c.stroke();
  if (top === 1) { c.beginPath(); c.arc(...at(50, 5), 5 * u, 0, 7); c.fill(); }
  c.beginPath(); c.roundRect(...at(8, 17), 84 * u, 78 * u, [30, 16, 40][h % 3] * u); c.fillStyle = m === 'blank' ? '#fff' : skin; c.fill();
  if (m === 'blank') c.setLineDash([9 * u, 9 * u]); c.stroke(); c.setLineDash([]); c.fillStyle = INK;
  const line = (...p) => { c.beginPath(); c.moveTo(...at(p[0], p[1])); for (let i = 2; i < p.length; i += 2) c.lineTo(...at(p[i], p[i + 1])); c.stroke(); };
  const dot = (a, b, q) => { c.beginPath(); c.arc(...at(a, b), q * u, 0, 7); c.fill(); };
  const curve = (a, b, d, e, f, g) => { c.beginPath(); c.moveTo(...at(a, b)); c.quadraticCurveTo(...at(d, e), ...at(f, g)); c.stroke(); };
  if (m === 'gone') { for (const a of [33, 67]) { line(a - 7, 43, a + 7, 57); line(a + 7, 43, a - 7, 57); } line(40, 76, 60, 76); }
  else if (m === 'sleepy') { curve(25, 50, 33, 57, 41, 50); curve(59, 50, 67, 57, 75, 50); dot(50, 74, 5); }
  else if (m === 'smug') { line(24, 44, 42, 48); line(76, 44, 58, 48); dot(34, 53, 5); dot(66, 53, 5); curve(40, 74, 58, 82, 68, 68); }
  else if (m === 'happy') { dot(33, 49, 6.5); dot(67, 49, 6.5); c.beginPath(); c.moveTo(...at(34, 66)); c.quadraticCurveTo(...at(50, 92), ...at(66, 66)); c.closePath(); c.fill(); }
  else if (m === 'blank') { dot(35, 51, 3.5); dot(65, 51, 3.5); }
  else { dot(33, 50, 6); dot(67, 50, 6); line(38, 74, 62, 74); }
  c.restore();
}
export function avatar(r, skin, size = 44) { const k = document.createElement('canvas'); k.width = k.height = size * 3; face(k.getContext('2d'), r, 0, 0, size * 3, skin); k.setAttribute('aria-hidden', 'true'); return k; }

const FONT = (w, px) => `${w} ${px}px Gabarito, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
function wrap(c, text, max) {
  const out = []; let line = '';
  for (let word of text.split(' ')) {
    while (c.measureText(word).width > max) { let n = word.length; while (c.measureText(word.slice(0, n)).width > max) n--; if (line) { out.push(line); line = ''; } out.push(word.slice(0, n)); word = word.slice(n); }
    const t = line ? line + ' ' + word : word; if (c.measureText(t).width > max) { out.push(line); line = word; } else line = t;
  }
  if (line) out.push(line); return out;
}
export function picture(canvas, chat, start, { login, site }) {
  const W = 1080, H = 1350, P = 52, HEAD = 190, FOOT = 118, c = canvas.getContext('2d'), col = colours(chat.members);
  canvas.width = W; canvas.height = H; c.textBaseline = 'alphabetic';
  const layout = (lines, px) => {
    const lh = px * 1.24, pad = px * .48, out = []; let y = 0, prev = null;
    for (const [who, text] of lines) {
      const sys = who === 'sys', me = who === 'me'; c.font = FONT(sys ? 500 : 500, sys ? px * .72 : px);
      const rows = wrap(c, text, sys ? W - P * 2 - 80 : W - P * 2 - px * 5.4), w = Math.max(...rows.map(t => c.measureText(t).width));
      const first = !sys && !me && who !== prev; if (first) { c.font = FONT(700, px * .68); }
      const nw = first ? c.measureText(who.name).width : 0, h = sys ? rows.length * px * .95 + 8 : rows.length * lh + pad * 2;
      y += prev === null ? 0 : who === prev ? px * .2 : px * .52; if (first) y += px * .92;
      out.push({ who, sys, me, rows, w: Math.max(w, 0), h, y, first, nw, px, lh, pad }); y += h; prev = who;
    }
    return { out, h: y };
  };
  const room = H - HEAD - FOOT - 70; let lines = [], best = null;
  for (let i = start; i < chat.scenes.length; i++) { const next = [...lines, ...chat.scenes[i].lines], l = layout(next, 46); if (l.h > room) break; lines = next; best = l; if (l.h > room * .62) break; }
  if (!best) for (let px = 44; px > 26; px -= 2) { best = layout(chat.scenes[start].lines, px); if (best.h <= room) break; }
  else if (best.h < room * .7) for (let px = 48; px <= 62; px += 2) { const l = layout(lines, px); if (l.h > room * .9) break; best = l; }
  c.fillStyle = PINK; c.fillRect(0, 0, W, H);
  c.fillStyle = INK; c.fillRect(0, 0, W, HEAD);
  chat.members.slice(0, 3).forEach((r, i) => { c.fillStyle = CREAM; c.beginPath(); c.arc(P + 52 + i * 66, HEAD / 2, 50, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); face(c, r, P + 18 + i * 66, HEAD / 2 - 36, 68, col(r).skin); });
  const tx = P + 52 + (Math.min(3, chat.members.length) - 1) * 66 + 78; c.textAlign = 'left';
  c.fillStyle = CREAM; let hp = 52; do { c.font = FONT(700, hp); hp -= 2; } while (c.measureText(chat.title).width > W - P - tx && hp > 24); c.fillText(chat.title, tx, HEAD / 2 + 2);
  c.fillStyle = PINK; c.font = FONT(500, 32); c.fillText(`${chat.members.length} ${chat.members.length === 1 ? 'repo' : 'repos'}, ${login} not invited`, tx, HEAD / 2 + 44);
  const oy = HEAD + 35 + Math.max(0, (room - best.h) / 2);
  for (const m of best.out) {
    const y = oy + m.y;
    if (m.sys) { c.font = FONT(500, m.px * .72); c.textAlign = 'center'; c.fillStyle = '#6E2F55'; m.rows.forEach((t, i) => c.fillText(t, W / 2, y + m.px * .78 + i * m.px * .95)); continue; }
    const a = m.px * 1.9, bw = m.w + m.pad * 2.4, x = m.me ? W - P - bw : P + a + 16; c.textAlign = 'left';
    if (m.first) { face(c, m.who, P, y + 2, a, col(m.who).skin); c.font = FONT(700, m.px * .68); c.fillStyle = col(m.who).name; c.save(); c.fillStyle = INK; c.globalAlpha = .82; c.fillText(m.who.name, x + 4, y - m.px * .24); c.restore(); }
    c.fillStyle = m.me ? GREEN : '#fff'; c.beginPath(); c.roundRect(x, y, bw, m.h, m.me ? [28, 28, 6, 28] : m.first ? [6, 28, 28, 28] : 28); c.fill();
    c.font = FONT(500, m.px); c.fillStyle = m.me ? '#fff' : INK; m.rows.forEach((t, i) => c.fillText(t, x + m.pad * 1.2, y + m.pad + m.px * .94 + i * m.lh));
  }
  c.fillStyle = INK; c.textAlign = 'left'; c.font = FONT(700, 36); c.fillText(site || 'Repo Group Chat', P, H - 48); c.textAlign = 'right'; c.font = FONT(500, 32); c.fillText('What are your repos saying?', W - P, H - 48);
}
