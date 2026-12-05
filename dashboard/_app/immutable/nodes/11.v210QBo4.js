import {
  A as e,
  C as t,
  D as n,
  Dt as r,
  E as i,
  Et as a,
  H as o,
  I as s,
  J as c,
  K as l,
  N as u,
  O as d,
  Ot as f,
  P as p,
  Q as m,
  St as h,
  Tt as g,
  U as _,
  W as v,
  X as y,
  Y as b,
  _t as x,
  a as S,
  at as C,
  b as ee,
  bt as w,
  ct as T,
  et as E,
  f as te,
  g as D,
  gt as ne,
  h as O,
  ht as re,
  it as k,
  j as A,
  k as ie,
  kt as j,
  lt as M,
  m as N,
  mt as P,
  n as F,
  nt as I,
  o as L,
  p as ae,
  pt as oe,
  q as R,
  r as se,
  rt as z,
  st as ce,
  t as B,
  tt as V,
  u as le,
  vt as H,
  w as U,
  wt as W,
  x as G,
  xt as K,
  yt as ue,
  z as q,
} from "../chunks/D8rp-yav.js";
import "../chunks/DgKB3CG3.js";
import { t as de } from "../chunks/Bv_HcChB.js";
import { t as J } from "../chunks/DAy10oIx.js";
import { d as fe, i as pe } from "../chunks/D0gNssjx.js";
import { a as Y, i as me, r as he, t as ge } from "../chunks/DjyBsSpb.js";
import { a as _e, c as ve, i as ye, n as be, r as xe, t as Se } from "../chunks/DjNPavdx.js";
import { t as Ce } from "../chunks/D6bBbTVC.js";
import { t as we } from "../chunks/CLSCZiiY.js";
import { n as Te, t as X } from "../chunks/WW4nuTUe.js";
import { i as Ee, n as De, r as Oe, t as ke } from "../chunks/BuRKTjQB.js";
import { i as Ae, n as je, r as Me, t as Ne } from "../chunks/DBmWrQzv.js";
import { n as Pe, r as Fe, t as Ie } from "../chunks/dXA2tNc8.js";
function Le(e) {
  let t = e - 1;
  return t * t * t + 1;
}
var Re =
    typeof window < `u` && typeof window.matchMedia == `function`
      ? window.matchMedia(`(prefers-reduced-motion: reduce)`)
      : null,
  ze = w(k(Re?.matches ?? !1));
Re?.addEventListener(`change`, (e) => {
  H(ze, e.matches, !0);
});
var Be = {
    get current() {
      return C(ze);
    },
  },
  Ve = (e) => {
    let t = e.trim();
    if (t.endsWith(`ms`)) {
      let e = Number.parseFloat(t);
      return Number.isFinite(e) ? e : null;
    }
    if (t.endsWith(`s`)) {
      let e = Number.parseFloat(t);
      return Number.isFinite(e) ? e * 1e3 : null;
    }
    return null;
  },
  He = (e) => {
    let t = e.trim();
    if (!t.endsWith(`px`)) return null;
    let n = Number.parseFloat(t);
    return Number.isFinite(n) ? n : null;
  },
  Ue = {
    ease: [0.25, 0.1, 0.25, 1],
    "ease-in": [0.42, 0, 1, 1],
    "ease-out": [0, 0, 0.58, 1],
    "ease-in-out": [0.42, 0, 0.58, 1],
  };
function We(e, t, n, r) {
  let i = (e, t) => 1 - 3 * t + 3 * e,
    a = (e, t) => 3 * t - 6 * e,
    o = (e) => 3 * e,
    s = (e, t, n) => ((i(t, n) * e + a(t, n)) * e + o(t)) * e,
    c = (e, t, n) => 3 * i(t, n) * e * e + 2 * a(t, n) * e + o(t),
    l = (t) => {
      let r = t;
      for (let i = 0; i < 8; i += 1) {
        let i = c(r, e, n);
        if (Math.abs(i) < 1e-6) break;
        r -= (s(r, e, n) - t) / i;
      }
      return r;
    };
  return (e) => (e <= 0 ? 0 : e >= 1 ? 1 : s(l(e), t, r));
}
var Ge = /^cubic-bezier\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)$/;
function Ke(e) {
  let t = e.trim();
  if (t === ``) return null;
  if (t === `linear`) return (e) => e;
  let n = Ue[t];
  if (n) return We(...n);
  let r = Ge.exec(t);
  if (!r) return null;
  let [i, a, o, s] = r.slice(1).map(Number.parseFloat);
  return i < 0 || i > 1 || o < 0 || o > 1 ? null : We(i, a, o, s);
}
var qe = (e, t) => {
  for (let n of t) {
    let t = e.getPropertyValue(n).trim();
    if (t !== ``) return t;
  }
  return null;
};
function Je(e, t) {
  let n = getComputedStyle(e),
    r = qe(n, t.durationTokens),
    i = (r === null ? null : Ve(r)) ?? t.fallbackDuration,
    a = t.x ?? 0,
    o = t.y ?? 0;
  if (t.distanceTokens) {
    let e = qe(n, t.distanceTokens),
      r = (e === null ? null : He(e)) ?? t.fallbackDistance ?? Math.max(Math.abs(a), Math.abs(o)),
      i = Math.abs(r);
    (a = a === 0 ? 0 : Math.sign(a) * i), (o = o === 0 ? 0 : Math.sign(o) * i);
  }
  let s = t.easingTokens ? qe(n, t.easingTokens) : null,
    c = (s === null ? null : Ke(s)) ?? t.easing ?? Le,
    l =
      typeof window < `u` && typeof window.matchMedia == `function`
        ? window.matchMedia(`(prefers-reduced-motion: reduce)`).matches
        : Be.current;
  l && ((i = 0.001), (a = 0), (o = 0));
  let u = +n.opacity,
    d = n.transform === `none` ? `` : n.transform;
  return {
    duration: i,
    easing: c,
    css: (e) => `
      transform: ${d} translate(${(1 - e) * a}px, ${(1 - e) * o}px);
      opacity: ${l ? u : u * e};
    `,
  };
}
var Ye = v(
  `<div><label class="text svelte-mxa3kc"> </label> <label class="switch svelte-mxa3kc"><input class="input-checkbox svelte-mxa3kc" type="checkbox"/> <span class="slider round svelte-mxa3kc"></span></label></div> <!> <!>`,
  1,
);
function Xe(e, t) {
  let n = l();
  a(t, !0);
  let r = B(t, `checked`, 15, !1),
    i = B(t, `text`, 3, ``),
    s = B(t, `disabled`, 3, !1),
    c = B(t, `required`, 3, !1),
    d = B(t, `invalid`, 3, !1),
    p = W(() => Oe(n, { error: t.errorMessage, info: t.infoMessage, invalid: d() })),
    m = T(() => r()),
    h = w(null);
  re(() => {
    let e = C(h);
    if (e !== null)
      return De(
        e,
        () => r(),
        (t) => {
          r() === t && r(e.checked);
        },
      );
  });
  let _ = W(() => t.id?.trim() || `toggle-${n}`),
    v = (e) => {
      e.target instanceof HTMLInputElement && typeof e.target.checked == `boolean` && r(e.target.checked),
        t.onclick?.(r());
    };
  var y = Ye(),
    x = V(y);
  let ee;
  var te = E(x),
    ne = I(te, !0),
    k = z(te, 2),
    A = E(k);
  S(
    A,
    (e) => H(h, e),
    () => C(h),
  ),
    f(2),
    j(k),
    j(x);
  var ie = z(x, 2),
    M = (e) => {
      {
        let n = W(() => (typeof t.testId == `string` ? `${t.testId}-error-message` : null));
        Ee(e, {
          get id() {
            return C(p).errorId;
          },
          get text() {
            return t.errorMessage;
          },
          get testId() {
            return C(n);
          },
          alert: !0,
        });
      }
    };
  u(ie, (e) => {
    C(p).showsError && e(M);
  });
  var F = z(ie, 2),
    L = (e) => {
      {
        let n = W(() => (typeof t.testId == `string` ? `${t.testId}-info-message` : null));
        Ee(e, {
          get id() {
            return C(p).infoId;
          },
          get text() {
            return t.infoMessage;
          },
          get testId() {
            return C(n);
          },
        });
      }
    };
  u(F, (e) => {
    C(p).showsInfo && e(L);
  }),
    P(
      (e, n) => {
        (ee = G(x, 1, `container ${t.classes ?? `` ?? ``}`, `svelte-mxa3kc`, ee, { disabled: s() })),
          N(x, `aria-disabled`, s()),
          N(x, `data-pw`, t.testId),
          N(x, `testid`, t.testId),
          N(te, `for`, C(_)),
          N(te, `hidden`, i().length === 0),
          q(ne, i()),
          N(A, `id`, C(_)),
          N(A, `role`, t.inputRole === `switch` ? `switch` : t.inputRole === `checkbox` ? `checkbox` : null),
          N(A, `aria-describedby`, C(p).describedBy),
          N(A, `aria-invalid`, C(p).ariaInvalid),
          O(A, r()),
          (A.defaultChecked = m),
          (A.disabled = s()),
          D(A, t.value ?? null),
          (A.required = c()),
          N(A, `name`, typeof t.name == `string` ? t.name : null),
          N(A, `form`, typeof t.form == `string` ? t.form : null),
          N(A, `data-state`, r() ? `checked` : `unchecked`),
          N(A, `data-disabled`, s() ? `` : null),
          N(A, `aria-label`, e),
          N(A, `aria-labelledby`, n);
      },
      [() => t.ariaLabel?.trim() || null, () => t.ariaLabelledby?.trim() || null],
    ),
    b(`click`, A, v),
    o(e, y),
    g();
}
c([`click`]);
var Ze = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" xmlns="http://www.w3.org/2000/svg">
  <line x1="5" y1="12" x2="19" y2="12"></line>
</svg>
`,
  Qe = v(`<span class="icon svelte-5k8lqa"></span>`),
  $e = v(`<span class="icon dash svelte-5k8lqa"></span>`),
  et = v(
    `<label><input type="checkbox" class="native-checkbox svelte-5k8lqa" aria-hidden="true"/> <span><!> <!></span> <span class="label svelte-5k8lqa"> </span></label> <!> <!>`,
    1,
  );
function tt(e, t) {
  let n = l();
  a(t, !0);
  let r = B(t, `text`, 3, ``),
    i = B(t, `checked`, 15, !1),
    c = B(t, `disabled`, 3, !1),
    f = B(t, `indeterminate`, 15, !1),
    p = B(t, `controlled`, 3, !1),
    m = B(t, `required`, 3, !1),
    h = B(t, `invalid`, 3, !1),
    v = W(() => Oe(n, { error: t.errorMessage, info: t.infoMessage, invalid: h() })),
    x = W(() => !f() && i()),
    ee = W(() => (f() ? `indeterminate` : i() ? `checked` : `unchecked`)),
    T = w(null),
    re = w(null),
    k = W(() =>
      r().length > 0 ? r() : typeof t.ariaLabel == `string` && t.ariaLabel.trim() !== `` ? t.ariaLabel : null,
    );
  function A() {
    c() ||
      (p()
        ? t.onclick?.(!i())
        : (ne(() => {
            i(!i()), f() && f(!1);
          }),
          t.onclick?.(i()),
          C(re)?.dispatchEvent(new Event(`input`, { bubbles: !0, composed: !0 })),
          C(re)?.dispatchEvent(new Event(`change`, { bubbles: !0, composed: !0 }))));
  }
  function ie(e) {
    e.preventDefault(), C(T)?.focus();
  }
  function M(e) {
    (e.key === ` ` || e.key === `Enter`) && (e.preventDefault(), A());
  }
  var F = et(),
    L = V(F);
  let oe;
  var R = E(L);
  ae(R),
    N(R, `tabindex`, -1),
    S(
      R,
      (e) => H(re, e),
      () => C(re),
    );
  var se = z(R, 2);
  te(
    se,
    () => ({
      class: `box`,
      role: `checkbox`,
      "aria-describedby": C(v).describedBy,
      "aria-invalid": C(v).ariaInvalid,
      "data-state": C(ee),
      "data-disabled": c() ? `` : null,
      "aria-required": m() ? `true` : null,
      tabindex: c() ? -1 : 0,
      "aria-checked": f() ? `mixed` : i(),
      "aria-disabled": c(),
      "aria-controls": t.ariaControls ?? null,
      "aria-label": C(k),
      onkeydown: M,
      "data-pw": typeof t.testId == `string` ? `${t.testId}-box` : null,
      testID: typeof t.testId == `string` ? `${t.testId}-box` : null,
      ...t.attributes,
      [le]: { checked: i(), indeterminate: f() },
    }),
    void 0,
    void 0,
    void 0,
    `svelte-5k8lqa`,
  );
  var ce = E(se),
    U = (e) => {
      var n = _(),
        r = V(n),
        i = (e) => {
          var n = _(),
            r = V(n);
          s(r, () => t.checkedIcon), o(e, n);
        },
        a = (e) => {
          var t = Qe();
          d(t, () => je, !0), j(t), o(e, t);
        };
      u(r, (e) => {
        typeof t.checkedIcon == `function` ? e(i) : e(a, -1);
      }),
        o(e, n);
    };
  u(ce, (e) => {
    i() && !f() && e(U);
  });
  var K = z(ce, 2),
    ue = (e) => {
      var n = _(),
        r = V(n),
        i = (e) => {
          var n = _(),
            r = V(n);
          s(r, () => t.indeterminateIcon), o(e, n);
        },
        a = (e) => {
          var t = $e();
          d(t, () => Ze, !0), j(t), o(e, t);
        };
      u(r, (e) => {
        typeof t.indeterminateIcon == `function` ? e(i) : e(a, -1);
      }),
        o(e, n);
    };
  u(K, (e) => {
    f() && e(ue);
  }),
    j(se),
    S(
      se,
      (e) => H(T, e),
      () => C(T),
    );
  var de = z(se, 2),
    J = I(de, !0);
  j(L);
  var fe = z(L, 2),
    pe = (e) => {
      {
        let n = W(() => (typeof t.testId == `string` ? `${t.testId}-error-message` : null));
        Ee(e, {
          get id() {
            return C(v).errorId;
          },
          get text() {
            return t.errorMessage;
          },
          get testId() {
            return C(n);
          },
          alert: !0,
        });
      }
    };
  u(fe, (e) => {
    C(v).showsError && e(pe);
  });
  var Y = z(fe, 2),
    me = (e) => {
      {
        let n = W(() => (typeof t.testId == `string` ? `${t.testId}-info-message` : null));
        Ee(e, {
          get id() {
            return C(v).infoId;
          },
          get text() {
            return t.infoMessage;
          },
          get testId() {
            return C(n);
          },
        });
      }
    };
  u(Y, (e) => {
    C(v).showsInfo && e(me);
  }),
    P(() => {
      (oe = G(L, 1, `container ${t.classes ?? `` ?? ``}`, `svelte-5k8lqa`, oe, { disabled: c() })),
        N(L, `data-pw`, t.testId),
        N(L, `testid`, t.testId),
        O(R, C(x)),
        (R.indeterminate = f()),
        (R.disabled = c()),
        D(R, t.value ?? null),
        (R.required = m()),
        N(R, `name`, typeof t.name == `string` ? t.name : null),
        N(R, `form`, typeof t.form == `string` ? t.form : null),
        N(R, `data-pw`, typeof t.testId == `string` ? `${t.testId}-native-input` : null),
        N(R, `testid`, typeof t.testId == `string` ? `${t.testId}-native-input` : null),
        N(de, `hidden`, r().length === 0),
        q(J, r());
    }),
    b(`click`, L, (e) => {
      e.preventDefault(), A();
    }),
    y(`invalid`, R, ie),
    b(`click`, R, (e) => e.stopPropagation()),
    o(e, F),
    g();
}
c([`click`]);
var Z = (e) => (typeof e == `object` && e && !Array.isArray(e) ? e : null),
  nt = (e) => {
    if (typeof e != `string` || e.trim().length === 0) return null;
    let t = e.trim(),
      n = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(t);
    if (n === null) return t;
    let r = n[1].toLowerCase();
    return r === `http` ||
      r === `https` ||
      (r === `data` && /^data:image\/(svg\+xml|png|jpeg|jpg|gif|webp)[;,]/i.test(t))
      ? t
      : null;
  },
  rt = (e) => {
    let t = Z(e);
    if (t === null || typeof t.text != `string`) return null;
    let n = { text: t.text };
    return (
      typeof t.classes == `string` && (n.classes = t.classes),
      typeof t.dismissible == `boolean` && (n.dismissible = t.dismissible),
      typeof t.testId == `string` && (n.testId = t.testId),
      n
    );
  },
  it = (e) => {
    if (!Array.isArray(e)) return null;
    let t = [];
    for (let n of e) {
      let e = Z(n);
      if (e === null || typeof e.text != `string`) return null;
      let r = { text: e.text };
      typeof e.classes == `string` && (r.classes = e.classes),
        typeof e.testId == `string` && (r.testId = e.testId),
        t.push(r);
    }
    return t;
  },
  at = (e) => {
    let t = Z(e);
    if (t === null || !Array.isArray(t.items)) return null;
    let n = [];
    for (let e of t.items) {
      let t = Z(e);
      if (t === null || typeof t.id != `string`) return null;
      let r = { id: t.id };
      typeof t.label == `string` && (r.label = t.label), n.push(r);
    }
    let r = { items: n };
    return typeof t.max == `number` && (r.max = t.max), r;
  },
  ot = (e) => {
    let t = Z(e);
    if (t === null) return null;
    let n = {};
    return (
      typeof t.primary == `string` && (n.primary = t.primary),
      typeof t.comparison == `string` && (n.comparison = t.comparison),
      typeof t.trendPercent == `number` && (n.trendPercent = t.trendPercent),
      typeof t.trendLabel == `string` && (n.trendLabel = t.trendLabel),
      typeof t.animateTrend == `boolean` && (n.animateTrend = t.animateTrend),
      n
    );
  },
  st = (e) => {
    if (typeof e == `string` && e.length > 0) return { url: e };
    let t = Z(e);
    if (t === null || typeof t.url != `string`) return null;
    let n = { url: t.url };
    return (
      typeof t.label == `string` && (n.label = t.label), typeof t.copyable == `boolean` && (n.copyable = t.copyable), n
    );
  },
  ct = (e) => {
    let t = Z(e);
    if (t === null || !Array.isArray(t.options)) return null;
    let n = [];
    for (let e of t.options) {
      let t = Z(e);
      if (t === null || typeof t.id != `string` || typeof t.label != `string`) return null;
      n.push({ id: t.id, label: t.label });
    }
    let r = { options: n };
    return (
      typeof t.ariaLabel == `string` && (r.ariaLabel = t.ariaLabel),
      typeof t.selectedId == `string` && (r.selectedId = t.selectedId),
      typeof t.placeholder == `string` && (r.placeholder = t.placeholder),
      typeof t.disabled == `boolean` && (r.disabled = t.disabled),
      typeof t.testId == `string` && (r.testId = t.testId),
      typeof t.itemTestId == `string` && (r.itemTestId = t.itemTestId),
      r
    );
  },
  lt = (e) => {
    let t = Z(e);
    if (t === null) return null;
    let n = {};
    typeof t.value == `string` && (n.value = t.value),
      typeof t.placeholder == `string` && (n.placeholder = t.placeholder),
      typeof t.disabled == `boolean` && (n.disabled = t.disabled),
      typeof t.testId == `string` && (n.testId = t.testId),
      typeof t.ariaLabel == `string` && (n.ariaLabel = t.ariaLabel);
    let r = nt(t.iconUrl ?? null);
    return (
      r !== null && (n.iconUrl = r),
      typeof t.dataType == `string` && (n.dataType = t.dataType),
      typeof t.validationPattern == `string` && (n.validationPattern = t.validationPattern),
      typeof t.onErrorMessage == `string` && (n.onErrorMessage = t.onErrorMessage),
      n
    );
  },
  ut = (e) => {
    switch (e) {
      case `tel`:
      case `password`:
      case `email`:
      case `number`:
        return e;
      default:
        return `text`;
    }
  },
  dt = (e) => {
    let t = Z(e);
    if (t === null) return null;
    let n = nt(t.iconUrl ?? null),
      r = typeof t.ariaLabel == `string` ? t.ariaLabel : null,
      i = {};
    if (
      (typeof t.disabled == `boolean` && (i.disabled = t.disabled),
      typeof t.classes == `string` && (i.classes = t.classes),
      typeof t.testId == `string` && (i.testId = t.testId),
      typeof t.text == `string`)
    ) {
      let e = { text: t.text, ...i };
      return n !== null && (e.iconUrl = n), r !== null && (e.ariaLabel = r), e;
    }
    return n !== null && r !== null ? { iconUrl: n, ariaLabel: r, ...i } : null;
  },
  ft = (e) => {
    if (!Array.isArray(e)) return null;
    let t = [];
    for (let n of e) {
      let e = Z(n);
      if (e === null || typeof e.id != `string`) return null;
      let r = { id: e.id };
      typeof e.label == `string` && (r.label = e.label),
        typeof e.danger == `boolean` && (r.danger = e.danger),
        typeof e.separator == `boolean` && (r.separator = e.separator),
        t.push(r);
    }
    return t;
  },
  pt = (e) => {
    let t = Z(e);
    if (t === null) return null;
    let n = dt(t.primaryButton ?? null),
      r = ft(t.menuItems ?? null);
    if (n === null && r === null) return null;
    let i = {};
    return n !== null && (i.primaryButton = n), r !== null && (i.menuItems = r), i;
  },
  mt = (e) => {
    let t = Z(e);
    if (t === null) return null;
    let n = ft(t.items ?? null);
    if (n === null || n.length === 0) return null;
    let r = { items: n };
    return typeof t.ariaLabel == `string` && (r.ariaLabel = t.ariaLabel), r;
  },
  Q = (e) => (e == null || e === `` || typeof e == `object` ? `-` : String(e)),
  ht = (e) =>
    e.label && Array.from(e.label).length > 0
      ? Array.from(e.label)[0].toUpperCase()
      : e.id
          .replace(/[^A-Za-z0-9]/g, ``)
          .slice(-1)
          .toUpperCase() || `#`,
  gt = (e) => {
    let t = e.max ?? 4,
      n = e.items ?? [],
      r = n.slice(0, t);
    return { icons: r.map((e) => ({ type: `text`, content: ht(e) })), rest: n.length - r.length };
  },
  _t = v(`<img alt="icon" class="svelte-gnddmy"/>`),
  vt = v(`<div class="text-container svelte-gnddmy"><span class="svelte-gnddmy"> </span></div>`),
  yt = v(`<div class="stack-icon svelte-gnddmy"><!></div>`),
  bt = v(`<div></div>`);
function xt(t, n) {
  a(n, !0);
  var r = bt();
  ie(
    r,
    21,
    () => n.icons,
    e,
    (e, t, r) => {
      var i = yt();
      let a;
      var s = E(i),
        c = (e) => {
          var n = _t();
          P(() => N(n, `src`, C(t).content)), o(e, n);
        },
        l = (e) => {
          var n = vt(),
            r = E(n),
            i = I(r, !0);
          j(n), P(() => q(i, C(t).content)), o(e, n);
        };
      u(s, (e) => {
        C(t).type === `image` ? e(c) : e(l, -1);
      }),
        j(i),
        P(() => (a = ee(i, ``, a, { "z-index": n.icons.length - r }))),
        o(e, i);
    },
  ),
    j(r),
    P(() => {
      G(r, 1, `stack-container ${n.classes ?? `` ?? ``}`, `svelte-gnddmy`),
        N(r, `data-pw`, typeof n.testId == `string` ? n.testId : null),
        N(r, `testid`, typeof n.testId == `string` ? n.testId : null);
    }),
    o(t, r),
    g();
}
var St = [`forEach`, `isDisjointFrom`, `isSubsetOf`, `isSupersetOf`],
  Ct = [`difference`, `intersection`, `symmetricDifference`, `union`],
  wt = !1,
  Tt = class e extends Set {
    #e = new Map();
    #t = w(0);
    #n = w(0);
    #r = M || -1;
    constructor(e) {
      if ((super(), e)) {
        for (var t of e) super.add(t);
        this.#n.v = super.size;
      }
      wt || this.#a();
    }
    #i(e) {
      return M === this.#r ? w(e) : ue(e);
    }
    #a() {
      wt = !0;
      var t = e.prototype,
        n = Set.prototype;
      for (let e of St)
        t[e] = function (...t) {
          return C(this.#t), n[e].apply(this, t);
        };
      for (let r of Ct)
        t[r] = function (...t) {
          C(this.#t);
          var i = n[r].apply(this, t);
          return new e(i);
        };
    }
    has(e) {
      var t = super.has(e),
        n = this.#e,
        r = n.get(e);
      if (r === void 0) {
        if (!t) return C(this.#t), !1;
        (r = this.#i(!0)), n.set(e, r);
      }
      return C(r), t;
    }
    add(e) {
      return x(this.#t), super.has(e) || (super.add(e), h(this.#n, super.size), K(this.#t)), this;
    }
    delete(e) {
      var t = this.#e,
        n = t.get(e);
      x(this.#t);
      var r = super.delete(e);
      return n !== void 0 && (t.delete(e), h(n, !1)), r && (h(this.#n, super.size), K(this.#t)), r;
    }
    clear() {
      if ((x(this.#t), super.size !== 0)) {
        super.clear();
        var e = this.#e;
        for (var t of e.values()) h(t, !1);
        e.clear(), h(this.#n, 0), K(this.#t);
      }
    }
    keys() {
      return this.values();
    }
    values() {
      return C(this.#t), super.values();
    }
    entries() {
      return C(this.#t), super.entries();
    }
    [Symbol.iterator]() {
      return this.keys();
    }
    get size() {
      return C(this.#n);
    }
  },
  Et = class extends Map {
    #e = new Map();
    #t = w(0);
    #n = w(0);
    #r = M || -1;
    constructor(e) {
      if ((super(), e)) {
        for (var [t, n] of e) super.set(t, n);
        this.#n.v = super.size;
      }
    }
    #i(e) {
      return M === this.#r ? w(e) : ue(e);
    }
    has(e) {
      var t = this.#e,
        n = t.get(e);
      if (n === void 0) {
        if (super.has(e)) (n = this.#i(0)), t.set(e, n);
        else return C(this.#t), !1;
      }
      return C(n), !0;
    }
    forEach(e, t) {
      this.#a(), super.forEach(e, t);
    }
    get(e) {
      var t = this.#e,
        n = t.get(e);
      if (n === void 0) {
        if (super.has(e)) (n = this.#i(0)), t.set(e, n);
        else {
          C(this.#t);
          return;
        }
      }
      return C(n), super.get(e);
    }
    getOrInsert(e, t) {
      return super.has(e) || this.set(e, t), this.get(e);
    }
    getOrInsertComputed(e, t) {
      return super.has(e) || (x(this.#t), this.set(e, t(e))), this.get(e);
    }
    set(e, t) {
      var n = this.#e,
        r = n.get(e),
        i = super.get(e);
      x(this.#t);
      var a = super.set(e, t),
        o = this.#t;
      if (r === void 0) (r = this.#i(0)), n.set(e, r), h(this.#n, super.size), K(o);
      else if (i !== t) {
        K(r);
        var s = o.reactions === null ? null : new Set(o.reactions);
        (s !== null && r.reactions?.every((e) => s.has(e))) || K(o);
      }
      return a;
    }
    delete(e) {
      var t = this.#e,
        n = t.get(e);
      x(this.#t);
      var r = super.delete(e);
      return n !== void 0 && (t.delete(e), h(n, -1)), r && (h(this.#n, super.size), K(this.#t)), r;
    }
    clear() {
      if ((x(this.#t), super.size !== 0)) {
        super.clear();
        var e = this.#e;
        h(this.#n, 0);
        for (var t of e.values()) h(t, -1);
        K(this.#t), e.clear();
      }
    }
    #a() {
      C(this.#t);
      var e = this.#e;
      if (this.#n.v !== e.size) {
        for (var t of super.keys())
          if (!e.has(t)) {
            var n = this.#i(0);
            e.set(t, n);
          }
      }
      for ([, n] of this.#e) C(n);
    }
    keys() {
      return C(this.#t), super.keys();
    }
    values() {
      return this.#a(), super.values();
    }
    entries() {
      return this.#a(), super.entries();
    }
    [Symbol.iterator]() {
      return this.entries();
    }
    get size() {
      return C(this.#n), super.size;
    }
  };
function Dt(e) {
  let t = e.margin ?? 8,
    { container: n, dropdown: r, placement: i, gap: a, viewport: o } = e,
    s = i === `bottom-right` || i === `top-right`,
    c = i === `top-left` || i === `top-right`,
    l = s ? n.right - r.width : n.left,
    u = c ? n.top - r.height - a : n.bottom + a;
  return (
    Number.isFinite(o.width) && (l = Math.max(t, Math.min(l, o.width - r.width - t))),
    Number.isFinite(o.height) && (u = Math.max(t, Math.min(u, o.height - r.height - t))),
    { left: l, top: u }
  );
}
var Ot = v(`<div class="menu-trigger svelte-1pcyhu2"><!></div>`),
  kt = v(`<div class="menu-trigger svelte-1pcyhu2" role="button" tabindex="0" aria-haspopup="menu"><!></div>`),
  At = v(`<div class="menu-separator svelte-1pcyhu2" role="separator"></div>`),
  jt = v(`<span class="menu-item-icon svelte-1pcyhu2"><!></span>`),
  Mt = v(`<div><!> <span class="menu-item-label svelte-1pcyhu2"> </span></div>`),
  Nt = v(`<div tabindex="-1"></div>`),
  Pt = v(`<div><!> <!></div>`);
function Ft(e, n) {
  a(n, !0);
  let r = B(n, `open`, 15, !1),
    c = B(n, `interactiveTrigger`, 3, !1),
    l = B(n, `selectedValue`, 3, null),
    d = B(n, `role`, 3, `menu`),
    f = B(n, `placement`, 3, `bottom-left`),
    m = B(n, `usePortal`, 3, !1),
    h = W(() => (d() === `listbox` ? `option` : `menuitem`)),
    v = w(null),
    x = w(null),
    T = w(null),
    te = w(0),
    D = w(0),
    ne = w(0),
    O = w(-1),
    k = w(``),
    A = w(null),
    M = w(`bottom-left`),
    F = w(!1);
  function ae() {
    if (C(v) === null || C(x) === null) return `bottom-left`;
    let e = C(v).getBoundingClientRect(),
      t = C(x).getBoundingClientRect(),
      n = window.innerWidth,
      r = window.innerHeight,
      i = e.left + t.width > n - 8,
      a = e.right - t.width >= 8,
      o = i && a ? `right` : `left`,
      s = e.bottom + t.height > r - 8,
      c = e.top - t.height >= 8;
    return `${s && c ? `top` : `bottom`}-${o}`;
  }
  let R = {
    y: 12,
    durationTokens: [`--menu-panel-transition-duration`, `--duration-quick`, `--motion-duration`],
    fallbackDuration: 150,
    distanceTokens: [`--menu-panel-transition-distance`, `--distance-medium`],
    fallbackDistance: 12,
    easingTokens: [`--menu-panel-transition-easing`, `--ease-smooth-out`, `--motion-easing`],
  };
  re(() => {
    if (m() && r() && typeof window < `u`)
      return _e(() => {
        H(ne, C(ne) + 1);
      });
  });
  let se = (e) => {
      if (m()) return ye(e, !0).appendChild(e), { destroy: () => e.remove() };
    },
    le = W(() => {
      if (!m() || !r() || C(v) === null) return ``;
      C(ne);
      let e = C(v).getBoundingClientRect(),
        t =
          typeof window > `u`
            ? { width: 1 / 0, height: 1 / 0 }
            : { width: window.innerWidth, height: window.innerHeight },
        { left: n, top: i } = Dt({
          container: { left: e.left, right: e.right, top: e.top, bottom: e.bottom },
          dropdown: { width: C(te), height: C(D) },
          placement: C(M),
          gap: 4,
          viewport: t,
        }),
        a = xe(ye(C(v), !0), n, i),
        o = a.transform === `` ? `` : `transform-origin:0 0;transform:${a.transform};`;
      return `position:fixed;left:${a.left}px;top:${a.top}px;right:auto;bottom:auto;margin:0;${o}z-index:var(--menu-z-index,1000);`;
    }),
    U = W(() => n.items.filter((e) => e.separator !== !0 && e.disabled !== !0)),
    K = W(() => new Et(C(U).map((e, t) => [e, t])));
  function ue() {
    r() ? J() : de();
  }
  function de(e = null) {
    r(!0), f() === `auto` ? (H(M, `bottom-left`), H(F, !0)) : (H(M, f()), H(F, !1));
    let t = l() == null ? null : (n.items.find((e) => e.value === l() && e.disabled !== !0) ?? null),
      i = e ?? (t === null ? 0 : me(t));
    H(O, i, !0),
      n.onopen?.(),
      ce().then(() => {
        f() === `auto` && (H(M, ae(), !0), H(F, !1)), Y(i);
      });
  }
  function J() {
    r() && (r(!1), H(O, -1), H(k, ``), n.onclose?.(), fe());
  }
  function fe() {
    if (C(T) !== null) {
      if (c()) {
        let e = ve(C(T));
        if (e !== null) {
          e.focus({ preventScroll: !0 });
          return;
        }
      }
      C(T).focus({ preventScroll: !0 });
    }
  }
  function pe(e) {
    r() && e.disabled !== !0 && (n.onselect?.(e), J());
  }
  function Y(e) {
    if (C(x) === null) return;
    let t = C(x).querySelectorAll(`[role="${C(h)}"]:not([aria-disabled="true"])`),
      n = t.item(e);
    e >= 0 && e < t.length && n instanceof HTMLElement && n.focus();
  }
  function me(e) {
    return C(K).get(e) ?? -1;
  }
  function he(e) {
    e.key === `Enter` || e.key === ` ` || e.key === `ArrowDown`
      ? (e.preventDefault(), de())
      : e.key === `ArrowUp` && (e.preventDefault(), de(C(U).length - 1));
  }
  function ge(e) {
    e.key === `ArrowDown`
      ? (e.preventDefault(), de())
      : e.key === `ArrowUp` && (e.preventDefault(), de(C(U).length - 1));
  }
  function be(e) {
    switch (e.key) {
      case `ArrowDown`:
        e.preventDefault(), H(O, Pe(C(U).length, C(O), 1, !0), !0), Y(C(O));
        break;
      case `ArrowUp`:
        e.preventDefault(), H(O, Pe(C(U).length, Math.max(0, C(O)), -1, !0), !0), Y(C(O));
        break;
      case `Home`:
        e.preventDefault(), H(O, 0), Y(C(O));
        break;
      case `End`:
        e.preventDefault(), H(O, C(U).length - 1), Y(C(O));
        break;
      case `Enter`:
      case ` `: {
        e.preventDefault();
        let t = C(U).at(C(O));
        C(O) >= 0 && t !== void 0 && pe(t);
        break;
      }
      case `Tab`:
        J();
        break;
      default:
        e.key.length === 1 && !e.ctrlKey && !e.metaKey && (e.preventDefault(), Se(e.key));
    }
  }
  function Se(e) {
    C(A) !== null && clearTimeout(C(A)),
      H(k, C(k) + e.toLowerCase()),
      H(
        A,
        setTimeout(() => {
          H(k, ``);
        }, 500),
        !0,
      );
    let t = C(U).findIndex((e) => e.label.toLowerCase().startsWith(C(k)));
    t >= 0 && (H(O, t, !0), Y(C(O)));
  }
  function Ce(e) {
    Me(C(x), e) || J();
  }
  function we(e) {
    return { destroy: Ae({ element: () => C(v), onEscape: J, onOutside: Ce }) };
  }
  p(() => {
    C(A) !== null && clearTimeout(C(A));
  });
  var X = Pt(),
    Ee = E(X),
    De = (e) => {
      var t = Ot(),
        i = E(t),
        a = (e) => {
          var t = _(),
            i = V(t);
          s(
            i,
            () => n.trigger,
            () => ({ onclick: ue, onkeydown: ge, ariaHaspopup: `menu`, ariaExpanded: r() }),
          ),
            o(e, t);
        };
      u(i, (e) => {
        typeof n.trigger == `function` && e(a);
      }),
        j(t),
        S(
          t,
          (e) => H(T, e),
          () => C(T),
        ),
        o(e, t);
    },
    Oe = (e) => {
      var t = kt(),
        i = E(t),
        a = (e) => {
          var t = _(),
            i = V(t);
          s(
            i,
            () => n.trigger,
            () => ({ onclick: ue, onkeydown: he, ariaHaspopup: `menu`, ariaExpanded: r() }),
          ),
            o(e, t);
        };
      u(i, (e) => {
        typeof n.trigger == `function` && e(a);
      }),
        j(t),
        S(
          t,
          (e) => H(T, e),
          () => C(T),
        ),
        P(() => {
          N(t, `aria-expanded`, r()), N(t, `aria-label`, n.triggerAriaLabel ?? null);
        }),
        b(`click`, t, ue),
        b(`keydown`, t, he),
        o(e, t);
    };
  u(Ee, (e) => {
    c() ? e(De) : e(Oe, -1);
  });
  var ke = z(Ee, 2),
    je = (e) => {
      var a = Nt();
      let s;
      ie(
        a,
        21,
        () => n.items,
        (e) => e.value,
        (e, t) => {
          var r = _(),
            i = V(r),
            a = (e) => {
              var t = At();
              o(e, t);
            },
            s = (e) => {
              var r = Mt();
              let i;
              var a = E(r),
                s = (e) => {
                  var r = jt(),
                    i = E(r);
                  Te(i, {
                    inlineSvg: !0,
                    get src() {
                      return C(t).icon;
                    },
                    alt: ``,
                    fallback: ``,
                    get transformSvg() {
                      return n.transformSvg;
                    },
                  }),
                    j(r),
                    o(e, r);
                };
              u(a, (e) => {
                typeof C(t).icon == `string` && e(s);
              });
              var c = z(a, 2),
                f = I(c, !0);
              j(r),
                P(
                  (e) => {
                    (i = G(r, 1, `menu-item svelte-1pcyhu2`, null, i, {
                      "menu-item-danger": C(t).danger === !0,
                      "menu-item-disabled": C(t).disabled === !0,
                      "menu-item-selected": l() != null && C(t).value === l(),
                    })),
                      N(r, `role`, C(h)),
                      N(r, `id`, C(t).id),
                      N(r, `tabindex`, C(t).disabled === !0 || d() === `listbox` ? -1 : 0),
                      N(r, `aria-disabled`, C(t).disabled === !0 ? `true` : null),
                      N(r, `aria-selected`, e),
                      N(r, `data-pw`, typeof n.testId == `string` ? `${n.testId}-item-${C(t).value}` : null),
                      N(r, `testid`, typeof n.testId == `string` ? `${n.testId}-item-${C(t).value}` : null),
                      q(f, C(t).label);
                  },
                  [() => (d() === `listbox` ? (l() == null ? C(O) === me(C(t)) || null : C(t).value === l()) : null)],
                ),
                b(`click`, r, () => pe(C(t))),
                y(`focus`, r, () => {
                  C(t).disabled !== !0 && H(O, me(C(t)), !0);
                }),
                o(e, r);
            };
          u(i, (e) => {
            C(t).separator === !0 ? e(a) : e(s, -1);
          }),
            o(e, r);
        },
      ),
        j(a),
        S(
          a,
          (e) => H(x, e),
          () => C(x),
        ),
        oe(() => L(a, `clientWidth`, (e) => H(te, e))),
        oe(() => L(a, `clientHeight`, (e) => H(D, e))),
        t(a, (e) => se?.(e)),
        t(a, (e) => we?.(e)),
        P(() => {
          (s = G(a, 1, `menu-dropdown menu-dropdown-${(f() === `auto` ? C(M) : f()) ?? ``}`, `svelte-1pcyhu2`, s, {
            "menu-dropdown-measuring": C(F),
          })),
            N(a, `role`, d()),
            N(a, `id`, n.id),
            N(a, `aria-label`, n.ariaLabel),
            (a.inert = !r()),
            ee(a, C(le));
        }),
        b(`keydown`, a, be),
        i(
          1,
          a,
          () => Je,
          () => R,
        ),
        i(
          2,
          a,
          () => Je,
          () => R,
        ),
        o(e, a);
    };
  u(ke, (e) => {
    r() && e(je);
  }),
    j(X),
    S(
      X,
      (e) => H(v, e),
      () => C(v),
    ),
    P(() => {
      G(X, 1, `menu-container ${n.classes ?? `` ?? ``}`, `svelte-1pcyhu2`),
        N(X, `data-pw`, typeof n.testId == `string` ? n.testId : null),
        N(X, `testid`, typeof n.testId == `string` ? n.testId : null);
    }),
    o(e, X),
    g();
}
c([`click`, `keydown`]);
var It = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none">
  <path d="M2 11.5L6.5 7L9 9.5L14 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M9.5 4.5H14V9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`,
  Lt = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none">
  <path d="M2 4.5L6.5 9L9 6.5L14 11.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M9.5 11.5H14V7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`,
  Rt = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none">
  <circle cx="8" cy="3" r="1.5" fill="currentColor"/>
  <circle cx="8" cy="8" r="1.5" fill="currentColor"/>
  <circle cx="8" cy="13" r="1.5" fill="currentColor"/>
</svg>
`,
  zt = v(`<div><span class="builtin-primary-text svelte-m2b9xl"> </span> <!></div>`),
  Bt = v(
    `<div><span class="builtin-primary-text svelte-m2b9xl"> </span> <span class="builtin-secondary-text svelte-m2b9xl"> </span></div>`,
  ),
  Vt = v(`<span class="builtin-icon-label-icon svelte-m2b9xl"><!></span>`),
  $ = v(`<div><!> <span> </span></div>`),
  Ht = v(`<span class="builtin-thumb svelte-m2b9xl"><!></span>`),
  Ut = v(`<span class="builtin-thumb builtin-thumb-placeholder svelte-m2b9xl"> </span>`),
  Wt = v(
    `<div><!> <div><span class="builtin-primary-text svelte-m2b9xl"> </span> <span class="builtin-secondary-text svelte-m2b9xl"> </span></div></div>`,
  ),
  Gt = v(`<div></div>`),
  Kt = v(`<span class="builtin-avatar-rest svelte-m2b9xl"> </span>`),
  qt = v(`<div><!> <!></div>`),
  Jt = v(`<span class="builtin-primary-text svelte-m2b9xl"> </span>`),
  Yt = v(`<span class="builtin-secondary-text svelte-m2b9xl"> </span>`),
  Xt = v(
    `<span class="builtin-trend builtin-trend-up svelte-m2b9xl"><span class="builtin-trend-icon svelte-m2b9xl"></span> <!></span>`,
  ),
  Zt = v(
    `<span class="builtin-trend builtin-trend-down svelte-m2b9xl"><span class="builtin-trend-icon svelte-m2b9xl"></span> <!></span>`,
  ),
  Qt = v(`<span class="builtin-trend builtin-trend-flat svelte-m2b9xl">↔ 0%</span>`),
  $t = v(`<span class="builtin-trend builtin-trend-flat svelte-m2b9xl"> </span>`),
  en = v(`<div><!> <!> <!></div>`),
  tn = v(`<span class="builtin-toggle svelte-m2b9xl"><!></span>`),
  nn = v(`<span class="builtin-interactive svelte-m2b9xl"><!></span>`),
  rn = v(`<img class="builtin-input-icon svelte-m2b9xl" alt=""/>`),
  an = v(`<img class="builtin-button-icon svelte-m2b9xl" alt=""/>`),
  on = v(`<span><!></span>`),
  sn = v(`<span class="builtin-menu-dots svelte-m2b9xl"></span>`),
  cn = v(`<span class="builtin-icon-button svelte-m2b9xl"><!></span>`),
  ln = v(`<span class="builtin-interactive builtin-action-group svelte-m2b9xl"><!> <!></span>`),
  un = v(`<span class="builtin-copy-icon svelte-m2b9xl"></span>`),
  dn = v(`<span class="builtin-link-copied svelte-m2b9xl">Copied</span>`),
  fn = v(`<span class="builtin-link-copy svelte-m2b9xl"><!></span> <!>`, 1),
  pn = v(
    `<div class="builtin-link svelte-m2b9xl"><a target="_blank" rel="noopener noreferrer" class="builtin-link-anchor svelte-m2b9xl"> </a> <!></div>`,
  );
function mn(e, t) {
  a(t, !0);
  let n = B(t, `usePortal`, 3, !1),
    i = W(() => t.ariaLabel?.trim() || `${t.column.label || t.column.id} for row ${t.originalIndex + 1}`),
    s = W(() =>
      t.column.align === `right` ? `builtin-align-end` : t.column.align === `center` ? `builtin-align-center` : ``,
    ),
    c = {
      icon: `icon`,
      thumbnail: `thumb`,
      thumbnailPlaceholder: `thumb-placeholder`,
      tag: `tag`,
      trendUp: `trend-up`,
      trendDown: `trend-down`,
      menu: `menu`,
      menuTrigger: `menu-trigger`,
      popup: `popup`,
      popupTrigger: `popup-trigger`,
      link: `link`,
      copy: `copy`,
      linkCopied: `link-copied`,
    },
    l = (e, n) => {
      if (!t.column.testId) return;
      let r = t.column.testIdSuffixes?.[e] ?? c[e];
      return typeof n == `number` ? `${t.column.testId}-${r}-${n}` : `${t.column.testId}-${r}`;
    },
    f = w(!1),
    m = null;
  p(() => {
    m && clearTimeout(m);
  });
  let h = (e) => {
      e.stopPropagation();
    },
    v = (e) => {
      e.stopPropagation();
    },
    y = async (e) => {
      if (typeof navigator < `u` && navigator.clipboard)
        try {
          await navigator.clipboard.writeText(e),
            H(f, !0),
            m && clearTimeout(m),
            (m = setTimeout(() => {
              H(f, !1);
            }, 2e3));
        } catch {
          H(f, !1);
        }
    };
  var x = _(),
    S = V(x),
    ee = (e) => {
      let n = W(() => rt(t.value));
      var r = _(),
        i = V(r),
        a = (e) => {
          {
            let t = W(() => C(n).classes ?? ``),
              r = W(() => C(n).dismissible ?? !1);
            he(e, {
              get text() {
                return C(n).text;
              },
              get classes() {
                return C(t);
              },
              get dismissible() {
                return C(r);
              },
              get testId() {
                return C(n).testId;
              },
            });
          }
        },
        s = (e) => {
          var n = R();
          P((e) => q(n, e), [() => Q(t.value)]), o(e, n);
        };
      u(i, (e) => {
        C(n) ? e(a) : e(s, -1);
      }),
        o(e, r);
    },
    T = (e) => {
      let n = W(() => Z(t.value) ?? {}),
        r = W(() => rt(C(n).tag ?? null));
      var i = zt(),
        a = E(i),
        c = I(a, !0),
        l = z(a, 2),
        d = (e) => {
          {
            let t = W(() => C(r).classes ?? ``),
              n = W(() => C(r).dismissible ?? !1);
            he(e, {
              get text() {
                return C(r).text;
              },
              get classes() {
                return C(t);
              },
              get dismissible() {
                return C(n);
              },
              get testId() {
                return C(r).testId;
              },
            });
          }
        };
      u(l, (e) => {
        C(r) && e(d);
      }),
        j(i),
        P(
          (e) => {
            G(i, 1, `builtin-text-tag ${C(s) ?? ``}`, `svelte-m2b9xl`), q(c, e);
          },
          [() => (typeof C(n).text == `string` ? C(n).text : Q(t.value))],
        ),
        o(e, i);
    },
    te = (e) => {
      let n = W(() => Z(t.value) ?? {});
      var r = Bt(),
        i = E(r),
        a = I(i, !0),
        c = z(i, 2),
        l = I(c, !0);
      j(r),
        P(() => {
          G(r, 1, `builtin-two-line ${C(s) ?? ``}`, `svelte-m2b9xl`),
            q(a, typeof C(n).text1 == `string` ? C(n).text1 : `-`),
            q(l, typeof C(n).text2 == `string` ? C(n).text2 : `-`);
        }),
        o(e, r);
    },
    D = (e) => {
      let n = W(() => Z(t.value) ?? {}),
        r = W(() => (Array.isArray(C(n).icons) ? C(n).icons.filter((e) => typeof e == `string`) : []));
      var i = $(),
        a = E(i);
      ie(
        a,
        19,
        () => C(r),
        (e, t) => `${t}-${e}`,
        (e, t, n) => {
          var r = Vt(),
            i = E(r);
          {
            let e = W(() => String(C(t)));
            Te(i, {
              inlineSvg: !0,
              get src() {
                return C(e);
              },
              alt: ``,
              fallback: ``,
            });
          }
          j(r),
            P(
              (e, t) => {
                N(r, `data-pw`, e), N(r, `testid`, t);
              },
              [() => l(`icon`, C(n)), () => l(`icon`, C(n))],
            ),
            o(e, r);
        },
      );
      var c = z(a, 2),
        u = I(c, !0);
      j(i),
        P(() => {
          G(i, 1, `builtin-icon-label ${C(s) ?? ``}`, `svelte-m2b9xl`),
            q(u, typeof C(n).label == `string` ? C(n).label : `-`);
        }),
        o(e, i);
    },
    ne = (e) => {
      let n = W(() => Z(t.value) ?? {});
      var r = Wt(),
        i = E(r),
        a = (e) => {
          var t = Ht(),
            r = E(t);
          {
            let e = W(() => (typeof C(n).text1 == `string` ? C(n).text1 : ``));
            Te(r, {
              get src() {
                return C(n).imageUrl;
              },
              get alt() {
                return C(e);
              },
              fallback: ``,
            });
          }
          j(t),
            P(
              (e, n) => {
                N(t, `data-pw`, e), N(t, `testid`, n);
              },
              [() => l(`thumbnail`), () => l(`thumbnail`)],
            ),
            o(e, t);
        },
        c = (e) => {
          var t = Ut(),
            r = I(t, !0);
          P(
            (e, n, i) => {
              N(t, `data-pw`, e), N(t, `testid`, n), q(r, i);
            },
            [
              () => l(`thumbnailPlaceholder`),
              () => l(`thumbnailPlaceholder`),
              () => (typeof C(n).text1 == `string` && C(n).text1 ? C(n).text1.charAt(0).toUpperCase() : ``),
            ],
          ),
            o(e, t);
        };
      u(i, (e) => {
        typeof C(n).imageUrl == `string` && C(n).imageUrl ? e(a) : e(c, -1);
      });
      var d = z(i, 2),
        f = E(d),
        p = I(f, !0),
        m = z(f, 2),
        h = I(m, !0);
      j(d),
        j(r),
        P(() => {
          G(r, 1, `builtin-image-two-line ${C(s) ?? ``}`, `svelte-m2b9xl`),
            G(d, 1, `builtin-two-line ${C(s) ?? ``}`, `svelte-m2b9xl`),
            q(p, typeof C(n).text1 == `string` ? C(n).text1 : `-`),
            q(h, typeof C(n).text2 == `string` ? C(n).text2 : `-`);
        }),
        o(e, r);
    },
    O = (e) => {
      let n = W(() => it(t.value));
      var r = _(),
        i = V(r),
        a = (e) => {
          var t = Gt();
          ie(
            t,
            23,
            () => C(n),
            (e, t) => `${t}-${e.text}`,
            (e, t, n) => {
              {
                let r = W(() => C(t).classes ?? ``),
                  i = W(() => C(t).testId ?? l(`tag`, C(n)));
                he(e, {
                  get text() {
                    return C(t).text;
                  },
                  get classes() {
                    return C(r);
                  },
                  get testId() {
                    return C(i);
                  },
                });
              }
            },
          ),
            j(t),
            P(() => G(t, 1, `builtin-tag-array ${C(s) ?? ``}`, `svelte-m2b9xl`)),
            o(e, t);
        },
        c = (e) => {
          var n = R();
          P((e) => q(n, e), [() => Q(t.value)]), o(e, n);
        };
      u(i, (e) => {
        C(n) ? e(a) : e(c, -1);
      }),
        o(e, r);
    },
    re = (e) => {
      let n = W(() => at(t.value));
      var r = _(),
        i = V(r),
        a = (e) => {
          let t = W(() => gt(C(n)));
          var r = qt(),
            i = E(r);
          xt(i, {
            get icons() {
              return C(t).icons;
            },
          });
          var a = z(i, 2),
            c = (e) => {
              var n = Kt(),
                r = I(n);
              P(() => q(r, `+${C(t).rest ?? ``}`)), o(e, n);
            };
          u(a, (e) => {
            C(t).rest > 0 && e(c);
          }),
            j(r),
            P(() => G(r, 1, `builtin-avatar-stack ${C(s) ?? ``}`, `svelte-m2b9xl`)),
            o(e, r);
        },
        c = (e) => {
          var n = R();
          P((e) => q(n, e), [() => Q(t.value)]), o(e, n);
        };
      u(i, (e) => {
        C(n) ? e(a) : e(c, -1);
      }),
        o(e, r);
    },
    k = (e) => {
      var n = _(),
        r = V(n),
        i = (e) => {
          var n = R();
          P((e) => q(n, e), [() => Q(t.value)]), o(e, n);
        },
        a = (e) => {
          let n = W(() => ot(t.value));
          var r = _(),
            i = V(r),
            a = (e) => {
              var t = en(),
                r = E(t),
                i = (e) => {
                  var t = Jt(),
                    r = I(t, !0);
                  P(() => q(r, C(n).primary)), o(e, t);
                };
              u(r, (e) => {
                typeof C(n).primary == `string` && e(i);
              });
              var a = z(r, 2),
                c = (e) => {
                  var t = Yt(),
                    r = I(t, !0);
                  P(() => q(r, C(n).comparison)), o(e, t);
                };
              u(a, (e) => {
                typeof C(n).comparison == `string` && e(c);
              });
              var f = z(a, 2),
                p = (e) => {
                  var t = _(),
                    r = V(t),
                    i = (e) => {
                      var t = Xt(),
                        r = E(t);
                      d(r, () => It, !0), j(r);
                      var i = z(r, 2),
                        a = (e) => {
                          {
                            let t = W(() => `${C(n).trendPercent}%`);
                            Fe(e, {
                              get value() {
                                return C(t);
                              },
                            });
                          }
                        },
                        s = (e) => {
                          var t = R();
                          P(() => q(t, `${C(n).trendPercent ?? ``}%`)), o(e, t);
                        };
                      u(i, (e) => {
                        C(n).animateTrend ? e(a) : e(s, -1);
                      }),
                        j(t),
                        P(
                          (e, n) => {
                            N(t, `data-pw`, e), N(t, `testid`, n);
                          },
                          [() => l(`trendUp`), () => l(`trendUp`)],
                        ),
                        o(e, t);
                    },
                    a = (e) => {
                      var t = Zt(),
                        r = E(t);
                      d(r, () => Lt, !0), j(r);
                      var i = z(r, 2),
                        a = (e) => {
                          {
                            let t = W(() => `${C(n).trendPercent}%`);
                            Fe(e, {
                              get value() {
                                return C(t);
                              },
                            });
                          }
                        },
                        s = (e) => {
                          var t = R();
                          P(() => q(t, `${C(n).trendPercent ?? ``}%`)), o(e, t);
                        };
                      u(i, (e) => {
                        C(n).animateTrend ? e(a) : e(s, -1);
                      }),
                        j(t),
                        P(
                          (e, n) => {
                            N(t, `data-pw`, e), N(t, `testid`, n);
                          },
                          [() => l(`trendDown`), () => l(`trendDown`)],
                        ),
                        o(e, t);
                    },
                    s = (e) => {
                      var t = Qt();
                      o(e, t);
                    };
                  u(r, (e) => {
                    C(n).trendPercent > 0 ? e(i) : C(n).trendPercent < 0 ? e(a, 1) : e(s, -1);
                  }),
                    o(e, t);
                },
                m = (e) => {
                  var t = $t(),
                    r = I(t, !0);
                  P(() => q(r, C(n).trendLabel)), o(e, t);
                };
              u(f, (e) => {
                typeof C(n).trendPercent == `number` ? e(p) : typeof C(n).trendLabel == `string` && e(m, 1);
              }),
                j(t),
                P(() => G(t, 1, `builtin-compare ${C(s) ?? ``}`, `svelte-m2b9xl`)),
                o(e, t);
            },
            c = (e) => {
              var n = R();
              P((e) => q(n, e), [() => Q(t.value)]), o(e, n);
            };
          u(i, (e) => {
            C(n) ? e(a) : e(c, -1);
          }),
            o(e, r);
        };
      u(r, (e) => {
        typeof t.value == `string` || typeof t.value == `number` || typeof t.value == `boolean` || t.value === null
          ? e(i)
          : e(a, -1);
      }),
        o(e, n);
    },
    A = (e) => {
      let n = W(() => Z(t.value) ?? {}),
        r = W(() => C(n).checked === !0);
      var a = tn(),
        s = E(a);
      {
        let e = W(() => (typeof C(n).ariaLabel == `string` && C(n).ariaLabel.trim() ? C(n).ariaLabel : C(i)));
        Xe(s, {
          get checked() {
            return C(r);
          },
          text: ``,
          inputRole: `switch`,
          get ariaLabel() {
            return C(e);
          },
          onclick: (e) => t.column.onToggle?.(t.rowIndex, e, t.originalIndex),
        });
      }
      j(a),
        P(() => {
          N(a, `data-pw`, typeof C(n).testId == `string` ? C(n).testId : null),
            N(a, `testid`, typeof C(n).testId == `string` ? C(n).testId : null);
        }),
        b(`click`, a, h),
        b(`keydown`, a, v),
        o(e, a);
    },
    M = (e) => {
      let r = W(() => ct(t.value));
      var a = _(),
        s = V(a),
        c = (e) => {
          var a = nn(),
            s = E(a);
          {
            let e = W(() => C(r).ariaLabel?.trim() || C(i)),
              a = W(() => (C(r).selectedId ? [C(r).selectedId] : [])),
              o = W(() => C(r).placeholder ?? ``),
              c = W(() => C(r).disabled ?? !1);
            Ne(s, {
              get ariaLabel() {
                return C(e);
              },
              get items() {
                return C(r).options;
              },
              get value() {
                return C(a);
              },
              get placeholder() {
                return C(o);
              },
              get disabled() {
                return C(c);
              },
              get testId() {
                return C(r).testId;
              },
              get itemTestId() {
                return C(r).itemTestId;
              },
              get usePortal() {
                return n();
              },
              onchange: (e) => {
                e.length > 0 && t.column.onSelect?.(t.rowIndex, e[0], t.originalIndex);
              },
            });
          }
          j(a), b(`click`, a, h), b(`keydown`, a, v), o(e, a);
        },
        l = (e) => {
          var n = R();
          P((e) => q(n, e), [() => Q(t.value)]), o(e, n);
        };
      u(s, (e) => {
        C(r) ? e(c) : e(l, -1);
      }),
        o(e, a);
    },
    F = (e) => {
      let n = W(() => lt(t.value));
      var r = _(),
        a = V(r),
        s = (e) => {
          let r = (e) => {
            var t = rn();
            P(() => N(t, `src`, C(n).iconUrl)), o(e, t);
          };
          var a = nn(),
            s = E(a);
          {
            let e = W(() => C(n).value ?? ``),
              a = W(() => C(n).placeholder ?? ``),
              o = W(() => C(n).ariaLabel?.trim() || C(i)),
              c = W(() => C(n).disabled ?? !1),
              l = W(() => C(n).testId ?? ``),
              u = W(() => ut(C(n).dataType ?? null)),
              d = W(() => (C(n).validationPattern ? new RegExp(C(n).validationPattern) : null)),
              f = W(() => C(n).onErrorMessage ?? null);
            ke(
              s,
              se(
                {
                  get value() {
                    return C(e);
                  },
                  get placeholder() {
                    return C(a);
                  },
                  get ariaLabel() {
                    return C(o);
                  },
                  get disable() {
                    return C(c);
                  },
                  get testId() {
                    return C(l);
                  },
                  get dataType() {
                    return C(u);
                  },
                  get validationPattern() {
                    return C(d);
                  },
                  get onErrorMessage() {
                    return C(f);
                  },
                  actionInput: !1,
                  oninput: (e) => t.column.onInput?.(t.rowIndex, e, t.originalIndex),
                },
                () => (C(n).iconUrl ? { leftIcon: r } : {}),
              ),
            );
          }
          j(a), b(`click`, a, h), b(`keydown`, a, v), o(e, a);
        },
        c = (e) => {
          var n = R();
          P((e) => q(n, e), [() => Q(t.value)]), o(e, n);
        };
      u(a, (e) => {
        C(n) ? e(s) : e(c, -1);
      }),
        o(e, r);
    },
    L = (e) => {
      let n = W(() => dt(t.value));
      var r = _(),
        i = V(r),
        a = (e) => {
          let r = (e) => {
            var t = an();
            P(() => N(t, `src`, C(n).iconUrl)), o(e, t);
          };
          var i = on();
          let a;
          var s = E(i),
            c = (e) => {
              {
                let i = W(() => !C(n).text),
                  a = W(() => C(n).disabled ?? !1),
                  o = W(() => C(n).classes ?? ``);
                Y(e, {
                  get text() {
                    return C(n).text;
                  },
                  get icon() {
                    return r;
                  },
                  get iconOnly() {
                    return C(i);
                  },
                  get ariaLabel() {
                    return C(n).ariaLabel;
                  },
                  get disabled() {
                    return C(a);
                  },
                  get classes() {
                    return C(o);
                  },
                  get testId() {
                    return C(n).testId;
                  },
                  onclick: () => t.column.onButtonClick?.(t.rowIndex, t.originalIndex),
                });
              }
            },
            l = (e) => {
              {
                let r = W(() => C(n).disabled ?? !1),
                  i = W(() => C(n).classes ?? ``);
                Y(e, {
                  get text() {
                    return C(n).text;
                  },
                  get ariaLabel() {
                    return C(n).ariaLabel;
                  },
                  get disabled() {
                    return C(r);
                  },
                  get classes() {
                    return C(i);
                  },
                  get testId() {
                    return C(n).testId;
                  },
                  onclick: () => t.column.onButtonClick?.(t.rowIndex, t.originalIndex),
                });
              }
            };
          u(s, (e) => {
            C(n).iconUrl ? e(c) : e(l, -1);
          }),
            j(i),
            P(
              () =>
                (a = G(i, 1, `builtin-interactive svelte-m2b9xl`, null, a, {
                  "builtin-icon-button": C(n).iconUrl && !C(n).text,
                })),
            ),
            b(`click`, i, h),
            b(`keydown`, i, v),
            o(e, i);
        },
        s = (e) => {
          var n = R();
          P((e) => q(n, e), [() => Q(t.value)]), o(e, n);
        };
      u(i, (e) => {
        C(n) ? e(a) : e(s, -1);
      }),
        o(e, r);
    },
    ae = (e) => {
      let i = W(() => pt(t.value));
      var a = _(),
        s = V(a),
        c = (e) => {
          var a = ln(),
            s = E(a),
            c = (e) => {
              let n = (e) => {
                  var t = an();
                  P(() => N(t, `src`, C(r).iconUrl)), o(e, t);
                },
                r = W(() => C(i).primaryButton);
              var a = _(),
                s = V(a),
                c = (e) => {
                  {
                    let i = W(() => !C(r).text),
                      a = W(() => C(r).disabled ?? !1),
                      o = W(() => C(r).classes ?? ``);
                    Y(e, {
                      get text() {
                        return C(r).text;
                      },
                      get icon() {
                        return n;
                      },
                      get iconOnly() {
                        return C(i);
                      },
                      get ariaLabel() {
                        return C(r).ariaLabel;
                      },
                      get disabled() {
                        return C(a);
                      },
                      get classes() {
                        return C(o);
                      },
                      get testId() {
                        return C(r).testId;
                      },
                      onclick: () => t.column.onPrimaryAction?.(t.rowIndex, t.originalIndex),
                    });
                  }
                },
                l = (e) => {
                  {
                    let n = W(() => C(r).disabled ?? !1),
                      i = W(() => C(r).classes ?? ``);
                    Y(e, {
                      get text() {
                        return C(r).text;
                      },
                      get ariaLabel() {
                        return C(r).ariaLabel;
                      },
                      get disabled() {
                        return C(n);
                      },
                      get classes() {
                        return C(i);
                      },
                      get testId() {
                        return C(r).testId;
                      },
                      onclick: () => t.column.onPrimaryAction?.(t.rowIndex, t.originalIndex),
                    });
                  }
                };
              u(s, (e) => {
                C(r).iconUrl ? e(c) : e(l, -1);
              }),
                o(e, a);
            };
          u(s, (e) => {
            C(i).primaryButton && e(c);
          });
          var f = z(s, 2),
            p = (e) => {
              {
                let a = (e, n = r) => {
                    var i = cn(),
                      a = E(i);
                    {
                      let e = (e) => {
                          var t = sn();
                          d(t, () => Rt, !0), j(t), o(e, t);
                        },
                        r = W(() => l(`menuTrigger`, t.rowIndex));
                      Y(
                        a,
                        se(n, {
                          ariaLabel: `More actions`,
                          get testId() {
                            return C(r);
                          },
                          icon: e,
                          $$slots: { icon: !0 },
                        }),
                      );
                    }
                    j(i), o(e, i);
                  },
                  s = W(() =>
                    C(i).menuItems.map((e) => ({
                      value: e.id,
                      label: e.label ?? e.id,
                      danger: e.danger,
                      separator: e.separator,
                    })),
                  ),
                  c = W(() => l(`menu`, t.rowIndex));
                Ft(e, {
                  get items() {
                    return C(s);
                  },
                  get testId() {
                    return C(c);
                  },
                  get usePortal() {
                    return n();
                  },
                  interactiveTrigger: !0,
                  onselect: (e) => t.column.onMenuAction?.(t.rowIndex, e.value, t.originalIndex),
                  trigger: a,
                  $$slots: { trigger: !0 },
                });
              }
            };
          u(f, (e) => {
            C(i).menuItems && C(i).menuItems.length > 0 && e(p);
          }),
            j(a),
            b(`click`, a, h),
            b(`keydown`, a, v),
            o(e, a);
        },
        f = (e) => {
          var n = R();
          P((e) => q(n, e), [() => Q(t.value)]), o(e, n);
        };
      u(s, (e) => {
        C(i) ? e(c) : e(f, -1);
      }),
        o(e, a);
    },
    oe = (e) => {
      let i = W(() => mt(t.value));
      var a = _(),
        s = V(a),
        c = (e) => {
          var a = nn(),
            s = E(a);
          {
            let e = (e, n = r) => {
                var a = cn(),
                  s = E(a);
                {
                  let e = (e) => {
                      var t = sn();
                      d(t, () => Rt, !0), j(t), o(e, t);
                    },
                    r = W(() => C(i).ariaLabel ?? `More actions`),
                    a = W(() => l(`popupTrigger`, t.rowIndex));
                  Y(
                    s,
                    se(n, {
                      get ariaLabel() {
                        return C(r);
                      },
                      get testId() {
                        return C(a);
                      },
                      icon: e,
                      $$slots: { icon: !0 },
                    }),
                  );
                }
                j(a), o(e, a);
              },
              a = W(() =>
                C(i).items.map((e) => ({
                  value: e.id,
                  label: e.label ?? e.id,
                  danger: e.danger,
                  separator: e.separator,
                })),
              ),
              c = W(() => l(`popup`, t.rowIndex));
            Ft(s, {
              get items() {
                return C(a);
              },
              get testId() {
                return C(c);
              },
              get usePortal() {
                return n();
              },
              interactiveTrigger: !0,
              onselect: (e) => t.column.onMenuAction?.(t.rowIndex, e.value, t.originalIndex),
              trigger: e,
              $$slots: { trigger: !0 },
            });
          }
          j(a), b(`click`, a, h), b(`keydown`, a, v), o(e, a);
        },
        f = (e) => {
          var n = R();
          P((e) => q(n, e), [() => Q(t.value)]), o(e, n);
        };
      u(s, (e) => {
        C(i) ? e(c) : e(f, -1);
      }),
        o(e, a);
    },
    ce = (e) => {
      let n = W(() => st(t.value));
      var r = _(),
        i = V(r),
        a = (e) => {
          var r = pn(),
            i = E(r),
            a = I(i, !0),
            s = z(i, 2),
            c = (e) => {
              var r = fn(),
                i = V(r),
                a = E(i);
              {
                let e = (e) => {
                    var t = un();
                    d(t, () => Ie, !0), j(t), o(e, t);
                  },
                  r = W(() => (C(f) ? `Link copied` : `Copy link`)),
                  i = W(() => l(`copy`, t.rowIndex));
                Y(a, {
                  get ariaLabel() {
                    return C(r);
                  },
                  get testId() {
                    return C(i);
                  },
                  onclick: () => y(C(n).url),
                  icon: e,
                  $$slots: { icon: !0 },
                });
              }
              j(i);
              var s = z(i, 2),
                c = (e) => {
                  var t = dn();
                  P(
                    (e, n) => {
                      N(t, `data-pw`, e), N(t, `testid`, n);
                    },
                    [() => l(`linkCopied`), () => l(`linkCopied`)],
                  ),
                    o(e, t);
                };
              u(s, (e) => {
                C(f) && e(c);
              }),
                o(e, r);
            };
          u(s, (e) => {
            C(n).copyable !== !1 && e(c);
          }),
            j(r),
            P(
              (e, t) => {
                N(i, `href`, C(n).url), N(i, `data-pw`, e), N(i, `testid`, t), q(a, C(n).label ?? C(n).url);
              },
              [() => l(`link`, t.rowIndex), () => l(`link`, t.rowIndex)],
            ),
            b(`click`, r, h),
            b(`keydown`, r, v),
            o(e, r);
        },
        s = (e) => {
          var n = R();
          P((e) => q(n, e), [() => Q(t.value)]), o(e, n);
        };
      u(i, (e) => {
        C(n) ? e(a) : e(s, -1);
      }),
        o(e, r);
    },
    le = (e) => {
      var n = R();
      P((e) => q(n, e), [() => Q(t.value)]), o(e, n);
    };
  u(S, (e) => {
    t.column.type === `tag`
      ? e(ee)
      : t.column.type === `text-tag`
        ? e(T, 1)
        : t.column.type === `two-line-text`
          ? e(te, 2)
          : t.column.type === `icon-label`
            ? e(D, 3)
            : t.column.type === `image-two-line-text`
              ? e(ne, 4)
              : t.column.type === `tag-array`
                ? e(O, 5)
                : t.column.type === `avatar-stack`
                  ? e(re, 6)
                  : t.column.type === `compare`
                    ? e(k, 7)
                    : t.column.type === `toggle`
                      ? e(A, 8)
                      : t.column.type === `select`
                        ? e(M, 9)
                        : t.column.type === `input`
                          ? e(F, 10)
                          : t.column.type === `button`
                            ? e(L, 11)
                            : t.column.type === `action-group`
                              ? e(ae, 12)
                              : t.column.type === `popup-menu`
                                ? e(oe, 13)
                                : t.column.type === `link`
                                  ? e(ce, 14)
                                  : e(le, -1);
  }),
    o(e, x),
    g();
}
c([`click`, `keydown`]);
var hn = (e, t) => ({
    tableHeaders: e.map((e) => e.label),
    tableData: t.map((t) => e.map((e) => t[e.id] ?? null)),
    sortableColumns: e.some((e) => e.sortable === !1)
      ? e.reduce((e, t, n) => (t.sortable !== !1 && e.push(n), e), [])
      : null,
  }),
  gn = new Set([`input`, `select`, `toggle`, `button`, `action-group`, `popup-menu`]);
function _n(e, t, n) {
  for (let [t, r] of e.entries())
    if (!gn.has(n?.[t]?.type ?? ``)) {
      if (typeof r == `string` && r.trim() !== ``) return r;
      if (typeof r == `number`) return String(r);
      if (r && typeof r == `object` && !Array.isArray(r))
        for (let e of [`text1`, `text`, `label`, `title`, `name`]) {
          let t = r[e];
          if (typeof t == `string` && t.trim() !== ``) return t;
        }
    }
  return `row ${t + 1}`;
}
function vn(e, t) {
  let n = e.map((e, n) => _n(e, n, t)),
    r = new Map();
  for (let e of n) r.set(e, (r.get(e) ?? 0) + 1);
  return new Map(e.map((e, t) => [e, (r.get(n[t]) ?? 0) > 1 ? `${n[t]}, record ${t + 1}` : n[t]]));
}
function yn(e) {
  let t = new Map(),
    n = new Map(),
    r = `table-${e}-select-all`;
  n.set(r, `header`);
  let i = 0,
    a = (r) => {
      let a = t.get(r);
      if (typeof a != `string`) {
        do a = `table-${e}-row-selection-${++i}`;
        while (n.has(a));
        t.set(r, a), n.set(a, `row:${r}`);
      }
      return a;
    };
  return (e, t, i) => {
    let o = t ? `header` : `row:${e}`,
      s = t ? r : a(e);
    return typeof i == `string` && i !== `` && !/\s/.test(i) && (!n.has(i) || n.get(i) === o) ? (n.set(i, o), i) : s;
  };
}
function bn(e) {
  let t = new Map(),
    n = new Set(),
    r = e;
  for (let [i, a] of e.entries())
    if (n.has(a)) {
      r === e && (r = [...e]);
      let n = [...a];
      (r[i] = n), t.set(n, a);
    } else n.add(a);
  return { data: r, originals: t };
}
function xn(e, t) {
  let n = new Set();
  return new Map(
    e.map((e) => {
      let r = t.get(e);
      return typeof r != `string` || n.has(r) ? [e, e] : (n.add(r), [e, r]);
    }),
  );
}
var Sn = v(`<span class="ellipsis svelte-7i4r8w">&#8230;</span>`),
  Cn = v(`<button type="button"> </button>`),
  wn = v(
    `<button type="button" class="page-button load-more-button svelte-7i4r8w" aria-label="Load more">&#8250;</button>`,
  ),
  Tn = v(`<button type="button" class="page-button next-button svelte-7i4r8w" aria-label="Next page">&#8250;</button>`),
  En = v(
    `<nav><button type="button" class="page-button prev-button svelte-7i4r8w" aria-label="Previous page">&#8249;</button> <!> <!></nav>`,
  );
function Dn(t, n) {
  a(n, !0);
  let r = B(n, `currentPage`, 15, 1),
    i = B(n, `siblingCount`, 3, 1),
    s = B(n, `disabled`, 3, !1),
    c = B(n, `ariaLabel`, 3, `Pagination`),
    l = B(n, `hasMore`, 3, !1);
  function d(e, t, n) {
    let r = [];
    r.push(1);
    let i = Math.max(2, t - n),
      a = Math.min(e - 1, t + n);
    i > 2 && r.push(`...`);
    for (let e = i; e <= a; e++) r.push(e);
    return a < e - 1 && r.push(`...`), e > 1 && r.push(e), r;
  }
  let f = W(() => d(n.totalPages, r(), i()));
  function p(e) {
    let t = l() || e <= n.totalPages;
    s() || e < 1 || !t || e === r() || (r(e), n.onchange?.(e));
  }
  let m = W(() => s() || (!l() && r() >= n.totalPages)),
    h = W(() => l() && r() >= n.totalPages);
  function v() {
    s() || (r(r() + 1), n.onloadmore?.());
  }
  var y = En();
  let x;
  var S = E(y),
    ee = z(S, 2);
  ie(
    ee,
    17,
    () => C(f),
    e,
    (e, t) => {
      var n = _(),
        i = V(n),
        a = (e) => {
          var t = Sn();
          o(e, t);
        },
        c = (e) => {
          var n = Cn();
          let i;
          var a = I(n, !0);
          P(() => {
            (i = G(n, 1, `page-button svelte-7i4r8w`, null, i, { active: C(t) === r() })),
              (n.disabled = s()),
              N(n, `aria-label`, `Page ${C(t) ?? ``}`),
              N(n, `aria-current`, C(t) === r() ? `page` : null),
              q(a, C(t));
          }),
            b(`click`, n, () => p(C(t))),
            o(e, n);
        };
      u(i, (e) => {
        C(t) === `...` ? e(a) : e(c, -1);
      }),
        o(e, n);
    },
  );
  var w = z(ee, 2),
    T = (e) => {
      var t = wn();
      P(() => {
        (t.disabled = s()),
          N(t, `data-pw`, typeof n.nextButtonTestId == `string` ? n.nextButtonTestId : null),
          N(t, `testid`, typeof n.nextButtonTestId == `string` ? n.nextButtonTestId : null);
      }),
        b(`click`, t, v),
        o(e, t);
    },
    te = (e) => {
      var t = Tn();
      P(() => {
        (t.disabled = C(m)),
          N(t, `data-pw`, typeof n.nextButtonTestId == `string` ? n.nextButtonTestId : null),
          N(t, `testid`, typeof n.nextButtonTestId == `string` ? n.nextButtonTestId : null);
      }),
        b(`click`, t, () => p(r() + 1)),
        o(e, t);
    };
  u(w, (e) => {
    C(h) ? e(T) : e(te, -1);
  }),
    j(y),
    P(() => {
      (x = G(y, 1, `pagination ${n.classes ?? `` ?? ``}`, `svelte-7i4r8w`, x, { disabled: s() })),
        N(y, `aria-label`, c()),
        N(y, `data-pw`, typeof n.testId == `string` && n.testId.length > 0 ? n.testId : null),
        N(y, `testid`, typeof n.testId == `string` && n.testId.length > 0 ? n.testId : null),
        (S.disabled = s() || r() <= 1),
        N(S, `data-pw`, typeof n.prevButtonTestId == `string` ? n.prevButtonTestId : null),
        N(S, `testid`, typeof n.prevButtonTestId == `string` ? n.prevButtonTestId : null);
    }),
    b(`click`, S, () => p(r() - 1)),
    o(t, y),
    g();
}
c([`click`]);
var On = `<svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M1 1L5 5L9 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`,
  kn = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path fill-rule="evenodd" clip-rule="evenodd" d="M5.64645 1.64645C5.84171 1.45118 6.15829 1.45118 6.35355 1.64645L8.85355 4.14645C9.04882 4.34171 9.04882 4.65829 8.85355 4.85355C8.65829 5.04882 8.34171 5.04882 8.14645 4.85355L6 2.70711L3.85355 4.85355C3.65829 5.04882 3.34171 5.04882 3.14645 4.85355C2.95118 4.65829 2.95118 4.34171 3.14645 4.14645L5.64645 1.64645Z" fill="currentColor"/>
  <path fill-rule="evenodd" clip-rule="evenodd" d="M3.14645 7.14645C3.34171 6.95118 3.65829 6.95118 3.85355 7.14645L6 9.29289L8.14645 7.14645C8.34171 6.95118 8.65829 6.95118 8.85355 7.14645C9.04882 7.34171 9.04882 7.65829 8.85355 7.85355L6.35355 10.3536C6.15829 10.5488 5.84171 10.5488 5.64645 10.3536L3.14645 7.85355C2.95118 7.65829 2.95118 7.34171 3.14645 7.14645Z" fill="currentColor"/>
</svg>
`,
  An = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <circle cx="11" cy="11" r="8"></circle>
  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
</svg>
`,
  jn = v(`<div class="table-title svelte-140xfvp"> </div>`),
  Mn = v(`<button class="table-search-clear svelte-140xfvp" type="button"></button>`),
  Nn = v(
    `<div class="table-search svelte-140xfvp"><span class="table-search-icon svelte-140xfvp"></span> <input class="table-search-input svelte-140xfvp" type="search" autocomplete="off"/> <!></div>`,
  ),
  Pn = v(`<div class="table-toolbar svelte-140xfvp"><!></div>`),
  Fn = v(`<caption class="sr-only svelte-140xfvp"> </caption>`),
  In = v(`<th><!></th>`),
  Ln = v(`<th></th>`),
  Rn = v(`<th> </th>`),
  zn = v(`<span> </span>`),
  Bn = v(`<span class="table-header-filter-icon svelte-140xfvp"></span>`),
  Vn = v(`<span><!></span>`),
  Hn = v(`<span class="table-header-filter svelte-140xfvp"><!></span>`),
  Un = v(`<span class="sort-icon sort-icon-asc"></span>`),
  Wn = v(`<span class="sort-icon sort-icon-desc"></span>`),
  Gn = v(`<span class="sort-icon sort-icon-idle"></span>`),
  Kn = v(`<div class="sort-button svelte-140xfvp"><!></div>`),
  qn = v(`<!> <span class="table-inline-search-clear svelte-140xfvp"><!></span>`, 1),
  Jn = v(`<span class="table-inline-search-trigger svelte-140xfvp"><!></span>`),
  Yn = v(`<span class="table-header-inline-search svelte-140xfvp"><!></span>`),
  Xn = v(`<th><span class="table-header-content svelte-140xfvp"><!> <!> <!> <!></span></th>`),
  Zn = v(`<tr class="svelte-140xfvp"><td class="table-empty svelte-140xfvp"><!></td></tr>`),
  Qn = v(`<span class="table-mobile-label svelte-140xfvp" aria-hidden="true">Select</span>`),
  $n = v(`<td class="table-content table-checkbox-col svelte-140xfvp"><!><!></td>`),
  er = v(`<span class="table-mobile-label svelte-140xfvp" aria-hidden="true"> </span>`),
  tr = v(
    `<td class="table-content table-row-number-col svelte-140xfvp"><!><span class="table-mobile-value svelte-140xfvp"> </span></td>`,
  ),
  nr = v(`<div><!></div>`),
  rr = v(`<td><!><!></td>`),
  ir = v(`<tr><!><!><!></tr>`),
  ar = v(`<div class="table-footer svelte-140xfvp"><!></div>`),
  or = v(`<span class="table-paginator-size svelte-140xfvp"><!></span>`),
  sr = v(`<span class="table-paginator-controls svelte-140xfvp"><!> <!></span>`),
  cr = v(
    `<div class="table-footer table-paginator svelte-140xfvp"><span class="table-paginator-range svelte-140xfvp"> </span> <!></div>`,
  ),
  lr = v(
    `<div><div><div class="table-scroll svelte-140xfvp"><table class="svelte-140xfvp"><!><thead><tr class="svelte-140xfvp"><!><!><!></tr></thead><tbody class="svelte-140xfvp"><!></tbody></table></div></div> <!></div>`,
  ),
  ur = v(`<!> <!> <!> <!>`, 1);
function dr(i, c) {
  let f = l();
  a(c, !0);
  let p = B(c, `tableTitle`, 3, ``),
    m = B(c, `tableHeaders`, 19, () => []),
    h = B(c, `tableData`, 19, () => []),
    v = B(c, `sortable`, 3, !0),
    y = B(c, `sortMode`, 3, `client`),
    x = B(c, `stickyHeader`, 3, !1),
    T = B(c, `isTableScrollable`, 3, !1),
    te = B(c, `isContentScrollable`, 3, !1),
    ne = B(c, `focusHorizontalOverflow`, 3, !1),
    O = B(c, `rowNumberColumn`, 3, !1),
    re = B(c, `rowNumberLabel`, 3, `#`),
    k = B(c, `summaryRowIndex`, 3, null),
    M = B(c, `usePortal`, 3, !1),
    F = B(c, `mobileCardLayout`, 3, !1),
    L = W(() => (c.columns ? hn(c.columns, c.rows ?? []) : null)),
    oe = W(() => (C(L) ? C(L).tableHeaders : m())),
    ce = W(() => bn(C(L)?.tableData ?? h())),
    le = W(() => C(ce).data),
    U = (e) => C(ce).originals.get(e) ?? e,
    K = W(() => new Map(C(le).map((e, t) => [e, t]))),
    ue = yn(f),
    de = W(() => vn(C(le), c.columns)),
    J = W(() => (C(L) ? C(L).sortableColumns : c.sortableColumns)),
    fe = W(() => (!C(L) || !c.rows ? null : new Map(C(L).tableData.map((e, t) => [e, c.rows[t]])))),
    pe = w(null),
    he = w(`asc`),
    ge = (e) => c.columns?.[e]?.id ?? String(e),
    _e = W(() => c.sortState !== void 0),
    ve = W(() => (C(_e) ? (c.sortState?.columnId ?? null) : C(pe))),
    ye = W(() => (C(_e) ? (c.sortState?.direction ?? `asc`) : C(he))),
    xe = W(() => {
      if (C(ve) === null) return null;
      let e = C(oe).findIndex((e, t) => ge(t) === C(ve));
      return e === -1 ? null : e;
    }),
    Se = (e) => (v() ? !C(J) || C(J).includes(e) : !1),
    Ce = (e) => {
      if (!Se(e)) return;
      let t = ge(e),
        n = C(ve) === t && C(ye) === `asc` ? `desc` : `asc`;
      C(_e) || (H(pe, t, !0), H(he, n, !0)), c.onsort?.(e, n), c.onsortchange?.({ columnId: t, direction: n });
    },
    we = (e, t, n, r) => {
      De(e.target) || c.onrowclick?.(t, U(n), r);
    },
    Te = (e, t, n, r) => {
      e.target === e.currentTarget &&
        (e.key === `Enter` || e.key === ` `) &&
        (e.preventDefault(), c.onrowclick?.(t, U(n), r));
    },
    X = W(() => typeof c.onrowclick == `function`),
    Ee = W(() => x() || T()),
    De = (e) => e instanceof Element && e.closest(`[data-row-activation="ignore"]`) !== null,
    Oe = W(() => (typeof c.caption == `string` && c.caption.trim().length > 0 ? c.caption : null)),
    Ae = w(!1),
    je = w(!1),
    Me = w(!1),
    Pe = w(!1),
    Fe = (e) => {
      let t = e.closest(`.table-container`),
        n = () => {
          let n = t ? getComputedStyle(t).overflowY : ``;
          H(Ae, t !== null && (n === `auto` || n === `scroll`) && t.scrollHeight > t.clientHeight, !0),
            H(je, e.scrollLeft > 2),
            H(Me, e.scrollLeft + e.clientWidth < e.scrollWidth - 2),
            H(Pe, e.scrollWidth > e.clientWidth);
        };
      n(), e.addEventListener(`scroll`, n, { passive: !0 });
      let r = new ResizeObserver(n);
      r.observe(e), t !== null && r.observe(t);
      let i = e.querySelector(`table`);
      return (
        i && r.observe(i),
        {
          destroy: () => {
            e.removeEventListener(`scroll`, n), r.disconnect();
          },
        }
      );
    },
    Ie = w(``),
    Le = W(() => typeof c.searchConfig?.searchTerm == `string`),
    Re = W(() => (C(Le) ? (c.searchConfig?.searchTerm ?? ``) : C(Ie))),
    ze = W(() => !!c.searchConfig),
    Be = W(() => typeof c.onsearchchange == `function`),
    Ve = w(null),
    He = w(null),
    Ue = w(null),
    We = W(() => c.searchConfig?.displayMode === `inline`),
    Ge = w(!1),
    Ke = (e) => {
      C(Le) || H(Ie, e, !0),
        H(Z, 1),
        c.pagination?.onPageChange?.(1),
        c.searchConfig?.onSearchTermChange?.(e),
        C(Be) && c.onsearchchange?.(e);
    },
    qe = () => {
      C(Ve) && Ke(C(Ve).value);
    },
    Je = () => {
      let e = C(Ge);
      Ke(``), H(Ge, !1), e && Xe();
    },
    Ye = () => {
      H(Ge, !0), queueMicrotask(() => C(He)?.focus());
    },
    Xe = () => {
      queueMicrotask(() => C(Ue)?.querySelector(`button`)?.focus());
    },
    Ze = () => {
      C(Ge) && C(Re).trim() === `` && Je();
    },
    Qe = (e) => {
      e.key === `Escape` && (e.stopPropagation(), Je());
    },
    $e = W(() => {
      if (C(xe) === null || y() === `server`) return [...C(le)];
      let e = C(xe),
        t = C(ye),
        n = c.columns?.[e]?.getSortValue,
        r = C(fe);
      if (typeof n == `function` && r) {
        let e = {},
          i = C(le).map((t, i) => ({ row: t, sortValue: n(r.get(t) ?? e, i) }));
        return (
          i.sort((e, n) => {
            let r = e.sortValue,
              i = n.sortValue,
              a;
            return (
              (a =
                typeof r == `number` && typeof i == `number`
                  ? r - i
                  : typeof r == `boolean` && typeof i == `boolean`
                    ? r === i
                      ? 0
                      : r
                        ? -1
                        : 1
                    : String(r).localeCompare(String(i))),
              t === `asc` ? a : -a
            );
          }),
          i.map((e) => e.row)
        );
      }
      return [...C(le)].sort((n, r) => {
        let i = n[e],
          a = r[e];
        if (typeof i == `number` && typeof a == `number`) return t === `asc` ? i - a : a - i;
        if (typeof i == `string` && typeof a == `string`) {
          let e = i.trim() === `` ? NaN : Number(i.replace(/,/g, ``)),
            n = a.trim() === `` ? NaN : Number(a.replace(/,/g, ``));
          return Number.isFinite(e) && Number.isFinite(n)
            ? t === `asc`
              ? e - n
              : n - e
            : t === `asc`
              ? i.localeCompare(a)
              : a.localeCompare(i);
        }
        return typeof i == `boolean` && typeof a == `boolean`
          ? t === `asc`
            ? i === a
              ? 0
              : i
                ? -1
                : 1
            : i === a
              ? 0
              : i
                ? 1
                : -1
          : 0;
      });
    }),
    et = W(() => {
      if (!C(ze) || C(Be) || C(Re).trim() === ``) return C($e);
      let e = C(Re).trim().toLowerCase(),
        t = c.searchConfig?.searchableColumnIndices;
      return C($e).filter((n) =>
        (t || n.map((e, t) => t)).some((t) => {
          let r = n[t];
          return r !== null && String(r).toLowerCase().includes(e);
        }),
      );
    }),
    Z = w(null),
    nt = w(null),
    rt = W(() => c.pagination?.mode ?? `client`),
    it = W(() => C(rt) === `server` && typeof c.pagination?.pageSize == `number`),
    at = W(() => (C(it) ? (c.pagination?.pageSize ?? 10) : (C(nt) ?? c.pagination?.pageSize ?? 10))),
    ot = W(() => (c.pagination ? (C(rt) === `server` ? (c.pagination.totalItems ?? 0) : C(et).length) : 0)),
    st = W(() => Math.max(1, Math.ceil(C(ot) / Math.max(1, C(at))))),
    ct = W(() =>
      c.pagination ? (C(rt) === `server` ? (c.pagination.page ?? 1) : (C(Z) ?? c.pagination.page ?? 1)) : 1,
    ),
    lt = W(() => (C(rt) === `server` ? C(ct) : Math.min(Math.max(1, C(ct)), C(st)))),
    ut = W(() => {
      if (!c.pagination || C(rt) === `server`) return C(et);
      let e = (C(lt) - 1) * C(at);
      return C(et).slice(e, e + C(at));
    }),
    dt = W(() => {
      if (!c.pagination) return ``;
      let e = C(ot),
        t = e === 0 ? 0 : (C(lt) - 1) * C(at) + 1,
        n = Math.min(C(lt) * C(at), e);
      return c.pagination.rangeLabel ? c.pagination.rangeLabel(t, n, e) : e > 0 ? `${t}-${n} of ${e}` : ``;
    }),
    ft = W(() => c.pagination?.pageSizeOptions ?? [10, 25, 50, 100]),
    pt = W(() => (c.pagination?.hideControls || c.pagination?.hidePageSizeSelector) ?? !1),
    mt = W(() => (c.pagination?.hideControls || c.pagination?.hideSteppers) ?? !1),
    Q = (e) => {
      H(Z, e, !0), c.pagination?.onPageChange?.(e);
    },
    ht = (e) => {
      H(nt, e, !0), H(Z, 1), c.pagination?.onPageSizeChange?.(e);
    },
    gt = (e) => (c.pagination ? (C(lt) - 1) * C(at) + e + 1 : e + 1),
    _t = W(() => (c.pagination && (c.pagination.mode ?? `client`) === `client` ? (C(lt) - 1) * C(at) : 0)),
    vt = (e, t, n, r) => (e.getRowId ? e.getRowId(U(t), n, r) : String(r)),
    yt = new Tt(),
    bt = W(() => c.checkboxSelection?.selectedIds ?? null),
    xt = W(() => C(bt) ?? yt),
    St = (e) => c.checkboxSelection?.disabledRowIds?.has(e) ?? !1,
    Ct = (e) => C(xt).has(e),
    wt = W(() => {
      let e = new Map(C($e).map((e, t) => [e, t]));
      return C(et).map((t, n) => {
        let r = e.get(t) ?? -1,
          i = r === -1 ? n : r;
        return c.checkboxSelection && c.checkboxSelection.enabled !== !1
          ? vt(c.checkboxSelection, t, i, C(K).get(t) ?? i)
          : String(C(K).get(t) ?? i);
      });
    }),
    Et = W(() => new Map(C(et).map((e, t) => [e, C(wt)[t]]))),
    Dt = W(() => (typeof c.checkboxSelection?.getRowId == `function` ? xn(C(et), C(Et)) : C(Et))),
    Ot = W(() =>
      !c.checkboxSelection || c.checkboxSelection.enabled === !1
        ? []
        : C(ut).flatMap((e) => {
            let t = C(Et).get(e) ?? null;
            return t !== null && !St(t) ? [t] : [];
          }),
    ),
    kt = W(() => {
      if (!c.checkboxSelection || c.checkboxSelection.enabled === !1 || C(Ot).length === 0) return `none`;
      let e = C(Ot).filter((e) => C(xt).has(e)).length;
      return e === 0 ? `none` : e === C(Ot).length ? `all` : `some`;
    }),
    At = (e) => {
      if (c.checkboxSelection && c.checkboxSelection.enabled !== !1 && !St(e)) {
        if (C(bt)) {
          let t = C(bt).has(e),
            n =
              c.checkboxSelection.selectionMode === `single`
                ? new Set(t ? [] : [e])
                : t
                  ? new Set([...C(bt)].filter((t) => t !== e))
                  : new Set([...C(bt), e]);
          c.checkboxSelection.onSelectionChange?.(n);
        } else {
          if (c.checkboxSelection.selectionMode === `single`) {
            let t = yt.has(e);
            yt.clear(), t || yt.add(e);
          } else yt.has(e) ? yt.delete(e) : yt.add(e);
          c.checkboxSelection.onSelectionChange?.(new Set(yt));
        }
      }
    },
    jt = () => {
      if (c.checkboxSelection && c.checkboxSelection.enabled !== !1) {
        if (C(bt)) {
          let e = new Set(C(Ot)),
            t = C(kt) === `all` ? new Set([...C(bt)].filter((t) => !e.has(t))) : new Set([...C(bt), ...C(Ot)]);
          c.checkboxSelection.onSelectionChange?.(t);
        } else {
          if (C(kt) === `all`) for (let e of C(Ot)) yt.delete(e);
          else for (let e of C(Ot)) yt.add(e);
          c.checkboxSelection.onSelectionChange?.(new Set(yt));
        }
      }
    },
    Mt = (e, t) => {
      let n = t === -1 ? `select-all` : `row-checkbox-${e}`,
        r = {};
      typeof c.testId == `string` && ((r[`data-pw`] = `${c.testId}-${n}`), (r.testID = `${c.testId}-${n}`));
      let i = c.checkboxSelection?.getRowAttributes ? c.checkboxSelection.getRowAttributes(e, t) : {};
      return { ...r, ...i, id: ue(e, t === -1, i.id) };
    },
    Nt = W(() => Mt(`__header__`, -1)),
    Pt = W(() =>
      !c.checkboxSelection || c.checkboxSelection.enabled === !1
        ? new Map()
        : new Map(
            C(ut).map((e, t) => {
              let n = t + C(_t),
                r = C(Et).get(e) ?? String(C(K).get(e) ?? n);
              return [e, Mt(r, n)];
            }),
          ),
    ),
    It = W(() =>
      C(ut).flatMap((e) => {
        let t = C(Et).get(e),
          n = C(Pt).get(e)?.id;
        return typeof t == `string` && !St(t) && n ? [n] : [];
      }),
    ),
    Lt = W(() => (c.columns ?? []).some((e) => typeof e.filter?.selectedValue == `string`)),
    Rt = W(() => (C(ze) ? C(Re) : ``)),
    zt = W(() => (C(Rt).trim() !== `` || C(Lt) ? `no-matches` : `no-rows`)),
    Bt = W(() => !!c.checkboxSelection && c.checkboxSelection.enabled !== !1),
    Vt = W(() => c.checkboxSelection?.selectionMode === `single`),
    $ = (e) => (F() ? e : null);
  var Ht = ur(),
    Ut = V(Ht),
    Wt = (e) => {
      var t = jn(),
        n = I(t, !0);
      P(() => q(n, p())), o(e, t);
    };
  u(Ut, (e) => {
    typeof p() == `string` && p().length > 0 && e(Wt);
  });
  var Gt = z(Ut, 2),
    Kt = (e) => {
      var t = Nn(),
        n = E(t);
      d(n, () => An, !0), j(n);
      var r = z(n, 2);
      ae(r),
        S(
          r,
          (e) => H(Ve, e),
          () => C(Ve),
        );
      var i = z(r, 2),
        a = (e) => {
          var t = Mn();
          d(t, () => me, !0),
            j(t),
            P(() => N(t, `aria-label`, c.labels?.clearSearch ?? `Clear search`)),
            b(`click`, t, Je),
            o(e, t);
        };
      u(i, (e) => {
        C(Re).length > 0 && e(a);
      }),
        j(t),
        P(() => {
          N(r, `placeholder`, c.searchConfig?.placeholder ?? `Search…`),
            D(r, C(Re)),
            N(r, `data-pw`, c.searchConfig?.testId ?? null),
            N(r, `testid`, c.searchConfig?.testId ?? null),
            N(r, `aria-label`, c.searchConfig?.placeholder ?? `Search`);
        }),
        b(`input`, r, qe),
        o(e, t);
    };
  u(Gt, (e) => {
    C(ze) && !C(We) && e(Kt);
  });
  var qt = z(Gt, 2),
    Jt = (e) => {
      var t = Pn(),
        n = E(t);
      s(
        n,
        () => c.toolbarSlot,
        () => ({ selectedIds: new Set(C(xt)) }),
      ),
        j(t),
        o(e, t);
    };
  u(qt, (e) => {
    typeof c.toolbarSlot == `function` && C(Bt) && C(xt).size > 0 && e(Jt);
  });
  var Yt = z(qt, 2),
    Xt = (i) => {
      var a = lr();
      let l;
      var f = E(a);
      let m;
      var h = E(f),
        g = E(h),
        v = E(g),
        y = (e) => {
          var t = Fn(),
            n = I(t, !0);
          P(() => q(n, c.caption)), o(e, t);
        };
      u(v, (e) => {
        c.caption && e(y);
      });
      var x = z(v);
      let w;
      var D = E(x),
        L = E(D),
        ae = (e) => {
          var t = In();
          let n;
          var r = E(t);
          {
            let e = W(() => c.labels?.selectAllRows ?? `Select all rows`),
              t = W(() => C(kt) === `all`),
              n = W(() => C(kt) === `some`),
              i = W(() => C(It).join(` `));
            tt(r, {
              text: ``,
              get ariaLabel() {
                return C(e);
              },
              controlled: !0,
              get checked() {
                return C(t);
              },
              get indeterminate() {
                return C(n);
              },
              get ariaControls() {
                return C(i);
              },
              get attributes() {
                return C(Nt);
              },
              onclick: jt,
            });
          }
          j(t),
            P(
              (e) => {
                (n = G(t, 1, `table-header table-checkbox-col svelte-140xfvp`, null, n, {
                  "table-header-sticky": C(Ee),
                })),
                  N(t, `role`, e);
              },
              [() => $(`columnheader`)],
            ),
            o(e, t);
        },
        ce = (e) => {
          var t = Ln();
          let n;
          P(
            (e) => {
              N(t, `aria-label`, c.labels?.selectionColumn ?? `Row selection`),
                (n = G(t, 1, `table-header table-checkbox-col svelte-140xfvp`, null, n, {
                  "table-header-sticky": C(Ee),
                })),
                N(t, `role`, e);
            },
            [() => $(`columnheader`)],
          ),
            o(e, t);
        };
      u(L, (e) => {
        C(Bt) && !C(Vt) ? e(ae) : C(Bt) && C(Vt) && e(ce, 1);
      });
      var B = z(L),
        le = (e) => {
          var t = Rn();
          let n;
          var r = I(t, !0);
          P(
            (e) => {
              (n = G(t, 1, `table-header table-row-number-col svelte-140xfvp`, null, n, {
                "table-header-sticky": C(Ee),
              })),
                N(t, `role`, e),
                q(r, re());
            },
            [() => $(`columnheader`)],
          ),
            o(e, t);
        };
      u(B, (e) => {
        O() && e(le);
      });
      var ue = z(B);
      ie(
        ue,
        17,
        () => C(oe),
        e,
        (e, t, n) => {
          let i = W(() => c.columns?.[n]);
          var a = Xn();
          let l, f;
          var p = E(a);
          let m;
          var h = E(p),
            g = (e) => {
              be(e, {
                get text() {
                  return C(i).tooltip;
                },
                get position() {
                  return c.headerTooltipPosition;
                },
                get icon() {
                  return c.headerTooltipIcon;
                },
                iconPosition: `trailing`,
                children: (e, n) => {
                  var r = zn();
                  let i;
                  var a = I(r, !0);
                  P(() => {
                    (i = G(r, 1, `table-header-label svelte-140xfvp`, null, i, {
                      "table-header-label-plain": c.headerTooltipIcon,
                    })),
                      q(a, C(t));
                  }),
                    o(e, r);
                },
                $$slots: { default: !0 },
              });
            },
            v = (e) => {
              var n = R();
              P(() => q(n, C(t))), o(e, n);
            };
          u(h, (e) => {
            C(i)?.tooltip ? e(g) : e(v, -1);
          });
          var y = z(h, 2),
            b = (e) => {
              let n = W(() => C(i).filter);
              var a = Hn(),
                s = E(a);
              {
                let e = (e, a = r) => {
                    var s = Vn();
                    let l;
                    var u = E(s);
                    {
                      let e = (e) => {
                          var t = Bn();
                          d(t, () => On, !0), j(t), o(e, t);
                        },
                        n = W(() => c.labels?.filterBy?.(C(t)) ?? `Filter by ${C(t)}`),
                        r = W(() => C(i).testId && `${C(i).testId}-filter-trigger`);
                      Y(
                        u,
                        se(a, {
                          get ariaLabel() {
                            return C(n);
                          },
                          get testId() {
                            return C(r);
                          },
                          icon: e,
                          $$slots: { icon: !0 },
                        }),
                      );
                    }
                    j(s),
                      P(
                        () =>
                          (l = G(s, 1, `table-header-filter-trigger svelte-140xfvp`, null, l, {
                            "table-header-filter-active": typeof C(n).selectedValue == `string`,
                          })),
                      ),
                      o(e, s);
                  },
                  a = W(() => C(n).options.map((e) => ({ value: e.value, label: e.label }))),
                  l = W(() => C(n).selectedValue ?? null),
                  u = W(() => C(i).testId && `${C(i).testId}-filter`);
                Ft(s, {
                  get items() {
                    return C(a);
                  },
                  get selectedValue() {
                    return C(l);
                  },
                  role: `listbox`,
                  interactiveTrigger: !0,
                  get testId() {
                    return C(u);
                  },
                  onselect: (e) => C(n).onFilterChange?.(e.value === C(n).selectedValue ? null : e.value),
                  trigger: e,
                  $$slots: { trigger: !0 },
                });
              }
              j(a), o(e, a);
            };
          u(y, (e) => {
            C(i)?.filter && e(b);
          });
          var x = z(y, 2),
            w = (e) => {
              var r = Kn(),
                i = E(r);
              {
                let e = W(() => c.labels?.sortBy?.(C(t)) ?? `Sort by ${C(t)}`);
                Y(i, {
                  variant: `ghost`,
                  onclick: () => Ce(n),
                  get ariaLabel() {
                    return C(e);
                  },
                  children: (e, t) => {
                    var r = _(),
                      i = V(r),
                      a = (e) => {
                        var t = _(),
                          n = V(t),
                          r = (e) => {
                            var t = _(),
                              n = V(t);
                            s(n, () => c.sortAscIcon), o(e, t);
                          },
                          i = (e) => {
                            var t = Un();
                            d(t, () => kn, !0), j(t), o(e, t);
                          };
                        u(n, (e) => {
                          typeof c.sortAscIcon == `function` ? e(r) : e(i, -1);
                        }),
                          o(e, t);
                      },
                      l = (e) => {
                        var t = _(),
                          n = V(t),
                          r = (e) => {
                            var t = _(),
                              n = V(t);
                            s(n, () => c.sortDescIcon), o(e, t);
                          },
                          i = (e) => {
                            var t = Wn();
                            d(t, () => kn, !0), j(t), o(e, t);
                          };
                        u(n, (e) => {
                          typeof c.sortDescIcon == `function` ? e(r) : e(i, -1);
                        }),
                          o(e, t);
                      },
                      f = (e) => {
                        var t = _(),
                          n = V(t);
                        s(n, () => c.sortDefaultIcon), o(e, t);
                      },
                      p = (e) => {
                        var t = Gn();
                        d(t, () => kn, !0), j(t), o(e, t);
                      };
                    u(i, (e) => {
                      C(xe) === n && C(ye) === `asc`
                        ? e(a)
                        : C(xe) === n && C(ye) === `desc`
                          ? e(l, 1)
                          : typeof c.sortDefaultIcon == `function`
                            ? e(f, 2)
                            : e(p, -1);
                    }),
                      o(e, r);
                  },
                  $$slots: { default: !0 },
                });
              }
              j(r), o(e, r);
            },
            T = W(() => Se(n));
          u(x, (e) => {
            C(T) && e(w);
          });
          var te = z(x, 2),
            D = (e) => {
              var t = Yn(),
                n = E(t),
                r = (e) => {
                  var t = qn(),
                    n = V(t);
                  {
                    let e = W(() => c.searchConfig?.placeholder ?? `Search…`),
                      t = W(() => c.searchConfig?.testId ?? ``),
                      r = W(() => c.searchConfig?.placeholder ?? `Search`);
                    S(
                      ke(n, {
                        get value() {
                          return C(Re);
                        },
                        get placeholder() {
                          return C(e);
                        },
                        get testId() {
                          return C(t);
                        },
                        get ariaLabel() {
                          return C(r);
                        },
                        autoComplete: `off`,
                        oninput: (e) => Ke(e),
                        onblur: Ze,
                        onkeydown: Qe,
                        classes: `table-inline-search-input`,
                      }),
                      (e) => H(He, e, !0),
                      () => C(He),
                    );
                  }
                  var r = z(n, 2),
                    i = E(r);
                  {
                    let e = (e) => {
                        var t = _(),
                          n = V(t);
                        d(n, () => me), o(e, t);
                      },
                      t = W(() => c.labels?.closeSearch ?? `Close search`);
                    Y(i, {
                      variant: `ghost`,
                      iconOnly: !0,
                      get ariaLabel() {
                        return C(t);
                      },
                      onclick: Je,
                      icon: e,
                      $$slots: { icon: !0 },
                    });
                  }
                  j(r), o(e, t);
                },
                i = (e) => {
                  var t = Jn(),
                    n = E(t);
                  {
                    let e = (e) => {
                        var t = _(),
                          n = V(t);
                        d(n, () => An), o(e, t);
                      },
                      t = W(() => c.searchConfig?.placeholder ?? `Search`),
                      r = W(() => c.searchConfig?.testId && `${c.searchConfig.testId}-trigger`);
                    Y(n, {
                      variant: `ghost`,
                      iconOnly: !0,
                      get ariaLabel() {
                        return C(t);
                      },
                      get testId() {
                        return C(r);
                      },
                      onclick: Ye,
                      icon: e,
                      $$slots: { icon: !0 },
                    });
                  }
                  j(t),
                    S(
                      t,
                      (e) => H(Ue, e),
                      () => C(Ue),
                    ),
                    o(e, t);
                };
              u(n, (e) => {
                C(Ge) ? e(r) : e(i, -1);
              }),
                j(t),
                o(e, t);
            };
          u(te, (e) => {
            C(ze) && C(We) && n === C(oe).length - 1 && e(D);
          }),
            j(p),
            j(a),
            P(
              (e, t) => {
                (l = G(a, 1, `table-header svelte-140xfvp`, null, l, {
                  "table-header-sticky": C(Ee),
                  "table-col-highlighted": C(i)?.highlighted === !0,
                })),
                  N(a, `role`, e),
                  N(a, `aria-sort`, t),
                  N(a, `data-pw`, C(i)?.testId ?? null),
                  N(a, `testid`, C(i)?.testId ?? null),
                  (f = ee(a, ``, f, {
                    "text-align": C(i)?.align ?? null,
                    width: C(i)?.width ?? null,
                    "max-width": C(i)?.maxWidth ?? null,
                  })),
                  (m = ee(p, ``, m, {
                    "justify-content":
                      C(i)?.align === `right` ? `flex-end` : C(i)?.align === `center` ? `center` : null,
                  }));
              },
              [
                () => $(`columnheader`),
                () => (Se(n) ? (C(xe) === n ? (C(ye) === `asc` ? `ascending` : `descending`) : `none`) : null),
              ],
            ),
            o(e, a);
        },
      ),
        j(D),
        j(x);
      var J = z(x),
        pe = E(J),
        he = (e) => {
          var t = Zn(),
            n = E(t),
            r = E(n);
          s(
            r,
            () => c.empty,
            () => ({ reason: C(zt), searchTerm: C(Rt) }),
          ),
            j(n),
            j(t),
            P(
              (e, r) => {
                N(t, `role`, e), N(n, `role`, r), N(n, `colspan`, C(oe).length + +!!C(Bt) + +!!O());
              },
              [() => $(`row`), () => $(`cell`)],
            ),
            o(e, t);
        },
        ge = (t) => {
          var r = _(),
            i = V(r);
          ie(
            i,
            19,
            () => C(ut),
            (e) => C(Dt).get(e) ?? e,
            (t, r, i) => {
              let a = W(() => C(i) + C(_t)),
                l = W(() => C(K).get(C(r)) ?? C(a)),
                d = W(() => C(de).get(C(r)) ?? `row ${C(l) + 1}`),
                f = W(() => C(Et).get(C(r)) ?? String(C(a))),
                p = W(() => C(Bt) && St(C(f))),
                m = W(() => C(Bt) && Ct(C(f)));
              var h = ir();
              let g;
              var v = E(h),
                y = (e) => {
                  var t = $n(),
                    n = E(t),
                    i = (e) => {
                      var t = Qn();
                      o(e, t);
                    };
                  u(n, (e) => {
                    F() && e(i);
                  });
                  var a = z(n);
                  {
                    let e = W(() => c.labels?.selectRow?.(C(f)) ?? `Select row ${C(f) || `non-selectable`}`),
                      t = W(() => C(Pt).get(C(r)));
                    tt(a, {
                      text: ``,
                      get ariaLabel() {
                        return C(e);
                      },
                      controlled: !0,
                      get checked() {
                        return C(m);
                      },
                      get disabled() {
                        return C(p);
                      },
                      get attributes() {
                        return C(t);
                      },
                      onclick: () => At(C(f)),
                    });
                  }
                  j(t),
                    P((e) => N(t, `role`, e), [() => $(`cell`)]),
                    b(`click`, t, (e) => e.stopPropagation()),
                    b(`keydown`, t, (e) => e.stopPropagation()),
                    o(e, t);
                };
              u(v, (e) => {
                C(Bt) && e(y);
              });
              var x = z(v),
                S = (e) => {
                  var t = tr(),
                    n = E(t),
                    r = (e) => {
                      var t = er(),
                        n = I(t, !0);
                      P(() => q(n, re())), o(e, t);
                    };
                  u(n, (e) => {
                    F() && e(r);
                  });
                  var a = z(n),
                    s = I(a, !0);
                  j(t),
                    P(
                      (e, n) => {
                        N(t, `role`, e), q(s, n);
                      },
                      [() => $(`cell`), () => gt(C(i))],
                    ),
                    o(e, t);
                };
              u(x, (e) => {
                O() && e(S);
              });
              var w = z(x);
              ie(
                w,
                17,
                () => C(r),
                e,
                (e, t, i) => {
                  let d = (e) => {
                      var d = nr();
                      let g;
                      var v = E(d),
                        y = (e) => {
                          var t = _(),
                            n = V(t);
                          s(
                            n,
                            () => C(f).cell,
                            () => C(p),
                            () => C(a),
                            () => C(l),
                          ),
                            o(e, t);
                        },
                        b = (e) => {
                          var i = _(),
                            s = V(i);
                          {
                            let e = W(
                              () =>
                                c.labels?.cellEditor?.(C(h), C(de).get(C(r)) ?? `row ${C(l) + 1}`)?.trim() ||
                                `${C(h)} for ${C(de).get(C(r)) ?? `row ${C(l) + 1}`}`,
                            );
                            n(
                              s,
                              () => c.builtinCell,
                              (n, r) => {
                                r(n, {
                                  get column() {
                                    return C(f);
                                  },
                                  get value() {
                                    return C(t);
                                  },
                                  get rowIndex() {
                                    return C(a);
                                  },
                                  get originalIndex() {
                                    return C(l);
                                  },
                                  get usePortal() {
                                    return M();
                                  },
                                  get ariaLabel() {
                                    return C(e);
                                  },
                                });
                              },
                            );
                          }
                          o(e, i);
                        },
                        x = (e) => {
                          var n = _(),
                            r = V(n);
                          s(
                            r,
                            () => c.cell,
                            () => C(t),
                            () => C(a),
                            () => i,
                            () => C(l),
                          ),
                            o(e, n);
                        },
                        S = (e) => {
                          var n = R();
                          P(() => q(n, C(t))), o(e, n);
                        };
                      u(v, (e) => {
                        C(f) && typeof C(f).cell == `function` && C(p)
                          ? e(y)
                          : typeof c.builtinCell == `function` &&
                              C(f)?.type &&
                              C(f).type !== `text` &&
                              C(f).type !== `custom`
                            ? e(b, 1)
                            : typeof c.cell == `function`
                              ? e(x, 2)
                              : e(S, -1);
                      }),
                        j(d),
                        P(() => {
                          (g = G(d, 1, A(te() ? `scrollable-content` : ``), `svelte-140xfvp`, g, {
                            "table-cell-clamp": C(f)?.maxWidth && C(m),
                          })),
                            N(d, `data-pw`, C(f)?.testId ? `${C(f).testId}-cell-${C(a)}` : null),
                            N(d, `testid`, C(f)?.testId ? `${C(f).testId}-cell-${C(a)}` : null);
                        }),
                        o(e, d);
                    },
                    f = W(() => c.columns?.[i]),
                    p = W(() => C(fe)?.get(C(r))),
                    m = W(() => typeof C(t) == `string` || typeof C(t) == `number` || typeof C(t) == `boolean`),
                    h = W(() => C(oe)[i] ?? ``);
                  var g = rr();
                  let v, y;
                  var b = E(g),
                    x = (e) => {
                      var t = er(),
                        n = I(t, !0);
                      P(() => q(n, C(h))), o(e, t);
                    };
                  u(b, (e) => {
                    F() && e(x);
                  }),
                    d(z(b)),
                    j(g),
                    P(
                      (e, t, n, r) => {
                        (v = G(g, 1, `table-content svelte-140xfvp`, null, v, {
                          "table-col-highlighted": C(f)?.highlighted === !0,
                        })),
                          N(g, `role`, e),
                          N(g, `data-pw`, t),
                          N(g, `testid`, n),
                          N(g, `title`, r),
                          (y = ee(g, ``, y, {
                            "text-align": C(f)?.align ?? null,
                            width: C(f)?.width ?? null,
                            "max-width": C(f)?.maxWidth ?? null,
                          }));
                      },
                      [
                        () => $(`cell`),
                        () => (typeof c.getCellTestId == `function` ? c.getCellTestId(U(C(r)), C(t), C(a)) : null),
                        () => (typeof c.getCellTestId == `function` ? c.getCellTestId(U(C(r)), C(t), C(a)) : null),
                        () => (C(f)?.maxWidth && C(m) ? String(C(t)) : null),
                      ],
                    ),
                    o(e, g);
                },
              ),
                j(h),
                P(
                  (e, t, n, r) => {
                    (g = G(h, 1, `table-row svelte-140xfvp`, null, g, {
                      "table-row-clickable": C(X),
                      "table-row-selected": C(m),
                      "table-summary-row": k() !== null && C(l) === k(),
                    })),
                      N(h, `role`, e),
                      N(h, `aria-label`, t),
                      N(h, `data-pw`, n),
                      N(h, `testid`, r),
                      N(h, `tabindex`, C(X) ? 0 : null);
                  },
                  [
                    () => $(`row`),
                    () => (C(X) ? (c.labels?.rowAction?.(C(d)) ?? C(d)) : null),
                    () => (typeof c.getRowTestId == `function` ? c.getRowTestId(U(C(r)), C(a)) : null),
                    () => (typeof c.getRowTestId == `function` ? c.getRowTestId(U(C(r)), C(a)) : null),
                  ],
                ),
                b(`click`, h, function (...e) {
                  (C(X) ? (e) => we(e, C(a), C(r), C(l)) : null)?.apply(this, e);
                }),
                b(`keydown`, h, function (...e) {
                  (C(X) ? (e) => Te(e, C(a), C(r), C(l)) : null)?.apply(this, e);
                }),
                o(t, h);
            },
          ),
            o(t, r);
        };
      u(pe, (e) => {
        C(et).length === 0 && typeof c.empty == `function` ? e(he) : e(ge, -1);
      }),
        j(J),
        j(g),
        j(h),
        t(h, (e) => Fe?.(e)),
        j(f);
      var _e = z(f, 2),
        ve = (e) => {
          var t = ar(),
            n = E(t);
          s(n, () => c.paginatorSlot), j(t), o(e, t);
        },
        De = (e) => {
          var t = cr(),
            n = E(t),
            r = I(n, !0),
            i = z(n, 2),
            a = (e) => {
              var t = sr(),
                n = E(t),
                r = (e) => {
                  var t = or(),
                    n = E(t);
                  {
                    let e = W(() => C(ft).map((e) => ({ id: String(e), label: String(e) }))),
                      t = W(() => [String(C(at))]),
                      r = W(() => c.pagination.isLoading ?? !1),
                      i = W(() => c.labels?.rowsPerPage ?? `Rows per page`),
                      a = W(() => c.pagination.testId && `${c.pagination.testId}-page-size`);
                    Ne(n, {
                      get items() {
                        return C(e);
                      },
                      get value() {
                        return C(t);
                      },
                      get disabled() {
                        return C(r);
                      },
                      usePortal: !0,
                      get ariaLabel() {
                        return C(i);
                      },
                      get testId() {
                        return C(a);
                      },
                      onchange: (e) => {
                        e.length > 0 && ht(Number(e[0]));
                      },
                    });
                  }
                  j(t), o(e, t);
                };
              u(n, (e) => {
                !C(pt) && C(ft).length > 0 && e(r);
              });
              var i = z(n, 2),
                a = (e) => {
                  {
                    let t = W(() => c.labels?.pageNavigation ?? (p() ? `${p()} pagination` : `Pagination`)),
                      n = W(() => c.pagination.hasMore ?? !1),
                      r = W(() => c.pagination.isLoading ?? !1),
                      i = W(() => c.pagination.testId && `${c.pagination.testId}-pages`);
                    Dn(e, {
                      get ariaLabel() {
                        return C(t);
                      },
                      get totalPages() {
                        return C(st);
                      },
                      get currentPage() {
                        return C(lt);
                      },
                      get hasMore() {
                        return C(n);
                      },
                      get disabled() {
                        return C(r);
                      },
                      get testId() {
                        return C(i);
                      },
                      get prevButtonTestId() {
                        return c.pagination.prevButtonTestId;
                      },
                      get nextButtonTestId() {
                        return c.pagination.nextButtonTestId;
                      },
                      onchange: Q,
                      get onloadmore() {
                        return c.pagination.onLoadMore;
                      },
                    });
                  }
                };
              u(i, (e) => {
                C(mt) || e(a);
              }),
                j(t),
                o(e, t);
            };
          u(i, (e) => {
            (C(pt) && C(mt)) || e(a);
          }),
            j(t),
            P(() => {
              N(t, `data-pw`, c.pagination.testId ?? null),
                N(t, `testid`, c.pagination.testId ?? null),
                N(
                  n,
                  `data-pw`,
                  c.pagination.rangeTestId ??
                    (typeof c.testId == `string`
                      ? `${c.testId}-paginator-range`
                      : c.pagination?.testId
                        ? `${c.pagination.testId}-range`
                        : null),
                ),
                N(
                  n,
                  `testid`,
                  c.pagination.rangeTestId ??
                    (typeof c.testId == `string`
                      ? `${c.testId}-paginator-range`
                      : c.pagination?.testId
                        ? `${c.pagination.testId}-range`
                        : null),
                ),
                q(r, C(dt));
            }),
            o(e, t);
        };
      u(_e, (e) => {
        typeof c.paginatorSlot == `function`
          ? e(ve)
          : c.pagination &&
            (C(st) > 1 || c.pagination.hasMore || c.pagination.showFooterOnSinglePage || (C(pt) && C(mt))) &&
            e(De, 1);
      }),
        j(a),
        P(
          (e, t, n, r, i) => {
            (l = G(
              a,
              1,
              `table-container ${T() ? `scrollable-table` : ``} ${c.classes ?? `` ?? ``}`,
              `svelte-140xfvp`,
              l,
              { "table-mobile-cards": F() },
            )),
              N(a, `role`, C(Oe) !== null && C(Ae) ? `group` : null),
              N(a, `aria-label`, C(Ae) ? C(Oe) : null),
              N(a, `data-pw`, c.testId),
              N(a, `testid`, c.testId),
              (m = G(f, 1, `table-scroll-shell svelte-140xfvp`, null, m, {
                "scrollable-left": C(je),
                "scrollable-right": C(Me),
              })),
              N(h, `tabindex`, ne() && C(Oe) !== null && C(Pe) ? 0 : null),
              N(h, `role`, C(Oe) === null ? null : `group`),
              N(h, `aria-label`, C(Oe)),
              N(g, `role`, e),
              N(x, `role`, t),
              (w = G(x, 1, `svelte-140xfvp`, null, w, { "mobile-controls": n })),
              N(D, `role`, r),
              N(J, `role`, i);
          },
          [
            () => $(`table`),
            () => $(`rowgroup`),
            () => (C(Bt) && !C(Vt)) || (C(ze) && C(We)) || C(oe).some((e, t) => Se(t) || !!c.columns?.[t]?.tooltip),
            () => $(`row`),
            () => $(`rowgroup`),
          ],
        ),
        o(i, a);
    };
  u(Yt, (e) => {
    (C(oe).length !== 0 || C(le).length !== 0) && e(Xt);
  }),
    o(i, Ht),
    g();
}
c([`input`, `click`, `keydown`]);
var fr = new Set([`$$slots`, `$$events`, `$$legacy`]);
function pr(e, t) {
  let n = F(t, fr);
  dr(
    e,
    se(() => n, {
      get builtinCell() {
        return mn;
      },
    }),
  );
}
var mr = v(`<span class="counts-total svelte-171l7w4"> </span>`),
  hr = v(`<p class="counts svelte-171l7w4"> <!> </p>`),
  gr = v(
    `<a class="tool-name svelte-171l7w4" target="_blank" rel="noopener noreferrer"> <span class="ext-icon svelte-171l7w4" aria-hidden="true"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg></span></a>`,
  ),
  _r = v(`<span class="tool-name tool-name--no-link svelte-171l7w4"> </span>`),
  vr = v(`<p class="tool-desc svelte-171l7w4"> </p>`),
  yr = v(`<div class="tool-name-cell svelte-171l7w4"><!> <!></div>`),
  br = v(`<span class="na svelte-171l7w4">—</span>`),
  xr = v(`<span><!></span>`),
  Sr = v(`<a class="video-link svelte-171l7w4"> </a>`),
  Cr = v(
    `<a class="mobile-tool-name svelte-171l7w4" target="_blank" rel="noopener noreferrer"> <span class="ext-icon svelte-171l7w4" aria-hidden="true"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg></span></a>`,
  ),
  wr = v(`<span class="mobile-tool-name mobile-tool-name--no-link svelte-171l7w4"> </span>`),
  Tr = v(`<p class="mobile-tool-desc svelte-171l7w4"> </p>`),
  Er = v(
    `<a class="mobile-video-link svelte-171l7w4"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg> </a>`,
  ),
  Dr = v(
    `<div class="mobile-card svelte-171l7w4"><div class="mobile-card-header svelte-171l7w4"><div class="mobile-card-title-row svelte-171l7w4"><!></div> <span class="mobile-status-badge svelte-171l7w4"> </span></div> <!> <div class="mobile-card-meta svelte-171l7w4"><!> <!> <!></div></div>`,
  ),
  Or = v(
    `<div class="table-container-wrap svelte-171l7w4"><!></div> <div class="mobile-card-list svelte-171l7w4" aria-label="Tools list"><!></div>`,
    1,
  ),
  kr = v(
    `<div class="tools-page container svelte-171l7w4"><!> <header class="page-header svelte-171l7w4"><div class="title-row svelte-171l7w4"><h1 class="page-title svelte-171l7w4">Tools</h1> <!></div> <div class="filters svelte-171l7w4"><div class="search-wrap svelte-171l7w4"><!></div> <div class="filter-group svelte-171l7w4"><label class="filter-label svelte-171l7w4" for="filter-status">Status</label> <div class="select-wrap svelte-171l7w4"><!></div></div> <div class="filter-group svelte-171l7w4"><label class="filter-label svelte-171l7w4" for="filter-type">Type</label> <div class="select-wrap svelte-171l7w4"><!></div></div> <div class="filter-group svelte-171l7w4"><label class="filter-label svelte-171l7w4" for="filter-cat">Category</label> <div class="select-wrap svelte-171l7w4"><!></div></div></div></header> <!></div>`,
  );
function Ar(e, t) {
  a(t, !0);
  let n = w(!1);
  re(() => {
    fe().then(() => {
      H(n, !0);
    });
  });
  let i = W(pe),
    s = W(() => J.url.searchParams.get(`status`) ?? `all`),
    c = W(() => J.url.searchParams.get(`type`) ?? `all`),
    l = W(() => J.url.searchParams.get(`cat`) ?? `all`),
    d = W(() => J.url.searchParams.get(`q`) ?? ``),
    p = W(() => [C(s)]),
    h = W(() => [C(c)]),
    v = W(() => [C(l)]),
    y = [
      { id: `all`, label: `All statuses` },
      { id: `live`, label: `Live only` },
      { id: `redirect`, label: `Redirect` },
      { id: `dead`, label: `Dead` },
    ],
    b = W(() => [
      { id: `all`, label: `All types` },
      ...[
        ...new Set(
          C(i)
            .map((e) => e.type)
            .filter(Boolean)
            .sort(),
        ),
      ].map((e) => ({ id: e, label: e })),
    ]),
    x = W(() => [
      { id: `all`, label: `All categories` },
      ...[
        ...new Set(
          C(i)
            .map((e) => e.category)
            .filter(Boolean)
            .sort(),
        ),
      ].map((e) => ({ id: e, label: e })),
    ]),
    S = W(() => {
      let e = [...C(i)];
      if (
        (C(s) !== `all` && (e = e.filter((e) => e.urlStatus === C(s))),
        C(c) !== `all` && (e = e.filter((e) => e.type === C(c))),
        C(l) !== `all` && (e = e.filter((e) => e.category === C(l))),
        C(d).trim())
      ) {
        let t = C(d).trim().toLowerCase();
        e = e.filter((e) => e.name.toLowerCase().includes(t) || (e.description ?? ``).toLowerCase().includes(t));
      }
      return (
        e.sort((e, t) => {
          let n = e.urlStatus === `live` ? 0 : e.urlStatus === `redirect` ? 1 : 2,
            r = t.urlStatus === `live` ? 0 : t.urlStatus === `redirect` ? 1 : 2;
          if (n !== r) return n - r;
          let i = (e.category ?? ``).localeCompare(t.category ?? ``);
          return i === 0 ? (e.name ?? ``).localeCompare(t.name ?? ``) : i;
        }),
        e
      );
    }),
    T = [`Tool`, `Type`, `Status`, `Verified`, `Source`, `Category`],
    te = W(() =>
      C(S).map((e) => [
        e.name ?? null,
        e.type ?? null,
        e.urlStatus ?? null,
        e.verification ?? null,
        e.videoTitle || e.videoId || null,
        e.category ?? null,
      ]),
    );
  function D(e, t) {
    let n = new URLSearchParams(J.url.searchParams.toString());
    t === `all` || t === `` ? n.delete(e) : n.set(e, t), de(`/tools?${n.toString()}`, { replace: !0, reset: !1 });
  }
  function ne(e) {
    D(`q`, e);
  }
  function O(e) {
    switch (e) {
      case `live`:
        return `var(--ok)`;
      case `redirect`:
        return `var(--warn)`;
      case `dead`:
        return `var(--bad)`;
      default:
        return `var(--neutral)`;
    }
  }
  function k(e) {
    switch (e) {
      case `live`:
        return `var(--ok-bg)`;
      case `redirect`:
        return `var(--warn-bg)`;
      case `dead`:
        return `var(--bad-bg)`;
      default:
        return `var(--neutral-bg)`;
    }
  }
  function A(e) {
    switch (e) {
      case `live`:
        return `Live`;
      case `redirect`:
        return `Redirect`;
      case `dead`:
        return `Dead`;
      default:
        return e || `Unknown`;
    }
  }
  let M = [{ label: `Home`, href: `/` }, { label: `Tools` }];
  var F = kr();
  U(`171l7w4`, (e) => {
    oe(() => {
      m.title = `Tools — Dopamine`;
    });
  });
  var L = E(F);
  we(L, {
    get items() {
      return M;
    },
  });
  var ae = z(L, 2),
    R = E(ae),
    se = z(E(R), 2),
    ce = (e) => {
      var t = hr(),
        n = E(t),
        r = z(n),
        a = (e) => {
          var t = mr(),
            n = I(t);
          P(() => q(n, `of ${C(i).length ?? ``}`)), o(e, t);
        };
      u(r, (e) => {
        C(S).length !== C(i).length && e(a);
      });
      var s = z(r);
      j(t),
        P(() => {
          q(n, `${C(S).length ?? ``} `), q(s, ` ${C(S).length === 1 ? `tool` : `tools`}`);
        }),
        o(e, t);
    };
  u(se, (e) => {
    C(n) && e(ce);
  }),
    j(R);
  var B = z(R, 2),
    le = E(B),
    G = E(le);
  ke(G, {
    get value() {
      return C(d);
    },
    placeholder: `Search tools…`,
    oninput: (e) => ne(e),
    classes: `tools-search-input`,
  }),
    j(le);
  var K = z(le, 2),
    ue = z(E(K), 2),
    Y = E(ue);
  Ne(Y, {
    get items() {
      return y;
    },
    get value() {
      return C(p);
    },
    onchange: (e) => D(`status`, e[0] ?? `all`),
    placeholder: `All statuses`,
  }),
    j(ue),
    j(K);
  var me = z(K, 2),
    _e = z(E(me), 2),
    ve = E(_e);
  Ne(ve, {
    get items() {
      return C(b);
    },
    get value() {
      return C(h);
    },
    onchange: (e) => D(`type`, e[0] ?? `all`),
    placeholder: `All types`,
    searchable: !0,
  }),
    j(_e),
    j(me);
  var ye = z(me, 2),
    be = z(E(ye), 2),
    xe = E(be);
  Ne(xe, {
    get items() {
      return C(x);
    },
    get value() {
      return C(v);
    },
    onchange: (e) => D(`cat`, e[0] ?? `all`),
    placeholder: `All categories`,
    searchable: !0,
  }),
    j(be),
    j(ye),
    j(B),
    j(ae);
  var Te = z(ae, 2),
    Ee = (e) => {
      Ce(e, {});
    },
    De = (e) => {
      var t = Or(),
        n = V(t);
      pr(E(n), {
        get tableHeaders() {
          return T;
        },
        get tableData() {
          return C(te);
        },
        sortable: !1,
        stickyHeader: !0,
        isTableScrollable: !0,
        classes: `tools-table-override`,
        cell: (e, t = r, n = r, i = r) => {
          let a = W(() => C(S)[n()]);
          var s = _(),
            c = V(s),
            l = (e) => {
              var t = yr(),
                n = E(t),
                r = (e) => {
                  var t = gr(),
                    n = E(t);
                  f(),
                    j(t),
                    P(() => {
                      N(t, `href`, C(a).url), N(t, `title`, C(a).url), q(n, `${C(a).name ?? ``} `);
                    }),
                    o(e, t);
                },
                i = (e) => {
                  var t = _r(),
                    n = I(t, !0);
                  P(() => q(n, C(a)?.name)), o(e, t);
                };
              u(n, (e) => {
                C(a)?.url ? e(r) : e(i, -1);
              });
              var s = z(n, 2),
                c = (e) => {
                  var t = vr(),
                    n = I(t, !0);
                  P(() => q(n, C(a).description)), o(e, t);
                };
              u(s, (e) => {
                C(a)?.description && e(c);
              }),
                j(t),
                o(e, t);
            },
            d = (e) => {
              var t = _(),
                n = V(t),
                r = (e) => {
                  he(e, {
                    get text() {
                      return C(a).type;
                    },
                  });
                },
                i = (e) => {
                  var t = br();
                  o(e, t);
                };
              u(n, (e) => {
                C(a)?.type ? e(r) : e(i, -1);
              }),
                o(e, t);
            },
            p = (e) => {
              var t = xr(),
                n = E(t);
              {
                let e = W(() => A(C(a)?.urlStatus ?? ``));
                he(n, {
                  get text() {
                    return C(e);
                  },
                });
              }
              j(t),
                P(
                  (e, n, r, i) =>
                    ee(
                      t,
                      `--pill-background:${e ?? ``};--pill-color:${n ?? ``};--pill-hover-background:${r ?? ``};--pill-hover-color:${i ?? ``}`,
                    ),
                  [
                    () => k(C(a)?.urlStatus ?? ``),
                    () => O(C(a)?.urlStatus ?? ``),
                    () => k(C(a)?.urlStatus ?? ``),
                    () => O(C(a)?.urlStatus ?? ``),
                  ],
                ),
                o(e, t);
            },
            m = (e) => {
              var t = _(),
                n = V(t),
                r = (e) => {
                  Se(e, {
                    get score() {
                      return C(a).verification;
                    },
                  });
                },
                i = (e) => {
                  var t = br();
                  o(e, t);
                };
              u(n, (e) => {
                C(a)?.verification ? e(r) : e(i, -1);
              }),
                o(e, t);
            },
            h = (e) => {
              var t = _(),
                n = V(t),
                r = (e) => {
                  var t = Sr(),
                    n = I(t, !0);
                  P(
                    (e) => {
                      N(t, `href`, e), q(n, C(a).videoTitle || C(a).videoId);
                    },
                    [() => `/video/${encodeURIComponent(C(a).videoId)}`],
                  ),
                    o(e, t);
                },
                i = (e) => {
                  var t = br();
                  o(e, t);
                };
              u(n, (e) => {
                C(a)?.videoId ? e(r) : e(i, -1);
              }),
                o(e, t);
            },
            g = (e) => {
              var t = _(),
                n = V(t),
                r = (e) => {
                  ge(e, {
                    get cat() {
                      return C(a).category;
                    },
                  });
                },
                i = (e) => {
                  var t = br();
                  o(e, t);
                };
              u(n, (e) => {
                C(a)?.category ? e(r) : e(i, -1);
              }),
                o(e, t);
            };
          u(c, (e) => {
            i() === 0
              ? e(l)
              : i() === 1
                ? e(d, 1)
                : i() === 2
                  ? e(p, 2)
                  : i() === 3
                    ? e(m, 3)
                    : i() === 4
                      ? e(h, 4)
                      : i() === 5 && e(g, 5);
          }),
            o(e, s);
        },
        empty: (e) => {
          {
            let t = W(() => (C(i).length === 0 ? `No tools found` : `No tools match your filters`)),
              n = W(() =>
                C(i).length === 0
                  ? `Tools will appear here once the data loads.`
                  : `Try adjusting your search or filter criteria.`,
              );
            X(e, {
              get title() {
                return C(t);
              },
              get description() {
                return C(n);
              },
            });
          }
        },
        $$slots: { cell: !0, empty: !0 },
      }),
        j(n);
      var a = z(n, 2),
        s = E(a),
        c = (e) => {
          {
            let t = W(() => (C(i).length === 0 ? `No tools found` : `No tools match your filters`)),
              n = W(() =>
                C(i).length === 0
                  ? `Tools will appear here once the data loads.`
                  : `Try adjusting your search or filter criteria.`,
              );
            X(e, {
              get title() {
                return C(t);
              },
              get description() {
                return C(n);
              },
            });
          }
        },
        l = (e) => {
          var t = _(),
            n = V(t);
          ie(
            n,
            17,
            () => C(S),
            (e) => e.name + e.videoId,
            (e, t) => {
              var n = Dr(),
                r = E(n),
                i = E(r),
                a = E(i),
                s = (e) => {
                  var n = Cr(),
                    r = E(n);
                  f(),
                    j(n),
                    P(() => {
                      N(n, `href`, C(t).url), q(r, `${C(t).name ?? ``} `);
                    }),
                    o(e, n);
                },
                c = (e) => {
                  var n = wr(),
                    r = I(n, !0);
                  P(() => q(r, C(t).name)), o(e, n);
                };
              u(a, (e) => {
                C(t).url ? e(s) : e(c, -1);
              }),
                j(i);
              var l = z(i, 2),
                d = I(l, !0);
              j(r);
              var p = z(r, 2),
                m = (e) => {
                  var n = Tr(),
                    r = I(n, !0);
                  P(() => q(r, C(t).description)), o(e, n);
                };
              u(p, (e) => {
                C(t).description && e(m);
              });
              var h = z(p, 2),
                g = E(h),
                _ = (e) => {
                  he(e, {
                    get text() {
                      return C(t).type;
                    },
                  });
                };
              u(g, (e) => {
                C(t).type && e(_);
              });
              var v = z(g, 2),
                y = (e) => {
                  ge(e, {
                    get cat() {
                      return C(t).category;
                    },
                  });
                };
              u(v, (e) => {
                C(t).category && e(y);
              });
              var b = z(v, 2),
                x = (e) => {
                  var n = Er(),
                    r = z(E(n));
                  j(n),
                    P(
                      (e) => {
                        N(n, `href`, e), q(r, ` ${(C(t).videoTitle || `Source video`) ?? ``}`);
                      },
                      [() => `/video/${encodeURIComponent(C(t).videoId)}`],
                    ),
                    o(e, n);
                };
              u(b, (e) => {
                C(t).videoId && e(x);
              }),
                j(h),
                j(n),
                P(
                  (e, t, n, r) => {
                    ee(
                      l,
                      `color:${e ?? ``};background:${t ?? ``};border-color:color-mix(in srgb,${n ?? ``} 30%,transparent)`,
                    ),
                      q(d, r);
                  },
                  [() => O(C(t).urlStatus), () => k(C(t).urlStatus), () => O(C(t).urlStatus), () => A(C(t).urlStatus)],
                ),
                o(e, n);
            },
          ),
            o(e, t);
        };
      u(s, (e) => {
        C(S).length === 0 ? e(c) : e(l, -1);
      }),
        j(a),
        o(e, t);
    };
  u(Te, (e) => {
    C(n) ? e(De, -1) : e(Ee);
  }),
    j(F),
    o(e, F),
    g();
}
export { Ar as component };
