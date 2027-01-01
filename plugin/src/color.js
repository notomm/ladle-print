// SPDX-FileCopyrightText: 2027 Tommaso Monaco and the Kitchen Suite contributors
// SPDX-License-Identifier: GPL-3.0-or-later
// Colour between the screen and the press: Little CMS with an ICC profile. Without a profile of your own it is FOGRA39 (coated paper, offset).
import { instantiate, cmsFLAGS_BLACKPOINTCOMPENSATION, TYPE_RGB_8, TYPE_CMYK_8 } from 'lcms-wasm';
let M = null, srgb = 0, base = null; const open_ = new Map();
/** { bytes, name, toCmyk(rgb bytes), toRgb(cmyk bytes) }; intent: 0 perceptual, 1 relative */
export function profile(bytes, name, intent = 1) {
  const key = name + intent; if (open_.has(key)) return open_.get(key); const h = M.cmsOpenProfileFromMem(bytes, bytes.length); if (!h || new TextDecoder('latin1').decode(bytes.subarray(16, 20)) !== 'CMYK') throw new Error('cmyk'); const f = cmsFLAGS_BLACKPOINTCOMPENSATION, a = M.cmsCreateTransform(srgb, TYPE_RGB_8, h, TYPE_CMYK_8, intent, f), b = M.cmsCreateTransform(h, TYPE_CMYK_8, srgb, TYPE_RGB_8, 1, f); if (!a || !b) throw new Error('cmyk');
  const go = (t, n, m) => (u) => { const px = u.length / n, out = new Uint8Array(px * m), S = 1 << 18; for (let i = 0; i < px; i += S) out.set(M.cmsDoTransform(t, u.subarray(i * n, Math.min(px, i + S) * n), Math.min(S, px - i)), i * m); return out; }; const r = { bytes, name, toCmyk: go(a, 3, 4), toRgb: go(b, 4, 3) }; open_.set(key, r); return r;
}
export async function initColor() { if (base) return base; M = await instantiate({ locateFile: (f) => new URL(f, import.meta.url).href }); srgb = M.cmsCreate_sRGBProfile(); base = new Uint8Array(await (await fetch(new URL('FOGRA39L_coated.icc', import.meta.url))).arrayBuffer()); return base; }
export const FOGRA = 'FOGRA39 (coated)';
const SEEN = new Map();
/** how a CMYK colour looks: black ink alone is shown as full black, as other programs do */
export function seen([c, m, y, k]) { if (k >= 100 && !c && !m && !y) return [0, 0, 0]; if (!base) return null; const key = `${c},${m},${y},${k}`; let r = SEEN.get(key); if (!r) { r = [...profile(base, FOGRA).toRgb(Uint8Array.of(c * 2.55, m * 2.55, y * 2.55, k * 2.55))]; SEEN.set(key, r); } return r; }

// profiles you load stay on this computer
const db = () => new Promise((ok, no) => { const q = indexedDB.open('ladle-print', 1); q.onupgradeneeded = () => q.result.createObjectStore('icc'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const tx = async (mode, f) => { const d = await db(); return new Promise((ok, no) => { const q = f(d.transaction('icc', mode).objectStore('icc')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); };
export const profileNames = () => tx('readonly', (s) => s.getAllKeys()).catch(() => []);
export async function getProfile(name, intent) { await initColor(); if (!name || name === FOGRA) return profile(base, FOGRA, intent); const b = await tx('readonly', (s) => s.get(name)); return profile(b || base, b ? name : FOGRA, intent); }
/** the name inside an .icc file */
export async function addProfile(file) { await initColor(); const b = new Uint8Array(await file.arrayBuffer()), v = new DataView(b.buffer); let name = file.name.replace(/\.ic[cm]$/i, ''); try { for (let i = 0; i < v.getUint32(128); i++) if (v.getUint32(132 + i * 12) === 0x64657363) { const o = v.getUint32(136 + i * 12); if (v.getUint32(o) === 0x64657363) name = new TextDecoder('latin1').decode(b.subarray(o + 12, o + 11 + v.getUint32(o + 8))) || name; else if (v.getUint32(o) === 0x6d6c7563) { const l = v.getUint32(o + 20), p = o + v.getUint32(o + 24); name = new TextDecoder('utf-16be').decode(b.subarray(p, p + l)).replace(/\0/g, '') || name; } } } catch { /* the file's name will do */ } profile(b, name); await tx('readwrite', (s) => s.put(b, name)); return name; }
