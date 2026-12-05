import {
  A as e,
  Et as t,
  H as n,
  N as r,
  Tt as i,
  U as a,
  W as o,
  a as s,
  at as c,
  bt as l,
  et as u,
  ht as d,
  k as f,
  kt as p,
  m,
  mt as h,
  nt as g,
  rt as _,
  t as v,
  tt as y,
  vt as b,
  wt as x,
  z as S,
} from "./D8rp-yav.js";
import { c as C, f as w, l as T, t as E, u as D } from "./DjyBsSpb.js";
import { n as O, t as ee } from "./JUhaBlfR.js";
import { t as te } from "./BUJwmguD.js";
import { t as ne } from "./DjNPavdx.js";
import { n as re } from "./WW4nuTUe.js";
import { t as k } from "./CWKuQVmE.js";
var A = o(`<div class="thumb-placeholder svelte-t34n65" aria-hidden="true"> </div>`),
  j = o(`<div class="overlay-src svelte-t34n65"> </div>`),
  M = o(`<div class="overlay-dur svelte-t34n65"> </div>`),
  N = o(`<div class="tags-row svelte-t34n65"></div>`),
  ie = o(
    `<span class="footer-meta svelte-t34n65"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="vertical-align:middle;opacity:0.6"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"></path></svg> </span>`,
  ),
  ae = o(
    `<article class="video-card svelte-t34n65"><div class="thumb-wrap svelte-t34n65"><!> <div class="overlay-cat svelte-t34n65"><!></div> <!> <!></div> <div class="card-body svelte-t34n65"><h3 class="title svelte-t34n65"><a class="title-link svelte-t34n65"> </a></h3> <div class="meta-row svelte-t34n65"><!></div> <!> <!> <div class="footer-row svelte-t34n65"><span class="footer-meta svelte-t34n65"> </span> <!> <!></div></div></article>`,
  );
function P(a, o) {
  t(o, !0);
  let s = x(() => o.record.tags.slice(0, 5)),
    l = x(() => (o.record.appliesTo ?? []).slice(0, 5)),
    d = x(() => T(o.record.durationSec)),
    v = x(() => C(o.record.date)),
    y = x(() => D(o.record.likes));
  var b = ae(),
    k = u(b),
    P = u(k),
    F = (e) => {
      re(e, {
        get src() {
          return o.record.thumb;
        },
        get alt() {
          return o.record.title;
        },
        classes: `thumb-img`,
      });
    },
    I = (e) => {
      var t = A(),
        r = g(t, !0);
      h((e) => S(r, e), [() => w(o.record.source)]), n(e, t);
    };
  r(P, (e) => {
    o.record.thumb ? e(F) : e(I, -1);
  });
  var L = _(P, 2),
    R = u(L);
  E(R, {
    get cat() {
      return o.record.category;
    },
  }),
    p(L);
  var z = _(L, 2),
    B = (e) => {
      var t = j(),
        r = g(t, !0);
      h((e) => S(r, e), [() => w(o.record.source)]), n(e, t);
    };
  r(z, (e) => {
    o.record.source && o.record.source !== `instagram` && e(B);
  });
  var V = _(z, 2),
    H = (e) => {
      var t = M(),
        r = g(t, !0);
      h(() => S(r, c(d))), n(e, t);
    };
  r(V, (e) => {
    o.record.durationSec > 0 && e(H);
  }),
    p(k);
  var U = _(k, 2),
    W = u(U),
    G = u(W),
    K = g(G, !0);
  p(W);
  var q = _(W, 2),
    oe = u(q);
  ee(oe, {
    get name() {
      return o.record.username;
    },
    get fullName() {
      return o.record.fullName;
    },
  }),
    p(q);
  var J = _(q, 2),
    se = (t) => {
      var r = N();
      f(
        r,
        21,
        () => c(s),
        e,
        (e, t) => {
          O(e, {
            get tag() {
              return c(t);
            },
          });
        },
      ),
        p(r),
        n(t, r);
    };
  r(J, (e) => {
    c(s).length > 0 && e(se);
  });
  var Y = _(J, 2),
    ce = (t) => {
      var r = N();
      f(
        r,
        21,
        () => c(l),
        e,
        (e, t) => {
          te(e, {
            get project() {
              return c(t);
            },
          });
        },
      ),
        p(r),
        n(t, r);
    };
  r(Y, (e) => {
    c(l).length > 0 && e(ce);
  });
  var X = _(Y, 2),
    Z = u(X),
    le = g(Z, !0),
    Q = _(Z, 2),
    $ = (e) => {
      var t = ie(),
        r = _(u(t));
      p(t), h(() => S(r, ` ${c(y) ?? ``}`)), n(e, t);
    };
  r(Q, (e) => {
    o.record.likes > 0 && e($);
  });
  var ue = _(Q, 2);
  ne(ue, {
    get score() {
      return o.record.verification;
    },
    get confidence() {
      return o.record.confidence;
    },
    size: `dot`,
  }),
    p(X),
    p(U),
    p(b),
    h(
      (e) => {
        m(G, `href`, e), S(K, o.record.title), S(le, c(v));
      },
      [() => `/video/` + encodeURIComponent(o.record.id)],
    ),
    n(a, b),
    i();
}
var F = o(`<div class="sentinel svelte-16xszx7" aria-hidden="true"></div>`),
  I = o(`<div class="grid svelte-16xszx7"></div> <!>`, 1);
function L(e, o) {
  t(o, !0);
  let u = v(o, `emptyMessage`, 3, `No videos found.`),
    m = l(48);
  d(() => {
    o.items, b(m, 48);
  });
  let h = x(() => o.items.slice(0, c(m))),
    g = x(() => c(m) < o.items.length),
    S = l(void 0);
  d(() => {
    if (!c(S) || !c(g)) return;
    let e = new IntersectionObserver(
      (e) => {
        e[0]?.isIntersecting && b(m, Math.min(c(m) + 48, o.items.length), !0);
      },
      { rootMargin: `200px` },
    );
    return e.observe(c(S)), () => e.disconnect();
  });
  var C = a(),
    w = y(C),
    T = (e) => {
      k(e, {
        get message() {
          return u();
        },
      });
    },
    E = (e) => {
      var t = I(),
        i = y(t);
      f(
        i,
        21,
        () => c(h),
        (e) => e.id,
        (e, t) => {
          P(e, {
            get record() {
              return c(t);
            },
          });
        },
      ),
        p(i);
      var a = _(i, 2),
        o = (e) => {
          var t = F();
          s(
            t,
            (e) => b(S, e),
            () => c(S),
          ),
            n(e, t);
        };
      r(a, (e) => {
        c(g) && e(o);
      }),
        n(e, t);
    };
  r(w, (e) => {
    o.items.length === 0 ? e(T) : e(E, -1);
  }),
    n(e, C),
    i();
}
export { L as t };
