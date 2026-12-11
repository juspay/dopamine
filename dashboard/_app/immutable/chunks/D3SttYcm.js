import {
  C as e,
  Et as t,
  G as n,
  H as r,
  N as i,
  Tt as a,
  U as o,
  W as s,
  Z as c,
  a as l,
  at as u,
  bt as d,
  f,
  j as p,
  m,
  mt as h,
  t as g,
  tt as _,
  u as v,
  vt as y,
  wt as b,
  x,
} from "./BKwz_nvs.js";
var S = n(`<svg></svg>`),
  C = s(`<img/>`);
function w(n, s) {
  t(s, !0);
  let w = g(s, `unstyled`, 3, !1),
    T = g(s, `element`, 15),
    E = b(() => s.src),
    D = d(null);
  function O(e) {
    return e.startsWith(`data:image/svg+xml`) ? !0 : (e.split(`?`)[0] ?? ``).endsWith(`.svg`);
  }
  let k = b(() => (s.inlineSvg === !0 || typeof s.transformSvg == `function`) && O(u(E)) && u(D) !== u(E));
  function A(e) {
    typeof s.fallback == `string` && s.fallback.length > 0 && u(E) !== s.fallback
      ? y(E, s.fallback)
      : (s.onerror?.(), s.onimageerror?.(e));
  }
  let j = new Set([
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
    M = b(() => s.alt ?? ``);
  function N(e, t) {
    let n = u(M).length > 0;
    switch (t.toLowerCase()) {
      case `role`:
        return P(e, t, n ? `img` : null);
      case `aria-label`:
        return P(e, t, n ? u(M) : null);
      case `aria-hidden`:
        return P(e, t, n ? null : `true`);
      case `data-pw`:
      case `testid`:
        return P(e, t, s.testId ?? null);
      default:
        return !1;
    }
  }
  function P(e, t, n) {
    return (n === null ? e.removeAttribute(t) : e.setAttribute(t, n), !0);
  }
  function F(e) {
    return j.has(e) || e.startsWith(`aria-`);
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
      if (!a.ok) return (y(D, t, !0), i);
      let o = await a.text(),
        s = typeof n == `function`,
        c = s ? n(o) : o,
        l = new DOMParser().parseFromString(c, `image/svg+xml`);
      if (l.querySelector(`parsererror`) !== null) return (y(D, t, !0), i);
      let u = l.querySelector(`svg`);
      if (u === null) return (y(D, t, !0), i);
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
      return (r.aborted || y(D, t, !0), i);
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
  var H = o(),
    U = _(H),
    W = (t) => {
      var n = S();
      let i;
      l(
        n,
        (e) => T(e),
        () => T(),
      ),
        e(
          n,
          (e, t) => V?.(e, t),
          () => ({ url: u(E), transform: s.transformSvg ?? null }),
        ),
        h(() => {
          (i = x(n, 0, p(s.classes ?? ``), `svelte-1ro3m36`, i, { "image-unstyled": w() })),
            m(n, `role`, u(M).length > 0 ? `img` : null),
            m(n, `aria-label`, u(M).length > 0 ? u(M) : null),
            m(n, `aria-hidden`, u(M).length === 0 ? `true` : null),
            m(n, `data-pw`, s.testId),
            m(n, `testID`, s.testId);
        }),
        r(t, n);
    },
    G = (e) => {
      var t = C();
      f(
        t,
        () => ({
          ...s.nativeAttrs,
          onload: s.onload,
          class: s.classes ?? ``,
          src: u(E),
          alt: u(M),
          onerror: A,
          "data-pw": s.testId,
          testID: s.testId,
          [v]: { "image-unstyled": w() },
        }),
        void 0,
        void 0,
        void 0,
        `svelte-1ro3m36`,
      ),
        l(
          t,
          (e) => T(e),
          () => T(),
        ),
        c(t),
        r(e, t);
    };
  i(U, (e) => {
    u(k) ? e(W) : e(G, -1);
  }),
    r(n, H),
    a();
}
export { w as t };
