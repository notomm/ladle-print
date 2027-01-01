// SPDX-FileCopyrightText: 2027 Tommaso Monaco and the Kitchen Suite contributors
// SPDX-License-Identifier: GPL-3.0-or-later
// Choosing a ready-made layout: the gallery (its pictures are the real pages), a text to put in it, and the same look for a layout that is there already.
import { checkpoint, P } from '/js/core/doc.js';
import { ic } from '/js/icons.js';
import { pickFile, $, $$, esc } from '/js/ui.js';
import { PRESETS, makePreset, restyle } from './presets.js'; import { fill } from './fill.js'; import { blankForm } from './panels.js'; import { readText, toRich } from './paste.js'; import * as M from './model.js'; import { drawPage } from './paint.js'; import { fontReady } from './fonts.js'; import { LANGS } from './hyphens.js';
let L = null, T = null, X = null, shown = null; const MADE = new Map(), SHOW = { novel: [2, 3], pocket: [2, 3], essay: [2, 3], poetry: [2, 3], manual: [2, 3], picture: [0, 1], magazine: [0, 7], culture: [0, 3], newsletter: [0, 1], zine: [0, 4], catalogue: [0, 3], photo: [0, 5] };
export function initPresets(ladle, words, x) { L = ladle; T = words; X = x; }
const own = () => (T.locale || 'en').slice(0, 2) === 'it', langOf = () => ({ it: 'it', es: 'es', fr: 'fr', de: 'de', pt: 'pt' }[(T.locale || 'en').slice(0, 2)] || 'en-us');
const options = (v) => ({ lang: v.lang, it: own(), T, title: v.title.trim(), author: v.author.trim(), year: new Date().getFullYear() });
/** the pages of the picture, with enough text in them */
function sample(id) { if (!MADE.has(id)) { const d = makePreset(id, options({ lang: langOf(), title: '', author: '' })); if (d.main) fill(d, d.stories[d.main]); MADE.set(id, d); } return MADE.get(id); }
function picture(c, id) { const d = sample(id), PL = M.places(d), A = new Map(); A.still = new Map(); for (const [q] of M.allItems(d)) A.set(q.id, q); const S = SHOW[id].map((i) => PL[i]).filter(Boolean), z = Math.min((c.width - 6) / (d.w * 2), c.height / d.h), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); S.forEach((p, k) => { x.save(); x.translate((c.width - d.w * 2 * z - 6) / 2 + k * (d.w * z + 6), (c.height - d.h * z) / 2); x.beginPath(); x.rect(0, 0, d.w * z, d.h * z); x.clip(); x.fillStyle = '#fff'; x.fillRect(0, 0, d.w * z, d.h * z); x.scale(z, z); drawPage(x, d, p, A, z); x.restore(); }); }
let soon = 0; export function redrawGallery() { if (!shown?.isConnected) return; clearTimeout(soon); soon = setTimeout(() => { if (shown) for (const c of $$('canvas[data-pic]', shown)) picture(c, c.dataset.pic); }, 40); }
function build(el, close = null) {
  const d = X.D(), v = { id: 'novel', lang: langOf(), title: d?.title || '', author: '', file: null, keep: false }; let busy = false;
  const name = (p) => T('pn_' + p.id), size = (p) => `${p.w} × ${p.h} mm`;
  el.innerHTML = `<div class="${close ? 'mini prx' : 'card'} prg_"><div class="sect">${esc(T('pr_title'))}</div><div class="muted" style="margin-bottom:8px">${esc(T('pr_text'))}</div><div class="prgal">${['book', 'mag'].map((k) => `<div class="sect sm">${esc(T('pk_' + k))}</div><div class="prcards">${PRESETS.filter((p) => p.kind === k).map((p) => `<button class="prcard" data-id="${p.id}" title="${esc(T('pd_' + p.id))}"><canvas data-pic="${p.id}" width="300" height="190"></canvas><b>${esc(name(p))}</b><span>${size(p)}</span></button>`).join('')}</div>`).join('')}</div>
    <div class="muted" data-desc style="margin:8px 0 6px;min-height:2.6em"></div><div class="prg prf"><label><span>${esc(T('doc_title'))}</span><input data-v="title" value="${esc(v.title)}"></label><label><span>${esc(T('author'))}</span><input data-v="author"></label><label><span>${esc(T('lang'))}</span><select data-v="lang">${LANGS.map((k) => `<option value="${k}" ${k === v.lang ? 'selected' : ''}>${esc(T('l_' + k))}</option>`).join('')}</select></label><label><span>${esc(T('pr_yours'))}</span><button data-file>${ic('folder-open', 14)} <span data-fn>${esc(T('pr_file'))}</span></button></label></div>${d ? `<div class="row wrap" style="margin-top:8px"><label class="ck"><input type="radio" name="prk" value="" checked> ${esc(T('pr_new'))}</label><label class="ck"><input type="radio" name="prk" value="1"> ${esc(T('pr_keep'))}</label></div>` : ''}
    <div class="row end">${close ? `<button data-x>${esc(T('cancel'))}</button>` : `<button data-idml>${ic('folder-open', 14)} ${esc(T('i_menu'))}</button><button data-blank>${esc(T('pr_blank'))}</button>`}<button class="primary" data-use>${esc(T('pr_use'))}</button></div></div>`; shown = el;
  const mark = () => { for (const b of $$('[data-id]', el)) b.classList.toggle('on', b.dataset.id === v.id); $('[data-desc]', el).textContent = T('pd_' + v.id); for (const q of $$('.prf input, .prf select, .prf button', el)) q.disabled = v.keep; };
  for (const b of $$('[data-id]', el)) { b.onclick = () => { v.id = b.dataset.id; mark(); }; b.ondblclick = () => go(); } for (const i of $$('[data-v]', el)) i.onchange = () => { v[i.dataset.v] = i.value; }; for (const r of $$('[name=prk]', el)) r.onchange = () => { v.keep = !!r.value; mark(); };
  $('[data-file]', el).onclick = async () => { const f = await pickFile('.docx,.txt,.md,.html,.htm'); if (f) { v.file = f; $('[data-fn]', el).textContent = f.name; } };
  const go = async () => { if (busy) return; busy = true; for (const i of $$('[data-v]', el)) v[i.dataset.v] = i.value; try { if (v.keep) await dress(v.id); else if (!(await use(v.id, v))) { busy = false; return; } close?.(); } catch (e) { console.error(e); busy = false; L.toast(e.message, 'warn'); } };
  $('[data-use]', el).onclick = go; const B = $('[data-blank]', el), I = $('[data-idml]', el), C = $('[data-x]', el); if (B) B.onclick = () => { shown = null; blankForm(el, () => build(el)); }; if (I) I.onclick = () => X.act.idml(); if (C) C.onclick = close; mark();
  requestAnimationFrame(async () => { for (const p of PRESETS) { const c = $(`canvas[data-pic="${p.id}"]`, el); if (!c) return; try { picture(c, p.id); } catch (e) { console.error(p.id, e); } await new Promise((r) => setTimeout(r)); } });
}
/** the card of an empty Print workspace */
export const newForm = (el) => build(el);
export function gallery() { const m = $('#askModal'), close = () => { m.classList.remove('open'); m.innerHTML = ''; m.onkeydown = null; shown = null; }; m.classList.add('open'); build(m, close); m.onkeydown = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }; $('[data-use]', m).focus(); }
const fontsOf = (d) => Promise.all([...new Set(d.styles.para.map((s) => { const k = M.paraLook(d, { ps: s.id }); return `${k.font}|${k.style}`; }))].map((k) => fontReady(...k.split('|')))), read = async (f) => { let q; try { q = await readText(f); } catch (e) { console.warn(e); } if (!q?.length) { L.toast(T('bad_text', { name: f.name }), 'warn'); return null; } return q; };
/** the whole text of the book is exchanged for this one; pages are added or taken away */
function put(d, q) { const s = d.stories[d.main], R = toRich(d, q, T); M.insertRich(s, 0, s.text.length, R); for (const p of s.paras) delete p.ov; fill(d, s, true); }
/** → true when it is done. v = { lang, title, author, file } */
export async function use(id, v) {
  let q = null; if (v.file && !(q = await read(v.file))) return false; const d = makePreset(id, options({ title: '', author: '', lang: langOf(), ...v })); await fontsOf(d); if (v.title?.trim()) d.title = v.title.trim(); checkpoint(); L.data(d); if (q) put(d, q); else if (d.main) fill(d, d.stories[d.main]); X.opened(); L.toast(T('pr_done', { name: T('pn_' + id), n: d.pages.length })); return true;
}
/** the look of a ready-made layout on the one that is open */
export async function dress(id) { const n = makePreset(id, options({ lang: X.D().styles.para[0]?.p.lang || langOf(), title: X.D().title || P.doc.name || '', author: '' })); await fontsOf(n); checkpoint(); const d = X.D(), F = restyle(d, n); for (const k of new Set(F.map((q) => q.story))) if (d.stories[k]) fill(d, d.stories[k], true); X.opened(); L.toast(T('pr_dressed', { name: T('pn_' + id) })); }
/** a file with the text of this book */
export async function pour(f = null) { f ||= await pickFile('.docx,.txt,.md,.html,.htm'); const d = X.D(); if (!f || !d?.stories[d.main]) return; const q = await read(f); if (!q) return; checkpoint(); put(d, q); X.opened(); L.toast(T('pr_poured', { n: d.pages.length })); }
