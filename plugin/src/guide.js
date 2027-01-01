// SPDX-FileCopyrightText: 2027 Tommaso Monaco and the Kitchen Suite contributors
// SPDX-License-Identifier: GPL-3.0-or-later
// The bleed on Ladle's own canvases: a red line around an artboard (Vector), or inside a painting (Raster), where the paper is cut. Loaded with Ladle.
import { P, piece, on } from '/js/core/doc.js';
import { V } from '/js/canvas.js';
import { S, painting } from '/js/rasterui.js';
import { wsDef, currentWs } from '/js/layout.js';
import { on as aid, R as RULER } from '/js/viewaids.js';
import { $, $$, esc } from '/js/ui.js';
import { paper, setPaper, mmOf, paperOf } from './paper.js';
let L = null, T = null, svg = null, btn = null, last = '', soon = 0;
const ICON = '<svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 2v4M2 7h4M17 2v4M22 7h-4M7 22v-4M2 17h4M17 22v-4M22 17h-4"/><path d="M8 8h8v8H8z"/></svg>';
/** what is on the canvas now: { q: artboard or painting, x, y, z, paint } */
function here() { const e = wsDef(currentWs())?.editor; if (e === 'vector' && V.tool !== 'three') { const q = piece(); return q && !q.pat && !V.neat ? { q, x: V.x, y: V.y, z: V.z, paint: false } : null; } if (e === 'raster') { const c = painting(), b = c?.board && piece(c.board), q = b || c; return q && !q.pat ? { q, x: S.x, y: S.y, z: S.z, paint: !b } : null; } return null; }
const mm = (v) => String(+v.toFixed(1)).replace('.', (T.locale || 'en').startsWith('en') ? '.' : ',');
function draw() {
  soon = 0; const h = P.doc && here(), o = paper(), e = wsDef(currentWs())?.editor; btn.hidden = !/^(vector|raster)$/.test(e || ''); btn.classList.toggle('on', o.show); btn.title = T('g_tip');
  const key = h && o.show ? JSON.stringify([h.q.id, h.q.w, h.q.h, h.x, h.y, h.z, h.paint, o, aid('rulers'), svg.clientWidth, svg.clientHeight]) : ''; if (key === last) return; last = key; if (!key) { svg.innerHTML = ''; return; }
  const inside = h.paint && o.inside, k = paperOf(h.q, { bleed: o.bleed, inside }), b = k.b * h.z, x = h.x, y = h.y, w = h.q.w * h.z, t = h.q.h * h.z, box = (d) => `M${x - d} ${y - d}h${w + d * 2}v${t + d * 2}h${-w - d * 2}z`, r = aid('rulers') ? RULER : 0, ok = k.h > 0;
  const say = ok ? T(inside ? 'g_in' : 'g_out', { w: mm(k.w), h: mm(k.h), b: mm(o.bleed) }) : T('g_small');
  svg.innerHTML = `<defs><clipPath id="prclip"><rect x="${r}" y="${r}" width="100%" height="100%"/></clipPath></defs><g clip-path="url(#prclip)">${o.bleed > 0 && ok ? `${inside ? `<path class="zone" fill-rule="evenodd" d="${box(0)}${box(-b)}"/>` : ''}<path class="bleed" d="${box(inside ? -b : b)}"/>` : ''}<text x="${x}" y="${y + t + (inside ? 0 : b) + 15}">${esc(say)}</text></g>`;
}
const check = () => { if (!soon) soon = requestAnimationFrame(draw); };
/** the window: size on paper and bleed of what is on the canvas */
export function sizeWindow() {
  const h = here(); if (!h) return L.toast(T('g_none'), 'warn'); const m = $('#askModal'), q = h.q, v = { ...paper(), show: true, wide: mmOf(q) }, close = () => { m.classList.remove('open'); m.innerHTML = ''; m.onkeydown = null; }, k = () => paperOf(q, { wide: v.wide, bleed: v.bleed, inside: h.paint && v.inside });
  const num = (id, t, x) => `<label style="display:flex;flex-direction:column;gap:2px"><span class="muted">${esc(t)}</span><input type="number" data-g="${id}" min="0" step="any" value="${+x.toFixed(2)}"></label>`, info = () => { const p = k(), ppi = Math.round(25.4 / p.mm); return p.h <= 0 ? T('g_small') : h.paint ? T('g_ppi', { n: ppi, w: Math.ceil(q.w * 300 / ppi), h: Math.ceil(q.h * 300 / ppi) }) : T('g_px', { b: mm(v.bleed), n: Math.round(p.b) }); };
  m.innerHTML = `<div class="mini"><b>${esc(T('g_title', { name: q.name }))}</b><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin:10px 0">${num('wide', T('g_w'), v.wide)}${num('high', T('g_h'), k().h)}${num('bleed', T('x_bleed'), v.bleed)}</div>${h.paint ? `<label class="ck" style="display:flex;gap:6px;align-items:center;flex-direction:row"><input type="checkbox" data-in ${v.inside ? 'checked' : ''} style="flex:none;width:auto"> ${esc(T('g_inside'))}</label>` : ''}<div class="muted" data-info style="margin:8px 0;min-height:2.8em">${esc(info())}</div><div class="row end"><button data-x>${esc(T('cancel'))}</button><button class="primary" data-ok>${esc(T('g_line'))}</button></div></div>`; m.classList.add('open');
  const F = (i) => $(`[data-g=${i}]`, m), tell = (i) => { if (i !== 'wide') F('wide').value = +v.wide.toFixed(2); if (i !== 'high') F('high').value = +Math.max(0, k().h).toFixed(2); $('[data-info]', m).textContent = info(); };
  for (const i of $$('[data-g]', m)) i.oninput = () => { const x = Math.max(0, +i.value || 0), g = i.dataset.g; if (g === 'bleed') v.bleed = x; else if (!x) return; else if (g === 'wide') v.wide = x; else { const b = h.paint && v.inside ? v.bleed * 2 : 0; v.wide = Math.max(1, (x + b) / q.h * q.w - b); } tell(g); }; const c = $('[data-in]', m); if (c) c.onchange = () => { v.inside = c.checked; tell(''); };
  const go = () => { close(); setPaper({ show: true, bleed: v.bleed, inside: v.inside, mm: { [q.id]: +Math.max(1, v.wide).toFixed(3) } }); check(); }; $('[data-x]', m).onclick = close; $('[data-ok]', m).onclick = go; m.onkeydown = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { e.preventDefault(); go(); } }; F('wide').focus(); F('wide').select();
}
export function initGuide(ladle, words) {
  L = ladle; T = words; const st = document.createElement('style'); st.textContent = '.prbleed{position:absolute;inset:0;width:100%;height:100%;z-index:4;pointer-events:none;overflow:hidden}.prbleed .bleed{fill:none;stroke:#e5484d;stroke-width:1.25}.prbleed .zone{fill:#e5484d;fill-opacity:.16}.prbleed text{fill:#e5484d;font-size:11px}'; document.head.appendChild(st);
  svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'prbleed'); $('#stage').appendChild(svg); btn = document.createElement('button'); btn.className = 'ghost'; btn.id = 'prBleed'; btn.hidden = true; btn.innerHTML = ICON; ($('.aids') || $('.status')).appendChild(btn);
  btn.onclick = () => { const h = here(), o = paper(); if (!h) return; if (o.show) setPaper({ show: false }); else if (!o.mm[h.q.id]) sizeWindow(); else setPaper({ show: true }); check(); }; btn.oncontextmenu = (e) => { e.preventDefault(); sizeWindow(); };
  for (const e of ['view', 'canvas', 'piece', 'change', 'open', 'workspace', 'aids', 'tool', 'select']) on(e, check); for (const e of ['pointermove', 'wheel', 'pointerup']) $('#stage').addEventListener(e, check, { passive: true, capture: true }); addEventListener('keyup', check); new ResizeObserver(check).observe($('#stage')); check();
}
