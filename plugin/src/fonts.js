// SPDX-FileCopyrightText: 2027 Tommaso Monaco and the Kitchen Suite contributors
// SPDX-License-Identifier: GPL-3.0-or-later
// The fonts: two families that come with the plug-in, and the ones you add, which travel in the project like Ladle's own.
import { openFont, useFonts, forgetShapes } from './flow.js';
import { P, ASSETS } from '/js/core/doc.js';
const STYLES = ['Regular', 'Italic', 'Bold', 'Bold Italic'], four = (n) => Object.fromEntries(STYLES.map((s) => [s, `${n}-${s.replace(' ', '')}`])), two = (n) => ({ Regular: `ladle/${n}-400`, Bold: `ladle/${n}-700` }), BUILT = { 'Crimson Text': four('CrimsonText'), Lato: four('Lato'), 'DM Serif Display': { Regular: 'DMSerifDisplay-Regular', Italic: 'DMSerifDisplay-Italic' }, 'Bebas Neue': { Regular: 'BebasNeue-Regular' }, Inter: two('inter'), 'Space Grotesk': two('space-grotesk'), 'JetBrains Mono': two('jetbrains-mono') }, OPEN = new Map(); let ready = () => { }, data = () => null;
export const missing = new Set(), families = () => { const F = Object.fromEntries(Object.keys(BUILT).map((k) => [k, Object.keys(BUILT[k])])); for (const f of Object.values(data()?.fonts || {})) (F[f.family] ||= []).includes(f.style) || F[f.family].push(f.style); return F; };
async function load(key, get) { OPEN.set(key, null); try { OPEN.set(key, openFont(await get())); } catch (e) { console.warn(key, e); OPEN.set(key, false); } forgetShapes(); ready(); }
const file = (f, s) => async () => new Uint8Array(await (await fetch(new URL(`fonts/${BUILT[f][s]}.ttf`, import.meta.url))).arrayBuffer());
/** a font that is not here: one of ours that looks a little like it */
const SANS = /sans|helvet|arial|futura|univers|frutiger|myriad|gill|avenir|gotham|grotesk|grotesque|calibri|verdana|tahoma|segoe|roboto|din\b|optima|franklin|akzidenz|swiss|interstate|proxima|trade gothic|gothic|inter\b/i;
const stand = (f, s) => { const a = SANS.test(f) && !/serif/i.test(f.replace(/sans.?serif/i, '')) ? 'Lato' : 'Crimson Text', b = [/bold|black|heavy|semi|demi/i.test(s) && 'Bold', /ital|obli/i.test(s) && 'Italic'].filter(Boolean).join(' ') || 'Regular', k = `${a}/${b}`; if (!OPEN.has(k)) load(k, file(a, b)); return OPEN.get(k) || OPEN.get('Crimson Text/Regular'); };
export const builtIn = (f, s) => !!BUILT[f]?.[s];
function font(family, style) {
  const own = Object.entries(data()?.fonts || {}).find(([, f]) => f.family === family && f.style === style), s = BUILT[family] && !BUILT[family][style] ? (/bold/i.test(style) && BUILT[family].Bold ? 'Bold' : 'Regular') : style, key = own ? own[0] : family + '/' + s;
  if (OPEN.has(key) && (own || BUILT[family])) return OPEN.get(key) || OPEN.get('Crimson Text/Regular'); if (own && ASSETS.get(own[0])) load(key, async () => ASSETS.get(own[0]).bytes.slice()); else if (!own && BUILT[family]) load(key, file(family, s)); else if (!BUILT[family]) { missing.add(`${family} ${style}`); return stand(family, style); } return OPEN.get('Crimson Text/Regular');
}
/** the same, but waits for the file */
export async function fontReady(f, s) { for (let i = 0; i < 100; i++) { const F = font(f, s), k = `${f}/${s}`; if (OPEN.get(k) || OPEN.get(k) === false || !BUILT[f]) return F; await new Promise((r) => setTimeout(r, 20)); } return font(f, s); }
export const fontNow = (f, s) => font(f, s);
export async function initFonts(getData, onReady) { data = getData; await load('Crimson Text/Regular', file('Crimson Text', 'Regular')); if (!OPEN.get('Crimson Text/Regular')) throw new Error('font'); ready = onReady; useFonts(font); }

/** one font out of a .ttc collection, as a file of its own */
function single(b, name) {
  const v = new DataView(b.buffer, b.byteOffset, b.length); if (v.getUint32(0) !== 0x74746366) return b; const n = v.getUint32(8), at = Array.from({ length: n }, (_, i) => v.getUint32(12 + i * 4)); let pick = at[0];
  for (const o of at) { const T = v.getUint16(o + 4); for (let i = 0; i < T; i++) { const r = o + 12 + i * 16; if (v.getUint32(r) !== 0x6e616d65) continue; const q = v.getUint32(r + 8), base = q + v.getUint16(q + 4); for (let k = 0; k < v.getUint16(q + 2); k++) { const e = q + 6 + k * 12; if (v.getUint16(e + 6) !== 6 || v.getUint16(e) !== 3) continue; let s = ''; for (let j = 0; j < v.getUint16(e + 8); j += 2) s += String.fromCharCode(v.getUint16(base + v.getUint16(e + 10) + j)); if (s === name) pick = o; } } }
  const T = v.getUint16(pick + 4), R = Array.from({ length: T }, (_, i) => pick + 12 + i * 16), pad = (x) => (x + 3) & ~3, out = new Uint8Array(12 + T * 16 + R.reduce((s, r) => s + pad(v.getUint32(r + 12)), 0)), w = new DataView(out.buffer); out.set(b.subarray(pick, pick + 12)); let p = 12 + T * 16; R.forEach((r, i) => { const o = v.getUint32(r + 8), l = v.getUint32(r + 12); out.set(b.subarray(r, r + 16), 12 + i * 16); w.setUint32(12 + i * 16 + 8, p); out.set(b.subarray(o, o + l), p); p += pad(l); }); return out;
}
export const bytesOf = async (f) => single(new Uint8Array(await (await f.blob()).arrayBuffer()), f.postscriptName);
let LOCAL = null; export const localFonts = async () => { if (!LOCAL?.length) try { LOCAL = await window.queryLocalFonts(); } catch { LOCAL = []; } return LOCAL; };
/** a font of the computer into the project, so the layout looks the same on another one. F = FontData[] of one family */
export async function bringFonts(d, F) { for (const f of F) { if (Object.values(d.fonts || {}).some((q) => q.family === f.family && q.style === f.style)) continue; const b = await bytesOf(f), id = 'f' + Math.random().toString(36).slice(2, 9); openFont(b); ASSETS.set(id, { bytes: b, img: null }); P.doc.assets[id] = { name: f.fullName, ext: b[0] === 0x4f ? 'otf' : 'ttf', family: f.fullName, w: 0, h: 0 }; (d.fonts ||= {})[id] = { family: f.family, style: f.style }; missing.delete(`${f.family} ${f.style}`); } }
