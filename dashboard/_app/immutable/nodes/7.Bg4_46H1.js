import {
  A as e,
  At as t,
  Et as n,
  H as r,
  N as i,
  Q as a,
  Tt as o,
  W as s,
  at as c,
  et as l,
  ft as u,
  ht as d,
  k as f,
  m as p,
  mt as m,
  nt as h,
  rt as g,
  tt as _,
  w as v,
  wt as y,
  z as b,
} from "../chunks/BKwz_nvs.js";
import "../chunks/rK8GScyv.js";
import { t as x } from "../chunks/B7cbjud-.js";
import { a as S, n as C, o as w, s as T, t as E } from "../chunks/Cp8cBDAh.js";
import { t as D } from "../chunks/DcsRuWEA.js";
import { t as O } from "../chunks/D-hO4Nhs.js";
import { t as k } from "../chunks/BfrR8zlL.js";
var A = (e) => e.exploratory ?? e.basedOn.length < 2,
  j = s(`<p class="count svelte-1l0ru94"> <a class="review-link svelte-1l0ru94">Review these →</a></p>`),
  M = s(`<span class="exploratory-badge svelte-1l0ru94">Exploratory — one learning</span>`),
  N = s(`<span class="hunch-tag svelte-1l0ru94">hunch</span>`),
  P = s(`<a class="based-link svelte-1l0ru94"> </a> `, 1),
  F = s(`<p class="based-on svelte-1l0ru94">Based on: <!></p>`),
  I = s(
    `<li class="action svelte-1l0ru94"><p class="action-head svelte-1l0ru94"> <!></p> <p class="action-detail svelte-1l0ru94"> </p> <!></li>`,
  ),
  ee = s(
    `<section class="actions svelte-1l0ru94"><div class="actions-head svelte-1l0ru94"><h2 class="actions-title svelte-1l0ru94">Actions to try</h2> <!></div> <ol class="action-list svelte-1l0ru94"></ol></section>`,
  ),
  L = s(`<h2 class="learnings-title svelte-1l0ru94">Learnings</h2> <!>`, 1),
  R = s(
    `<div class="project-page svelte-1l0ru94"><!> <header class="page-header svelte-1l0ru94"><h1 class="project-heading svelte-1l0ru94"><span class="arrow svelte-1l0ru94" aria-hidden="true">→</span> </h1> <!></header> <!> <!></div>`,
  );
function z(s, z) {
  n(z, !0);
  let B = y(() => decodeURIComponent(x.params.name ?? ``));
  d(() => {
    T();
  });
  let V = y(S),
    H = y(w),
    U = y(() => c(V).filter((e) => (e.appliesTo ?? []).some((e) => e.toLowerCase() === c(B).toLowerCase()))),
    W = y(() => Object.entries(E()).find(([e]) => e.toLowerCase() === c(B).toLowerCase())?.[1] ?? null),
    G = y(() => (c(W) ? (c(W).sourceCount ?? new Set(c(W).actions.flatMap((e) => e.basedOn)).size) : 0)),
    K = y(() => c(G) <= 1),
    q = y(() => (e) => C(e)?.title ?? e),
    J = y(() => [{ label: `Home`, href: `/` }, { label: `→ ${c(B)}` }]);
  var Y = R();
  v(`1l0ru94`, (e) => {
    u(() => {
      a.title = `${c(B) ?? ``} — Dopamine`;
    });
  });
  var X = l(Y);
  O(X, {
    get items() {
      return c(J);
    },
  });
  var Z = g(X, 2),
    Q = l(Z),
    te = g(l(Q));
  t(Q);
  var ne = g(Q, 2),
    re = (e) => {
      var n = j(),
        i = l(n),
        a = g(i);
      t(n),
        m(
          (e) => {
            b(i, `${c(U).length ?? ``} ${c(U).length === 1 ? `learning` : `learnings`} `), p(a, `href`, e);
          },
          [() => `/review?project=` + encodeURIComponent(c(B))],
        ),
        r(e, n);
    };
  i(ne, (e) => {
    c(H) && e(re);
  }),
    t(Z);
  var $ = g(Z, 2),
    ie = (n) => {
      var a = ee(),
        o = l(a),
        s = g(l(o), 2),
        u = (e) => {
          var t = M();
          r(e, t);
        };
      i(s, (e) => {
        c(K) && e(u);
      }),
        t(o);
      var d = g(o, 2);
      f(
        d,
        21,
        () => c(W).actions,
        e,
        (n, a) => {
          var o = I(),
            s = l(o),
            u = l(s),
            d = g(u),
            v = (e) => {
              var t = N();
              r(e, t);
            },
            x = y(() => !c(K) && A(c(a)));
          i(d, (e) => {
            c(x) && e(v);
          }),
            t(s);
          var S = g(s, 2),
            C = h(S, !0),
            w = g(S, 2),
            T = (n) => {
              var i = F(),
                o = g(l(i));
              f(
                o,
                17,
                () => c(a).basedOn,
                e,
                (e, t, n) => {
                  var i = P(),
                    o = _(i),
                    s = h(o, !0),
                    l = g(o, 1, !0);
                  m(
                    (e, t) => {
                      p(o, `href`, e), b(s, t), b(l, n < c(a).basedOn.length - 1 ? `, ` : ``);
                    },
                    [() => `/video/` + encodeURIComponent(c(t)), () => c(q)(c(t))],
                  ),
                    r(e, i);
                },
              ),
                t(i),
                r(n, i);
            };
          i(w, (e) => {
            c(a).basedOn.length && e(T);
          }),
            t(o),
            m(() => {
              b(u, `${c(a).title ?? ``} `), b(C, c(a).detail);
            }),
            r(n, o);
        },
      ),
        t(d),
        t(a),
        r(n, a);
    };
  i($, (e) => {
    c(H) && c(W) && c(W).actions.length && e(ie);
  });
  var ae = g($, 2),
    oe = (e) => {
      k(e, {});
    },
    se = (e) => {
      var t = L(),
        n = g(_(t), 2);
      {
        let e = y(() => `No learnings mapped to ${c(B)}.`);
        D(n, {
          get items() {
            return c(U);
          },
          get emptyMessage() {
            return c(e);
          },
        });
      }
      r(e, t);
    };
  i(ae, (e) => {
    c(H) ? e(se, -1) : e(oe);
  }),
    t(Y),
    m(() => b(te, ` ${c(B) ?? ``}`)),
    r(s, Y),
    o();
}
export { z as component };
