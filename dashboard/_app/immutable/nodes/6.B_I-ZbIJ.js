import {
  A as e,
  At as t,
  Et as n,
  H as r,
  J as i,
  N as a,
  Tt as o,
  U as s,
  W as c,
  Y as l,
  at as u,
  bt as d,
  et as f,
  it as p,
  k as m,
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
} from "../chunks/BKwz_nvs.js";
import { a as T, c as E, o as D } from "../chunks/Cp8cBDAh.js";
import { c as O, t as k } from "../chunks/DaeDngYe.js";
import { n as A, t as j } from "../chunks/DsmJiE0o.js";
import { t as M } from "../chunks/DkpxtNth.js";
import { t as N } from "../chunks/BfrR8zlL.js";
import { t as P } from "../chunks/DpFiT07t.js";
var ee = c(`<span class="meta-date svelte-1fwm0aa"> </span>`),
  te = c(`<div class="inline-spinner svelte-1fwm0aa"><!></div>`),
  ne = c(`<p class="detail-error svelte-1fwm0aa">Could not load detail for this entry.</p>`),
  re = c(`<li class="takeaway-item svelte-1fwm0aa"> </li>`),
  F = c(
    `<section class="detail-section svelte-1fwm0aa"><h3 class="detail-heading svelte-1fwm0aa">Key Takeaways</h3> <ul class="takeaway-list svelte-1fwm0aa"></ul></section>`,
  ),
  I = c(
    `<section class="detail-section svelte-1fwm0aa"><h3 class="detail-heading svelte-1fwm0aa">Topics</h3> <div class="chip-row svelte-1fwm0aa"></div></section>`,
  ),
  L = c(
    `<section class="detail-section svelte-1fwm0aa"><h3 class="detail-heading svelte-1fwm0aa">Transcript excerpt</h3> <blockquote class="transcript-excerpt svelte-1fwm0aa"> </blockquote></section>`,
  ),
  R = c(
    `<!> <!> <!> <a class="read-more svelte-1fwm0aa">Read full entry <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"></path></svg></a>`,
    1,
  ),
  z = c(`<div class="entry-body svelte-1fwm0aa"><!></div>`),
  B = c(
    `<li><div class="entry-head svelte-1fwm0aa"><div class="entry-top svelte-1fwm0aa"><a class="entry-title svelte-1fwm0aa"> </a> <button class="expand-btn svelte-1fwm0aa" type="button"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 9l6 6 6-6"></path></svg></button></div> <div class="entry-meta svelte-1fwm0aa"><!> <!> <!></div></div> <!></li>`,
  ),
  V = c(
    `<p class="result-count svelte-1fwm0aa" aria-live="polite"><!></p> <ol class="entry-list svelte-1fwm0aa" aria-label="Knowledge base entries"></ol>`,
    1,
  ),
  H = c(
    `<div class="kb-page svelte-1fwm0aa"><header class="kb-header svelte-1fwm0aa"><h1 class="kb-title svelte-1fwm0aa">Knowledge Base</h1> <p class="kb-subtitle svelte-1fwm0aa"><!></p> <div class="kb-search svelte-1fwm0aa"><!></div></header> <div class="kb-body"><!></div></div>`,
  );
function U(i, c) {
  n(c, !0);
  let U = S(T),
    W = S(D),
    G = d(``),
    K = S(() => {
      let e = u(G).trim().toLowerCase();
      return e
        ? u(U).filter(
            (t) =>
              t.title.toLowerCase().includes(e) ||
              t.category.toLowerCase().includes(e) ||
              t.username.toLowerCase().includes(e) ||
              (t.fullName && t.fullName.toLowerCase().includes(e)) ||
              t.tags.some((t) => t.toLowerCase().includes(e)),
          )
        : u(U);
    }),
    q = d(p({}));
  function J(e) {
    if (e in u(q)) {
      let t = { ...u(q) };
      delete t[e], x(q, t, !0);
    } else
      x(q, { ...u(q), [e]: `loading` }, !0),
        E(e).then((t) => {
          x(q, { ...u(q), [e]: t ?? null }, !0);
        });
  }
  function ie(e) {
    return e in u(q);
  }
  function ae(e) {
    return u(q)[e] ?? `loading`;
  }
  var Y = H(),
    X = f(Y),
    Z = y(f(X), 2),
    oe = f(Z),
    se = (e) => {
      var t = v();
      g(() => w(t, `${u(U).length ?? ``} entries — expand any to read key takeaways, topics, and transcript.`)),
        r(e, t);
    },
    ce = (e) => {
      var t = v(`Loading entries…`);
      r(e, t);
    };
  a(oe, (e) => {
    u(W) ? e(se) : e(ce, -1);
  }),
    t(Z);
  var Q = y(Z, 2),
    le = f(Q);
  P(le, {
    get value() {
      return u(G);
    },
    placeholder: `Filter by title, category, creator, or tag…`,
    addFocusColor: !0,
    autoComplete: `off`,
    oninput: (e) => {
      x(G, e, !0);
    },
    classes: `kb-search-input`,
  }),
    t(Q),
    t(X);
  var $ = y(X, 2),
    ue = f($),
    de = (e) => {
      N(e, { label: `Loading knowledge base…` });
    },
    fe = (e) => {
      var t = s(),
        n = b(t),
        i = (e) => {
          {
            let t = S(() => `No entries matching "${u(G)}".`);
            M(e, {
              get message() {
                return u(t);
              },
              icon: `⊘`,
            });
          }
        },
        o = (e) => {
          M(e, { message: `No entries in the knowledge base yet.` });
        };
      a(n, (e) => {
        u(G) ? e(i) : e(o, -1);
      }),
        r(e, t);
    },
    pe = (n) => {
      var i = V(),
        o = b(i),
        s = f(o),
        c = (e) => {
          var t = v();
          g(() => w(t, `${u(K).length ?? ``} of ${u(U).length ?? ``} entries`)), r(e, t);
        },
        d = (e) => {
          var t = v();
          g(() => w(t, `${u(U).length ?? ``} entries`)), r(e, t);
        };
      a(s, (e) => {
        u(G) ? e(c) : e(d, -1);
      }),
        t(o);
      var p = y(o, 2);
      m(
        p,
        21,
        () => u(K),
        (e) => e.id,
        (n, i) => {
          let o = S(() => ie(u(i).id));
          var s = B();
          let c;
          var d = f(s),
            p = f(d),
            v = f(p),
            x = _(v, !0),
            T = y(v, 2),
            E = f(T);
          let D;
          t(T), t(p);
          var M = y(p, 2),
            P = f(M);
          j(P, {
            get name() {
              return u(i).username;
            },
            get fullName() {
              return u(i).fullName;
            },
          });
          var V = y(P, 2);
          k(V, {
            get cat() {
              return u(i).category;
            },
          });
          var H = y(V, 2),
            U = (e) => {
              var t = ee(),
                n = _(t, !0);
              g((e) => w(n, e), [() => O(u(i).date)]), r(e, t);
            };
          a(H, (e) => {
            u(i).date && e(U);
          }),
            t(M),
            t(d);
          var W = y(d, 2),
            G = (n) => {
              let o = S(() => ae(u(i).id));
              var s = z(),
                c = f(s),
                l = (e) => {
                  var n = te(),
                    i = f(n);
                  N(i, { size: 18, label: `Loading detail…` }), t(n), r(e, n);
                },
                d = (e) => {
                  var t = ne();
                  r(e, t);
                },
                p = (n) => {
                  var s = R(),
                    c = b(s),
                    l = (n) => {
                      var i = F(),
                        a = y(f(i), 2);
                      m(
                        a,
                        21,
                        () => u(o).keyTakeaways,
                        e,
                        (e, t) => {
                          var n = re(),
                            i = _(n, !0);
                          g(() => w(i, u(t))), r(e, n);
                        },
                      ),
                        t(a),
                        t(i),
                        r(n, i);
                    };
                  a(c, (e) => {
                    u(o).keyTakeaways && u(o).keyTakeaways.length > 0 && e(l);
                  });
                  var d = y(c, 2),
                    p = (n) => {
                      var i = I(),
                        a = y(f(i), 2);
                      m(
                        a,
                        21,
                        () => u(o).topics,
                        e,
                        (e, t) => {
                          A(e, {
                            get tag() {
                              return u(t);
                            },
                          });
                        },
                      ),
                        t(a),
                        t(i),
                        r(n, i);
                    };
                  a(d, (e) => {
                    u(o).topics && u(o).topics.length > 0 && e(p);
                  });
                  var v = y(d, 2),
                    x = (e) => {
                      var n = L(),
                        i = y(f(n), 2),
                        a = _(i);
                      t(n),
                        g(
                          (e, t) => w(a, `${e ?? ``}${t ?? ``}`),
                          [
                            () => u(o).transcript.trim().slice(0, 400),
                            () => (u(o).transcript.trim().length > 400 ? `…` : ``),
                          ],
                        ),
                        r(e, n);
                    },
                    C = S(() => u(o).transcript && u(o).transcript.trim().length > 0);
                  a(v, (e) => {
                    u(C) && e(x);
                  });
                  var T = y(v, 2);
                  g((e) => h(T, `href`, e), [() => `/video/${encodeURIComponent(u(i).id)}`]), r(n, s);
                };
              a(c, (e) => {
                u(o) === `loading` ? e(l) : u(o) === null ? e(d, 1) : e(p, -1);
              }),
                t(s),
                r(n, s);
            };
          a(W, (e) => {
            u(o) && e(G);
          }),
            t(s),
            g(
              (e) => {
                (c = C(s, 1, `entry svelte-1fwm0aa`, null, c, { "entry--expanded": u(o) })),
                  h(v, `href`, e),
                  w(x, u(i).title),
                  h(T, `aria-expanded`, u(o)),
                  h(T, `aria-label`, u(o) ? `Collapse entry` : `Expand to read more`),
                  (D = C(E, 0, `chevron svelte-1fwm0aa`, null, D, { "chevron--open": u(o) }));
              },
              [() => `/video/${encodeURIComponent(u(i).id)}`],
            ),
            l(`click`, T, () => J(u(i).id)),
            r(n, s);
        },
      ),
        t(p),
        r(n, i);
    };
  a(ue, (e) => {
    u(W) ? (u(K).length === 0 ? e(fe, 1) : e(pe, -1)) : e(de);
  }),
    t($),
    t(Y),
    r(i, Y),
    o();
}
i([`click`]);
export { U as component };
