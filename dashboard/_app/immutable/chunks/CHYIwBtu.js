import "./kArhq8yi.js";
import {
  $ as e,
  A as t,
  B as n,
  D as r,
  E as i,
  J as a,
  M as o,
  N as s,
  Y as c,
  at as l,
  ct as u,
  et as d,
  ft as f,
  h as p,
  i as m,
  j as h,
  k as g,
  l as _,
  lt as v,
  nt as y,
  ot as b,
  rt as x,
  ut as S,
} from "./CEmUP5mX.js";
import { a as C, l as w, o as T, s as E, t as D } from "./0vcjkheO.js";
import { n as O, t as ee } from "./BL7Dt3S9.js";
import { t as te } from "./DwRsNz5n.js";
import { t as ne } from "./BdMPQOve.js";
import { f as re } from "./CoKja0Ud.js";
import { t as k } from "./BIccyu6W.js";
var A = s(`<div class="thumb-placeholder svelte-t34n65" aria-hidden="true"> </div>`),
  j = s(`<div class="overlay-src svelte-t34n65"> </div>`),
  M = s(`<div class="overlay-dur svelte-t34n65"> </div>`),
  N = s(`<div class="tags-row svelte-t34n65"></div>`),
  ie = s(
    `<span class="footer-meta svelte-t34n65"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="vertical-align:middle;opacity:0.6"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"></path></svg> </span>`,
  ),
  ae = s(
    `<article class="video-card svelte-t34n65"><div class="thumb-wrap svelte-t34n65"><!> <div class="overlay-cat svelte-t34n65"><!></div> <!> <!></div> <div class="card-body svelte-t34n65"><h3 class="title svelte-t34n65"><a class="title-link svelte-t34n65"> </a></h3> <div class="meta-row svelte-t34n65"><!></div> <!> <!> <div class="footer-row svelte-t34n65"><span class="footer-meta svelte-t34n65"> </span> <!> <!></div></div></article>`,
  );
function P(o, s) {
  S(s, !0);
  let c = u(() => s.record.tags.slice(0, 5)),
    l = u(() => (s.record.appliesTo ?? []).slice(0, 5)),
    d = u(() => T(s.record.durationSec)),
    m = u(() => C(s.record.date)),
    _ = u(() => E(s.record.likes));
  var b = ae(),
    k = e(b),
    P = e(k),
    F = (e) => {
      re(e, {
        get src() {
          return s.record.thumb;
        },
        get alt() {
          return s.record.title;
        },
        classes: `thumb-img`,
      });
    },
    I = (e) => {
      var n = A(),
        r = y(n, !0);
      a((e) => t(r, e), [() => w(s.record.source)]), h(e, n);
    };
  g(P, (e) => {
    s.record.thumb ? e(F) : e(I, -1);
  });
  var L = x(P, 2),
    R = e(L);
  D(R, {
    get cat() {
      return s.record.category;
    },
  }),
    f(L);
  var z = x(L, 2),
    B = (e) => {
      var n = j(),
        r = y(n, !0);
      a((e) => t(r, e), [() => w(s.record.source)]), h(e, n);
    };
  g(z, (e) => {
    s.record.source && s.record.source !== `instagram` && e(B);
  });
  var V = x(z, 2),
    H = (e) => {
      var r = M(),
        i = y(r, !0);
      a(() => t(i, n(d))), h(e, r);
    };
  g(V, (e) => {
    s.record.durationSec > 0 && e(H);
  }),
    f(k);
  var U = x(k, 2),
    W = e(U),
    G = e(W),
    K = y(G, !0);
  f(W);
  var q = x(W, 2),
    oe = e(q);
  ee(oe, {
    get name() {
      return s.record.username;
    },
    get fullName() {
      return s.record.fullName;
    },
  }),
    f(q);
  var J = x(q, 2),
    se = (e) => {
      var t = N();
      i(
        t,
        21,
        () => n(c),
        r,
        (e, t) => {
          O(e, {
            get tag() {
              return n(t);
            },
          });
        },
      ),
        f(t),
        h(e, t);
    };
  g(J, (e) => {
    n(c).length > 0 && e(se);
  });
  var Y = x(J, 2),
    ce = (e) => {
      var t = N();
      i(
        t,
        21,
        () => n(l),
        r,
        (e, t) => {
          te(e, {
            get project() {
              return n(t);
            },
          });
        },
      ),
        f(t),
        h(e, t);
    };
  g(Y, (e) => {
    n(l).length > 0 && e(ce);
  });
  var X = x(Y, 2),
    Z = e(X),
    le = y(Z, !0),
    Q = x(Z, 2),
    $ = (r) => {
      var i = ie(),
        o = x(e(i));
      f(i), a(() => t(o, ` ${n(_) ?? ``}`)), h(r, i);
    };
  g(Q, (e) => {
    s.record.likes > 0 && e($);
  });
  var ue = x(Q, 2);
  ne(ue, {
    get score() {
      return s.record.verification;
    },
    get confidence() {
      return s.record.confidence;
    },
    size: `dot`,
  }),
    f(X),
    f(U),
    f(b),
    a(
      (e) => {
        p(G, `href`, e), t(K, s.record.title), t(le, n(m));
      },
      [() => `/video/` + encodeURIComponent(s.record.id)],
    ),
    h(o, b),
    v();
}
var F = s(`<div class="sentinel svelte-16xszx7" aria-hidden="true"></div>`),
  I = s(`<div class="grid svelte-16xszx7"></div> <!>`, 1);
function L(e, t) {
  S(t, !0);
  let r = m(t, `emptyMessage`, 3, `No videos found.`),
    a = b(48);
  c(() => {
    t.items, l(a, 48);
  });
  let s = u(() => t.items.slice(0, n(a))),
    p = u(() => n(a) < t.items.length),
    y = b(void 0);
  c(() => {
    if (!n(y) || !n(p)) return;
    let e = new IntersectionObserver(
      (e) => {
        e[0]?.isIntersecting && l(a, Math.min(n(a) + 48, t.items.length), !0);
      },
      { rootMargin: `200px` },
    );
    return e.observe(n(y)), () => e.disconnect();
  });
  var C = o(),
    w = d(C),
    T = (e) => {
      k(e, {
        get message() {
          return r();
        },
      });
    },
    E = (e) => {
      var t = I(),
        r = d(t);
      i(
        r,
        21,
        () => n(s),
        (e) => e.id,
        (e, t) => {
          P(e, {
            get record() {
              return n(t);
            },
          });
        },
      ),
        f(r);
      var a = x(r, 2),
        o = (e) => {
          var t = F();
          _(
            t,
            (e) => l(y, e),
            () => n(y),
          ),
            h(e, t);
        };
      g(a, (e) => {
        n(p) && e(o);
      }),
        h(e, t);
    };
  g(w, (e) => {
    t.items.length === 0 ? e(T) : e(E, -1);
  }),
    h(e, C),
    v();
}
export { L as t };
