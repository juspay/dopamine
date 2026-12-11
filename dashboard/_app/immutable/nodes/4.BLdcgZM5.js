import {
  At as e,
  Et as t,
  H as n,
  N as r,
  Q as i,
  Tt as a,
  W as o,
  at as s,
  et as c,
  ft as l,
  mt as u,
  nt as d,
  rt as f,
  w as p,
  wt as m,
  z as h,
} from "../chunks/BKwz_nvs.js";
import "../chunks/rK8GScyv.js";
import { t as g } from "../chunks/B7cbjud-.js";
import { a as _, o as v } from "../chunks/Cp8cBDAh.js";
import { u as y } from "../chunks/DaeDngYe.js";
import { t as b } from "../chunks/DcsRuWEA.js";
import { t as x } from "../chunks/D-hO4Nhs.js";
import { t as S } from "../chunks/BfrR8zlL.js";
import { t as C } from "../chunks/DkpxtNth.js";
import { t as w } from "../chunks/B3rtfuVJ.js";
var T = o(`<p class="full-name svelte-o5l84x"> </p>`),
  E = o(
    `<dl class="stats svelte-o5l84x"><div class="stat svelte-o5l84x"><dt class="stat-label svelte-o5l84x">Videos</dt> <dd class="stat-value svelte-o5l84x"> </dd></div> <div class="stat svelte-o5l84x"><dt class="stat-label svelte-o5l84x">Total likes</dt> <dd class="stat-value svelte-o5l84x"> </dd></div></dl>`,
  ),
  D = o(
    `<div class="creator-page svelte-o5l84x"><!> <header class="page-header svelte-o5l84x"><div class="identity svelte-o5l84x"><!> <div class="identity-text svelte-o5l84x"><h1 class="handle svelte-o5l84x"><span class="at svelte-o5l84x" aria-hidden="true">@</span> </h1> <!></div></div> <!></header> <!></div>`,
  );
function O(o, O) {
  t(O, !0);
  let k = m(() => g.params.name ?? ``),
    A = m(_),
    j = m(v),
    M = m(() => s(A).filter((e) => e.username === s(k))),
    N = m(() => s(M)[0]?.fullName ?? ``),
    P = m(() => s(M).length),
    F = m(() => s(M).reduce((e, t) => e + (t.likes ?? 0), 0)),
    I = m(() => [{ label: `Home`, href: `/` }, { label: `@${s(k)}` }]);
  var L = D();
  p(`o5l84x`, (e) => {
    l(() => {
      i.title = `@${s(k) ?? ``} — Dopamine`;
    });
  });
  var R = c(L);
  x(R, {
    get items() {
      return s(I);
    },
  });
  var z = f(R, 2),
    B = c(z),
    V = c(B);
  {
    let e = m(() => s(N) || s(k)),
      t = m(() => s(N) || s(k));
    w(V, {
      get alt() {
        return s(e);
      },
      get name() {
        return s(t);
      },
      size: `large`,
    });
  }
  var H = f(V, 2),
    U = c(H),
    W = f(c(U), 1, !0);
  e(U);
  var G = f(U, 2),
    K = (e) => {
      var t = T(),
        r = d(t, !0);
      u(() => h(r, s(N))), n(e, t);
    };
  r(G, (e) => {
    s(N) && e(K);
  }),
    e(H),
    e(B);
  var q = f(B, 2),
    J = (t) => {
      var r = E(),
        i = c(r),
        a = f(c(i), 2),
        o = d(a, !0);
      e(i);
      var l = f(i, 2),
        p = f(c(l), 2),
        m = d(p, !0);
      e(l),
        e(r),
        u(
          (e, t) => {
            h(o, e), h(m, t);
          },
          [() => y(s(P)), () => y(s(F))],
        ),
        n(t, r);
    };
  r(q, (e) => {
    s(j) && s(P) > 0 && e(J);
  }),
    e(z);
  var Y = f(z, 2),
    X = (e) => {
      S(e, {});
    },
    Z = (e) => {
      {
        let t = m(() => `No videos found for @${s(k)}.`);
        C(e, {
          get message() {
            return s(t);
          },
        });
      }
    },
    Q = (e) => {
      {
        let t = m(() => `No videos found for @${s(k)}.`);
        b(e, {
          get items() {
            return s(M);
          },
          get emptyMessage() {
            return s(t);
          },
        });
      }
    };
  r(Y, (e) => {
    s(j) ? (s(M).length === 0 ? e(Z, 1) : e(Q, -1)) : e(X);
  }),
    e(L),
    u(() => h(W, s(k))),
    n(o, L),
    a();
}
export { O as component };
