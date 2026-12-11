import {
  At as e,
  Dt as t,
  Et as n,
  H as r,
  I as i,
  N as a,
  T as o,
  Tt as s,
  U as c,
  W as l,
  at as u,
  et as d,
  f,
  m as p,
  mt as m,
  nt as h,
  q as g,
  rt as _,
  t as v,
  tt as y,
  wt as b,
  x,
  z as S,
} from "./BKwz_nvs.js";
var C = l(`<div> </div>`),
  w = l(`<!> <!> <!> <!>`, 1),
  T = l(`<div class="empty-state-icon svelte-egygdw"><!></div>`),
  E = l(`<div class="empty-state-description svelte-egygdw"><!></div>`),
  D = l(`<div class="empty-state-description svelte-egygdw"> </div>`),
  O = l(`<div class="empty-state-actions svelte-egygdw"><!></div>`),
  k = l(`<div><!></div>`);
function A(l, A) {
  n(A, !0);
  let j = v(A, `unstyled`, 3, !1),
    M = b(() =>
      typeof A.headingLevel == `number` &&
      Number.isInteger(A.headingLevel) &&
      A.headingLevel >= 1 &&
      A.headingLevel <= 6
        ? `h${A.headingLevel}`
        : `div`,
    );
  var N = k(),
    P = d(N),
    F = (e) => {
      var n = w(),
        s = y(n);
      i(s, () => A.icon ?? t);
      var l = _(s, 2),
        d = (e) => {
          var t = c(),
            n = y(t);
          i(n, () => A.titleSnippet), r(e, t);
        },
        v = (e) => {
          var t = c(),
            n = y(t);
          o(
            n,
            () => u(M),
            !1,
            (e, t) => {
              f(e, () => ({
                "data-pw": typeof A.testId == `string` ? `${A.testId}-title` : null,
                testID: typeof A.testId == `string` ? `${A.testId}-title` : null,
              }));
              var n = g();
              m(() => S(n, A.title)), r(t, n);
            },
          ),
            r(e, t);
        };
      a(l, (e) => {
        typeof A.titleSnippet == `function` ? e(d) : e(v, -1);
      });
      var b = _(l, 2),
        x = (e) => {
          var t = c(),
            n = y(t);
          i(n, () => A.descriptionSnippet), r(e, t);
        },
        T = (e) => {
          var t = C(),
            n = h(t, !0);
          m(() => {
            p(t, `data-pw`, typeof A.testId == `string` ? `${A.testId}-description` : null),
              p(t, `testid`, typeof A.testId == `string` ? `${A.testId}-description` : null),
              S(n, A.description);
          }),
            r(e, t);
        };
      a(b, (e) => {
        typeof A.descriptionSnippet == `function`
          ? e(x)
          : typeof A.description == `string` && A.description.length > 0 && e(T, 1);
      });
      var E = _(b, 2);
      i(E, () => A.children ?? t), r(e, n);
    },
    I = (t) => {
      var n = w(),
        s = y(n),
        l = (t) => {
          var n = T(),
            a = d(n);
          i(a, () => A.icon), e(n), r(t, n);
        };
      a(s, (e) => {
        typeof A.icon == `function` && e(l);
      });
      var v = _(s, 2);
      o(
        v,
        () => u(M),
        !1,
        (e, t) => {
          f(
            e,
            () => ({
              class: `empty-state-title`,
              "data-pw": typeof A.testId == `string` ? `${A.testId}-title` : null,
              testID: typeof A.testId == `string` ? `${A.testId}-title` : null,
            }),
            void 0,
            void 0,
            void 0,
            `svelte-egygdw`,
          );
          var n = c(),
            o = y(n),
            s = (e) => {
              var t = c(),
                n = y(t);
              i(n, () => A.titleSnippet), r(e, t);
            },
            l = (e) => {
              var t = g();
              m(() => S(t, A.title)), r(e, t);
            };
          a(o, (e) => {
            typeof A.titleSnippet == `function` ? e(s) : e(l, -1);
          }),
            r(t, n);
        },
      );
      var b = _(v, 2),
        x = (t) => {
          var n = E(),
            a = d(n);
          i(a, () => A.descriptionSnippet),
            e(n),
            m(() => {
              p(n, `data-pw`, typeof A.testId == `string` ? `${A.testId}-description` : null),
                p(n, `testid`, typeof A.testId == `string` ? `${A.testId}-description` : null);
            }),
            r(t, n);
        },
        C = (e) => {
          var t = D(),
            n = h(t, !0);
          m(() => {
            p(t, `data-pw`, typeof A.testId == `string` ? `${A.testId}-description` : null),
              p(t, `testid`, typeof A.testId == `string` ? `${A.testId}-description` : null),
              S(n, A.description);
          }),
            r(e, t);
        };
      a(b, (e) => {
        typeof A.descriptionSnippet == `function`
          ? e(x)
          : typeof A.description == `string` && A.description.length > 0 && e(C, 1);
      });
      var k = _(b, 2),
        j = (t) => {
          var n = O(),
            a = d(n);
          i(a, () => A.children), e(n), r(t, n);
        };
      a(k, (e) => {
        typeof A.children == `function` && e(j);
      }),
        r(t, n);
    };
  a(P, (e) => {
    j() ? e(F) : e(I, -1);
  }),
    e(N),
    m(() => {
      x(N, 1, `${j() ? `` : `empty-state`} ${A.classes ?? ``}`, `svelte-egygdw`),
        p(N, `data-pw`, typeof A.testId == `string` ? A.testId : null),
        p(N, `testid`, typeof A.testId == `string` ? A.testId : null),
        p(N, `data-density`, typeof A.density == `string` ? A.density : null);
    }),
    r(l, N),
    s();
}
export { A as t };
