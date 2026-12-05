import "./kArhq8yi.js";
import { t as e } from "./BKmOIGat.js";
import {
  $ as t,
  B as n,
  J as r,
  N as i,
  b as a,
  ct as o,
  ft as s,
  i as c,
  j as l,
  lt as u,
  ut as d,
  y as f,
} from "./CEmUP5mX.js";
import { d as p } from "./CoKja0Ud.js";
import "./gl8m3vlw.js";
function m(e) {
  if (!Number.isFinite(e) || e < 0) return `0:00`;
  let t = Math.round(e),
    n = Math.floor(t / 3600),
    r = Math.floor((t % 3600) / 60),
    i = t % 60;
  return n > 0
    ? `${n}:${String(r).padStart(2, `0`)}:${String(i).padStart(2, `0`)}`
    : `${r}:${String(i).padStart(2, `0`)}`;
}
function h(e) {
  if (!e) return ``;
  try {
    return new Intl.DateTimeFormat(`en-US`, { year: `numeric`, month: `short`, day: `numeric` }).format(new Date(e));
  } catch {
    return e;
  }
}
function g(e) {
  return Number.isFinite(e)
    ? e >= 1e6
      ? `${(e / 1e6).toFixed(1).replace(/\.0$/, ``)}M`
      : e >= 1e3
        ? `${(e / 1e3).toFixed(1).replace(/\.0$/, ``)}k`
        : String(e)
    : `0`;
}
var _ = {
    "Tech & Coding": `#d5e8f5`,
    "AI & Machine Learning": `#e8d5f5`,
    "UI/UX Design": `#f5d5e8`,
    "Business & Marketing": `#d5f5e0`,
    Education: `#f5f5d5`,
    Finance: `#d5f5f0`,
    "Interior Design & Home": `#f5e8d5`,
    "Food & Cooking": `#f5d5d5`,
    "Travel & Lifestyle": `#f0d5f5`,
    "Fitness & Health": `#e0f5d5`,
    "Entertainment & Comedy": `#f5e8e0`,
    Other: `#ddd`,
  },
  v = {
    "Tech & Coding": `#1f2d3d`,
    "AI & Machine Learning": `#2d1f3d`,
    "UI/UX Design": `#3d1f2d`,
    "Business & Marketing": `#1f3d2d`,
    Education: `#3d3d1f`,
    Finance: `#1f3d3a`,
    "Interior Design & Home": `#3d2d1f`,
    "Food & Cooking": `#3d1f1f`,
    "Travel & Lifestyle": `#351f3d`,
    "Fitness & Health": `#2a3d1f`,
    "Entertainment & Comedy": `#3d2e25`,
    Other: `#333`,
  },
  y = `#9aa3ad`,
  b = `rgba(154,163,173,0.12)`;
function x(e) {
  return _[e] ?? y;
}
function S(e) {
  return v[e] ?? b;
}
function C(e) {
  return e ? `https://instagram.com/reel/${encodeURIComponent(e)}/` : ``;
}
var w = { instagram: `Instagram`, youtube: `YouTube`, x: `X` };
function T(e) {
  return e ? (w[e] ?? e.charAt(0).toUpperCase() + e.slice(1)) : ``;
}
var E = {
    verified_useful: `Verified`,
    partially_verified: `Partial`,
    not_verified: `Unverified`,
    outdated: `Outdated`,
    not_verifiable: `Not verifiable`,
    unknown: `Not analysed`,
  },
  D = {
    verified_useful: `var(--ok)`,
    partially_verified: `var(--warn)`,
    not_verified: `var(--neutral)`,
    outdated: `var(--bad)`,
    not_verifiable: `var(--neutral)`,
    unknown: `var(--neutral)`,
  };
function O(e) {
  return E[e] ?? e;
}
function k(e) {
  return D[e] ?? `var(--neutral)`;
}
function A(e) {
  switch (e) {
    case `classification-failed`:
      return `Classification failed for this video — it was never processed.`;
    case `not-extracted`:
      return `Knowledge extraction has not run for this video yet.`;
    case `extraction-empty`:
      return `Extraction ran but found little content in this video.`;
    case `low-signal`:
      return `This video was processed, but carries little actionable content.`;
    default:
      return ``;
  }
}
var j = i(`<span><!></span>`);
function M(i, m) {
  d(m, !0);
  let h = c(m, `size`, 3, `sm`),
    g = o(() =>
      [
        m.bg ? `--pill-background:${m.bg}` : ``,
        m.bg ? `--pill-hover-background:${m.bg}` : ``,
        m.color ? `--pill-color:${m.color}` : ``,
        m.color ? `--pill-hover-color:${m.color}` : ``,
      ]
        .filter(Boolean)
        .join(`;`),
    ),
    _ = o(() => !!(m.onclick || m.href));
  function v(t) {
    m.onclick ? m.onclick(t) : m.href && e(m.href);
  }
  var y = j();
  let b;
  var x = t(y);
  {
    let e = o(() => (n(_) ? v : void 0));
    p(x, {
      get text() {
        return m.label;
      },
      get onclick() {
        return n(e);
      },
    });
  }
  s(y),
    r(() => {
      (b = a(y, 1, `chip-wrap svelte-ogjsci`, null, b, { "chip-md": h() === `md`, "chip-passive": !n(_) })),
        f(y, n(g) || void 0);
    }),
    l(i, y),
    u();
}
function N(t, r) {
  d(r, !0);
  let i = c(r, `size`, 3, `sm`),
    a = o(() => S(r.cat)),
    s = o(() => x(r.cat));
  function l(t) {
    t.stopPropagation(), r.onclick ? r.onclick(t) : e(`/category/` + encodeURIComponent(r.cat));
  }
  M(t, {
    get label() {
      return r.cat;
    },
    get size() {
      return i();
    },
    get color() {
      return n(s);
    },
    get bg() {
      return n(a);
    },
    onclick: l,
  }),
    u();
}
export { h as a, C as c, k as d, O as f, x as i, T as l, M as n, m as o, S as r, g as s, N as t, A as u };
