import "../chunks/kArhq8yi.js";
import {
  $ as e,
  A as t,
  B as n,
  D as r,
  E as i,
  J as a,
  K as o,
  N as s,
  S as c,
  Y as l,
  Z as u,
  ct as d,
  et as f,
  ft as p,
  h as m,
  j as h,
  k as g,
  lt as _,
  nt as v,
  o as y,
  rt as b,
  s as x,
  ut as S,
} from "../chunks/CEmUP5mX.js";
import { t as C } from "../chunks/CTsjDlw0.js";
import { a as w, n as T, o as E, s as D, t as O } from "../chunks/C6ajxBjT.js";
import { t as k } from "../chunks/CHYIwBtu.js";
import { t as A } from "../chunks/msg6DXri.js";
import { t as j } from "../chunks/CoKja0Ud.js";
var ee = (e) => e.exploratory ?? e.basedOn.length < 2,
  te = s(`<p class="count svelte-1l0ru94"> <a class="review-link svelte-1l0ru94">Review these →</a></p>`),
  ne = s(`<span class="exploratory-badge svelte-1l0ru94">Exploratory — one learning</span>`),
  re = s(`<span class="hunch-tag svelte-1l0ru94">hunch</span>`),
  ie = s(`<a class="based-link svelte-1l0ru94"> </a> `, 1),
  ae = s(`<p class="based-on svelte-1l0ru94">Based on: <!></p>`),
  M = s(
    `<li class="action svelte-1l0ru94"><p class="action-head svelte-1l0ru94"> <!></p> <p class="action-detail svelte-1l0ru94"> </p> <!></li>`,
  ),
  N = s(
    `<section class="actions svelte-1l0ru94"><div class="actions-head svelte-1l0ru94"><h2 class="actions-title svelte-1l0ru94">Actions to try</h2> <!></div> <ol class="action-list svelte-1l0ru94"></ol></section>`,
  ),
  P = s(`<h2 class="learnings-title svelte-1l0ru94">Learnings</h2> <!>`, 1),
  F = s(
    `<div class="project-page svelte-1l0ru94"><!> <header class="page-header svelte-1l0ru94"><h1 class="project-heading svelte-1l0ru94"><span class="arrow svelte-1l0ru94" aria-hidden="true">→</span> </h1> <!></header> <!> <!></div>`,
  );
function I(s, I) {
  S(I, !0);
  let L = () => x(C, `$page`, R),
    [R, z] = y(),
    B = d(() => decodeURIComponent(L().params.name ?? ``));
  l(() => {
    D();
  });
  let V = d(w),
    H = d(E),
    U = d(() => n(V).filter((e) => (e.appliesTo ?? []).some((e) => e.toLowerCase() === n(B).toLowerCase()))),
    W = d(() => Object.entries(O()).find(([e]) => e.toLowerCase() === n(B).toLowerCase())?.[1] ?? null),
    G = d(() => (n(W) ? (n(W).sourceCount ?? new Set(n(W).actions.flatMap((e) => e.basedOn)).size) : 0)),
    K = d(() => n(G) <= 1),
    q = d(() => (e) => T(e)?.title ?? e),
    oe = d(() => [{ label: `Home`, href: `/` }, { label: `→ ${n(B)}` }]);
  var J = F();
  c(`1l0ru94`, (e) => {
    o(() => {
      u.title = `${n(B) ?? ``} — Dopamine`;
    });
  });
  var Y = e(J);
  A(Y, {
    get items() {
      return n(oe);
    },
  });
  var X = b(Y, 2),
    Z = e(X),
    se = b(e(Z));
  p(Z);
  var ce = b(Z, 2),
    le = (r) => {
      var i = te(),
        o = e(i),
        s = b(o);
      p(i),
        a(
          (e) => {
            t(o, `${n(U).length ?? ``} ${n(U).length === 1 ? `learning` : `learnings`} `), m(s, `href`, e);
          },
          [() => `/review?project=` + encodeURIComponent(n(B))],
        ),
        h(r, i);
    };
  g(ce, (e) => {
    n(H) && e(le);
  }),
    p(X);
  var Q = b(X, 2),
    $ = (o) => {
      var s = N(),
        c = e(s),
        l = b(e(c), 2),
        u = (e) => {
          var t = ne();
          h(e, t);
        };
      g(l, (e) => {
        n(K) && e(u);
      }),
        p(c);
      var _ = b(c, 2);
      i(
        _,
        21,
        () => n(W).actions,
        r,
        (o, s) => {
          var c = M(),
            l = e(c),
            u = e(l),
            _ = b(u),
            y = (e) => {
              var t = re();
              h(e, t);
            },
            x = d(() => !n(K) && ee(n(s)));
          g(_, (e) => {
            n(x) && e(y);
          }),
            p(l);
          var S = b(l, 2),
            C = v(S, !0),
            w = b(S, 2),
            T = (o) => {
              var c = ae(),
                l = b(e(c));
              i(
                l,
                17,
                () => n(s).basedOn,
                r,
                (e, r, i) => {
                  var o = ie(),
                    c = f(o),
                    l = v(c, !0),
                    u = b(c, 1, !0);
                  a(
                    (e, r) => {
                      m(c, `href`, e), t(l, r), t(u, i < n(s).basedOn.length - 1 ? `, ` : ``);
                    },
                    [() => `/video/` + encodeURIComponent(n(r)), () => n(q)(n(r))],
                  ),
                    h(e, o);
                },
              ),
                p(c),
                h(o, c);
            };
          g(w, (e) => {
            n(s).basedOn.length && e(T);
          }),
            p(c),
            a(() => {
              t(u, `${n(s).title ?? ``} `), t(C, n(s).detail);
            }),
            h(o, c);
        },
      ),
        p(_),
        p(s),
        h(o, s);
    };
  g(Q, (e) => {
    n(H) && n(W) && n(W).actions.length && e($);
  });
  var ue = b(Q, 2),
    de = (e) => {
      j(e, {});
    },
    fe = (e) => {
      var t = P(),
        r = b(f(t), 2);
      {
        let e = d(() => `No learnings mapped to ${n(B)}.`);
        k(r, {
          get items() {
            return n(U);
          },
          get emptyMessage() {
            return n(e);
          },
        });
      }
      h(e, t);
    };
  g(ue, (e) => {
    n(H) ? e(fe, -1) : e(de);
  }),
    p(J),
    a(() => t(se, ` ${n(B) ?? ``}`)),
    h(s, J),
    _(),
    z();
}
export { I as component };
