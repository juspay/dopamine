import "../chunks/kArhq8yi.js";
import {
  $ as e,
  A as t,
  B as n,
  J as r,
  K as i,
  N as a,
  S as o,
  Z as s,
  ct as c,
  ft as l,
  j as u,
  k as d,
  lt as f,
  nt as p,
  o as m,
  rt as h,
  s as g,
  ut as _,
} from "../chunks/CEmUP5mX.js";
import { t as v } from "../chunks/CTsjDlw0.js";
import { a as y, o as b } from "../chunks/C6ajxBjT.js";
import { s as x } from "../chunks/0vcjkheO.js";
import { t as S } from "../chunks/CHYIwBtu.js";
import { t as C } from "../chunks/msg6DXri.js";
import { c as w, t as T } from "../chunks/CoKja0Ud.js";
import { t as E } from "../chunks/BIccyu6W.js";
var D = a(`<p class="full-name svelte-o5l84x"> </p>`),
  O = a(
    `<dl class="stats svelte-o5l84x"><div class="stat svelte-o5l84x"><dt class="stat-label svelte-o5l84x">Videos</dt> <dd class="stat-value svelte-o5l84x"> </dd></div> <div class="stat svelte-o5l84x"><dt class="stat-label svelte-o5l84x">Total likes</dt> <dd class="stat-value svelte-o5l84x"> </dd></div></dl>`,
  ),
  k = a(
    `<div class="creator-page svelte-o5l84x"><!> <header class="page-header svelte-o5l84x"><div class="identity svelte-o5l84x"><!> <div class="identity-text svelte-o5l84x"><h1 class="handle svelte-o5l84x"><span class="at svelte-o5l84x" aria-hidden="true">@</span> </h1> <!></div></div> <!></header> <!></div>`,
  );
function A(a, A) {
  _(A, !0);
  let j = () => g(v, `$page`, M),
    [M, N] = m(),
    P = c(() => j().params.name ?? ``),
    F = c(y),
    I = c(b),
    L = c(() => n(F).filter((e) => e.username === n(P))),
    R = c(() => n(L)[0]?.fullName ?? ``),
    z = c(() => n(L).length),
    B = c(() => n(L).reduce((e, t) => e + (t.likes ?? 0), 0)),
    V = c(() => [{ label: `Home`, href: `/` }, { label: `@${n(P)}` }]);
  var H = k();
  o(`o5l84x`, (e) => {
    i(() => {
      s.title = `@${n(P) ?? ``} — Dopamine`;
    });
  });
  var U = e(H);
  C(U, {
    get items() {
      return n(V);
    },
  });
  var W = h(U, 2),
    G = e(W),
    K = e(G);
  {
    let e = c(() => n(R) || n(P)),
      t = c(() => n(R) || n(P));
    w(K, {
      get alt() {
        return n(e);
      },
      get name() {
        return n(t);
      },
      size: `large`,
    });
  }
  var q = h(K, 2),
    J = e(q),
    Y = h(e(J), 1, !0);
  l(J);
  var X = h(J, 2),
    Z = (e) => {
      var i = D(),
        a = p(i, !0);
      r(() => t(a, n(R))), u(e, i);
    };
  d(X, (e) => {
    n(R) && e(Z);
  }),
    l(q),
    l(G);
  var Q = h(G, 2),
    $ = (i) => {
      var a = O(),
        o = e(a),
        s = h(e(o), 2),
        c = p(s, !0);
      l(o);
      var d = h(o, 2),
        f = h(e(d), 2),
        m = p(f, !0);
      l(d),
        l(a),
        r(
          (e, n) => {
            t(c, e), t(m, n);
          },
          [() => x(n(z)), () => x(n(B))],
        ),
        u(i, a);
    };
  d(Q, (e) => {
    n(I) && n(z) > 0 && e($);
  }),
    l(W);
  var ee = h(W, 2),
    te = (e) => {
      T(e, {});
    },
    ne = (e) => {
      {
        let t = c(() => `No videos found for @${n(P)}.`);
        E(e, {
          get message() {
            return n(t);
          },
        });
      }
    },
    re = (e) => {
      {
        let t = c(() => `No videos found for @${n(P)}.`);
        S(e, {
          get items() {
            return n(L);
          },
          get emptyMessage() {
            return n(t);
          },
        });
      }
    };
  d(ee, (e) => {
    n(I) ? (n(L).length === 0 ? e(ne, 1) : e(re, -1)) : e(te);
  }),
    l(H),
    r(() => t(Y, n(P))),
    u(a, H),
    f(),
    N();
}
export { A as component };
