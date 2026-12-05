import {
  Et as e,
  H as t,
  J as n,
  N as r,
  Tt as i,
  W as a,
  Y as o,
  at as s,
  b as c,
  bt as l,
  et as u,
  ht as d,
  k as f,
  kt as p,
  m,
  mt as h,
  nt as g,
  rt as _,
  vt as v,
  wt as y,
  x as b,
  z as x,
} from "../chunks/D8rp-yav.js";
import "../chunks/DgKB3CG3.js";
import { t as S } from "../chunks/DAy10oIx.js";
import { a as C, o as w } from "../chunks/D0gNssjx.js";
import { o as T, s as E } from "../chunks/DjyBsSpb.js";
import { t as D } from "../chunks/B8drAlxH.js";
import { t as O } from "../chunks/CLSCZiiY.js";
import { t as k } from "../chunks/D6bBbTVC.js";
var A = a(`<span class="cat-count svelte-jw8jye"> </span>`),
  j = a(`<button> <span class="subcat-count svelte-jw8jye"> </span></button>`),
  M = a(
    `<div class="subcat-row svelte-jw8jye" role="group" aria-label="Filter by subcategory"><button>All</button> <!></div>`,
  ),
  N = a(
    `<div class="page svelte-jw8jye"><!> <header class="cat-header svelte-jw8jye"><div class="cat-badge svelte-jw8jye"><span class="cat-name svelte-jw8jye"> </span> <!></div></header> <!> <!></div>`,
  );
function P(n, a) {
  e(a, !0);
  let P = y(() => decodeURIComponent(S.params.cat ?? ``)),
    F = y(() => C().filter((e) => e.category === s(P))),
    I = y(() =>
      [
        ...new Set(
          s(F)
            .map((e) => e.subcategory)
            .filter(Boolean),
        ),
      ].sort(),
    ),
    L = l(null);
  d(() => {
    s(P), v(L, null);
  });
  let R = y(() => (s(L) ? s(F).filter((e) => e.subcategory === s(L)) : s(F))),
    z = y(w),
    B = y(() => E(s(P))),
    V = y(() => T(s(P))),
    H = y(() => [{ label: `Home`, href: `/` }, { label: s(P) }]);
  function U(e) {
    v(L, s(L) === e ? null : e, !0);
  }
  var W = N(),
    G = u(W);
  O(G, {
    get items() {
      return s(H);
    },
  });
  var K = _(G, 2),
    q = u(K),
    J = u(q),
    Y = g(J, !0),
    X = _(J, 2),
    Z = (e) => {
      var n = A(),
        r = g(n);
      h(() => x(r, `${s(F).length ?? ``} video${s(F).length === 1 ? `` : `s`}`)), t(e, n);
    };
  r(X, (e) => {
    s(z) && e(Z);
  }),
    p(q),
    p(K);
  var Q = _(K, 2),
    $ = (e) => {
      var n = M(),
        r = u(n);
      let i;
      var a = _(r, 2);
      f(
        a,
        16,
        () => s(I),
        (e) => e,
        (e, n) => {
          var r = j();
          let i;
          var a = u(r),
            c = _(a),
            l = g(c, !0);
          p(r),
            h(
              (e) => {
                (i = b(r, 1, `subcat-chip svelte-jw8jye`, null, i, { active: s(L) === n })),
                  m(r, `aria-pressed`, s(L) === n),
                  x(a, `${n ?? ``} `),
                  x(l, e);
              },
              [() => s(F).filter((e) => e.subcategory === n).length],
            ),
            o(`click`, r, () => U(n)),
            t(e, r);
        },
      ),
        p(n),
        h(() => {
          (i = b(r, 1, `subcat-chip svelte-jw8jye`, null, i, { active: s(L) === null })),
            m(r, `aria-pressed`, s(L) === null);
        }),
        o(`click`, r, () => {
          v(L, null);
        }),
        t(e, n);
    };
  r(Q, (e) => {
    s(I).length > 1 && e($);
  });
  var ee = _(Q, 2),
    te = (e) => {
      k(e, { size: 40 });
    },
    ne = (e) => {
      {
        let t = y(() => (s(L) ? `No videos in "${s(L)}" for this category.` : `No videos found in "${s(P)}".`));
        D(e, {
          get items() {
            return s(R);
          },
          get emptyMessage() {
            return s(t);
          },
        });
      }
    };
  r(ee, (e) => {
    s(z) ? e(ne, -1) : e(te);
  }),
    p(W),
    h(() => {
      c(K, `--cat-color:${s(B) ?? ``};--cat-bg:${s(V) ?? ``}`), x(Y, s(P));
    }),
    t(n, W),
    i();
}
n([`click`]);
export { P as component };
