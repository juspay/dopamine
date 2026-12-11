import {
  At as e,
  Et as t,
  H as n,
  N as r,
  Tt as i,
  W as a,
  at as o,
  b as s,
  et as c,
  ht as l,
  k as u,
  m as d,
  mt as f,
  nt as p,
  rt as m,
  tt as h,
  wt as g,
  z as _,
} from "../chunks/BKwz_nvs.js";
import { a as v, d as y, i as b, l as x, o as S, r as C } from "../chunks/Cp8cBDAh.js";
import { t as ee } from "../chunks/CBrfjL3q.js";
import { t as w } from "../chunks/DcsRuWEA.js";
import { n as te, t as ne } from "../chunks/DsmJiE0o.js";
import { t as re } from "../chunks/Bl0eYjtW.js";
import { t as T } from "../chunks/BfrR8zlL.js";
var ie = a(`<p class="empty-hint svelte-1uha8ag">No categories yet.</p>`),
  ae = a(
    `<a class="cat-tile svelte-1uha8ag"><span class="cat-name svelte-1uha8ag"> </span> <span class="cat-count svelte-1uha8ag"> </span></a>`,
  ),
  oe = a(`<div class="cat-grid svelte-1uha8ag"></div>`),
  se = a(`<p class="empty-hint svelte-1uha8ag">No learnings found.</p>`),
  E = a(`<p class="empty-hint svelte-1uha8ag">No videos found.</p>`),
  D = a(`<p class="empty-hint svelte-1uha8ag">No creators yet.</p>`),
  O = a(`<div class="creator-chip svelte-1uha8ag"><!> <span class="creator-count svelte-1uha8ag"> </span></div>`),
  k = a(`<div class="creators-row svelte-1uha8ag"></div>`),
  A = a(`<p class="empty-hint svelte-1uha8ag">No tags yet.</p>`),
  j = a(`<div class="tags-wrap svelte-1uha8ag"></div>`),
  ce = a(`<p class="empty-hint svelte-1uha8ag">No tools indexed yet.</p>`),
  le = a(`<a class="tool-name svelte-1uha8ag" target="_blank" rel="noopener noreferrer"> </a>`),
  ue = a(`<span class="tool-name tool-name--plain svelte-1uha8ag"> </span>`),
  de = a(
    `<div class="tool-row svelte-1uha8ag"><div class="tool-main svelte-1uha8ag"><!> <span class="tool-type svelte-1uha8ag"> </span></div> <div class="tool-meta svelte-1uha8ag"><!> <a class="tool-source svelte-1uha8ag"> </a></div></div>`,
  ),
  fe = a(`<div class="tools-table svelte-1uha8ag"></div>`),
  pe = a(
    `<section class="hero svelte-1uha8ag"><h1 class="hero-title svelte-1uha8ag">Dopamine</h1> <p class="hero-sub svelte-1uha8ag">Discover curated AI & tech content, verified tools, and creator insights.</p> <div class="search-wrap svelte-1uha8ag"><!></div></section> <section class="section svelte-1uha8ag"><div class="section-header svelte-1uha8ag"><h2 class="section-title svelte-1uha8ag">Browse by Category</h2></div> <!></section> <section class="section svelte-1uha8ag"><div class="section-header svelte-1uha8ag"><h2 class="section-title svelte-1uha8ag">Top learnings</h2> <a class="see-all svelte-1uha8ag" href="/videos">See all videos →</a></div> <!></section> <section class="section svelte-1uha8ag"><div class="section-header svelte-1uha8ag"><h2 class="section-title svelte-1uha8ag">Recently added</h2> <a class="see-all svelte-1uha8ag" href="/videos?sort=date-desc">See all videos →</a></div> <!></section> <section class="section svelte-1uha8ag"><div class="section-header svelte-1uha8ag"><h2 class="section-title svelte-1uha8ag">Top Creators</h2> <a class="see-all svelte-1uha8ag" href="/creators">See all →</a></div> <!></section> <section class="section svelte-1uha8ag"><div class="section-header svelte-1uha8ag"><h2 class="section-title svelte-1uha8ag">Trending Tags</h2></div> <!></section> <section class="section svelte-1uha8ag"><div class="section-header svelte-1uha8ag"><h2 class="section-title svelte-1uha8ag">Verified Tools</h2> <a class="see-all svelte-1uha8ag" href="/tools">See all tools →</a></div> <!></section>`,
    1,
  );
function M(a, M) {
  t(M, !0),
    l(() => {
      x(), y();
    });
  let N = g(S),
    P = g(C),
    F = g(v),
    I = g(b),
    L = { featured: 0, standard: 1, thin: 2 },
    R = g(() =>
      [...o(F)]
        .filter((e) => e.tier !== `thin`)
        .sort(
          (e, t) => L[e.tier] - L[t.tier] || t.quality - e.quality || (t.date > e.date ? 1 : t.date < e.date ? -1 : 0),
        )
        .slice(0, 12),
    ),
    z = g(() => [...o(F)].sort((e, t) => (t.date > e.date ? 1 : t.date < e.date ? -1 : 0)).slice(0, 12)),
    B = g(() => (o(P)?.creators ?? []).slice(0, 10)),
    V = g(() => (o(P)?.tags ?? []).slice(0, 20)),
    H = g(() =>
      [...o(I)]
        .sort((e, t) => {
          let n = (e) => (e === `verified_useful` ? 0 : e === `partially_verified` ? 1 : 2);
          return n(e.verification) - n(t.verification);
        })
        .slice(0, 6),
    ),
    U = g(() => o(P)?.categories ?? []);
  var W = pe(),
    G = h(W),
    K = m(c(G), 4),
    me = c(K);
  ee(me, { placeholder: `Search videos, tools, creators…` }), e(K), e(G);
  var q = m(G, 2),
    he = m(c(q), 2),
    ge = (e) => {
      T(e, {});
    },
    _e = (e) => {
      var t = ie();
      n(e, t);
    },
    ve = (t) => {
      var r = oe();
      u(
        r,
        21,
        () => o(U),
        (e) => e.name,
        (t, r) => {
          var i = ae(),
            a = c(i),
            l = p(a, !0),
            u = m(a, 2),
            h = p(u);
          e(i),
            f(
              (e) => {
                d(i, `href`, e),
                  s(i, `color:${o(r).color ?? ``};background:${o(r).bg ?? ``}`),
                  _(l, o(r).name),
                  _(h, `${o(r).count ?? ``} video${o(r).count === 1 ? `` : `s`}`);
              },
              [() => `/category/` + encodeURIComponent(o(r).name)],
            ),
            n(t, i);
        },
      ),
        e(r),
        n(t, r);
    };
  r(he, (e) => {
    o(P) === null ? e(ge) : o(U).length === 0 ? e(_e, 1) : e(ve, -1);
  }),
    e(q);
  var J = m(q, 2),
    ye = m(c(J), 2),
    be = (e) => {
      T(e, {});
    },
    xe = (e) => {
      var t = se();
      n(e, t);
    },
    Se = (e) => {
      w(e, {
        get items() {
          return o(R);
        },
        emptyMessage: `No learnings yet.`,
      });
    };
  r(ye, (e) => {
    o(N) ? (o(R).length === 0 ? e(xe, 1) : e(Se, -1)) : e(be);
  }),
    e(J);
  var Y = m(J, 2),
    Ce = m(c(Y), 2),
    we = (e) => {
      T(e, {});
    },
    Te = (e) => {
      var t = E();
      n(e, t);
    },
    Ee = (e) => {
      w(e, {
        get items() {
          return o(z);
        },
        emptyMessage: `No recent videos.`,
      });
    };
  r(Ce, (e) => {
    o(N) ? (o(z).length === 0 ? e(Te, 1) : e(Ee, -1)) : e(we);
  }),
    e(Y);
  var X = m(Y, 2),
    De = m(c(X), 2),
    Z = (e) => {
      T(e, { size: 20 });
    },
    Oe = (e) => {
      var t = D();
      n(e, t);
    },
    ke = (t) => {
      var r = k();
      u(
        r,
        21,
        () => o(B),
        (e) => e.name,
        (t, r) => {
          var i = O(),
            a = c(i);
          ne(a, {
            get name() {
              return o(r).name;
            },
            get fullName() {
              return o(r).fullName;
            },
          });
          var s = m(a, 2),
            l = p(s, !0);
          e(i), f(() => _(l, o(r).count)), n(t, i);
        },
      ),
        e(r),
        n(t, r);
    };
  r(De, (e) => {
    o(P) === null ? e(Z) : o(B).length === 0 ? e(Oe, 1) : e(ke, -1);
  }),
    e(X);
  var Q = m(X, 2),
    Ae = m(c(Q), 2),
    je = (e) => {
      T(e, { size: 20 });
    },
    Me = (e) => {
      var t = A();
      n(e, t);
    },
    Ne = (t) => {
      var r = j();
      u(
        r,
        21,
        () => o(V),
        (e) => e.name,
        (e, t) => {
          te(e, {
            get tag() {
              return o(t).name;
            },
          });
        },
      ),
        e(r),
        n(t, r);
    };
  r(Ae, (e) => {
    o(P) === null ? e(je) : o(V).length === 0 ? e(Me, 1) : e(Ne, -1);
  }),
    e(Q);
  var $ = m(Q, 2),
    Pe = m(c($), 2),
    Fe = (e) => {
      T(e, { size: 20 });
    },
    Ie = (e) => {
      var t = ce();
      n(e, t);
    },
    Le = (t) => {
      var i = fe();
      u(
        i,
        21,
        () => o(H),
        (e) => e.name + e.videoId,
        (t, i) => {
          var a = de(),
            s = c(a),
            l = c(s),
            u = (e) => {
              var t = le(),
                r = p(t, !0);
              f(() => {
                d(t, `href`, o(i).url), _(r, o(i).name);
              }),
                n(e, t);
            },
            h = (e) => {
              var t = ue(),
                r = p(t, !0);
              f(() => _(r, o(i).name)), n(e, t);
            };
          r(l, (e) => {
            o(i).url ? e(u) : e(h, -1);
          });
          var g = m(l, 2),
            v = p(g, !0);
          e(s);
          var y = m(s, 2),
            b = c(y);
          re(b, {
            get score() {
              return o(i).verification;
            },
            size: `badge`,
          });
          var x = m(b, 2),
            S = p(x, !0);
          e(y),
            e(a),
            f(
              (e, t) => {
                _(v, o(i).type), d(x, `href`, e), _(S, t);
              },
              [
                () => `/video/` + encodeURIComponent(o(i).videoId),
                () => (o(i).videoTitle.length > 48 ? o(i).videoTitle.slice(0, 48) + `…` : o(i).videoTitle),
              ],
            ),
            n(t, a);
        },
      ),
        e(i),
        n(t, i);
    };
  r(Pe, (e) => {
    o(I).length === 0 && o(P) !== null ? e(Fe) : o(H).length === 0 ? e(Ie, 1) : e(Le, -1);
  }),
    e($),
    n(a, W),
    i();
}
export { M as component };
