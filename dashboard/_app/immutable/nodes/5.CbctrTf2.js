import {
  Et as e,
  H as t,
  N as n,
  Q as r,
  Tt as i,
  W as a,
  at as o,
  bt as s,
  et as c,
  ht as l,
  k as u,
  kt as d,
  m as f,
  mt as p,
  nt as m,
  pt as h,
  rt as g,
  tt as _,
  vt as v,
  w as y,
  wt as b,
  z as x,
} from "../chunks/D8rp-yav.js";
import { l as S, r as C } from "../chunks/D0gNssjx.js";
import { t as w } from "../chunks/CLSCZiiY.js";
import { t as T } from "../chunks/CWKuQVmE.js";
import { t as E } from "../chunks/D6bBbTVC.js";
import { t as D } from "../chunks/BJoQ5MC8.js";
import { t as O } from "../chunks/BuRKTjQB.js";
var k = a(`<span class="count svelte-3fpyji"> </span>`),
  A = a(`<span class="full svelte-3fpyji"> </span>`),
  j = a(
    `<a class="creator-card svelte-3fpyji"><!> <span class="info svelte-3fpyji"><span class="name svelte-3fpyji"> </span> <!></span> <span class="count-badge svelte-3fpyji"> </span></a>`,
  ),
  M = a(`<div class="grid svelte-3fpyji"></div>`),
  N = a(
    `<!> <header class="head svelte-3fpyji"><h1 class="title svelte-3fpyji">Creators</h1> <!></header> <div class="search svelte-3fpyji"><!></div> <!>`,
    1,
  );
function P(a, P) {
  e(P, !0),
    l(() => {
      S();
    });
  let F = b(C),
    I = b(() => o(F)?.creators ?? []),
    L = s(``),
    R = b(() =>
      o(L).trim()
        ? o(I).filter(
            (e) =>
              e.name.toLowerCase().includes(o(L).toLowerCase()) ||
              (e.fullName ?? ``).toLowerCase().includes(o(L).toLowerCase()),
          )
        : o(I),
    );
  var z = N();
  y(`3fpyji`, (e) => {
    h(() => {
      r.title = `Creators — Dopamine`;
    });
  });
  var B = _(z);
  w(B, { items: [{ label: `Home`, href: `/` }, { label: `Creators` }] });
  var V = g(B, 2),
    H = g(c(V), 2),
    U = (e) => {
      var n = k(),
        r = m(n, !0);
      p(() => x(r, o(I).length)), t(e, n);
    };
  n(H, (e) => {
    o(F) && e(U);
  }),
    d(V);
  var W = g(V, 2),
    G = c(W);
  O(G, {
    get value() {
      return o(L);
    },
    placeholder: `Search creators…`,
    addFocusColor: !0,
    autoComplete: `off`,
    oninput: (e) => {
      v(L, e, !0);
    },
    classes: `creators-search-input`,
  }),
    d(W);
  var K = g(W, 2),
    q = (e) => {
      E(e, {});
    },
    J = (e) => {
      {
        let t = b(() => (o(L) ? `No creators match “${o(L)}”.` : `No creators yet.`));
        T(e, {
          get message() {
            return o(t);
          },
        });
      }
    },
    Y = (e) => {
      var r = M();
      u(
        r,
        21,
        () => o(R),
        (e) => e.name,
        (e, r) => {
          var i = j(),
            a = c(i);
          D(a, {
            get name() {
              return o(r).name;
            },
            get alt() {
              return o(r).name;
            },
            size: `medium`,
          });
          var s = g(a, 2),
            l = c(s),
            u = m(l),
            h = g(l, 2),
            _ = (e) => {
              var n = A(),
                i = m(n, !0);
              p(() => x(i, o(r).fullName)), t(e, n);
            };
          n(h, (e) => {
            o(r).fullName && e(_);
          }),
            d(s);
          var v = g(s, 2),
            y = m(v, !0);
          d(i),
            p(
              (e) => {
                f(i, `href`, e), x(u, `@${o(r).name ?? ``}`), x(y, o(r).count);
              },
              [() => `/creator/` + encodeURIComponent(o(r).name)],
            ),
            t(e, i);
        },
      ),
        d(r),
        t(e, r);
    };
  n(K, (e) => {
    o(F) === null ? e(q) : o(R).length === 0 ? e(J, 1) : e(Y, -1);
  }),
    t(a, z),
    i();
}
export { P as component };
