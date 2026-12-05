import "../chunks/kArhq8yi.js";
import {
  $ as e,
  A as t,
  B as n,
  E as r,
  J as i,
  N as a,
  S as o,
  Y as s,
  Z as c,
  at as l,
  ct as u,
  et as d,
  ft as f,
  h as p,
  j as m,
  k as h,
  lt as g,
  nt as _,
  ot as v,
  q as y,
  rt as b,
  ut as x,
} from "../chunks/CEmUP5mX.js";
import { l as S, r as C } from "../chunks/C6ajxBjT.js";
import { t as w } from "../chunks/msg6DXri.js";
import { t as T } from "../chunks/BIccyu6W.js";
import { c as E, m as D, t as O } from "../chunks/CoKja0Ud.js";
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
  x(P, !0),
    s(() => {
      S();
    });
  let F = u(C),
    I = u(() => n(F)?.creators ?? []),
    L = v(``),
    R = u(() =>
      n(L).trim()
        ? n(I).filter(
            (e) =>
              e.name.toLowerCase().includes(n(L).toLowerCase()) ||
              (e.fullName ?? ``).toLowerCase().includes(n(L).toLowerCase()),
          )
        : n(I),
    );
  var z = N();
  o(`3fpyji`, (e) => {
    y(() => {
      c.title = `Creators — Dopamine`;
    });
  });
  var B = d(z);
  w(B, { items: [{ label: `Home`, href: `/` }, { label: `Creators` }] });
  var V = b(B, 2),
    H = b(e(V), 2),
    U = (e) => {
      var r = k(),
        a = _(r, !0);
      i(() => t(a, n(I).length)), m(e, r);
    };
  h(H, (e) => {
    n(F) && e(U);
  }),
    f(V);
  var W = b(V, 2),
    G = e(W);
  D(G, {
    get value() {
      return n(L);
    },
    placeholder: `Search creators…`,
    addFocusColor: !0,
    autoComplete: `off`,
    onInput: (e) => {
      l(L, e, !0);
    },
    classes: `creators-search-input`,
  }),
    f(W);
  var K = b(W, 2),
    q = (e) => {
      O(e, {});
    },
    J = (e) => {
      {
        let t = u(() => (n(L) ? `No creators match “${n(L)}”.` : `No creators yet.`));
        T(e, {
          get message() {
            return n(t);
          },
        });
      }
    },
    Y = (a) => {
      var o = M();
      r(
        o,
        21,
        () => n(R),
        (e) => e.name,
        (r, a) => {
          var o = j(),
            s = e(o);
          E(s, {
            get name() {
              return n(a).name;
            },
            get alt() {
              return n(a).name;
            },
            size: `medium`,
          });
          var c = b(s, 2),
            l = e(c),
            u = _(l),
            d = b(l, 2),
            g = (e) => {
              var r = A(),
                o = _(r, !0);
              i(() => t(o, n(a).fullName)), m(e, r);
            };
          h(d, (e) => {
            n(a).fullName && e(g);
          }),
            f(c);
          var v = b(c, 2),
            y = _(v, !0);
          f(o),
            i(
              (e) => {
                p(o, `href`, e), t(u, `@${n(a).name ?? ``}`), t(y, n(a).count);
              },
              [() => `/creator/` + encodeURIComponent(n(a).name)],
            ),
            m(r, o);
        },
      ),
        f(o),
        m(a, o);
    };
  h(K, (e) => {
    n(F) === null ? e(q) : n(R).length === 0 ? e(J, 1) : e(Y, -1);
  }),
    m(a, z),
    g();
}
export { P as component };
