import { at as e, bt as t, vt as n } from "./BKwz_nvs.js";
var r = t(null),
  i = t(null),
  a = t(null),
  o = t(null),
  s = null,
  c = null,
  l = null,
  u = null,
  d = new Map(),
  f = new Map();
async function p(e) {
  try {
    let t = await fetch(e);
    return t.ok ? await t.json() : null;
  } catch {
    return null;
  }
}
function m() {
  return e(r) ? Promise.resolve(e(r)) : s || ((s = p(`/data/index.json`).then((t) => (t && n(r, t, !0), e(r)))), s);
}
function h() {
  return e(r)?.videos ?? [];
}
function g() {
  return e(r) !== null;
}
function _(t) {
  return e(r)?.videos.find((e) => e.id === t);
}
function v() {
  return e(i) ? Promise.resolve(e(i)) : c || ((c = p(`/data/facets.json`).then((t) => (t && n(i, t, !0), e(i)))), c);
}
function y() {
  return e(i);
}
function b() {
  return e(a) ? Promise.resolve(e(a)) : u || ((u = p(`/data/tools.json`).then((t) => (n(a, t ?? [], !0), e(a)))), u);
}
function x() {
  return e(a) ?? [];
}
function S() {
  return e(o)
    ? Promise.resolve(e(o))
    : l ||
        ((l = p(`/data/briefs.json`).then((e) => {
          let t = e ?? {};
          return (n(o, t, !0), t);
        })),
        l);
}
function C() {
  return e(o) ?? {};
}
function w(e) {
  if (d.has(e)) return Promise.resolve(d.get(e) ?? null);
  let t = f.get(e);
  if (t) return t;
  let n = p(`/data/video/${encodeURIComponent(e)}.json`).then((t) => (d.set(e, t), t));
  return (f.set(e, n), n);
}
export { h as a, w as c, b as d, x as i, v as l, _ as n, g as o, y as r, S as s, C as t, m as u };
