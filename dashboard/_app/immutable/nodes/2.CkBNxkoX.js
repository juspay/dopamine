import "../chunks/kArhq8yi.js";
import {
  $ as e,
  A as t,
  B as n,
  E as r,
  J as i,
  N as a,
  Y as o,
  ct as s,
  et as c,
  ft as l,
  h as u,
  j as d,
  k as f,
  lt as p,
  nt as m,
  rt as h,
  ut as g,
  y as _,
} from "../chunks/CEmUP5mX.js";
import { a as v, d as y, i as b, l as x, o as S, r as ee } from "../chunks/C6ajxBjT.js";
import { t as C } from "../chunks/Fjle0D7l.js";
import { t as w } from "../chunks/CHYIwBtu.js";
import { n as te, t as ne } from "../chunks/BL7Dt3S9.js";
import { t as re } from "../chunks/BdMPQOve.js";
import { t as T } from "../chunks/CoKja0Ud.js";
var ie = a(`<p class="empty-hint svelte-1uha8ag">No categories yet.</p>`),
  ae = a(
    `<a class="cat-tile svelte-1uha8ag"><span class="cat-name svelte-1uha8ag"> </span> <span class="cat-count svelte-1uha8ag"> </span></a>`,
  ),
  E = a(`<div class="cat-grid svelte-1uha8ag"></div>`),
  D = a(`<p class="empty-hint svelte-1uha8ag">No learnings found.</p>`),
  O = a(`<p class="empty-hint svelte-1uha8ag">No videos found.</p>`),
  k = a(`<p class="empty-hint svelte-1uha8ag">No creators yet.</p>`),
  A = a(`<div class="creator-chip svelte-1uha8ag"><!> <span class="creator-count svelte-1uha8ag"> </span></div>`),
  j = a(`<div class="creators-row svelte-1uha8ag"></div>`),
  M = a(`<p class="empty-hint svelte-1uha8ag">No tags yet.</p>`),
  oe = a(`<div class="tags-wrap svelte-1uha8ag"></div>`),
  se = a(`<p class="empty-hint svelte-1uha8ag">No tools indexed yet.</p>`),
  ce = a(`<a class="tool-name svelte-1uha8ag" target="_blank" rel="noopener noreferrer"> </a>`),
  le = a(`<span class="tool-name tool-name--plain svelte-1uha8ag"> </span>`),
  ue = a(
    `<div class="tool-row svelte-1uha8ag"><div class="tool-main svelte-1uha8ag"><!> <span class="tool-type svelte-1uha8ag"> </span></div> <div class="tool-meta svelte-1uha8ag"><!> <a class="tool-source svelte-1uha8ag"> </a></div></div>`,
  ),
  de = a(`<div class="tools-table svelte-1uha8ag"></div>`),
  fe = a(
    `<section class="hero svelte-1uha8ag"><h1 class="hero-title svelte-1uha8ag">Dopamine</h1> <p class="hero-sub svelte-1uha8ag">Discover curated AI & tech content, verified tools, and creator insights.</p> <div class="search-wrap svelte-1uha8ag"><!></div></section> <section class="section svelte-1uha8ag"><div class="section-header svelte-1uha8ag"><h2 class="section-title svelte-1uha8ag">Browse by Category</h2></div> <!></section> <section class="section svelte-1uha8ag"><div class="section-header svelte-1uha8ag"><h2 class="section-title svelte-1uha8ag">Top learnings</h2> <a class="see-all svelte-1uha8ag" href="/videos">See all videos →</a></div> <!></section> <section class="section svelte-1uha8ag"><div class="section-header svelte-1uha8ag"><h2 class="section-title svelte-1uha8ag">Recently added</h2> <a class="see-all svelte-1uha8ag" href="/videos?sort=date-desc">See all videos →</a></div> <!></section> <section class="section svelte-1uha8ag"><div class="section-header svelte-1uha8ag"><h2 class="section-title svelte-1uha8ag">Top Creators</h2> <a class="see-all svelte-1uha8ag" href="/creators">See all →</a></div> <!></section> <section class="section svelte-1uha8ag"><div class="section-header svelte-1uha8ag"><h2 class="section-title svelte-1uha8ag">Trending Tags</h2></div> <!></section> <section class="section svelte-1uha8ag"><div class="section-header svelte-1uha8ag"><h2 class="section-title svelte-1uha8ag">Verified Tools</h2> <a class="see-all svelte-1uha8ag" href="/tools">See all tools →</a></div> <!></section>`,
    1,
  );
function N(a, N) {
  g(N, !0),
    o(() => {
      x(), y();
    });
  let P = s(S),
    F = s(ee),
    I = s(v),
    L = s(b),
    R = { featured: 0, standard: 1, thin: 2 },
    z = s(() =>
      [...n(I)]
        .filter((e) => e.tier !== `thin`)
        .sort(
          (e, t) => R[e.tier] - R[t.tier] || t.quality - e.quality || (t.date > e.date ? 1 : t.date < e.date ? -1 : 0),
        )
        .slice(0, 12),
    ),
    B = s(() => [...n(I)].sort((e, t) => (t.date > e.date ? 1 : t.date < e.date ? -1 : 0)).slice(0, 12)),
    V = s(() => (n(F)?.creators ?? []).slice(0, 10)),
    H = s(() => (n(F)?.tags ?? []).slice(0, 20)),
    U = s(() =>
      [...n(L)]
        .sort((e, t) => {
          let n = (e) => (e === `verified_useful` ? 0 : e === `partially_verified` ? 1 : 2);
          return n(e.verification) - n(t.verification);
        })
        .slice(0, 6),
    ),
    W = s(() => n(F)?.categories ?? []);
  var G = fe(),
    K = c(G),
    q = h(e(K), 4),
    pe = e(q);
  C(pe, { placeholder: `Search videos, tools, creators…` }), l(q), l(K);
  var J = h(K, 2),
    me = h(e(J), 2),
    he = (e) => {
      T(e, {});
    },
    ge = (e) => {
      var t = ie();
      d(e, t);
    },
    _e = (a) => {
      var o = E();
      r(
        o,
        21,
        () => n(W),
        (e) => e.name,
        (r, a) => {
          var o = ae(),
            s = e(o),
            c = m(s, !0),
            f = h(s, 2),
            p = m(f);
          l(o),
            i(
              (e) => {
                u(o, `href`, e),
                  _(o, `color:${n(a).color ?? ``};background:${n(a).bg ?? ``}`),
                  t(c, n(a).name),
                  t(p, `${n(a).count ?? ``} video${n(a).count === 1 ? `` : `s`}`);
              },
              [() => `/category/` + encodeURIComponent(n(a).name)],
            ),
            d(r, o);
        },
      ),
        l(o),
        d(a, o);
    };
  f(me, (e) => {
    n(F) === null ? e(he) : n(W).length === 0 ? e(ge, 1) : e(_e, -1);
  }),
    l(J);
  var Y = h(J, 2),
    ve = h(e(Y), 2),
    ye = (e) => {
      T(e, {});
    },
    be = (e) => {
      var t = D();
      d(e, t);
    },
    xe = (e) => {
      w(e, {
        get items() {
          return n(z);
        },
        emptyMessage: `No learnings yet.`,
      });
    };
  f(ve, (e) => {
    n(P) ? (n(z).length === 0 ? e(be, 1) : e(xe, -1)) : e(ye);
  }),
    l(Y);
  var X = h(Y, 2),
    Se = h(e(X), 2),
    Ce = (e) => {
      T(e, {});
    },
    we = (e) => {
      var t = O();
      d(e, t);
    },
    Te = (e) => {
      w(e, {
        get items() {
          return n(B);
        },
        emptyMessage: `No recent videos.`,
      });
    };
  f(Se, (e) => {
    n(P) ? (n(B).length === 0 ? e(we, 1) : e(Te, -1)) : e(Ce);
  }),
    l(X);
  var Z = h(X, 2),
    Ee = h(e(Z), 2),
    De = (e) => {
      T(e, { size: 20 });
    },
    Oe = (e) => {
      var t = k();
      d(e, t);
    },
    ke = (a) => {
      var o = j();
      r(
        o,
        21,
        () => n(V),
        (e) => e.name,
        (r, a) => {
          var o = A(),
            s = e(o);
          ne(s, {
            get name() {
              return n(a).name;
            },
            get fullName() {
              return n(a).fullName;
            },
          });
          var c = h(s, 2),
            u = m(c, !0);
          l(o), i(() => t(u, n(a).count)), d(r, o);
        },
      ),
        l(o),
        d(a, o);
    };
  f(Ee, (e) => {
    n(F) === null ? e(De) : n(V).length === 0 ? e(Oe, 1) : e(ke, -1);
  }),
    l(Z);
  var Q = h(Z, 2),
    Ae = h(e(Q), 2),
    je = (e) => {
      T(e, { size: 20 });
    },
    Me = (e) => {
      var t = M();
      d(e, t);
    },
    Ne = (e) => {
      var t = oe();
      r(
        t,
        21,
        () => n(H),
        (e) => e.name,
        (e, t) => {
          te(e, {
            get tag() {
              return n(t).name;
            },
          });
        },
      ),
        l(t),
        d(e, t);
    };
  f(Ae, (e) => {
    n(F) === null ? e(je) : n(H).length === 0 ? e(Me, 1) : e(Ne, -1);
  }),
    l(Q);
  var $ = h(Q, 2),
    Pe = h(e($), 2),
    Fe = (e) => {
      T(e, { size: 20 });
    },
    Ie = (e) => {
      var t = se();
      d(e, t);
    },
    Le = (a) => {
      var o = de();
      r(
        o,
        21,
        () => n(U),
        (e) => e.name + e.videoId,
        (r, a) => {
          var o = ue(),
            s = e(o),
            c = e(s),
            p = (e) => {
              var r = ce(),
                o = m(r, !0);
              i(() => {
                u(r, `href`, n(a).url), t(o, n(a).name);
              }),
                d(e, r);
            },
            g = (e) => {
              var r = le(),
                o = m(r, !0);
              i(() => t(o, n(a).name)), d(e, r);
            };
          f(c, (e) => {
            n(a).url ? e(p) : e(g, -1);
          });
          var _ = h(c, 2),
            v = m(_, !0);
          l(s);
          var y = h(s, 2),
            b = e(y);
          re(b, {
            get score() {
              return n(a).verification;
            },
            size: `badge`,
          });
          var x = h(b, 2),
            S = m(x, !0);
          l(y),
            l(o),
            i(
              (e, r) => {
                t(v, n(a).type), u(x, `href`, e), t(S, r);
              },
              [
                () => `/video/` + encodeURIComponent(n(a).videoId),
                () => (n(a).videoTitle.length > 48 ? n(a).videoTitle.slice(0, 48) + `…` : n(a).videoTitle),
              ],
            ),
            d(r, o);
        },
      ),
        l(o),
        d(a, o);
    };
  f(Pe, (e) => {
    n(L).length === 0 && n(F) !== null ? e(Fe) : n(U).length === 0 ? e(Ie, 1) : e(Le, -1);
  }),
    l($),
    d(a, G),
    p();
}
export { N as component };
