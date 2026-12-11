import {
  A as e,
  At as t,
  C as n,
  D as r,
  Dt as i,
  E as a,
  Et as o,
  H as s,
  I as c,
  J as l,
  K as u,
  N as d,
  O as f,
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
  b as w,
  bt as T,
  ct as E,
  et as D,
  f as O,
  g as k,
  gt as ee,
  h as te,
  ht as ne,
  it as A,
  j,
  k as re,
  kt as ie,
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
} from "../chunks/BKwz_nvs.js";
import "../chunks/rK8GScyv.js";
import { t as de } from "../chunks/DRB6VaTA.js";
import { t as J } from "../chunks/B7cbjud-.js";
import { d as fe, i as pe } from "../chunks/Cp8cBDAh.js";
import { a as Y, i as me, r as he, t as ge } from "../chunks/DaeDngYe.js";
import { a as _e, c as ve, i as ye, n as be, r as xe, t as Se } from "../chunks/Bl0eYjtW.js";
import { t as Ce } from "../chunks/BfrR8zlL.js";
import { t as we } from "../chunks/D-hO4Nhs.js";
import { t as Te } from "../chunks/D3SttYcm.js";
import { i as X, n as Ee, r as De, t as Oe } from "../chunks/DpFiT07t.js";
import { i as ke, n as Ae, r as je, t as Me } from "../chunks/BZfgowTY.js";
import { n as Ne, r as Pe, t as Fe } from "../chunks/-mHhEAjd.js";
import { t as Ie } from "../chunks/DXbjHKCT.js";
function Le(e) {
  let t = e - 1;
  return t * t * t + 1;
}
var Re =
    typeof window < `u` && typeof window.matchMedia == `function`
      ? window.matchMedia(`(prefers-reduced-motion: reduce)`)
      : null,
  ze = T(A(Re?.matches ?? !1));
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
function Xe(e, n) {
  let r = u();
  o(n, !0);
  let i = B(n, `checked`, 15, !1),
    a = B(n, `text`, 3, ``),
    c = B(n, `disabled`, 3, !1),
    l = B(n, `required`, 3, !1),
    f = B(n, `invalid`, 3, !1),
    p = W(() => De(r, { error: n.errorMessage, info: n.infoMessage, invalid: f() })),
    m = E(() => i()),
    h = T(null);
  ne(() => {
    let e = C(h);
    if (e !== null)
      return Ee(
        e,
        () => i(),
        (t) => {
          i() === t && i(e.checked);
        },
      );
  });
  let _ = W(() => n.id?.trim() || `toggle-${r}`),
    v = (e) => {
      e.target instanceof HTMLInputElement && typeof e.target.checked == `boolean` && i(e.target.checked),
        n.onclick?.(i());
    };
  var y = Ye(),
    x = V(y);
  let w;
  var O = D(x),
    ee = I(O, !0),
    A = z(O, 2),
    j = D(A);
  S(
    j,
    (e) => H(h, e),
    () => C(h),
  ),
    ie(2),
    t(A),
    t(x);
  var re = z(x, 2),
    M = (e) => {
      {
        let t = W(() => (typeof n.testId == `string` ? `${n.testId}-error-message` : null));
        X(e, {
          get id() {
            return C(p).errorId;
          },
          get text() {
            return n.errorMessage;
          },
          get testId() {
            return C(t);
          },
          alert: !0,
        });
      }
    };
  d(re, (e) => {
    C(p).showsError && e(M);
  });
  var F = z(re, 2),
    L = (e) => {
      {
        let t = W(() => (typeof n.testId == `string` ? `${n.testId}-info-message` : null));
        X(e, {
          get id() {
            return C(p).infoId;
          },
          get text() {
            return n.infoMessage;
          },
          get testId() {
            return C(t);
          },
        });
      }
    };
  d(F, (e) => {
    C(p).showsInfo && e(L);
  }),
    P(
      (e, t) => {
        (w = G(x, 1, `container ${n.classes ?? `` ?? ``}`, `svelte-mxa3kc`, w, { disabled: c() })),
          N(x, `aria-disabled`, c()),
          N(x, `data-pw`, n.testId),
          N(x, `testid`, n.testId),
          N(O, `for`, C(_)),
          N(O, `hidden`, a().length === 0),
          q(ee, a()),
          N(j, `id`, C(_)),
          N(j, `role`, n.inputRole === `switch` ? `switch` : n.inputRole === `checkbox` ? `checkbox` : null),
          N(j, `aria-describedby`, C(p).describedBy),
          N(j, `aria-invalid`, C(p).ariaInvalid),
          te(j, i()),
          (j.defaultChecked = m),
          (j.disabled = c()),
          k(j, n.value ?? null),
          (j.required = l()),
          N(j, `name`, typeof n.name == `string` ? n.name : null),
          N(j, `form`, typeof n.form == `string` ? n.form : null),
          N(j, `data-state`, i() ? `checked` : `unchecked`),
          N(j, `data-disabled`, c() ? `` : null),
          N(j, `aria-label`, e),
          N(j, `aria-labelledby`, t);
      },
      [() => n.ariaLabel?.trim() || null, () => n.ariaLabelledby?.trim() || null],
    ),
    b(`click`, j, v),
    s(e, y),
    g();
}
l([`click`]);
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
function tt(e, n) {
  let r = u();
  o(n, !0);
  let i = B(n, `text`, 3, ``),
    a = B(n, `checked`, 15, !1),
    l = B(n, `disabled`, 3, !1),
    p = B(n, `indeterminate`, 15, !1),
    m = B(n, `controlled`, 3, !1),
    h = B(n, `required`, 3, !1),
    v = B(n, `invalid`, 3, !1),
    x = W(() => De(r, { error: n.errorMessage, info: n.infoMessage, invalid: v() })),
    w = W(() => !p() && a()),
    E = W(() => (p() ? `indeterminate` : a() ? `checked` : `unchecked`)),
    ne = T(null),
    A = T(null),
    j = W(() =>
      i().length > 0 ? i() : typeof n.ariaLabel == `string` && n.ariaLabel.trim() !== `` ? n.ariaLabel : null,
    );
  function re() {
    l() ||
      (m()
        ? n.onclick?.(!a())
        : (ee(() => {
            a(!a()), p() && p(!1);
          }),
          n.onclick?.(a()),
          C(A)?.dispatchEvent(new Event(`input`, { bubbles: !0, composed: !0 })),
          C(A)?.dispatchEvent(new Event(`change`, { bubbles: !0, composed: !0 }))));
  }
  function ie(e) {
    e.preventDefault(), C(ne)?.focus();
  }
  function M(e) {
    (e.key === ` ` || e.key === `Enter`) && (e.preventDefault(), re());
  }
  var F = et(),
    L = V(F);
  let oe;
  var R = D(L);
  ae(R),
    N(R, `tabindex`, -1),
    S(
      R,
      (e) => H(A, e),
      () => C(A),
    );
  var se = z(R, 2);
  O(
    se,
    () => ({
      class: `box`,
      role: `checkbox`,
      "aria-describedby": C(x).describedBy,
      "aria-invalid": C(x).ariaInvalid,
      "data-state": C(E),
      "data-disabled": l() ? `` : null,
      "aria-required": h() ? `true` : null,
      tabindex: l() ? -1 : 0,
      "aria-checked": p() ? `mixed` : a(),
      "aria-disabled": l(),
      "aria-controls": n.ariaControls ?? null,
      "aria-label": C(j),
      onkeydown: M,
      "data-pw": typeof n.testId == `string` ? `${n.testId}-box` : null,
      testID: typeof n.testId == `string` ? `${n.testId}-box` : null,
      ...n.attributes,
      [le]: { checked: a(), indeterminate: p() },
    }),
    void 0,
    void 0,
    void 0,
    `svelte-5k8lqa`,
  );
  var ce = D(se),
    U = (e) => {
      var r = _(),
        i = V(r),
        a = (e) => {
          var t = _(),
            r = V(t);
          c(r, () => n.checkedIcon), s(e, t);
        },
        o = (e) => {
          var n = Qe();
          f(n, () => Ae, !0), t(n), s(e, n);
        };
      d(i, (e) => {
        typeof n.checkedIcon == `function` ? e(a) : e(o, -1);
      }),
        s(e, r);
    };
  d(ce, (e) => {
    a() && !p() && e(U);
  });
  var K = z(ce, 2),
    ue = (e) => {
      var r = _(),
        i = V(r),
        a = (e) => {
          var t = _(),
            r = V(t);
          c(r, () => n.indeterminateIcon), s(e, t);
        },
        o = (e) => {
          var n = $e();
          f(n, () => Ze, !0), t(n), s(e, n);
        };
      d(i, (e) => {
        typeof n.indeterminateIcon == `function` ? e(a) : e(o, -1);
      }),
        s(e, r);
    };
  d(K, (e) => {
    p() && e(ue);
  }),
    t(se),
    S(
      se,
      (e) => H(ne, e),
      () => C(ne),
    );
  var de = z(se, 2),
    J = I(de, !0);
  t(L);
  var fe = z(L, 2),
    pe = (e) => {
      {
        let t = W(() => (typeof n.testId == `string` ? `${n.testId}-error-message` : null));
        X(e, {
          get id() {
            return C(x).errorId;
          },
          get text() {
            return n.errorMessage;
          },
          get testId() {
            return C(t);
          },
          alert: !0,
        });
      }
    };
  d(fe, (e) => {
    C(x).showsError && e(pe);
  });
  var Y = z(fe, 2),
    me = (e) => {
      {
        let t = W(() => (typeof n.testId == `string` ? `${n.testId}-info-message` : null));
        X(e, {
          get id() {
            return C(x).infoId;
          },
          get text() {
            return n.infoMessage;
          },
          get testId() {
            return C(t);
          },
        });
      }
    };
  d(Y, (e) => {
    C(x).showsInfo && e(me);
  }),
    P(() => {
      (oe = G(L, 1, `container ${n.classes ?? `` ?? ``}`, `svelte-5k8lqa`, oe, { disabled: l() })),
        N(L, `data-pw`, n.testId),
        N(L, `testid`, n.testId),
        te(R, C(w)),
        (R.indeterminate = p()),
        (R.disabled = l()),
        k(R, n.value ?? null),
        (R.required = h()),
        N(R, `name`, typeof n.name == `string` ? n.name : null),
        N(R, `form`, typeof n.form == `string` ? n.form : null),
        N(R, `data-pw`, typeof n.testId == `string` ? `${n.testId}-native-input` : null),
        N(R, `testid`, typeof n.testId == `string` ? `${n.testId}-native-input` : null),
        N(de, `hidden`, i().length === 0),
        q(J, i());
    }),
    b(`click`, L, (e) => {
      e.preventDefault(), re();
    }),
    y(`invalid`, R, ie),
    b(`click`, R, (e) => e.stopPropagation()),
    s(e, F),
    g();
}
l([`click`]);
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
    return (typeof t.max == `number` && (r.max = t.max), r);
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
      return (n !== null && (e.iconUrl = n), r !== null && (e.ariaLabel = r), e);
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
    return (n !== null && (i.primaryButton = n), r !== null && (i.menuItems = r), i);
  },
  mt = (e) => {
    let t = Z(e);
    if (t === null) return null;
    let n = ft(t.items ?? null);
    if (n === null || n.length === 0) return null;
    let r = { items: n };
    return (typeof t.ariaLabel == `string` && (r.ariaLabel = t.ariaLabel), r);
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
function xt(n, r) {
  o(r, !0);
  var i = bt();
  re(
    i,
    21,
    () => r.icons,
    e,
    (e, n, i) => {
      var a = yt();
      let o;
      var c = D(a),
        l = (e) => {
          var t = _t();
          P(() => N(t, `src`, C(n).content)), s(e, t);
        },
        u = (e) => {
          var r = vt(),
            i = D(r),
            a = I(i, !0);
          t(r), P(() => q(a, C(n).content)), s(e, r);
        };
      d(c, (e) => {
        C(n).type === `image` ? e(l) : e(u, -1);
      }),
        t(a),
        P(() => (o = w(a, ``, o, { "z-index": r.icons.length - i }))),
        s(e, a);
    },
  ),
    t(i),
    P(() => {
      G(i, 1, `stack-container ${r.classes ?? `` ?? ``}`, `svelte-gnddmy`),
        N(i, `data-pw`, typeof r.testId == `string` ? r.testId : null),
        N(i, `testid`, typeof r.testId == `string` ? r.testId : null);
    }),
    s(n, i),
    g();
}
var St = [`forEach`, `isDisjointFrom`, `isSubsetOf`, `isSupersetOf`],
  Ct = [`difference`, `intersection`, `symmetricDifference`, `union`],
  wt = !1,
  Tt = class e extends Set {
    #e = new Map();
    #t = T(0);
    #n = T(0);
    #r = M || -1;
    constructor(e) {
      if ((super(), e)) {
        for (var t of e) super.add(t);
        this.#n.v = super.size;
      }
      wt || this.#a();
    }
    #i(e) {
      return M === this.#r ? T(e) : ue(e);
    }
    #a() {
      wt = !0;
      var t = e.prototype,
        n = Set.prototype;
      for (let e of St)
        t[e] = function (...t) {
          return (C(this.#t), n[e].apply(this, t));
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
        if (!t) return (C(this.#t), !1);
        (r = this.#i(!0)), n.set(e, r);
      }
      return (C(r), t);
    }
    add(e) {
      return (x(this.#t), super.has(e) || (super.add(e), h(this.#n, super.size), K(this.#t)), this);
    }
    delete(e) {
      var t = this.#e,
        n = t.get(e);
      x(this.#t);
      var r = super.delete(e);
      return (n !== void 0 && (t.delete(e), h(n, !1)), r && (h(this.#n, super.size), K(this.#t)), r);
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
      return (C(this.#t), super.values());
    }
    entries() {
      return (C(this.#t), super.entries());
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
    #t = T(0);
    #n = T(0);
    #r = M || -1;
    constructor(e) {
      if ((super(), e)) {
        for (var [t, n] of e) super.set(t, n);
        this.#n.v = super.size;
      }
    }
    #i(e) {
      return M === this.#r ? T(e) : ue(e);
    }
    has(e) {
      var t = this.#e,
        n = t.get(e);
      if (n === void 0) {
        if (super.has(e)) (n = this.#i(0)), t.set(e, n);
        else return (C(this.#t), !1);
      }
      return (C(n), !0);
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
      return (C(n), super.get(e));
    }
    getOrInsert(e, t) {
      return (super.has(e) || this.set(e, t), this.get(e));
    }
    getOrInsertComputed(e, t) {
      return (super.has(e) || (x(this.#t), this.set(e, t(e))), this.get(e));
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
      return (n !== void 0 && (t.delete(e), h(n, -1)), r && (h(this.#n, super.size), K(this.#t)), r);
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
      return (C(this.#t), super.keys());
    }
    values() {
      return (this.#a(), super.values());
    }
    entries() {
      return (this.#a(), super.entries());
    }
    [Symbol.iterator]() {
      return this.entries();
    }
    get size() {
      return (C(this.#n), super.size);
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
function Ft(e, r) {
  o(r, !0);
  let i = B(r, `open`, 15, !1),
    l = B(r, `interactiveTrigger`, 3, !1),
    u = B(r, `selectedValue`, 3, null),
    f = B(r, `role`, 3, `menu`),
    m = B(r, `placement`, 3, `bottom-left`),
    h = B(r, `usePortal`, 3, !1),
    v = W(() => (f() === `listbox` ? `option` : `menuitem`)),
    x = T(null),
    E = T(null),
    O = T(null),
    k = T(0),
    ee = T(0),
    te = T(0),
    A = T(-1),
    j = T(``),
    ie = T(null),
    M = T(`bottom-left`),
    F = T(!1);
  function ae() {
    if (C(x) === null || C(E) === null) return `bottom-left`;
    let e = C(x).getBoundingClientRect(),
      t = C(E).getBoundingClientRect(),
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
  ne(() => {
    if (h() && i() && typeof window < `u`)
      return _e(() => {
        H(te, C(te) + 1);
      });
  });
  let se = (e) => {
      if (h()) return (ye(e, !0).appendChild(e), { destroy: () => e.remove() });
    },
    le = W(() => {
      if (!h() || !i() || C(x) === null) return ``;
      C(te);
      let e = C(x).getBoundingClientRect(),
        t =
          typeof window > `u`
            ? { width: 1 / 0, height: 1 / 0 }
            : { width: window.innerWidth, height: window.innerHeight },
        { left: n, top: r } = Dt({
          container: { left: e.left, right: e.right, top: e.top, bottom: e.bottom },
          dropdown: { width: C(k), height: C(ee) },
          placement: C(M),
          gap: 4,
          viewport: t,
        }),
        a = xe(ye(C(x), !0), n, r),
        o = a.transform === `` ? `` : `transform-origin:0 0;transform:${a.transform};`;
      return `position:fixed;left:${a.left}px;top:${a.top}px;right:auto;bottom:auto;margin:0;${o}z-index:var(--menu-z-index,1000);`;
    }),
    U = W(() => r.items.filter((e) => e.separator !== !0 && e.disabled !== !0)),
    K = W(() => new Et(C(U).map((e, t) => [e, t])));
  function ue() {
    i() ? J() : de();
  }
  function de(e = null) {
    i(!0), m() === `auto` ? (H(M, `bottom-left`), H(F, !0)) : (H(M, m()), H(F, !1));
    let t = u() == null ? null : (r.items.find((e) => e.value === u() && e.disabled !== !0) ?? null),
      n = e ?? (t === null ? 0 : me(t));
    H(A, n, !0),
      r.onopen?.(),
      ce().then(() => {
        m() === `auto` && (H(M, ae(), !0), H(F, !1)), Y(n);
      });
  }
  function J() {
    i() && (i(!1), H(A, -1), H(j, ``), r.onclose?.(), fe());
  }
  function fe() {
    if (C(O) !== null) {
      if (l()) {
        let e = ve(C(O));
        if (e !== null) {
          e.focus({ preventScroll: !0 });
          return;
        }
      }
      C(O).focus({ preventScroll: !0 });
    }
  }
  function pe(e) {
    i() && e.disabled !== !0 && (r.onselect?.(e), J());
  }
  function Y(e) {
    if (C(E) === null) return;
    let t = C(E).querySelectorAll(`[role="${C(v)}"]:not([aria-disabled="true"])`),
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
        e.preventDefault(), H(A, Ne(C(U).length, C(A), 1, !0), !0), Y(C(A));
        break;
      case `ArrowUp`:
        e.preventDefault(), H(A, Ne(C(U).length, Math.max(0, C(A)), -1, !0), !0), Y(C(A));
        break;
      case `Home`:
        e.preventDefault(), H(A, 0), Y(C(A));
        break;
      case `End`:
        e.preventDefault(), H(A, C(U).length - 1), Y(C(A));
        break;
      case `Enter`:
      case ` `: {
        e.preventDefault();
        let t = C(U).at(C(A));
        C(A) >= 0 && t !== void 0 && pe(t);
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
    C(ie) !== null && clearTimeout(C(ie)),
      H(j, C(j) + e.toLowerCase()),
      H(
        ie,
        setTimeout(() => {
          H(j, ``);
        }, 500),
        !0,
      );
    let t = C(U).findIndex((e) => e.label.toLowerCase().startsWith(C(j)));
    t >= 0 && (H(A, t, !0), Y(C(A)));
  }
  function Ce(e) {
    je(C(E), e) || J();
  }
  function we(e) {
    return { destroy: ke({ element: () => C(x), onEscape: J, onOutside: Ce }) };
  }
  p(() => {
    C(ie) !== null && clearTimeout(C(ie));
  });
  var X = Pt(),
    Ee = D(X),
    De = (e) => {
      var n = Ot(),
        a = D(n),
        o = (e) => {
          var t = _(),
            n = V(t);
          c(
            n,
            () => r.trigger,
            () => ({ onclick: ue, onkeydown: ge, ariaHaspopup: `menu`, ariaExpanded: i() }),
          ),
            s(e, t);
        };
      d(a, (e) => {
        typeof r.trigger == `function` && e(o);
      }),
        t(n),
        S(
          n,
          (e) => H(O, e),
          () => C(O),
        ),
        s(e, n);
    },
    Oe = (e) => {
      var n = kt(),
        a = D(n),
        o = (e) => {
          var t = _(),
            n = V(t);
          c(
            n,
            () => r.trigger,
            () => ({ onclick: ue, onkeydown: he, ariaHaspopup: `menu`, ariaExpanded: i() }),
          ),
            s(e, t);
        };
      d(a, (e) => {
        typeof r.trigger == `function` && e(o);
      }),
        t(n),
        S(
          n,
          (e) => H(O, e),
          () => C(O),
        ),
        P(() => {
          N(n, `aria-expanded`, i()), N(n, `aria-label`, r.triggerAriaLabel ?? null);
        }),
        b(`click`, n, ue),
        b(`keydown`, n, he),
        s(e, n);
    };
  d(Ee, (e) => {
    l() ? e(De) : e(Oe, -1);
  });
  var Ae = z(Ee, 2),
    Me = (e) => {
      var o = Nt();
      let c;
      re(
        o,
        21,
        () => r.items,
        (e) => e.value,
        (e, n) => {
          var i = _(),
            a = V(i),
            o = (e) => {
              var t = At();
              s(e, t);
            },
            c = (e) => {
              var i = Mt();
              let a;
              var o = D(i),
                c = (e) => {
                  var i = jt(),
                    a = D(i);
                  Te(a, {
                    inlineSvg: !0,
                    get src() {
                      return C(n).icon;
                    },
                    alt: ``,
                    fallback: ``,
                    get transformSvg() {
                      return r.transformSvg;
                    },
                  }),
                    t(i),
                    s(e, i);
                };
              d(o, (e) => {
                typeof C(n).icon == `string` && e(c);
              });
              var l = z(o, 2),
                p = I(l, !0);
              t(i),
                P(
                  (e) => {
                    (a = G(i, 1, `menu-item svelte-1pcyhu2`, null, a, {
                      "menu-item-danger": C(n).danger === !0,
                      "menu-item-disabled": C(n).disabled === !0,
                      "menu-item-selected": u() != null && C(n).value === u(),
                    })),
                      N(i, `role`, C(v)),
                      N(i, `id`, C(n).id),
                      N(i, `tabindex`, C(n).disabled === !0 || f() === `listbox` ? -1 : 0),
                      N(i, `aria-disabled`, C(n).disabled === !0 ? `true` : null),
                      N(i, `aria-selected`, e),
                      N(i, `data-pw`, typeof r.testId == `string` ? `${r.testId}-item-${C(n).value}` : null),
                      N(i, `testid`, typeof r.testId == `string` ? `${r.testId}-item-${C(n).value}` : null),
                      q(p, C(n).label);
                  },
                  [() => (f() === `listbox` ? (u() == null ? C(A) === me(C(n)) || null : C(n).value === u()) : null)],
                ),
                b(`click`, i, () => pe(C(n))),
                y(`focus`, i, () => {
                  C(n).disabled !== !0 && H(A, me(C(n)), !0);
                }),
                s(e, i);
            };
          d(a, (e) => {
            C(n).separator === !0 ? e(o) : e(c, -1);
          }),
            s(e, i);
        },
      ),
        t(o),
        S(
          o,
          (e) => H(E, e),
          () => C(E),
        ),
        oe(() => L(o, `clientWidth`, (e) => H(k, e))),
        oe(() => L(o, `clientHeight`, (e) => H(ee, e))),
        n(o, (e) => se?.(e)),
        n(o, (e) => we?.(e)),
        P(() => {
          (c = G(o, 1, `menu-dropdown menu-dropdown-${(m() === `auto` ? C(M) : m()) ?? ``}`, `svelte-1pcyhu2`, c, {
            "menu-dropdown-measuring": C(F),
          })),
            N(o, `role`, f()),
            N(o, `id`, r.id),
            N(o, `aria-label`, r.ariaLabel),
            (o.inert = !i()),
            w(o, C(le));
        }),
        b(`keydown`, o, be),
        a(
          1,
          o,
          () => Je,
          () => R,
        ),
        a(
          2,
          o,
          () => Je,
          () => R,
        ),
        s(e, o);
    };
  d(Ae, (e) => {
    i() && e(Me);
  }),
    t(X),
    S(
      X,
      (e) => H(x, e),
      () => C(x),
    ),
    P(() => {
      G(X, 1, `menu-container ${r.classes ?? `` ?? ``}`, `svelte-1pcyhu2`),
        N(X, `data-pw`, typeof r.testId == `string` ? r.testId : null),
        N(X, `testid`, typeof r.testId == `string` ? r.testId : null);
    }),
    s(e, X),
    g();
}
l([`click`, `keydown`]);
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
function mn(e, n) {
  o(n, !0);
  let r = B(n, `usePortal`, 3, !1),
    a = W(() => n.ariaLabel?.trim() || `${n.column.label || n.column.id} for row ${n.originalIndex + 1}`),
    c = W(() =>
      n.column.align === `right` ? `builtin-align-end` : n.column.align === `center` ? `builtin-align-center` : ``,
    ),
    l = {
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
    u = (e, t) => {
      if (!n.column.testId) return;
      let r = n.column.testIdSuffixes?.[e] ?? l[e];
      return typeof t == `number` ? `${n.column.testId}-${r}-${t}` : `${n.column.testId}-${r}`;
    },
    m = T(!1),
    h = null;
  p(() => {
    h && clearTimeout(h);
  });
  let v = (e) => {
      e.stopPropagation();
    },
    y = (e) => {
      e.stopPropagation();
    },
    x = async (e) => {
      if (typeof navigator < `u` && navigator.clipboard)
        try {
          await navigator.clipboard.writeText(e),
            H(m, !0),
            h && clearTimeout(h),
            (h = setTimeout(() => {
              H(m, !1);
            }, 2e3));
        } catch {
          H(m, !1);
        }
    };
  var S = _(),
    w = V(S),
    E = (e) => {
      let t = W(() => rt(n.value));
      var r = _(),
        i = V(r),
        a = (e) => {
          {
            let n = W(() => C(t).classes ?? ``),
              r = W(() => C(t).dismissible ?? !1);
            he(e, {
              get text() {
                return C(t).text;
              },
              get classes() {
                return C(n);
              },
              get dismissible() {
                return C(r);
              },
              get testId() {
                return C(t).testId;
              },
            });
          }
        },
        o = (e) => {
          var t = R();
          P((e) => q(t, e), [() => Q(n.value)]), s(e, t);
        };
      d(i, (e) => {
        C(t) ? e(a) : e(o, -1);
      }),
        s(e, r);
    },
    O = (e) => {
      let r = W(() => Z(n.value) ?? {}),
        i = W(() => rt(C(r).tag ?? null));
      var a = zt(),
        o = D(a),
        l = I(o, !0),
        u = z(o, 2),
        f = (e) => {
          {
            let t = W(() => C(i).classes ?? ``),
              n = W(() => C(i).dismissible ?? !1);
            he(e, {
              get text() {
                return C(i).text;
              },
              get classes() {
                return C(t);
              },
              get dismissible() {
                return C(n);
              },
              get testId() {
                return C(i).testId;
              },
            });
          }
        };
      d(u, (e) => {
        C(i) && e(f);
      }),
        t(a),
        P(
          (e) => {
            G(a, 1, `builtin-text-tag ${C(c) ?? ``}`, `svelte-m2b9xl`), q(l, e);
          },
          [() => (typeof C(r).text == `string` ? C(r).text : Q(n.value))],
        ),
        s(e, a);
    },
    k = (e) => {
      let r = W(() => Z(n.value) ?? {});
      var i = Bt(),
        a = D(i),
        o = I(a, !0),
        l = z(a, 2),
        u = I(l, !0);
      t(i),
        P(() => {
          G(i, 1, `builtin-two-line ${C(c) ?? ``}`, `svelte-m2b9xl`),
            q(o, typeof C(r).text1 == `string` ? C(r).text1 : `-`),
            q(u, typeof C(r).text2 == `string` ? C(r).text2 : `-`);
        }),
        s(e, i);
    },
    ee = (e) => {
      let r = W(() => Z(n.value) ?? {}),
        i = W(() => (Array.isArray(C(r).icons) ? C(r).icons.filter((e) => typeof e == `string`) : []));
      var a = $(),
        o = D(a);
      re(
        o,
        19,
        () => C(i),
        (e, t) => `${t}-${e}`,
        (e, n, r) => {
          var i = Vt(),
            a = D(i);
          {
            let e = W(() => String(C(n)));
            Te(a, {
              inlineSvg: !0,
              get src() {
                return C(e);
              },
              alt: ``,
              fallback: ``,
            });
          }
          t(i),
            P(
              (e, t) => {
                N(i, `data-pw`, e), N(i, `testid`, t);
              },
              [() => u(`icon`, C(r)), () => u(`icon`, C(r))],
            ),
            s(e, i);
        },
      );
      var l = z(o, 2),
        d = I(l, !0);
      t(a),
        P(() => {
          G(a, 1, `builtin-icon-label ${C(c) ?? ``}`, `svelte-m2b9xl`),
            q(d, typeof C(r).label == `string` ? C(r).label : `-`);
        }),
        s(e, a);
    },
    te = (e) => {
      let r = W(() => Z(n.value) ?? {});
      var i = Wt(),
        a = D(i),
        o = (e) => {
          var n = Ht(),
            i = D(n);
          {
            let e = W(() => (typeof C(r).text1 == `string` ? C(r).text1 : ``));
            Te(i, {
              get src() {
                return C(r).imageUrl;
              },
              get alt() {
                return C(e);
              },
              fallback: ``,
            });
          }
          t(n),
            P(
              (e, t) => {
                N(n, `data-pw`, e), N(n, `testid`, t);
              },
              [() => u(`thumbnail`), () => u(`thumbnail`)],
            ),
            s(e, n);
        },
        l = (e) => {
          var t = Ut(),
            n = I(t, !0);
          P(
            (e, r, i) => {
              N(t, `data-pw`, e), N(t, `testid`, r), q(n, i);
            },
            [
              () => u(`thumbnailPlaceholder`),
              () => u(`thumbnailPlaceholder`),
              () => (typeof C(r).text1 == `string` && C(r).text1 ? C(r).text1.charAt(0).toUpperCase() : ``),
            ],
          ),
            s(e, t);
        };
      d(a, (e) => {
        typeof C(r).imageUrl == `string` && C(r).imageUrl ? e(o) : e(l, -1);
      });
      var f = z(a, 2),
        p = D(f),
        m = I(p, !0),
        h = z(p, 2),
        g = I(h, !0);
      t(f),
        t(i),
        P(() => {
          G(i, 1, `builtin-image-two-line ${C(c) ?? ``}`, `svelte-m2b9xl`),
            G(f, 1, `builtin-two-line ${C(c) ?? ``}`, `svelte-m2b9xl`),
            q(m, typeof C(r).text1 == `string` ? C(r).text1 : `-`),
            q(g, typeof C(r).text2 == `string` ? C(r).text2 : `-`);
        }),
        s(e, i);
    },
    ne = (e) => {
      let r = W(() => it(n.value));
      var i = _(),
        a = V(i),
        o = (e) => {
          var n = Gt();
          re(
            n,
            23,
            () => C(r),
            (e, t) => `${t}-${e.text}`,
            (e, t, n) => {
              {
                let r = W(() => C(t).classes ?? ``),
                  i = W(() => C(t).testId ?? u(`tag`, C(n)));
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
            t(n),
            P(() => G(n, 1, `builtin-tag-array ${C(c) ?? ``}`, `svelte-m2b9xl`)),
            s(e, n);
        },
        l = (e) => {
          var t = R();
          P((e) => q(t, e), [() => Q(n.value)]), s(e, t);
        };
      d(a, (e) => {
        C(r) ? e(o) : e(l, -1);
      }),
        s(e, i);
    },
    A = (e) => {
      let r = W(() => at(n.value));
      var i = _(),
        a = V(i),
        o = (e) => {
          let n = W(() => gt(C(r)));
          var i = qt(),
            a = D(i);
          xt(a, {
            get icons() {
              return C(n).icons;
            },
          });
          var o = z(a, 2),
            l = (e) => {
              var t = Kt(),
                r = I(t);
              P(() => q(r, `+${C(n).rest ?? ``}`)), s(e, t);
            };
          d(o, (e) => {
            C(n).rest > 0 && e(l);
          }),
            t(i),
            P(() => G(i, 1, `builtin-avatar-stack ${C(c) ?? ``}`, `svelte-m2b9xl`)),
            s(e, i);
        },
        l = (e) => {
          var t = R();
          P((e) => q(t, e), [() => Q(n.value)]), s(e, t);
        };
      d(a, (e) => {
        C(r) ? e(o) : e(l, -1);
      }),
        s(e, i);
    },
    j = (e) => {
      var r = _(),
        i = V(r),
        a = (e) => {
          var t = R();
          P((e) => q(t, e), [() => Q(n.value)]), s(e, t);
        },
        o = (e) => {
          let r = W(() => ot(n.value));
          var i = _(),
            a = V(i),
            o = (e) => {
              var n = en(),
                i = D(n),
                a = (e) => {
                  var t = Jt(),
                    n = I(t, !0);
                  P(() => q(n, C(r).primary)), s(e, t);
                };
              d(i, (e) => {
                typeof C(r).primary == `string` && e(a);
              });
              var o = z(i, 2),
                l = (e) => {
                  var t = Yt(),
                    n = I(t, !0);
                  P(() => q(n, C(r).comparison)), s(e, t);
                };
              d(o, (e) => {
                typeof C(r).comparison == `string` && e(l);
              });
              var p = z(o, 2),
                m = (e) => {
                  var n = _(),
                    i = V(n),
                    a = (e) => {
                      var n = Xt(),
                        i = D(n);
                      f(i, () => It, !0), t(i);
                      var a = z(i, 2),
                        o = (e) => {
                          {
                            let t = W(() => `${C(r).trendPercent}%`);
                            Pe(e, {
                              get value() {
                                return C(t);
                              },
                            });
                          }
                        },
                        c = (e) => {
                          var t = R();
                          P(() => q(t, `${C(r).trendPercent ?? ``}%`)), s(e, t);
                        };
                      d(a, (e) => {
                        C(r).animateTrend ? e(o) : e(c, -1);
                      }),
                        t(n),
                        P(
                          (e, t) => {
                            N(n, `data-pw`, e), N(n, `testid`, t);
                          },
                          [() => u(`trendUp`), () => u(`trendUp`)],
                        ),
                        s(e, n);
                    },
                    o = (e) => {
                      var n = Zt(),
                        i = D(n);
                      f(i, () => Lt, !0), t(i);
                      var a = z(i, 2),
                        o = (e) => {
                          {
                            let t = W(() => `${C(r).trendPercent}%`);
                            Pe(e, {
                              get value() {
                                return C(t);
                              },
                            });
                          }
                        },
                        c = (e) => {
                          var t = R();
                          P(() => q(t, `${C(r).trendPercent ?? ``}%`)), s(e, t);
                        };
                      d(a, (e) => {
                        C(r).animateTrend ? e(o) : e(c, -1);
                      }),
                        t(n),
                        P(
                          (e, t) => {
                            N(n, `data-pw`, e), N(n, `testid`, t);
                          },
                          [() => u(`trendDown`), () => u(`trendDown`)],
                        ),
                        s(e, n);
                    },
                    c = (e) => {
                      var t = Qt();
                      s(e, t);
                    };
                  d(i, (e) => {
                    C(r).trendPercent > 0 ? e(a) : C(r).trendPercent < 0 ? e(o, 1) : e(c, -1);
                  }),
                    s(e, n);
                },
                h = (e) => {
                  var t = $t(),
                    n = I(t, !0);
                  P(() => q(n, C(r).trendLabel)), s(e, t);
                };
              d(p, (e) => {
                typeof C(r).trendPercent == `number` ? e(m) : typeof C(r).trendLabel == `string` && e(h, 1);
              }),
                t(n),
                P(() => G(n, 1, `builtin-compare ${C(c) ?? ``}`, `svelte-m2b9xl`)),
                s(e, n);
            },
            l = (e) => {
              var t = R();
              P((e) => q(t, e), [() => Q(n.value)]), s(e, t);
            };
          d(a, (e) => {
            C(r) ? e(o) : e(l, -1);
          }),
            s(e, i);
        };
      d(i, (e) => {
        typeof n.value == `string` || typeof n.value == `number` || typeof n.value == `boolean` || n.value === null
          ? e(a)
          : e(o, -1);
      }),
        s(e, r);
    },
    ie = (e) => {
      let r = W(() => Z(n.value) ?? {}),
        i = W(() => C(r).checked === !0);
      var o = tn(),
        c = D(o);
      {
        let e = W(() => (typeof C(r).ariaLabel == `string` && C(r).ariaLabel.trim() ? C(r).ariaLabel : C(a)));
        Xe(c, {
          get checked() {
            return C(i);
          },
          text: ``,
          inputRole: `switch`,
          get ariaLabel() {
            return C(e);
          },
          onclick: (e) => n.column.onToggle?.(n.rowIndex, e, n.originalIndex),
        });
      }
      t(o),
        P(() => {
          N(o, `data-pw`, typeof C(r).testId == `string` ? C(r).testId : null),
            N(o, `testid`, typeof C(r).testId == `string` ? C(r).testId : null);
        }),
        b(`click`, o, v),
        b(`keydown`, o, y),
        s(e, o);
    },
    M = (e) => {
      let i = W(() => ct(n.value));
      var o = _(),
        c = V(o),
        l = (e) => {
          var o = nn(),
            c = D(o);
          {
            let e = W(() => C(i).ariaLabel?.trim() || C(a)),
              t = W(() => (C(i).selectedId ? [C(i).selectedId] : [])),
              o = W(() => C(i).placeholder ?? ``),
              s = W(() => C(i).disabled ?? !1);
            Me(c, {
              get ariaLabel() {
                return C(e);
              },
              get items() {
                return C(i).options;
              },
              get value() {
                return C(t);
              },
              get placeholder() {
                return C(o);
              },
              get disabled() {
                return C(s);
              },
              get testId() {
                return C(i).testId;
              },
              get itemTestId() {
                return C(i).itemTestId;
              },
              get usePortal() {
                return r();
              },
              onchange: (e) => {
                e.length > 0 && n.column.onSelect?.(n.rowIndex, e[0], n.originalIndex);
              },
            });
          }
          t(o), b(`click`, o, v), b(`keydown`, o, y), s(e, o);
        },
        u = (e) => {
          var t = R();
          P((e) => q(t, e), [() => Q(n.value)]), s(e, t);
        };
      d(c, (e) => {
        C(i) ? e(l) : e(u, -1);
      }),
        s(e, o);
    },
    F = (e) => {
      let r = W(() => lt(n.value));
      var i = _(),
        o = V(i),
        c = (e) => {
          let i = (e) => {
            var t = rn();
            P(() => N(t, `src`, C(r).iconUrl)), s(e, t);
          };
          var o = nn(),
            c = D(o);
          {
            let e = W(() => C(r).value ?? ``),
              t = W(() => C(r).placeholder ?? ``),
              o = W(() => C(r).ariaLabel?.trim() || C(a)),
              s = W(() => C(r).disabled ?? !1),
              l = W(() => C(r).testId ?? ``),
              u = W(() => ut(C(r).dataType ?? null)),
              d = W(() => (C(r).validationPattern ? new RegExp(C(r).validationPattern) : null)),
              f = W(() => C(r).onErrorMessage ?? null);
            Oe(
              c,
              se(
                {
                  get value() {
                    return C(e);
                  },
                  get placeholder() {
                    return C(t);
                  },
                  get ariaLabel() {
                    return C(o);
                  },
                  get disable() {
                    return C(s);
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
                  oninput: (e) => n.column.onInput?.(n.rowIndex, e, n.originalIndex),
                },
                () => (C(r).iconUrl ? { leftIcon: i } : {}),
              ),
            );
          }
          t(o), b(`click`, o, v), b(`keydown`, o, y), s(e, o);
        },
        l = (e) => {
          var t = R();
          P((e) => q(t, e), [() => Q(n.value)]), s(e, t);
        };
      d(o, (e) => {
        C(r) ? e(c) : e(l, -1);
      }),
        s(e, i);
    },
    L = (e) => {
      let r = W(() => dt(n.value));
      var i = _(),
        a = V(i),
        o = (e) => {
          let i = (e) => {
            var t = an();
            P(() => N(t, `src`, C(r).iconUrl)), s(e, t);
          };
          var a = on();
          let o;
          var c = D(a),
            l = (e) => {
              {
                let t = W(() => !C(r).text),
                  a = W(() => C(r).disabled ?? !1),
                  o = W(() => C(r).classes ?? ``);
                Y(e, {
                  get text() {
                    return C(r).text;
                  },
                  get icon() {
                    return i;
                  },
                  get iconOnly() {
                    return C(t);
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
                  onclick: () => n.column.onButtonClick?.(n.rowIndex, n.originalIndex),
                });
              }
            },
            u = (e) => {
              {
                let t = W(() => C(r).disabled ?? !1),
                  i = W(() => C(r).classes ?? ``);
                Y(e, {
                  get text() {
                    return C(r).text;
                  },
                  get ariaLabel() {
                    return C(r).ariaLabel;
                  },
                  get disabled() {
                    return C(t);
                  },
                  get classes() {
                    return C(i);
                  },
                  get testId() {
                    return C(r).testId;
                  },
                  onclick: () => n.column.onButtonClick?.(n.rowIndex, n.originalIndex),
                });
              }
            };
          d(c, (e) => {
            C(r).iconUrl ? e(l) : e(u, -1);
          }),
            t(a),
            P(
              () =>
                (o = G(a, 1, `builtin-interactive svelte-m2b9xl`, null, o, {
                  "builtin-icon-button": C(r).iconUrl && !C(r).text,
                })),
            ),
            b(`click`, a, v),
            b(`keydown`, a, y),
            s(e, a);
        },
        c = (e) => {
          var t = R();
          P((e) => q(t, e), [() => Q(n.value)]), s(e, t);
        };
      d(a, (e) => {
        C(r) ? e(o) : e(c, -1);
      }),
        s(e, i);
    },
    ae = (e) => {
      let a = W(() => pt(n.value));
      var o = _(),
        c = V(o),
        l = (e) => {
          var o = ln(),
            c = D(o),
            l = (e) => {
              let t = (e) => {
                  var t = an();
                  P(() => N(t, `src`, C(r).iconUrl)), s(e, t);
                },
                r = W(() => C(a).primaryButton);
              var i = _(),
                o = V(i),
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
                        return t;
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
                      onclick: () => n.column.onPrimaryAction?.(n.rowIndex, n.originalIndex),
                    });
                  }
                },
                l = (e) => {
                  {
                    let t = W(() => C(r).disabled ?? !1),
                      i = W(() => C(r).classes ?? ``);
                    Y(e, {
                      get text() {
                        return C(r).text;
                      },
                      get ariaLabel() {
                        return C(r).ariaLabel;
                      },
                      get disabled() {
                        return C(t);
                      },
                      get classes() {
                        return C(i);
                      },
                      get testId() {
                        return C(r).testId;
                      },
                      onclick: () => n.column.onPrimaryAction?.(n.rowIndex, n.originalIndex),
                    });
                  }
                };
              d(o, (e) => {
                C(r).iconUrl ? e(c) : e(l, -1);
              }),
                s(e, i);
            };
          d(c, (e) => {
            C(a).primaryButton && e(l);
          });
          var p = z(c, 2),
            m = (e) => {
              {
                let o = (e, r = i) => {
                    var a = cn(),
                      o = D(a);
                    {
                      let e = (e) => {
                          var n = sn();
                          f(n, () => Rt, !0), t(n), s(e, n);
                        },
                        i = W(() => u(`menuTrigger`, n.rowIndex));
                      Y(
                        o,
                        se(r, {
                          ariaLabel: `More actions`,
                          get testId() {
                            return C(i);
                          },
                          icon: e,
                          $$slots: { icon: !0 },
                        }),
                      );
                    }
                    t(a), s(e, a);
                  },
                  c = W(() =>
                    C(a).menuItems.map((e) => ({
                      value: e.id,
                      label: e.label ?? e.id,
                      danger: e.danger,
                      separator: e.separator,
                    })),
                  ),
                  l = W(() => u(`menu`, n.rowIndex));
                Ft(e, {
                  get items() {
                    return C(c);
                  },
                  get testId() {
                    return C(l);
                  },
                  get usePortal() {
                    return r();
                  },
                  interactiveTrigger: !0,
                  onselect: (e) => n.column.onMenuAction?.(n.rowIndex, e.value, n.originalIndex),
                  trigger: o,
                  $$slots: { trigger: !0 },
                });
              }
            };
          d(p, (e) => {
            C(a).menuItems && C(a).menuItems.length > 0 && e(m);
          }),
            t(o),
            b(`click`, o, v),
            b(`keydown`, o, y),
            s(e, o);
        },
        p = (e) => {
          var t = R();
          P((e) => q(t, e), [() => Q(n.value)]), s(e, t);
        };
      d(c, (e) => {
        C(a) ? e(l) : e(p, -1);
      }),
        s(e, o);
    },
    oe = (e) => {
      let a = W(() => mt(n.value));
      var o = _(),
        c = V(o),
        l = (e) => {
          var o = nn(),
            c = D(o);
          {
            let e = (e, r = i) => {
                var o = cn(),
                  c = D(o);
                {
                  let e = (e) => {
                      var n = sn();
                      f(n, () => Rt, !0), t(n), s(e, n);
                    },
                    i = W(() => C(a).ariaLabel ?? `More actions`),
                    o = W(() => u(`popupTrigger`, n.rowIndex));
                  Y(
                    c,
                    se(r, {
                      get ariaLabel() {
                        return C(i);
                      },
                      get testId() {
                        return C(o);
                      },
                      icon: e,
                      $$slots: { icon: !0 },
                    }),
                  );
                }
                t(o), s(e, o);
              },
              o = W(() =>
                C(a).items.map((e) => ({
                  value: e.id,
                  label: e.label ?? e.id,
                  danger: e.danger,
                  separator: e.separator,
                })),
              ),
              l = W(() => u(`popup`, n.rowIndex));
            Ft(c, {
              get items() {
                return C(o);
              },
              get testId() {
                return C(l);
              },
              get usePortal() {
                return r();
              },
              interactiveTrigger: !0,
              onselect: (e) => n.column.onMenuAction?.(n.rowIndex, e.value, n.originalIndex),
              trigger: e,
              $$slots: { trigger: !0 },
            });
          }
          t(o), b(`click`, o, v), b(`keydown`, o, y), s(e, o);
        },
        p = (e) => {
          var t = R();
          P((e) => q(t, e), [() => Q(n.value)]), s(e, t);
        };
      d(c, (e) => {
        C(a) ? e(l) : e(p, -1);
      }),
        s(e, o);
    },
    ce = (e) => {
      let r = W(() => st(n.value));
      var i = _(),
        a = V(i),
        o = (e) => {
          var i = pn(),
            a = D(i),
            o = I(a, !0),
            c = z(a, 2),
            l = (e) => {
              var i = fn(),
                a = V(i),
                o = D(a);
              {
                let e = (e) => {
                    var n = un();
                    f(n, () => Fe, !0), t(n), s(e, n);
                  },
                  i = W(() => (C(m) ? `Link copied` : `Copy link`)),
                  a = W(() => u(`copy`, n.rowIndex));
                Y(o, {
                  get ariaLabel() {
                    return C(i);
                  },
                  get testId() {
                    return C(a);
                  },
                  onclick: () => x(C(r).url),
                  icon: e,
                  $$slots: { icon: !0 },
                });
              }
              t(a);
              var c = z(a, 2),
                l = (e) => {
                  var t = dn();
                  P(
                    (e, n) => {
                      N(t, `data-pw`, e), N(t, `testid`, n);
                    },
                    [() => u(`linkCopied`), () => u(`linkCopied`)],
                  ),
                    s(e, t);
                };
              d(c, (e) => {
                C(m) && e(l);
              }),
                s(e, i);
            };
          d(c, (e) => {
            C(r).copyable !== !1 && e(l);
          }),
            t(i),
            P(
              (e, t) => {
                N(a, `href`, C(r).url), N(a, `data-pw`, e), N(a, `testid`, t), q(o, C(r).label ?? C(r).url);
              },
              [() => u(`link`, n.rowIndex), () => u(`link`, n.rowIndex)],
            ),
            b(`click`, i, v),
            b(`keydown`, i, y),
            s(e, i);
        },
        c = (e) => {
          var t = R();
          P((e) => q(t, e), [() => Q(n.value)]), s(e, t);
        };
      d(a, (e) => {
        C(r) ? e(o) : e(c, -1);
      }),
        s(e, i);
    },
    le = (e) => {
      var t = R();
      P((e) => q(t, e), [() => Q(n.value)]), s(e, t);
    };
  d(w, (e) => {
    n.column.type === `tag`
      ? e(E)
      : n.column.type === `text-tag`
        ? e(O, 1)
        : n.column.type === `two-line-text`
          ? e(k, 2)
          : n.column.type === `icon-label`
            ? e(ee, 3)
            : n.column.type === `image-two-line-text`
              ? e(te, 4)
              : n.column.type === `tag-array`
                ? e(ne, 5)
                : n.column.type === `avatar-stack`
                  ? e(A, 6)
                  : n.column.type === `compare`
                    ? e(j, 7)
                    : n.column.type === `toggle`
                      ? e(ie, 8)
                      : n.column.type === `select`
                        ? e(M, 9)
                        : n.column.type === `input`
                          ? e(F, 10)
                          : n.column.type === `button`
                            ? e(L, 11)
                            : n.column.type === `action-group`
                              ? e(ae, 12)
                              : n.column.type === `popup-menu`
                                ? e(oe, 13)
                                : n.column.type === `link`
                                  ? e(ce, 14)
                                  : e(le, -1);
  }),
    s(e, S),
    g();
}
l([`click`, `keydown`]);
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
function Dn(n, r) {
  o(r, !0);
  let i = B(r, `currentPage`, 15, 1),
    a = B(r, `siblingCount`, 3, 1),
    c = B(r, `disabled`, 3, !1),
    l = B(r, `ariaLabel`, 3, `Pagination`),
    u = B(r, `hasMore`, 3, !1);
  function f(e, t, n) {
    let r = [];
    r.push(1);
    let i = Math.max(2, t - n),
      a = Math.min(e - 1, t + n);
    i > 2 && r.push(`...`);
    for (let e = i; e <= a; e++) r.push(e);
    return (a < e - 1 && r.push(`...`), e > 1 && r.push(e), r);
  }
  let p = W(() => f(r.totalPages, i(), a()));
  function m(e) {
    let t = u() || e <= r.totalPages;
    c() || e < 1 || !t || e === i() || (i(e), r.onchange?.(e));
  }
  let h = W(() => c() || (!u() && i() >= r.totalPages)),
    v = W(() => u() && i() >= r.totalPages);
  function y() {
    c() || (i(i() + 1), r.onloadmore?.());
  }
  var x = En();
  let S;
  var w = D(x),
    T = z(w, 2);
  re(
    T,
    17,
    () => C(p),
    e,
    (e, t) => {
      var n = _(),
        r = V(n),
        a = (e) => {
          var t = Sn();
          s(e, t);
        },
        o = (e) => {
          var n = Cn();
          let r;
          var a = I(n, !0);
          P(() => {
            (r = G(n, 1, `page-button svelte-7i4r8w`, null, r, { active: C(t) === i() })),
              (n.disabled = c()),
              N(n, `aria-label`, `Page ${C(t) ?? ``}`),
              N(n, `aria-current`, C(t) === i() ? `page` : null),
              q(a, C(t));
          }),
            b(`click`, n, () => m(C(t))),
            s(e, n);
        };
      d(r, (e) => {
        C(t) === `...` ? e(a) : e(o, -1);
      }),
        s(e, n);
    },
  );
  var E = z(T, 2),
    O = (e) => {
      var t = wn();
      P(() => {
        (t.disabled = c()),
          N(t, `data-pw`, typeof r.nextButtonTestId == `string` ? r.nextButtonTestId : null),
          N(t, `testid`, typeof r.nextButtonTestId == `string` ? r.nextButtonTestId : null);
      }),
        b(`click`, t, y),
        s(e, t);
    },
    k = (e) => {
      var t = Tn();
      P(() => {
        (t.disabled = C(h)),
          N(t, `data-pw`, typeof r.nextButtonTestId == `string` ? r.nextButtonTestId : null),
          N(t, `testid`, typeof r.nextButtonTestId == `string` ? r.nextButtonTestId : null);
      }),
        b(`click`, t, () => m(i() + 1)),
        s(e, t);
    };
  d(E, (e) => {
    C(v) ? e(O) : e(k, -1);
  }),
    t(x),
    P(() => {
      (S = G(x, 1, `pagination ${r.classes ?? `` ?? ``}`, `svelte-7i4r8w`, S, { disabled: c() })),
        N(x, `aria-label`, l()),
        N(x, `data-pw`, typeof r.testId == `string` && r.testId.length > 0 ? r.testId : null),
        N(x, `testid`, typeof r.testId == `string` && r.testId.length > 0 ? r.testId : null),
        (w.disabled = c() || i() <= 1),
        N(w, `data-pw`, typeof r.prevButtonTestId == `string` ? r.prevButtonTestId : null),
        N(w, `testid`, typeof r.prevButtonTestId == `string` ? r.prevButtonTestId : null);
    }),
    b(`click`, w, () => m(i() - 1)),
    s(n, x),
    g();
}
l([`click`]);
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
function dr(a, l) {
  let p = u();
  o(l, !0);
  let m = B(l, `tableTitle`, 3, ``),
    h = B(l, `tableHeaders`, 19, () => []),
    v = B(l, `tableData`, 19, () => []),
    y = B(l, `sortable`, 3, !0),
    x = B(l, `sortMode`, 3, `client`),
    E = B(l, `stickyHeader`, 3, !1),
    O = B(l, `isTableScrollable`, 3, !1),
    ee = B(l, `isContentScrollable`, 3, !1),
    te = B(l, `focusHorizontalOverflow`, 3, !1),
    ne = B(l, `rowNumberColumn`, 3, !1),
    A = B(l, `rowNumberLabel`, 3, `#`),
    ie = B(l, `summaryRowIndex`, 3, null),
    M = B(l, `usePortal`, 3, !1),
    F = B(l, `mobileCardLayout`, 3, !1),
    L = W(() => (l.columns ? hn(l.columns, l.rows ?? []) : null)),
    oe = W(() => (C(L) ? C(L).tableHeaders : h())),
    ce = W(() => bn(C(L)?.tableData ?? v())),
    le = W(() => C(ce).data),
    U = (e) => C(ce).originals.get(e) ?? e,
    K = W(() => new Map(C(le).map((e, t) => [e, t]))),
    ue = yn(p),
    de = W(() => vn(C(le), l.columns)),
    J = W(() => (C(L) ? C(L).sortableColumns : l.sortableColumns)),
    fe = W(() => (!C(L) || !l.rows ? null : new Map(C(L).tableData.map((e, t) => [e, l.rows[t]])))),
    pe = T(null),
    he = T(`asc`),
    ge = (e) => l.columns?.[e]?.id ?? String(e),
    _e = W(() => l.sortState !== void 0),
    ve = W(() => (C(_e) ? (l.sortState?.columnId ?? null) : C(pe))),
    ye = W(() => (C(_e) ? (l.sortState?.direction ?? `asc`) : C(he))),
    xe = W(() => {
      if (C(ve) === null) return null;
      let e = C(oe).findIndex((e, t) => ge(t) === C(ve));
      return e === -1 ? null : e;
    }),
    Se = (e) => (y() ? !C(J) || C(J).includes(e) : !1),
    Ce = (e) => {
      if (!Se(e)) return;
      let t = ge(e),
        n = C(ve) === t && C(ye) === `asc` ? `desc` : `asc`;
      C(_e) || (H(pe, t, !0), H(he, n, !0)), l.onsort?.(e, n), l.onsortchange?.({ columnId: t, direction: n });
    },
    we = (e, t, n, r) => {
      De(e.target) || l.onrowclick?.(t, U(n), r);
    },
    Te = (e, t, n, r) => {
      e.target === e.currentTarget &&
        (e.key === `Enter` || e.key === ` `) &&
        (e.preventDefault(), l.onrowclick?.(t, U(n), r));
    },
    X = W(() => typeof l.onrowclick == `function`),
    Ee = W(() => E() || O()),
    De = (e) => e instanceof Element && e.closest(`[data-row-activation="ignore"]`) !== null,
    ke = W(() => (typeof l.caption == `string` && l.caption.trim().length > 0 ? l.caption : null)),
    Ae = T(!1),
    je = T(!1),
    Ne = T(!1),
    Pe = T(!1),
    Fe = (e) => {
      let t = e.closest(`.table-container`),
        n = () => {
          let n = t ? getComputedStyle(t).overflowY : ``;
          H(Ae, t !== null && (n === `auto` || n === `scroll`) && t.scrollHeight > t.clientHeight, !0),
            H(je, e.scrollLeft > 2),
            H(Ne, e.scrollLeft + e.clientWidth < e.scrollWidth - 2),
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
    Ie = T(``),
    Le = W(() => typeof l.searchConfig?.searchTerm == `string`),
    Re = W(() => (C(Le) ? (l.searchConfig?.searchTerm ?? ``) : C(Ie))),
    ze = W(() => !!l.searchConfig),
    Be = W(() => typeof l.onsearchchange == `function`),
    Ve = T(null),
    He = T(null),
    Ue = T(null),
    We = W(() => l.searchConfig?.displayMode === `inline`),
    Ge = T(!1),
    Ke = (e) => {
      C(Le) || H(Ie, e, !0),
        H(Z, 1),
        l.pagination?.onPageChange?.(1),
        l.searchConfig?.onSearchTermChange?.(e),
        C(Be) && l.onsearchchange?.(e);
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
      if (C(xe) === null || x() === `server`) return [...C(le)];
      let e = C(xe),
        t = C(ye),
        n = l.columns?.[e]?.getSortValue,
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
        t = l.searchConfig?.searchableColumnIndices;
      return C($e).filter((n) =>
        (t || n.map((e, t) => t)).some((t) => {
          let r = n[t];
          return r !== null && String(r).toLowerCase().includes(e);
        }),
      );
    }),
    Z = T(null),
    nt = T(null),
    rt = W(() => l.pagination?.mode ?? `client`),
    it = W(() => C(rt) === `server` && typeof l.pagination?.pageSize == `number`),
    at = W(() => (C(it) ? (l.pagination?.pageSize ?? 10) : (C(nt) ?? l.pagination?.pageSize ?? 10))),
    ot = W(() => (l.pagination ? (C(rt) === `server` ? (l.pagination.totalItems ?? 0) : C(et).length) : 0)),
    st = W(() => Math.max(1, Math.ceil(C(ot) / Math.max(1, C(at))))),
    ct = W(() =>
      l.pagination ? (C(rt) === `server` ? (l.pagination.page ?? 1) : (C(Z) ?? l.pagination.page ?? 1)) : 1,
    ),
    lt = W(() => (C(rt) === `server` ? C(ct) : Math.min(Math.max(1, C(ct)), C(st)))),
    ut = W(() => {
      if (!l.pagination || C(rt) === `server`) return C(et);
      let e = (C(lt) - 1) * C(at);
      return C(et).slice(e, e + C(at));
    }),
    dt = W(() => {
      if (!l.pagination) return ``;
      let e = C(ot),
        t = e === 0 ? 0 : (C(lt) - 1) * C(at) + 1,
        n = Math.min(C(lt) * C(at), e);
      return l.pagination.rangeLabel ? l.pagination.rangeLabel(t, n, e) : e > 0 ? `${t}-${n} of ${e}` : ``;
    }),
    ft = W(() => l.pagination?.pageSizeOptions ?? [10, 25, 50, 100]),
    pt = W(() => (l.pagination?.hideControls || l.pagination?.hidePageSizeSelector) ?? !1),
    mt = W(() => (l.pagination?.hideControls || l.pagination?.hideSteppers) ?? !1),
    Q = (e) => {
      H(Z, e, !0), l.pagination?.onPageChange?.(e);
    },
    ht = (e) => {
      H(nt, e, !0), H(Z, 1), l.pagination?.onPageSizeChange?.(e);
    },
    gt = (e) => (l.pagination ? (C(lt) - 1) * C(at) + e + 1 : e + 1),
    _t = W(() => (l.pagination && (l.pagination.mode ?? `client`) === `client` ? (C(lt) - 1) * C(at) : 0)),
    vt = (e, t, n, r) => (e.getRowId ? e.getRowId(U(t), n, r) : String(r)),
    yt = new Tt(),
    bt = W(() => l.checkboxSelection?.selectedIds ?? null),
    xt = W(() => C(bt) ?? yt),
    St = (e) => l.checkboxSelection?.disabledRowIds?.has(e) ?? !1,
    Ct = (e) => C(xt).has(e),
    wt = W(() => {
      let e = new Map(C($e).map((e, t) => [e, t]));
      return C(et).map((t, n) => {
        let r = e.get(t) ?? -1,
          i = r === -1 ? n : r;
        return l.checkboxSelection && l.checkboxSelection.enabled !== !1
          ? vt(l.checkboxSelection, t, i, C(K).get(t) ?? i)
          : String(C(K).get(t) ?? i);
      });
    }),
    Et = W(() => new Map(C(et).map((e, t) => [e, C(wt)[t]]))),
    Dt = W(() => (typeof l.checkboxSelection?.getRowId == `function` ? xn(C(et), C(Et)) : C(Et))),
    Ot = W(() =>
      !l.checkboxSelection || l.checkboxSelection.enabled === !1
        ? []
        : C(ut).flatMap((e) => {
            let t = C(Et).get(e) ?? null;
            return t !== null && !St(t) ? [t] : [];
          }),
    ),
    kt = W(() => {
      if (!l.checkboxSelection || l.checkboxSelection.enabled === !1 || C(Ot).length === 0) return `none`;
      let e = C(Ot).filter((e) => C(xt).has(e)).length;
      return e === 0 ? `none` : e === C(Ot).length ? `all` : `some`;
    }),
    At = (e) => {
      if (l.checkboxSelection && l.checkboxSelection.enabled !== !1 && !St(e)) {
        if (C(bt)) {
          let t = C(bt).has(e),
            n =
              l.checkboxSelection.selectionMode === `single`
                ? new Set(t ? [] : [e])
                : t
                  ? new Set([...C(bt)].filter((t) => t !== e))
                  : new Set([...C(bt), e]);
          l.checkboxSelection.onSelectionChange?.(n);
        } else {
          if (l.checkboxSelection.selectionMode === `single`) {
            let t = yt.has(e);
            yt.clear(), t || yt.add(e);
          } else yt.has(e) ? yt.delete(e) : yt.add(e);
          l.checkboxSelection.onSelectionChange?.(new Set(yt));
        }
      }
    },
    jt = () => {
      if (l.checkboxSelection && l.checkboxSelection.enabled !== !1) {
        if (C(bt)) {
          let e = new Set(C(Ot)),
            t = C(kt) === `all` ? new Set([...C(bt)].filter((t) => !e.has(t))) : new Set([...C(bt), ...C(Ot)]);
          l.checkboxSelection.onSelectionChange?.(t);
        } else {
          if (C(kt) === `all`) for (let e of C(Ot)) yt.delete(e);
          else for (let e of C(Ot)) yt.add(e);
          l.checkboxSelection.onSelectionChange?.(new Set(yt));
        }
      }
    },
    Mt = (e, t) => {
      let n = t === -1 ? `select-all` : `row-checkbox-${e}`,
        r = {};
      typeof l.testId == `string` && ((r[`data-pw`] = `${l.testId}-${n}`), (r.testID = `${l.testId}-${n}`));
      let i = l.checkboxSelection?.getRowAttributes ? l.checkboxSelection.getRowAttributes(e, t) : {};
      return { ...r, ...i, id: ue(e, t === -1, i.id) };
    },
    Nt = W(() => Mt(`__header__`, -1)),
    Pt = W(() =>
      !l.checkboxSelection || l.checkboxSelection.enabled === !1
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
    Lt = W(() => (l.columns ?? []).some((e) => typeof e.filter?.selectedValue == `string`)),
    Rt = W(() => (C(ze) ? C(Re) : ``)),
    zt = W(() => (C(Rt).trim() !== `` || C(Lt) ? `no-matches` : `no-rows`)),
    Bt = W(() => !!l.checkboxSelection && l.checkboxSelection.enabled !== !1),
    Vt = W(() => l.checkboxSelection?.selectionMode === `single`),
    $ = (e) => (F() ? e : null);
  var Ht = ur(),
    Ut = V(Ht),
    Wt = (e) => {
      var t = jn(),
        n = I(t, !0);
      P(() => q(n, m())), s(e, t);
    };
  d(Ut, (e) => {
    typeof m() == `string` && m().length > 0 && e(Wt);
  });
  var Gt = z(Ut, 2),
    Kt = (e) => {
      var n = Nn(),
        r = D(n);
      f(r, () => An, !0), t(r);
      var i = z(r, 2);
      ae(i),
        S(
          i,
          (e) => H(Ve, e),
          () => C(Ve),
        );
      var a = z(i, 2),
        o = (e) => {
          var n = Mn();
          f(n, () => me, !0),
            t(n),
            P(() => N(n, `aria-label`, l.labels?.clearSearch ?? `Clear search`)),
            b(`click`, n, Je),
            s(e, n);
        };
      d(a, (e) => {
        C(Re).length > 0 && e(o);
      }),
        t(n),
        P(() => {
          N(i, `placeholder`, l.searchConfig?.placeholder ?? `Search…`),
            k(i, C(Re)),
            N(i, `data-pw`, l.searchConfig?.testId ?? null),
            N(i, `testid`, l.searchConfig?.testId ?? null),
            N(i, `aria-label`, l.searchConfig?.placeholder ?? `Search`);
        }),
        b(`input`, i, qe),
        s(e, n);
    };
  d(Gt, (e) => {
    C(ze) && !C(We) && e(Kt);
  });
  var qt = z(Gt, 2),
    Jt = (e) => {
      var n = Pn(),
        r = D(n);
      c(
        r,
        () => l.toolbarSlot,
        () => ({ selectedIds: new Set(C(xt)) }),
      ),
        t(n),
        s(e, n);
    };
  d(qt, (e) => {
    typeof l.toolbarSlot == `function` && C(Bt) && C(xt).size > 0 && e(Jt);
  });
  var Yt = z(qt, 2),
    Xt = (a) => {
      var o = lr();
      let u;
      var p = D(o);
      let h;
      var g = D(p),
        v = D(g),
        y = D(v),
        x = (e) => {
          var t = Fn(),
            n = I(t, !0);
          P(() => q(n, l.caption)), s(e, t);
        };
      d(y, (e) => {
        l.caption && e(x);
      });
      var T = z(y);
      let E;
      var k = D(T),
        L = D(k),
        ae = (e) => {
          var n = In();
          let r;
          var i = D(n);
          {
            let e = W(() => l.labels?.selectAllRows ?? `Select all rows`),
              t = W(() => C(kt) === `all`),
              n = W(() => C(kt) === `some`),
              r = W(() => C(It).join(` `));
            tt(i, {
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
                return C(r);
              },
              get attributes() {
                return C(Nt);
              },
              onclick: jt,
            });
          }
          t(n),
            P(
              (e) => {
                (r = G(n, 1, `table-header table-checkbox-col svelte-140xfvp`, null, r, {
                  "table-header-sticky": C(Ee),
                })),
                  N(n, `role`, e);
              },
              [() => $(`columnheader`)],
            ),
            s(e, n);
        },
        ce = (e) => {
          var t = Ln();
          let n;
          P(
            (e) => {
              N(t, `aria-label`, l.labels?.selectionColumn ?? `Row selection`),
                (n = G(t, 1, `table-header table-checkbox-col svelte-140xfvp`, null, n, {
                  "table-header-sticky": C(Ee),
                })),
                N(t, `role`, e);
            },
            [() => $(`columnheader`)],
          ),
            s(e, t);
        };
      d(L, (e) => {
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
                q(r, A());
            },
            [() => $(`columnheader`)],
          ),
            s(e, t);
        };
      d(B, (e) => {
        ne() && e(le);
      });
      var ue = z(B);
      re(
        ue,
        17,
        () => C(oe),
        e,
        (e, n, r) => {
          let a = W(() => l.columns?.[r]);
          var o = Xn();
          let u, p;
          var m = D(o);
          let h;
          var g = D(m),
            v = (e) => {
              be(e, {
                get text() {
                  return C(a).tooltip;
                },
                get position() {
                  return l.headerTooltipPosition;
                },
                get icon() {
                  return l.headerTooltipIcon;
                },
                iconPosition: `trailing`,
                children: (e, t) => {
                  var r = zn();
                  let i;
                  var a = I(r, !0);
                  P(() => {
                    (i = G(r, 1, `table-header-label svelte-140xfvp`, null, i, {
                      "table-header-label-plain": l.headerTooltipIcon,
                    })),
                      q(a, C(n));
                  }),
                    s(e, r);
                },
                $$slots: { default: !0 },
              });
            },
            y = (e) => {
              var t = R();
              P(() => q(t, C(n))), s(e, t);
            };
          d(g, (e) => {
            C(a)?.tooltip ? e(v) : e(y, -1);
          });
          var b = z(g, 2),
            x = (e) => {
              let r = W(() => C(a).filter);
              var o = Hn(),
                c = D(o);
              {
                let e = (e, o = i) => {
                    var c = Vn();
                    let u;
                    var d = D(c);
                    {
                      let e = (e) => {
                          var n = Bn();
                          f(n, () => On, !0), t(n), s(e, n);
                        },
                        r = W(() => l.labels?.filterBy?.(C(n)) ?? `Filter by ${C(n)}`),
                        i = W(() => C(a).testId && `${C(a).testId}-filter-trigger`);
                      Y(
                        d,
                        se(o, {
                          get ariaLabel() {
                            return C(r);
                          },
                          get testId() {
                            return C(i);
                          },
                          icon: e,
                          $$slots: { icon: !0 },
                        }),
                      );
                    }
                    t(c),
                      P(
                        () =>
                          (u = G(c, 1, `table-header-filter-trigger svelte-140xfvp`, null, u, {
                            "table-header-filter-active": typeof C(r).selectedValue == `string`,
                          })),
                      ),
                      s(e, c);
                  },
                  o = W(() => C(r).options.map((e) => ({ value: e.value, label: e.label }))),
                  u = W(() => C(r).selectedValue ?? null),
                  d = W(() => C(a).testId && `${C(a).testId}-filter`);
                Ft(c, {
                  get items() {
                    return C(o);
                  },
                  get selectedValue() {
                    return C(u);
                  },
                  role: `listbox`,
                  interactiveTrigger: !0,
                  get testId() {
                    return C(d);
                  },
                  onselect: (e) => C(r).onFilterChange?.(e.value === C(r).selectedValue ? null : e.value),
                  trigger: e,
                  $$slots: { trigger: !0 },
                });
              }
              t(o), s(e, o);
            };
          d(b, (e) => {
            C(a)?.filter && e(x);
          });
          var T = z(b, 2),
            E = (e) => {
              var i = Kn(),
                a = D(i);
              {
                let e = W(() => l.labels?.sortBy?.(C(n)) ?? `Sort by ${C(n)}`);
                Y(a, {
                  variant: `ghost`,
                  onclick: () => Ce(r),
                  get ariaLabel() {
                    return C(e);
                  },
                  children: (e, n) => {
                    var i = _(),
                      a = V(i),
                      o = (e) => {
                        var n = _(),
                          r = V(n),
                          i = (e) => {
                            var t = _(),
                              n = V(t);
                            c(n, () => l.sortAscIcon), s(e, t);
                          },
                          a = (e) => {
                            var n = Un();
                            f(n, () => kn, !0), t(n), s(e, n);
                          };
                        d(r, (e) => {
                          typeof l.sortAscIcon == `function` ? e(i) : e(a, -1);
                        }),
                          s(e, n);
                      },
                      u = (e) => {
                        var n = _(),
                          r = V(n),
                          i = (e) => {
                            var t = _(),
                              n = V(t);
                            c(n, () => l.sortDescIcon), s(e, t);
                          },
                          a = (e) => {
                            var n = Wn();
                            f(n, () => kn, !0), t(n), s(e, n);
                          };
                        d(r, (e) => {
                          typeof l.sortDescIcon == `function` ? e(i) : e(a, -1);
                        }),
                          s(e, n);
                      },
                      p = (e) => {
                        var t = _(),
                          n = V(t);
                        c(n, () => l.sortDefaultIcon), s(e, t);
                      },
                      m = (e) => {
                        var n = Gn();
                        f(n, () => kn, !0), t(n), s(e, n);
                      };
                    d(a, (e) => {
                      C(xe) === r && C(ye) === `asc`
                        ? e(o)
                        : C(xe) === r && C(ye) === `desc`
                          ? e(u, 1)
                          : typeof l.sortDefaultIcon == `function`
                            ? e(p, 2)
                            : e(m, -1);
                    }),
                      s(e, i);
                  },
                  $$slots: { default: !0 },
                });
              }
              t(i), s(e, i);
            },
            O = W(() => Se(r));
          d(T, (e) => {
            C(O) && e(E);
          });
          var k = z(T, 2),
            ee = (e) => {
              var n = Yn(),
                r = D(n),
                i = (e) => {
                  var n = qn(),
                    r = V(n);
                  {
                    let e = W(() => l.searchConfig?.placeholder ?? `Search…`),
                      t = W(() => l.searchConfig?.testId ?? ``),
                      n = W(() => l.searchConfig?.placeholder ?? `Search`);
                    S(
                      Oe(r, {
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
                          return C(n);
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
                  var i = z(r, 2),
                    a = D(i);
                  {
                    let e = (e) => {
                        var t = _(),
                          n = V(t);
                        f(n, () => me), s(e, t);
                      },
                      t = W(() => l.labels?.closeSearch ?? `Close search`);
                    Y(a, {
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
                  t(i), s(e, n);
                },
                a = (e) => {
                  var n = Jn(),
                    r = D(n);
                  {
                    let e = (e) => {
                        var t = _(),
                          n = V(t);
                        f(n, () => An), s(e, t);
                      },
                      t = W(() => l.searchConfig?.placeholder ?? `Search`),
                      n = W(() => l.searchConfig?.testId && `${l.searchConfig.testId}-trigger`);
                    Y(r, {
                      variant: `ghost`,
                      iconOnly: !0,
                      get ariaLabel() {
                        return C(t);
                      },
                      get testId() {
                        return C(n);
                      },
                      onclick: Ye,
                      icon: e,
                      $$slots: { icon: !0 },
                    });
                  }
                  t(n),
                    S(
                      n,
                      (e) => H(Ue, e),
                      () => C(Ue),
                    ),
                    s(e, n);
                };
              d(r, (e) => {
                C(Ge) ? e(i) : e(a, -1);
              }),
                t(n),
                s(e, n);
            };
          d(k, (e) => {
            C(ze) && C(We) && r === C(oe).length - 1 && e(ee);
          }),
            t(m),
            t(o),
            P(
              (e, t) => {
                (u = G(o, 1, `table-header svelte-140xfvp`, null, u, {
                  "table-header-sticky": C(Ee),
                  "table-col-highlighted": C(a)?.highlighted === !0,
                })),
                  N(o, `role`, e),
                  N(o, `aria-sort`, t),
                  N(o, `data-pw`, C(a)?.testId ?? null),
                  N(o, `testid`, C(a)?.testId ?? null),
                  (p = w(o, ``, p, {
                    "text-align": C(a)?.align ?? null,
                    width: C(a)?.width ?? null,
                    "max-width": C(a)?.maxWidth ?? null,
                  })),
                  (h = w(m, ``, h, {
                    "justify-content":
                      C(a)?.align === `right` ? `flex-end` : C(a)?.align === `center` ? `center` : null,
                  }));
              },
              [
                () => $(`columnheader`),
                () => (Se(r) ? (C(xe) === r ? (C(ye) === `asc` ? `ascending` : `descending`) : `none`) : null),
              ],
            ),
            s(e, o);
        },
      ),
        t(k),
        t(T);
      var J = z(T),
        pe = D(J),
        he = (e) => {
          var n = Zn(),
            r = D(n),
            i = D(r);
          c(
            i,
            () => l.empty,
            () => ({ reason: C(zt), searchTerm: C(Rt) }),
          ),
            t(r),
            t(n),
            P(
              (e, t) => {
                N(n, `role`, e), N(r, `role`, t), N(r, `colspan`, C(oe).length + +!!C(Bt) + +!!ne());
              },
              [() => $(`row`), () => $(`cell`)],
            ),
            s(e, n);
        },
        ge = (n) => {
          var i = _(),
            a = V(i);
          re(
            a,
            19,
            () => C(ut),
            (e) => C(Dt).get(e) ?? e,
            (n, i, a) => {
              let o = W(() => C(a) + C(_t)),
                u = W(() => C(K).get(C(i)) ?? C(o)),
                f = W(() => C(de).get(C(i)) ?? `row ${C(u) + 1}`),
                p = W(() => C(Et).get(C(i)) ?? String(C(o))),
                m = W(() => C(Bt) && St(C(p))),
                h = W(() => C(Bt) && Ct(C(p)));
              var g = ir();
              let v;
              var y = D(g),
                x = (e) => {
                  var n = $n(),
                    r = D(n),
                    a = (e) => {
                      var t = Qn();
                      s(e, t);
                    };
                  d(r, (e) => {
                    F() && e(a);
                  });
                  var o = z(r);
                  {
                    let e = W(() => l.labels?.selectRow?.(C(p)) ?? `Select row ${C(p) || `non-selectable`}`),
                      t = W(() => C(Pt).get(C(i)));
                    tt(o, {
                      text: ``,
                      get ariaLabel() {
                        return C(e);
                      },
                      controlled: !0,
                      get checked() {
                        return C(h);
                      },
                      get disabled() {
                        return C(m);
                      },
                      get attributes() {
                        return C(t);
                      },
                      onclick: () => At(C(p)),
                    });
                  }
                  t(n),
                    P((e) => N(n, `role`, e), [() => $(`cell`)]),
                    b(`click`, n, (e) => e.stopPropagation()),
                    b(`keydown`, n, (e) => e.stopPropagation()),
                    s(e, n);
                };
              d(y, (e) => {
                C(Bt) && e(x);
              });
              var S = z(y),
                T = (e) => {
                  var n = tr(),
                    r = D(n),
                    i = (e) => {
                      var t = er(),
                        n = I(t, !0);
                      P(() => q(n, A())), s(e, t);
                    };
                  d(r, (e) => {
                    F() && e(i);
                  });
                  var o = z(r),
                    c = I(o, !0);
                  t(n),
                    P(
                      (e, t) => {
                        N(n, `role`, e), q(c, t);
                      },
                      [() => $(`cell`), () => gt(C(a))],
                    ),
                    s(e, n);
                };
              d(S, (e) => {
                ne() && e(T);
              });
              var E = z(S);
              re(
                E,
                17,
                () => C(i),
                e,
                (e, n, a) => {
                  let f = (e) => {
                      var f = nr();
                      let v;
                      var y = D(f),
                        b = (e) => {
                          var t = _(),
                            n = V(t);
                          c(
                            n,
                            () => C(p).cell,
                            () => C(m),
                            () => C(o),
                            () => C(u),
                          ),
                            s(e, t);
                        },
                        x = (e) => {
                          var t = _(),
                            a = V(t);
                          {
                            let e = W(
                              () =>
                                l.labels?.cellEditor?.(C(g), C(de).get(C(i)) ?? `row ${C(u) + 1}`)?.trim() ||
                                `${C(g)} for ${C(de).get(C(i)) ?? `row ${C(u) + 1}`}`,
                            );
                            r(
                              a,
                              () => l.builtinCell,
                              (t, r) => {
                                r(t, {
                                  get column() {
                                    return C(p);
                                  },
                                  get value() {
                                    return C(n);
                                  },
                                  get rowIndex() {
                                    return C(o);
                                  },
                                  get originalIndex() {
                                    return C(u);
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
                          s(e, t);
                        },
                        S = (e) => {
                          var t = _(),
                            r = V(t);
                          c(
                            r,
                            () => l.cell,
                            () => C(n),
                            () => C(o),
                            () => a,
                            () => C(u),
                          ),
                            s(e, t);
                        },
                        w = (e) => {
                          var t = R();
                          P(() => q(t, C(n))), s(e, t);
                        };
                      d(y, (e) => {
                        C(p) && typeof C(p).cell == `function` && C(m)
                          ? e(b)
                          : typeof l.builtinCell == `function` &&
                              C(p)?.type &&
                              C(p).type !== `text` &&
                              C(p).type !== `custom`
                            ? e(x, 1)
                            : typeof l.cell == `function`
                              ? e(S, 2)
                              : e(w, -1);
                      }),
                        t(f),
                        P(() => {
                          (v = G(f, 1, j(ee() ? `scrollable-content` : ``), `svelte-140xfvp`, v, {
                            "table-cell-clamp": C(p)?.maxWidth && C(h),
                          })),
                            N(f, `data-pw`, C(p)?.testId ? `${C(p).testId}-cell-${C(o)}` : null),
                            N(f, `testid`, C(p)?.testId ? `${C(p).testId}-cell-${C(o)}` : null);
                        }),
                        s(e, f);
                    },
                    p = W(() => l.columns?.[a]),
                    m = W(() => C(fe)?.get(C(i))),
                    h = W(() => typeof C(n) == `string` || typeof C(n) == `number` || typeof C(n) == `boolean`),
                    g = W(() => C(oe)[a] ?? ``);
                  var v = rr();
                  let y, b;
                  var x = D(v),
                    S = (e) => {
                      var t = er(),
                        n = I(t, !0);
                      P(() => q(n, C(g))), s(e, t);
                    };
                  d(x, (e) => {
                    F() && e(S);
                  }),
                    f(z(x)),
                    t(v),
                    P(
                      (e, t, n, r) => {
                        (y = G(v, 1, `table-content svelte-140xfvp`, null, y, {
                          "table-col-highlighted": C(p)?.highlighted === !0,
                        })),
                          N(v, `role`, e),
                          N(v, `data-pw`, t),
                          N(v, `testid`, n),
                          N(v, `title`, r),
                          (b = w(v, ``, b, {
                            "text-align": C(p)?.align ?? null,
                            width: C(p)?.width ?? null,
                            "max-width": C(p)?.maxWidth ?? null,
                          }));
                      },
                      [
                        () => $(`cell`),
                        () => (typeof l.getCellTestId == `function` ? l.getCellTestId(U(C(i)), C(n), C(o)) : null),
                        () => (typeof l.getCellTestId == `function` ? l.getCellTestId(U(C(i)), C(n), C(o)) : null),
                        () => (C(p)?.maxWidth && C(h) ? String(C(n)) : null),
                      ],
                    ),
                    s(e, v);
                },
              ),
                t(g),
                P(
                  (e, t, n, r) => {
                    (v = G(g, 1, `table-row svelte-140xfvp`, null, v, {
                      "table-row-clickable": C(X),
                      "table-row-selected": C(h),
                      "table-summary-row": ie() !== null && C(u) === ie(),
                    })),
                      N(g, `role`, e),
                      N(g, `aria-label`, t),
                      N(g, `data-pw`, n),
                      N(g, `testid`, r),
                      N(g, `tabindex`, C(X) ? 0 : null);
                  },
                  [
                    () => $(`row`),
                    () => (C(X) ? (l.labels?.rowAction?.(C(f)) ?? C(f)) : null),
                    () => (typeof l.getRowTestId == `function` ? l.getRowTestId(U(C(i)), C(o)) : null),
                    () => (typeof l.getRowTestId == `function` ? l.getRowTestId(U(C(i)), C(o)) : null),
                  ],
                ),
                b(`click`, g, function (...e) {
                  (C(X) ? (e) => we(e, C(o), C(i), C(u)) : null)?.apply(this, e);
                }),
                b(`keydown`, g, function (...e) {
                  (C(X) ? (e) => Te(e, C(o), C(i), C(u)) : null)?.apply(this, e);
                }),
                s(n, g);
            },
          ),
            s(n, i);
        };
      d(pe, (e) => {
        C(et).length === 0 && typeof l.empty == `function` ? e(he) : e(ge, -1);
      }),
        t(J),
        t(v),
        t(g),
        n(g, (e) => Fe?.(e)),
        t(p);
      var _e = z(p, 2),
        ve = (e) => {
          var n = ar(),
            r = D(n);
          c(r, () => l.paginatorSlot), t(n), s(e, n);
        },
        De = (e) => {
          var n = cr(),
            r = D(n),
            i = I(r, !0),
            a = z(r, 2),
            o = (e) => {
              var n = sr(),
                r = D(n),
                i = (e) => {
                  var n = or(),
                    r = D(n);
                  {
                    let e = W(() => C(ft).map((e) => ({ id: String(e), label: String(e) }))),
                      t = W(() => [String(C(at))]),
                      n = W(() => l.pagination.isLoading ?? !1),
                      i = W(() => l.labels?.rowsPerPage ?? `Rows per page`),
                      a = W(() => l.pagination.testId && `${l.pagination.testId}-page-size`);
                    Me(r, {
                      get items() {
                        return C(e);
                      },
                      get value() {
                        return C(t);
                      },
                      get disabled() {
                        return C(n);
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
                  t(n), s(e, n);
                };
              d(r, (e) => {
                !C(pt) && C(ft).length > 0 && e(i);
              });
              var a = z(r, 2),
                o = (e) => {
                  {
                    let t = W(() => l.labels?.pageNavigation ?? (m() ? `${m()} pagination` : `Pagination`)),
                      n = W(() => l.pagination.hasMore ?? !1),
                      r = W(() => l.pagination.isLoading ?? !1),
                      i = W(() => l.pagination.testId && `${l.pagination.testId}-pages`);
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
                        return l.pagination.prevButtonTestId;
                      },
                      get nextButtonTestId() {
                        return l.pagination.nextButtonTestId;
                      },
                      onchange: Q,
                      get onloadmore() {
                        return l.pagination.onLoadMore;
                      },
                    });
                  }
                };
              d(a, (e) => {
                C(mt) || e(o);
              }),
                t(n),
                s(e, n);
            };
          d(a, (e) => {
            (C(pt) && C(mt)) || e(o);
          }),
            t(n),
            P(() => {
              N(n, `data-pw`, l.pagination.testId ?? null),
                N(n, `testid`, l.pagination.testId ?? null),
                N(
                  r,
                  `data-pw`,
                  l.pagination.rangeTestId ??
                    (typeof l.testId == `string`
                      ? `${l.testId}-paginator-range`
                      : l.pagination?.testId
                        ? `${l.pagination.testId}-range`
                        : null),
                ),
                N(
                  r,
                  `testid`,
                  l.pagination.rangeTestId ??
                    (typeof l.testId == `string`
                      ? `${l.testId}-paginator-range`
                      : l.pagination?.testId
                        ? `${l.pagination.testId}-range`
                        : null),
                ),
                q(i, C(dt));
            }),
            s(e, n);
        };
      d(_e, (e) => {
        typeof l.paginatorSlot == `function`
          ? e(ve)
          : l.pagination &&
            (C(st) > 1 || l.pagination.hasMore || l.pagination.showFooterOnSinglePage || (C(pt) && C(mt))) &&
            e(De, 1);
      }),
        t(o),
        P(
          (e, t, n, r, i) => {
            (u = G(
              o,
              1,
              `table-container ${O() ? `scrollable-table` : ``} ${l.classes ?? `` ?? ``}`,
              `svelte-140xfvp`,
              u,
              { "table-mobile-cards": F() },
            )),
              N(o, `role`, C(ke) !== null && C(Ae) ? `group` : null),
              N(o, `aria-label`, C(Ae) ? C(ke) : null),
              N(o, `data-pw`, l.testId),
              N(o, `testid`, l.testId),
              (h = G(p, 1, `table-scroll-shell svelte-140xfvp`, null, h, {
                "scrollable-left": C(je),
                "scrollable-right": C(Ne),
              })),
              N(g, `tabindex`, te() && C(ke) !== null && C(Pe) ? 0 : null),
              N(g, `role`, C(ke) === null ? null : `group`),
              N(g, `aria-label`, C(ke)),
              N(v, `role`, e),
              N(T, `role`, t),
              (E = G(T, 1, `svelte-140xfvp`, null, E, { "mobile-controls": n })),
              N(k, `role`, r),
              N(J, `role`, i);
          },
          [
            () => $(`table`),
            () => $(`rowgroup`),
            () => (C(Bt) && !C(Vt)) || (C(ze) && C(We)) || C(oe).some((e, t) => Se(t) || !!l.columns?.[t]?.tooltip),
            () => $(`row`),
            () => $(`rowgroup`),
          ],
        ),
        s(a, o);
    };
  d(Yt, (e) => {
    (C(oe).length !== 0 || C(le).length !== 0) && e(Xt);
  }),
    s(a, Ht),
    g();
}
l([`input`, `click`, `keydown`]);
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
function Ar(e, n) {
  o(n, !0);
  let r = T(!1);
  ne(() => {
    fe().then(() => {
      H(r, !0);
    });
  });
  let a = W(pe),
    c = W(() => J.url.searchParams.get(`status`) ?? `all`),
    l = W(() => J.url.searchParams.get(`type`) ?? `all`),
    u = W(() => J.url.searchParams.get(`cat`) ?? `all`),
    f = W(() => J.url.searchParams.get(`q`) ?? ``),
    p = W(() => [C(c)]),
    h = W(() => [C(l)]),
    v = W(() => [C(u)]),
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
          C(a)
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
          C(a)
            .map((e) => e.category)
            .filter(Boolean)
            .sort(),
        ),
      ].map((e) => ({ id: e, label: e })),
    ]),
    S = W(() => {
      let e = [...C(a)];
      if (
        (C(c) !== `all` && (e = e.filter((e) => e.urlStatus === C(c))),
        C(l) !== `all` && (e = e.filter((e) => e.type === C(l))),
        C(u) !== `all` && (e = e.filter((e) => e.category === C(u))),
        C(f).trim())
      ) {
        let t = C(f).trim().toLowerCase();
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
    E = [`Tool`, `Type`, `Status`, `Verified`, `Source`, `Category`],
    O = W(() =>
      C(S).map((e) => [
        e.name ?? null,
        e.type ?? null,
        e.urlStatus ?? null,
        e.verification ?? null,
        e.videoTitle || e.videoId || null,
        e.category ?? null,
      ]),
    );
  function k(e, t) {
    let n = new URLSearchParams(J.url.searchParams.toString());
    t === `all` || t === `` ? n.delete(e) : n.set(e, t), de(`/tools?${n.toString()}`, { replace: !0, reset: !1 });
  }
  function ee(e) {
    k(`q`, e);
  }
  function te(e) {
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
  function A(e) {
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
  function j(e) {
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
  var L = D(F);
  we(L, {
    get items() {
      return M;
    },
  });
  var ae = z(L, 2),
    R = D(ae),
    se = z(D(R), 2),
    ce = (e) => {
      var n = hr(),
        r = D(n),
        i = z(r),
        o = (e) => {
          var t = mr(),
            n = I(t);
          P(() => q(n, `of ${C(a).length ?? ``}`)), s(e, t);
        };
      d(i, (e) => {
        C(S).length !== C(a).length && e(o);
      });
      var c = z(i);
      t(n),
        P(() => {
          q(r, `${C(S).length ?? ``} `), q(c, ` ${C(S).length === 1 ? `tool` : `tools`}`);
        }),
        s(e, n);
    };
  d(se, (e) => {
    C(r) && e(ce);
  }),
    t(R);
  var B = z(R, 2),
    le = D(B),
    G = D(le);
  Oe(G, {
    get value() {
      return C(f);
    },
    placeholder: `Search tools…`,
    oninput: (e) => ee(e),
    classes: `tools-search-input`,
  }),
    t(le);
  var K = z(le, 2),
    ue = z(D(K), 2),
    Y = D(ue);
  Me(Y, {
    get items() {
      return y;
    },
    get value() {
      return C(p);
    },
    onchange: (e) => k(`status`, e[0] ?? `all`),
    placeholder: `All statuses`,
  }),
    t(ue),
    t(K);
  var me = z(K, 2),
    _e = z(D(me), 2),
    ve = D(_e);
  Me(ve, {
    get items() {
      return C(b);
    },
    get value() {
      return C(h);
    },
    onchange: (e) => k(`type`, e[0] ?? `all`),
    placeholder: `All types`,
    searchable: !0,
  }),
    t(_e),
    t(me);
  var ye = z(me, 2),
    be = z(D(ye), 2),
    xe = D(be);
  Me(xe, {
    get items() {
      return C(x);
    },
    get value() {
      return C(v);
    },
    onchange: (e) => k(`cat`, e[0] ?? `all`),
    placeholder: `All categories`,
    searchable: !0,
  }),
    t(be),
    t(ye),
    t(B),
    t(ae);
  var Te = z(ae, 2),
    X = (e) => {
      Ce(e, {});
    },
    Ee = (e) => {
      var n = Or(),
        r = V(n);
      pr(D(r), {
        get tableHeaders() {
          return E;
        },
        get tableData() {
          return C(O);
        },
        sortable: !1,
        stickyHeader: !0,
        isTableScrollable: !0,
        classes: `tools-table-override`,
        cell: (e, n = i, r = i, a = i) => {
          let o = W(() => C(S)[r()]);
          var c = _(),
            l = V(c),
            u = (e) => {
              var n = yr(),
                r = D(n),
                i = (e) => {
                  var n = gr(),
                    r = D(n);
                  ie(),
                    t(n),
                    P(() => {
                      N(n, `href`, C(o).url), N(n, `title`, C(o).url), q(r, `${C(o).name ?? ``} `);
                    }),
                    s(e, n);
                },
                a = (e) => {
                  var t = _r(),
                    n = I(t, !0);
                  P(() => q(n, C(o)?.name)), s(e, t);
                };
              d(r, (e) => {
                C(o)?.url ? e(i) : e(a, -1);
              });
              var c = z(r, 2),
                l = (e) => {
                  var t = vr(),
                    n = I(t, !0);
                  P(() => q(n, C(o).description)), s(e, t);
                };
              d(c, (e) => {
                C(o)?.description && e(l);
              }),
                t(n),
                s(e, n);
            },
            f = (e) => {
              var t = _(),
                n = V(t),
                r = (e) => {
                  he(e, {
                    get text() {
                      return C(o).type;
                    },
                  });
                },
                i = (e) => {
                  var t = br();
                  s(e, t);
                };
              d(n, (e) => {
                C(o)?.type ? e(r) : e(i, -1);
              }),
                s(e, t);
            },
            p = (e) => {
              var n = xr(),
                r = D(n);
              {
                let e = W(() => j(C(o)?.urlStatus ?? ``));
                he(r, {
                  get text() {
                    return C(e);
                  },
                });
              }
              t(n),
                P(
                  (e, t, r, i) =>
                    w(
                      n,
                      `--pill-background:${e ?? ``};--pill-color:${t ?? ``};--pill-hover-background:${r ?? ``};--pill-hover-color:${i ?? ``}`,
                    ),
                  [
                    () => A(C(o)?.urlStatus ?? ``),
                    () => te(C(o)?.urlStatus ?? ``),
                    () => A(C(o)?.urlStatus ?? ``),
                    () => te(C(o)?.urlStatus ?? ``),
                  ],
                ),
                s(e, n);
            },
            m = (e) => {
              var t = _(),
                n = V(t),
                r = (e) => {
                  Se(e, {
                    get score() {
                      return C(o).verification;
                    },
                  });
                },
                i = (e) => {
                  var t = br();
                  s(e, t);
                };
              d(n, (e) => {
                C(o)?.verification ? e(r) : e(i, -1);
              }),
                s(e, t);
            },
            h = (e) => {
              var t = _(),
                n = V(t),
                r = (e) => {
                  var t = Sr(),
                    n = I(t, !0);
                  P(
                    (e) => {
                      N(t, `href`, e), q(n, C(o).videoTitle || C(o).videoId);
                    },
                    [() => `/video/${encodeURIComponent(C(o).videoId)}`],
                  ),
                    s(e, t);
                },
                i = (e) => {
                  var t = br();
                  s(e, t);
                };
              d(n, (e) => {
                C(o)?.videoId ? e(r) : e(i, -1);
              }),
                s(e, t);
            },
            g = (e) => {
              var t = _(),
                n = V(t),
                r = (e) => {
                  ge(e, {
                    get cat() {
                      return C(o).category;
                    },
                  });
                },
                i = (e) => {
                  var t = br();
                  s(e, t);
                };
              d(n, (e) => {
                C(o)?.category ? e(r) : e(i, -1);
              }),
                s(e, t);
            };
          d(l, (e) => {
            a() === 0
              ? e(u)
              : a() === 1
                ? e(f, 1)
                : a() === 2
                  ? e(p, 2)
                  : a() === 3
                    ? e(m, 3)
                    : a() === 4
                      ? e(h, 4)
                      : a() === 5 && e(g, 5);
          }),
            s(e, c);
        },
        empty: (e) => {
          {
            let t = W(() => (C(a).length === 0 ? `No tools found` : `No tools match your filters`)),
              n = W(() =>
                C(a).length === 0
                  ? `Tools will appear here once the data loads.`
                  : `Try adjusting your search or filter criteria.`,
              );
            Ie(e, {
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
        t(r);
      var o = z(r, 2),
        c = D(o),
        l = (e) => {
          {
            let t = W(() => (C(a).length === 0 ? `No tools found` : `No tools match your filters`)),
              n = W(() =>
                C(a).length === 0
                  ? `Tools will appear here once the data loads.`
                  : `Try adjusting your search or filter criteria.`,
              );
            Ie(e, {
              get title() {
                return C(t);
              },
              get description() {
                return C(n);
              },
            });
          }
        },
        u = (e) => {
          var n = _(),
            r = V(n);
          re(
            r,
            17,
            () => C(S),
            (e) => e.name + e.videoId,
            (e, n) => {
              var r = Dr(),
                i = D(r),
                a = D(i),
                o = D(a),
                c = (e) => {
                  var r = Cr(),
                    i = D(r);
                  ie(),
                    t(r),
                    P(() => {
                      N(r, `href`, C(n).url), q(i, `${C(n).name ?? ``} `);
                    }),
                    s(e, r);
                },
                l = (e) => {
                  var t = wr(),
                    r = I(t, !0);
                  P(() => q(r, C(n).name)), s(e, t);
                };
              d(o, (e) => {
                C(n).url ? e(c) : e(l, -1);
              }),
                t(a);
              var u = z(a, 2),
                f = I(u, !0);
              t(i);
              var p = z(i, 2),
                m = (e) => {
                  var t = Tr(),
                    r = I(t, !0);
                  P(() => q(r, C(n).description)), s(e, t);
                };
              d(p, (e) => {
                C(n).description && e(m);
              });
              var h = z(p, 2),
                g = D(h),
                _ = (e) => {
                  he(e, {
                    get text() {
                      return C(n).type;
                    },
                  });
                };
              d(g, (e) => {
                C(n).type && e(_);
              });
              var v = z(g, 2),
                y = (e) => {
                  ge(e, {
                    get cat() {
                      return C(n).category;
                    },
                  });
                };
              d(v, (e) => {
                C(n).category && e(y);
              });
              var b = z(v, 2),
                x = (e) => {
                  var r = Er(),
                    i = z(D(r));
                  t(r),
                    P(
                      (e) => {
                        N(r, `href`, e), q(i, ` ${(C(n).videoTitle || `Source video`) ?? ``}`);
                      },
                      [() => `/video/${encodeURIComponent(C(n).videoId)}`],
                    ),
                    s(e, r);
                };
              d(b, (e) => {
                C(n).videoId && e(x);
              }),
                t(h),
                t(r),
                P(
                  (e, t, n, r) => {
                    w(
                      u,
                      `color:${e ?? ``};background:${t ?? ``};border-color:color-mix(in srgb,${n ?? ``} 30%,transparent)`,
                    ),
                      q(f, r);
                  },
                  [
                    () => te(C(n).urlStatus),
                    () => A(C(n).urlStatus),
                    () => te(C(n).urlStatus),
                    () => j(C(n).urlStatus),
                  ],
                ),
                s(e, r);
            },
          ),
            s(e, n);
        };
      d(c, (e) => {
        C(S).length === 0 ? e(l) : e(u, -1);
      }),
        t(o),
        s(e, n);
    };
  d(Te, (e) => {
    C(r) ? e(Ee, -1) : e(X);
  }),
    t(F),
    s(e, F),
    g();
}
export { Ar as component };
