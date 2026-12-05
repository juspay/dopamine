import "../chunks/kArhq8yi.js";
import { t as e } from "../chunks/BKmOIGat.js";
import {
  $ as t,
  A as n,
  B as r,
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
import "../chunks/gl8m3vlw.js";
import { a as w, d as T, i as E, o as D } from "../chunks/C6ajxBjT.js";
import { t as O } from "../chunks/CHYIwBtu.js";
import { n as k, t as A } from "../chunks/BL7Dt3S9.js";
import { t as ee } from "../chunks/0vcjkheO.js";
import { t as te } from "../chunks/CoKja0Ud.js";
import { t as j } from "../chunks/BIccyu6W.js";
import { t as ne } from "../chunks/Fjle0D7l.js";
var re = s(`<strong> </strong> <em class="query-echo svelte-e12qt1"> </em>`, 1),
  ie = s(`No results for <em class="query-echo svelte-e12qt1"> </em>`, 1),
  ae = s(`<p class="summary svelte-e12qt1" role="status" aria-live="polite"><!></p>`),
  oe = s(
    `<section class="result-group svelte-e12qt1" aria-labelledby="videos-heading"><div class="group-header svelte-e12qt1"><h2 id="videos-heading" class="group-title svelte-e12qt1">Videos</h2> <span class="group-count svelte-e12qt1"> </span></div> <!></section>`,
  ),
  se = s(`<span class="creator-fullname svelte-e12qt1"> </span>`),
  ce = s(
    `<li class="creator-item svelte-e12qt1"><!> <!> <span class="creator-video-count svelte-e12qt1"> </span></li>`,
  ),
  le = s(
    `<section class="result-group svelte-e12qt1" aria-labelledby="creators-heading"><div class="group-header svelte-e12qt1"><h2 id="creators-heading" class="group-title svelte-e12qt1">Creators</h2> <span class="group-count svelte-e12qt1"> </span></div> <ul class="creator-list svelte-e12qt1" role="list"></ul></section>`,
  ),
  ue = s(`<div role="listitem"><!></div>`),
  de = s(
    `<section class="result-group svelte-e12qt1" aria-labelledby="tags-heading"><div class="group-header svelte-e12qt1"><h2 id="tags-heading" class="group-title svelte-e12qt1">Tags</h2> <span class="group-count svelte-e12qt1"> </span></div> <div class="chip-cloud svelte-e12qt1" role="list" aria-label="Matching tags"></div></section>`,
  ),
  fe = s(`<a class="tool-name svelte-e12qt1" target="_blank" rel="noopener noreferrer"> </a>`),
  pe = s(`<span class="tool-name svelte-e12qt1"> </span>`),
  me = s(`<span class="status-dot status-live svelte-e12qt1" title="URL is live" aria-label="Live"></span>`),
  he = s(`<span class="status-dot status-dead svelte-e12qt1" title="URL is unreachable" aria-label="Dead"></span>`),
  ge = s(`<p class="tool-desc svelte-e12qt1"> </p>`),
  M = s(`<span class="tool-source-sep svelte-e12qt1" aria-hidden="true">·</span> <!>`, 1),
  N = s(
    `<div class="tool-source svelte-e12qt1"><span class="tool-source-label svelte-e12qt1">from</span> <a class="tool-video-link svelte-e12qt1"> </a> <!></div>`,
  ),
  P = s(
    `<li class="tool-item svelte-e12qt1"><div class="tool-header svelte-e12qt1"><div class="tool-name-row svelte-e12qt1"><!> <span class="tool-type svelte-e12qt1"> </span> <!></div> <!></div> <!> <!></li>`,
  ),
  F = s(
    `<section class="result-group svelte-e12qt1" aria-labelledby="tools-heading"><div class="group-header svelte-e12qt1"><h2 id="tools-heading" class="group-title svelte-e12qt1">Tools</h2> <span class="group-count svelte-e12qt1"> </span></div> <ul class="tool-list svelte-e12qt1" role="list"></ul></section>`,
  ),
  I = s(`<div class="results svelte-e12qt1"><!> <!> <!> <!></div>`),
  L = s(
    `<div class="search-page svelte-e12qt1"><header class="page-header svelte-e12qt1"><div class="header-top svelte-e12qt1"><h1 class="page-title svelte-e12qt1">Search</h1> <!></div> <div class="search-bar svelte-e12qt1"><!></div></header> <!></div>`,
  );
function R(s, R) {
  S(R, !0);
  let _e = () => x(C, `$page`, ve),
    [ve, ye] = y();
  l(() => {
    T();
  });
  let z = d(() => _e().url.searchParams.get(`q`) ?? ``),
    B = d(() => r(z).toLowerCase().trim()),
    V = d(w),
    be = d(E),
    H = d(D),
    U = d(() =>
      r(B) === ``
        ? []
        : r(V).filter(
            (e) =>
              e.title.toLowerCase().includes(r(B)) ||
              e.username.toLowerCase().includes(r(B)) ||
              e.fullName.toLowerCase().includes(r(B)) ||
              e.category.toLowerCase().includes(r(B)) ||
              e.subcategory.toLowerCase().includes(r(B)) ||
              e.tags.some((e) => e.toLowerCase().includes(r(B))),
          ),
    ),
    W = d(() => () => {
      if (r(B) === ``) return [];
      let e = new Map();
      for (let t of r(V))
        if (t.username.toLowerCase().includes(r(B)) || t.fullName.toLowerCase().includes(r(B))) {
          let n = e.get(t.username);
          n ? (n.count += 1) : e.set(t.username, { name: t.username, fullName: t.fullName, count: 1 });
        }
      return Array.from(e.values()).sort((e, t) => t.count - e.count);
    }),
    G = d(() => () => {
      if (r(B) === ``) return [];
      let e = new Set();
      for (let t of r(V)) for (let n of t.tags) n.toLowerCase().includes(r(B)) && e.add(n);
      return Array.from(e).sort((e, t) => e.localeCompare(t));
    }),
    K = d(() =>
      r(B) === ``
        ? []
        : r(be).filter(
            (e) =>
              e.name.toLowerCase().includes(r(B)) ||
              e.description.toLowerCase().includes(r(B)) ||
              e.type.toLowerCase().includes(r(B)),
          ),
    ),
    q = d(() => r(U).length + r(W)().length + r(G)().length + r(K).length),
    J = d(() => r(q) > 0);
  function xe(t) {
    e(`/search?q=` + encodeURIComponent(t.trim()));
  }
  var Y = L();
  c(`e12qt1`, (e) => {
    o(() => {
      u.title = `${r(z) ? `"${r(z)}" — Search` : `Search`} — Dopamine`;
    });
  });
  var X = t(Y),
    Z = t(X),
    Q = b(t(Z), 2),
    Se = (e) => {
      var i = ae(),
        o = t(i),
        s = (e) => {
          var t = re(),
            i = f(t),
            o = v(i, !0),
            s = b(i),
            c = b(s),
            l = v(c, !0);
          a(() => {
            n(o, r(q)), n(s, ` result${r(q) === 1 ? `` : `s`} for `), n(l, r(z));
          }),
            h(e, t);
        },
        c = (e) => {
          var t = ie(),
            i = b(f(t)),
            o = v(i, !0);
          a(() => n(o, r(z))), h(e, t);
        };
      g(o, (e) => {
        r(J) ? e(s) : e(c, -1);
      }),
        p(i),
        h(e, i);
    };
  g(Q, (e) => {
    r(z) && r(H) && e(Se);
  }),
    p(Z);
  var $ = b(Z, 2),
    Ce = t($);
  ne(Ce, {
    get initialValue() {
      return r(z);
    },
    onSubmit: xe,
  }),
    p($),
    p(X);
  var we = b(X, 2),
    Te = (e) => {
      te(e, { label: `Loading index…` });
    },
    Ee = (e) => {
      j(e, { icon: `⌕`, message: `Type something above to search across videos, creators, tags, and tools.` });
    },
    De = (e) => {
      {
        let t = d(() => `No results for "${r(z)}". Try a different keyword.`);
        j(e, {
          icon: `○`,
          get message() {
            return r(t);
          },
        });
      }
    },
    Oe = (e) => {
      var o = I(),
        s = t(o),
        c = (e) => {
          var i = oe(),
            o = t(i),
            s = b(t(o), 2),
            c = v(s, !0);
          p(o);
          var l = b(o, 2);
          O(l, {
            get items() {
              return r(U);
            },
          }),
            p(i),
            a(() => n(c, r(U).length)),
            h(e, i);
        };
      g(s, (e) => {
        r(U).length > 0 && e(c);
      });
      var l = b(s, 2),
        u = (e) => {
          var o = le(),
            s = t(o),
            c = b(t(s), 2),
            l = v(c, !0);
          p(s);
          var u = b(s, 2);
          i(
            u,
            21,
            () => r(W)(),
            (e) => e.name,
            (e, i) => {
              var o = ce(),
                s = t(o);
              A(s, {
                get name() {
                  return r(i).name;
                },
                get fullName() {
                  return r(i).fullName;
                },
              });
              var c = b(s, 2),
                l = (e) => {
                  var t = se(),
                    o = v(t, !0);
                  a(() => n(o, r(i).fullName)), h(e, t);
                };
              g(c, (e) => {
                r(i).fullName && r(i).fullName !== r(i).name && e(l);
              });
              var u = b(c, 2),
                d = v(u);
              p(o), a(() => n(d, `${r(i).count ?? ``} ${r(i).count === 1 ? `video` : `videos`}`)), h(e, o);
            },
          ),
            p(u),
            p(o),
            a((e) => n(l, e), [() => r(W)().length]),
            h(e, o);
        },
        _ = d(() => r(W)().length > 0);
      g(l, (e) => {
        r(_) && e(u);
      });
      var y = b(l, 2),
        x = (e) => {
          var o = de(),
            s = t(o),
            c = b(t(s), 2),
            l = v(c, !0);
          p(s);
          var u = b(s, 2);
          i(
            u,
            20,
            () => r(G)(),
            (e) => e,
            (e, n) => {
              var r = ue(),
                i = t(r);
              k(i, {
                get tag() {
                  return n;
                },
                size: `md`,
              }),
                p(r),
                h(e, r);
            },
          ),
            p(u),
            p(o),
            a((e) => n(l, e), [() => r(G)().length]),
            h(e, o);
        },
        S = d(() => r(G)().length > 0);
      g(y, (e) => {
        r(S) && e(x);
      });
      var C = b(y, 2),
        w = (e) => {
          var o = F(),
            s = t(o),
            c = b(t(s), 2),
            l = v(c, !0);
          p(s);
          var u = b(s, 2);
          i(
            u,
            21,
            () => r(K),
            (e) => e.name + e.videoId,
            (e, i) => {
              var o = P(),
                s = t(o),
                c = t(s),
                l = t(c),
                u = (e) => {
                  var t = fe(),
                    o = v(t, !0);
                  a(() => {
                    m(t, `href`, r(i).url), m(t, `title`, r(i).url), n(o, r(i).name);
                  }),
                    h(e, t);
                },
                d = (e) => {
                  var t = pe(),
                    o = v(t, !0);
                  a(() => n(o, r(i).name)), h(e, t);
                };
              g(l, (e) => {
                r(i).url ? e(u) : e(d, -1);
              });
              var _ = b(l, 2),
                y = v(_, !0),
                x = b(_, 2),
                S = (e) => {
                  var t = me();
                  h(e, t);
                },
                C = (e) => {
                  var t = he();
                  h(e, t);
                };
              g(x, (e) => {
                r(i).urlStatus === `live` ? e(S) : r(i).urlStatus === `dead` && e(C, 1);
              }),
                p(c);
              var w = b(c, 2),
                T = (e) => {
                  ee(e, {
                    get cat() {
                      return r(i).category;
                    },
                    size: `sm`,
                  });
                };
              g(w, (e) => {
                r(i).category && e(T);
              }),
                p(s);
              var E = b(s, 2),
                D = (e) => {
                  var t = ge(),
                    o = v(t, !0);
                  a(() => n(o, r(i).description)), h(e, t);
                };
              g(E, (e) => {
                r(i).description && e(D);
              });
              var O = b(E, 2),
                k = (e) => {
                  var o = N(),
                    s = b(t(o), 2),
                    c = v(s, !0),
                    l = b(s, 2),
                    u = (e) => {
                      var t = M(),
                        n = b(f(t), 2);
                      A(n, {
                        get name() {
                          return r(i).username;
                        },
                      }),
                        h(e, t);
                    };
                  g(l, (e) => {
                    r(i).username && e(u);
                  }),
                    p(o),
                    a(
                      (e) => {
                        m(s, `href`, e), n(c, r(i).videoTitle || r(i).videoId);
                      },
                      [() => `/video/${encodeURIComponent(r(i).videoId)}`],
                    ),
                    h(e, o);
                };
              g(O, (e) => {
                r(i).videoId && e(k);
              }),
                p(o),
                a(() => n(y, r(i).type)),
                h(e, o);
            },
          ),
            p(u),
            p(o),
            a(() => n(l, r(K).length)),
            h(e, o);
        };
      g(C, (e) => {
        r(K).length > 0 && e(w);
      }),
        p(o),
        h(e, o);
    };
  g(we, (e) => {
    r(H) ? (r(B) === `` ? e(Ee, 1) : r(J) ? e(Oe, -1) : e(De, 2)) : e(Te);
  }),
    p(Y),
    h(s, Y),
    _(),
    ye();
}
export { R as component };
