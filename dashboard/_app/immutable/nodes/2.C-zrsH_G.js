import {
  Et as e,
  H as t,
  N as n,
  Tt as r,
  W as i,
  at as a,
  b as o,
  et as s,
  ht as c,
  k as l,
  kt as u,
  m as d,
  mt as f,
  nt as p,
  rt as m,
  tt as h,
  wt as g,
  z as _,
} from "../chunks/D8rp-yav.js";
import { a as v, d as y, i as b, l as x, o as S, r as C } from "../chunks/D0gNssjx.js";
import { t as ee } from "../chunks/BJ39s3nm.js";
import { t as w } from "../chunks/B8drAlxH.js";
import { n as te, t as ne } from "../chunks/JUhaBlfR.js";
import { t as re } from "../chunks/DjNPavdx.js";
import { t as T } from "../chunks/D6bBbTVC.js";
var ie = i(`<p class="empty-hint svelte-1uha8ag">No categories yet.</p>`),
  ae = i(
    `<a class="cat-tile svelte-1uha8ag"><span class="cat-name svelte-1uha8ag"> </span> <span class="cat-count svelte-1uha8ag"> </span></a>`,
  ),
  oe = i(`<div class="cat-grid svelte-1uha8ag"></div>`),
  se = i(`<p class="empty-hint svelte-1uha8ag">No learnings found.</p>`),
  E = i(`<p class="empty-hint svelte-1uha8ag">No videos found.</p>`),
  D = i(`<p class="empty-hint svelte-1uha8ag">No creators yet.</p>`),
  O = i(`<div class="creator-chip svelte-1uha8ag"><!> <span class="creator-count svelte-1uha8ag"> </span></div>`),
  k = i(`<div class="creators-row svelte-1uha8ag"></div>`),
  A = i(`<p class="empty-hint svelte-1uha8ag">No tags yet.</p>`),
  j = i(`<div class="tags-wrap svelte-1uha8ag"></div>`),
  ce = i(`<p class="empty-hint svelte-1uha8ag">No tools indexed yet.</p>`),
  le = i(`<a class="tool-name svelte-1uha8ag" target="_blank" rel="noopener noreferrer"> </a>`),
  ue = i(`<span class="tool-name tool-name--plain svelte-1uha8ag"> </span>`),
  de = i(
    `<div class="tool-row svelte-1uha8ag"><div class="tool-main svelte-1uha8ag"><!> <span class="tool-type svelte-1uha8ag"> </span></div> <div class="tool-meta svelte-1uha8ag"><!> <a class="tool-source svelte-1uha8ag"> </a></div></div>`,
  ),
  fe = i(`<div class="tools-table svelte-1uha8ag"></div>`),
  pe = i(
    `<section class="hero svelte-1uha8ag"><h1 class="hero-title svelte-1uha8ag">Dopamine</h1> <p class="hero-sub svelte-1uha8ag">Discover curated AI & tech content, verified tools, and creator insights.</p> <div class="search-wrap svelte-1uha8ag"><!></div></section> <section class="section svelte-1uha8ag"><div class="section-header svelte-1uha8ag"><h2 class="section-title svelte-1uha8ag">Browse by Category</h2></div> <!></section> <section class="section svelte-1uha8ag"><div class="section-header svelte-1uha8ag"><h2 class="section-title svelte-1uha8ag">Top learnings</h2> <a class="see-all svelte-1uha8ag" href="/videos">See all videos →</a></div> <!></section> <section class="section svelte-1uha8ag"><div class="section-header svelte-1uha8ag"><h2 class="section-title svelte-1uha8ag">Recently added</h2> <a class="see-all svelte-1uha8ag" href="/videos?sort=date-desc">See all videos →</a></div> <!></section> <section class="section svelte-1uha8ag"><div class="section-header svelte-1uha8ag"><h2 class="section-title svelte-1uha8ag">Top Creators</h2> <a class="see-all svelte-1uha8ag" href="/creators">See all →</a></div> <!></section> <section class="section svelte-1uha8ag"><div class="section-header svelte-1uha8ag"><h2 class="section-title svelte-1uha8ag">Trending Tags</h2></div> <!></section> <section class="section svelte-1uha8ag"><div class="section-header svelte-1uha8ag"><h2 class="section-title svelte-1uha8ag">Verified Tools</h2> <a class="see-all svelte-1uha8ag" href="/tools">See all tools →</a></div> <!></section>`,
    1,
  );
function M(i, M) {
  e(M, !0),
    c(() => {
      x(), y();
    });
  let N = g(S),
    P = g(C),
    F = g(v),
    I = g(b),
    L = { featured: 0, standard: 1, thin: 2 },
    R = g(() =>
      [...a(F)]
        .filter((e) => e.tier !== `thin`)
        .sort(
          (e, t) => L[e.tier] - L[t.tier] || t.quality - e.quality || (t.date > e.date ? 1 : t.date < e.date ? -1 : 0),
        )
        .slice(0, 12),
    ),
    z = g(() => [...a(F)].sort((e, t) => (t.date > e.date ? 1 : t.date < e.date ? -1 : 0)).slice(0, 12)),
    B = g(() => (a(P)?.creators ?? []).slice(0, 10)),
    V = g(() => (a(P)?.tags ?? []).slice(0, 20)),
    H = g(() =>
      [...a(I)]
        .sort((e, t) => {
          let n = (e) => (e === `verified_useful` ? 0 : e === `partially_verified` ? 1 : 2);
          return n(e.verification) - n(t.verification);
        })
        .slice(0, 6),
    ),
    U = g(() => a(P)?.categories ?? []);
  var W = pe(),
    G = h(W),
    K = m(s(G), 4),
    me = s(K);
  ee(me, { placeholder: `Search videos, tools, creators…` }), u(K), u(G);
  var q = m(G, 2),
    he = m(s(q), 2),
    ge = (e) => {
      T(e, {});
    },
    _e = (e) => {
      var n = ie();
      t(e, n);
    },
    ve = (e) => {
      var n = oe();
      l(
        n,
        21,
        () => a(U),
        (e) => e.name,
        (e, n) => {
          var r = ae(),
            i = s(r),
            c = p(i, !0),
            l = m(i, 2),
            h = p(l);
          u(r),
            f(
              (e) => {
                d(r, `href`, e),
                  o(r, `color:${a(n).color ?? ``};background:${a(n).bg ?? ``}`),
                  _(c, a(n).name),
                  _(h, `${a(n).count ?? ``} video${a(n).count === 1 ? `` : `s`}`);
              },
              [() => `/category/` + encodeURIComponent(a(n).name)],
            ),
            t(e, r);
        },
      ),
        u(n),
        t(e, n);
    };
  n(he, (e) => {
    a(P) === null ? e(ge) : a(U).length === 0 ? e(_e, 1) : e(ve, -1);
  }),
    u(q);
  var J = m(q, 2),
    ye = m(s(J), 2),
    be = (e) => {
      T(e, {});
    },
    xe = (e) => {
      var n = se();
      t(e, n);
    },
    Se = (e) => {
      w(e, {
        get items() {
          return a(R);
        },
        emptyMessage: `No learnings yet.`,
      });
    };
  n(ye, (e) => {
    a(N) ? (a(R).length === 0 ? e(xe, 1) : e(Se, -1)) : e(be);
  }),
    u(J);
  var Y = m(J, 2),
    Ce = m(s(Y), 2),
    we = (e) => {
      T(e, {});
    },
    Te = (e) => {
      var n = E();
      t(e, n);
    },
    Ee = (e) => {
      w(e, {
        get items() {
          return a(z);
        },
        emptyMessage: `No recent videos.`,
      });
    };
  n(Ce, (e) => {
    a(N) ? (a(z).length === 0 ? e(Te, 1) : e(Ee, -1)) : e(we);
  }),
    u(Y);
  var X = m(Y, 2),
    De = m(s(X), 2),
    Z = (e) => {
      T(e, { size: 20 });
    },
    Oe = (e) => {
      var n = D();
      t(e, n);
    },
    ke = (e) => {
      var n = k();
      l(
        n,
        21,
        () => a(B),
        (e) => e.name,
        (e, n) => {
          var r = O(),
            i = s(r);
          ne(i, {
            get name() {
              return a(n).name;
            },
            get fullName() {
              return a(n).fullName;
            },
          });
          var o = m(i, 2),
            c = p(o, !0);
          u(r), f(() => _(c, a(n).count)), t(e, r);
        },
      ),
        u(n),
        t(e, n);
    };
  n(De, (e) => {
    a(P) === null ? e(Z) : a(B).length === 0 ? e(Oe, 1) : e(ke, -1);
  }),
    u(X);
  var Q = m(X, 2),
    Ae = m(s(Q), 2),
    je = (e) => {
      T(e, { size: 20 });
    },
    Me = (e) => {
      var n = A();
      t(e, n);
    },
    Ne = (e) => {
      var n = j();
      l(
        n,
        21,
        () => a(V),
        (e) => e.name,
        (e, t) => {
          te(e, {
            get tag() {
              return a(t).name;
            },
          });
        },
      ),
        u(n),
        t(e, n);
    };
  n(Ae, (e) => {
    a(P) === null ? e(je) : a(V).length === 0 ? e(Me, 1) : e(Ne, -1);
  }),
    u(Q);
  var $ = m(Q, 2),
    Pe = m(s($), 2),
    Fe = (e) => {
      T(e, { size: 20 });
    },
    Ie = (e) => {
      var n = ce();
      t(e, n);
    },
    Le = (e) => {
      var r = fe();
      l(
        r,
        21,
        () => a(H),
        (e) => e.name + e.videoId,
        (e, r) => {
          var i = de(),
            o = s(i),
            c = s(o),
            l = (e) => {
              var n = le(),
                i = p(n, !0);
              f(() => {
                d(n, `href`, a(r).url), _(i, a(r).name);
              }),
                t(e, n);
            },
            h = (e) => {
              var n = ue(),
                i = p(n, !0);
              f(() => _(i, a(r).name)), t(e, n);
            };
          n(c, (e) => {
            a(r).url ? e(l) : e(h, -1);
          });
          var g = m(c, 2),
            v = p(g, !0);
          u(o);
          var y = m(o, 2),
            b = s(y);
          re(b, {
            get score() {
              return a(r).verification;
            },
            size: `badge`,
          });
          var x = m(b, 2),
            S = p(x, !0);
          u(y),
            u(i),
            f(
              (e, t) => {
                _(v, a(r).type), d(x, `href`, e), _(S, t);
              },
              [
                () => `/video/` + encodeURIComponent(a(r).videoId),
                () => (a(r).videoTitle.length > 48 ? a(r).videoTitle.slice(0, 48) + `…` : a(r).videoTitle),
              ],
            ),
            t(e, i);
        },
      ),
        u(r),
        t(e, r);
    };
  n(Pe, (e) => {
    a(I).length === 0 && a(P) !== null ? e(Fe) : a(H).length === 0 ? e(Ie, 1) : e(Le, -1);
  }),
    u($),
    t(i, W),
    r();
}
export { M as component };
