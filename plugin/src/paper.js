// SPDX-FileCopyrightText: 2027 Tommaso Monaco and the Kitchen Suite contributors
// SPDX-License-Identifier: GPL-3.0-or-later
// How large artboards and paintings are on paper, and their bleed. Kept in the project, apart from the layout: P.doc.plugins['ladle-print-paper'] =
// { show, bleed (mm), inside: the bleed is part of a painting, mm: { id of an artboard or painting: its width on paper } }. Used by main.js and print.js.
import { P, checkpoint, changed } from '/js/core/doc.js';
const KEY = 'ladle-print-paper';
export const paper = () => ({ show: false, bleed: 3, inside: true, ...(P.doc?.plugins?.[KEY] || {}), mm: { ...(P.doc?.plugins?.[KEY]?.mm || {}) } });
export const mmOf = (q) => paper().mm[q.id] || 210;
/** saves what is different, as one step to undo */
export function setPaper(o) { const now = paper(), next = { ...now, ...o, mm: { ...now.mm, ...(o.mm || {}) } }; if (JSON.stringify(now) === JSON.stringify(next)) return; checkpoint(); (P.doc.plugins ||= {})[KEY] = next; changed(); }
/** → { mm: of one pixel, w, h: the cut size in mm, b: the bleed in pixels }. inside: the picture holds its own bleed */
export function paperOf(q, { wide = mmOf(q), bleed = paper().bleed, inside = false } = {}) { const mm = (wide + (inside ? bleed * 2 : 0)) / q.w; return { mm, w: wide, h: q.h * mm - (inside ? bleed * 2 : 0), b: bleed / mm }; }
