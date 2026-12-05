import "../chunks/kArhq8yi.js";
import {
  $ as e,
  A as t,
  B as n,
  D as r,
  E as i,
  I as a,
  J as o,
  K as s,
  L as c,
  M as l,
  N as u,
  S as d,
  Y as f,
  Z as p,
  at as m,
  ct as h,
  dt as g,
  et as _,
  ft as v,
  h as y,
  j as b,
  k as x,
  lt as S,
  mt as C,
  nt as w,
  o as T,
  ot as E,
  rt as D,
  s as O,
  ut as k,
  y as A,
} from "../chunks/CEmUP5mX.js";
import { t as j } from "../chunks/CTsjDlw0.js";
import { c as M, n as N } from "../chunks/C6ajxBjT.js";
import { a as ee, c as te, l as P, o as F, s as ne, t as re, u as ie } from "../chunks/0vcjkheO.js";
import { t as I } from "../chunks/msg6DXri.js";
import { n as ae, t as oe } from "../chunks/BL7Dt3S9.js";
import { t as se } from "../chunks/DwRsNz5n.js";
import { a as ce, d as L, f as R, i as z, p as le, r as B, s as V, t as ue } from "../chunks/CoKja0Ud.js";
import { t as de } from "../chunks/BdMPQOve.js";
import { t as fe } from "../chunks/BIccyu6W.js";
var H = C({ ssr: () => !1 }),
  U = u(`<nav aria-label="Page sections"><!></nav>`);
function pe(t, r) {
  k(r, !0);
  let i = E(0);
  f(() => {
    if (typeof IntersectionObserver > `u`) return;
    let e = [];
    return (
      r.sections.forEach((t, n) => {
        let r = document.getElementById(t.id);
        if (!r) return;
        let a = new IntersectionObserver(
          (e) => {
            e[0]?.isIntersecting && m(i, n, !0);
          },
          { rootMargin: `-20% 0px -70% 0px` },
        );
        a.observe(r), e.push(a);
      }),
      () => e.forEach((e) => e.disconnect())
    );
  });
  function a(e) {
    m(i, e, !0);
    let t = r.sections[e];
    if (!t) return;
    let n = document.getElementById(t.id);
    n && n.scrollIntoView({ behavior: `smooth`, block: `start` });
  }
  var o = U(),
    s = e(o);
  {
    let e = h(() => r.sections.map((e) => e.label));
    V(s, {
      get items() {
        return n(e);
      },
      get activeIndex() {
        return n(i);
      },
      onchange: a,
    });
  }
  v(o), b(t, o), S();
}
var W = u(
    `<a target="_blank" rel="noopener noreferrer" class="ext-link svelte-17etibv"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15,3 21,3 21,9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg></a>`,
  ),
  G = u(
    `<button class="toggle-btn svelte-17etibv"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"></path></svg></button>`,
  ),
  me = u(`<p class="item-desc svelte-17etibv"> </p>`),
  he = u(`<div class="code-block svelte-17etibv"><span class="code-label svelte-17etibv">Install</span> <!></div>`),
  ge = u(`<div class="code-block svelte-17etibv"><span class="code-label svelte-17etibv">Usage</span> <!></div>`),
  K = u(`<div class="item-code svelte-17etibv"><!> <!></div>`),
  _e = u(
    `<div class="actionable-item svelte-17etibv"><div class="item-header svelte-17etibv"><div class="item-left svelte-17etibv"><!> <span class="item-name svelte-17etibv"> </span></div> <div class="item-right svelte-17etibv"><span class="url-status svelte-17etibv"> </span> <!> <!></div></div> <!> <!></div>`,
  );
function ve(r, i) {
  k(i, !0);
  let a = E(!1),
    s = h(() => !!(i.item.installCommand || i.item.code)),
    l = h(() =>
      i.item.urlStatus === `live` || i.item.urlStatus === `ok`
        ? `var(--ok-bg)`
        : i.item.urlStatus === `redirect`
          ? `var(--warn-bg)`
          : i.item.urlStatus === `dead` || i.item.urlStatus === `error`
            ? `var(--bad-bg)`
            : `var(--neutral-bg)`,
    ),
    u = h(() =>
      i.item.urlStatus === `live` || i.item.urlStatus === `ok`
        ? `var(--ok)`
        : i.item.urlStatus === `redirect`
          ? `var(--warn)`
          : i.item.urlStatus === `dead` || i.item.urlStatus === `error`
            ? `var(--bad)`
            : `var(--neutral)`,
    ),
    d = h(() =>
      i.item.urlStatus === `live` || i.item.urlStatus === `ok`
        ? `Live`
        : i.item.urlStatus === `redirect`
          ? `Redirect`
          : i.item.urlStatus === `dead` || i.item.urlStatus === `error`
            ? `Dead`
            : i.item.urlStatus || `—`,
    );
  var f = _e(),
    p = e(f),
    g = e(p),
    _ = e(g);
  L(_, {
    get text() {
      return i.item.type;
    },
  });
  var C = D(_, 2),
    T = w(C, !0);
  v(g);
  var O = D(g, 2),
    j = e(O),
    M = w(j, !0),
    N = D(j, 2),
    ee = (e) => {
      var t = W();
      o(() => {
        y(t, `href`, i.item.url),
          y(t, `title`, `Open ${i.item.name ?? ``}`),
          y(t, `aria-label`, `Open ${i.item.name ?? ``} (opens in new tab)`);
      }),
        b(e, t);
    };
  x(N, (e) => {
    i.item.url && e(ee);
  });
  var te = D(N, 2),
    P = (e) => {
      var t = G(),
        r = w(t);
      o(() => {
        y(t, `aria-expanded`, n(a)),
          y(t, `aria-label`, n(a) ? `Collapse details` : `Expand details`),
          A(r, `transform: rotate(${n(a) ? 180 : 0}deg); transition: transform var(--t-fast)`);
      }),
        c(`click`, t, () => {
          m(a, !n(a));
        }),
        b(e, t);
    };
  x(te, (e) => {
    n(s) && e(P);
  }),
    v(O),
    v(p);
  var F = D(p, 2),
    ne = (e) => {
      var n = me(),
        r = w(n, !0);
      o(() => t(r, i.item.description)), b(e, n);
    };
  x(F, (e) => {
    i.item.description && e(ne);
  });
  var re = D(F, 2),
    ie = (t) => {
      le(t, {
        get expand() {
          return n(a);
        },
        children: (t, n) => {
          var r = K(),
            a = e(r),
            o = (t) => {
              var n = he(),
                r = D(e(n), 2);
              z(r, {
                get text() {
                  return i.item.installCommand;
                },
                prompt: `$`,
                showCopyButton: !0,
              }),
                v(n),
                b(t, n);
            };
          x(a, (e) => {
            i.item.installCommand && e(o);
          });
          var s = D(a, 2),
            c = (t) => {
              var n = ge(),
                r = D(e(n), 2);
              z(r, {
                get text() {
                  return i.item.code;
                },
                showCopyButton: !0,
              }),
                v(n),
                b(t, n);
            };
          x(s, (e) => {
            i.item.code && e(c);
          }),
            v(r),
            b(t, r);
        },
        $$slots: { default: !0 },
      });
    };
  x(re, (e) => {
    n(s) && e(ie);
  }),
    v(f),
    o(() => {
      t(T, i.item.name),
        A(
          j,
          `color:${n(u) ?? ``};background:${n(l) ?? ``};border-color:color-mix(in srgb,${n(u) ?? ``} 30%,transparent)`,
        ),
        t(M, n(d));
    }),
    b(r, f),
    S();
}
a([`click`]);
var ye = u(`<span class="rail-dur svelte-1ap7pnz"> </span>`),
  be = u(
    `<a class="rail-card svelte-1ap7pnz"><div class="rail-thumb svelte-1ap7pnz"><!> <!></div> <div class="rail-meta svelte-1ap7pnz"><p class="rail-title svelte-1ap7pnz"> </p> <span class="rail-creator svelte-1ap7pnz"> </span></div></a>`,
  ),
  q = u(`<div class="rail svelte-1ap7pnz"></div>`);
function xe(a, s) {
  k(s, !0);
  let c = h(() => s.ids.map((e) => N(e)).filter((e) => e !== void 0));
  var u = l(),
    d = _(u),
    f = (a) => {
      B(a, {
        direction: `horizontal`,
        showArrows: !0,
        dragToScroll: !0,
        hideScrollbar: !0,
        children: (a) => {
          var s = q();
          i(
            s,
            21,
            () => n(c),
            r,
            (r, i) => {
              var a = be(),
                s = e(a),
                c = e(s),
                l = (e) => {
                  R(e, {
                    get src() {
                      return n(i).thumb;
                    },
                    get alt() {
                      return n(i).title;
                    },
                    classes: `rail-thumb-img`,
                  });
                };
              x(c, (e) => {
                n(i).thumb && e(l);
              });
              var u = D(c, 2),
                d = (e) => {
                  var r = ye(),
                    a = w(r, !0);
                  o((e) => t(a, e), [() => F(n(i).durationSec)]), b(e, r);
                };
              x(u, (e) => {
                n(i).durationSec > 0 && e(d);
              }),
                v(s);
              var f = D(s, 2),
                p = e(f),
                m = w(p, !0),
                h = D(p, 2),
                g = w(h);
              v(f),
                v(a),
                o(
                  (e) => {
                    y(a, `href`, e), y(a, `title`, n(i).title), t(m, n(i).title), t(g, `@${n(i).username ?? ``}`);
                  },
                  [() => `/video/` + encodeURIComponent(n(i).id)],
                ),
                b(r, a);
            },
          ),
            v(s),
            b(a, s);
        },
        $$slots: { default: !0 },
      });
    };
  x(d, (e) => {
    n(c).length > 0 && e(f);
  }),
    b(a, u),
    S();
}
var Se = u(
    `<a target="_blank" rel="noopener noreferrer" class="ig-link svelte-vkyiuk" aria-label="Open Instagram reel"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"></circle></svg> Instagram</a>`,
  ),
  Ce = u(`<a target="_blank" rel="noopener noreferrer" class="ig-link svelte-vkyiuk"> </a>`),
  J = u(
    `<span class="meta-sep svelte-vkyiuk" aria-hidden="true">·</span> <span class="meta-item svelte-vkyiuk"> </span>`,
    1,
  ),
  we = u(`<div class="tags-row svelte-vkyiuk" aria-label="Tags"></div>`),
  Te = u(`<div class="tags-row svelte-vkyiuk" aria-label="Applies to projects"></div>`),
  Ee = u(
    `<video class="video-player svelte-vkyiuk" controls="" preload="metadata"><track kind="captions"/> Your browser does not support the video element.</video>`,
    2,
  ),
  De = u(`<img class="thumb-img svelte-vkyiuk" loading="lazy" decoding="async"/>`),
  Oe = u(`<p class="thin-note svelte-vkyiuk"> </p>`),
  ke = u(`<li class="svelte-vkyiuk"> </li>`),
  Ae = u(`<ul class="takeaways-list svelte-vkyiuk"></ul>`),
  je = u(`<p class="empty-text svelte-vkyiuk">No takeaways available.</p>`),
  Me = u(`<div class="transcript-body svelte-vkyiuk"><pre class="transcript-pre svelte-vkyiuk"> </pre></div>`),
  Ne = u(`<p class="empty-text svelte-vkyiuk">No transcript available.</p>`),
  Pe = u(`<p class="prose svelte-vkyiuk"> </p>`),
  Fe = u(`<p class="empty-text svelte-vkyiuk">No visual description available.</p>`),
  Ie = u(`<div class="tools-list svelte-vkyiuk"></div>`),
  Le = u(`<p class="empty-text svelte-vkyiuk">No tools extracted.</p>`),
  Re = u(`<span class="link-desc svelte-vkyiuk"> </span>`),
  ze = u(
    `<li class="link-item svelte-vkyiuk"><a target="_blank" rel="noopener noreferrer" class="link-anchor svelte-vkyiuk"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" class="link-icon svelte-vkyiuk"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15,3 21,3 21,9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg> </a> <!></li>`,
  ),
  Be = u(`<ul class="links-list svelte-vkyiuk"></ul>`),
  Ve = u(`<p class="empty-text svelte-vkyiuk">No links extracted.</p>`),
  He = u(`<p class="sidebar-prose svelte-vkyiuk"> </p>`),
  Ue = u(
    `<div class="stat-row svelte-vkyiuk"><dt class="svelte-vkyiuk">Usefulness</dt> <dd class="stat-text svelte-vkyiuk"> </dd></div>`,
  ),
  We = u(
    `<div class="sidebar-card svelte-vkyiuk"><h3 class="sidebar-section-title svelte-vkyiuk">Related</h3> <!></div>`,
  ),
  Ge = u(
    `<div class="layout svelte-vkyiuk"><div class="main svelte-vkyiuk"><h1 class="title svelte-vkyiuk"> </h1> <div class="meta-row svelte-vkyiuk"><!> <!> <!> <!> <!> <!> <!></div> <!> <!> <div class="media-wrap svelte-vkyiuk"><!></div> <!> <!>  <section class="content-section svelte-vkyiuk" id="takeaways" aria-labelledby="takeaways-heading"><h2 id="takeaways-heading" class="section-heading svelte-vkyiuk">Key Takeaways</h2> <!></section> <section class="content-section svelte-vkyiuk" id="transcript" aria-labelledby="transcript-heading"><h2 id="transcript-heading" class="section-heading svelte-vkyiuk">Transcript</h2> <!></section> <section class="content-section svelte-vkyiuk" id="onscreen" aria-labelledby="onscreen-heading"><h2 id="onscreen-heading" class="section-heading svelte-vkyiuk">On-screen</h2> <!></section> <section class="content-section svelte-vkyiuk" id="tools" aria-labelledby="tools-heading"><h2 id="tools-heading" class="section-heading svelte-vkyiuk">Tools &amp; Resources</h2> <!></section> <section class="content-section svelte-vkyiuk" id="links" aria-labelledby="links-heading"><h2 id="links-heading" class="section-heading svelte-vkyiuk">Links</h2> <!></section></div> <aside class="sidebar svelte-vkyiuk" aria-label="Video details and related"><div class="sidebar-card svelte-vkyiuk"><div class="verif-header svelte-vkyiuk"><!></div> <!> <dl class="stats-dl svelte-vkyiuk"><div class="stat-row svelte-vkyiuk"><dt class="svelte-vkyiuk">Implementability</dt> <dd class="svelte-vkyiuk"><div class="score-bar-wrap svelte-vkyiuk"><div class="progress-wrap svelte-vkyiuk"><!></div> <span class="score-val svelte-vkyiuk"> <span class="score-denom svelte-vkyiuk">/10</span></span></div></dd></div> <!></dl></div> <!></aside></div>`,
  ),
  Ke = u(`<div class="video-page svelte-vkyiuk"><!> <!></div>`);
function qe(a, c) {
  k(c, !0);
  let l = () => O(j, `$page`, u),
    [u, C] = T(),
    A = h(() => decodeURIComponent(l().params.id ?? ``)),
    N = E(null),
    L = E(!0),
    R = E(!1);
  f(() => {
    let e = n(A);
    m(L, !0),
      m(R, !1),
      m(N, null),
      M(e).then((e) => {
        m(N, e, !0), m(L, !1), e || m(R, !0);
      });
  });
  let z = h(() =>
      n(N)
        ? [
            { label: `Home`, href: `/` },
            { label: n(N).category, href: `/category/${encodeURIComponent(n(N).category)}` },
            { label: n(N).title },
          ]
        : [{ label: `Home`, href: `/` }, { label: `Video` }],
    ),
    le = [
      { id: `takeaways`, label: `Takeaways` },
      { id: `transcript`, label: `Transcript` },
      { id: `onscreen`, label: `On-screen` },
      { id: `tools`, label: `Tools` },
      { id: `links`, label: `Links` },
    ];
  var B = Ke();
  d(`vkyiuk`, (e) => {
    s(() => {
      p.title = n(N) ? `${n(N).title} — Dopamine` : `Video — Dopamine`;
    });
  });
  var V = e(B);
  I(V, {
    get items() {
      return n(z);
    },
  });
  var H = D(V, 2),
    U = (e) => {
      ue(e, {});
    },
    W = (e) => {
      fe(e, { message: `This video could not be found.`, icon: `◌` });
    },
    G = (a) => {
      var s = Ge(),
        c = e(s),
        l = e(c),
        u = w(l, !0),
        d = D(l, 2),
        f = e(d);
      oe(f, {
        get name() {
          return n(N).username;
        },
        get fullName() {
          return n(N).fullName;
        },
      });
      var p = D(f, 2);
      re(p, {
        get cat() {
          return n(N).category;
        },
      });
      var m = D(p, 2),
        S = (e) => {
          var t = Se();
          o((e) => y(t, `href`, e), [() => te(n(N).code)]), b(e, t);
        };
      x(m, (e) => {
        n(N).code && e(S);
      });
      var C = D(m, 2),
        T = (e) => {
          var r = Ce(),
            i = w(r);
          o(
            (e, a) => {
              y(r, `href`, n(N).sourceUrl), y(r, `aria-label`, e), t(i, `Open original on ${a ?? ``}`);
            },
            [() => `Open original on ` + P(n(N).source), () => P(n(N).source)],
          ),
            b(e, r);
        };
      x(C, (e) => {
        n(N).sourceUrl && e(T);
      });
      var E = D(C, 2),
        O = (e) => {
          var r = J(),
            i = D(_(r), 2),
            a = w(i, !0);
          o((e) => t(a, e), [() => ee(n(N).date)]), b(e, r);
        };
      x(E, (e) => {
        n(N).date && e(O);
      });
      var k = D(E, 2),
        A = (e) => {
          var r = J(),
            i = D(_(r), 2),
            a = w(i);
          o((e) => t(a, `${e ?? ``} likes`), [() => ne(n(N).likes)]), b(e, r);
        };
      x(k, (e) => {
        n(N).likes > 0 && e(A);
      });
      var j = D(k, 2),
        M = (e) => {
          var r = J(),
            i = D(_(r), 2),
            a = w(i, !0);
          o((e) => t(a, e), [() => F(n(N).durationSec)]), b(e, r);
        };
      x(j, (e) => {
        n(N).durationSec > 0 && e(M);
      }),
        v(d);
      var I = D(d, 2),
        L = (e) => {
          var t = we();
          i(
            t,
            21,
            () => n(N).tags,
            r,
            (e, t) => {
              ae(e, {
                get tag() {
                  return n(t);
                },
              });
            },
          ),
            v(t),
            b(e, t);
        };
      x(I, (e) => {
        n(N).tags.length > 0 && e(L);
      });
      var R = D(I, 2),
        z = (e) => {
          var t = Te();
          i(
            t,
            21,
            () => n(N).appliesTo,
            r,
            (e, t) => {
              se(e, {
                get project() {
                  return n(t);
                },
              });
            },
          ),
            v(t),
            b(e, t);
        };
      x(R, (e) => {
        (n(N).appliesTo ?? []).length > 0 && e(z);
      });
      var B = D(R, 2),
        V = e(B),
        ue = (e) => {
          var t = Ee();
          o(() => {
            y(t, `src`, n(N).videoPath), y(t, `poster`, n(N).thumb), y(t, `aria-label`, n(N).title);
          }),
            b(e, t);
        },
        fe = (e) => {
          var t = De();
          o(() => {
            y(t, `src`, n(N).thumb), y(t, `alt`, n(N).title);
          }),
            b(e, t);
        };
      x(V, (e) => {
        n(N).videoPath ? e(ue) : n(N).thumb && e(fe, 1);
      }),
        v(B);
      var H = D(B, 2),
        U = (e) => {
          var r = Oe(),
            i = w(r, !0);
          o((e) => t(i, e), [() => ie(n(N).thinReason)]), b(e, r);
        };
      x(H, (e) => {
        n(N).tier === `thin` && n(N).thinReason && e(U);
      });
      var W = D(H, 2);
      pe(W, {
        get sections() {
          return le;
        },
      });
      var G = D(W, 2),
        me = D(e(G), 2),
        he = (e) => {
          var a = Ae();
          i(
            a,
            21,
            () => n(N).keyTakeaways,
            r,
            (e, r) => {
              var i = ke(),
                a = w(i, !0);
              o(() => t(a, n(r))), b(e, i);
            },
          ),
            v(a),
            b(e, a);
        },
        ge = (e) => {
          var t = je();
          b(e, t);
        };
      x(me, (e) => {
        n(N).keyTakeaways.length > 0 ? e(he) : e(ge, -1);
      }),
        v(G);
      var K = D(G, 2),
        _e = D(e(K), 2),
        ye = (r) => {
          var i = Me(),
            a = e(i),
            s = w(a, !0);
          v(i), o(() => t(s, n(N).transcript)), b(r, i);
        },
        be = (e) => {
          var t = Ne();
          b(e, t);
        };
      x(_e, (e) => {
        n(N).transcript ? e(ye) : e(be, -1);
      }),
        v(K);
      var q = D(K, 2),
        Ke = D(e(q), 2),
        qe = (e) => {
          var r = Pe(),
            i = w(r, !0);
          o(() => t(i, n(N).visualDescription)), b(e, r);
        },
        Je = h(() => n(N).visualDescription && !n(N).visualDescription.includes(`[object Object]`)),
        Ye = (e) => {
          var t = Fe();
          b(e, t);
        };
      x(Ke, (e) => {
        n(Je) ? e(qe) : e(Ye, -1);
      }),
        v(q);
      var Y = D(q, 2),
        Xe = D(e(Y), 2),
        Ze = (e) => {
          var t = Ie();
          i(
            t,
            21,
            () => n(N).actionableItems,
            r,
            (e, t) => {
              ve(e, {
                get item() {
                  return n(t);
                },
              });
            },
          ),
            v(t),
            b(e, t);
        },
        Qe = (e) => {
          var t = Le();
          b(e, t);
        };
      x(Xe, (e) => {
        n(N).actionableItems.length > 0 ? e(Ze) : e(Qe, -1);
      }),
        v(Y);
      var $e = D(Y, 2),
        et = D(e($e), 2),
        tt = (a) => {
          var s = Be();
          i(
            s,
            21,
            () => n(N).links,
            r,
            (r, i) => {
              var a = ze(),
                s = e(a),
                c = D(e(s));
              v(s);
              var l = D(s, 2),
                u = (e) => {
                  var r = Re(),
                    a = w(r, !0);
                  o(() => t(a, n(i).description)), b(e, r);
                };
              x(l, (e) => {
                n(i).description && e(u);
              }),
                v(a),
                o(() => {
                  y(s, `href`, n(i).url), t(c, ` ${(n(i).name || n(i).url) ?? ``}`);
                }),
                b(r, a);
            },
          ),
            v(s),
            b(a, s);
        },
        nt = (e) => {
          var t = Ve();
          b(e, t);
        };
      x(et, (e) => {
        n(N).links.length > 0 ? e(tt) : e(nt, -1);
      }),
        v($e),
        v(c);
      var rt = D(c, 2),
        X = e(rt),
        Z = e(X),
        it = e(Z);
      de(it, {
        get score() {
          return n(N).verification;
        },
        get confidence() {
          return n(N).confidence;
        },
      }),
        v(Z);
      var at = D(Z, 2),
        ot = (e) => {
          var r = He(),
            i = w(r, !0);
          o(() => t(i, n(N).verificationSummary)), b(e, r);
        };
      x(at, (e) => {
        n(N).verificationSummary && e(ot);
      });
      var st = D(at, 2),
        Q = e(st),
        ct = D(e(Q), 2),
        $ = e(ct),
        lt = e($),
        ut = e(lt);
      ce(ut, {
        get value() {
          return n(N).implementability;
        },
        max: 10,
      }),
        v(lt);
      var dt = D(lt, 2),
        ft = e(dt, !0);
      g(), v(dt), v($), v(ct), v(Q);
      var pt = D(Q, 2),
        mt = (r) => {
          var i = Ue(),
            a = D(e(i), 2),
            s = w(a, !0);
          v(i), o(() => t(s, n(N).usefulness)), b(r, i);
        };
      x(pt, (e) => {
        n(N).usefulness && n(N).usefulness !== `unknown` && e(mt);
      }),
        v(st),
        v(X);
      var ht = D(X, 2),
        gt = (t) => {
          var r = We();
          xe(D(e(r), 2), {
            get ids() {
              return n(N).relatedIds;
            },
          }),
            v(r),
            b(t, r);
        };
      x(ht, (e) => {
        n(N).relatedIds.length > 0 && e(gt);
      }),
        v(rt),
        v(s),
        o(() => {
          t(u, n(N).title),
            y($, `aria-label`, `Implementability ${n(N).implementability ?? ``}/10`),
            t(ft, n(N).implementability);
        }),
        b(a, s);
    };
  x(H, (e) => {
    n(L) ? e(U) : n(R) || !n(N) ? e(W, 1) : e(G, -1);
  }),
    v(B),
    b(a, B),
    S(),
    C();
}
export { qe as component, H as universal };
