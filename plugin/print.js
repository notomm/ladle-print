var __defProp = Object.defineProperty;
var __export = (target, all3) => {
  for (var name in all3)
    __defProp(target, name, { get: all3[name], enumerable: true });
};

// src/print.js
import { checkpoint as checkpoint5, P as P9, ASSETS as ASSETS6, on } from "/js/core/doc.js";
import { ic as ic7 } from "/js/icons.js";
import { decode as decode2 } from "/js/io/ladl.js";
import { pickFile as pickFile4, $ as $6, esc as esc6 } from "/js/ui.js";
import { toggle as toggleAid2, on as aid2 } from "/js/viewaids.js";

// src/model.js
var model_exports = {};
__export(model_exports, {
  BASE: () => BASE,
  CHAPTER: () => CHAPTER,
  GAP: () => GAP,
  LINE_BREAK: () => LINE_BREAK,
  MM: () => MM,
  PAGE_NO: () => PAGE_NO,
  PARA: () => PARA,
  SIZES: () => SIZES,
  TITLE: () => TITLE,
  VARS: () => VARS,
  addPages: () => addPages,
  allItems: () => allItems,
  area: () => area,
  autoSpans: () => autoSpans,
  canBase: () => canBase,
  charLook: () => charLook,
  clearOverrides: () => clearOverrides,
  columns: () => columns,
  copyItems: () => copyItems,
  dropPages: () => dropPages,
  dropStyle: () => dropStyle,
  findItem: () => findItem,
  format: () => format,
  grep: () => grep,
  guidesOf: () => guidesOf,
  insertRich: () => insertRich,
  insets: () => insets,
  link: () => link,
  newItem: () => newItem,
  newLayout: () => newLayout,
  newStory: () => newStory,
  nextOf: () => nextOf,
  nid: () => nid,
  obstacles: () => obstacles,
  overrides: () => overrides,
  paraAt: () => paraAt,
  paraLook: () => paraLook,
  paraSpan: () => paraSpan,
  parentOf: () => parentOf,
  places: () => places,
  redefine: () => redefine,
  removeItems: () => removeItems,
  replace: () => replace,
  rulesOf: () => rulesOf,
  runAt: () => runAt,
  setChar: () => setChar,
  setPara: () => setPara,
  sideOf: () => sideOf,
  spreads: () => spreads,
  styleLook: () => styleLook,
  styleName: () => styleName,
  takeRich: () => takeRich,
  tidyStories: () => tidyStories,
  unlink: () => unlink,
  usedFiles: () => usedFiles
});
var MM = 72 / 25.4;
var GAP = 70;
var PAGE_NO = "\uE018";
var CHAPTER = "\uE01A";
var TITLE = "\uE01B";
var VARS = /[\uE018\uE01A\uE01B]/;
var LINE_BREAK = "\u2028";
var SIZES = { a4: [210, 297], a5: [148, 210], b5: [176, 250], letter: [215.9, 279.4], magazine: [210, 280], book: [152.4, 228.6], pocket: [110, 180], square: [210, 210] };
var nid = (p = "x") => p + Math.random().toString(36).slice(2, 9);
var BASE = { font: "Crimson Text", style: "Regular", size: 11, lead: 0, track: 0, color: [0, 0, 0, 100], align: "left", before: 0, after: 0, left: 0, right: 0, first: 0, grid: false, caps: "", pos: "", under: false, hyph: false, lang: "en-us", keep: false, stick: false, tabs: null, brk: "", sink: 0, drop: 0, dropc: 1 };
var PARA = ["align", "before", "after", "left", "right", "first", "grid", "hyph", "lang", "keep", "stick", "tabs", "brk", "sink", "drop", "dropc"];
var newStory = (text = "", frames = []) => ({ text, runs: text ? [{ n: text.length }] : [], paras: text.split("\n").map(() => ({ ps: "body" })), frames });
function newLayout(o) {
  return {
    v: 1,
    w: o.w,
    h: o.h,
    facing: !!o.facing,
    bleed: o.bleed,
    slug: 0,
    grid: { start: o.m.t, step: 14 },
    parents: [{ id: nid("m"), name: "A", m: o.m, cols: o.cols, gap: o.gap, L: [], R: [] }],
    pages: [],
    stories: {},
    styles: { para: [{ id: "body", name: "Body", based: null, p: { hyph: true, lang: o.lang || "en-us", keep: true } }], char: [] },
    assets: []
  };
}
var addPages = (d, n, at3 = d.pages.length, parent = d.parents[0]?.id) => {
  const L8 = Array.from({ length: n }, () => ({ id: nid("p"), parent, items: [] }));
  d.pages.splice(at3, 0, ...L8);
  return L8;
};
var parentOf = (d, page) => d.parents.find((m) => m.id === page.parent) || null;
var sideOf = (d, i) => d.facing && i % 2 ? "L" : "R";
var spreads = (d) => {
  const L8 = [];
  d.pages.forEach((p, i) => {
    if (!d.facing || i % 2 || !i) L8.push([i]);
    else L8.at(-1).push(i);
  });
  return L8;
};
function places(d, parentId = null) {
  const H = d.h + GAP + d.bleed * 2;
  if (parentId) {
    const m = d.parents.find((q) => q.id === parentId);
    return m ? (d.facing ? ["L", "R"] : ["R"]).map((s) => ({ id: m.id + s, x: s === "L" ? -d.w : 0, y: 0, side: s, items: m[s], under: [], m: m.m, cols: m.cols, gap: m.gap, label: m.name, parent: m, row: 0 })) : [];
  }
  return spreads(d).flatMap((S5, row) => S5.map((i) => {
    const page = d.pages[i], m = parentOf(d, page), side = sideOf(d, i), gone = new Set(page.items.map((q) => q.from).filter(Boolean));
    return { id: page.id, i, x: side === "L" ? -d.w : 0, y: row * H, side, items: page.items, under: m ? m[side].filter((q) => !gone.has(q.id)) : [], m: m?.m || { t: 36, b: 36, i: 36, o: 36 }, cols: m?.cols || 1, gap: m?.gap || 12, label: String(i + (d.start ?? 1)), page, row };
  }));
}
var guidesOf = (p, make2 = false) => {
  const o = p.page || p.parent;
  if (make2) o.guides ||= p.page ? { v: [], h: [] } : {};
  if (p.page) return o.guides;
  if (make2) o.guides[p.side] ||= { v: [], h: [] };
  return o.guides?.[p.side];
};
var area = (d, p) => {
  const l = p.side === "L" ? p.m.o : p.m.i, r = p.side === "L" ? p.m.i : p.m.o;
  return { x: l, y: p.m.t, w: Math.max(1, d.w - l - r), h: Math.max(1, d.h - p.m.t - p.m.b) };
};
var columns = (a, n, gap) => {
  const w = (a.w - gap * (n - 1)) / n;
  return Array.from({ length: n }, (_, i) => [a.x + i * (w + gap), a.x + i * (w + gap) + w]);
};
function* allItems(d) {
  for (const p of d.pages) for (const it of p.items) yield [it, p.items, p];
  for (const m of d.parents) for (const s of ["L", "R"]) for (const it of m[s]) yield [it, m[s], m];
}
var findItem = (d, id) => {
  for (const q of allItems(d)) if (q[0].id === id) return q;
  return null;
};
var newItem = (type2, o) => ({ id: nid("i"), type: type2, x: 0, y: 0, w: 100, h: 100, rot: 0, fill: null, stroke: null, sw: 1, ...type2 === "text" ? { cols: 1, gap: 12, inset: 0, va: "top" } : type2 === "pic" ? { src: null, px: 0, py: 0, ps: 1 } : {}, ...o });
var insets = (it) => Array.isArray(it.inset) ? it.inset : [it.inset, it.inset, it.inset, it.inset].map((v) => v || 0);
function obstacles(d, ids) {
  const out = {};
  let any = false;
  const put2 = (L8, under) => {
    const W3 = [...L8, ...under].filter((q) => q.wrap);
    if (!W3.length) return;
    for (const f2 of L8) {
      if (!ids.has(f2.id) || f2.nowrap || f2.rot) continue;
      const B2 = W3.filter((q) => q !== f2).map((q) => {
        const a = (q.rot || 0) * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), w = q.w * c + q.h * s, h = q.w * s + q.h * c, cx = q.x + q.w / 2, cy = q.y + q.h / 2, k = q.wrap;
        return [k.jump ? -1e5 : cx - w / 2 - k.l, cy - h / 2 - k.t, k.jump ? 1e5 : cx + w / 2 + k.r, cy + h / 2 + k.b];
      }).filter((b) => b[0] < f2.x + f2.w && b[2] > f2.x && b[1] < f2.y + f2.h && b[3] > f2.y);
      if (B2.length) {
        out[f2.id] = B2;
        any = true;
      }
    }
  };
  d.pages.forEach((p, i) => {
    const m = parentOf(d, p), gone = m && new Set(p.items.map((q) => q.from));
    put2(p.items, m ? m[sideOf(d, i)].filter((q) => q.wrap && !gone.has(q.id)) : []);
  });
  for (const m of d.parents) for (const s of ["L", "R"]) put2(m[s], []);
  return any ? out : null;
}
function usedFiles(d) {
  const s = new Set(Object.keys(d.fonts || {}));
  for (const [it] of allItems(d)) if (it.src?.asset) s.add(it.src.asset);
  return [...s];
}
function removeItems(d, ids) {
  const S5 = new Set(ids);
  for (const [, L8] of [...allItems(d)]) for (let i = L8.length - 1; i >= 0; i--) if (S5.has(L8[i].id)) L8.splice(i, 1);
  tidyStories(d);
}
function tidyStories(d) {
  const have = /* @__PURE__ */ new Set();
  for (const [it] of allItems(d)) have.add(it.id);
  for (const [k, s] of Object.entries(d.stories)) {
    s.frames = s.frames.filter((f2) => have.has(f2));
    if (!s.frames.length) delete d.stories[k];
  }
}
function link(d, a, b) {
  const A2 = findItem(d, a)[0], B2 = findItem(d, b)[0];
  if (a === b || A2.story === B2.story) return false;
  const sb = d.stories[B2.story];
  if (!sb || sb.text || sb.frames.length > 1) return false;
  const s = d.stories[A2.story];
  delete d.stories[B2.story];
  B2.story = A2.story;
  s.frames.splice(s.frames.indexOf(a) + 1, 0, b);
  return true;
}
function unlink(d, a) {
  const s = d.stories[findItem(d, a)[0].story], rest2 = s.frames.splice(s.frames.indexOf(a) + 1);
  if (!rest2.length) return false;
  const k = nid("s");
  d.stories[k] = newStory("", rest2);
  for (const f2 of rest2) findItem(d, f2)[0].story = k;
  return true;
}
function copyItems(d, items2) {
  return structuredClone(items2).map((it) => {
    it.id = nid("i");
    delete it.from;
    if (it.type === "text") {
      const k = nid("s"), s = d.stories[it.story] || newStory();
      d.stories[k] = { ...structuredClone(s), frames: [it.id] };
      it.story = k;
    }
    return it;
  });
}
function dropPages(d, idx) {
  const S5 = new Set(idx.map((i) => d.pages[i].id));
  d.pages = d.pages.filter((p) => !S5.has(p.id));
  tidyStories(d);
}
var same = (a, b) => a.cs === b.cs && JSON.stringify(a.ov || {}) === JSON.stringify(b.ov || {});
var clean = (r) => {
  if (r.ov && !Object.keys(r.ov).length) delete r.ov;
  if (!r.cs) delete r.cs;
  return r;
};
var merge = (L8) => {
  const o = [];
  for (const r of L8) {
    if (!r.n) continue;
    if (o.length && same(o.at(-1), r)) o.at(-1).n += r.n;
    else o.push({ ...r });
  }
  return o;
};
function cut(runs, at3) {
  let p = 0;
  for (let i = 0; i < runs.length; i++) {
    if (p === at3) return i;
    if (at3 < p + runs[i].n) {
      const r = runs[i];
      runs.splice(i, 1, { ...r, n: at3 - p }, { ...r, n: p + r.n - at3 });
      return i + 1;
    }
    p += runs[i].n;
  }
  return runs.length;
}
var runAt = (s, i) => {
  let p = 0;
  for (const r of s.runs) {
    p += r.n;
    if (i < p) return r;
  }
  return s.runs.at(-1) || { ...s.blank, n: 0 };
};
var paraAt = (s, i) => {
  let n = 0;
  for (let k = s.text.indexOf("\n"); k >= 0 && k < i; k = s.text.indexOf("\n", k + 1)) n++;
  return n;
};
function replace(s, a, b, str2, look3 = null) {
  const r = look3 || runAt(s, Math.max(0, a - 1)), pi = paraAt(s, a), gone = s.text.slice(a, b).split("\n").length - 1, more = str2.split("\n").length - 1, i = cut(s.runs, a), j = cut(s.runs, b);
  s.runs.splice(i, j - i, clean({ n: str2.length, cs: r.cs, ov: r.ov && { ...r.ov } }));
  s.runs = merge(s.runs);
  s.paras.splice(pi + 1, gone);
  s.paras.splice(pi + 1, 0, ...Array.from({ length: more }, () => structuredClone(s.paras[pi])));
  s.text = s.text.slice(0, a) + str2 + s.text.slice(b);
}
function format(s, a, b, patch) {
  const para = {}, char = {};
  for (const [k, v] of Object.entries(patch)) (PARA.includes(k) ? para : char)[k] = v;
  const put2 = (r, p) => {
    const ov = { ...r.ov };
    for (const [k, v] of Object.entries(p)) if (v === void 0) delete ov[k];
    else ov[k] = v;
    r.ov = ov;
    return clean(r);
  };
  if (Object.keys(para).length) for (let i = paraAt(s, a); i <= paraAt(s, Math.max(a, b)); i++) {
    put2(s.paras[i], para);
  }
  if (Object.keys(char).length && !s.text) s.blank = put2({ ...s.blank }, char);
  if (Object.keys(char).length && b > a) {
    const i = cut(s.runs, a), j = cut(s.runs, b);
    for (let k = i; k < j; k++) put2(s.runs[k], char);
    s.runs = merge(s.runs);
  }
}
var chain = (L8, id, seen3 = /* @__PURE__ */ new Set()) => {
  const q = L8.find((x) => x.id === id);
  if (!q || seen3.has(id)) return {};
  seen3.add(id);
  return { ...q.based ? chain(L8, q.based, seen3) : {}, ...q.p };
};
var styleLook = (d, kind2, id) => chain(d.styles[kind2], id);
var paraLook = (d, p) => ({ ...BASE, ...chain(d.styles.para, p.ps), ...p.ov });
var charLook = (d, P10, r, auto = []) => ({ ...P10, ...Object.assign({}, ...auto.map((id) => chain(d.styles.char, id))), ...r.cs ? chain(d.styles.char, r.cs) : {}, ...r.ov });
var rule = (d, id, key2, seen3 = /* @__PURE__ */ new Set()) => {
  const q = d.styles.para.find((x) => x.id === id);
  if (!q || seen3.has(id)) return [];
  seen3.add(id);
  return q[key2] || (q.based ? rule(d, q.based, key2, seen3) : []);
};
var rulesOf = (d, id) => ({ nest: rule(d, id, "nest"), grep: rule(d, id, "grep") });
var SET = { w: "\\p{L}\\p{M}\\p{N}_", l: "\\p{Ll}", u: "\\p{Lu}", alpha: "\\p{L}", digit: "\\d", alnum: "\\p{L}\\p{N}", upper: "\\p{Lu}", lower: "\\p{Ll}", punct: "\\p{P}", space: "\\s" };
var W = `[${SET.w}]`;
var EDGE = { "<": `(?<!${W})(?=${W})`, ">": `(?<=${W})(?!${W})` };
var RX = /* @__PURE__ */ new Map();
function grep(src) {
  let q = RX.get(src);
  if (q) {
    if (q instanceof Error) throw q;
    return q;
  }
  let s = src, f2 = "gu", o = "", set = false;
  const m = /^\(\?([ims]+)\)/.exec(s);
  if (m) {
    s = s.slice(m[0].length);
    f2 += [...new Set(m[1])].join("");
  }
  for (let i = 0; i < s.length; i++) {
    const c = s[i], n = s[i + 1];
    if (c === "\\" && n !== void 0) {
      i++;
      if (n === "w" || n === "l" || n === "u" && !/^[0-9a-f{]/i.test(s[i + 1] || "")) o += set ? SET[n] : `[${SET[n]}]`;
      else if (n === "W") o += `[^${SET.w}]`;
      else if (EDGE[n] && !set) o += EDGE[n];
      else if (n === "b" && !set) o += `(?:${EDGE["<"]}|${EDGE[">"]})`;
      else if (/[a-zA-Z0-9]/.test(n) || /[\^$\\.*+?()[\]{}|/-]/.test(n)) o += n === "-" && !set ? "-" : c + n;
      else o += n;
      continue;
    }
    if (set && c === "[" && n === ":") {
      const k = /^\[:(\w+):\]/.exec(s.slice(i));
      if (k && SET[k[1]]) {
        o += SET[k[1]];
        i += k[0].length - 1;
        continue;
      }
    }
    if (c === "[" && !set) set = true;
    else if (c === "]") set = false;
    else if (c === "[" && set) {
      o += "\\[";
      continue;
    }
    o += c;
  }
  try {
    q = new RegExp(o, f2);
  } catch (e) {
    q = new Error(e.message.replace(/^.*: /, ""));
  }
  RX.set(src, q);
  if (q instanceof Error) throw q;
  return q;
}
function autoSpans(text, { nest, grep: G }) {
  const out = [];
  let at3 = 0;
  for (const r of nest) {
    if (at3 >= text.length) break;
    const n = Math.max(1, r.n || 1);
    let e = at3;
    if (r.to === "char") e = at3 + n;
    else if (r.to === "text") {
      let k = at3 - 1, ch = r.ch || ":";
      for (let i = 0; i < n; i++) {
        const q = text.indexOf(ch, k + 1);
        if (q < 0) {
          k = -1;
          break;
        }
        k = q + ch.length - 1;
      }
      e = k < at3 ? text.length : k + 1;
    } else {
      const re = r.to === "word" ? /\S+\s*/gy : /[^.!?…]*(?:[.!?…]+["'”’»)]*\s*|$)/gy;
      re.lastIndex = at3;
      for (let i = 0; i < n && re.lastIndex < text.length; i++) {
        const m = re.exec(text);
        if (!m?.[0]) break;
        e = re.lastIndex;
      }
    }
    e = Math.min(text.length, e);
    if (r.cs && e > at3) out.push([at3, e, r.cs]);
    at3 = Math.max(at3, e);
  }
  for (const r of G) {
    if (!r.cs || !r.re) continue;
    let re;
    try {
      re = grep(r.re);
    } catch {
      continue;
    }
    re.lastIndex = 0;
    for (const m of text.matchAll(re)) if (m[0]) out.push([m.index, m.index + m[0].length, r.cs]);
  }
  return out;
}
var nextOf = (d, id) => {
  const n = d.styles.para.find((s) => s.id === id)?.next;
  return d.styles.para.some((s) => s.id === n) ? n : id;
};
function overrides(s, a, b) {
  for (let i = paraAt(s, a); i <= paraAt(s, Math.max(a, b)); i++) if (s.paras[i]?.ov) return true;
  const [x, y] = paraSpan(s, a, b);
  let p = 0;
  for (const r of s.runs) {
    if (r.ov && p < y && p + r.n > x) return true;
    p += r.n;
  }
  return !s.text && !!s.blank?.ov;
}
var paraSpan = (s, a, b) => {
  const e = s.text.indexOf("\n", Math.max(a, b));
  return [s.text.lastIndexOf("\n", a - 1) + 1, e < 0 ? s.text.length : e];
};
function clearOverrides(s, a, b) {
  const sel = b > a && paraAt(s, a) === paraAt(s, b) && !(a === paraSpan(s, a, b)[0] && b === paraSpan(s, a, b)[1]), [x, y] = sel ? [a, b] : paraSpan(s, a, b);
  if (!sel) for (let i = paraAt(s, a); i <= paraAt(s, Math.max(a, b)); i++) delete s.paras[i].ov;
  if (y > x) {
    const i = cut(s.runs, x), j = cut(s.runs, y);
    for (let k = i; k < j; k++) delete s.runs[k].ov;
    s.runs = merge(s.runs);
  }
  if (!s.text) delete s.blank;
}
function setPara(s, a, b, id) {
  for (let i = paraAt(s, a); i <= paraAt(s, Math.max(a, b)); i++) s.paras[i].ps = id;
}
function setChar(s, a, b, id) {
  if (!s.text) s.blank = clean({ ...s.blank, cs: id || void 0 });
  if (b <= a) return;
  const i = cut(s.runs, a), j = cut(s.runs, b);
  for (let k = i; k < j; k++) {
    s.runs[k].cs = id || void 0;
    clean(s.runs[k]);
  }
  s.runs = merge(s.runs);
}
function redefine(d, s, i) {
  const p = s.paras[paraAt(s, i)], q = d.styles.para.find((x2) => x2.id === p.ps), r = runAt(s, i);
  if (!q) return;
  const [x, y] = paraSpan(s, i, i);
  q.p = { ...q.p, ...p.ov, ...r.cs ? {} : r.ov };
  delete p.ov;
  if (!r.cs && r.ov) {
    const was = JSON.stringify(r.ov), a = cut(s.runs, x), b = cut(s.runs, y);
    for (let k = a; k < b; k++) if (JSON.stringify(s.runs[k].ov) === was) delete s.runs[k].ov;
    s.runs = merge(s.runs);
  }
}
function dropStyle(d, kind2, id) {
  const L8 = d.styles[kind2], q = L8.find((x) => x.id === id), to = kind2 === "para" ? q.based && q.based !== id ? q.based : "body" : null;
  L8.splice(L8.indexOf(q), 1);
  for (const x of L8) {
    if (x.based === id) {
      x.p = { ...q.p, ...x.p };
      x.based = q.based || null;
    }
    if (x.next === id) delete x.next;
  }
  for (const s of Object.values(d.stories)) {
    if (kind2 === "para") {
      for (const p of s.paras) if (p.ps === id) p.ps = to;
    } else {
      for (const r of [...s.runs, s.blank || {}]) if (r.cs === id) delete r.cs;
      s.runs = merge(s.runs);
    }
  }
  if (kind2 === "char") for (const x of d.styles.para) {
    for (const k of ["nest", "grep"]) if (x[k]) x[k] = x[k].map((r) => r.cs === id ? { ...r, cs: null } : r);
  }
}
var canBase = (d, kind2, a, b) => {
  for (let q = b, n = 0; q && n < 99; n++) {
    if (q === a) return false;
    q = d.styles[kind2].find((x) => x.id === q)?.based;
  }
  return true;
};
var styleName = (d, kind2, name) => {
  const H = new Set(d.styles[kind2].map((s) => s.name));
  let n = name, i = 2;
  while (H.has(n)) n = `${name} ${i++}`;
  return n;
};
function insertRich(s, a, b, R) {
  const empty2 = paraSpan(s, a, a)[0] === a && b >= paraSpan(s, a, b)[1], pi = paraAt(s, a);
  replace(s, a, b, R.text);
  const i = cut(s.runs, a), j = cut(s.runs, a + R.text.length);
  s.runs.splice(i, j - i, ...structuredClone(R.runs));
  s.runs = merge(s.runs);
  R.paras.forEach((p, k) => {
    if (!p || !k && !empty2) return;
    const q = s.paras[pi + k];
    if (q && p.ps) {
      q.ps = p.ps;
      if (p.ov) q.ov = structuredClone(p.ov);
      else delete q.ov;
    }
  });
}
function takeRich(s, a, b) {
  const c = { runs: structuredClone(s.runs) }, i = cut(c.runs, a), j = cut(c.runs, b);
  return { text: s.text.slice(a, b), runs: c.runs.slice(i, j), paras: structuredClone(s.paras.slice(paraAt(s, a), paraAt(s, b) + 1)) };
}

// src/view.js
var view_exports = {};
__export(view_exports, {
  D: () => D,
  PL: () => PL,
  S: () => S,
  TOOLS: () => TOOLS,
  all: () => all,
  applyLook: () => applyLook,
  arrange: () => arrange,
  change: () => change,
  copy: () => copy,
  current: () => current,
  duplicate: () => duplicate,
  duplicatePage: () => duplicatePage,
  endEdit: () => endEdit,
  enterPicture: () => enterPicture,
  fitTo: () => fitTo,
  init: () => init2,
  items: () => items,
  neat: () => neat,
  ownText: () => ownText,
  paste: () => paste,
  pasteAny: () => pasteAny,
  pick: () => pick,
  placeOf: () => placeOf,
  redraw: () => redraw,
  remove: () => remove,
  select: () => select,
  setTool: () => setTool,
  startEdit: () => startEdit,
  type: () => type,
  typeRich: () => typeRich,
  zoom: () => zoom
});
import * as SN from "/js/core/snap.js";
import { drawMarks, toggle as toggleAid, on as aid } from "/js/viewaids.js";
import { checkpoint, gesture, undo, redo } from "/js/core/doc.js";
import { ic } from "/js/icons.js";
import { isDialogOpen } from "/js/ui.js";

// node_modules/harfbuzzjs/dist/harfbuzz.js
async function createHarfBuzz(moduleArg = {}) {
  var moduleRtn;
  var Module2 = moduleArg;
  var ENVIRONMENT_IS_WEB = typeof window == "object";
  var ENVIRONMENT_IS_WORKER = typeof WorkerGlobalScope != "undefined";
  var ENVIRONMENT_IS_NODE = typeof process == "object" && process.versions?.node && process.type != "renderer";
  if (ENVIRONMENT_IS_NODE) {
    const { createRequire } = await import("module");
    var require2 = createRequire(import.meta.url);
  }
  var arguments_ = [];
  var thisProgram = "./this.program";
  var quit_ = (status, toThrow) => {
    throw toThrow;
  };
  var _scriptName = import.meta.url;
  var scriptDirectory = "";
  function locateFile(path) {
    if (Module2["locateFile"]) {
      return Module2["locateFile"](path, scriptDirectory);
    }
    return scriptDirectory + path;
  }
  var readAsync, readBinary;
  if (ENVIRONMENT_IS_NODE) {
    var fs = require2("fs");
    if (_scriptName.startsWith("file:")) {
      scriptDirectory = require2("path").dirname(require2("url").fileURLToPath(_scriptName)) + "/";
    }
    readBinary = (filename) => {
      filename = isFileURI(filename) ? new URL(filename) : filename;
      var ret = fs.readFileSync(filename);
      return ret;
    };
    readAsync = async (filename, binary = true) => {
      filename = isFileURI(filename) ? new URL(filename) : filename;
      var ret = fs.readFileSync(filename, binary ? void 0 : "utf8");
      return ret;
    };
    if (process.argv.length > 1) {
      thisProgram = process.argv[1].replace(/\\/g, "/");
    }
    arguments_ = process.argv.slice(2);
    quit_ = (status, toThrow) => {
      process.exitCode = status;
      throw toThrow;
    };
  } else if (ENVIRONMENT_IS_WEB || ENVIRONMENT_IS_WORKER) {
    try {
      scriptDirectory = new URL(".", _scriptName).href;
    } catch {
    }
    {
      if (ENVIRONMENT_IS_WORKER) {
        readBinary = (url) => {
          var xhr = new XMLHttpRequest();
          xhr.open("GET", url, false);
          xhr.responseType = "arraybuffer";
          xhr.send(null);
          return new Uint8Array(xhr.response);
        };
      }
      readAsync = async (url) => {
        if (isFileURI(url)) {
          return new Promise((resolve, reject) => {
            var xhr = new XMLHttpRequest();
            xhr.open("GET", url, true);
            xhr.responseType = "arraybuffer";
            xhr.onload = () => {
              if (xhr.status == 200 || xhr.status == 0 && xhr.response) {
                resolve(xhr.response);
                return;
              }
              reject(xhr.status);
            };
            xhr.onerror = reject;
            xhr.send(null);
          });
        }
        var response = await fetch(url, { credentials: "same-origin" });
        if (response.ok) {
          return response.arrayBuffer();
        }
        throw new Error(response.status + " : " + response.url);
      };
    }
  } else {
  }
  var out = console.log.bind(console);
  var err = console.error.bind(console);
  var wasmBinary;
  var ABORT = false;
  var EXITSTATUS;
  var isFileURI = (filename) => filename.startsWith("file://");
  var readyPromiseResolve, readyPromiseReject;
  var wasmMemory;
  var HEAP8, HEAPU8, HEAP16, HEAPU16, HEAP32, HEAPU32, HEAPF32, HEAPF64;
  var HEAP64, HEAPU64;
  var runtimeInitialized = false;
  function updateMemoryViews() {
    var b = wasmMemory.buffer;
    Module2["HEAP8"] = HEAP8 = new Int8Array(b);
    HEAP16 = new Int16Array(b);
    Module2["HEAPU8"] = HEAPU8 = new Uint8Array(b);
    Module2["HEAPU16"] = HEAPU16 = new Uint16Array(b);
    Module2["HEAP32"] = HEAP32 = new Int32Array(b);
    Module2["HEAPU32"] = HEAPU32 = new Uint32Array(b);
    Module2["HEAPF32"] = HEAPF32 = new Float32Array(b);
    HEAPF64 = new Float64Array(b);
    HEAP64 = new BigInt64Array(b);
    HEAPU64 = new BigUint64Array(b);
  }
  function preRun() {
    if (Module2["preRun"]) {
      if (typeof Module2["preRun"] == "function") Module2["preRun"] = [Module2["preRun"]];
      while (Module2["preRun"].length) {
        addOnPreRun(Module2["preRun"].shift());
      }
    }
    callRuntimeCallbacks(onPreRuns);
  }
  function initRuntime() {
    runtimeInitialized = true;
    wasmExports["__wasm_call_ctors"]();
  }
  function postRun() {
    if (Module2["postRun"]) {
      if (typeof Module2["postRun"] == "function") Module2["postRun"] = [Module2["postRun"]];
      while (Module2["postRun"].length) {
        addOnPostRun(Module2["postRun"].shift());
      }
    }
    callRuntimeCallbacks(onPostRuns);
  }
  var runDependencies = 0;
  var dependenciesFulfilled = null;
  function addRunDependency(id) {
    runDependencies++;
    Module2["monitorRunDependencies"]?.(runDependencies);
  }
  function removeRunDependency(id) {
    runDependencies--;
    Module2["monitorRunDependencies"]?.(runDependencies);
    if (runDependencies == 0) {
      if (dependenciesFulfilled) {
        var callback = dependenciesFulfilled;
        dependenciesFulfilled = null;
        callback();
      }
    }
  }
  function abort(what) {
    Module2["onAbort"]?.(what);
    what = "Aborted(" + what + ")";
    err(what);
    ABORT = true;
    what += ". Build with -sASSERTIONS for more info.";
    var e = new WebAssembly.RuntimeError(what);
    readyPromiseReject?.(e);
    throw e;
  }
  var wasmBinaryFile;
  function findWasmBinary() {
    if (Module2["locateFile"]) {
      return locateFile("harfbuzz.wasm");
    }
    return new URL("harfbuzz.wasm", import.meta.url).href;
  }
  function getBinarySync(file2) {
    if (file2 == wasmBinaryFile && wasmBinary) {
      return new Uint8Array(wasmBinary);
    }
    if (readBinary) {
      return readBinary(file2);
    }
    throw "both async and sync fetching of the wasm failed";
  }
  async function getWasmBinary(binaryFile) {
    if (!wasmBinary) {
      try {
        var response = await readAsync(binaryFile);
        return new Uint8Array(response);
      } catch {
      }
    }
    return getBinarySync(binaryFile);
  }
  async function instantiateArrayBuffer(binaryFile, imports) {
    try {
      var binary = await getWasmBinary(binaryFile);
      var instance = await WebAssembly.instantiate(binary, imports);
      return instance;
    } catch (reason) {
      err(`failed to asynchronously prepare wasm: ${reason}`);
      abort(reason);
    }
  }
  async function instantiateAsync(binary, binaryFile, imports) {
    if (!binary && !isFileURI(binaryFile) && !ENVIRONMENT_IS_NODE) {
      try {
        var response = fetch(binaryFile, { credentials: "same-origin" });
        var instantiationResult = await WebAssembly.instantiateStreaming(response, imports);
        return instantiationResult;
      } catch (reason) {
        err(`wasm streaming compile failed: ${reason}`);
        err("falling back to ArrayBuffer instantiation");
      }
    }
    return instantiateArrayBuffer(binaryFile, imports);
  }
  function getWasmImports() {
    return { env: wasmImports, wasi_snapshot_preview1: wasmImports };
  }
  async function createWasm() {
    function receiveInstance(instance, module) {
      wasmExports = instance.exports;
      Module2["wasmExports"] = wasmExports;
      wasmMemory = wasmExports["memory"];
      updateMemoryViews();
      wasmTable = wasmExports["__indirect_function_table"];
      assignWasmExports(wasmExports);
      removeRunDependency("wasm-instantiate");
      return wasmExports;
    }
    addRunDependency("wasm-instantiate");
    function receiveInstantiationResult(result2) {
      return receiveInstance(result2["instance"]);
    }
    var info = getWasmImports();
    if (Module2["instantiateWasm"]) {
      return new Promise((resolve, reject) => {
        Module2["instantiateWasm"](info, (mod, inst) => {
          resolve(receiveInstance(mod, inst));
        });
      });
    }
    wasmBinaryFile ??= findWasmBinary();
    var result = await instantiateAsync(wasmBinary, wasmBinaryFile, info);
    var exports2 = receiveInstantiationResult(result);
    return exports2;
  }
  class ExitStatus {
    name = "ExitStatus";
    constructor(status) {
      this.message = `Program terminated with exit(${status})`;
      this.status = status;
    }
  }
  var callRuntimeCallbacks = (callbacks) => {
    while (callbacks.length > 0) {
      callbacks.shift()(Module2);
    }
  };
  var onPostRuns = [];
  var addOnPostRun = (cb) => onPostRuns.push(cb);
  var onPreRuns = [];
  var addOnPreRun = (cb) => onPreRuns.push(cb);
  var noExitRuntime = true;
  var stackRestore = (val) => __emscripten_stack_restore(val);
  var stackSave = () => _emscripten_stack_get_current();
  var __abort_js = () => abort("");
  var runtimeKeepaliveCounter = 0;
  var __emscripten_runtime_keepalive_clear = () => {
    noExitRuntime = false;
    runtimeKeepaliveCounter = 0;
  };
  var timers = {};
  var handleException = (e) => {
    if (e instanceof ExitStatus || e == "unwind") {
      return EXITSTATUS;
    }
    quit_(1, e);
  };
  var keepRuntimeAlive = () => noExitRuntime || runtimeKeepaliveCounter > 0;
  var _proc_exit = (code) => {
    EXITSTATUS = code;
    if (!keepRuntimeAlive()) {
      Module2["onExit"]?.(code);
      ABORT = true;
    }
    quit_(code, new ExitStatus(code));
  };
  var exitJS = (status, implicit) => {
    EXITSTATUS = status;
    _proc_exit(status);
  };
  var _exit = exitJS;
  var maybeExit = () => {
    if (!keepRuntimeAlive()) {
      try {
        _exit(EXITSTATUS);
      } catch (e) {
        handleException(e);
      }
    }
  };
  var callUserCallback = (func) => {
    if (ABORT) {
      return;
    }
    try {
      func();
      maybeExit();
    } catch (e) {
      handleException(e);
    }
  };
  var _emscripten_get_now = () => performance.now();
  var __setitimer_js = (which, timeout_ms) => {
    if (timers[which]) {
      clearTimeout(timers[which].id);
      delete timers[which];
    }
    if (!timeout_ms) return 0;
    var id = setTimeout(() => {
      delete timers[which];
      callUserCallback(() => __emscripten_timeout(which, _emscripten_get_now()));
    }, timeout_ms);
    timers[which] = { id, timeout_ms };
    return 0;
  };
  var getHeapMax = () => 2147483648;
  var alignMemory = (size, alignment) => Math.ceil(size / alignment) * alignment;
  var growMemory = (size) => {
    var oldHeapSize = wasmMemory.buffer.byteLength;
    var pages2 = (size - oldHeapSize + 65535) / 65536 | 0;
    try {
      wasmMemory.grow(pages2);
      updateMemoryViews();
      return 1;
    } catch (e) {
    }
  };
  var _emscripten_resize_heap = (requestedSize) => {
    var oldSize = HEAPU8.length;
    requestedSize >>>= 0;
    var maxHeapSize = getHeapMax();
    if (requestedSize > maxHeapSize) {
      return false;
    }
    for (var cutDown = 1; cutDown <= 4; cutDown *= 2) {
      var overGrownHeapSize = oldSize * (1 + 0.2 / cutDown);
      overGrownHeapSize = Math.min(overGrownHeapSize, requestedSize + 100663296);
      var newSize = Math.min(maxHeapSize, alignMemory(Math.max(requestedSize, overGrownHeapSize), 65536));
      var replacement = growMemory(newSize);
      if (replacement) {
        return true;
      }
    }
    return false;
  };
  var uleb128EncodeWithLen = (arr) => {
    const n = arr.length;
    return [n % 128 | 128, n >> 7, ...arr];
  };
  var wasmTypeCodes = { i: 127, p: 127, j: 126, f: 125, d: 124, e: 111 };
  var generateTypePack = (types) => uleb128EncodeWithLen(Array.from(types, (type2) => {
    var code = wasmTypeCodes[type2];
    return code;
  }));
  var convertJsFunctionToWasm = (func, sig) => {
    var bytes = Uint8Array.of(0, 97, 115, 109, 1, 0, 0, 0, 1, ...uleb128EncodeWithLen([1, 96, ...generateTypePack(sig.slice(1)), ...generateTypePack(sig[0] === "v" ? "" : sig[0])]), 2, 7, 1, 1, 101, 1, 102, 0, 0, 7, 5, 1, 1, 102, 0, 0);
    var module = new WebAssembly.Module(bytes);
    var instance = new WebAssembly.Instance(module, { e: { f: func } });
    var wrappedFunc = instance.exports["f"];
    return wrappedFunc;
  };
  var wasmTable;
  var getWasmTableEntry = (funcPtr) => wasmTable.get(funcPtr);
  var updateTableMap = (offset, count) => {
    if (functionsInTableMap) {
      for (var i = offset; i < offset + count; i++) {
        var item2 = getWasmTableEntry(i);
        if (item2) {
          functionsInTableMap.set(item2, i);
        }
      }
    }
  };
  var functionsInTableMap;
  var getFunctionAddress = (func) => {
    if (!functionsInTableMap) {
      functionsInTableMap = /* @__PURE__ */ new WeakMap();
      updateTableMap(0, wasmTable.length);
    }
    return functionsInTableMap.get(func) || 0;
  };
  var freeTableIndexes = [];
  var getEmptyTableSlot = () => {
    if (freeTableIndexes.length) {
      return freeTableIndexes.pop();
    }
    return wasmTable["grow"](1);
  };
  var setWasmTableEntry = (idx, func) => wasmTable.set(idx, func);
  var addFunction = (func, sig) => {
    var rtn = getFunctionAddress(func);
    if (rtn) {
      return rtn;
    }
    var ret = getEmptyTableSlot();
    try {
      setWasmTableEntry(ret, func);
    } catch (err2) {
      if (!(err2 instanceof TypeError)) {
        throw err2;
      }
      var wrapped = convertJsFunctionToWasm(func, sig);
      setWasmTableEntry(ret, wrapped);
    }
    functionsInTableMap.set(func, ret);
    return ret;
  };
  var removeFunction = (index) => {
    functionsInTableMap.delete(getWasmTableEntry(index));
    setWasmTableEntry(index, null);
    freeTableIndexes.push(index);
  };
  var stackAlloc = (sz) => __emscripten_stack_alloc(sz);
  {
    if (Module2["noExitRuntime"]) noExitRuntime = Module2["noExitRuntime"];
    if (Module2["print"]) out = Module2["print"];
    if (Module2["printErr"]) err = Module2["printErr"];
    if (Module2["wasmBinary"]) wasmBinary = Module2["wasmBinary"];
    if (Module2["arguments"]) arguments_ = Module2["arguments"];
    if (Module2["thisProgram"]) thisProgram = Module2["thisProgram"];
  }
  Module2["wasmExports"] = wasmExports;
  Module2["stackSave"] = stackSave;
  Module2["stackRestore"] = stackRestore;
  Module2["stackAlloc"] = stackAlloc;
  Module2["addFunction"] = addFunction;
  Module2["removeFunction"] = removeFunction;
  var _hb_blob_create, _hb_blob_destroy, _hb_blob_get_length, _hb_blob_get_data, _hb_buffer_serialize, _hb_buffer_create, _hb_buffer_reset, _hb_buffer_reference, _hb_buffer_destroy, _hb_buffer_get_content_type, _hb_buffer_set_direction, _hb_buffer_set_script, _hb_buffer_set_language, _hb_buffer_set_flags, _hb_buffer_set_cluster_level, _hb_buffer_clear_contents, _hb_buffer_add, _hb_buffer_get_length, _hb_buffer_get_glyph_infos, _hb_buffer_get_glyph_positions, _hb_glyph_info_get_glyph_flags, _hb_buffer_guess_segment_properties, _hb_buffer_add_utf8, _hb_buffer_add_utf16, _hb_buffer_add_codepoints, _hb_buffer_set_message_func, _hb_language_from_string, _hb_language_to_string, _hb_script_from_string, _hb_version, _hb_version_string, _hb_feature_from_string, _hb_feature_to_string, _hb_variation_from_string, _hb_variation_to_string, _malloc, _free, _hb_draw_funcs_set_move_to_func, _hb_draw_funcs_set_line_to_func, _hb_draw_funcs_set_quadratic_to_func, _hb_draw_funcs_set_cubic_to_func, _hb_draw_funcs_set_close_path_func, _hb_draw_funcs_create, _hb_draw_funcs_destroy, _hb_face_create, _hb_face_reference, _hb_face_destroy, _hb_face_reference_table, _hb_face_get_upem, _hb_face_collect_unicodes, _hb_font_funcs_create, _hb_font_funcs_destroy, _hb_font_funcs_set_font_h_extents_func, _hb_font_funcs_set_font_v_extents_func, _hb_font_funcs_set_nominal_glyph_func, _hb_font_funcs_set_nominal_glyphs_func, _hb_font_funcs_set_variation_glyph_func, _hb_font_funcs_set_glyph_h_advance_func, _hb_font_funcs_set_glyph_v_advance_func, _hb_font_funcs_set_glyph_h_advances_func, _hb_font_funcs_set_glyph_v_advances_func, _hb_font_funcs_set_glyph_h_origin_func, _hb_font_funcs_set_glyph_v_origin_func, _hb_font_funcs_set_glyph_h_kerning_func, _hb_font_funcs_set_glyph_extents_func, _hb_font_funcs_set_glyph_name_func, _hb_font_funcs_set_glyph_from_name_func, _hb_font_get_h_extents, _hb_font_get_v_extents, _hb_font_get_glyph, _hb_font_get_nominal_glyph, _hb_font_get_variation_glyph, _hb_font_get_glyph_h_advance, _hb_font_get_glyph_v_advance, _hb_font_get_glyph_h_origin, _hb_font_get_glyph_v_origin, _hb_font_get_glyph_extents, _hb_font_get_glyph_from_name, _hb_font_draw_glyph_or_fail, _hb_font_paint_glyph_or_fail, _hb_font_draw_glyph, _hb_font_paint_glyph, _hb_font_glyph_to_string, _hb_font_create, _hb_font_set_variations, _hb_font_create_sub_font, _hb_font_reference, _hb_font_destroy, _hb_font_get_face, _hb_font_set_funcs, _hb_font_set_scale, _hb_ot_color_has_palettes, _hb_ot_color_palette_get_count, _hb_ot_color_palette_get_name_id, _hb_ot_color_palette_color_get_name_id, _hb_ot_color_palette_get_flags, _hb_ot_color_palette_get_colors, _hb_ot_color_has_layers, _hb_ot_color_has_paint, _hb_ot_color_glyph_has_paint, _hb_ot_color_glyph_get_layers, _hb_ot_color_has_png, _hb_ot_color_glyph_reference_png, _hb_ot_layout_get_glyph_class, _hb_ot_layout_get_ligature_carets, _hb_ot_layout_table_get_script_tags, _hb_ot_layout_table_get_feature_tags, _hb_ot_layout_script_get_language_tags, _hb_ot_layout_language_get_feature_tags, _hb_ot_layout_feature_get_lookups, _hb_ot_layout_feature_get_name_ids, _hb_ot_metrics_get_position_with_fallback, _hb_ot_layout_lookup_get_optical_bound, _hb_ot_tags_from_script_and_language, _hb_ot_metrics_get_position, _hb_ot_metrics_get_variation, _hb_ot_metrics_get_x_variation, _hb_ot_metrics_get_y_variation, _hb_ot_name_list_names, _hb_ot_name_get_utf16, _hb_set_create, _hb_set_destroy, _hb_ot_tag_to_script, _hb_ot_tag_to_language, _hb_ot_tags_to_script_and_language, _hb_ot_var_get_axis_infos, _hb_paint_funcs_set_push_transform_func, _hb_paint_funcs_set_pop_transform_func, _hb_paint_funcs_set_color_glyph_func, _hb_paint_funcs_set_push_clip_glyph_func, _hb_paint_funcs_set_push_clip_rectangle_func, _hb_paint_funcs_set_pop_clip_func, _hb_paint_funcs_set_color_func, _hb_paint_funcs_set_image_func, _hb_paint_funcs_set_linear_gradient_func, _hb_paint_funcs_set_radial_gradient_func, _hb_paint_funcs_set_sweep_gradient_func, _hb_paint_funcs_set_push_group_func, _hb_paint_funcs_set_pop_group_func, _hb_paint_funcs_set_custom_palette_color_func, _hb_paint_funcs_create, _hb_paint_funcs_destroy, _hb_color_line_get_color_stops, _hb_color_line_get_extend, _hb_set_get_population, _hb_set_next_many, _hb_shape, __emscripten_timeout, __emscripten_stack_restore, __emscripten_stack_alloc, _emscripten_stack_get_current;
  function assignWasmExports(wasmExports2) {
    Module2["_hb_blob_create"] = _hb_blob_create = wasmExports2["hb_blob_create"];
    Module2["_hb_blob_destroy"] = _hb_blob_destroy = wasmExports2["hb_blob_destroy"];
    Module2["_hb_blob_get_length"] = _hb_blob_get_length = wasmExports2["hb_blob_get_length"];
    Module2["_hb_blob_get_data"] = _hb_blob_get_data = wasmExports2["hb_blob_get_data"];
    Module2["_hb_buffer_serialize"] = _hb_buffer_serialize = wasmExports2["hb_buffer_serialize"];
    Module2["_hb_buffer_create"] = _hb_buffer_create = wasmExports2["hb_buffer_create"];
    Module2["_hb_buffer_reset"] = _hb_buffer_reset = wasmExports2["hb_buffer_reset"];
    Module2["_hb_buffer_reference"] = _hb_buffer_reference = wasmExports2["hb_buffer_reference"];
    Module2["_hb_buffer_destroy"] = _hb_buffer_destroy = wasmExports2["hb_buffer_destroy"];
    Module2["_hb_buffer_get_content_type"] = _hb_buffer_get_content_type = wasmExports2["hb_buffer_get_content_type"];
    Module2["_hb_buffer_set_direction"] = _hb_buffer_set_direction = wasmExports2["hb_buffer_set_direction"];
    Module2["_hb_buffer_set_script"] = _hb_buffer_set_script = wasmExports2["hb_buffer_set_script"];
    Module2["_hb_buffer_set_language"] = _hb_buffer_set_language = wasmExports2["hb_buffer_set_language"];
    Module2["_hb_buffer_set_flags"] = _hb_buffer_set_flags = wasmExports2["hb_buffer_set_flags"];
    Module2["_hb_buffer_set_cluster_level"] = _hb_buffer_set_cluster_level = wasmExports2["hb_buffer_set_cluster_level"];
    Module2["_hb_buffer_clear_contents"] = _hb_buffer_clear_contents = wasmExports2["hb_buffer_clear_contents"];
    Module2["_hb_buffer_add"] = _hb_buffer_add = wasmExports2["hb_buffer_add"];
    Module2["_hb_buffer_get_length"] = _hb_buffer_get_length = wasmExports2["hb_buffer_get_length"];
    Module2["_hb_buffer_get_glyph_infos"] = _hb_buffer_get_glyph_infos = wasmExports2["hb_buffer_get_glyph_infos"];
    Module2["_hb_buffer_get_glyph_positions"] = _hb_buffer_get_glyph_positions = wasmExports2["hb_buffer_get_glyph_positions"];
    Module2["_hb_glyph_info_get_glyph_flags"] = _hb_glyph_info_get_glyph_flags = wasmExports2["hb_glyph_info_get_glyph_flags"];
    Module2["_hb_buffer_guess_segment_properties"] = _hb_buffer_guess_segment_properties = wasmExports2["hb_buffer_guess_segment_properties"];
    Module2["_hb_buffer_add_utf8"] = _hb_buffer_add_utf8 = wasmExports2["hb_buffer_add_utf8"];
    Module2["_hb_buffer_add_utf16"] = _hb_buffer_add_utf16 = wasmExports2["hb_buffer_add_utf16"];
    Module2["_hb_buffer_add_codepoints"] = _hb_buffer_add_codepoints = wasmExports2["hb_buffer_add_codepoints"];
    Module2["_hb_buffer_set_message_func"] = _hb_buffer_set_message_func = wasmExports2["hb_buffer_set_message_func"];
    Module2["_hb_language_from_string"] = _hb_language_from_string = wasmExports2["hb_language_from_string"];
    Module2["_hb_language_to_string"] = _hb_language_to_string = wasmExports2["hb_language_to_string"];
    Module2["_hb_script_from_string"] = _hb_script_from_string = wasmExports2["hb_script_from_string"];
    Module2["_hb_version"] = _hb_version = wasmExports2["hb_version"];
    Module2["_hb_version_string"] = _hb_version_string = wasmExports2["hb_version_string"];
    Module2["_hb_feature_from_string"] = _hb_feature_from_string = wasmExports2["hb_feature_from_string"];
    Module2["_hb_feature_to_string"] = _hb_feature_to_string = wasmExports2["hb_feature_to_string"];
    Module2["_hb_variation_from_string"] = _hb_variation_from_string = wasmExports2["hb_variation_from_string"];
    Module2["_hb_variation_to_string"] = _hb_variation_to_string = wasmExports2["hb_variation_to_string"];
    Module2["_malloc"] = _malloc = wasmExports2["malloc"];
    Module2["_free"] = _free = wasmExports2["free"];
    Module2["_hb_draw_funcs_set_move_to_func"] = _hb_draw_funcs_set_move_to_func = wasmExports2["hb_draw_funcs_set_move_to_func"];
    Module2["_hb_draw_funcs_set_line_to_func"] = _hb_draw_funcs_set_line_to_func = wasmExports2["hb_draw_funcs_set_line_to_func"];
    Module2["_hb_draw_funcs_set_quadratic_to_func"] = _hb_draw_funcs_set_quadratic_to_func = wasmExports2["hb_draw_funcs_set_quadratic_to_func"];
    Module2["_hb_draw_funcs_set_cubic_to_func"] = _hb_draw_funcs_set_cubic_to_func = wasmExports2["hb_draw_funcs_set_cubic_to_func"];
    Module2["_hb_draw_funcs_set_close_path_func"] = _hb_draw_funcs_set_close_path_func = wasmExports2["hb_draw_funcs_set_close_path_func"];
    Module2["_hb_draw_funcs_create"] = _hb_draw_funcs_create = wasmExports2["hb_draw_funcs_create"];
    Module2["_hb_draw_funcs_destroy"] = _hb_draw_funcs_destroy = wasmExports2["hb_draw_funcs_destroy"];
    Module2["_hb_face_create"] = _hb_face_create = wasmExports2["hb_face_create"];
    Module2["_hb_face_reference"] = _hb_face_reference = wasmExports2["hb_face_reference"];
    Module2["_hb_face_destroy"] = _hb_face_destroy = wasmExports2["hb_face_destroy"];
    Module2["_hb_face_reference_table"] = _hb_face_reference_table = wasmExports2["hb_face_reference_table"];
    Module2["_hb_face_get_upem"] = _hb_face_get_upem = wasmExports2["hb_face_get_upem"];
    Module2["_hb_face_collect_unicodes"] = _hb_face_collect_unicodes = wasmExports2["hb_face_collect_unicodes"];
    Module2["_hb_font_funcs_create"] = _hb_font_funcs_create = wasmExports2["hb_font_funcs_create"];
    Module2["_hb_font_funcs_destroy"] = _hb_font_funcs_destroy = wasmExports2["hb_font_funcs_destroy"];
    Module2["_hb_font_funcs_set_font_h_extents_func"] = _hb_font_funcs_set_font_h_extents_func = wasmExports2["hb_font_funcs_set_font_h_extents_func"];
    Module2["_hb_font_funcs_set_font_v_extents_func"] = _hb_font_funcs_set_font_v_extents_func = wasmExports2["hb_font_funcs_set_font_v_extents_func"];
    Module2["_hb_font_funcs_set_nominal_glyph_func"] = _hb_font_funcs_set_nominal_glyph_func = wasmExports2["hb_font_funcs_set_nominal_glyph_func"];
    Module2["_hb_font_funcs_set_nominal_glyphs_func"] = _hb_font_funcs_set_nominal_glyphs_func = wasmExports2["hb_font_funcs_set_nominal_glyphs_func"];
    Module2["_hb_font_funcs_set_variation_glyph_func"] = _hb_font_funcs_set_variation_glyph_func = wasmExports2["hb_font_funcs_set_variation_glyph_func"];
    Module2["_hb_font_funcs_set_glyph_h_advance_func"] = _hb_font_funcs_set_glyph_h_advance_func = wasmExports2["hb_font_funcs_set_glyph_h_advance_func"];
    Module2["_hb_font_funcs_set_glyph_v_advance_func"] = _hb_font_funcs_set_glyph_v_advance_func = wasmExports2["hb_font_funcs_set_glyph_v_advance_func"];
    Module2["_hb_font_funcs_set_glyph_h_advances_func"] = _hb_font_funcs_set_glyph_h_advances_func = wasmExports2["hb_font_funcs_set_glyph_h_advances_func"];
    Module2["_hb_font_funcs_set_glyph_v_advances_func"] = _hb_font_funcs_set_glyph_v_advances_func = wasmExports2["hb_font_funcs_set_glyph_v_advances_func"];
    Module2["_hb_font_funcs_set_glyph_h_origin_func"] = _hb_font_funcs_set_glyph_h_origin_func = wasmExports2["hb_font_funcs_set_glyph_h_origin_func"];
    Module2["_hb_font_funcs_set_glyph_v_origin_func"] = _hb_font_funcs_set_glyph_v_origin_func = wasmExports2["hb_font_funcs_set_glyph_v_origin_func"];
    Module2["_hb_font_funcs_set_glyph_h_kerning_func"] = _hb_font_funcs_set_glyph_h_kerning_func = wasmExports2["hb_font_funcs_set_glyph_h_kerning_func"];
    Module2["_hb_font_funcs_set_glyph_extents_func"] = _hb_font_funcs_set_glyph_extents_func = wasmExports2["hb_font_funcs_set_glyph_extents_func"];
    Module2["_hb_font_funcs_set_glyph_name_func"] = _hb_font_funcs_set_glyph_name_func = wasmExports2["hb_font_funcs_set_glyph_name_func"];
    Module2["_hb_font_funcs_set_glyph_from_name_func"] = _hb_font_funcs_set_glyph_from_name_func = wasmExports2["hb_font_funcs_set_glyph_from_name_func"];
    Module2["_hb_font_get_h_extents"] = _hb_font_get_h_extents = wasmExports2["hb_font_get_h_extents"];
    Module2["_hb_font_get_v_extents"] = _hb_font_get_v_extents = wasmExports2["hb_font_get_v_extents"];
    Module2["_hb_font_get_glyph"] = _hb_font_get_glyph = wasmExports2["hb_font_get_glyph"];
    Module2["_hb_font_get_nominal_glyph"] = _hb_font_get_nominal_glyph = wasmExports2["hb_font_get_nominal_glyph"];
    Module2["_hb_font_get_variation_glyph"] = _hb_font_get_variation_glyph = wasmExports2["hb_font_get_variation_glyph"];
    Module2["_hb_font_get_glyph_h_advance"] = _hb_font_get_glyph_h_advance = wasmExports2["hb_font_get_glyph_h_advance"];
    Module2["_hb_font_get_glyph_v_advance"] = _hb_font_get_glyph_v_advance = wasmExports2["hb_font_get_glyph_v_advance"];
    Module2["_hb_font_get_glyph_h_origin"] = _hb_font_get_glyph_h_origin = wasmExports2["hb_font_get_glyph_h_origin"];
    Module2["_hb_font_get_glyph_v_origin"] = _hb_font_get_glyph_v_origin = wasmExports2["hb_font_get_glyph_v_origin"];
    Module2["_hb_font_get_glyph_extents"] = _hb_font_get_glyph_extents = wasmExports2["hb_font_get_glyph_extents"];
    Module2["_hb_font_get_glyph_from_name"] = _hb_font_get_glyph_from_name = wasmExports2["hb_font_get_glyph_from_name"];
    Module2["_hb_font_draw_glyph_or_fail"] = _hb_font_draw_glyph_or_fail = wasmExports2["hb_font_draw_glyph_or_fail"];
    Module2["_hb_font_paint_glyph_or_fail"] = _hb_font_paint_glyph_or_fail = wasmExports2["hb_font_paint_glyph_or_fail"];
    Module2["_hb_font_draw_glyph"] = _hb_font_draw_glyph = wasmExports2["hb_font_draw_glyph"];
    Module2["_hb_font_paint_glyph"] = _hb_font_paint_glyph = wasmExports2["hb_font_paint_glyph"];
    Module2["_hb_font_glyph_to_string"] = _hb_font_glyph_to_string = wasmExports2["hb_font_glyph_to_string"];
    Module2["_hb_font_create"] = _hb_font_create = wasmExports2["hb_font_create"];
    Module2["_hb_font_set_variations"] = _hb_font_set_variations = wasmExports2["hb_font_set_variations"];
    Module2["_hb_font_create_sub_font"] = _hb_font_create_sub_font = wasmExports2["hb_font_create_sub_font"];
    Module2["_hb_font_reference"] = _hb_font_reference = wasmExports2["hb_font_reference"];
    Module2["_hb_font_destroy"] = _hb_font_destroy = wasmExports2["hb_font_destroy"];
    Module2["_hb_font_get_face"] = _hb_font_get_face = wasmExports2["hb_font_get_face"];
    Module2["_hb_font_set_funcs"] = _hb_font_set_funcs = wasmExports2["hb_font_set_funcs"];
    Module2["_hb_font_set_scale"] = _hb_font_set_scale = wasmExports2["hb_font_set_scale"];
    Module2["_hb_ot_color_has_palettes"] = _hb_ot_color_has_palettes = wasmExports2["hb_ot_color_has_palettes"];
    Module2["_hb_ot_color_palette_get_count"] = _hb_ot_color_palette_get_count = wasmExports2["hb_ot_color_palette_get_count"];
    Module2["_hb_ot_color_palette_get_name_id"] = _hb_ot_color_palette_get_name_id = wasmExports2["hb_ot_color_palette_get_name_id"];
    Module2["_hb_ot_color_palette_color_get_name_id"] = _hb_ot_color_palette_color_get_name_id = wasmExports2["hb_ot_color_palette_color_get_name_id"];
    Module2["_hb_ot_color_palette_get_flags"] = _hb_ot_color_palette_get_flags = wasmExports2["hb_ot_color_palette_get_flags"];
    Module2["_hb_ot_color_palette_get_colors"] = _hb_ot_color_palette_get_colors = wasmExports2["hb_ot_color_palette_get_colors"];
    Module2["_hb_ot_color_has_layers"] = _hb_ot_color_has_layers = wasmExports2["hb_ot_color_has_layers"];
    Module2["_hb_ot_color_has_paint"] = _hb_ot_color_has_paint = wasmExports2["hb_ot_color_has_paint"];
    Module2["_hb_ot_color_glyph_has_paint"] = _hb_ot_color_glyph_has_paint = wasmExports2["hb_ot_color_glyph_has_paint"];
    Module2["_hb_ot_color_glyph_get_layers"] = _hb_ot_color_glyph_get_layers = wasmExports2["hb_ot_color_glyph_get_layers"];
    Module2["_hb_ot_color_has_png"] = _hb_ot_color_has_png = wasmExports2["hb_ot_color_has_png"];
    Module2["_hb_ot_color_glyph_reference_png"] = _hb_ot_color_glyph_reference_png = wasmExports2["hb_ot_color_glyph_reference_png"];
    Module2["_hb_ot_layout_get_glyph_class"] = _hb_ot_layout_get_glyph_class = wasmExports2["hb_ot_layout_get_glyph_class"];
    Module2["_hb_ot_layout_get_ligature_carets"] = _hb_ot_layout_get_ligature_carets = wasmExports2["hb_ot_layout_get_ligature_carets"];
    Module2["_hb_ot_layout_table_get_script_tags"] = _hb_ot_layout_table_get_script_tags = wasmExports2["hb_ot_layout_table_get_script_tags"];
    Module2["_hb_ot_layout_table_get_feature_tags"] = _hb_ot_layout_table_get_feature_tags = wasmExports2["hb_ot_layout_table_get_feature_tags"];
    Module2["_hb_ot_layout_script_get_language_tags"] = _hb_ot_layout_script_get_language_tags = wasmExports2["hb_ot_layout_script_get_language_tags"];
    Module2["_hb_ot_layout_language_get_feature_tags"] = _hb_ot_layout_language_get_feature_tags = wasmExports2["hb_ot_layout_language_get_feature_tags"];
    Module2["_hb_ot_layout_feature_get_lookups"] = _hb_ot_layout_feature_get_lookups = wasmExports2["hb_ot_layout_feature_get_lookups"];
    Module2["_hb_ot_layout_feature_get_name_ids"] = _hb_ot_layout_feature_get_name_ids = wasmExports2["hb_ot_layout_feature_get_name_ids"];
    Module2["_hb_ot_metrics_get_position_with_fallback"] = _hb_ot_metrics_get_position_with_fallback = wasmExports2["hb_ot_metrics_get_position_with_fallback"];
    Module2["_hb_ot_layout_lookup_get_optical_bound"] = _hb_ot_layout_lookup_get_optical_bound = wasmExports2["hb_ot_layout_lookup_get_optical_bound"];
    Module2["_hb_ot_tags_from_script_and_language"] = _hb_ot_tags_from_script_and_language = wasmExports2["hb_ot_tags_from_script_and_language"];
    Module2["_hb_ot_metrics_get_position"] = _hb_ot_metrics_get_position = wasmExports2["hb_ot_metrics_get_position"];
    Module2["_hb_ot_metrics_get_variation"] = _hb_ot_metrics_get_variation = wasmExports2["hb_ot_metrics_get_variation"];
    Module2["_hb_ot_metrics_get_x_variation"] = _hb_ot_metrics_get_x_variation = wasmExports2["hb_ot_metrics_get_x_variation"];
    Module2["_hb_ot_metrics_get_y_variation"] = _hb_ot_metrics_get_y_variation = wasmExports2["hb_ot_metrics_get_y_variation"];
    Module2["_hb_ot_name_list_names"] = _hb_ot_name_list_names = wasmExports2["hb_ot_name_list_names"];
    Module2["_hb_ot_name_get_utf16"] = _hb_ot_name_get_utf16 = wasmExports2["hb_ot_name_get_utf16"];
    Module2["_hb_set_create"] = _hb_set_create = wasmExports2["hb_set_create"];
    Module2["_hb_set_destroy"] = _hb_set_destroy = wasmExports2["hb_set_destroy"];
    Module2["_hb_ot_tag_to_script"] = _hb_ot_tag_to_script = wasmExports2["hb_ot_tag_to_script"];
    Module2["_hb_ot_tag_to_language"] = _hb_ot_tag_to_language = wasmExports2["hb_ot_tag_to_language"];
    Module2["_hb_ot_tags_to_script_and_language"] = _hb_ot_tags_to_script_and_language = wasmExports2["hb_ot_tags_to_script_and_language"];
    Module2["_hb_ot_var_get_axis_infos"] = _hb_ot_var_get_axis_infos = wasmExports2["hb_ot_var_get_axis_infos"];
    Module2["_hb_paint_funcs_set_push_transform_func"] = _hb_paint_funcs_set_push_transform_func = wasmExports2["hb_paint_funcs_set_push_transform_func"];
    Module2["_hb_paint_funcs_set_pop_transform_func"] = _hb_paint_funcs_set_pop_transform_func = wasmExports2["hb_paint_funcs_set_pop_transform_func"];
    Module2["_hb_paint_funcs_set_color_glyph_func"] = _hb_paint_funcs_set_color_glyph_func = wasmExports2["hb_paint_funcs_set_color_glyph_func"];
    Module2["_hb_paint_funcs_set_push_clip_glyph_func"] = _hb_paint_funcs_set_push_clip_glyph_func = wasmExports2["hb_paint_funcs_set_push_clip_glyph_func"];
    Module2["_hb_paint_funcs_set_push_clip_rectangle_func"] = _hb_paint_funcs_set_push_clip_rectangle_func = wasmExports2["hb_paint_funcs_set_push_clip_rectangle_func"];
    Module2["_hb_paint_funcs_set_pop_clip_func"] = _hb_paint_funcs_set_pop_clip_func = wasmExports2["hb_paint_funcs_set_pop_clip_func"];
    Module2["_hb_paint_funcs_set_color_func"] = _hb_paint_funcs_set_color_func = wasmExports2["hb_paint_funcs_set_color_func"];
    Module2["_hb_paint_funcs_set_image_func"] = _hb_paint_funcs_set_image_func = wasmExports2["hb_paint_funcs_set_image_func"];
    Module2["_hb_paint_funcs_set_linear_gradient_func"] = _hb_paint_funcs_set_linear_gradient_func = wasmExports2["hb_paint_funcs_set_linear_gradient_func"];
    Module2["_hb_paint_funcs_set_radial_gradient_func"] = _hb_paint_funcs_set_radial_gradient_func = wasmExports2["hb_paint_funcs_set_radial_gradient_func"];
    Module2["_hb_paint_funcs_set_sweep_gradient_func"] = _hb_paint_funcs_set_sweep_gradient_func = wasmExports2["hb_paint_funcs_set_sweep_gradient_func"];
    Module2["_hb_paint_funcs_set_push_group_func"] = _hb_paint_funcs_set_push_group_func = wasmExports2["hb_paint_funcs_set_push_group_func"];
    Module2["_hb_paint_funcs_set_pop_group_func"] = _hb_paint_funcs_set_pop_group_func = wasmExports2["hb_paint_funcs_set_pop_group_func"];
    Module2["_hb_paint_funcs_set_custom_palette_color_func"] = _hb_paint_funcs_set_custom_palette_color_func = wasmExports2["hb_paint_funcs_set_custom_palette_color_func"];
    Module2["_hb_paint_funcs_create"] = _hb_paint_funcs_create = wasmExports2["hb_paint_funcs_create"];
    Module2["_hb_paint_funcs_destroy"] = _hb_paint_funcs_destroy = wasmExports2["hb_paint_funcs_destroy"];
    Module2["_hb_color_line_get_color_stops"] = _hb_color_line_get_color_stops = wasmExports2["hb_color_line_get_color_stops"];
    Module2["_hb_color_line_get_extend"] = _hb_color_line_get_extend = wasmExports2["hb_color_line_get_extend"];
    Module2["_hb_set_get_population"] = _hb_set_get_population = wasmExports2["hb_set_get_population"];
    Module2["_hb_set_next_many"] = _hb_set_next_many = wasmExports2["hb_set_next_many"];
    Module2["_hb_shape"] = _hb_shape = wasmExports2["hb_shape"];
    __emscripten_timeout = wasmExports2["_emscripten_timeout"];
    __emscripten_stack_restore = wasmExports2["_emscripten_stack_restore"];
    __emscripten_stack_alloc = wasmExports2["_emscripten_stack_alloc"];
    _emscripten_stack_get_current = wasmExports2["emscripten_stack_get_current"];
  }
  var wasmImports = { _abort_js: __abort_js, _emscripten_runtime_keepalive_clear: __emscripten_runtime_keepalive_clear, _setitimer_js: __setitimer_js, emscripten_resize_heap: _emscripten_resize_heap, proc_exit: _proc_exit };
  var wasmExports = await createWasm();
  function run() {
    if (runDependencies > 0) {
      dependenciesFulfilled = run;
      return;
    }
    preRun();
    if (runDependencies > 0) {
      dependenciesFulfilled = run;
      return;
    }
    function doRun() {
      Module2["calledRun"] = true;
      if (ABORT) return;
      initRuntime();
      readyPromiseResolve?.(Module2);
      Module2["onRuntimeInitialized"]?.();
      postRun();
    }
    if (Module2["setStatus"]) {
      Module2["setStatus"]("Running...");
      setTimeout(() => {
        setTimeout(() => Module2["setStatus"](""), 1);
        doRun();
      }, 1);
    } else {
      doRun();
    }
  }
  function preInit() {
    if (Module2["preInit"]) {
      if (typeof Module2["preInit"] == "function") Module2["preInit"] = [Module2["preInit"]];
      while (Module2["preInit"].length > 0) {
        Module2["preInit"].shift()();
      }
    }
  }
  preInit();
  run();
  if (runtimeInitialized) {
    moduleRtn = Module2;
  } else {
    moduleRtn = new Promise((resolve, reject) => {
      readyPromiseResolve = resolve;
      readyPromiseReject = reject;
    });
  }
  ;
  return moduleRtn;
}
var harfbuzz_default = createHarfBuzz;

// node_modules/harfbuzzjs/dist/index.mjs
var Module;
var exports;
var freeFuncPtr;
var utf8Decoder = new TextDecoder("utf8");
var utf8Encoder = new TextEncoder();
var registry = new FinalizationRegistry((cleanup) => {
  cleanup();
});
function track(obj, destroy) {
  const ptr = obj.ptr;
  registry.register(obj, () => destroy(ptr));
}
function init(module) {
  Module = module;
  exports = Module.wasmExports;
  freeFuncPtr = Module.addFunction((ptr) => {
    exports.free(ptr);
  }, "vi");
}
function hb_tag(s) {
  return (s.charCodeAt(0) & 255) << 24 | (s.charCodeAt(1) & 255) << 16 | (s.charCodeAt(2) & 255) << 8 | (s.charCodeAt(3) & 255) << 0;
}
function hb_untag(tag) {
  return String.fromCharCode(tag >> 24 & 255, tag >> 16 & 255, tag >> 8 & 255, tag >> 0 & 255);
}
function utf8_ptr_to_string(ptr, length) {
  let end;
  if (length == void 0) end = Module.HEAPU8.indexOf(0, ptr);
  else end = ptr + length;
  return utf8Decoder.decode(Module.HEAPU8.subarray(ptr, end));
}
function utf16_ptr_to_string(ptr, length) {
  const end = ptr / 2 + length;
  return String.fromCharCode(...Module.HEAPU16.subarray(ptr / 2, end));
}
function string_to_ascii_ptr(text) {
  const ptr = exports.malloc(text.length + 1);
  for (let i = 0; i < text.length; ++i) {
    const char = text.charCodeAt(i);
    if (char > 127) throw new Error("Expected ASCII text");
    Module.HEAPU8[ptr + i] = char;
  }
  Module.HEAPU8[ptr + text.length] = 0;
  return {
    ptr,
    length: text.length,
    free: function() {
      exports.free(ptr);
    }
  };
}
function string_to_utf8_ptr(text) {
  const ptr = exports.malloc(text.length);
  utf8Encoder.encodeInto(text, Module.HEAPU8.subarray(ptr, ptr + text.length));
  return {
    ptr,
    length: text.length,
    free: function() {
      exports.free(ptr);
    }
  };
}
function string_to_utf16_ptr(text) {
  const ptr = exports.malloc(text.length * 2);
  const words3 = Module.HEAPU16.subarray(ptr / 2, ptr / 2 + text.length);
  for (let i = 0; i < words3.length; ++i) words3[i] = text.charCodeAt(i);
  return {
    ptr,
    length: words3.length,
    free: function() {
      exports.free(ptr);
    }
  };
}
function language_to_string(language) {
  return utf8_ptr_to_string(exports.hb_language_to_string(language));
}
function language_from_string(str2) {
  const languageStr = string_to_ascii_ptr(str2);
  const languagePtr = exports.hb_language_from_string(languageStr.ptr, -1);
  languageStr.free();
  return languagePtr;
}
function typed_array_from_set(setPtr) {
  const setCount = exports.hb_set_get_population(setPtr);
  const arrayPtr = exports.malloc(setCount << 2);
  const arrayOffset = arrayPtr >> 2;
  exports.hb_set_next_many(setPtr, -1, arrayPtr, setCount);
  return Module.HEAPU32.subarray(arrayOffset, arrayOffset + setCount);
}
var callbackData = [void 0];
var freeCallbackData = [];
function register_callback_data_pointer(data2) {
  if (data2 === void 0) return 0;
  const dataPtr = freeCallbackData.pop() ?? callbackData.length;
  callbackData[dataPtr] = data2;
  return dataPtr;
}
function get_callback_data(dataPtr) {
  return callbackData[dataPtr];
}
function remove_callback_data_pointer(dataPtr) {
  if (dataPtr === 0) return;
  callbackData[dataPtr] = void 0;
  freeCallbackData.push(dataPtr);
}
function color_from_int(color) {
  return {
    red: color >> 8 & 255,
    green: color >> 16 & 255,
    blue: color >> 24 & 255,
    alpha: color & 255
  };
}
function color_to_int(color) {
  return (color.red << 8 | color.green << 16 | color.blue << 24 | color.alpha) >>> 0;
}
var Blob2 = class {
  /**
  * @param data Binary font data.
  */
  constructor(data2) {
    const array = data2 instanceof Uint8Array ? data2 : new Uint8Array(data2);
    const blobPtr = exports.malloc(array.byteLength);
    Module.HEAPU8.set(array, blobPtr);
    this.ptr = exports.hb_blob_create(blobPtr, array.byteLength, 2, blobPtr, freeFuncPtr);
    track(this, exports.hb_blob_destroy);
  }
};
var HB_OT_NAME_ID_INVALID = 65535;
var Face = class {
  constructor(arg, index = 0) {
    if (typeof arg === "number") this.ptr = exports.hb_face_reference(arg);
    else this.ptr = exports.hb_face_create(arg.ptr, index);
    this.upem = exports.hb_face_get_upem(this.ptr);
    track(this, exports.hb_face_destroy);
  }
  /**
  * Return the binary contents of an OpenType table.
  * @param table Table name
  * @returns A Uint8Array of the table data, or undefined if the table is not found.
  */
  referenceTable(table2) {
    const blob = exports.hb_face_reference_table(this.ptr, hb_tag(table2));
    const length = exports.hb_blob_get_length(blob);
    if (!length) return;
    const blobptr = exports.hb_blob_get_data(blob, 0);
    return Module.HEAPU8.subarray(blobptr, blobptr + length);
  }
  /**
  * Return variation axis infos.
  * @returns A dictionary mapping axis tags to {@link AxisInfo} values.
  */
  getAxisInfos() {
    const sp = Module.stackSave();
    const axis = Module.stackAlloc(2048);
    const c = Module.stackAlloc(4);
    Module.HEAPU32[c / 4] = 64;
    exports.hb_ot_var_get_axis_infos(this.ptr, 0, c, axis);
    const result = {};
    Array.from({ length: Module.HEAPU32[c / 4] }).forEach((_, i) => {
      const info = {
        axisIndex: Module.HEAPU32[axis / 4 + i * 8],
        tag: hb_untag(Module.HEAPU32[axis / 4 + i * 8 + 1]),
        nameId: Module.HEAPU32[axis / 4 + i * 8 + 2],
        flags: Module.HEAPU32[axis / 4 + i * 8 + 3],
        min: Module.HEAPF32[axis / 4 + i * 8 + 4],
        default: Module.HEAPF32[axis / 4 + i * 8 + 5],
        max: Module.HEAPF32[axis / 4 + i * 8 + 6]
      };
      result[info.tag] = info;
    });
    Module.stackRestore(sp);
    return result;
  }
  /**
  * Return unicodes the face supports.
  * @returns A Uint32Array of supported Unicode code points.
  */
  collectUnicodes() {
    const unicodeSetPtr = exports.hb_set_create();
    exports.hb_face_collect_unicodes(this.ptr, unicodeSetPtr);
    const result = typed_array_from_set(unicodeSetPtr);
    exports.hb_set_destroy(unicodeSetPtr);
    return result;
  }
  /**
  * Return all scripts enumerated in the specified face's
  * GSUB table or GPOS table.
  * @param table The table to query, either "GSUB" or "GPOS".
  * @returns An array of 4-character script tag strings.
  */
  getTableScriptTags(table2) {
    const sp = Module.stackSave();
    const tableTag = hb_tag(table2);
    let startOffset = 0;
    let scriptCount = 128;
    const scriptCountPtr = Module.stackAlloc(4);
    const scriptTagsPtr = Module.stackAlloc(512);
    const tags = [];
    while (scriptCount == 128) {
      Module.HEAPU32[scriptCountPtr / 4] = scriptCount;
      exports.hb_ot_layout_table_get_script_tags(this.ptr, tableTag, startOffset, scriptCountPtr, scriptTagsPtr);
      scriptCount = Module.HEAPU32[scriptCountPtr / 4];
      const scriptTags = Module.HEAPU32.subarray(scriptTagsPtr / 4, scriptTagsPtr / 4 + scriptCount);
      tags.push(...Array.from(scriptTags).map(hb_untag));
      startOffset += scriptCount;
    }
    Module.stackRestore(sp);
    return tags;
  }
  /**
  * Return all features enumerated in the specified face's
  * GSUB table or GPOS table.
  * @param table The table to query, either "GSUB" or "GPOS".
  * @returns An array of 4-character feature tag strings.
  */
  getTableFeatureTags(table2) {
    const sp = Module.stackSave();
    const tableTag = hb_tag(table2);
    let startOffset = 0;
    let featureCount = 128;
    const featureCountPtr = Module.stackAlloc(4);
    const featureTagsPtr = Module.stackAlloc(512);
    const tags = [];
    while (featureCount == 128) {
      Module.HEAPU32[featureCountPtr / 4] = featureCount;
      exports.hb_ot_layout_table_get_feature_tags(this.ptr, tableTag, startOffset, featureCountPtr, featureTagsPtr);
      featureCount = Module.HEAPU32[featureCountPtr / 4];
      const featureTags = Module.HEAPU32.subarray(featureTagsPtr / 4, featureTagsPtr / 4 + featureCount);
      tags.push(...Array.from(featureTags).map(hb_untag));
      startOffset += featureCount;
    }
    Module.stackRestore(sp);
    return tags;
  }
  /**
  * Return language tags in the given face's GSUB or GPOS table, underneath
  * the specified script index.
  * @param table The table to query, either "GSUB" or "GPOS".
  * @param scriptIndex The index of the script to query.
  * @returns An array of 4-character language tag strings.
  */
  getScriptLanguageTags(table2, scriptIndex) {
    const sp = Module.stackSave();
    const tableTag = hb_tag(table2);
    let startOffset = 0;
    let languageCount = 128;
    const languageCountPtr = Module.stackAlloc(4);
    const languageTagsPtr = Module.stackAlloc(512);
    const tags = [];
    while (languageCount == 128) {
      Module.HEAPU32[languageCountPtr / 4] = languageCount;
      exports.hb_ot_layout_script_get_language_tags(this.ptr, tableTag, scriptIndex, startOffset, languageCountPtr, languageTagsPtr);
      languageCount = Module.HEAPU32[languageCountPtr / 4];
      const languageTags = Module.HEAPU32.subarray(languageTagsPtr / 4, languageTagsPtr / 4 + languageCount);
      tags.push(...Array.from(languageTags).map(hb_untag));
      startOffset += languageCount;
    }
    Module.stackRestore(sp);
    return tags;
  }
  /**
  * Return all features in the specified face's GSUB table or GPOS table,
  * underneath the specified script and language.
  * @param table The table to query, either "GSUB" or "GPOS".
  * @param scriptIndex The index of the script to query.
  * @param languageIndex The index of the language to query.
  * @returns An array of 4-character feature tag strings.
  */
  getLanguageFeatureTags(table2, scriptIndex, languageIndex) {
    const sp = Module.stackSave();
    const tableTag = hb_tag(table2);
    let startOffset = 0;
    let featureCount = 128;
    const featureCountPtr = Module.stackAlloc(4);
    const featureTagsPtr = Module.stackAlloc(512);
    const tags = [];
    while (featureCount == 128) {
      Module.HEAPU32[featureCountPtr / 4] = featureCount;
      exports.hb_ot_layout_language_get_feature_tags(this.ptr, tableTag, scriptIndex, languageIndex, startOffset, featureCountPtr, featureTagsPtr);
      featureCount = Module.HEAPU32[featureCountPtr / 4];
      const featureTags = Module.HEAPU32.subarray(featureTagsPtr / 4, featureTagsPtr / 4 + featureCount);
      tags.push(...Array.from(featureTags).map(hb_untag));
      startOffset += featureCount;
    }
    Module.stackRestore(sp);
    return tags;
  }
  /**
  * Fetches a list of all lookups enumerated for the specified feature, in
  * the specified face's GSUB table or GPOS table.
  * @param table The table to query, either "GSUB" or "GPOS".
  * @param featureIndex The index of the requested feature.
  * @returns An array of lookup indexes.
  */
  getFeatureLookups(table2, featureIndex) {
    const sp = Module.stackSave();
    const tableTag = hb_tag(table2);
    let startOffset = 0;
    let lookupCount = 128;
    const lookupCountPtr = Module.stackAlloc(4);
    const lookupIndexesPtr = Module.stackAlloc(512);
    const lookups = [];
    while (lookupCount == 128) {
      Module.HEAPU32[lookupCountPtr / 4] = lookupCount;
      exports.hb_ot_layout_feature_get_lookups(this.ptr, tableTag, featureIndex, startOffset, lookupCountPtr, lookupIndexesPtr);
      lookupCount = Module.HEAPU32[lookupCountPtr / 4];
      const lookupIndexes = Module.HEAPU32.subarray(lookupIndexesPtr / 4, lookupIndexesPtr / 4 + lookupCount);
      lookups.push(...Array.from(lookupIndexes));
      startOffset += lookupCount;
    }
    Module.stackRestore(sp);
    return lookups;
  }
  /**
  * Get the GDEF class of the requested glyph.
  * @param glyph The glyph to get the class of.
  * @returns The {@link GlyphClass} of the glyph.
  */
  getGlyphClass(glyph) {
    return exports.hb_ot_layout_get_glyph_class(this.ptr, glyph);
  }
  /**
  * Return all names in the specified face's name table.
  * @returns An array of {nameId, language} entries.
  */
  listNames() {
    const sp = Module.stackSave();
    const numEntriesPtr = Module.stackAlloc(4);
    const entriesPtr = exports.hb_ot_name_list_names(this.ptr, numEntriesPtr);
    const numEntries = Module.HEAPU32[numEntriesPtr / 4];
    const entries = [];
    for (let i = 0; i < numEntries; i++) entries.push({
      nameId: Module.HEAPU32[entriesPtr / 4 + i * 3],
      language: language_to_string(Module.HEAPU32[entriesPtr / 4 + i * 3 + 2])
    });
    Module.stackRestore(sp);
    return entries;
  }
  /**
  * Get the name of the specified face.
  * @param nameId The ID of the name to get.
  * @param language The language of the name to get.
  * @returns The name string.
  */
  getName(nameId, language) {
    const sp = Module.stackSave();
    const languagePtr = language_from_string(language);
    const nameLen = exports.hb_ot_name_get_utf16(this.ptr, nameId, languagePtr, 0, 0) + 1;
    const textSizePtr = Module.stackAlloc(4);
    const textPtr = exports.malloc(nameLen * 2);
    Module.HEAPU32[textSizePtr / 4] = nameLen;
    exports.hb_ot_name_get_utf16(this.ptr, nameId, languagePtr, textSizePtr, textPtr);
    const name = utf16_ptr_to_string(textPtr, nameLen - 1);
    exports.free(textPtr);
    Module.stackRestore(sp);
    return name;
  }
  /**
  * Get the name IDs of the specified feature.
  * @param table The table to query, either "GSUB" or "GPOS".
  * @param featureIndex The index of the feature to query.
  * @returns An object with name IDs, or undefined if not found.
  */
  getFeatureNameIds(table2, featureIndex) {
    const sp = Module.stackSave();
    const tableTag = hb_tag(table2);
    const labelIdPtr = Module.stackAlloc(4);
    const tooltipIdPtr = Module.stackAlloc(4);
    const sampleIdPtr = Module.stackAlloc(4);
    const numNamedParametersPtr = Module.stackAlloc(4);
    const firstParameterIdPtr = Module.stackAlloc(4);
    const found = exports.hb_ot_layout_feature_get_name_ids(this.ptr, tableTag, featureIndex, labelIdPtr, tooltipIdPtr, sampleIdPtr, numNamedParametersPtr, firstParameterIdPtr);
    let names;
    if (found) {
      const uiLabelNameId = Module.HEAPU32[labelIdPtr / 4];
      const uiTooltipTextNameId = Module.HEAPU32[tooltipIdPtr / 4];
      const sampleTextNameId = Module.HEAPU32[sampleIdPtr / 4];
      const numNamedParameters = Module.HEAPU32[numNamedParametersPtr / 4];
      const firstParameterId = Module.HEAPU32[firstParameterIdPtr / 4];
      names = { paramUiLabelNameIds: Array.from({ length: numNamedParameters }, (_, i) => firstParameterId + i) };
      if (uiLabelNameId != HB_OT_NAME_ID_INVALID) names.uiLabelNameId = uiLabelNameId;
      if (uiTooltipTextNameId != HB_OT_NAME_ID_INVALID) names.uiTooltipTextNameId = uiTooltipTextNameId;
      if (sampleTextNameId != HB_OT_NAME_ID_INVALID) names.sampleTextNameId = sampleTextNameId;
    }
    Module.stackRestore(sp);
    return names;
  }
  /**
  * Tests whether a face includes a `CPAL` color-palette table.
  * @returns `true` if data found, `false` otherwise.
  */
  hasColorPalettes() {
    return !!exports.hb_ot_color_has_palettes(this.ptr);
  }
  /**
  * Fetches the color palettes in the face's `CPAL` table.
  * @returns An array of the face's {@link ColorPalette | color palettes}.
  */
  getColorPalettes() {
    const count = exports.hb_ot_color_palette_get_count(this.ptr);
    const palettes = [];
    const sp = Module.stackSave();
    const countPtr = Module.stackAlloc(4);
    const colorsPtr = Module.stackAlloc(512);
    for (let i = 0; i < count; i++) {
      const colors = [];
      let startOffset = 0;
      let colorCount = 128;
      while (colorCount === 128) {
        Module.HEAPU32[countPtr / 4] = colorCount;
        exports.hb_ot_color_palette_get_colors(this.ptr, i, startOffset, countPtr, colorsPtr);
        colorCount = Module.HEAPU32[countPtr / 4];
        for (let j = 0; j < colorCount; j++) {
          const color = color_from_int(Module.HEAPU32[colorsPtr / 4 + j]);
          const nameId2 = exports.hb_ot_color_palette_color_get_name_id(this.ptr, startOffset + j);
          if (nameId2 != HB_OT_NAME_ID_INVALID) color.nameId = nameId2;
          colors.push(color);
        }
        startOffset += colorCount;
      }
      const palette = {
        colors,
        flags: exports.hb_ot_color_palette_get_flags(this.ptr, i)
      };
      const nameId = exports.hb_ot_color_palette_get_name_id(this.ptr, i);
      if (nameId != HB_OT_NAME_ID_INVALID) palette.nameId = nameId;
      palettes.push(palette);
    }
    Module.stackRestore(sp);
    return palettes;
  }
  /**
  * Tests whether a face includes a `COLR` table with data according to COLRv0.
  * @returns `true` if data found, `false` otherwise.
  */
  hasColorLayers() {
    return !!exports.hb_ot_color_has_layers(this.ptr);
  }
  /**
  * Fetches a list of all color layers for the specified glyph index in the
  * specified face.
  * @param glyph The glyph index to query.
  * @returns An array of the glyph's {@link ColorLayer | color layers}.
  */
  getGlyphColorLayers(glyph) {
    const layers = [];
    const sp = Module.stackSave();
    const countPtr = Module.stackAlloc(4);
    const layersPtr = Module.stackAlloc(1024);
    let startOffset = 0;
    let layerCount = 128;
    while (layerCount === 128) {
      Module.HEAPU32[countPtr / 4] = layerCount;
      exports.hb_ot_color_glyph_get_layers(this.ptr, glyph, startOffset, countPtr, layersPtr);
      layerCount = Module.HEAPU32[countPtr / 4];
      for (let i = 0; i < layerCount; i++) {
        const o = layersPtr / 4 + i * 2;
        const layer = { glyph: Module.HEAPU32[o] };
        const colorIndex = Module.HEAPU32[o + 1];
        if (colorIndex != 65535) layer.colorIndex = colorIndex;
        layers.push(layer);
      }
      startOffset += layerCount;
    }
    Module.stackRestore(sp);
    return layers;
  }
  /**
  * Tests whether a face includes a `COLR` table with data according to COLRv1.
  * @returns `true` if data found, `false` otherwise.
  */
  hasColorPaint() {
    return !!exports.hb_ot_color_has_paint(this.ptr);
  }
  /**
  * Tests whether a face includes COLRv1 paint data for a glyph.
  * @param glyph The glyph index to query.
  * @returns `true` if data found, `false` otherwise.
  */
  glyphHasColorPaint(glyph) {
    return !!exports.hb_ot_color_glyph_has_paint(this.ptr, glyph);
  }
  /**
  * Tests whether a face has PNG glyph images (either in `CBDT` or `sbix`
  * tables).
  * @returns `true` if data found, `false` otherwise.
  */
  hasColorPng() {
    return !!exports.hb_ot_color_has_png(this.ptr);
  }
};
var DrawFuncs = class {
  constructor() {
    this.funcPtrs = [];
    this.userDataPtrs = [];
    this.ptr = exports.hb_draw_funcs_create();
    const ptr = this.ptr;
    const funcPtrs = this.funcPtrs;
    const userDataPtrs = this.userDataPtrs;
    registry.register(this, () => {
      exports.hb_draw_funcs_destroy(ptr);
      for (const ptr2 of funcPtrs) Module.removeFunction(ptr2);
      for (const ptr2 of userDataPtrs) remove_callback_data_pointer(ptr2);
    });
  }
  /**
  * Sets move-to callback to the draw functions object.
  * @param func The move-to callback.
  * @param userData Data to pass to `func`.
  */
  setMoveToFunc(func, userData) {
    const userDataPtr = register_callback_data_pointer(userData);
    this.userDataPtrs.push(userDataPtr);
    const funcPtr = Module.addFunction((dfuncs, draw_data, draw_state, toX, toY, user_data) => {
      func(toX, toY, get_callback_data(draw_data), get_callback_data(user_data));
    }, "viiiffi");
    this.funcPtrs.push(funcPtr);
    exports.hb_draw_funcs_set_move_to_func(this.ptr, funcPtr, userDataPtr, 0);
  }
  /**
  * Sets line-to callback to the draw functions object.
  * @param func The line-to callback.
  * @param userData Data to pass to `func`.
  */
  setLineToFunc(func, userData) {
    const userDataPtr = register_callback_data_pointer(userData);
    this.userDataPtrs.push(userDataPtr);
    const funcPtr = Module.addFunction((dfuncs, draw_data, draw_state, toX, toY, user_data) => {
      func(toX, toY, get_callback_data(draw_data), get_callback_data(user_data));
    }, "viiiffi");
    this.funcPtrs.push(funcPtr);
    exports.hb_draw_funcs_set_line_to_func(this.ptr, funcPtr, userDataPtr, 0);
  }
  /**
  * Sets quadratic-to callback to the draw functions object.
  * @param func The quadratic-to callback.
  * @param userData Data to pass to `func`.
  */
  setQuadraticToFunc(func, userData) {
    const userDataPtr = register_callback_data_pointer(userData);
    this.userDataPtrs.push(userDataPtr);
    const funcPtr = Module.addFunction((dfuncs, draw_data, draw_state, cX, cY, toX, toY, user_data) => {
      func(cX, cY, toX, toY, get_callback_data(draw_data), get_callback_data(user_data));
    }, "viiiffffi");
    this.funcPtrs.push(funcPtr);
    exports.hb_draw_funcs_set_quadratic_to_func(this.ptr, funcPtr, userDataPtr, 0);
  }
  /**
  * Sets cubic-to callback to the draw functions object.
  * @param func The cubic-to callback.
  * @param userData Data to pass to `func`.
  */
  setCubicToFunc(func, userData) {
    const userDataPtr = register_callback_data_pointer(userData);
    this.userDataPtrs.push(userDataPtr);
    const funcPtr = Module.addFunction((dfuncs, draw_data, draw_state, c1X, c1Y, c2X, c2Y, toX, toY, user_data) => {
      func(c1X, c1Y, c2X, c2Y, toX, toY, get_callback_data(draw_data), get_callback_data(user_data));
    }, "viiiffffffi");
    this.funcPtrs.push(funcPtr);
    exports.hb_draw_funcs_set_cubic_to_func(this.ptr, funcPtr, userDataPtr, 0);
  }
  /**
  * Sets close-path callback to the draw functions object.
  * @param func The close-path callback.
  * @param userData Data to pass to `func`.
  */
  setClosePathFunc(func, userData) {
    const userDataPtr = register_callback_data_pointer(userData);
    this.userDataPtrs.push(userDataPtr);
    const funcPtr = Module.addFunction((dfuncs, draw_data, draw_state, user_data) => {
      func(get_callback_data(draw_data), get_callback_data(user_data));
    }, "viiii");
    this.funcPtrs.push(funcPtr);
    exports.hb_draw_funcs_set_close_path_func(this.ptr, funcPtr, userDataPtr, 0);
  }
};
var MetricsTag = {
  HORIZONTAL_ASCENDER: hb_tag("hasc"),
  HORIZONTAL_DESCENDER: hb_tag("hdsc"),
  HORIZONTAL_LINE_GAP: hb_tag("hlgp"),
  HORIZONTAL_CLIPPING_ASCENT: hb_tag("hcla"),
  HORIZONTAL_CLIPPING_DESCENT: hb_tag("hcld"),
  VERTICAL_ASCENDER: hb_tag("vasc"),
  VERTICAL_DESCENDER: hb_tag("vdsc"),
  VERTICAL_LINE_GAP: hb_tag("vlgp"),
  HORIZONTAL_CARET_RISE: hb_tag("hcrs"),
  HORIZONTAL_CARET_RUN: hb_tag("hcrn"),
  HORIZONTAL_CARET_OFFSET: hb_tag("hcof"),
  VERTICAL_CARET_RISE: hb_tag("vcrs"),
  VERTICAL_CARET_RUN: hb_tag("vcrn"),
  VERTICAL_CARET_OFFSET: hb_tag("vcof"),
  X_HEIGHT: hb_tag("xhgt"),
  CAP_HEIGHT: hb_tag("cpht"),
  SUBSCRIPT_EM_X_SIZE: hb_tag("sbxs"),
  SUBSCRIPT_EM_Y_SIZE: hb_tag("sbys"),
  SUBSCRIPT_EM_X_OFFSET: hb_tag("sbxo"),
  SUBSCRIPT_EM_Y_OFFSET: hb_tag("sbyo"),
  SUPERSCRIPT_EM_X_SIZE: hb_tag("spxs"),
  SUPERSCRIPT_EM_Y_SIZE: hb_tag("spys"),
  SUPERSCRIPT_EM_X_OFFSET: hb_tag("spxo"),
  SUPERSCRIPT_EM_Y_OFFSET: hb_tag("spyo"),
  STRIKEOUT_SIZE: hb_tag("strs"),
  STRIKEOUT_OFFSET: hb_tag("stro"),
  UNDERLINE_SIZE: hb_tag("unds"),
  UNDERLINE_OFFSET: hb_tag("undo")
};
var pathDrawFuncs;
function getPathDrawFuncs() {
  if (!pathDrawFuncs) {
    pathDrawFuncs = new DrawFuncs();
    pathDrawFuncs.setMoveToFunc((x, y, path) => {
      path.push(`M${x},${y}`);
    });
    pathDrawFuncs.setLineToFunc((x, y, path) => {
      path.push(`L${x},${y}`);
    });
    pathDrawFuncs.setCubicToFunc((c1x, c1y, c2x, c2y, x, y, path) => {
      path.push(`C${c1x},${c1y} ${c2x},${c2y} ${x},${y}`);
    });
    pathDrawFuncs.setQuadraticToFunc((cx, cy, x, y, path) => {
      path.push(`Q${cx},${cy} ${x},${y}`);
    });
    pathDrawFuncs.setClosePathFunc((path) => {
      path.push("Z");
    });
  }
  return pathDrawFuncs;
}
var jsonDrawFuncs;
function getJsonDrawFuncs() {
  if (!jsonDrawFuncs) {
    jsonDrawFuncs = new DrawFuncs();
    jsonDrawFuncs.setMoveToFunc((x, y, commands) => {
      commands.push({
        type: "M",
        values: [x, y]
      });
    });
    jsonDrawFuncs.setLineToFunc((x, y, commands) => {
      commands.push({
        type: "L",
        values: [x, y]
      });
    });
    jsonDrawFuncs.setCubicToFunc((c1x, c1y, c2x, c2y, x, y, commands) => {
      commands.push({
        type: "C",
        values: [
          c1x,
          c1y,
          c2x,
          c2y,
          x,
          y
        ]
      });
    });
    jsonDrawFuncs.setQuadraticToFunc((cx, cy, x, y, commands) => {
      commands.push({
        type: "Q",
        values: [
          cx,
          cy,
          x,
          y
        ]
      });
    });
    jsonDrawFuncs.setClosePathFunc((commands) => {
      commands.push({
        type: "Z",
        values: []
      });
    });
  }
  return jsonDrawFuncs;
}
var Font = class Font2 {
  constructor(arg) {
    if (typeof arg === "number") this.ptr = exports.hb_font_reference(arg);
    else {
      this.ptr = exports.hb_font_create(arg.ptr);
      this._face = arg;
    }
    track(this, exports.hb_font_destroy);
  }
  /** The {@link Face} associated with this font. */
  get face() {
    if (!this._face) this._face = new Face(exports.hb_font_get_face(this.ptr));
    return this._face;
  }
  /**
  * Create a sub font that inherits this font's properties.
  * @returns A new Font object representing the sub font.
  */
  subFont() {
    return new Font2(exports.hb_font_create_sub_font(this.ptr));
  }
  /**
  * Return font horizontal extents.
  * @returns Object with ascender, descender, and lineGap properties.
  */
  hExtents() {
    const sp = Module.stackSave();
    const extentsPtr = Module.stackAlloc(48);
    exports.hb_font_get_h_extents(this.ptr, extentsPtr);
    const extents = {
      ascender: Module.HEAP32[extentsPtr / 4],
      descender: Module.HEAP32[extentsPtr / 4 + 1],
      lineGap: Module.HEAP32[extentsPtr / 4 + 2]
    };
    Module.stackRestore(sp);
    return extents;
  }
  /**
  * Return font vertical extents.
  * @returns Object with ascender, descender, and lineGap properties.
  */
  vExtents() {
    const sp = Module.stackSave();
    const extentsPtr = Module.stackAlloc(48);
    exports.hb_font_get_v_extents(this.ptr, extentsPtr);
    const extents = {
      ascender: Module.HEAP32[extentsPtr / 4],
      descender: Module.HEAP32[extentsPtr / 4 + 1],
      lineGap: Module.HEAP32[extentsPtr / 4 + 2]
    };
    Module.stackRestore(sp);
    return extents;
  }
  /**
  * Return glyph name.
  * @param glyphId ID of the requested glyph in the font.
  * @returns The glyph name string.
  */
  glyphName(glyphId) {
    const sp = Module.stackSave();
    const strSize = 256;
    const strPtr = Module.stackAlloc(strSize);
    exports.hb_font_glyph_to_string(this.ptr, glyphId, strPtr, strSize);
    const name = utf8_ptr_to_string(strPtr);
    Module.stackRestore(sp);
    return name;
  }
  /**
  * Draws the outline that corresponds to a glyph in the specified font.
  *
  * The outline is returned by way of calls to the callbacks of the `drawFuncs`
  * object, with `drawData` passed to them.
  * @param glyphId The glyph ID.
  * @param drawFuncs The {@link DrawFuncs} to draw to.
  * @param drawData User data to pass to draw callbacks.
  */
  drawGlyph(glyphId, drawFuncs, drawData) {
    const drawDataPtr = register_callback_data_pointer(drawData);
    try {
      exports.hb_font_draw_glyph(this.ptr, glyphId, drawFuncs.ptr, drawDataPtr);
    } finally {
      remove_callback_data_pointer(drawDataPtr);
    }
  }
  /**
  * Draws the outline that corresponds to a glyph in the specified font.
  *
  * This is a newer name for {@link Font.drawGlyph}, that returns `false` if the
  * font has no outlines for the glyph.
  *
  * The outline is returned by way of calls to the callbacks of the `drawFuncs`
  * object, with `drawData` passed to them.
  * @param glyphId The glyph ID.
  * @param drawFuncs The {@link DrawFuncs} to draw to.
  * @param drawData User data to pass to draw callbacks.
  * @returns `true` if the glyph was drawn, `false` otherwise.
  */
  drawGlyphOrFail(glyphId, drawFuncs, drawData) {
    const drawDataPtr = register_callback_data_pointer(drawData);
    try {
      return !!exports.hb_font_draw_glyph_or_fail(this.ptr, glyphId, drawFuncs.ptr, drawDataPtr);
    } finally {
      remove_callback_data_pointer(drawDataPtr);
    }
  }
  /**
  * Paints the glyph. This function is similar to {@link Font.paintGlyphOrFail},
  * but if painting a color glyph failed, it will fall back to painting an
  * outline monochrome glyph.
  *
  * The painting instructions are returned by way of calls to the callbacks of
  * the `paintFuncs` object, with `paintData` passed to them.
  *
  * If the font has color palettes, then `paletteIndex` selects the palette to
  * use. If the font only has one palette, this will be 0.
  * @param glyphId The glyph ID.
  * @param paintFuncs The {@link PaintFuncs} to paint with.
  * @param paintData User data to pass to paint callbacks.
  * @param paletteIndex The index of the font's color palette to use.
  * @param foreground The foreground color, unpremultiplied.
  */
  paintGlyph(glyphId, paintFuncs, paintData, paletteIndex = 0, foreground = {
    red: 0,
    green: 0,
    blue: 0,
    alpha: 255
  }) {
    const paintDataPtr = register_callback_data_pointer(paintData);
    try {
      exports.hb_font_paint_glyph(this.ptr, glyphId, paintFuncs.ptr, paintDataPtr, paletteIndex, color_to_int(foreground));
    } finally {
      remove_callback_data_pointer(paintDataPtr);
    }
  }
  /**
  * Paints a color glyph.
  *
  * Succeeds if the glyph has color paint layers (COLRv0), a color paint graph
  * (COLRv1), or a bitmap image that the font's callbacks render successfully.
  * Returns `false` if the font has no color data for the glyph; the client can
  * then fall back to {@link Font.drawGlyphOrFail} for the monochrome outline.
  *
  * The painting instructions are returned by way of calls to the callbacks of
  * the `paintFuncs` object, with `paintData` passed to them.
  *
  * If the font has color palettes, then `paletteIndex` selects the palette to
  * use. If the font only has one palette, this will be 0.
  * @param glyphId The glyph ID.
  * @param paintFuncs The {@link PaintFuncs} to paint with.
  * @param paintData User data to pass to paint callbacks.
  * @param paletteIndex The index of the font's color palette to use.
  * @param foreground The foreground color, unpremultiplied.
  * @returns `true` if the glyph was painted, `false` otherwise.
  */
  paintGlyphOrFail(glyphId, paintFuncs, paintData, paletteIndex = 0, foreground = {
    red: 0,
    green: 0,
    blue: 0,
    alpha: 255
  }) {
    const paintDataPtr = register_callback_data_pointer(paintData);
    try {
      return !!exports.hb_font_paint_glyph_or_fail(this.ptr, glyphId, paintFuncs.ptr, paintDataPtr, paletteIndex, color_to_int(foreground));
    } finally {
      remove_callback_data_pointer(paintDataPtr);
    }
  }
  /**
  * Fetches the PNG image for a glyph.
  *
  * To get an optimally sized PNG blob, the PPEM values must be set on the font.
  * If PPEM is unset, the blob returned will be the largest PNG available.
  * @param glyphId A glyph index.
  * @returns The PNG image for the glyph, or `undefined` if the glyph has no PNG
  * image.
  */
  getGlyphColorPng(glyphId) {
    const blob = exports.hb_ot_color_glyph_reference_png(this.ptr, glyphId);
    const length = exports.hb_blob_get_length(blob);
    let png;
    if (length) {
      const dataPtr = exports.hb_blob_get_data(blob, 0);
      png = Module.HEAPU8.slice(dataPtr, dataPtr + length);
    }
    exports.hb_blob_destroy(blob);
    return png;
  }
  /**
  * Return a glyph as an SVG path string.
  * @param glyphId ID of the requested glyph in the font.
  * @returns SVG path data string.
  */
  glyphToPath(glyphId) {
    const path = [];
    this.drawGlyph(glyphId, getPathDrawFuncs(), path);
    return path.join("");
  }
  /**
  * Return glyph horizontal advance.
  * @param glyphId ID of the requested glyph in the font.
  * @returns The horizontal advance width.
  */
  glyphHAdvance(glyphId) {
    return exports.hb_font_get_glyph_h_advance(this.ptr, glyphId);
  }
  /**
  * Return glyph vertical advance.
  * @param glyphId ID of the requested glyph in the font.
  * @returns The vertical advance height.
  */
  glyphVAdvance(glyphId) {
    return exports.hb_font_get_glyph_v_advance(this.ptr, glyphId);
  }
  /**
  * Return glyph horizontal origin.
  * @param glyphId ID of the requested glyph in the font.
  * @returns [x, y] origin coordinates, or undefined if not available.
  */
  glyphHOrigin(glyphId) {
    const sp = Module.stackSave();
    const xPtr = Module.stackAlloc(4);
    const yPtr = Module.stackAlloc(4);
    let origin;
    if (exports.hb_font_get_glyph_h_origin(this.ptr, glyphId, xPtr, yPtr)) origin = [Module.HEAP32[xPtr / 4], Module.HEAP32[yPtr / 4]];
    Module.stackRestore(sp);
    return origin;
  }
  /**
  * Return glyph vertical origin.
  * @param glyphId ID of the requested glyph in the font.
  * @returns [x, y] origin coordinates, or undefined if not available.
  */
  glyphVOrigin(glyphId) {
    const sp = Module.stackSave();
    const xPtr = Module.stackAlloc(4);
    const yPtr = Module.stackAlloc(4);
    let origin;
    if (exports.hb_font_get_glyph_v_origin(this.ptr, glyphId, xPtr, yPtr)) origin = [Module.HEAP32[xPtr / 4], Module.HEAP32[yPtr / 4]];
    Module.stackRestore(sp);
    return origin;
  }
  /**
  * Return glyph extents.
  * @param glyphId ID of the requested glyph in the font.
  * @returns An object with xBearing, yBearing, width, and height, or undefined.
  */
  glyphExtents(glyphId) {
    const sp = Module.stackSave();
    const extentsPtr = Module.stackAlloc(16);
    let extents;
    if (exports.hb_font_get_glyph_extents(this.ptr, glyphId, extentsPtr)) extents = {
      xBearing: Module.HEAP32[extentsPtr / 4],
      yBearing: Module.HEAP32[extentsPtr / 4 + 1],
      width: Module.HEAP32[extentsPtr / 4 + 2],
      height: Module.HEAP32[extentsPtr / 4 + 3]
    };
    Module.stackRestore(sp);
    return extents;
  }
  /**
  * Fetches the glyph ID for a Unicode code point in the specified
  * font, with an optional variation selector.
  *
  * If `variationSelector` is 0, it is equivalent to
  * {@link Font.nominalGlyph}; otherwise it is equivalent to
  * {@link Font.variationGlyph}.
  *
  * @param unicode The Unicode code point to query.
  * @param variationSelector A variation-selector code point.
  * @returns The glyph ID, or undefined if not found.
  */
  glyph(unicode, variationSelector = 0) {
    const sp = Module.stackSave();
    const glyphIdPtr = Module.stackAlloc(4);
    let glyphId;
    if (exports.hb_font_get_glyph(this.ptr, unicode, variationSelector, glyphIdPtr)) glyphId = Module.HEAPU32[glyphIdPtr / 4];
    Module.stackRestore(sp);
    return glyphId;
  }
  /**
  * Fetches the nominal glyph ID for a Unicode code point in the
  * specified font.
  *
  * This version of the function should not be used to fetch glyph IDs
  * for code points modified by variation selectors. For variation-selector
  * support, use {@link Font.variationGlyph} or {@link Font.glyph}.
  *
  * @param unicode The Unicode code point to query.
  * @returns The glyph ID, or undefined if not found.
  */
  nominalGlyph(unicode) {
    const sp = Module.stackSave();
    const glyphIdPtr = Module.stackAlloc(4);
    let glyphId;
    if (exports.hb_font_get_nominal_glyph(this.ptr, unicode, glyphIdPtr)) glyphId = Module.HEAPU32[glyphIdPtr / 4];
    Module.stackRestore(sp);
    return glyphId;
  }
  /**
  * Fetches the glyph ID for a Unicode code point when followed by
  * by the specified variation-selector code point, in the specified
  * font.
  *
  * @param unicode The Unicode code point to query.
  * @param variationSelector The variation-selector code point to query.
  * @returns The glyph ID, or undefined if not found.
  */
  variationGlyph(unicode, variationSelector) {
    const sp = Module.stackSave();
    const glyphIdPtr = Module.stackAlloc(4);
    let glyphId;
    if (exports.hb_font_get_variation_glyph(this.ptr, unicode, variationSelector, glyphIdPtr)) glyphId = Module.HEAPU32[glyphIdPtr / 4];
    Module.stackRestore(sp);
    return glyphId;
  }
  /**
  * Return glyph ID from name.
  * @param name Name of the requested glyph in the font.
  * @returns The glyph ID, or undefined if not found.
  */
  glyphFromName(name) {
    const sp = Module.stackSave();
    const glyphIdPtr = Module.stackAlloc(4);
    const namePtr = string_to_utf8_ptr(name);
    let glyphId;
    if (exports.hb_font_get_glyph_from_name(this.ptr, namePtr.ptr, namePtr.length, glyphIdPtr)) glyphId = Module.HEAPU32[glyphIdPtr / 4];
    namePtr.free();
    Module.stackRestore(sp);
    return glyphId;
  }
  /**
  * Return a glyph as a JSON path string
  * based on format described on https://svgwg.org/specs/paths/#InterfaceSVGPathSegment
  * @param glyphId ID of the requested glyph in the font.
  * @returns An array of path segment objects with type and values.
  */
  glyphToJson(glyphId) {
    const commands = [];
    this.drawGlyph(glyphId, getJsonDrawFuncs(), commands);
    return commands;
  }
  /**
  * Set the font's scale factor, affecting the position values returned from
  * shaping.
  * @param xScale Units to scale in the X dimension.
  * @param yScale Units to scale in the Y dimension.
  */
  setScale(xScale, yScale) {
    exports.hb_font_set_scale(this.ptr, xScale, yScale);
  }
  /**
  * Applies a list of font-variation settings to a font.
  *
  * Note that this overrides all existing variations set on the font.
  * Axes not included in `variations` will be effectively set to their
  * default values.
  *
  * @param variations Array of variation settings to apply.
  */
  setVariations(variations) {
    const sp = Module.stackSave();
    const vars = Module.stackAlloc(8 * variations.length);
    variations.forEach((variation, i) => {
      variation.writeTo(vars + i * 8);
    });
    exports.hb_font_set_variations(this.ptr, vars, variations.length);
    Module.stackRestore(sp);
  }
  /** Set the font's font functions. */
  setFuncs(fontFuncs) {
    exports.hb_font_set_funcs(this.ptr, fontFuncs.ptr);
  }
  /**
  * Fetches the optical bound of a glyph positioned at the margin of text.
  * The direction identifies which edge of the glyph to query.
  * @param lookupIndex Index of the feature lookup to query.
  * @param direction Edge of the glyph to query.
  * @param glyph A glyph id.
  * @returns Adjustment value. Negative values mean the glyph will stick out of the margin.
  */
  getLookupOpticalBound(lookupIndex, direction, glyph) {
    return exports.hb_ot_layout_lookup_get_optical_bound(this.ptr, lookupIndex, direction, glyph);
  }
  /**
  * Fetches a list of the caret positions defined for a ligature glyph in the
  * GDEF table of the font.
  *
  * Note that a ligature that is formed from n characters will have n-1
  * caret positions. The first character is not represented in the array,
  * since its caret position is the glyph position.
  *
  * The positions returned by this function are 'unshaped', and will have to
  * be fixed up for kerning that may be applied to the ligature glyph.
  *
  * @param direction The text direction to use.
  * @param glyph The glyph to query.
  * @returns An array of caret positions.
  */
  getLigatureCarets(direction, glyph) {
    const sp = Module.stackSave();
    let startOffset = 0;
    let caretCount = 128;
    const caretCountPtr = Module.stackAlloc(4);
    const caretArrayPtr = Module.stackAlloc(512);
    const carets = [];
    while (caretCount == 128) {
      Module.HEAPU32[caretCountPtr / 4] = caretCount;
      exports.hb_ot_layout_get_ligature_carets(this.ptr, direction, glyph, startOffset, caretCountPtr, caretArrayPtr);
      caretCount = Module.HEAPU32[caretCountPtr / 4];
      const caretArray = Module.HEAP32.subarray(caretArrayPtr / 4, caretArrayPtr / 4 + caretCount);
      carets.push(...Array.from(caretArray));
      startOffset += caretCount;
    }
    Module.stackRestore(sp);
    return carets;
  }
  /**
  * Fetches metrics value corresponding to `metricsTag` from the font.
  *
  * @param metricsTag {@link MetricsTag} of metrics value you like to fetch.
  * @returns The metrics value, or undefined if not found in the font.
  */
  getMetricPosition(metricsTag) {
    const sp = Module.stackSave();
    const positionPtr = Module.stackAlloc(4);
    let position;
    if (exports.hb_ot_metrics_get_position(this.ptr, metricsTag, positionPtr)) position = Module.HEAP32[positionPtr / 4];
    Module.stackRestore(sp);
    return position;
  }
  /**
  * Fetches metrics value corresponding to `metricsTag` from the font, and
  * synthesizes a value if the value is missing in the font.
  *
  * @param metricsTag {@link MetricsTag} of metrics value you like to fetch.
  * @returns The metrics value.
  */
  getMetricPositionWithFallback(metricsTag) {
    const sp = Module.stackSave();
    const positionPtr = Module.stackAlloc(4);
    exports.hb_ot_metrics_get_position_with_fallback(this.ptr, metricsTag, positionPtr);
    const position = Module.HEAP32[positionPtr / 4];
    Module.stackRestore(sp);
    return position;
  }
  /**
  * Fetches metrics value corresponding to `metricsTag` from the font with the
  * current font variation settings applied.
  *
  * @param metricsTag {@link MetricsTag} of metrics value you like to fetch.
  * @returns The requested metric value.
  */
  getMetricVariation(metricsTag) {
    return exports.hb_ot_metrics_get_variation(this.ptr, metricsTag);
  }
  /**
  * Fetches horizontal metrics value corresponding to `metricsTag` from the
  * font with the current font variation settings applied.
  *
  * @param metricsTag {@link MetricsTag} of metrics value you like to fetch.
  * @returns The requested metric value.
  */
  getMetricXVariation(metricsTag) {
    return exports.hb_ot_metrics_get_x_variation(this.ptr, metricsTag);
  }
  /**
  * Fetches vertical metrics value corresponding to `metricsTag` from the font
  * with the current font variation settings applied.
  *
  * @param metricsTag {@link MetricsTag} of metrics value you like to fetch.
  * @returns The requested metric value.
  */
  getMetricYVariation(metricsTag) {
    return exports.hb_ot_metrics_get_y_variation(this.ptr, metricsTag);
  }
};
var BufferSerializeFormat = {
  INVALID: 0,
  TEXT: hb_tag("TEXT"),
  JSON: hb_tag("JSON")
};
var Buffer2 = class Buffer3 {
  /**
  * @param existingPtr @internal Wrap an existing buffer pointer.
  */
  constructor(existingPtr) {
    if (existingPtr != void 0) this.ptr = exports.hb_buffer_reference(existingPtr);
    else this.ptr = exports.hb_buffer_create();
    track(this, exports.hb_buffer_destroy);
  }
  /**
  * Appends a character with the Unicode value of `codePoint` to the buffer,
  * and gives it the initial cluster value of `cluster`. Clusters can be any
  * thing the client wants, they are usually used to refer to the index of the
  * character in the input text stream and are output in the `cluster` field
  * of {@link GlyphInfo}.
  *
  * This function does not check the validity of `codePoint`, it is up to the
  * caller to ensure it is a valid Unicode code point.
  * @param codePoint A Unicode code point.
  * @param cluster The cluster value of `codePoint`.
  */
  add(codePoint, cluster) {
    exports.hb_buffer_add(this.ptr, codePoint, cluster);
  }
  /**
  * Add text to the buffer.
  * @param text Text to be added to the buffer.
  * @param itemOffset The offset of the first character to add to the buffer.
  * @param itemLength The number of characters to add to the buffer, or omit for the end of text.
  */
  addText(text, itemOffset = 0, itemLength) {
    const str2 = string_to_utf16_ptr(text);
    exports.hb_buffer_add_utf16(this.ptr, str2.ptr, str2.length, itemOffset, itemLength ?? str2.length);
    str2.free();
  }
  /**
  * Add code points to the buffer.
  * @param codePoints Array of code points to be added to the buffer.
  * @param itemOffset The offset of the first code point to add to the buffer.
  * @param itemLength The number of code points to add to the buffer, or omit for the end of the array.
  */
  addCodePoints(codePoints, itemOffset = 0, itemLength) {
    const codePointsPtr = exports.malloc(codePoints.length * 4);
    Module.HEAPU32.subarray(codePointsPtr / 4, codePointsPtr / 4 + codePoints.length).set(codePoints);
    exports.hb_buffer_add_codepoints(this.ptr, codePointsPtr, codePoints.length, itemOffset, itemLength ?? codePoints.length);
    exports.free(codePointsPtr);
  }
  /**
  * Set buffer script, language and direction.
  *
  * This needs to be done before shaping.
  */
  guessSegmentProperties() {
    exports.hb_buffer_guess_segment_properties(this.ptr);
  }
  /**
  * Set buffer direction explicitly.
  * @param dir A {@link Direction} value.
  */
  setDirection(dir) {
    exports.hb_buffer_set_direction(this.ptr, dir);
  }
  /**
  * Set buffer flags explicitly.
  * @param flags A combination of {@link BufferFlag} values (OR them together).
  */
  setFlags(flags) {
    exports.hb_buffer_set_flags(this.ptr, flags);
  }
  /**
  * Set buffer language explicitly.
  * @param language The buffer language
  */
  setLanguage(language) {
    const str2 = string_to_ascii_ptr(language);
    exports.hb_buffer_set_language(this.ptr, exports.hb_language_from_string(str2.ptr, -1));
    str2.free();
  }
  /**
  * Set buffer script explicitly.
  * @param script The buffer script
  */
  setScript(script) {
    const str2 = string_to_ascii_ptr(script);
    exports.hb_buffer_set_script(this.ptr, exports.hb_script_from_string(str2.ptr, -1));
    str2.free();
  }
  /**
  * Set the HarfBuzz clustering level.
  *
  * Affects the cluster values returned from shaping.
  * @param level A {@link ClusterLevel} value. See the HarfBuzz manual chapter on Clusters.
  */
  setClusterLevel(level) {
    exports.hb_buffer_set_cluster_level(this.ptr, level);
  }
  /** Reset the buffer to its initial status. */
  reset() {
    exports.hb_buffer_reset(this.ptr);
  }
  /**
  * Similar to reset(), but does not clear the Unicode functions and the
  * replacement code point.
  */
  clearContents() {
    exports.hb_buffer_clear_contents(this.ptr);
  }
  /**
  * Set message func.
  * @param func The function to set. It receives the buffer, font, and message
  * string as arguments. Returning false will skip this shaping step and move
  * to the next one.
  */
  setMessageFunc(func) {
    const traceFunc = (bufferPtr, fontPtr, messagePtr, user_data) => {
      const message = utf8_ptr_to_string(messagePtr);
      return func(new Buffer3(bufferPtr), new Font(fontPtr), message) ? 1 : 0;
    };
    const traceFuncPtr = Module.addFunction(traceFunc, "iiiii");
    exports.hb_buffer_set_message_func(this.ptr, traceFuncPtr, 0, 0);
  }
  /**
  * Get the the number of items in the buffer.
  * @returns The buffer length.
  */
  getLength() {
    return exports.hb_buffer_get_length(this.ptr);
  }
  /**
  * Get the glyph information from the buffer.
  * @returns An array of {@link GlyphInfo} objects.
  */
  getGlyphInfos() {
    const infosPtr = exports.hb_buffer_get_glyph_infos(this.ptr, 0);
    const infosArray = Module.HEAPU32.subarray(infosPtr / 4, infosPtr / 4 + this.getLength() * 5);
    const infos = [];
    for (let i = 0; i < infosArray.length; i += 5) infos.push({
      codepoint: infosArray[i],
      cluster: infosArray[i + 2],
      flags: exports.hb_glyph_info_get_glyph_flags(infosPtr + i * 4)
    });
    return infos;
  }
  /**
  * Get the glyph positions from the buffer.
  * @returns An array of {@link GlyphPosition} objects.
  */
  getGlyphPositions() {
    const positionsPtr32 = exports.hb_buffer_get_glyph_positions(this.ptr, 0) / 4;
    if (positionsPtr32 == 0) return [];
    const positionsArray = Module.HEAP32.subarray(positionsPtr32, positionsPtr32 + this.getLength() * 5);
    const positions = [];
    for (let i = 0; i < positionsArray.length; i += 5) positions.push({
      xAdvance: positionsArray[i],
      yAdvance: positionsArray[i + 1],
      xOffset: positionsArray[i + 2],
      yOffset: positionsArray[i + 3]
    });
    return positions;
  }
  /**
  * Get the glyph information and positions from the buffer.
  * @returns The glyph information and positions.
  *
  * The glyph information is returned as an array of objects with the
  * properties from getGlyphInfos and getGlyphPositions combined.
  */
  getGlyphInfosAndPositions() {
    const infosPtr = exports.hb_buffer_get_glyph_infos(this.ptr, 0);
    const infosArray = Module.HEAPU32.subarray(infosPtr / 4, infosPtr / 4 + this.getLength() * 5);
    const positionsPtr32 = exports.hb_buffer_get_glyph_positions(this.ptr, 0) / 4;
    const positionsArray = positionsPtr32 ? Module.HEAP32.subarray(positionsPtr32, positionsPtr32 + this.getLength() * 5) : void 0;
    const out = [];
    for (let i = 0; i < infosArray.length; i += 5) {
      const info = {
        codepoint: infosArray[i],
        cluster: infosArray[i + 2],
        flags: exports.hb_glyph_info_get_glyph_flags(infosPtr + i * 4)
      };
      for (const [name, idx] of [
        ["mask", 1],
        ["var1", 3],
        ["var2", 4]
      ]) Object.defineProperty(info, name, {
        value: infosArray[i + idx],
        enumerable: false
      });
      if (positionsArray) {
        info.xAdvance = positionsArray[i];
        info.yAdvance = positionsArray[i + 1];
        info.xOffset = positionsArray[i + 2];
        info.yOffset = positionsArray[i + 3];
        Object.defineProperty(info, "var", {
          value: positionsArray[i + 4],
          enumerable: false
        });
      }
      out.push(info);
    }
    return out;
  }
  /**
  * Update the glyph positions in the buffer.
  * WARNING: Do not use unless you know what you are doing.
  */
  updateGlyphPositions(positions) {
    const positionsPtr32 = exports.hb_buffer_get_glyph_positions(this.ptr, 0) / 4;
    if (positionsPtr32 == 0) return;
    const len = Math.min(positions.length, this.getLength());
    const positionsArray = Module.HEAP32.subarray(positionsPtr32, positionsPtr32 + len * 5);
    for (let i = 0; i < len; i++) {
      positionsArray[i * 5] = positions[i].xAdvance;
      positionsArray[i * 5 + 1] = positions[i].yAdvance;
      positionsArray[i * 5 + 2] = positions[i].xOffset;
      positionsArray[i * 5 + 3] = positions[i].yOffset;
    }
  }
  /**
  * Serialize the buffer contents to a string.
  * @param options Serialization options:
  *  - `font`: the font to use for serialization;
  *  - `start`: the starting index of the glyphs (default `0`);
  *  - `end`: the ending index of the glyphs (default end of buffer);
  *  - `format`: a {@link BufferSerializeFormat} value (default `TEXT`);
  *  - `flags`: a combination of {@link BufferSerializeFlag} values (default `0`).
  * @returns The serialized buffer contents.
  */
  serialize(options2 = {}) {
    let { font: font3, start: start2 = 0, end, format: format2 = BufferSerializeFormat.TEXT, flags = 0 } = options2;
    const sp = Module.stackSave();
    const endPos = end ?? this.getLength();
    const bufLen = 32 * 1024;
    const bufPtr = exports.malloc(bufLen);
    const bufConsumedPtr = Module.stackAlloc(4);
    let result = "";
    while (start2 < endPos) {
      start2 += exports.hb_buffer_serialize(this.ptr, start2, endPos, bufPtr, bufLen, bufConsumedPtr, font3 ? font3.ptr : 0, format2, flags);
      const bufConsumed = Module.HEAPU32[bufConsumedPtr / 4];
      if (bufConsumed == 0) break;
      result += utf8_ptr_to_string(bufPtr, bufConsumed);
    }
    exports.free(bufPtr);
    Module.stackRestore(sp);
    return result;
  }
  /**
  * Return the buffer content type.
  *
  * @returns The buffer content type as a {@link BufferContentType} value.
  */
  getContentType() {
    return exports.hb_buffer_get_content_type(this.ptr);
  }
};
var Feature = class Feature2 {
  static {
    this.GLOBAL_START = 0;
  }
  static {
    this.GLOBAL_END = 4294967295;
  }
  constructor(tag, value = 1, start2 = Feature2.GLOBAL_START, end = Feature2.GLOBAL_END) {
    this.tag = tag;
    this.value = value;
    this.start = start2;
    this.end = end;
  }
  /**
  * Parses a string into a Feature.
  *
  * The format for specifying feature strings follows. All valid CSS
  * font-feature-settings values other than `normal` and the global values are
  * also accepted, though not documented below. CSS string escapes are not
  * supported.
  *
  * The range indices refer to the positions between Unicode characters. The
  * position before the first character is always 0.
  *
  * The format is Python-esque. Here is how it all works:
  *
  * | Syntax        | Value | Start | End | Meaning                          |
  * | ------------- | ----- | ----- | --- | -------------------------------- |
  * | `kern`        | 1     | 0     | ∞   | Turn feature on                  |
  * | `+kern`       | 1     | 0     | ∞   | Turn feature on                  |
  * | `-kern`       | 0     | 0     | ∞   | Turn feature off                 |
  * | `kern=0`      | 0     | 0     | ∞   | Turn feature off                 |
  * | `kern=1`      | 1     | 0     | ∞   | Turn feature on                  |
  * | `aalt=2`      | 2     | 0     | ∞   | Choose 2nd alternate             |
  * | `kern[]`      | 1     | 0     | ∞   | Turn feature on                  |
  * | `kern[:]`     | 1     | 0     | ∞   | Turn feature on                  |
  * | `kern[5:]`    | 1     | 5     | ∞   | Turn feature on, partial         |
  * | `kern[:5]`    | 1     | 0     | 5   | Turn feature on, partial         |
  * | `kern[3:5]`   | 1     | 3     | 5   | Turn feature on, range           |
  * | `kern[3]`     | 1     | 3     | 3+1 | Turn feature on, single char     |
  * | `aalt[3:5]=2` | 2     | 3     | 5   | Turn 2nd alternate on for range  |
  *
  * @param str The string to parse.
  * @returns A Feature, or undefined if the string is not a valid feature.
  */
  static fromString(str2) {
    const sp = Module.stackSave();
    const featurePtr = Module.stackAlloc(16);
    const strPtr = string_to_ascii_ptr(str2);
    let feature;
    if (exports.hb_feature_from_string(strPtr.ptr, -1, featurePtr)) feature = new Feature2(hb_untag(Module.HEAPU32[featurePtr / 4]), Module.HEAPU32[featurePtr / 4 + 1], Module.HEAPU32[featurePtr / 4 + 2], Module.HEAPU32[featurePtr / 4 + 3]);
    strPtr.free();
    Module.stackRestore(sp);
    return feature;
  }
  /**
  * Converts the feature to a string in the format understood by
  * {@link Feature.fromString}.
  *
  * Note that the feature value will be omitted if it is `1`, but the string
  * won't include any whitespace.
  *
  * @returns The feature string.
  */
  toString() {
    const sp = Module.stackSave();
    const featurePtr = Module.stackAlloc(16);
    this.writeTo(featurePtr);
    const bufLen = 128;
    const bufPtr = Module.stackAlloc(bufLen);
    exports.hb_feature_to_string(featurePtr, bufPtr, bufLen);
    const result = utf8_ptr_to_string(bufPtr);
    Module.stackRestore(sp);
    return result;
  }
  /** @internal Write this feature into the given hb_feature_t pointer. */
  writeTo(ptr) {
    Module.HEAPU32[ptr / 4] = hb_tag(this.tag);
    Module.HEAPU32[ptr / 4 + 1] = this.value;
    Module.HEAPU32[ptr / 4 + 2] = this.start;
    Module.HEAPU32[ptr / 4 + 3] = this.end;
  }
};
function shape(font3, buffer, features) {
  const featuresLen = features?.length ?? 0;
  const sp = Module.stackSave();
  let featuresPtr = 0;
  if (featuresLen) {
    featuresPtr = Module.stackAlloc(16 * featuresLen);
    features.forEach((feature, i) => {
      feature.writeTo(featuresPtr + i * 16);
    });
  }
  exports.hb_shape(font3.ptr, buffer.ptr, featuresPtr, featuresLen);
  Module.stackRestore(sp);
}
init(await harfbuzz_default());

// src/hyphens.js
var LANG = /* @__PURE__ */ new Map();
var ready = () => {
};
var read2 = null;
var LANGS = ["it", "en-us", "en-gb", "es", "fr", "de", "pt"];
var initHyphens = (reader, f2) => {
  read2 = reader;
  ready = f2;
};
function learn(lang, t) {
  const [m, pats, ex = ""] = t.split("\n"), [l, r] = m.split(" ").map(Number), P10 = /* @__PURE__ */ new Map(), E = /* @__PURE__ */ new Map();
  let long = 0;
  for (const p of pats.split(" ")) {
    if (!p) continue;
    const k = p.replace(/\d/g, ""), v = [];
    let i = 0;
    for (const c of p) if (/\d/.test(c)) v[i] = +c;
    else i++;
    P10.set(k, v);
    long = Math.max(long, k.length);
  }
  for (const w of ex.split(" ")) if (w) E.set(w.replace(/-/g, ""), [...w.matchAll(/-/g)].map((q, i) => q.index - i));
  LANG.set(lang, { l, r, P: P10, E, long, seen: /* @__PURE__ */ new Map() });
}
function load(lang) {
  LANG.set(lang, null);
  read2(lang).then((t) => {
    learn(lang, t);
    ready();
  }).catch((e) => console.warn("hyphens", lang, e));
}
function word(L8, w) {
  let r = L8.seen.get(w);
  if (r) return r;
  const q = L8.E.get(w);
  if (q) r = q;
  else {
    const s = `.${w}.`, V = new Uint8Array(s.length + 1);
    for (let i = 0; i < s.length; i++) for (let n = 1; n <= L8.long && i + n <= s.length; n++) {
      const v = L8.P.get(s.substr(i, n));
      if (v) {
        for (const k in v) if (v[k] > V[i + +k]) V[i + +k] = v[k];
      }
    }
    r = [];
    for (let i = L8.l; i <= w.length - L8.r; i++) if (V[i + 1] & 1) r.push(i);
  }
  if (L8.seen.size > 5e4) L8.seen.clear();
  L8.seen.set(w, r);
  return r;
}
function breaks(text, lang) {
  const S5 = /* @__PURE__ */ new Set();
  for (let i = text.indexOf("\xAD"); i >= 0; i = text.indexOf("\xAD", i + 1)) S5.add(i + 1);
  if (lang && !LANG.has(lang)) load(lang);
  const L8 = lang && LANG.get(lang);
  if (L8) for (const m of text.matchAll(/[\p{L}\p{M}]{5,}/gu)) {
    const w = m[0].toLowerCase();
    if (w.length === m[0].length) for (const k of word(L8, w)) S5.add(m.index + k);
  }
  return S5.size ? S5 : null;
}

// src/flow.js
function openFont(bytes) {
  const face = new Face(new Blob2(bytes)), font3 = new Font(face), u = face.upem, e = font3.hExtents();
  let top = null, cap = null;
  const high = (c) => {
    const b = new Buffer2();
    b.addText(c);
    b.guessSegmentProperties();
    shape(font3, b);
    const g = b.getGlyphInfosAndPositions()[0]?.codepoint;
    let y = 0;
    if (g) for (const m of font3.glyphToPath(g).matchAll(/-?[\d.]+[ ,](-?[\d.]+)/g)) y = Math.max(y, +m[1]);
    return y > u * 0.3 ? y / u : Math.min(c === "d" ? 0.8 : 0.7, e.ascender / u);
  };
  return {
    /* the height of a d: where InDesign puts the first line */
    get tall() {
      return top ??= high("d");
    },
    get cap() {
      return cap ??= high("H");
    },
    bytes,
    face,
    font: font3,
    u,
    asc: e.ascender / u,
    desc: -e.descender / u,
    paths: /* @__PURE__ */ new Map(),
    smcp: face.getTableFeatureTags("GSUB").includes("smcp"),
    shape(t) {
      const b = new Buffer2();
      b.addText(t);
      b.guessSegmentProperties();
      shape(font3, b);
      const L8 = b.getGlyphInfosAndPositions();
      return L8.map((q, i) => ({ g: q.codepoint, adv: q.xAdvance / u, dx: q.xOffset / u, dy: q.yOffset / u, t: i && L8[i - 1].cluster === q.cluster ? "" : t.slice(q.cluster, L8.slice(i).find((v) => v.cluster > q.cluster)?.cluster ?? t.length) }));
    },
    line(t) {
      const b = new Buffer2();
      b.addText(t);
      b.guessSegmentProperties();
      shape(font3, b);
      return b.getGlyphInfosAndPositions().map((q) => [q.codepoint, q.xAdvance]);
    }
  };
}
var SUB = 0.62;
var SMALL = 0.74;
var LOW = /[\p{Ll}]/u;
var upper = (t) => [...t].map((c) => {
  const u = c.toUpperCase();
  return u.length === c.length ? u : c;
}).join("");
var fontFor = null;
var useFonts = (f2) => {
  fontFor = f2;
};
var SHAPED = /* @__PURE__ */ new Map();
var forgetShapes = () => SHAPED.clear();
function shape2(text, parts, label) {
  const V = label.split(""), key2 = JSON.stringify([text, parts, VARS.test(text) ? label : ""]), old = SHAPED.get(key2);
  if (old) return old;
  const G = [], looks = [];
  let p = 0;
  for (const { n, look: look3 } of parts) {
    const F = fontFor(look3.font, look3.style), pos = look3.pos === "super" || look3.pos === "sub", size = look3.size * (pos ? SUB : 1), up2 = pos ? look3.size * (look3.pos === "super" ? 0.34 : -0.14) : 0, seg = text.slice(p, p + n), big = looks.push({ ...look3, F, size, base: look3.size }) - 1;
    let small = -1;
    const run = (str2, base2, one, k, feat) => {
      const sz = looks[k].size, e = sz / F.u, b = new Buffer2();
      b.addText(str2);
      b.guessSegmentProperties();
      shape(F.font, b, feat);
      for (const q of b.getGlyphInfosAndPositions()) G.push({ g: q.codepoint, at: one ? base2 : base2 + q.cluster, adv: q.xAdvance * e + look3.track * look3.size / 1e3, dx: q.xOffset * e, dy: q.yOffset * e + up2, k, ...one ? { u: str2[q.cluster] } : {} });
    };
    const put2 = (str2, base2, one) => {
      if (!str2) return;
      if (look3.caps === "all") return run(upper(str2), base2, one, big);
      if (look3.caps !== "small") return run(str2, base2, one, big);
      if (F.smcp) return run(str2, base2, one, big, [new Feature("smcp", 1)]);
      let i2 = 0;
      while (i2 < str2.length) {
        const low = LOW.test(str2[i2]);
        let j = i2 + 1;
        while (j < str2.length && LOW.test(str2[j]) === low) j++;
        if (low && small < 0) small = looks.push({ ...looks[big], size: size * SMALL }) - 1;
        run(low ? upper(str2.slice(i2, j)) : str2.slice(i2, j), one ? base2 : base2 + i2, one, low ? small : big);
        i2 = j;
      }
    };
    let i = 0;
    for (const m of seg.matchAll(/[\uE018\uE01A\uE01B\t\u2028]/g)) {
      put2(seg.slice(i, m.index), p + i);
      if (VARS.test(m[0])) put2(V[m[0] === PAGE_NO ? 0 : m[0] === TITLE ? 1 : 2] || (m[0] === PAGE_NO ? "" : "\u2026"), p + m.index, true);
      else G.push({ g: -1, at: p + m.index, adv: 0, dx: 0, dy: 0, k: big });
      i = m.index + 1;
    }
    put2(seg.slice(i), p + i);
    p += n;
  }
  const r = { G, looks };
  if (SHAPED.size > 6e3) SHAPED.clear();
  SHAPED.set(key2, r);
  return r;
}
var AFTER = /[-\u2010\u2013\u2014/\u200B]/;
var TAB = 36;
var hyphenOf = (k) => {
  const b = new Buffer2();
  b.addText("-");
  b.guessSegmentProperties();
  shape(k.F.font, b);
  const q = b.getGlyphInfosAndPositions()[0];
  return { g: q.codepoint, adv: q.xAdvance * k.size / k.F.u };
};
function breakLine(text, G, s, w, o) {
  let x = 0, seen3 = 0, sp = 0, sw = 0, brk = null, i = s;
  const X3 = [];
  while (i < G.length) {
    let j = i + 1, a = G[i].adv;
    while (!G[i].u && j < G.length && G[j].at === G[i].at) a += G[j++].adv;
    const c = G[i].u ?? text[G[i].at];
    X3.push([G[i].at, x, i, sp, sw]);
    if (c === LINE_BREAK) return { e: j, w: x, sp, forced: true };
    if (c === " ") {
      if (seen3 === x && brk?.e === i) {
      } else seen3 = x;
      x += a;
      sp++;
      brk = { e: j, w: seen3, sp: sp - 1, sw };
      sw += a;
      while (j < G.length && (G[j].u ?? text[G[j].at]) === " ") {
        x += G[j].adv;
        sp++;
        brk = { ...brk, e: ++j };
      }
      i = j;
      continue;
    }
    if (c === "	") {
      let p = null;
      for (const t of o.stops || []) if (t[0] - o.x0 > x + 0.5) {
        p = t;
        break;
      }
      let v = p ? p[0] - o.x0 - x : TAB - x % TAB;
      if (p && p[1] !== "l") {
        let q = 0;
        for (let k = j; k < G.length && text[G[k].at] !== "	" && text[G[k].at] !== LINE_BREAK; k++) q += G[k].adv;
        v = Math.max(1, v - q * (p[1] === "c" ? 0.5 : 1));
      }
      a = G[i].adv = v;
    }
    const room = w + 0.01 + (o.tight ? sw * 0.2 : 0);
    if (x + a > room && i > s) {
      if (o.hyph && !(o.many && brk?.w > w * 0.6)) {
        const from = brk?.e ?? s;
        for (let q = X3.length - 1; q >= 0 && X3[q][2] > from; q--) {
          const [t, wx, g, n, ws] = X3[q];
          if (!o.hyph.has(t)) continue;
          const h = hyphenOf(o.looks[G[g - 1].k]);
          if (wx + h.adv <= w + 0.01 + (o.tight ? ws * 0.2 : 0)) return { e: g, w: wx + h.adv, sp: n, hy: { ...h, x: wx, k: G[g - 1].k } };
        }
      }
      return brk || { e: i, w: x, sp };
    }
    x += a;
    if (AFTER.test(c) && j < G.length) brk = { e: j, w: x, sp, sw };
    i = j;
  }
  return { e: G.length, w: text.endsWith(" ") && brk?.e === G.length ? brk.w : x, sp: text.endsWith(" ") && brk?.e === G.length ? brk.sp : sp, last: true };
}
function pieces(story2, T8) {
  const cells = [], sig = [];
  let ri = 0, used = 0;
  const R = story2.runs, K2 = R.map((r) => (r.cs || "") + (r.ov ? JSON.stringify(r.ov) : ""));
  for (let pi = 0; pi < T8.length; pi++) {
    const c = [], len = T8[pi].length, p = story2.paras[pi];
    let need = len, g = p ? p.ps + (p.ov ? JSON.stringify(p.ov) : "") : "";
    while (need > 0 && R[ri]) {
      const n = Math.min(need, R[ri].n - used);
      c.push([len - need, n, R[ri]]);
      g += "|" + n + K2[ri];
      need -= n;
      used += n;
      if (used >= R[ri].n) {
        ri++;
        used = 0;
      }
    }
    const end = R[ri] || R.at(-1) || story2.blank || {};
    g += "|" + (end.cs || "") + (end.ov ? JSON.stringify(end.ov) : "");
    cells.push({ cells: c, end });
    sig.push(g);
    if (R[ri] && ++used >= R[ri].n) {
      ri++;
      used = 0;
    }
  }
  return { cells, sig };
}
function flow(d, story2, boxes, grid, label = "", old = null) {
  let hyphens = 0, bi = 0, y = 0, top = true, at3 = 0, from = 0, tail = 0;
  const rules = /* @__PURE__ */ new Map(), T8 = story2.text.split("\n"), N = T8.length, { cells: C, sig } = pieces(story2, T8);
  if (old) {
    const n = Math.min(N, old.T.length);
    while (from < n && T8[from] === old.T[from] && sig[from] === old.sig[from]) from++;
    if (from === N && N === old.T.length) return old;
    while (tail < n - from && T8[N - 1 - tail] === old.T[old.T.length - 1 - tail] && sig[N - 1 - tail] === old.sig[old.T.length - 1 - tail]) tail++;
    from = Math.min(from, old.marks.length - 1);
    while (from > 0 && old.looked[from - 1]?.stick) from--;
    from = Math.max(0, from - 1);
    while (from > 0 && old.looked[from - 1]?.stick) from--;
  }
  const m0_ = old?.marks[from], lines = m0_ ? old.lines.slice(0, m0_.n) : [], marks2 = m0_ ? old.marks.slice(0, from) : [], looked = m0_ ? old.looked.slice(0, from) : [], force = new Map(m0_ ? [...old.force].filter(([k]) => k < from) : []), back = old ? old.T.length - N : 0, rest2 = N - tail;
  if (m0_) ({ hyphens, bi, y, top, at: at3 } = m0_);
  else from = 0;
  const end = (over) => ({ lines, over, T: T8, sig, marks: marks2, looked, force });
  const again = (p, n) => {
    const F = force.get(p) || force.set(p, /* @__PURE__ */ new Set()).get(p);
    if (F.has(n)) return false;
    F.add(n);
    const m = marks2[p];
    ({ hyphens, bi, y, top, at: at3 } = m);
    lines.length = m.n;
    return true;
  };
  for (let pi = from; pi < N; pi++) {
    marks2[pi] = { hyphens, bi, y, top, at: at3, n: lines.length };
    const o = pi >= rest2 && old.marks[pi + back];
    if (o && o.bi === bi && o.top === top && Math.abs(o.y - y) < 1e-6 && o.hyphens === hyphens && !(pi && looked[pi - 1].stick)) {
      const da = at3 - o.at;
      for (let i = o.n; i < old.lines.length; i++) {
        const l = old.lines[i];
        l.at += da;
        l.a += da;
        l.b += da;
        l.pi -= back;
        lines.push(l);
      }
      const dn = marks2[pi].n - o.n;
      for (let k = pi + back; k < old.marks.length; k++) {
        const m = old.marks[k];
        marks2[k - back] = { ...m, at: m.at + da, n: m.n + dn };
        looked[k - back] = old.looked[k];
        if (old.force.has(k)) force.set(k - back, old.force.get(k));
      }
      return end(old.over < 0 ? -1 : old.over + da);
    }
    const text = T8[pi], P10 = looked[pi] ||= paraLook(d, story2.paras[pi] || { ps: "body" }), parts = [], cells = C[pi].cells, endLook = charLook(d, P10, C[pi].end);
    const id = story2.paras[pi]?.ps, A2 = autoSpans(text, rules.get(id) || rules.set(id, rulesOf(d, id)).get(id));
    for (const [c, n2, r] of cells) {
      const Q = [.../* @__PURE__ */ new Set([c, c + n2, ...A2.flatMap(([x, y2]) => [x, y2]).filter((v) => v > c && v < c + n2)])].sort((x, y2) => x - y2);
      for (let k = 0; k + 1 < Q.length; k++) parts.push({ n: Q[k + 1] - Q[k], look: charLook(d, P10, r, A2.filter(([x, y2]) => x <= Q[k] && y2 > Q[k]).map((v) => v[2])) });
    }
    if (P10.brk && !force.get(pi)?.has(0) && boxes[bi]) {
      const f2 = boxes[bi].it, right = P10.brk === "right";
      if (!top || right && boxes[bi].left) {
        do
          bi++;
        while (boxes[bi] && (P10.brk !== "col" && boxes[bi].it === f2 || right && boxes[bi].left));
        top = true;
        y = 0;
      }
    }
    const stops = P10.tabs || P10.first < 0 ? [...P10.tabs || [], ...P10.first < 0 ? [[P10.left, "l"]] : []].sort((a, b) => a[0] - b[0]) : null;
    const drop = P10.drop > 1 && text.length > 1 ? Math.min(text.length - 1, (/^[«»“”"'‘’(\[¿¡—–]\s?/u.exec(text)?.[0].length || 0) + (P10.dropc || 1)) : 0;
    if (drop) {
      const k = parts.findIndex((q2, i) => parts.slice(0, i + 1).reduce((v, r) => v + r.n, 0) >= drop), before = parts.slice(0, k).reduce((v, r) => v + r.n, 0), q = parts[k], F = fontFor(q.look.font, q.look.style), lead = P10.lead || P10.size * 1.2, B0 = fontFor(P10.font, P10.style), big = { ...q.look, size: ((P10.drop - 1) * lead + B0.cap * P10.size) / F.cap };
      parts.splice(0, k + 1, { n: drop, look: big }, ...before + q.n > drop ? [{ n: before + q.n - drop, look: q.look }] : []);
    }
    const { G, looks } = shape2(text, parts, label);
    let s = 0, n = 0, dw = 0, dy = 0, low = 0;
    if (drop) {
      while (s < G.length && G[s].at < drop) dw += G[s++].adv;
      dw += P10.size * 0.12;
      dy = (P10.drop - 1) * (P10.lead || P10.size * 1.2);
    }
    const hyph = P10.hyph || text.includes("\xAD") ? breaks(text, P10.hyph ? P10.lang : "") : null;
    for (; ; ) {
      if (!top && force.get(pi)?.has(n)) {
        bi++;
        top = true;
        y = 0;
      }
      if (bi >= boxes.length) return end(at3 + (n ? G[s]?.at ?? 0 : 0));
      const B2 = boxes[bi], ind = P10.left + (n ? 0 : P10.first);
      let sx = 0, sw = B2.w, floor = 0;
      const inset_ = drop && n < P10.drop ? dw : 0;
      if (B2.out) {
        const k = looks[G[s]?.k] || { ...endLook, F: fontFor(endLook.font, endLook.style) }, z = k.base || k.size, A3 = k.F.tall * z, de = k.F.desc * z;
        for (let t = 0; t < 99; t++) {
          const b = Math.max(floor + A3, top ? A3 : y + (k.lead || z * 1.2) + (n ? 0 : P10.before)), O = B2.out.filter((q) => q[1] < b + de && q[3] > b - A3).sort((a, c) => a[0] - c[0]);
          sx = 0;
          sw = B2.w;
          if (!O.length) break;
          let x2 = 0, best = [0, -1];
          for (const q of [...O, [B2.w, 0, B2.w]]) {
            if (q[0] - x2 > best[1]) best = [x2, Math.min(B2.w, q[0]) - x2];
            x2 = Math.max(x2, q[2]);
          }
          [sx, sw] = best;
          if (sw >= Math.max(24, z * 2.5) && sw - ind - P10.right > z) break;
          floor = Math.min(...O.map((q) => q[3]));
          sx = 0;
          sw = B2.w;
          if (floor > B2.h) break;
        }
      }
      const W3 = Math.max(1, sw - ind - P10.right - inset_), L8 = G.length ? breakLine(text, G, s, W3, { tight: P10.align === "justify", hyph, many: hyphens >= 3, looks, stops, x0: ind }) : { e: 0, w: 0, sp: 0, last: true };
      let asc = 0, desc = 0, lead = 0, tall = 0;
      const meas = (l, F) => {
        const z = l.base || l.size;
        asc = Math.max(asc, F.asc * z);
        tall = Math.max(tall, F.tall * z);
        desc = Math.max(desc, F.desc * z);
        lead = Math.max(lead, l.lead || z * 1.2);
      };
      if (L8.e > s) {
        const K2 = /* @__PURE__ */ new Set();
        for (let i = s; i < L8.e; i++) K2.add(G[i].k);
        for (const k of K2) meas(looks[k], looks[k].F);
      } else meas(endLook, fontFor(endLook.font, endLook.style));
      let by = top ? tall + (n ? 0 : P10.sink || 0) : y + lead + (n ? 0 : P10.before);
      if (floor) by = Math.max(by, floor + tall);
      if (P10.grid && grid?.step > 0) {
        const abs = B2.y0 + by;
        by = Math.ceil((abs - grid.start) / grid.step - 1e-4) * grid.step + grid.start - B2.y0;
      }
      if (by + (n || !drop ? 0 : dy) > B2.h + 0.01) {
        bi++;
        top = true;
        y = 0;
        continue;
      }
      const free = W3 - L8.w, full = P10.align === "justify" && (free < 0 || !L8.last && !L8.forced), x = sx + ind + inset_ + (P10.align === "center" ? free / 2 : P10.align === "right" ? free : 0);
      if (!n && drop) {
        low = by + dy;
        lines.push({ box: bi, first: top, x: sx + ind, y: by + dy, w: dw, a: at3, b: at3 + drop, at: at3, G, looks, s: 0, e: s, sx: 0, sp: 0, asc: looks[G[0]?.k]?.F.cap * looks[G[0]?.k]?.size || asc, desc: 0, pi, text, drop: true });
      }
      lines.push({ box: bi, first: top, x, y: by, w: L8.w, a: at3 + (G[s]?.at ?? 0), b: at3 + (L8.e < G.length ? G[L8.e].at : text.length), at: at3, G, looks, s, e: L8.e, sx: full && L8.sp ? free / L8.sp : 0, sp: L8.sp, hy: L8.hy, asc, desc, pi, text });
      hyphens = L8.hy ? hyphens + 1 : 0;
      y = by;
      top = false;
      s = L8.e;
      n++;
      if (s >= G.length) break;
    }
    const m0 = marks2[pi].n, mine = lines.length - m0, l0 = lines[m0], tail2 = mine && lines.at(-1).box;
    if (P10.keep && mine > 1 && tail2 !== l0.box) {
      let last = 0, before = 0;
      for (let i = lines.length - 1; i >= m0; i--) {
        if (lines[i].box === tail2) last++;
        else if (lines[i].box === lines[lines.length - 1 - last].box) before++;
        else break;
      }
      const head = lines.slice(m0).filter((l) => l.box === l0.box).length;
      let to = -1;
      if (head === 1 && !l0.first) to = 0;
      else if (last === 1) to = before > 2 || before === 2 && l0.first ? mine - 2 : before === 2 && !l0.first && head === 2 ? 0 : mine - 2;
      if (to >= 0 && !(to === 0 && l0.first) && again(pi, to)) {
        pi--;
        continue;
      }
    }
    if (pi && looked[pi - 1].stick && l0?.first && m0) {
      let c = pi - 1;
      while (c && looked[c - 1].stick && lines[marks2[c].n - 1]?.box === lines[marks2[c].n].box) c--;
      const q = lines[marks2[c].n];
      if (q && !q.first && q.box !== l0.box && again(c, 0)) {
        pi = c - 1;
        continue;
      }
    }
    if (drop && n < P10.drop) y = Math.max(y, low);
    y += P10.after;
    at3 += text.length + 1;
  }
  return end(-1);
}
function glyphs(l, f2) {
  let x = l.x, n = 0;
  for (let i = l.s; i < l.e; i++) {
    const g = l.G[i];
    f2(g, x, l.looks[g.k]);
    x += g.adv;
    if ((g.u ?? l.text[g.at]) === " " && n < l.sp) {
      x += l.sx;
      n++;
    }
  }
  if (l.hy) {
    f2({ g: l.hy.g, at: -1, adv: l.hy.adv, dx: 0, dy: 0 }, x, l.looks[l.hy.k]);
  }
  return x;
}
function xOf(l, i) {
  let X3 = null, px = l.x, pa = null;
  const end = glyphs(l, (g, x) => {
    if (X3 !== null || g.at < 0) return;
    const a = l.at + g.at;
    if (a >= i) X3 = a === i || pa === null || pa === a ? x : px + (x - px) * (i - pa) / (a - pa);
    if (a !== pa) {
      px = x;
      pa = a;
    }
  });
  return X3 ?? (pa !== null && i < l.b ? px + (end - px) * (i - pa) / (l.b - pa) : end);
}
function indexAt(l, x) {
  let best = l.a, d = Infinity;
  const last = l.e < l.G.length ? l.b - 1 : l.b;
  for (let i = l.a; i <= Math.max(l.a, last); i++) {
    const q = Math.abs(xOf(l, i) - x);
    if (q < d) {
      d = q;
      best = i;
    }
  }
  return best;
}

// src/paint.js
var paint_exports = {};
__export(paint_exports, {
  css: () => css,
  drawItem: () => drawItem,
  drawPage: () => drawPage,
  fitPicture: () => fitPicture,
  fontsChanged: () => fontsChanged,
  hidden: () => hidden,
  outline: () => outline,
  pictureOf: () => pictureOf,
  textOf: () => textOf,
  turn: () => turn
});
import { P, ASSETS } from "/js/core/doc.js";
import { drawPiece } from "/js/render.js";
import { flatten } from "/js/core/raster.js";

// node_modules/lcms-wasm/dist/lcms.js
var FLOAT_SH = (a) => a << 22;
var COLORSPACE_SH = (s) => s << 16;
var SWAPFIRST_SH = (s) => s << 14;
var FLAVOR_SH = (s) => s << 13;
var PLANAR_SH = (p) => p << 12;
var ENDIAN16_SH = (e) => e << 11;
var DOSWAP_SH = (e) => e << 10;
var EXTRA_SH = (e) => e << 7;
var CHANNELS_SH = (c) => c << 3;
var BYTES_SH = (b) => b;
var T_FLOAT = (a) => a >> 22 & 1;
var T_EXTRA = (e) => e >> 7 & 7;
var T_CHANNELS = (c) => c >> 3 & 15;
var T_BYTES = (b) => b & 7;
var PT_GRAY = 3;
var PT_RGB = 4;
var PT_CMY = 5;
var PT_CMYK = 6;
var PT_XYZ = 9;
var PT_Lab = 10;
var PT_Yxy = 14;
var PT_MCH5 = 19;
var PT_MCH6 = 20;
var PT_MCH7 = 21;
var PT_MCH8 = 22;
var PT_MCH9 = 23;
var PT_MCH10 = 24;
var PT_MCH11 = 25;
var PT_MCH12 = 26;
var PT_LabV2 = 30;
var TYPE_GRAY_8 = COLORSPACE_SH(PT_GRAY) | CHANNELS_SH(1) | BYTES_SH(1);
var TYPE_GRAY_8_REV = COLORSPACE_SH(PT_GRAY) | CHANNELS_SH(1) | BYTES_SH(1) | FLAVOR_SH(1);
var TYPE_GRAY_16 = COLORSPACE_SH(PT_GRAY) | CHANNELS_SH(1) | BYTES_SH(2);
var TYPE_GRAY_16_REV = COLORSPACE_SH(PT_GRAY) | CHANNELS_SH(1) | BYTES_SH(2) | FLAVOR_SH(1);
var TYPE_GRAY_16_SE = COLORSPACE_SH(PT_GRAY) | CHANNELS_SH(1) | BYTES_SH(2) | ENDIAN16_SH(1);
var TYPE_GRAYA_8 = COLORSPACE_SH(PT_GRAY) | EXTRA_SH(1) | CHANNELS_SH(1) | BYTES_SH(1);
var TYPE_GRAYA_16 = COLORSPACE_SH(PT_GRAY) | EXTRA_SH(1) | CHANNELS_SH(1) | BYTES_SH(2);
var TYPE_GRAYA_16_SE = COLORSPACE_SH(PT_GRAY) | EXTRA_SH(1) | CHANNELS_SH(1) | BYTES_SH(2) | ENDIAN16_SH(1);
var TYPE_GRAYA_8_PLANAR = COLORSPACE_SH(PT_GRAY) | EXTRA_SH(1) | CHANNELS_SH(1) | BYTES_SH(1) | PLANAR_SH(1);
var TYPE_GRAYA_16_PLANAR = COLORSPACE_SH(PT_GRAY) | EXTRA_SH(1) | CHANNELS_SH(1) | BYTES_SH(2) | PLANAR_SH(1);
var TYPE_RGB_8 = COLORSPACE_SH(PT_RGB) | CHANNELS_SH(3) | BYTES_SH(1);
var TYPE_RGB_8_PLANAR = COLORSPACE_SH(PT_RGB) | CHANNELS_SH(3) | BYTES_SH(1) | PLANAR_SH(1);
var TYPE_BGR_8 = COLORSPACE_SH(PT_RGB) | CHANNELS_SH(3) | BYTES_SH(1) | DOSWAP_SH(1);
var TYPE_BGR_8_PLANAR = COLORSPACE_SH(PT_RGB) | CHANNELS_SH(3) | BYTES_SH(1) | DOSWAP_SH(1) | PLANAR_SH(1);
var TYPE_RGB_16 = COLORSPACE_SH(PT_RGB) | CHANNELS_SH(3) | BYTES_SH(2);
var TYPE_RGB_16_PLANAR = COLORSPACE_SH(PT_RGB) | CHANNELS_SH(3) | BYTES_SH(2) | PLANAR_SH(1);
var TYPE_RGB_16_SE = COLORSPACE_SH(PT_RGB) | CHANNELS_SH(3) | BYTES_SH(2) | ENDIAN16_SH(1);
var TYPE_BGR_16 = COLORSPACE_SH(PT_RGB) | CHANNELS_SH(3) | BYTES_SH(2) | DOSWAP_SH(1);
var TYPE_BGR_16_PLANAR = COLORSPACE_SH(PT_RGB) | CHANNELS_SH(3) | BYTES_SH(2) | DOSWAP_SH(1) | PLANAR_SH(1);
var TYPE_BGR_16_SE = COLORSPACE_SH(PT_RGB) | CHANNELS_SH(3) | BYTES_SH(2) | DOSWAP_SH(1) | ENDIAN16_SH(1);
var TYPE_RGBA_8 = COLORSPACE_SH(PT_RGB) | EXTRA_SH(1) | CHANNELS_SH(3) | BYTES_SH(1);
var TYPE_RGBA_8_PLANAR = COLORSPACE_SH(PT_RGB) | EXTRA_SH(1) | CHANNELS_SH(3) | BYTES_SH(1) | PLANAR_SH(1);
var TYPE_RGBA_16 = COLORSPACE_SH(PT_RGB) | EXTRA_SH(1) | CHANNELS_SH(3) | BYTES_SH(2);
var TYPE_RGBA_16_PLANAR = COLORSPACE_SH(PT_RGB) | EXTRA_SH(1) | CHANNELS_SH(3) | BYTES_SH(2) | PLANAR_SH(1);
var TYPE_RGBA_16_SE = COLORSPACE_SH(PT_RGB) | EXTRA_SH(1) | CHANNELS_SH(3) | BYTES_SH(2) | ENDIAN16_SH(1);
var TYPE_ARGB_8 = COLORSPACE_SH(PT_RGB) | EXTRA_SH(1) | CHANNELS_SH(3) | BYTES_SH(1) | SWAPFIRST_SH(1);
var TYPE_ARGB_8_PLANAR = COLORSPACE_SH(PT_RGB) | EXTRA_SH(1) | CHANNELS_SH(3) | BYTES_SH(1) | SWAPFIRST_SH(1) | PLANAR_SH(1);
var TYPE_ARGB_16 = COLORSPACE_SH(PT_RGB) | EXTRA_SH(1) | CHANNELS_SH(3) | BYTES_SH(2) | SWAPFIRST_SH(1);
var TYPE_ABGR_8 = COLORSPACE_SH(PT_RGB) | EXTRA_SH(1) | CHANNELS_SH(3) | BYTES_SH(1) | DOSWAP_SH(1);
var TYPE_ABGR_8_PLANAR = COLORSPACE_SH(PT_RGB) | EXTRA_SH(1) | CHANNELS_SH(3) | BYTES_SH(1) | DOSWAP_SH(1) | PLANAR_SH(1);
var TYPE_ABGR_16 = COLORSPACE_SH(PT_RGB) | EXTRA_SH(1) | CHANNELS_SH(3) | BYTES_SH(2) | DOSWAP_SH(1);
var TYPE_ABGR_16_PLANAR = COLORSPACE_SH(PT_RGB) | EXTRA_SH(1) | CHANNELS_SH(3) | BYTES_SH(2) | DOSWAP_SH(1) | PLANAR_SH(1);
var TYPE_ABGR_16_SE = COLORSPACE_SH(PT_RGB) | EXTRA_SH(1) | CHANNELS_SH(3) | BYTES_SH(2) | DOSWAP_SH(1) | ENDIAN16_SH(1);
var TYPE_BGRA_8 = COLORSPACE_SH(PT_RGB) | EXTRA_SH(1) | CHANNELS_SH(3) | BYTES_SH(1) | DOSWAP_SH(1) | SWAPFIRST_SH(1);
var TYPE_BGRA_8_PLANAR = COLORSPACE_SH(PT_RGB) | EXTRA_SH(1) | CHANNELS_SH(3) | BYTES_SH(1) | DOSWAP_SH(1) | SWAPFIRST_SH(1) | PLANAR_SH(1);
var TYPE_BGRA_16 = COLORSPACE_SH(PT_RGB) | EXTRA_SH(1) | CHANNELS_SH(3) | BYTES_SH(2) | DOSWAP_SH(1) | SWAPFIRST_SH(1);
var TYPE_BGRA_16_SE = COLORSPACE_SH(PT_RGB) | EXTRA_SH(1) | CHANNELS_SH(3) | BYTES_SH(2) | ENDIAN16_SH(1) | DOSWAP_SH(1) | SWAPFIRST_SH(1);
var TYPE_CMY_8 = COLORSPACE_SH(PT_CMY) | CHANNELS_SH(3) | BYTES_SH(1);
var TYPE_CMY_8_PLANAR = COLORSPACE_SH(PT_CMY) | CHANNELS_SH(3) | BYTES_SH(1) | PLANAR_SH(1);
var TYPE_CMY_16 = COLORSPACE_SH(PT_CMY) | CHANNELS_SH(3) | BYTES_SH(2);
var TYPE_CMY_16_PLANAR = COLORSPACE_SH(PT_CMY) | CHANNELS_SH(3) | BYTES_SH(2) | PLANAR_SH(1);
var TYPE_CMY_16_SE = COLORSPACE_SH(PT_CMY) | CHANNELS_SH(3) | BYTES_SH(2) | ENDIAN16_SH(1);
var TYPE_CMYK_8 = COLORSPACE_SH(PT_CMYK) | CHANNELS_SH(4) | BYTES_SH(1);
var TYPE_CMYKA_8 = COLORSPACE_SH(PT_CMYK) | EXTRA_SH(1) | CHANNELS_SH(4) | BYTES_SH(1);
var TYPE_CMYK_8_REV = COLORSPACE_SH(PT_CMYK) | CHANNELS_SH(4) | BYTES_SH(1) | FLAVOR_SH(1);
var TYPE_CMYK_8_PLANAR = COLORSPACE_SH(PT_CMYK) | CHANNELS_SH(4) | BYTES_SH(1) | PLANAR_SH(1);
var TYPE_CMYK_16 = COLORSPACE_SH(PT_CMYK) | CHANNELS_SH(4) | BYTES_SH(2);
var TYPE_CMYK_16_REV = COLORSPACE_SH(PT_CMYK) | CHANNELS_SH(4) | BYTES_SH(2) | FLAVOR_SH(1);
var TYPE_CMYK_16_PLANAR = COLORSPACE_SH(PT_CMYK) | CHANNELS_SH(4) | BYTES_SH(2) | PLANAR_SH(1);
var TYPE_CMYK_16_SE = COLORSPACE_SH(PT_CMYK) | CHANNELS_SH(4) | BYTES_SH(2) | ENDIAN16_SH(1);
var TYPE_KYMC_8 = COLORSPACE_SH(PT_CMYK) | CHANNELS_SH(4) | BYTES_SH(1) | DOSWAP_SH(1);
var TYPE_KYMC_16 = COLORSPACE_SH(PT_CMYK) | CHANNELS_SH(4) | BYTES_SH(2) | DOSWAP_SH(1);
var TYPE_KYMC_16_SE = COLORSPACE_SH(PT_CMYK) | CHANNELS_SH(4) | BYTES_SH(2) | DOSWAP_SH(1) | ENDIAN16_SH(1);
var TYPE_KCMY_8 = COLORSPACE_SH(PT_CMYK) | CHANNELS_SH(4) | BYTES_SH(1) | SWAPFIRST_SH(1);
var TYPE_KCMY_8_REV = COLORSPACE_SH(PT_CMYK) | CHANNELS_SH(4) | BYTES_SH(1) | FLAVOR_SH(1) | SWAPFIRST_SH(1);
var TYPE_KCMY_16 = COLORSPACE_SH(PT_CMYK) | CHANNELS_SH(4) | BYTES_SH(2) | SWAPFIRST_SH(1);
var TYPE_KCMY_16_REV = COLORSPACE_SH(PT_CMYK) | CHANNELS_SH(4) | BYTES_SH(2) | FLAVOR_SH(1) | SWAPFIRST_SH(1);
var TYPE_KCMY_16_SE = COLORSPACE_SH(PT_CMYK) | CHANNELS_SH(4) | BYTES_SH(2) | ENDIAN16_SH(1) | SWAPFIRST_SH(1);
var TYPE_CMYK5_8 = COLORSPACE_SH(PT_MCH5) | CHANNELS_SH(5) | BYTES_SH(1);
var TYPE_CMYK5_16 = COLORSPACE_SH(PT_MCH5) | CHANNELS_SH(5) | BYTES_SH(2);
var TYPE_CMYK5_16_SE = COLORSPACE_SH(PT_MCH5) | CHANNELS_SH(5) | BYTES_SH(2) | ENDIAN16_SH(1);
var TYPE_KYMC5_8 = COLORSPACE_SH(PT_MCH5) | CHANNELS_SH(5) | BYTES_SH(1) | DOSWAP_SH(1);
var TYPE_KYMC5_16 = COLORSPACE_SH(PT_MCH5) | CHANNELS_SH(5) | BYTES_SH(2) | DOSWAP_SH(1);
var TYPE_KYMC5_16_SE = COLORSPACE_SH(PT_MCH5) | CHANNELS_SH(5) | BYTES_SH(2) | DOSWAP_SH(1) | ENDIAN16_SH(1);
var TYPE_CMYK6_8 = COLORSPACE_SH(PT_MCH6) | CHANNELS_SH(6) | BYTES_SH(1);
var TYPE_CMYK6_8_PLANAR = COLORSPACE_SH(PT_MCH6) | CHANNELS_SH(6) | BYTES_SH(1) | PLANAR_SH(1);
var TYPE_CMYK6_16 = COLORSPACE_SH(PT_MCH6) | CHANNELS_SH(6) | BYTES_SH(2);
var TYPE_CMYK6_16_PLANAR = COLORSPACE_SH(PT_MCH6) | CHANNELS_SH(6) | BYTES_SH(2) | PLANAR_SH(1);
var TYPE_CMYK6_16_SE = COLORSPACE_SH(PT_MCH6) | CHANNELS_SH(6) | BYTES_SH(2) | ENDIAN16_SH(1);
var TYPE_CMYK7_8 = COLORSPACE_SH(PT_MCH7) | CHANNELS_SH(7) | BYTES_SH(1);
var TYPE_CMYK7_16 = COLORSPACE_SH(PT_MCH7) | CHANNELS_SH(7) | BYTES_SH(2);
var TYPE_CMYK7_16_SE = COLORSPACE_SH(PT_MCH7) | CHANNELS_SH(7) | BYTES_SH(2) | ENDIAN16_SH(1);
var TYPE_KYMC7_8 = COLORSPACE_SH(PT_MCH7) | CHANNELS_SH(7) | BYTES_SH(1) | DOSWAP_SH(1);
var TYPE_KYMC7_16 = COLORSPACE_SH(PT_MCH7) | CHANNELS_SH(7) | BYTES_SH(2) | DOSWAP_SH(1);
var TYPE_KYMC7_16_SE = COLORSPACE_SH(PT_MCH7) | CHANNELS_SH(7) | BYTES_SH(2) | DOSWAP_SH(1) | ENDIAN16_SH(1);
var TYPE_CMYK8_8 = COLORSPACE_SH(PT_MCH8) | CHANNELS_SH(8) | BYTES_SH(1);
var TYPE_CMYK8_16 = COLORSPACE_SH(PT_MCH8) | CHANNELS_SH(8) | BYTES_SH(2);
var TYPE_CMYK8_16_SE = COLORSPACE_SH(PT_MCH8) | CHANNELS_SH(8) | BYTES_SH(2) | ENDIAN16_SH(1);
var TYPE_KYMC8_8 = COLORSPACE_SH(PT_MCH8) | CHANNELS_SH(8) | BYTES_SH(1) | DOSWAP_SH(1);
var TYPE_KYMC8_16 = COLORSPACE_SH(PT_MCH8) | CHANNELS_SH(8) | BYTES_SH(2) | DOSWAP_SH(1);
var TYPE_KYMC8_16_SE = COLORSPACE_SH(PT_MCH8) | CHANNELS_SH(8) | BYTES_SH(2) | DOSWAP_SH(1) | ENDIAN16_SH(1);
var TYPE_CMYK9_8 = COLORSPACE_SH(PT_MCH9) | CHANNELS_SH(9) | BYTES_SH(1);
var TYPE_CMYK9_16 = COLORSPACE_SH(PT_MCH9) | CHANNELS_SH(9) | BYTES_SH(2);
var TYPE_CMYK9_16_SE = COLORSPACE_SH(PT_MCH9) | CHANNELS_SH(9) | BYTES_SH(2) | ENDIAN16_SH(1);
var TYPE_KYMC9_8 = COLORSPACE_SH(PT_MCH9) | CHANNELS_SH(9) | BYTES_SH(1) | DOSWAP_SH(1);
var TYPE_KYMC9_16 = COLORSPACE_SH(PT_MCH9) | CHANNELS_SH(9) | BYTES_SH(2) | DOSWAP_SH(1);
var TYPE_KYMC9_16_SE = COLORSPACE_SH(PT_MCH9) | CHANNELS_SH(9) | BYTES_SH(2) | DOSWAP_SH(1) | ENDIAN16_SH(1);
var TYPE_CMYK10_8 = COLORSPACE_SH(PT_MCH10) | CHANNELS_SH(10) | BYTES_SH(1);
var TYPE_CMYK10_16 = COLORSPACE_SH(PT_MCH10) | CHANNELS_SH(10) | BYTES_SH(2);
var TYPE_CMYK10_16_SE = COLORSPACE_SH(PT_MCH10) | CHANNELS_SH(10) | BYTES_SH(2) | ENDIAN16_SH(1);
var TYPE_KYMC10_8 = COLORSPACE_SH(PT_MCH10) | CHANNELS_SH(10) | BYTES_SH(1) | DOSWAP_SH(1);
var TYPE_KYMC10_16 = COLORSPACE_SH(PT_MCH10) | CHANNELS_SH(10) | BYTES_SH(2) | DOSWAP_SH(1);
var TYPE_KYMC10_16_SE = COLORSPACE_SH(PT_MCH10) | CHANNELS_SH(10) | BYTES_SH(2) | DOSWAP_SH(1) | ENDIAN16_SH(1);
var TYPE_CMYK11_8 = COLORSPACE_SH(PT_MCH11) | CHANNELS_SH(11) | BYTES_SH(1);
var TYPE_CMYK11_16 = COLORSPACE_SH(PT_MCH11) | CHANNELS_SH(11) | BYTES_SH(2);
var TYPE_CMYK11_16_SE = COLORSPACE_SH(PT_MCH11) | CHANNELS_SH(11) | BYTES_SH(2) | ENDIAN16_SH(1);
var TYPE_KYMC11_8 = COLORSPACE_SH(PT_MCH11) | CHANNELS_SH(11) | BYTES_SH(1) | DOSWAP_SH(1);
var TYPE_KYMC11_16 = COLORSPACE_SH(PT_MCH11) | CHANNELS_SH(11) | BYTES_SH(2) | DOSWAP_SH(1);
var TYPE_KYMC11_16_SE = COLORSPACE_SH(PT_MCH11) | CHANNELS_SH(11) | BYTES_SH(2) | DOSWAP_SH(1) | ENDIAN16_SH(1);
var TYPE_CMYK12_8 = COLORSPACE_SH(PT_MCH12) | CHANNELS_SH(12) | BYTES_SH(1);
var TYPE_CMYK12_16 = COLORSPACE_SH(PT_MCH12) | CHANNELS_SH(12) | BYTES_SH(2);
var TYPE_CMYK12_16_SE = COLORSPACE_SH(PT_MCH12) | CHANNELS_SH(12) | BYTES_SH(2) | ENDIAN16_SH(1);
var TYPE_KYMC12_8 = COLORSPACE_SH(PT_MCH12) | CHANNELS_SH(12) | BYTES_SH(1) | DOSWAP_SH(1);
var TYPE_KYMC12_16 = COLORSPACE_SH(PT_MCH12) | CHANNELS_SH(12) | BYTES_SH(2) | DOSWAP_SH(1);
var TYPE_KYMC12_16_SE = COLORSPACE_SH(PT_MCH12) | CHANNELS_SH(12) | BYTES_SH(2) | DOSWAP_SH(1) | ENDIAN16_SH(1);
var TYPE_XYZ_16 = COLORSPACE_SH(PT_XYZ) | CHANNELS_SH(3) | BYTES_SH(2);
var TYPE_Lab_8 = COLORSPACE_SH(PT_Lab) | CHANNELS_SH(3) | BYTES_SH(1);
var TYPE_LabV2_8 = COLORSPACE_SH(PT_LabV2) | CHANNELS_SH(3) | BYTES_SH(1);
var TYPE_ALab_8 = COLORSPACE_SH(PT_Lab) | CHANNELS_SH(3) | BYTES_SH(1) | EXTRA_SH(1) | SWAPFIRST_SH(1);
var TYPE_ALabV2_8 = COLORSPACE_SH(PT_LabV2) | CHANNELS_SH(3) | BYTES_SH(1) | EXTRA_SH(1) | SWAPFIRST_SH(1);
var TYPE_Lab_16 = COLORSPACE_SH(PT_Lab) | CHANNELS_SH(3) | BYTES_SH(2);
var TYPE_LabV2_16 = COLORSPACE_SH(PT_LabV2) | CHANNELS_SH(3) | BYTES_SH(2);
var TYPE_Yxy_16 = COLORSPACE_SH(PT_Yxy) | CHANNELS_SH(3) | BYTES_SH(2);
var TYPE_XYZ_DBL = FLOAT_SH(1) | COLORSPACE_SH(PT_XYZ) | CHANNELS_SH(3) | BYTES_SH(0);
var TYPE_Lab_DBL = FLOAT_SH(1) | COLORSPACE_SH(PT_Lab) | CHANNELS_SH(3) | BYTES_SH(0);
var TYPE_GRAY_DBL = FLOAT_SH(1) | COLORSPACE_SH(PT_GRAY) | CHANNELS_SH(1) | BYTES_SH(0);
var TYPE_RGB_DBL = FLOAT_SH(1) | COLORSPACE_SH(PT_RGB) | CHANNELS_SH(3) | BYTES_SH(0);
var TYPE_BGR_DBL = FLOAT_SH(1) | COLORSPACE_SH(PT_RGB) | CHANNELS_SH(3) | BYTES_SH(0) | DOSWAP_SH(1);
var TYPE_CMYK_DBL = FLOAT_SH(1) | COLORSPACE_SH(PT_CMYK) | CHANNELS_SH(4) | BYTES_SH(0);
var cmsFLAGS_BLACKPOINTCOMPENSATION = 8192;
var instantiate = (() => {
  var _scriptDir = import.meta.url;
  return (async function(moduleArg = {}) {
    var Module2 = moduleArg;
    var readyPromiseResolve, readyPromiseReject;
    Module2["ready"] = new Promise((resolve, reject) => {
      readyPromiseResolve = resolve;
      readyPromiseReject = reject;
    });
    ["_free", "_malloc", "_cmsXYZ2xyY", "_cmsReadTag", "_cmsGetHeaderRenderingIntent", "_cmsGetTransformOutputFormat", "_cmsGetTransformInputFormat", "_cmsDoTransform", "_cmsDeleteTransform", "_cmsCreateProofingTransform", "_cmsCreateTransform", "_cmsFormatterForColorspaceOfProfile", "_cmsGetColorSpace", "_cmsGetProfileInfoASCII", "_cmsCreateLab4Profile", "_cmsCreateXYZProfile", "_cmsCreate_sRGBProfile", "_cmsCloseProfile", "_cmsOpenProfileFromMem", "getExceptionMessage", "$incrementExceptionRefcount", "$decrementExceptionRefcount", "_memory", "___indirect_function_table", "onRuntimeInitialized"].forEach((prop2) => {
      if (!Object.getOwnPropertyDescriptor(Module2["ready"], prop2)) {
        Object.defineProperty(Module2["ready"], prop2, { get: () => abort("You are getting " + prop2 + " on the Promise object, instead of the instance. Use .then() to get called back with the instance, see the MODULARIZE docs in src/settings.js"), set: () => abort("You are setting " + prop2 + " on the Promise object, instead of the instance. Use .then() to get called back with the instance, see the MODULARIZE docs in src/settings.js") });
      }
    });
    var moduleOverrides = Object.assign({}, Module2);
    var arguments_ = [];
    var thisProgram = "./this.program";
    var quit_ = (status, toThrow) => {
      throw toThrow;
    };
    var ENVIRONMENT_IS_WEB = typeof window == "object";
    var ENVIRONMENT_IS_WORKER = typeof importScripts == "function";
    var ENVIRONMENT_IS_NODE = typeof process == "object" && typeof process.versions == "object" && typeof process.versions.node == "string";
    var ENVIRONMENT_IS_SHELL = !ENVIRONMENT_IS_WEB && !ENVIRONMENT_IS_NODE && !ENVIRONMENT_IS_WORKER;
    if (Module2["ENVIRONMENT"]) {
      throw new Error("Module.ENVIRONMENT has been deprecated. To force the environment, use the ENVIRONMENT compile-time option (for example, -sENVIRONMENT=web or -sENVIRONMENT=node)");
    }
    var scriptDirectory = "";
    function locateFile(path) {
      if (Module2["locateFile"]) {
        return Module2["locateFile"](path, scriptDirectory);
      }
      return scriptDirectory + path;
    }
    var read_, readAsync, readBinary;
    if (ENVIRONMENT_IS_NODE) {
      if (typeof process == "undefined" || !process.release || process.release.name !== "node") throw new Error("not compiled for this environment (did you build to HTML and try to run it not on the web, or set ENVIRONMENT to something - like node - and run it someplace else - like on the web?)");
      var nodeVersion = process.versions.node;
      var numericVersion = nodeVersion.split(".").slice(0, 3);
      numericVersion = numericVersion[0] * 1e4 + numericVersion[1] * 100 + numericVersion[2].split("-")[0] * 1;
      if (numericVersion < 16e4) {
        throw new Error("This emscripten-generated code requires node v16.0.0 (detected v" + nodeVersion + ")");
      }
      const { createRequire } = await import("module");
      var require2 = createRequire(import.meta.url);
      var fs = require2("fs");
      var nodePath = require2("path");
      if (ENVIRONMENT_IS_WORKER) {
        scriptDirectory = nodePath.dirname(scriptDirectory) + "/";
      } else {
        scriptDirectory = require2("url").fileURLToPath(new URL("./", import.meta.url));
      }
      read_ = (filename, binary) => {
        filename = isFileURI(filename) ? new URL(filename) : nodePath.normalize(filename);
        return fs.readFileSync(filename, binary ? void 0 : "utf8");
      };
      readBinary = (filename) => {
        var ret = read_(filename, true);
        if (!ret.buffer) {
          ret = new Uint8Array(ret);
        }
        assert(ret.buffer);
        return ret;
      };
      readAsync = (filename, onload, onerror, binary = true) => {
        filename = isFileURI(filename) ? new URL(filename) : nodePath.normalize(filename);
        fs.readFile(filename, binary ? void 0 : "utf8", (err2, data2) => {
          if (err2) onerror(err2);
          else onload(binary ? data2.buffer : data2);
        });
      };
      if (!Module2["thisProgram"] && process.argv.length > 1) {
        thisProgram = process.argv[1].replace(/\\/g, "/");
      }
      arguments_ = process.argv.slice(2);
      quit_ = (status, toThrow) => {
        process.exitCode = status;
        throw toThrow;
      };
    } else if (ENVIRONMENT_IS_SHELL) {
      if (typeof process == "object" && typeof require2 === "function" || typeof window == "object" || typeof importScripts == "function") throw new Error("not compiled for this environment (did you build to HTML and try to run it not on the web, or set ENVIRONMENT to something - like node - and run it someplace else - like on the web?)");
      if (typeof read != "undefined") {
        read_ = read;
      }
      readBinary = (f2) => {
        if (typeof readbuffer == "function") {
          return new Uint8Array(readbuffer(f2));
        }
        let data2 = read(f2, "binary");
        assert(typeof data2 == "object");
        return data2;
      };
      readAsync = (f2, onload, onerror) => {
        setTimeout(() => onload(readBinary(f2)));
      };
      if (typeof clearTimeout == "undefined") {
        globalThis.clearTimeout = (id) => {
        };
      }
      if (typeof setTimeout == "undefined") {
        globalThis.setTimeout = (f2) => typeof f2 == "function" ? f2() : abort();
      }
      if (typeof scriptArgs != "undefined") {
        arguments_ = scriptArgs;
      } else if (typeof arguments != "undefined") {
        arguments_ = arguments;
      }
      if (typeof quit == "function") {
        quit_ = (status, toThrow) => {
          setTimeout(() => {
            if (!(toThrow instanceof ExitStatus)) {
              let toLog = toThrow;
              if (toThrow && typeof toThrow == "object" && toThrow.stack) {
                toLog = [toThrow, toThrow.stack];
              }
              err(`exiting due to exception: ${toLog}`);
            }
            quit(status);
          });
          throw toThrow;
        };
      }
      if (typeof print != "undefined") {
        if (typeof console == "undefined") console = {};
        console.log = print;
        console.warn = console.error = typeof printErr != "undefined" ? printErr : print;
      }
    } else if (ENVIRONMENT_IS_WEB || ENVIRONMENT_IS_WORKER) {
      if (ENVIRONMENT_IS_WORKER) {
        scriptDirectory = self.location.href;
      } else if (typeof document != "undefined" && document.currentScript) {
        scriptDirectory = document.currentScript.src;
      }
      if (_scriptDir) {
        scriptDirectory = _scriptDir;
      }
      if (scriptDirectory.startsWith("blob:")) {
        scriptDirectory = "";
      } else {
        scriptDirectory = scriptDirectory.substr(0, scriptDirectory.replace(/[?#].*/, "").lastIndexOf("/") + 1);
      }
      if (!(typeof window == "object" || typeof importScripts == "function")) throw new Error("not compiled for this environment (did you build to HTML and try to run it not on the web, or set ENVIRONMENT to something - like node - and run it someplace else - like on the web?)");
      {
        read_ = (url) => {
          var xhr = new XMLHttpRequest();
          xhr.open("GET", url, false);
          xhr.send(null);
          return xhr.responseText;
        };
        if (ENVIRONMENT_IS_WORKER) {
          readBinary = (url) => {
            var xhr = new XMLHttpRequest();
            xhr.open("GET", url, false);
            xhr.responseType = "arraybuffer";
            xhr.send(null);
            return new Uint8Array(xhr.response);
          };
        }
        readAsync = (url, onload, onerror) => {
          var xhr = new XMLHttpRequest();
          xhr.open("GET", url, true);
          xhr.responseType = "arraybuffer";
          xhr.onload = () => {
            if (xhr.status == 200 || xhr.status == 0 && xhr.response) {
              onload(xhr.response);
              return;
            }
            onerror();
          };
          xhr.onerror = onerror;
          xhr.send(null);
        };
      }
    } else {
      throw new Error("environment detection error");
    }
    var out = Module2["print"] || console.log.bind(console);
    var err = Module2["printErr"] || console.error.bind(console);
    Object.assign(Module2, moduleOverrides);
    moduleOverrides = null;
    checkIncomingModuleAPI();
    if (Module2["arguments"]) arguments_ = Module2["arguments"];
    legacyModuleProp("arguments", "arguments_");
    if (Module2["thisProgram"]) thisProgram = Module2["thisProgram"];
    legacyModuleProp("thisProgram", "thisProgram");
    if (Module2["quit"]) quit_ = Module2["quit"];
    legacyModuleProp("quit", "quit_");
    assert(typeof Module2["memoryInitializerPrefixURL"] == "undefined", "Module.memoryInitializerPrefixURL option was removed, use Module.locateFile instead");
    assert(typeof Module2["pthreadMainPrefixURL"] == "undefined", "Module.pthreadMainPrefixURL option was removed, use Module.locateFile instead");
    assert(typeof Module2["cdInitializerPrefixURL"] == "undefined", "Module.cdInitializerPrefixURL option was removed, use Module.locateFile instead");
    assert(typeof Module2["filePackagePrefixURL"] == "undefined", "Module.filePackagePrefixURL option was removed, use Module.locateFile instead");
    assert(typeof Module2["read"] == "undefined", "Module.read option was removed (modify read_ in JS)");
    assert(typeof Module2["readAsync"] == "undefined", "Module.readAsync option was removed (modify readAsync in JS)");
    assert(typeof Module2["readBinary"] == "undefined", "Module.readBinary option was removed (modify readBinary in JS)");
    assert(typeof Module2["setWindowTitle"] == "undefined", "Module.setWindowTitle option was removed (modify emscripten_set_window_title in JS)");
    assert(typeof Module2["TOTAL_MEMORY"] == "undefined", "Module.TOTAL_MEMORY has been renamed Module.INITIAL_MEMORY");
    legacyModuleProp("asm", "wasmExports");
    legacyModuleProp("read", "read_");
    legacyModuleProp("readAsync", "readAsync");
    legacyModuleProp("readBinary", "readBinary");
    legacyModuleProp("setWindowTitle", "setWindowTitle");
    assert(!ENVIRONMENT_IS_SHELL, "shell environment detected but not enabled at build time.  Add `shell` to `-sENVIRONMENT` to enable.");
    var wasmBinary;
    if (Module2["wasmBinary"]) wasmBinary = Module2["wasmBinary"];
    legacyModuleProp("wasmBinary", "wasmBinary");
    if (typeof WebAssembly != "object") {
      abort("no native wasm support detected");
    }
    var wasmMemory;
    var ABORT = false;
    var EXITSTATUS;
    function assert(condition, text) {
      if (!condition) {
        abort("Assertion failed" + (text ? ": " + text : ""));
      }
    }
    var HEAP8, HEAPU8, HEAP16, HEAPU16, HEAP32, HEAPU32, HEAPF32, HEAPF64;
    function updateMemoryViews() {
      var b = wasmMemory.buffer;
      Module2["HEAP8"] = HEAP8 = new Int8Array(b);
      Module2["HEAP16"] = HEAP16 = new Int16Array(b);
      Module2["HEAPU8"] = HEAPU8 = new Uint8Array(b);
      Module2["HEAPU16"] = HEAPU16 = new Uint16Array(b);
      Module2["HEAP32"] = HEAP32 = new Int32Array(b);
      Module2["HEAPU32"] = HEAPU32 = new Uint32Array(b);
      Module2["HEAPF32"] = HEAPF32 = new Float32Array(b);
      Module2["HEAPF64"] = HEAPF64 = new Float64Array(b);
    }
    assert(!Module2["STACK_SIZE"], "STACK_SIZE can no longer be set at runtime.  Use -sSTACK_SIZE at link time");
    assert(typeof Int32Array != "undefined" && typeof Float64Array !== "undefined" && Int32Array.prototype.subarray != void 0 && Int32Array.prototype.set != void 0, "JS engine does not provide full typed array support");
    assert(!Module2["wasmMemory"], "Use of `wasmMemory` detected.  Use -sIMPORTED_MEMORY to define wasmMemory externally");
    assert(!Module2["INITIAL_MEMORY"], "Detected runtime INITIAL_MEMORY setting.  Use -sIMPORTED_MEMORY to define wasmMemory dynamically");
    function writeStackCookie() {
      var max = _emscripten_stack_get_end();
      assert((max & 3) == 0);
      if (max == 0) {
        max += 4;
      }
      HEAPU32[max >> 2] = 34821223;
      HEAPU32[max + 4 >> 2] = 2310721022;
      HEAPU32[0 >> 2] = 1668509029;
    }
    function checkStackCookie() {
      if (ABORT) return;
      var max = _emscripten_stack_get_end();
      if (max == 0) {
        max += 4;
      }
      var cookie1 = HEAPU32[max >> 2];
      var cookie2 = HEAPU32[max + 4 >> 2];
      if (cookie1 != 34821223 || cookie2 != 2310721022) {
        abort(`Stack overflow! Stack cookie has been overwritten at ${ptrToString(max)}, expected hex dwords 0x89BACDFE and 0x2135467, but received ${ptrToString(cookie2)} ${ptrToString(cookie1)}`);
      }
      if (HEAPU32[0 >> 2] != 1668509029) {
        abort("Runtime error: The application has corrupted its heap memory area (address zero)!");
      }
    }
    (function() {
      var h16 = new Int16Array(1);
      var h8 = new Int8Array(h16.buffer);
      h16[0] = 25459;
      if (h8[0] !== 115 || h8[1] !== 99) throw "Runtime error: expected the system to be little-endian! (Run with -sSUPPORT_BIG_ENDIAN to bypass)";
    })();
    var __ATPRERUN__ = [];
    var __ATINIT__ = [];
    var __ATPOSTRUN__ = [];
    var runtimeInitialized = false;
    function preRun() {
      if (Module2["preRun"]) {
        if (typeof Module2["preRun"] == "function") Module2["preRun"] = [Module2["preRun"]];
        while (Module2["preRun"].length) {
          addOnPreRun(Module2["preRun"].shift());
        }
      }
      callRuntimeCallbacks(__ATPRERUN__);
    }
    function initRuntime() {
      assert(!runtimeInitialized);
      runtimeInitialized = true;
      checkStackCookie();
      callRuntimeCallbacks(__ATINIT__);
    }
    function postRun() {
      checkStackCookie();
      if (Module2["postRun"]) {
        if (typeof Module2["postRun"] == "function") Module2["postRun"] = [Module2["postRun"]];
        while (Module2["postRun"].length) {
          addOnPostRun(Module2["postRun"].shift());
        }
      }
      callRuntimeCallbacks(__ATPOSTRUN__);
    }
    function addOnPreRun(cb) {
      __ATPRERUN__.unshift(cb);
    }
    function addOnInit(cb) {
      __ATINIT__.unshift(cb);
    }
    function addOnPostRun(cb) {
      __ATPOSTRUN__.unshift(cb);
    }
    assert(Math.imul, "This browser does not support Math.imul(), build with LEGACY_VM_SUPPORT or POLYFILL_OLD_MATH_FUNCTIONS to add in a polyfill");
    assert(Math.fround, "This browser does not support Math.fround(), build with LEGACY_VM_SUPPORT or POLYFILL_OLD_MATH_FUNCTIONS to add in a polyfill");
    assert(Math.clz32, "This browser does not support Math.clz32(), build with LEGACY_VM_SUPPORT or POLYFILL_OLD_MATH_FUNCTIONS to add in a polyfill");
    assert(Math.trunc, "This browser does not support Math.trunc(), build with LEGACY_VM_SUPPORT or POLYFILL_OLD_MATH_FUNCTIONS to add in a polyfill");
    var runDependencies = 0;
    var runDependencyWatcher = null;
    var dependenciesFulfilled = null;
    var runDependencyTracking = {};
    function addRunDependency(id) {
      runDependencies++;
      Module2["monitorRunDependencies"]?.(runDependencies);
      if (id) {
        assert(!runDependencyTracking[id]);
        runDependencyTracking[id] = 1;
        if (runDependencyWatcher === null && typeof setInterval != "undefined") {
          runDependencyWatcher = setInterval(() => {
            if (ABORT) {
              clearInterval(runDependencyWatcher);
              runDependencyWatcher = null;
              return;
            }
            var shown2 = false;
            for (var dep in runDependencyTracking) {
              if (!shown2) {
                shown2 = true;
                err("still waiting on run dependencies:");
              }
              err(`dependency: ${dep}`);
            }
            if (shown2) {
              err("(end of list)");
            }
          }, 1e4);
        }
      } else {
        err("warning: run dependency added without ID");
      }
    }
    function removeRunDependency(id) {
      runDependencies--;
      Module2["monitorRunDependencies"]?.(runDependencies);
      if (id) {
        assert(runDependencyTracking[id]);
        delete runDependencyTracking[id];
      } else {
        err("warning: run dependency removed without ID");
      }
      if (runDependencies == 0) {
        if (runDependencyWatcher !== null) {
          clearInterval(runDependencyWatcher);
          runDependencyWatcher = null;
        }
        if (dependenciesFulfilled) {
          var callback = dependenciesFulfilled;
          dependenciesFulfilled = null;
          callback();
        }
      }
    }
    function abort(what) {
      Module2["onAbort"]?.(what);
      what = "Aborted(" + what + ")";
      err(what);
      ABORT = true;
      EXITSTATUS = 1;
      var e = new WebAssembly.RuntimeError(what);
      readyPromiseReject(e);
      throw e;
    }
    var FS = { error() {
      abort("Filesystem support (FS) was not included. The problem is that you are using files from JS, but files were not used from C/C++, so filesystem support was not auto-included. You can force-include filesystem support with -sFORCE_FILESYSTEM");
    }, init() {
      FS.error();
    }, createDataFile() {
      FS.error();
    }, createPreloadedFile() {
      FS.error();
    }, createLazyFile() {
      FS.error();
    }, open() {
      FS.error();
    }, mkdev() {
      FS.error();
    }, registerDevice() {
      FS.error();
    }, analyzePath() {
      FS.error();
    }, ErrnoError() {
      FS.error();
    } };
    Module2["FS_createDataFile"] = FS.createDataFile;
    Module2["FS_createPreloadedFile"] = FS.createPreloadedFile;
    var dataURIPrefix = "data:application/octet-stream;base64,";
    var isDataURI = (filename) => filename.startsWith(dataURIPrefix);
    var isFileURI = (filename) => filename.startsWith("file://");
    function createExportWrapper(name) {
      return function() {
        assert(runtimeInitialized, `native function \`${name}\` called before runtime initialization`);
        var f2 = wasmExports[name];
        assert(f2, `exported native function \`${name}\` not found`);
        return f2.apply(null, arguments);
      };
    }
    class EmscriptenEH extends Error {
    }
    class EmscriptenSjLj extends EmscriptenEH {
    }
    class CppException extends EmscriptenEH {
      constructor(excPtr) {
        super(excPtr);
        this.excPtr = excPtr;
        const excInfo = getExceptionMessage(excPtr);
        this.name = excInfo[0];
        this.message = excInfo[1];
      }
    }
    var wasmBinaryFile;
    if (Module2["locateFile"]) {
      wasmBinaryFile = "lcms.wasm";
      if (!isDataURI(wasmBinaryFile)) {
        wasmBinaryFile = locateFile(wasmBinaryFile);
      }
    } else {
      wasmBinaryFile = new URL("lcms.wasm", import.meta.url).href;
    }
    function getBinarySync(file2) {
      if (file2 == wasmBinaryFile && wasmBinary) {
        return new Uint8Array(wasmBinary);
      }
      if (readBinary) {
        return readBinary(file2);
      }
      throw "both async and sync fetching of the wasm failed";
    }
    function getBinaryPromise(binaryFile) {
      if (!wasmBinary && (ENVIRONMENT_IS_WEB || ENVIRONMENT_IS_WORKER)) {
        if (typeof fetch == "function") {
          return fetch(binaryFile, { credentials: "same-origin" }).then((response) => {
            if (!response["ok"]) {
              throw `failed to load wasm binary file at '${binaryFile}'`;
            }
            return response["arrayBuffer"]();
          }).catch(() => getBinarySync(binaryFile));
        }
      }
      return Promise.resolve().then(() => getBinarySync(binaryFile));
    }
    function instantiateArrayBuffer(binaryFile, imports, receiver) {
      return getBinaryPromise(binaryFile).then((binary) => WebAssembly.instantiate(binary, imports)).then((instance) => instance).then(receiver, (reason) => {
        err(`failed to asynchronously prepare wasm: ${reason}`);
        if (isFileURI(wasmBinaryFile)) {
          err(`warning: Loading from a file URI (${wasmBinaryFile}) is not supported in most browsers. See https://emscripten.org/docs/getting_started/FAQ.html#how-do-i-run-a-local-webserver-for-testing-why-does-my-program-stall-in-downloading-or-preparing`);
        }
        abort(reason);
      });
    }
    function instantiateAsync(binary, binaryFile, imports, callback) {
      if (!binary && typeof WebAssembly.instantiateStreaming == "function" && !isDataURI(binaryFile) && !ENVIRONMENT_IS_NODE && typeof fetch == "function") {
        return fetch(binaryFile, { credentials: "same-origin" }).then((response) => {
          var result = WebAssembly.instantiateStreaming(response, imports);
          return result.then(callback, function(reason) {
            err(`wasm streaming compile failed: ${reason}`);
            err("falling back to ArrayBuffer instantiation");
            return instantiateArrayBuffer(binaryFile, imports, callback);
          });
        });
      }
      return instantiateArrayBuffer(binaryFile, imports, callback);
    }
    function createWasm() {
      var info = { "env": wasmImports, "wasi_snapshot_preview1": wasmImports };
      function receiveInstance(instance, module) {
        wasmExports = instance.exports;
        wasmMemory = wasmExports["memory"];
        assert(wasmMemory, "memory not found in wasm exports");
        updateMemoryViews();
        wasmTable = wasmExports["__indirect_function_table"];
        assert(wasmTable, "table not found in wasm exports");
        addOnInit(wasmExports["__wasm_call_ctors"]);
        removeRunDependency("wasm-instantiate");
        return wasmExports;
      }
      addRunDependency("wasm-instantiate");
      var trueModule = Module2;
      function receiveInstantiationResult(result) {
        assert(Module2 === trueModule, "the Module object should not be replaced during async compilation - perhaps the order of HTML elements is wrong?");
        trueModule = null;
        receiveInstance(result["instance"]);
      }
      if (Module2["instantiateWasm"]) {
        try {
          return Module2["instantiateWasm"](info, receiveInstance);
        } catch (e) {
          err(`Module.instantiateWasm callback failed with error: ${e}`);
          readyPromiseReject(e);
        }
      }
      instantiateAsync(wasmBinary, wasmBinaryFile, info, receiveInstantiationResult).catch(readyPromiseReject);
      return {};
    }
    function legacyModuleProp(prop2, newName, incomming = true) {
      if (!Object.getOwnPropertyDescriptor(Module2, prop2)) {
        Object.defineProperty(Module2, prop2, { configurable: true, get() {
          let extra = incomming ? " (the initial value can be provided on Module, but after startup the value is only looked for on a local variable of that name)" : "";
          abort(`\`Module.${prop2}\` has been replaced by \`${newName}\`` + extra);
        } });
      }
    }
    function ignoredModuleProp(prop2) {
      if (Object.getOwnPropertyDescriptor(Module2, prop2)) {
        abort(`\`Module.${prop2}\` was supplied but \`${prop2}\` not included in INCOMING_MODULE_JS_API`);
      }
    }
    function isExportedByForceFilesystem(name) {
      return name === "FS_createPath" || name === "FS_createDataFile" || name === "FS_createPreloadedFile" || name === "FS_unlink" || name === "addRunDependency" || name === "FS_createLazyFile" || name === "FS_createDevice" || name === "removeRunDependency";
    }
    function missingGlobal(sym, msg) {
      if (typeof globalThis !== "undefined") {
        Object.defineProperty(globalThis, sym, { configurable: true, get() {
          warnOnce(`\`${sym}\` is not longer defined by emscripten. ${msg}`);
          return void 0;
        } });
      }
    }
    missingGlobal("buffer", "Please use HEAP8.buffer or wasmMemory.buffer");
    missingGlobal("asm", "Please use wasmExports instead");
    function missingLibrarySymbol(sym) {
      if (typeof globalThis !== "undefined" && !Object.getOwnPropertyDescriptor(globalThis, sym)) {
        Object.defineProperty(globalThis, sym, { configurable: true, get() {
          var msg = `\`${sym}\` is a library symbol and not included by default; add it to your library.js __deps or to DEFAULT_LIBRARY_FUNCS_TO_INCLUDE on the command line`;
          var librarySymbol = sym;
          if (!librarySymbol.startsWith("_")) {
            librarySymbol = "$" + sym;
          }
          msg += ` (e.g. -sDEFAULT_LIBRARY_FUNCS_TO_INCLUDE='${librarySymbol}')`;
          if (isExportedByForceFilesystem(sym)) {
            msg += ". Alternatively, forcing filesystem support (-sFORCE_FILESYSTEM) can export this for you";
          }
          warnOnce(msg);
          return void 0;
        } });
      }
      unexportedRuntimeSymbol(sym);
    }
    function unexportedRuntimeSymbol(sym) {
      if (!Object.getOwnPropertyDescriptor(Module2, sym)) {
        Object.defineProperty(Module2, sym, { configurable: true, get() {
          var msg = `'${sym}' was not exported. add it to EXPORTED_RUNTIME_METHODS (see the Emscripten FAQ)`;
          if (isExportedByForceFilesystem(sym)) {
            msg += ". Alternatively, forcing filesystem support (-sFORCE_FILESYSTEM) can export this for you";
          }
          abort(msg);
        } });
      }
    }
    function ExitStatus(status) {
      this.name = "ExitStatus";
      this.message = `Program terminated with exit(${status})`;
      this.status = status;
    }
    var callRuntimeCallbacks = (callbacks) => {
      while (callbacks.length > 0) {
        callbacks.shift()(Module2);
      }
    };
    var withStackSave = (f2) => {
      var stack = stackSave();
      var ret = f2();
      stackRestore(stack);
      return ret;
    };
    var UTF8Decoder = typeof TextDecoder != "undefined" ? new TextDecoder("utf8") : void 0;
    var UTF8ArrayToString = (heapOrArray, idx, maxBytesToRead) => {
      var endIdx = idx + maxBytesToRead;
      var endPtr = idx;
      while (heapOrArray[endPtr] && !(endPtr >= endIdx)) ++endPtr;
      if (endPtr - idx > 16 && heapOrArray.buffer && UTF8Decoder) {
        return UTF8Decoder.decode(heapOrArray.subarray(idx, endPtr));
      }
      var str2 = "";
      while (idx < endPtr) {
        var u0 = heapOrArray[idx++];
        if (!(u0 & 128)) {
          str2 += String.fromCharCode(u0);
          continue;
        }
        var u1 = heapOrArray[idx++] & 63;
        if ((u0 & 224) == 192) {
          str2 += String.fromCharCode((u0 & 31) << 6 | u1);
          continue;
        }
        var u2 = heapOrArray[idx++] & 63;
        if ((u0 & 240) == 224) {
          u0 = (u0 & 15) << 12 | u1 << 6 | u2;
        } else {
          if ((u0 & 248) != 240) warnOnce("Invalid UTF-8 leading byte " + ptrToString(u0) + " encountered when deserializing a UTF-8 string in wasm memory to a JS string!");
          u0 = (u0 & 7) << 18 | u1 << 12 | u2 << 6 | heapOrArray[idx++] & 63;
        }
        if (u0 < 65536) {
          str2 += String.fromCharCode(u0);
        } else {
          var ch = u0 - 65536;
          str2 += String.fromCharCode(55296 | ch >> 10, 56320 | ch & 1023);
        }
      }
      return str2;
    };
    var UTF8ToString = (ptr, maxBytesToRead) => {
      assert(typeof ptr == "number", `UTF8ToString expects a number (got ${typeof ptr})`);
      return ptr ? UTF8ArrayToString(HEAPU8, ptr, maxBytesToRead) : "";
    };
    var getExceptionMessageCommon = (ptr) => withStackSave(() => {
      var type_addr_addr = stackAlloc(4);
      var message_addr_addr = stackAlloc(4);
      ___get_exception_message(ptr, type_addr_addr, message_addr_addr);
      var type_addr = HEAPU32[type_addr_addr >> 2];
      var message_addr = HEAPU32[message_addr_addr >> 2];
      var type2 = UTF8ToString(type_addr);
      _free(type_addr);
      var message;
      if (message_addr) {
        message = UTF8ToString(message_addr);
        _free(message_addr);
      }
      return [type2, message];
    });
    var getExceptionMessage = (ptr) => getExceptionMessageCommon(ptr);
    Module2["getExceptionMessage"] = getExceptionMessage;
    function getValue(ptr, type2 = "i8") {
      if (type2.endsWith("*")) type2 = "*";
      switch (type2) {
        case "i1":
          return HEAP8[ptr >> 0];
        case "i8":
          return HEAP8[ptr >> 0];
        case "i16":
          return HEAP16[ptr >> 1];
        case "i32":
          return HEAP32[ptr >> 2];
        case "i64":
          abort("to do getValue(i64) use WASM_BIGINT");
        case "float":
          return HEAPF32[ptr >> 2];
        case "double":
          return HEAPF64[ptr >> 3];
        case "*":
          return HEAPU32[ptr >> 2];
        default:
          abort(`invalid type for getValue: ${type2}`);
      }
    }
    var noExitRuntime = Module2["noExitRuntime"] || true;
    var ptrToString = (ptr) => {
      assert(typeof ptr === "number");
      ptr >>>= 0;
      return "0x" + ptr.toString(16).padStart(8, "0");
    };
    function setValue(ptr, value, type2 = "i8") {
      if (type2.endsWith("*")) type2 = "*";
      switch (type2) {
        case "i1":
          HEAP8[ptr >> 0] = value;
          break;
        case "i8":
          HEAP8[ptr >> 0] = value;
          break;
        case "i16":
          HEAP16[ptr >> 1] = value;
          break;
        case "i32":
          HEAP32[ptr >> 2] = value;
          break;
        case "i64":
          abort("to do setValue(i64) use WASM_BIGINT");
        case "float":
          HEAPF32[ptr >> 2] = value;
          break;
        case "double":
          HEAPF64[ptr >> 3] = value;
          break;
        case "*":
          HEAPU32[ptr >> 2] = value;
          break;
        default:
          abort(`invalid type for setValue: ${type2}`);
      }
    }
    var warnOnce = (text) => {
      warnOnce.shown ||= {};
      if (!warnOnce.shown[text]) {
        warnOnce.shown[text] = 1;
        if (ENVIRONMENT_IS_NODE) text = "warning: " + text;
        err(text);
      }
    };
    var ___assert_fail = (condition, filename, line2, func) => {
      abort(`Assertion failed: ${UTF8ToString(condition)}, at: ` + [filename ? UTF8ToString(filename) : "unknown filename", line2, func ? UTF8ToString(func) : "unknown function"]);
    };
    var exceptionCaught = [];
    var uncaughtExceptionCount = 0;
    var ___cxa_begin_catch = (ptr) => {
      var info = new ExceptionInfo(ptr);
      if (!info.get_caught()) {
        info.set_caught(true);
        uncaughtExceptionCount--;
      }
      info.set_rethrown(false);
      exceptionCaught.push(info);
      ___cxa_increment_exception_refcount(info.excPtr);
      return info.get_exception_ptr();
    };
    var exceptionLast = 0;
    class ExceptionInfo {
      constructor(excPtr) {
        this.excPtr = excPtr;
        this.ptr = excPtr - 24;
      }
      set_type(type2) {
        HEAPU32[this.ptr + 4 >> 2] = type2;
      }
      get_type() {
        return HEAPU32[this.ptr + 4 >> 2];
      }
      set_destructor(destructor) {
        HEAPU32[this.ptr + 8 >> 2] = destructor;
      }
      get_destructor() {
        return HEAPU32[this.ptr + 8 >> 2];
      }
      set_caught(caught) {
        caught = caught ? 1 : 0;
        HEAP8[this.ptr + 12 >> 0] = caught;
      }
      get_caught() {
        return HEAP8[this.ptr + 12 >> 0] != 0;
      }
      set_rethrown(rethrown) {
        rethrown = rethrown ? 1 : 0;
        HEAP8[this.ptr + 13 >> 0] = rethrown;
      }
      get_rethrown() {
        return HEAP8[this.ptr + 13 >> 0] != 0;
      }
      init(type2, destructor) {
        this.set_adjusted_ptr(0);
        this.set_type(type2);
        this.set_destructor(destructor);
      }
      set_adjusted_ptr(adjustedPtr) {
        HEAPU32[this.ptr + 16 >> 2] = adjustedPtr;
      }
      get_adjusted_ptr() {
        return HEAPU32[this.ptr + 16 >> 2];
      }
      get_exception_ptr() {
        var isPointer = ___cxa_is_pointer_type(this.get_type());
        if (isPointer) {
          return HEAPU32[this.excPtr >> 2];
        }
        var adjusted = this.get_adjusted_ptr();
        if (adjusted !== 0) return adjusted;
        return this.excPtr;
      }
    }
    var ___resumeException = (ptr) => {
      if (!exceptionLast) {
        exceptionLast = new CppException(ptr);
      }
      throw exceptionLast;
    };
    var findMatchingCatch = (args) => {
      var thrown = exceptionLast?.excPtr;
      if (!thrown) {
        setTempRet0(0);
        return 0;
      }
      var info = new ExceptionInfo(thrown);
      info.set_adjusted_ptr(thrown);
      var thrownType = info.get_type();
      if (!thrownType) {
        setTempRet0(0);
        return thrown;
      }
      for (var arg in args) {
        var caughtType = args[arg];
        if (caughtType === 0 || caughtType === thrownType) {
          break;
        }
        var adjusted_ptr_addr = info.ptr + 16;
        if (___cxa_can_catch(caughtType, thrownType, adjusted_ptr_addr)) {
          setTempRet0(caughtType);
          return thrown;
        }
      }
      setTempRet0(thrownType);
      return thrown;
    };
    var ___cxa_find_matching_catch_2 = () => findMatchingCatch([]);
    var ___cxa_find_matching_catch_3 = (arg0) => findMatchingCatch([arg0]);
    var SYSCALLS = { varargs: void 0, get() {
      assert(SYSCALLS.varargs != void 0);
      var ret = HEAP32[+SYSCALLS.varargs >> 2];
      SYSCALLS.varargs += 4;
      return ret;
    }, getp() {
      return SYSCALLS.get();
    }, getStr(ptr) {
      var ret = UTF8ToString(ptr);
      return ret;
    } };
    function ___syscall_fcntl64(fd, cmd, varargs) {
      SYSCALLS.varargs = varargs;
      return 0;
    }
    function ___syscall_ioctl(fd, op, varargs) {
      SYSCALLS.varargs = varargs;
      return 0;
    }
    function ___syscall_openat(dirfd, path, flags, varargs) {
      SYSCALLS.varargs = varargs;
      abort("it should not be possible to operate on streams when !SYSCALLS_REQUIRE_FILESYSTEM");
    }
    var ___syscall_rmdir = (path) => {
      abort("it should not be possible to operate on streams when !SYSCALLS_REQUIRE_FILESYSTEM");
    };
    var ___syscall_unlinkat = (dirfd, path, flags) => {
      abort("it should not be possible to operate on streams when !SYSCALLS_REQUIRE_FILESYSTEM");
    };
    var convertI32PairToI53Checked = (lo, hi) => {
      assert(lo == lo >>> 0 || lo == (lo | 0));
      assert(hi === (hi | 0));
      return hi + 2097152 >>> 0 < 4194305 - !!lo ? (lo >>> 0) + hi * 4294967296 : NaN;
    };
    function __gmtime_js(time_low, time_high, tmPtr) {
      var time = convertI32PairToI53Checked(time_low, time_high);
      var date = new Date(time * 1e3);
      HEAP32[tmPtr >> 2] = date.getUTCSeconds();
      HEAP32[tmPtr + 4 >> 2] = date.getUTCMinutes();
      HEAP32[tmPtr + 8 >> 2] = date.getUTCHours();
      HEAP32[tmPtr + 12 >> 2] = date.getUTCDate();
      HEAP32[tmPtr + 16 >> 2] = date.getUTCMonth();
      HEAP32[tmPtr + 20 >> 2] = date.getUTCFullYear() - 1900;
      HEAP32[tmPtr + 24 >> 2] = date.getUTCDay();
      var start2 = Date.UTC(date.getUTCFullYear(), 0, 1, 0, 0, 0, 0);
      var yday = (date.getTime() - start2) / (1e3 * 60 * 60 * 24) | 0;
      HEAP32[tmPtr + 28 >> 2] = yday;
    }
    var lengthBytesUTF8 = (str2) => {
      var len = 0;
      for (var i = 0; i < str2.length; ++i) {
        var c = str2.charCodeAt(i);
        if (c <= 127) {
          len++;
        } else if (c <= 2047) {
          len += 2;
        } else if (c >= 55296 && c <= 57343) {
          len += 4;
          ++i;
        } else {
          len += 3;
        }
      }
      return len;
    };
    var stringToUTF8Array = (str2, heap, outIdx, maxBytesToWrite) => {
      assert(typeof str2 === "string", `stringToUTF8Array expects a string (got ${typeof str2})`);
      if (!(maxBytesToWrite > 0)) return 0;
      var startIdx = outIdx;
      var endIdx = outIdx + maxBytesToWrite - 1;
      for (var i = 0; i < str2.length; ++i) {
        var u = str2.charCodeAt(i);
        if (u >= 55296 && u <= 57343) {
          var u1 = str2.charCodeAt(++i);
          u = 65536 + ((u & 1023) << 10) | u1 & 1023;
        }
        if (u <= 127) {
          if (outIdx >= endIdx) break;
          heap[outIdx++] = u;
        } else if (u <= 2047) {
          if (outIdx + 1 >= endIdx) break;
          heap[outIdx++] = 192 | u >> 6;
          heap[outIdx++] = 128 | u & 63;
        } else if (u <= 65535) {
          if (outIdx + 2 >= endIdx) break;
          heap[outIdx++] = 224 | u >> 12;
          heap[outIdx++] = 128 | u >> 6 & 63;
          heap[outIdx++] = 128 | u & 63;
        } else {
          if (outIdx + 3 >= endIdx) break;
          if (u > 1114111) warnOnce("Invalid Unicode code point " + ptrToString(u) + " encountered when serializing a JS string to a UTF-8 string in wasm memory! (Valid unicode code points should be in range 0-0x10FFFF).");
          heap[outIdx++] = 240 | u >> 18;
          heap[outIdx++] = 128 | u >> 12 & 63;
          heap[outIdx++] = 128 | u >> 6 & 63;
          heap[outIdx++] = 128 | u & 63;
        }
      }
      heap[outIdx] = 0;
      return outIdx - startIdx;
    };
    var stringToUTF8 = (str2, outPtr, maxBytesToWrite) => {
      assert(typeof maxBytesToWrite == "number", "stringToUTF8(str, outPtr, maxBytesToWrite) is missing the third parameter that specifies the length of the output buffer!");
      return stringToUTF8Array(str2, HEAPU8, outPtr, maxBytesToWrite);
    };
    var stringToNewUTF8 = (str2) => {
      var size = lengthBytesUTF8(str2) + 1;
      var ret = _malloc(size);
      if (ret) stringToUTF8(str2, ret, size);
      return ret;
    };
    var __tzset_js = (timezone, daylight, tzname) => {
      var currentYear = (/* @__PURE__ */ new Date()).getFullYear();
      var winter = new Date(currentYear, 0, 1);
      var summer = new Date(currentYear, 6, 1);
      var winterOffset = winter.getTimezoneOffset();
      var summerOffset = summer.getTimezoneOffset();
      var stdTimezoneOffset = Math.max(winterOffset, summerOffset);
      HEAPU32[timezone >> 2] = stdTimezoneOffset * 60;
      HEAP32[daylight >> 2] = Number(winterOffset != summerOffset);
      function extractZone(date) {
        var match = date.toTimeString().match(/\(([A-Za-z ]+)\)$/);
        return match ? match[1] : "GMT";
      }
      var winterName = extractZone(winter);
      var summerName = extractZone(summer);
      var winterNamePtr = stringToNewUTF8(winterName);
      var summerNamePtr = stringToNewUTF8(summerName);
      if (summerOffset < winterOffset) {
        HEAPU32[tzname >> 2] = winterNamePtr;
        HEAPU32[tzname + 4 >> 2] = summerNamePtr;
      } else {
        HEAPU32[tzname >> 2] = summerNamePtr;
        HEAPU32[tzname + 4 >> 2] = winterNamePtr;
      }
    };
    var _abort = () => {
      abort("native code called abort()");
    };
    var _emscripten_date_now = () => Date.now();
    var _emscripten_memcpy_js = (dest, src, num2) => HEAPU8.copyWithin(dest, src, src + num2);
    var getHeapMax = () => 2147483648;
    var growMemory = (size) => {
      var b = wasmMemory.buffer;
      var pages2 = (size - b.byteLength + 65535) / 65536;
      try {
        wasmMemory.grow(pages2);
        updateMemoryViews();
        return 1;
      } catch (e) {
        err(`growMemory: Attempted to grow heap from ${b.byteLength} bytes to ${size} bytes, but got error: ${e}`);
      }
    };
    var _emscripten_resize_heap = (requestedSize) => {
      var oldSize = HEAPU8.length;
      requestedSize >>>= 0;
      assert(requestedSize > oldSize);
      var maxHeapSize = getHeapMax();
      if (requestedSize > maxHeapSize) {
        err(`Cannot enlarge memory, requested ${requestedSize} bytes, but the limit is ${maxHeapSize} bytes!`);
        return false;
      }
      var alignUp = (x, multiple) => x + (multiple - x % multiple) % multiple;
      for (var cutDown = 1; cutDown <= 4; cutDown *= 2) {
        var overGrownHeapSize = oldSize * (1 + 0.2 / cutDown);
        overGrownHeapSize = Math.min(overGrownHeapSize, requestedSize + 100663296);
        var newSize = Math.min(maxHeapSize, alignUp(Math.max(requestedSize, overGrownHeapSize), 65536));
        var replacement = growMemory(newSize);
        if (replacement) {
          return true;
        }
      }
      err(`Failed to grow the heap from ${oldSize} bytes to ${newSize} bytes, not enough memory!`);
      return false;
    };
    var _fd_close = (fd) => {
      abort("fd_close called without SYSCALLS_REQUIRE_FILESYSTEM");
    };
    var _fd_read = (fd, iov, iovcnt, pnum) => {
      abort("fd_read called without SYSCALLS_REQUIRE_FILESYSTEM");
    };
    function _fd_seek(fd, offset_low, offset_high, whence, newOffset) {
      var offset = convertI32PairToI53Checked(offset_low, offset_high);
      return 70;
    }
    var printCharBuffers = [null, [], []];
    var printChar = (stream, curr) => {
      var buffer = printCharBuffers[stream];
      assert(buffer);
      if (curr === 0 || curr === 10) {
        (stream === 1 ? out : err)(UTF8ArrayToString(buffer, 0));
        buffer.length = 0;
      } else {
        buffer.push(curr);
      }
    };
    var flush_NO_FILESYSTEM = () => {
      _fflush(0);
      if (printCharBuffers[1].length) printChar(1, 10);
      if (printCharBuffers[2].length) printChar(2, 10);
    };
    var _fd_write = (fd, iov, iovcnt, pnum) => {
      var num2 = 0;
      for (var i = 0; i < iovcnt; i++) {
        var ptr = HEAPU32[iov >> 2];
        var len = HEAPU32[iov + 4 >> 2];
        iov += 8;
        for (var j = 0; j < len; j++) {
          printChar(fd, HEAPU8[ptr + j]);
        }
        num2 += len;
      }
      HEAPU32[pnum >> 2] = num2;
      return 0;
    };
    var wasmTableMirror = [];
    var wasmTable;
    var getWasmTableEntry = (funcPtr) => {
      var func = wasmTableMirror[funcPtr];
      if (!func) {
        if (funcPtr >= wasmTableMirror.length) wasmTableMirror.length = funcPtr + 1;
        wasmTableMirror[funcPtr] = func = wasmTable.get(funcPtr);
      }
      assert(wasmTable.get(funcPtr) == func, "JavaScript-side Wasm function table mirror is out of date!");
      return func;
    };
    var getCFunc = (ident) => {
      var func = Module2["_" + ident];
      assert(func, "Cannot call unknown function " + ident + ", make sure it is exported");
      return func;
    };
    var writeArrayToMemory = (array, buffer) => {
      assert(array.length >= 0, "writeArrayToMemory array must have a length (should be an array or typed array)");
      HEAP8.set(array, buffer);
    };
    var stringToUTF8OnStack = (str2) => {
      var size = lengthBytesUTF8(str2) + 1;
      var ret = stackAlloc(size);
      stringToUTF8(str2, ret, size);
      return ret;
    };
    var ccall = (ident, returnType, argTypes, args, opts) => {
      var toC = { "string": (str2) => {
        var ret2 = 0;
        if (str2 !== null && str2 !== void 0 && str2 !== 0) {
          ret2 = stringToUTF8OnStack(str2);
        }
        return ret2;
      }, "array": (arr) => {
        var ret2 = stackAlloc(arr.length);
        writeArrayToMemory(arr, ret2);
        return ret2;
      } };
      function convertReturnValue(ret2) {
        if (returnType === "string") {
          return UTF8ToString(ret2);
        }
        if (returnType === "boolean") return Boolean(ret2);
        return ret2;
      }
      var func = getCFunc(ident);
      var cArgs = [];
      var stack = 0;
      assert(returnType !== "array", 'Return type should not be "array".');
      if (args) {
        for (var i = 0; i < args.length; i++) {
          var converter = toC[argTypes[i]];
          if (converter) {
            if (stack === 0) stack = stackSave();
            cArgs[i] = converter(args[i]);
          } else {
            cArgs[i] = args[i];
          }
        }
      }
      var ret = func.apply(null, cArgs);
      function onDone(ret2) {
        if (stack !== 0) stackRestore(stack);
        return convertReturnValue(ret2);
      }
      ret = onDone(ret);
      return ret;
    };
    var cwrap = (ident, returnType, argTypes, opts) => function() {
      return ccall(ident, returnType, argTypes, arguments, opts);
    };
    function checkIncomingModuleAPI() {
      ignoredModuleProp("fetchSettings");
    }
    var wasmImports = { __assert_fail: ___assert_fail, __cxa_begin_catch: ___cxa_begin_catch, __cxa_find_matching_catch_2: ___cxa_find_matching_catch_2, __cxa_find_matching_catch_3: ___cxa_find_matching_catch_3, __resumeException: ___resumeException, __syscall_fcntl64: ___syscall_fcntl64, __syscall_ioctl: ___syscall_ioctl, __syscall_openat: ___syscall_openat, __syscall_rmdir: ___syscall_rmdir, __syscall_unlinkat: ___syscall_unlinkat, _gmtime_js: __gmtime_js, _tzset_js: __tzset_js, abort: _abort, emscripten_date_now: _emscripten_date_now, emscripten_memcpy_js: _emscripten_memcpy_js, emscripten_resize_heap: _emscripten_resize_heap, fd_close: _fd_close, fd_read: _fd_read, fd_seek: _fd_seek, fd_write: _fd_write, invoke_ii, invoke_iii, invoke_v, invoke_vi, invoke_vii, invoke_viii, invoke_viiii };
    var wasmExports = createWasm();
    var ___wasm_call_ctors = createExportWrapper("__wasm_call_ctors");
    var _cmsGetColorSpace = Module2["_cmsGetColorSpace"] = createExportWrapper("cmsGetColorSpace");
    var _cmsXYZ2xyY = Module2["_cmsXYZ2xyY"] = createExportWrapper("cmsXYZ2xyY");
    var _cmsCloseProfile = Module2["_cmsCloseProfile"] = createExportWrapper("cmsCloseProfile");
    var _cmsDeleteTransform = Module2["_cmsDeleteTransform"] = createExportWrapper("cmsDeleteTransform");
    var _cmsDoTransform = Module2["_cmsDoTransform"] = createExportWrapper("cmsDoTransform");
    var _malloc = Module2["_malloc"] = createExportWrapper("malloc");
    var _free = Module2["_free"] = createExportWrapper("free");
    var _cmsFormatterForColorspaceOfProfile = Module2["_cmsFormatterForColorspaceOfProfile"] = createExportWrapper("cmsFormatterForColorspaceOfProfile");
    var _cmsGetHeaderRenderingIntent = Module2["_cmsGetHeaderRenderingIntent"] = createExportWrapper("cmsGetHeaderRenderingIntent");
    var _cmsOpenProfileFromMem = Module2["_cmsOpenProfileFromMem"] = createExportWrapper("cmsOpenProfileFromMem");
    var _cmsReadTag = Module2["_cmsReadTag"] = createExportWrapper("cmsReadTag");
    var _cmsGetProfileInfoASCII = Module2["_cmsGetProfileInfoASCII"] = createExportWrapper("cmsGetProfileInfoASCII");
    var _cmsCreateTransform = Module2["_cmsCreateTransform"] = createExportWrapper("cmsCreateTransform");
    var _cmsCreateXYZProfile = Module2["_cmsCreateXYZProfile"] = createExportWrapper("cmsCreateXYZProfile");
    var _cmsCreateLab4Profile = Module2["_cmsCreateLab4Profile"] = createExportWrapper("cmsCreateLab4Profile");
    var _cmsCreate_sRGBProfile = Module2["_cmsCreate_sRGBProfile"] = createExportWrapper("cmsCreate_sRGBProfile");
    var _cmsCreateProofingTransform = Module2["_cmsCreateProofingTransform"] = createExportWrapper("cmsCreateProofingTransform");
    var _cmsGetTransformInputFormat = Module2["_cmsGetTransformInputFormat"] = createExportWrapper("cmsGetTransformInputFormat");
    var _cmsGetTransformOutputFormat = Module2["_cmsGetTransformOutputFormat"] = createExportWrapper("cmsGetTransformOutputFormat");
    var _fflush = createExportWrapper("fflush");
    var _setThrew = createExportWrapper("setThrew");
    var setTempRet0 = createExportWrapper("setTempRet0");
    var _emscripten_stack_init = () => (_emscripten_stack_init = wasmExports["emscripten_stack_init"])();
    var _emscripten_stack_get_free = () => (_emscripten_stack_get_free = wasmExports["emscripten_stack_get_free"])();
    var _emscripten_stack_get_base = () => (_emscripten_stack_get_base = wasmExports["emscripten_stack_get_base"])();
    var _emscripten_stack_get_end = () => (_emscripten_stack_get_end = wasmExports["emscripten_stack_get_end"])();
    var stackSave = createExportWrapper("stackSave");
    var stackRestore = createExportWrapper("stackRestore");
    var stackAlloc = createExportWrapper("stackAlloc");
    var _emscripten_stack_get_current = () => (_emscripten_stack_get_current = wasmExports["emscripten_stack_get_current"])();
    var ___cxa_free_exception = createExportWrapper("__cxa_free_exception");
    var ___cxa_increment_exception_refcount = createExportWrapper("__cxa_increment_exception_refcount");
    var ___cxa_decrement_exception_refcount = createExportWrapper("__cxa_decrement_exception_refcount");
    var ___get_exception_message = createExportWrapper("__get_exception_message");
    var ___cxa_can_catch = createExportWrapper("__cxa_can_catch");
    var ___cxa_is_pointer_type = createExportWrapper("__cxa_is_pointer_type");
    var dynCall_jiji = Module2["dynCall_jiji"] = createExportWrapper("dynCall_jiji");
    function invoke_ii(index, a1) {
      var sp = stackSave();
      try {
        return getWasmTableEntry(index)(a1);
      } catch (e) {
        stackRestore(sp);
        if (!(e instanceof EmscriptenEH)) throw e;
        _setThrew(1, 0);
      }
    }
    function invoke_v(index) {
      var sp = stackSave();
      try {
        getWasmTableEntry(index)();
      } catch (e) {
        stackRestore(sp);
        if (!(e instanceof EmscriptenEH)) throw e;
        _setThrew(1, 0);
      }
    }
    function invoke_vii(index, a1, a2) {
      var sp = stackSave();
      try {
        getWasmTableEntry(index)(a1, a2);
      } catch (e) {
        stackRestore(sp);
        if (!(e instanceof EmscriptenEH)) throw e;
        _setThrew(1, 0);
      }
    }
    function invoke_vi(index, a1) {
      var sp = stackSave();
      try {
        getWasmTableEntry(index)(a1);
      } catch (e) {
        stackRestore(sp);
        if (!(e instanceof EmscriptenEH)) throw e;
        _setThrew(1, 0);
      }
    }
    function invoke_viiii(index, a1, a2, a3, a4) {
      var sp = stackSave();
      try {
        getWasmTableEntry(index)(a1, a2, a3, a4);
      } catch (e) {
        stackRestore(sp);
        if (!(e instanceof EmscriptenEH)) throw e;
        _setThrew(1, 0);
      }
    }
    function invoke_iii(index, a1, a2) {
      var sp = stackSave();
      try {
        return getWasmTableEntry(index)(a1, a2);
      } catch (e) {
        stackRestore(sp);
        if (!(e instanceof EmscriptenEH)) throw e;
        _setThrew(1, 0);
      }
    }
    function invoke_viii(index, a1, a2, a3) {
      var sp = stackSave();
      try {
        getWasmTableEntry(index)(a1, a2, a3);
      } catch (e) {
        stackRestore(sp);
        if (!(e instanceof EmscriptenEH)) throw e;
        _setThrew(1, 0);
      }
    }
    Module2["ccall"] = ccall;
    Module2["cwrap"] = cwrap;
    var missingLibrarySymbols = ["writeI53ToI64", "writeI53ToI64Clamped", "writeI53ToI64Signaling", "writeI53ToU64Clamped", "writeI53ToU64Signaling", "readI53FromI64", "readI53FromU64", "convertI32PairToI53", "convertU32PairToI53", "zeroMemory", "exitJS", "isLeapYear", "ydayFromDate", "arraySum", "addDays", "inetPton4", "inetNtop4", "inetPton6", "inetNtop6", "readSockaddr", "writeSockaddr", "initRandomFill", "randomFill", "getCallstack", "emscriptenLog", "convertPCtoSourceLocation", "readEmAsmArgs", "jstoi_q", "getExecutableName", "listenOnce", "autoResumeAudioContext", "dynCallLegacy", "getDynCaller", "dynCall", "handleException", "keepRuntimeAlive", "runtimeKeepalivePush", "runtimeKeepalivePop", "callUserCallback", "maybeExit", "asmjsMangle", "asyncLoad", "alignMemory", "mmapAlloc", "HandleAllocator", "getNativeTypeSize", "STACK_SIZE", "STACK_ALIGN", "POINTER_SIZE", "ASSERTIONS", "uleb128Encode", "sigToWasmTypes", "generateFuncType", "convertJsFunctionToWasm", "getEmptyTableSlot", "updateTableMap", "getFunctionAddress", "addFunction", "removeFunction", "reallyNegative", "unSign", "strLen", "reSign", "formatString", "intArrayFromString", "intArrayToString", "AsciiToString", "stringToAscii", "UTF16ToString", "stringToUTF16", "lengthBytesUTF16", "UTF32ToString", "stringToUTF32", "lengthBytesUTF32", "registerKeyEventCallback", "maybeCStringToJsString", "findEventTarget", "getBoundingClientRect", "fillMouseEventData", "registerMouseEventCallback", "registerWheelEventCallback", "registerUiEventCallback", "registerFocusEventCallback", "fillDeviceOrientationEventData", "registerDeviceOrientationEventCallback", "fillDeviceMotionEventData", "registerDeviceMotionEventCallback", "screenOrientation", "fillOrientationChangeEventData", "registerOrientationChangeEventCallback", "fillFullscreenChangeEventData", "registerFullscreenChangeEventCallback", "JSEvents_requestFullscreen", "JSEvents_resizeCanvasForFullscreen", "registerRestoreOldStyle", "hideEverythingExceptGivenElement", "restoreHiddenElements", "setLetterbox", "softFullscreenResizeWebGLRenderTarget", "doRequestFullscreen", "fillPointerlockChangeEventData", "registerPointerlockChangeEventCallback", "registerPointerlockErrorEventCallback", "requestPointerLock", "fillVisibilityChangeEventData", "registerVisibilityChangeEventCallback", "registerTouchEventCallback", "fillGamepadEventData", "registerGamepadEventCallback", "registerBeforeUnloadEventCallback", "fillBatteryEventData", "battery", "registerBatteryEventCallback", "setCanvasElementSize", "getCanvasElementSize", "demangle", "jsStackTrace", "stackTrace", "getEnvStrings", "checkWasiClock", "wasiRightsToMuslOFlags", "wasiOFlagsToMuslOFlags", "createDyncallWrapper", "safeSetTimeout", "setImmediateWrapped", "clearImmediateWrapped", "polyfillSetImmediate", "getPromise", "makePromise", "idsToPromises", "makePromiseCallback", "Browser_asyncPrepareDataCounter", "setMainLoop", "getSocketFromFD", "getSocketAddress", "heapObjectForWebGLType", "heapAccessShiftForWebGLHeap", "webgl_enable_ANGLE_instanced_arrays", "webgl_enable_OES_vertex_array_object", "webgl_enable_WEBGL_draw_buffers", "webgl_enable_WEBGL_multi_draw", "emscriptenWebGLGet", "computeUnpackAlignedImageSize", "colorChannelsInGlTextureFormat", "emscriptenWebGLGetTexPixelData", "__glGenObject", "emscriptenWebGLGetUniform", "webglGetUniformLocation", "webglPrepareUniformLocationsBeforeFirstUse", "webglGetLeftBracePos", "emscriptenWebGLGetVertexAttrib", "__glGetActiveAttribOrUniform", "writeGLArray", "registerWebGlEventCallback", "runAndAbortIfError", "SDL_unicode", "SDL_ttfContext", "SDL_audio", "ALLOC_NORMAL", "ALLOC_STACK", "allocate", "writeStringToMemory", "writeAsciiToMemory", "setErrNo"];
    missingLibrarySymbols.forEach(missingLibrarySymbol);
    var unexportedSymbols = ["run", "addOnPreRun", "addOnInit", "addOnPreMain", "addOnExit", "addOnPostRun", "addRunDependency", "removeRunDependency", "FS_createFolder", "FS_createPath", "FS_createLazyFile", "FS_createLink", "FS_createDevice", "FS_readFile", "out", "err", "callMain", "abort", "wasmMemory", "wasmExports", "stackAlloc", "stackSave", "stackRestore", "getTempRet0", "setTempRet0", "writeStackCookie", "checkStackCookie", "convertI32PairToI53Checked", "ptrToString", "getHeapMax", "growMemory", "ENV", "MONTH_DAYS_REGULAR", "MONTH_DAYS_LEAP", "MONTH_DAYS_REGULAR_CUMULATIVE", "MONTH_DAYS_LEAP_CUMULATIVE", "ERRNO_CODES", "ERRNO_MESSAGES", "DNS", "Protocols", "Sockets", "timers", "warnOnce", "UNWIND_CACHE", "readEmAsmArgsArray", "jstoi_s", "wasmTable", "noExitRuntime", "getCFunc", "freeTableIndexes", "functionsInTableMap", "setValue", "getValue", "PATH", "PATH_FS", "UTF8Decoder", "UTF8ArrayToString", "UTF8ToString", "stringToUTF8Array", "stringToUTF8", "lengthBytesUTF8", "UTF16Decoder", "stringToNewUTF8", "stringToUTF8OnStack", "writeArrayToMemory", "JSEvents", "specialHTMLTargets", "findCanvasEventTarget", "currentFullscreenStrategy", "restoreOldWindowedStyle", "ExitStatus", "flush_NO_FILESYSTEM", "promiseMap", "uncaughtExceptionCount", "exceptionLast", "exceptionCaught", "ExceptionInfo", "findMatchingCatch", "getExceptionMessageCommon", "incrementExceptionRefcount", "decrementExceptionRefcount", "getExceptionMessage", "Browser", "wget", "SYSCALLS", "tempFixedLengthArray", "miniTempWebGLFloatBuffers", "miniTempWebGLIntBuffers", "GL", "emscripten_webgl_power_preferences", "AL", "GLUT", "EGL", "GLEW", "IDBStore", "SDL", "SDL_gfx", "allocateUTF8", "allocateUTF8OnStack"];
    unexportedSymbols.forEach(unexportedRuntimeSymbol);
    var calledRun;
    dependenciesFulfilled = function runCaller() {
      if (!calledRun) run();
      if (!calledRun) dependenciesFulfilled = runCaller;
    };
    function stackCheckInit() {
      _emscripten_stack_init();
      writeStackCookie();
    }
    function run() {
      if (runDependencies > 0) {
        return;
      }
      stackCheckInit();
      preRun();
      if (runDependencies > 0) {
        return;
      }
      function doRun() {
        if (calledRun) return;
        calledRun = true;
        Module2["calledRun"] = true;
        if (ABORT) return;
        initRuntime();
        readyPromiseResolve(Module2);
        if (Module2["onRuntimeInitialized"]) Module2["onRuntimeInitialized"]();
        assert(!Module2["_main"], 'compiled without a main, but one is present. if you added it from JS, use Module["onRuntimeInitialized"]');
        postRun();
      }
      if (Module2["setStatus"]) {
        Module2["setStatus"]("Running...");
        setTimeout(function() {
          setTimeout(function() {
            Module2["setStatus"]("");
          }, 1);
          doRun();
        }, 1);
      } else {
        doRun();
      }
      checkStackCookie();
    }
    if (Module2["preInit"]) {
      if (typeof Module2["preInit"] == "function") Module2["preInit"] = [Module2["preInit"]];
      while (Module2["preInit"].length > 0) {
        Module2["preInit"].pop()();
      }
    }
    run();
    Module2.cmsOpenProfileFromMem = cwrap("cmsOpenProfileFromMem", "number", ["array", "number"]);
    Module2.cmsCloseProfile = cwrap("cmsCloseProfile", void 0, ["number"]);
    Module2.cmsCreate_sRGBProfile = cwrap("cmsCreate_sRGBProfile", "number", []);
    Module2.cmsCreateXYZProfile = cwrap("cmsCreateXYZProfile", "number", [], []);
    Module2.cmsGetHeaderRenderingIntent = cwrap("cmsGetHeaderRenderingIntent", "number", ["number"]);
    Module2.cmsCreateLab4Profile = cmsCreateLab4Profile;
    function cmsCreateLab4Profile(wpArr) {
      var whitePoint = 0;
      if (wpArr) {
        whitePoint = _malloc(8 * 3);
        for (var i = 0; i < 3; i++) {
          setValue(whitePoint + i * 8, wpArr[i], "double");
        }
      }
      var prof = ccall("cmsCreateLab4Profile", "number", ["number"], [whitePoint]);
      if (whitePoint) {
        _free(whitePoint);
      }
      return prof;
    }
    Module2.cmsGetProfileInfoASCII = cmsGetProfileInfoASCII;
    function cmsGetProfileInfoASCII(hProfile, info, languageCode, countryCode) {
      var len = ccall("cmsGetProfileInfoASCII", "number", ["number", "number", "string", "string", "number", "number"], [hProfile, info, languageCode, countryCode, 0, 0]);
      var ptr = _malloc(len);
      var len = ccall("cmsGetProfileInfoASCII", "number", ["number", "number", "string", "string", "number", "number"], [hProfile, info, languageCode, countryCode, ptr, len]);
      var text = UTF8ToString(ptr, len);
      _free(ptr);
      return text;
    }
    Module2.cmsGetColorSpace = cwrap("cmsGetColorSpace", "number", ["number"]);
    Module2.cmsGetColorSpaceASCII = (profile2) => {
      const table2 = { 1482250784: "XYZ", 1281450528: "Lab", 1282766368: "Luv", 1497588338: "YCbr", 1501067552: "Yxy", 1380401696: "RGB", 1196573017: "GRAY", 1213421088: "HSV", 1212961568: "HLS", 1129142603: "CMYK", 1129142560: "CMY" };
      const ret = Module2.cmsGetColorSpace(profile2);
      return table2[ret] || null;
    };
    Module2.cmsFormatterForColorspaceOfProfile = cmsFormatterForColorspaceOfProfile;
    function cmsFormatterForColorspaceOfProfile(hProfile, nBytes, isFloat) {
      return ccall("cmsFormatterForColorspaceOfProfile", "number", ["number", "number", "number"], [hProfile, nBytes, isFloat]);
    }
    Module2.cmsCreateTransform = cmsCreateTransform;
    function cmsCreateTransform(hInput, inputFormat, hOutput, outputFormat, intent, flags) {
      return ccall("cmsCreateTransform", "number", ["number", "number", "number", "number", "number", "number"], [hInput, inputFormat, hOutput, outputFormat, intent, flags]);
    }
    Module2.cmsCreateProofingTransform = cmsCreateProofingTransform;
    function cmsCreateProofingTransform(hInput, inputFormat, hOutput, outputFormat, proofing, intent, proofingIntent, flags) {
      return ccall("cmsCreateProofingTransform", "number", ["number", "number", "number", "number", "number", "number", "number", "number"], [hInput, inputFormat, hOutput, outputFormat, proofing, intent, proofingIntent, flags]);
    }
    Module2.cmsDeleteTransform = cmsDeleteTransform;
    function cmsDeleteTransform(transform) {
      if (!transform) {
        throw new Error("cmsDeleteTransform expects a non-false transform parameter");
      }
      ccall("cmsDeleteTransform", void 0, ["number"], [transform]);
    }
    Module2.cmsGetTransformInputFormat = cmsGetTransformInputFormat;
    function cmsGetTransformInputFormat(transform) {
      return ccall("cmsGetTransformInputFormat", "number", ["number"], [transform]);
    }
    Module2.cmsGetTransformOutputFormat = cmsGetTransformOutputFormat;
    function cmsGetTransformOutputFormat(transform) {
      return ccall("cmsGetTransformOutputFormat", "number", ["number"], [transform]);
    }
    function getArrayType(bytes, float) {
      if (float) {
        if (bytes == 8) throw new Error("Float64Array not supported by LittleCMS");
        if (bytes == 2) throw new Error("Float16Array not supported by LittleCMS");
        return Float32Array;
      }
      if (bytes === 4) throw new Error("Uint32Array not supported by LittleCMS");
      if (bytes === 2) return Uint16Array;
      return Uint8Array;
    }
    Module2.cmsDoTransform = cmsDoTransform;
    function cmsDoTransform(transform, inputArr, size) {
      var inputFormat = cmsGetTransformInputFormat(transform);
      var outputFormat = cmsGetTransformOutputFormat(transform);
      var inputIsFloat = Boolean(T_FLOAT(inputFormat));
      var outputIsFloat = Boolean(T_FLOAT(outputFormat));
      var inputChannels = T_CHANNELS(inputFormat) + T_EXTRA(inputFormat);
      var outputChannels = T_CHANNELS(outputFormat) + T_EXTRA(inputFormat);
      var inputBytes = T_BYTES(inputFormat);
      var outputBytes = T_BYTES(outputFormat);
      inputBytes = inputBytes < 1 ? 4 : inputBytes;
      outputBytes = outputBytes < 1 ? 4 : outputBytes;
      var inputLength = inputChannels * size;
      var inputBuffer = _malloc(inputLength * inputBytes);
      var dataOnHeap;
      const InputType = getArrayType(inputBytes, inputIsFloat);
      const OutputType = getArrayType(outputBytes, outputIsFloat);
      dataOnHeap = new InputType(Module2.HEAPU8.buffer, inputBuffer, inputLength);
      dataOnHeap.set(inputArr);
      var outputLength = outputChannels * size;
      var outputBuffer = _malloc(outputLength * outputBytes);
      ccall("cmsDoTransform", void 0, ["number", "number", "number", "number"], [transform, inputBuffer, outputBuffer, size]);
      var outputArr = new OutputType(Module2.HEAPU8.buffer, outputBuffer, outputLength).slice();
      _free(inputBuffer);
      _free(outputBuffer);
      return outputArr;
    }
    Module2.cmsReadTag = cmsReadTag;
    function cmsReadTag(hProfile, sig) {
      var ptr = ccall("cmsReadTag", void 0, ["number", "number"], [hProfile, sig]);
      return ptr;
    }
    Module2.cmsReadTag_XYZ = cmsReadTag_XYZ;
    function cmsReadTag_XYZ(hProfile, sig) {
      var ptr = cmsReadTag(hProfile, sig);
      if (!ptr) {
        return null;
      }
      var xyz = new Float64Array(3);
      xyz[0] = getValue(ptr, "double");
      xyz[1] = getValue(ptr + 8, "double");
      xyz[2] = getValue(ptr + 16, "double");
      return xyz;
    }
    Module2.cmsXYZ2xyY = cmsXYZ2xyY;
    function cmsXYZ2xyY(xyz) {
      var srcPtr = _malloc(8 * 3);
      var dstPtr = _malloc(8 * 3);
      setValue(srcPtr, xyz[0], "double");
      setValue(srcPtr + 8, xyz[1], "double");
      setValue(srcPtr + 16, xyz[2], "double");
      ccall("cmsXYZ2xyY", void 0, ["number", "number"], [dstPtr, srcPtr]);
      var xyY = new Float64Array(3);
      xyY[0] = getValue(dstPtr, "double");
      xyY[1] = getValue(dstPtr + 8, "double");
      xyY[2] = getValue(dstPtr + 16, "double");
      _free(srcPtr);
      _free(dstPtr);
      return xyY;
    }
    return moduleArg.ready;
  });
})();

// src/color.js
var M = null;
var srgb = 0;
var base = null;
var open_ = /* @__PURE__ */ new Map();
function profile(bytes, name, intent = 1) {
  const key2 = name + intent;
  if (open_.has(key2)) return open_.get(key2);
  const h = M.cmsOpenProfileFromMem(bytes, bytes.length);
  if (!h || new TextDecoder("latin1").decode(bytes.subarray(16, 20)) !== "CMYK") throw new Error("cmyk");
  const f2 = cmsFLAGS_BLACKPOINTCOMPENSATION, a = M.cmsCreateTransform(srgb, TYPE_RGB_8, h, TYPE_CMYK_8, intent, f2), b = M.cmsCreateTransform(h, TYPE_CMYK_8, srgb, TYPE_RGB_8, 1, f2);
  if (!a || !b) throw new Error("cmyk");
  const go = (t, n, m) => (u) => {
    const px = u.length / n, out = new Uint8Array(px * m), S5 = 1 << 18;
    for (let i = 0; i < px; i += S5) out.set(M.cmsDoTransform(t, u.subarray(i * n, Math.min(px, i + S5) * n), Math.min(S5, px - i)), i * m);
    return out;
  };
  const r = { bytes, name, toCmyk: go(a, 3, 4), toRgb: go(b, 4, 3) };
  open_.set(key2, r);
  return r;
}
async function initColor() {
  if (base) return base;
  M = await instantiate({ locateFile: (f2) => new URL(f2, import.meta.url).href });
  srgb = M.cmsCreate_sRGBProfile();
  base = new Uint8Array(await (await fetch(new URL("FOGRA39L_coated.icc", import.meta.url))).arrayBuffer());
  return base;
}
var FOGRA = "FOGRA39 (coated)";
var SEEN = /* @__PURE__ */ new Map();
function seen([c, m, y, k]) {
  if (k >= 100 && !c && !m && !y) return [0, 0, 0];
  if (!base) return null;
  const key2 = `${c},${m},${y},${k}`;
  let r = SEEN.get(key2);
  if (!r) {
    r = [...profile(base, FOGRA).toRgb(Uint8Array.of(c * 2.55, m * 2.55, y * 2.55, k * 2.55))];
    SEEN.set(key2, r);
  }
  return r;
}
var db = () => new Promise((ok, no) => {
  const q = indexedDB.open("ladle-print", 1);
  q.onupgradeneeded = () => q.result.createObjectStore("icc");
  q.onsuccess = () => ok(q.result);
  q.onerror = () => no(q.error);
});
var tx = async (mode, f2) => {
  const d = await db();
  return new Promise((ok, no) => {
    const q = f2(d.transaction("icc", mode).objectStore("icc"));
    q.onsuccess = () => ok(q.result);
    q.onerror = () => no(q.error);
  });
};
var profileNames = () => tx("readonly", (s) => s.getAllKeys()).catch(() => []);
async function getProfile(name, intent) {
  await initColor();
  if (!name || name === FOGRA) return profile(base, FOGRA, intent);
  const b = await tx("readonly", (s) => s.get(name));
  return profile(b || base, b ? name : FOGRA, intent);
}
async function addProfile(file2) {
  await initColor();
  const b = new Uint8Array(await file2.arrayBuffer()), v = new DataView(b.buffer);
  let name = file2.name.replace(/\.ic[cm]$/i, "");
  try {
    for (let i = 0; i < v.getUint32(128); i++) if (v.getUint32(132 + i * 12) === 1684370275) {
      const o = v.getUint32(136 + i * 12);
      if (v.getUint32(o) === 1684370275) name = new TextDecoder("latin1").decode(b.subarray(o + 12, o + 11 + v.getUint32(o + 8))) || name;
      else if (v.getUint32(o) === 1835824483) {
        const l = v.getUint32(o + 20), p = o + v.getUint32(o + 24);
        name = new TextDecoder("utf-16be").decode(b.subarray(p, p + l)).replace(/\0/g, "") || name;
      }
    }
  } catch {
  }
  profile(b, name);
  await tx("readwrite", (s) => s.put(b, name));
  return name;
}

// src/paint.js
var css = ([c, m, y, k], a = 1) => {
  const q = seen([c, m, y, k]);
  if (q) return `rgba(${q},${a})`;
  const f2 = (v) => Math.round(255 * (1 - v / 100) * (1 - k / 100));
  return `rgba(${f2(c)},${f2(m)},${f2(y)},${a})`;
};
var DONE = /* @__PURE__ */ new Map();
var boxesOf = (it, y) => {
  const [t, l, b0, r] = insets(it);
  return columns({ x: l, y: 0, w: Math.max(1, it.w - l - r), h: 0 }, it.cols, it.gap).map(([a, b]) => ({ it, x: a, y: t, w: Math.max(1, b - a), h: it.h - t - b0, y0: y + t }));
};
function lay(d, sid, L8, label) {
  const s = d.stories[sid], ids = new Set(L8.map((i) => i.id)), O = obstacles(d, ids), k0 = sid + (label === null ? "" : "@" + label), side = /* @__PURE__ */ new Set();
  if (d.facing) d.pages.forEach((p, i) => {
    if (i % 2) {
      for (const q of p.items) if (ids.has(q.id)) side.add(q.id);
    }
  });
  const env = JSON.stringify([L8.map((i) => [i.id, i.w, i.h, i.y, i.cols, i.gap, i.inset, i.va, side.has(i.id)]), d.styles, d.grid, O, VER]), old = DONE.get(k0), same2 = old?.env === env;
  const B2 = same2 ? old.boxes : L8.flatMap((it) => boxesOf(it, it.y)).map((b) => ({ ...b, left: side.has(b.it.id), ...O?.[b.it.id] ? { out: O[b.it.id].map(([x0, y0, x1, y1]) => [x0 - b.it.x - b.x, y0 - b.it.y - b.y, x1 - b.it.x - b.x, y1 - b.it.y - b.y]) } : {} }));
  const res = flow(d, s, B2, d.grid, label ?? "", same2 ? old.res : null);
  if (same2 && res === old.res) return old;
  const frames = new Map(L8.map((i) => [i.id, { lines: [], over: false }])), last = [];
  if (B2.some((b) => b.it.va && b.it.va !== "top")) for (const l of res.lines) last[l.box] = l;
  const shift = B2.map((b, i) => b.it.va === "top" || !b.it.va || !last[i] ? 0 : Math.max(0, b.h - last[i].y - last[i].desc) * (b.it.va === "bottom" ? 1 : 0.5));
  for (const l of res.lines) {
    const b = B2[l.box];
    l.ox = b.x;
    l.oy = b.y + shift[l.box];
    l.frame = b.it.id;
    frames.get(b.it.id).lines.push(l);
  }
  if (res.over >= 0 && L8.length) frames.get(L8.at(-1).id).over = true;
  const r = { env, res, frames, boxes: B2 };
  if (DONE.size > 3e3) DONE.clear();
  DONE.set(k0, r);
  return r;
}
var VER = 0;
var fontsChanged = () => {
  VER++;
};
function textOf(d, it, label, all3) {
  const s = d.stories[it.story];
  if (!s) return null;
  const own3 = VARS.test(s.text);
  if (own3 && /[\uE01A\uE01B]/.test(s.text)) label = `${label}${d.title || P.doc.name || ""}${s.text.includes(CHAPTER) ? chapterAt(d, label, all3) : ""}`;
  const k = all3.still && `${it.story} ${own3 ? label : ""}`, old = k && all3.still.get(k);
  if (old) return old;
  const r = lay(d, it.story, s.frames.map((f2) => f2 === it.id ? it : all3.get(f2)).filter(Boolean), own3 ? label : null);
  if (k) all3.still.set(k, r);
  return r;
}
function chapters(d, all3) {
  const had = all3.still?.get("chapters");
  if (had) return had;
  const H = new Set(d.styles.para.filter((s) => s.head).map((s) => s.id)), at3 = [], used = /* @__PURE__ */ new Set(), page = /* @__PURE__ */ new Map();
  d.pages.forEach((p, i) => {
    for (const q of p.items) {
      page.set(q.id, i);
      if (q.type !== "text") used.add(i);
    }
  });
  for (const [k, s] of Object.entries(d.stories)) {
    const f2 = page.has(s.frames[0]) && all3.get(s.frames[0]);
    if (!f2 || /[\uE01A]/.test(s.text)) continue;
    const r2 = textOf(d, f2, "", all3);
    for (const [id, q] of r2.frames) if (q.lines.some((l) => l.b > l.a)) used.add(page.get(id));
    if (!s.paras.some((p) => H.has(p.ps))) continue;
    let pi = -1;
    for (const l of r2.res.lines) {
      if (l.pi === pi) continue;
      pi = l.pi;
      if (H.has(s.paras[pi]?.ps) && l.text.trim()) at3.push([page.get(l.frame), l.text.replace(/[\u2028\uE018-\uE01B]/g, " ").trim()]);
    }
    void k;
  }
  at3.sort((a, b) => a[0] - b[0]);
  const r = { at: at3, used };
  all3.still?.set("chapters", r);
  return r;
}
var pageNo = (d, label) => /^-?\d+$/.test(label) ? +label - (d.start ?? 1) : -1;
function chapterAt(d, label, all3) {
  const i = pageNo(d, label);
  if (i < 0) return "";
  let n = "";
  for (const [p, t] of chapters(d, all3).at) {
    if (p > i) break;
    n = t;
  }
  return n || d.title || P.doc.name || "";
}
function hidden(d, it, place2, all3) {
  if (!it.quiet || !place2.page) return false;
  const c = chapters(d, all3);
  return !c.used.has(place2.i) || it.quiet !== "blank" && c.at.some(([p]) => p === place2.i);
}
function drawLine(x, l, z) {
  if (!l.ink) {
    const M2 = /* @__PURE__ */ new Map(), U = [];
    const far = glyphs(l, (g, px, k) => {
      const u = U.at(-1);
      if (u && u.b === null && !k.under) u.b = px;
      if (k.under && (!u || u.b !== null || u.k !== k)) {
        if (u && u.b === null) u.b = px;
        U.push({ k, a: px, b: null });
      }
      if (g.g < 0) return;
      const c = css(k.color), F = k.F, e = k.size / F.u;
      let p = F.paths.get(g.g);
      if (!p) F.paths.set(g.g, p = new Path2D(F.font.glyphToPath(g.g)));
      if (!M2.has(c)) M2.set(c, new Path2D());
      M2.get(c).addPath(p, new DOMMatrix([e, 0, 0, -e, px + g.dx, l.y - g.dy]));
    });
    for (const u of U) {
      const c = css(u.k.color), z2 = u.k.base || u.k.size;
      M2.has(c) || M2.set(c, new Path2D());
      M2.get(c).rect(u.a, l.y + z2 * 0.1, (u.b ?? far) - u.a, z2 * 0.05);
    }
    l.ink = [...M2];
    l.size = l.asc;
  }
  if (l.asc * z < 2.6) {
    for (const [c] of l.ink.slice(0, 1)) {
      const was = x.globalAlpha;
      x.globalAlpha = was * 0.4;
      x.fillStyle = c;
      x.fillRect(l.x, l.y - l.asc * 0.45, l.w + l.sx * l.sp, l.asc * 0.4);
      x.globalAlpha = was;
    }
    return;
  }
  for (const [c, p] of l.ink) {
    x.fillStyle = c;
    x.fill(p);
  }
}
var FLAT = /* @__PURE__ */ new Map();
function pictureOf(src) {
  if (!src) return null;
  if (src.asset) {
    const a = ASSETS.get(src.asset)?.img, i = P.doc.assets[src.asset];
    return a && i ? { w: i.w, h: i.h, name: i.name, px: !/^svg$/i.test(i.ext), draw: (x) => x.drawImage(a, 0, 0, i.w, i.h) } : null;
  }
  if (src.piece) {
    const p = P.doc.pieces.find((q) => q.id === src.piece);
    return p ? { w: p.w, h: p.h, name: p.name, px: false, draw: (x) => drawPiece(x, p, null, 0) } : null;
  }
  const c = P.doc.canvases.find((q) => q.id === src.canvas);
  if (!c) return null;
  const key2 = JSON.stringify(c), f2 = FLAT.get(c.id);
  let pic = f2?.key === key2 ? f2.pic : null;
  if (!pic) {
    pic = flatten(c);
    FLAT.set(c.id, { key: key2, pic });
  }
  return { w: c.w, h: c.h, name: c.name, px: true, draw: (x) => x.drawImage(pic, 0, 0) };
}
function fitPicture(it, how = "fill") {
  const p = pictureOf(it.src);
  if (!p) return;
  const a = it.w / p.w, b = it.h / p.h;
  if (how !== "centre") it.ps = how === "fill" ? Math.max(a, b) : Math.min(a, b);
  it.px = (it.w - p.w * it.ps) / 2;
  it.py = (it.h - p.h * it.ps) / 2;
}
function outline(it) {
  const p = new Path2D();
  if (it.path) {
    for (const [c, ...v] of it.path) {
      const q = v.map((n, i) => n * (i % 2 ? it.h : it.w));
      if (c === "M") p.moveTo(...q);
      else if (c === "L") p.lineTo(...q);
      else if (c === "C") p.bezierCurveTo(...q);
      else p.closePath();
    }
  } else if (it.type === "ellipse") p.ellipse(it.w / 2, it.h / 2, Math.abs(it.w / 2), Math.abs(it.h / 2), 0, 0, 7);
  else if (it.type === "line") {
    p.moveTo(0, 0);
    p.lineTo(it.w, it.h);
  } else p.rect(0, 0, it.w, it.h);
  return p;
}
function turn(x, it) {
  x.translate(it.x, it.y);
  if (it.rot) {
    x.translate(it.w / 2, it.h / 2);
    x.rotate(it.rot * Math.PI / 180);
    x.translate(-it.w / 2, -it.h / 2);
  }
}
function drawItem(x, d, it, place2, all3, z, guides) {
  if (it.quiet && hidden(d, it, place2, all3)) return;
  x.save();
  turn(x, it);
  if (it.op < 1) x.globalAlpha *= it.op;
  const o = outline(it);
  if (it.fill && it.type !== "line") {
    x.fillStyle = css(it.fill);
    x.fill(o);
  }
  if (it.type === "pic") {
    const p = pictureOf(it.src);
    if (p) {
      x.save();
      x.clip(o);
      x.translate(it.px, it.py);
      x.scale(it.ps, it.ps);
      p.draw(x);
      x.restore();
    } else if (guides) {
      x.strokeStyle = "#8a8a8a88";
      x.lineWidth = 0.75 / z;
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(it.w, it.h);
      x.moveTo(it.w, 0);
      x.lineTo(0, it.h);
      x.stroke();
    }
  }
  if (it.type === "text") {
    const f2 = textOf(d, it, place2.label, all3)?.frames.get(it.id);
    for (const l of f2?.lines || []) {
      x.save();
      x.translate(l.ox, l.oy);
      drawLine(x, l, z);
      x.restore();
    }
  }
  if (it.stroke && it.sw > 0) {
    x.strokeStyle = css(it.stroke);
    x.lineWidth = it.sw;
    x.stroke(o);
  }
  x.restore();
}
function drawPage(x, d, p, all3, z, guides = false) {
  for (const it of [...p.under, ...p.items]) drawItem(x, d, it, p, all3, z, guides);
}

// src/view.js
var TOOLS = [["select", "mouse-pointer-2", "V"], ["text", "type", "T"], ["pic", "image", "F"], ["rect", "square", "R"], ["ellipse", "circle", "O"], ["line", "slash", "L"], ["hand", "hand", "H"]];
var S = { on: false, tool: "select", sel: [], x: 0, y: 0, z: 1, edit: null, inside: null, parent: null, neat: false, load: null, marks: null, guide: null, rows: [] };
var RULER = 18;
var EDGE2 = "#7f9fdf";
var MARGIN = "#c46bd6";
var COL = "#8f7be0";
var GRID = "#4fb3d966";
var BLEED = "#e0605a";
var GUIDE = "#2fc3ee";
var L = null;
var T = null;
var hooks = {};
var box = null;
var cv = null;
var ta = null;
var W2 = 0;
var Hh = 0;
var raf = 0;
var drag = null;
var clip = [];
var blink = 0;
var D = () => L.data();
var all = () => {
  if (MAP) return MAP;
  const m = /* @__PURE__ */ new Map();
  for (const [it] of allItems(D())) m.set(it.id, it);
  return m;
};
var MAP = null;
var PL = () => D() ? places(D(), S.parent) : [];
var placeOf = (id) => PL().find((p) => p.items.some((i) => i.id === id)) || null;
var items = () => S.sel.map((id) => findItem(D(), id)?.[0]).filter(Boolean);
function change(f2, tag = null) {
  checkpoint(tag);
  f2(D());
  hooks.commit();
}
var redraw = () => {
  if (!raf) raf = requestAnimationFrame(() => {
    raf = 0;
    if (S.on && !D()) return draw();
    if (S.on) {
      MAP = all();
      MAP.still = /* @__PURE__ */ new Map();
      try {
        draw();
      } finally {
        MAP = null;
      }
    }
  });
};
function select(ids) {
  S.sel = ids;
  S.inside = null;
  if (S.edit && !ids.includes(S.edit.it)) endEdit();
  hooks.select();
  redraw();
}
function setTool(t) {
  S.tool = t;
  S.load = null;
  if (t !== "text") endEdit();
  S.inside = null;
  cv.style.cursor = t === "hand" ? "grab" : t === "select" ? "default" : t === "text" ? "text" : "crosshair";
  hooks.tool();
  redraw();
}
var at = (e) => {
  const r = cv.getBoundingClientRect();
  return [(e.clientX - r.left - S.x) / S.z, (e.clientY - r.top - S.y) / S.z, e.clientX - r.left, e.clientY - r.top];
};
function fitTo(i = 0, whole = true) {
  const d = D();
  if (!d) return;
  const P10 = PL().filter((p) => S.parent ? true : p.row === PL()[Math.min(i, PL().length - 1)]?.row);
  if (!P10.length) return;
  const x0 = Math.min(...P10.map((p) => p.x)), x1 = Math.max(...P10.map((p) => p.x)) + d.w, y = P10[0].y;
  if (whole) S.z = Math.min((W2 - RULER - 50) / (x1 - x0), (Hh - RULER - 50) / d.h, 4);
  S.x = RULER + (W2 - RULER) / 2 - (x0 + x1) / 2 * S.z;
  S.y = whole ? RULER + (Hh - RULER - d.h * S.z) / 2 - y * S.z : RULER + 20 - y * S.z;
  redraw();
  hooks.view();
}
function zoom(k, cx = W2 / 2, cy = Hh / 2) {
  const z = Math.min(40, Math.max(0.03, S.z * k)), r = z / S.z;
  S.x = cx - (cx - S.x) * r;
  S.y = cy - (cy - S.y) * r;
  S.z = z;
  redraw();
  hooks.view();
}
var current = () => {
  if (!D()) return 0;
  const y = (Hh / 2 - S.y) / S.z, x = (W2 / 2 - S.x) / S.z, d = D();
  let b = 0, n = Infinity;
  for (const p of PL()) {
    const q = Math.abs(p.y + d.h / 2 - y) * 4 + Math.abs(p.x + d.w / 2 - x);
    if (q < n) {
      n = q;
      b = p.i ?? 0;
    }
  }
  return b;
};
var placeAt = (x, y) => {
  const d = D(), P10 = PL();
  return P10.find((p) => x >= p.x && x <= p.x + d.w && y >= p.y && y <= p.y + d.h) || P10.reduce((a, p) => {
    const q = Math.hypot(Math.max(p.x - x, 0, x - p.x - d.w), Math.max(p.y - y, 0, y - p.y - d.h));
    return !a || q < a.q ? { p, q } : a;
  }, null)?.p;
};
function into(it, p, x, y) {
  let a = x - p.x - it.x, b = y - p.y - it.y;
  if (it.rot) {
    const r = -it.rot * Math.PI / 180, cx = it.w / 2, cy = it.h / 2, u = a - cx, v = b - cy;
    a = cx + u * Math.cos(r) - v * Math.sin(r);
    b = cy + u * Math.sin(r) + v * Math.cos(r);
  }
  return [a, b];
}
function outOf(it, p, a, b) {
  if (it.rot) {
    const r = it.rot * Math.PI / 180, cx = it.w / 2, cy = it.h / 2, u = a - cx, v = b - cy;
    a = cx + u * Math.cos(r) - v * Math.sin(r);
    b = cy + u * Math.sin(r) + v * Math.cos(r);
  }
  return [p.x + it.x + a, p.y + it.y + b];
}
function inItem(it, p, x, y) {
  const t = 4 / S.z, [a, b] = into(it, p, x, y);
  if (it.type === "line") {
    const l = it.w ** 2 + it.h ** 2 || 1, k = Math.max(0, Math.min(1, (a * it.w + b * it.h) / l));
    return Math.hypot(a - k * it.w, b - k * it.h) < t + it.sw / 2;
  }
  if (a < -t || b < -t || a > it.w + t || b > it.h + t) return false;
  return !!it.fill || /text|pic/.test(it.type) || a < t || b < t || a > it.w - t || b > it.h - t;
}
function pick(x, y, parents = false) {
  for (const p of PL().reverse()) {
    for (const it of (parents ? p.under : p.items).slice().reverse()) if (inItem(it, p, x, y)) return { it, p };
  }
  return null;
}
var handles = (it) => it.type === "line" ? [[0, 0, "a"], [it.w, it.h, "b"]] : [[0, 0, "nw"], [it.w / 2, 0, "n"], [it.w, 0, "ne"], [it.w, it.h / 2, "e"], [it.w, it.h, "se"], [it.w / 2, it.h, "s"], [0, it.h, "sw"], [0, it.h / 2, "w"]];
var ports = (it) => [[0, Math.min(14 / S.z, it.h * 0.3), "in"], [it.w, it.h - Math.min(14 / S.z, it.h * 0.3), "out"]];
var overOf = (it, p) => !!textOf(D(), it, p.label, all())?.frames.get(it.id)?.over;
function draw() {
  const d = D(), x = cv.getContext("2d"), r = devicePixelRatio || 1, cs = getComputedStyle(document.documentElement), col = (n) => cs.getPropertyValue(n).trim();
  x.setTransform(r, 0, 0, r, 0, 0);
  x.fillStyle = S.neat ? "#4a4a4a" : col("--view") || "#3d3d3d";
  x.fillRect(0, 0, W2, Hh);
  if (!d) return;
  const P10 = PL(), A2 = all(), z = S.z, g = !S.neat, seen3 = (p, m = 90) => p.y * z + S.y < Hh + m * z && (p.y + d.h) * z + S.y > -m * z && p.x * z + S.x < W2 + m * z && (p.x + d.w) * z + S.x > -m * z, V = P10.filter((p) => seen3(p)), X3 = (v) => S.x + v * z, Y = (v) => S.y + v * z;
  for (const p of V) {
    x.fillStyle = "#0005";
    x.fillRect(X3(p.x) + 3, Y(p.y) + 3, d.w * z, d.h * z);
  }
  for (const p of V) {
    x.fillStyle = "#fff";
    x.fillRect(X3(p.x), Y(p.y), d.w * z, d.h * z);
  }
  const scene = (p) => {
    x.save();
    if (S.neat) {
      x.beginPath();
      for (const q of V.filter((q2) => q2.row === p.row)) x.rect(X3(q.x), Y(q.y), d.w * z, d.h * z);
      x.clip();
    }
    x.translate(X3(p.x), Y(p.y));
    x.scale(z, z);
    drawPage(x, d, p, A2, z, g);
    x.restore();
  };
  V.forEach(scene);
  x.lineWidth = 1;
  const line2 = (a, b, c, e) => {
    x.beginPath();
    x.moveTo(Math.round(a) + 0.5, Math.round(b) + 0.5);
    x.lineTo(Math.round(c) + 0.5, Math.round(e) + 0.5);
    x.stroke();
  }, rect = (a, b, w, h) => x.strokeRect(Math.round(a) + 0.5, Math.round(b) + 0.5, Math.round(w), Math.round(h));
  if (g) for (const p of V) {
    const a = area(d, p), B2 = d.bleed;
    if (B2) {
      x.strokeStyle = BLEED;
      x.globalAlpha = 0.7;
      const l = p.side === "L" || !d.facing ? B2 : 0, rr = p.side === "R" || !d.facing ? B2 : 0, lone = d.facing && !V.some((q) => q !== p && q.row === p.row) ? B2 : 0;
      rect(X3(p.x - Math.max(l, lone)), Y(p.y - B2), (d.w + Math.max(l, lone) + rr) * z, (d.h + B2 * 2) * z);
      x.globalAlpha = 1;
    }
    if (d.slug > d.bleed) {
      x.strokeStyle = "#4f9fd6";
      x.globalAlpha = 0.6;
      const s = d.slug, l = p.side === "L" || !d.facing || !V.some((q) => q !== p && q.row === p.row) ? s : 0, rr = p.side === "R" || !d.facing ? s : 0;
      rect(X3(p.x - l), Y(p.y - s), (d.w + l + rr) * z, (d.h + s * 2) * z);
      x.globalAlpha = 1;
    }
    x.strokeStyle = "#222";
    rect(X3(p.x), Y(p.y), d.w * z, d.h * z);
    if (S.grid && d.grid.step * z > 3) {
      x.strokeStyle = GRID;
      for (let y = d.grid.start; y < d.h; y += d.grid.step) line2(X3(p.x), Y(p.y + y), X3(p.x + d.w), Y(p.y + y));
    }
    x.globalAlpha = 0.75;
    if (p.cols > 1) {
      x.strokeStyle = COL;
      columns(a, p.cols, p.gap).forEach(([l, rr], i) => {
        if (i) line2(X3(p.x + l), Y(p.y + a.y), X3(p.x + l), Y(p.y + a.y + a.h));
        if (i < p.cols - 1) line2(X3(p.x + rr), Y(p.y + a.y), X3(p.x + rr), Y(p.y + a.y + a.h));
      });
    }
    x.strokeStyle = MARGIN;
    rect(X3(p.x + a.x), Y(p.y + a.y), a.w * z, a.h * z);
    x.globalAlpha = 1;
    if (aid("guides")) {
      const G = guidesOf(p) || { v: [], h: [] };
      x.strokeStyle = GUIDE;
      for (const v of G.v) line2(X3(p.x + v), Y(p.y - B2), X3(p.x + v), Y(p.y + d.h + B2));
      for (const h of G.h) line2(X3(p.x), Y(p.y + h), X3(p.x + d.w), Y(p.y + h));
    }
    for (const it of [...p.under, ...p.items]) {
      x.save();
      x.translate(X3(p.x), Y(p.y));
      x.scale(z, z);
      turn(x, it);
      x.lineWidth = 1 / z;
      x.strokeStyle = EDGE2;
      x.globalAlpha = p.under.includes(it) ? 0.3 : 0.55;
      if (p.under.includes(it)) x.setLineDash([3 / z, 3 / z]);
      x.stroke(outline(it));
      x.restore();
    }
    x.font = "11px " + (col("--font") || "sans-serif");
    x.fillStyle = col("--muted") || "#aaa";
    x.textAlign = "center";
    x.fillText((S.parent ? T("parent") + " " : "") + p.label + (p.page ? "" : p.side === "L" ? " \u2190" : " \u2192"), X3(p.x + d.w / 2), Y(p.y + d.h + B2) + 15);
    x.textAlign = "left";
  }
  const acc = col("--acc") || "#9474d6";
  if (g) for (const id of S.sel) {
    const p = placeOf(id), it = findItem(d, id)?.[0];
    if (!p || !it) continue;
    x.save();
    x.translate(X3(p.x), Y(p.y));
    x.scale(z, z);
    turn(x, it);
    x.strokeStyle = S.inside === id ? "#e08a3a" : acc;
    x.lineWidth = 1.5 / z;
    x.stroke(outline(it));
    const q = 3.5 / z;
    if (S.sel.length === 1 && !S.edit && !S.inside) {
      x.fillStyle = "#fff";
      for (const [a, b] of handles(it)) {
        x.fillRect(a - q, b - q, q * 2, q * 2);
        x.strokeRect(a - q, b - q, q * 2, q * 2);
      }
    }
    if (it.type === "text") {
      const st = d.stories[it.story], i = st.frames.indexOf(id), over = overOf(it, p);
      for (const [a, b, k] of ports(it)) {
        const u = 5 / z, more = k === "in" ? i > 0 : i < st.frames.length - 1;
        x.fillStyle = "#fff";
        x.strokeStyle = k === "out" && over ? BLEED : acc;
        x.fillRect(a - u, b - u, u * 2, u * 2);
        x.strokeRect(a - u, b - u, u * 2, u * 2);
        x.beginPath();
        if (k === "out" && over) {
          x.moveTo(a - u * 0.6, b);
          x.lineTo(a + u * 0.6, b);
          x.moveTo(a, b - u * 0.6);
          x.lineTo(a, b + u * 0.6);
        } else if (more) {
          x.moveTo(a - u * 0.4, b - u * 0.6);
          x.lineTo(a + u * 0.5, b);
          x.lineTo(a - u * 0.4, b + u * 0.6);
        }
        x.stroke();
      }
    }
    x.restore();
    if (it.type === "text") {
      const F = d.stories[it.story].frames;
      x.strokeStyle = acc;
      x.globalAlpha = 0.6;
      for (let i = 0; i < F.length - 1; i++) {
        const a = A2.get(F[i]), b = A2.get(F[i + 1]), pa = placeOf(F[i]), pb = placeOf(F[i + 1]);
        if (!pa || !pb) continue;
        const u = outOf(a, pa, a.w, a.h), v = outOf(b, pb, 0, 0);
        x.beginPath();
        x.moveTo(X3(u[0]), Y(u[1]));
        x.lineTo(X3(v[0]), Y(v[1]));
        x.stroke();
      }
      x.globalAlpha = 1;
    }
  }
  if (S.edit) drawCursor(x, d, acc, A2);
  if (S.marks) drawMarks(x, S.marks, [z, 0, 0, z, S.x, S.y], z, col("--font") || "sans-serif");
  if (drag?.kind === "new" || drag?.kind === "area") {
    const [a, b, c, e] = drag.r;
    x.strokeStyle = acc;
    if (drag.kind === "area") x.setLineDash([4, 3]);
    if (drag.type === "line") line2(X3(a), Y(b), X3(c), Y(e));
    else rect(X3(Math.min(a, c)), Y(Math.min(b, e)), Math.abs(c - a) * z, Math.abs(e - b) * z);
    x.setLineDash([]);
  }
  if (drag?.kind === "guide") {
    x.strokeStyle = GUIDE;
    const q = drag.at;
    if (drag.k === "v") line2(X3(q), RULER, X3(q), Hh);
    else line2(RULER, Y(q), W2, Y(q));
  }
  if (g && aid("rulers")) rulers(x, d, col, X3, Y);
}
function rulers(x, d, col, X3, Y) {
  const p = PL().find((q) => (q.i ?? 0) === current()) || PL()[0];
  if (!p) return;
  const z = S.z * MM, step = [1, 2, 5, 10, 20, 50, 100, 200, 500].find((s) => s * z >= 48) || 1e3, sub = step / (step % 5 ? 2 : 5);
  x.fillStyle = col("--header") || "#2b2b2b";
  x.fillRect(0, 0, W2, RULER);
  x.fillRect(0, 0, RULER, Hh);
  x.strokeStyle = x.fillStyle = col("--muted") || "#aaa";
  x.font = "9px " + (col("--font") || "sans-serif");
  x.lineWidth = 1;
  for (const v of [true, false]) {
    const o = v ? X3(d.facing && !S.parent ? 0 : p.x) : Y(p.y), far = v ? W2 : Hh, a = Math.ceil((RULER - o) / z / sub), b = Math.floor((far - o) / z / sub);
    x.beginPath();
    for (let i = a; i <= b; i++) {
      const q = Math.round(o + i * sub * z) + 0.5, big = Math.abs(i * sub % step) < 1e-6, l = big ? 10 : 4;
      if (v) {
        x.moveTo(q, RULER);
        x.lineTo(q, RULER - l);
        if (big) x.fillText(String(Math.abs(i * sub)), q + 2, 9);
      } else {
        x.moveTo(RULER, q);
        x.lineTo(RULER - l, q);
        if (big) {
          x.save();
          x.translate(9, q - 2);
          x.rotate(-Math.PI / 2);
          x.fillText(String(Math.round(i * sub)), 0, 0);
          x.restore();
        }
      }
    }
    x.globalAlpha = 0.7;
    x.stroke();
    x.globalAlpha = 1;
  }
  x.fillStyle = col("--header") || "#2b2b2b";
  x.fillRect(0, 0, RULER, RULER);
}
var layout = () => {
  const d = D(), E = S.edit, it = findItem(d, E.it)?.[0], p = placeOf(E.it);
  return it && p ? textOf(d, it, p.label, all()) : null;
};
var lineOf = (R, i) => {
  const Ls = R.res.lines;
  let k = Ls.findIndex((l) => i >= l.a && (i < l.b || i === l.b && l.e >= l.G.length));
  return k < 0 ? -1 : k;
};
function drawCursor(x, d, acc, A2) {
  const R = layout(), E = S.edit;
  if (!R) return;
  const [a, b] = [Math.min(E.a, E.b), Math.max(E.a, E.b)], put2 = (l, f2) => {
    const it = A2.get(l.frame), p = placeOf(l.frame);
    if (!it || !p) return;
    x.save();
    x.translate(S.x + p.x * S.z, S.y + p.y * S.z);
    x.scale(S.z, S.z);
    turn(x, it);
    x.translate(l.ox, l.oy);
    f2();
    x.restore();
  };
  if (a !== b) {
    x.fillStyle = acc;
    for (const l of R.res.lines) {
      if (l.b < a || l.a > b) continue;
      const u = xOf(l, Math.max(a, l.a)), v = b > l.b ? xOf(l, l.b) + 3 : xOf(l, Math.min(b, l.b));
      put2(l, () => {
        x.globalAlpha = 0.35;
        x.fillRect(u, l.y - l.asc, Math.max(1.5, v - u), l.asc + l.desc);
      });
    }
    x.globalAlpha = 1;
  }
  const k = lineOf(R, E.b);
  if (k >= 0) {
    const l = R.res.lines[k], u = xOf(l, E.b);
    put2(l, () => {
      const m = x.getTransform(), r = devicePixelRatio || 1, q = m.transformPoint(new DOMPoint(u, l.y));
      ta.style.left = q.x / r + "px";
      ta.style.top = q.y / r + "px";
      if (blink) {
        x.fillStyle = "#000";
        x.fillRect(u - 0.6 / S.z, l.y - l.asc, 1.3 / S.z, l.asc + l.desc);
      }
    });
  }
}
var beat = null;
function startEdit(id, x = null, y = null) {
  const it = findItem(D(), id)[0];
  S.sel = [id];
  S.inside = null;
  S.edit = { it: id, story: it.story, a: 0, b: 0, look: null };
  const i = x === null ? D().stories[it.story].text.length : indexFrom(x, y);
  S.edit.a = S.edit.b = i;
  clearInterval(beat);
  blink = 1;
  beat = setInterval(() => {
    blink ^= 1;
    redraw();
  }, 530);
  ta.hidden = false;
  ta.value = "";
  setTimeout(() => ta.focus({ preventScroll: true }));
  hooks.select();
  redraw();
}
function endEdit() {
  if (!S.edit) return;
  clearInterval(beat);
  S.edit = null;
  ta.blur();
  ta.hidden = true;
  hooks.select();
  redraw();
}
function indexFrom(x, y) {
  const R = layout();
  if (!R) return 0;
  const A2 = all();
  let best = null;
  for (const l of R.res.lines) {
    const it = A2.get(l.frame), p = placeOf(l.frame);
    if (!it || !p) continue;
    const [a, b] = into(it, p, x, y), dy = Math.max(l.oy + l.y - l.asc - b, 0, b - l.oy - l.y - l.desc), dx = Math.max(-a, 0, a - it.w, l.ox - 6 - a, 0), q = dy * 3 + dx * 5 + (l.frame === S.edit.it ? 0 : 1);
    if (!best || q < best.q) best = { q, l, a: a - l.ox };
  }
  return best ? indexAt(best.l, best.a) : 0;
}
var story = () => D().stories[S.edit.story];
var range = () => [Math.min(S.edit.a, S.edit.b), Math.max(S.edit.a, S.edit.b)];
function type(str2, tag = "type") {
  const [a, b] = range(), E = S.edit;
  str2 = str2.replace(/\r\n?/g, "\n");
  change((d) => {
    const s = story(), end = str2 === "\n" && a === b && a === paraSpan(s, a, a)[1];
    replace(s, a, b, str2, E.look);
    if (end) {
      const k = paraAt(s, a + 1), p = s.paras[k], n = nextOf(d, p.ps);
      if (n !== p.ps) s.paras[k] = { ps: n };
    }
  }, tag);
  E.a = E.b = a + str2.length;
  E.look = null;
  blink = 1;
  follow();
  redraw();
}
function typeRich(R) {
  const [a, b] = range(), E = S.edit;
  change(() => insertRich(story(), a, b, R));
  E.a = E.b = a + R.text.length;
  E.look = null;
  blink = 1;
  follow();
  redraw();
}
function follow() {
  const R = layout(), k = R && lineOf(R, S.edit.b);
  if (!R || k < 0) return;
  const l = R.res.lines[k], it = all().get(l.frame), p = placeOf(l.frame);
  if (!p) return;
  if (S.edit.it !== l.frame) {
    S.edit.it = l.frame;
    S.sel = [l.frame];
    hooks.select();
  }
  const [, y] = outOf(it, p, l.ox + xOf(l, S.edit.b), l.oy + l.y), q = S.y + y * S.z;
  if (q > Hh - 30) S.y -= q - Hh + 120;
  else if (q < RULER + 20) S.y += RULER + 100 - q;
}
function editKey(e) {
  plain = e.shiftKey;
  const E = S.edit, s = story(), ctrl = e.ctrlKey || e.metaKey, k = e.key, go = (i) => {
    E.b = Math.max(0, Math.min(s.text.length, i));
    if (!e.shiftKey) E.a = E.b;
    E.look = null;
    blink = 1;
    follow();
    hooks.select();
    redraw();
  }, [a, b] = range(), word2 = (i, dir) => {
    const t = s.text;
    i += dir < 0 ? -1 : 0;
    while (i >= 0 && i < t.length && /\s/.test(t[i])) i += dir;
    while (i >= 0 && i < t.length && !/\s/.test(t[i])) i += dir;
    return dir < 0 ? i + 1 : i;
  };
  const M2 = { ArrowLeft: () => go(!e.shiftKey && a !== b ? a : ctrl ? word2(E.b, -1) : E.b - 1), ArrowRight: () => go(!e.shiftKey && a !== b ? b : ctrl ? word2(E.b, 1) : E.b + 1), Enter: () => type(e.shiftKey ? LINE_BREAK : "\n"), Tab: () => type("	"), Escape: () => {
    const id = E.it;
    endEdit();
    S.tool === "text" && setTool("select");
    select([id]);
  }, Backspace: () => {
    if (a === b) {
      if (!a) return;
      E.a = ctrl ? word2(a, -1) : a - 1;
      E.b = a;
    }
    type("", "del");
  }, Delete: () => {
    if (a === b) {
      if (a >= s.text.length) return;
      E.b = ctrl ? word2(a, 1) : a + 1;
      E.a = a;
    }
    type("", "del");
  } };
  for (const [n, dir] of [["ArrowUp", -1], ["ArrowDown", 1]]) M2[n] = () => {
    const R = layout(), i = lineOf(R, E.b), l = R.res.lines[i], t = R.res.lines[i + dir];
    go(t ? indexAt(t, l ? xOf(l, E.b) : 0) : dir < 0 ? 0 : s.text.length);
  };
  M2.Home = () => {
    const R = layout(), l = R.res.lines[lineOf(R, E.b)];
    go(ctrl || !l ? 0 : l.a);
  };
  M2.End = () => {
    const R = layout(), l = R.res.lines[lineOf(R, E.b)];
    go(ctrl || !l ? s.text.length : l.e < l.G.length ? l.b - 1 : l.b);
  };
  if (ctrl && /^[abi]$/i.test(k)) {
    if (k.toLowerCase() === "a") {
      E.a = 0;
      E.b = s.text.length;
      hooks.select();
      redraw();
    } else hooks.bold(k.toLowerCase() === "i" ? "Italic" : "Bold");
    return true;
  }
  if (M2[k] && !(k === "Enter" && ctrl)) {
    M2[k]();
    return true;
  }
  return false;
}
function applyLook(patch, tag = null) {
  const d = D(), E = S.edit;
  if (E) {
    const [a, b] = range();
    change(() => format(story(), a, b, patch), tag);
    if (a === b) {
      const r = E.look || runAt(story(), Math.max(0, a - 1));
      E.look = { cs: r.cs, ov: { ...r.ov, ...patch } };
    }
  } else change(() => {
    for (const it of items()) if (it.type === "text") format(d.stories[it.story], 0, d.stories[it.story].text.length, patch);
  }, tag);
}
var R4 = (r) => ({ closed: true, pts: [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]].map(([x, y]) => ({ x, y, i: [0, 0], o: [0, 0] })) });
var boxAt = (it, p) => {
  const c = [[0, 0], [it.w, 0], [it.w, it.h], [0, it.h]].map(([a, b]) => outOf(it, p, a, b));
  return [Math.min(...c.map((q) => q[0])), Math.min(...c.map((q) => q[1])), Math.max(...c.map((q) => q[0])), Math.max(...c.map((q) => q[1]))];
};
function snapTo(skip, row) {
  const d = D(), v = [], h = [], Sh = [];
  for (const p of PL().filter((q) => q.row === row)) {
    const a = area(d, p), G = guidesOf(p);
    v.push(p.x, p.x + d.w, p.x + d.w / 2, ...columns(a, p.cols, p.gap).flat().map((q) => q + p.x), p.x - d.bleed, p.x + d.w + d.bleed);
    h.push(p.y, p.y + d.h, p.y + d.h / 2, p.y + a.y, p.y + a.y + a.h, p.y - d.bleed, p.y + d.h + d.bleed);
    if (G && aid("guides")) {
      v.push(...G.v.map((q) => q + p.x));
      h.push(...G.h.map((q) => q + p.y));
    }
    for (const it of p.items) if (!skip.has(it.id)) Sh.push(SN.shape(R4(boxAt(it, p))));
  }
  return SN.targets(Sh, null, { v, h });
}
var snapped = (dxy, M2, TT, o = {}) => {
  if (!aid("snap") || o.off) return { d: dxy, marks: null };
  const r = SN.snap(dxy, M2, TT, { tol: 6 / S.z, shapes: true, guides: true, grid: 0, touch: false, ...o });
  return r;
};
function down(e) {
  if (e.button === 2) return;
  const [x, y, px, py] = at(e), d = D();
  if (!d) return;
  cv.setPointerCapture(e.pointerId);
  const ctrl = e.ctrlKey || e.metaKey;
  if (e.button === 1 || S.tool === "hand" || S.space) {
    drag = { kind: "pan", px, py, x: S.x, y: S.y };
    cv.style.cursor = "grabbing";
    return;
  }
  if (aid("rulers") && !S.neat && (px < RULER || py < RULER)) {
    if (px < RULER && py < RULER) return;
    drag = { kind: "guide", k: px < RULER ? "v" : "h", at: px < RULER ? x : y };
    return;
  }
  const hit = pick(x, y);
  if (S.load) {
    const from = S.load;
    if (hit?.it.type === "text" && hit.it.id !== from) {
      S.load = null;
      let ok = false;
      change((q) => {
        ok = link(q, from, hit.it.id);
      });
      if (!ok) L.toast(T("no_link"), "warn");
      select([hit.it.id]);
      cv.style.cursor = "default";
      return;
    }
    drag = { kind: "new", type: "text", r: [x, y, x, y], from };
    return;
  }
  if (S.edit) {
    if (hit?.it.type === "text" && hit.it.story === S.edit.story) {
      S.edit.it = hit.it.id;
      S.sel = [hit.it.id];
      const i = indexFrom(x, y);
      S.edit.b = i;
      if (!e.shiftKey) S.edit.a = i;
      S.edit.look = null;
      blink = 1;
      drag = { kind: "mark" };
      setTimeout(() => ta.focus({ preventScroll: true }));
      hooks.select();
      redraw();
      return;
    }
    endEdit();
  }
  if (S.tool === "text" && hit?.it.type === "text") {
    startEdit(hit.it.id, x, y);
    drag = { kind: "mark" };
    return;
  }
  if (S.tool !== "select") {
    const T_ = snapTo(/* @__PURE__ */ new Set(), placeAt(x, y).row), q = snapped([x, y], [SN.dotShape([0, 0])], T_, { off: ctrl }).d;
    drag = { kind: "new", type: S.tool, r: [...q, ...q], T: T_ };
    return;
  }
  if (S.sel.length === 1) {
    const it = items()[0], p = it && placeOf(it.id);
    if (it && p) {
      const [a, b] = into(it, p, x, y), t = 7 / S.z;
      if (S.inside === it.id && inItem(it, p, x, y)) {
        drag = { kind: "inside", it, x, y, px: it.px, py: it.py, n: 0 };
        return;
      }
      if (it.type === "text" && !it.lock) {
        for (const [u, v, k] of ports(it)) if (Math.abs(a - u) < t && Math.abs(b - v) < t) {
          const s = d.stories[it.story], i = s.frames.indexOf(it.id);
          if (k === "out") {
            S.load = it.id;
            cv.style.cursor = "copy";
            L.toast(T("load"));
          } else if (i > 0) select([s.frames[i - 1]]);
          return;
        }
      }
      if (!it.lock) {
        for (const [u, v, k] of handles(it)) if (Math.abs(a - u) < t && Math.abs(b - v) < t) {
          drag = { kind: "size", it, p, k, was: { ...it }, T: snapTo(/* @__PURE__ */ new Set([it.id]), p.row), n: 0 };
          return;
        }
      }
    }
  }
  if (ctrl && e.shiftKey && !hit) {
    const u = pick(x, y, true);
    if (u?.p.page) {
      let c;
      change((q) => {
        [c] = copyItems(q, [u.it]);
        c.from = u.it.id;
        c.lock = false;
        u.p.page.items.push(c);
      });
      select([c.id]);
      return;
    }
  }
  if (!hit) {
    const g = !S.neat && guideAt(x, y);
    if (g) {
      change(() => {
        g.L.splice(g.i, 1);
      });
      drag = { kind: "guide", k: g.k, at: g.k === "v" ? x : y };
      return;
    }
    if (!e.shiftKey) select([]);
    drag = { kind: "area", r: [x, y, x, y], had: S.sel };
    return;
  }
  if (e.shiftKey) {
    select(S.sel.includes(hit.it.id) ? S.sel.filter((i) => i !== hit.it.id) : [...S.sel, hit.it.id]);
    return;
  }
  if (!S.sel.includes(hit.it.id)) select([hit.it.id]);
  const M2 = items().filter((i) => !i.lock);
  if (M2.length) drag = { kind: "move", x, y, n: 0, copy: e.altKey, M: M2.map((it) => ({ it, x: it.x, y: it.y, p: placeOf(it.id) })), S: M2.map((it) => SN.shape(R4(boxAt(it, placeOf(it.id))))), T: snapTo(new Set(M2.map((i) => i.id)), hit.p.row) };
}
var guideAt = (x, y) => {
  const d = D(), t = 3 / S.z;
  if (!aid("guides") || aid("lock")) return null;
  for (const p of PL()) {
    if (y < p.y || y > p.y + d.h || x < p.x || x > p.x + d.w) continue;
    const G = guidesOf(p);
    if (!G) continue;
    for (const k of ["v", "h"]) {
      const i = G[k].findIndex((v) => Math.abs(v + (k === "v" ? p.x - x : p.y - y)) < t);
      if (i >= 0) return { k, i, L: G[k] };
    }
  }
  return null;
};
function move(e) {
  if (!D()) return;
  const [x, y, px, py] = at(e), ctrl = e.ctrlKey || e.metaKey;
  if (!drag) {
    if (S.tool === "select" && !S.load) cv.style.cursor = hoverCursor(x, y);
    return;
  }
  const g = drag;
  if (g.kind === "pan") {
    S.x = g.x + px - g.px;
    S.y = g.y + py - g.py;
    hooks.view();
    return redraw();
  }
  if (g.kind === "guide") g.at = g.k === "v" ? x : y;
  else if (g.kind === "mark") {
    S.edit.b = indexFrom(x, y);
    blink = 1;
    hooks.select();
  } else if (g.kind === "area") {
    g.r[2] = x;
    g.r[3] = y;
    const r = [Math.min(g.r[0], x), Math.min(g.r[1], y), Math.max(g.r[0], x), Math.max(g.r[1], y)], H = [];
    for (const p of PL()) for (const it of p.items) {
      const b = boxAt(it, p);
      if (b[0] < r[2] && b[2] > r[0] && b[1] < r[3] && b[3] > r[1]) H.push(it.id);
    }
    S.sel = [.../* @__PURE__ */ new Set([...g.had, ...H])];
  } else if (g.kind === "new") {
    let q = g.T ? snapped([x, y], [SN.dotShape([0, 0])], g.T, { off: ctrl }) : { d: [x, y] };
    g.r[2] = q.d[0];
    g.r[3] = q.d[1];
    S.marks = q.marks;
    if (e.shiftKey) {
      const a = g.r[2] - g.r[0], b = g.r[3] - g.r[1], m = Math.max(Math.abs(a), Math.abs(b));
      if (g.type === "line") {
        if (Math.abs(a) > Math.abs(b)) g.r[3] = g.r[1];
        else g.r[2] = g.r[0];
      } else {
        g.r[2] = g.r[0] + Math.sign(a || 1) * m;
        g.r[3] = g.r[1] + Math.sign(b || 1) * m;
      }
    }
  } else {
    if (!g.n && Math.hypot(px - (g.px0 ??= px), py - (g.py0 ??= py)) < 3) return;
    if (!g.n++) {
      checkpoint();
      if (g.copy) {
        const d = D(), ids = [];
        for (const m of g.M) {
          const [c] = copyItems(d, [m.it]);
          m.p.items.push(c);
          m.it = c;
          ids.push(c.id);
        }
        S.sel = ids;
      }
    }
    if (g.kind === "move") {
      let dx = x - g.x, dy = y - g.y;
      const r = snapped([dx, dy], g.S, g.T, { off: ctrl, hold: e.shiftKey ? Math.abs(dx) > Math.abs(dy) ? "x" : "y" : void 0 });
      [dx, dy] = r.d;
      if (e.shiftKey && (!aid("snap") || ctrl)) Math.abs(dx) > Math.abs(dy) ? dy = 0 : dx = 0;
      S.marks = r.marks;
      for (const m of g.M) {
        m.it.x = m.x + dx;
        m.it.y = m.y + dy;
      }
    }
    if (g.kind === "inside") {
      g.it.px = g.px + x - g.x;
      g.it.py = g.py + y - g.y;
    }
    if (g.kind === "size") resize(g, x, y, e.shiftKey, ctrl);
    hooks.live();
  }
  redraw();
}
function resize(g, x, y, keep2, ctrl) {
  const { it, p, k, was } = g, q = snapped([x, y], [SN.dotShape([0, 0])], g.T, { off: ctrl || !!was.rot });
  S.marks = q.marks;
  const [a, b] = into({ ...was }, p, ...q.d);
  let x0 = 0, y0 = 0, x1 = was.w, y1 = was.h;
  if (it.type === "line") {
    if (k === "a") {
      it.x = was.x + a;
      it.y = was.y + b;
      it.w = was.w - a;
      it.h = was.h - b;
    } else {
      it.w = a;
      it.h = b;
    }
    return;
  }
  if (/w/.test(k)) x0 = Math.min(a, x1 - 4);
  if (/e/.test(k)) x1 = Math.max(a, 4);
  if (/n/.test(k)) y0 = Math.min(b, y1 - 4);
  if (/s/.test(k)) y1 = Math.max(b, 4);
  if (keep2 && k.length === 2) {
    const r = was.w / was.h, w2 = Math.max(x1 - x0, (y1 - y0) * r), h2 = w2 / r;
    if (/w/.test(k)) x0 = x1 - w2;
    else x1 = x0 + w2;
    if (/n/.test(k)) y0 = y1 - h2;
    else y1 = y0 + h2;
  }
  const w = x1 - x0, h = y1 - y0, c = outOf(was, { x: 0, y: 0 }, (x0 + x1) / 2, (y0 + y1) / 2);
  it.w = w;
  it.h = h;
  it.x = c[0] - w / 2;
  it.y = c[1] - h / 2;
  if (it.type === "pic") {
    it.px = was.px - x0;
    it.py = was.py - y0;
  }
}
var CUR = { nw: "nwse-resize", se: "nwse-resize", ne: "nesw-resize", sw: "nesw-resize", n: "ns-resize", s: "ns-resize", e: "ew-resize", w: "ew-resize", a: "move", b: "move" };
function hoverCursor(x, y) {
  if (S.edit) return "text";
  if (S.sel.length === 1) {
    const it = items()[0], p = it && placeOf(it.id);
    if (it && p) {
      const [a, b] = into(it, p, x, y), t = 7 / S.z;
      if (it.type === "text") {
        for (const [u, v] of ports(it)) if (Math.abs(a - u) < t && Math.abs(b - v) < t) return "pointer";
      }
      for (const [u, v, k] of handles(it)) if (Math.abs(a - u) < t && Math.abs(b - v) < t) return CUR[k];
      if (S.inside === it.id) return "grab";
    }
  }
  const g = !S.neat && !pick(x, y) && guideAt(x, y);
  return g ? g.k === "v" ? "col-resize" : "row-resize" : "default";
}
function up(e) {
  const g = drag;
  drag = null;
  S.marks = null;
  if (!g) return;
  const [x, y, px, py] = at(e), d = D();
  if (g.kind === "pan") cv.style.cursor = S.tool === "hand" ? "grab" : "default";
  if (g.kind === "guide") {
    if (!(g.k === "v" ? px < RULER : py < RULER)) {
      const p = placeAt(x, y);
      change(() => {
        guidesOf(p, true)[g.k].push(+(g.at - (g.k === "v" ? p.x : p.y)).toFixed(2));
      });
    } else hooks.commit();
  }
  if (g.kind === "new") make(g);
  if (g.kind === "area") hooks.select();
  if (g.n) {
    if (g.kind === "move") for (const m of g.M) rehome(m.it, m.p);
    for (const k of ["x", "y", "w", "h", "px", "py"]) for (const it of g.M?.map((m) => m.it) || [g.it]) if (typeof it[k] === "number") it[k] = +it[k].toFixed(3);
    hooks.commit();
  }
  redraw();
}
function rehome(it, p) {
  if (!p) return;
  const q = placeAt(p.x + it.x + it.w / 2, p.y + it.y + it.h / 2);
  if (!q || q.items === p.items) return;
  p.items.splice(p.items.indexOf(it), 1);
  q.items.push(it);
  it.x += p.x - q.x;
  it.y += p.y - q.y;
}
function make(g) {
  let [a, b, c, e] = g.r;
  const d = D(), p = placeAt(a, b), small = Math.hypot(c - a, e - b) * S.z < 5;
  if (small && g.type !== "text") {
    setTool("select");
    return;
  }
  if (small) {
    const t = area(d, p), C = columns(t, p.cols, p.gap).find(([l, r]) => a - p.x <= r) || [t.x, t.x + t.w];
    a = p.x + C[0];
    c = p.x + C[1];
    b = Math.max(b, p.y + t.y);
    e = p.y + t.y + t.h;
    if (e - b < 10) b = p.y + t.y;
  }
  const line2 = g.type === "line", it = newItem(g.type, { x: (line2 ? a : Math.min(a, c)) - p.x, y: (line2 ? b : Math.min(b, e)) - p.y, w: line2 ? c - a : Math.abs(c - a), h: line2 ? e - b : Math.abs(e - b), ...line2 ? { stroke: [0, 0, 0, 100] } : /rect|ellipse/.test(g.type) ? { fill: [0, 0, 0, 20] } : {} });
  change((q) => {
    if (g.type === "text") {
      const k = nid("s");
      q.stories[k] = newStory("", [it.id]);
      it.story = k;
    }
    p.items.push(it);
    if (g.from) link(q, g.from, it.id);
  });
  S.load = null;
  if (g.type === "text" && !g.from) {
    S.tool = "select";
    hooks.tool();
    startEdit(it.id);
  } else {
    setTool("select");
    select([it.id]);
  }
}
function enterPicture(id) {
  S.inside = id;
  hooks.select();
  redraw();
}
function dbl(e) {
  const [x, y] = at(e), h = pick(x, y);
  if (!h || S.tool !== "select") return;
  if (h.it.type === "text") {
    if (S.edit) {
      const t = story().text;
      let a = indexFrom(x, y), b = a;
      while (a > 0 && /[\p{L}\p{N}'’]/u.test(t[a - 1])) a--;
      while (b < t.length && /[\p{L}\p{N}'’]/u.test(t[b])) b++;
      S.edit.a = a;
      S.edit.b = b;
      hooks.select();
      redraw();
    } else startEdit(h.it.id, x, y);
  } else if (h.it.type === "pic") {
    if (h.it.src) enterPicture(h.it.id);
    else hooks.place(h.it.id);
  }
}
function remove() {
  if (S.sel.length) {
    const ids = items().filter((i) => !i.lock).map((i) => i.id);
    change((d) => removeItems(d, ids));
    select([]);
  }
}
function duplicate(list = items(), off = 12) {
  if (!list.length) return;
  const ids = [];
  change((d) => {
    for (const it of list) {
      const [c] = copyItems(d, [it]), p = placeOf(it.id) || PL().find((q) => q.i === current()) || PL()[0];
      c.x += off;
      c.y += off;
      p.items.push(c);
      ids.push(c.id);
    }
  });
  select(ids);
}
var duplicatePage = (d, p) => ({ id: nid("p"), parent: p.parent, items: copyItems(d, p.items), ...p.guides ? { guides: structuredClone(p.guides) } : {} });
var mark = null;
var plain = false;
var own = null;
var ownText = (t) => own && own.t === t.replace(/\r\n?/g, "\n") ? structuredClone(own.R) : null;
function copy() {
  if (S.edit || !S.sel.length) return;
  mark = "Ladle Print: " + nid();
  navigator.clipboard?.writeText(mark).catch(() => {
  });
  clip = items().map((it) => ({ it: structuredClone(it), s: it.story && structuredClone(D().stories[it.story]) }));
}
async function pasteAny() {
  let t = "", h = "";
  try {
    for (const i of await navigator.clipboard.read()) {
      if (i.types.includes("text/html")) h = await (await i.getType("text/html")).text();
      if (i.types.includes("text/plain")) t = await (await i.getType("text/plain")).text();
    }
  } catch {
  }
  if (t && t !== mark) hooks.text(t, h);
  else paste();
}
function paste() {
  if (!clip.length) return;
  const ids = [], p = PL().find((q) => q.i === current()) || PL()[0];
  change((d) => {
    for (const { it, s } of clip) {
      const c = { ...structuredClone(it), id: nid("i") };
      delete c.from;
      if (s) {
        const k = nid("s");
        d.stories[k] = { ...structuredClone(s), frames: [c.id] };
        c.story = k;
      }
      p.items.push(c);
      ids.push(c.id);
    }
  });
  select(ids);
}
function arrange(how) {
  change((d) => {
    for (const it of how === "front" || how === "down" ? items() : items().reverse()) {
      const Ls = findItem(d, it.id)[1], i = Ls.indexOf(it), j = how === "front" ? Ls.length - 1 : how === "back" ? 0 : how === "up" ? Math.min(Ls.length - 1, i + 1) : Math.max(0, i - 1);
      Ls.splice(i, 1);
      Ls.splice(j, 0, it);
    }
  });
}
function key(e) {
  if (!S.on || isDialogOpen() || document.querySelector(".modal.open")) return;
  const a = document.activeElement, mine = a === ta, typing = !mine && /^(INPUT|TEXTAREA|SELECT)$/.test(a?.tagName) && !/^(checkbox|range)$/.test(a.type || ""), ctrl = e.ctrlKey || e.metaKey, k = e.key.length === 1 ? e.key.toLowerCase() : e.key, eat = (f2) => {
    e.preventDefault();
    e.stopImmediatePropagation();
    f2();
  };
  if (typing || e.isComposing) return;
  if (ctrl && /^([snoi,]|[1-9])$/.test(k) && !e.altKey && !(mine && k === "i")) return;
  if (/^F\d/.test(k)) return;
  if (ctrl && k === "z") return eat(e.shiftKey ? redo : undo);
  if (ctrl && k === "y") return eat(redo);
  if (!D()) return e.stopImmediatePropagation();
  if (ctrl && (k === "+" || k === "=")) return eat(() => zoom(1.25));
  if (ctrl && k === "-") return eat(() => zoom(0.8));
  if (ctrl && k === "0") return eat(() => fitTo(current()));
  if (S.edit) {
    if (!mine) ta.focus({ preventScroll: true });
    if (editKey(e)) return eat(() => {
    });
    e.stopImmediatePropagation();
    return;
  }
  const n = e.shiftKey ? 10 : 1, nudge = (x, y) => S.sel.length && change(() => {
    for (const it of items()) if (!it.lock) {
      if (S.inside === it.id) {
        it.px += x * n;
        it.py += y * n;
      } else {
        it.x += x * n;
        it.y += y * n;
      }
    }
  }, "nudge");
  const C = { c: copy, x: () => {
    copy();
    remove();
  }, v: pasteAny, d: () => duplicate(), a: () => select(PL().filter((p) => S.parent || p.i === current()).flatMap((p) => p.items.map((i) => i.id))), r: () => toggleAid("rulers"), ";": () => toggleAid("guides"), "'": () => {
    S.grid = !S.grid;
    redraw();
    hooks.tool();
  }, u: () => toggleAid("snap"), "\xE8": () => neat(), "\xE9": () => neat(), "]": () => arrange(e.shiftKey ? "front" : "up"), "[": () => arrange(e.shiftKey ? "back" : "down") };
  if (ctrl) return eat(() => C[k]?.());
  const tool = TOOLS.find((t) => t[2].toLowerCase() === k);
  if (tool && !e.altKey) return eat(() => setTool(tool[0]));
  const M2 = { w: () => neat(), Delete: remove, Backspace: remove, Escape: () => {
    if (S.load) {
      S.load = null;
      cv.style.cursor = "default";
    } else if (S.inside) {
      S.inside = null;
      hooks.select();
      redraw();
    } else if (S.tool !== "select") setTool("select");
    else if (S.sel.length) select([]);
    else if (S.neat) neat();
    else if (S.parent) hooks.parent(null);
  }, ArrowLeft: () => nudge(-1, 0), ArrowRight: () => nudge(1, 0), ArrowUp: () => nudge(0, -1), ArrowDown: () => nudge(0, 1), Enter: () => {
    const it = items()[0];
    if (it?.type === "text") startEdit(it.id);
  }, PageDown: () => fitTo(Math.min(D().pages.length - 1, current() + (D().facing ? 2 : 1)), false), PageUp: () => fitTo(Math.max(0, current() - (D().facing ? 2 : 1)), false), " ": () => {
    S.space = true;
    cv.style.cursor = "grab";
  } };
  eat(() => M2[k]?.());
}
function neat() {
  S.neat = !S.neat;
  if (S.neat) {
    endEdit();
    S.sel = [];
    hooks.select();
  }
  hooks.tool();
  redraw();
}
function init2(ladle, words3, h) {
  L = ladle;
  T = words3;
  hooks = h;
  box = h.box;
  cv = document.createElement("canvas");
  cv.className = "prcv";
  box.appendChild(cv);
  ta = document.createElement("textarea");
  ta.className = "prta";
  ta.hidden = true;
  ta.spellcheck = false;
  box.appendChild(ta);
  S.grid = false;
  cv.onpointerdown = down;
  cv.onpointermove = move;
  cv.onpointerup = up;
  cv.onpointercancel = up;
  cv.ondblclick = dbl;
  cv.oncontextmenu = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (S.edit) return h.menu(e);
    const [x, y] = at(e), q = D() && pick(x, y);
    if (q && !S.sel.includes(q.it.id)) select([q.it.id]);
    h.menu(e);
  };
  box.addEventListener("wheel", (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!D()) return;
    const r = cv.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey || e.altKey) return zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 6e-3), e.clientX - r.left, e.clientY - r.top);
    const k = e.deltaMode ? 30 : 1;
    if (e.shiftKey && !e.deltaX) S.x -= e.deltaY * k;
    else {
      S.x -= e.deltaX * k;
      S.y -= e.deltaY * k;
    }
    redraw();
    hooks.view();
  }, { passive: false });
  const flush = () => {
    const v = ta.value;
    ta.value = "";
    if (v && S.edit) type(v);
  };
  ta.oninput = (e) => {
    if (!e.isComposing) flush();
  };
  ta.addEventListener("compositionend", () => setTimeout(flush));
  const sel = () => {
    const [a, b] = range();
    return story().text.slice(a, b).replaceAll(LINE_BREAK, "\n");
  };
  ta.oncopy = ta.oncut = (e) => {
    if (!S.edit) return;
    e.preventDefault();
    const t = sel();
    if (!t) return;
    e.clipboardData.setData("text/plain", t);
    {
      const [a, b] = range();
      own = { t, R: takeRich(story(), a, b) };
    }
    if (e.type === "cut") type("", "cut");
  };
  ta.onpaste = (e) => {
    e.preventDefault();
    const t = e.clipboardData.getData("text/plain");
    if (t) {
      const id = S.edit.it, R = plain ? null : hooks.rich(t, e.clipboardData.getData("text/html"));
      if (R) typeRich(R);
      else type(t, null);
      hooks.grow(id, t);
    }
  };
  addEventListener("keydown", key, true);
  addEventListener("keyup", (e) => {
    if (e.key === " " && S.space) {
      S.space = false;
      cv.style.cursor = S.tool === "hand" ? "grab" : "default";
    }
  });
  document.fonts.ready.then(redraw);
  new ResizeObserver(() => {
    const r = devicePixelRatio || 1, was = W2;
    W2 = box.clientWidth;
    Hh = box.clientHeight;
    cv.width = W2 * r;
    cv.height = Hh * r;
    cv.style.width = W2 + "px";
    cv.style.height = Hh + "px";
    if (!was && W2 && D()) fitTo(0);
    else redraw();
  }).observe(box);
}

// src/fonts.js
var fonts_exports = {};
__export(fonts_exports, {
  bringFonts: () => bringFonts,
  builtIn: () => builtIn,
  bytesOf: () => bytesOf,
  families: () => families,
  fontNow: () => fontNow,
  fontReady: () => fontReady,
  initFonts: () => initFonts,
  localFonts: () => localFonts,
  missing: () => missing
});
import { P as P2, ASSETS as ASSETS2 } from "/js/core/doc.js";
var STYLES = ["Regular", "Italic", "Bold", "Bold Italic"];
var four = (n) => Object.fromEntries(STYLES.map((s) => [s, `${n}-${s.replace(" ", "")}`]));
var two = (n) => ({ Regular: `ladle/${n}-400`, Bold: `ladle/${n}-700` });
var BUILT = { "Crimson Text": four("CrimsonText"), Lato: four("Lato"), "DM Serif Display": { Regular: "DMSerifDisplay-Regular", Italic: "DMSerifDisplay-Italic" }, "Bebas Neue": { Regular: "BebasNeue-Regular" }, Inter: two("inter"), "Space Grotesk": two("space-grotesk"), "JetBrains Mono": two("jetbrains-mono") };
var OPEN = /* @__PURE__ */ new Map();
var ready2 = () => {
};
var data = () => null;
var missing = /* @__PURE__ */ new Set();
var families = () => {
  const F = Object.fromEntries(Object.keys(BUILT).map((k) => [k, Object.keys(BUILT[k])]));
  for (const f2 of Object.values(data()?.fonts || {})) (F[f2.family] ||= []).includes(f2.style) || F[f2.family].push(f2.style);
  return F;
};
async function load2(key2, get) {
  OPEN.set(key2, null);
  try {
    OPEN.set(key2, openFont(await get()));
  } catch (e) {
    console.warn(key2, e);
    OPEN.set(key2, false);
  }
  forgetShapes();
  ready2();
}
var file = (f2, s) => async () => new Uint8Array(await (await fetch(new URL(`fonts/${BUILT[f2][s]}.ttf`, import.meta.url))).arrayBuffer());
var SANS = /sans|helvet|arial|futura|univers|frutiger|myriad|gill|avenir|gotham|grotesk|grotesque|calibri|verdana|tahoma|segoe|roboto|din\b|optima|franklin|akzidenz|swiss|interstate|proxima|trade gothic|gothic|inter\b/i;
var stand = (f2, s) => {
  const a = SANS.test(f2) && !/serif/i.test(f2.replace(/sans.?serif/i, "")) ? "Lato" : "Crimson Text", b = [/bold|black|heavy|semi|demi/i.test(s) && "Bold", /ital|obli/i.test(s) && "Italic"].filter(Boolean).join(" ") || "Regular", k = `${a}/${b}`;
  if (!OPEN.has(k)) load2(k, file(a, b));
  return OPEN.get(k) || OPEN.get("Crimson Text/Regular");
};
var builtIn = (f2, s) => !!BUILT[f2]?.[s];
function font(family, style) {
  const own3 = Object.entries(data()?.fonts || {}).find(([, f2]) => f2.family === family && f2.style === style), s = BUILT[family] && !BUILT[family][style] ? /bold/i.test(style) && BUILT[family].Bold ? "Bold" : "Regular" : style, key2 = own3 ? own3[0] : family + "/" + s;
  if (OPEN.has(key2) && (own3 || BUILT[family])) return OPEN.get(key2) || OPEN.get("Crimson Text/Regular");
  if (own3 && ASSETS2.get(own3[0])) load2(key2, async () => ASSETS2.get(own3[0]).bytes.slice());
  else if (!own3 && BUILT[family]) load2(key2, file(family, s));
  else if (!BUILT[family]) {
    missing.add(`${family} ${style}`);
    return stand(family, style);
  }
  return OPEN.get("Crimson Text/Regular");
}
async function fontReady(f2, s) {
  for (let i = 0; i < 100; i++) {
    const F = font(f2, s), k = `${f2}/${s}`;
    if (OPEN.get(k) || OPEN.get(k) === false || !BUILT[f2]) return F;
    await new Promise((r) => setTimeout(r, 20));
  }
  return font(f2, s);
}
var fontNow = (f2, s) => font(f2, s);
async function initFonts(getData, onReady) {
  data = getData;
  await load2("Crimson Text/Regular", file("Crimson Text", "Regular"));
  if (!OPEN.get("Crimson Text/Regular")) throw new Error("font");
  ready2 = onReady;
  useFonts(font);
}
function single(b, name) {
  const v = new DataView(b.buffer, b.byteOffset, b.length);
  if (v.getUint32(0) !== 1953784678) return b;
  const n = v.getUint32(8), at3 = Array.from({ length: n }, (_, i) => v.getUint32(12 + i * 4));
  let pick3 = at3[0];
  for (const o of at3) {
    const T9 = v.getUint16(o + 4);
    for (let i = 0; i < T9; i++) {
      const r = o + 12 + i * 16;
      if (v.getUint32(r) !== 1851878757) continue;
      const q = v.getUint32(r + 8), base2 = q + v.getUint16(q + 4);
      for (let k = 0; k < v.getUint16(q + 2); k++) {
        const e = q + 6 + k * 12;
        if (v.getUint16(e + 6) !== 6 || v.getUint16(e) !== 3) continue;
        let s = "";
        for (let j = 0; j < v.getUint16(e + 8); j += 2) s += String.fromCharCode(v.getUint16(base2 + v.getUint16(e + 10) + j));
        if (s === name) pick3 = o;
      }
    }
  }
  const T8 = v.getUint16(pick3 + 4), R = Array.from({ length: T8 }, (_, i) => pick3 + 12 + i * 16), pad = (x) => x + 3 & ~3, out = new Uint8Array(12 + T8 * 16 + R.reduce((s, r) => s + pad(v.getUint32(r + 12)), 0)), w = new DataView(out.buffer);
  out.set(b.subarray(pick3, pick3 + 12));
  let p = 12 + T8 * 16;
  R.forEach((r, i) => {
    const o = v.getUint32(r + 8), l = v.getUint32(r + 12);
    out.set(b.subarray(r, r + 16), 12 + i * 16);
    w.setUint32(12 + i * 16 + 8, p);
    out.set(b.subarray(o, o + l), p);
    p += pad(l);
  });
  return out;
}
var bytesOf = async (f2) => single(new Uint8Array(await (await f2.blob()).arrayBuffer()), f2.postscriptName);
var LOCAL = null;
var localFonts = async () => {
  if (!LOCAL?.length) try {
    LOCAL = await window.queryLocalFonts();
  } catch {
    LOCAL = [];
  }
  return LOCAL;
};
async function bringFonts(d, F) {
  for (const f2 of F) {
    if (Object.values(d.fonts || {}).some((q) => q.family === f2.family && q.style === f2.style)) continue;
    const b = await bytesOf(f2), id = "f" + Math.random().toString(36).slice(2, 9);
    openFont(b);
    ASSETS2.set(id, { bytes: b, img: null });
    P2.doc.assets[id] = { name: f2.fullName, ext: b[0] === 79 ? "otf" : "ttf", family: f2.fullName, w: 0, h: 0 };
    (d.fonts ||= {})[id] = { family: f2.family, style: f2.style };
    missing.delete(`${f2.family} ${f2.style}`);
  }
}

// src/panels.js
import { ic as ic2 } from "/js/icons.js";
import { $, $$, esc } from "/js/ui.js";
import { P as P3 } from "/js/core/doc.js";
var { S: S2, D: D2 } = view_exports;
var mm = (v) => +(v / MM).toFixed(2);
var L2 = null;
var T2 = null;
var A = null;
var B = null;
var num = (k, label, v, o = {}) => `<label><span>${esc(label)}</span><input type="number" data-k="${k}" value="${v}" step="${o.step ?? 1}" ${o.min !== void 0 ? `min="${o.min}"` : ""} data-drag="${o.step ?? 1}"></label>`;
var pick2 = (k, label, v, O) => `<label><span>${esc(label)}</span><select data-k="${k}">${O.map(([a, b]) => `<option value="${esc(a)}" ${String(a) === String(v) ? "selected" : ""}>${esc(b)}</option>`).join("")}</select></label>`;
var sect = (t) => `<div class="sect sm">${esc(t)}</div>`;
var ck = (k, label, v) => `<label class="ck"><input type="checkbox" data-k="${k}" ${v ? "checked" : ""}> ${esc(label)}</label>`;
var btn = (k, icon, title, on2 = false, off = false) => `<button data-b="${k}" class="${on2 ? "on" : ""}" title="${esc(title)}" ${off ? "disabled" : ""}>${ic2(icon, 15) || esc(title)}</button>`;
var swatch = (k, c) => `<button class="prc ${c ? "" : "none"}" data-col="${k}" ${c ? `style="background:${css(c)}"` : ""} title="${c ? "C " + c[0] + "  M " + c[1] + "  Y " + c[2] + "  K " + c[3] : esc(T2("none"))}"></button>`;
function blankForm(el2, back = null) {
  const v = { size: "a4", w: 210, h: 297, facing: true, pages: 8, t: 15, b: 20, i: 20, o: 15, cols: 2, gap: 5, bleed: 3, lang: { it: "it", es: "es", fr: "fr", de: "de", pt: "pt" }[(T2.locale || "en").slice(0, 2)] || "en-us" }, draw3 = () => {
    el2.innerHTML = `<div class="card"><div class="sect">${esc(T2("new"))}</div><div class="muted" style="margin-bottom:10px">${esc(T2("new_text"))}</div><div class="g">${pick2("size", T2("size"), v.size, [...Object.keys(SIZES).map((k) => [k, T2("s_" + k)]), ["own", T2("s_own")]])}${num("pages", T2("n_pages"), v.pages, { min: 1 })}${num("w", T2("w"), v.w, { min: 10 })}${num("h", T2("h"), v.h, { min: 10 })}${ck("facing", T2("facing"), v.facing)}<span></span>${num("t", T2("top"), v.t, { min: 0 })}${num("b", T2("bottom"), v.b, { min: 0 })}${num("i", v.facing ? T2("inside") : T2("left"), v.i, { min: 0 })}${num("o", v.facing ? T2("outside") : T2("right"), v.o, { min: 0 })}${num("cols", T2("cols"), v.cols, { min: 1 })}${num("gap", T2("gap"), v.gap, { min: 0 })}${num("bleed", T2("bleed"), v.bleed, { min: 0 })}${pick2("lang", T2("lang"), v.lang, LANGS.map((k) => [k, T2("l_" + k)]))}</div><div class="row end"><span class="muted grow">${esc(T2("in_mm"))}</span><button data-back>${esc(T2("pr_back"))}</button><button class="primary" data-go>${esc(T2("make"))}</button></div></div>`;
    for (const i of $$("[data-k]", el2)) i.onchange = () => {
      const k = i.dataset.k;
      v[k] = i.type === "checkbox" ? i.checked : /size|lang/.test(k) ? i.value : Math.max(0, +i.value || 0);
      if (k === "size" && SIZES[v.size]) [v.w, v.h] = SIZES[v.size];
      if (k === "w" || k === "h") $("[data-k=size]", el2).value = v.size = "own";
      if (/size|facing/.test(k)) draw3();
    };
    $("[data-back]", el2).onclick = back;
    $("[data-go]", el2).onclick = () => {
      const q = (x) => x * MM;
      if (v.i + v.o >= v.w || v.t + v.b >= v.h) return L2.toast(T2("too_big"), "warn");
      A.make({ w: q(Math.max(10, v.w)), h: q(Math.max(10, v.h)), facing: v.facing, pages: Math.max(1, Math.min(999, Math.round(v.pages))), m: { t: q(v.t), b: q(v.b), i: q(v.i), o: q(v.o) }, cols: Math.max(1, Math.min(20, Math.round(v.cols))), gap: q(v.gap), bleed: q(v.bleed), lang: v.lang });
    };
  };
  draw3();
}
var BASIC = [[0, 0, 0, 100], [0, 0, 0, 60], [0, 0, 0, 20], [0, 0, 0, 0], [100, 0, 0, 0], [0, 100, 0, 0], [0, 0, 100, 0], [0, 100, 100, 0], [100, 80, 0, 10], [75, 0, 100, 0], [60, 60, 0, 0], [0, 50, 100, 0]];
function colour(b, now, set, none, done = null) {
  $(".prpop")?.remove();
  let c = now ? [...now] : [0, 0, 0, 100];
  const q = document.createElement("div"), r = b.getBoundingClientRect();
  q.className = "prpop";
  const draw3 = () => {
    q.innerHTML = ["C", "M", "Y", "K"].map((n2, i) => `<div class="rs"><span>${n2}</span><input type="range" data-i="${i}" min="0" max="100" value="${c[i]}"><input type="number" data-i="${i}" min="0" max="100" value="${c[i]}"></div>`).join("") + `<div class="prsw">${none ? '<button class="prc none" data-none></button>' : ""}${BASIC.map((s, i) => `<button data-s="${i}" style="background:${css(s)}"></button>`).join("")}</div>`;
    for (const i of $$("input", q)) {
      i.oninput = () => {
        c[+i.dataset.i] = Math.max(0, Math.min(100, Math.round(+i.value || 0)));
        for (const o of $$(`input[data-i="${i.dataset.i}"]`, q)) if (o !== i) o.value = c[+i.dataset.i];
        set([...c], "colour");
      };
    }
    for (const s of $$("[data-s]", q)) s.onclick = () => {
      c = [...BASIC[+s.dataset.s]];
      set([...c], null);
      draw3();
    };
    const n = $("[data-none]", q);
    if (n) n.onclick = () => {
      set(null, null);
      q.remove();
    };
  };
  draw3();
  document.body.appendChild(q);
  q.style.left = Math.min(innerWidth - 245, Math.max(4, r.left - 90)) + "px";
  q.style.top = Math.min(innerHeight - q.offsetHeight - 8, r.bottom + 4) + "px";
  const out = (e) => {
    if (!q.contains(e.target)) {
      q.remove();
      removeEventListener("pointerdown", out, true);
      done?.();
    }
  };
  setTimeout(() => addEventListener("pointerdown", out, true));
}
function place(w, head) {
  head.onpointerdown = (e) => {
    const x = e.clientX - w.offsetLeft, y = e.clientY - w.offsetTop, mv = (q) => {
      w.style.left = Math.max(0, Math.min(innerWidth - 80, q.clientX - x)) + "px";
      w.style.top = Math.max(40, Math.min(innerHeight - 40, q.clientY - y)) + "px";
    }, up2 = () => {
      removeEventListener("pointermove", mv);
      removeEventListener("pointerup", up2);
    };
    addEventListener("pointermove", mv);
    addEventListener("pointerup", up2);
  };
  if (w.offsetTop + w.offsetHeight > innerHeight - 8) w.style.top = Math.max(44, innerHeight - w.offsetHeight - 8) + "px";
}
function look() {
  const d = D2(), E = S2.edit, it = items()[0];
  if (!E && it?.type !== "text") return null;
  const s = d.stories[E ? E.story : it.story], i = E ? Math.min(E.a, E.b) : 0, pl = paraLook(d, s.paras[paraAt(s, i)] || { ps: "body" });
  const t0 = s.text.lastIndexOf("\n", i - 1) + 1, e0 = s.text.indexOf("\n", t0), q = E && E.a === E.b ? Math.max(t0, i - 1) : i, A2 = autoSpans(s.text.slice(t0, e0 < 0 ? void 0 : e0), rulesOf(d, s.paras[paraAt(s, i)]?.ps)).filter(([x, y]) => x <= q - t0 && y > q - t0).map((v) => v[2]);
  return charLook(d, pl, E?.look || runAt(s, E && E.a === E.b ? Math.max(0, i - 1) : i), A2);
}
function insp() {
  const el2 = B.insp, d = D2(), act_ = document.activeElement;
  if (!d) {
    el2.innerHTML = `<div class="hint">${esc(T2("no_layout"))}</div>`;
    return;
  }
  if (el2.contains(act_) && act_.type === "number" && act_.dataset.busy) return;
  const X3 = items(), it = X3[0], keep2 = el2.parentElement.scrollTop;
  el2.innerHTML = it ? itemHtml(d, X3, it) : pageHtml(d);
  el2.parentElement.scrollTop = keep2;
  wire(el2, d, X3, it);
}
function pageHtml(d) {
  const m = S2.parent ? d.parents.find((q) => q.id === S2.parent) : parentOf(d, d.pages[current()] || d.pages[0]) || d.parents[0], f2 = d.facing;
  return `${sect(T2("doc"))}<div class="prg">${num("d.w", T2("w"), mm(d.w), { min: 10 })}${num("d.h", T2("h"), mm(d.h), { min: 10 })}${num("d.bleed", T2("bleed"), mm(d.bleed), { min: 0 })}${num("d.slug", T2("slug"), mm(d.slug || 0), { min: 0 })}${ck("d.facing", T2("facing"), f2)}</div><button data-pdf style="margin-top:8px">${ic2("download", 14)} ${esc(T2("pdf"))}</button> <button data-ready style="margin-top:8px">${ic2("layout-template", 14) || ic2("layout-grid", 14)} ${esc(T2("pr_menu"))}</button>${d.main && d.stories[d.main] ? ` <button data-pour style="margin-top:8px">${ic2("file-text", 14) || ic2("type", 14)} ${esc(T2("pr_pour"))}</button>` : ""}<label style="display:flex;flex-direction:column;gap:2px;margin-top:8px"><span class="muted" style="font-size:.9em">${esc(T2("doc_title"))}</span><input data-k="d.title" value="${esc(d.title || "")}" placeholder="${esc(P3.doc.name || "")}"></label>${m ? `${sect(T2("margins", { name: m.name }))}<div class="prg">${num("m.t", T2("top"), mm(m.m.t), { min: 0 })}${num("m.b", T2("bottom"), mm(m.m.b), { min: 0 })}${num("m.i", f2 ? T2("inside") : T2("left"), mm(m.m.i), { min: 0 })}${num("m.o", f2 ? T2("outside") : T2("right"), mm(m.m.o), { min: 0 })}${num("m.cols", T2("cols"), m.cols, { min: 1 })}${num("m.gap", T2("gap"), mm(m.gap), { min: 0 })}</div><div class="muted tiny" style="margin-top:4px">${esc(T2("margins_text", { name: m.name }))}</div>` : ""}${sect(T2("grid"))}<div class="prg">${num("g.start", T2("g_start"), mm(d.grid.start), { min: 0 })}${num("g.step", T2("g_step"), d.grid.step, { min: 1, step: 0.5 })}${ck("g.show", T2("g_show"), S2.grid)}</div>${missing.size ? `<div class="prwarn">${ic2("type", 15)}<span>${esc(T2("missing", { list: [...missing].join(", ") }))}</span></div>` : ""}`;
}
function itemHtml(d, X3, it) {
  const line2 = it.type === "line", t = look(), pic = it.type === "pic" && pictureOf(it.src), ppi = pic?.px ? Math.round(72 / it.ps) : 0, Fm = t && families(), stories = it.type === "text" ? d.stories[it.story] : null;
  return `${sect(X3.length > 1 ? T2("many", { n: X3.length }) : T2("t_" + it.type))}${X3.length === 1 ? `<div class="prg">${num("x", "X", mm(it.x))}${num("y", "Y", mm(it.y))}${num("w", T2("w"), mm(it.w))}${num("h", T2("h"), mm(it.h))}${line2 ? "" : num("rot", T2("rot"), +(+it.rot).toFixed(1))}</div>` : ""}<div class="pric">${[["l", "align-start-vertical"], ["ch", "align-center-vertical"], ["r", "align-end-vertical"], ["t", "align-start-horizontal"], ["cv", "align-center-horizontal"], ["b", "align-end-horizontal"]].map(([k, i]) => btn("al." + k, i, T2("al_" + k))).join("")}</div>
  <div class="row" style="margin:6px 0">${line2 ? "" : `<span class="muted">${esc(T2("fill"))}</span>${swatch("fill", it.fill)}`}<span class="muted">${esc(T2("stroke"))}</span>${swatch("stroke", it.stroke)}<input type="number" data-k="sw" value="${it.sw}" min="0" step="0.25" style="width:60px" title="${esc(T2("sw"))}"> <span class="muted">pt</span></div>
  ${it.type === "pic" ? `${sect(T2("picture"))}<div class="row wrap"><button data-b="place">${ic2("image-plus", 14)} ${esc(T2("place"))}</button><button data-b="from">${ic2("frame", 14)} ${esc(T2("from_ladle"))}</button></div>${pic ? `<div class="pric">${["fill", "fit", "centre"].map((h) => `<button data-b="fit.${h}">${esc(T2("fit_" + h))}</button>`).join("")}</div><div class="prg">${num("ps", T2("scale"), +(it.ps * 100).toFixed(1), { min: 0.1 })}</div>${ppi ? `<div class="${ppi < 250 ? "prwarn" : "muted"}" style="margin-top:6px"><span>${esc(T2(ppi < 250 ? "ppi_low" : "ppi", { n: ppi }))}</span></div>` : ""}` : it.want ? `<div class="prwarn"><span>${esc(T2("wanted", { name: it.want.name }))}</span></div><button data-b="find">${esc(T2("i_find"))}</button>` : it.src ? `<div class="prwarn"><span>${esc(T2("gone"))}</span></div>` : ""}` : ""}
  ${S2.edit || line2 ? "" : `<div class="prg" style="margin-top:6px">${pick2("wrap", T2("wrap"), it.wrap ? it.wrap.jump ? "jump" : "box" : "", ["", "box", "jump"].map((k) => [k, T2("wrap_" + k)]))}${it.wrap ? num("wd", T2("wrap_d"), mm(Math.max(it.wrap.t, it.wrap.l, it.wrap.b, it.wrap.r)), { step: 0.5 }) : "<span></span>"}${S2.parent ? pick2("quiet", T2("quiet"), it.quiet === true ? "yes" : it.quiet || "", ["", "blank", "yes"].map((k) => [k, T2("quiet_" + k)])) : ""}${num("op", T2("opacity"), Math.round((it.op ?? 1) * 100), { min: 0 })}</div>`}
  ${it.type === "text" && !S2.edit ? `${sect(T2("frame"))}<div class="prg">${num("cols", T2("cols"), it.cols, { min: 1 })}${num("gap", T2("gap"), mm(it.gap), { min: 0 })}${num("inset", T2("inset"), mm(Math.max(...[].concat(it.inset || 0))), { min: 0, step: 0.5 })}${pick2("va", T2("va"), it.va, ["top", "middle", "bottom"].map((k) => [k, T2("va_" + k)]))}</div><div class="row wrap" style="margin-top:6px"><button data-b="ptext">${esc(T2("place_text"))}</button>${S2.parent ? "" : `<button data-b="flow">${esc(T2("autoflow"))}</button>`}</div>${stories.frames.length > 1 ? `<div class="muted tiny" style="margin-top:4px">${esc(T2("thread", { a: stories.frames.indexOf(it.id) + 1, n: stories.frames.length }))}</div>` : ""}` : ""}
  ${t ? `${sect(T2("type"))}<div class="prg">${pick2("c.font", T2("font"), t.font, [...Object.keys({ ...Fm, [t.font]: 1 }).map((k) => [k, k]), ["+", T2("more_fonts")]])}${pick2("c.style", T2("style"), t.style, [.../* @__PURE__ */ new Set([...Fm[t.font] || [], t.style])].map((k) => [k, k]))}${num("c.size", T2("pt_size"), t.size, { min: 1, step: 0.5 })}${num("c.lead", T2("lead"), t.lead || +(t.size * 1.2).toFixed(2), { min: 0, step: 0.5 })}${num("c.track", T2("track"), t.track, { step: 5 })}<label><span>${esc(T2("colour"))}</span>${swatch("color", t.color)}</label>${pick2("c.caps", T2("caps"), t.caps, ["", "all", "small"].map((k) => [k, T2("caps_" + k)]))}${pick2("c.pos", T2("pos"), t.pos, ["", "super", "sub"].map((k) => [k, T2("pos_" + k)]))}${ck("c.under", T2("under"), t.under)}</div>
  ${sect(T2("para"))}<div class="pric">${[["left", "text-select"], ["center", ""], ["right", ""], ["justify", ""]].map(([k]) => `<button data-b="pa.${k}" class="${t.align === k ? "on" : ""}" title="${esc(T2("a_" + k))}"><svg class="ic" width="15" height="15" viewBox="0 0 24 24"><path d="${{ left: "M4 6h16M4 12h10M4 18h13", center: "M4 6h16M7 12h10M5 18h14", right: "M4 6h16M10 12h10M7 18h13", justify: "M4 6h16M4 12h16M4 18h16" }[k]}"/></svg></button>`).join("")}</div><div class="prg">${num("p.left", T2("ind_l"), mm(t.left), { step: 0.5 })}${num("p.right", T2("ind_r"), mm(t.right), { step: 0.5 })}${num("p.first", T2("first"), mm(t.first), { step: 0.5 })}<span></span>${num("p.before", T2("before"), mm(t.before), { step: 0.5, min: 0 })}${num("p.after", T2("after"), mm(t.after), { step: 0.5, min: 0 })}${ck("p.hyph", T2("hyph"), t.hyph)}${ck("p.grid", T2("to_grid"), t.grid)}${ck("p.keep", T2("keep"), t.keep)}${ck("p.stick", T2("stick"), t.stick)}${pick2("p.brk", T2("brk"), t.brk || "", ["", "col", "frame", "right"].map((k) => [k, T2("brk_" + k)]))}${pick2("p.lang", T2("lang"), t.lang, LANGS.map((k) => [k, T2("l_" + k)]))}</div>` : ""}`;
}
function wire(el2, d, X3, it) {
  const each = (f2, tag = null) => change(() => X3.forEach(f2), tag);
  for (const i of $$("[data-k]", el2)) i.onchange = async () => {
    const [g, k = ""] = i.dataset.k.split("."), v = i.type === "checkbox" ? i.checked : i.type === "number" ? +i.value || 0 : i.value, tag = "pr" + i.dataset.k, lim = Math.max(i.min === "" ? -1e9 : +i.min, v === true || typeof v === "string" ? 0 : +v);
    if (g === "g" && k === "show") {
      S2.grid = v;
      redraw();
      return A.tools?.();
    }
    if (g === "d") return change(() => {
      if (k === "title") {
        if (v.trim()) d.title = v.trim();
        else delete d.title;
      } else d[k] = k === "facing" ? v : lim * MM;
    }, tag);
    if (g === "g") return change(() => {
      d.grid[k] = k === "step" ? lim : lim * MM;
    }, tag);
    if (g === "m") {
      const m = S2.parent ? d.parents.find((q) => q.id === S2.parent) : parentOf(d, d.pages[current()]) || d.parents[0];
      return change(() => {
        if (k === "cols") m.cols = Math.max(1, Math.min(20, Math.round(v)));
        else if (k === "gap") m.gap = lim * MM;
        else m.m[k] = lim * MM;
      }, tag);
    }
    if (g === "c") {
      if (k === "font") {
        if (v === "+") return fontMenu(i);
        const St = families()[v] || [], now = look().style;
        return applyLook({ font: v, style: St.includes(now) ? now : St.includes("Regular") ? "Regular" : St[0] || "Regular" });
      }
      return applyLook({ [k]: i.type === "number" ? lim : v }, tag);
    }
    if (g === "p") return applyLook({ [k]: /grid|hyph|lang|keep|stick|brk/.test(k) ? v : lim * MM }, tag);
    if (g === "quiet") return each((q) => {
      if (!v) delete q.quiet;
      else q.quiet = v === "yes" ? true : v;
    }, tag);
    if (g === "wrap") return each((q) => {
      if (!v) delete q.wrap;
      else {
        q.wrap = { ...q.wrap || { t: 9, l: 9, b: 9, r: 9 } };
        if (v === "jump") q.wrap.jump = true;
        else delete q.wrap.jump;
      }
    }, tag);
    if (g === "wd") return each((q) => {
      if (q.wrap) for (const s of "tlbr") q.wrap[s] = v * MM;
    }, tag);
    if (g === "op") return each((q) => {
      const a = Math.min(100, lim) / 100;
      if (a < 1) q.op = a;
      else delete q.op;
    }, tag);
    if (/^(x|y|gap|inset)$/.test(g)) return each((q) => {
      q[g] = lim * MM;
    }, tag);
    if (/^(w|h)$/.test(g)) return each((q) => {
      q[g] = q.type === "line" ? v * MM : Math.max(4, v * MM);
    }, tag);
    if (g === "ps") return change(() => {
      const a = Math.max(1e-3, v / 100), cx = (it.w / 2 - it.px) / it.ps, cy = (it.h / 2 - it.py) / it.ps;
      it.ps = a;
      it.px = it.w / 2 - cx * a;
      it.py = it.h / 2 - cy * a;
    }, tag);
    each((q) => {
      q[g] = g === "cols" ? Math.max(1, Math.min(20, Math.round(v))) : typeof v === "number" ? lim : v;
    }, tag);
  };
  const pb = $("[data-pdf]", el2);
  if (pb) pb.onclick = () => A.pdf();
  const rb = $("[data-ready]", el2), pr = $("[data-pour]", el2);
  if (rb) rb.onclick = () => A.ready();
  if (pr) pr.onclick = () => A.pour();
  for (const b of $$("[data-col]", el2)) b.onclick = () => {
    const k = b.dataset.col;
    if (k === "color") return colour(b, look().color, (c, tag) => applyLook({ color: c }, tag), false);
    colour(b, it[k], (c, tag) => each((q) => {
      q[k] = c;
    }, tag), true);
  };
  for (const b of $$("[data-b]", el2)) b.onclick = () => {
    const [g, k] = b.dataset.b.split(".");
    if (g === "pa") applyLook({ align: k });
    else if (g === "fit") each((q) => q.type === "pic" && fitPicture(q, k));
    else if (g === "place") A.place(it.id);
    else if (g === "find") A.find();
    else if (g === "ptext") A.placeText(it.id);
    else if (g === "flow") A.autoflow(it.id);
    else if (g === "from") fromLadle(b, it);
    else if (g === "al") align(k, d, X3);
  };
}
function fromLadle(b, it) {
  const r = b.getBoundingClientRect(), O = [...P3.doc.pieces.filter((p) => !p.pat).map((p) => [p.name, () => A.source(it, { piece: p.id }), "", false, it.src?.piece === p.id, "frame"]), ...P3.doc.canvases.filter((c) => !c.pat).map((c) => [c.name, () => A.source(it, { canvas: c.id }), "", false, it.src?.canvas === c.id, "brush"])];
  L2.menu({ clientX: r.left, clientY: r.bottom + 2 }, O.length ? O : [[T2("nothing"), null, "", true]]);
}
async function fontMenu(i) {
  const r = i.getBoundingClientRect(), have = new Set(Object.keys(families())), N = [...new Set((await localFonts()).map((f2) => f2.family))].filter((n) => !have.has(n)).sort();
  insp();
  if (!N.length) return L2.toast(T2("no_fonts"), "warn");
  const q = await L2.ask(T2("more_fonts"), [{ label: T2("font"), type: "select", options: N, value: N[0] }, { type: "note", label: T2("font_note") }], T2("add"));
  if (q && await A.fonts(q[0])) {
    const s = families()[q[0]] || [];
    applyLook({ font: q[0], style: s.includes("Regular") ? "Regular" : s[0] });
  }
}
function align(k, d, X3) {
  const P0 = placeOf(X3[0].id), a = area(d, P0), xs = X3.map((i) => [i, placeOf(i.id)]), b = X3.length === 1 ? { x: P0.x + a.x, y: P0.y + a.y, r: P0.x + a.x + a.w, b: P0.y + a.y + a.h } : { x: Math.min(...xs.map(([i, p]) => p.x + i.x)), y: Math.min(...xs.map(([i, p]) => p.y + i.y)), r: Math.max(...xs.map(([i, p]) => p.x + i.x + i.w)), b: Math.max(...xs.map(([i, p]) => p.y + i.y + i.h)) };
  change(() => {
    for (const [i, p] of xs) {
      if (i.lock) continue;
      if (k === "l") i.x = b.x - p.x;
      if (k === "r") i.x = b.r - p.x - i.w;
      if (k === "ch") i.x = (b.x + b.r) / 2 - p.x - i.w / 2;
      if (k === "t") i.y = b.y - p.y;
      if (k === "b") i.y = b.b - p.y - i.h;
      if (k === "cv") i.y = (b.y + b.b) / 2 - p.y - i.h / 2;
    }
  });
}
var chosen = /* @__PURE__ */ new Set();
var dirty = /* @__PURE__ */ new Set();
var seen2 = null;
var timer = 0;
function pages() {
  const el2 = B.pages, d = D2();
  if (!d) {
    el2.innerHTML = `<div class="hint">${esc(T2("no_layout"))}</div>`;
    return;
  }
  const tw = 78, th = Math.round(tw * d.h / d.w), P_ = S2.parent ? [] : PL(), keep2 = el2.parentElement.scrollTop;
  chosen = new Set([...chosen].filter((i) => i < d.pages.length));
  el2.style.setProperty("--tw", tw + "px");
  const thumb = (i, p) => `<div class="prt" data-pg="${i}" draggable="true" title="${esc(T2("pg_tip"))}"><canvas width="${tw * 2}" height="${th * 2}" style="width:${tw}px;height:${th}px"></canvas><i>${esc(parentOf(d, d.pages[i])?.name || "")}</i>${i + (d.start ?? 1)}</div>`;
  const rows = [];
  for (const p of S2.parent ? d.pages.map((_, i) => ({ i, row: d.facing ? Math.floor((i + 1) / 2) : i, side: d.facing && i % 2 ? "L" : "R" })) : P_) (rows[p.row] ||= []).push(p);
  el2.innerHTML = `<div class="sect sm" style="margin-top:0">${esc(T2("parents"))}</div><div class="prm">${d.parents.map((m) => `<button data-m="${m.id}" draggable="true" class="${S2.parent === m.id ? "on" : ""}" title="${esc(T2("parent_tip"))}">${ic2("layers", 13)} ${esc(m.name)}</button>`).join("")}<button data-madd title="${esc(T2("parent_add"))}">${ic2("plus", 13)}</button></div><div class="row" style="margin:8px 0"><span class="muted grow">${esc(T2("n_of", { n: d.pages.length }))}</span><button data-add title="${esc(T2("add_page"))}">${ic2("plus", 14)}</button><button data-rm title="${esc(T2("rm_page"))}">${ic2("trash-2", 14)}</button></div><div class="prth">${rows.map((R) => `<div class="prsp ${R.length === 1 && d.facing ? "lone " + R[0].side : ""}">${R.map((p) => thumb(p.i, p)).join("")}</div>`).join("")}</div>`;
  el2.parentElement.scrollTop = keep2;
  for (const b of $$("[data-m]", el2)) {
    b.onclick = () => A.parent(S2.parent === b.dataset.m ? null : b.dataset.m);
    b.oncontextmenu = (e) => {
      e.preventDefault();
      e.stopPropagation();
      parentMenu(e, d.parents.find((m) => m.id === b.dataset.m));
    };
    b.ondragstart = (e) => {
      e.dataTransfer.setData("text/x-parent", b.dataset.m);
    };
  }
  $("[data-madd]", el2).onclick = () => {
    const was = d.parents[0], m = { ...structuredClone(was || { m: { t: 36, b: 36, i: 36, o: 36 }, cols: 1, gap: 12 }), id: nid("m"), name: "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").find((c) => !d.parents.some((q) => q.name === c)) || "P" + (d.parents.length + 1), L: [], R: [] };
    delete m.guides;
    change(() => d.parents.push(m));
    A.parent(m.id);
  };
  $("[data-add]", el2).onclick = () => A.addPages(1, (chosen.size ? Math.max(...chosen) : S2.parent ? d.pages.length - 1 : current()) + 1);
  $("[data-rm]", el2).onclick = () => {
    A.dropPages(chosen.size ? [...chosen] : [current()]);
    chosen.clear();
  };
  seen2?.disconnect();
  seen2 = new IntersectionObserver((E) => {
    for (const e of E) {
      const i = +e.target.dataset.pg;
      if (e.isIntersecting) {
        dirty.add(i);
        paintSoon();
      }
    }
  }, { rootMargin: "60px" });
  for (const t of $$("[data-pg]", el2)) {
    const i = +t.dataset.pg;
    seen2.observe(t);
    t.onclick = (e) => {
      if (e.shiftKey && chosen.size) {
        const a = Math.min(...chosen);
        chosen = new Set(Array.from({ length: Math.abs(i - a) + 1 }, (_, k) => Math.min(a, i) + k));
      } else if (e.ctrlKey || e.metaKey) chosen.has(i) ? chosen.delete(i) : chosen.add(i);
      else chosen = /* @__PURE__ */ new Set([i]);
      if (S2.parent) A.parent(null);
      fitTo(i, e.detail > 1);
      here();
    };
    t.oncontextmenu = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!chosen.has(i)) chosen = /* @__PURE__ */ new Set([i]);
      here();
      pageMenu(e, i);
    };
    t.ondragstart = (e) => {
      if (!chosen.has(i)) chosen = /* @__PURE__ */ new Set([i]);
      e.dataTransfer.setData("text/x-page", "1");
    };
    t.ondragover = (e) => {
      e.preventDefault();
      e.stopPropagation();
      t.classList.add("drop");
    };
    t.ondragleave = () => t.classList.remove("drop");
    t.ondrop = (e) => {
      e.preventDefault();
      e.stopPropagation();
      t.classList.remove("drop");
      const m = e.dataTransfer.getData("text/x-parent");
      if (m) {
        const Z = chosen.has(i) ? [...chosen] : [i];
        change(() => {
          for (const k of Z) d.pages[k].parent = m;
        });
      } else if (e.dataTransfer.getData("text/x-page")) {
        A.movePages([...chosen].sort((a, b) => a - b), i);
        chosen.clear();
      }
    };
  }
  here();
}
var paintSoon = () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const d = D2();
    if (!d) return;
    const all3 = /* @__PURE__ */ new Map();
    all3.still = /* @__PURE__ */ new Map();
    for (const p of d.pages) for (const i of p.items) all3.set(i.id, i);
    for (const m of d.parents) for (const s of ["L", "R"]) for (const i of m[s]) all3.set(i.id, i);
    const was = S2.parent;
    S2.parent = null;
    const PL2 = PL();
    S2.parent = was;
    for (const i of dirty) {
      const c = $(`[data-pg="${i}"] canvas`, B.pages), p = PL2.find((q) => q.i === i);
      if (!c || !p) continue;
      const x = c.getContext("2d"), z = c.width / d.w;
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, c.width, c.height);
      x.setTransform(z, 0, 0, z, 0, 0);
      drawPage(x, d, p, all3, z);
    }
    dirty.clear();
  }, 120);
};
function here() {
  const c = S2.parent ? -1 : current();
  for (const t of $$("[data-pg]", B.pages)) t.classList.toggle("on", chosen.size > 1 ? chosen.has(+t.dataset.pg) : +t.dataset.pg === c);
}
function pageMenu(e, i) {
  const d = D2(), Z = [...chosen];
  L2.menu(e, [[T2("add_before"), () => A.addPages(1, i), "", false, false, "plus"], [T2("add_after"), () => A.addPages(1, i + 1)], [T2("dup_page"), () => change(() => {
    const q = d.pages[i], all3 = duplicatePage(d, q);
    d.pages.splice(i + 1, 0, all3);
  }), "", false, false, "copy"], null, ...d.parents.map((m) => [T2("use_parent", { name: m.name }), () => change(() => {
    for (const k of Z) d.pages[k].parent = m.id;
  }), "", false, d.pages[i].parent === m.id, "layers"]), [T2("no_parent"), () => change(() => {
    for (const k of Z) d.pages[k].parent = null;
  }), "", false, !d.pages[i].parent], null, [T2("rm_page"), () => {
    A.dropPages(Z);
    chosen.clear();
  }, "", false, false, "trash-2"]]);
}
function parentMenu(e, m) {
  const d = D2();
  L2.menu(e, [[T2("edit_parent"), () => A.parent(m.id), "", false, false, "pencil"], [T2("rename"), async () => {
    const r = await L2.ask(T2("rename"), [{ label: T2("name"), value: m.name }]);
    if (r?.[0].trim()) change(() => {
      m.name = r[0].trim();
    });
  }], [T2("use_all"), () => change(() => {
    for (const p of d.pages) p.parent = m.id;
  })], null, [T2("del_parent"), () => {
    if (S2.parent === m.id) A.parent(null);
    change(() => {
      d.parents.splice(d.parents.indexOf(m), 1);
      for (const p of d.pages) if (p.parent === m.id) p.parent = d.parents[0]?.id || null;
    });
  }, "", d.parents.length < 2, false, "trash-2"]]);
}
function initPanels(ladle, words3, boxes, act2) {
  L2 = ladle;
  T2 = words3;
  B = boxes;
  A = act2;
  let wait = 0, held2 = false, late2 = false;
  B.insp.addEventListener("pointerdown", () => {
    held2 = true;
  }, true);
  addEventListener("pointerup", () => setTimeout(() => {
    held2 = false;
    if (late2) {
      late2 = false;
      insp();
    }
  }), true);
  const live = () => {
    const it = items()[0];
    if (!it) return;
    for (const k of ["x", "y", "w", "h"]) {
      const i = $(`[data-k="${k}"]`, B.insp);
      if (i && items().length === 1) i.value = mm(it[k]);
    }
  };
  return { insp: () => {
    if (held2) late2 = true;
    else insp();
  }, live, here, pages: () => {
    clearTimeout(wait);
    wait = setTimeout(pages, S2.edit ? 500 : 30);
  }, bold(k) {
    const t = look();
    if (!t) return;
    const has = new RegExp(k === "Bold" ? "Bold" : "Italic").test(t.style), b = /Bold/.test(t.style), i = /Italic/.test(t.style), nb = k === "Bold" ? !has : b, ni = k === "Italic" ? !has : i, want = [nb && "Bold", ni && "Italic"].filter(Boolean).join(" ") || "Regular";
    if ((families()[t.font] || []).includes(want)) applyLook({ style: want });
    else L2.toast(T2("no_style", { font: t.font, style: want }), "warn");
  } };
}

// src/styles.js
var styles_exports = {};
__export(styles_exports, {
  apply: () => apply,
  clear: () => clear,
  close: () => close,
  edit: () => edit,
  initStyles: () => initStyles,
  refresh: () => refresh,
  styles: () => styles
});
import { ic as ic3 } from "/js/icons.js";
import { $ as $2, $$ as $$2, esc as esc2 } from "/js/ui.js";
var { S: S3, D: D3 } = view_exports;
var L3 = null;
var T3 = null;
var el = null;
var open = null;
var win = null;
var targets2 = () => {
  const d = D3(), E = S3.edit;
  if (E) return [[d.stories[E.story], Math.min(E.a, E.b), Math.max(E.a, E.b)]];
  return [...new Set(items().filter((i) => i.type === "text").map((i) => i.story))].map((k) => [d.stories[k], 0, d.stories[k].text.length]);
};
var here2 = () => {
  const Z = targets2()[0];
  if (!Z) return null;
  const [s, a, b] = Z, E = S3.edit, r = E?.look || runAt(s, a === b ? Math.max(0, a - 1) : a);
  return { para: s.paras[paraAt(s, a)]?.ps, char: r.cs || null, over: targets2().some(([q, x, y]) => overrides(q, x, y)) || !!E?.look?.ov };
};
function sample(c, lk, name) {
  const F = fontNow(lk.font || BASE.font, lk.style || BASE.style), r = devicePixelRatio || 1, W3 = c.clientWidth || 150, z = Math.max(11, Math.min(17, lk.size || 13));
  c.width = W3 * r;
  c.height = 24 * r;
  if (!F) return;
  const x = c.getContext("2d");
  x.scale(r, r);
  x.fillStyle = getComputedStyle(c).color;
  let px = 1;
  const t = lk.caps === "all" ? name.toUpperCase() : name;
  for (const [g, a] of F.line(t)) {
    let p = F.paths.get(g);
    if (!p) F.paths.set(g, p = new Path2D(F.font.glyphToPath(g)));
    x.save();
    x.translate(px, 17);
    x.scale(z / F.u, -z / F.u);
    x.fill(p);
    x.restore();
    px += a * z / F.u;
    if (px > W3) break;
  }
  if (lk.under) x.fillRect(1, 19, Math.min(px, W3), 1);
  if (lk.color && lk.color[3] + lk.color[0] + lk.color[1] + lk.color[2] && !(lk.color[3] === 100)) {
    x.fillStyle = css(lk.color);
    x.fillRect(W3 - 9, 8, 8, 8);
  }
}
function styles() {
  const d = D3();
  if (!d) {
    el.innerHTML = `<div class="hint">${esc2(T3("no_layout"))}</div>`;
    return;
  }
  const h = here2(), list = (kind2) => d.styles[kind2].map((s) => `<div class="prst ${h?.[kind2] === s.id ? "on" : ""}" data-${kind2}="${s.id}" title="${esc2(T3("st_tip"))}"><canvas data-user></canvas>${kind2 === "para" && h?.para === s.id && h.over ? `<b title="${esc2(T3("st_over"))}">+</b>` : ""}<button class="ghost" data-ed title="${esc2(T3("st_edit"))}">${ic3("pencil", 12)}</button></div>`).join("");
  el.innerHTML = `<div class="prh"><span class="sect sm">${esc2(T3("st_para"))}</span><button data-clear ${h?.over ? "" : "disabled"} title="${esc2(T3("st_clear_tip"))}">${ic3("eraser", 13)} ${esc2(T3("st_clear"))}</button><button data-new="para" title="${esc2(T3("st_new"))}">${ic3("plus", 13)}</button></div>${list("para")}<div class="prh"><span class="sect sm">${esc2(T3("st_char"))}</span><button data-new="char" title="${esc2(T3("st_new"))}">${ic3("plus", 13)}</button></div><div class="prst ${h && !h.char ? "on" : ""}" data-char=""><span>${esc2(T3("none"))}</span></div>${list("char")}`;
  for (const k of ["para", "char"]) for (const r of $$2(`[data-${k}]`, el)) {
    const id = r.dataset[k], s = d.styles[k].find((q) => q.id === id);
    if (s) sample($2("canvas", r), k === "para" ? paraLook(d, { ps: id }) : styleLook(d, "char", id), s.name);
    r.onmousedown = (e) => e.preventDefault();
    r.onclick = (e) => {
      if (e.target.closest("[data-ed]")) return edit(k, id);
      apply(k, id, e.altKey);
    };
    if (s) {
      r.ondblclick = () => edit(k, id);
      r.oncontextmenu = (e) => {
        e.preventDefault();
        e.stopPropagation();
        menu(e, k, s);
      };
    }
  }
  $2("[data-clear]", el).onmousedown = (e) => e.preventDefault();
  $2("[data-clear]", el).onclick = clear;
  for (const b of $$2("[data-new]", el)) b.onclick = () => create(b.dataset.new);
}
function apply(kind2, id, bare = false) {
  const Z = targets2();
  if (!Z.length) return L3.toast(T3("st_select"), "warn");
  const E = S3.edit;
  if (kind2 === "char" && E && E.a === E.b) {
    const r = E.look || runAt(Z[0][0], Math.max(0, E.a - 1));
    E.look = { ov: r.ov, cs: id || void 0 };
    return styles();
  }
  change(() => {
    for (const [s, a, b] of Z) {
      if (kind2 === "para") {
        setPara(s, a, b, id);
        if (bare) clearOverrides(s, ...paraSpan(s, a, b));
      } else setChar(s, a, b, id);
    }
  });
}
function clear() {
  const Z = targets2();
  if (!Z.length) return;
  if (S3.edit?.look) S3.edit.look = null;
  change(() => {
    for (const [s, a, b] of Z) clearOverrides(s, a, b);
  });
}
function create(kind2) {
  const d = D3(), h = here2(), id = nid("t"), Z = targets2();
  let p = {};
  if (h && kind2 === "para") {
    const [s, a] = Z[0];
    p = { ...s.paras[paraAt(s, a)]?.ov, ...runAt(s, a).cs ? {} : runAt(s, a).ov };
  }
  if (h && kind2 === "char") p = { ...runAt(Z[0][0], Z[0][1]).ov };
  change(() => {
    d.styles[kind2].push({ id, name: styleName(d, kind2, T3(kind2 === "para" ? "st_para1" : "st_char1")), based: kind2 === "para" ? h?.para || "body" : null, p });
    if (h) for (const [s, a, b] of Z) {
      if (kind2 === "para") {
        setPara(s, a, b, id);
        clearOverrides(s, ...paraSpan(s, a, b));
      } else if (b > a) setChar(s, a, b, id);
    }
  });
  edit(kind2, id);
}
function menu(e, kind2, s) {
  const d = D3(), h = here2();
  L3.menu(e, [[T3("st_edit"), () => edit(kind2, s.id), "", false, false, "pencil"], [T3("dup"), () => change(() => {
    const c = { ...structuredClone(s), id: nid("t"), name: styleName(d, kind2, s.name) };
    d.styles[kind2].splice(d.styles[kind2].indexOf(s) + 1, 0, c);
  }), "", false, false, "copy"], ...kind2 === "para" ? [[T3("st_bare"), () => apply("para", s.id, true), "Alt+" + T3("click"), !h], [T3("st_redefine"), () => change(() => {
    const [q, a] = targets2()[0];
    redefine(d, q, a);
  }), "", h?.para !== s.id || !h.over, "refresh-cw"]] : [], null, [T3("del"), () => {
    if (open?.id === s.id) close();
    change(() => dropStyle(d, kind2, s.id));
  }, "", s.id === "body", false, "trash-2"]]);
}
function close(back = false) {
  if (!win) return;
  const o = open;
  win.remove();
  win = null;
  open = null;
  if (back && o) {
    const d = D3(), i = d?.styles[o.kind].findIndex((s) => s.id === o.id);
    if (i >= 0 && JSON.stringify(d.styles[o.kind][i]) !== o.was) change(() => {
      d.styles[o.kind][i] = JSON.parse(o.was);
    });
  }
}
function edit(kind2, id) {
  close();
  const s = D3().styles[kind2].find((q) => q.id === id);
  if (!s) return;
  open = { kind: kind2, id, was: JSON.stringify(s) };
  win = document.createElement("div");
  win.className = "prwin";
  document.body.appendChild(win);
  win.style.left = innerWidth - 336 + "px";
  win.style.top = "52px";
  draw2();
}
function refresh() {
  if (!open) return;
  if (!S3.on || !D3()?.styles[open.kind].some((s) => s.id === open.id)) return close();
  if (!win.contains(document.activeElement) || !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) draw2();
}
var held = false;
var late = false;
addEventListener("pointerdown", (e) => {
  held = !!win?.contains(e.target);
}, true);
addEventListener("pointerup", () => setTimeout(() => {
  held = false;
  if (late) {
    late = false;
    if (win) draw2();
  }
}), true);
function draw2() {
  if (held) {
    late = true;
    return;
  }
  const d = D3(), { kind: kind2, id } = open, s = d.styles[kind2].find((q) => q.id === id), para = kind2 === "para", lk = para ? paraLook(d, { ps: id }) : styleLook(d, "char", id), own3 = (k) => k in s.p, mm2 = (v) => +((v || 0) / MM).toFixed(2), keep2 = $2(".prb", win)?.scrollTop || 0, Fm = families(), fam = lk.font || BASE.font;
  const lab2 = (k, t) => `<span class="${own3(k) ? "own" : ""}" ${own3(k) ? `data-reset="${k}" title="${esc2(T3("st_reset"))}"` : ""}>${esc2(t)}${own3(k) ? " \xD7" : ""}</span>`, num2 = (k, t, v, step = 0.5, min = "") => `<label>${lab2(k, t)}<input type="number" data-k="${k}" value="${v ?? ""}" placeholder="\u2014" step="${step}" ${min === "" ? "" : `min="${min}"`}></label>`, sel = (k, t, O) => `<label>${lab2(k, t)}<select data-k="${k}">${(lk[k] === void 0 ? [["", "\u2014"]] : []).concat(O).map(([a, b]) => `<option value="${esc2(a)}" ${String(lk[k] ?? "") === String(a) ? "selected" : ""}>${esc2(b)}</option>`).join("")}</select></label>`, ck2 = (k, t) => `<label class="ck"><input type="checkbox" data-k="${k}" ${lk[k] ? "checked" : ""}> ${lab2(k, t)}</label>`, cs = (v) => `<select data-cs><option value="">${esc2(T3("none"))}</option>${d.styles.char.map((c) => `<option value="${c.id}" ${c.id === v ? "selected" : ""}>${esc2(c.name)}</option>`).join("")}</select>`, R = para ? rulesOf(d, id) : null;
  win.innerHTML = `<div class="prw"><b>${esc2(T3(para ? "st_para1" : "st_char1"))}</b><span class="grow"></span><span class="muted tiny">${esc2(T3("st_live"))}</span></div><div class="prb"><div class="prg"><label><span>${esc2(T3("name"))}</span><input data-name value="${esc2(s.name)}"></label><label><span>${esc2(T3("st_based"))}</span><select data-based><option value="">${esc2(T3("none"))}</option>${d.styles[kind2].filter((q) => q.id !== id && canBase(d, kind2, id, q.id)).map((q) => `<option value="${q.id}" ${q.id === s.based ? "selected" : ""}>${esc2(q.name)}</option>`).join("")}</select></label>${para ? `<label><span>${esc2(T3("st_next"))}</span><select data-next><option value="">${esc2(T3("st_same"))}</option>${d.styles.para.filter((q) => q.id !== id).map((q) => `<option value="${q.id}" ${q.id === s.next ? "selected" : ""}>${esc2(q.name)}</option>`).join("")}</select></label>` : ""}</div>
  <div class="sect sm">${esc2(T3("type"))}</div><div class="prg">${sel("font", T3("font"), [.../* @__PURE__ */ new Set([...Object.keys(Fm), fam])].map((k) => [k, k]))}${sel("style", T3("style"), [.../* @__PURE__ */ new Set([...Fm[fam] || [], ...lk.style ? [lk.style] : []])].map((k) => [k, k]))}${num2("size", T3("pt_size"), lk.size, 0.5, 1)}${num2("lead", T3("lead0"), lk.lead, 0.5, 0)}${num2("track", T3("track"), lk.track, 5)}<label>${lab2("color", T3("colour"))}<button class="prc ${lk.color ? "" : "none"}" data-color ${lk.color ? `style="background:${css(lk.color)}"` : ""}></button></label>${sel("caps", T3("caps"), [["", T3("caps_")], ["all", T3("caps_all")], ["small", T3("caps_small")]])}${sel("pos", T3("pos"), [["", T3("pos_")], ["super", T3("pos_super")], ["sub", T3("pos_sub")]])}${ck2("under", T3("under"))}</div>
  ${para ? `<div class="sect sm">${esc2(T3("para"))}</div><div class="prg">${sel("align", T3("align"), ["left", "center", "right", "justify"].map((k) => [k, T3("a_" + k)]))}${sel("lang", T3("lang"), LANGS.map((k) => [k, T3("l_" + k)]))}${num2("left", T3("ind_l"), mm2(lk.left))}${num2("right", T3("ind_r"), mm2(lk.right))}${num2("first", T3("first"), mm2(lk.first))}<span></span>${num2("before", T3("before"), mm2(lk.before), 0.5, 0)}${num2("after", T3("after"), mm2(lk.after), 0.5, 0)}${ck2("hyph", T3("hyph"))}${ck2("grid", T3("to_grid"))}${ck2("keep", T3("keep"))}${ck2("stick", T3("stick"))}${sel("brk", T3("brk"), ["", "col", "frame", "right"].map((k) => [k, T3("brk_" + k)]))}${num2("sink", T3("sink"), mm2(lk.sink), 1, 0)}${num2("drop", T3("drop"), lk.drop, 1, 0)}<label class="ck"><input type="checkbox" data-head ${s.head ? "checked" : ""}> <span>${esc2(T3("is_head"))}</span></label></div>
  <div class="prh"><span class="sect sm">GREP</span><button data-gadd>${ic3("plus", 13)}</button></div><div class="muted tiny">${esc2(T3("grep_text"))}</div>${R.grep.map((g, i) => {
    let bad = "";
    try {
      g.re && grep(g.re);
    } catch (e) {
      bad = e.message;
    }
    return `<div class="prr" data-g="${i}"><input data-re value="${esc2(g.re)}" spellcheck="false" placeholder="\\d+" class="${bad ? "bad" : ""}" title="${esc2(bad)}">${cs(g.cs)}<button class="ghost" data-pre title="${esc2(T3("grep_ready"))}">${ic3("chevron-down", 13)}</button><button class="ghost" data-x title="${esc2(T3("del"))}">${ic3("x", 13)}</button></div>${bad ? `<div class="prwarn tiny">${esc2(bad)}</div>` : ""}`;
  }).join("")}
  <div class="prh"><span class="sect sm">${esc2(T3("nested"))}</span><button data-nadd>${ic3("plus", 13)}</button></div><div class="muted tiny">${esc2(T3("nested_text"))}</div>${R.nest.map((n, i) => `<div class="prr" data-n="${i}">${cs(n.cs)}<input type="number" data-nn min="1" value="${n.n}"><select data-to>${["char", "word", "sentence", "text"].map((k) => `<option value="${k}" ${n.to === k ? "selected" : ""}>${esc2(T3("n_" + k))}</option>`).join("")}</select>${n.to === "text" ? `<input data-ch value="${esc2(n.ch || ":")}" style="width:34px">` : ""}<button class="ghost" data-x title="${esc2(T3("del"))}">${ic3("x", 13)}</button></div>`).join("")}` : ""}</div>
  <div class="row end"><button data-cancel>${esc2(T3("cancel"))}</button><button class="primary" data-ok>${esc2(T3("done"))}</button></div>`;
  $2(".prb", win).scrollTop = keep2;
  const now = () => D3().styles[kind2].find((q) => q.id === id), put2 = (f2, tag = "style" + id) => change(() => f2(now()), tag), set = (k, v) => put2((q) => {
    if (v === void 0) delete q.p[k];
    else q.p[k] = v;
  });
  for (const i of $$2("[data-k]", win)) {
    const k = i.dataset.k, read4 = () => i.type === "checkbox" ? i.checked : i.type === "number" ? i.value === "" ? void 0 : /left|right|first|before|after|sink/.test(k) ? +i.value * MM : Math.max(i.min === "" ? -1e9 : +i.min, +i.value) : i.value;
    if (i.type === "number") i.oninput = () => set(k, read4());
    i.onchange = () => {
      const v = read4();
      if (k === "font") put2((q) => {
        q.p.font = v;
        const St = families()[v] || [];
        if (!St.includes(lk.style)) q.p.style = St.includes("Regular") ? "Regular" : St[0];
      });
      else set(k, v);
      draw2();
    };
  }
  for (const r of $$2("[data-reset]", win)) r.onclick = (e) => {
    e.preventDefault();
    set(r.dataset.reset, void 0);
    draw2();
  };
  $2("[data-name]", win).onchange = (e) => put2((q) => {
    q.name = e.target.value.trim() || q.name;
  });
  $2("[data-based]", win).onchange = (e) => {
    put2((q) => {
      q.based = e.target.value || null;
    });
    draw2();
  };
  $2("[data-color]", win).onclick = (e) => colour(e.currentTarget, lk.color, (c) => {
    set("color", c);
  }, false, draw2);
  $2("[data-ok]", win).onclick = () => close();
  $2("[data-cancel]", win).onclick = () => close(true);
  win.onkeydown = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close(true);
    }
  };
  place(win, $2(".prw", win));
  if (!para) return;
  $2("[data-head]", win).onchange = (e) => put2((q) => {
    if (e.target.checked) q.head = true;
    else delete q.head;
  });
  $2("[data-next]", win).onchange = (e) => put2((q) => {
    if (e.target.value) q.next = e.target.value;
    else delete q.next;
  });
  const list = (k, f2) => {
    put2((q) => {
      const A2 = structuredClone(rulesOf(D3(), id)[k]);
      f2(A2);
      q[k] = A2;
    });
  };
  $2("[data-gadd]", win).onclick = () => {
    list("grep", (A2) => A2.push({ re: "", cs: d.styles.char[0]?.id || null }));
    draw2();
    $$2("[data-re]", win).at(-1)?.focus();
  };
  $2("[data-nadd]", win).onclick = () => {
    list("nest", (A2) => A2.push({ cs: d.styles.char[0]?.id || null, n: 1, to: "word" }));
    draw2();
  };
  for (const r of $$2("[data-g]", win)) {
    const i = +r.dataset.g, re = $2("[data-re]", r);
    re.oninput = () => {
      list("grep", (A2) => {
        A2[i].re = re.value;
      });
      try {
        re.value && grep(re.value);
        re.classList.remove("bad");
      } catch {
        re.classList.add("bad");
      }
    };
    re.onchange = draw2;
    $2("[data-cs]", r).onchange = (e) => list("grep", (A2) => {
      A2[i].cs = e.target.value || null;
    });
    $2("[data-x]", r).onclick = () => {
      list("grep", (A2) => A2.splice(i, 1));
      draw2();
    };
    $2("[data-pre]", r).onclick = (e) => {
      const b = e.currentTarget.getBoundingClientRect();
      L3.menu({ clientX: b.left, clientY: b.bottom }, READY.map(([k, x]) => [T3("g_" + k), () => {
        list("grep", (A2) => {
          A2[i].re = x;
        });
        draw2();
      }, x.length < 22 ? x : ""]));
    };
  }
  for (const r of $$2("[data-n]", win)) {
    const i = +r.dataset.n;
    $2("[data-cs]", r).onchange = (e) => list("nest", (A2) => {
      A2[i].cs = e.target.value || null;
    });
    $2("[data-nn]", r).oninput = (e) => list("nest", (A2) => {
      A2[i].n = Math.max(1, Math.round(+e.target.value || 1));
    });
    $2("[data-to]", r).onchange = (e) => {
      list("nest", (A2) => {
        A2[i].to = e.target.value;
        if (A2[i].to === "text") A2[i].ch ||= ":";
      });
      draw2();
    };
    const c = $2("[data-ch]", r);
    if (c) c.oninput = () => c.value && list("nest", (A2) => {
      A2[i].ch = c.value;
    });
    $2("[data-x]", r).onclick = () => {
      list("nest", (A2) => A2.splice(i, 1));
      draw2();
    };
  }
}
var READY = [["num", "\\d+"], ["caps", "\\b[[:upper:]]{2,}\\b"], ["quote", '[\u201C"\xAB].+?[\u201D"\xBB]'], ["paren", "\\(.+?\\)"], ["ord", "(?<=\\d)(st|nd|rd|th|\xBA|\xAA)\\b"], ["first", "^\\w+"], ["colon", "^.+?:"], ["mail", "[\\w.-]+@[\\w.-]+\\w"], ["web", "(https?://|www\\.)[\\w./?=&%#-]+"]];
function initStyles(ladle, words3, box3) {
  L3 = ladle;
  T3 = words3;
  el = box3;
}

// src/fill.js
function fill(d, s, spare = false) {
  let made = 0;
  const all3 = () => {
    const m = /* @__PURE__ */ new Map();
    for (const [q] of allItems(d)) m.set(q.id, q);
    return m;
  }, sid = Object.keys(d.stories).find((k) => d.stories[k] === s), res = () => textOf(d, findItem(d, s.frames.at(-1))[0], "", all3()), fresh = [], added = /* @__PURE__ */ new Set();
  let r = res();
  for (let k = 0; k < 300 && r.res.over >= 0 && made < 2e3; k++) {
    const last = s.frames.at(-1), at3 = d.pages.findIndex((p) => p.items.some((q2) => q2.id === last));
    if (at3 < 0) return made;
    const lines = r.res.lines.filter((l) => l.frame === last), per = fresh.length && lines.length ? Math.max(200, lines.at(-1).b - lines[0].a) : 1500, n = Math.max(1, Math.min(300, Math.ceil((s.text.length - r.res.over) / per))), N = [];
    let q = at3 + 1;
    while (N.length < n && d.pages[q] && !d.pages[q].items.length) N.push(d.pages[q++]);
    if (N.length < n) {
      const Q = addPages(d, n - N.length, q, d.pages[at3].parent);
      made += Q.length;
      for (const p of Q) added.add(p);
      N.push(...Q);
    }
    const PL2 = places(d);
    for (const pg of N) {
      const p = PL2.find((v) => v.page === pg), f2 = newItem("text", { ...area(d, p), cols: p.cols, gap: p.gap, story: sid });
      pg.items.push(f2);
      s.frames.push(f2.id);
      fresh.push(pg);
    }
    r = res();
  }
  for (const pg of [...fresh].reverse()) {
    const f2 = pg.items[0];
    if (r.frames.get(f2.id)?.lines.length) break;
    s.frames.pop();
    if (added.has(pg)) {
      d.pages.splice(d.pages.indexOf(pg), 1);
      made--;
    } else pg.items = [];
  }
  if (spare) for (let k = s.frames.length - 1; k > 0; k--) {
    const id = s.frames[k];
    if (r.frames.get(id)?.lines.length) break;
    const i = d.pages.findIndex((p) => p.items.some((q) => q.id === id));
    if (i < 0 || d.pages[i].items.length > 1) break;
    s.frames.pop();
    d.pages.splice(i, 1);
    made--;
  }
  return made;
}

// src/presetui.js
import { checkpoint as checkpoint2, P as P4 } from "/js/core/doc.js";
import { ic as ic4 } from "/js/icons.js";
import { pickFile, $ as $3, $$ as $$3, esc as esc3 } from "/js/ui.js";

// src/presets.js
var K = (k) => [0, 0, 0, k];
var CR = "Crimson Text";
var LA = "Lato";
var DM = "DM Serif Display";
var BN = "Bebas Neue";
var IN = "Inter";
var SG = "Space Grotesk";
var ROLES = { first: ["body", { first: 0 }], h1: ["body", { align: "left", hyph: false, first: 0, stick: true, keep: true }], h2: ["h1", { brk: "", sink: 0, before: 14, after: 4 }], h3: ["h2", { before: 10, after: 2 }], quote: ["body", { first: 0, left: 14, right: 14, before: 7, after: 7 }], list: ["body", { left: 14, first: -14 }], note: ["body", { first: 0 }], caption: ["body", { first: 0, align: "left", hyph: false }], title: ["h1", { brk: "", sink: 0 }], author: ["caption", {}], head: ["caption", { lang: "en-us" }], folio: ["caption", {}], stand: ["h1", { brk: "", sink: 0, stick: false }], byline: ["caption", {}], pull: ["h1", { brk: "", sink: 0, stick: false }], kicker: ["caption", { stick: true }], toc: ["body", { first: 0, align: "left", hyph: false }], price: ["caption", {}] };
var NEXT = { h1: "first", h2: "first", h3: "first", first: "body", quote: "first", kicker: "h1", stand: "byline" };
var Kit = class {
  constructor(o) {
    const { w, h, m, cols = 1, gap = 5, facing = true, lang, T: T8, it, bleed = 3 } = o;
    this.o = o;
    this.it = it;
    const q = (v) => v * MM;
    this.d = newLayout({ w: q(w), h: q(h), facing, m: { t: q(m[0]), b: q(m[1]), i: q(m[2]), o: q(m[3]) }, cols, gap: q(gap), bleed: q(bleed), lang });
    const d = this.d;
    d.preset = o.id;
    this.T = T8;
    this.lang = lang;
    this.A = d.parents[0];
    this.B = { ...structuredClone(this.A), id: nid("m"), name: "B", L: [], R: [] };
    d.parents.push(this.B);
  }
  /** the styles: body = its look, rest = role → look (null: not in this layout) */
  styles(body, rest2) {
    rest2 = { first: {}, h1: {}, h2: {}, h3: {}, quote: {}, list: {}, note: {}, caption: {}, ...rest2 };
    const d = this.d, T8 = this.T;
    d.styles.para = [{ id: "body", role: "body", name: T8("sr_body"), based: null, p: { hyph: true, lang: this.lang, keep: true, ...body } }];
    for (const [r, [based, p]] of Object.entries(ROLES)) {
      if (!(r in rest2)) continue;
      const L8 = { ...p, ...rest2[r] };
      if (L8.lang) L8.lang = this.lang;
      const has = (k) => d.styles.para.some((s) => s.id === k);
      d.styles.para.push({ id: r, role: r, name: T8("sr_" + r), based: has(based) ? based : "body", p: L8, ...r === "h1" ? { head: true } : {} });
    }
    for (const s of d.styles.para) if (NEXT[s.id] && d.styles.para.some((q) => q.id === NEXT[s.id])) s.next = NEXT[s.id];
    for (const [n, st] of [["i", "Italic"], ["b", "Bold"], ["bi", "Bold Italic"]]) d.styles.char.push({ id: "c" + n, name: T8("sn_" + n), based: null, p: { style: st } });
    d.grid = { start: d.parents[0].m.t, step: body.lead || body.size * 1.2 };
  }
  /** pages with this parent */
  page(par = this.B) {
    return addPages(this.d, 1, this.d.pages.length, par.id)[0];
  }
  /** text: parts = [[style, text]…]; boxes = one [list, x, y, w, h, options] or several linked ones */
  text(boxes, parts) {
    const d = this.d, B2 = typeof boxes[1] === "number" ? [boxes] : boxes, k = nid("s"), s = { text: "", runs: [], paras: [], frames: [] };
    parts.forEach(([ps, t, cs], i) => {
      const u = (i ? "\n" : "") + t;
      s.text += u;
      s.runs.push({ n: u.length, ...cs ? { cs } : {} });
      s.paras.push({ ps });
    });
    d.stories[k] = s;
    for (const [L8, x, y, w, h, o = {}] of B2) {
      const q = newItem("text", { x: x * MM, y: y * MM, w: w * MM, h: h * MM, story: k, ...o, ...o.gap ? { gap: o.gap * MM } : {}, ...o.inset ? { inset: o.inset * MM } : {} });
      L8.push(q);
      s.frames.push(q.id);
    }
    return k;
  }
  pic(L8, x, y, w, h, fill2 = K(12), o = {}) {
    const q = newItem("pic", { x: x * MM, y: y * MM, w: w * MM, h: h * MM, fill: fill2, ...o });
    L8.push(q);
    return q;
  }
  rect(L8, x, y, w, h, fill2, o = {}) {
    const q = newItem("rect", { x: x * MM, y: y * MM, w: w * MM, h: h * MM, fill: fill2, ...o });
    L8.push(q);
    return q;
  }
  line(L8, x, y, w, h = 0, sw = 0.5, stroke = K(100), o = {}) {
    const q = newItem("line", { x: x * MM, y: y * MM, w: w * MM, h: h * MM, stroke, sw, ...o });
    L8.push(q);
    return q;
  }
  /** page numbers and running heads of a book. head, foot = distance from the edge in mm or 0; side: 'out' | 'mid' */
  running({ head = 0, foot: foot2 = 0, side = "mid", both = false, rule: rule2 = 0 }) {
    const { w, h, m } = this.o, A2 = this.A;
    for (const s of ["L", "R"]) {
      const l = s === "L" ? m[3] : m[2], W3 = w - m[2] - m[3], put2 = (y, parts, al, quiet) => {
        const k = this.text([A2[s], l, y, W3, 6, { quiet }], parts);
        if (al) this.d.stories[k].paras[0].ov = { align: al };
      }, out = s === "L" ? "left" : "right", inn = s === "L" ? "right" : "left";
      if (head) put2(head, [["head", both ? s === "L" ? `${PAGE_NO}\u2003${TITLE}` : `${CHAPTER}\u2003${PAGE_NO}` : s === "L" ? TITLE : CHAPTER]], side === "mid" ? "center" : out, true);
      if (rule2) this.line(A2[s], l, head + rule2, W3, 0, 0.4, K(100), { quiet: true });
      if (foot2) put2(h - foot2, [["folio", PAGE_NO]], side === "mid" ? "center" : out, "blank");
      void inn;
    }
  }
};
var SAMPLE = {
  it: {
    verse: [["Il pane sa di notte,", "di mani che non dormono,", "di una luce lasciata accesa", "per chi torna tardi."], ["Lo spezzi e fa rumore", "come la neve sotto i passi,", "come una porta", "che qualcuno apre piano."], ["Ho messo i tuoi bicchieri", "sullo scaffale pi\xF9 alto,", "dove arriva il sole", "solo d\u2019inverno."], ["Ogni tanto una barca", "attraversa il vetro", "e non versa", "nemmeno una goccia."]],
    title: "Il titolo del libro",
    author: "Nome Cognome",
    press: "Casa editrice",
    rights: (y) => `\xA9 ${y} Nome Cognome${LINE_BREAK}Tutti i diritti riservati.${LINE_BREAK}${LINE_BREAK}Prima edizione${LINE_BREAK}ISBN 000-00-000-0000-0`,
    ch: ["La prima mattina", "Quello che resta"],
    h2: "Un sottotitolo",
    h3: "Un titolo pi\xF9 piccolo",
    quote: "Una citazione lunga sta da sola, un poco pi\xF9 stretta del testo, cos\xEC chi legge la riconosce subito.",
    list: ["Il primo punto di un elenco", "Il secondo, un poco pi\xF9 lungo, che va a capo per far vedere il rientro", "Il terzo"],
    note: "1 Una nota sta alla fine del capitolo.",
    caption: "Una didascalia dice che cosa si vede.",
    p: ["La casa era ancora al buio quando si alz\xF2. Dalla finestra della cucina si vedeva la strada, bagnata, e un solo lampione acceso vicino alla fermata. Mise l\u2019acqua sul fuoco e rest\xF2 ad ascoltare.", "Non c\u2019era niente da ascoltare, in verit\xE0: il rumore del gas, un\u2019auto lontana, poi pi\xF9 nulla. Eppure quella mattina gli sembr\xF2 che ogni cosa aspettasse il suo turno per parlare, con la pazienza delle cose che sanno di averne il tempo.", "\xABHai dormito?\xBB chiese lei dalla porta.", "\xABAbbastanza\xBB rispose, e le vers\xF2 il caff\xE8 senza voltarsi. Era una bugia piccola, di quelle che si dicono per gentilezza, e tutti e due la lasciarono passare.", "Fuori cominciava a fare chiaro. Il mercato avrebbe aperto fra un\u2019ora e le cassette erano gi\xE0 in fila sul marciapiede, coperte da un telo verde. Qualcuno fischiettava una canzone che non riusciva a ricordare, e per tutta la mattina non pens\xF2 ad altro.", "Quando finalmente gli torn\xF2 in mente il titolo era mezzogiorno, e non c\u2019era pi\xF9 nessuno a cui dirlo."]
  },
  en: {
    verse: [["The bread tastes of night,", "of hands that do not sleep,", "of a light left on", "for whoever comes home late."], ["You break it and it sounds", "like snow under a step,", "like a door", "somebody opens slowly."], ["I put your glasses", "on the highest shelf,", "where the sun comes", "only in winter."], ["Now and then a boat", "crosses the glass", "and does not spill", "a single drop."]],
    title: "The title of the book",
    author: "Name Surname",
    press: "Publisher",
    rights: (y) => `\xA9 ${y} Name Surname${LINE_BREAK}All rights reserved.${LINE_BREAK}${LINE_BREAK}First edition${LINE_BREAK}ISBN 000-00-000-0000-0`,
    ch: ["The first morning", "What is left"],
    h2: "A heading",
    h3: "A smaller heading",
    quote: "A long quotation stands alone, a little narrower than the text, so that the reader knows it at once.",
    list: ["The first item of a list", "The second, a little longer, which goes on to another line to show the indent", "The third"],
    note: "1 A note goes at the end of the chapter.",
    caption: "A caption says what there is to see.",
    p: ["The house was still dark when he got up. From the kitchen window he could see the road, wet, and a single street lamp lit near the bus stop. He put the water on and stood there listening.", "There was nothing to listen to, really: the sound of the gas, a car far away, then nothing more. And yet that morning it seemed to him that everything was waiting for its turn to speak, with the patience of things that know they have time.", "\u201CDid you sleep?\u201D she asked from the door.", "\u201CEnough,\u201D he said, and poured her coffee without turning round. It was a small lie, the kind people tell out of kindness, and they both let it pass.", "Outside it was getting light. The market would open in an hour and the crates were already in a row on the pavement, under a green cloth. Somebody was whistling a song he could not place, and all morning he thought of nothing else.", "When the name of it finally came back to him it was noon, and there was nobody left to tell."]
  }
};
function book(o, spec) {
  const k = new Kit(o), S5 = k.S = SAMPLE[o.it ? "it" : "en"], d = k.d, { w, h, m } = o;
  d.title = o.title || S5.title;
  k.styles(spec.body, spec.styles);
  k.running(spec.running);
  const W3 = w - m[2] - m[3], p1 = k.page().items, p2 = k.page().items;
  spec.front?.(k, p1, p2);
  if (!spec.front) {
    k.text([p1, m[2], h * 0.24, W3, h * 0.3], [["title", TITLE], ["author", o.author || S5.author]]);
    k.text([p1, m[2], h - m[1] - 8, W3, 8], [["author", S5.press]]);
  }
  const r = k.text([p2, m[3], h - m[1] - 34, W3, 34, { va: "bottom" }], [["note", S5.rights(o.year).replaceAll(SAMPLE.it.author, o.author || S5.author).replaceAll(SAMPLE.en.author, o.author || S5.author)]]);
  void r;
  const P10 = S5.p, body = (n) => Array.from({ length: n }, (_, i) => ["body", P10[(i + 1) % P10.length]]), pg = k.page(k.A).items;
  d.main = k.text([pg, m[2], m[0], W3, h - m[0] - m[1], { cols: o.cols || 1, gap: o.gap || 5 }], spec.sample ? spec.sample(S5, body) : [["h1", S5.ch[0]], ["first", P10[0]], ...body(spec.n || 16), ["h1", S5.ch[1]], ["first", P10[4]], ...body(5)]);
  return k;
}
var essay = (S5, body) => [["h1", S5.ch[0]], ["first", S5.p[0]], ...body(3), ["h2", S5.h2], ["first", S5.p[4]], ["quote", S5.quote], ["first", S5.p[1]], ...S5.list.map((t) => ["list", "\u2022	" + t]), ["first", S5.p[3]], ["h3", S5.h3], ["first", S5.p[4]], ...body(5), ["note", S5.note], ["h1", S5.ch[1]], ["first", S5.p[4]], ...body(5)];
var RED = [0, 92, 85, 0];
var BLUE = [90, 60, 0, 10];
var SEA = [78, 20, 35, 10];
var SUN = [0, 30, 95, 0];
var INK = [70, 50, 30, 75];
var SAND = [4, 8, 18, 0];
var ROSE = [5, 40, 20, 0];
var PRESETS = [
  { id: "novel", kind: "book", w: 140, h: 210, m: [22, 25, 20, 17], make: (o) => book(o, { body: { font: CR, size: 11.5, lead: 15, align: "justify", first: 14 }, n: 22, running: { head: 12, foot: 15 }, styles: { first: { drop: 3 }, h1: { size: 24, lead: 28, align: "center", brk: "right", sink: 110, after: 42 }, h2: { size: 13, lead: 15, align: "center", style: "Italic", before: 15, after: 7 }, quote: { style: "Italic", size: 11 }, title: { size: 34, lead: 38, align: "center", after: 16 }, author: { size: 13, align: "center" }, head: { size: 9.5, caps: "small", track: 40 }, folio: { size: 10 }, note: { size: 8.5, lead: 11, align: "left", hyph: false }, caption: { size: 9, lead: 11 } } }) },
  { id: "pocket", kind: "book", w: 110, h: 180, m: [17, 19, 15, 12], make: (o) => book(o, { body: { font: CR, size: 10, lead: 12.5, align: "justify", first: 11 }, n: 20, running: { head: 8, side: "out", both: true }, styles: { first: {}, h1: { font: BN, style: "Regular", size: 30, lead: 32, brk: "frame", sink: 50, after: 22 }, h2: { font: LA, style: "Bold", size: 10, lead: 12.5 }, quote: { style: "Italic" }, title: { size: 46, lead: 44, after: 8 }, author: { font: LA, size: 11 }, head: { font: LA, size: 7.5, lead: 9 }, folio: { font: LA, size: 8 }, note: { size: 8, lead: 10, align: "left", hyph: false }, caption: { font: LA, size: 7.5, lead: 9.5 } } }) },
  { id: "essay", kind: "book", w: 155, h: 230, m: [24, 26, 20, 24], make: (o) => book(o, { body: { font: CR, size: 11, lead: 14, align: "justify", first: 12 }, running: { head: 12, side: "out", both: true, rule: 6 }, sample: essay, styles: { first: {}, h1: { font: LA, style: "Bold", size: 26, lead: 30, brk: "right", sink: 60, after: 36 }, h2: { size: 14, lead: 17, before: 17, after: 4 }, h3: { size: 11, lead: 14, before: 14, after: 0 }, quote: { size: 10, lead: 13 }, list: { align: "left" }, title: { size: 32, lead: 36, after: 14 }, author: { font: LA, size: 12 }, head: { font: LA, size: 8 }, folio: { font: LA, size: 8 }, note: { size: 9, lead: 11.5, before: 10 }, caption: { font: LA, size: 8, lead: 10.5 } } }) },
  { id: "poetry", kind: "book", w: 130, h: 200, m: [30, 30, 28, 20], make: (o) => book(o, { body: { font: CR, size: 12, lead: 17, align: "left", first: 0, hyph: false, before: 17 }, running: { foot: 18, side: "out" }, sample: (S5) => {
    const st = S5.verse.map((a) => a.join(LINE_BREAK));
    return [["h1", S5.ch[0]], ["first", st[0]], ["body", st[1]], ["h1", S5.ch[1]], ["first", st[2]], ["body", st[3]]];
  }, styles: { first: { before: 0 }, h1: { style: "Italic", size: 17, lead: 21, brk: "frame", sink: 20, after: 26 }, quote: { style: "Italic" }, title: { style: "Italic", size: 30, lead: 34, after: 12 }, author: { size: 12 }, head: { size: 9 }, folio: { size: 10 }, note: { size: 8.5, lead: 11, hyph: false, before: 0 }, caption: { size: 9, lead: 11, before: 0 } } }) },
  { id: "manual", kind: "book", w: 170, h: 240, m: [22, 22, 20, 52], make: (o) => {
    const k = book(o, { body: { font: LA, size: 9.5, lead: 13.5, align: "left", first: 0, after: 6.75, hyph: false }, running: { foot: 14, side: "out" }, sample: essay, styles: { first: {}, h1: { font: LA, style: "Bold", size: 28, lead: 32, color: SEA, brk: "frame", sink: 20, after: 24 }, h2: { size: 15, lead: 18, color: K(100), before: 16, after: 5 }, h3: { size: 10.5, lead: 13.5, before: 10, after: 2 }, quote: { left: 12, color: SEA, style: "Italic" }, list: { after: 3 }, title: { size: 40, lead: 42, after: 14 }, author: { size: 12 }, head: { size: 8 }, folio: { size: 9, style: "Bold", color: SEA }, note: { size: 8, lead: 11 }, caption: { size: 8, lead: 11, color: K(70) } } });
    const { A: A2, d } = k;
    for (const s of ["L", "R"]) k.rect(A2[s], s === "L" ? -3 : o.w - 5, 30, 8, 26, SEA);
    const q = d.pages[2].items;
    k.pic(q, o.w - 46, 62, 38, 30, [20, 5, 10, 0]);
    k.text([q, o.w - 46, 94, 38, 24], [["caption", k.S.caption]]);
    return k;
  } },
  { id: "picture", kind: "book", w: 210, h: 210, m: [20, 20, 20, 20], make: (o) => {
    const k = new Kit(o), S5 = SAMPLE[o.it ? "it" : "en"], { d } = k;
    d.title = o.title || S5.title;
    k.styles({ font: LA, size: 17, lead: 25, align: "left", hyph: false }, { title: { font: DM, style: "Regular", size: 52, lead: 54, color: INK, after: 12 }, h1: { font: DM, style: "Regular", size: 30, lead: 34, color: INK, after: 10 }, author: { size: 15 }, caption: { size: 9, lead: 12 }, folio: { size: 10 }, note: { size: 9, lead: 12 } });
    const c = k.page().items;
    k.pic(c, -3, -3, 216, 216, SUN);
    k.text([c, 20, 22, 150, 70], [["title", TITLE], ["author", o.author || S5.author]]);
    const T_ = S5.p, t = (i) => T_[i].split(/(?<=[.?])\s/).slice(0, 2).join(" ");
    [[SEA, 0], [ROSE, 1], [[35, 0, 60, 0], 4]].forEach(([f2, n], i) => {
      const l = k.page().items, r = k.page().items;
      if (i === 1) {
        k.text([l, 24, 60, 150, 90, { va: "middle" }], [["body", t(n)]]);
        k.pic(r, 0, -3, 213, 216, f2);
      } else {
        k.pic(l, -3, -3, 213, 216, f2);
        k.text([r, 30, 60, 150, 90, { va: "middle" }], [["body", t(n)]]);
      }
      k.text([i === 1 ? l : r, 20, 192, 170, 7], [["folio", PAGE_NO]]);
    });
    const e = k.page().items;
    k.rect(e, -3, -3, 216, 216, SUN);
    k.text([e, 30, 150, 150, 40, { va: "bottom" }], [["note", S5.rights(o.year)]]);
    return k;
  } },
  { id: "magazine", kind: "mag", w: 210, h: 280, m: [18, 20, 16, 14], cols: 3, gap: 5, make: magazine },
  { id: "culture", kind: "mag", w: 170, h: 230, m: [20, 22, 18, 15], cols: 2, gap: 6, make: culture },
  { id: "newsletter", kind: "mag", w: 210, h: 297, m: [20, 20, 16, 16], cols: 3, gap: 6, make: newsletter },
  { id: "zine", kind: "mag", w: 148, h: 210, m: [14, 14, 14, 12], cols: 1, gap: 5, make: zine },
  { id: "catalogue", kind: "mag", w: 210, h: 260, m: [26, 20, 16, 16], cols: 2, gap: 8, make: catalogue },
  { id: "photo", kind: "mag", w: 240, h: 240, m: [20, 20, 20, 20], cols: 1, make: photo }
];
var MAG = {
  it: { mast: "Mestolo", issue: "Numero 1 \xB7 Primavera", c: ["Il mercato all\u2019alba", "Cinque botteghe da salvare", "Intervista: chi fa il pane di notte"], inThis: "In questo numero", ed: "Editoriale", edh: "Ricominciare dalle mani", news: "In breve", kick: "Reportage", head: "Il mercato prima della citt\xE0", stand: "Alle quattro del mattino le cassette sono gi\xE0 in fila. Una notte con chi prepara la giornata di tutti gli altri.", by: "Testo di Nome Cognome \xB7 Foto di Nome Cognome", pull: "Ogni cosa aspettava il suo turno per parlare.", gal: "Lo sguardo", photo: "Foto di Nome Cognome", item: "Nome del prodotto", mat: "Legno d\u2019ulivo, 30 cm", price: "24 \u20AC", cat: "In cucina", coll: "Catalogo", back: "mestolo.example" },
  en: { mast: "Ladle", issue: "Issue 1 \xB7 Spring", c: ["The market at dawn", "Five shops worth saving", "Interview: baking by night"], inThis: "In this issue", ed: "Editorial", edh: "Starting again with our hands", news: "In short", kick: "Report", head: "The market before the city", stand: "At four in the morning the crates are already in line. A night with the people who get everybody else\u2019s day ready.", by: "Words by Name Surname \xB7 Photos by Name Surname", pull: "Everything was waiting for its turn to speak.", gal: "The eye", photo: "Photo by Name Surname", item: "Product name", mat: "Olive wood, 30 cm", price: "\u20AC 24", cat: "In the kitchen", coll: "Catalogue", back: "ladle.example" }
};
var words = (o) => {
  const l = o.it ? "it" : "en";
  return { M: MAG[l], S: SAMPLE[l], par: (n, from = 0) => Array.from({ length: n }, (_, i) => ["body", SAMPLE[l].p[(i + from) % 6]]) };
};
var foot = (k, name) => {
  const { w, h, m } = k.o;
  for (const s of ["L", "R"]) {
    const q = k.text([k.A[s], s === "L" ? m[3] : m[2], h - 13, w - m[2] - m[3], 6], [["folio", s === "L" ? `${PAGE_NO}\u2003${name}` : `${name}\u2003${PAGE_NO}`]]);
    k.d.stories[q].paras[0].ov = { align: s === "L" ? "left" : "right" };
  }
};
function magazine(o) {
  const k = new Kit(o), { M: M2, S: S5, par } = words(o), d = k.d, t = (...a) => k.text(...a);
  d.title = o.title || M2.mast;
  k.styles({ font: CR, size: 9.5, lead: 12, align: "left", first: 10 }, { first: { drop: 4 }, h1: { font: BN, style: "Regular", size: 54, lead: 50, after: 6 }, h2: { font: LA, style: "Bold", size: 11, lead: 12, before: 12, after: 0 }, quote: {}, list: {}, title: { size: 168, lead: 140, color: K(0), align: "center" }, stand: { font: CR, style: "Italic", size: 16, lead: 20, after: 8 }, byline: { font: LA, size: 7.5, lead: 10, color: RED, after: 10 }, pull: { size: 30, lead: 29, color: RED }, kicker: { font: LA, style: "Bold", size: 8, lead: 10, caps: "all", track: 120, color: RED, after: 4 }, caption: { font: LA, size: 7.5, lead: 10 }, folio: { font: LA, size: 7.5 }, toc: { font: LA, size: 10, lead: 14, tabs: [[22, "l"]], left: 22, first: -22, after: 8 }, note: { size: 8, lead: 10 } });
  foot(k, TITLE);
  const c = k.page().items;
  k.pic(c, -3, -3, 216, 286, [20, 75, 70, 25]);
  t([c, 5, 12, 200, 62], [["title", TITLE]]);
  const cl = t([c, 14, 190, 120, 70, { va: "bottom" }], [["h1", M2.c[0]], ["stand", M2.c[1]], ["stand", M2.c[2]]]);
  d.stories[cl].runs.forEach((r) => {
    r.ov = { color: K(0) };
  });
  const is = t([c, 140, 262, 56, 8], [["kicker", M2.issue]]);
  d.stories[is].runs[0].ov = { color: K(0) };
  d.stories[is].paras[0].ov = { align: "right" };
  const p2 = k.page().items;
  k.pic(p2, -3, -3, 213, 286, K(18));
  const p3 = k.page(k.A).items;
  t([p3, 16, 18, 180, 24], [["h1", M2.inThis]]);
  k.line(p3, 16, 42, 180, 0, 2);
  t([p3, 16, 50, 88, 150], [["toc", `4	${M2.ed}`], ["toc", `5	${M2.news}`], ["toc", `6	${M2.c[0]}`], ["toc", `10	${M2.gal}`]]);
  k.pic(p3, 110, 50, 86, 110, [15, 30, 40, 5]);
  t([p3, 110, 163, 86, 12], [["caption", S5.caption]]);
  const p4 = k.page(k.A).items;
  t([p4, 14, 18, 118, 60], [["kicker", M2.ed], ["h1", M2.edh]]);
  t([p4, 14, 82, 118, 178, { cols: 2, gap: 5 }], [["first", S5.p[0]], ...par(16, 1)]);
  k.pic(p4, 138, 82, 58, 74, K(14));
  t([p4, 138, 158, 58, 12], [["caption", S5.author]]);
  const p5 = k.page(k.A).items;
  t([p5, 16, 18, 180, 24], [["h1", M2.news]]);
  k.line(p5, 16, 42, 180, 0, 2);
  [0, 1, 2].forEach((i) => {
    const x = 16 + i * 61.7;
    k.pic(p5, x, 50, 56.6, 40, [[30, 10, 10, 0], [5, 25, 45, 0], K(16)][i]);
    t([p5, x, 94, 56.6, 160], [["h2", M2.c[i]], ...par(3, i * 2).map((q2, n) => n ? q2 : ["body", q2[1]])]);
  });
  const p6 = k.page().items, p7 = k.page(k.A).items, p8 = k.page(k.A).items, p9 = k.page(k.A).items;
  k.pic(p6, -3, -3, 213, 286, INK);
  t([p7, 16, 18, 180, 82], [["kicker", M2.kick], ["h1", M2.head], ["stand", M2.stand], ["byline", M2.by]]);
  k.pic(p8, 14, 18, 118.6, 84, [15, 30, 40, 5], { wrap: { t: 0, l: 0, b: 12, r: 8 } });
  t([p9, 77.7, 110, 56.6, 52, { wrap: { t: 10, l: 0, b: 10, r: 0 }, va: "middle" }], [["pull", M2.pull]]);
  d.main = t([[p7, 16, 102, 180, 158, { cols: 3, gap: 5 }], [p8, 14, 18, 180, 242, { cols: 3, gap: 5 }], [p9, 16, 18, 180, 242, { cols: 3, gap: 5 }]], [["first", S5.p[0]], ...par(6, 1), ["h2", S5.h2], ...par(24, 2), ["h2", S5.h3], ...par(52, 3)]);
  const g1 = k.page().items, g2 = k.page(k.A).items;
  k.pic(g1, -3, -3, 213, 180, SEA);
  k.pic(g1, -3, 181, 104, 102, SAND);
  k.pic(g1, 105, 181, 105, 102, K(22));
  t([g2, 16, 18, 180, 40], [["kicker", M2.gal], ["h1", M2.c[0]]]);
  k.pic(g2, 16, 62, 180, 130, ROSE);
  t([g2, 16, 196, 118, 30], [["caption", S5.caption], ["caption", M2.photo]]);
  const b = k.page().items;
  k.rect(b, -3, -3, 216, 286, RED);
  const q = t([b, 14, 130, 182, 30], [["h1", M2.back]]);
  d.stories[q].runs[0].ov = { color: K(0) };
  d.stories[q].paras[0].ov = { align: "center" };
  return k;
}
function culture(o) {
  const k = new Kit(o), { M: M2, S: S5, par } = words(o), d = k.d, t = (...a) => k.text(...a);
  d.title = o.title || M2.mast;
  k.styles({ font: CR, size: 10, lead: 13, align: "justify", first: 12 }, { first: {}, h1: { font: DM, style: "Regular", size: 38, lead: 40, after: 10 }, h2: { font: DM, style: "Regular", size: 14, lead: 16, before: 13, after: 4 }, quote: { style: "Italic" }, title: { size: 76, lead: 76, align: "center" }, stand: { font: CR, style: "Italic", size: 14, lead: 18 }, byline: { font: IN, size: 7, lead: 10, before: 8 }, pull: { style: "Italic", size: 24, lead: 27, align: "center" }, kicker: { font: IN, size: 7, lead: 10, track: 80, caps: "all", after: 6 }, caption: { font: IN, size: 6.5, lead: 9 }, folio: { font: IN, size: 7 }, toc: { size: 13, lead: 17, tabs: [[24, "l"]], left: 24, first: -24, after: 5 }, note: { size: 8, lead: 10.5 } });
  foot(k, TITLE);
  const c = k.page().items;
  k.rect(c, -3, -3, 176, 236, SAND);
  t([c, 10, 14, 150, 32], [["title", TITLE]]);
  k.pic(c, 30, 56, 110, 138, [45, 30, 45, 10]);
  const q = t([c, 30, 200, 110, 20], [["stand", M2.c[0]], ["kicker", M2.issue]]);
  d.stories[q].paras.forEach((p) => {
    p.ov = { align: "center" };
  });
  const p2 = k.page(k.A).items, p3 = k.page().items;
  t([p2, 15, 20, 137, 20], [["h1", M2.inThis]]);
  t([p2, 15, 52, 100, 120], [["toc", `2	${M2.ed}`], ["toc", `4	${M2.c[0]}`], ["toc", `6	${M2.c[1]}`]]);
  k.pic(p3, 0, -3, 173, 236, [20, 35, 40, 10]);
  const p4 = k.page(k.A).items, p5 = k.page(k.A).items, p6 = k.page(k.A).items;
  t([p4, 15, 20, 137, 76], [["kicker", M2.kick], ["h1", M2.head], ["stand", M2.stand], ["byline", M2.by]]);
  k.pic(p5, 18, 20, 137, 88, [45, 30, 45, 10], { wrap: { t: 0, l: 0, b: 14, r: 0 } });
  t([p6, 40, 88, 90, 36, { va: "middle", wrap: { t: 8, l: 400, b: 8, r: 400 } }], [["pull", M2.pull]]);
  d.main = t([[p4, 15, 98, 137, 110, { cols: 2, gap: 6 }], [p5, 18, 20, 137, 188, { cols: 2, gap: 6 }], [p6, 15, 20, 137, 188, { cols: 2, gap: 6 }]], [["first", S5.p[0]], ...par(6, 1), ["h2", S5.h2], ["first", S5.p[4]], ...par(25, 2)]);
  const p7 = k.page(k.A).items;
  k.pic(p7, 18, 20, 137, 150, ROSE);
  t([p7, 18, 174, 90, 20], [["caption", S5.caption], ["caption", M2.photo]]);
  const b = k.page().items;
  k.rect(b, -3, -3, 176, 236, [45, 30, 45, 10]);
  const e = t([b, 15, 100, 140, 24], [["pull", M2.back]]);
  d.stories[e].runs[0].ov = { color: K(0) };
  return k;
}
function newsletter(o) {
  const k = new Kit({ ...o }), { M: M2, S: S5, par } = words(o), d = k.d, t = (...a2) => k.text(...a2);
  d.title = o.title || M2.mast;
  k.styles({ font: IN, size: 8.5, lead: 12, align: "left", first: 0, after: 6, hyph: false }, { first: { size: 11, lead: 15 }, h1: { font: IN, style: "Bold", size: 30, lead: 33, after: 10 }, h2: { size: 12, lead: 15, before: 6, after: 4 }, list: {}, title: { size: 60, lead: 60, color: BLUE }, stand: { style: "Regular", size: 13, lead: 18 }, byline: { size: 7.5, lead: 10, color: K(60) }, pull: { size: 18, lead: 22, color: BLUE }, kicker: { style: "Bold", size: 8, lead: 11, color: BLUE }, caption: { size: 7, lead: 10, color: K(70) }, folio: { size: 7.5 }, toc: { tabs: [[18, "l"]], left: 18, first: -18 }, note: { size: 7, lead: 10 } });
  foot(k, TITLE);
  const a = k.page().items;
  t([a, 16, 14, 130, 24], [["title", TITLE]]);
  const i = t([a, 146, 28, 48, 8], [["kicker", M2.issue]]);
  d.stories[i].paras[0].ov = { align: "right" };
  k.line(a, 16, 40, 178, 0, 2.5, BLUE);
  k.pic(a, 16, 46, 178, 84, [25, 12, 0, 0]);
  t([a, 16, 136, 118, 40], [["h1", M2.head]]);
  k.rect(a, 140, 136, 54, 141, [10, 5, 0, 0]);
  t([a, 140, 136, 54, 141, { inset: 5 }], [["kicker", M2.inThis], ["toc", `2	${M2.c[1]}`], ["toc", `3	${M2.c[2]}`], ["toc", `4	${M2.news}`]]);
  const b = k.page(k.A).items, c = k.page(k.A).items, e = k.page(k.A).items;
  d.main = t([[a, 16, 178, 118, 99, { cols: 2, gap: 6 }], [b, 16, 20, 178, 80, { cols: 3, gap: 6 }]], [["first", M2.stand], ...par(13)]);
  k.line(b, 16, 106, 178, 0, 0.75, K(40));
  t([b, 16, 112, 178, 30], [["h1", M2.c[1]]]);
  k.pic(b, 16, 136, 84, 62, [25, 12, 0, 0]);
  t([b, 106, 136, 88, 141], par(8, 2));
  t([b, 16, 202, 84, 40], [["pull", M2.pull]]);
  t([c, 16, 20, 178, 30], [["h1", M2.c[2]]]);
  t([c, 16, 46, 178, 130, { cols: 3, gap: 6 }], [["first", M2.stand], ...par(11, 3)]);
  k.pic(c, 16, 182, 178, 95, K(14));
  t([e, 16, 20, 178, 24], [["h1", M2.news]]);
  [0, 1, 2, 3].forEach((n) => {
    const y = 46 + n * 46;
    k.line(e, 16, y - 3, 178, 0, 0.5, K(40));
    k.pic(e, 16, y, 56, 38, [[25, 12, 0, 0], K(14), [0, 15, 30, 0], [20, 0, 20, 0]][n]);
    t([e, 78, y, 116, 40], [["h2", [...M2.c, M2.edh][n]], ["body", S5.p[n]]]);
  });
  k.rect(e, 16, 236, 178, 41, BLUE);
  const q = t([e, 16, 236, 178, 41, { inset: 7, va: "middle" }], [["pull", M2.back]]);
  d.stories[q].runs[0].ov = { color: K(0) };
  return k;
}
function zine(o) {
  const k = new Kit(o), { M: M2, S: S5, par } = words(o), d = k.d, t = (...a2) => k.text(...a2), P10 = [0, 75, 25, 0], Y = [0, 5, 90, 0];
  d.title = o.title || M2.mast;
  k.styles({ font: SG, size: 10, lead: 14, align: "left", first: 0, after: 7, hyph: false }, { first: { size: 13, lead: 17 }, h1: { font: SG, style: "Bold", size: 42, lead: 40, after: 10 }, h2: { size: 16, lead: 18, before: 7, after: 4 }, title: { size: 80, lead: 70 }, stand: { size: 18, lead: 22 }, pull: { size: 28, lead: 30 }, kicker: { font: "JetBrains Mono", size: 8, lead: 11 }, caption: { font: "JetBrains Mono", size: 7, lead: 10 }, folio: { font: "JetBrains Mono", size: 8 }, note: { size: 8, lead: 11 }, byline: { font: "JetBrains Mono", size: 7.5, lead: 11 } });
  foot(k, "");
  const bg = (L8, f3) => k.rect(L8, -3, -3, 154, 216, f3), c = k.page().items;
  bg(c, Y);
  t([c, 12, 12, 126, 60], [["title", TITLE]]);
  k.pic(c, 30, 76, 121, 100, P10, { rot: -4 });
  t([c, 12, 186, 126, 14], [["kicker", `${M2.issue}
`.trim()]]);
  const a = k.page(k.A).items, b = k.page().items;
  t([a, 12, 14, 122, 178], [["h1", M2.edh], ["first", S5.p[0]], ...par(4, 1)]);
  k.pic(b, -3, -3, 154, 216, K(85));
  const q = t([b, 14, 120, 120, 76, { va: "bottom" }], [["pull", M2.pull]]);
  d.stories[q].runs[0].ov = { color: Y };
  const e = k.page().items, f2 = k.page(k.A).items, g = k.page(k.A).items;
  bg(e, P10);
  k.pic(e, 12, 14, 124, 110, K(12));
  const h = t([e, 12, 130, 124, 70], [["h1", M2.c[0]]]);
  d.stories[h].runs[0].ov = { color: K(0) };
  d.main = t([[f2, 14, 14, 122, 178], [g, 12, 14, 122, 178]], [["stand", M2.stand], ["byline", M2.by], ...par(6), ["h2", S5.h2], ...par(6, 1)]);
  const j = k.page().items;
  [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]].forEach(([x, y], i) => k.pic(j, 14 + x * 62, 14 + y * 62, 60, 60, [P10, K(20), Y, K(60), Y, P10][i]));
  const z = k.page().items;
  bg(z, K(100));
  const r = t([z, 12, 90, 124, 30], [["stand", M2.back]]);
  d.stories[r].runs[0].ov = { color: Y };
  return k;
}
function catalogue(o) {
  const k = new Kit(o), { M: M2, S: S5 } = words(o), d = k.d, t = (...a2) => k.text(...a2), G = [55, 35, 60, 25];
  d.title = o.title || M2.coll;
  k.styles({ font: LA, size: 9, lead: 13, align: "left", hyph: false }, { first: {}, h1: { font: DM, style: "Regular", size: 40, lead: 42, after: 8, color: G }, h2: { font: LA, style: "Bold", size: 11, lead: 14, color: K(100), before: 0, after: 1 }, title: { size: 72, lead: 70 }, stand: { font: CR, style: "Italic", size: 16, lead: 21 }, caption: { size: 8, lead: 11, color: K(65) }, head: { size: 8, caps: "all", track: 80 }, folio: { size: 8 }, price: { style: "Bold", size: 10, lead: 14, color: G }, note: { size: 8, lead: 11 } });
  foot(k, TITLE);
  for (const s of ["L", "R"]) {
    const q2 = k.text([k.A[s], 16, 12, 178, 6], [["head", M2.cat]]);
    k.line(k.A[s], 16, 19, 178, 0, 0.5, G);
    if (s === "R") k.d.stories[q2].paras[0].ov = { align: "right" };
  }
  const c = k.page().items;
  k.rect(c, -3, -3, 216, 266, SAND);
  k.pic(c, 16, 16, 178, 150, [25, 20, 35, 5]);
  t([c, 16, 176, 178, 66], [["title", TITLE], ["stand", M2.issue]]);
  const a = k.page().items, b = k.page().items;
  k.pic(a, -3, -3, 213, 266, [45, 30, 45, 10]);
  t([b, 16, 60, 130, 130], [["h1", M2.edh], ["stand", S5.p[0]], ["first", S5.p[1]]]);
  for (let n = 0; n < 4; n++) {
    const p = k.page(k.A).items;
    for (let i = 0; i < 4; i++) {
      const x = 16 + i % 2 * 93, y = 26 + (i >> 1) * 108;
      k.pic(p, x, y, 85, 76, [[10, 10, 15, 0], [15, 8, 20, 0], K(8), [5, 15, 20, 0]][(i + n) % 4]);
      t([p, x, y + 79, 85, 22], [["h2", `${M2.item} ${n * 4 + i + 1}`], ["caption", M2.mat], ["price", M2.price]]);
    }
  }
  const z = k.page().items;
  k.rect(z, -3, -3, 216, 266, G);
  const q = t([z, 16, 110, 178, 30], [["h1", M2.back]]);
  d.stories[q].runs[0].ov = { color: K(0) };
  d.stories[q].paras[0].ov = { align: "center" };
  return k;
}
function photo(o) {
  const k = new Kit(o), { M: M2, S: S5 } = words(o), d = k.d, t = (...a2) => k.text(...a2);
  d.title = o.title || M2.gal;
  k.styles({ font: IN, size: 9, lead: 14, align: "left", hyph: false }, { h1: { font: DM, style: "Regular", size: 34, lead: 38, after: 8 }, title: { size: 54, lead: 56 }, author: { size: 10 }, stand: { font: CR, style: "Italic", size: 17, lead: 23 }, caption: { size: 7.5, lead: 11, color: K(70) }, folio: { size: 8 }, note: { size: 7.5, lead: 11 } });
  foot(k, "");
  const c = k.page().items;
  k.pic(c, -3, -3, 246, 246, K(80));
  const q = t([c, 20, 150, 200, 70, { va: "bottom" }], [["title", TITLE], ["author", o.author || S5.author]]);
  d.stories[q].runs.forEach((r) => {
    r.ov = { color: K(0) };
  });
  const a = k.page().items, b = k.page(k.A).items;
  k.rect(a, -3, -3, 243, 246, K(6));
  t([b, 20, 70, 150, 110], [["stand", S5.p[1]]]);
  const e = k.page().items, f2 = k.page(k.A).items;
  k.pic(e, -3, -3, 243, 246, K(55));
  k.pic(f2, 40, 40, 160, 120, K(25));
  t([f2, 40, 164, 160, 14], [["caption", S5.caption]]);
  const g = k.page(k.A).items, h = k.page(k.A).items;
  k.pic(g, 20, 20, 97, 200, K(35));
  k.pic(g, 123, 20, 97, 97, K(18));
  k.pic(g, 123, 123, 97, 97, K(65));
  k.pic(h, 20, 20, 200, 133, K(40));
  t([h, 20, 157, 130, 30], [["caption", S5.caption], ["caption", M2.photo]]);
  const z = k.page().items;
  k.rect(z, -3, -3, 246, 246, K(85));
  const n = t([z, 20, 180, 200, 40, { va: "bottom" }], [["note", S5.rights(o.year)]]);
  d.stories[n].runs[0].ov = { color: K(0) };
  return k;
}
var makePreset = (id, o) => {
  const p = PRESETS.find((q) => q.id === id), { make: make2, kind: kind2, ...size } = p;
  void kind2;
  return make2({ ...size, ...o }).d;
};
function restyle(d, n) {
  const ow = d.w, oh = d.h, old = new Map(d.parents.map((m) => [m.id, m])), full = [], a0 = (m, s) => {
    const l = s === "L" ? m.m.o : m.m.i, r = s === "L" ? m.m.i : m.m.o;
    return [l, m.m.t, ow - l - r, oh - m.m.t - m.m.b];
  }, side = (i) => d.facing && i % 2 ? "L" : "R";
  d.pages.forEach((p, i) => {
    const m = old.get(p.parent);
    for (const q of p.items) {
      const A3 = m && a0(m, side(i));
      if (A3 && q.type === "text" && [q.x, q.y, q.w, q.h].every((v, k2) => Math.abs(v - A3[k2]) < 1.5)) full.push([p, q]);
    }
  });
  const rx = n.w / ow, ry = n.h / oh, k = Math.min(rx, ry), F = new Set(full.map((v) => v[1]));
  for (const p of d.pages) for (const q of p.items) if (!F.has(q)) {
    q.x *= rx;
    q.y *= ry;
    q.w *= rx;
    q.h *= ry;
    if (q.ps) {
      q.ps *= k;
      q.px *= rx;
      q.py *= ry;
    }
  }
  const MAP2 = /* @__PURE__ */ new Map();
  for (const s of n.styles.para) {
    const t = d.styles.para.find((q) => q.id === s.id) || d.styles.para.find((q) => q.role === s.role) || d.styles.para.find((q) => q.name === s.name);
    MAP2.set(s.id, t ? t.id : s.id);
    if (!t) d.styles.para.push({ ...structuredClone(s), fresh: true });
  }
  for (const s of n.styles.para) {
    const t = d.styles.para.find((q) => q.id === MAP2.get(s.id));
    t.p = structuredClone(s.p);
    t.role = s.role;
    t.based = s.based ? MAP2.get(s.based) : null;
    if (s.next) t.next = MAP2.get(s.next);
    if (s.head) t.head = true;
    delete t.fresh;
    if (t.id !== s.id) {
    }
  }
  for (const c of n.styles.char) if (!d.styles.char.some((q) => q.id === c.id || q.name === c.name)) d.styles.char.push(structuredClone(c));
  const N = structuredClone(n.parents), stories = new Set(N.flatMap((m) => [...m.L, ...m.R]).filter((q) => q.story).map((q) => q.story));
  for (const s of stories) {
    const c = structuredClone(n.stories[s]);
    for (const p of c.paras) p.ps = MAP2.get(p.ps) || "body";
    d.stories[s] = c;
  }
  const plain2 = new Set(d.pages.filter((p) => !p.items.some((q) => F.has(q))).map((p) => p.id));
  d.parents = N;
  for (const p of d.pages) {
    p.parent = plain2.has(p.id) ? N[1].id : N[0].id;
    for (const q of p.items) delete q.from;
  }
  Object.assign(d, { w: n.w, h: n.h, facing: n.facing, grid: n.grid, preset: n.preset, bleed: Math.max(d.bleed, n.bleed) });
  const A2 = N[0];
  d.pages.forEach((p, i) => {
    for (const [q, it] of full) if (q === p) {
      const s = side(i), l = s === "L" ? A2.m.o : A2.m.i, r = s === "L" ? A2.m.i : A2.m.o;
      Object.assign(it, { x: l, y: A2.m.t, w: d.w - l - r, h: d.h - A2.m.t - A2.m.b, cols: A2.cols, gap: A2.gap });
    }
  });
  return full.map((v) => v[1]);
}

// src/paste.js
import { unzip } from "/js/io/ladl.js";
var BLOCK = /^(P|DIV|H[1-6]|LI|UL|OL|TR|TABLE|BLOCKQUOTE|PRE|SECTION|ARTICLE|HEADER|FOOTER|MAIN|FIGURE|FIGCAPTION|DD|DT|DL|HR)$/;
var SKIP = /^(STYLE|SCRIPT|TITLE|META|LINK|TEMPLATE|IMG|SVG|BUTTON|INPUT|O:P)$/;
function readHtml(html) {
  const doc = new DOMParser().parseFromString(html, "text/html"), P10 = [{ h: 0, t: [] }];
  let found = false;
  const cut2 = (h) => {
    if (P10.at(-1).t.length) P10.push({ h, t: [] });
    else P10.at(-1).h = h;
  };
  const go = (n, b, i, h, pre) => {
    for (const c of n.childNodes) {
      if (c.nodeType === 3) {
        let s = pre ? c.data : c.data.replace(/[ \t\r\n\f]+/g, " ");
        if (!P10.at(-1).t.length) s = s.replace(/^ /, "");
        else if (/ $/.test(P10.at(-1).t.at(-1).s)) s = s.replace(/^ /, "");
        if (s) {
          P10.at(-1).t.push({ s: s.replace(/\n/g, LINE_BREAK), b, i });
          if (b || i) found = true;
        }
        continue;
      }
      if (c.nodeType !== 1 || SKIP.test(c.tagName) || /mso-hide|display:\s*none/i.test(c.getAttribute("style") || "")) continue;
      if (c.tagName === "BR") {
        if (P10.at(-1).t.length) P10.at(-1).t.push({ s: LINE_BREAK, b, i });
        continue;
      }
      const st = c.style, w = st.fontWeight, B2 = w ? w === "bold" || +w >= 600 : /^(B|STRONG|TH)$/.test(c.tagName) ? true : b, I3 = st.fontStyle ? /italic|oblique/.test(st.fontStyle) : /^(I|EM|CITE)$/.test(c.tagName) ? true : i, hm = /^H([1-6])$/.exec(c.tagName), H = hm ? Math.min(3, +hm[1]) : h, blk = BLOCK.test(c.tagName);
      if (blk) cut2(H);
      if (hm) found = true;
      go(c, hm ? false : B2, hm ? false : I3, H, pre || c.tagName === "PRE");
      if (c.tagName === "TD" || c.tagName === "TH") P10.at(-1).t.push({ s: "	" });
      if (blk) cut2(h);
    }
  };
  go(doc.body, false, false, 0, false);
  const L8 = P10.map((p) => {
    while (p.t.length && !(p.t.at(-1).s = p.t.at(-1).s.replace(/[ \t\u2028]+$/, ""))) p.t.pop();
    return p;
  }).filter((p) => p.t.length);
  if (!L8.length || !found) return null;
  return L8;
}
function toRich(d, L8, T8) {
  const char = (b, i) => {
    if (!b && !i) return null;
    const n = b && i ? "Bold Italic" : b ? "Bold" : "Italic", name = T8(b && i ? "sn_bi" : b ? "sn_b" : "sn_i");
    let s = d.styles.char.find((q) => q.name === name || Object.keys(q.p).length === 1 && q.p.style === n);
    if (!s) d.styles.char.push(s = { id: nid("t"), name, based: null, p: { style: n } });
    return s.id;
  };
  const role = (r) => d.styles.para.find((q) => q.role === r), head = (h) => {
    if (!h) return null;
    if (role("h" + h)) return role("h" + h).id;
    const name = T8("sn_h", { n: h });
    let s = d.styles.para.find((q) => q.name === name);
    if (!s) d.styles.para.push(s = { id: nid("t"), name, based: "body", next: "body", grep: [], nest: [], p: { font: "Lato", style: "Bold", size: [24, 16, 12][h - 1], align: "left", hyph: false, stick: true, first: 0, before: [18, 14, 10][h - 1], after: [8, 5, 3][h - 1] } });
    return s.id;
  };
  const runs = [], paras = [];
  let text = "", was = role("h1") ? "start" : null;
  L8.forEach((p, k) => {
    if (k) {
      text += "\n";
      runs.push({ n: 1 });
    }
    const ps = head(p.h) || p.k && role(p.k)?.id || was && (was === "start" ? role("first")?.id : d.styles.para.find((q) => q.id === was)?.next) || "body";
    was = p.h || p.k ? ps : null;
    paras.push({ ps });
    if (p.k === "list" && role("list")) {
      text += "\u2022	";
      runs.push({ n: 2 });
    }
    for (const t of p.t) {
      const c = char(t.b, t.i);
      text += t.s;
      runs.push({ n: t.s.length, ...c ? { cs: c } : {} });
    }
  });
  return { text, runs, paras };
}
var kind = (s) => /^#{1,6}\s/.test(s) ? Math.min(3, /^#+/.exec(s)[0].length) : 0;
var CHAP = /^(chapter|capitolo|capítulo|chapitre|kapitel|parte|part|prologo|prologue|epilogo|epilogue|introduzione|introduction|prefazione|preface|foreword)(\s+[\p{L}\d]+)?\s*([:.–—-].{0,60})?$/iu;
var marks = (s) => {
  const t = [];
  let at3 = 0;
  for (const m of s.matchAll(/(\*\*\*|___|\*\*|__|\*|_)(?=\S)(.+?)(?<=\S)\1(?![\p{L}\d])/gu)) {
    if (m.index && /[\p{L}\d]/u.test(s[m.index - 1])) continue;
    if (m.index > at3) t.push({ s: s.slice(at3, m.index) });
    t.push({ s: m[2], b: m[1].length > 1, i: m[1].length !== 2 });
    at3 = m.index + m[0].length;
  }
  if (at3 < s.length) t.push({ s: s.slice(at3) });
  return t;
};
function readPlain(t, md) {
  t = t.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").replace(/\u00A0/g, " ");
  const blocks = t.split(/\n[ \t]*\n+/).map((b) => b.split("\n").filter((l) => l.trim())).filter((b) => b.length), full = blocks.filter((b) => b.length > 2).flatMap((b) => b.slice(0, -1).map((l) => l.length)).sort((a, b) => a - b), cut2 = md || blocks.length > 2 && full.length > 3 && full[full.length >> 1] > 45 && full[full.length - 1] < 100, P10 = [];
  for (const b of blocks) {
    const L8 = [];
    for (const l of b) {
      const s = l.trim(), start2 = md && /^(#{1,6}|[-*+]|\d+[.)]|>)\s/.test(s);
      if (!cut2 || !L8.length || start2 || md && kind(L8.at(-1))) L8.push(s);
      else L8[L8.length - 1] += (new RegExp("\\p{L}-$", "u").test(L8.at(-1)) && !md ? "" : " ") + s;
    }
    for (let s of L8) {
      if (md && /^([-*_]\s*){3,}$/.test(s)) {
        P10.push({ h: 0, t: [{ s: "* * *" }] });
        continue;
      }
      const h = kind(s) || (CHAP.test(s) && s.length < 80 ? 1 : 0), k = h || !md ? null : /^>\s/.test(s) ? "quote" : /^[-*+]\s/.test(s) ? "list" : null;
      s = h ? s.replace(/^#+\s+/, "").replace(/\s#+$/, "") : k ? s.replace(/^[>*+-]\s+/, "") : s;
      P10.push({ h, k, t: md ? marks(s) : [{ s }] });
    }
  }
  return P10;
}
async function readDocx(bytes) {
  const z = await unzip(bytes), xml = (n) => {
    const b = z.get(n);
    return b && new DOMParser().parseFromString(new TextDecoder().decode(b), "text/xml");
  }, doc = xml("word/document.xml"), st = xml("word/styles.xml");
  if (!doc) throw new Error("docx");
  const W3 = "http://schemas.openxmlformats.org/wordprocessingml/2006/main", all3 = (e, n) => [...e.getElementsByTagNameNS(W3, n)], one = (e, n) => e ? [...e.children].find((c) => c.localName === n) : null, val = (e) => e?.getAttributeNS(W3, "val"), on2 = (e, was) => e ? !/^(0|false|off|none)$/.test(val(e) ?? "1") : was;
  const S5 = /* @__PURE__ */ new Map();
  for (const s of st ? all3(st, "style") : []) {
    const id = s.getAttributeNS(W3, "styleId"), nm = (val(one(s, "name")) || "").toLowerCase(), lv = val(one(one(s, "pPr"), "outlineLvl")), m = /^heading (\d)/.exec(nm) || /^(?:titolo|título|titre|überschrift|heading)\s?(\d)$/i.exec(id || "");
    S5.set(id, { h: m ? Math.min(3, +m[1]) : lv !== null && lv !== void 0 && +lv < 3 && nm !== "normal" ? +lv + 1 : 0, k: /quote/.test(nm) ? "quote" : /^list/.test(nm) ? "list" : null });
  }
  const P10 = [];
  for (const p of all3(doc, "p")) {
    const pr = one(p, "pPr"), s = S5.get(val(one(pr, "pStyle"))) || { h: 0, k: null }, t = [];
    for (const r of all3(p, "r")) {
      if (r.parentElement.localName === "del") continue;
      const q = one(r, "rPr"), b = on2(one(q, "b"), false) && !s.h, i = on2(one(q, "i"), false) && !s.h;
      if (on2(one(q, "vanish"), false)) continue;
      let u = "";
      for (const c of r.children) u += c.localName === "t" ? c.textContent : c.localName === "tab" ? "	" : c.localName === "noBreakHyphen" ? "\u2011" : c.localName === "br" && !c.getAttributeNS(W3, "type") ? LINE_BREAK : "";
      if (u) {
        const l = t.at(-1);
        if (l && l.b === b && l.i === i) l.s += u;
        else t.push({ s: u, b, i });
      }
    }
    if (!t.some((q) => q.s.trim())) continue;
    const o = val(one(pr, "outlineLvl"));
    P10.push({ h: s.h || (o !== null && o !== void 0 && +o < 3 ? +o + 1 : 0) || (CHAP.test(t.map((q) => q.s).join("").trim()) ? 1 : 0), k: s.k || (one(pr, "numPr") && !s.h ? "list" : null), t });
  }
  return P10;
}
async function readText(file2) {
  const b = new Uint8Array(await file2.arrayBuffer());
  if (/\.docx$/i.test(file2.name)) return readDocx(b);
  const t = new TextDecoder(b[0] === 255 && b[1] === 254 ? "utf-16le" : "utf-8").decode(b), u = t.includes("\uFFFD") ? new TextDecoder("windows-1252").decode(b) : t;
  if (/\.html?$/i.test(file2.name)) return readHtml(u) || readPlain(new DOMParser().parseFromString(u, "text/html").body.innerText, false);
  return readPlain(u, /\.(md|markdown)$/i.test(file2.name));
}

// src/presetui.js
var L4 = null;
var T4 = null;
var X = null;
var shown = null;
var MADE = /* @__PURE__ */ new Map();
var SHOW = { novel: [2, 3], pocket: [2, 3], essay: [2, 3], poetry: [2, 3], manual: [2, 3], picture: [0, 1], magazine: [0, 7], culture: [0, 3], newsletter: [0, 1], zine: [0, 4], catalogue: [0, 3], photo: [0, 5] };
function initPresets(ladle, words3, x) {
  L4 = ladle;
  T4 = words3;
  X = x;
}
var own2 = () => (T4.locale || "en").slice(0, 2) === "it";
var langOf = () => ({ it: "it", es: "es", fr: "fr", de: "de", pt: "pt" })[(T4.locale || "en").slice(0, 2)] || "en-us";
var options = (v) => ({ lang: v.lang, it: own2(), T: T4, title: v.title.trim(), author: v.author.trim(), year: (/* @__PURE__ */ new Date()).getFullYear() });
function sample2(id) {
  if (!MADE.has(id)) {
    const d = makePreset(id, options({ lang: langOf(), title: "", author: "" }));
    if (d.main) fill(d, d.stories[d.main]);
    MADE.set(id, d);
  }
  return MADE.get(id);
}
function picture(c, id) {
  const d = sample2(id), PL2 = places(d), A2 = /* @__PURE__ */ new Map();
  A2.still = /* @__PURE__ */ new Map();
  for (const [q] of allItems(d)) A2.set(q.id, q);
  const S5 = SHOW[id].map((i) => PL2[i]).filter(Boolean), z = Math.min((c.width - 6) / (d.w * 2), c.height / d.h), x = c.getContext("2d");
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, c.width, c.height);
  S5.forEach((p, k) => {
    x.save();
    x.translate((c.width - d.w * 2 * z - 6) / 2 + k * (d.w * z + 6), (c.height - d.h * z) / 2);
    x.beginPath();
    x.rect(0, 0, d.w * z, d.h * z);
    x.clip();
    x.fillStyle = "#fff";
    x.fillRect(0, 0, d.w * z, d.h * z);
    x.scale(z, z);
    drawPage(x, d, p, A2, z);
    x.restore();
  });
}
var soon = 0;
function redrawGallery() {
  if (!shown?.isConnected) return;
  clearTimeout(soon);
  soon = setTimeout(() => {
    if (shown) for (const c of $$3("canvas[data-pic]", shown)) picture(c, c.dataset.pic);
  }, 40);
}
function build(el2, close2 = null) {
  const d = X.D(), v = { id: "novel", lang: langOf(), title: d?.title || "", author: "", file: null, keep: false };
  let busy = false;
  const name = (p) => T4("pn_" + p.id), size = (p) => `${p.w} \xD7 ${p.h} mm`;
  el2.innerHTML = `<div class="${close2 ? "mini prx" : "card"} prg_"><div class="sect">${esc3(T4("pr_title"))}</div><div class="muted" style="margin-bottom:8px">${esc3(T4("pr_text"))}</div><div class="prgal">${["book", "mag"].map((k) => `<div class="sect sm">${esc3(T4("pk_" + k))}</div><div class="prcards">${PRESETS.filter((p) => p.kind === k).map((p) => `<button class="prcard" data-id="${p.id}" title="${esc3(T4("pd_" + p.id))}"><canvas data-pic="${p.id}" width="300" height="190"></canvas><b>${esc3(name(p))}</b><span>${size(p)}</span></button>`).join("")}</div>`).join("")}</div>
    <div class="muted" data-desc style="margin:8px 0 6px;min-height:2.6em"></div><div class="prg prf"><label><span>${esc3(T4("doc_title"))}</span><input data-v="title" value="${esc3(v.title)}"></label><label><span>${esc3(T4("author"))}</span><input data-v="author"></label><label><span>${esc3(T4("lang"))}</span><select data-v="lang">${LANGS.map((k) => `<option value="${k}" ${k === v.lang ? "selected" : ""}>${esc3(T4("l_" + k))}</option>`).join("")}</select></label><label><span>${esc3(T4("pr_yours"))}</span><button data-file>${ic4("folder-open", 14)} <span data-fn>${esc3(T4("pr_file"))}</span></button></label></div>${d ? `<div class="row wrap" style="margin-top:8px"><label class="ck"><input type="radio" name="prk" value="" checked> ${esc3(T4("pr_new"))}</label><label class="ck"><input type="radio" name="prk" value="1"> ${esc3(T4("pr_keep"))}</label></div>` : ""}
    <div class="row end">${close2 ? `<button data-x>${esc3(T4("cancel"))}</button>` : `<button data-idml>${ic4("folder-open", 14)} ${esc3(T4("i_menu"))}</button><button data-blank>${esc3(T4("pr_blank"))}</button>`}<button class="primary" data-use>${esc3(T4("pr_use"))}</button></div></div>`;
  shown = el2;
  const mark2 = () => {
    for (const b of $$3("[data-id]", el2)) b.classList.toggle("on", b.dataset.id === v.id);
    $3("[data-desc]", el2).textContent = T4("pd_" + v.id);
    for (const q of $$3(".prf input, .prf select, .prf button", el2)) q.disabled = v.keep;
  };
  for (const b of $$3("[data-id]", el2)) {
    b.onclick = () => {
      v.id = b.dataset.id;
      mark2();
    };
    b.ondblclick = () => go();
  }
  for (const i of $$3("[data-v]", el2)) i.onchange = () => {
    v[i.dataset.v] = i.value;
  };
  for (const r of $$3("[name=prk]", el2)) r.onchange = () => {
    v.keep = !!r.value;
    mark2();
  };
  $3("[data-file]", el2).onclick = async () => {
    const f2 = await pickFile(".docx,.txt,.md,.html,.htm");
    if (f2) {
      v.file = f2;
      $3("[data-fn]", el2).textContent = f2.name;
    }
  };
  const go = async () => {
    if (busy) return;
    busy = true;
    for (const i of $$3("[data-v]", el2)) v[i.dataset.v] = i.value;
    try {
      if (v.keep) await dress(v.id);
      else if (!await use(v.id, v)) {
        busy = false;
        return;
      }
      close2?.();
    } catch (e) {
      console.error(e);
      busy = false;
      L4.toast(e.message, "warn");
    }
  };
  $3("[data-use]", el2).onclick = go;
  const B2 = $3("[data-blank]", el2), I3 = $3("[data-idml]", el2), C = $3("[data-x]", el2);
  if (B2) B2.onclick = () => {
    shown = null;
    blankForm(el2, () => build(el2));
  };
  if (I3) I3.onclick = () => X.act.idml();
  if (C) C.onclick = close2;
  mark2();
  requestAnimationFrame(async () => {
    for (const p of PRESETS) {
      const c = $3(`canvas[data-pic="${p.id}"]`, el2);
      if (!c) return;
      try {
        picture(c, p.id);
      } catch (e) {
        console.error(p.id, e);
      }
      await new Promise((r) => setTimeout(r));
    }
  });
}
var newForm = (el2) => build(el2);
function gallery() {
  const m = $3("#askModal"), close2 = () => {
    m.classList.remove("open");
    m.innerHTML = "";
    m.onkeydown = null;
    shown = null;
  };
  m.classList.add("open");
  build(m, close2);
  m.onkeydown = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close2();
    }
  };
  $3("[data-use]", m).focus();
}
var fontsOf = (d) => Promise.all([...new Set(d.styles.para.map((s) => {
  const k = paraLook(d, { ps: s.id });
  return `${k.font}|${k.style}`;
}))].map((k) => fontReady(...k.split("|"))));
var read3 = async (f2) => {
  let q;
  try {
    q = await readText(f2);
  } catch (e) {
    console.warn(e);
  }
  if (!q?.length) {
    L4.toast(T4("bad_text", { name: f2.name }), "warn");
    return null;
  }
  return q;
};
function put(d, q) {
  const s = d.stories[d.main], R = toRich(d, q, T4);
  insertRich(s, 0, s.text.length, R);
  for (const p of s.paras) delete p.ov;
  fill(d, s, true);
}
async function use(id, v) {
  let q = null;
  if (v.file && !(q = await read3(v.file))) return false;
  const d = makePreset(id, options({ title: "", author: "", lang: langOf(), ...v }));
  await fontsOf(d);
  if (v.title?.trim()) d.title = v.title.trim();
  checkpoint2();
  L4.data(d);
  if (q) put(d, q);
  else if (d.main) fill(d, d.stories[d.main]);
  X.opened();
  L4.toast(T4("pr_done", { name: T4("pn_" + id), n: d.pages.length }));
  return true;
}
async function dress(id) {
  const n = makePreset(id, options({ lang: X.D().styles.para[0]?.p.lang || langOf(), title: X.D().title || P4.doc.name || "", author: "" }));
  await fontsOf(n);
  checkpoint2();
  const d = X.D(), F = restyle(d, n);
  for (const k of new Set(F.map((q) => q.story))) if (d.stories[k]) fill(d, d.stories[k], true);
  X.opened();
  L4.toast(T4("pr_dressed", { name: T4("pn_" + id) }));
}
async function pour(f2 = null) {
  f2 ||= await pickFile(".docx,.txt,.md,.html,.htm");
  const d = X.D();
  if (!f2 || !d?.stories[d.main]) return;
  const q = await read3(f2);
  if (!q) return;
  checkpoint2();
  put(d, q);
  X.opened();
  L4.toast(T4("pr_poured", { n: d.pages.length }));
}

// src/export.js
var export_exports = {};
__export(export_exports, {
  DEFAULTS: () => DEFAULTS,
  boardSheets: () => boardSheets,
  check: () => check,
  infoLine: () => infoLine,
  layoutSheets: () => layoutSheets,
  makePdf: () => makePdf,
  paintSheets: () => paintSheets,
  range: () => range2
});
import { P as P5, ASSETS as ASSETS4, walk } from "/js/core/doc.js";
import { flatten as flatten2 } from "/js/core/raster.js";

// src/pdf.js
var f = (v) => {
  const s = (+v).toFixed(3);
  return s.includes(".") ? s.replace(/\.?0+$/, "") || "0" : s;
};
var enc = (s) => {
  const u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255;
  return u;
};
var join = (L8) => {
  const o = new Uint8Array(L8.reduce((n, x) => n + x.length, 0));
  let p = 0;
  for (const x of L8) {
    o.set(x, p);
    p += x.length;
  }
  return o;
};
var deflate = async (u) => {
  const c = new CompressionStream("deflate"), w = c.writable.getWriter();
  w.write(u);
  w.close();
  return new Uint8Array(await new Response(c.readable).arrayBuffer());
};
var str = (s) => /^[\x20-\x7e]*$/.test(s) ? `(${s.replace(/[\\()]/g, "\\$&")})` : `<FEFF${[...Array(s.length).keys()].map((i) => s.charCodeAt(i).toString(16).padStart(4, "0")).join("").toUpperCase()}>`;
var hex = (n) => n.toString(16).padStart(4, "0").toUpperCase();
var Pdf = class {
  constructor() {
    this.o = [];
    this.fonts = /* @__PURE__ */ new Map();
    this.states = /* @__PURE__ */ new Map();
    this.pics = /* @__PURE__ */ new Map();
  }
  ref() {
    this.o.push(null);
    return this.o.length;
  }
  set(n, body) {
    this.o[n - 1] = body;
    return n;
  }
  add(body) {
    return this.set(this.ref(), body);
  }
  async stream(dict, data2, packed = false) {
    const u = typeof data2 === "string" ? enc(data2) : data2, z = packed ? u : await deflate(u);
    return this.add({ d: `<< ${dict} ${packed ? "" : "/Filter /FlateDecode "}/Length ${z.length} >>`, s: z });
  }
  /** transparency, blending, overprint → its name on a page */
  state(a = 1, bm = "Normal", op = false) {
    const k = `/ca ${f(a)} /CA ${f(a)} /BM /${bm} /op ${op} /OP ${op} /OPM ${op ? 1 : 0}`;
    if (!this.states.has(k)) this.states.set(k, [`G${this.states.size}`, this.add(`<< /Type /ExtGState ${k} >>`)]);
    if (a < 1 || bm !== "Normal") this.clear = true;
    return this.states.get(k);
  }
  font(F) {
    let q = this.fonts.get(F);
    if (!q) this.fonts.set(F, q = { name: `F${this.fonts.size}`, ref: this.ref(), used: /* @__PURE__ */ new Map() });
    return q;
  }
  async endFonts() {
    for (const [F, q] of this.fonts) await font2(this, F, q);
  }
  /** the file. info = { Title, … }, root = more of the catalogue */
  save(pages2, info, root, version = "1.6") {
    const tree = this.pagesRef, cat = this.add(`<< /Type /Catalog /Pages ${tree} 0 R ${root} >>`);
    this.set(tree, `<< /Type /Pages /Count ${pages2.length} /Kids [${pages2.map((p2) => p2 + " 0 R").join(" ")}] >>`);
    const inf = this.add(`<< ${Object.entries(info).map(([k, v]) => `/${k} ${v}`).join(" ")} >>`);
    const L8 = [enc(`%PDF-${version}
%\xE2\xE3\xCF\xD3
`)], at3 = [];
    let p = L8[0].length;
    const put2 = (u) => {
      L8.push(u);
      p += u.length;
    };
    this.o.forEach((b, i) => {
      at3.push(p);
      const h = `${i + 1} 0 obj
`;
      if (typeof b === "string") put2(enc(h + b + "\nendobj\n"));
      else {
        put2(enc(h + b.d + "\nstream\n"));
        put2(b.s);
        put2(enc("\nendstream\nendobj\n"));
      }
    });
    const x = p, id = [...crypto.getRandomValues(new Uint8Array(16))].map((v) => v.toString(16).padStart(2, "0")).join("");
    put2(enc(`xref
0 ${at3.length + 1}
0000000000 65535 f 
${at3.map((v) => String(v).padStart(10, "0") + " 00000 n \n").join("")}trailer
<< /Size ${at3.length + 1} /Root ${cat} 0 R /Info ${inf} 0 R /ID [<${id}> <${id}>] >>
startxref
${x}
%%EOF
`));
    return join(L8);
  }
};
var SUB2 = null;
async function initFontsPdf(bytes) {
  if (SUB2) return;
  const m = (await WebAssembly.instantiate(bytes)).instance.exports;
  m._initialize?.();
  SUB2 = m;
}
function subset(bytes, gids) {
  const m = SUB2, p = m.malloc(bytes.length);
  new Uint8Array(m.memory.buffer).set(bytes, p);
  const blob = m.hb_blob_create(p, bytes.length, 2, 0, 0), face = m.hb_face_create(blob, 0), inp = m.hb_subset_input_create_or_fail();
  m.hb_subset_input_set_flags(inp, 2 | 64 | 1);
  m.hb_subset_input_pin_all_axes_to_default(inp, face);
  const S5 = m.hb_subset_input_glyph_set(inp);
  for (const g of gids) m.hb_set_add(S5, g);
  const r = m.hb_subset_or_fail(face, inp);
  let out = null;
  if (r) {
    const b = m.hb_face_reference_blob(r), n = m.hb_blob_get_length(b), d = m.hb_blob_get_data(b, 0);
    out = new Uint8Array(m.memory.buffer, d, n).slice();
    m.hb_blob_destroy(b);
    m.hb_face_destroy(r);
  }
  m.hb_subset_input_destroy(inp);
  m.hb_face_destroy(face);
  m.hb_blob_destroy(blob);
  m.free(p);
  return out;
}
var table = (b, tag) => {
  const v = new DataView(b.buffer, b.byteOffset, b.length);
  for (let i = 0; i < v.getUint16(4); i++) {
    const r = 12 + i * 16;
    if (String.fromCharCode(b[r], b[r + 1], b[r + 2], b[r + 3]) === tag) return b.subarray(v.getUint32(r + 8), v.getUint32(r + 8) + v.getUint32(r + 12));
  }
  return null;
};
var allowed = (F) => {
  const t = table(F.bytes, "OS/2"), v = t && t.length > 9 ? t[8] << 8 | t[9] : 0;
  return (v & 15) === 2 || v & 512 ? "no" : v & 256 ? "whole" : "embed";
};
var canEmbed = (F) => allowed(F) !== "no" && !table(F.bytes, "CFF2");
var widthOf = (F, g) => {
  let w = (F.wide ||= /* @__PURE__ */ new Map()).get(g);
  if (w === void 0) F.wide.set(g, w = F.font.glyphHAdvance(g) / F.u);
  return w;
};
async function font2(pdf, F, q) {
  const G = [...q.used.keys()].sort((a, b2) => a - b2), b = allowed(F) === "embed" && subset(F.bytes, [0, ...G]) || F.bytes, cff = table(b, "CFF "), head = table(F.bytes, "head"), hv = new DataView(head.buffer, head.byteOffset, head.length), k = 1e3 / F.u, box3 = [36, 38, 40, 42].map((o) => Math.round(hv.getInt16(o) * k)), post = table(F.bytes, "post"), ang = post ? new DataView(post.buffer, post.byteOffset).getInt32(4) / 65536 : 0;
  let tag = "", n = G.reduce((s, g) => s * 31 + g >>> 0, G.length);
  for (let i = 0; i < 6; i++) {
    tag += String.fromCharCode(65 + n % 26);
    n = Math.floor(n / 26) + i * 7;
  }
  const ps = (F.face.getName(6, "en") || "Font").replace(/[^!-~]|[()<>[\]{}/%]/g, ""), name = `${tag}+${ps}`;
  const file2 = await pdf.stream(cff ? "/Subtype /CIDFontType0C" : `/Length1 ${b.length}`, cff || b), desc = pdf.add(`<< /Type /FontDescriptor /FontName /${name} /Flags 4 /FontBBox [${box3.join(" ")}] /ItalicAngle ${f(ang)} /Ascent ${Math.round(F.asc * 1e3)} /Descent ${Math.round(-F.desc * 1e3)} /CapHeight ${Math.round(F.asc * 700)} /StemV 80 /FontFile${cff ? 3 : 2} ${file2} 0 R >>`), W3 = G.map((g) => `${g} [${f(widthOf(F, g) * 1e3)}]`).join(" ");
  const cid = pdf.add(`<< /Type /Font /Subtype /CIDFontType${cff ? 0 : 2} /BaseFont /${name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${desc} 0 R /DW 0 /W [${W3}] ${cff ? "" : "/CIDToGIDMap /Identity "}>>`), C = [...q.used].filter(([, t]) => t), blocks = [];
  for (let i = 0; i < C.length; i += 100) {
    const P10 = C.slice(i, i + 100);
    blocks.push(`${P10.length} beginbfchar
${P10.map(([g, t]) => `<${hex(g)}> <${[...Array(t.length).keys()].map((j) => hex(t.charCodeAt(j))).join("")}>`).join("\n")}
endbfchar`);
  }
  const uni = await pdf.stream("", `/CIDInit /ProcSet findresource begin
12 dict begin
begincmap
/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def
/CMapName /Adobe-Identity-UCS def
/CMapType 2 def
1 begincodespacerange
<0000> <FFFF>
endcodespacerange
${blocks.join("\n")}
endcmap
CMapName currentdict /CMap defineresource pop
end
end`);
  pdf.set(q.ref, `<< /Type /Font /Subtype /Type0 /BaseFont /${name}${cff ? "-Identity-H" : ""} /Encoding /Identity-H /DescendantFonts [${cid} 0 R] /ToUnicode ${uni} 0 R >>`);
}
var arc = (x0, y0, rx, ry, rot, big, sweep, x, y) => {
  const p = rot * Math.PI / 180, c = Math.cos(p), s = Math.sin(p), dx = (x0 - x) / 2, dy = (y0 - y) / 2, u = c * dx + s * dy, v = -s * dx + c * dy;
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  if (!rx || !ry) return [["L", x, y]];
  const l = u * u / rx / rx + v * v / ry / ry;
  if (l > 1) {
    rx *= Math.sqrt(l);
    ry *= Math.sqrt(l);
  }
  const k = (big === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * v * v - ry * ry * u * u) / (rx * rx * v * v + ry * ry * u * u))), cx1 = k * rx * v / ry, cy1 = -k * ry * u / rx, cx = c * cx1 - s * cy1 + (x0 + x) / 2, cy = s * cx1 + c * cy1 + (y0 + y) / 2, a = Math.atan2((v - cy1) / ry, (u - cx1) / rx);
  let d = Math.atan2((-v - cy1) / ry, (-u - cx1) / rx) - a;
  if (sweep && d < 0) d += 2 * Math.PI;
  if (!sweep && d > 0) d -= 2 * Math.PI;
  return bend(cx, cy, rx, ry, p, a, d);
};
function bend(cx, cy, rx, ry, rot, a, d) {
  const n = Math.max(1, Math.ceil(Math.abs(d) / (Math.PI / 2) - 1e-6)), t = d / n, h = 4 / 3 * Math.tan(t / 4), c = Math.cos(rot), s = Math.sin(rot), P10 = (u, v) => [cx + rx * u * c - ry * v * s, cy + rx * u * s + ry * v * c], out = [];
  for (let i = 0; i < n; i++) {
    const p = a + i * t, q = p + t, C = Math.cos, S5 = Math.sin;
    out.push(["C", ...P10(C(p) - h * S5(p), S5(p) + h * C(p)), ...P10(C(q) + h * S5(q), S5(q) - h * C(q)), ...P10(C(q), S5(q))]);
  }
  return out;
}
function pathOf(d) {
  const out = [];
  let x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, last = "";
  for (const m of d.matchAll(/([a-zA-Z])([^a-zA-Z]*(?:e-?\d+[^a-zA-Z]*)*)/g)) {
    let c = m[1];
    const N = (m[2].match(/-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || []).map(Number);
    let i = 0;
    do {
      const r = c === c.toLowerCase(), C = c.toUpperCase(), X3 = () => N[i++] + (r ? x : 0), Y = () => N[i++] + (r ? y : 0);
      if (C === "M") {
        x = X3();
        y = Y();
        sx = x;
        sy = y;
        out.push(["M", x, y]);
        c = r ? "l" : "L";
      } else if (C === "L") {
        x = X3();
        y = Y();
        out.push(["L", x, y]);
      } else if (C === "H") {
        x = X3();
        out.push(["L", x, y]);
      } else if (C === "V") {
        y = Y();
        out.push(["L", x, y]);
      } else if (C === "C" || C === "S") {
        const a = C === "S" ? /[CS]/.test(last) ? [2 * x - px, 2 * y - py] : [x, y] : [X3(), Y()], b = [X3(), Y()], e = [X3(), Y()];
        out.push(["C", ...a, ...b, ...e]);
        [px, py] = b;
        [x, y] = e;
      } else if (C === "Q" || C === "T") {
        const q = C === "T" ? /[QT]/.test(last) ? [2 * x - px, 2 * y - py] : [x, y] : [X3(), Y()], e = [X3(), Y()];
        out.push(["C", x + 2 / 3 * (q[0] - x), y + 2 / 3 * (q[1] - y), e[0] + 2 / 3 * (q[0] - e[0]), e[1] + 2 / 3 * (q[1] - e[1]), ...e]);
        [px, py] = q;
        [x, y] = e;
      } else if (C === "A") {
        const q = [N[i++], N[i++], N[i++], N[i++], N[i++]], e = [X3(), Y()];
        out.push(...arc(x, y, ...q, ...e));
        [x, y] = e;
      } else if (C === "Z") {
        out.push(["Z"]);
        x = sx;
        y = sy;
      } else break;
      last = C;
    } while (i < N.length);
  }
  return out;
}
var oval = (x, y, w, h) => [["M", x + w, y + h / 2], ...bend(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 2 * Math.PI), ["Z"]];
var I = [1, 0, 0, 1, 0, 0];
var words2 = (P10, m = I) => P10.map((s) => {
  if (s[0] === "Z") return "h";
  let o = "";
  for (let i = 1; i < s.length; i += 2) o += `${f(s[i] * m[0] + s[i + 1] * m[2] + m[4])} ${f(s[i] * m[1] + s[i + 1] * m[3] + m[5])} `;
  return o + { M: "m", L: "l", C: "c" }[s[0]];
}).join("\n");
var Page = class {
  /** ink(rgb 0…1) and cmyk(0…100) give colours in PDF words: o.cmyk true = press */
  constructor(pdf, ink, cmyk) {
    this.pdf = pdf;
    this.c = [];
    this.ink = ink;
    this.cmyk = cmyk;
    this.r = { Font: /* @__PURE__ */ new Map(), XObject: /* @__PURE__ */ new Map(), ExtGState: /* @__PURE__ */ new Map(), Shading: /* @__PURE__ */ new Map() };
  }
  put(s) {
    this.c.push(s);
  }
  cm(m) {
    this.put(`${m.map(f).join(" ")} cm`);
  }
  gs(a, bm, op) {
    const [n, r] = this.pdf.state(a, bm, op);
    this.r.ExtGState.set(n, r);
    this.put(`/${n} gs`);
  }
  image(ref, x, y, w, h, m = null) {
    const n = `I${ref}`;
    this.r.XObject.set(n, ref);
    this.put("q");
    if (m) this.cm(m);
    this.cm([w, 0, 0, -h, x, y + h]);
    this.put(`/${n} Do
Q`);
  }
  shade(ref, m) {
    const n = `S${ref}`;
    this.r.Shading.set(n, ref);
    this.cm(m);
    this.put(`/${n} sh`);
  }
  /** glyphs = [{ g, x, y, t: its letters }], in the space of m */
  text(F, size, G, m = null, mode = "") {
    if (!G.length) return;
    const q = this.pdf.font(F);
    this.r.Font.set(q.name, q.ref);
    const o = ["BT", `/${q.name} ${f(size)} Tf`];
    if (mode) o.push(mode);
    if (m) {
      this.put("q");
      this.cm(m);
    }
    let i = 0;
    while (i < G.length) {
      const y = G[i].y;
      let pen = G[i].x, s = "", run = "";
      o.push(`1 0 0 -1 ${f(pen)} ${f(y)} Tm`);
      for (; i < G.length && Math.abs(G[i].y - y) < 1e-4; i++) {
        const g = G[i], k = (pen - g.x) / size * 1e3;
        if (Math.abs(k) > 0.05) {
          if (run) s += `<${run}>`;
          run = "";
          s += f(k);
          pen = g.x;
        }
        run += hex(g.g);
        if (!q.used.get(g.g)) q.used.set(g.g, g.t || "");
        pen += widthOf(F, g.g) * size;
      }
      if (run) s += `<${run}>`;
      o.push(`[${s}] TJ`);
    }
    o.push("ET");
    this.put(o.join("\n"));
    if (m) this.put("Q");
  }
  res() {
    return Object.entries(this.r).filter(([, m]) => m.size).map(([k, m]) => `/${k} << ${[...m].map(([n, r]) => `/${n} ${r} 0 R`).join(" ")} >>`).join(" ");
  }
};

// src/jpeg.js
var ZZ = [0, 1, 8, 16, 9, 2, 3, 10, 17, 24, 32, 25, 18, 11, 4, 5, 12, 19, 26, 33, 40, 48, 41, 34, 27, 20, 13, 6, 7, 14, 21, 28, 35, 42, 49, 56, 57, 50, 43, 36, 29, 22, 15, 23, 30, 37, 44, 51, 58, 59, 52, 45, 38, 31, 39, 46, 53, 60, 61, 54, 47, 55, 62, 63];
var Q0 = [16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62, 18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101, 72, 92, 95, 98, 112, 100, 103, 99];
var DCN = [0, 1, 5, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0];
var DCV = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
var ACN = [0, 2, 1, 3, 3, 2, 4, 3, 5, 5, 4, 4, 0, 0, 1, 125];
var ACV = [1, 2, 3, 0, 4, 17, 5, 18, 33, 49, 65, 6, 19, 81, 97, 7, 34, 113, 20, 50, 129, 145, 161, 8, 35, 66, 177, 193, 21, 82, 209, 240, 36, 51, 98, 114, 130, 9, 10, 22, 23, 24, 25, 26, 37, 38, 39, 40, 41, 42, 52, 53, 54, 55, 56, 57, 58, 67, 68, 69, 70, 71, 72, 73, 74, 83, 84, 85, 86, 87, 88, 89, 90, 99, 100, 101, 102, 103, 104, 105, 106, 115, 116, 117, 118, 119, 120, 121, 122, 131, 132, 133, 134, 135, 136, 137, 138, 146, 147, 148, 149, 150, 151, 152, 153, 154, 162, 163, 164, 165, 166, 167, 168, 169, 170, 178, 179, 180, 181, 182, 183, 184, 185, 186, 194, 195, 196, 197, 198, 199, 200, 201, 202, 210, 211, 212, 213, 214, 215, 216, 217, 218, 225, 226, 227, 228, 229, 230, 231, 232, 233, 234, 241, 242, 243, 244, 245, 246, 247, 248, 249, 250];
var codes = (N, V) => {
  const T8 = new Int32Array(512);
  let c = 0, k = 0;
  for (let l = 1; l <= 16; l++) {
    for (let i = 0; i < N[l - 1]; i++, c++, k++) {
      T8[V[k] * 2] = c;
      T8[V[k] * 2 + 1] = l;
    }
    c <<= 1;
  }
  return T8;
};
var DC = codes(DCN, DCV);
var AC = codes(ACN, ACV);
var COS = new Float32Array(64);
for (let u = 0; u < 8; u++) for (let x = 0; x < 8; x++) COS[u * 8 + x] = Math.cos((2 * x + 1) * u * Math.PI / 16) * (u ? 0.5 : Math.SQRT1_2 / 2);
async function jpeg(px, w, h, n, quality = 90, rest2 = null) {
  const s = quality < 50 ? 5e3 / quality : 200 - quality * 2, Q = Q0.map((v) => Math.max(1, Math.min(255, Math.floor((v * s + 50) / 100)))), iq = Float32Array.from(Q, (v) => 1 / v);
  let out = new Uint8Array(Math.max(4096, w * h * n >> 1) + 1024), p = 0, acc = 0, bits = 0;
  const need = (k) => {
    if (p + k > out.length) {
      const o = new Uint8Array(out.length * 2 + k);
      o.set(out);
      out = o;
    }
  }, B2 = (...L8) => {
    need(L8.length);
    for (const v of L8) out[p++] = v;
  }, W3 = (v) => B2(v >> 8, v & 255), put2 = (c, l) => {
    acc = acc << l | c;
    bits += l;
    while (bits >= 8) {
      const v = acc >> bits - 8 & 255;
      out[p++] = v;
      if (v === 255) out[p++] = 0;
      bits -= 8;
    }
    acc &= (1 << bits) - 1;
  };
  B2(255, 216, 255, 219);
  W3(67);
  B2(0);
  for (const z of ZZ) B2(Q[z]);
  B2(255, 192);
  W3(8 + n * 3);
  B2(8);
  W3(h);
  W3(w);
  B2(n);
  for (let c = 1; c <= n; c++) B2(c, 17, 0);
  for (const [id, N, V] of [[0, DCN, DCV], [16, ACN, ACV]]) {
    B2(255, 196);
    W3(19 + V.length);
    B2(id, ...N, ...V);
  }
  B2(255, 218);
  W3(6 + n * 2);
  B2(n);
  for (let c = 1; c <= n; c++) B2(c, 0);
  B2(0, 63, 0);
  const pred = new Int32Array(n), S5 = new Float32Array(64), T8 = new Float32Array(64), C = new Int32Array(64), size = (v) => 32 - Math.clz32(v < 0 ? -v : v);
  for (let by = 0; by < h; by += 8) {
    need(w * n * 32 + 4096);
    if (rest2 && by % 256 === 0) await rest2(by / h);
    for (let bx = 0; bx < w; bx += 8) for (let c = 0; c < n; c++) {
      let flat = true;
      const v0 = px[(by * w + bx) * n + c];
      for (let y = 0; y < 8; y++) {
        const r = Math.min(h - 1, by + y) * w;
        for (let x = 0; x < 8; x++) {
          const v = px[(r + Math.min(w - 1, bx + x)) * n + c];
          if (v !== v0) flat = false;
          S5[y * 8 + x] = v - 128;
        }
      }
      let end = 0;
      if (flat) {
        C.fill(0);
        C[0] = Math.round((v0 - 128) * 8 * iq[0]);
      } else {
        for (let y = 0; y < 8; y++) for (let u = 0; u < 8; u++) {
          let q = 0;
          for (let x = 0; x < 8; x++) q += S5[y * 8 + x] * COS[u * 8 + x];
          T8[y * 8 + u] = q;
        }
        for (let u = 0; u < 8; u++) for (let v = 0; v < 8; v++) {
          let q = 0;
          for (let y = 0; y < 8; y++) q += T8[y * 8 + u] * COS[v * 8 + y];
          C[v * 8 + u] = Math.round(q * iq[v * 8 + u]);
        }
        for (let i = 63; i > 0; i--) if (C[ZZ[i]]) {
          end = i;
          break;
        }
      }
      const d = C[0] - pred[c];
      pred[c] = C[0];
      let l = size(d);
      put2(DC[l * 2], DC[l * 2 + 1]);
      if (l) put2((d < 0 ? d - 1 : d) & (1 << l) - 1, l);
      let run = 0;
      for (let i = 1; i <= end; i++) {
        const v = C[ZZ[i]];
        if (!v) {
          run++;
          continue;
        }
        while (run > 15) {
          put2(AC[480], AC[481]);
          run -= 16;
        }
        l = size(v);
        const k = (run << 4 | l) * 2;
        put2(AC[k], AC[k + 1]);
        put2((v < 0 ? v - 1 : v) & (1 << l) - 1, l);
        run = 0;
      }
      if (end < 63) put2(AC[0], AC[1]);
    }
  }
  if (bits) put2((1 << 8 - bits) - 1, 8 - bits);
  B2(255, 217);
  return out.slice(0, p);
}

// src/record.js
import { ASSETS as ASSETS3 } from "/js/core/doc.js";
import { drawPiece as drawPiece2 } from "/js/render.js";
var BM = { multiply: "Multiply", screen: "Screen", overlay: "Overlay", darken: "Darken", lighten: "Lighten", "color-dodge": "ColorDodge", "color-burn": "ColorBurn", "hard-light": "HardLight", "soft-light": "SoftLight", difference: "Difference", exclusion: "Exclusion", hue: "Hue", saturation: "Saturation", color: "Color", luminosity: "Luminosity", lighter: "Screen" };
var Real = window.Path2D;
var GR = /* @__PURE__ */ new WeakMap();
var P22 = CanvasRenderingContext2D.prototype;
var Path = class _Path extends Real {
  constructor(d) {
    super(d instanceof _Path || typeof d === "string" ? d : d || "");
    this.o = typeof d === "string" ? pathOf(d) : d?.o ? [...d.o] : d ? null : [];
  }
  addPath(p, m) {
    super.addPath(p, m);
    const M2 = m ? [m.a, m.b, m.c, m.d, m.e, m.f] : null;
    if (!p.o || !this.o) this.o = null;
    else this.o.push(...M2 ? p.o.map((s) => mapped(s, M2)) : p.o);
  }
};
var mapped = (s, m) => {
  const o = [s[0]];
  for (let i = 1; i < s.length; i += 2) o.push(s[i] * m[0] + s[i + 1] * m[2] + m[4], s[i] * m[1] + s[i + 1] * m[3] + m[5]);
  return o;
};
var SHAPES = {
  moveTo: (x, y) => [["M", x, y]],
  lineTo: (x, y) => [["L", x, y]],
  closePath: () => [["Z"]],
  bezierCurveTo: (...a) => [["C", ...a]],
  rect: (x, y, w, h) => [["M", x, y], ["L", x + w, y], ["L", x + w, y + h], ["L", x, y + h], ["Z"]],
  quadraticCurveTo(a, b, x, y) {
    const q = this.last();
    return [["C", q[0] + 2 / 3 * (a - q[0]), q[1] + 2 / 3 * (b - q[1]), x + 2 / 3 * (a - x), y + 2 / 3 * (b - y), x, y]];
  },
  ellipse(cx, cy, rx, ry, rot, a, b, back) {
    let d = b - a;
    const T8 = 2 * Math.PI;
    if (!back) d = d >= T8 ? T8 : (d % T8 + T8) % T8;
    else d = d <= -T8 ? -T8 : -((-d % T8 + T8) % T8);
    if (!d && a !== b) d = back ? -T8 : T8;
    if (d === T8 && !rot && !a) return oval(cx - rx, cy - ry, rx * 2, ry * 2);
    const c = Math.cos(rot), s = Math.sin(rot), u = rx * Math.cos(a), v = ry * Math.sin(a);
    return [[this.last() ? "L" : "M", cx + u * c - v * s, cy + u * s + v * c], ...bend(cx, cy, rx, ry, rot, a, d)];
  },
  arc(x, y, r, a, b, back) {
    return SHAPES.ellipse.call(this, x, y, r, r, 0, a, b, back);
  },
  roundRect(x, y, w, h, r = 0) {
    const R = (Array.isArray(r) ? r : [r]).map((v) => Math.min(+v || 0, w / 2, h / 2)), [a, b = a, c = a, d = b] = R, q = (cx, cy, k, t) => k ? bend(cx, cy, k, k, 0, t, Math.PI / 2) : [], H = Math.PI / 2;
    return [["M", x + a, y], ["L", x + w - b, y], ...q(x + w - b, y + b, b, -H), ["L", x + w, y + h - c], ...q(x + w - c, y + h - c, c, 0), ["L", x + d, y + h], ...q(x + d, y + h - d, d, H), ["L", x, y + a], ...q(x + a, y + a, a, Math.PI), ["Z"]];
  }
};
for (const k of Object.keys(SHAPES)) Path.prototype[k] = function(...a) {
  Real.prototype[k].apply(this, a);
  if (this.o) this.o.push(...SHAPES[k].apply({ last: () => {
    const q = this.o.findLast((s) => s.length > 2);
    return q ? q.slice(-2) : null;
  } }, a));
};
async function recordPiece(page, p, o) {
  const k = Math.min(o.scale, Math.sqrt(48e6 / (p.w * p.h)), 12e3 / Math.max(p.w, p.h)), c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(p.w * k));
  c.height = Math.max(1, Math.round(p.h * k));
  const x = c.getContext("2d");
  x.scale(c.width / p.w, c.height / p.h);
  const jobs = [], S5 = [c.width / p.w, c.height / p.h];
  const M2 = () => {
    const t = x.getTransform();
    return [t.a / S5[0], t.b / S5[1], t.c / S5[0], t.d / S5[1], t.e / S5[0], t.f / S5[1]];
  }, Q = (f2) => jobs.push(f2), grow2 = (m) => Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]));
  const colour2 = (v) => {
    if (typeof v !== "string") return null;
    const q = /^#(..)(..)(..)$/.exec(v);
    if (q) return [parseInt(q[1], 16), parseInt(q[2], 16), parseInt(q[3], 16), 1];
    const r = v.match(/[\d.]+/g)?.map(Number);
    return r ? [r[0], r[1], r[2], r[3] ?? 1] : null;
  }, mode = () => {
    const g = x.globalCompositeOperation;
    if (g === "source-over") return "Normal";
    if (g === "lighter") o.note("add");
    return BM[g] || null;
  };
  const pixels = (call) => {
    const t = document.createElement("canvas");
    t.width = c.width;
    t.height = c.height;
    const y = t.getContext("2d", { willReadFrequently: true });
    y.setTransform(x.getTransform());
    for (const q of ["fillStyle", "strokeStyle", "lineWidth", "lineJoin", "lineCap", "miterLimit", "globalAlpha", "filter", "font", "textAlign", "textBaseline", "imageSmoothingEnabled"]) y[q] = x[q];
    y.setLineDash(x.getLineDash());
    call(y);
    const D5 = y.getImageData(0, 0, t.width, t.height).data;
    let a = t.width, b = t.height, r = -1, d = -1;
    for (let j = 0, i = 3; j < t.height; j++) for (let n = 0; n < t.width; n++, i += 4) if (D5[i]) {
      if (n < a) a = n;
      if (n > r) r = n;
      if (j < b) b = j;
      if (j > d) d = j;
    }
    if (r < 0) return;
    const s = document.createElement("canvas");
    s.width = r - a + 1;
    s.height = d - b + 1;
    s.getContext("2d").drawImage(t, -a, -b);
    const bm = mode() || "Normal";
    o.note("effect");
    Q(() => o.picture(s, a / S5[0], b / S5[1], s.width / S5[0], s.height / S5[1], null, 1, bm));
  };
  const paint = (ops, m, style, stroke, rule2, call) => {
    const bm = mode(), a = x.globalAlpha;
    if (!ops || !bm || x.filter !== "none") return pixels(call);
    const W3 = words2(ops, m), end = stroke ? "S" : rule2 === "evenodd" ? "f*" : "f", col = colour2(style), line2 = stroke ? `${(x.lineWidth * grow2(m)).toFixed(4)} w ${{ butt: 0, round: 1, square: 2 }[x.lineCap]} J ${{ miter: 0, round: 1, bevel: 2 }[x.lineJoin]} j ${Math.max(1, x.miterLimit)} M [${x.getLineDash().map((v) => (v * grow2(m)).toFixed(3)).join(" ")}] ${(x.lineDashOffset * grow2(m)).toFixed(3)} d` : "";
    if (col) {
      if (col[3] * a <= 0) return;
      return Q(() => {
        page.put("q");
        page.gs(col[3] * a, bm);
        page.put(`${line2} ${o.rgb(col, stroke)}
${W3}
${end}
Q`);
      });
    }
    const g = GR.get(style);
    if (!g || stroke || !g.stops.length || g.stops.some((s) => Math.abs(s[1][3] - g.stops[0][1][3]) > 4e-3)) return pixels(call);
    const al = g.stops[0][1][3] * a;
    Q(async () => {
      const s = await o.shading(g);
      page.put("q");
      page.gs(al, bm);
      page.put(`${W3}
${rule2 === "evenodd" ? "W*" : "W"} n`);
      page.shade(s, m);
      page.put("Q");
    });
  };
  const letters = (s, tx2, ty, stroke, call) => {
    const F = o.fonts(x.font), m = M2(), bm = mode(), col = colour2(stroke ? x.strokeStyle : x.fillStyle), px = parseFloat(/([\d.]+)px/.exec(x.font)?.[1]);
    if (!s.trim()) return;
    if (!F || !col || !bm || x.filter !== "none" || !px) {
      if (!F) o.note("font");
      return pixels(call);
    }
    const G = F.shape(s), w = G.reduce((n, q) => n + q.adv, 0) * px, want = x.measureText(s).width;
    if (Math.abs(w - want) > Math.max(1.5, want * 0.015) || G.some((q) => !q.g)) {
      o.note("font");
      return pixels(call);
    }
    let px0 = tx2 - (x.textAlign === "center" ? w / 2 : /right|end/.test(x.textAlign) ? w : 0);
    const L8 = G.map((q) => {
      const r = { g: q.g, x: px0 + q.dx * px, y: ty - q.dy * px, t: q.t };
      px0 += q.adv * px;
      return r;
    }), al = col[3] * x.globalAlpha, lw = x.lineWidth;
    if (al <= 0) return;
    Q(() => {
      page.put("q");
      page.gs(al, bm);
      page.put(o.rgb(col, stroke));
      if (canEmbed(F.F)) page.text(F.F, px, L8, m, stroke ? `1 Tr ${lw.toFixed(3)} w 1 j` : "");
      else {
        page.cm(m);
        if (stroke) page.put(`${lw.toFixed(3)} w 1 j`);
        for (const q of L8) page.put(words2(pathOf(F.F.font.glyphToPath(q.g)), [px / F.F.u, 0, 0, -px / F.F.u, q.x, q.y]));
        page.put(stroke ? "S" : "f");
      }
      page.put("Q");
    });
  };
  let cur = [];
  const OV = {
    save() {
      x.save();
      Q(() => page.put("q"));
    },
    restore() {
      x.restore();
      Q(() => page.put("Q"));
    },
    beginPath() {
      x.beginPath();
      cur = [];
    },
    clip(a, b) {
      const P10 = a instanceof Real ? a : null, rule2 = P10 ? b : a;
      P10 ? x.clip(P10, rule2) : x.clip(rule2);
      const W3 = P10 ? P10.o ? words2(P10.o, M2()) : null : words2(cur);
      if (W3 !== null) Q(() => page.put(`${W3 || "0 0 0 0 re"}
${rule2 === "evenodd" ? "W*" : "W"} n`));
    },
    fill(a, b) {
      const P10 = a instanceof Real ? a : null, rule2 = P10 ? b : a, g = (y) => P10 ? y.fill(P10, rule2) : y.fill(rule2);
      paint(P10 ? P10.o : cur, P10 ? M2() : void 0, x.fillStyle, false, rule2, P10 ? g : () => g(x));
      g(x);
    },
    stroke(P10) {
      const g = (y) => P10 ? y.stroke(P10) : y.stroke(), m = M2();
      paint(P10 ? P10.o : cur.map((s) => mapped(s, inverse(m))), m, x.strokeStyle, true, "", g);
      g(x);
    },
    fillRect(a, b, w, h) {
      paint(SHAPES.rect(a, b, w, h), M2(), x.fillStyle, false, "", (y) => y.fillRect(a, b, w, h));
      x.fillRect(a, b, w, h);
    },
    strokeRect(a, b, w, h) {
      paint(SHAPES.rect(a, b, w, h), M2(), x.strokeStyle, true, "", (y) => y.strokeRect(a, b, w, h));
      x.strokeRect(a, b, w, h);
    },
    fillText(s, a, b) {
      letters(s, a, b, false, (y) => y.fillText(s, a, b));
      x.fillText(s, a, b);
    },
    strokeText(s, a, b) {
      letters(s, a, b, true, (y) => y.strokeText(s, a, b));
      x.strokeText(s, a, b);
    },
    drawImage(i, ...a) {
      const g = (y) => y.drawImage(i, ...a), W3 = i.naturalWidth || i.width, H = i.naturalHeight || i.height, [sx, sy, sw, sh, dx, dy, dw, dh] = a.length > 4 ? a : [0, 0, W3, H, a[0], a[1], a[2] ?? W3, a[3] ?? H], bm = mode(), m = M2(), al = x.globalAlpha;
      if (x.filter !== "none" || !bm) pixels(g);
      else if (al > 0 && sw > 0 && sh > 0) {
        const svg = i instanceof HTMLImageElement && [...ASSETS3.values()].some((q) => q.img === i) && /svg/.test(o.kind?.(i) || ""), z = Math.min(svg ? Infinity : 1, Math.max(0.01, Math.hypot(m[0], m[1]) * Math.abs(dw) / sw * k)), t = document.createElement("canvas");
        t.width = Math.max(1, Math.round(sw * z));
        t.height = Math.max(1, Math.round(sh * z));
        const y = t.getContext("2d");
        y.imageSmoothingEnabled = x.imageSmoothingEnabled;
        y.imageSmoothingQuality = "high";
        y.drawImage(i, sx, sy, sw, sh, 0, 0, t.width, t.height);
        if (!(i instanceof HTMLImageElement)) o.note("effect");
        Q(() => o.picture(t, dx, dy, dw, dh, m, al, bm));
      }
      g(x);
    }
  };
  for (const q of Object.keys(SHAPES)) OV[q] = (...a) => {
    const m = M2(), I3 = inverse(m), L8 = { last: () => {
      const s = cur.findLast((v) => v.length > 2);
      return s ? [s.at(-2) * I3[0] + s.at(-1) * I3[2] + I3[4], s.at(-2) * I3[1] + s.at(-1) * I3[3] + I3[5]] : null;
    } };
    cur.push(...SHAPES[q].apply(L8, a).map((s) => mapped(s, m)));
    x[q](...a);
  };
  const ctx = new Proxy(x, { get: (t, q) => {
    if (q in OV) return OV[q];
    const v = t[q];
    return typeof v === "function" ? v.bind(t) : v;
  }, set: (t, q, v) => {
    t[q] = v;
    return true;
  } });
  const was = ["createLinearGradient", "createRadialGradient"].map((q) => [q, P22[q]]), stop = CanvasGradient.prototype.addColorStop, probe = document.createElement("canvas").getContext("2d");
  window.Path2D = Path;
  for (const [q, f2] of was) P22[q] = function(...a) {
    const g = f2.apply(this, a);
    GR.set(g, { kind: q === "createLinearGradient" ? 2 : 3, a, stops: [] });
    return g;
  };
  CanvasGradient.prototype.addColorStop = function(t, v) {
    stop.call(this, t, v);
    probe.fillStyle = "#000";
    probe.fillStyle = v;
    GR.get(this)?.stops.push([t, colour2(probe.fillStyle)]);
  };
  try {
    drawPiece2(ctx, structuredClone(p), null, 0);
  } finally {
    window.Path2D = Real;
    for (const [q, f2] of was) P22[q] = f2;
    CanvasGradient.prototype.addColorStop = stop;
  }
  for (const j of jobs) await j();
}
var inverse = (m) => {
  const d = m[0] * m[3] - m[1] * m[2] || 1e-9;
  return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d];
};

// src/export.js
var DEFAULTS = { press: true, marks: true, register: true, bars: false, info: true, bleed: true, slug: false, spreads: false, max: 300, min: 200, quality: 92, black: true, intent: 1, profile: "", pages: "", wide: 210 };
var fileOf = async (n) => new Uint8Array(await (await fetch(new URL(n, import.meta.url))).arrayBuffer());
var breathe = async () => {
  if (performance.now() - rest < 50) return;
  await new Promise((r) => setTimeout(r));
  rest = performance.now();
};
var rest = 0;
var OWN = { Inter: ["inter-400", "inter-700"], "Open Sans": ["open-sans-600", "open-sans-600"], "Space Grotesk": ["space-grotesk-400", "space-grotesk-700"], "JetBrains Mono": ["jetbrains-mono-400", "jetbrains-mono-700"], Silkscreen: ["silkscreen-400", "silkscreen-700"], "Press Start 2P": ["press-start-2p-400", "press-start-2p-400"], VT323: ["vt323-400", "vt323-400"] };
var OPEN2 = /* @__PURE__ */ new Map();
async function ladleFont(family, bold) {
  const key2 = family + "/" + bold;
  if (OPEN2.has(key2)) return OPEN2.get(key2);
  let F = null;
  try {
    const own3 = Object.entries(P5.doc.assets).find(([, a]) => a.family === family && /^(ttf|otf)$/i.test(a.ext));
    let b = own3 && ASSETS4.get(own3[0])?.bytes;
    if (!b && OWN[family]) b = await fileOf(`fonts/ladle/${OWN[family][+bold]}.ttf`);
    if (!b) {
      const L8 = (await localFonts()).filter((q2) => q2.family === family), q = L8.find((v) => v.style === (bold ? "Bold" : "Regular")) || !bold && L8[0];
      if (q) b = await bytesOf(q);
    }
    if (b) {
      const q = openFont(b.slice());
      F = { F: q, shape: (s) => q.shape(s) };
    }
  } catch (e) {
    console.warn(family, e);
  }
  if (F || !own_(family)) OPEN2.set(key2, F);
  return F;
}
var own_ = (f2) => Object.values(P5.doc.assets).some((a) => a.family === f2);
async function fontsOf2(pieces2) {
  const M2 = /* @__PURE__ */ new Map(), seenP = /* @__PURE__ */ new Set(), go = async (p) => {
    if (!p || seenP.has(p.id)) return;
    seenP.add(p.id);
    const L8 = [];
    walk(p.nodes, (n) => {
      if (n.type === "text") L8.push([n.style.font, !!n.style.bold]);
      for (const q of [n.comp, n.of, n.piece]) if (typeof q === "string") {
        const c = P5.doc.pieces.find((v) => v.id === q);
        if (c) L8.push(c);
      }
    });
    for (const q of L8) if (Array.isArray(q)) M2.set(q.join("/"), await ladleFont(...q));
    else await go(q);
  };
  for (const p of [...pieces2, ...P5.doc.pieces.filter((q) => q.comp)]) await go(p);
  return (css2) => {
    const q = /^(?:(bold|\d+) )?[\d.]+px (?:"([^"]+)"|([^,]+))/.exec(css2);
    return q ? M2.get((q[2] || q[3]).trim() + "/" + (q[1] === "bold" || +q[1] >= 600)) : null;
  };
}
async function makePdf(sheets, o, step = () => {
}) {
  await initFontsPdf(await fileOf("harfbuzz-subset.wasm"));
  const pdf = new Pdf(), notes = /* @__PURE__ */ new Map(), note = (k, v = "") => {
    const q = notes.get(k) || /* @__PURE__ */ new Set();
    q.add(v);
    notes.set(k, q);
  }, prof = o.press ? await getProfile(o.profile, o.intent) : null;
  pdf.pagesRef = pdf.ref();
  const inkOf = (r, g, b) => {
    if (!o.press) return [r, g, b].map((v) => v / 255);
    if (o.black && !r && !g && !b) return [0, 0, 0, 1];
    return [...prof.toCmyk(Uint8Array.of(r, g, b))].map((v) => v / 255);
  }, MEM = /* @__PURE__ */ new Map(), ink = (r, g, b) => {
    const k = Math.round(r) << 16 | Math.round(g) << 8 | Math.round(b);
    if (!MEM.has(k)) MEM.set(k, inkOf(Math.round(r), Math.round(g), Math.round(b)));
    return MEM.get(k);
  };
  const say = (v, stroke) => v.map(f).join(" ") + (v.length === 4 ? stroke ? " K" : " k" : stroke ? " RG" : " rg"), rgb = (c, stroke) => say(ink(c[0], c[1], c[2]), stroke), cmyk = (c, stroke) => say(o.press ? c.map((v) => v / 100) : seen(c).map((v) => v / 255), stroke);
  const space = o.press ? "/DeviceCMYK" : "/DeviceRGB";
  const embed = async (c, key2 = null) => {
    if (key2 && pdf.pics.has(key2)) return pdf.pics.get(key2);
    const W3 = c.width, Hh2 = c.height, D5 = c.getContext("2d").getImageData(0, 0, W3, Hh2).data, n2 = W3 * Hh2, rgb3 = new Uint8Array(n2 * 3), A2 = new Uint8Array(n2);
    let clear2 = false;
    for (let i = 0, j = 0; i < n2; i++, j += 3) {
      rgb3[j] = D5[i * 4];
      rgb3[j + 1] = D5[i * 4 + 1];
      rgb3[j + 2] = D5[i * 4 + 2];
      if ((A2[i] = D5[i * 4 + 3]) < 255) {
        clear2 = true;
        if (!A2[i]) rgb3[j] = rgb3[j + 1] = rgb3[j + 2] = 255;
      }
    }
    const head = `/Type /XObject /Subtype /Image /Width ${W3} /Height ${Hh2} /BitsPerComponent 8`, mask = clear2 ? await pdf.stream(`${head} /ColorSpace /DeviceGray`, A2) : 0;
    if (clear2) pdf.clear = true;
    const extra = `${head} /ColorSpace ${space}${mask ? ` /SMask ${mask} 0 R` : ""}`;
    let r;
    await breathe();
    const px = o.press ? prof.toCmyk(rgb3) : rgb3;
    const small = n2 < 4096;
    if (o.quality > 99 || small) r = await pdf.stream(extra, px);
    else if (o.press) r = await pdf.stream(`${extra} /Filter /DCTDecode /DecodeParms << /ColorTransform 0 >>`, await jpeg(px, W3, Hh2, 4, o.quality, breathe), true);
    else {
      const t2 = document.createElement("canvas");
      t2.width = W3;
      t2.height = Hh2;
      const q = new Uint8ClampedArray(n2 * 4);
      for (let i = 0, j = 0; i < n2; i++, j += 3) {
        q[i * 4] = rgb3[j];
        q[i * 4 + 1] = rgb3[j + 1];
        q[i * 4 + 2] = rgb3[j + 2];
        q[i * 4 + 3] = 255;
      }
      t2.getContext("2d").putImageData(new ImageData(q, W3, Hh2), 0, 0);
      r = await pdf.stream(`${extra} /Filter /DCTDecode`, new Uint8Array(await (await new Promise((k) => t2.toBlob(k, "image/jpeg", o.quality / 100))).arrayBuffer()), true);
    }
    if (key2) pdf.pics.set(key2, r);
    return r;
  };
  const shading = async (g) => {
    const S5 = [...g.stops].sort((a, b) => a[0] - b[0]), at3 = (t2) => {
      let i = S5.findIndex((s) => s[0] >= t2);
      if (i < 0) return S5.at(-1)[1];
      if (!i) return S5[0][1];
      const [a, b] = [S5[i - 1], S5[i]], k = (t2 - a[0]) / (b[0] - a[0] || 1);
      return a[1].map((v, n2) => v + (b[1][n2] - v) * k);
    }, T8 = [.../* @__PURE__ */ new Set([0, 1, ...S5.map((s) => s[0]), ...Array.from({ length: 31 }, (_, i) => (i + 1) / 32)])].filter((t2) => t2 >= 0 && t2 <= 1).sort((a, b) => a - b), C = T8.map((t2) => ink(...at3(t2))), F = C.slice(1).map((c, i) => `<< /FunctionType 2 /Domain [0 1] /N 1 /C0 [${C[i].map(f).join(" ")}] /C1 [${c.map(f).join(" ")}] >>`);
    return pdf.add(`<< /ShadingType ${g.kind} /ColorSpace ${space} /Coords [${g.a.map(f).join(" ")}] /Extend [true true] /Function << /FunctionType 3 /Domain [0 1] /Bounds [${T8.slice(1, -1).map(f).join(" ")}] /Encode [${F.map(() => "0 1").join(" ")}] /Functions [${F.join(" ")}] >> >>`);
  };
  const job = { pdf, o, note, rgb, cmyk, embed, shading, fonts: await fontsOf2(sheets.flatMap((s) => s.pieces || [])) };
  const B2 = o.bleed ? o.bleedBy || 0 : 0, G = o.slug ? o.slugBy || 0 : 0, out = Math.max(B2, G), marks2 = o.press && o.marks, off = Math.max(6, B2), len = 14, m = Math.max(out, marks2 ? off + len + 4 : 0, marks2 && (o.register || o.bars || o.info) ? off + 20 : 0), refs = [], packing = [], lato = await fontReady("Lato", "Regular");
  let n = 0;
  for (const s of sheets) {
    step(n / sheets.length);
    await breathe();
    const W3 = s.w + m * 2, Hh2 = s.h + m * 2, pg = new Page(pdf, ink, o.press);
    pg.put("q");
    pg.cm([1, 0, 0, -1, m, m + s.h]);
    pg.put(`${f(-out)} ${f(-out)} ${f(s.w + out * 2)} ${f(s.h + out * 2)} re W n`);
    await s.draw(job, pg);
    pg.put("Q");
    if (marks2) drawMarks2(pg, s, o, { m, off, len, cmyk, pdf, lato, n: n + 1, all: sheets.length, prof });
    const c = pdf.ref(), box3 = (d) => `[${f(m - d)} ${f(m - d)} ${f(m + s.w + d)} ${f(m + s.h + d)}]`;
    refs.push(pdf.add(`<< /Type /Page /Parent ${pdf.pagesRef} 0 R /MediaBox [0 0 ${f(W3)} ${f(Hh2)}] /BleedBox ${box3(B2)} /TrimBox ${box3(0)} /Group << /S /Transparency /CS ${space} /I true >> /Resources << ${pg.res()}${pg.all ? ` /ColorSpace << /All ${pg.all} 0 R >>` : ""} >> /Contents ${c} 0 R >>`));
    packing.push(deflate(new TextEncoder().encode(pg.c.join("\n"))).then((z) => pdf.set(c, { d: `<< /Filter /FlateDecode /Length ${z.length} >>`, s: z })));
    n++;
  }
  await Promise.all(packing);
  await pdf.endFonts();
  const t = /* @__PURE__ */ new Date(), iso = t.toISOString().slice(0, 19) + "Z", day = `(D:${iso.replace(/[-:TZ]/g, "")}Z)`, title = o.title || "Ladle", x = (v) => v.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]), uid = crypto.randomUUID();
  let root = "";
  const xmp = `<?xpacket begin="\xEF\xBB\xBF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmlns:xmpMM="http://ns.adobe.com/xap/1.0/mm/" xmlns:pdf="http://ns.adobe.com/pdf/1.3/" xmlns:pdfxid="http://www.npes.org/pdfx/ns/id/"><dc:format>application/pdf</dc:format><dc:title><rdf:Alt><rdf:li xml:lang="x-default">${x(title)}</rdf:li></rdf:Alt></dc:title><xmp:CreateDate>${iso}</xmp:CreateDate><xmp:ModifyDate>${iso}</xmp:ModifyDate><xmp:MetadataDate>${iso}</xmp:MetadataDate><xmp:CreatorTool>Print for Ladle</xmp:CreatorTool><xmpMM:DocumentID>uuid:${uid}</xmpMM:DocumentID><xmpMM:InstanceID>uuid:${crypto.randomUUID()}</xmpMM:InstanceID><xmpMM:VersionID>1</xmpMM:VersionID><xmpMM:RenditionClass>default</xmpMM:RenditionClass><pdf:Producer>Print for Ladle</pdf:Producer><pdf:Trapped>False</pdf:Trapped>${o.press ? "<pdfxid:GTS_PDFXVersion>PDF/X-4</pdfxid:GTS_PDFXVersion>" : ""}</rdf:Description></rdf:RDF></x:xmpmeta>
<?xpacket end="w"?>`;
  const u = new TextEncoder().encode(xmp.replace("\xEF\xBB\xBF", "\uFEFF")), meta = pdf.add({ d: `<< /Type /Metadata /Subtype /XML /Length ${u.length} >>`, s: u });
  root += `/Metadata ${meta} 0 R`;
  if (o.press) {
    const icc = await pdf.stream("/N 4 /Alternate /DeviceCMYK", prof.bytes), id = /fogra\s?-?(\d+)/i.exec(prof.name);
    root += ` /OutputIntents [<< /Type /OutputIntent /S /GTS_PDFX /OutputConditionIdentifier ${str(id ? "FOGRA" + id[1] : "Custom")} ${id ? "/RegistryName (http://www.color.org) " : ""}/Info ${str(prof.name)} /OutputCondition ${str(prof.name)} /DestOutputProfile ${icc} 0 R >>]`;
  }
  step(1);
  return { bytes: pdf.save(refs, { Title: str(title), Creator: "(Ladle)", Producer: "(Print for Ladle)", CreationDate: day, ModDate: day, Trapped: "/False" }, root), notes, pages: refs.length };
}
function infoLine(parts, room, width) {
  const place2 = (P10, size) => {
    const out = [];
    let k = 0;
    for (const [a, b] of room) {
      let t = "";
      while (k < P10.length && width(t ? `${t} \xB7 ${P10[k]}` : P10[k]) * size <= b - a) {
        t = t ? `${t} \xB7 ${P10[k]}` : P10[k];
        k++;
      }
      if (t) out.push({ t, x: a, size });
    }
    return k === P10.length ? out : null;
  };
  for (let P10 = parts.filter(Boolean); P10.length; P10 = P10.slice(0, -1)) {
    for (const size of [6, 5.5, 5, 4.5, 4]) {
      const r = place2(P10, size);
      if (r) return r;
    }
    for (let n = [...P10[0]].length - 1; n >= 6; n--) {
      const r = place2([[...P10[0]].slice(0, n).join("").trimEnd() + "\u2026", ...P10.slice(1)], 4.5);
      if (r) return r;
    }
  }
  return [];
}
function drawMarks2(pg, s, o, { m, off, len, cmyk, pdf, lato, n, all: all3, prof }) {
  pdf.allInk ||= pdf.add("[/Separation /All /DeviceCMYK << /FunctionType 2 /Domain [0 1] /N 1 /C0 [0 0 0 0] /C1 [1 1 1 1] >>]");
  pg.all = pdf.allInk;
  const A2 = [m, m + s.w], B2 = [m, m + s.h], L8 = [];
  for (const x of A2) L8.push([x, m - off - len, x, m - off], [x, m + s.h + off, x, m + s.h + off + len]);
  for (const y of B2) L8.push([m - off - len, y, m - off, y], [m + s.w + off, y, m + s.w + off + len, y]);
  pg.put("q /All CS 1 SCN /All cs 1 scn 0.25 w");
  const line2 = (q) => pg.put(`${q.slice(0, 2).map(f).join(" ")} m ${q.slice(2).map(f).join(" ")} l S`);
  L8.forEach(line2);
  if (o.register) for (const [x, y] of [[m + s.w / 2, m - off - 8], [m + s.w / 2, m + s.h + off + 8], [m - off - 8, m + s.h / 2], [m + s.w + off + 8, m + s.h / 2]]) {
    pg.put(words2(oval(x - 3.5, y - 3.5, 7, 7)) + " S");
    line2([x - 6.5, y, x + 6.5, y]);
    line2([x, y - 6.5, x, y + 6.5]);
  }
  pg.put("Q");
  if (o.bars) {
    const C = [[100, 0, 0, 0], [0, 100, 0, 0], [0, 0, 100, 0], [0, 0, 0, 100], [100, 100, 0, 0], [0, 100, 100, 0], [100, 0, 100, 0], [50, 0, 0, 0], [0, 50, 0, 0], [0, 0, 50, 0], [0, 0, 0, 50]], w = Math.min(11, (s.w / 2 - 30) / C.length);
    C.forEach((c, i) => pg.put(`q ${cmyk(c)} ${f(m + 8 + i * w)} ${f(m + s.h + off + 4)} ${f(w)} ${f(w)} re f Q`));
  }
  if (o.info && lato) {
    const x0 = m + 8, x1 = m + s.w - 8, mid = m + s.w / 2, room = o.register ? [[x0, mid - 11], [mid + 11, x1]] : [[x0, x1]], run = infoLine([o.title, s.name || String(n), `${n}/${all3}`, (/* @__PURE__ */ new Date()).toLocaleDateString(), prof.name], room, (t) => lato.shape(t).reduce((w, q) => w + q.adv, 0));
    pg.put(`q ${cmyk([0, 0, 0, 100])}`);
    for (const r of run) {
      let x = r.x;
      const G = lato.shape(r.t).map((q) => {
        const g = { g: q.g, x, y: -(m - off - 6), t: q.t };
        x += q.adv * r.size;
        return g;
      });
      pg.text(lato, r.size, G, [1, 0, 0, -1, 0, 0]);
    }
    pg.put("Q");
  }
}
async function picture2(job, pg, pic, key2, s, seenBox) {
  const { o } = job, [x0, y0, x1, y1] = [Math.max(0, Math.floor(seenBox[0])), Math.max(0, Math.floor(seenBox[1])), Math.min(pic.w, Math.ceil(seenBox[2])), Math.min(pic.h, Math.ceil(seenBox[3]))], w = x1 - x0, h = y1 - y0;
  if (w <= 0 || h <= 0) return;
  const ppi = 72 / s;
  let k = pic.px ? ppi > o.max * 1.5 ? o.max / ppi : 1 : Math.max(o.max, 300) * 2 / ppi;
  k = Math.min(k, Math.sqrt(12e7 / (w * h)), 16e3 / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * k));
  c.height = Math.max(1, Math.round(h * k));
  const id = key2 && JSON.stringify([key2, x0, y0, w, h, c.width]);
  let r = id && job.pdf.pics.get(id);
  if (!r) {
    const x = c.getContext("2d");
    x.imageSmoothingQuality = "high";
    x.scale(c.width / w, c.height / h);
    x.translate(-x0, -y0);
    pic.draw(x);
    r = await job.embed(c, id);
  }
  pg.image(r, x0, y0, w, h);
}
var placer = (job, pg) => async (c, x, y, w, h, m, a = 1, bm = "Normal") => {
  const r = await job.embed(c);
  pg.put("q");
  pg.gs(a, bm);
  if (m) pg.cm(m);
  pg.image(r, x, y, w, h);
  pg.put("Q");
};
async function piece(job, pg, p, s) {
  await recordPiece(pg, p, { scale: Math.min(20, job.o.max / 72 * s), fonts: job.fonts, note: (k) => job.note(k, p.name), rgb: job.rgb, shading: job.shading, picture: placer(job, pg), kind: (i) => {
    for (const [id, q] of ASSETS4) if (q.img === i) return P5.doc.assets[id]?.ext;
  } });
}
var shapeOf = (it) => it.path ? it.path.map(([c, ...v]) => [c, ...v.map((n, i) => n * (i % 2 ? it.h : it.w))]) : it.type === "ellipse" ? oval(0, 0, it.w, it.h) : it.type === "line" ? [["M", 0, 0], ["L", it.w, it.h]] : [["M", 0, 0], ["L", it.w, 0], ["L", it.w, it.h], ["L", 0, it.h], ["Z"]];
async function item(job, pg, d, it, place2, all3) {
  if (it.quiet && hidden(d, it, place2, all3)) return;
  const a = (it.rot || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), cx = it.w / 2, cy = it.h / 2;
  pg.put("q");
  pg.cm([c, s, -s, c, it.x + cx - cx * c + cy * s, it.y + cy - cx * s - cy * c]);
  const W3 = words2(shapeOf(it));
  if (it.op < 1) pg.gs(it.op, "Normal");
  if (it.fill && it.type !== "line") pg.put(`${job.cmyk(it.fill)}
${W3}
f`);
  if (it.type === "pic") {
    const p = pictureOf(it.src);
    if (p) {
      pg.put(`q
${W3}
W n`);
      pg.cm([it.ps, 0, 0, it.ps, it.px, it.py]);
      if (it.src.piece) await piece(job, pg, P5.doc.pieces.find((q) => q.id === it.src.piece), it.ps);
      else await picture2(job, pg, p, JSON.stringify(it.src.asset || P5.doc.canvases.find((q) => q.id === it.src.canvas)), it.ps, [-it.px / it.ps, -it.py / it.ps, (it.w - it.px) / it.ps, (it.h - it.py) / it.ps]);
      pg.put("Q");
    } else job.note(it.src ? "gone" : "empty", place2.label);
  }
  if (it.type === "text") {
    const F = textOf(d, it, place2.label, all3)?.frames.get(it.id);
    if (F?.over) job.note("over", place2.label);
    for (const l of F?.lines || []) line(job, pg, l, it.op ?? 1);
  }
  if (it.stroke && it.sw > 0) pg.put(`${job.cmyk(it.stroke, true)} ${f(it.sw)} w
${W3}
S`);
  pg.put("Q");
}
function line(job, pg, l, op) {
  let run = null;
  const U = [], flush = () => {
    if (!run) return;
    const { k, G } = run, black = job.o.press && job.o.black && k.color.join() === "0,0,0,100";
    pg.put(`q ${job.cmyk(k.color)}`);
    if (black && op === 1) pg.gs(1, "Normal", true);
    if (canEmbed(k.F)) pg.text(k.F, k.size, G);
    else {
      job.note(allowed(k.F) === "no" ? "locked" : "outline", `${k.font} ${k.style}`);
      for (const g of G) pg.put(words2(pathOf(k.F.font.glyphToPath(g.g)), [k.size / k.F.u, 0, 0, -k.size / k.F.u, g.x, g.y]));
      pg.put("f");
    }
    pg.put("Q");
    run = null;
  };
  const t = (g) => {
    if (g.at < 0) return "-";
    if (g.u) return g.u;
    const i = l.G.indexOf(g), p = l.G[i - 1];
    if (p && p.at === g.at) return "";
    let n = i + 1;
    while (l.G[n] && l.G[n].at === g.at) n++;
    return l.text.slice(g.at, l.G[n]?.at ?? l.text.length).replace(/[\u2028\u00AD]/g, "").slice(0, 8);
  };
  const end = glyphs(l, (g, x, k) => {
    const u = U.at(-1);
    if (u && u.b === null && !(k.under && u.k === k)) u.b = x;
    if (k.under && (!u || u.b !== null)) U.push({ k, a: x, b: null });
    if (g.g < 0) return;
    if (run?.k !== k) {
      flush();
      run = { k, G: [] };
    }
    run.G.push({ g: g.g, x: l.ox + x + g.dx, y: l.oy + l.y - g.dy, t: t(g) });
  });
  flush();
  for (const u of U) {
    const z = u.k.base || u.k.size;
    pg.put(`${job.cmyk(u.k.color)} ${f(l.ox + u.a)} ${f(l.oy + l.y + z * 0.1)} ${f((u.b ?? end) - u.a)} ${f(z * 0.05)} re f`);
  }
}
var range2 = (s, n) => {
  const q = /* @__PURE__ */ new Set();
  for (const p of String(s || "").split(/[,;\s]+/)) {
    const m = /^(\d+)(?:-(\d+)?)?$/.exec(p);
    if (!m) continue;
    const a = +m[1], b = p.includes("-") ? +(m[2] || n) : a;
    for (let i = Math.max(1, a); i <= Math.min(n, b); i++) q.add(i - 1);
  }
  return q.size ? [...q].sort((a, b) => a - b) : Array.from({ length: n }, (_, i) => i);
};
function layoutSheets(d, o) {
  const PL2 = places(d), all3 = /* @__PURE__ */ new Map();
  all3.still = /* @__PURE__ */ new Map();
  for (const [i] of allItems(d)) all3.set(i.id, i);
  const want = range2(o.pages, d.pages.length), rows = o.spreads && d.facing ? [...new Set(want.map((i) => PL2[i].row))].map((r) => PL2.filter((p) => p.row === r)) : want.map((i) => [PL2[i]]), pieces2 = [...all3.values()].filter((i) => i.src?.piece).map((i) => P5.doc.pieces.find((p) => p.id === i.src.piece)).filter(Boolean);
  return rows.map((R, k) => ({ w: d.w * R.length, h: d.h, name: R.map((p) => p.label).join("\u2013"), pieces: k ? [] : pieces2, async draw(job, pg) {
    const x0 = Math.min(...R.map((p) => p.x)), y0 = R[0].y;
    for (const p of PL2.filter((q) => q.row === R[0].row)) {
      pg.put("q");
      pg.cm([1, 0, 0, 1, p.x - x0, p.y - y0]);
      for (const it of [...p.under, ...p.items]) await item(job, pg, d, it, p, all3);
      pg.put("Q");
    }
  } }));
}
var scales = (L8, wide) => typeof wide === "function" ? (p) => wide(p) * MM / p.w : /* @__PURE__ */ ((k) => () => k)(wide * MM / Math.max(...L8.map((p) => p.w)));
function boardSheets(L8, wide) {
  const k = scales(L8, wide);
  return L8.map((p) => {
    const s = k(p);
    return { w: p.w * s, h: p.h * s, name: p.name, pieces: [p], async draw(job, pg) {
      const b = job.o.bleed ? job.o.bleedBy || 0 : 0;
      if (p.bg && b) {
        const g = p.bg.map((v) => v * 255);
        pg.put("q");
        if (p.bg[3] < 1) pg.gs(p.bg[3]);
        pg.put(`${job.rgb(g)} ${f(-b)} ${f(-b)} ${f(p.w * s + b * 2)} ${f(p.h * s + b * 2)} re f Q`);
      }
      pg.put("q");
      pg.cm([s, 0, 0, s, 0, 0]);
      await piece(job, pg, p.bg && b && p.bg[3] === 1 ? { ...p, bg: null } : p, s);
      pg.put("Q");
    } };
  });
}
function paintSheets(L8, wide, inside = 0) {
  const k = scales(L8, wide);
  return L8.map((c) => {
    const s = inside ? (k(c) * c.w + inside * 2) / c.w : k(c);
    return { w: c.w * s - inside * 2, h: c.h * s - inside * 2, name: c.name, async draw(job, pg) {
      const q = flatten2(c);
      pg.put("q");
      pg.cm([s, 0, 0, s, -inside, -inside]);
      await picture2(job, pg, { w: c.w, h: c.h, px: true, draw: (x) => x.drawImage(q, 0, 0) }, null, s, [0, 0, c.w, c.h]);
      pg.put("Q");
    } };
  });
}
function check(d, o) {
  const out = [], all3 = /* @__PURE__ */ new Map(), want = new Set(range2(o.pages, d.pages.length)), b = o.bleed ? d.bleed : 0;
  all3.still = /* @__PURE__ */ new Map();
  for (const [i] of allItems(d)) all3.set(i.id, i);
  const over = (c) => c && c[0] + c[1] + c[2] + c[3] > 300, over_ = /* @__PURE__ */ new Set();
  for (const p of places(d)) {
    if (!want.has(p.i)) continue;
    const add = (k, it, v = "", bad = false) => out.push({ k, bad, page: p.i, item: it.id, v });
    for (const it of [...p.under, ...p.items]) {
      if (it.type === "pic") {
        const q = pictureOf(it.src);
        if (!q) add(it.src || it.want ? "gone" : "empty", it, "", !!(it.src || it.want));
        else if (q.px) {
          const n = Math.round(72 / it.ps);
          if (o.press && n < o.min) add("dpi", it, n, n < o.min / 2);
        }
      }
      if (it.type === "text") {
        if (textOf(d, it, p.label, all3)?.frames.get(it.id)?.over) add("over", it, "", true);
      }
      if (over(it.fill) || over(it.stroke)) add("ink", it);
      if (o.press && b && !it.rot && it.type !== "text" && it.type !== "line") {
        const T8 = 0.75, E = [[it.x, p.side === "R" && d.facing], [d.w - it.x - it.w, p.side === "L" && d.facing], [it.y, false], [d.h - it.y - it.h, false]];
        if (E.some(([v, spine]) => !spine && v < T8 && v > -b + T8)) add("edge", it);
      }
    }
  }
  for (const s of Object.values(d.stories)) for (const r of [...s.runs, ...d.styles.para.map((q) => ({ ov: q.p })), ...d.styles.char.map((q) => ({ ov: q.p }))]) if (over(r.ov?.color)) over_.add(r.ov.color.join(" "));
  for (const c of over_) out.push({ k: "inkt", v: c });
  return out.sort((x, y) => y.bad - x.bad || (x.page ?? 999) - (y.page ?? 999));
}

// src/paper.js
import { P as P6, checkpoint as checkpoint3, changed } from "/js/core/doc.js";
var KEY = "ladle-print-paper";
var paper = () => ({ show: false, bleed: 3, inside: true, ...P6.doc?.plugins?.[KEY] || {}, mm: { ...P6.doc?.plugins?.[KEY]?.mm || {} } });
var mmOf = (q) => paper().mm[q.id] || 210;
function setPaper(o) {
  const now = paper(), next = { ...now, ...o, mm: { ...now.mm, ...o.mm || {} } };
  if (JSON.stringify(now) === JSON.stringify(next)) return;
  checkpoint3();
  (P6.doc.plugins ||= {})[KEY] = next;
  changed();
}
function paperOf(q, { wide = mmOf(q), bleed = paper().bleed, inside = false } = {}) {
  const mm2 = (wide + (inside ? bleed * 2 : 0)) / q.w;
  return { mm: mm2, w: wide, h: q.h * mm2 - (inside ? bleed * 2 : 0), b: bleed / mm2 };
}

// src/exportui.js
import { $ as $4, $$ as $$4, esc as esc4, NATIVE, pickFile as pickFile2, download, SET as SET2, setSetting } from "/js/ui.js";
import { ic as ic5 } from "/js/icons.js";
import { P as P7 } from "/js/core/doc.js";
var L5 = null;
var T5 = null;
var goTo = null;
function initPdf(ladle, words3, go) {
  L5 = ladle;
  T5 = words3;
  goTo = go;
}
var boards = () => P7.doc.pieces.filter((p) => !p.pat);
var paints = () => P7.doc.canvases.filter((c) => !c.pat);
async function openPdf() {
  const ws = L5.workspace(), can = { layout: !!D(), boards: boards().length > 0, paints: paints().length > 0 }, v = { ...DEFAULTS, ...SET2.printPdf || {}, pages: "" };
  let what = ws === "print" && can.layout || !can.boards && !can.paints ? "layout" : ws === "raster" && can.paints ? "paints" : can.boards ? "boards" : "paints", names = await profileNames(), notes = null, busy = false;
  if (!can[what]) return L5.toast(T5("no_layout"), "warn");
  if (!names.includes(v.profile)) v.profile = "";
  const pp = paper();
  v.bleedMm = pp.bleed;
  v.inside = pp.inside;
  const mm2 = new Map([...boards(), ...paints()].map((q) => [q.id, pp.mm[q.id] || 210]));
  const pick3 = { boards: /* @__PURE__ */ new Set([P7.cur && boards().some((p) => p.id === P7.cur) ? P7.cur : boards()[0]?.id]), paints: /* @__PURE__ */ new Set([P7.canvas && paints().some((p) => p.id === P7.canvas) ? P7.canvas : paints()[0]?.id]) }, m = $4("#askModal"), close2 = () => {
    m.classList.remove("open");
    m.innerHTML = "";
    m.onkeydown = m.onmousedown = null;
  };
  m.classList.add("open");
  const ck2 = (k, off = false) => `<label class="ck"><input type="checkbox" data-k="${k}" ${v[k] && !off ? "checked" : ""} ${off ? "disabled" : ""}> ${esc4(T5({ marks: "x_marks", register: "x_reg", bars: "x_bars", inside: "x_inside", info: "x_info", black: "x_black", slug: "x_slug", spreads: "x_spreads" }[k]))}</label>`, num2 = (k, t, tip = "") => `<label title="${esc4(tip)}"><span>${esc4(T5(t))}</span><input type="number" min="0" data-k="${k}" value="${v[k]}"></label>`, sel = (k, t, O) => `<label><span>${esc4(T5(t))}</span><select data-k="${k}">${O.map(([a, b]) => `<option value="${esc4(a)}" ${String(v[k]) === String(a) ? "selected" : ""}>${esc4(b)}</option>`).join("")}</select></label>`;
  const checks = () => {
    const C = [];
    if (what === "layout") {
      const d = D();
      C.push(...check(d, v).map((c) => ({ ...c, t: (c.page === void 0 ? "" : T5("x_page", { n: c.page + 1 }) + ": ") + T5("k_" + c.k, { v: c.v }) })));
      for (const f2 of missing) C.push({ bad: true, t: T5("k_font", { v: f2 }) });
      const fonts = /* @__PURE__ */ new Set();
      for (const s of Object.values(d.stories)) for (const r of s.runs) {
        const q = charLook(d, paraLook(d, s.paras[0] || { ps: "body" }), r);
        fonts.add(q.font + "/" + q.style);
      }
      for (const k of fonts) {
        const F = fontNow(...k.split("/"));
        if (F && !canEmbed(F)) C.push({ t: T5("k_lock", { v: k.replace("/", " ") }) });
      }
    } else if (what === "paints" && v.press) {
      for (const c of paints().filter((q) => pick3.paints.has(q.id))) {
        const k = paperOf(c, { wide: mm2.get(c.id), bleed: v.bleedMm, inside: v.inside }), n = Math.round(25.4 / k.mm);
        if (k.h <= 0) C.push({ bad: true, t: `${c.name}: ${T5("g_small")}` });
        if (n < v.min) C.push({ bad: n < v.min / 2, t: `${c.name}: ${T5("k_dpi", { v: n })}` });
        if (v.bleedMm > 0 && !v.inside) C.push({ t: T5("k_paint", { v: c.name }) });
      }
    }
    return C.sort((a, b) => !!b.bad - !!a.bad);
  };
  const list = (C) => C.length ? C.slice(0, 200).map((c) => `<div ${c.item ? `data-go="${c.page}" data-it="${c.item}"` : ""}><span class="${c.bad ? "b" : "w"}">${ic5("x", 13)}</span><span>${esc4(c.t)}</span></div>`).join("") : `<div><span class="o">${ic5("check", 14)}</span><span>${esc4(T5("x_ok"))}</span></div>`;
  const draw3 = () => {
    const lay2 = what === "layout", A2 = lay2 ? [] : what === "boards" ? boards() : paints(), d = D();
    m.innerHTML = `<div class="mini prx"><b>${esc4(T5("x_title"))}</b><div class="prb"><div class="two"><div class="prg" style="grid-template-columns:1fr">${`<label><span>${esc4(T5("x_what"))}</span><select data-what>${["layout", "boards", "paints"].filter((k) => can[k]).map((k) => `<option value="${k}" ${k === what ? "selected" : ""}>${esc4(T5("x_" + k))}</option>`).join("")}</select></label>`}<label><span>${esc4(T5("x_for"))}</span><select data-k="press"><option value="1" ${v.press ? "selected" : ""}>${esc4(T5("x_press"))}</option><option value="" ${v.press ? "" : "selected"}>${esc4(T5("x_screen"))}</option></select></label>
    ${lay2 ? `<label><span>${esc4(T5("x_pages"))}</span><input data-k="pages" value="${esc4(v.pages)}" placeholder="${esc4(T5("x_all"))} \xB7 1-4, 7"></label>${d.facing ? ck2("spreads") : ""}` : `<div class="prck" style="margin:0">${A2.map((p) => `<label class="ck"><input type="checkbox" data-pick="${p.id}" ${pick3[what].has(p.id) ? "checked" : ""}> ${esc4(p.name)} <span class="muted grow">${p.w} \xD7 ${p.h} px</span><input type="number" data-mm="${p.id}" min="1" step="any" value="${+mm2.get(p.id).toFixed(2)}" title="${esc4(T5("x_wide"))}" style="width:72px"> <span class="muted">mm</span></label>`).join("")}</div>${what === "paints" ? ck2("inside") : ""}`}
    </div><div>${v.press ? `<div class="prg">${`<label><span>${esc4(T5("x_colour"))}</span><select data-k="profile"><option value="">${esc4(FOGRA)}</option>${names.map((q) => `<option ${q === v.profile ? "selected" : ""}>${esc4(q)}</option>`).join("")}<option value="+">${esc4(T5("x_load"))}</option></select></label>`}${sel("intent", "x_intent", [[1, T5("x_rel")], [0, T5("x_per")]])}</div>${ck2("black")}` : ""}<div class="prg">${lay2 ? "" : num2("bleedMm", "x_bleed")}</div>${v.press ? `<div class="prg">${ck2("marks")}${ck2("register", !v.marks)}${ck2("bars", !v.marks)}${ck2("info", !v.marks)}${lay2 && d.slug > 0 ? ck2("slug") : ""}</div>` : ""}<div class="sect sm">${esc4(T5("x_pics"))}</div><div class="prg">${num2("max", "x_max")}${v.press ? num2("min", "x_min") : ""}${sel("quality", "x_q", [[80, T5("x_q80")], [92, T5("x_q92")], [100, T5("x_q100")]])}</div></div></div>
    <div class="sect sm">${esc4(T5(notes ? "x_notes" : "x_check"))}</div><div class="prck" data-list>${notes || list(checks())}</div></div><div class="row end"><span class="muted grow" data-say></span><button data-x>${esc4(T5(notes ? "done" : "cancel"))}</button><button class="primary" data-go_>${ic5("download", 14)} ${esc4(T5("x_go"))}</button></div></div>`;
    wire2();
  };
  const wire2 = () => {
    $4("[data-what]", m).onchange = (e) => {
      what = e.target.value;
      notes = null;
      draw3();
    };
    for (const i of $$4("[data-k]", m)) i.onchange = async () => {
      const k = i.dataset.k;
      notes = null;
      if (k === "profile" && i.value === "+") {
        const f2 = await pickFile2(".icc,.icm");
        if (f2) try {
          v.profile = await addProfile(f2);
          names = await profileNames();
        } catch {
          L5.toast(T5("x_bad_icc"), "warn");
        }
        return draw3();
      }
      v[k] = i.type === "checkbox" ? i.checked : k === "press" ? !!i.value : i.type === "number" || /intent|quality/.test(k) ? Math.max(0, +i.value || 0) : i.value;
      if (k === "max") v.max = Math.max(36, v.max);
      if (/press|marks/.test(k)) draw3();
      else if (/pages|min|inside|bleedMm/.test(k)) $4("[data-list]", m).innerHTML = list(checks());
      jumps();
    };
    for (const i of $$4("[data-mm]", m)) {
      i.onchange = () => {
        mm2.set(i.dataset.mm, Math.max(1, +i.value || 210));
        $4("[data-list]", m).innerHTML = list(checks());
        jumps();
      };
    }
    for (const i of $$4("[data-pick]", m)) i.onchange = () => {
      i.checked ? pick3[what].add(i.dataset.pick) : pick3[what].delete(i.dataset.pick);
      $4("[data-list]", m).innerHTML = list(checks());
    };
    $4("[data-x]", m).onclick = () => !busy && close2();
    $4("[data-go_]", m).onclick = run;
    m.onkeydown = (e) => {
      if (e.key === "Escape" && !busy) {
        e.stopPropagation();
        close2();
      }
    };
    m.onmousedown = null;
    jumps();
  };
  const jumps = () => {
    for (const r of $$4("[data-go]", m)) r.onclick = async () => {
      if (busy) return;
      const i = +r.dataset.go, it = r.dataset.it;
      close2();
      if (!S.on) {
        document.querySelector("#wsTabs [data-wsid=print]")?.click();
        await new Promise((q) => setTimeout(q, 150));
      }
      goTo(i, it);
    };
  };
  const run = async () => {
    if (busy) return;
    const d = D(), L_ = what === "boards" ? boards() : paints(), some = L_.filter((p) => pick3[what]?.has(p.id));
    if (what !== "layout" && !some.length) return L5.toast(T5("x_none"), "warn");
    if (what === "paints" && v.inside && some.some((q) => paperOf(q, { wide: mm2.get(q.id), bleed: v.bleedMm, inside: true }).h <= 0)) return L5.toast(T5("g_small"), "warn");
    const { pages: _, bleedMm: _b, inside: _i, ...keep2 } = v;
    void _, _b, _i;
    setSetting("printPdf", keep2);
    if (what !== "layout") setPaper({ bleed: v.bleedMm, ...what === "paints" ? { inside: v.inside } : {}, mm: Object.fromEntries(some.map((q) => [q.id, mm2.get(q.id)])) });
    const title = P7.doc.name || "Ladle", name = (what === "layout" || some.length > 1 ? title : some[0].name).replace(/[\\/:*?"<>|]/g, "-") + ".pdf", to = NATIVE ? await NATIVE.dialog({ mode: "save", title: T5("x_title"), name, filters: [{ name: "PDF", ext: ["pdf"] }] }) : name;
    if (!to) return;
    busy = true;
    for (const q of $$4("input,select,button", m)) q.disabled = true;
    const say = $4("[data-say]", m);
    try {
      const o = { ...v, title, bleedBy: what === "layout" ? d.bleed : v.bleedMm * MM, slugBy: what === "layout" ? d.slug : 0, bleed: true }, sheets = what === "layout" ? layoutSheets(d, o) : what === "boards" ? boardSheets(some, (q) => mm2.get(q.id)) : paintSheets(some, (q) => mm2.get(q.id), v.inside ? v.bleedMm * MM : 0), r = await makePdf(sheets, o, (k) => {
        say.textContent = T5("x_working", { n: Math.round(k * 100) });
      }), path = /\.pdf$/i.test(to) ? to : to + ".pdf";
      window.__pdf = r.bytes;
      if (NATIVE) await NATIVE.writeFile(path, r.bytes);
      else download(new Blob([r.bytes], { type: "application/pdf" }), name);
      const N = [...r.notes].filter(([k]) => /effect|font|add|locked|outline/.test(k)).map(([k, s]) => T5("r_" + k, { v: [...s].slice(0, 6).join(", ") }));
      busy = false;
      L5.toast(T5("x_done", { name: path.split(/[\\/]/).pop() }));
      if (!N.length) {
        close2();
        return;
      }
      notes = N.map((t) => `<div><span class="w">${ic5("message-square", 13)}</span><span>${esc4(t)}</span></div>`).join("");
      draw3();
    } catch (e) {
      console.error(e);
      busy = false;
      draw3();
      L5.toast(T5("x_fail", { why: e.message }), "warn");
    }
  };
  draw3();
}

// src/import.js
import { checkpoint as checkpoint4, P as P8, ASSETS as ASSETS5 } from "/js/core/doc.js";
import { ic as ic6 } from "/js/icons.js";
import { decode, unzip as unzip2 } from "/js/io/ladl.js";
import { pickFile as pickFile3, $ as $5, esc as esc5, NATIVE as NATIVE2 } from "/js/ui.js";
import { readPSD } from "/kitchen-ui/layered.js";

// src/idml.js
var I2 = [1, 0, 0, 1, 0, 0];
var mul = (p, q) => [p[0] * q[0] + p[2] * q[1], p[1] * q[0] + p[3] * q[1], p[0] * q[2] + p[2] * q[3], p[1] * q[2] + p[3] * q[3], p[0] * q[4] + p[2] * q[5] + p[4], p[1] * q[4] + p[3] * q[5] + p[5]];
var at2 = (m, [x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
var nums = (s) => (s || "").trim().split(/\s+/).map(Number);
var mat = (e) => {
  const m = nums(e.getAttribute("ItemTransform"));
  return m.length === 6 && m.every(Number.isFinite) ? m : I2;
};
var kids = (e, n) => [...e.children].filter((c) => !n || c.localName === n);
var kid = (e, n) => kids(e, n)[0] || null;
var all2 = (e, n) => [...e.getElementsByTagName(n)];
var prop = (e, n) => {
  const p = kid(e, "Properties");
  return p && kid(p, n);
};
var yes = (v) => v === "true";
var short = (s) => {
  let v = s || "";
  try {
    v = decodeURIComponent(v);
  } catch {
  }
  return v.replace(/^.*?(?<!:):(?!:)/, "").replace(/^\$ID\//, "").replace(/^\[|\]$/g, "").trim();
};
var LANG2 = { italian: "it", english: "en-us", spanish: "es", french: "fr", german: "de", portuguese: "pt" };
var langOf2 = (s) => {
  const t = (s || "").replace("$ID/", "").toLowerCase(), k = LANG2[/^[a-z]+/.exec(t)?.[0]];
  return k === "en-us" && /uk|united kingdom|oxford/.test(t) ? "en-gb" : k || "";
};
var ALIGN = { LeftAlign: "left", CenterAlign: "center", RightAlign: "right", LeftJustified: "justify", RightJustified: "justify", CenterJustified: "justify", FullyJustified: "justify", ToBindingSide: "left", AwayFromBindingSide: "left" };
var KEYS = ["FontStyle", "PointSize", "Tracking", "FillColor", "FillTint", "Capitalization", "Position", "Underline", "AppliedLanguage", "Justification", "SpaceBefore", "SpaceAfter", "LeftIndent", "RightIndent", "FirstLineIndent", "GridAlignment", "Hyphenation", "KeepLinesTogether", "KeepAllLinesTogether", "KeepWithNext", "StartParagraph", "DropCapLines", "DropCapCharacters", "BulletsAndNumberingListType"];
var ODD = { StrikeThru: (v) => yes(v), BaselineShift: (v) => +v, HorizontalScale: (v) => +v !== 100, VerticalScale: (v) => +v !== 100, Skew: (v) => +v, RuleAbove: (v) => yes(v), RuleBelow: (v) => yes(v), ParagraphShadingOn: (v) => yes(v), ParagraphBorderOn: (v) => yes(v) };
function readIdml(files, ink) {
  const xml = (n) => {
    const b = files.get(n);
    if (!b) return null;
    const q = new DOMParser().parseFromString(new TextDecoder().decode(b), "text/xml");
    if (q.querySelector("parsererror")) throw new Error(n);
    return q.documentElement;
  };
  const dm = xml("designmap.xml");
  if (!dm) throw new Error("designmap.xml");
  const notes = /* @__PURE__ */ new Map(), note = (k, n = 1) => {
    notes.set(k, (notes.get(k) || 0) + n);
  };
  const parts = (tag) => kids(dm).filter((e) => e.localName === tag && e.getAttribute("src")).map((e) => xml(e.getAttribute("src"))).filter(Boolean), one = (tag) => parts(tag)[0] || dm, pref = one("Preferences"), P10 = all2(pref, "DocumentPreference")[0], A2 = (k, v = 0) => {
    const n = +P10?.getAttribute(k);
    return Number.isFinite(n) ? n : v;
  };
  const facing = yes(P10?.getAttribute("FacingPages")), W3 = A2("PageWidth", 595), H = A2("PageHeight", 842), g = all2(pref, "GridPreference")[0];
  const d = { v: 1, w: W3, h: H, facing, bleed: Math.max(0, ...["Top", "Bottom", "InsideOrLeft", "OutsideOrRight"].map((k) => A2(`DocumentBleed${k}Offset`))), slug: Math.max(0, ...["SlugTop", "SlugBottom", "SlugInsideOrLeft", "SlugRightOrOutside"].map((k) => A2(k + "Offset"))), grid: { start: +g?.getAttribute("BaselineStart") || 36, step: +g?.getAttribute("BaselineDivision") || 12 }, parents: [], pages: [], stories: {}, styles: { para: [], char: [] }, assets: [] };
  const SW = /* @__PURE__ */ new Map(), cmyk = (space, v) => {
    const n = nums(v);
    if (space === "CMYK" && n.length > 3) return n.slice(0, 4).map((x) => Math.round(x * 100) / 100);
    if (space === "RGB" && n.length > 2) return ink(n[0], n[1], n[2]);
    if (space === "Gray") return [0, 0, 0, 100 - n[0]];
    if (space === "LAB" && n.length > 2) return ink(...lab(n));
    return null;
  };
  const gr = one("Graphic");
  for (const c of all2(gr, "Color")) {
    const id = c.getAttribute("Self"), a = c.getAttribute("AlternateSpace");
    let v = /Color\/Paper$/.test(id) ? [0, 0, 0, 0] : /Registration$/.test(id) ? [100, 100, 100, 100] : null;
    if (!v && c.getAttribute("Model") === "Spot") {
      SW.set(id + "|spot", true);
      if (/CMYK|RGB/.test(a)) v = cmyk(a, c.getAttribute("AlternateColorValue"));
    }
    SW.set(id, v || cmyk(c.getAttribute("Space"), c.getAttribute("ColorValue")) || [0, 0, 0, 100]);
  }
  for (const t of all2(gr, "Tint")) {
    const b = SW.get(t.getAttribute("BaseColor"));
    if (b) SW.set(t.getAttribute("Self"), b.map((x) => x * t.getAttribute("TintValue") / 100));
  }
  for (const q of all2(gr, "Gradient")) {
    const S5 = kids(q, "GradientStop").map((s) => SW.get(s.getAttribute("StopColor"))).filter(Boolean);
    if (S5.length) {
      SW.set(q.getAttribute("Self"), [0, 1, 2, 3].map((i) => Math.round((S5[0][i] + S5.at(-1)[i]) / 2)));
      SW.set(q.getAttribute("Self") + "|grad", true);
    }
  }
  const colour2 = (id, tint) => {
    if (!id || /\/None$|^n$/.test(id) || !SW.has(id)) return null;
    if (SW.has(id + "|grad")) note("gradient");
    if (SW.has(id + "|spot")) note("spot");
    const t = +(tint ?? -1), v = SW.get(id);
    return t >= 0 && t < 100 ? v.map((x) => Math.round(x * t) / 100) : [...v];
  };
  const raw = (e) => {
    const r = {};
    for (const k of KEYS) {
      const v = e.getAttribute(k);
      if (v !== null) r[k] = v;
    }
    if (r.FillColor !== void 0 && r.FillTint === void 0) r.FillTint = "-1";
    const f2 = prop(e, "AppliedFont"), l = prop(e, "Leading"), t = prop(e, "TabList"), b = prop(e, "BulletChar");
    if (f2) r.font = f2.textContent;
    if (l) r.lead = l.textContent;
    if (b) r.bullet = b.getAttribute("BulletCharacterValue");
    if (t) r.tabs = kids(t, "ListItem").map((q) => [+kid(q, "Position")?.textContent || 0, { RightAlign: "r", CenterAlign: "c", CharacterAlign: "r" }[kid(q, "Alignment")?.textContent] || "l", kid(q, "Leader")?.textContent || ""]);
    for (const [k, f_] of Object.entries(ODD)) {
      const v = e.getAttribute(k);
      if (v !== null && f_(v)) note("look");
    }
    return r;
  };
  const conv = (r) => {
    const o = {}, set = (k, n, f2) => {
      if (r[k] !== void 0) o[n] = f2(r[k]);
    };
    set("font", "font", String);
    set("FontStyle", "style", (v) => v || "Regular");
    set("PointSize", "size", Number);
    set("lead", "lead", (v) => +v || 0);
    set("Tracking", "track", Number);
    set("FillColor", "color", (v) => {
      const t = +(r.FillTint ?? -1), c = SW.get(v) || [0, 0, 0, 0];
      return t >= 0 && t < 100 ? c.map((x) => Math.round(x * t) / 100) : [...c];
    });
    set("Capitalization", "caps", (v) => v === "AllCaps" ? "all" : /Small/.test(v) ? "small" : "");
    set("Position", "pos", (v) => /Super/.test(v) ? "super" : /Sub/.test(v) ? "sub" : "");
    set("Underline", "under", yes);
    set("AppliedLanguage", "lang", langOf2);
    set("Justification", "align", (v) => ALIGN[v] || "left");
    set("SpaceBefore", "before", Number);
    set("SpaceAfter", "after", Number);
    set("LeftIndent", "left", Number);
    set("RightIndent", "right", Number);
    set("FirstLineIndent", "first", Number);
    set("GridAlignment", "grid", (v) => v !== "None");
    set("Hyphenation", "hyph", yes);
    if (r.KeepLinesTogether !== void 0 || r.KeepAllLinesTogether !== void 0) o.keep = yes(r.KeepLinesTogether) || yes(r.KeepAllLinesTogether);
    set("KeepWithNext", "stick", (v) => +v > 0);
    set("StartParagraph", "brk", (v) => ({ NextColumn: "col", NextFrame: "frame", NextPage: "frame", NextOddPage: "right", NextEvenPage: "frame" })[v] || "");
    set("DropCapLines", "drop", (v) => +v > 1 ? +v : 0);
    set("DropCapCharacters", "dropc", (v) => Math.max(1, +v));
    set("tabs", "tabs", (v) => v.length ? v.map((t) => [t[0], t[1]]) : null);
    if (o.lang === "") {
      delete o.lang;
      o.hyph = false;
    }
    return o;
  };
  const differ = (now, was) => {
    const o = {};
    for (const [k, v] of Object.entries(now)) if (JSON.stringify(v) !== JSON.stringify(was[k])) o[k] = v;
    return o;
  };
  const st = one("Styles"), PS = /* @__PURE__ */ new Map(), CS = /* @__PURE__ */ new Map(), names = { para: /* @__PURE__ */ new Set(), char: /* @__PURE__ */ new Set() }, load3 = (tag, M2, kind2) => {
    for (const e of all2(st, tag)) {
      const id = e.getAttribute("Self"), b = prop(e, "BasedOn")?.textContent || "", none = /\[No (paragraph|character) style\]$/.test(id), base3 = none || !b || b === "n" ? null : b.includes("/") && b.startsWith(tag + "/") ? b : `${tag}/${b}`;
      M2.set(id, { e, id, none, base: base3, own: raw(e), key: none ? null : id.endsWith("NormalParagraphStyle") ? "body" : nid("s"), kind: kind2, name: short(e.getAttribute("Name")) });
    }
  };
  load3("ParagraphStyle", PS, "para");
  load3("CharacterStyle", CS, "char");
  const rawOf = (M2, id, seen3 = /* @__PURE__ */ new Set()) => {
    const q = M2.get(id);
    if (!q || seen3.has(id)) return {};
    seen3.add(id);
    return { ...rawOf(M2, q.base, seen3), ...q.own };
  }, root = [...PS.values()].find((q) => q.none), rootRaw = root?.own || {};
  for (const q of PS.values()) if (!q.none && !q.base) q.own = { ...rootRaw, ...q.own };
  if (![...PS.values()].some((q) => q.key === "body")) PS.set("~body", { e: null, id: "~body", own: { ...rootRaw }, key: "body", kind: "para", name: "Body" });
  const unique = (kind2, n) => {
    let m = n || "Style", i = 2;
    while (names[kind2].has(m)) m = `${n} ${i++}`;
    names[kind2].add(m);
    return m;
  }, cs = (id) => CS.get(id)?.key || null;
  const TO = { AnyWord: "word", AnyCharacter: "char", Sentence: "sentence", Letters: "char", Digits: "char" };
  for (const q of [...PS.values(), ...CS.values()]) {
    if (!q.key) continue;
    const M2 = q.kind === "para" ? PS : CS, b = M2.get(q.base), s = { id: q.key, name: unique(q.kind, q.name === "NormalParagraphStyle" ? "Body" : q.name), based: b?.key || null, p: q.kind === "para" ? differ(conv(rawOf(M2, q.id)), b?.key ? { ...BASE, ...conv(rawOf(M2, q.base)) } : BASE) : conv(q.own) };
    if (q.e && q.kind === "para") {
      const nx = PS.get(q.e.getAttribute("NextStyle"))?.key;
      if (nx && nx !== q.key) s.next = nx;
      const N = prop(q.e, "AllNestedStyles"), G = prop(q.e, "AllGREPStyles"), L8 = (e) => kids(e, "ListItem"), t = (e, k) => kid(e, k)?.textContent || "";
      if (N && L8(N).length) s.nest = L8(N).map((e) => {
        const dl = kid(e, "Delimiter"), v = dl?.textContent || "";
        return { cs: cs(t(e, "AppliedCharacterStyle")), n: +t(e, "Repetition") || 1, ...dl?.getAttribute("type") === "enumeration" ? TO[v] ? { to: TO[v] } : { to: "text", ch: /Tab/.test(v) ? "	" : /EmSpace/.test(v) ? "\u2003" : LINE_BREAK } : { to: "text", ch: v.slice(0, 1) || ":" } };
      });
      if (G && L8(G).length) s.grep = L8(G).map((e) => ({ re: t(e, "GrepExpression"), cs: cs(t(e, "AppliedCharacterStyle")) })).filter((r) => {
        try {
          grep(r.re);
          return true;
        } catch {
          note("grep");
          return false;
        }
      });
    }
    d.styles[q.kind].push(s);
  }
  d.styles.para.sort((a, b) => (b.id === "body") - (a.id === "body"));
  const ANCHOR = "\uE019", hooks2 = [];
  function story2(e, id) {
    const T8 = [], hook = [];
    let pa = null, ca = null, foot2 = [];
    const open2 = () => ({ ps: pa?.ps, raw: pa?.raw || {}, brk: "", bits: [] });
    let cur = open2(), next = "";
    const put2 = (t, c = ca) => {
      if (!t) return;
      if (!cur.bits.length) {
        cur.ps = pa?.ps;
        cur.raw = { ...pa?.raw };
        cur.first = c?.raw;
      }
      cur.bits.push([t, c]);
    }, end = () => {
      if (!cur.bits.length) {
        cur.ps = pa?.ps;
        cur.raw = { ...pa?.raw };
        cur.first = ca?.raw;
      }
      if (!cur.bits.length) cur.look = ca;
      T8.push(cur);
      cur = open2();
      cur.brk = next;
      next = "";
    };
    const content = (c) => {
      for (const n of c.childNodes) {
        if (n.nodeType === 7 && n.target === "ACE") {
          const k = +n.data;
          if (k === 18) put2(PAGE_NO);
          else if (k === 8 || k === 7) put2("	");
          else if (k === 19) note("marker");
          continue;
        }
        const parts2 = n.nodeValue.replace(/[\uFEFF\uFFFC\u0003\u0016\u0018\u001A]/g, "").replace(/[\r\n]+/g, " ").split("\u2029");
        parts2.forEach((t, i) => {
          if (i) end();
          put2(t);
        });
      }
    };
    const walk2 = (e2) => {
      for (const c of kids(e2)) {
        const n = c.localName;
        if (n === "Properties" || n === "StoryPreference" || n === "InCopyExportOption") continue;
        if (n === "Content") content(c);
        else if (n === "Br") {
          if (c.parentElement.getAttribute("ParagraphBreakType") && !/Anywhere/.test(c.parentElement.getAttribute("ParagraphBreakType"))) next = /Column/.test(c.parentElement.getAttribute("ParagraphBreakType")) ? "col" : "frame";
          end();
        } else if (n === "ParagraphStyleRange") {
          const was = pa;
          pa = { ps: c.getAttribute("AppliedParagraphStyle"), raw: raw(c) };
          walk2(c);
          pa = was || pa;
        } else if (n === "CharacterStyleRange") {
          const was = ca;
          ca = { cs: c.getAttribute("AppliedCharacterStyle"), raw: raw(c) };
          walk2(c);
          ca = was || ca;
        } else if (n === "Table") {
          note("table");
          if (cur.bits.length) end();
          const cells = kids(c, "Cell").map((q) => [nums(q.getAttribute("Name").replace(":", " ")), q]).sort((a, b) => a[0][1] - b[0][1] || a[0][0] - b[0][0]);
          let row = null;
          for (const [[, y], q] of cells) {
            if (row !== null) {
              if (y !== row) end();
              else put2("	");
            }
            row = y;
            const k = T8.length;
            walk2(q);
            while (T8.length > k) {
              const l = T8.pop();
              cur.bits = [...l.bits, [" ", null], ...cur.bits];
            }
          }
          end();
        } else if (n === "Footnote") {
          note("foot");
          foot2.push(c);
          put2(String(foot2.length), { ...ca, raw: { ...ca?.raw, Position: "Superscript" } });
        } else if (n === "Note" || n === "Change" && c.getAttribute("ChangeType") === "DeletedText") note("hidden");
        else if (n === "TextVariableInstance") put2(c.getAttribute("ResultText") || "");
        else if (/^(TextFrame|Rectangle|Oval|Polygon|GraphicLine|Group|Button|EPSText|MultiStateObject)$/.test(n)) {
          put2(ANCHOR);
          hook.push(c);
        } else if (/Range$|Source$|^XMLElement$|^Change$|^Ruby|^Endnote/.test(n) || c.querySelector("Content")) walk2(c);
      }
    };
    walk2(e);
    if (cur.bits.length || !T8.length || T8.at(-1).bits.length) {
      const last = cur.bits.length || !T8.length;
      if (last) end();
    }
    const F = foot2;
    foot2 = [];
    F.forEach((f2, i) => {
      const k = T8.length;
      walk2(f2);
      if (cur.bits.length) end();
      if (T8[k]) {
        const b = T8[k].bits;
        b[0] = [b[0]?.[0].replace(/^[\s\t]*/, "") || "", b[0]?.[1]];
        b.unshift([`${i + 1} `, b[0][1]]);
      }
    });
    const s = { text: "", runs: [], paras: [], frames: [] };
    let no = 0, mark2 = null;
    const add = (t, r) => {
      if (t?.includes(ANCHOR)) {
        t.split(ANCHOR).forEach((q, i) => {
          if (i) hooks2.push({ story: id, at: s.text.length, e: hook.shift() });
          add(q, r);
        });
        return;
      }
      if (!t) return;
      s.text += t;
      const l = s.runs.at(-1);
      if (l && l.cs === r.cs && JSON.stringify(l.ov) === JSON.stringify(r.ov)) l.n += t.length;
      else s.runs.push({ n: t.length, ...r });
    };
    T8.forEach((q, i) => {
      const S5 = PS.get(q.ps) || [...PS.values()].find((v) => v.key === "body"), key2 = S5.key || "body", R0 = S5.key ? rawOf(PS, S5.id) : PS.get("~body")?.own || rawOf(PS, [...PS.values()].find((v) => v.key === "body").id), R1 = { ...S5.key ? {} : rootRaw, ...q.raw, ...q.first?.AppliedLanguage ? { AppliedLanguage: q.first.AppliedLanguage } : {} }, was = conv(R0), now = conv({ ...R0, ...R1 }), pd = differ(now, was), po = {}, pc = {};
      for (const [k, v] of Object.entries(pd)) (CHAR.has(k) ? pc : po)[k] = v;
      if (q.brk) po.brk = q.brk;
      s.paras.push({ ps: key2, ...Object.keys(po).length ? { ov: po } : {} });
      const look3 = (c) => {
        const ck2 = CS.get(c?.cs)?.key || null, cr = ck2 ? rawOf(CS, c.cs) : {}, before = { ...conv({ ...R0, ...cr }) }, ov = differ(conv({ ...R0, ...R1, ...cr, ...c?.raw }), before);
        for (const k of Object.keys(ov)) if (!CHAR.has(k)) delete ov[k];
        const r = {};
        if (ck2) r.cs = ck2;
        if (Object.keys(ov).length) r.ov = ov;
        return r;
      };
      const list = { ...R0, ...R1 }, kind2 = list.BulletsAndNumberingListType;
      if (kind2 === "BulletList" || kind2 === "NumberedList") {
        no = mark2 === key2 + kind2 ? no + 1 : 1;
        mark2 = key2 + kind2;
        add(kind2 === "BulletList" ? String.fromCodePoint(+list.bullet || 8226) + "	" : `${no}.	`, look3(q.bits[0]?.[1]));
      } else if (q.bits.length) mark2 = null;
      for (const [t, c] of q.bits) {
        const r = look3(c);
        add(t, r);
      }
      if (i < T8.length - 1) {
        const l = s.runs.at(-1), r = q.bits.length ? null : look3(q.look);
        if (r) add("\n", r);
        else if (l) {
          s.text += "\n";
          l.n++;
        } else add("\n", {});
      }
    });
    if (!s.text) {
      const r = T8[0]?.look && CS ? T8[0] : null;
      if (r?.look) {
        const q = conv({ ...r.look.raw });
        if (Object.keys(q).length) s.blank = { ov: Object.fromEntries(Object.entries(q).filter(([k]) => CHAR.has(k))) };
      }
    }
    d.stories[id] = s;
  }
  const CHAR = /* @__PURE__ */ new Set(["font", "style", "size", "lead", "track", "color", "caps", "pos", "under"]);
  for (const S5 of parts("Story")) for (const e of all2(S5, "Story")) if (e.getAttribute("Self")) story2(e, e.getAttribute("Self"));
  const LY = new Map(all2(dm, "Layer").map((l, i) => [l.getAttribute("Self"), { i, off: l.getAttribute("Visible") === "false", lock: yes(l.getAttribute("Locked")) }])), OS = new Map(all2(st, "ObjectStyle").map((e) => [e.getAttribute("Self"), e])), chain2 = (e) => {
    const L8 = [e];
    let k = e.getAttribute("AppliedObjectStyle"), n = 0;
    while (k && OS.has(k) && n++ < 20) {
      const o = OS.get(k);
      L8.push(o);
      const b = prop(o, "BasedOn")?.textContent;
      k = b && (OS.has(b) ? b : "ObjectStyle/" + b);
    }
    return L8;
  };
  const pics = [], ID = /* @__PURE__ */ new Map(), frames = /* @__PURE__ */ new Map();
  const shape4 = (e) => all2(e, "PathGeometry").filter((q) => q.parentElement.parentElement === e).flatMap((q) => kids(q, "GeometryPathType")).map((q) => ({ open: yes(q.getAttribute("PathOpen")), pts: all2(q, "PathPointType").map((p) => ["Anchor", "LeftDirection", "RightDirection"].map((k) => nums(p.getAttribute(k) || p.getAttribute("Anchor")))) })).filter((q) => q.pts.length);
  const walkPath = (S5, f2) => {
    for (const { open: open2, pts } of S5) {
      f2("M", pts[0][0]);
      const n = pts.length;
      for (let i = 1; i <= n - (open2 ? 1 : 0); i++) {
        const a = pts[i - 1], b = pts[i % n], line2 = same2(a[0], a[2]) && same2(b[0], b[1]);
        if (i === n && line2) break;
        if (line2) f2("L", b[0]);
        else f2("C", a[2], b[1], b[0]);
      }
      if (!open2) f2("Z");
    }
  }, same2 = (a, b) => Math.abs(a[0] - b[0]) < 1e-3 && Math.abs(a[1] - b[1]) < 1e-3;
  const boxOf = (S5, m) => {
    const X3 = [], Y = [], put2 = (p) => {
      const q = at2(m, p);
      X3.push(q[0]);
      Y.push(q[1]);
    };
    let c = null;
    walkPath(S5, (k, ...v) => {
      if (k === "Z") return;
      if (k === "C") for (let i = 1; i < 24; i++) {
        const t = i / 24, u = 1 - t;
        put2([0, 1].map((n) => u ** 3 * c[n] + 3 * u * u * t * v[0][n] + 3 * u * t * t * v[1][n] + t ** 3 * v[2][n]));
      }
      c = v.at(-1);
      put2(c);
    });
    return [Math.min(...X3), Math.min(...Y), Math.max(...X3), Math.max(...Y)];
  };
  const ROUND = 0.5522847498, corners = (w, h, R) => {
    const [a, b, c, e] = R.map((r) => Math.min(r, w / 2, h / 2)), k = 1 - ROUND;
    return [["M", a, 0], ["L", w - b, 0], ["C", w - b * k, 0, w, b * k, w, b], ["L", w, h - c], ["C", w, h - c * k, w - c * k, h, w - c, h], ["L", e, h], ["C", e * k, h, 0, h - e * k, 0, h - e], ["L", 0, a], ["C", 0, a * k, a * k, 0, a, 0], ["Z"]].map(([q, ...v]) => [q, ...v.map((n, i) => n / (i % 2 ? h : w))]);
  };
  function items2(e, m0, out, layer = null, op0 = 1) {
    for (const c of kids(e)) {
      const n = c.localName;
      if (!/^(TextFrame|Rectangle|Oval|Polygon|GraphicLine|Group|Button|MultiStateObject|State|EPSText|FormField|CheckBox|ComboBox|ListBox|RadioButton|TextBox|SignatureField)$/.test(n)) continue;
      const ly = c.getAttribute("ItemLayer") || layer, L8 = LY.get(ly);
      if (c.getAttribute("Visible") === "false" || L8?.off) {
        note("hidden");
        continue;
      }
      const C = chain2(c), get = (k) => {
        for (const q of C) {
          const v = q.getAttribute(k);
          if (v !== null) return v;
        }
        return null;
      }, sub = (k, a) => {
        for (const q of C) {
          const v = kid(q, k)?.getAttribute(a);
          if (v != null) return v;
        }
        return null;
      }, m = mul(m0, mat(c)), tr = kid(c, "TransparencySetting") || C.slice(1).map((q) => kid(q, "TransparencySetting")).find(Boolean), bl = tr && kid(tr, "BlendingSetting");
      let op = op0 * (bl?.hasAttribute("Opacity") ? +bl.getAttribute("Opacity") / 100 : 1);
      if (tr && (kids(tr).some((q) => /Shadow|Glow|Bevel|Feather|Satin/.test(q.localName) && (yes(q.getAttribute("Applied")) || q.getAttribute("Mode") && q.getAttribute("Mode") !== "None")) || bl?.getAttribute("BlendMode") && bl.getAttribute("BlendMode") !== "Normal")) note("effect");
      if (/^(Group|Button|MultiStateObject|State)$/.test(n)) {
        if (n === "MultiStateObject") {
          const s = kid(c, "State");
          if (s) items2(s, m, out, ly, op);
        } else items2(c, m, out, ly, op);
        continue;
      }
      const S5 = shape4(c);
      if (!S5.length) continue;
      const sx = Math.hypot(m[0], m[1]), det = m[0] * m[3] - m[1] * m[2], sy = det / (sx || 1), skew = (m[0] * m[2] + m[1] * m[3]) / ((sx || 1) * (Math.abs(sy) || 1)), text = n === "TextFrame", pic = !text && kids(c).find((q) => /^(Image|EPS|PDF|WMF|PICT|ImportedPage)$/.test(q.localName)), flip = sy < 0;
      let rot = Math.atan2(m[1], m[0]) * 180 / Math.PI;
      const b = boxOf(S5, I2), w = (b[2] - b[0]) * sx, h = (b[3] - b[1]) * Math.abs(sy), P0 = S5[0].pts, plain2 = S5.length === 1 && P0.length === 4 && !S5[0].open && P0.every((p, i) => same2(p[0], p[1]) && same2(p[0], p[2]) && (Math.abs(p[0][0] - P0[(i + 1) % 4][0][0]) < 1e-3 || Math.abs(p[0][1] - P0[(i + 1) % 4][0][1]) < 1e-3)) && P0.every((p) => [b[0], b[2]].some((x) => Math.abs(x - p[0][0]) < 1e-3) && [b[1], b[3]].some((y) => Math.abs(y - p[0][1]) < 1e-3));
      const fill2 = colour2(get("FillColor"), get("FillTint")), sw = +(get("StrokeWeight") ?? 1) * Math.sqrt(Math.abs(det)), line2 = colour2(get("StrokeColor"), get("StrokeTint")), stroke = sw > 0 ? line2 : null;
      if (stroke && !/Solid/.test(get("StrokeType") || "Solid")) note("dash");
      if (get("EndCap") === null && /Arrow/.test((get("LeftLineEnd") || "") + (get("RightLineEnd") || ""))) note("arrow");
      let [cx, cy] = at2(m, [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]), type2 = text ? "text" : pic || get("ContentType") === "GraphicType" && !fill2 && !stroke ? "pic" : n === "GraphicLine" || S5.every((q) => q.open) ? "line" : n === "Oval" ? "ellipse" : "rect", it = { w, h, rot: 0 };
      if (Math.abs(skew) > 0.01 && (text || pic)) note("skew");
      if (Math.abs(skew) > 0.01 && !text && !pic) {
        const q = boxOf(S5, m);
        it.w = q[2] - q[0];
        it.h = q[3] - q[1];
        [cx, cy] = [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2];
        it.path = [];
        walkPath(S5, (k, ...v) => it.path.push([k, ...v.flatMap((p) => {
          const r = at2(m, p);
          return [(r[0] - q[0]) / (it.w || 1), (r[1] - q[1]) / (it.h || 1)];
        })]));
        rot = 0;
      } else if (!(plain2 || n === "Oval" && !pic && !text) || type2 === "line") {
        it.path = [];
        walkPath(S5, (k, ...v) => it.path.push([k, ...v.flatMap((p) => [(p[0] - b[0]) / (b[2] - b[0] || 1), flip ? 1 - (p[1] - b[1]) / (b[3] - b[1] || 1) : (p[1] - b[1]) / (b[3] - b[1] || 1)])]));
      } else if (plain2) {
        const R = ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((k) => /^(None|null)?$/.test(String(get(k + "CornerOption") ?? get("CornerOption") ?? "None")) ? 0 : +(get(k + "CornerRadius") ?? get("CornerRadius") ?? 12) * sx);
        if (R.some((r) => r > 0)) it.path = corners(w, h, R);
      }
      if (Math.abs(rot) < 0.01) rot = 0;
      if (text && S5.length && !plain2) note("odd");
      if (text && Math.abs(sx - 1) > 0.02) note("scaled");
      if (flip && (text || pic)) note("flip");
      if (all2(c, "TextPath").length) note("onpath");
      it = newItem(type2, { ...it, x: cx - it.w / 2, y: cy - it.h / 2, rot: Math.round(rot * 1e3) / 1e3, fill: fill2, stroke, sw: Math.round(sw * 1e3) / 1e3 || 1 });
      if (op < 1) it.op = op;
      if (yes(c.getAttribute("Locked")) || L8?.lock) it.lock = true;
      let wm = sub("TextWrapPreference", "TextWrapMode");
      if ((!wm || wm === "None") && pic && kid(pic, "TextWrapPreference")) {
        const v = kid(pic, "TextWrapPreference").getAttribute("TextWrapMode");
        if (v && v !== "None") {
          wm = v;
          C.unshift(pic);
        }
      }
      if (wm && wm !== "None") {
        const wp = C.map((q) => kid(q, "TextWrapPreference")).find(Boolean), o = wp && prop(wp, "TextWrapOffset"), v = (k) => +o?.getAttribute(k) || 0;
        it.wrap = { t: v("Top"), l: v("Left"), b: v("Bottom"), r: v("Right"), .../Jump|NextColumn/.test(wm) ? { jump: true } : {} };
        if (/Contour/.test(wm)) note("contour");
      }
      if (text) {
        const tp = C.map((q) => kid(q, "TextFramePreference")).filter(Boolean), tv = (k2) => {
          for (const q of tp) if (q.getAttribute(k2) !== null) return q.getAttribute(k2);
          return null;
        }, ins = tp.map((q) => prop(q, "InsetSpacing")).find(Boolean);
        it.cols = Math.max(1, +tv("TextColumnCount") || 1);
        it.gap = +(tv("TextColumnGutter") ?? 12);
        if (ins) {
          const v = ins.children.length ? kids(ins).map((q) => +q.textContent || 0) : [+ins.textContent || 0];
          it.inset = v.length === 4 ? v.every((q) => q === v[0]) ? v[0] : v : v[0] || 0;
        }
        it.va = { CenterAlign: "middle", BottomAlign: "bottom" }[tv("VerticalJustification")] || "top";
        if (yes(tv("IgnoreWrap"))) it.nowrap = true;
        const k = c.getAttribute("ParentStory");
        if (!d.stories[k]) {
          it.story = nid("s");
          d.stories[it.story] = { text: "", runs: [], paras: [{ ps: "body" }], frames: [] };
        } else it.story = k;
        frames.set(c.getAttribute("Self"), { it, prev: c.getAttribute("PreviousTextFrame"), next: c.getAttribute("NextTextFrame") });
      }
      if (pic) {
        const mi = mat(pic), gb = prop(pic, "GraphicBounds"), v = (k) => +gb?.getAttribute(k) || 0, ln = kid(pic, "Link"), uri = ln?.getAttribute("LinkResourceURI") || "", q = [[v("Left"), v("Top")], [v("Right"), v("Top")], [v("Right"), v("Bottom")], [v("Left"), v("Bottom")]].map((p) => at2(mi, p)), x0 = Math.min(...q.map((p) => p[0])), x1 = Math.max(...q.map((p) => p[0])), y0 = Math.min(...q.map((p) => p[1])), y1 = Math.max(...q.map((p) => p[1]));
        if (Math.abs(mi[1]) > 0.01 || mi[0] < 0 || mi[3] < 0) note("picturn");
        let name = uri.split(/[\\/:]/).pop() || pic.getAttribute("Name") || "?";
        try {
          name = decodeURIComponent(name);
        } catch {
        }
        it.want = { name, x: (x0 - b[0]) * sx, y: (y0 - b[1]) * Math.abs(sy), w: (x1 - x0) * sx, h: (y1 - y0) * Math.abs(sy) };
        if (!gb || x1 - x0 < 0.01) delete it.want.w;
        const data2 = prop(pic, "Contents")?.textContent.trim() || "";
        pics.push({ item: it, name, uri, data: data2.length > 20 ? data2 : "" });
      }
      ID.set(c.getAttribute("Self"), it);
      out.push({ it, z: -(L8?.i ?? 0), cx, cy });
    }
  }
  const anchored = hooks2.map(({ story: story3, at: a, e }) => {
    const out = [], q = kid(e, "AnchoredObjectSetting"), y = +q?.getAttribute("AnchorYoffset") || 0, free = q?.getAttribute("AnchoredPosition") === "Anchored";
    items2({ children: [e] }, I2, out);
    if (free) note("anchored");
    return { story: story3, at: a, free: free || Math.abs(y) > 1, things: out.map(({ it }) => {
      it.y -= y;
      return it;
    }) };
  });
  const boxes = (sp) => kids(sp, "Page").map((p) => {
    const [t, l, b, r] = nums(p.getAttribute("GeometricBounds")), m = mat(p), a = at2(m, [l, t]), c = at2(m, [r, b]);
    return { e: p, x: Math.min(a[0], c[0]), y: Math.min(a[1], c[1]), w: Math.abs(c[0] - a[0]), h: Math.abs(c[1] - a[1]) };
  }), margins = (p) => {
    const q = kid(p, "MarginPreference"), v = (k, n = 36) => +(q?.getAttribute(k) ?? n);
    return { m: { t: v("Top"), b: v("Bottom"), i: v("Left"), o: v("Right") }, cols: v("ColumnCount", 1), gap: v("ColumnGutter", 12) };
  };
  const share = (sp, B2) => {
    const out = [], to = B2.map(() => []);
    items2(sp, I2, out);
    out.sort((a, b) => a.z - b.z);
    for (const o of out) {
      let k = 0, best = Infinity;
      B2.forEach((b, i) => {
        const q = Math.hypot(Math.max(0, b.x - o.cx, o.cx - b.x - b.w), Math.max(0, b.y - o.cy, o.cy - b.y - b.h));
        if (q < best) {
          best = q;
          k = i;
        }
      });
      if (!B2[k]) continue;
      o.it.x -= B2[k].x;
      o.it.y -= B2[k].y;
      to[k].push(o.it);
    }
    return to;
  };
  const guides = (sp, B2, side) => {
    const G = B2.map(() => ({ v: [], h: [] }));
    for (const q of kids(sp, "Guide")) {
      const k = +q.getAttribute("PageIndex") || 0, i = B2.length === 1 ? 0 : Math.min(k, B2.length - 1);
      void side;
      G[i][q.getAttribute("Orientation") === "Vertical" ? "v" : "h"].push(Math.round(+q.getAttribute("Location") * 100) / 100);
    }
    return G;
  };
  const MS = /* @__PURE__ */ new Map(), masters = parts("MasterSpread").flatMap((e) => all2(e, "MasterSpread").filter((q) => q.getAttribute("Self")));
  for (const e of masters) {
    const B2 = boxes(e), to = share(e, B2), G = guides(e, B2), q = { id: nid("m"), name: e.getAttribute("BaseName") === "Master" || !e.getAttribute("BaseName") ? e.getAttribute("NamePrefix") || "A" : e.getAttribute("Name") || "A", ...margins(B2[0]?.e || e), L: [], R: [] };
    if (facing && B2.length > 1) {
      q.L = to[0];
      q.R = to[1];
      if (B2.length > 2) note("wide");
    } else {
      q.R = to[0] || [];
      if (facing) q.both = true;
    }
    const gs = { L: G[0], R: G[facing && B2.length > 1 ? 1 : 0] };
    if (G.some((v) => v.v.length || v.h.length)) q.guides = structuredClone(gs);
    MS.set(e.getAttribute("Self"), { q, e, up: B2[0]?.e.getAttribute("AppliedMaster") });
  }
  for (const { q } of MS.values()) d.parents.push(q);
  for (const [id, f2] of frames) {
    if (f2.prev && f2.prev !== "n" && frames.has(f2.prev)) continue;
    let k = id;
    const seen3 = /* @__PURE__ */ new Set();
    while (k && frames.has(k) && !seen3.has(k)) {
      seen3.add(k);
      const q = frames.get(k);
      d.stories[q.it.story].frames.push(q.it.id);
      k = q.next;
    }
  }
  const join2 = () => {
    for (const [id, f2] of frames) {
      if (f2.done) continue;
      if (f2.prev && f2.prev !== "n" && frames.has(f2.prev)) continue;
      let k = id;
      const seen3 = /* @__PURE__ */ new Set();
      while (k && frames.has(k) && !seen3.has(k)) {
        seen3.add(k);
        const q = frames.get(k), s = d.stories[q.it.story];
        q.done = true;
        if (!s.frames.includes(q.it.id)) s.frames.push(q.it.id);
        k = q.next;
      }
    }
  };
  for (const { q } of MS.values()) if (q.both) {
    delete q.both;
    q.L = copyItems(d, q.R);
  }
  const based = /* @__PURE__ */ new Set(), base2 = (k) => {
    const q = MS.get(k);
    if (!q || based.has(k)) return;
    based.add(k);
    const u = MS.get(q.up);
    if (!u) return;
    base2(q.up);
    q.q.L = [...copyItems(d, u.q.L), ...q.q.L];
    q.q.R = [...copyItems(d, u.q.R), ...q.q.R];
  };
  for (const k of MS.keys()) base2(k);
  const same_ = (a, b) => a.cols === b.cols && Math.abs(a.gap - b.gap) < 0.01 && ["t", "b", "i", "o"].every((k) => Math.abs(a.m[k] - b.m[k]) < 0.05), parentFor = (key2, g2) => {
    const q = MS.get(key2)?.q;
    if (q && same_(q, g2)) return q.id;
    const name = q ? q.name : "\u2013", made = d.parents.find((p) => p.like === (q?.id || "") && same_(p, g2));
    if (made) return made.id;
    const n = { id: nid("m"), name: name + (q || d.parents.some((p) => p.name === name) ? ` ${d.parents.filter((p) => p.like === (q?.id || "")).length + 2}` : ""), ...structuredClone(g2), L: q ? copyItems(d, q.L) : [], R: q ? copyItems(d, q.R) : [], like: q?.id || "", from: q && Object.fromEntries([...q.L, ...q.R].map((it, i) => [it.id, i])) };
    d.parents.push(n);
    return n.id;
  };
  let first = null;
  for (const sp of parts("Spread").flatMap((e) => all2(e, "Spread").filter((q) => q.getAttribute("Self")))) {
    const B2 = boxes(sp), to = share(sp, B2), G = guides(sp, B2);
    if (B2.length > 2) note("wide");
    B2.forEach((b, k) => {
      const e = b.e;
      if (Math.abs(b.w - W3) > 0.5 || Math.abs(b.h - H) > 0.5) note("size");
      if (facing && B2.length < 3) {
        const left = b.x + b.w / 2 < 0, want = d.pages.length % 2 === 1;
        if (left !== want) {
          if (d.pages.length) note("blank");
          else note("blank1");
          d.pages.push({ id: nid("p"), parent: parentFor("n", margins(e)), items: [] });
        }
      }
      first ??= [d.pages.length, e];
      const pid = parentFor(e.getAttribute("AppliedMaster"), margins(e)), par = d.parents.find((p) => p.id === pid), O = nums2(e.getAttribute("OverrideList"));
      for (let i = 0; i + 1 < O.length; i += 2) {
        const a = ID.get(O[i]), c = ID.get(O[i + 1]);
        if (!a || !c) continue;
        let to_ = a.id;
        if (par.from && par.from[a.id] !== void 0) to_ = [...par.L, ...par.R][par.from[a.id]]?.id;
        c.from = to_;
      }
      const pg = { id: nid("p"), parent: pid, items: to[k] };
      if (e.getAttribute("ShowMasterItems") === "false" || sp.getAttribute("ShowMasterItems") === "false") pg.parent = parentFor("n", margins(e));
      if (G[k].v.length || G[k].h.length) pg.guides = G[k];
      d.pages.push(pg);
    });
  }
  join2();
  for (const p of d.parents) {
    delete p.like;
    delete p.from;
  }
  const on2 = new Set(d.pages.map((p) => p.parent));
  if (!d.parents.length) parentFor("n", { m: { t: 36, b: 36, i: 36, o: 36 }, cols: 1, gap: 12 });
  void on2;
  if (!d.pages.length) throw new Error("no pages");
  const nm = +first[1].getAttribute("Name"), start2 = Number.isInteger(nm) ? nm - first[0] : 1;
  if (start2 !== 1) d.start = start2;
  if (!Number.isInteger(nm)) note("roman");
  for (const [k, s] of Object.entries(d.stories)) if (!s.frames.length) {
    if (s.text.trim()) note("loose");
    delete d.stories[k];
  }
  tidyStories({ ...d, pages: [...d.pages, { items: anchored.flatMap((q) => q.things) }] });
  const fonts = /* @__PURE__ */ new Set();
  for (const s of Object.values(d.stories)) {
    const R = s.runs;
    let p = 0, pi = 0;
    for (const r of R) {
      for (let i = p; i < p + r.n; i++) {
        if (i === p || s.text[i - 1] === "\n") {
          const q = look2(d, s.paras[pi] || { ps: "body" }, r);
          fonts.add(`${q.font}|${q.style}`);
        }
        if (s.text[i] === "\n") pi++;
      }
      p += r.n;
    }
  }
  for (const q of d.styles.char) if (q.p.font || q.p.style) for (const f2 of [...fonts]) {
    const [a, b] = f2.split("|");
    fonts.add(`${q.p.font || a}|${q.p.style || b}`);
  }
  return { d, anchored, pics, fonts: [...fonts], notes };
}
var nums2 = (s) => (s || "").trim().split(/\s+/).filter(Boolean);
var look2 = (d, p, r) => {
  const c = (L8, id, n = 0) => {
    const q = L8.find((x) => x.id === id);
    return !q || n > 40 ? {} : { ...q.based ? c(L8, q.based, n + 1) : {}, ...q.p };
  };
  return { ...BASE, ...c(d.styles.para, p.ps), ...p.ov, ...r.cs ? c(d.styles.char, r.cs) : {}, ...r.ov };
};
function lab([L8, a, b]) {
  const y = (L8 + 16) / 116, F = (t) => t > 6 / 29 ? t ** 3 : 3 * (6 / 29) ** 2 * (t - 4 / 29), X3 = 0.9505 * F(y + a / 500), Y = F(y), Z = 1.089 * F(y - b / 200);
  return [3.2406 * X3 - 1.5372 * Y - 0.4986 * Z, -0.9689 * X3 + 1.8758 * Y + 0.0415 * Z, 0.0557 * X3 - 0.204 * Y + 1.057 * Z].map((v) => Math.round(255 * Math.max(0, Math.min(1, v <= 31308e-7 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055))));
}
var isIndd = (b) => b.length > 16 && b[0] === 6 && b[1] === 6 && b[2] === 237 && b[3] === 245 && b[4] === 216 && b[5] === 29 && b[6] === 70 && b[7] === 229;

// src/import.js
var L6 = null;
var T6 = null;
var X2 = null;
function initImport(ladle, words3, x) {
  L6 = ladle;
  T6 = words3;
  X2 = x;
}
var win2 = (title, body, buttons) => {
  const m = $5("#askModal"), close2 = () => {
    m.classList.remove("open");
    m.innerHTML = "";
    m.onkeydown = null;
  };
  m.innerHTML = `<div class="mini prx"><b>${esc5(title)}</b><div class="prb">${body}</div><div class="row end">${buttons.map(([t, , main], i) => `<button data-i="${i}" class="${main ? "primary" : ""}">${esc5(t)}</button>`).join("")}</div></div>`;
  m.classList.add("open");
  for (const b of m.querySelectorAll("[data-i]")) b.onclick = () => {
    const f2 = buttons[+b.dataset.i][1];
    if (f2?.keep !== true) close2();
    f2?.();
  };
  m.onkeydown = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close2();
    }
  };
  (m.querySelector(".primary") || m.querySelector("[data-i]")).focus();
  return m;
};
async function picture3(bytes, name) {
  const h = (s, o = 0) => [...s].every((c, i) => bytes[o + i] === c.charCodeAt(0)), ext = h("8BPS") ? "psd" : bytes[0] === 255 && bytes[1] === 216 ? "jpg" : h("PNG", 1) ? "png" : h("RIFF") && h("WEBP", 8) ? "webp" : /\.svg$/i.test(name) ? "svg" : "";
  if (!ext) throw new Error("kind");
  if (ext === "psd") {
    const q = readPSD(bytes), c = document.createElement("canvas"), x = c.getContext("2d");
    c.width = q.W;
    c.height = q.H;
    const go = (A2, op) => {
      for (const l of A2) {
        if (l.visible === false) continue;
        const o = op * (l.opacity ?? 1);
        if (l.type === "group") {
          go(l.children, o);
          continue;
        }
        if (!(l.w > 0 && l.h > 0)) continue;
        const t = new OffscreenCanvas(l.w, l.h);
        t.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(l.rgba.buffer, l.rgba.byteOffset, l.w * l.h * 4), l.w, l.h), 0, 0);
        const b = String(l.blend || "").toLowerCase().replace(/[ _]/g, "-");
        x.globalCompositeOperation = /^(multiply|screen|overlay|darken|lighten|color-dodge|color-burn|hard-light|soft-light|difference|exclusion|hue|saturation|color|luminosity)$/.test(b) ? b : "source-over";
        x.globalAlpha = o;
        x.drawImage(t, l.x, l.y);
      }
    };
    go(q.children, 1);
    bytes = new Uint8Array(await (await new Promise((r) => c.toBlob(r, "image/png"))).arrayBuffer());
    const img2 = await decode(bytes, "png");
    return { bytes, ext: "png", img: img2, w: q.W, h: q.H };
  }
  const img = await decode(bytes, ext);
  return { bytes, ext, img, w: img.naturalWidth || 256, h: img.naturalHeight || 256 };
}
function putWanted(it) {
  const w = it.want, a = P8.doc.assets[it.src?.asset];
  delete it.want;
  if (!w?.w || !a) return fitPicture(it);
  it.ps = w.w / a.w;
  it.px = w.x;
  it.py = w.y + (w.h ? (w.h - a.h * it.ps) / 2 : 0);
}
var keep = (q, name) => {
  const id = nid("i");
  ASSETS5.set(id, { bytes: q.bytes, img: q.img });
  P8.doc.assets[id] = { name: name.replace(/\.\w+$/, ""), ext: q.ext, w: q.w, h: q.h };
  return id;
};
var stem = (s) => s.toLowerCase().normalize("NFC").replace(/\.\w+$/, "");
async function findPictures() {
  const i = document.createElement("input");
  i.type = "file";
  i.multiple = true;
  i.accept = ".png,.jpg,.jpeg,.webp,.svg,.psd";
  i.onchange = async () => {
    const M2 = new Map([...i.files].map((f2) => [stem(f2.name), f2])), want = [...allItems(X2.D())].map((q) => q[0]).filter((q) => q.want && M2.has(stem(q.want.name))), ok = /* @__PURE__ */ new Map();
    for (const k of new Set(want.map((q) => stem(q.want.name)))) {
      const f2 = M2.get(k);
      try {
        ok.set(k, [await picture3(new Uint8Array(await f2.arrayBuffer()), f2.name), f2.name]);
      } catch {
        L6.toast(T6("bad_pic", { name: f2.name }), "warn");
      }
    }
    if (ok.size) X2.V.change(() => {
      const ids = new Map([...ok].map(([k, [q, n]]) => [k, keep(q, n)]));
      for (const q of want) {
        const id = ids.get(stem(q.want.name));
        if (id) {
          q.src = { asset: id };
          putWanted(q);
        }
      }
    });
    const left = new Set([...allItems(X2.D())].filter((q) => q[0].want).map((q) => q[0].want.name));
    L6.toast(T6("i_found", { n: ok.size, left: left.size }));
  };
  i.click();
}
var indd = (name) => win2(T6("i_indd"), `<p>${esc5(T6("i_indd1", { name }))}</p><ol style="margin:8px 0 8px 18px;padding:0;line-height:1.7">${["i_indd2", "i_indd3", "i_indd4"].map((k) => `<li>${esc5(T6(k))}</li>`).join("")}</ol><p class="muted">${esc5(T6("i_indd5"))}</p>`, [[T6("done"), null], [T6("i_pick"), () => openIdml(), true]]);
function anchor(d, A2) {
  let left = 0;
  for (const { story: story2, at: at3, things, free } of A2) {
    const s = d.stories[story2], map = () => new Map([...allItems(d)].map((q) => [q[0].id, q[0]])), all_ = map(), r = s && textOf(d, all_.get(s.frames[0]), "1", all_)?.res, l = r?.lines.findLast((q) => q.a <= at3), on2 = l && findItem(d, l.frame);
    if (!on2 || !on2[2].items) {
      left += things.length;
      for (const t of things) if (t.type === "text") delete d.stories[t.story];
      continue;
    }
    const f2 = on2[0], x = f2.x + l.ox + xOf(l, at3), y = f2.y + l.oy + l.y, top = Math.min(...things.map((t) => t.y)), left0 = free ? 0 : Math.min(...things.map((t) => t.x)), alone = (!at3 || s.text[at3 - 1] === "\n") && (at3 >= s.text.length || s.text[at3] === "\n");
    for (const t of things) {
      t.x += x - left0;
      t.y += free ? y : y - l.asc * 0.8 - top;
      if (!t.wrap && !free) t.wrap = { t: 0, l: 2, b: 2, r: 4, ...alone || t.w > f2.w / f2.cols / 2 ? { jump: true } : {} };
      on2[1].push(t);
    }
  }
  return left;
}
var STY = (s) => s.toLowerCase().replace(/oblique|kursiv|corsivo/g, "italic").replace(/^(roman|book|normal|plain|55 roman)$/, "regular").replace(/[\s-]/g, "");
async function openIdml(file2 = null) {
  file2 ||= await pickFile3(".idml,.indd,.indt");
  if (!file2) return;
  const bytes = new Uint8Array(await file2.arrayBuffer());
  if (isIndd(bytes) || /\.ind[dt]$/i.test(file2.name)) return void indd(file2.name);
  let r;
  try {
    const pr = await getProfile("", 1), ink = (a, b, c) => a + b + c === 0 ? [0, 0, 0, 100] : [...pr.toCmyk(Uint8Array.of(a, b, c))].map((v) => Math.round(v / 2.55));
    r = readIdml(await unzip2(bytes), ink);
  } catch (e) {
    console.warn(e);
    return L6.toast(T6("i_bad", { name: file2.name }), "warn");
  }
  if (X2.D()?.pages.length && !await L6.ask(T6("i_title"), [{ type: "note", label: T6("i_replace") }], T6("i_go"))) return;
  const { d, pics, fonts, notes } = r;
  checkpoint4();
  const from = NATIVE2?.pathForFile?.(file2) || "", dir = from.replace(/[\\/][^\\/]*$/, ""), sep = from.includes("\\") ? "\\" : "/", got = /* @__PURE__ */ new Map(), lost = /* @__PURE__ */ new Map(), unable = /* @__PURE__ */ new Set();
  for (const p of pics) {
    const key2 = p.data ? p : p.uri;
    if (!got.has(key2)) {
      let id2 = null;
      const C = [];
      if (p.data) C.push(async () => Uint8Array.from(atob(p.data.replace(/\s+/g, "")), (c) => c.charCodeAt(0)));
      else if (NATIVE2 && /\.(png|jpe?g|webp|svg|psd)$/i.test(p.name)) {
        let u = p.uri;
        try {
          u = decodeURIComponent(u);
        } catch {
        }
        u = u.replace(/^file:\/*(?=[A-Za-z]:)/, "").replace(/^file:\/*/, "/");
        for (const q of [dir && `${dir}${sep}Links${sep}${p.name}`, dir && `${dir}${sep}${p.name}`, u]) if (q) C.push(() => NATIVE2.readFile(q));
      }
      for (const f2 of C) {
        try {
          id2 = keep(await picture3(new Uint8Array(await f2()), p.name), p.name);
          break;
        } catch (e) {
          if (e.message !== "kind") console.warn(p.name, e.message);
        }
      }
      got.set(key2, id2);
    }
    const id = got.get(key2);
    if (id) {
      p.item.src = { asset: id };
      putWanted(p.item);
    } else {
      lost.set(p.name, 1);
      if (!/\.(png|jpe?g|webp|svg|psd)$/i.test(p.name)) unable.add(p.name);
    }
  }
  const have = builtIn, all3 = await localFonts(), need = [], no = [];
  for (const k of fonts) {
    const [fam, sty] = k.split("|");
    if (have(fam, sty)) continue;
    const f2 = all3.find((q) => q.family === fam && q.style === sty) || all3.find((q) => q.fullName === `${fam} ${sty}`) || all3.find((q) => q.family.toLowerCase() === fam.toLowerCase() && STY(q.style) === STY(sty));
    if (f2) need.push({ family: fam, style: sty, fullName: f2.fullName, postscriptName: f2.postscriptName, blob: () => f2.blob() });
    else no.push(`${fam} ${sty}`);
  }
  try {
    await bringFonts(d, need);
  } catch (e) {
    console.warn(e);
    no.push(...need.map((q) => q.family + " " + q.style));
  }
  L6.data(d);
  await Promise.all(fonts.map((k) => fontReady(...k.split("|"))));
  if (anchor(d, r.anchored)) notes.set("anchored", (notes.get("anchored") || 0) + 1);
  X2.opened();
  const rows = [], add = (t, bad) => rows.push(`<div><span class="${bad ? "b" : "w"}">${ic6(bad ? "x" : "message-square", 13)}</span><span>${esc5(t)}</span></div>`), few = (A2) => [...A2].slice(0, 6).join(", ") + (A2.length > 6 ? "\u2026" : "");
  if (lost.size) add(T6("n_pics", { n: lost.size, list: few([...lost.keys()]) }), true);
  if (unable.size) add(T6("n_kind"));
  if (no.length) add(T6("n_fonts", { list: few(no) }), true);
  for (const [k, n] of notes) add(T6("n_" + k, { n }));
  const text = T6("i_done", { n: d.pages.length, name: file2.name });
  if (!rows.length) return L6.toast(text);
  win2(T6("i_title"), `<p>${esc5(text)} ${esc5(T6("i_diff"))}</p><div class="prck" data-list>${rows.join("")}</div>`, [...lost.size ? [[T6("i_find"), findPictures]] : [], [T6("done"), null, true]]);
}

// src/print.js
var { S: S4, D: D4 } = view_exports;
var CSS = `.prov{position:absolute;inset:0;z-index:8;overflow:hidden;background:var(--view)}.prov[hidden]{display:none}#stage .prcv{position:absolute;inset:0}.prta{position:absolute;width:2px;height:16px;opacity:0;padding:0;border:0;resize:none;z-index:-1}.prbar{position:absolute;left:50%;top:28px;transform:translateX(-50%);display:flex;gap:8px;align-items:center;background:var(--panel);border:1px solid var(--acc);border-radius:var(--radius);padding:5px 10px;z-index:2}.prnew{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;overflow:auto}.prnew .card{width:min(430px,92%);background:var(--panel);border:1px solid var(--border);border-radius:8px;padding:18px;margin:auto}.prnew .g,.prg{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px}.prnew label,.prg label{display:flex;flex-direction:column;gap:2px;color:var(--muted);font-size:.9em}.prg input,.prg select,.prnew input,.prnew select{width:100%}.prnew .ck,.prg .ck{flex-direction:row;align-items:center;gap:6px;color:var(--text)}.prnew input[type=checkbox],.prg input[type=checkbox]{width:14px}
.prth{display:flex;flex-direction:column;gap:12px;align-items:center;padding:6px 0}.prsp{display:flex;gap:1px;padding:4px;border-radius:4px}.prsp.lone.R{padding-left:calc(4px + var(--tw) + 1px)}.prsp.lone.L{padding-right:calc(4px + var(--tw) + 1px)}.prt{position:relative;cursor:pointer;text-align:center;color:var(--muted);font-size:.82em}.prt canvas{display:block;background:#fff;outline:1px solid var(--line)}.prt.on canvas{outline:2px solid var(--acc)}.prt.on{color:var(--text)}.prt i{position:absolute;right:3px;top:2px;font-style:normal;color:#555;font-size:10px}.prt.drop canvas{box-shadow:-3px 0 0 var(--acc)}.prm{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px}.prm button.on{border-color:var(--acc)}.prc{width:34px;height:22px;padding:0;border:1px solid var(--border2)}.prc.none{background:linear-gradient(to top right,#fff 46%,#e0605a 46% 54%,#fff 54%)}.prpop{position:fixed;z-index:60;width:230px;background:var(--panel);border:1px solid var(--border2);border-radius:6px;padding:10px;box-shadow:0 6px 24px #0008}.prpop .rs{grid-template-columns:16px minmax(0,1fr) 50px}.prwin{position:fixed;z-index:50;width:330px;max-height:min(720px,calc(100vh - 60px));display:flex;flex-direction:column;background:var(--panel);border:1px solid var(--border2);border-radius:8px;box-shadow:0 10px 40px #000a;padding:10px 12px}.prw{display:flex;align-items:center;gap:8px;cursor:move;padding-bottom:8px}.prb{overflow:auto;padding-right:4px}.prb .own,.prb .own+*{cursor:pointer}.prb .own{color:var(--acc)}.prr{display:flex;gap:4px;align-items:center;margin:4px 0}.prr>input,.prr>select{flex:1;min-width:0}.prr input[type=number]{flex:0 0 46px}.prr [data-re]{font-family:var(--mono);flex:1.5}.prr button{padding:3px}.bad{border-color:var(--danger)!important}.prh{display:flex;align-items:center;gap:6px;margin:10px 0 4px}.prh .sect{flex:1;margin:0}.prh button{padding:3px 7px;font-size:.9em}.prst{display:flex;align-items:center;gap:4px;padding:1px 4px 1px 7px;border-radius:var(--radius);cursor:pointer;min-height:26px}.prst:hover{background:var(--raised)}.prst.on{background:var(--sel);box-shadow:inset 2px 0 0 var(--acc)}.prst canvas{flex:1;min-width:0;height:24px;color:var(--text)}.prst span{flex:1;color:var(--muted)}.prst b{color:var(--warn)}.prst .ghost{padding:3px;opacity:0}.prst:hover .ghost{opacity:1}.mini.prx{width:min(620px,94vw);max-height:92vh;display:flex;flex-direction:column}.prx .prb{min-height:0}.prx .two{display:grid;grid-template-columns:1fr 1fr;gap:4px 18px}.prx .two>div{min-width:0;align-content:start}.prx label.ck{flex-direction:row;align-items:center;gap:6px;margin:3px 0;color:var(--text)}.prx label.ck input{flex:none}.prnew .prg_{width:min(900px,96%)}.prx.prg_{width:min(900px,96vw)}.prgal{overflow:auto;max-height:min(480px,52vh);min-height:150px;padding-right:4px}.prcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px;margin-bottom:8px}.prcard{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 6px;height:auto;background:var(--view);border:1px solid var(--border)}#stage .prcard canvas,.prcard canvas{position:static;inset:auto;width:100%;height:auto;aspect-ratio:300/190}.prcard span{color:var(--muted);font-size:.82em}.prcard.on{border-color:var(--acc);outline:1px solid var(--acc)}.prf{grid-template-columns:repeat(4,1fr)}.prck{border:1px solid var(--line);border-radius:var(--radius);padding:6px 8px;max-height:150px;overflow:auto;margin-top:6px}.prck div{display:flex;gap:7px;align-items:flex-start;padding:2px 0}.prck [data-go]{cursor:pointer}.prck [data-go]:hover{color:var(--acc)}.prck .b{color:var(--danger)}.prck .w{color:var(--warn)}.prck .o{color:var(--ok)}.prsw{display:flex;gap:4px;flex-wrap:wrap;margin-top:8px}.prsw button{width:22px;height:20px;padding:0}.pric{display:flex;gap:3px;flex-wrap:wrap;margin:4px 0}.pric button{padding:4px 7px}.prwarn{color:var(--warn);display:flex;gap:6px;align-items:flex-start;margin:6px 0}`;
var X_ = null;
var L7 = null;
var T7 = null;
var box2 = null;
var panels = null;
var soon2 = 0;
var commit = () => {
  const d = D4();
  if (d) {
    tidyStories(d);
    d.assets = usedFiles(d);
  }
  L7.changed();
};
var act = {
  make(o) {
    checkpoint5();
    const d = newLayout(o);
    addPages(d, o.pages);
    L7.data(d);
    S4.sel = [];
    S4.parent = null;
    commit();
    requestAnimationFrame(() => fitTo(0));
  },
  parent(id) {
    endEdit();
    S4.parent = id;
    S4.sel = [];
    S4.inside = null;
    bar();
    panels.insp();
    panels.pages();
    fitTo(0);
  },
  addPages(n, at3) {
    change((d) => addPages(d, n, at3, d.pages[Math.max(0, at3 - 1)]?.parent));
    fitTo(at3, false);
  },
  dropPages(L_) {
    if (D4().pages.length <= L_.length) return L7.toast(T7("one_page"), "warn");
    change((d) => dropPages(d, L_));
    select([]);
  },
  movePages(L_, to) {
    change((d) => {
      const Q = L_.map((i) => d.pages[i]), before = d.pages[to];
      if (Q.includes(before)) return;
      d.pages = d.pages.filter((p) => !Q.includes(p));
      const k = before ? d.pages.indexOf(before) : d.pages.length;
      d.pages.splice(k, 0, ...Q);
    });
  },
  async place(id) {
    const r = await pickFile4(".png,.jpg,.jpeg,.webp,.svg");
    if (r) await bring(r, id);
  },
  async placeText(id) {
    const r = await pickFile4(".txt,.md,.docx,.html,.htm");
    if (!r) return;
    let q;
    try {
      q = await readText(r);
    } catch {
      return L7.toast(T7("bad_text", { name: r.name }), "warn");
    }
    if (!q.length) return;
    let t = "";
    change((d) => {
      const s = d.stories[findItem(d, id)[0].story], R = toRich(d, q, T7);
      t = R.text;
      insertRich(s, 0, s.text.length, R);
    });
    grow(id, t);
  },
  autoflow,
  source(it, src) {
    change(() => {
      it.src = src;
      delete it.want;
      fitPicture(it, "fill");
    });
  },
  pdf: () => openPdf(),
  idml: (f2) => openIdml(f2),
  find: findPictures,
  ready: gallery,
  pour,
  use,
  dress,
  async fonts(family) {
    const A2 = (await localFonts()).filter((f2) => f2.family === family);
    if (!A2.length) return false;
    checkpoint5();
    try {
      await bringFonts(D4(), A2);
    } catch (e) {
      console.warn(e);
      L7.toast(T7("bad_font", { name: family }), "warn");
      return false;
    }
    commit();
    return true;
  }
};
async function bring(file2, id = null, at3 = null) {
  const ext = file2.name.split(".").pop().toLowerCase(), bytes = new Uint8Array(await file2.arrayBuffer());
  let img;
  try {
    img = await decode2(bytes, ext);
  } catch {
    return L7.toast(T7("bad_pic", { name: file2.name }), "warn");
  }
  const k = nid("i");
  ASSETS6.set(k, { bytes, img });
  change((d) => {
    P9.doc.assets[k] = { name: file2.name.replace(/\.\w+$/, ""), ext, w: img.naturalWidth || 256, h: img.naturalHeight || 256 };
    let it = id && findItem(d, id)[0];
    if (!it) {
      const p = PL().find((q) => q.i === current()) || PL()[0], a = area(d, p), w = Math.min(a.w, img.naturalWidth || 256), h = w * (img.naturalHeight || 1) / (img.naturalWidth || 1);
      it = newItem("pic", { x: a.x, y: a.y, w, h });
      p.items.push(it);
      id = it.id;
    }
    it.src = { asset: k };
    if (it.want) putWanted(it);
    else fitPicture(it);
  });
  select([id]);
}
function autoflow(id) {
  let made = 0;
  change((d) => {
    made = fill(d, d.stories[findItem(d, id)[0].story]);
  });
  L7.toast(T7("flowed", { n: made }));
}
function rich(t, html) {
  const o = ownText(t);
  if (o) {
    const d = D4(), ok = (k, id) => !id || d.styles[k].some((s) => s.id === id);
    return { ...o, runs: o.runs.map((r) => ok("char", r.cs) ? r : { ...r, cs: void 0 }), paras: o.paras.map((p) => ok("para", p.ps) ? p : { ps: "body" }) };
  }
  const H = html && readHtml(html);
  return H ? toRich(D4(), H, T7) : null;
}
function grow(id, t) {
  const d = D4(), it = findItem(d, id)?.[0];
  if (S4.parent || !it || t.length < 1e3) return;
  const all3 = /* @__PURE__ */ new Map();
  for (const [q] of allItems(d)) all3.set(q.id, q);
  if (textOf(d, it, "", all3)?.res.over >= 0) autoflow(id);
}
function pasteText(t, html = "") {
  t = t.replace(/\r\n?/g, "\n").replace(/\n+$/, "");
  if (!t) return;
  const d = D4(), sel = items()[0];
  let id = sel?.type === "text" && !d.stories[sel.story].text ? sel.id : null;
  change(() => {
    if (!id) {
      let p2 = PL().find((q) => (q.i ?? 0) === current()) || PL()[0];
      if (p2.page && p2.items.length) {
        const [pg] = addPages(d, 1, p2.i + 1, p2.page.parent);
        p2 = PL().find((q) => q.page === pg);
      }
      const it = newItem("text", { ...area(d, p2), cols: p2.cols, gap: p2.gap, story: nid("s") });
      d.stories[it.story] = newStory("", [it.id]);
      p2.items.push(it);
      id = it.id;
    }
    const st = d.stories[findItem(d, id)[0].story], r = rich(t, html);
    if (r) insertRich(st, 0, 0, r);
    else replace(st, 0, 0, t);
  });
  grow(id, t);
  select([id]);
  const p = placeOf(id);
  if (p) fitTo(p.i ?? 0);
}
function bar() {
  const b = $6(".prbar", box2), d = D4(), m = S4.parent && d?.parents.find((q) => q.id === S4.parent);
  b.hidden = !m;
  if (m) {
    b.innerHTML = `${ic7("layers", 14)}<span>${esc6(T7("editing", { name: m.name }))}</span><button class="primary">${esc6(T7("done"))}</button>`;
    $6("button", b).onclick = () => act.parent(null);
  }
}
function tools() {
  if (!S4.on) return;
  $6("#tools").innerHTML = TOOLS.map(([id, i, k]) => `<button data-prt="${id}" class="${S4.tool === id ? "on" : ""}" title="${esc6(T7("t_" + id))} (${k})">${ic7(i, 17)}</button>`).join("") + `<hr><button data-prg class="${S4.grid ? "on" : ""}" title="${esc6(T7("v_grid"))} (Ctrl+')">${ic7("baseline", 17)}</button><button data-prn class="${S4.neat ? "on" : ""}" title="${esc6(T7("v_neat"))} (W)">${ic7("eye", 17)}</button>`;
  for (const b of document.querySelectorAll("[data-prt]")) b.onclick = () => setTool(b.dataset.prt);
  $6("[data-prg]").onclick = () => {
    S4.grid = !S4.grid;
    tools();
    redraw();
  };
  $6("[data-prn]").onclick = neat;
  $6("#hint").textContent = T7(S4.edit ? "h_edit" : S4.inside ? "h_inside" : S4.load ? "load" : "h_" + S4.tool);
}
var view = () => {
  if (S4.on) {
    $6("#zoomBtn").textContent = Math.round(S4.z * 100) + "%";
    panels.here();
  }
};
function refresh2() {
  const d = D4();
  if (S4.parent && !d?.parents.some((m) => m.id === S4.parent)) S4.parent = null;
  if (d) {
    S4.sel = S4.sel.filter((i) => findItem(d, i));
    if (S4.edit) {
      const s = d.stories[S4.edit.story];
      if (!s || !s.frames.includes(S4.edit.it)) endEdit();
      else {
        S4.edit.a = Math.min(S4.edit.a, s.text.length);
        S4.edit.b = Math.min(S4.edit.b, s.text.length);
      }
    }
    if (S4.inside && !S4.sel.includes(S4.inside)) S4.inside = null;
  } else {
    S4.sel = [];
    S4.edit && endEdit();
  }
  if (!S4.on) return;
  empty();
  bar();
  panels.insp();
  panels.pages();
  styles();
  refresh();
  redraw();
}
function empty() {
  const n = $6(".prnew", box2), no = !D4();
  if (no && n.hidden) newForm(n);
  n.hidden = !no;
  if (!no) n.innerHTML = "";
}
function menu2(e) {
  const d = D4();
  if (!d) return;
  const it = items()[0], n = items().length, text = it?.type === "text", s = text && d.stories[it.story], row = (k, f2, key2 = "", off = false, i = "") => [T7(k), f2, key2, off, false, i];
  if (S4.edit) return L7.menu(e, [row("ins_no", () => type(PAGE_NO, null), "", false, "hash"), row("ins_title", () => type(TITLE, null)), row("ins_chap", () => type(CHAPTER, null)), row("ins_br", () => type(LINE_BREAK, null), "Shift+Enter"), null, row("sel_all", () => {
    S4.edit.a = 0;
    S4.edit.b = s.text.length;
    redraw();
  }, "Ctrl+A")]);
  L7.menu(e, it ? [
    ...text ? [row("edit_text", () => startEdit(it.id), "Enter", false, "type"), row("place_text", () => act.placeText(it.id), "", false, "file-code"), row("autoflow", () => autoflow(it.id), "", !!S4.parent, "plus"), row("unlink", () => change((q) => unlink(q, it.id)), "", s.frames.indexOf(it.id) === s.frames.length - 1, "unlink-2"), null] : it.type === "pic" ? [row("place", () => act.place(it.id), "", false, "image-plus"), row("pan_pic", () => enterPicture(it.id), "", !it.src, "move"), ...["fill", "fit", "centre"].map((h) => row("fit_" + h, () => change(() => fitPicture(it, h)), "", !it.src)), null] : [],
    row("copy", copy, "Ctrl+C", false, "copy"),
    row("dup", () => duplicate(), "Ctrl+D"),
    null,
    row("front", () => arrange("front"), "Ctrl+Shift+]"),
    row("back", () => arrange("back"), "Ctrl+Shift+["),
    null,
    [T7("lock"), () => change(() => {
      const v = !it.lock;
      for (const q of items()) q.lock = v;
    }), "", false, !!it.lock, "lock"],
    row("del", remove, "Del", !!it.lock, "trash-2")
  ] : [row("paste", pasteAny, "Ctrl+V", false, "clipboard-paste"), row("place", () => act.place(null), "", false, "image-plus"), null, [T7("v_rulers"), () => toggleAid2("rulers"), "Ctrl+R", false, aid2("rulers"), "ruler"], [T7("v_guides"), () => toggleAid2("guides"), "Ctrl+;", false, aid2("guides")], [T7("v_snap"), () => toggleAid2("snap"), "Ctrl+U", false, aid2("snap"), "magnet"], [T7("v_grid"), () => {
    S4.grid = !S4.grid;
    tools();
    redraw();
  }, "Ctrl+'", false, S4.grid, "baseline"], [T7("v_neat"), neat, "W", false, S4.neat, "eye"], null, row("over_hint", () => {
  }, "", true)]);
}
async function start(ladle, words3, boxes) {
  L7 = ladle;
  T7 = words3;
  const st = document.createElement("style");
  st.textContent = CSS;
  document.head.appendChild(st);
  box2 = document.createElement("div");
  box2.className = "prov";
  box2.hidden = true;
  box2.innerHTML = '<div class="prbar" hidden></div><div class="prnew" hidden></div>';
  $6("#stage").appendChild(box2);
  box2.addEventListener("pointerdown", (e) => e.stopPropagation());
  const again = () => {
    fontsChanged();
    redraw();
    panels?.pages();
    redrawGallery();
    if (S4.on && boxes.styles.childElementCount) styles();
  };
  await initFonts(D4, again);
  initHyphens(async (l) => {
    const r = await fetch(new URL(`hyph/${l}.txt`, import.meta.url));
    if (!r.ok) throw new Error(r.status);
    return r.text();
  }, again);
  await initColor().catch((e) => console.warn("colour", e));
  initPdf(ladle, T7, (i, item2) => {
    ladle.emit("print-go");
    S4.parent = null;
    bar();
    fitTo(i);
    select([item2]);
  });
  initPresets(ladle, T7, { D: D4, V: view_exports, act, opened: () => X_.opened() });
  initImport(ladle, T7, X_ = { D: D4, V: view_exports, opened() {
    S4.sel = [];
    S4.parent = null;
    endEdit();
    commit();
    if (!S4.on) document.querySelector("#wsTabs [data-wsid=print]")?.click();
    setTimeout(() => {
      refresh2();
      fitTo(0);
    }, 60);
  } });
  init2(ladle, T7, { box: box2, commit, tool: tools, view, menu: menu2, place: act.place, text: pasteText, rich, grow, parent: act.parent, bold: (k) => panels.bold(k), live: () => panels.live(), select: () => {
    cancelAnimationFrame(soon2);
    soon2 = requestAnimationFrame(() => {
      panels.insp();
      styles();
      tools();
    });
  } });
  initStyles(ladle, T7, boxes.styles);
  panels = initPanels(ladle, T7, boxes, act);
  on("open", () => {
    S4.parent = null;
    S4.sel = [];
    refresh2();
    if (S4.on && D4()) fitTo(0);
  });
  on("change", refresh2);
  on("aids tool", () => S4.on && (tools(), redraw()));
  on("view", view);
  addEventListener("drop", async (e) => {
    const f2 = [...e.dataTransfer?.files || []].filter((q) => /\.(png|jpe?g|webp|svg)$/i.test(q.name));
    if (!S4.on || !D4() || !f2.length || !e.target.closest?.(".prov")) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    document.body.classList.remove("dropping");
    const r = box2.getBoundingClientRect(), h = pick((e.clientX - r.left - S4.x) / S4.z, (e.clientY - r.top - S4.y) / S4.z);
    for (const q of f2) await bring(q, f2.length === 1 && h?.it.type === "pic" ? h.it.id : null);
  }, true);
  $6("#zoomBtn").addEventListener("click", (e) => {
    if (!S4.on || !D4()) return;
    e.stopImmediatePropagation();
    const q = e.currentTarget.getBoundingClientRect();
    L7.menu({ clientX: q.left, clientY: q.top - 150 }, [[T7("z_fit"), () => fitTo(current()), "Ctrl+0"], ...[0.5, 1, 2, 4].map((k) => [k * 100 + "%", () => zoom(k / S4.z)])]);
  }, true);
  return { show(v) {
    if (v === S4.on) {
      if (v) {
        tools();
        view();
      }
      return;
    }
    if (v) {
      P9.sel.length && P9.sel.splice(0) && ladle.emit("select");
    } else {
      endEdit();
      close();
    }
    S4.on = v;
    box2.hidden = !v;
    if (v) {
      refresh2();
      tools();
      view();
    }
  }, S: S4, V: view_exports, D: D4, act, M: model_exports, PT: paint_exports, F: fonts_exports, ST: styles_exports, openPdf, openIdml, X: export_exports };
}
export {
  act,
  start
};
