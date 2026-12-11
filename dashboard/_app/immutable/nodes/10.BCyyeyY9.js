import {
  At as e,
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
  m as f,
  mt as p,
  nt as m,
  rt as h,
  tt as g,
  w as _,
  wt as v,
  z as y,
} from "../chunks/BKwz_nvs.js";
import "../chunks/rK8GScyv.js";
import { t as b } from "../chunks/DRB6VaTA.js";
import { t as x } from "../chunks/B7cbjud-.js";
import { a as S, d as C, i as w, o as T } from "../chunks/Cp8cBDAh.js";
import { t as E } from "../chunks/DcsRuWEA.js";
import { n as D, t as O } from "../chunks/DsmJiE0o.js";
import { t as ee } from "../chunks/DaeDngYe.js";
import { t as k } from "../chunks/BfrR8zlL.js";
import { t as A } from "../chunks/DkpxtNth.js";
import { t as te } from "../chunks/CBrfjL3q.js";
var ne = o(`<strong> </strong> <em class="query-echo svelte-e12qt1"> </em>`, 1),
  re = o(`No results for <em class="query-echo svelte-e12qt1"> </em>`, 1),
  ie = o(`<p class="summary svelte-e12qt1" role="status" aria-live="polite"><!></p>`),
  ae = o(
    `<section class="result-group svelte-e12qt1" aria-labelledby="videos-heading"><div class="group-header svelte-e12qt1"><h2 id="videos-heading" class="group-title svelte-e12qt1">Videos</h2> <span class="group-count svelte-e12qt1"> </span></div> <!></section>`,
  ),
  j = o(`<span class="creator-fullname svelte-e12qt1"> </span>`),
  oe = o(
    `<li class="creator-item svelte-e12qt1"><!> <!> <span class="creator-video-count svelte-e12qt1"> </span></li>`,
  ),
  se = o(
    `<section class="result-group svelte-e12qt1" aria-labelledby="creators-heading"><div class="group-header svelte-e12qt1"><h2 id="creators-heading" class="group-title svelte-e12qt1">Creators</h2> <span class="group-count svelte-e12qt1"> </span></div> <ul class="creator-list svelte-e12qt1" role="list"></ul></section>`,
  ),
  M = o(`<div role="listitem"><!></div>`),
  N = o(
    `<section class="result-group svelte-e12qt1" aria-labelledby="tags-heading"><div class="group-header svelte-e12qt1"><h2 id="tags-heading" class="group-title svelte-e12qt1">Tags</h2> <span class="group-count svelte-e12qt1"> </span></div> <div class="chip-cloud svelte-e12qt1" role="list" aria-label="Matching tags"></div></section>`,
  ),
  ce = o(`<a class="tool-name svelte-e12qt1" target="_blank" rel="noopener noreferrer"> </a>`),
  le = o(`<span class="tool-name svelte-e12qt1"> </span>`),
  ue = o(`<span class="status-dot status-live svelte-e12qt1" title="URL is live" aria-label="Live"></span>`),
  de = o(`<span class="status-dot status-dead svelte-e12qt1" title="URL is unreachable" aria-label="Dead"></span>`),
  fe = o(`<p class="tool-desc svelte-e12qt1"> </p>`),
  pe = o(`<span class="tool-source-sep svelte-e12qt1" aria-hidden="true">·</span> <!>`, 1),
  P = o(
    `<div class="tool-source svelte-e12qt1"><span class="tool-source-label svelte-e12qt1">from</span> <a class="tool-video-link svelte-e12qt1"> </a> <!></div>`,
  ),
  F = o(
    `<li class="tool-item svelte-e12qt1"><div class="tool-header svelte-e12qt1"><div class="tool-name-row svelte-e12qt1"><!> <span class="tool-type svelte-e12qt1"> </span> <!></div> <!></div> <!> <!></li>`,
  ),
  I = o(
    `<section class="result-group svelte-e12qt1" aria-labelledby="tools-heading"><div class="group-header svelte-e12qt1"><h2 id="tools-heading" class="group-title svelte-e12qt1">Tools</h2> <span class="group-count svelte-e12qt1"> </span></div> <ul class="tool-list svelte-e12qt1" role="list"></ul></section>`,
  ),
  L = o(`<div class="results svelte-e12qt1"><!> <!> <!> <!></div>`),
  R = o(
    `<div class="search-page svelte-e12qt1"><header class="page-header svelte-e12qt1"><div class="header-top svelte-e12qt1"><h1 class="page-title svelte-e12qt1">Search</h1> <!></div> <div class="search-bar svelte-e12qt1"><!></div></header> <!></div>`,
  );
function z(o, z) {
  t(z, !0),
    u(() => {
      C();
    });
  let B = v(() => x.url.searchParams.get(`q`) ?? ``),
    V = v(() => s(B).toLowerCase().trim()),
    H = v(S),
    me = v(w),
    U = v(T),
    W = v(() =>
      s(V) === ``
        ? []
        : s(H).filter(
            (e) =>
              e.title.toLowerCase().includes(s(V)) ||
              e.username.toLowerCase().includes(s(V)) ||
              e.fullName.toLowerCase().includes(s(V)) ||
              e.category.toLowerCase().includes(s(V)) ||
              e.subcategory.toLowerCase().includes(s(V)) ||
              e.tags.some((e) => e.toLowerCase().includes(s(V))),
          ),
    ),
    G = v(() => () => {
      if (s(V) === ``) return [];
      let e = new Map();
      for (let t of s(H))
        if (t.username.toLowerCase().includes(s(V)) || t.fullName.toLowerCase().includes(s(V))) {
          let n = e.get(t.username);
          n ? (n.count += 1) : e.set(t.username, { name: t.username, fullName: t.fullName, count: 1 });
        }
      return Array.from(e.values()).sort((e, t) => t.count - e.count);
    }),
    K = v(() => () => {
      if (s(V) === ``) return [];
      let e = new Set();
      for (let t of s(H)) for (let n of t.tags) n.toLowerCase().includes(s(V)) && e.add(n);
      return Array.from(e).sort((e, t) => e.localeCompare(t));
    }),
    q = v(() =>
      s(V) === ``
        ? []
        : s(me).filter(
            (e) =>
              e.name.toLowerCase().includes(s(V)) ||
              e.description.toLowerCase().includes(s(V)) ||
              e.type.toLowerCase().includes(s(V)),
          ),
    ),
    J = v(() => s(W).length + s(G)().length + s(K)().length + s(q).length),
    Y = v(() => s(J) > 0);
  function he(e) {
    b(`/search?q=` + encodeURIComponent(e.trim()));
  }
  var X = R();
  _(`e12qt1`, (e) => {
    l(() => {
      i.title = `${s(B) ? `"${s(B)}" — Search` : `Search`} — Dopamine`;
    });
  });
  var Z = c(X),
    Q = c(Z),
    ge = h(c(Q), 2),
    _e = (t) => {
      var i = ie(),
        a = c(i),
        o = (e) => {
          var t = ne(),
            r = g(t),
            i = m(r, !0),
            a = h(r),
            o = h(a),
            c = m(o, !0);
          p(() => {
            y(i, s(J)), y(a, ` result${s(J) === 1 ? `` : `s`} for `), y(c, s(B));
          }),
            n(e, t);
        },
        l = (e) => {
          var t = re(),
            r = h(g(t)),
            i = m(r, !0);
          p(() => y(i, s(B))), n(e, t);
        };
      r(a, (e) => {
        s(Y) ? e(o) : e(l, -1);
      }),
        e(i),
        n(t, i);
    };
  r(ge, (e) => {
    s(B) && s(U) && e(_e);
  }),
    e(Q);
  var $ = h(Q, 2),
    ve = c($);
  te(ve, {
    get initialValue() {
      return s(B);
    },
    onSubmit: he,
  }),
    e($),
    e(Z);
  var ye = h(Z, 2),
    be = (e) => {
      k(e, { label: `Loading index…` });
    },
    xe = (e) => {
      A(e, { icon: `⌕`, message: `Type something above to search across videos, creators, tags, and tools.` });
    },
    Se = (e) => {
      {
        let t = v(() => `No results for "${s(B)}". Try a different keyword.`);
        A(e, {
          icon: `○`,
          get message() {
            return s(t);
          },
        });
      }
    },
    Ce = (t) => {
      var i = L(),
        a = c(i),
        o = (t) => {
          var r = ae(),
            i = c(r),
            a = h(c(i), 2),
            o = m(a, !0);
          e(i);
          var l = h(i, 2);
          E(l, {
            get items() {
              return s(W);
            },
          }),
            e(r),
            p(() => y(o, s(W).length)),
            n(t, r);
        };
      r(a, (e) => {
        s(W).length > 0 && e(o);
      });
      var l = h(a, 2),
        u = (t) => {
          var i = se(),
            a = c(i),
            o = h(c(a), 2),
            l = m(o, !0);
          e(a);
          var u = h(a, 2);
          d(
            u,
            21,
            () => s(G)(),
            (e) => e.name,
            (t, i) => {
              var a = oe(),
                o = c(a);
              O(o, {
                get name() {
                  return s(i).name;
                },
                get fullName() {
                  return s(i).fullName;
                },
              });
              var l = h(o, 2),
                u = (e) => {
                  var t = j(),
                    r = m(t, !0);
                  p(() => y(r, s(i).fullName)), n(e, t);
                };
              r(l, (e) => {
                s(i).fullName && s(i).fullName !== s(i).name && e(u);
              });
              var d = h(l, 2),
                f = m(d);
              e(a), p(() => y(f, `${s(i).count ?? ``} ${s(i).count === 1 ? `video` : `videos`}`)), n(t, a);
            },
          ),
            e(u),
            e(i),
            p((e) => y(l, e), [() => s(G)().length]),
            n(t, i);
        },
        _ = v(() => s(G)().length > 0);
      r(l, (e) => {
        s(_) && e(u);
      });
      var b = h(l, 2),
        x = (t) => {
          var r = N(),
            i = c(r),
            a = h(c(i), 2),
            o = m(a, !0);
          e(i);
          var l = h(i, 2);
          d(
            l,
            20,
            () => s(K)(),
            (e) => e,
            (t, r) => {
              var i = M(),
                a = c(i);
              D(a, {
                get tag() {
                  return r;
                },
                size: `md`,
              }),
                e(i),
                n(t, i);
            },
          ),
            e(l),
            e(r),
            p((e) => y(o, e), [() => s(K)().length]),
            n(t, r);
        },
        S = v(() => s(K)().length > 0);
      r(b, (e) => {
        s(S) && e(x);
      });
      var C = h(b, 2),
        w = (t) => {
          var i = I(),
            a = c(i),
            o = h(c(a), 2),
            l = m(o, !0);
          e(a);
          var u = h(a, 2);
          d(
            u,
            21,
            () => s(q),
            (e) => e.name + e.videoId,
            (t, i) => {
              var a = F(),
                o = c(a),
                l = c(o),
                u = c(l),
                d = (e) => {
                  var t = ce(),
                    r = m(t, !0);
                  p(() => {
                    f(t, `href`, s(i).url), f(t, `title`, s(i).url), y(r, s(i).name);
                  }),
                    n(e, t);
                },
                _ = (e) => {
                  var t = le(),
                    r = m(t, !0);
                  p(() => y(r, s(i).name)), n(e, t);
                };
              r(u, (e) => {
                s(i).url ? e(d) : e(_, -1);
              });
              var v = h(u, 2),
                b = m(v, !0),
                x = h(v, 2),
                S = (e) => {
                  var t = ue();
                  n(e, t);
                },
                C = (e) => {
                  var t = de();
                  n(e, t);
                };
              r(x, (e) => {
                s(i).urlStatus === `live` ? e(S) : s(i).urlStatus === `dead` && e(C, 1);
              }),
                e(l);
              var w = h(l, 2),
                T = (e) => {
                  ee(e, {
                    get cat() {
                      return s(i).category;
                    },
                    size: `sm`,
                  });
                };
              r(w, (e) => {
                s(i).category && e(T);
              }),
                e(o);
              var E = h(o, 2),
                D = (e) => {
                  var t = fe(),
                    r = m(t, !0);
                  p(() => y(r, s(i).description)), n(e, t);
                };
              r(E, (e) => {
                s(i).description && e(D);
              });
              var k = h(E, 2),
                A = (t) => {
                  var a = P(),
                    o = h(c(a), 2),
                    l = m(o, !0),
                    u = h(o, 2),
                    d = (e) => {
                      var t = pe(),
                        r = h(g(t), 2);
                      O(r, {
                        get name() {
                          return s(i).username;
                        },
                      }),
                        n(e, t);
                    };
                  r(u, (e) => {
                    s(i).username && e(d);
                  }),
                    e(a),
                    p(
                      (e) => {
                        f(o, `href`, e), y(l, s(i).videoTitle || s(i).videoId);
                      },
                      [() => `/video/${encodeURIComponent(s(i).videoId)}`],
                    ),
                    n(t, a);
                };
              r(k, (e) => {
                s(i).videoId && e(A);
              }),
                e(a),
                p(() => y(b, s(i).type)),
                n(t, a);
            },
          ),
            e(u),
            e(i),
            p(() => y(l, s(q).length)),
            n(t, i);
        };
      r(C, (e) => {
        s(q).length > 0 && e(w);
      }),
        e(i),
        n(t, i);
    };
  r(ye, (e) => {
    s(U) ? (s(V) === `` ? e(xe, 1) : s(Y) ? e(Ce, -1) : e(Se, 2)) : e(be);
  }),
    e(X),
    n(o, X),
    a();
}
export { z as component };
