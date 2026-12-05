import {
  B as e,
  C as t,
  Et as n,
  H as r,
  I as i,
  J as a,
  N as o,
  P as s,
  R as c,
  Tt as l,
  U as u,
  W as d,
  X as f,
  Y as p,
  a as m,
  at as h,
  b as g,
  bt as _,
  et as v,
  kt as y,
  m as b,
  mt as x,
  nt as S,
  rt as C,
  t as w,
  tt as T,
  vt as E,
  wt as D,
  x as O,
  z as ee,
} from "./D8rp-yav.js";
import { h as k, m as A, r as j } from "./DjyBsSpb.js";
var M = `a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, audio[controls], video[controls], iframe, [contenteditable=""], [contenteditable="true"]`;
function N(e) {
  let t = e instanceof HTMLElement || e instanceof SVGElement ? e.assignedSlot : null;
  if (t !== null) return t;
  let n = e.getRootNode();
  return e.parentElement ?? (n instanceof ShadowRoot ? n.host : null);
}
function P(e) {
  if (e.hasAttribute(`hidden`)) return !1;
  for (let t = e; t !== null; t = N(t)) if (t.hasAttribute(`inert`)) return !1;
  return typeof e.checkVisibility != `function` || e.checkVisibility({ visibilityProperty: !0 });
}
function F(e, t, n) {
  if (!(e instanceof HTMLElement) || e.matches(`:disabled`)) return null;
  let r = e.tabIndex >= 0;
  return (e.matches(M) ? !t || r : e.hasAttribute(`tabindex`) && r) && (n || P(e)) ? e : null;
}
function* I(e) {
  if (e instanceof HTMLSlotElement) {
    let t = e.assignedElements({ flatten: !0 });
    yield* t.length > 0 ? t : Array.from(e.children);
  } else yield* Array.from(e.children);
}
function L(e) {
  return e instanceof Element && e.shadowRoot !== null ? e.shadowRoot : e;
}
function* R(e) {
  for (let t of I(e)) yield t, yield* R(L(t));
}
function* z(e, t = {}) {
  let n = t.tabbableOnly === !0,
    r = t.includeHidden === !0;
  if (t.includeRoot === !0 && e instanceof Element) {
    let t = F(e, n, r);
    t !== null && (yield t);
  }
  for (let t of R(L(e))) {
    let e = F(t, n, r);
    e !== null && (yield e);
  }
}
function B(e, t = {}) {
  let n = z(e, t).next();
  return n.done === !0 ? null : n.value;
}
function V(e) {
  return B(e, { tabbableOnly: !0 }) !== null;
}
function H(e) {
  let t = [];
  for (let n of Array.from(e.children)) n instanceof HTMLSlotElement ? t.push(...I(n)) : t.push(n);
  return t;
}
function U(e, t = !0) {
  let n = null;
  function r() {
    n === null &&
      (n = requestAnimationFrame(() => {
        (n = null), e();
      }));
  }
  let i = t ? r : e;
  return (
    window.addEventListener(`scroll`, i, { capture: !0, passive: !0 }),
    window.addEventListener(`resize`, i),
    () => {
      window.removeEventListener(`scroll`, i, { capture: !0 }),
        window.removeEventListener(`resize`, i),
        n !== null && cancelAnimationFrame(n);
    }
  );
}
function W(e, t = !1) {
  let n = t && typeof Element < `u` && e instanceof Element ? e.closest(`dialog[open]`) : null;
  if (n !== null) return n;
  let r = typeof e.getRootNode == `function` ? e.getRootNode() : null;
  return typeof ShadowRoot < `u` && r instanceof ShadowRoot ? r : document.body;
}
function G(e, t, n) {
  let r = { left: t, top: n, transform: `` },
    i = e?.ownerDocument;
  if (i == null || typeof Element > `u` || typeof ShadowRoot > `u`) return r;
  let a = e instanceof Element ? e : e instanceof ShadowRoot ? e.host : null,
    o = i.defaultView;
  for (; a !== null; ) {
    let e = o?.getComputedStyle(a);
    if (
      [e?.transform, e?.translate, e?.rotate, e?.scale, e?.filter, e?.backdropFilter, e?.perspective].some(
        (e) => typeof e == `string` && e !== `` && e !== `none`,
      )
    )
      break;
    a = N(a);
  }
  if (a === null) return r;
  let s = i.createElement(`span`);
  (s.style.cssText = `all:initial;position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none`),
    e.appendChild(s);
  let c = s.getBoundingClientRect();
  s.style.left = `100px`;
  let l = s.getBoundingClientRect();
  (s.style.left = `0`), (s.style.top = `100px`);
  let u = s.getBoundingClientRect();
  s.remove();
  let d = (l.left - c.left) / 100,
    f = (l.top - c.top) / 100,
    p = (u.left - c.left) / 100,
    m = (u.top - c.top) / 100,
    h = d * m - f * p;
  if (Math.abs(h) < 1e-6) return r;
  let g = t - c.left,
    _ = n - c.top;
  return {
    left: (m * g - p * _) / h,
    top: (d * _ - f * g) / h,
    transform: `matrix(${m / h},${-f / h},${-p / h},${d / h},0,0)`,
  };
}
function te(e, t) {
  var n = u(),
    a = T(n);
  i(a, () => t.snippet), r(e, n);
}
var K = d(`<span class="tooltip-icon svelte-1dcurka" aria-hidden="true"><!></span>`),
  ne = d(`<span class="tooltip-text svelte-1dcurka"> </span>`),
  re = d(`<div role="tooltip"><div class="tooltip-arrow svelte-1dcurka"></div> <!></div>`),
  ie = d(`<div role="none"><!> <!> <!> <!></div>`);
function q(a, d) {
  n(d, !0);
  let k = w(d, `position`, 3, `top`),
    A = w(d, `delay`, 3, 0),
    j = w(d, `iconPosition`, 3, `leading`),
    M = w(d, `usePortal`, 3, !1),
    N = _(!1),
    P = _(null),
    F = _(0),
    I = { top: `bottom`, bottom: `top`, left: `right`, right: `left` },
    L = _(!1),
    R = D(() => (h(L) ? I[k()] : k())),
    z = (e, t) =>
      t === `right`
        ? e.right > window.innerWidth - 8
        : t === `left`
          ? e.left < 8
          : t === `top`
            ? e.top < 8
            : e.bottom > window.innerHeight - 8,
    B = (e) => {
      if (typeof window < `u`) {
        let t = e.getBoundingClientRect();
        if ((E(L, z(t, k()), !0), k() === `top` || k() === `bottom`)) {
          let e = t.right - (window.innerWidth - 8),
            n = 8 - t.left;
          E(F, e > 0 ? -e : n > 0 ? n : 0, !0);
        } else {
          let e = t.bottom - (window.innerHeight - 8),
            n = 8 - t.top;
          E(F, e > 0 ? -e : n > 0 ? n : 0, !0);
        }
      }
      return {
        destroy: () => {
          E(F, 0), E(L, !1);
        },
      };
    },
    V = _(null),
    H = null,
    U = null,
    q = (e, t) =>
      t === `top`
        ? { top: e.top - 8, left: e.left + e.width / 2, transform: `translate(-50%, -100%)` }
        : t === `bottom`
          ? { top: e.bottom + 8, left: e.left + e.width / 2, transform: `translate(-50%, 0)` }
          : t === `left`
            ? { top: e.top + e.height / 2, left: e.left - 8, transform: `translate(-100%, -50%)` }
            : { top: e.top + e.height / 2, left: e.right + 8, transform: `translate(0, -50%)` },
    J = (e) => {
      let t = `var(--tooltip-arrow-color,var(--tooltip-background,#333333))`,
        n = `transparent`,
        r = `position:absolute;width:0;height:0;border-style:solid;`;
      return e === `top`
        ? `${r}top:100%;left:50%;transform:translateX(-50%);border-width:5px 5px 0 5px;border-color:${t} ${n} ${n} ${n};`
        : e === `bottom`
          ? `${r}bottom:100%;left:50%;transform:translateX(-50%);border-width:0 5px 5px 5px;border-color:${n} ${n} ${t} ${n};`
          : e === `left`
            ? `${r}top:50%;left:100%;transform:translateY(-50%);border-width:5px 0 5px 5px;border-color:${n} ${n} ${n} ${t};`
            : `${r}top:50%;right:100%;transform:translateY(-50%);border-width:5px 5px 5px 0;border-color:${n} ${t} ${n} ${n};`;
    };
  function Y(e, t) {
    let n = e.parentNode;
    if (n === null) return;
    let r = G(n, t.left, t.top);
    (e.style.top = `${r.top}px`),
      (e.style.left = `${r.left}px`),
      (e.style.transformOrigin = `0 0`),
      (e.style.transform = [r.transform, t.transform].filter(Boolean).join(` `));
  }
  let X = (e, t, n) => {
      if (typeof window > `u`) return n;
      let r = e.getBoundingClientRect();
      if (!z(r, n)) return n;
      let i = I[n];
      Y(e, q(t, i));
      let a = e.firstElementChild;
      return a instanceof HTMLElement && (a.style.cssText = J(i)), i;
    },
    ae = (e, t, n) => {
      if (typeof window > `u`) return;
      let r = e.getBoundingClientRect(),
        i = 0,
        a = 0;
      if (
        (n === `top` || n === `bottom`
          ? r.right > window.innerWidth - 8
            ? (i = window.innerWidth - 8 - r.right)
            : r.left < 8 && (i = 8 - r.left)
          : r.bottom > window.innerHeight - 8
            ? (a = window.innerHeight - 8 - r.bottom)
            : r.top < 8 && (a = 8 - r.top),
        i === 0 && a === 0)
      )
        return;
      let o = q(t, n);
      Y(e, { ...o, left: o.left + i, top: o.top + a });
      let s = e.firstElementChild;
      s instanceof HTMLElement &&
        (i !== 0 && (s.style.left = `calc(50% - ${i}px)`), a !== 0 && (s.style.top = `calc(50% - ${a}px)`));
    },
    oe = (e, t) => {
      if (typeof document > `u`) return null;
      let n = document.createElement(`div`);
      n.setAttribute(`role`, `tooltip`);
      let r = typeof d.testId == `string` ? `${d.testId}-bubble` : `tooltip-bubble`;
      n.setAttribute(`data-pw`, r), n.setAttribute(`testID`, r);
      let i = q(e, t);
      n.style.cssText = [
        `position:fixed`,
        `top:${i.top}px`,
        `left:${i.left}px`,
        `transform:${i.transform}`,
        `z-index:var(--tooltip-z-index,1000)`,
        `max-width:var(--tooltip-max-width,200px)`,
        `background:var(--tooltip-background,#333333)`,
        `color:var(--tooltip-color,#ffffff)`,
        `font-size:var(--tooltip-font-size,12px)`,
        `font-weight:var(--tooltip-font-weight,400)`,
        `font-family:var(--tooltip-font-family,inherit)`,
        `padding:var(--tooltip-padding,6px 10px)`,
        `border-radius: var(--tooltip-border-radius, var(--radius, 4px))`,
        `border:var(--tooltip-border,none)`,
        `box-shadow:var(--tooltip-box-shadow,0 2px 6px rgba(0,0,0,0.15))`,
        `white-space:normal`,
        `word-wrap:break-word`,
        `pointer-events:none`,
        `transition:opacity var(--tooltip-opacity-duration,var(--duration-quick,var(--motion-duration,0.15s))) var(--tooltip-opacity-easing,var(--ease-in-out,var(--motion-easing,ease-in-out)))`,
      ].join(`;`);
      let a = document.createElement(`div`);
      if (((a.style.cssText = J(t)), n.appendChild(a), typeof d.content == `function`)) {
        let e = document.createElement(`span`);
        n.appendChild(e), (U = c(te, { target: e, props: { snippet: d.content } }));
      } else {
        let e = document.createElement(`span`);
        (e.style.cssText = `color:var(--tooltip-color,#ffffff)`), (e.textContent = d.text), n.appendChild(e);
      }
      return n;
    },
    Z = () => {
      if (h(P) !== null) return;
      let e = () => {
        if ((E(P, null), E(N, !0), M() && h(V) !== null && typeof document < `u`)) {
          let e = h(V).getBoundingClientRect(),
            t = k();
          if (H !== null) return;
          if (((H = oe(e, t)), H !== null)) {
            W(h(V), !0).appendChild(H), Y(H, q(e, t));
            let n = X(H, e, t);
            ae(H, e, n);
          }
        }
      };
      A() > 0 ? E(P, setTimeout(e, A()), !0) : e();
    },
    Q = () => {
      h(P) !== null && (clearTimeout(h(P)), E(P, null)),
        E(N, !1),
        U !== null && (e(U), (U = null)),
        H !== null && typeof document < `u` && (H.remove(), (H = null));
    };
  s(() => {
    h(P) !== null && clearTimeout(h(P)), U !== null && e(U), H !== null && typeof document < `u` && H.remove();
  });
  var $ = ie(),
    se = v($),
    ce = (e) => {
      var t = K(),
        n = v(t);
      i(n, () => d.icon), y(t), r(e, t);
    };
  o(se, (e) => {
    typeof d.icon == `function` && j() === `leading` && e(ce);
  });
  var le = C(se, 2);
  i(le, () => d.children);
  var ue = C(le, 2),
    de = (e) => {
      var t = K(),
        n = v(t);
      i(n, () => d.icon), y(t), r(e, t);
    };
  o(ue, (e) => {
    typeof d.icon == `function` && j() === `trailing` && e(de);
  });
  var fe = C(ue, 2),
    pe = (e) => {
      var n = re();
      let a;
      var s = C(v(n), 2),
        c = (e) => {
          var t = u(),
            n = T(t);
          i(n, () => d.content), r(e, t);
        },
        l = (e) => {
          var t = ne(),
            n = S(t, !0);
          x(() => ee(n, d.text)), r(e, t);
        };
      o(s, (e) => {
        typeof d.content == `function` ? e(c) : e(l, -1);
      }),
        y(n),
        t(n, (e) => B?.(e)),
        x(() => {
          O(n, 1, `tooltip-bubble ${h(R) ?? ``}`, `svelte-1dcurka`),
            b(n, `data-pw`, typeof d.testId == `string` ? `${d.testId}-bubble` : `tooltip-bubble`),
            b(n, `testid`, typeof d.testId == `string` ? `${d.testId}-bubble` : `tooltip-bubble`),
            (a = g(n, ``, a, { "--tooltip-shift": `${h(F) ?? ``}px` }));
        }),
        r(e, n);
    };
  o(fe, (e) => {
    h(N) && !M() && e(pe);
  }),
    y($),
    m(
      $,
      (e) => E(V, e),
      () => h(V),
    ),
    x(() => {
      O($, 1, `tooltip-container ${d.classes ?? `` ?? ``}`, `svelte-1dcurka`),
        b($, `data-pw`, d.testId),
        b($, `testid`, d.testId);
    }),
    f(`mouseenter`, $, Z),
    f(`mouseleave`, $, Q),
    p(`focusin`, $, Z),
    p(`focusout`, $, Q),
    r(a, $),
    l();
}
a([`focusin`, `focusout`]);
var J = d(`<span class="verif-dot svelte-niia12" role="img"></span>`),
  Y = d(`<span class="verif-pill-wrap svelte-niia12"><!></span>`);
function X(e, t) {
  n(t, !0);
  let i = w(t, `size`, 3, `badge`),
    a = D(() => k(t.score)),
    s = D(() => A(t.score)),
    c = D(() => (t.confidence == null ? h(a) : `${h(a)} (${Math.round(t.confidence * 100)}% confidence)`)),
    d = D(() =>
      t.score === `verified_useful`
        ? `var(--ok-bg)`
        : t.score === `partially_verified`
          ? `var(--warn-bg)`
          : t.score === `outdated`
            ? `var(--bad-bg)`
            : `var(--neutral-bg)`,
    ),
    f = D(() =>
      t.score === `verified_useful`
        ? `color-mix(in srgb, var(--ok)      28%, transparent)`
        : t.score === `partially_verified`
          ? `color-mix(in srgb, var(--warn)    28%, transparent)`
          : t.score === `outdated`
            ? `color-mix(in srgb, var(--bad)     28%, transparent)`
            : `color-mix(in srgb, var(--neutral) 28%, transparent)`,
    ),
    p = D(() =>
      t.score === `verified_useful`
        ? `color-mix(in srgb, var(--ok)      35%, transparent)`
        : t.score === `partially_verified`
          ? `color-mix(in srgb, var(--warn)    35%, transparent)`
          : t.score === `outdated`
            ? `color-mix(in srgb, var(--bad)     35%, transparent)`
            : `color-mix(in srgb, var(--neutral) 35%, transparent)`,
    );
  var m = u(),
    _ = T(m),
    S = (e) => {
      q(e, {
        get text() {
          return h(c);
        },
        position: `top`,
        children: (e) => {
          var t = J();
          x(() => {
            g(t, `background:${h(s) ?? ``}`), b(t, `aria-label`, h(c));
          }),
            r(e, t);
        },
        $$slots: { default: !0 },
      });
    },
    C = (e) => {
      var t = Y(),
        n = v(t);
      j(n, {
        get text() {
          return h(a);
        },
      }),
        y(t),
        x(() =>
          g(
            t,
            `--pill-color:${h(s) ?? ``};--pill-background:${h(d) ?? ``};--pill-hover-background:${h(f) ?? ``};--pill-hover-color:${h(s) ?? ``};--pill-border:1px solid ${h(p) ?? ``}`,
          ),
        ),
        r(e, t);
    };
  o(_, (e) => {
    i() === `dot` ? e(S) : e(C, -1);
  }),
    r(e, m),
    l();
}
export { U as a, B as c, W as i, V as l, q as n, N as o, G as r, H as s, X as t, z as u };
