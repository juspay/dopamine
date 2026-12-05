import {
  Et as e,
  F as t,
  H as n,
  N as r,
  S as i,
  Tt as a,
  U as o,
  W as s,
  at as c,
  b as l,
  bt as u,
  et as d,
  k as f,
  kt as p,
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
} from "./D8rp-yav.js";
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
      return CSS.registerProperty({ name: S, syntax: `<number>`, inherits: !0, initialValue: `0` }), !0;
    } catch (e) {
      return e instanceof DOMException && e.name === `InvalidModificationError`;
    }
  },
  D = null,
  ie = () => {
    if (D !== null) return D;
    if (typeof CSS > `u` || typeof CSS.supports != `function`) return (D = !1), D;
    let e = (() => {
      try {
        return document.createElement(`div`).animate({ opacity: 0 }, { easing: `linear(0, 1)` }), !0;
      } catch {
        return !1;
      }
    })();
    return (
      (D = CSS.supports(`line-height`, `mod(1,1)`) && CSS.supports(`line-height`, `round(down,1,1)`) && e && E()), D
    );
  },
  O = s(`<span class="animated-number-digit-glyph svelte-1wdmp3c"> </span>`),
  k = s(`<span class="animated-number-digit svelte-1wdmp3c"></span>`),
  A = s(`<span class="animated-number-literal svelte-1wdmp3c"> </span>`),
  j = s(
    `<span><span class="animated-number-plain svelte-1wdmp3c" aria-hidden="true"> </span> <span class="animated-number-visual svelte-1wdmp3c" aria-hidden="true"></span></span>`,
  );
function M(s, w) {
  e(w, !0);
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
      for (let l of e)
        if (l.type === `integer`)
          for (let e of l.value) s.push({ kind: `digit`, key: `int-${t - 1 - r}`, digit: c(R)(e) }), (r += 1);
        else if (l.type === `fraction`)
          for (let e of l.value) s.push({ kind: `digit`, key: `frac-${i}`, digit: c(R)(e) }), (i += 1);
        else if (l.type === `group`) s.push({ kind: `literal`, key: `group-${n - 1 - a}`, text: l.value }), (a += 1);
        else {
          let e = o[l.type] ?? 0;
          (o[l.type] = e + 1), s.push({ kind: `literal`, key: `${l.type}-${e}`, text: l.value });
        }
      return s;
    },
    P = (e) => {
      let t = [...e],
        n = -1,
        r = -1;
      t.forEach((e, t) => {
        c(R)(e) >= 0 && (n < 0 && (n = t), (r = t));
      });
      let i = n >= 0,
        a = i ? t.slice(0, n) : t,
        o = i ? t.slice(n, r + 1) : [],
        s = i ? t.slice(r + 1) : [],
        l = [];
      return (
        a.forEach((e, t) => {
          l.push({ kind: `literal`, key: `pre-${t}`, text: e });
        }),
        o.forEach((e, t) => {
          let n = `body-${o.length - 1 - t}`,
            r = c(R)(e);
          l.push(r >= 0 ? { kind: `digit`, key: n, digit: r } : { kind: `literal`, key: n, text: e });
        }),
        s.forEach((e, t) => {
          l.push({ kind: `literal`, key: `post-${s.length - 1 - t}`, text: e });
        }),
        l
      );
    },
    F = y(() => (typeof w.value == `number` && Object.is(w.value, -0) ? 0 : w.value)),
    I = y(() => new Intl.NumberFormat(T(), w.format)),
    L = y(() => {
      try {
        let e = c(I).resolvedOptions().numberingSystem,
          t = new Intl.NumberFormat(`en`, { numberingSystem: e, useGrouping: !1 });
        return Array.from({ length: 10 }, (e, n) => t.format(n));
      } catch {
        return M;
      }
    }),
    R = y(() => {
      let e = new Map(c(L).map((e, t) => [e, t]));
      return (t) => e.get(t) ?? -1;
    }),
    z = y(() => (typeof c(F) == `number` ? c(I).formatToParts(c(F)) : null)),
    B = y(() =>
      c(z) === null
        ? String(c(F))
        : c(z)
            .map((e) => e.value)
            .join(``),
    ),
    V = u(!1);
  t(() => {
    te(V, !0);
  });
  let H = null,
    U = 0,
    W = (e) => (H !== e && ((U = H === null ? 0 : ne(H, e, c(R))), (H = e)), U),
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
    J = y(() => (c(z) === null ? P(String(c(F))) : N(c(z)))),
    Y = y(() => w.ariaLabel ?? c(B)),
    X = y(() => c(Y).length > 0);
  var Z = j(),
    Q = d(Z),
    ae = g(Q, !0),
    $ = _(Q, 2);
  f(
    $,
    21,
    () => c(J),
    (e) => e.key,
    (e, t) => {
      var a = o(),
        s = ee(a),
        u = (e) => {
          var r = k();
          f(
            r,
            22,
            () => c(L),
            (e) => e,
            (e, r, i) => {
              var a = O(),
                o = g(a, !0);
              h(() => {
                l(a, `--_animated-number-glyph: ${c(i) ?? ``};`), (a.inert = c(i) !== c(t).digit), x(o, r);
              }),
                n(e, a);
            },
          ),
            p(r),
            i(r, () => q(c(t).digit, c(V) || D(), c(F))),
            h(() => l(r, `--_animated-number-digit: ${c(t).digit ?? ``};`)),
            n(e, r);
        },
        d = (e) => {
          var r = A(),
            i = g(r, !0);
          h(() => x(i, c(t).text)), n(e, r);
        };
      r(s, (e) => {
        c(t).kind === `digit` ? e(u) : e(d, -1);
      }),
        n(e, a);
    },
  ),
    p($),
    p(Z),
    h(() => {
      b(Z, 1, `animated-number ${w.classes ?? `` ?? ``}`, `svelte-1wdmp3c`),
        m(Z, `data-pw`, w.testId ?? null),
        m(Z, `testid`, w.testId ?? null),
        m(Z, `role`, c(X) ? `img` : null),
        m(Z, `aria-label`, c(X) ? c(Y) : null),
        m(Z, `aria-live`, E() === `off` ? null : E()),
        x(ae, c(B));
    }),
    n(s, Z),
    a();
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
