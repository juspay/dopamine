import {
  C as e,
  Dt as t,
  Et as n,
  G as r,
  H as i,
  I as a,
  N as o,
  T as s,
  Tt as c,
  U as l,
  W as u,
  Z as d,
  a as f,
  at as p,
  bt as m,
  et as h,
  f as g,
  j as _,
  kt as v,
  m as y,
  mt as b,
  nt as x,
  q as S,
  rt as C,
  t as w,
  tt as T,
  u as E,
  vt as D,
  wt as O,
  x as k,
  z as A,
} from "./D8rp-yav.js";
var j = r(`<svg></svg>`),
  M = u(`<img/>`);
function N(t, r) {
  n(r, !0);
  let a = w(r, `unstyled`, 3, !1),
    s = w(r, `element`, 15),
    u = O(() => r.src),
    h = m(null);
  function v(e) {
    return e.startsWith(`data:image/svg+xml`) ? !0 : (e.split(`?`)[0] ?? ``).endsWith(`.svg`);
  }
  let x = O(() => (r.inlineSvg === !0 || typeof r.transformSvg == `function`) && v(p(u)) && p(h) !== p(u));
  function S(e) {
    typeof r.fallback == `string` && r.fallback.length > 0 && p(u) !== r.fallback
      ? D(u, r.fallback)
      : (r.onerror?.(), r.onimageerror?.(e));
  }
  let C = new Set([
      `xmlns`,
      `xmlns:xlink`,
      `viewbox`,
      `width`,
      `height`,
      `x`,
      `y`,
      `preserveaspectratio`,
      `fill`,
      `fill-opacity`,
      `fill-rule`,
      `stroke`,
      `stroke-width`,
      `stroke-opacity`,
      `stroke-linecap`,
      `stroke-linejoin`,
      `stroke-miterlimit`,
      `stroke-dasharray`,
      `stroke-dashoffset`,
      `clip-rule`,
      `color`,
      `opacity`,
      `overflow`,
      `role`,
      `focusable`,
    ]),
    A = O(() => r.alt ?? ``);
  function N(e, t) {
    let n = p(A).length > 0;
    switch (t.toLowerCase()) {
      case `role`:
        return P(e, t, n ? `img` : null);
      case `aria-label`:
        return P(e, t, n ? p(A) : null);
      case `aria-hidden`:
        return P(e, t, n ? null : `true`);
      case `data-pw`:
      case `testid`:
        return P(e, t, r.testId ?? null);
      default:
        return !1;
    }
  }
  function P(e, t, n) {
    return n === null ? e.removeAttribute(t) : e.setAttribute(t, n), !0;
  }
  function F(e) {
    return C.has(e) || e.startsWith(`aria-`);
  }
  let I = new Set([`href`, `xlink:href`, `src`]);
  function L(e, t) {
    let n = t.trim();
    if (n.startsWith(`#`)) return !0;
    let r = e.localName.toLowerCase();
    return (r === `image` || r === `feimage`) && n.toLowerCase().startsWith(`data:image/`);
  }
  function R(e) {
    for (let t of Array.from(
      e.querySelectorAll(`script, foreignObject, animate, animateMotion, animateTransform, set, mpath, discard`),
    ))
      t.remove();
    for (let t of Array.from(e.querySelectorAll(`*`)))
      for (let e of Array.from(t.attributes)) {
        let n = e.name.toLowerCase();
        (n.startsWith(`on`) || (I.has(n) && !L(t, e.value))) && t.removeAttribute(e.name);
      }
  }
  function z(e) {
    let t = new DOMParser().parseFromString(e, `image/svg+xml`);
    if (t.querySelector(`parsererror`) !== null) return null;
    let n = t.querySelector(`svg`);
    return n === null ? null : new Set(Array.from(n.attributes, (e) => e.name.toLowerCase()));
  }
  async function B(e, t, n, r, i) {
    try {
      let a = await fetch(t, { signal: r });
      if (!a.ok) return D(h, t, !0), i;
      let o = await a.text(),
        s = typeof n == `function`,
        c = s ? n(o) : o,
        l = new DOMParser().parseFromString(c, `image/svg+xml`);
      if (l.querySelector(`parsererror`) !== null) return D(h, t, !0), i;
      let u = l.querySelector(`svg`);
      if (u === null) return D(h, t, !0), i;
      if (r.aborted) return i;
      for (; e.firstChild !== null; ) e.removeChild(e.firstChild);
      for (let t of i) N(e, t) || e.removeAttribute(t);
      let d = s ? z(o) : null,
        f = Array.from(u.attributes).filter((e) => {
          let t = e.name.toLowerCase(),
            n = d !== null && !d.has(t);
          return t !== `class` && (F(t) || n);
        });
      for (let t of f) e.setAttribute(t.name, t.value);
      let p = f.map((e) => e.name);
      for (R(u); u.firstChild !== null; ) e.appendChild(u.firstChild);
      return p;
    } catch {
      return r.aborted || D(h, t, !0), i;
    }
  }
  function V(e, t) {
    let n = new AbortController(),
      r = [];
    function i(t) {
      n.abort(), (n = new AbortController());
      let { signal: i } = n;
      B(e, t.url, t.transform, i, r).then((e) => {
        i.aborted || (r = e);
      });
    }
    return (
      i(t),
      {
        update(e) {
          i(e);
        },
        destroy() {
          n.abort();
        },
      }
    );
  }
  var H = l(),
    U = T(H),
    W = (t) => {
      var n = j();
      let o;
      f(
        n,
        (e) => s(e),
        () => s(),
      ),
        e(
          n,
          (e, t) => V?.(e, t),
          () => ({ url: p(u), transform: r.transformSvg ?? null }),
        ),
        b(() => {
          (o = k(n, 0, _(r.classes ?? ``), `svelte-1ro3m36`, o, { "image-unstyled": a() })),
            y(n, `role`, p(A).length > 0 ? `img` : null),
            y(n, `aria-label`, p(A).length > 0 ? p(A) : null),
            y(n, `aria-hidden`, p(A).length === 0 ? `true` : null),
            y(n, `data-pw`, r.testId),
            y(n, `testID`, r.testId);
        }),
        i(t, n);
    },
    G = (e) => {
      var t = M();
      g(
        t,
        () => ({
          ...r.nativeAttrs,
          onload: r.onload,
          class: r.classes ?? ``,
          src: p(u),
          alt: p(A),
          onerror: S,
          "data-pw": r.testId,
          testID: r.testId,
          [E]: { "image-unstyled": a() },
        }),
        void 0,
        void 0,
        void 0,
        `svelte-1ro3m36`,
      ),
        f(
          t,
          (e) => s(e),
          () => s(),
        ),
        d(t),
        i(e, t);
    };
  o(U, (e) => {
    p(x) ? e(W) : e(G, -1);
  }),
    i(t, H),
    c();
}
var P = u(`<div> </div>`),
  F = u(`<!> <!> <!> <!>`, 1),
  I = u(`<div class="empty-state-icon svelte-egygdw"><!></div>`),
  L = u(`<div class="empty-state-description svelte-egygdw"><!></div>`),
  R = u(`<div class="empty-state-description svelte-egygdw"> </div>`),
  z = u(`<div class="empty-state-actions svelte-egygdw"><!></div>`),
  B = u(`<div><!></div>`);
function V(e, r) {
  n(r, !0);
  let u = w(r, `unstyled`, 3, !1),
    d = O(() =>
      typeof r.headingLevel == `number` &&
      Number.isInteger(r.headingLevel) &&
      r.headingLevel >= 1 &&
      r.headingLevel <= 6
        ? `h${r.headingLevel}`
        : `div`,
    );
  var f = B(),
    m = h(f),
    _ = (e) => {
      var n = F(),
        c = T(n);
      a(c, () => r.icon ?? t);
      var u = C(c, 2),
        f = (e) => {
          var t = l(),
            n = T(t);
          a(n, () => r.titleSnippet), i(e, t);
        },
        m = (e) => {
          var t = l(),
            n = T(t);
          s(
            n,
            () => p(d),
            !1,
            (e, t) => {
              g(e, () => ({
                "data-pw": typeof r.testId == `string` ? `${r.testId}-title` : null,
                testID: typeof r.testId == `string` ? `${r.testId}-title` : null,
              }));
              var n = S();
              b(() => A(n, r.title)), i(t, n);
            },
          ),
            i(e, t);
        };
      o(u, (e) => {
        typeof r.titleSnippet == `function` ? e(f) : e(m, -1);
      });
      var h = C(u, 2),
        _ = (e) => {
          var t = l(),
            n = T(t);
          a(n, () => r.descriptionSnippet), i(e, t);
        },
        v = (e) => {
          var t = P(),
            n = x(t, !0);
          b(() => {
            y(t, `data-pw`, typeof r.testId == `string` ? `${r.testId}-description` : null),
              y(t, `testid`, typeof r.testId == `string` ? `${r.testId}-description` : null),
              A(n, r.description);
          }),
            i(e, t);
        };
      o(h, (e) => {
        typeof r.descriptionSnippet == `function`
          ? e(_)
          : typeof r.description == `string` && r.description.length > 0 && e(v, 1);
      });
      var w = C(h, 2);
      a(w, () => r.children ?? t), i(e, n);
    },
    E = (e) => {
      var t = F(),
        n = T(t),
        c = (e) => {
          var t = I(),
            n = h(t);
          a(n, () => r.icon), v(t), i(e, t);
        };
      o(n, (e) => {
        typeof r.icon == `function` && e(c);
      });
      var u = C(n, 2);
      s(
        u,
        () => p(d),
        !1,
        (e, t) => {
          g(
            e,
            () => ({
              class: `empty-state-title`,
              "data-pw": typeof r.testId == `string` ? `${r.testId}-title` : null,
              testID: typeof r.testId == `string` ? `${r.testId}-title` : null,
            }),
            void 0,
            void 0,
            void 0,
            `svelte-egygdw`,
          );
          var n = l(),
            s = T(n),
            c = (e) => {
              var t = l(),
                n = T(t);
              a(n, () => r.titleSnippet), i(e, t);
            },
            u = (e) => {
              var t = S();
              b(() => A(t, r.title)), i(e, t);
            };
          o(s, (e) => {
            typeof r.titleSnippet == `function` ? e(c) : e(u, -1);
          }),
            i(t, n);
        },
      );
      var f = C(u, 2),
        m = (e) => {
          var t = L(),
            n = h(t);
          a(n, () => r.descriptionSnippet),
            v(t),
            b(() => {
              y(t, `data-pw`, typeof r.testId == `string` ? `${r.testId}-description` : null),
                y(t, `testid`, typeof r.testId == `string` ? `${r.testId}-description` : null);
            }),
            i(e, t);
        },
        _ = (e) => {
          var t = R(),
            n = x(t, !0);
          b(() => {
            y(t, `data-pw`, typeof r.testId == `string` ? `${r.testId}-description` : null),
              y(t, `testid`, typeof r.testId == `string` ? `${r.testId}-description` : null),
              A(n, r.description);
          }),
            i(e, t);
        };
      o(f, (e) => {
        typeof r.descriptionSnippet == `function`
          ? e(m)
          : typeof r.description == `string` && r.description.length > 0 && e(_, 1);
      });
      var w = C(f, 2),
        E = (e) => {
          var t = z(),
            n = h(t);
          a(n, () => r.children), v(t), i(e, t);
        };
      o(w, (e) => {
        typeof r.children == `function` && e(E);
      }),
        i(e, t);
    };
  o(m, (e) => {
    u() ? e(_) : e(E, -1);
  }),
    v(f),
    b(() => {
      k(f, 1, `${u() ? `` : `empty-state`} ${r.classes ?? ``}`, `svelte-egygdw`),
        y(f, `data-pw`, typeof r.testId == `string` ? r.testId : null),
        y(f, `testid`, typeof r.testId == `string` ? r.testId : null),
        y(f, `data-density`, typeof r.density == `string` ? r.density : null);
    }),
    i(e, f),
    c();
}
export { N as n, V as t };
