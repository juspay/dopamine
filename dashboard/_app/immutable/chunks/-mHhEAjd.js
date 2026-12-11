import {
  At as e,
  Et as t,
  F as n,
  H as r,
  N as i,
  S as a,
  Tt as o,
  U as s,
  W as c,
  at as l,
  b as u,
  bt as d,
  et as f,
  k as p,
  m,
  mt as h,
  nt as g,
  rt as _,
  t as v,
  tt as ee,
  vt as te,
  wt as y,
  x as b,
  z as x,
} from "./BKwz_nvs.js";
var S = `--_animated-number-delta`,
  C = (e, t, n) => {
    let r = e - t,
      i = n === 0 ? Math.sign(r) : n;
    return i < 0 && e > t ? e - 10 - t : i > 0 && e < t ? 10 - t + e : r;
  },
  w = (e, t) => {
    let n = ``;
    for (let r of e) {
      let e = t(r);
      e >= 0 && (n += String(e));
    }
    return n;
  },
  T = (e) => {
    let t = e.codePointAt(0);
    if (!Number.isInteger(t) || !/\p{Nd}/u.test(e)) return -1;
    let n = Number(t),
      r = n;
    for (; n - r < 9 && /\p{Nd}/u.test(String.fromCodePoint(r - 1)); ) --r;
    return n - r;
  },
  ne = (e, t, n = T) => {
    if (typeof e == `number` && typeof t == `number`) return Math.sign(t - e) || 0;
    let r = w(String(e), n),
      i = w(String(t), n);
    return r.length === i.length ? (r < i ? 1 : r > i ? -1 : 0) : Math.sign(i.length - r.length);
  },
  re = (e) => {
    let t = e.trim(),
      n = Number.parseFloat(t);
    return Number.isFinite(n) ? (t.endsWith(`ms`) ? n : t.endsWith(`s`) ? n * 1e3 : 0) : 0;
  },
  E = () => {
    try {
      return (CSS.registerProperty({ name: S, syntax: `<number>`, inherits: !0, initialValue: `0` }), !0);
    } catch (e) {
      return e instanceof DOMException && e.name === `InvalidModificationError`;
    }
  },
  D = null,
  ie = () => {
    if (D !== null) return D;
    if (typeof CSS > `u` || typeof CSS.supports != `function`) return ((D = !1), D);
    let e = (() => {
      try {
        return (document.createElement(`div`).animate({ opacity: 0 }, { easing: `linear(0, 1)` }), !0);
      } catch {
        return !1;
      }
    })();
    return (
      (D = CSS.supports(`line-height`, `mod(1,1)`) && CSS.supports(`line-height`, `round(down,1,1)`) && e && E()), D
    );
  },
  O = c(`<span class="animated-number-digit-glyph svelte-1wdmp3c"> </span>`),
  k = c(`<span class="animated-number-digit svelte-1wdmp3c"></span>`),
  A = c(`<span class="animated-number-literal svelte-1wdmp3c"> </span>`),
  j = c(
    `<span><span class="animated-number-plain svelte-1wdmp3c" aria-hidden="true"> </span> <span class="animated-number-visual svelte-1wdmp3c" aria-hidden="true"></span></span>`,
  );
function M(c, w) {
  t(w, !0);
  let T = v(w, `locale`, 3, `en-US`),
    E = v(w, `live`, 3, `off`),
    D = v(w, `animateOnMount`, 3, !1),
    M = [`0`, `1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`],
    N = (e) => {
      let t = e.reduce((e, t) => (t.type === `integer` ? e + [...t.value].length : e), 0),
        n = e.reduce((e, t) => (t.type === `group` ? e + 1 : e), 0),
        r = 0,
        i = 0,
        a = 0,
        o = {},
        s = [];
      for (let c of e)
        if (c.type === `integer`)
          for (let e of c.value) s.push({ kind: `digit`, key: `int-${t - 1 - r}`, digit: l(R)(e) }), (r += 1);
        else if (c.type === `fraction`)
          for (let e of c.value) s.push({ kind: `digit`, key: `frac-${i}`, digit: l(R)(e) }), (i += 1);
        else if (c.type === `group`) s.push({ kind: `literal`, key: `group-${n - 1 - a}`, text: c.value }), (a += 1);
        else {
          let e = o[c.type] ?? 0;
          (o[c.type] = e + 1), s.push({ kind: `literal`, key: `${c.type}-${e}`, text: c.value });
        }
      return s;
    },
    P = (e) => {
      let t = [...e],
        n = -1,
        r = -1;
      t.forEach((e, t) => {
        l(R)(e) >= 0 && (n < 0 && (n = t), (r = t));
      });
      let i = n >= 0,
        a = i ? t.slice(0, n) : t,
        o = i ? t.slice(n, r + 1) : [],
        s = i ? t.slice(r + 1) : [],
        c = [];
      return (
        a.forEach((e, t) => {
          c.push({ kind: `literal`, key: `pre-${t}`, text: e });
        }),
        o.forEach((e, t) => {
          let n = `body-${o.length - 1 - t}`,
            r = l(R)(e);
          c.push(r >= 0 ? { kind: `digit`, key: n, digit: r } : { kind: `literal`, key: n, text: e });
        }),
        s.forEach((e, t) => {
          c.push({ kind: `literal`, key: `post-${s.length - 1 - t}`, text: e });
        }),
        c
      );
    },
    F = y(() => (typeof w.value == `number` && Object.is(w.value, -0) ? 0 : w.value)),
    I = y(() => new Intl.NumberFormat(T(), w.format)),
    L = y(() => {
      try {
        let e = l(I).resolvedOptions().numberingSystem,
          t = new Intl.NumberFormat(`en`, { numberingSystem: e, useGrouping: !1 });
        return Array.from({ length: 10 }, (e, n) => t.format(n));
      } catch {
        return M;
      }
    }),
    R = y(() => {
      let e = new Map(l(L).map((e, t) => [e, t]));
      return (t) => e.get(t) ?? -1;
    }),
    z = y(() => (typeof l(F) == `number` ? l(I).formatToParts(l(F)) : null)),
    B = y(() =>
      l(z) === null
        ? String(l(F))
        : l(z)
            .map((e) => e.value)
            .join(``),
    ),
    V = d(!1);
  n(() => {
    te(V, !0);
  });
  let H = null,
    U = 0,
    W = (e) => (H !== e && ((U = H === null ? 0 : ne(H, e, l(R))), (H = e)), U),
    G = new WeakMap(),
    K = new WeakMap(),
    q = (e, t, n) => (r) => {
      let i = W(n),
        a = G.has(r),
        o = G.get(r) ?? 0;
      if ((G.set(r, e), !t || !ie())) return;
      let s = C(e, a ? o : 0, i);
      if (s === 0) return;
      let c = getComputedStyle(r),
        l = re(c.getPropertyValue(`--_animated-number-spin-duration`));
      if (l <= 0) return;
      let u = c.getPropertyValue(`--_animated-number-spin-easing`).trim();
      try {
        r.animate({ [S]: [-s, 0] }, { duration: l, easing: u.length > 0 ? u : `linear`, composite: `accumulate` });
      } catch {
        return;
      }
      let d = (K.get(r) ?? 0) + 1;
      K.set(r, d), r.classList.add(`animated-number-digit--spinning`);
      let f = () => {
        K.get(r) === d && r.classList.remove(`animated-number-digit--spinning`);
      };
      Promise.all(r.getAnimations().map((e) => e.finished)).then(f, f);
    },
    J = y(() => (l(z) === null ? P(String(l(F))) : N(l(z)))),
    Y = y(() => w.ariaLabel ?? l(B)),
    X = y(() => l(Y).length > 0);
  var Z = j(),
    Q = f(Z),
    ae = g(Q, !0),
    $ = _(Q, 2);
  p(
    $,
    21,
    () => l(J),
    (e) => e.key,
    (t, n) => {
      var o = s(),
        c = ee(o),
        d = (t) => {
          var i = k();
          p(
            i,
            22,
            () => l(L),
            (e) => e,
            (e, t, i) => {
              var a = O(),
                o = g(a, !0);
              h(() => {
                u(a, `--_animated-number-glyph: ${l(i) ?? ``};`), (a.inert = l(i) !== l(n).digit), x(o, t);
              }),
                r(e, a);
            },
          ),
            e(i),
            a(i, () => q(l(n).digit, l(V) || D(), l(F))),
            h(() => u(i, `--_animated-number-digit: ${l(n).digit ?? ``};`)),
            r(t, i);
        },
        f = (e) => {
          var t = A(),
            i = g(t, !0);
          h(() => x(i, l(n).text)), r(e, t);
        };
      i(c, (e) => {
        l(n).kind === `digit` ? e(d) : e(f, -1);
      }),
        r(t, o);
    },
  ),
    e($),
    e(Z),
    h(() => {
      b(Z, 1, `animated-number ${w.classes ?? `` ?? ``}`, `svelte-1wdmp3c`),
        m(Z, `data-pw`, w.testId ?? null),
        m(Z, `testid`, w.testId ?? null),
        m(Z, `role`, l(X) ? `img` : null),
        m(Z, `aria-label`, l(X) ? l(Y) : null),
        m(Z, `aria-live`, E() === `off` ? null : E()),
        x(ae, l(B));
    }),
    r(c, Z),
    o();
}
function N(e, t, n, r, i) {
  let a = t;
  for (let t = 0; t < e; t += 1) {
    if (((a += n), a < 0 || a >= e)) {
      if (!r) return -1;
      a = ((a % e) + e) % e;
    }
    if (i?.(a) !== !0) return a;
  }
  return -1;
}
var P = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
</svg>
`;
export { N as n, M as r, P as t };
