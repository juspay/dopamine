import { t as e } from "../chunks/P3Pd_6ND.js";
import {
  $ as t,
  A as n,
  At as r,
  Et as i,
  F as a,
  G as o,
  H as s,
  I as c,
  J as l,
  N as u,
  Tt as d,
  W as f,
  X as p,
  Y as m,
  at as h,
  bt as g,
  et as _,
  k as v,
  m as y,
  mt as b,
  nt as x,
  rt as S,
  tt as C,
  vt as w,
  x as T,
  z as E,
} from "../chunks/BKwz_nvs.js";
import { u as D } from "../chunks/Cp8cBDAh.js";
import { t as O } from "../chunks/B7cbjud-.js";
import "../chunks/rK8GScyv.js";
import { t as k } from "../chunks/CBrfjL3q.js";
var A = e({ prerender: () => !1, ssr: () => !1, trailingSlash: () => j }),
  j = `never`,
  M = f(`<a> </a>`),
  N = o(
    `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"></path></svg>`,
  ),
  P = o(
    `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h18M3 6h18M3 18h18"></path></svg>`,
  ),
  F = f(`<nav id="mobile-menu" class="nav-mobile svelte-yic9pk" aria-label="Mobile navigation"></nav>`),
  I = f(
    `<header class="topbar svelte-yic9pk"><div class="topbar-inner svelte-yic9pk"><a href="/" class="logo svelte-yic9pk" aria-label="Dopamine home"><span class="logo-dot svelte-yic9pk" aria-hidden="true">◉</span> Dopamine</a> <div class="search-wrap svelte-yic9pk"><!></div> <nav class="nav-desktop svelte-yic9pk" aria-label="Main navigation"></nav> <div class="mobile-controls svelte-yic9pk"><a href="/search" class="icon-btn svelte-yic9pk" aria-label="Search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.35-4.35"></path></svg></a> <button class="icon-btn hamburger svelte-yic9pk" aria-controls="mobile-menu"><!></button></div></div> <!></header>`,
  );
function L(e, a) {
  i(a, !0);
  let o = g(!1);
  function c() {
    w(o, !h(o));
  }
  function l() {
    w(o, !1);
  }
  let f = [
    { href: `/`, label: `Home` },
    { href: `/videos`, label: `Videos` },
    { href: `/tools`, label: `Tools` },
    { href: `/kb`, label: `Knowledge` },
    { href: `/review`, label: `Review` },
    { href: `/proposals`, label: `Proposals` },
  ];
  function C(e) {
    let t = O.url.pathname;
    return e === `/` ? t === `/` : t.startsWith(e);
  }
  var D = I();
  p(`click`, t, (e) => {
    e.target.closest(`.topbar`) || l();
  });
  var A = _(D),
    j = S(_(A), 2),
    L = _(j);
  k(L, {}), r(j);
  var R = S(j, 2);
  v(
    R,
    21,
    () => f,
    n,
    (e, t) => {
      var n = M();
      let r;
      var i = x(n, !0);
      b(
        (e, a) => {
          y(n, `href`, h(t).href),
            (r = T(n, 1, `nav-link svelte-yic9pk`, null, r, { active: e })),
            y(n, `aria-current`, a),
            E(i, h(t).label);
        },
        [() => C(h(t).href), () => (C(h(t).href) ? `page` : void 0)],
      ),
        s(e, n);
    },
  ),
    r(R);
  var z = S(R, 2),
    B = S(_(z), 2),
    V = _(B),
    H = (e) => {
      var t = N();
      s(e, t);
    },
    U = (e) => {
      var t = P();
      s(e, t);
    };
  u(V, (e) => {
    h(o) ? e(H) : e(U, -1);
  }),
    r(B),
    r(z),
    r(A);
  var W = S(A, 2),
    G = (e) => {
      var t = F();
      v(
        t,
        21,
        () => f,
        n,
        (e, t) => {
          var n = M();
          let r;
          var i = x(n, !0);
          b(
            (e, a) => {
              y(n, `href`, h(t).href),
                (r = T(n, 1, `mobile-link svelte-yic9pk`, null, r, { active: e })),
                y(n, `aria-current`, a),
                E(i, h(t).label);
            },
            [() => C(h(t).href), () => (C(h(t).href) ? `page` : void 0)],
          ),
            m(`click`, n, l),
            s(e, n);
        },
      ),
        r(t),
        s(e, t);
    };
  u(W, (e) => {
    h(o) && e(G);
  }),
    r(D),
    b(() => {
      y(B, `aria-label`, h(o) ? `Close menu` : `Open menu`), y(B, `aria-expanded`, h(o));
    }),
    m(`click`, B, c),
    s(e, D),
    d();
}
l([`click`]);
var R = f(`<!> <main class="container"><!></main>`, 1);
function z(e, t) {
  i(t, !0),
    a(() => {
      D();
    });
  var n = R(),
    o = C(n);
  L(o, {});
  var l = S(o, 2),
    u = _(l);
  c(u, () => t.children), r(l), s(e, n), d();
}
export { z as component, A as universal };
