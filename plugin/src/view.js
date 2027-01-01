// SPDX-FileCopyrightText: 2027 Tommaso Monaco and the Kitchen Suite contributors
// SPDX-License-Identifier: GPL-3.0-or-later
// The pasteboard: spreads, tools, the cursor in the text. Everything is drawn on one canvas that lies over Ladle's own.
import * as SN from '/js/core/snap.js';
import { drawMarks, toggle as toggleAid, on as aid } from '/js/viewaids.js';
import { checkpoint, gesture, undo, redo } from '/js/core/doc.js';
import { ic } from '/js/icons.js';
import { isDialogOpen } from '/js/ui.js';
import { MM, PAGE_NO, LINE_BREAK, GAP, places, area, guidesOf, columns, findItem, allItems, newItem, newStory, nid, removeItems, copyItems, link, unlink, replace, format, runAt, paraAt, paraSpan, nextOf, insertRich, takeRich } from './model.js';
import { xOf, indexAt } from './flow.js';
import { drawPage, drawItem, textOf, turn, outline, fitPicture } from './paint.js';

export const TOOLS = [['select', 'mouse-pointer-2', 'V'], ['text', 'type', 'T'], ['pic', 'image', 'F'], ['rect', 'square', 'R'], ['ellipse', 'circle', 'O'], ['line', 'slash', 'L'], ['hand', 'hand', 'H']];
export const S = { on: false, tool: 'select', sel: [], x: 0, y: 0, z: 1, edit: null, inside: null, parent: null, neat: false, load: null, marks: null, guide: null, rows: [] };
const RULER = 18, EDGE = '#7f9fdf', MARGIN = '#c46bd6', COL = '#8f7be0', GRID = '#4fb3d966', BLEED = '#e0605a', GUIDE = '#2fc3ee';
let L = null, T = null, hooks = {}, box = null, cv = null, ta = null, W = 0, Hh = 0, raf = 0, drag = null, clip = [], blink = 0;
export const D = () => L.data(), all = () => { if (MAP) return MAP; const m = new Map(); for (const [it] of allItems(D())) m.set(it.id, it); return m; }; let MAP = null;
export const PL = () => (D() ? places(D(), S.parent) : []), placeOf = (id) => PL().find((p) => p.items.some((i) => i.id === id)) || null, items = () => S.sel.map((id) => findItem(D(), id)?.[0]).filter(Boolean);
/** every change goes through here: one undo step, then draw again */
export function change(f, tag = null) { checkpoint(tag); f(D()); hooks.commit(); }
export const redraw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (S.on && !D()) return draw(); if (S.on) { MAP = all(); MAP.still = new Map(); try { draw(); } finally { MAP = null; } } }); };
export function select(ids) { S.sel = ids; S.inside = null; if (S.edit && !ids.includes(S.edit.it)) endEdit(); hooks.select(); redraw(); }
export function setTool(t) { S.tool = t; S.load = null; if (t !== 'text') endEdit(); S.inside = null; cv.style.cursor = t === 'hand' ? 'grab' : t === 'select' ? 'default' : t === 'text' ? 'text' : 'crosshair'; hooks.tool(); redraw(); }

// ---------------------------------------------------------------- the view
const at = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - S.x) / S.z, (e.clientY - r.top - S.y) / S.z, e.clientX - r.left, e.clientY - r.top]; };
export function fitTo(i = 0, whole = true) {
  const d = D(); if (!d) return; const P = PL().filter((p) => (S.parent ? true : p.row === PL()[Math.min(i, PL().length - 1)]?.row)); if (!P.length) return; const x0 = Math.min(...P.map((p) => p.x)), x1 = Math.max(...P.map((p) => p.x)) + d.w, y = P[0].y;
  if (whole) S.z = Math.min((W - RULER - 50) / (x1 - x0), (Hh - RULER - 50) / d.h, 4); S.x = RULER + (W - RULER) / 2 - (x0 + x1) / 2 * S.z; S.y = whole ? RULER + (Hh - RULER - d.h * S.z) / 2 - y * S.z : RULER + 20 - y * S.z; redraw(); hooks.view();
}
export function zoom(k, cx = W / 2, cy = Hh / 2) { const z = Math.min(40, Math.max(0.03, S.z * k)), r = z / S.z; S.x = cx - (cx - S.x) * r; S.y = cy - (cy - S.y) * r; S.z = z; redraw(); hooks.view(); }
/** the page in the middle of the window */
export const current = () => { if (!D()) return 0; const y = (Hh / 2 - S.y) / S.z, x = (W / 2 - S.x) / S.z, d = D(); let b = 0, n = Infinity; for (const p of PL()) { const q = Math.abs(p.y + d.h / 2 - y) * 4 + Math.abs(p.x + d.w / 2 - x); if (q < n) { n = q; b = p.i ?? 0; } } return b; };
const placeAt = (x, y) => { const d = D(), P = PL(); return P.find((p) => x >= p.x && x <= p.x + d.w && y >= p.y && y <= p.y + d.h) || P.reduce((a, p) => { const q = Math.hypot(Math.max(p.x - x, 0, x - p.x - d.w), Math.max(p.y - y, 0, y - p.y - d.h)); return !a || q < a.q ? { p, q } : a; }, null)?.p; };
/** a point of the pasteboard in an item's own space */
function into(it, p, x, y) { let a = x - p.x - it.x, b = y - p.y - it.y; if (it.rot) { const r = -it.rot * Math.PI / 180, cx = it.w / 2, cy = it.h / 2, u = a - cx, v = b - cy; a = cx + u * Math.cos(r) - v * Math.sin(r); b = cy + u * Math.sin(r) + v * Math.cos(r); } return [a, b]; }
function outOf(it, p, a, b) { if (it.rot) { const r = it.rot * Math.PI / 180, cx = it.w / 2, cy = it.h / 2, u = a - cx, v = b - cy; a = cx + u * Math.cos(r) - v * Math.sin(r); b = cy + u * Math.sin(r) + v * Math.cos(r); } return [p.x + it.x + a, p.y + it.y + b]; }
function inItem(it, p, x, y) { const t = 4 / S.z, [a, b] = into(it, p, x, y); if (it.type === 'line') { const l = it.w ** 2 + it.h ** 2 || 1, k = Math.max(0, Math.min(1, (a * it.w + b * it.h) / l)); return Math.hypot(a - k * it.w, b - k * it.h) < t + it.sw / 2; } if (a < -t || b < -t || a > it.w + t || b > it.h + t) return false; return !!it.fill || /text|pic/.test(it.type) || a < t || b < t || a > it.w - t || b > it.h - t; }
export function pick(x, y, parents = false) { for (const p of PL().reverse()) { for (const it of (parents ? p.under : p.items).slice().reverse()) if (inItem(it, p, x, y)) return { it, p }; } return null; }
const handles = (it) => it.type === 'line' ? [[0, 0, 'a'], [it.w, it.h, 'b']] : [[0, 0, 'nw'], [it.w / 2, 0, 'n'], [it.w, 0, 'ne'], [it.w, it.h / 2, 'e'], [it.w, it.h, 'se'], [it.w / 2, it.h, 's'], [0, it.h, 'sw'], [0, it.h / 2, 'w']];
const ports = (it) => [[0, Math.min(14 / S.z, it.h * 0.3), 'in'], [it.w, it.h - Math.min(14 / S.z, it.h * 0.3), 'out']];
const overOf = (it, p) => !!textOf(D(), it, p.label, all())?.frames.get(it.id)?.over;

// ---------------------------------------------------------------- drawing
function draw() {
  const d = D(), x = cv.getContext('2d'), r = devicePixelRatio || 1, cs = getComputedStyle(document.documentElement), col = (n) => cs.getPropertyValue(n).trim(); x.setTransform(r, 0, 0, r, 0, 0); x.fillStyle = S.neat ? '#4a4a4a' : col('--view') || '#3d3d3d'; x.fillRect(0, 0, W, Hh); if (!d) return;
  const P = PL(), A = all(), z = S.z, g = !S.neat, seen = (p, m = 90) => p.y * z + S.y < Hh + m * z && (p.y + d.h) * z + S.y > -m * z && p.x * z + S.x < W + m * z && (p.x + d.w) * z + S.x > -m * z, V = P.filter((p) => seen(p)), X = (v) => S.x + v * z, Y = (v) => S.y + v * z;
  for (const p of V) { x.fillStyle = '#0005'; x.fillRect(X(p.x) + 3, Y(p.y) + 3, d.w * z, d.h * z); } for (const p of V) { x.fillStyle = '#fff'; x.fillRect(X(p.x), Y(p.y), d.w * z, d.h * z); }
  const scene = (p) => { x.save(); if (S.neat) { x.beginPath(); for (const q of V.filter((q) => q.row === p.row)) x.rect(X(q.x), Y(q.y), d.w * z, d.h * z); x.clip(); } x.translate(X(p.x), Y(p.y)); x.scale(z, z); drawPage(x, d, p, A, z, g); x.restore(); };
  V.forEach(scene); x.lineWidth = 1; const line = (a, b, c, e) => { x.beginPath(); x.moveTo(Math.round(a) + 0.5, Math.round(b) + 0.5); x.lineTo(Math.round(c) + 0.5, Math.round(e) + 0.5); x.stroke(); }, rect = (a, b, w, h) => x.strokeRect(Math.round(a) + 0.5, Math.round(b) + 0.5, Math.round(w), Math.round(h));
  if (g) for (const p of V) {
    const a = area(d, p), B = d.bleed; if (B) { x.strokeStyle = BLEED; x.globalAlpha = 0.7; const l = p.side === 'L' || !d.facing ? B : 0, rr = p.side === 'R' || !d.facing ? B : 0, lone = d.facing && !V.some((q) => q !== p && q.row === p.row) ? B : 0; rect(X(p.x - Math.max(l, lone)), Y(p.y - B), (d.w + Math.max(l, lone) + rr) * z, (d.h + B * 2) * z); x.globalAlpha = 1; }
    if (d.slug > d.bleed) { x.strokeStyle = '#4f9fd6'; x.globalAlpha = 0.6; const s = d.slug, l = p.side === 'L' || !d.facing || !V.some((q) => q !== p && q.row === p.row) ? s : 0, rr = p.side === 'R' || !d.facing ? s : 0; rect(X(p.x - l), Y(p.y - s), (d.w + l + rr) * z, (d.h + s * 2) * z); x.globalAlpha = 1; }
    x.strokeStyle = '#222'; rect(X(p.x), Y(p.y), d.w * z, d.h * z);
    if (S.grid && d.grid.step * z > 3) { x.strokeStyle = GRID; for (let y = d.grid.start; y < d.h; y += d.grid.step) line(X(p.x), Y(p.y + y), X(p.x + d.w), Y(p.y + y)); }
    x.globalAlpha = 0.75; if (p.cols > 1) { x.strokeStyle = COL; columns(a, p.cols, p.gap).forEach(([l, rr], i) => { if (i) line(X(p.x + l), Y(p.y + a.y), X(p.x + l), Y(p.y + a.y + a.h)); if (i < p.cols - 1) line(X(p.x + rr), Y(p.y + a.y), X(p.x + rr), Y(p.y + a.y + a.h)); }); } x.strokeStyle = MARGIN; rect(X(p.x + a.x), Y(p.y + a.y), a.w * z, a.h * z); x.globalAlpha = 1;
    if (aid('guides')) { const G = guidesOf(p) || { v: [], h: [] }; x.strokeStyle = GUIDE; for (const v of G.v) line(X(p.x + v), Y(p.y - B), X(p.x + v), Y(p.y + d.h + B)); for (const h of G.h) line(X(p.x), Y(p.y + h), X(p.x + d.w), Y(p.y + h)); }
    for (const it of [...p.under, ...p.items]) { x.save(); x.translate(X(p.x), Y(p.y)); x.scale(z, z); turn(x, it); x.lineWidth = 1 / z; x.strokeStyle = EDGE; x.globalAlpha = p.under.includes(it) ? 0.3 : 0.55; if (p.under.includes(it)) x.setLineDash([3 / z, 3 / z]); x.stroke(outline(it)); x.restore(); }
    x.font = '11px ' + (col('--font') || 'sans-serif'); x.fillStyle = col('--muted') || '#aaa'; x.textAlign = 'center'; x.fillText((S.parent ? T('parent') + ' ' : '') + p.label + (p.page ? '' : p.side === 'L' ? ' ←' : ' →'), X(p.x + d.w / 2), Y(p.y + d.h + B) + 15); x.textAlign = 'left';
  }
  const acc = col('--acc') || '#9474d6';
  if (g) for (const id of S.sel) { const p = placeOf(id), it = findItem(d, id)?.[0]; if (!p || !it) continue; x.save(); x.translate(X(p.x), Y(p.y)); x.scale(z, z); turn(x, it); x.strokeStyle = S.inside === id ? '#e08a3a' : acc; x.lineWidth = 1.5 / z; x.stroke(outline(it)); const q = 3.5 / z;
    if (S.sel.length === 1 && !S.edit && !S.inside) { x.fillStyle = '#fff'; for (const [a, b] of handles(it)) { x.fillRect(a - q, b - q, q * 2, q * 2); x.strokeRect(a - q, b - q, q * 2, q * 2); } }
    if (it.type === 'text') { const st = d.stories[it.story], i = st.frames.indexOf(id), over = overOf(it, p); for (const [a, b, k] of ports(it)) { const u = 5 / z, more = k === 'in' ? i > 0 : i < st.frames.length - 1; x.fillStyle = '#fff'; x.strokeStyle = k === 'out' && over ? BLEED : acc; x.fillRect(a - u, b - u, u * 2, u * 2); x.strokeRect(a - u, b - u, u * 2, u * 2); x.beginPath(); if (k === 'out' && over) { x.moveTo(a - u * 0.6, b); x.lineTo(a + u * 0.6, b); x.moveTo(a, b - u * 0.6); x.lineTo(a, b + u * 0.6); } else if (more) { x.moveTo(a - u * 0.4, b - u * 0.6); x.lineTo(a + u * 0.5, b); x.lineTo(a - u * 0.4, b + u * 0.6); } x.stroke(); } } x.restore();
    if (it.type === 'text') { const F = d.stories[it.story].frames; x.strokeStyle = acc; x.globalAlpha = 0.6; for (let i = 0; i < F.length - 1; i++) { const a = A.get(F[i]), b = A.get(F[i + 1]), pa = placeOf(F[i]), pb = placeOf(F[i + 1]); if (!pa || !pb) continue; const u = outOf(a, pa, a.w, a.h), v = outOf(b, pb, 0, 0); x.beginPath(); x.moveTo(X(u[0]), Y(u[1])); x.lineTo(X(v[0]), Y(v[1])); x.stroke(); } x.globalAlpha = 1; } }
  if (S.edit) drawCursor(x, d, acc, A);
  if (S.marks) drawMarks(x, S.marks, [z, 0, 0, z, S.x, S.y], z, col('--font') || 'sans-serif');
  if (drag?.kind === 'new' || drag?.kind === 'area') { const [a, b, c, e] = drag.r; x.strokeStyle = acc; if (drag.kind === 'area') x.setLineDash([4, 3]); if (drag.type === 'line') line(X(a), Y(b), X(c), Y(e)); else rect(X(Math.min(a, c)), Y(Math.min(b, e)), Math.abs(c - a) * z, Math.abs(e - b) * z); x.setLineDash([]); }
  if (drag?.kind === 'guide') { x.strokeStyle = GUIDE; const q = drag.at; if (drag.k === 'v') line(X(q), RULER, X(q), Hh); else line(RULER, Y(q), W, Y(q)); }
  if (g && aid('rulers')) rulers(x, d, col, X, Y);
}
function rulers(x, d, col, X, Y) {
  const p = PL().find((q) => (q.i ?? 0) === current()) || PL()[0]; if (!p) return; const z = S.z * MM, step = [1, 2, 5, 10, 20, 50, 100, 200, 500].find((s) => s * z >= 48) || 1000, sub = step / (step % 5 ? 2 : 5); x.fillStyle = col('--header') || '#2b2b2b'; x.fillRect(0, 0, W, RULER); x.fillRect(0, 0, RULER, Hh); x.strokeStyle = x.fillStyle = col('--muted') || '#aaa'; x.font = '9px ' + (col('--font') || 'sans-serif'); x.lineWidth = 1;
  for (const v of [true, false]) { const o = v ? X(d.facing && !S.parent ? 0 : p.x) : Y(p.y), far = v ? W : Hh, a = Math.ceil((RULER - o) / z / sub), b = Math.floor((far - o) / z / sub); x.beginPath(); for (let i = a; i <= b; i++) { const q = Math.round(o + i * sub * z) + 0.5, big = Math.abs(i * sub % step) < 1e-6, l = big ? 10 : 4; if (v) { x.moveTo(q, RULER); x.lineTo(q, RULER - l); if (big) x.fillText(String(Math.abs(i * sub)), q + 2, 9); } else { x.moveTo(RULER, q); x.lineTo(RULER - l, q); if (big) { x.save(); x.translate(9, q - 2); x.rotate(-Math.PI / 2); x.fillText(String(Math.round(i * sub)), 0, 0); x.restore(); } } } x.globalAlpha = 0.7; x.stroke(); x.globalAlpha = 1; } x.fillStyle = col('--header') || '#2b2b2b'; x.fillRect(0, 0, RULER, RULER);
}

// ---------------------------------------------------------------- the cursor in the text
const layout = () => { const d = D(), E = S.edit, it = findItem(d, E.it)?.[0], p = placeOf(E.it); return it && p ? textOf(d, it, p.label, all()) : null; };
const lineOf = (R, i) => { const Ls = R.res.lines; let k = Ls.findIndex((l) => i >= l.a && (i < l.b || (i === l.b && (l.e >= l.G.length)))); return k < 0 ? -1 : k; };
function drawCursor(x, d, acc, A) {
  const R = layout(), E = S.edit; if (!R) return; const [a, b] = [Math.min(E.a, E.b), Math.max(E.a, E.b)], put = (l, f) => { const it = A.get(l.frame), p = placeOf(l.frame); if (!it || !p) return; x.save(); x.translate(S.x + p.x * S.z, S.y + p.y * S.z); x.scale(S.z, S.z); turn(x, it); x.translate(l.ox, l.oy); f(); x.restore(); };
  if (a !== b) { x.fillStyle = acc; for (const l of R.res.lines) { if (l.b < a || l.a > b) continue; const u = xOf(l, Math.max(a, l.a)), v = b > l.b ? xOf(l, l.b) + 3 : xOf(l, Math.min(b, l.b)); put(l, () => { x.globalAlpha = 0.35; x.fillRect(u, l.y - l.asc, Math.max(1.5, v - u), l.asc + l.desc); }); } x.globalAlpha = 1; }
  const k = lineOf(R, E.b); if (k >= 0) { const l = R.res.lines[k], u = xOf(l, E.b); put(l, () => { const m = x.getTransform(), r = devicePixelRatio || 1, q = m.transformPoint(new DOMPoint(u, l.y)); ta.style.left = q.x / r + 'px'; ta.style.top = q.y / r + 'px'; if (blink) { x.fillStyle = '#000'; x.fillRect(u - 0.6 / S.z, l.y - l.asc, 1.3 / S.z, l.asc + l.desc); } }); }
}
let beat = null;
export function startEdit(id, x = null, y = null) { const it = findItem(D(), id)[0]; S.sel = [id]; S.inside = null; S.edit = { it: id, story: it.story, a: 0, b: 0, look: null }; const i = x === null ? D().stories[it.story].text.length : indexFrom(x, y); S.edit.a = S.edit.b = i; clearInterval(beat); blink = 1; beat = setInterval(() => { blink ^= 1; redraw(); }, 530); ta.hidden = false; ta.value = ''; setTimeout(() => ta.focus({ preventScroll: true })); hooks.select(); redraw(); }
export function endEdit() { if (!S.edit) return; clearInterval(beat); S.edit = null; ta.blur(); ta.hidden = true; hooks.select(); redraw(); }
function indexFrom(x, y) { const R = layout(); if (!R) return 0; const A = all(); let best = null; for (const l of R.res.lines) { const it = A.get(l.frame), p = placeOf(l.frame); if (!it || !p) continue; const [a, b] = into(it, p, x, y), dy = Math.max(l.oy + l.y - l.asc - b, 0, b - l.oy - l.y - l.desc), dx = Math.max(-a, 0, a - it.w, l.ox - 6 - a, 0), q = dy * 3 + dx * 5 + (l.frame === S.edit.it ? 0 : 1); if (!best || q < best.q) best = { q, l, a: a - l.ox }; } return best ? indexAt(best.l, best.a) : 0; }
const story = () => D().stories[S.edit.story], range = () => [Math.min(S.edit.a, S.edit.b), Math.max(S.edit.a, S.edit.b)];
export function type(str, tag = 'type') { const [a, b] = range(), E = S.edit; str = str.replace(/\r\n?/g, '\n'); change((d) => { const s = story(), end = str === '\n' && a === b && a === paraSpan(s, a, a)[1]; replace(s, a, b, str, E.look); if (end) { const k = paraAt(s, a + 1), p = s.paras[k], n = nextOf(d, p.ps); if (n !== p.ps) s.paras[k] = { ps: n }; } }, tag); E.a = E.b = a + str.length; E.look = null; blink = 1; follow(); redraw(); }
/** text with its formatting, where the cursor is */
export function typeRich(R) { const [a, b] = range(), E = S.edit; change(() => insertRich(story(), a, b, R)); E.a = E.b = a + R.text.length; E.look = null; blink = 1; follow(); redraw(); }
/** the line with the cursor in view, also when it has gone to another page */
function follow() { const R = layout(), k = R && lineOf(R, S.edit.b); if (!R || k < 0) return; const l = R.res.lines[k], it = all().get(l.frame), p = placeOf(l.frame); if (!p) return; if (S.edit.it !== l.frame) { S.edit.it = l.frame; S.sel = [l.frame]; hooks.select(); } const [, y] = outOf(it, p, l.ox + xOf(l, S.edit.b), l.oy + l.y), q = S.y + y * S.z; if (q > Hh - 30) S.y -= q - Hh + 120; else if (q < RULER + 20) S.y += RULER + 100 - q; }
function editKey(e) {
  plain = e.shiftKey; const E = S.edit, s = story(), ctrl = e.ctrlKey || e.metaKey, k = e.key, go = (i) => { E.b = Math.max(0, Math.min(s.text.length, i)); if (!e.shiftKey) E.a = E.b; E.look = null; blink = 1; follow(); hooks.select(); redraw(); }, [a, b] = range(), word = (i, dir) => { const t = s.text; i += dir < 0 ? -1 : 0; while (i >= 0 && i < t.length && /\s/.test(t[i])) i += dir; while (i >= 0 && i < t.length && !/\s/.test(t[i])) i += dir; return dir < 0 ? i + 1 : i; };
  const M = { ArrowLeft: () => go(!e.shiftKey && a !== b ? a : ctrl ? word(E.b, -1) : E.b - 1), ArrowRight: () => go(!e.shiftKey && a !== b ? b : ctrl ? word(E.b, 1) : E.b + 1), Enter: () => type(e.shiftKey ? LINE_BREAK : '\n'), Tab: () => type('\t'), Escape: () => { const id = E.it; endEdit(); S.tool === 'text' && setTool('select'); select([id]); }, Backspace: () => { if (a === b) { if (!a) return; E.a = ctrl ? word(a, -1) : a - 1; E.b = a; } type('', 'del'); }, Delete: () => { if (a === b) { if (a >= s.text.length) return; E.b = ctrl ? word(a, 1) : a + 1; E.a = a; } type('', 'del'); } };
  for (const [n, dir] of [['ArrowUp', -1], ['ArrowDown', 1]]) M[n] = () => { const R = layout(), i = lineOf(R, E.b), l = R.res.lines[i], t = R.res.lines[i + dir]; go(t ? indexAt(t, l ? xOf(l, E.b) : 0) : dir < 0 ? 0 : s.text.length); };
  M.Home = () => { const R = layout(), l = R.res.lines[lineOf(R, E.b)]; go(ctrl || !l ? 0 : l.a); }; M.End = () => { const R = layout(), l = R.res.lines[lineOf(R, E.b)]; go(ctrl || !l ? s.text.length : l.e < l.G.length ? l.b - 1 : l.b); };
  if (ctrl && /^[abi]$/i.test(k)) { if (k.toLowerCase() === 'a') { E.a = 0; E.b = s.text.length; hooks.select(); redraw(); } else hooks.bold(k.toLowerCase() === 'i' ? 'Italic' : 'Bold'); return true; } if (M[k] && !(k === 'Enter' && ctrl)) { M[k](); return true; } return false;
}
/** formatting for what is selected: letters, or the whole text of the selected frames */
export function applyLook(patch, tag = null) { const d = D(), E = S.edit; if (E) { const [a, b] = range(); change(() => format(story(), a, b, patch), tag); if (a === b) { const r = E.look || runAt(story(), Math.max(0, a - 1)); E.look = { cs: r.cs, ov: { ...r.ov, ...patch } }; } } else change(() => { for (const it of items()) if (it.type === 'text') format(d.stories[it.story], 0, d.stories[it.story].text.length, patch); }, tag); }

// ---------------------------------------------------------------- the mouse
const R4 = (r) => ({ closed: true, pts: [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]].map(([x, y]) => ({ x, y, i: [0, 0], o: [0, 0] })) });
const boxAt = (it, p) => { const c = [[0, 0], [it.w, 0], [it.w, it.h], [0, it.h]].map(([a, b]) => outOf(it, p, a, b)); return [Math.min(...c.map((q) => q[0])), Math.min(...c.map((q) => q[1])), Math.max(...c.map((q) => q[0])), Math.max(...c.map((q) => q[1]))]; };
function snapTo(skip, row) { const d = D(), v = [], h = [], Sh = []; for (const p of PL().filter((q) => q.row === row)) { const a = area(d, p), G = guidesOf(p); v.push(p.x, p.x + d.w, p.x + d.w / 2, ...columns(a, p.cols, p.gap).flat().map((q) => q + p.x), p.x - d.bleed, p.x + d.w + d.bleed); h.push(p.y, p.y + d.h, p.y + d.h / 2, p.y + a.y, p.y + a.y + a.h, p.y - d.bleed, p.y + d.h + d.bleed); if (G && aid('guides')) { v.push(...G.v.map((q) => q + p.x)); h.push(...G.h.map((q) => q + p.y)); } for (const it of p.items) if (!skip.has(it.id)) Sh.push(SN.shape(R4(boxAt(it, p)))); } return SN.targets(Sh, null, { v, h }); }
const snapped = (dxy, M, TT, o = {}) => { if (!aid('snap') || o.off) return { d: dxy, marks: null }; const r = SN.snap(dxy, M, TT, { tol: 6 / S.z, shapes: true, guides: true, grid: 0, touch: false, ...o }); return r; };
function down(e) {
  if (e.button === 2) return; const [x, y, px, py] = at(e), d = D(); if (!d) return; cv.setPointerCapture(e.pointerId); const ctrl = e.ctrlKey || e.metaKey;
  if (e.button === 1 || S.tool === 'hand' || S.space) { drag = { kind: 'pan', px, py, x: S.x, y: S.y }; cv.style.cursor = 'grabbing'; return; }
  if (aid('rulers') && !S.neat && (px < RULER || py < RULER)) { if (px < RULER && py < RULER) return; drag = { kind: 'guide', k: px < RULER ? 'v' : 'h', at: px < RULER ? x : y }; return; }
  const hit = pick(x, y);
  if (S.load) { const from = S.load; if (hit?.it.type === 'text' && hit.it.id !== from) { S.load = null; let ok = false; change((q) => { ok = link(q, from, hit.it.id); }); if (!ok) L.toast(T('no_link'), 'warn'); select([hit.it.id]); cv.style.cursor = 'default'; return; } drag = { kind: 'new', type: 'text', r: [x, y, x, y], from }; return; }
  if (S.edit) { if (hit?.it.type === 'text' && hit.it.story === S.edit.story) { S.edit.it = hit.it.id; S.sel = [hit.it.id]; const i = indexFrom(x, y); S.edit.b = i; if (!e.shiftKey) S.edit.a = i; S.edit.look = null; blink = 1; drag = { kind: 'mark' }; setTimeout(() => ta.focus({ preventScroll: true })); hooks.select(); redraw(); return; } endEdit(); }
  if (S.tool === 'text' && hit?.it.type === 'text') { startEdit(hit.it.id, x, y); drag = { kind: 'mark' }; return; }
  if (S.tool !== 'select') { const T_ = snapTo(new Set(), placeAt(x, y).row), q = snapped([x, y], [SN.dotShape([0, 0])], T_, { off: ctrl }).d; drag = { kind: 'new', type: S.tool, r: [...q, ...q], T: T_ }; return; }
  if (S.sel.length === 1) { const it = items()[0], p = it && placeOf(it.id); if (it && p) { const [a, b] = into(it, p, x, y), t = 7 / S.z;
    if (S.inside === it.id && inItem(it, p, x, y)) { drag = { kind: 'inside', it, x, y, px: it.px, py: it.py, n: 0 }; return; }
    if (it.type === 'text' && !it.lock) for (const [u, v, k] of ports(it)) if (Math.abs(a - u) < t && Math.abs(b - v) < t) { const s = d.stories[it.story], i = s.frames.indexOf(it.id); if (k === 'out') { S.load = it.id; cv.style.cursor = 'copy'; L.toast(T('load')); } else if (i > 0) select([s.frames[i - 1]]); return; }
    if (!it.lock) for (const [u, v, k] of handles(it)) if (Math.abs(a - u) < t && Math.abs(b - v) < t) { drag = { kind: 'size', it, p, k, was: { ...it }, T: snapTo(new Set([it.id]), p.row), n: 0 }; return; } } }
  if (ctrl && e.shiftKey && !hit) { const u = pick(x, y, true); if (u?.p.page) { let c; change((q) => { [c] = copyItems(q, [u.it]); c.from = u.it.id; c.lock = false; u.p.page.items.push(c); }); select([c.id]); return; } }
  if (!hit) { const g = !S.neat && guideAt(x, y); if (g) { change(() => { g.L.splice(g.i, 1); }); drag = { kind: 'guide', k: g.k, at: g.k === 'v' ? x : y }; return; } if (!e.shiftKey) select([]); drag = { kind: 'area', r: [x, y, x, y], had: S.sel }; return; }
  if (e.shiftKey) { select(S.sel.includes(hit.it.id) ? S.sel.filter((i) => i !== hit.it.id) : [...S.sel, hit.it.id]); return; } if (!S.sel.includes(hit.it.id)) select([hit.it.id]); const M = items().filter((i) => !i.lock); if (M.length) drag = { kind: 'move', x, y, n: 0, copy: e.altKey, M: M.map((it) => ({ it, x: it.x, y: it.y, p: placeOf(it.id) })), S: M.map((it) => SN.shape(R4(boxAt(it, placeOf(it.id))))), T: snapTo(new Set(M.map((i) => i.id)), hit.p.row) };
}
const guideAt = (x, y) => { const d = D(), t = 3 / S.z; if (!aid('guides') || aid('lock')) return null; for (const p of PL()) { if (y < p.y || y > p.y + d.h || x < p.x || x > p.x + d.w) continue; const G = guidesOf(p); if (!G) continue; for (const k of ['v', 'h']) { const i = G[k].findIndex((v) => Math.abs(v + (k === 'v' ? p.x - x : p.y - y)) < t); if (i >= 0) return { k, i, L: G[k] }; } } return null; };
function move(e) {
  if (!D()) return; const [x, y, px, py] = at(e), ctrl = e.ctrlKey || e.metaKey; if (!drag) { if (S.tool === 'select' && !S.load) cv.style.cursor = hoverCursor(x, y); return; }
  const g = drag; if (g.kind === 'pan') { S.x = g.x + px - g.px; S.y = g.y + py - g.py; hooks.view(); return redraw(); }
  if (g.kind === 'guide') g.at = g.k === 'v' ? x : y; else if (g.kind === 'mark') { S.edit.b = indexFrom(x, y); blink = 1; hooks.select(); }
  else if (g.kind === 'area') { g.r[2] = x; g.r[3] = y; const r = [Math.min(g.r[0], x), Math.min(g.r[1], y), Math.max(g.r[0], x), Math.max(g.r[1], y)], H = []; for (const p of PL()) for (const it of p.items) { const b = boxAt(it, p); if (b[0] < r[2] && b[2] > r[0] && b[1] < r[3] && b[3] > r[1]) H.push(it.id); } S.sel = [...new Set([...g.had, ...H])]; }
  else if (g.kind === 'new') { let q = g.T ? snapped([x, y], [SN.dotShape([0, 0])], g.T, { off: ctrl }) : { d: [x, y] }; g.r[2] = q.d[0]; g.r[3] = q.d[1]; S.marks = q.marks; if (e.shiftKey) { const a = g.r[2] - g.r[0], b = g.r[3] - g.r[1], m = Math.max(Math.abs(a), Math.abs(b)); if (g.type === 'line') { if (Math.abs(a) > Math.abs(b)) g.r[3] = g.r[1]; else g.r[2] = g.r[0]; } else { g.r[2] = g.r[0] + Math.sign(a || 1) * m; g.r[3] = g.r[1] + Math.sign(b || 1) * m; } } }
  else { if (!g.n && Math.hypot(px - (g.px0 ??= px), py - (g.py0 ??= py)) < 3) return; if (!g.n++) { checkpoint(); if (g.copy) { const d = D(), ids = []; for (const m of g.M) { const [c] = copyItems(d, [m.it]); m.p.items.push(c); m.it = c; ids.push(c.id); } S.sel = ids; } }
    if (g.kind === 'move') { let dx = x - g.x, dy = y - g.y; const r = snapped([dx, dy], g.S, g.T, { off: ctrl, hold: e.shiftKey ? (Math.abs(dx) > Math.abs(dy) ? 'x' : 'y') : undefined }); [dx, dy] = r.d; if (e.shiftKey && (!aid('snap') || ctrl)) Math.abs(dx) > Math.abs(dy) ? (dy = 0) : (dx = 0); S.marks = r.marks; for (const m of g.M) { m.it.x = m.x + dx; m.it.y = m.y + dy; } }
    if (g.kind === 'inside') { g.it.px = g.px + x - g.x; g.it.py = g.py + y - g.y; }
    if (g.kind === 'size') resize(g, x, y, e.shiftKey, ctrl); hooks.live(); }
  redraw();
}
/** pulls a handle: the opposite side stays where it is, also in a turned frame */
function resize(g, x, y, keep, ctrl) {
  const { it, p, k, was } = g, q = snapped([x, y], [SN.dotShape([0, 0])], g.T, { off: ctrl || !!was.rot }); S.marks = q.marks; const [a, b] = into({ ...was }, p, ...q.d); let x0 = 0, y0 = 0, x1 = was.w, y1 = was.h;
  if (it.type === 'line') { if (k === 'a') { it.x = was.x + a; it.y = was.y + b; it.w = was.w - a; it.h = was.h - b; } else { it.w = a; it.h = b; } return; }
  if (/w/.test(k)) x0 = Math.min(a, x1 - 4); if (/e/.test(k)) x1 = Math.max(a, 4); if (/n/.test(k)) y0 = Math.min(b, y1 - 4); if (/s/.test(k)) y1 = Math.max(b, 4); if (keep && k.length === 2) { const r = was.w / was.h, w = Math.max(x1 - x0, (y1 - y0) * r), h = w / r; if (/w/.test(k)) x0 = x1 - w; else x1 = x0 + w; if (/n/.test(k)) y0 = y1 - h; else y1 = y0 + h; }
  const w = x1 - x0, h = y1 - y0, c = outOf(was, { x: 0, y: 0 }, (x0 + x1) / 2, (y0 + y1) / 2); it.w = w; it.h = h; it.x = c[0] - w / 2; it.y = c[1] - h / 2; if (it.type === 'pic') { it.px = was.px - x0; it.py = was.py - y0; }
}
const CUR = { nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize', a: 'move', b: 'move' };
function hoverCursor(x, y) { if (S.edit) return 'text'; if (S.sel.length === 1) { const it = items()[0], p = it && placeOf(it.id); if (it && p) { const [a, b] = into(it, p, x, y), t = 7 / S.z; if (it.type === 'text') for (const [u, v] of ports(it)) if (Math.abs(a - u) < t && Math.abs(b - v) < t) return 'pointer'; for (const [u, v, k] of handles(it)) if (Math.abs(a - u) < t && Math.abs(b - v) < t) return CUR[k]; if (S.inside === it.id) return 'grab'; } } const g = !S.neat && !pick(x, y) && guideAt(x, y); return g ? (g.k === 'v' ? 'col-resize' : 'row-resize') : 'default'; }
function up(e) {
  const g = drag; drag = null; S.marks = null; if (!g) return; const [x, y, px, py] = at(e), d = D(); if (g.kind === 'pan') cv.style.cursor = S.tool === 'hand' ? 'grab' : 'default';
  if (g.kind === 'guide') { if (!(g.k === 'v' ? px < RULER : py < RULER)) { const p = placeAt(x, y); change(() => { guidesOf(p, true)[g.k].push(+(g.at - (g.k === 'v' ? p.x : p.y)).toFixed(2)); }); } else hooks.commit(); }
  if (g.kind === 'new') make(g); if (g.kind === 'area') hooks.select();
  if (g.n) { if (g.kind === 'move') for (const m of g.M) rehome(m.it, m.p); for (const k of ['x', 'y', 'w', 'h', 'px', 'py']) for (const it of g.M?.map((m) => m.it) || [g.it]) if (typeof it[k] === 'number') it[k] = +it[k].toFixed(3); hooks.commit(); }
  redraw();
}
/** an item belongs to the page its middle lies on */
function rehome(it, p) { if (!p) return; const q = placeAt(p.x + it.x + it.w / 2, p.y + it.y + it.h / 2); if (!q || q.items === p.items) return; p.items.splice(p.items.indexOf(it), 1); q.items.push(it); it.x += p.x - q.x; it.y += p.y - q.y; }
function make(g) {
  let [a, b, c, e] = g.r; const d = D(), p = placeAt(a, b), small = Math.hypot(c - a, e - b) * S.z < 5; if (small && g.type !== 'text') { setTool('select'); return; } if (small) { const t = area(d, p), C = columns(t, p.cols, p.gap).find(([l, r]) => a - p.x <= r) || [t.x, t.x + t.w]; a = p.x + C[0]; c = p.x + C[1]; b = Math.max(b, p.y + t.y); e = p.y + t.y + t.h; if (e - b < 10) b = p.y + t.y; }
  const line = g.type === 'line', it = newItem(g.type, { x: (line ? a : Math.min(a, c)) - p.x, y: (line ? b : Math.min(b, e)) - p.y, w: line ? c - a : Math.abs(c - a), h: line ? e - b : Math.abs(e - b), ...(line ? { stroke: [0, 0, 0, 100] } : /rect|ellipse/.test(g.type) ? { fill: [0, 0, 0, 20] } : {}) });
  change((q) => { if (g.type === 'text') { const k = nid('s'); q.stories[k] = newStory('', [it.id]); it.story = k; } p.items.push(it); if (g.from) link(q, g.from, it.id); }); S.load = null; if (g.type === 'text' && !g.from) { S.tool = 'select'; hooks.tool(); startEdit(it.id); } else { setTool('select'); select([it.id]); }
}
export function enterPicture(id) { S.inside = id; hooks.select(); redraw(); }
function dbl(e) { const [x, y] = at(e), h = pick(x, y); if (!h || S.tool !== 'select') return; if (h.it.type === 'text') { if (S.edit) { const t = story().text; let a = indexFrom(x, y), b = a; while (a > 0 && /[\p{L}\p{N}'’]/u.test(t[a - 1])) a--; while (b < t.length && /[\p{L}\p{N}'’]/u.test(t[b])) b++; S.edit.a = a; S.edit.b = b; hooks.select(); redraw(); } else startEdit(h.it.id, x, y); } else if (h.it.type === 'pic') { if (h.it.src) enterPicture(h.it.id); else hooks.place(h.it.id); } }

// ---------------------------------------------------------------- keys, clipboard
export function remove() { if (S.sel.length) { const ids = items().filter((i) => !i.lock).map((i) => i.id); change((d) => removeItems(d, ids)); select([]); } }
export function duplicate(list = items(), off = 12) { if (!list.length) return; const ids = []; change((d) => { for (const it of list) { const [c] = copyItems(d, [it]), p = placeOf(it.id) || PL().find((q) => q.i === current()) || PL()[0]; c.x += off; c.y += off; p.items.push(c); ids.push(c.id); } }); select(ids); }
export const duplicatePage = (d, p) => ({ id: nid('p'), parent: p.parent, items: copyItems(d, p.items), ...(p.guides ? { guides: structuredClone(p.guides) } : {}) });
let mark = null, plain = false, own = null; export const ownText = (t) => (own && own.t === t.replace(/\r\n?/g, '\n') ? structuredClone(own.R) : null); export function copy() { if (S.edit || !S.sel.length) return; mark = 'Ladle Print: ' + nid(); navigator.clipboard?.writeText(mark).catch(() => { }); clip = items().map((it) => ({ it: structuredClone(it), s: it.story && structuredClone(D().stories[it.story]) })); }
/** Ctrl+V outside a text: what was copied last, items of the layout or a text from anywhere */
export async function pasteAny() { let t = '', h = ''; try { for (const i of await navigator.clipboard.read()) { if (i.types.includes('text/html')) h = await (await i.getType('text/html')).text(); if (i.types.includes('text/plain')) t = await (await i.getType('text/plain')).text(); } } catch { /* not allowed: only our own items */ } if (t && t !== mark) hooks.text(t, h); else paste(); }
export function paste() { if (!clip.length) return; const ids = [], p = PL().find((q) => q.i === current()) || PL()[0]; change((d) => { for (const { it, s } of clip) { const c = { ...structuredClone(it), id: nid('i') }; delete c.from; if (s) { const k = nid('s'); d.stories[k] = { ...structuredClone(s), frames: [c.id] }; c.story = k; } p.items.push(c); ids.push(c.id); } }); select(ids); }
export function arrange(how) { change((d) => { for (const it of how === 'front' || how === 'down' ? items() : items().reverse()) { const Ls = findItem(d, it.id)[1], i = Ls.indexOf(it), j = how === 'front' ? Ls.length - 1 : how === 'back' ? 0 : how === 'up' ? Math.min(Ls.length - 1, i + 1) : Math.max(0, i - 1); Ls.splice(i, 1); Ls.splice(j, 0, it); } }); }
function key(e) {
  if (!S.on || isDialogOpen() || document.querySelector('.modal.open')) return; const a = document.activeElement, mine = a === ta, typing = !mine && /^(INPUT|TEXTAREA|SELECT)$/.test(a?.tagName) && !/^(checkbox|range)$/.test(a.type || ''), ctrl = e.ctrlKey || e.metaKey, k = e.key.length === 1 ? e.key.toLowerCase() : e.key, eat = (f) => { e.preventDefault(); e.stopImmediatePropagation(); f(); };
  if (typing || e.isComposing) return; if (ctrl && /^([snoi,]|[1-9])$/.test(k) && !e.altKey && !(mine && k === 'i')) return; if (/^F\d/.test(k)) return;      // those are Ladle's
  if (ctrl && k === 'z') return eat(e.shiftKey ? redo : undo); if (ctrl && k === 'y') return eat(redo); if (!D()) return e.stopImmediatePropagation();
  if (ctrl && (k === '+' || k === '=')) return eat(() => zoom(1.25)); if (ctrl && k === '-') return eat(() => zoom(0.8)); if (ctrl && k === '0') return eat(() => fitTo(current()));
  if (S.edit) { if (!mine) ta.focus({ preventScroll: true }); if (editKey(e)) return eat(() => { }); e.stopImmediatePropagation(); return; }
  const n = e.shiftKey ? 10 : 1, nudge = (x, y) => S.sel.length && change(() => { for (const it of items()) if (!it.lock) { if (S.inside === it.id) { it.px += x * n; it.py += y * n; } else { it.x += x * n; it.y += y * n; } } }, 'nudge');
  const C = { c: copy, x: () => { copy(); remove(); }, v: pasteAny, d: () => duplicate(), a: () => select(PL().filter((p) => S.parent || p.i === current()).flatMap((p) => p.items.map((i) => i.id))), r: () => toggleAid('rulers'), ';': () => toggleAid('guides'), "'": () => { S.grid = !S.grid; redraw(); hooks.tool(); }, u: () => toggleAid('snap'), 'è': () => neat(), 'é': () => neat(), ']': () => arrange(e.shiftKey ? 'front' : 'up'), '[': () => arrange(e.shiftKey ? 'back' : 'down') };
  if (ctrl) return eat(() => C[k]?.()); const tool = TOOLS.find((t) => t[2].toLowerCase() === k); if (tool && !e.altKey) return eat(() => setTool(tool[0]));
  const M = { w: () => neat(), Delete: remove, Backspace: remove, Escape: () => { if (S.load) { S.load = null; cv.style.cursor = 'default'; } else if (S.inside) { S.inside = null; hooks.select(); redraw(); } else if (S.tool !== 'select') setTool('select'); else if (S.sel.length) select([]); else if (S.neat) neat(); else if (S.parent) hooks.parent(null); }, ArrowLeft: () => nudge(-1, 0), ArrowRight: () => nudge(1, 0), ArrowUp: () => nudge(0, -1), ArrowDown: () => nudge(0, 1), Enter: () => { const it = items()[0]; if (it?.type === 'text') startEdit(it.id); }, PageDown: () => fitTo(Math.min(D().pages.length - 1, current() + (D().facing ? 2 : 1)), false), PageUp: () => fitTo(Math.max(0, current() - (D().facing ? 2 : 1)), false), ' ': () => { S.space = true; cv.style.cursor = 'grab'; } };
  eat(() => M[k]?.());
}
export function neat() { S.neat = !S.neat; if (S.neat) { endEdit(); S.sel = []; hooks.select(); } hooks.tool(); redraw(); }
export function init(ladle, words, h) {
  L = ladle; T = words; hooks = h; box = h.box; cv = document.createElement('canvas'); cv.className = 'prcv'; box.appendChild(cv); ta = document.createElement('textarea'); ta.className = 'prta'; ta.hidden = true; ta.spellcheck = false; box.appendChild(ta); S.grid = false;
  cv.onpointerdown = down; cv.onpointermove = move; cv.onpointerup = up; cv.onpointercancel = up; cv.ondblclick = dbl; cv.oncontextmenu = (e) => { e.preventDefault(); e.stopPropagation(); if (S.edit) return h.menu(e); const [x, y] = at(e), q = D() && pick(x, y); if (q && !S.sel.includes(q.it.id)) select([q.it.id]); h.menu(e); };
  box.addEventListener('wheel', (e) => { e.preventDefault(); e.stopPropagation(); if (!D()) return; const r = cv.getBoundingClientRect(); if (e.ctrlKey || e.metaKey || e.altKey) return zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.006), e.clientX - r.left, e.clientY - r.top); const k = e.deltaMode ? 30 : 1; if (e.shiftKey && !e.deltaX) S.x -= e.deltaY * k; else { S.x -= e.deltaX * k; S.y -= e.deltaY * k; } redraw(); hooks.view(); }, { passive: false });
  const flush = () => { const v = ta.value; ta.value = ''; if (v && S.edit) type(v); }; ta.oninput = (e) => { if (!e.isComposing) flush(); }; ta.addEventListener('compositionend', () => setTimeout(flush));
  const sel = () => { const [a, b] = range(); return story().text.slice(a, b).replaceAll(LINE_BREAK, '\n'); }; ta.oncopy = ta.oncut = (e) => { if (!S.edit) return; e.preventDefault(); const t = sel(); if (!t) return; e.clipboardData.setData('text/plain', t); { const [a, b] = range(); own = { t, R: takeRich(story(), a, b) }; } if (e.type === 'cut') type('', 'cut'); }; ta.onpaste = (e) => { e.preventDefault(); const t = e.clipboardData.getData('text/plain'); if (t) { const id = S.edit.it, R = plain ? null : hooks.rich(t, e.clipboardData.getData('text/html')); if (R) typeRich(R); else type(t, null); hooks.grow(id, t); } };
  addEventListener('keydown', key, true); addEventListener('keyup', (e) => { if (e.key === ' ' && S.space) { S.space = false; cv.style.cursor = S.tool === 'hand' ? 'grab' : 'default'; } }); document.fonts.ready.then(redraw);
  new ResizeObserver(() => { const r = devicePixelRatio || 1, was = W; W = box.clientWidth; Hh = box.clientHeight; cv.width = W * r; cv.height = Hh * r; cv.style.width = W + 'px'; cv.style.height = Hh + 'px'; if (!was && W && D()) fitTo(0); else redraw(); }).observe(box);
}
