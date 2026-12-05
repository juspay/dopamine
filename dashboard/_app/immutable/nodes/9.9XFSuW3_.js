import {
  Et as e,
  H as t,
  N as n,
  Q as r,
  Tt as i,
  W as a,
  at as o,
  et as s,
  ft as c,
  ht as l,
  k as u,
  kt as d,
  m as f,
  mt as p,
  nt as m,
  rt as h,
  tt as g,
  w as _,
  wt as v,
  z as y,
} from "../chunks/D8rp-yav.js";
import "../chunks/DgKB3CG3.js";
import { t as b } from "../chunks/Bv_HcChB.js";
import { t as x } from "../chunks/DAy10oIx.js";
import { a as S, d as C, i as w, o as T } from "../chunks/D0gNssjx.js";
import { t as E } from "../chunks/B8drAlxH.js";
import { n as D, t as O } from "../chunks/JUhaBlfR.js";
import { t as ee } from "../chunks/DjyBsSpb.js";
import { t as k } from "../chunks/D6bBbTVC.js";
import { t as A } from "../chunks/CWKuQVmE.js";
import { t as te } from "../chunks/BJ39s3nm.js";
var ne = a(`<strong> </strong> <em class="query-echo svelte-e12qt1"> </em>`, 1),
  re = a(`No results for <em class="query-echo svelte-e12qt1"> </em>`, 1),
  ie = a(`<p class="summary svelte-e12qt1" role="status" aria-live="polite"><!></p>`),
  ae = a(
    `<section class="result-group svelte-e12qt1" aria-labelledby="videos-heading"><div class="group-header svelte-e12qt1"><h2 id="videos-heading" class="group-title svelte-e12qt1">Videos</h2> <span class="group-count svelte-e12qt1"> </span></div> <!></section>`,
  ),
  j = a(`<span class="creator-fullname svelte-e12qt1"> </span>`),
  oe = a(
    `<li class="creator-item svelte-e12qt1"><!> <!> <span class="creator-video-count svelte-e12qt1"> </span></li>`,
  ),
  se = a(
    `<section class="result-group svelte-e12qt1" aria-labelledby="creators-heading"><div class="group-header svelte-e12qt1"><h2 id="creators-heading" class="group-title svelte-e12qt1">Creators</h2> <span class="group-count svelte-e12qt1"> </span></div> <ul class="creator-list svelte-e12qt1" role="list"></ul></section>`,
  ),
  M = a(`<div role="listitem"><!></div>`),
  N = a(
    `<section class="result-group svelte-e12qt1" aria-labelledby="tags-heading"><div class="group-header svelte-e12qt1"><h2 id="tags-heading" class="group-title svelte-e12qt1">Tags</h2> <span class="group-count svelte-e12qt1"> </span></div> <div class="chip-cloud svelte-e12qt1" role="list" aria-label="Matching tags"></div></section>`,
  ),
  ce = a(`<a class="tool-name svelte-e12qt1" target="_blank" rel="noopener noreferrer"> </a>`),
  le = a(`<span class="tool-name svelte-e12qt1"> </span>`),
  ue = a(`<span class="status-dot status-live svelte-e12qt1" title="URL is live" aria-label="Live"></span>`),
  de = a(`<span class="status-dot status-dead svelte-e12qt1" title="URL is unreachable" aria-label="Dead"></span>`),
  fe = a(`<p class="tool-desc svelte-e12qt1"> </p>`),
  pe = a(`<span class="tool-source-sep svelte-e12qt1" aria-hidden="true">·</span> <!>`, 1),
  P = a(
    `<div class="tool-source svelte-e12qt1"><span class="tool-source-label svelte-e12qt1">from</span> <a class="tool-video-link svelte-e12qt1"> </a> <!></div>`,
  ),
  F = a(
    `<li class="tool-item svelte-e12qt1"><div class="tool-header svelte-e12qt1"><div class="tool-name-row svelte-e12qt1"><!> <span class="tool-type svelte-e12qt1"> </span> <!></div> <!></div> <!> <!></li>`,
  ),
  I = a(
    `<section class="result-group svelte-e12qt1" aria-labelledby="tools-heading"><div class="group-header svelte-e12qt1"><h2 id="tools-heading" class="group-title svelte-e12qt1">Tools</h2> <span class="group-count svelte-e12qt1"> </span></div> <ul class="tool-list svelte-e12qt1" role="list"></ul></section>`,
  ),
  L = a(`<div class="results svelte-e12qt1"><!> <!> <!> <!></div>`),
  R = a(
    `<div class="search-page svelte-e12qt1"><header class="page-header svelte-e12qt1"><div class="header-top svelte-e12qt1"><h1 class="page-title svelte-e12qt1">Search</h1> <!></div> <div class="search-bar svelte-e12qt1"><!></div></header> <!></div>`,
  );
function z(a, z) {
  e(z, !0),
    l(() => {
      C();
    });
  let B = v(() => x.url.searchParams.get(`q`) ?? ``),
    V = v(() => o(B).toLowerCase().trim()),
    H = v(S),
    me = v(w),
    U = v(T),
    W = v(() =>
      o(V) === ``
        ? []
        : o(H).filter(
            (e) =>
              e.title.toLowerCase().includes(o(V)) ||
              e.username.toLowerCase().includes(o(V)) ||
              e.fullName.toLowerCase().includes(o(V)) ||
              e.category.toLowerCase().includes(o(V)) ||
              e.subcategory.toLowerCase().includes(o(V)) ||
              e.tags.some((e) => e.toLowerCase().includes(o(V))),
          ),
    ),
    G = v(() => () => {
      if (o(V) === ``) return [];
      let e = new Map();
      for (let t of o(H))
        if (t.username.toLowerCase().includes(o(V)) || t.fullName.toLowerCase().includes(o(V))) {
          let n = e.get(t.username);
          n ? (n.count += 1) : e.set(t.username, { name: t.username, fullName: t.fullName, count: 1 });
        }
      return Array.from(e.values()).sort((e, t) => t.count - e.count);
    }),
    K = v(() => () => {
      if (o(V) === ``) return [];
      let e = new Set();
      for (let t of o(H)) for (let n of t.tags) n.toLowerCase().includes(o(V)) && e.add(n);
      return Array.from(e).sort((e, t) => e.localeCompare(t));
    }),
    q = v(() =>
      o(V) === ``
        ? []
        : o(me).filter(
            (e) =>
              e.name.toLowerCase().includes(o(V)) ||
              e.description.toLowerCase().includes(o(V)) ||
              e.type.toLowerCase().includes(o(V)),
          ),
    ),
    J = v(() => o(W).length + o(G)().length + o(K)().length + o(q).length),
    Y = v(() => o(J) > 0);
  function he(e) {
    b(`/search?q=` + encodeURIComponent(e.trim()));
  }
  var X = R();
  _(`e12qt1`, (e) => {
    c(() => {
      r.title = `${o(B) ? `"${o(B)}" — Search` : `Search`} — Dopamine`;
    });
  });
  var Z = s(X),
    Q = s(Z),
    ge = h(s(Q), 2),
    _e = (e) => {
      var r = ie(),
        i = s(r),
        a = (e) => {
          var n = ne(),
            r = g(n),
            i = m(r, !0),
            a = h(r),
            s = h(a),
            c = m(s, !0);
          p(() => {
            y(i, o(J)), y(a, ` result${o(J) === 1 ? `` : `s`} for `), y(c, o(B));
          }),
            t(e, n);
        },
        c = (e) => {
          var n = re(),
            r = h(g(n)),
            i = m(r, !0);
          p(() => y(i, o(B))), t(e, n);
        };
      n(i, (e) => {
        o(Y) ? e(a) : e(c, -1);
      }),
        d(r),
        t(e, r);
    };
  n(ge, (e) => {
    o(B) && o(U) && e(_e);
  }),
    d(Q);
  var $ = h(Q, 2),
    ve = s($);
  te(ve, {
    get initialValue() {
      return o(B);
    },
    onSubmit: he,
  }),
    d($),
    d(Z);
  var ye = h(Z, 2),
    be = (e) => {
      k(e, { label: `Loading index…` });
    },
    xe = (e) => {
      A(e, { icon: `⌕`, message: `Type something above to search across videos, creators, tags, and tools.` });
    },
    Se = (e) => {
      {
        let t = v(() => `No results for "${o(B)}". Try a different keyword.`);
        A(e, {
          icon: `○`,
          get message() {
            return o(t);
          },
        });
      }
    },
    Ce = (e) => {
      var r = L(),
        i = s(r),
        a = (e) => {
          var n = ae(),
            r = s(n),
            i = h(s(r), 2),
            a = m(i, !0);
          d(r);
          var c = h(r, 2);
          E(c, {
            get items() {
              return o(W);
            },
          }),
            d(n),
            p(() => y(a, o(W).length)),
            t(e, n);
        };
      n(i, (e) => {
        o(W).length > 0 && e(a);
      });
      var c = h(i, 2),
        l = (e) => {
          var r = se(),
            i = s(r),
            a = h(s(i), 2),
            c = m(a, !0);
          d(i);
          var l = h(i, 2);
          u(
            l,
            21,
            () => o(G)(),
            (e) => e.name,
            (e, r) => {
              var i = oe(),
                a = s(i);
              O(a, {
                get name() {
                  return o(r).name;
                },
                get fullName() {
                  return o(r).fullName;
                },
              });
              var c = h(a, 2),
                l = (e) => {
                  var n = j(),
                    i = m(n, !0);
                  p(() => y(i, o(r).fullName)), t(e, n);
                };
              n(c, (e) => {
                o(r).fullName && o(r).fullName !== o(r).name && e(l);
              });
              var u = h(c, 2),
                f = m(u);
              d(i), p(() => y(f, `${o(r).count ?? ``} ${o(r).count === 1 ? `video` : `videos`}`)), t(e, i);
            },
          ),
            d(l),
            d(r),
            p((e) => y(c, e), [() => o(G)().length]),
            t(e, r);
        },
        _ = v(() => o(G)().length > 0);
      n(c, (e) => {
        o(_) && e(l);
      });
      var b = h(c, 2),
        x = (e) => {
          var n = N(),
            r = s(n),
            i = h(s(r), 2),
            a = m(i, !0);
          d(r);
          var c = h(r, 2);
          u(
            c,
            20,
            () => o(K)(),
            (e) => e,
            (e, n) => {
              var r = M(),
                i = s(r);
              D(i, {
                get tag() {
                  return n;
                },
                size: `md`,
              }),
                d(r),
                t(e, r);
            },
          ),
            d(c),
            d(n),
            p((e) => y(a, e), [() => o(K)().length]),
            t(e, n);
        },
        S = v(() => o(K)().length > 0);
      n(b, (e) => {
        o(S) && e(x);
      });
      var C = h(b, 2),
        w = (e) => {
          var r = I(),
            i = s(r),
            a = h(s(i), 2),
            c = m(a, !0);
          d(i);
          var l = h(i, 2);
          u(
            l,
            21,
            () => o(q),
            (e) => e.name + e.videoId,
            (e, r) => {
              var i = F(),
                a = s(i),
                c = s(a),
                l = s(c),
                u = (e) => {
                  var n = ce(),
                    i = m(n, !0);
                  p(() => {
                    f(n, `href`, o(r).url), f(n, `title`, o(r).url), y(i, o(r).name);
                  }),
                    t(e, n);
                },
                _ = (e) => {
                  var n = le(),
                    i = m(n, !0);
                  p(() => y(i, o(r).name)), t(e, n);
                };
              n(l, (e) => {
                o(r).url ? e(u) : e(_, -1);
              });
              var v = h(l, 2),
                b = m(v, !0),
                x = h(v, 2),
                S = (e) => {
                  var n = ue();
                  t(e, n);
                },
                C = (e) => {
                  var n = de();
                  t(e, n);
                };
              n(x, (e) => {
                o(r).urlStatus === `live` ? e(S) : o(r).urlStatus === `dead` && e(C, 1);
              }),
                d(c);
              var w = h(c, 2),
                T = (e) => {
                  ee(e, {
                    get cat() {
                      return o(r).category;
                    },
                    size: `sm`,
                  });
                };
              n(w, (e) => {
                o(r).category && e(T);
              }),
                d(a);
              var E = h(a, 2),
                D = (e) => {
                  var n = fe(),
                    i = m(n, !0);
                  p(() => y(i, o(r).description)), t(e, n);
                };
              n(E, (e) => {
                o(r).description && e(D);
              });
              var k = h(E, 2),
                A = (e) => {
                  var i = P(),
                    a = h(s(i), 2),
                    c = m(a, !0),
                    l = h(a, 2),
                    u = (e) => {
                      var n = pe(),
                        i = h(g(n), 2);
                      O(i, {
                        get name() {
                          return o(r).username;
                        },
                      }),
                        t(e, n);
                    };
                  n(l, (e) => {
                    o(r).username && e(u);
                  }),
                    d(i),
                    p(
                      (e) => {
                        f(a, `href`, e), y(c, o(r).videoTitle || o(r).videoId);
                      },
                      [() => `/video/${encodeURIComponent(o(r).videoId)}`],
                    ),
                    t(e, i);
                };
              n(k, (e) => {
                o(r).videoId && e(A);
              }),
                d(i),
                p(() => y(b, o(r).type)),
                t(e, i);
            },
          ),
            d(l),
            d(r),
            p(() => y(c, o(q).length)),
            t(e, r);
        };
      n(C, (e) => {
        o(q).length > 0 && e(w);
      }),
        d(r),
        t(e, r);
    };
  n(ye, (e) => {
    o(U) ? (o(V) === `` ? e(xe, 1) : o(Y) ? e(Ce, -1) : e(Se, 2)) : e(be);
  }),
    d(X),
    t(a, X),
    i();
}
export { z as component };
