import "../chunks/kArhq8yi.js";
import {
  $ as e,
  A as t,
  B as n,
  D as r,
  E as i,
  I as a,
  J as o,
  L as s,
  N as c,
  P as l,
  Q as u,
  R as d,
  at as f,
  b as p,
  et as m,
  ft as h,
  h as g,
  j as _,
  k as v,
  lt as y,
  mt as b,
  n as x,
  nt as S,
  o as C,
  ot as w,
  rt as T,
  s as E,
  ut as D,
  w as O,
} from "../chunks/CEmUP5mX.js";
import { u as k } from "../chunks/C6ajxBjT.js";
import { t as A } from "../chunks/CTsjDlw0.js";
import { t as j } from "../chunks/Fjle0D7l.js";
var M = b({ prerender: () => !1, ssr: () => !1, trailingSlash: () => N }),
  N = `never`,
  P = c(`<a> </a>`),
  F = l(
    `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"></path></svg>`,
  ),
  I = l(
    `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h18M3 6h18M3 18h18"></path></svg>`,
  ),
  L = c(`<nav id="mobile-menu" class="nav-mobile svelte-yic9pk" aria-label="Mobile navigation"></nav>`),
  R = c(
    `<header class="topbar svelte-yic9pk"><div class="topbar-inner svelte-yic9pk"><a href="/" class="logo svelte-yic9pk" aria-label="Dopamine home"><span class="logo-dot svelte-yic9pk" aria-hidden="true">◉</span> Dopamine</a> <div class="search-wrap svelte-yic9pk"><!></div> <nav class="nav-desktop svelte-yic9pk" aria-label="Main navigation"></nav> <div class="mobile-controls svelte-yic9pk"><a href="/search" class="icon-btn svelte-yic9pk" aria-label="Search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.35-4.35"></path></svg></a> <button class="icon-btn hamburger svelte-yic9pk" aria-controls="mobile-menu"><!></button></div></div> <!></header>`,
  );
function z(a, c) {
  D(c, !0);
  let l = () => E(A, `$page`, m),
    [m, b] = C(),
    x = w(!1);
  function O() {
    f(x, !n(x));
  }
  function k() {
    f(x, !1);
  }
  let M = [
    { href: `/`, label: `Home` },
    { href: `/videos`, label: `Videos` },
    { href: `/tools`, label: `Tools` },
    { href: `/kb`, label: `Knowledge` },
    { href: `/review`, label: `Review` },
  ];
  function N(e) {
    let t = l().url.pathname;
    return e === `/` ? t === `/` : t.startsWith(e);
  }
  var z = R();
  d(`click`, u, (e) => {
    e.target.closest(`.topbar`) || k();
  });
  var B = e(z),
    V = T(e(B), 2),
    H = e(V);
  j(H, {}), h(V);
  var U = T(V, 2);
  i(
    U,
    21,
    () => M,
    r,
    (e, r) => {
      var i = P();
      let a;
      var s = S(i, !0);
      o(
        (e, o) => {
          g(i, `href`, n(r).href),
            (a = p(i, 1, `nav-link svelte-yic9pk`, null, a, { active: e })),
            g(i, `aria-current`, o),
            t(s, n(r).label);
        },
        [() => N(n(r).href), () => (N(n(r).href) ? `page` : void 0)],
      ),
        _(e, i);
    },
  ),
    h(U);
  var W = T(U, 2),
    G = T(e(W), 2),
    K = e(G),
    q = (e) => {
      var t = F();
      _(e, t);
    },
    J = (e) => {
      var t = I();
      _(e, t);
    };
  v(K, (e) => {
    n(x) ? e(q) : e(J, -1);
  }),
    h(G),
    h(W),
    h(B);
  var Y = T(B, 2),
    X = (e) => {
      var a = L();
      i(
        a,
        21,
        () => M,
        r,
        (e, r) => {
          var i = P();
          let a;
          var c = S(i, !0);
          o(
            (e, o) => {
              g(i, `href`, n(r).href),
                (a = p(i, 1, `mobile-link svelte-yic9pk`, null, a, { active: e })),
                g(i, `aria-current`, o),
                t(c, n(r).label);
            },
            [() => N(n(r).href), () => (N(n(r).href) ? `page` : void 0)],
          ),
            s(`click`, i, k),
            _(e, i);
        },
      ),
        h(a),
        _(e, a);
    };
  v(Y, (e) => {
    n(x) && e(X);
  }),
    h(z),
    o(() => {
      g(G, `aria-label`, n(x) ? `Close menu` : `Open menu`), g(G, `aria-expanded`, n(x));
    }),
    s(`click`, G, O),
    _(a, z),
    y(),
    b();
}
a([`click`]);
var B = c(`<!> <main class="container"><!></main>`, 1);
function V(t, n) {
  D(n, !0),
    x(() => {
      k();
    });
  var r = B(),
    i = m(r);
  z(i, {});
  var a = T(i, 2),
    o = e(a);
  O(o, () => n.children), h(a), _(t, r), y();
}
export { V as component, M as universal };
