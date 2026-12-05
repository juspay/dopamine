const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      "../nodes/0.DpzHxzzd.js",
      "../chunks/kArhq8yi.js",
      "../chunks/CEmUP5mX.js",
      "../chunks/C6ajxBjT.js",
      "../chunks/CTsjDlw0.js",
      "../chunks/BKmOIGat.js",
      "../chunks/Fjle0D7l.js",
      "../chunks/gl8m3vlw.js",
      "../assets/SearchBox.Chx-WfoP.css",
      "../assets/0.Cz3mIEj4.css",
      "../nodes/1.C7gYveua.js",
      "../nodes/2.CkBNxkoX.js",
      "../chunks/CHYIwBtu.js",
      "../chunks/0vcjkheO.js",
      "../chunks/CoKja0Ud.js",
      "../assets/Spinner.5Eo0uK9j.css",
      "../assets/CategoryChip.BcgSIRFs.css",
      "../chunks/BL7Dt3S9.js",
      "../assets/CreatorLink.DRO1_89J.css",
      "../chunks/DwRsNz5n.js",
      "../chunks/BdMPQOve.js",
      "../assets/VerificationBadge.7gnp0T7e.css",
      "../chunks/BIccyu6W.js",
      "../assets/EmptyState.Mb3m4kIT.css",
      "../assets/VideoGrid.CFP0m80i.css",
      "../assets/2.CkIaSUcP.css",
      "../nodes/3.C10Hy-7a.js",
      "../chunks/msg6DXri.js",
      "../assets/Breadcrumbs.TjqA0CPI.css",
      "../assets/3.C0gXdC77.css",
      "../nodes/4.3UecmWzd.js",
      "../assets/4.Bb3JTwEz.css",
      "../nodes/5.B4Y_n1r4.js",
      "../assets/5.W6G_nvVq.css",
      "../nodes/6.NlsiOAiA.js",
      "../assets/6.KxcmDT-W.css",
      "../nodes/7.jkwr4OPg.js",
      "../assets/7.DuAp6JEC.css",
      "../nodes/8.B7QFRhm4.js",
      "../assets/8.DZLJ_gVJ.css",
      "../nodes/9.Dz-PsYDb.js",
      "../assets/9.Sk4UoIZ-.css",
      "../nodes/10.CUCPQK94.js",
      "../assets/10.BBkzlglJ.css",
      "../nodes/11.eUw4LOm3.js",
      "../assets/11.Bkqs2Ngo.css",
      "../nodes/12.CDbqWKbo.js",
      "../assets/12.Bs9RCSEy.css",
      "../nodes/13.D04JqUhU.js",
      "../assets/13.DhVDWXhH.css",
    ]),
) => i.map((i) => d[i]);
import {
  $ as e,
  A as t,
  B as n,
  C as r,
  F as i,
  H as a,
  J as o,
  M as s,
  N as c,
  X as l,
  Y as u,
  at as d,
  ct as f,
  et as p,
  ft as m,
  i as h,
  j as g,
  k as _,
  l as v,
  lt as y,
  n as b,
  ot as x,
  r as S,
  rt as C,
  ut as w,
} from "../chunks/CEmUP5mX.js";
import "../chunks/kArhq8yi.js";
var T = {},
  E = c(
    `<div id="svelte-announcer" aria-live="assertive" aria-atomic="true" style="position: absolute; left: 0; top: 0; clip: rect(0 0 0 0); clip-path: inset(50%); overflow: hidden; white-space: nowrap; width: 1px; height: 1px"><!></div>`,
  ),
  D = c(`<!> <!>`, 1);
function O(c, S) {
  w(S, !0);
  let T = h(S, `components`, 23, () => []),
    O = h(S, `data_0`, 3, null),
    k = h(S, `data_1`, 3, null);
  l(() => S.stores.page.set(S.page)),
    u(() => {
      S.stores, S.page, S.constructors, T(), S.form, O(), k(), S.stores.page.notify();
    });
  let A = x(!1),
    j = x(!1),
    M = x(null);
  b(() => {
    let e = S.stores.page.subscribe(() => {
      n(A) &&
        (d(j, !0),
        a().then(() => {
          d(M, document.title || `untitled page`, !0);
        }));
    });
    return d(A, !0), e;
  });
  let N = f(() => S.constructors[1]);
  var P = D(),
    F = p(P),
    I = (e) => {
      let t = f(() => S.constructors[0]);
      var i = s(),
        a = p(i);
      r(
        a,
        () => n(t),
        (e, t) => {
          v(
            t(e, {
              get data() {
                return O();
              },
              get form() {
                return S.form;
              },
              get params() {
                return S.page.params;
              },
              children: (e, t) => {
                var i = s(),
                  a = p(i);
                r(
                  a,
                  () => n(N),
                  (e, t) => {
                    v(
                      t(e, {
                        get data() {
                          return k();
                        },
                        get form() {
                          return S.form;
                        },
                        get params() {
                          return S.page.params;
                        },
                      }),
                      (e) => (T()[1] = e),
                      () => T()?.[1],
                    );
                  },
                ),
                  g(e, i);
              },
              $$slots: { default: !0 },
            }),
            (e) => (T()[0] = e),
            () => T()?.[0],
          );
        },
      ),
        g(e, i);
    },
    L = (e) => {
      let t = f(() => S.constructors[0]);
      var i = s(),
        a = p(i);
      r(
        a,
        () => n(t),
        (e, t) => {
          v(
            t(e, {
              get data() {
                return O();
              },
              get form() {
                return S.form;
              },
              get params() {
                return S.page.params;
              },
            }),
            (e) => (T()[0] = e),
            () => T()?.[0],
          );
        },
      ),
        g(e, i);
    };
  _(F, (e) => {
    S.constructors[1] ? e(I) : e(L, -1);
  });
  var R = C(F, 2),
    z = (r) => {
      var a = E(),
        s = e(a),
        c = (e) => {
          var r = i();
          o(() => t(r, n(M))), g(e, r);
        };
      _(s, (e) => {
        n(j) && e(c);
      }),
        m(a),
        g(r, a);
    };
  _(R, (e) => {
    n(A) && e(z);
  }),
    g(c, P),
    y();
}
var k = S(O),
  A = `modulepreload`,
  j = function (e, t) {
    return new URL(e, t).href;
  },
  M = {},
  N = {},
  P = function (e) {
    return e.pathname.endsWith(`.css`);
  },
  F = function (e, t, n) {
    if (t in e) return e[t];
    let r = n();
    if (!r) {
      e[t] = void 0;
      return;
    }
    let i = r.then(
      () => {
        e[t] = void 0;
      },
      (n) => {
        throw (delete e[t], n);
      },
    );
    return (e[t] = i), i;
  },
  I = function (e, t, n) {
    let r = Promise.resolve();
    if (t && t.length > 0) {
      let e,
        i = document.querySelector(`meta[property=csp-nonce]`),
        a = i?.nonce || i?.getAttribute(`nonce`);
      function o(e) {
        return Promise.all(
          e.map((e) =>
            Promise.resolve(e).then(
              (e) => ({ status: `fulfilled`, value: e }),
              (e) => ({ status: `rejected`, reason: e }),
            ),
          ),
        );
      }
      function s(e) {
        return import.meta.resolve ? new URL(import.meta.resolve(e)) : new URL(e, import.meta.url);
      }
      r = o(
        t
          .map((t) => {
            t = j(t, n);
            let r = s(t),
              i = P(r);
            return F(M, r.href, () => {
              if (e === void 0) {
                e = { all: new Set(), styles: new Set() };
                let t = document.getElementsByTagName(`link`);
                for (let n = t.length - 1; n >= 0; n--) {
                  let r = t[n];
                  e.all.add(r.href), r.rel === `stylesheet` && e.styles.add(r.href);
                }
              }
              let t = i ? e.styles : e.all,
                n = i ? N[r.href] : void 0;
              if (!n && t.has(r.href)) return;
              let o = document.createElement(`link`);
              if (
                ((o.rel = i ? `stylesheet` : A),
                i || (o.as = `script`),
                (o.crossOrigin = ``),
                (o.href = r.href),
                a && o.setAttribute(`nonce`, a),
                n && delete N[r.href],
                n?.isConnected ? n.replaceWith(o) : document.head.appendChild(o),
                i)
              )
                return new Promise((e, t) => {
                  let n = (i) => {
                    o.removeEventListener(`load`, n),
                      o.removeEventListener(`error`, n),
                      i.type === `error` ? ((N[r.href] = o), t(Error(`Unable to preload CSS for ${r}`))) : e(i);
                  };
                  o.addEventListener(`load`, n), o.addEventListener(`error`, n);
                });
            });
          })
          .filter((e) => e !== void 0),
      );
    }
    function i(e) {
      let t = new Event(`vite:preloadError`, { cancelable: !0 });
      if (((t.payload = e), window.dispatchEvent(t), !t.defaultPrevented)) throw e;
    }
    return r.then((t) => {
      for (let e of t || []) e.status === `rejected` && i(e.reason);
      return e().catch(i);
    });
  },
  L = [
    () => I(() => import(`../nodes/0.DpzHxzzd.js`), __vite__mapDeps([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), import.meta.url),
    () => I(() => import(`../nodes/1.C7gYveua.js`), __vite__mapDeps([10, 1, 2, 5]), import.meta.url),
    () =>
      I(
        () => import(`../nodes/2.CkBNxkoX.js`),
        __vite__mapDeps([11, 1, 2, 3, 6, 5, 7, 8, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25]),
        import.meta.url,
      ),
    () =>
      I(
        () => import(`../nodes/3.C10Hy-7a.js`),
        __vite__mapDeps([26, 1, 2, 4, 5, 3, 13, 14, 15, 7, 16, 12, 17, 18, 19, 20, 21, 22, 23, 24, 27, 28, 29]),
        import.meta.url,
      ),
    () =>
      I(
        () => import(`../nodes/4.3UecmWzd.js`),
        __vite__mapDeps([30, 1, 2, 4, 5, 3, 13, 14, 15, 7, 16, 12, 17, 18, 19, 20, 21, 22, 23, 24, 27, 28, 31]),
        import.meta.url,
      ),
    () =>
      I(
        () => import(`../nodes/5.B4Y_n1r4.js`),
        __vite__mapDeps([32, 1, 2, 3, 27, 28, 22, 14, 15, 23, 33]),
        import.meta.url,
      ),
    () =>
      I(
        () => import(`../nodes/6.NlsiOAiA.js`),
        __vite__mapDeps([34, 1, 2, 3, 13, 5, 14, 15, 7, 16, 17, 18, 22, 23, 35]),
        import.meta.url,
      ),
    () =>
      I(
        () => import(`../nodes/7.jkwr4OPg.js`),
        __vite__mapDeps([36, 1, 2, 4, 5, 3, 12, 13, 14, 15, 7, 16, 17, 18, 19, 20, 21, 22, 23, 24, 27, 28, 37]),
        import.meta.url,
      ),
    () =>
      I(
        () => import(`../nodes/8.B7QFRhm4.js`),
        __vite__mapDeps([38, 1, 2, 4, 5, 3, 27, 28, 14, 15, 39]),
        import.meta.url,
      ),
    () =>
      I(
        () => import(`../nodes/9.Dz-PsYDb.js`),
        __vite__mapDeps([40, 1, 2, 5, 4, 7, 3, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 6, 8, 41]),
        import.meta.url,
      ),
    () =>
      I(
        () => import(`../nodes/10.CUCPQK94.js`),
        __vite__mapDeps([42, 1, 2, 4, 5, 3, 12, 13, 14, 15, 7, 16, 17, 18, 19, 20, 21, 22, 23, 24, 27, 28, 43]),
        import.meta.url,
      ),
    () =>
      I(
        () => import(`../nodes/11.eUw4LOm3.js`),
        __vite__mapDeps([44, 1, 2, 5, 4, 7, 3, 13, 14, 15, 16, 20, 21, 27, 28, 45]),
        import.meta.url,
      ),
    () =>
      I(
        () => import(`../nodes/12.CDbqWKbo.js`),
        __vite__mapDeps([46, 1, 2, 4, 5, 3, 13, 14, 15, 7, 16, 27, 28, 17, 18, 19, 20, 21, 22, 23, 47]),
        import.meta.url,
      ),
    () =>
      I(
        () => import(`../nodes/13.D04JqUhU.js`),
        __vite__mapDeps([48, 1, 2, 5, 4, 7, 3, 13, 14, 15, 16, 12, 17, 18, 19, 20, 21, 22, 23, 24, 49]),
        import.meta.url,
      ),
  ],
  R = [],
  z = {
    "/": [2],
    "/category/[cat]": [3],
    "/creators": [5],
    "/creator/[name]": [4],
    "/kb": [6],
    "/project/[name]": [7],
    "/review": [8],
    "/search": [9],
    "/tag/[tag]": [10],
    "/tools": [11],
    "/videos": [13],
    "/video/[id]": [12],
  },
  B = {
    handleError: ({ error: e }) => {
      console.error(e);
    },
    reroute: () => {},
    transport: {},
  },
  V = Object.fromEntries(Object.entries(B.transport).map(([e, t]) => [e, t.decode])),
  H = Object.fromEntries(Object.entries(B.transport).map(([e, t]) => [e, t.encode])),
  U = !1,
  W = (e, t) => V[e](t);
export {
  W as decode,
  V as decoders,
  z as dictionary,
  H as encoders,
  U as hash,
  B as hooks,
  T as matchers,
  L as nodes,
  k as root,
  R as server_loads,
};
