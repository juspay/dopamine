import "../chunks/kArhq8yi.js";
import { t as e } from "../chunks/BKmOIGat.js";
import {
  $ as t,
  A as n,
  B as r,
  E as i,
  J as a,
  M as o,
  N as s,
  S as c,
  Y as l,
  Z as u,
  at as d,
  ct as f,
  dt as ee,
  et as p,
  ft as m,
  h,
  j as g,
  k as _,
  lt as v,
  nt as y,
  o as b,
  ot as x,
  pt as S,
  q as C,
  rt as w,
  s as T,
  ut as E,
  y as D,
} from "../chunks/CEmUP5mX.js";
import { t as O } from "../chunks/CTsjDlw0.js";
import "../chunks/gl8m3vlw.js";
import { d as k, i as te } from "../chunks/C6ajxBjT.js";
import { t as A } from "../chunks/0vcjkheO.js";
import { t as ne } from "../chunks/BdMPQOve.js";
import { d as j, l as re, m as ie, n as M, t as ae, u as N } from "../chunks/CoKja0Ud.js";
import { t as oe } from "../chunks/msg6DXri.js";
var se = s(`<span class="counts-total svelte-171l7w4"> </span>`),
  ce = s(`<p class="counts svelte-171l7w4"> <!> </p>`),
  le = s(
    `<a class="tool-name svelte-171l7w4" target="_blank" rel="noopener noreferrer"> <span class="ext-icon svelte-171l7w4" aria-hidden="true"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg></span></a>`,
  ),
  ue = s(`<span class="tool-name tool-name--no-link svelte-171l7w4"> </span>`),
  de = s(`<p class="tool-desc svelte-171l7w4"> </p>`),
  fe = s(`<div class="tool-name-cell svelte-171l7w4"><!> <!></div>`),
  P = s(`<span class="na svelte-171l7w4">—</span>`),
  pe = s(`<span><!></span>`),
  me = s(`<a class="video-link svelte-171l7w4"> </a>`),
  he = s(
    `<a class="mobile-tool-name svelte-171l7w4" target="_blank" rel="noopener noreferrer"> <span class="ext-icon svelte-171l7w4" aria-hidden="true"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg></span></a>`,
  ),
  ge = s(`<span class="mobile-tool-name mobile-tool-name--no-link svelte-171l7w4"> </span>`),
  _e = s(`<p class="mobile-tool-desc svelte-171l7w4"> </p>`),
  ve = s(
    `<a class="mobile-video-link svelte-171l7w4"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg> </a>`,
  ),
  ye = s(
    `<div class="mobile-card svelte-171l7w4"><div class="mobile-card-header svelte-171l7w4"><div class="mobile-card-title-row svelte-171l7w4"><!></div> <span class="mobile-status-badge svelte-171l7w4"> </span></div> <!> <div class="mobile-card-meta svelte-171l7w4"><!> <!> <!></div></div>`,
  ),
  be = s(
    `<div class="table-container-wrap svelte-171l7w4"><!></div> <div class="mobile-card-list svelte-171l7w4" aria-label="Tools list"><!></div>`,
    1,
  ),
  xe = s(
    `<div class="tools-page container svelte-171l7w4"><!> <header class="page-header svelte-171l7w4"><div class="title-row svelte-171l7w4"><h1 class="page-title svelte-171l7w4">Tools</h1> <!></div> <div class="filters svelte-171l7w4"><div class="search-wrap svelte-171l7w4"><!></div> <div class="filter-group svelte-171l7w4"><label class="filter-label svelte-171l7w4" for="filter-status">Status</label> <div class="select-wrap svelte-171l7w4"><!></div></div> <div class="filter-group svelte-171l7w4"><label class="filter-label svelte-171l7w4" for="filter-type">Type</label> <div class="select-wrap svelte-171l7w4"><!></div></div> <div class="filter-group svelte-171l7w4"><label class="filter-label svelte-171l7w4" for="filter-cat">Category</label> <div class="select-wrap svelte-171l7w4"><!></div></div></div></header> <!></div>`,
  );
function F(s, F) {
  E(F, !0);
  let I = () => T(O, `$page`, Se),
    [Se, Ce] = b(),
    L = x(!1);
  l(() => {
    k().then(() => {
      d(L, !0);
    });
  });
  let R = f(te),
    z = f(() => I().url.searchParams.get(`status`) ?? `all`),
    B = f(() => I().url.searchParams.get(`type`) ?? `all`),
    V = f(() => I().url.searchParams.get(`cat`) ?? `all`),
    H = f(() => I().url.searchParams.get(`q`) ?? ``),
    we = f(() => [r(z)]),
    Te = f(() => [r(B)]),
    Ee = f(() => [r(V)]),
    De = [
      { id: `all`, label: `All statuses` },
      { id: `live`, label: `Live only` },
      { id: `redirect`, label: `Redirect` },
      { id: `dead`, label: `Dead` },
    ],
    Oe = f(() => [
      { id: `all`, label: `All types` },
      ...[
        ...new Set(
          r(R)
            .map((e) => e.type)
            .filter(Boolean)
            .sort(),
        ),
      ].map((e) => ({ id: e, label: e })),
    ]),
    ke = f(() => [
      { id: `all`, label: `All categories` },
      ...[
        ...new Set(
          r(R)
            .map((e) => e.category)
            .filter(Boolean)
            .sort(),
        ),
      ].map((e) => ({ id: e, label: e })),
    ]),
    U = f(() => {
      let e = [...r(R)];
      if (
        (r(z) !== `all` && (e = e.filter((e) => e.urlStatus === r(z))),
        r(B) !== `all` && (e = e.filter((e) => e.type === r(B))),
        r(V) !== `all` && (e = e.filter((e) => e.category === r(V))),
        r(H).trim())
      ) {
        let t = r(H).trim().toLowerCase();
        e = e.filter((e) => e.name.toLowerCase().includes(t) || (e.description ?? ``).toLowerCase().includes(t));
      }
      return (
        e.sort((e, t) => {
          let n = e.urlStatus === `live` ? 0 : e.urlStatus === `redirect` ? 1 : 2,
            r = t.urlStatus === `live` ? 0 : t.urlStatus === `redirect` ? 1 : 2;
          if (n !== r) return n - r;
          let i = (e.category ?? ``).localeCompare(t.category ?? ``);
          return i === 0 ? (e.name ?? ``).localeCompare(t.name ?? ``) : i;
        }),
        e
      );
    }),
    Ae = [`Tool`, `Type`, `Status`, `Verified`, `Source`, `Category`],
    je = f(() =>
      r(U).map((e) => [
        e.name ?? null,
        e.type ?? null,
        e.urlStatus ?? null,
        e.verification ?? null,
        e.videoTitle || e.videoId || null,
        e.category ?? null,
      ]),
    );
  function W(t, n) {
    let r = new URLSearchParams(I().url.searchParams.toString());
    n === `all` || n === `` ? r.delete(t) : r.set(t, n),
      e(`/tools?${r.toString()}`, { replaceState: !0, keepFocus: !0 });
  }
  function Me(e) {
    W(`q`, e);
  }
  function G(e) {
    switch (e) {
      case `live`:
        return `var(--ok)`;
      case `redirect`:
        return `var(--warn)`;
      case `dead`:
        return `var(--bad)`;
      default:
        return `var(--neutral)`;
    }
  }
  function K(e) {
    switch (e) {
      case `live`:
        return `var(--ok-bg)`;
      case `redirect`:
        return `var(--warn-bg)`;
      case `dead`:
        return `var(--bad-bg)`;
      default:
        return `var(--neutral-bg)`;
    }
  }
  function Ne(e) {
    switch (e) {
      case `live`:
        return `Live`;
      case `redirect`:
        return `Redirect`;
      case `dead`:
        return `Dead`;
      default:
        return e || `Unknown`;
    }
  }
  let Pe = [{ label: `Home`, href: `/` }, { label: `Tools` }];
  var q = xe();
  c(`171l7w4`, (e) => {
    C(() => {
      u.title = `Tools — Dopamine`;
    });
  });
  var Fe = t(q);
  oe(Fe, {
    get items() {
      return Pe;
    },
  });
  var J = w(Fe, 2),
    Y = t(J),
    Ie = w(t(Y), 2),
    Le = (e) => {
      var i = ce(),
        o = t(i),
        s = w(o),
        c = (e) => {
          var t = se(),
            i = y(t);
          a(() => n(i, `of ${r(R).length ?? ``}`)), g(e, t);
        };
      _(s, (e) => {
        r(U).length !== r(R).length && e(c);
      });
      var l = w(s);
      m(i),
        a(() => {
          n(o, `${r(U).length ?? ``} `), n(l, ` ${r(U).length === 1 ? `tool` : `tools`}`);
        }),
        g(e, i);
    };
  _(Ie, (e) => {
    r(L) && e(Le);
  }),
    m(Y);
  var Re = w(Y, 2),
    X = t(Re),
    ze = t(X);
  ie(ze, {
    get value() {
      return r(H);
    },
    placeholder: `Search tools…`,
    onInput: (e) => Me(e),
    classes: `tools-search-input`,
  }),
    m(X);
  var Z = w(X, 2),
    Be = w(t(Z), 2),
    Ve = t(Be);
  N(Ve, {
    get items() {
      return De;
    },
    get value() {
      return r(we);
    },
    onchange: (e) => W(`status`, e[0] ?? `all`),
    placeholder: `All statuses`,
  }),
    m(Be),
    m(Z);
  var Q = w(Z, 2),
    He = w(t(Q), 2),
    Ue = t(He);
  N(Ue, {
    get items() {
      return r(Oe);
    },
    get value() {
      return r(Te);
    },
    onchange: (e) => W(`type`, e[0] ?? `all`),
    placeholder: `All types`,
    searchable: !0,
  }),
    m(He),
    m(Q);
  var We = w(Q, 2),
    $ = w(t(We), 2),
    Ge = t($);
  N(Ge, {
    get items() {
      return r(ke);
    },
    get value() {
      return r(Ee);
    },
    onchange: (e) => W(`cat`, e[0] ?? `all`),
    placeholder: `All categories`,
    searchable: !0,
  }),
    m($),
    m(We),
    m(Re),
    m(J);
  var Ke = w(J, 2),
    qe = (e) => {
      ae(e, {});
    },
    Je = (e) => {
      var s = be(),
        c = p(s),
        l = t(c);
      re(l, {
        get tableHeaders() {
          return Ae;
        },
        get tableData() {
          return r(je);
        },
        sortable: !1,
        stickyHeader: !0,
        isTableScrollable: !0,
        classes: `tools-table-override`,
        cell: (e, i = S, s = S, c = S) => {
          let l = f(() => r(U)[s()]);
          var u = o(),
            d = p(u),
            v = (e) => {
              var i = fe(),
                o = t(i),
                s = (e) => {
                  var i = le(),
                    o = t(i);
                  ee(),
                    m(i),
                    a(() => {
                      h(i, `href`, r(l).url), h(i, `title`, r(l).url), n(o, `${r(l).name ?? ``} `);
                    }),
                    g(e, i);
                },
                c = (e) => {
                  var t = ue(),
                    i = y(t, !0);
                  a(() => n(i, r(l)?.name)), g(e, t);
                };
              _(o, (e) => {
                r(l)?.url ? e(s) : e(c, -1);
              });
              var u = w(o, 2),
                d = (e) => {
                  var t = de(),
                    i = y(t, !0);
                  a(() => n(i, r(l).description)), g(e, t);
                };
              _(u, (e) => {
                r(l)?.description && e(d);
              }),
                m(i),
                g(e, i);
            },
            b = (e) => {
              var t = o(),
                n = p(t),
                i = (e) => {
                  j(e, {
                    get text() {
                      return r(l).type;
                    },
                  });
                },
                a = (e) => {
                  var t = P();
                  g(e, t);
                };
              _(n, (e) => {
                r(l)?.type ? e(i) : e(a, -1);
              }),
                g(e, t);
            },
            x = (e) => {
              var n = pe(),
                i = t(n);
              {
                let e = f(() => Ne(r(l)?.urlStatus ?? ``));
                j(i, {
                  get text() {
                    return r(e);
                  },
                });
              }
              m(n),
                a(
                  (e, t, r, i) =>
                    D(
                      n,
                      `--pill-background:${e ?? ``};--pill-color:${t ?? ``};--pill-hover-background:${r ?? ``};--pill-hover-color:${i ?? ``}`,
                    ),
                  [
                    () => K(r(l)?.urlStatus ?? ``),
                    () => G(r(l)?.urlStatus ?? ``),
                    () => K(r(l)?.urlStatus ?? ``),
                    () => G(r(l)?.urlStatus ?? ``),
                  ],
                ),
                g(e, n);
            },
            C = (e) => {
              var t = o(),
                n = p(t),
                i = (e) => {
                  ne(e, {
                    get score() {
                      return r(l).verification;
                    },
                  });
                },
                a = (e) => {
                  var t = P();
                  g(e, t);
                };
              _(n, (e) => {
                r(l)?.verification ? e(i) : e(a, -1);
              }),
                g(e, t);
            },
            T = (e) => {
              var t = o(),
                i = p(t),
                s = (e) => {
                  var t = me(),
                    i = y(t, !0);
                  a(
                    (e) => {
                      h(t, `href`, e), n(i, r(l).videoTitle || r(l).videoId);
                    },
                    [() => `/video/${encodeURIComponent(r(l).videoId)}`],
                  ),
                    g(e, t);
                },
                c = (e) => {
                  var t = P();
                  g(e, t);
                };
              _(i, (e) => {
                r(l)?.videoId ? e(s) : e(c, -1);
              }),
                g(e, t);
            },
            E = (e) => {
              var t = o(),
                n = p(t),
                i = (e) => {
                  A(e, {
                    get cat() {
                      return r(l).category;
                    },
                  });
                },
                a = (e) => {
                  var t = P();
                  g(e, t);
                };
              _(n, (e) => {
                r(l)?.category ? e(i) : e(a, -1);
              }),
                g(e, t);
            };
          _(d, (e) => {
            c() === 0
              ? e(v)
              : c() === 1
                ? e(b, 1)
                : c() === 2
                  ? e(x, 2)
                  : c() === 3
                    ? e(C, 3)
                    : c() === 4
                      ? e(T, 4)
                      : c() === 5 && e(E, 5);
          }),
            g(e, u);
        },
        empty: (e) => {
          {
            let t = f(() => (r(R).length === 0 ? `No tools found` : `No tools match your filters`)),
              n = f(() =>
                r(R).length === 0
                  ? `Tools will appear here once the data loads.`
                  : `Try adjusting your search or filter criteria.`,
              );
            M(e, {
              get title() {
                return r(t);
              },
              get description() {
                return r(n);
              },
            });
          }
        },
        $$slots: { cell: !0, empty: !0 },
      }),
        m(c);
      var u = w(c, 2),
        d = t(u),
        v = (e) => {
          {
            let t = f(() => (r(R).length === 0 ? `No tools found` : `No tools match your filters`)),
              n = f(() =>
                r(R).length === 0
                  ? `Tools will appear here once the data loads.`
                  : `Try adjusting your search or filter criteria.`,
              );
            M(e, {
              get title() {
                return r(t);
              },
              get description() {
                return r(n);
              },
            });
          }
        },
        b = (e) => {
          var s = o(),
            c = p(s);
          i(
            c,
            17,
            () => r(U),
            (e) => e.name + e.videoId,
            (e, i) => {
              var o = ye(),
                s = t(o),
                c = t(s),
                l = t(c),
                u = (e) => {
                  var o = he(),
                    s = t(o);
                  ee(),
                    m(o),
                    a(() => {
                      h(o, `href`, r(i).url), n(s, `${r(i).name ?? ``} `);
                    }),
                    g(e, o);
                },
                d = (e) => {
                  var t = ge(),
                    o = y(t, !0);
                  a(() => n(o, r(i).name)), g(e, t);
                };
              _(l, (e) => {
                r(i).url ? e(u) : e(d, -1);
              }),
                m(c);
              var f = w(c, 2),
                p = y(f, !0);
              m(s);
              var v = w(s, 2),
                b = (e) => {
                  var t = _e(),
                    o = y(t, !0);
                  a(() => n(o, r(i).description)), g(e, t);
                };
              _(v, (e) => {
                r(i).description && e(b);
              });
              var x = w(v, 2),
                S = t(x),
                C = (e) => {
                  j(e, {
                    get text() {
                      return r(i).type;
                    },
                  });
                };
              _(S, (e) => {
                r(i).type && e(C);
              });
              var T = w(S, 2),
                E = (e) => {
                  A(e, {
                    get cat() {
                      return r(i).category;
                    },
                  });
                };
              _(T, (e) => {
                r(i).category && e(E);
              });
              var O = w(T, 2),
                k = (e) => {
                  var o = ve(),
                    s = w(t(o));
                  m(o),
                    a(
                      (e) => {
                        h(o, `href`, e), n(s, ` ${(r(i).videoTitle || `Source video`) ?? ``}`);
                      },
                      [() => `/video/${encodeURIComponent(r(i).videoId)}`],
                    ),
                    g(e, o);
                };
              _(O, (e) => {
                r(i).videoId && e(k);
              }),
                m(x),
                m(o),
                a(
                  (e, t, r, i) => {
                    D(
                      f,
                      `color:${e ?? ``};background:${t ?? ``};border-color:color-mix(in srgb,${r ?? ``} 30%,transparent)`,
                    ),
                      n(p, i);
                  },
                  [() => G(r(i).urlStatus), () => K(r(i).urlStatus), () => G(r(i).urlStatus), () => Ne(r(i).urlStatus)],
                ),
                g(e, o);
            },
          ),
            g(e, s);
        };
      _(d, (e) => {
        r(U).length === 0 ? e(v) : e(b, -1);
      }),
        m(u),
        g(e, s);
    };
  _(Ke, (e) => {
    r(L) ? e(Je, -1) : e(qe);
  }),
    m(q),
    g(s, q),
    v(),
    Ce();
}
export { F as component };
