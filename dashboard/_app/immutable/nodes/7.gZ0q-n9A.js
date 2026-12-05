import {
  A as e,
  Et as t,
  H as n,
  N as r,
  Q as i,
  Tt as a,
  W as o,
  at as s,
  et as c,
  ft as l,
  ht as u,
  k as d,
  kt as f,
  m as p,
  mt as m,
  nt as h,
  rt as g,
  tt as _,
  w as v,
  wt as y,
  z as b,
} from "../chunks/D8rp-yav.js";
import "../chunks/DgKB3CG3.js";
import { t as x } from "../chunks/DAy10oIx.js";
import { a as S, n as C, o as w, s as T, t as E } from "../chunks/D0gNssjx.js";
import { t as D } from "../chunks/B8drAlxH.js";
import { t as O } from "../chunks/CLSCZiiY.js";
import { t as k } from "../chunks/D6bBbTVC.js";
var A = (e) => e.exploratory ?? e.basedOn.length < 2,
  j = o(`<p class="count svelte-1l0ru94"> <a class="review-link svelte-1l0ru94">Review these →</a></p>`),
  M = o(`<span class="exploratory-badge svelte-1l0ru94">Exploratory — one learning</span>`),
  N = o(`<span class="hunch-tag svelte-1l0ru94">hunch</span>`),
  P = o(`<a class="based-link svelte-1l0ru94"> </a> `, 1),
  F = o(`<p class="based-on svelte-1l0ru94">Based on: <!></p>`),
  I = o(
    `<li class="action svelte-1l0ru94"><p class="action-head svelte-1l0ru94"> <!></p> <p class="action-detail svelte-1l0ru94"> </p> <!></li>`,
  ),
  ee = o(
    `<section class="actions svelte-1l0ru94"><div class="actions-head svelte-1l0ru94"><h2 class="actions-title svelte-1l0ru94">Actions to try</h2> <!></div> <ol class="action-list svelte-1l0ru94"></ol></section>`,
  ),
  L = o(`<h2 class="learnings-title svelte-1l0ru94">Learnings</h2> <!>`, 1),
  R = o(
    `<div class="project-page svelte-1l0ru94"><!> <header class="page-header svelte-1l0ru94"><h1 class="project-heading svelte-1l0ru94"><span class="arrow svelte-1l0ru94" aria-hidden="true">→</span> </h1> <!></header> <!> <!></div>`,
  );
function z(o, z) {
  t(z, !0);
  let B = y(() => decodeURIComponent(x.params.name ?? ``));
  u(() => {
    T();
  });
  let V = y(S),
    H = y(w),
    U = y(() => s(V).filter((e) => (e.appliesTo ?? []).some((e) => e.toLowerCase() === s(B).toLowerCase()))),
    W = y(() => Object.entries(E()).find(([e]) => e.toLowerCase() === s(B).toLowerCase())?.[1] ?? null),
    G = y(() => (s(W) ? (s(W).sourceCount ?? new Set(s(W).actions.flatMap((e) => e.basedOn)).size) : 0)),
    K = y(() => s(G) <= 1),
    q = y(() => (e) => C(e)?.title ?? e),
    J = y(() => [{ label: `Home`, href: `/` }, { label: `→ ${s(B)}` }]);
  var Y = R();
  v(`1l0ru94`, (e) => {
    l(() => {
      i.title = `${s(B) ?? ``} — Dopamine`;
    });
  });
  var X = c(Y);
  O(X, {
    get items() {
      return s(J);
    },
  });
  var Z = g(X, 2),
    Q = c(Z),
    te = g(c(Q));
  f(Q);
  var ne = g(Q, 2),
    re = (e) => {
      var t = j(),
        r = c(t),
        i = g(r);
      f(t),
        m(
          (e) => {
            b(r, `${s(U).length ?? ``} ${s(U).length === 1 ? `learning` : `learnings`} `), p(i, `href`, e);
          },
          [() => `/review?project=` + encodeURIComponent(s(B))],
        ),
        n(e, t);
    };
  r(ne, (e) => {
    s(H) && e(re);
  }),
    f(Z);
  var $ = g(Z, 2),
    ie = (t) => {
      var i = ee(),
        a = c(i),
        o = g(c(a), 2),
        l = (e) => {
          var t = M();
          n(e, t);
        };
      r(o, (e) => {
        s(K) && e(l);
      }),
        f(a);
      var u = g(a, 2);
      d(
        u,
        21,
        () => s(W).actions,
        e,
        (t, i) => {
          var a = I(),
            o = c(a),
            l = c(o),
            u = g(l),
            v = (e) => {
              var t = N();
              n(e, t);
            },
            x = y(() => !s(K) && A(s(i)));
          r(u, (e) => {
            s(x) && e(v);
          }),
            f(o);
          var S = g(o, 2),
            C = h(S, !0),
            w = g(S, 2),
            T = (t) => {
              var r = F(),
                a = g(c(r));
              d(
                a,
                17,
                () => s(i).basedOn,
                e,
                (e, t, r) => {
                  var a = P(),
                    o = _(a),
                    c = h(o, !0),
                    l = g(o, 1, !0);
                  m(
                    (e, t) => {
                      p(o, `href`, e), b(c, t), b(l, r < s(i).basedOn.length - 1 ? `, ` : ``);
                    },
                    [() => `/video/` + encodeURIComponent(s(t)), () => s(q)(s(t))],
                  ),
                    n(e, a);
                },
              ),
                f(r),
                n(t, r);
            };
          r(w, (e) => {
            s(i).basedOn.length && e(T);
          }),
            f(a),
            m(() => {
              b(l, `${s(i).title ?? ``} `), b(C, s(i).detail);
            }),
            n(t, a);
        },
      ),
        f(u),
        f(i),
        n(t, i);
    };
  r($, (e) => {
    s(H) && s(W) && s(W).actions.length && e(ie);
  });
  var ae = g($, 2),
    oe = (e) => {
      k(e, {});
    },
    se = (e) => {
      var t = L(),
        r = g(_(t), 2);
      {
        let e = y(() => `No learnings mapped to ${s(B)}.`);
        D(r, {
          get items() {
            return s(U);
          },
          get emptyMessage() {
            return s(e);
          },
        });
      }
      n(e, t);
    };
  r(ae, (e) => {
    s(H) ? e(se, -1) : e(oe);
  }),
    f(Y),
    m(() => b(te, ` ${s(B) ?? ``}`)),
    n(o, Y),
    a();
}
export { z as component };
