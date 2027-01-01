// SPDX-FileCopyrightText: 2027 Tommaso Monaco and the Kitchen Suite contributors
// SPDX-License-Identifier: GPL-3.0-or-later
// Draws pages, and keeps the text that has been laid out. Used by the workspace and by the thumbnails.
import { P, ASSETS } from '/js/core/doc.js';
import { drawPiece } from '/js/render.js';
import { flatten } from '/js/core/raster.js';
import { flow, glyphs } from './flow.js';
import { columns, insets, obstacles, allItems, VARS, CHAPTER, TITLE } from './model.js';
import { seen } from './color.js';
/** CMYK on the screen, through the print profile */
export const css = ([c, m, y, k], a = 1) => { const q = seen([c, m, y, k]); if (q) return `rgba(${q},${a})`; const f = (v) => Math.round(255 * (1 - v / 100) * (1 - k / 100)); return `rgba(${f(c)},${f(m)},${f(y)},${a})`; };

// ---------------------------------------------------------------- text
const DONE = new Map();   // story (+ page number) → { key, frames: Map(frame id → { lines: [{ l, x, y }], over }) , res }
const boxesOf = (it, y) => { const [t, l, b0, r] = insets(it); return columns({ x: l, y: 0, w: Math.max(1, it.w - l - r), h: 0 }, it.cols, it.gap).map(([a, b]) => ({ it, x: a, y: t, w: Math.max(1, b - a), h: it.h - t - b0, y0: y + t })); };
function lay(d, sid, L, label) {
  const s = d.stories[sid], ids = new Set(L.map((i) => i.id)), O = obstacles(d, ids), k0 = sid + (label === null ? '' : '@' + label), side = new Set(); if (d.facing) d.pages.forEach((p, i) => { if (i % 2) for (const q of p.items) if (ids.has(q.id)) side.add(q.id); });
  const env = JSON.stringify([L.map((i) => [i.id, i.w, i.h, i.y, i.cols, i.gap, i.inset, i.va, side.has(i.id)]), d.styles, d.grid, O, VER]), old = DONE.get(k0), same = old?.env === env;
  const B = same ? old.boxes : L.flatMap((it) => boxesOf(it, it.y)).map((b) => ({ ...b, left: side.has(b.it.id), ...(O?.[b.it.id] ? { out: O[b.it.id].map(([x0, y0, x1, y1]) => [x0 - b.it.x - b.x, y0 - b.it.y - b.y, x1 - b.it.x - b.x, y1 - b.it.y - b.y]) } : {}) }));
  const res = flow(d, s, B, d.grid, label ?? '', same ? old.res : null); if (same && res === old.res) return old; const frames = new Map(L.map((i) => [i.id, { lines: [], over: false }])), last = [];
  if (B.some((b) => b.it.va && b.it.va !== 'top')) for (const l of res.lines) last[l.box] = l; const shift = B.map((b, i) => (b.it.va === 'top' || !b.it.va || !last[i] ? 0 : Math.max(0, b.h - last[i].y - last[i].desc) * (b.it.va === 'bottom' ? 1 : 0.5)));
  for (const l of res.lines) { const b = B[l.box]; l.ox = b.x; l.oy = b.y + shift[l.box]; l.frame = b.it.id; frames.get(b.it.id).lines.push(l); } if (res.over >= 0 && L.length) frames.get(L.at(-1).id).over = true; const r = { env, res, frames, boxes: B }; if (DONE.size > 3000) DONE.clear(); DONE.set(k0, r); return r;
}
let VER = 0; export const fontsChanged = () => { VER++; };
/** the lines of a text frame. Text with a page number, the title or the chapter in it is laid out again for every page. all.still = a Map, when nothing changes meanwhile (one drawing, export, check) */
export function textOf(d, it, label, all) { const s = d.stories[it.story]; if (!s) return null; const own = VARS.test(s.text); if (own && /[\uE01A\uE01B]/.test(s.text)) label = `${label}\u0001${d.title || P.doc.name || ''}\u0001${s.text.includes(CHAPTER) ? chapterAt(d, label, all) : ''}`; const k = all.still && `${it.story} ${own ? label : ''}`, old = k && all.still.get(k); if (old) return old; const r = lay(d, it.story, s.frames.map((f) => (f === it.id ? it : all.get(f))).filter(Boolean), own ? label : null); if (k) all.still.set(k, r); return r; }
void TITLE;
/** where the chapters start → { at: [[page, name]], used: pages with text on them } */
function chapters(d, all) {
  const had = all.still?.get('chapters'); if (had) return had; const H = new Set(d.styles.para.filter((s) => s.head).map((s) => s.id)), at = [], used = new Set(), page = new Map(); d.pages.forEach((p, i) => { for (const q of p.items) { page.set(q.id, i); if (q.type !== 'text') used.add(i); } });
  for (const [k, s] of Object.entries(d.stories)) { const f = page.has(s.frames[0]) && all.get(s.frames[0]); if (!f || /[\uE01A]/.test(s.text)) continue; const r = textOf(d, f, '', all); for (const [id, q] of r.frames) if (q.lines.some((l) => l.b > l.a)) used.add(page.get(id)); if (!s.paras.some((p) => H.has(p.ps))) continue; let pi = -1; for (const l of r.res.lines) { if (l.pi === pi) continue; pi = l.pi; if (H.has(s.paras[pi]?.ps) && l.text.trim()) at.push([page.get(l.frame), l.text.replace(/[\u2028\uE018-\uE01B]/g, ' ').trim()]); } void k; }
  at.sort((a, b) => a[0] - b[0]); const r = { at, used }; all.still?.set('chapters', r); return r;
}
const pageNo = (d, label) => (/^-?\d+$/.test(label) ? +label - (d.start ?? 1) : -1);
function chapterAt(d, label, all) { const i = pageNo(d, label); if (i < 0) return ''; let n = ''; for (const [p, t] of chapters(d, all).at) { if (p > i) break; n = t; } return n || d.title || P.doc.name || ''; }
/** running heads are left out where a chapter starts and on pages without text */
export function hidden(d, it, place, all) { if (!it.quiet || !place.page) return false; const c = chapters(d, all); return !c.used.has(place.i) || (it.quiet !== 'blank' && c.at.some(([p]) => p === place.i)); }
function drawLine(x, l, z) {
  if (!l.ink) { const M = new Map(), U = []; const far = glyphs(l, (g, px, k) => { const u = U.at(-1); if (u && u.b === null && !k.under) u.b = px; if (k.under && (!u || u.b !== null || u.k !== k)) { if (u && u.b === null) u.b = px; U.push({ k, a: px, b: null }); } if (g.g < 0) return; const c = css(k.color), F = k.F, e = k.size / F.u; let p = F.paths.get(g.g); if (!p) F.paths.set(g.g, p = new Path2D(F.font.glyphToPath(g.g))); if (!M.has(c)) M.set(c, new Path2D()); M.get(c).addPath(p, new DOMMatrix([e, 0, 0, -e, px + g.dx, l.y - g.dy])); }); for (const u of U) { const c = css(u.k.color), z = u.k.base || u.k.size; M.has(c) || M.set(c, new Path2D()); M.get(c).rect(u.a, l.y + z * 0.1, (u.b ?? far) - u.a, z * 0.05); } l.ink = [...M]; l.size = l.asc; }
  if (l.asc * z < 2.6) { for (const [c] of l.ink.slice(0, 1)) { const was = x.globalAlpha; x.globalAlpha = was * 0.4; x.fillStyle = c; x.fillRect(l.x, l.y - l.asc * 0.45, l.w + l.sx * l.sp, l.asc * 0.4); x.globalAlpha = was; } return; }
  for (const [c, p] of l.ink) { x.fillStyle = c; x.fill(p); }
}

// ---------------------------------------------------------------- pictures
const FLAT = new Map();
/** what a picture frame shows → { w, h, draw(ctx) } in its own pixels, or null */
export function pictureOf(src) {
  if (!src) return null; if (src.asset) { const a = ASSETS.get(src.asset)?.img, i = P.doc.assets[src.asset]; return a && i ? { w: i.w, h: i.h, name: i.name, px: !/^svg$/i.test(i.ext), draw: (x) => x.drawImage(a, 0, 0, i.w, i.h) } : null; }
  if (src.piece) { const p = P.doc.pieces.find((q) => q.id === src.piece); return p ? { w: p.w, h: p.h, name: p.name, px: false, draw: (x) => drawPiece(x, p, null, 0) } : null; }
  const c = P.doc.canvases.find((q) => q.id === src.canvas); if (!c) return null; const key = JSON.stringify(c), f = FLAT.get(c.id); let pic = f?.key === key ? f.pic : null; if (!pic) { pic = flatten(c); FLAT.set(c.id, { key, pic }); } return { w: c.w, h: c.h, name: c.name, px: true, draw: (x) => x.drawImage(pic, 0, 0) };
}
/** puts the picture in its frame: fill = no empty space, fit = all of it */
export function fitPicture(it, how = 'fill') { const p = pictureOf(it.src); if (!p) return; const a = it.w / p.w, b = it.h / p.h; if (how !== 'centre') it.ps = how === 'fill' ? Math.max(a, b) : Math.min(a, b); it.px = (it.w - p.w * it.ps) / 2; it.py = (it.h - p.h * it.ps) / 2; }

// ---------------------------------------------------------------- items and pages
export function outline(it) { const p = new Path2D(); if (it.path) { for (const [c, ...v] of it.path) { const q = v.map((n, i) => n * (i % 2 ? it.h : it.w)); if (c === 'M') p.moveTo(...q); else if (c === 'L') p.lineTo(...q); else if (c === 'C') p.bezierCurveTo(...q); else p.closePath(); } } else if (it.type === 'ellipse') p.ellipse(it.w / 2, it.h / 2, Math.abs(it.w / 2), Math.abs(it.h / 2), 0, 0, 7); else if (it.type === 'line') { p.moveTo(0, 0); p.lineTo(it.w, it.h); } else p.rect(0, 0, it.w, it.h); return p; }
export function turn(x, it) { x.translate(it.x, it.y); if (it.rot) { x.translate(it.w / 2, it.h / 2); x.rotate(it.rot * Math.PI / 180); x.translate(-it.w / 2, -it.h / 2); } }
export function drawItem(x, d, it, place, all, z, guides) {
  if (it.quiet && hidden(d, it, place, all)) return;
  x.save(); turn(x, it); if (it.op < 1) x.globalAlpha *= it.op; const o = outline(it); if (it.fill && it.type !== 'line') { x.fillStyle = css(it.fill); x.fill(o); }
  if (it.type === 'pic') { const p = pictureOf(it.src); if (p) { x.save(); x.clip(o); x.translate(it.px, it.py); x.scale(it.ps, it.ps); p.draw(x); x.restore(); } else if (guides) { x.strokeStyle = '#8a8a8a88'; x.lineWidth = 0.75 / z; x.beginPath(); x.moveTo(0, 0); x.lineTo(it.w, it.h); x.moveTo(it.w, 0); x.lineTo(0, it.h); x.stroke(); } }
  if (it.type === 'text') { const f = textOf(d, it, place.label, all)?.frames.get(it.id); for (const l of f?.lines || []) { x.save(); x.translate(l.ox, l.oy); drawLine(x, l, z); x.restore(); } }
  if (it.stroke && it.sw > 0) { x.strokeStyle = css(it.stroke); x.lineWidth = it.sw; x.stroke(o); } x.restore();
}
/** everything on one page; x is at the page's corner, in points */
export function drawPage(x, d, p, all, z, guides = false) { for (const it of [...p.under, ...p.items]) drawItem(x, d, it, p, all, z, guides); }
