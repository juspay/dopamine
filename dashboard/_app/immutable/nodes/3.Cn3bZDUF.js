import {
  At as e,
  Et as t,
  H as n,
  J as r,
  N as i,
  Tt as a,
  W as o,
  Y as s,
  at as c,
  b as l,
  bt as u,
  et as d,
  ht as f,
  k as p,
  m,
  mt as h,
  nt as g,
  rt as _,
  vt as v,
  wt as y,
  x as b,
  z as x,
} from "../chunks/BKwz_nvs.js";
import "../chunks/rK8GScyv.js";
import { t as S } from "../chunks/B7cbjud-.js";
import { a as C, o as w } from "../chunks/Cp8cBDAh.js";
import { o as T, s as E } from "../chunks/DaeDngYe.js";
import { t as D } from "../chunks/DcsRuWEA.js";
import { t as O } from "../chunks/D-hO4Nhs.js";
import { t as k } from "../chunks/BfrR8zlL.js";
var A = o(`<span class="cat-count svelte-jw8jye"> </span>`),
  j = o(`<button> <span class="subcat-count svelte-jw8jye"> </span></button>`),
  M = o(
    `<div class="subcat-row svelte-jw8jye" role="group" aria-label="Filter by subcategory"><button>All</button> <!></div>`,
  ),
  N = o(
    `<div class="page svelte-jw8jye"><!> <header class="cat-header svelte-jw8jye"><div class="cat-badge svelte-jw8jye"><span class="cat-name svelte-jw8jye"> </span> <!></div></header> <!> <!></div>`,
  );
function P(r, o) {
  t(o, !0);
  let P = y(() => decodeURIComponent(S.params.cat ?? ``)),
    F = y(() => C().filter((e) => e.category === c(P))),
    I = y(() =>
      [
        ...new Set(
          c(F)
            .map((e) => e.subcategory)
            .filter(Boolean),
        ),
      ].sort(),
    ),
    L = u(null);
  f(() => {
    c(P), v(L, null);
  });
  let R = y(() => (c(L) ? c(F).filter((e) => e.subcategory === c(L)) : c(F))),
    z = y(w),
    B = y(() => E(c(P))),
    V = y(() => T(c(P))),
    H = y(() => [{ label: `Home`, href: `/` }, { label: c(P) }]);
  function U(e) {
    v(L, c(L) === e ? null : e, !0);
  }
  var W = N(),
    G = d(W);
  O(G, {
    get items() {
      return c(H);
    },
  });
  var K = _(G, 2),
    q = d(K),
    J = d(q),
    Y = g(J, !0),
    X = _(J, 2),
    Z = (e) => {
      var t = A(),
        r = g(t);
      h(() => x(r, `${c(F).length ?? ``} video${c(F).length === 1 ? `` : `s`}`)), n(e, t);
    };
  i(X, (e) => {
    c(z) && e(Z);
  }),
    e(q),
    e(K);
  var Q = _(K, 2),
    $ = (t) => {
      var r = M(),
        i = d(r);
      let a;
      var o = _(i, 2);
      p(
        o,
        16,
        () => c(I),
        (e) => e,
        (t, r) => {
          var i = j();
          let a;
          var o = d(i),
            l = _(o),
            u = g(l, !0);
          e(i),
            h(
              (e) => {
                (a = b(i, 1, `subcat-chip svelte-jw8jye`, null, a, { active: c(L) === r })),
                  m(i, `aria-pressed`, c(L) === r),
                  x(o, `${r ?? ``} `),
                  x(u, e);
              },
              [() => c(F).filter((e) => e.subcategory === r).length],
            ),
            s(`click`, i, () => U(r)),
            n(t, i);
        },
      ),
        e(r),
        h(() => {
          (a = b(i, 1, `subcat-chip svelte-jw8jye`, null, a, { active: c(L) === null })),
            m(i, `aria-pressed`, c(L) === null);
        }),
        s(`click`, i, () => {
          v(L, null);
        }),
        n(t, r);
    };
  i(Q, (e) => {
    c(I).length > 1 && e($);
  });
  var ee = _(Q, 2),
    te = (e) => {
      k(e, { size: 40 });
    },
    ne = (e) => {
      {
        let t = y(() => (c(L) ? `No videos in "${c(L)}" for this category.` : `No videos found in "${c(P)}".`));
        D(e, {
          get items() {
            return c(R);
          },
          get emptyMessage() {
            return c(t);
          },
        });
      }
    };
  i(ee, (e) => {
    c(z) ? e(ne, -1) : e(te);
  }),
    e(W),
    h(() => {
      l(K, `--cat-color:${c(B) ?? ``};--cat-bg:${c(V) ?? ``}`), x(Y, c(P));
    }),
    n(r, W),
    a();
}
r([`click`]);
export { P as component };
