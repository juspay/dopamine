import { t as e } from "../chunks/P3Pd_6ND.js";
import {
  $ as t,
  A as n,
  Et as r,
  F as i,
  G as a,
  H as o,
  I as s,
  J as c,
  N as l,
  Tt as u,
  W as d,
  X as f,
  Y as p,
  at as m,
  bt as h,
  et as g,
  k as _,
  kt as v,
  m as y,
  mt as b,
  nt as x,
  rt as S,
  tt as C,
  vt as w,
  x as T,
  z as E,
} from "../chunks/D8rp-yav.js";
import { u as D } from "../chunks/D0gNssjx.js";
import { t as O } from "../chunks/DAy10oIx.js";
import "../chunks/DgKB3CG3.js";
import { t as k } from "../chunks/BJ39s3nm.js";
var A = e({ prerender: () => !1, ssr: () => !1, trailingSlash: () => j }),
  j = `never`,
  M = d(`<a> </a>`),
  N = a(
    `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"></path></svg>`,
  ),
  P = a(
    `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h18M3 6h18M3 18h18"></path></svg>`,
  ),
  F = d(`<nav id="mobile-menu" class="nav-mobile svelte-yic9pk" aria-label="Mobile navigation"></nav>`),
  I = d(
    `<header class="topbar svelte-yic9pk"><div class="topbar-inner svelte-yic9pk"><a href="/" class="logo svelte-yic9pk" aria-label="Dopamine home"><span class="logo-dot svelte-yic9pk" aria-hidden="true">◉</span> Dopamine</a> <div class="search-wrap svelte-yic9pk"><!></div> <nav class="nav-desktop svelte-yic9pk" aria-label="Main navigation"></nav> <div class="mobile-controls svelte-yic9pk"><a href="/search" class="icon-btn svelte-yic9pk" aria-label="Search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.35-4.35"></path></svg></a> <button class="icon-btn hamburger svelte-yic9pk" aria-controls="mobile-menu"><!></button></div></div> <!></header>`,
  );
function L(e, i) {
  r(i, !0);
  let a = h(!1);
  function s() {
    w(a, !m(a));
  }
  function c() {
    w(a, !1);
  }
  let d = [
    { href: `/`, label: `Home` },
    { href: `/videos`, label: `Videos` },
    { href: `/tools`, label: `Tools` },
    { href: `/kb`, label: `Knowledge` },
    { href: `/review`, label: `Review` },
  ];
  function C(e) {
    let t = O.url.pathname;
    return e === `/` ? t === `/` : t.startsWith(e);
  }
  var D = I();
  f(`click`, t, (e) => {
    e.target.closest(`.topbar`) || c();
  });
  var A = g(D),
    j = S(g(A), 2),
    L = g(j);
  k(L, {}), v(j);
  var R = S(j, 2);
  _(
    R,
    21,
    () => d,
    n,
    (e, t) => {
      var n = M();
      let r;
      var i = x(n, !0);
      b(
        (e, a) => {
          y(n, `href`, m(t).href),
            (r = T(n, 1, `nav-link svelte-yic9pk`, null, r, { active: e })),
            y(n, `aria-current`, a),
            E(i, m(t).label);
        },
        [() => C(m(t).href), () => (C(m(t).href) ? `page` : void 0)],
      ),
        o(e, n);
    },
  ),
    v(R);
  var z = S(R, 2),
    B = S(g(z), 2),
    V = g(B),
    H = (e) => {
      var t = N();
      o(e, t);
    },
    U = (e) => {
      var t = P();
      o(e, t);
    };
  l(V, (e) => {
    m(a) ? e(H) : e(U, -1);
  }),
    v(B),
    v(z),
    v(A);
  var W = S(A, 2),
    G = (e) => {
      var t = F();
      _(
        t,
        21,
        () => d,
        n,
        (e, t) => {
          var n = M();
          let r;
          var i = x(n, !0);
          b(
            (e, a) => {
              y(n, `href`, m(t).href),
                (r = T(n, 1, `mobile-link svelte-yic9pk`, null, r, { active: e })),
                y(n, `aria-current`, a),
                E(i, m(t).label);
            },
            [() => C(m(t).href), () => (C(m(t).href) ? `page` : void 0)],
          ),
            p(`click`, n, c),
            o(e, n);
        },
      ),
        v(t),
        o(e, t);
    };
  l(W, (e) => {
    m(a) && e(G);
  }),
    v(D),
    b(() => {
      y(B, `aria-label`, m(a) ? `Close menu` : `Open menu`), y(B, `aria-expanded`, m(a));
    }),
    p(`click`, B, s),
    o(e, D),
    u();
}
c([`click`]);
var R = d(`<!> <main class="container"><!></main>`, 1);
function z(e, t) {
  r(t, !0),
    i(() => {
      D();
    });
  var n = R(),
    a = C(n);
  L(a, {});
  var c = S(a, 2),
    l = g(c);
  s(l, () => t.children), v(c), o(e, n), u();
}
export { z as component, A as universal };
