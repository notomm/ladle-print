// SPDX-FileCopyrightText: 2027 Tommaso Monaco and the Kitchen Suite contributors
// SPDX-License-Identifier: GPL-3.0-or-later
// As many pages as a text needs: linked frames as large as the margins, on empty pages first, then on new ones.
import * as M from './model.js'; import { textOf } from './paint.js';
/** s = a story of d; spare: also take away the pages it no longer needs → pages made (less than 0: taken away) */
export function fill(d, s, spare = false) {
  let made = 0; const all = () => { const m = new Map(); for (const [q] of M.allItems(d)) m.set(q.id, q); return m; }, sid = Object.keys(d.stories).find((k) => d.stories[k] === s), res = () => textOf(d, M.findItem(d, s.frames.at(-1))[0], '', all()), fresh = [], added = new Set(); let r = res();
  for (let k = 0; k < 300 && r.res.over >= 0 && made < 2000; k++) { const last = s.frames.at(-1), at = d.pages.findIndex((p) => p.items.some((q) => q.id === last)); if (at < 0) return made; const lines = r.res.lines.filter((l) => l.frame === last), per = fresh.length && lines.length ? Math.max(200, lines.at(-1).b - lines[0].a) : 1500, n = Math.max(1, Math.min(300, Math.ceil((s.text.length - r.res.over) / per))), N = []; let q = at + 1; while (N.length < n && d.pages[q] && !d.pages[q].items.length) N.push(d.pages[q++]);
    if (N.length < n) { const Q = M.addPages(d, n - N.length, q, d.pages[at].parent); made += Q.length; for (const p of Q) added.add(p); N.push(...Q); } const PL = M.places(d);
    for (const pg of N) { const p = PL.find((v) => v.page === pg), f = M.newItem('text', { ...M.area(d, p), cols: p.cols, gap: p.gap, story: sid }); pg.items.push(f); s.frames.push(f.id); fresh.push(pg); } r = res(); }
  for (const pg of [...fresh].reverse()) { const f = pg.items[0]; if (r.frames.get(f.id)?.lines.length) break; s.frames.pop(); if (added.has(pg)) { d.pages.splice(d.pages.indexOf(pg), 1); made--; } else pg.items = []; }
  if (spare) for (let k = s.frames.length - 1; k > 0; k--) { const id = s.frames[k]; if (r.frames.get(id)?.lines.length) break; const i = d.pages.findIndex((p) => p.items.some((q) => q.id === id)); if (i < 0 || d.pages[i].items.length > 1) break; s.frames.pop(); d.pages.splice(i, 1); made--; }
  return made;
}
