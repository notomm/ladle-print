// SPDX-FileCopyrightText: 2027 Tommaso Monaco and the Kitchen Suite contributors
// SPDX-License-Identifier: GPL-3.0-or-later
// The layout (no DOM). It lives in P.doc.plugins['ladle-print'], measures are points (1/72 inch), colours are CMYK in percent.
// layout = { v, w, h, facing, bleed, slug, start?: number of the first page, title?, main?: the story of the book itself, preset?, grid: { start, step }, parents, pages, stories, styles, assets }
// parent = { id, name, m: { t, b, i, o }, cols, gap, L: [items], R: [items] }   (without facing pages only R is used)
// page   = { id, parent, items, guides?: { v, h } }; items sit on their page, x and y from its top-left corner
// item   = { id, type: text|pic|rect|ellipse|line, x, y, w, h, rot, fill, stroke, sw, lock, from?: the parent item it replaces }
//          op?: opacity 0…1 · path?: a shape of its own, [['M'|'L'|'C', x, y…], ['Z']] with 0…1 across and down the box · wrap?: { t, l, b, r, jump? } text runs around it, at this distance
//          text: story, cols, gap, inset (a number or [t, l, b, r]), va, nowrap? · pic: src: { asset | piece | canvas }, px, py, ps (the picture's place and scale in the frame), want?: { name, x, y, w, h } a picture that is still to be found
//          quiet?: on a parent: not drawn where a chapter starts or the page has no text
// styles = { para: [{ id, name, based, next?, p, nest?, grep?, head?: its text is the chapter's name, role?: what it is in a ready-made layout }], char: [{ id, name, based, p }] }; p holds only what the style says itself
//          nest = [{ cs, n, to: char|word|sentence|text, ch? }] one after the other from the start of the paragraph, grep = [{ re, cs }]
// story  = { text, blank?, runs: [{ n, cs?, ov? }], paras: [{ ps, ov? }], frames: [item ids, in reading order] }
export const MM = 72 / 25.4, GAP = 70, PAGE_NO = '\uE018', CHAPTER = '\uE01A', TITLE = '\uE01B', VARS = /[\uE018\uE01A\uE01B]/, LINE_BREAK = '\u2028';
export const SIZES = { a4: [210, 297], a5: [148, 210], b5: [176, 250], letter: [215.9, 279.4], magazine: [210, 280], book: [152.4, 228.6], pocket: [110, 180], square: [210, 210] };
export const nid = (p = 'x') => p + Math.random().toString(36).slice(2, 9);
export const BASE = { font: 'Crimson Text', style: 'Regular', size: 11, lead: 0, track: 0, color: [0, 0, 0, 100], align: 'left', before: 0, after: 0, left: 0, right: 0, first: 0, grid: false, caps: '', pos: '', under: false, hyph: false, lang: 'en-us', keep: false, stick: false, tabs: null, brk: '', sink: 0, drop: 0, dropc: 1 };
export const PARA = ['align', 'before', 'after', 'left', 'right', 'first', 'grid', 'hyph', 'lang', 'keep', 'stick', 'tabs', 'brk', 'sink', 'drop', 'dropc'];
export const newStory = (text = '', frames = []) => ({ text, runs: text ? [{ n: text.length }] : [], paras: text.split('\n').map(() => ({ ps: 'body' })), frames });
export function newLayout(o) {
  return { v: 1, w: o.w, h: o.h, facing: !!o.facing, bleed: o.bleed, slug: 0, grid: { start: o.m.t, step: 14 }, parents: [{ id: nid('m'), name: 'A', m: o.m, cols: o.cols, gap: o.gap, L: [], R: [] }], pages: [], stories: {},
    styles: { para: [{ id: 'body', name: 'Body', based: null, p: { hyph: true, lang: o.lang || 'en-us', keep: true } }], char: [] }, assets: [] };
}
export const addPages = (d, n, at = d.pages.length, parent = d.parents[0]?.id) => { const L = Array.from({ length: n }, () => ({ id: nid('p'), parent, items: [] })); d.pages.splice(at, 0, ...L); return L; };
export const parentOf = (d, page) => d.parents.find((m) => m.id === page.parent) || null;
export const sideOf = (d, i) => (d.facing && i % 2 ? 'L' : 'R');
/** page numbers, two by two: the first page is alone, on the right */
export const spreads = (d) => { const L = []; d.pages.forEach((p, i) => { if (!d.facing || i % 2 || !i) L.push([i]); else L.at(-1).push(i); }); return L; };
/** every page as it lies on the pasteboard: { id, x, y, side, items, under: the parent's items, m, cols, gap, label, page | parent, row } */
export function places(d, parentId = null) {
  const H = d.h + GAP + d.bleed * 2; if (parentId) { const m = d.parents.find((q) => q.id === parentId); return m ? (d.facing ? ['L', 'R'] : ['R']).map((s) => ({ id: m.id + s, x: s === 'L' ? -d.w : 0, y: 0, side: s, items: m[s], under: [], m: m.m, cols: m.cols, gap: m.gap, label: m.name, parent: m, row: 0 })) : []; }
  return spreads(d).flatMap((S, row) => S.map((i) => { const page = d.pages[i], m = parentOf(d, page), side = sideOf(d, i), gone = new Set(page.items.map((q) => q.from).filter(Boolean)); return { id: page.id, i, x: side === 'L' ? -d.w : 0, y: row * H, side, items: page.items, under: m ? m[side].filter((q) => !gone.has(q.id)) : [], m: m?.m || { t: 36, b: 36, i: 36, o: 36 }, cols: m?.cols || 1, gap: m?.gap || 12, label: String(i + (d.start ?? 1)), page, row }; }));
}
/** the guides of a page { v, h }; a parent has them for each side */
export const guidesOf = (p, make = false) => { const o = p.page || p.parent; if (make) o.guides ||= p.page ? { v: [], h: [] } : {}; if (p.page) return o.guides; if (make) o.guides[p.side] ||= { v: [], h: [] }; return o.guides?.[p.side]; };
/** the type area of a page */
export const area = (d, p) => { const l = p.side === 'L' ? p.m.o : p.m.i, r = p.side === 'L' ? p.m.i : p.m.o; return { x: l, y: p.m.t, w: Math.max(1, d.w - l - r), h: Math.max(1, d.h - p.m.t - p.m.b) }; };
export const columns = (a, n, gap) => { const w = (a.w - gap * (n - 1)) / n; return Array.from({ length: n }, (_, i) => [a.x + i * (w + gap), a.x + i * (w + gap) + w]); };
export function* allItems(d) { for (const p of d.pages) for (const it of p.items) yield [it, p.items, p]; for (const m of d.parents) for (const s of ['L', 'R']) for (const it of m[s]) yield [it, m[s], m]; }
export const findItem = (d, id) => { for (const q of allItems(d)) if (q[0].id === id) return q; return null; };
export const newItem = (type, o) => ({ id: nid('i'), type, x: 0, y: 0, w: 100, h: 100, rot: 0, fill: null, stroke: null, sw: 1, ...(type === 'text' ? { cols: 1, gap: 12, inset: 0, va: 'top' } : type === 'pic' ? { src: null, px: 0, py: 0, ps: 1 } : {}), ...o });
/** the four distances between a text frame and its text: top, left, bottom, right */
export const insets = (it) => (Array.isArray(it.inset) ? it.inset : [it.inset, it.inset, it.inset, it.inset].map((v) => v || 0));
/** where text may not go on a frame's page: { frame id → [[x0, y0, x1, y1]] } for frames that have such things near them, or null */
export function obstacles(d, ids) {
  const out = {}; let any = false; const put = (L, under) => { const W = [...L, ...under].filter((q) => q.wrap); if (!W.length) return; for (const f of L) { if (!ids.has(f.id) || f.nowrap || f.rot) continue; const B = W.filter((q) => q !== f).map((q) => { const a = (q.rot || 0) * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), w = q.w * c + q.h * s, h = q.w * s + q.h * c, cx = q.x + q.w / 2, cy = q.y + q.h / 2, k = q.wrap; return [k.jump ? -1e5 : cx - w / 2 - k.l, cy - h / 2 - k.t, k.jump ? 1e5 : cx + w / 2 + k.r, cy + h / 2 + k.b]; }).filter((b) => b[0] < f.x + f.w && b[2] > f.x && b[1] < f.y + f.h && b[3] > f.y); if (B.length) { out[f.id] = B; any = true; } } };
  d.pages.forEach((p, i) => { const m = parentOf(d, p), gone = m && new Set(p.items.map((q) => q.from)); put(p.items, m ? m[sideOf(d, i)].filter((q) => q.wrap && !gone.has(q.id)) : []); }); for (const m of d.parents) for (const s of ['L', 'R']) put(m[s], []); return any ? out : null;
}
/** the files the layout needs, for Ladle to save */
export function usedFiles(d) { const s = new Set(Object.keys(d.fonts || {})); for (const [it] of allItems(d)) if (it.src?.asset) s.add(it.src.asset); return [...s]; }

// ---------------------------------------------------------------- frames and stories
/** takes items away; a story whose frames are all gone goes too, otherwise its text flows on into the next frame */
export function removeItems(d, ids) { const S = new Set(ids); for (const [, L] of [...allItems(d)]) for (let i = L.length - 1; i >= 0; i--) if (S.has(L[i].id)) L.splice(i, 1); tidyStories(d); }
export function tidyStories(d) { const have = new Set(); for (const [it] of allItems(d)) have.add(it.id); for (const [k, s] of Object.entries(d.stories)) { s.frames = s.frames.filter((f) => have.has(f)); if (!s.frames.length) delete d.stories[k]; } }
/** text goes on from frame a into frame b (an empty one, or one of its own story that comes later) */
export function link(d, a, b) { const A = findItem(d, a)[0], B = findItem(d, b)[0]; if (a === b || A.story === B.story) return false; const sb = d.stories[B.story]; if (!sb || sb.text || sb.frames.length > 1) return false; const s = d.stories[A.story]; delete d.stories[B.story]; B.story = A.story; s.frames.splice(s.frames.indexOf(a) + 1, 0, b); return true; }
/** cuts the thread after a frame: the frames that follow keep no text */
export function unlink(d, a) { const s = d.stories[findItem(d, a)[0].story], rest = s.frames.splice(s.frames.indexOf(a) + 1); if (!rest.length) return false; const k = nid('s'); d.stories[k] = newStory('', rest); for (const f of rest) findItem(d, f)[0].story = k; return true; }
/** a copy of items with ids of their own; a copied text frame gets all the text of its story */
export function copyItems(d, items) { return structuredClone(items).map((it) => { it.id = nid('i'); delete it.from; if (it.type === 'text') { const k = nid('s'), s = d.stories[it.story] || newStory(); d.stories[k] = { ...structuredClone(s), frames: [it.id] }; it.story = k; } return it; }); }
export function dropPages(d, idx) { const S = new Set(idx.map((i) => d.pages[i].id)); d.pages = d.pages.filter((p) => !S.has(p.id)); tidyStories(d); }

// ---------------------------------------------------------------- text and its formatting
const same = (a, b) => a.cs === b.cs && JSON.stringify(a.ov || {}) === JSON.stringify(b.ov || {});
const clean = (r) => { if (r.ov && !Object.keys(r.ov).length) delete r.ov; if (!r.cs) delete r.cs; return r; };
const merge = (L) => { const o = []; for (const r of L) { if (!r.n) continue; if (o.length && same(o.at(-1), r)) o.at(-1).n += r.n; else o.push({ ...r }); } return o; };
function cut(runs, at) { let p = 0; for (let i = 0; i < runs.length; i++) { if (p === at) return i; if (at < p + runs[i].n) { const r = runs[i]; runs.splice(i, 1, { ...r, n: at - p }, { ...r, n: p + r.n - at }); return i + 1; } p += runs[i].n; } return runs.length; }
export const runAt = (s, i) => { let p = 0; for (const r of s.runs) { p += r.n; if (i < p) return r; } return s.runs.at(-1) || { ...s.blank, n: 0 }; };
export const paraAt = (s, i) => { let n = 0; for (let k = s.text.indexOf('\n'); k >= 0 && k < i; k = s.text.indexOf('\n', k + 1)) n++; return n; };
export function replace(s, a, b, str, look = null) {
  const r = look || runAt(s, Math.max(0, a - 1)), pi = paraAt(s, a), gone = s.text.slice(a, b).split('\n').length - 1, more = str.split('\n').length - 1, i = cut(s.runs, a), j = cut(s.runs, b);
  s.runs.splice(i, j - i, clean({ n: str.length, cs: r.cs, ov: r.ov && { ...r.ov } })); s.runs = merge(s.runs); s.paras.splice(pi + 1, gone); s.paras.splice(pi + 1, 0, ...Array.from({ length: more }, () => structuredClone(s.paras[pi]))); s.text = s.text.slice(0, a) + str + s.text.slice(b);
}
/** formatting of a stretch of text: what belongs to paragraphs goes on whole paragraphs; undefined takes a change away */
export function format(s, a, b, patch) {
  const para = {}, char = {}; for (const [k, v] of Object.entries(patch)) (PARA.includes(k) ? para : char)[k] = v; const put = (r, p) => { const ov = { ...r.ov }; for (const [k, v] of Object.entries(p)) if (v === undefined) delete ov[k]; else ov[k] = v; r.ov = ov; return clean(r); };
  if (Object.keys(para).length) for (let i = paraAt(s, a); i <= paraAt(s, Math.max(a, b)); i++) { put(s.paras[i], para); }
  if (Object.keys(char).length && !s.text) s.blank = put({ ...s.blank }, char);      // an empty frame remembers how its text will look
  if (Object.keys(char).length && b > a) { const i = cut(s.runs, a), j = cut(s.runs, b); for (let k = i; k < j; k++) put(s.runs[k], char); s.runs = merge(s.runs); }
}
const chain = (L, id, seen = new Set()) => { const q = L.find((x) => x.id === id); if (!q || seen.has(id)) return {}; seen.add(id); return { ...(q.based ? chain(L, q.based, seen) : {}), ...q.p }; };
export const styleLook = (d, kind, id) => chain(d.styles[kind], id);
export const paraLook = (d, p) => ({ ...BASE, ...chain(d.styles.para, p.ps), ...p.ov });
/** P = the paragraph's look, auto = character styles that nested and GREP styles put there */
export const charLook = (d, P, r, auto = []) => ({ ...P, ...Object.assign({}, ...auto.map((id) => chain(d.styles.char, id))), ...(r.cs ? chain(d.styles.char, r.cs) : {}), ...r.ov });

// ---------------------------------------------------------------- styles
const rule = (d, id, key, seen = new Set()) => { const q = d.styles.para.find((x) => x.id === id); if (!q || seen.has(id)) return []; seen.add(id); return q[key] || (q.based ? rule(d, q.based, key, seen) : []); };
export const rulesOf = (d, id) => ({ nest: rule(d, id, 'nest'), grep: rule(d, id, 'grep') });
const SET = { w: '\\p{L}\\p{M}\\p{N}_', l: '\\p{Ll}', u: '\\p{Lu}', alpha: '\\p{L}', digit: '\\d', alnum: '\\p{L}\\p{N}', upper: '\\p{Lu}', lower: '\\p{Ll}', punct: '\\p{P}', space: '\\s' }, W = `[${SET.w}]`, EDGE = { '<': `(?<!${W})(?=${W})`, '>': `(?<=${W})(?!${W})` }, RX = new Map();
/** InDesign's GREP as a JavaScript pattern: accented letters count as letters, \\< \\> \\l \\u [[:alpha:]] and (?i) work. Throws when it is not valid */
export function grep(src) {
  let q = RX.get(src); if (q) { if (q instanceof Error) throw q; return q; } let s = src, f = 'gu', o = '', set = false; const m = /^\(\?([ims]+)\)/.exec(s); if (m) { s = s.slice(m[0].length); f += [...new Set(m[1])].join(''); }
  for (let i = 0; i < s.length; i++) { const c = s[i], n = s[i + 1]; if (c === '\\' && n !== undefined) { i++; if (n === 'w' || n === 'l' || (n === 'u' && !/^[0-9a-f{]/i.test(s[i + 1] || ''))) o += set ? SET[n] : `[${SET[n]}]`; else if (n === 'W') o += `[^${SET.w}]`; else if (EDGE[n] && !set) o += EDGE[n]; else if (n === 'b' && !set) o += `(?:${EDGE['<']}|${EDGE['>']})`; else if (/[a-zA-Z0-9]/.test(n) || /[\^$\\.*+?()[\]{}|/-]/.test(n)) o += n === '-' && !set ? '-' : c + n; else o += n; continue; }
    if (set && c === '[' && n === ':') { const k = /^\[:(\w+):\]/.exec(s.slice(i)); if (k && SET[k[1]]) { o += SET[k[1]]; i += k[0].length - 1; continue; } } if (c === '[' && !set) set = true; else if (c === ']') set = false; else if (c === '[' && set) { o += '\\['; continue; } o += c; }
  try { q = new RegExp(o, f); } catch (e) { q = new Error(e.message.replace(/^.*: /, '')); } RX.set(src, q); if (q instanceof Error) throw q; return q;
}
/** the stretches of a paragraph that get a character style by themselves → [[from, to, style]], GREP after nested */
export function autoSpans(text, { nest, grep: G }) {
  const out = []; let at = 0; for (const r of nest) { if (at >= text.length) break; const n = Math.max(1, r.n || 1); let e = at; if (r.to === 'char') e = at + n; else if (r.to === 'text') { let k = at - 1, ch = r.ch || ':'; for (let i = 0; i < n; i++) { const q = text.indexOf(ch, k + 1); if (q < 0) { k = -1; break; } k = q + ch.length - 1; } e = k < at ? text.length : k + 1; } else { const re = r.to === 'word' ? /\S+\s*/gy : /[^.!?…]*(?:[.!?…]+["'”’»)]*\s*|$)/gy; re.lastIndex = at; for (let i = 0; i < n && re.lastIndex < text.length; i++) { const m = re.exec(text); if (!m?.[0]) break; e = re.lastIndex; } } e = Math.min(text.length, e); if (r.cs && e > at) out.push([at, e, r.cs]); at = Math.max(at, e); }
  for (const r of G) { if (!r.cs || !r.re) continue; let re; try { re = grep(r.re); } catch { continue; } re.lastIndex = 0; for (const m of text.matchAll(re)) if (m[0]) out.push([m.index, m.index + m[0].length, r.cs]); } return out;
}
export const nextOf = (d, id) => { const n = d.styles.para.find((s) => s.id === id)?.next; return d.styles.para.some((s) => s.id === n) ? n : id; };
/** is something in this stretch different from its styles? */
export function overrides(s, a, b) { for (let i = paraAt(s, a); i <= paraAt(s, Math.max(a, b)); i++) if (s.paras[i]?.ov) return true; const [x, y] = paraSpan(s, a, b); let p = 0; for (const r of s.runs) { if (r.ov && p < y && p + r.n > x) return true; p += r.n; } return !s.text && !!s.blank?.ov; }
/** whole paragraphs around a stretch */
export const paraSpan = (s, a, b) => { const e = s.text.indexOf('\n', Math.max(a, b)); return [s.text.lastIndexOf('\n', a - 1) + 1, e < 0 ? s.text.length : e]; };
/** back to the styles alone; character styles stay */
export function clearOverrides(s, a, b) { const sel = b > a && paraAt(s, a) === paraAt(s, b) && !(a === paraSpan(s, a, b)[0] && b === paraSpan(s, a, b)[1]), [x, y] = sel ? [a, b] : paraSpan(s, a, b); if (!sel) for (let i = paraAt(s, a); i <= paraAt(s, Math.max(a, b)); i++) delete s.paras[i].ov; if (y > x) { const i = cut(s.runs, x), j = cut(s.runs, y); for (let k = i; k < j; k++) delete s.runs[k].ov; s.runs = merge(s.runs); } if (!s.text) delete s.blank; }
export function setPara(s, a, b, id) { for (let i = paraAt(s, a); i <= paraAt(s, Math.max(a, b)); i++) s.paras[i].ps = id; }
export function setChar(s, a, b, id) { if (!s.text) s.blank = clean({ ...s.blank, cs: id || undefined }); if (b <= a) return; const i = cut(s.runs, a), j = cut(s.runs, b); for (let k = i; k < j; k++) { s.runs[k].cs = id || undefined; clean(s.runs[k]); } s.runs = merge(s.runs); }
/** the style takes over how the selected text looks now */
export function redefine(d, s, i) { const p = s.paras[paraAt(s, i)], q = d.styles.para.find((x) => x.id === p.ps), r = runAt(s, i); if (!q) return; const [x, y] = paraSpan(s, i, i); q.p = { ...q.p, ...p.ov, ...(r.cs ? {} : r.ov) }; delete p.ov; if (!r.cs && r.ov) { const was = JSON.stringify(r.ov), a = cut(s.runs, x), b = cut(s.runs, y); for (let k = a; k < b; k++) if (JSON.stringify(s.runs[k].ov) === was) delete s.runs[k].ov; s.runs = merge(s.runs); } }
export function dropStyle(d, kind, id) {
  const L = d.styles[kind], q = L.find((x) => x.id === id), to = kind === 'para' ? (q.based && q.based !== id ? q.based : 'body') : null; L.splice(L.indexOf(q), 1); for (const x of L) { if (x.based === id) { x.p = { ...q.p, ...x.p }; x.based = q.based || null; } if (x.next === id) delete x.next; }
  for (const s of Object.values(d.stories)) { if (kind === 'para') { for (const p of s.paras) if (p.ps === id) p.ps = to; } else { for (const r of [...s.runs, s.blank || {}]) if (r.cs === id) delete r.cs; s.runs = merge(s.runs); } } if (kind === 'char') for (const x of d.styles.para) { for (const k of ['nest', 'grep']) if (x[k]) x[k] = x[k].map((r) => (r.cs === id ? { ...r, cs: null } : r)); }
}
/** may a be based on b without going round in a circle? */
export const canBase = (d, kind, a, b) => { for (let q = b, n = 0; q && n < 99; n++) { if (q === a) return false; q = d.styles[kind].find((x) => x.id === q)?.based; } return true; };
export const styleName = (d, kind, name) => { const H = new Set(d.styles[kind].map((s) => s.name)); let n = name, i = 2; while (H.has(n)) n = `${name} ${i++}`; return n; };
/** text with formatting: { text, runs, paras: [{ ps? }] } at a … b */
export function insertRich(s, a, b, R) { const empty = paraSpan(s, a, a)[0] === a && (b >= paraSpan(s, a, b)[1]), pi = paraAt(s, a); replace(s, a, b, R.text); const i = cut(s.runs, a), j = cut(s.runs, a + R.text.length); s.runs.splice(i, j - i, ...structuredClone(R.runs)); s.runs = merge(s.runs); R.paras.forEach((p, k) => { if (!p || (!k && !empty)) return; const q = s.paras[pi + k]; if (q && p.ps) { q.ps = p.ps; if (p.ov) q.ov = structuredClone(p.ov); else delete q.ov; } }); }
export function takeRich(s, a, b) { const c = { runs: structuredClone(s.runs) }, i = cut(c.runs, a), j = cut(c.runs, b); return { text: s.text.slice(a, b), runs: c.runs.slice(i, j), paras: structuredClone(s.paras.slice(paraAt(s, a), paraAt(s, b) + 1)) }; }
