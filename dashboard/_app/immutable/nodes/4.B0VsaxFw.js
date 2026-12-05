import {
  Et as e,
  H as t,
  N as n,
  Q as r,
  Tt as i,
  W as a,
  at as o,
  et as s,
  ft as c,
  kt as l,
  mt as u,
  nt as d,
  rt as f,
  w as p,
  wt as m,
  z as h,
} from "../chunks/D8rp-yav.js";
import "../chunks/DgKB3CG3.js";
import { t as g } from "../chunks/DAy10oIx.js";
import { a as _, o as v } from "../chunks/D0gNssjx.js";
import { u as y } from "../chunks/DjyBsSpb.js";
import { t as b } from "../chunks/B8drAlxH.js";
import { t as x } from "../chunks/CLSCZiiY.js";
import { t as S } from "../chunks/D6bBbTVC.js";
import { t as C } from "../chunks/CWKuQVmE.js";
import { t as w } from "../chunks/BJoQ5MC8.js";
var T = a(`<p class="full-name svelte-o5l84x"> </p>`),
  E = a(
    `<dl class="stats svelte-o5l84x"><div class="stat svelte-o5l84x"><dt class="stat-label svelte-o5l84x">Videos</dt> <dd class="stat-value svelte-o5l84x"> </dd></div> <div class="stat svelte-o5l84x"><dt class="stat-label svelte-o5l84x">Total likes</dt> <dd class="stat-value svelte-o5l84x"> </dd></div></dl>`,
  ),
  D = a(
    `<div class="creator-page svelte-o5l84x"><!> <header class="page-header svelte-o5l84x"><div class="identity svelte-o5l84x"><!> <div class="identity-text svelte-o5l84x"><h1 class="handle svelte-o5l84x"><span class="at svelte-o5l84x" aria-hidden="true">@</span> </h1> <!></div></div> <!></header> <!></div>`,
  );
function O(a, O) {
  e(O, !0);
  let k = m(() => g.params.name ?? ``),
    A = m(_),
    j = m(v),
    M = m(() => o(A).filter((e) => e.username === o(k))),
    N = m(() => o(M)[0]?.fullName ?? ``),
    P = m(() => o(M).length),
    F = m(() => o(M).reduce((e, t) => e + (t.likes ?? 0), 0)),
    I = m(() => [{ label: `Home`, href: `/` }, { label: `@${o(k)}` }]);
  var L = D();
  p(`o5l84x`, (e) => {
    c(() => {
      r.title = `@${o(k) ?? ``} — Dopamine`;
    });
  });
  var R = s(L);
  x(R, {
    get items() {
      return o(I);
    },
  });
  var z = f(R, 2),
    B = s(z),
    V = s(B);
  {
    let e = m(() => o(N) || o(k)),
      t = m(() => o(N) || o(k));
    w(V, {
      get alt() {
        return o(e);
      },
      get name() {
        return o(t);
      },
      size: `large`,
    });
  }
  var H = f(V, 2),
    U = s(H),
    W = f(s(U), 1, !0);
  l(U);
  var G = f(U, 2),
    K = (e) => {
      var n = T(),
        r = d(n, !0);
      u(() => h(r, o(N))), t(e, n);
    };
  n(G, (e) => {
    o(N) && e(K);
  }),
    l(H),
    l(B);
  var q = f(B, 2),
    J = (e) => {
      var n = E(),
        r = s(n),
        i = f(s(r), 2),
        a = d(i, !0);
      l(r);
      var c = f(r, 2),
        p = f(s(c), 2),
        m = d(p, !0);
      l(c),
        l(n),
        u(
          (e, t) => {
            h(a, e), h(m, t);
          },
          [() => y(o(P)), () => y(o(F))],
        ),
        t(e, n);
    };
  n(q, (e) => {
    o(j) && o(P) > 0 && e(J);
  }),
    l(z);
  var Y = f(z, 2),
    X = (e) => {
      S(e, {});
    },
    Z = (e) => {
      {
        let t = m(() => `No videos found for @${o(k)}.`);
        C(e, {
          get message() {
            return o(t);
          },
        });
      }
    },
    Q = (e) => {
      {
        let t = m(() => `No videos found for @${o(k)}.`);
        b(e, {
          get items() {
            return o(M);
          },
          get emptyMessage() {
            return o(t);
          },
        });
      }
    };
  n(Y, (e) => {
    o(j) ? (o(M).length === 0 ? e(Z, 1) : e(Q, -1)) : e(X);
  }),
    l(L),
    u(() => h(W, o(k))),
    t(a, L),
    i();
}
export { O as component };
