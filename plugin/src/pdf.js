// SPDX-FileCopyrightText: 2027 Tommaso Monaco and the Kitchen Suite contributors
// SPDX-License-Identifier: GPL-3.0-or-later
// Writes PDF files: objects, compressed streams, embedded fonts (only the letters used), pictures, one content stream per page. No DOM but CompressionStream.
export const f = (v) => { const s = (+v).toFixed(3); return s.includes('.') ? s.replace(/\.?0+$/, '') || '0' : s; };
const enc = (s) => { const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255; return u; }, join = (L) => { const o = new Uint8Array(L.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of L) { o.set(x, p); p += x.length; } return o; };
/** straight into the packer: a Blob's stream stops for seconds after a hundred of them */
export const deflate = async (u) => { const c = new CompressionStream('deflate'), w = c.writable.getWriter(); w.write(u); w.close(); return new Uint8Array(await new Response(c.readable).arrayBuffer()); };
/** text in the file's own data: plain when it can be, else UTF-16 */
export const str = (s) => (/^[\x20-\x7e]*$/.test(s) ? `(${s.replace(/[\\()]/g, '\\$&')})` : `<FEFF${[...Array(s.length).keys()].map((i) => s.charCodeAt(i).toString(16).padStart(4, '0')).join('').toUpperCase()}>`);
const hex = (n) => n.toString(16).padStart(4, '0').toUpperCase();

export class Pdf {
  constructor() { this.o = []; this.fonts = new Map(); this.states = new Map(); this.pics = new Map(); }
  ref() { this.o.push(null); return this.o.length; }
  set(n, body) { this.o[n - 1] = body; return n; }
  add(body) { return this.set(this.ref(), body); }
  async stream(dict, data, packed = false) { const u = typeof data === 'string' ? enc(data) : data, z = packed ? u : await deflate(u); return this.add({ d: `<< ${dict} ${packed ? '' : '/Filter /FlateDecode '}/Length ${z.length} >>`, s: z }); }
  /** transparency, blending, overprint → its name on a page */
  state(a = 1, bm = 'Normal', op = false) { const k = `/ca ${f(a)} /CA ${f(a)} /BM /${bm} /op ${op} /OP ${op} /OPM ${op ? 1 : 0}`; if (!this.states.has(k)) this.states.set(k, [`G${this.states.size}`, this.add(`<< /Type /ExtGState ${k} >>`)]); if (a < 1 || bm !== 'Normal') this.clear = true; return this.states.get(k); }
  font(F) { let q = this.fonts.get(F); if (!q) this.fonts.set(F, q = { name: `F${this.fonts.size}`, ref: this.ref(), used: new Map() }); return q; }
  async endFonts() { for (const [F, q] of this.fonts) await font(this, F, q); }
  /** the file. info = { Title, … }, root = more of the catalogue */
  save(pages, info, root, version = '1.6') {
    const tree = this.pagesRef, cat = this.add(`<< /Type /Catalog /Pages ${tree} 0 R ${root} >>`); this.set(tree, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((p) => p + ' 0 R').join(' ')}] >>`); const inf = this.add(`<< ${Object.entries(info).map(([k, v]) => `/${k} ${v}`).join(' ')} >>`);
    const L = [enc(`%PDF-${version}\n%\xE2\xE3\xCF\xD3\n`)], at = []; let p = L[0].length; const put = (u) => { L.push(u); p += u.length; }; this.o.forEach((b, i) => { at.push(p); const h = `${i + 1} 0 obj\n`; if (typeof b === 'string') put(enc(h + b + '\nendobj\n')); else { put(enc(h + b.d + '\nstream\n')); put(b.s); put(enc('\nendstream\nendobj\n')); } });
    const x = p, id = [...crypto.getRandomValues(new Uint8Array(16))].map((v) => v.toString(16).padStart(2, '0')).join(''); put(enc(`xref\n0 ${at.length + 1}\n0000000000 65535 f \n${at.map((v) => String(v).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${at.length + 1} /Root ${cat} 0 R /Info ${inf} 0 R /ID [<${id}> <${id}>] >>\nstartxref\n${x}\n%%EOF\n`)); return join(L);
  }
}

// ---------------------------------------------------------------- fonts
let SUB = null; export async function initFontsPdf(bytes) { if (SUB) return; const m = (await WebAssembly.instantiate(bytes)).instance.exports; m._initialize?.(); SUB = m; }
/** the font with only some glyphs, their numbers unchanged */
function subset(bytes, gids) { const m = SUB, p = m.malloc(bytes.length); new Uint8Array(m.memory.buffer).set(bytes, p); const blob = m.hb_blob_create(p, bytes.length, 2, 0, 0), face = m.hb_face_create(blob, 0), inp = m.hb_subset_input_create_or_fail(); m.hb_subset_input_set_flags(inp, 0x2 | 0x40 | 0x1); m.hb_subset_input_pin_all_axes_to_default(inp, face); const S = m.hb_subset_input_glyph_set(inp); for (const g of gids) m.hb_set_add(S, g); const r = m.hb_subset_or_fail(face, inp); let out = null; if (r) { const b = m.hb_face_reference_blob(r), n = m.hb_blob_get_length(b), d = m.hb_blob_get_data(b, 0); out = new Uint8Array(m.memory.buffer, d, n).slice(); m.hb_blob_destroy(b); m.hb_face_destroy(r); } m.hb_subset_input_destroy(inp); m.hb_face_destroy(face); m.hb_blob_destroy(blob); m.free(p); return out; }
const table = (b, tag) => { const v = new DataView(b.buffer, b.byteOffset, b.length); for (let i = 0; i < v.getUint16(4); i++) { const r = 12 + i * 16; if (String.fromCharCode(b[r], b[r + 1], b[r + 2], b[r + 3]) === tag) return b.subarray(v.getUint32(r + 8), v.getUint32(r + 8) + v.getUint32(r + 12)); } return null; };
/** what the font's maker allows: 'embed', 'whole' (not in part) or 'no' */
export const allowed = (F) => { const t = table(F.bytes, 'OS/2'), v = t && t.length > 9 ? t[8] << 8 | t[9] : 0; return (v & 0xf) === 2 || v & 0x200 ? 'no' : v & 0x100 ? 'whole' : 'embed'; };
export const canEmbed = (F) => allowed(F) !== 'no' && !table(F.bytes, 'CFF2');
export const widthOf = (F, g) => { let w = (F.wide ||= new Map()).get(g); if (w === undefined) F.wide.set(g, w = F.font.glyphHAdvance(g) / F.u); return w; };
async function font(pdf, F, q) {
  const G = [...q.used.keys()].sort((a, b) => a - b), b = (allowed(F) === 'embed' && subset(F.bytes, [0, ...G])) || F.bytes, cff = table(b, 'CFF '), head = table(F.bytes, 'head'), hv = new DataView(head.buffer, head.byteOffset, head.length), k = 1000 / F.u, box = [36, 38, 40, 42].map((o) => Math.round(hv.getInt16(o) * k)), post = table(F.bytes, 'post'), ang = post ? new DataView(post.buffer, post.byteOffset).getInt32(4) / 65536 : 0;
  let tag = '', n = G.reduce((s, g) => (s * 31 + g) >>> 0, G.length); for (let i = 0; i < 6; i++) { tag += String.fromCharCode(65 + n % 26); n = Math.floor(n / 26) + i * 7; } const ps = (F.face.getName(6, 'en') || 'Font').replace(/[^!-~]|[()<>[\]{}/%]/g, ''), name = `${tag}+${ps}`;
  const file = await pdf.stream(cff ? '/Subtype /CIDFontType0C' : `/Length1 ${b.length}`, cff || b), desc = pdf.add(`<< /Type /FontDescriptor /FontName /${name} /Flags 4 /FontBBox [${box.join(' ')}] /ItalicAngle ${f(ang)} /Ascent ${Math.round(F.asc * 1000)} /Descent ${Math.round(-F.desc * 1000)} /CapHeight ${Math.round(F.asc * 700)} /StemV 80 /FontFile${cff ? 3 : 2} ${file} 0 R >>`), W = G.map((g) => `${g} [${f(widthOf(F, g) * 1000)}]`).join(' ');
  const cid = pdf.add(`<< /Type /Font /Subtype /CIDFontType${cff ? 0 : 2} /BaseFont /${name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${desc} 0 R /DW 0 /W [${W}] ${cff ? '' : '/CIDToGIDMap /Identity '}>>`), C = [...q.used].filter(([, t]) => t), blocks = []; for (let i = 0; i < C.length; i += 100) { const P = C.slice(i, i + 100); blocks.push(`${P.length} beginbfchar\n${P.map(([g, t]) => `<${hex(g)}> <${[...Array(t.length).keys()].map((j) => hex(t.charCodeAt(j))).join('')}>`).join('\n')}\nendbfchar`); }
  const uni = await pdf.stream('', `/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n${blocks.join('\n')}\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`); pdf.set(q.ref, `<< /Type /Font /Subtype /Type0 /BaseFont /${name}${cff ? '-Identity-H' : ''} /Encoding /Identity-H /DescendantFonts [${cid} 0 R] /ToUnicode ${uni} 0 R >>`);
}

// ---------------------------------------------------------------- paths
const arc = (x0, y0, rx, ry, rot, big, sweep, x, y) => { const p = rot * Math.PI / 180, c = Math.cos(p), s = Math.sin(p), dx = (x0 - x) / 2, dy = (y0 - y) / 2, u = c * dx + s * dy, v = -s * dx + c * dy; rx = Math.abs(rx); ry = Math.abs(ry); if (!rx || !ry) return [['L', x, y]]; const l = u * u / rx / rx + v * v / ry / ry; if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); } const k = (big === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * v * v - ry * ry * u * u) / (rx * rx * v * v + ry * ry * u * u))), cx1 = k * rx * v / ry, cy1 = -k * ry * u / rx, cx = c * cx1 - s * cy1 + (x0 + x) / 2, cy = s * cx1 + c * cy1 + (y0 + y) / 2, a = Math.atan2((v - cy1) / ry, (u - cx1) / rx); let d = Math.atan2((-v - cy1) / ry, (-u - cx1) / rx) - a; if (sweep && d < 0) d += 2 * Math.PI; if (!sweep && d > 0) d -= 2 * Math.PI; return bend(cx, cy, rx, ry, p, a, d); };
/** an arc as curves */
export function bend(cx, cy, rx, ry, rot, a, d) { const n = Math.max(1, Math.ceil(Math.abs(d) / (Math.PI / 2) - 1e-6)), t = d / n, h = 4 / 3 * Math.tan(t / 4), c = Math.cos(rot), s = Math.sin(rot), P = (u, v) => [cx + rx * u * c - ry * v * s, cy + rx * u * s + ry * v * c], out = []; for (let i = 0; i < n; i++) { const p = a + i * t, q = p + t, C = Math.cos, S = Math.sin; out.push(['C', ...P(C(p) - h * S(p), S(p) + h * C(p)), ...P(C(q) + h * S(q), S(q) - h * C(q)), ...P(C(q), S(q))]); } return out; }
/** an SVG path as absolute M L C Z */
export function pathOf(d) { const out = []; let x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, last = ''; for (const m of d.matchAll(/([a-zA-Z])([^a-zA-Z]*(?:e-?\d+[^a-zA-Z]*)*)/g)) { let c = m[1]; const N = (m[2].match(/-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || []).map(Number); let i = 0; do { const r = c === c.toLowerCase(), C = c.toUpperCase(), X = () => N[i++] + (r ? x : 0), Y = () => N[i++] + (r ? y : 0);
  if (C === 'M') { x = X(); y = Y(); sx = x; sy = y; out.push(['M', x, y]); c = r ? 'l' : 'L'; } else if (C === 'L') { x = X(); y = Y(); out.push(['L', x, y]); } else if (C === 'H') { x = X(); out.push(['L', x, y]); } else if (C === 'V') { y = Y(); out.push(['L', x, y]); } else if (C === 'C' || C === 'S') { const a = C === 'S' ? (/[CS]/.test(last) ? [2 * x - px, 2 * y - py] : [x, y]) : [X(), Y()], b = [X(), Y()], e = [X(), Y()]; out.push(['C', ...a, ...b, ...e]); [px, py] = b; [x, y] = e; } else if (C === 'Q' || C === 'T') { const q = C === 'T' ? (/[QT]/.test(last) ? [2 * x - px, 2 * y - py] : [x, y]) : [X(), Y()], e = [X(), Y()]; out.push(['C', x + 2 / 3 * (q[0] - x), y + 2 / 3 * (q[1] - y), e[0] + 2 / 3 * (q[0] - e[0]), e[1] + 2 / 3 * (q[1] - e[1]), ...e]); [px, py] = q; [x, y] = e; } else if (C === 'A') { const q = [N[i++], N[i++], N[i++], N[i++], N[i++]], e = [X(), Y()]; out.push(...arc(x, y, ...q, ...e)); [x, y] = e; } else if (C === 'Z') { out.push(['Z']); x = sx; y = sy; } else break; last = C; } while (i < N.length); } return out; }
export const K = 0.5522847498; export const oval = (x, y, w, h) => [['M', x + w, y + h / 2], ...bend(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 2 * Math.PI), ['Z']];
const I = [1, 0, 0, 1, 0, 0];
/** path in PDF words, moved by a matrix */
export const words = (P, m = I) => P.map((s) => { if (s[0] === 'Z') return 'h'; let o = ''; for (let i = 1; i < s.length; i += 2) o += `${f(s[i] * m[0] + s[i + 1] * m[2] + m[4])} ${f(s[i] * m[1] + s[i + 1] * m[3] + m[5])} `; return o + { M: 'm', L: 'l', C: 'c' }[s[0]]; }).join('\n');

// ---------------------------------------------------------------- one page
export class Page {
  /** ink(rgb 0…1) and cmyk(0…100) give colours in PDF words: o.cmyk true = press */
  constructor(pdf, ink, cmyk) { this.pdf = pdf; this.c = []; this.ink = ink; this.cmyk = cmyk; this.r = { Font: new Map(), XObject: new Map(), ExtGState: new Map(), Shading: new Map() }; }
  put(s) { this.c.push(s); }
  cm(m) { this.put(`${m.map(f).join(' ')} cm`); }
  gs(a, bm, op) { const [n, r] = this.pdf.state(a, bm, op); this.r.ExtGState.set(n, r); this.put(`/${n} gs`); }
  image(ref, x, y, w, h, m = null) { const n = `I${ref}`; this.r.XObject.set(n, ref); this.put('q'); if (m) this.cm(m); this.cm([w, 0, 0, -h, x, y + h]); this.put(`/${n} Do\nQ`); }
  shade(ref, m) { const n = `S${ref}`; this.r.Shading.set(n, ref); this.cm(m); this.put(`/${n} sh`); }
  /** glyphs = [{ g, x, y, t: its letters }], in the space of m */
  text(F, size, G, m = null, mode = '') { if (!G.length) return; const q = this.pdf.font(F); this.r.Font.set(q.name, q.ref); const o = ['BT', `/${q.name} ${f(size)} Tf`]; if (mode) o.push(mode); if (m) { this.put('q'); this.cm(m); } let i = 0; while (i < G.length) { const y = G[i].y; let pen = G[i].x, s = '', run = ''; o.push(`1 0 0 -1 ${f(pen)} ${f(y)} Tm`); for (; i < G.length && Math.abs(G[i].y - y) < 1e-4; i++) { const g = G[i], k = (pen - g.x) / size * 1000; if (Math.abs(k) > 0.05) { if (run) s += `<${run}>`; run = ''; s += f(k); pen = g.x; } run += hex(g.g); if (!q.used.get(g.g)) q.used.set(g.g, g.t || ''); pen += widthOf(F, g.g) * size; } if (run) s += `<${run}>`; o.push(`[${s}] TJ`); } o.push('ET'); this.put(o.join('\n')); if (m) this.put('Q'); }
  res() { return Object.entries(this.r).filter(([, m]) => m.size).map(([k, m]) => `/${k} << ${[...m].map(([n, r]) => `/${n} ${r} 0 R`).join(' ')} >>`).join(' '); }
}
