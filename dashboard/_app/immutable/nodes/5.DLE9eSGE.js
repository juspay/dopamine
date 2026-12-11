import {
  At as e,
  Et as t,
  H as n,
  N as r,
  Q as i,
  Tt as a,
  W as o,
  at as s,
  bt as c,
  et as l,
  ht as u,
  k as d,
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
} from "../chunks/BKwz_nvs.js";
import { l as S, r as C } from "../chunks/Cp8cBDAh.js";
import { t as w } from "../chunks/D-hO4Nhs.js";
import { t as T } from "../chunks/DkpxtNth.js";
import { t as E } from "../chunks/BfrR8zlL.js";
import { t as D } from "../chunks/B3rtfuVJ.js";
import { t as O } from "../chunks/DpFiT07t.js";
var k = o(`<span class="count svelte-3fpyji"> </span>`),
  A = o(`<span class="full svelte-3fpyji"> </span>`),
  j = o(
    `<a class="creator-card svelte-3fpyji"><!> <span class="info svelte-3fpyji"><span class="name svelte-3fpyji"> </span> <!></span> <span class="count-badge svelte-3fpyji"> </span></a>`,
  ),
  M = o(`<div class="grid svelte-3fpyji"></div>`),
  N = o(
    `<!> <header class="head svelte-3fpyji"><h1 class="title svelte-3fpyji">Creators</h1> <!></header> <div class="search svelte-3fpyji"><!></div> <!>`,
    1,
  );
function P(o, P) {
  t(P, !0),
    u(() => {
      S();
    });
  let F = b(C),
    I = b(() => s(F)?.creators ?? []),
    L = c(``),
    R = b(() =>
      s(L).trim()
        ? s(I).filter(
            (e) =>
              e.name.toLowerCase().includes(s(L).toLowerCase()) ||
              (e.fullName ?? ``).toLowerCase().includes(s(L).toLowerCase()),
          )
        : s(I),
    );
  var z = N();
  y(`3fpyji`, (e) => {
    h(() => {
      i.title = `Creators — Dopamine`;
    });
  });
  var B = _(z);
  w(B, { items: [{ label: `Home`, href: `/` }, { label: `Creators` }] });
  var V = g(B, 2),
    H = g(l(V), 2),
    U = (e) => {
      var t = k(),
        r = m(t, !0);
      p(() => x(r, s(I).length)), n(e, t);
    };
  r(H, (e) => {
    s(F) && e(U);
  }),
    e(V);
  var W = g(V, 2),
    G = l(W);
  O(G, {
    get value() {
      return s(L);
    },
    placeholder: `Search creators…`,
    addFocusColor: !0,
    autoComplete: `off`,
    oninput: (e) => {
      v(L, e, !0);
    },
    classes: `creators-search-input`,
  }),
    e(W);
  var K = g(W, 2),
    q = (e) => {
      E(e, {});
    },
    J = (e) => {
      {
        let t = b(() => (s(L) ? `No creators match “${s(L)}”.` : `No creators yet.`));
        T(e, {
          get message() {
            return s(t);
          },
        });
      }
    },
    Y = (t) => {
      var i = M();
      d(
        i,
        21,
        () => s(R),
        (e) => e.name,
        (t, i) => {
          var a = j(),
            o = l(a);
          D(o, {
            get name() {
              return s(i).name;
            },
            get alt() {
              return s(i).name;
            },
            size: `medium`,
          });
          var c = g(o, 2),
            u = l(c),
            d = m(u),
            h = g(u, 2),
            _ = (e) => {
              var t = A(),
                r = m(t, !0);
              p(() => x(r, s(i).fullName)), n(e, t);
            };
          r(h, (e) => {
            s(i).fullName && e(_);
          }),
            e(c);
          var v = g(c, 2),
            y = m(v, !0);
          e(a),
            p(
              (e) => {
                f(a, `href`, e), x(d, `@${s(i).name ?? ``}`), x(y, s(i).count);
              },
              [() => `/creator/` + encodeURIComponent(s(i).name)],
            ),
            n(t, a);
        },
      ),
        e(i),
        n(t, i);
    };
  r(K, (e) => {
    s(F) === null ? e(q) : s(R).length === 0 ? e(J, 1) : e(Y, -1);
  }),
    n(o, z),
    a();
}
export { P as component };
