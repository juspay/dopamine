import "../chunks/kArhq8yi.js";
import {
  $ as e,
  A as t,
  B as n,
  D as r,
  E as i,
  F as a,
  I as o,
  J as s,
  L as c,
  M as l,
  N as u,
  at as d,
  b as f,
  ct as p,
  et as m,
  ft as h,
  h as g,
  it as _,
  j as v,
  k as y,
  lt as b,
  nt as x,
  ot as S,
  rt as C,
  ut as w,
} from "../chunks/CEmUP5mX.js";
import { a as T, c as E, o as D } from "../chunks/C6ajxBjT.js";
import { a as O, t as k } from "../chunks/0vcjkheO.js";
import { n as A, t as j } from "../chunks/BL7Dt3S9.js";
import { t as M } from "../chunks/BIccyu6W.js";
import { m as N, t as P } from "../chunks/CoKja0Ud.js";
var ee = u(`<span class="meta-date svelte-1fwm0aa"> </span>`),
  te = u(`<div class="inline-spinner svelte-1fwm0aa"><!></div>`),
  ne = u(`<p class="detail-error svelte-1fwm0aa">Could not load detail for this entry.</p>`),
  re = u(`<li class="takeaway-item svelte-1fwm0aa"> </li>`),
  F = u(
    `<section class="detail-section svelte-1fwm0aa"><h3 class="detail-heading svelte-1fwm0aa">Key Takeaways</h3> <ul class="takeaway-list svelte-1fwm0aa"></ul></section>`,
  ),
  I = u(
    `<section class="detail-section svelte-1fwm0aa"><h3 class="detail-heading svelte-1fwm0aa">Topics</h3> <div class="chip-row svelte-1fwm0aa"></div></section>`,
  ),
  L = u(
    `<section class="detail-section svelte-1fwm0aa"><h3 class="detail-heading svelte-1fwm0aa">Transcript excerpt</h3> <blockquote class="transcript-excerpt svelte-1fwm0aa"> </blockquote></section>`,
  ),
  R = u(
    `<!> <!> <!> <a class="read-more svelte-1fwm0aa">Read full entry <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"></path></svg></a>`,
    1,
  ),
  z = u(`<div class="entry-body svelte-1fwm0aa"><!></div>`),
  B = u(
    `<li><div class="entry-head svelte-1fwm0aa"><div class="entry-top svelte-1fwm0aa"><a class="entry-title svelte-1fwm0aa"> </a> <button class="expand-btn svelte-1fwm0aa" type="button"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 9l6 6 6-6"></path></svg></button></div> <div class="entry-meta svelte-1fwm0aa"><!> <!> <!></div></div> <!></li>`,
  ),
  V = u(
    `<p class="result-count svelte-1fwm0aa" aria-live="polite"><!></p> <ol class="entry-list svelte-1fwm0aa" aria-label="Knowledge base entries"></ol>`,
    1,
  ),
  H = u(
    `<div class="kb-page svelte-1fwm0aa"><header class="kb-header svelte-1fwm0aa"><h1 class="kb-title svelte-1fwm0aa">Knowledge Base</h1> <p class="kb-subtitle svelte-1fwm0aa"><!></p> <div class="kb-search svelte-1fwm0aa"><!></div></header> <div class="kb-body"><!></div></div>`,
  );
function U(o, u) {
  w(u, !0);
  let U = p(T),
    W = p(D),
    G = S(``),
    K = p(() => {
      let e = n(G).trim().toLowerCase();
      return e
        ? n(U).filter(
            (t) =>
              t.title.toLowerCase().includes(e) ||
              t.category.toLowerCase().includes(e) ||
              t.username.toLowerCase().includes(e) ||
              (t.fullName && t.fullName.toLowerCase().includes(e)) ||
              t.tags.some((t) => t.toLowerCase().includes(e)),
          )
        : n(U);
    }),
    q = S(_({}));
  function J(e) {
    if (e in n(q)) {
      let t = { ...n(q) };
      delete t[e], d(q, t, !0);
    } else
      d(q, { ...n(q), [e]: `loading` }, !0),
        E(e).then((t) => {
          d(q, { ...n(q), [e]: t ?? null }, !0);
        });
  }
  function ie(e) {
    return e in n(q);
  }
  function ae(e) {
    return n(q)[e] ?? `loading`;
  }
  var Y = H(),
    X = e(Y),
    Z = C(e(X), 2),
    oe = e(Z),
    se = (e) => {
      var r = a();
      s(() => t(r, `${n(U).length ?? ``} entries — expand any to read key takeaways, topics, and transcript.`)),
        v(e, r);
    },
    ce = (e) => {
      var t = a(`Loading entries…`);
      v(e, t);
    };
  y(oe, (e) => {
    n(W) ? e(se) : e(ce, -1);
  }),
    h(Z);
  var Q = C(Z, 2),
    le = e(Q);
  N(le, {
    get value() {
      return n(G);
    },
    placeholder: `Filter by title, category, creator, or tag…`,
    addFocusColor: !0,
    autoComplete: `off`,
    onInput: (e) => {
      d(G, e, !0);
    },
    classes: `kb-search-input`,
  }),
    h(Q),
    h(X);
  var $ = C(X, 2),
    ue = e($),
    de = (e) => {
      P(e, { label: `Loading knowledge base…` });
    },
    fe = (e) => {
      var t = l(),
        r = m(t),
        i = (e) => {
          {
            let t = p(() => `No entries matching "${n(G)}".`);
            M(e, {
              get message() {
                return n(t);
              },
              icon: `⊘`,
            });
          }
        },
        a = (e) => {
          M(e, { message: `No entries in the knowledge base yet.` });
        };
      y(r, (e) => {
        n(G) ? e(i) : e(a, -1);
      }),
        v(e, t);
    },
    pe = (o) => {
      var l = V(),
        u = m(l),
        d = e(u),
        _ = (e) => {
          var r = a();
          s(() => t(r, `${n(K).length ?? ``} of ${n(U).length ?? ``} entries`)), v(e, r);
        },
        b = (e) => {
          var r = a();
          s(() => t(r, `${n(U).length ?? ``} entries`)), v(e, r);
        };
      y(d, (e) => {
        n(G) ? e(_) : e(b, -1);
      }),
        h(u);
      var S = C(u, 2);
      i(
        S,
        21,
        () => n(K),
        (e) => e.id,
        (a, o) => {
          let l = p(() => ie(n(o).id));
          var u = B();
          let d;
          var _ = e(u),
            b = e(_),
            S = e(b),
            w = x(S, !0),
            T = C(S, 2),
            E = e(T);
          let D;
          h(T), h(b);
          var M = C(b, 2),
            N = e(M);
          j(N, {
            get name() {
              return n(o).username;
            },
            get fullName() {
              return n(o).fullName;
            },
          });
          var V = C(N, 2);
          k(V, {
            get cat() {
              return n(o).category;
            },
          });
          var H = C(V, 2),
            U = (e) => {
              var r = ee(),
                i = x(r, !0);
              s((e) => t(i, e), [() => O(n(o).date)]), v(e, r);
            };
          y(H, (e) => {
            n(o).date && e(U);
          }),
            h(M),
            h(_);
          var W = C(_, 2),
            G = (a) => {
              let c = p(() => ae(n(o).id));
              var l = z(),
                u = e(l),
                d = (t) => {
                  var n = te(),
                    r = e(n);
                  P(r, { size: 18, label: `Loading detail…` }), h(n), v(t, n);
                },
                f = (e) => {
                  var t = ne();
                  v(e, t);
                },
                _ = (a) => {
                  var l = R(),
                    u = m(l),
                    d = (a) => {
                      var o = F(),
                        l = C(e(o), 2);
                      i(
                        l,
                        21,
                        () => n(c).keyTakeaways,
                        r,
                        (e, r) => {
                          var i = re(),
                            a = x(i, !0);
                          s(() => t(a, n(r))), v(e, i);
                        },
                      ),
                        h(l),
                        h(o),
                        v(a, o);
                    };
                  y(u, (e) => {
                    n(c).keyTakeaways && n(c).keyTakeaways.length > 0 && e(d);
                  });
                  var f = C(u, 2),
                    _ = (t) => {
                      var a = I(),
                        o = C(e(a), 2);
                      i(
                        o,
                        21,
                        () => n(c).topics,
                        r,
                        (e, t) => {
                          A(e, {
                            get tag() {
                              return n(t);
                            },
                          });
                        },
                      ),
                        h(o),
                        h(a),
                        v(t, a);
                    };
                  y(f, (e) => {
                    n(c).topics && n(c).topics.length > 0 && e(_);
                  });
                  var b = C(f, 2),
                    S = (r) => {
                      var i = L(),
                        a = C(e(i), 2),
                        o = x(a);
                      h(i),
                        s(
                          (e, n) => t(o, `${e ?? ``}${n ?? ``}`),
                          [
                            () => n(c).transcript.trim().slice(0, 400),
                            () => (n(c).transcript.trim().length > 400 ? `…` : ``),
                          ],
                        ),
                        v(r, i);
                    },
                    w = p(() => n(c).transcript && n(c).transcript.trim().length > 0);
                  y(b, (e) => {
                    n(w) && e(S);
                  });
                  var T = C(b, 2);
                  s((e) => g(T, `href`, e), [() => `/video/${encodeURIComponent(n(o).id)}`]), v(a, l);
                };
              y(u, (e) => {
                n(c) === `loading` ? e(d) : n(c) === null ? e(f, 1) : e(_, -1);
              }),
                h(l),
                v(a, l);
            };
          y(W, (e) => {
            n(l) && e(G);
          }),
            h(u),
            s(
              (e) => {
                (d = f(u, 1, `entry svelte-1fwm0aa`, null, d, { "entry--expanded": n(l) })),
                  g(S, `href`, e),
                  t(w, n(o).title),
                  g(T, `aria-expanded`, n(l)),
                  g(T, `aria-label`, n(l) ? `Collapse entry` : `Expand to read more`),
                  (D = f(E, 0, `chevron svelte-1fwm0aa`, null, D, { "chevron--open": n(l) }));
              },
              [() => `/video/${encodeURIComponent(n(o).id)}`],
            ),
            c(`click`, T, () => J(n(o).id)),
            v(a, u);
        },
      ),
        h(S),
        v(o, l);
    };
  y(ue, (e) => {
    n(W) ? (n(K).length === 0 ? e(fe, 1) : e(pe, -1)) : e(de);
  }),
    h($),
    h(Y),
    v(o, Y),
    b();
}
o([`click`]);
export { U as component };
