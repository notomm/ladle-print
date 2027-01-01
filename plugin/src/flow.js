// SPDX-FileCopyrightText: 2027 Tommaso Monaco and the Kitchen Suite contributors
// SPDX-License-Identifier: GPL-3.0-or-later
// Text into lines (no DOM): HarfBuzz shapes each paragraph, then it is broken to the width of the columns. Points everywhere.
import * as hb from 'harfbuzzjs';
import { paraLook, charLook, rulesOf, autoSpans, PAGE_NO, TITLE, VARS, LINE_BREAK } from './model.js';
import { breaks } from './hyphens.js';

/** a font file → what the engine needs. Measures of one em = 1. */
/** line(text) = its glyphs as [glyph, width in font units] */
export function openFont(bytes) { const face = new hb.Face(new hb.Blob(bytes)), font = new hb.Font(face), u = face.upem, e = font.hExtents(); let top = null, cap = null; const high = (c) => { const b = new hb.Buffer(); b.addText(c); b.guessSegmentProperties(); hb.shape(font, b); const g = b.getGlyphInfosAndPositions()[0]?.codepoint; let y = 0; if (g) for (const m of font.glyphToPath(g).matchAll(/-?[\d.]+[ ,](-?[\d.]+)/g)) y = Math.max(y, +m[1]); return y > u * 0.3 ? y / u : Math.min(c === 'd' ? 0.8 : 0.7, e.ascender / u); }; return { /* the height of a d: where InDesign puts the first line */ get tall() { return top ??= high('d'); }, get cap() { return cap ??= high('H'); }, bytes, face, font, u, asc: e.ascender / u, desc: -e.descender / u, paths: new Map(), smcp: face.getTableFeatureTags('GSUB').includes('smcp'), shape(t) { const b = new hb.Buffer(); b.addText(t); b.guessSegmentProperties(); hb.shape(font, b); const L = b.getGlyphInfosAndPositions(); return L.map((q, i) => ({ g: q.codepoint, adv: q.xAdvance / u, dx: q.xOffset / u, dy: q.yOffset / u, t: i && L[i - 1].cluster === q.cluster ? '' : t.slice(q.cluster, L.slice(i).find((v) => v.cluster > q.cluster)?.cluster ?? t.length) })); }, line(t) { const b = new hb.Buffer(); b.addText(t); b.guessSegmentProperties(); hb.shape(font, b); return b.getGlyphInfosAndPositions().map((q) => [q.codepoint, q.xAdvance]); } }; }
const SUB = 0.62, SMALL = 0.74, LOW = /[\p{Ll}]/u, upper = (t) => [...t].map((c) => { const u = c.toUpperCase(); return u.length === c.length ? u : c; }).join('');
let fontFor = null; export const useFonts = (f) => { fontFor = f; };   // (family, style) → openFont()'s result, always something
const SHAPED = new Map(); export const forgetShapes = () => SHAPED.clear();

/** a paragraph as glyphs: { g, at: place in the text, adv, dx, dy, k: look }, looks beside them */
function shape(text, parts, label) {
  const V = label.split('\u0001'), key = JSON.stringify([text, parts, VARS.test(text) ? label : '']), old = SHAPED.get(key); if (old) return old;
  const G = [], looks = []; let p = 0;
  for (const { n, look } of parts) {
    const F = fontFor(look.font, look.style), pos = look.pos === 'super' || look.pos === 'sub', size = look.size * (pos ? SUB : 1), up = pos ? look.size * (look.pos === 'super' ? 0.34 : -0.14) : 0, seg = text.slice(p, p + n), big = looks.push({ ...look, F, size, base: look.size }) - 1; let small = -1;
    const run = (str, base, one, k, feat) => { const sz = looks[k].size, e = sz / F.u, b = new hb.Buffer(); b.addText(str); b.guessSegmentProperties(); hb.shape(F.font, b, feat); for (const q of b.getGlyphInfosAndPositions()) G.push({ g: q.codepoint, at: one ? base : base + q.cluster, adv: q.xAdvance * e + look.track * look.size / 1000, dx: q.xOffset * e, dy: q.yOffset * e + up, k, ...(one ? { u: str[q.cluster] } : {}) }); };
    const put = (str, base, one) => { if (!str) return; if (look.caps === 'all') return run(upper(str), base, one, big); if (look.caps !== 'small') return run(str, base, one, big); if (F.smcp) return run(str, base, one, big, [new hb.Feature('smcp', 1)]);
      let i = 0; while (i < str.length) { const low = LOW.test(str[i]); let j = i + 1; while (j < str.length && LOW.test(str[j]) === low) j++; if (low && small < 0) small = looks.push({ ...looks[big], size: size * SMALL }) - 1; run(low ? upper(str.slice(i, j)) : str.slice(i, j), one ? base : base + i, one, low ? small : big); i = j; } };
    let i = 0; for (const m of seg.matchAll(/[\uE018\uE01A\uE01B\t\u2028]/g)) { put(seg.slice(i, m.index), p + i); if (VARS.test(m[0])) put(V[m[0] === PAGE_NO ? 0 : m[0] === TITLE ? 1 : 2] || (m[0] === PAGE_NO ? '' : '…'), p + m.index, true); else G.push({ g: -1, at: p + m.index, adv: 0, dx: 0, dy: 0, k: big }); i = m.index + 1; } put(seg.slice(i), p + i); p += n;
  }
  const r = { G, looks }; if (SHAPED.size > 6000) SHAPED.clear(); SHAPED.set(key, r); return r;
}
const AFTER = /[-\u2010\u2013\u2014/\u200B]/, TAB = 36;
const hyphenOf = (k) => { const b = new hb.Buffer(); b.addText('-'); b.guessSegmentProperties(); hb.shape(k.F.font, b); const q = b.getGlyphInfosAndPositions()[0]; return { g: q.codepoint, adv: q.xAdvance * k.size / k.F.u }; };
/** the next line from glyph s within w → { e: first glyph of the next line, w, sp: spaces, forced, hy: the hyphen at its end }
 *  o.tight: justified, so spaces may shrink to 80 %; o.hyph: places where words can be divided; o.looks */
function breakLine(text, G, s, w, o) {
  let x = 0, seen = 0, sp = 0, sw = 0, brk = null, i = s; const X = [];      // X = width up to each glyph
  while (i < G.length) { let j = i + 1, a = G[i].adv; while (!G[i].u && j < G.length && G[j].at === G[i].at) a += G[j++].adv; const c = G[i].u ?? text[G[i].at]; X.push([G[i].at, x, i, sp, sw]);
    if (c === LINE_BREAK) return { e: j, w: x, sp, forced: true };
    if (c === ' ') { if (seen === x && brk?.e === i) { /* another space after a space */ } else seen = x; x += a; sp++; brk = { e: j, w: seen, sp: sp - 1, sw }; sw += a; while (j < G.length && (G[j].u ?? text[G[j].at]) === ' ') { x += G[j].adv; sp++; brk = { ...brk, e: ++j }; } i = j; continue; }
    if (c === '\t') { let p = null; for (const t of o.stops || []) if (t[0] - o.x0 > x + 0.5) { p = t; break; } let v = p ? p[0] - o.x0 - x : TAB - (x % TAB); if (p && p[1] !== 'l') { let q = 0; for (let k = j; k < G.length && text[G[k].at] !== '\t' && text[G[k].at] !== LINE_BREAK; k++) q += G[k].adv; v = Math.max(1, v - q * (p[1] === 'c' ? 0.5 : 1)); } a = G[i].adv = v; } const room = w + 0.01 + (o.tight ? sw * 0.2 : 0);
    if (x + a > room && i > s) {
      if (o.hyph && !(o.many && brk?.w > w * 0.6)) { const from = brk?.e ?? s; for (let q = X.length - 1; q >= 0 && X[q][2] > from; q--) { const [t, wx, g, n, ws] = X[q]; if (!o.hyph.has(t)) continue; const h = hyphenOf(o.looks[G[g - 1].k]); if (wx + h.adv <= w + 0.01 + (o.tight ? ws * 0.2 : 0)) return { e: g, w: wx + h.adv, sp: n, hy: { ...h, x: wx, k: G[g - 1].k } }; } }
      return brk || { e: i, w: x, sp }; }
    x += a; if (AFTER.test(c) && j < G.length) brk = { e: j, w: x, sp, sw }; i = j; }
  return { e: G.length, w: text.endsWith(' ') && brk?.e === G.length ? brk.w : x, sp: text.endsWith(' ') && brk?.e === G.length ? brk.sp : sp, last: true };
}
/** boxes = the columns to fill, in order: { w, h, y0: their top on the page }. grid = { start, step }
 *  → { lines, over: where the text no longer fits, or -1 }; line = { box, x, y (baseline), w, a, b (stretch of text), G, looks, s, e, sx: more width per space, asc, desc } */
/** the runs of each paragraph, and a short description of its formatting to compare with */
function pieces(story, T) { const cells = [], sig = []; let ri = 0, used = 0; const R = story.runs, K = R.map((r) => (r.cs || '') + (r.ov ? JSON.stringify(r.ov) : '')); for (let pi = 0; pi < T.length; pi++) { const c = [], len = T[pi].length, p = story.paras[pi]; let need = len, g = p ? p.ps + (p.ov ? JSON.stringify(p.ov) : '') : ''; while (need > 0 && R[ri]) { const n = Math.min(need, R[ri].n - used); c.push([len - need, n, R[ri]]); g += '|' + n + K[ri]; need -= n; used += n; if (used >= R[ri].n) { ri++; used = 0; } } const end = R[ri] || R.at(-1) || story.blank || {}; g += '|' + (end.cs || '') + (end.ov ? JSON.stringify(end.ov) : ''); cells.push({ cells: c, end }); sig.push(g); if (R[ri] && ++used >= R[ri].n) { ri++; used = 0; } } return { cells, sig }; }
export function flow(d, story, boxes, grid, label = '', old = null) {
  let hyphens = 0, bi = 0, y = 0, top = true, at = 0, from = 0, tail = 0; const rules = new Map(), T = story.text.split('\n'), N = T.length, { cells: C, sig } = pieces(story, T);
  // what is the same as last time is not laid out again: the paragraphs before the change, and those after it once they start in the same place
  if (old) { const n = Math.min(N, old.T.length); while (from < n && T[from] === old.T[from] && sig[from] === old.sig[from]) from++; if (from === N && N === old.T.length) return old; while (tail < n - from && T[N - 1 - tail] === old.T[old.T.length - 1 - tail] && sig[N - 1 - tail] === old.sig[old.T.length - 1 - tail]) tail++; from = Math.min(from, old.marks.length - 1); while (from > 0 && old.looked[from - 1]?.stick) from--; from = Math.max(0, from - 1); while (from > 0 && old.looked[from - 1]?.stick) from--; }
  const m0_ = old?.marks[from], lines = m0_ ? old.lines.slice(0, m0_.n) : [], marks = m0_ ? old.marks.slice(0, from) : [], looked = m0_ ? old.looked.slice(0, from) : [], force = new Map(m0_ ? [...old.force].filter(([k]) => k < from) : []), back = old ? old.T.length - N : 0, rest = N - tail; if (m0_) ({ hyphens, bi, y, top, at } = m0_); else from = 0;
  const end = (over) => ({ lines, over, T, sig, marks, looked, force });
  /** paragraph p starts again, with line n at the top of the next column; once for each place, so it always ends */
  const again = (p, n) => { const F = force.get(p) || force.set(p, new Set()).get(p); if (F.has(n)) return false; F.add(n); const m = marks[p]; ({ hyphens, bi, y, top, at } = m); lines.length = m.n; return true; };
  for (let pi = from; pi < N; pi++) { marks[pi] = { hyphens, bi, y, top, at, n: lines.length }; const o = pi >= rest && old.marks[pi + back];
    if (o && o.bi === bi && o.top === top && Math.abs(o.y - y) < 1e-6 && o.hyphens === hyphens && !(pi && looked[pi - 1].stick)) { const da = at - o.at; for (let i = o.n; i < old.lines.length; i++) { const l = old.lines[i]; l.at += da; l.a += da; l.b += da; l.pi -= back; lines.push(l); } const dn = marks[pi].n - o.n; for (let k = pi + back; k < old.marks.length; k++) { const m = old.marks[k]; marks[k - back] = { ...m, at: m.at + da, n: m.n + dn }; looked[k - back] = old.looked[k]; if (old.force.has(k)) force.set(k - back, old.force.get(k)); } return end(old.over < 0 ? -1 : old.over + da); }
    const text = T[pi], P = (looked[pi] ||= paraLook(d, story.paras[pi] || { ps: 'body' })), parts = [], cells = C[pi].cells, endLook = charLook(d, P, C[pi].end);
    const id = story.paras[pi]?.ps, A = autoSpans(text, rules.get(id) || rules.set(id, rulesOf(d, id)).get(id)); for (const [c, n, r] of cells) { const Q = [...new Set([c, c + n, ...A.flatMap(([x, y]) => [x, y]).filter((v) => v > c && v < c + n)])].sort((x, y) => x - y); for (let k = 0; k + 1 < Q.length; k++) parts.push({ n: Q[k + 1] - Q[k], look: charLook(d, P, r, A.filter(([x, y]) => x <= Q[k] && y > Q[k]).map((v) => v[2])) }); }
    if (P.brk && !force.get(pi)?.has(0) && boxes[bi]) { const f = boxes[bi].it, right = P.brk === 'right'; if (!top || (right && boxes[bi].left)) { do bi++; while (boxes[bi] && ((P.brk !== 'col' && boxes[bi].it === f) || (right && boxes[bi].left))); top = true; y = 0; } } const stops = P.tabs || P.first < 0 ? [...(P.tabs || []), ...(P.first < 0 ? [[P.left, 'l']] : [])].sort((a, b) => a[0] - b[0]) : null;
    const drop = P.drop > 1 && text.length > 1 ? Math.min(text.length - 1, (/^[«»“”"'‘’(\[¿¡—–]\s?/u.exec(text)?.[0].length || 0) + (P.dropc || 1)) : 0; if (drop) { const k = parts.findIndex((q, i) => parts.slice(0, i + 1).reduce((v, r) => v + r.n, 0) >= drop), before = parts.slice(0, k).reduce((v, r) => v + r.n, 0), q = parts[k], F = fontFor(q.look.font, q.look.style), lead = P.lead || P.size * 1.2, B0 = fontFor(P.font, P.style), big = { ...q.look, size: ((P.drop - 1) * lead + B0.cap * P.size) / F.cap }; parts.splice(0, k + 1, { n: drop, look: big }, ...(before + q.n > drop ? [{ n: before + q.n - drop, look: q.look }] : [])); }
    const { G, looks } = shape(text, parts, label); let s = 0, n = 0, dw = 0, dy = 0, low = 0; if (drop) { while (s < G.length && G[s].at < drop) dw += G[s++].adv; dw += P.size * 0.12; dy = (P.drop - 1) * (P.lead || P.size * 1.2); } const hyph = P.hyph || text.includes('\u00AD') ? breaks(text, P.hyph ? P.lang : '') : null;
    for (;;) {
      if (!top && force.get(pi)?.has(n)) { bi++; top = true; y = 0; }
      if (bi >= boxes.length) return end(at + (n ? G[s]?.at ?? 0 : 0));
      const B = boxes[bi], ind = P.left + (n ? 0 : P.first); let sx = 0, sw = B.w, floor = 0; const inset_ = drop && n < P.drop ? dw : 0;
      if (B.out) { const k = looks[G[s]?.k] || { ...endLook, F: fontFor(endLook.font, endLook.style) }, z = k.base || k.size, A = k.F.tall * z, de = k.F.desc * z; for (let t = 0; t < 99; t++) { const b = Math.max(floor + A, top ? A : y + (k.lead || z * 1.2) + (n ? 0 : P.before)), O = B.out.filter((q) => q[1] < b + de && q[3] > b - A).sort((a, c) => a[0] - c[0]); sx = 0; sw = B.w; if (!O.length) break; let x = 0, best = [0, -1]; for (const q of [...O, [B.w, 0, B.w]]) { if (q[0] - x > best[1]) best = [x, Math.min(B.w, q[0]) - x]; x = Math.max(x, q[2]); } [sx, sw] = best; if (sw >= Math.max(24, z * 2.5) && sw - ind - P.right > z) break; floor = Math.min(...O.map((q) => q[3])); sx = 0; sw = B.w; if (floor > B.h) break; } }
      const W = Math.max(1, sw - ind - P.right - inset_), L = G.length ? breakLine(text, G, s, W, { tight: P.align === 'justify', hyph, many: hyphens >= 3, looks, stops, x0: ind }) : { e: 0, w: 0, sp: 0, last: true }; let asc = 0, desc = 0, lead = 0, tall = 0; const meas = (l, F) => { const z = l.base || l.size; asc = Math.max(asc, F.asc * z); tall = Math.max(tall, F.tall * z); desc = Math.max(desc, F.desc * z); lead = Math.max(lead, l.lead || z * 1.2); };
      if (L.e > s) { const K = new Set(); for (let i = s; i < L.e; i++) K.add(G[i].k); for (const k of K) meas(looks[k], looks[k].F); } else meas(endLook, fontFor(endLook.font, endLook.style));
      let by = top ? tall + (n ? 0 : P.sink || 0) : y + lead + (n ? 0 : P.before); if (floor) by = Math.max(by, floor + tall); if (P.grid && grid?.step > 0) { const abs = B.y0 + by; by = Math.ceil((abs - grid.start) / grid.step - 1e-4) * grid.step + grid.start - B.y0; }
      if (by + (n || !drop ? 0 : dy) > B.h + 0.01) { bi++; top = true; y = 0; continue; }
      const free = W - L.w, full = P.align === 'justify' && (free < 0 || (!L.last && !L.forced)), x = sx + ind + inset_ + (P.align === 'center' ? free / 2 : P.align === 'right' ? free : 0);
      if (!n && drop) { low = by + dy; lines.push({ box: bi, first: top, x: sx + ind, y: by + dy, w: dw, a: at, b: at + drop, at, G, looks, s: 0, e: s, sx: 0, sp: 0, asc: looks[G[0]?.k]?.F.cap * looks[G[0]?.k]?.size || asc, desc: 0, pi, text, drop: true }); }
      lines.push({ box: bi, first: top, x, y: by, w: L.w, a: at + (G[s]?.at ?? 0), b: at + (L.e < G.length ? G[L.e].at : text.length), at, G, looks, s, e: L.e, sx: full && L.sp ? free / L.sp : 0, sp: L.sp, hy: L.hy, asc, desc, pi, text });
      hyphens = L.hy ? hyphens + 1 : 0; y = by; top = false; s = L.e; n++; if (s >= G.length) break;
    }
    // no line alone: the first one goes with the next, the last one gets company; a heading stays with what follows
    const m0 = marks[pi].n, mine = lines.length - m0, l0 = lines[m0], tail = mine && lines.at(-1).box; if (P.keep && mine > 1 && tail !== l0.box) { let last = 0, before = 0; for (let i = lines.length - 1; i >= m0; i--) { if (lines[i].box === tail) last++; else if (lines[i].box === lines[lines.length - 1 - last].box) before++; else break; } const head = lines.slice(m0).filter((l) => l.box === l0.box).length; let to = -1; if (head === 1 && !l0.first) to = 0; else if (last === 1) to = before > 2 || (before === 2 && l0.first) ? mine - 2 : before === 2 && !l0.first && head === 2 ? 0 : mine - 2; if (to >= 0 && !(to === 0 && l0.first) && again(pi, to)) { pi--; continue; } }
    if (pi && looked[pi - 1].stick && l0?.first && m0) { let c = pi - 1; while (c && looked[c - 1].stick && lines[marks[c].n - 1]?.box === lines[marks[c].n].box) c--; const q = lines[marks[c].n]; if (q && !q.first && q.box !== l0.box && again(c, 0)) { pi = c - 1; continue; } }
    if (drop && n < P.drop) y = Math.max(y, low); y += P.after; at += text.length + 1;
  }
  return end(-1);
}
/** every glyph of a line: f(glyph, x, look) */
export function glyphs(l, f) { let x = l.x, n = 0; for (let i = l.s; i < l.e; i++) { const g = l.G[i]; f(g, x, l.looks[g.k]); x += g.adv; if ((g.u ?? l.text[g.at]) === ' ' && n < l.sp) { x += l.sx; n++; } } if (l.hy) { f({ g: l.hy.g, at: -1, adv: l.hy.adv, dx: 0, dy: 0 }, x, l.looks[l.hy.k]); } return x; }
/** where the cursor stands in a line, before letter i of the story; letters joined in one glyph share its width */
export function xOf(l, i) { let X = null, px = l.x, pa = null; const end = glyphs(l, (g, x) => { if (X !== null || g.at < 0) return; const a = l.at + g.at; if (a >= i) X = a === i || pa === null || pa === a ? x : px + (x - px) * (i - pa) / (a - pa); if (a !== pa) { px = x; pa = a; } }); return X ?? (pa !== null && i < l.b ? px + (end - px) * (i - pa) / (l.b - pa) : end); }
export function indexAt(l, x) { let best = l.a, d = Infinity; const last = l.e < l.G.length ? l.b - 1 : l.b; for (let i = l.a; i <= Math.max(l.a, last); i++) { const q = Math.abs(xOf(l, i) - x); if (q < d) { d = q; best = i; } } return best; }
