import "../chunks/kArhq8yi.js";
import {
  $ as e,
  A as t,
  B as n,
  E as r,
  I as i,
  J as a,
  L as o,
  N as s,
  Y as c,
  at as l,
  b as u,
  ct as d,
  ft as f,
  h as p,
  j as m,
  k as h,
  lt as g,
  nt as _,
  o as v,
  ot as ee,
  rt as y,
  s as b,
  ut as x,
  y as S,
} from "../chunks/CEmUP5mX.js";
import { t as C } from "../chunks/CTsjDlw0.js";
import { a as w, o as T } from "../chunks/C6ajxBjT.js";
import { i as E, r as D } from "../chunks/0vcjkheO.js";
import { t as O } from "../chunks/CHYIwBtu.js";
import { t as te } from "../chunks/msg6DXri.js";
import { t as k } from "../chunks/CoKja0Ud.js";
var A = s(`<span class="cat-count svelte-jw8jye"> </span>`),
  j = s(`<button> <span class="subcat-count svelte-jw8jye"> </span></button>`),
  M = s(
    `<div class="subcat-row svelte-jw8jye" role="group" aria-label="Filter by subcategory"><button>All</button> <!></div>`,
  ),
  N = s(
    `<div class="page svelte-jw8jye"><!> <header class="cat-header svelte-jw8jye"><div class="cat-badge svelte-jw8jye"><span class="cat-name svelte-jw8jye"> </span> <!></div></header> <!> <!></div>`,
  );
function P(i, s) {
  x(s, !0);
  let P = () => b(C, `$page`, F),
    [F, I] = v(),
    L = d(() => decodeURIComponent(P().params.cat ?? ``)),
    R = d(() => w().filter((e) => e.category === n(L))),
    z = d(() =>
      [
        ...new Set(
          n(R)
            .map((e) => e.subcategory)
            .filter(Boolean),
        ),
      ].sort(),
    ),
    B = ee(null);
  c(() => {
    n(L), l(B, null);
  });
  let V = d(() => (n(B) ? n(R).filter((e) => e.subcategory === n(B)) : n(R))),
    H = d(T),
    U = d(() => E(n(L))),
    W = d(() => D(n(L))),
    G = d(() => [{ label: `Home`, href: `/` }, { label: n(L) }]);
  function K(e) {
    l(B, n(B) === e ? null : e, !0);
  }
  var q = N(),
    J = e(q);
  te(J, {
    get items() {
      return n(G);
    },
  });
  var Y = y(J, 2),
    X = e(Y),
    Z = e(X),
    Q = _(Z, !0),
    ne = y(Z, 2),
    re = (e) => {
      var r = A(),
        i = _(r);
      a(() => t(i, `${n(R).length ?? ``} video${n(R).length === 1 ? `` : `s`}`)), m(e, r);
    };
  h(ne, (e) => {
    n(H) && e(re);
  }),
    f(X),
    f(Y);
  var $ = y(Y, 2),
    ie = (i) => {
      var s = M(),
        c = e(s);
      let d;
      var h = y(c, 2);
      r(
        h,
        16,
        () => n(z),
        (e) => e,
        (r, i) => {
          var s = j();
          let c;
          var l = e(s),
            d = y(l),
            h = _(d, !0);
          f(s),
            a(
              (e) => {
                (c = u(s, 1, `subcat-chip svelte-jw8jye`, null, c, { active: n(B) === i })),
                  p(s, `aria-pressed`, n(B) === i),
                  t(l, `${i ?? ``} `),
                  t(h, e);
              },
              [() => n(R).filter((e) => e.subcategory === i).length],
            ),
            o(`click`, s, () => K(i)),
            m(r, s);
        },
      ),
        f(s),
        a(() => {
          (d = u(c, 1, `subcat-chip svelte-jw8jye`, null, d, { active: n(B) === null })),
            p(c, `aria-pressed`, n(B) === null);
        }),
        o(`click`, c, () => {
          l(B, null);
        }),
        m(i, s);
    };
  h($, (e) => {
    n(z).length > 1 && e(ie);
  });
  var ae = y($, 2),
    oe = (e) => {
      k(e, { size: 40 });
    },
    se = (e) => {
      {
        let t = d(() => (n(B) ? `No videos in "${n(B)}" for this category.` : `No videos found in "${n(L)}".`));
        O(e, {
          get items() {
            return n(V);
          },
          get emptyMessage() {
            return n(t);
          },
        });
      }
    };
  h(ae, (e) => {
    n(H) ? e(se, -1) : e(oe);
  }),
    f(q),
    a(() => {
      S(Y, `--cat-color:${n(U) ?? ``};--cat-bg:${n(W) ?? ``}`), t(Q, n(L));
    }),
    m(i, q),
    g(),
    I();
}
i([`click`]);
export { P as component };
