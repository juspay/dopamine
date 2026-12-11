import {
  A as e,
  At as t,
  Et as n,
  H as r,
  N as i,
  Tt as a,
  U as o,
  W as s,
  a as c,
  at as l,
  bt as u,
  et as d,
  ht as f,
  k as p,
  m,
  mt as h,
  nt as g,
  rt as _,
  t as v,
  tt as y,
  vt as b,
  wt as x,
  z as S,
} from "./BKwz_nvs.js";
import { c as C, f as w, l as T, t as E, u as D } from "./DaeDngYe.js";
import { n as O, t as ee } from "./DsmJiE0o.js";
import { t as te } from "./BUwSvgKs.js";
import { t as ne } from "./Bl0eYjtW.js";
import { t as re } from "./D3SttYcm.js";
import { t as k } from "./DkpxtNth.js";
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
  n(s, !0);
  let c = x(() => s.record.tags.slice(0, 5)),
    u = x(() => (s.record.appliesTo ?? []).slice(0, 5)),
    f = x(() => T(s.record.durationSec)),
    v = x(() => C(s.record.date)),
    y = x(() => D(s.record.likes));
  var b = ae(),
    k = d(b),
    P = d(k),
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
      var t = A(),
        n = g(t, !0);
      h((e) => S(n, e), [() => w(s.record.source)]), r(e, t);
    };
  i(P, (e) => {
    s.record.thumb ? e(F) : e(I, -1);
  });
  var L = _(P, 2),
    R = d(L);
  E(R, {
    get cat() {
      return s.record.category;
    },
  }),
    t(L);
  var z = _(L, 2),
    B = (e) => {
      var t = j(),
        n = g(t, !0);
      h((e) => S(n, e), [() => w(s.record.source)]), r(e, t);
    };
  i(z, (e) => {
    s.record.source && s.record.source !== `instagram` && e(B);
  });
  var V = _(z, 2),
    H = (e) => {
      var t = M(),
        n = g(t, !0);
      h(() => S(n, l(f))), r(e, t);
    };
  i(V, (e) => {
    s.record.durationSec > 0 && e(H);
  }),
    t(k);
  var U = _(k, 2),
    W = d(U),
    G = d(W),
    K = g(G, !0);
  t(W);
  var q = _(W, 2),
    oe = d(q);
  ee(oe, {
    get name() {
      return s.record.username;
    },
    get fullName() {
      return s.record.fullName;
    },
  }),
    t(q);
  var J = _(q, 2),
    se = (n) => {
      var i = N();
      p(
        i,
        21,
        () => l(c),
        e,
        (e, t) => {
          O(e, {
            get tag() {
              return l(t);
            },
          });
        },
      ),
        t(i),
        r(n, i);
    };
  i(J, (e) => {
    l(c).length > 0 && e(se);
  });
  var Y = _(J, 2),
    ce = (n) => {
      var i = N();
      p(
        i,
        21,
        () => l(u),
        e,
        (e, t) => {
          te(e, {
            get project() {
              return l(t);
            },
          });
        },
      ),
        t(i),
        r(n, i);
    };
  i(Y, (e) => {
    l(u).length > 0 && e(ce);
  });
  var X = _(Y, 2),
    Z = d(X),
    le = g(Z, !0),
    Q = _(Z, 2),
    $ = (e) => {
      var n = ie(),
        i = _(d(n));
      t(n), h(() => S(i, ` ${l(y) ?? ``}`)), r(e, n);
    };
  i(Q, (e) => {
    s.record.likes > 0 && e($);
  });
  var ue = _(Q, 2);
  ne(ue, {
    get score() {
      return s.record.verification;
    },
    get confidence() {
      return s.record.confidence;
    },
    size: `dot`,
  }),
    t(X),
    t(U),
    t(b),
    h(
      (e) => {
        m(G, `href`, e), S(K, s.record.title), S(le, l(v));
      },
      [() => `/video/` + encodeURIComponent(s.record.id)],
    ),
    r(o, b),
    a();
}
var F = s(`<div class="sentinel svelte-16xszx7" aria-hidden="true"></div>`),
  I = s(`<div class="grid svelte-16xszx7"></div> <!>`, 1);
function L(e, s) {
  n(s, !0);
  let d = v(s, `emptyMessage`, 3, `No videos found.`),
    m = u(48);
  f(() => {
    s.items, b(m, 48);
  });
  let h = x(() => s.items.slice(0, l(m))),
    g = x(() => l(m) < s.items.length),
    S = u(void 0);
  f(() => {
    if (!l(S) || !l(g)) return;
    let e = new IntersectionObserver(
      (e) => {
        e[0]?.isIntersecting && b(m, Math.min(l(m) + 48, s.items.length), !0);
      },
      { rootMargin: `200px` },
    );
    return (e.observe(l(S)), () => e.disconnect());
  });
  var C = o(),
    w = y(C),
    T = (e) => {
      k(e, {
        get message() {
          return d();
        },
      });
    },
    E = (e) => {
      var n = I(),
        a = y(n);
      p(
        a,
        21,
        () => l(h),
        (e) => e.id,
        (e, t) => {
          P(e, {
            get record() {
              return l(t);
            },
          });
        },
      ),
        t(a);
      var o = _(a, 2),
        s = (e) => {
          var t = F();
          c(
            t,
            (e) => b(S, e),
            () => l(S),
          ),
            r(e, t);
        };
      i(o, (e) => {
        l(g) && e(s);
      }),
        r(e, n);
    };
  i(w, (e) => {
    s.items.length === 0 ? e(T) : e(E, -1);
  }),
    r(e, C),
    a();
}
export { L as t };
