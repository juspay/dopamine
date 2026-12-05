import {
  A as e,
  Et as t,
  H as n,
  J as r,
  N as i,
  Tt as a,
  U as o,
  W as s,
  Y as c,
  at as l,
  bt as u,
  et as d,
  it as f,
  k as p,
  kt as m,
  m as h,
  mt as g,
  nt as _,
  q as v,
  rt as y,
  tt as b,
  vt as x,
  wt as S,
  x as C,
  z as w,
} from "../chunks/D8rp-yav.js";
import { a as T, c as E, o as D } from "../chunks/D0gNssjx.js";
import { c as O, t as k } from "../chunks/DjyBsSpb.js";
import { n as A, t as j } from "../chunks/JUhaBlfR.js";
import { t as M } from "../chunks/CWKuQVmE.js";
import { t as N } from "../chunks/D6bBbTVC.js";
import { t as P } from "../chunks/BuRKTjQB.js";
var ee = s(`<span class="meta-date svelte-1fwm0aa"> </span>`),
  te = s(`<div class="inline-spinner svelte-1fwm0aa"><!></div>`),
  ne = s(`<p class="detail-error svelte-1fwm0aa">Could not load detail for this entry.</p>`),
  re = s(`<li class="takeaway-item svelte-1fwm0aa"> </li>`),
  F = s(
    `<section class="detail-section svelte-1fwm0aa"><h3 class="detail-heading svelte-1fwm0aa">Key Takeaways</h3> <ul class="takeaway-list svelte-1fwm0aa"></ul></section>`,
  ),
  I = s(
    `<section class="detail-section svelte-1fwm0aa"><h3 class="detail-heading svelte-1fwm0aa">Topics</h3> <div class="chip-row svelte-1fwm0aa"></div></section>`,
  ),
  L = s(
    `<section class="detail-section svelte-1fwm0aa"><h3 class="detail-heading svelte-1fwm0aa">Transcript excerpt</h3> <blockquote class="transcript-excerpt svelte-1fwm0aa"> </blockquote></section>`,
  ),
  R = s(
    `<!> <!> <!> <a class="read-more svelte-1fwm0aa">Read full entry <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"></path></svg></a>`,
    1,
  ),
  z = s(`<div class="entry-body svelte-1fwm0aa"><!></div>`),
  B = s(
    `<li><div class="entry-head svelte-1fwm0aa"><div class="entry-top svelte-1fwm0aa"><a class="entry-title svelte-1fwm0aa"> </a> <button class="expand-btn svelte-1fwm0aa" type="button"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 9l6 6 6-6"></path></svg></button></div> <div class="entry-meta svelte-1fwm0aa"><!> <!> <!></div></div> <!></li>`,
  ),
  V = s(
    `<p class="result-count svelte-1fwm0aa" aria-live="polite"><!></p> <ol class="entry-list svelte-1fwm0aa" aria-label="Knowledge base entries"></ol>`,
    1,
  ),
  H = s(
    `<div class="kb-page svelte-1fwm0aa"><header class="kb-header svelte-1fwm0aa"><h1 class="kb-title svelte-1fwm0aa">Knowledge Base</h1> <p class="kb-subtitle svelte-1fwm0aa"><!></p> <div class="kb-search svelte-1fwm0aa"><!></div></header> <div class="kb-body"><!></div></div>`,
  );
function U(r, s) {
  t(s, !0);
  let U = S(T),
    W = S(D),
    G = u(``),
    K = S(() => {
      let e = l(G).trim().toLowerCase();
      return e
        ? l(U).filter(
            (t) =>
              t.title.toLowerCase().includes(e) ||
              t.category.toLowerCase().includes(e) ||
              t.username.toLowerCase().includes(e) ||
              (t.fullName && t.fullName.toLowerCase().includes(e)) ||
              t.tags.some((t) => t.toLowerCase().includes(e)),
          )
        : l(U);
    }),
    q = u(f({}));
  function J(e) {
    if (e in l(q)) {
      let t = { ...l(q) };
      delete t[e], x(q, t, !0);
    } else
      x(q, { ...l(q), [e]: `loading` }, !0),
        E(e).then((t) => {
          x(q, { ...l(q), [e]: t ?? null }, !0);
        });
  }
  function ie(e) {
    return e in l(q);
  }
  function ae(e) {
    return l(q)[e] ?? `loading`;
  }
  var Y = H(),
    X = d(Y),
    Z = y(d(X), 2),
    oe = d(Z),
    se = (e) => {
      var t = v();
      g(() => w(t, `${l(U).length ?? ``} entries — expand any to read key takeaways, topics, and transcript.`)),
        n(e, t);
    },
    ce = (e) => {
      var t = v(`Loading entries…`);
      n(e, t);
    };
  i(oe, (e) => {
    l(W) ? e(se) : e(ce, -1);
  }),
    m(Z);
  var Q = y(Z, 2),
    le = d(Q);
  P(le, {
    get value() {
      return l(G);
    },
    placeholder: `Filter by title, category, creator, or tag…`,
    addFocusColor: !0,
    autoComplete: `off`,
    oninput: (e) => {
      x(G, e, !0);
    },
    classes: `kb-search-input`,
  }),
    m(Q),
    m(X);
  var $ = y(X, 2),
    ue = d($),
    de = (e) => {
      N(e, { label: `Loading knowledge base…` });
    },
    fe = (e) => {
      var t = o(),
        r = b(t),
        a = (e) => {
          {
            let t = S(() => `No entries matching "${l(G)}".`);
            M(e, {
              get message() {
                return l(t);
              },
              icon: `⊘`,
            });
          }
        },
        s = (e) => {
          M(e, { message: `No entries in the knowledge base yet.` });
        };
      i(r, (e) => {
        l(G) ? e(a) : e(s, -1);
      }),
        n(e, t);
    },
    pe = (t) => {
      var r = V(),
        a = b(r),
        o = d(a),
        s = (e) => {
          var t = v();
          g(() => w(t, `${l(K).length ?? ``} of ${l(U).length ?? ``} entries`)), n(e, t);
        },
        u = (e) => {
          var t = v();
          g(() => w(t, `${l(U).length ?? ``} entries`)), n(e, t);
        };
      i(o, (e) => {
        l(G) ? e(s) : e(u, -1);
      }),
        m(a);
      var f = y(a, 2);
      p(
        f,
        21,
        () => l(K),
        (e) => e.id,
        (t, r) => {
          let a = S(() => ie(l(r).id));
          var o = B();
          let s;
          var u = d(o),
            f = d(u),
            v = d(f),
            x = _(v, !0),
            T = y(v, 2),
            E = d(T);
          let D;
          m(T), m(f);
          var M = y(f, 2),
            P = d(M);
          j(P, {
            get name() {
              return l(r).username;
            },
            get fullName() {
              return l(r).fullName;
            },
          });
          var V = y(P, 2);
          k(V, {
            get cat() {
              return l(r).category;
            },
          });
          var H = y(V, 2),
            U = (e) => {
              var t = ee(),
                i = _(t, !0);
              g((e) => w(i, e), [() => O(l(r).date)]), n(e, t);
            };
          i(H, (e) => {
            l(r).date && e(U);
          }),
            m(M),
            m(u);
          var W = y(u, 2),
            G = (t) => {
              let a = S(() => ae(l(r).id));
              var o = z(),
                s = d(o),
                c = (e) => {
                  var t = te(),
                    r = d(t);
                  N(r, { size: 18, label: `Loading detail…` }), m(t), n(e, t);
                },
                u = (e) => {
                  var t = ne();
                  n(e, t);
                },
                f = (t) => {
                  var o = R(),
                    s = b(o),
                    c = (t) => {
                      var r = F(),
                        i = y(d(r), 2);
                      p(
                        i,
                        21,
                        () => l(a).keyTakeaways,
                        e,
                        (e, t) => {
                          var r = re(),
                            i = _(r, !0);
                          g(() => w(i, l(t))), n(e, r);
                        },
                      ),
                        m(i),
                        m(r),
                        n(t, r);
                    };
                  i(s, (e) => {
                    l(a).keyTakeaways && l(a).keyTakeaways.length > 0 && e(c);
                  });
                  var u = y(s, 2),
                    f = (t) => {
                      var r = I(),
                        i = y(d(r), 2);
                      p(
                        i,
                        21,
                        () => l(a).topics,
                        e,
                        (e, t) => {
                          A(e, {
                            get tag() {
                              return l(t);
                            },
                          });
                        },
                      ),
                        m(i),
                        m(r),
                        n(t, r);
                    };
                  i(u, (e) => {
                    l(a).topics && l(a).topics.length > 0 && e(f);
                  });
                  var v = y(u, 2),
                    x = (e) => {
                      var t = L(),
                        r = y(d(t), 2),
                        i = _(r);
                      m(t),
                        g(
                          (e, t) => w(i, `${e ?? ``}${t ?? ``}`),
                          [
                            () => l(a).transcript.trim().slice(0, 400),
                            () => (l(a).transcript.trim().length > 400 ? `…` : ``),
                          ],
                        ),
                        n(e, t);
                    },
                    C = S(() => l(a).transcript && l(a).transcript.trim().length > 0);
                  i(v, (e) => {
                    l(C) && e(x);
                  });
                  var T = y(v, 2);
                  g((e) => h(T, `href`, e), [() => `/video/${encodeURIComponent(l(r).id)}`]), n(t, o);
                };
              i(s, (e) => {
                l(a) === `loading` ? e(c) : l(a) === null ? e(u, 1) : e(f, -1);
              }),
                m(o),
                n(t, o);
            };
          i(W, (e) => {
            l(a) && e(G);
          }),
            m(o),
            g(
              (e) => {
                (s = C(o, 1, `entry svelte-1fwm0aa`, null, s, { "entry--expanded": l(a) })),
                  h(v, `href`, e),
                  w(x, l(r).title),
                  h(T, `aria-expanded`, l(a)),
                  h(T, `aria-label`, l(a) ? `Collapse entry` : `Expand to read more`),
                  (D = C(E, 0, `chevron svelte-1fwm0aa`, null, D, { "chevron--open": l(a) }));
              },
              [() => `/video/${encodeURIComponent(l(r).id)}`],
            ),
            c(`click`, T, () => J(l(r).id)),
            n(t, o);
        },
      ),
        m(f),
        n(t, r);
    };
  i(ue, (e) => {
    l(W) ? (l(K).length === 0 ? e(fe, 1) : e(pe, -1)) : e(de);
  }),
    m($),
    m(Y),
    n(r, Y),
    a();
}
r([`click`]);
export { U as component };
