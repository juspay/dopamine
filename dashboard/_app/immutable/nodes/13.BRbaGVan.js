import { t as e } from "../chunks/P3Pd_6ND.js";
import {
  A as t,
  At as n,
  Dt as r,
  Et as i,
  F as a,
  H as o,
  I as s,
  J as c,
  K as l,
  M as u,
  N as d,
  O as f,
  P as p,
  Q as m,
  S as h,
  T as g,
  Tt as _,
  U as v,
  W as y,
  X as b,
  Y as x,
  a as S,
  at as C,
  b as w,
  bt as T,
  et as E,
  f as D,
  ft as O,
  ht as k,
  i as A,
  k as j,
  kt as M,
  m as N,
  mt as P,
  nt as F,
  q as I,
  r as L,
  rt as R,
  t as z,
  tt as B,
  u as V,
  vt as H,
  w as U,
  wt as W,
  x as G,
  z as K,
} from "../chunks/BKwz_nvs.js";
import "../chunks/rK8GScyv.js";
import { t as q } from "../chunks/B7cbjud-.js";
import { c as ee, n as J } from "../chunks/Cp8cBDAh.js";
import { a as Y, c as te, d as ne, f as re, l as ie, p as ae, r as oe, t as se, u as ce } from "../chunks/DaeDngYe.js";
import { t as le } from "../chunks/D-hO4Nhs.js";
import { n as ue, t as de } from "../chunks/DsmJiE0o.js";
import { t as fe } from "../chunks/BUwSvgKs.js";
import { n as pe, r as X, t as me } from "../chunks/-mHhEAjd.js";
import { r as he, t as ge } from "../chunks/CLd-M03W.js";
import { t as _e } from "../chunks/D3SttYcm.js";
import { t as ve } from "../chunks/DGeM-E2o.js";
import { l as ye, o as be, s as xe, t as Se, u as Ce } from "../chunks/Bl0eYjtW.js";
import { t as we } from "../chunks/BfrR8zlL.js";
import { t as Z } from "../chunks/DkpxtNth.js";
var Te = y(`<details><summary><!></summary> <!></details>`),
  Ee = y(`<div role="button"><!></div>`),
  De = y(`<!> <div><div class="accordion-content svelte-1iqrk4i"><!></div></div>`, 1);
function Q(e, t) {
  let a = l();
  i(t, !0);
  let c = z(t, `native`, 3, !1),
    u = z(t, `element`, 15),
    f = z(t, `expand`, 15, !1),
    p = z(t, `disabled`, 3, !1),
    m = z(t, `lazy`, 3, !1),
    g = W(() => t.panelId ?? `accordion-panel-${a}`),
    y = `accordion-trigger-${a}`,
    b = !1,
    w = W(() => ((!m() || f()) && (b = !0), b));
  function T() {
    p() || (f(!f()), t.ontoggle?.(f()));
  }
  var O = v(),
    k = B(O),
    j = (e) => {
      var i = Te(),
        a = (e) => t.ontoggle?.(e.currentTarget.open);
      D(
        i,
        () => ({ ...t.nativeAttrs, class: t.classes ?? ``, "data-pw": t.testId, ontoggle: a }),
        void 0,
        void 0,
        void 0,
        `svelte-1iqrk4i`,
      );
      var c = E(i),
        l = (e) => {
          p() && e.preventDefault();
        };
      D(
        c,
        () => ({
          ...t.summaryAttrs,
          class: t.triggerClasses ?? ``,
          "aria-disabled": p() || null,
          tabindex: p() ? -1 : null,
          onclick: l,
        }),
        void 0,
        void 0,
        void 0,
        `svelte-1iqrk4i`,
      );
      var d = E(c);
      s(
        d,
        () => t.trigger ?? r,
        () => ({ expanded: f() }),
      ),
        n(c);
      var m = R(c, 2);
      s(m, () => t.children ?? r),
        n(i),
        h(i, () => t.attachment),
        S(
          i,
          (e) => u(e),
          () => u(),
        ),
        A(`open`, `toggle`, i, f, f),
        o(e, i);
    },
    M = (e) => {
      var i = De(),
        a = B(i),
        c = (e) => {
          var r = Ee();
          let i;
          var a = E(r);
          s(
            a,
            () => t.trigger,
            () => ({ expanded: f() }),
          ),
            n(r),
            P(() => {
              (i = G(r, 1, `accordion-trigger ${t.triggerClasses ?? `` ?? ``}`, `svelte-1iqrk4i`, i, {
                disabled: p(),
              })),
                N(r, `id`, y),
                N(r, `tabindex`, p() ? -1 : 0),
                N(r, `aria-expanded`, f()),
                N(r, `aria-controls`, C(g)),
                N(r, `aria-disabled`, p());
            }),
            x(`click`, r, T),
            x(`keydown`, r, (e) => {
              (e.key === `Enter` || e.key === ` `) && (e.preventDefault(), T());
            }),
            o(e, r);
        };
      d(a, (e) => {
        t.trigger && e(c);
      });
      var l = R(a, 2);
      let u;
      var h = E(l),
        _ = E(h);
      s(_, () => (C(w) ? t.children : null) ?? r),
        n(h),
        n(l),
        P(() => {
          N(l, `id`, C(g)),
            N(l, `role`, t.trigger ? `region` : null),
            N(l, `aria-labelledby`, t.trigger ? y : null),
            (u = G(l, 1, `accordion ${t.classes ?? `` ?? ``}`, `svelte-1iqrk4i`, u, { expanded: f() })),
            (l.inert = m() && !f()),
            N(l, `data-pw`, typeof t.testId == `string` ? t.testId : null),
            N(l, `testid`, typeof t.testId == `string` ? t.testId : null);
        }),
        o(e, i);
    };
  d(k, (e) => {
    c() ? e(j) : e(M, -1);
  }),
    o(e, O),
    _();
}
c([`click`, `keydown`]);
var Oe = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M10 12L6 8L10 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`,
  ke = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M6 4L10 8L6 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`,
  Ae = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <polyline points="18 15 12 9 6 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`,
  je = y(`<button type="button" class="tabs-arrow tabs-arrow-start svelte-rox494"><!></button>`),
  $ = y(`<div class="tabs-section-label svelte-rox494" aria-hidden="true"> </div>`),
  Me = y(`<span class="tabs-item-label"> </span>`),
  Ne = y(`<span aria-hidden="true"></span>`),
  Pe = y(`<!> <!> <!>`, 1),
  Fe = y(`<!> <!>`, 1),
  Ie = y(`<span class="tabs-indicator svelte-rox494" aria-hidden="true"></span>`),
  Le = y(`<button type="button" class="tabs-arrow tabs-arrow-end svelte-rox494"><!></button>`),
  Re = y(`<div><!> <!> <!></div>`);
function ze(e, t) {
  i(t, !0);
  let r = z(t, `activeIndex`, 15, 0),
    a = z(t, `disabled`, 3, !1),
    c = z(t, `orientation`, 3, `horizontal`),
    l = z(t, `activationMode`, 3, `automatic`),
    p = z(t, `loop`, 3, !0),
    m = z(t, `navigation`, 3, !1),
    y = W(() => c() === `vertical`),
    b = W(
      () =>
        m() &&
        Array.isArray(t.items) &&
        t.items.length > 0 &&
        t.items.every((e) => typeof e == `object` && typeof e.href == `string` && e.href.length > 0),
    ),
    S = W(() => t.items.length > 0 && typeof t.items.at(0) == `object`);
  function O(e) {
    return typeof e == `object` ? e : null;
  }
  function k(e) {
    return typeof e == `string` ? e : e.label;
  }
  function A(e, t) {
    return typeof e == `object` ? e.key : String(t);
  }
  function M(e) {
    if (a()) return !0;
    let n = t.items.at(e);
    return typeof n == `object` && n.disabled === !0;
  }
  let I = W(() =>
    C(S)
      ? typeof t.activeKey == `string`
        ? t.items.findIndex((e) => O(e)?.key === t.activeKey)
        : -1
      : Number.isInteger(r()) && r() >= 0 && r() < t.items.length
        ? r()
        : -1,
  );
  function L(e) {
    return e === C(I);
  }
  let U = T(null),
    q = W(() => (C(U) === null ? -1 : t.items.findIndex((e, t) => A(e, t) === C(U)))),
    ee = W(() => t.items.findIndex((e, t) => !M(t))),
    J = W(() => (a() ? -1 : C(q) >= 0 && !M(C(q)) ? C(q) : C(I) >= 0 && !M(C(I)) ? C(I) : C(ee))),
    Y = null,
    te = T(!1),
    ne = T(!1),
    re = T(!1),
    ie = T(!1),
    ae = T(0),
    oe = T(0),
    se = T(0),
    ce = T(0),
    le = T(!1),
    ue = W(() => (C(y) ? C(re) : C(te))),
    de = W(() => (C(y) ? C(ie) : C(ne))),
    fe = W(() => (t.dir === `rtl` || t.dir === `ltr` ? t.dir : null));
  function X() {
    return Y === null ? [] : Array.from(Y.querySelectorAll(`[role="tab"]`));
  }
  function me() {
    if (C(fe) !== null) return C(fe) === `rtl`;
    if (Y === null) return !1;
    let e = Y.closest(`[dir]`);
    if (e !== null) {
      let t = e.getAttribute(`dir`);
      if (t === `rtl` || t === `ltr`) return t === `rtl`;
    }
    return getComputedStyle(Y).direction === `rtl`;
  }
  function ye(e, t) {
    let n = e.parentElement,
      r = t ? e.clientHeight : e.clientWidth;
    if (n === null) return r;
    let i = getComputedStyle(n),
      a = getComputedStyle(e),
      o = i.display === `flex` || i.display === `inline-flex`,
      s = t
        ? i.flexDirection === `column` || i.flexDirection === `column-reverse`
        : i.flexDirection === `row` || i.flexDirection === `row-reverse`;
    if (!o || !s || Number.parseFloat(a.flexGrow) <= 0) return r;
    let c = (e) => Number.parseFloat(e) || 0,
      l = t ? c(i.paddingTop) + c(i.paddingBottom) : c(i.paddingLeft) + c(i.paddingRight),
      u = (t ? n.clientHeight : n.clientWidth) - l,
      d = Array.from(n.querySelectorAll(`:scope > .tabs-arrow`)),
      f = c(t ? i.rowGap : i.columnGap),
      p = d.reduce((e, n) => e + (t ? n.offsetHeight : n.offsetWidth), f * d.length),
      m = t ? c(a.borderTopWidth) + c(a.borderBottomWidth) : c(a.borderLeftWidth) + c(a.borderRightWidth),
      h = Math.min(r + p, Math.max(0, u - m)),
      g = t ? a.maxHeight : a.maxWidth;
    if (g !== `none`) {
      let e = g.endsWith(`%`) ? (c(g) * u) / 100 : g.endsWith(`px`) ? c(g) : NaN;
      if (!Number.isFinite(e)) return r;
      let n = t ? c(a.paddingTop) + c(a.paddingBottom) : c(a.paddingLeft) + c(a.paddingRight);
      h = Math.min(h, a.boxSizing === `border-box` ? Math.max(0, e - m) : e + n);
    }
    return h;
  }
  function be(e, t) {
    let n = 1 / 0,
      r = -1 / 0,
      i = (e) => Number.parseFloat(e) || 0;
    for (let a of Array.from(e.children)) {
      if (!(a instanceof HTMLElement) || a.classList.contains(`tabs-indicator`) || a.getClientRects().length === 0)
        continue;
      if (a.offsetParent !== e) return t ? e.scrollHeight : e.scrollWidth;
      let o = getComputedStyle(a),
        s = t ? a.offsetTop : a.offsetLeft,
        c = s + (t ? a.offsetHeight : a.offsetWidth),
        l = i(t ? o.marginTop : o.marginLeft),
        u = i(t ? o.marginBottom : o.marginRight);
      (n = Math.min(n, s, s - l)), (r = Math.max(r, c, c + u));
    }
    let a = getComputedStyle(e),
      o = t ? i(a.paddingTop) + i(a.paddingBottom) : i(a.paddingLeft) + i(a.paddingRight);
    return (Number.isFinite(n) ? Math.max(0, r - n) : 0) + o;
  }
  function xe() {
    if (Y === null) return;
    if (C(y)) {
      let { scrollTop: e, scrollHeight: t, clientHeight: n } = Y;
      if (n <= 0) return;
      if (be(Y, !0) <= ye(Y, !0) + 1) {
        H(re, !1), H(ie, !1);
        return;
      }
      H(re, e > 1), H(ie, e + n < t - 1);
      return;
    }
    let { scrollLeft: e, scrollWidth: t, clientWidth: n } = Y;
    if (n <= 0) return;
    if (be(Y, !1) <= ye(Y, !1) + 1) {
      H(te, !1), H(ne, !1);
      return;
    }
    let r = Math.max(0, t - n),
      i = Math.min(r, Math.max(0, getComputedStyle(Y).direction === `rtl` ? r + e : e));
    H(te, i > 1), H(ne, i < r - 1);
  }
  function Se() {
    if (Y === null || C(b)) {
      H(le, !1);
      return;
    }
    if ((C(y) ? Y.clientHeight : Y.clientWidth) <= 0) return;
    let e = Y.querySelector(`.tabs-item.active`);
    e === null
      ? (H(le, !1), H(ae, 0), H(oe, 0), H(se, 0), H(ce, 0))
      : (C(y)
          ? (H(se, e.offsetTop, !0), H(ce, e.offsetHeight, !0))
          : (H(ae, e.offsetLeft, !0), H(oe, e.offsetWidth, !0)),
        H(le, !0));
  }
  function Ce(e) {
    if (Y === null) return;
    let t = ge() ? `auto` : `smooth`;
    if (C(y)) {
      let n = Y.clientHeight * 0.6;
      Y.scrollBy({ top: e === `start` ? -n : n, behavior: t });
      return;
    }
    let n = Y.clientWidth * 0.6;
    Y.scrollBy({ left: e === `start` ? -n : n, behavior: t });
  }
  function we(e) {
    if (M(e)) return;
    let n = t.items.at(e);
    if (C(S)) {
      if (typeof n != `object` || n.key === t.activeKey) return;
      t.onkeychange?.(n.key);
    } else typeof n == `string` && e !== r() && (r(e), t.onchange?.(e, n));
  }
  function Z(e) {
    we(e);
  }
  function Te(e, t) {
    M(e) && t.preventDefault();
  }
  function Ee(e, t) {
    (t.key === `Enter` || t.key === ` `) && Te(e, t);
  }
  function De(e) {
    let n = t.items.at(e);
    (typeof n == `string` || typeof n == `object`) && (H(U, A(n, e), !0), X().at(e)?.focus());
  }
  function Q(e, n) {
    return pe(t.items.length, e, n, p(), M);
  }
  function ze(e) {
    return e === `start` ? t.items.findIndex((e, t) => !M(t)) : t.items.reduce((e, t, n) => (M(n) ? e : n), -1);
  }
  function Be(e, t) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || a()) return;
    if (e.key === `Enter` || e.key === ` `) {
      e.preventDefault(), we(t);
      return;
    }
    let n = !C(y) && me(),
      r = C(y) ? `ArrowDown` : n ? `ArrowLeft` : `ArrowRight`,
      i = C(y) ? `ArrowUp` : n ? `ArrowRight` : `ArrowLeft`,
      o;
    if (e.key === r) o = Q(t, 1);
    else if (e.key === i) o = Q(t, -1);
    else if (e.key === `Home`) o = ze(`start`);
    else if (e.key === `End`) o = ze(`end`);
    else return;
    e.preventDefault(), o < 0 || o === t || (De(o), l() === `automatic` && we(o));
  }
  function Ve(e) {
    let n = e.target;
    if (!(n instanceof HTMLElement)) return;
    let r = X().indexOf(n),
      i = t.items.at(r);
    r < 0 || (typeof i != `string` && typeof i != `object`) || H(U, A(i, r), !0);
  }
  function He(e) {
    let t = e.relatedTarget;
    if (!(t instanceof HTMLElement && X().includes(t))) {
      if (t === null && e.target instanceof HTMLElement) {
        let t = e.target,
          n = C(U);
        H(U, null),
          queueMicrotask(() => {
            !t.isConnected && C(U) === null && n !== null && (H(U, n, !0), We());
          });
      } else H(U, null);
    }
  }
  let Ue = null;
  function We() {
    let e = X(),
      n = he(Y),
      r = n instanceof HTMLElement && e.includes(n),
      i = t.items.at(C(I)),
      a = C(I) >= 0 && (typeof i == `string` || typeof i == `object`) ? A(i, C(I)) : null,
      o = a !== Ue;
    if (((Ue = a), C(J) < 0)) {
      r && n instanceof HTMLElement && n.blur(), H(U, null);
      return;
    }
    if (!r) {
      let e = Y?.getRootNode(),
        t = e instanceof ShadowRoot ? he(e.host) : null,
        r =
          n === Y?.ownerDocument.body ||
          (e instanceof ShadowRoot && n === null && (t === e.host || t === Y?.ownerDocument.body));
      if (C(U) === null || !r) {
        H(U, null);
        return;
      }
    }
    let s = o && C(I) >= 0 && !M(C(I)) ? C(I) : C(J),
      c = e.at(s);
    if (!(c instanceof HTMLElement)) return;
    let l = t.items.at(s);
    (typeof l == `string` || typeof l == `object`) && H(U, A(l, s), !0), he(c) !== c && c.focus();
  }
  function Ge(e) {
    (Y = e), xe(), Se(), We();
    let t = new ResizeObserver(() => {
        xe(), Se();
      }),
      n = [],
      r = () => {
        let r = [e, ...e.querySelectorAll(`.tabs-item, .tabs-section-label`)];
        for (let e of n) r.includes(e) || t.unobserve(e);
        for (let i of r) n.includes(i) || t.observe(i, { box: i === e ? `content-box` : `border-box` });
        n = r;
      },
      i = new MutationObserver(() => {
        r(), xe(), Se(), We();
      });
    return (
      i.observe(e, {
        childList: !0,
        subtree: !0,
        attributes: !0,
        attributeFilter: [`class`, `tabindex`, `aria-selected`, `aria-disabled`],
      }),
      r(),
      () => {
        i.disconnect(), t.disconnect(), (Y = null);
      }
    );
  }
  let Ke = W(() => [`tabs-wrapper`, t.classes ?? ``].filter((e) => e.length > 0).join(` `));
  var qe = Re();
  D(
    qe,
    () => ({
      class: C(Ke),
      ...(C(fe) === null ? {} : { dir: C(fe) }),
      "data-pw": t.testId,
      testID: t.testId,
      [V]: { disabled: a(), vertical: C(y) },
    }),
    void 0,
    void 0,
    void 0,
    `svelte-rox494`,
  );
  var Je = E(qe),
    Ye = (e) => {
      var r = je(),
        i = E(r),
        a = (e) => {
          var n = v(),
            r = B(n);
          s(r, () => t.scrollLeftIcon), o(e, n);
        },
        c = (e) => {
          var t = v(),
            n = B(t);
          f(n, () => (C(y) ? Ae : Oe)), o(e, t);
        };
      d(i, (e) => {
        typeof t.scrollLeftIcon == `function` ? e(a) : e(c, -1);
      }),
        n(r),
        P(() => N(r, `aria-label`, C(y) ? `Scroll tabs up` : `Scroll tabs left`)),
        x(`click`, r, () => Ce(`start`)),
        o(e, r);
    };
  d(Je, (e) => {
    C(ue) && e(Ye);
  });
  var Xe = R(Je, 2);
  g(
    Xe,
    () => (C(b) ? `nav` : `div`),
    !1,
    (e, n) => {
      h(e, () => Ge),
        D(
          e,
          () => ({
            class: `tabs-bar`,
            role: C(b) ? null : `tablist`,
            "aria-orientation": C(b) || !C(y) ? null : `vertical`,
            "aria-label": typeof t.ariaLabel == `string` ? t.ariaLabel : null,
            "data-orientation": c(),
            onscroll: xe,
            onfocusin: C(b) ? null : Ve,
            onfocusout: C(b) ? null : He,
            [V]: { "fade-left": C(te), "fade-right": C(ne), "fade-top": C(re), "fade-bottom": C(ie) },
          }),
          void 0,
          void 0,
          void 0,
          `svelte-rox494`,
        );
      var r = Fe(),
        i = B(r);
      j(
        i,
        19,
        () => t.items,
        (e, t) => (C(S) ? (O(e)?.key ?? t) : t),
        (e, n, r) => {
          let i = W(() => O(C(n))),
            a = W(() => k(C(n)));
          var l = Fe(),
            f = B(l),
            p = (e) => {
              var t = $(),
                n = F(t, !0);
              P(() => K(n, C(i).sectionLabel)), o(e, t);
            };
          d(f, (e) => {
            typeof C(i)?.sectionLabel == `string` && C(i).sectionLabel.length > 0 && e(p);
          });
          var m = R(f, 2);
          g(
            m,
            () => (C(b) ? `a` : `div`),
            !1,
            (e, n) => {
              D(
                e,
                (e, t, n, a, o, s) => ({
                  href: C(b) ? C(i)?.href : null,
                  class: `tabs-item`,
                  role: C(b) ? null : `tab`,
                  id: C(i)?.id,
                  "aria-controls": C(b) ? null : C(i)?.panelId,
                  "aria-selected": e,
                  "aria-current": t,
                  "aria-disabled": n,
                  tabindex: C(b) ? null : C(r) === C(J) ? 0 : -1,
                  "data-state": a,
                  "data-disabled": o,
                  "data-orientation": c(),
                  "data-pw": C(i)?.testId,
                  testID: C(i)?.testId,
                  onclick: C(b) ? (e) => Te(C(r), e) : () => Z(C(r)),
                  onkeydown: C(b) ? (e) => Ee(C(r), e) : (e) => Be(e, C(r)),
                  [V]: { active: s },
                }),
                [
                  () => (C(b) ? null : L(C(r))),
                  () => (C(b) && L(C(r)) ? `page` : null),
                  () => (M(C(r)) ? `true` : null),
                  () => (L(C(r)) ? `active` : `inactive`),
                  () => (M(C(r)) ? `` : null),
                  () => L(C(r)),
                ],
                void 0,
                void 0,
                `svelte-rox494`,
              );
              var l = v(),
                f = B(l),
                p = (e) => {
                  var n = v(),
                    c = B(n);
                  {
                    let e = W(() => ({
                      label: C(a),
                      index: C(r),
                      active: L(C(r)),
                      subtitle: C(i)?.subtitle,
                      icon: C(i)?.icon,
                      status: C(i)?.status,
                    }));
                    s(
                      c,
                      () => t.tab,
                      () => C(e),
                    );
                  }
                  o(e, n);
                },
                m = (e) => {
                  var t = Pe(),
                    n = B(t),
                    r = (e) => {
                      _e(e, {
                        inlineSvg: !0,
                        get src() {
                          return C(i).icon;
                        },
                        alt: ``,
                        fallback: ``,
                        classes: `tabs-item-icon`,
                      });
                    };
                  d(n, (e) => {
                    typeof C(i)?.icon == `string` && C(i).icon.length > 0 && e(r);
                  });
                  var s = R(n, 2);
                  u(
                    s,
                    () => C(a),
                    (e) => {
                      var t = Me(),
                        n = F(t, !0);
                      P(() => {
                        N(t, `data-text`, C(a)), K(n, C(a));
                      }),
                        o(e, t);
                    },
                  );
                  var c = R(s, 2),
                    l = (e) => {
                      var t = Ne();
                      P(() => G(t, 1, `tabs-item-status status-${C(i).status ?? ``}`, `svelte-rox494`)), o(e, t);
                    };
                  d(c, (e) => {
                    C(i)?.status && C(i).status !== `none` && e(l);
                  }),
                    o(e, t);
                };
              d(f, (e) => {
                typeof t.tab == `function` ? e(p) : e(m, -1);
              }),
                o(n, l);
            },
          ),
            o(e, l);
        },
      );
      var a = R(i, 2),
        l = (e) => {
          var t = Ie();
          P(() => w(t, C(y) ? `top: ${C(se)}px; height: ${C(ce)}px;` : `left: ${C(ae)}px; width: ${C(oe)}px;`)),
            o(e, t);
        };
      d(a, (e) => {
        C(le) && !C(b) && e(l);
      }),
        o(n, r);
    },
  );
  var Ze = R(Xe, 2),
    Qe = (e) => {
      var r = Le(),
        i = E(r),
        a = (e) => {
          var n = v(),
            r = B(n);
          s(r, () => t.scrollRightIcon), o(e, n);
        },
        c = (e) => {
          var t = v(),
            n = B(t);
          f(n, () => (C(y) ? ve : ke)), o(e, t);
        };
      d(i, (e) => {
        typeof t.scrollRightIcon == `function` ? e(a) : e(c, -1);
      }),
        n(r),
        P(() => N(r, `aria-label`, C(y) ? `Scroll tabs down` : `Scroll tabs right`)),
        x(`click`, r, () => Ce(`end`)),
        o(e, r);
    };
  d(Ze, (e) => {
    C(de) && e(Qe);
  }),
    n(qe),
    o(e, qe),
    _();
}
c([`click`]);
var Be = y(`<div></div>`),
  Ve = y(`<div class="label svelte-16tp3zi"><!></div>`),
  He = y(`<div role="progressbar"><!> <div><!></div> <!></div>`),
  Ue = y(`<div class="progress-header svelte-16tp3zi"><!> <!></div>`),
  We = y(`<div class="progress-note svelte-16tp3zi"><!></div>`),
  Ge = y(`<div class="progress-root svelte-16tp3zi"><!> <!> <!></div>`);
function Ke(e, r) {
  let i = (e) => {
      var i = He();
      N(i, `aria-valuemin`, 0), N(i, `aria-valuemax`, 100);
      var a = E(i),
        u = (e) => {
          var t = v(),
            n = B(t);
          s(n, () => r.leadingLabel), o(e, t);
        };
      d(a, (e) => {
        typeof r.leadingLabel == `function` && e(u);
      });
      var b = R(a, 2);
      let x;
      var S = E(b),
        T = (e) => {
          var n = v(),
            r = B(n);
          j(
            r,
            17,
            () => Array(C(g)),
            t,
            (e, t, n) => {
              var r = Be();
              let i;
              P(() => (i = G(r, 1, `segment svelte-16tp3zi`, null, i, { filled: n < C(y) }))), o(e, r);
            },
          ),
            o(e, n);
        },
        D = (e) => {
          var t = Be();
          let n, r;
          P(() => {
            (n = G(t, 1, `bar svelte-16tp3zi`, null, n, { indeterminate: C(p) })),
              (r = w(t, ``, r, { width: C(p) ? null : `${C(f)}%` }));
          }),
            o(e, t);
        };
      d(S, (e) => {
        C(_) ? e(T) : e(D, -1);
      }),
        n(b);
      var O = R(b, 2),
        k = (e) => {
          var t = v(),
            n = B(t);
          s(n, () => r.trailingLabel), o(e, t);
        },
        A = (e) => {
          var t = Ve(),
            r = E(t),
            i = (e) => {
              {
                let t = W(() => `${Math.round(C(f))}%`);
                X(e, {
                  get value() {
                    return C(t);
                  },
                });
              }
            },
            a = (e) => {
              var t = I();
              P(() => K(t, C(h))), o(e, t);
            };
          d(r, (e) => {
            l() ? e(i) : e(a, -1);
          }),
            n(t),
            o(e, t);
        };
      d(O, (e) => {
        typeof r.trailingLabel == `function` ? e(k) : c() && !C(p) && e(A, 1);
      }),
        n(i),
        P(() => {
          G(i, 1, `container ${r.classes ?? `` ?? ``}`, `svelte-16tp3zi`),
            N(i, `data-pw`, typeof r.testId == `string` ? r.testId : null),
            N(i, `testid`, typeof r.testId == `string` ? r.testId : null),
            N(i, `aria-valuenow`, C(p) ? null : C(m)),
            N(i, `aria-valuetext`, C(p) ? `indeterminate` : null),
            N(i, `aria-busy`, C(p) ? !0 : null),
            N(i, `aria-label`, r.ariaLabel ?? C(h)),
            (x = G(b, 1, `track svelte-16tp3zi`, null, x, { segmented: C(_) }));
        }),
        o(e, i);
    },
    a = z(r, `max`, 3, 100),
    c = z(r, `showLabel`, 3, !1),
    l = z(r, `animateValue`, 3, !1),
    u = W(() => Number.isFinite(r.value) && Number.isFinite(a()) && a() > 0),
    f = W(() => (C(u) ? Math.min(100, Math.max(0, (r.value / a()) * 100)) : 0)),
    p = W(() => r.value < 0),
    m = W(() => Math.round(C(f) * 100) / 100),
    h = W(() => (C(p) ? `Loading` : `${Math.round(C(f))}%`)),
    g = W(() =>
      typeof r.segments == `number` && Number.isFinite(r.segments) && r.segments > 0
        ? Math.min(1e3, Math.floor(r.segments))
        : 0,
    ),
    _ = W(() => !C(p) && C(g) > 0),
    y = W(() => Math.ceil((C(f) / 100) * C(g)));
  var b = v(),
    x = B(b),
    S = (e) => {
      var t = Ge(),
        a = E(t),
        c = (e) => {
          var t = Ue(),
            i = E(t),
            a = (e) => {
              var t = v(),
                n = B(t);
              s(n, () => r.headerStart), o(e, t);
            };
          d(i, (e) => {
            typeof r.headerStart == `function` && e(a);
          });
          var c = R(i, 2),
            l = (e) => {
              var t = v(),
                n = B(t);
              s(n, () => r.headerEnd), o(e, t);
            };
          d(c, (e) => {
            typeof r.headerEnd == `function` && e(l);
          }),
            n(t),
            o(e, t);
        };
      d(a, (e) => {
        (typeof r.headerStart == `function` || typeof r.headerEnd == `function`) && e(c);
      });
      var l = R(a, 2);
      i(l);
      var u = R(l, 2),
        f = (e) => {
          var t = We(),
            i = E(t);
          s(i, () => r.note), n(t), o(e, t);
        };
      d(u, (e) => {
        typeof r.note == `function` && e(f);
      }),
        n(t),
        o(e, t);
    },
    T = (e) => {
      i(e);
    };
  d(x, (e) => {
    typeof r.headerStart == `function` || typeof r.headerEnd == `function` || typeof r.note == `function`
      ? e(S)
      : e(T, -1);
  }),
    o(e, b);
}
function qe() {
  let e = null;
  return {
    arm(t, n) {
      e !== null && clearTimeout(e),
        (e = setTimeout(() => {
          (e = null), t();
        }, n));
    },
    cancel() {
      e !== null && (clearTimeout(e), (e = null));
    },
  };
}
var Je = 2e3;
function Ye(e) {
  let t;
  try {
    t = e.copyResetMs;
  } catch {
    return Je;
  }
  return typeof t != `number` || !Number.isFinite(t) || t < 0 ? Je : t;
}
function Xe(e, t) {
  try {
    e.onerror?.(t);
  } catch {}
}
function Ze(e = {}) {
  let t = T(!1),
    n = !1,
    r = qe();
  return {
    get copied() {
      return C(t);
    },
    async copy(i) {
      if (n) return !1;
      if (typeof navigator > `u` || navigator === null || !navigator.clipboard)
        return (Xe(e, Error(`Clipboard API is unavailable in this context.`)), !1);
      try {
        await navigator.clipboard.writeText(i);
      } catch (t) {
        return (Xe(e, t), !1);
      }
      if (n) return !1;
      let a = Ye(e);
      H(t, !0),
        r.arm(() => {
          H(t, !1);
        }, a);
      try {
        e.oncopy?.();
      } catch {}
      return !0;
    },
    destroy() {
      (n = !0), r.cancel();
    },
  };
}
var Qe = y(`<span class="snippet-prompt svelte-un7zfm"> </span>`),
  $e = y(`<span class="snippet-copied svelte-un7zfm"> </span>`),
  et = y(`<span class="snippet-copy-icon svelte-un7zfm"></span>`),
  tt = y(
    `<div class="snippet-copy svelte-un7zfm"><!></div> <span class="snippet-status svelte-un7zfm" role="status" aria-live="polite"> </span>`,
    1,
  ),
  nt = y(
    `<div><code class="snippet-code svelte-un7zfm"><!> <span class="snippet-text svelte-un7zfm"> </span></code> <!></div>`,
  );
function rt(e, t) {
  i(t, !0);
  let r = z(t, `prompt`, 3, `$`),
    a = z(t, `showCopyButton`, 3, !0),
    c = z(t, `copiedLabel`, 3, `Copied!`),
    l = z(t, `copyResetMs`, 3, 2e3),
    u = z(t, `multiline`, 3, !1),
    m = Ze({
      get copyResetMs() {
        return l();
      },
      get oncopy() {
        return t.oncopy;
      },
      get onerror() {
        return t.onerror;
      },
    });
  p(m.destroy);
  let h = () => {
    m.copy(t.text);
  };
  var g = nt(),
    y = E(g),
    b = E(y),
    x = (e) => {
      var t = Qe(),
        n = F(t, !0);
      P(() => K(n, r())), o(e, t);
    };
  d(b, (e) => {
    (u() && r() === ``) || e(x);
  });
  var S = R(b, 2),
    C = F(S, !0);
  n(y);
  var w = R(y, 2),
    T = (e) => {
      var r = tt(),
        i = B(r),
        a = E(i);
      Y(
        a,
        L({ variant: `ghost`, onclick: h }, () => (m.copied ? {} : { ariaLabel: `Copy to clipboard` }), {
          children: (e, r) => {
            var i = v(),
              a = B(i),
              l = (e) => {
                var t = $e(),
                  n = F(t, !0);
                P(() => K(n, c())), o(e, t);
              },
              u = (e) => {
                var n = v(),
                  r = B(n);
                s(r, () => t.copyIcon), o(e, n);
              },
              p = (e) => {
                var t = et();
                f(t, () => me, !0), n(t), o(e, t);
              };
            d(a, (e) => {
              m.copied ? e(l) : typeof t.copyIcon == `function` ? e(u, 1) : e(p, -1);
            }),
              o(e, i);
          },
          $$slots: { default: !0 },
        }),
      ),
        n(i);
      var l = R(i, 2),
        u = F(l, !0);
      P(() => K(u, m.copied ? c() : ``)), o(e, r);
    };
  d(w, (e) => {
    a() && e(T);
  }),
    n(g),
    P(() => {
      G(g, 1, `snippet ${t.classes ?? `` ?? ``}`, `svelte-un7zfm`),
        N(g, `data-multiline`, u() ? `` : null),
        N(g, `data-has-copy`, u() && a() ? `` : null),
        N(g, `data-pw`, typeof t.testId == `string` ? t.testId : null),
        N(g, `testid`, typeof t.testId == `string` ? t.testId : null),
        K(C, t.text);
    }),
    o(e, g),
    _();
}
var it = y(`<span class="arrow-icon svelte-63b34c"></span>`),
  at = y(`<div class="arrow arrow-prev svelte-63b34c"><!></div>`),
  ot = y(`<div class="gradient gradient-start svelte-63b34c"></div>`),
  st = y(`<div class="gradient gradient-end svelte-63b34c"></div>`),
  ct = y(`<div class="arrow arrow-next svelte-63b34c"><!></div>`),
  lt = y(`<div><!> <!>  <div role="region"><!></div> <!> <!></div>`);
function ut(e, t) {
  i(t, !0);
  let r = z(t, `direction`, 3, `horizontal`),
    c = z(t, `showArrows`, 3, !0),
    l = z(t, `showGradient`, 3, !0),
    u = z(t, `dragToScroll`, 3, !1),
    p = z(t, `snapToItem`, 3, !1),
    m = z(t, `hideScrollbar`, 3, !0),
    h = z(t, `hideArrowsOnTouch`, 3, !0),
    g = z(t, `smoothScroll`, 3, !0),
    y = T(null),
    w = T(!1),
    D = T(!1),
    O = T(!1),
    k = T(!1),
    A = T(!1),
    j = T(!1),
    M = 0,
    F = 0,
    I = null,
    V = null,
    U = null,
    K = !1,
    q = [`tabindex`, `disabled`, `hidden`, `inert`, `href`, `contenteditable`, `controls`, `open`, `class`, `style`];
  function ee(e) {
    return r() === `horizontal`
      ? { scrollOffset: e.scrollLeft, scrollSize: e.scrollWidth, clientSize: e.clientWidth }
      : { scrollOffset: e.scrollTop, scrollSize: e.scrollHeight, clientSize: e.clientHeight };
  }
  function J() {
    if (C(y) === null) return;
    let { scrollOffset: e, scrollSize: n, clientSize: r } = ee(C(y));
    if ((H(w, e > 1), H(D, e < n - r - 1), H(A, n - r > 1), typeof t.onscrollposition == `function`)) {
      let i = n - r,
        a = { scrollOffset: e, scrollSize: n, clientSize: r, progress: i > 0 ? e / i : 0 };
      t.onscrollposition(a);
    }
  }
  function te(e) {
    if (C(y) === null) return;
    let { clientSize: n } = ee(C(y)),
      i = t.scrollAmount ?? n,
      a = { behavior: se() };
    r() === `horizontal` ? (a.left = e * i) : (a.top = e * i), C(y).scrollBy(a);
  }
  function ne() {
    te(-1);
  }
  function re() {
    te(1);
  }
  function ie(e) {
    if (C(y) === null || e.target !== C(y) || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)
      return;
    let [n, i] = r() === `horizontal` ? [`ArrowLeft`, `ArrowRight`] : [`ArrowUp`, `ArrowDown`];
    if (e.key !== n && e.key !== i) return;
    e.preventDefault();
    let { clientSize: a } = ee(C(y)),
      o = p() ? (t.scrollAmount ?? a) : 40,
      s = e.key === i ? o : -o,
      c = { behavior: `instant` };
    r() === `horizontal` ? (c.left = s) : (c.top = s), C(y).scrollBy(c);
  }
  function ae(e) {
    u() &&
      C(y) !== null &&
      (H(k, !0),
      (M = r() === `horizontal` ? e.clientX : e.clientY),
      (F = r() === `horizontal` ? C(y).scrollLeft : C(y).scrollTop),
      (C(y).style.scrollBehavior = `auto`),
      (C(y).style.userSelect = `none`));
  }
  function oe(e) {
    if (!C(k) || C(y) === null) return;
    let t = r() === `horizontal` ? e.clientX : e.clientY,
      n = M - t;
    r() === `horizontal` ? (C(y).scrollLeft = F + n) : (C(y).scrollTop = F + n);
  }
  function se() {
    return g() && !ge() ? `smooth` : `auto`;
  }
  function ce() {
    C(k) && C(y) !== null && (H(k, !1), (C(y).style.scrollBehavior = se()), (C(y).style.userSelect = ``));
  }
  function le() {
    if (C(y) !== null && I !== null && V !== null) {
      I.disconnect(),
        V.disconnect(),
        I.observe(C(y)),
        V.observe(C(y), { childList: !0, subtree: !0, characterData: !0 });
      for (let e = be(C(y)); e; e = be(e)) V.observe(e, { attributes: !0, childList: !0, attributeFilter: q });
      for (let e of xe(C(y)))
        I.observe(e),
          V.observe(e, { childList: !0, subtree: !0, characterData: !0, attributes: !0, attributeFilter: q });
      for (let e of Ce(C(y), { includeHidden: !0 })) I.observe(e);
    }
  }
  function ue() {
    C(y) !== null && H(j, ye(C(y)), !0);
  }
  function de() {
    C(y) !== null && (le(), J(), ue());
  }
  function fe() {
    if (C(y) === null) return;
    let { scrollSize: e, clientSize: t } = ee(C(y));
    H(A, e - t > 1), ue();
  }
  function pe(e) {
    (K ||= e),
      U === null &&
        (U = requestAnimationFrame(() => {
          U = null;
          let e = K;
          (K = !1), e ? de() : fe();
        }));
  }
  let X = () => pe(!0),
    me = () => pe(!1);
  a(
    () => (
      H(O, `ontouchstart` in window || navigator.maxTouchPoints > 0, !0),
      C(y) !== null &&
        ((I = new ResizeObserver(() => {
          J(), ue();
        })),
        (V = new MutationObserver((e) => {
          pe(e.some((e) => e.type !== `attributes`));
        })),
        de(),
        C(y).addEventListener(`slotchange`, X),
        window.addEventListener(`resize`, me),
        u() && (window.addEventListener(`mousemove`, oe), window.addEventListener(`mouseup`, ce))),
      () => {
        I?.disconnect(),
          V?.disconnect(),
          C(y)?.removeEventListener(`slotchange`, X),
          window.removeEventListener(`resize`, me),
          U !== null && (cancelAnimationFrame(U), (U = null)),
          u() && (window.removeEventListener(`mousemove`, oe), window.removeEventListener(`mouseup`, ce));
      }
    ),
  );
  let he = W(() => c() && !(h() && C(O))),
    _e = W(() => l() && !(h() && C(O))),
    Se = W(() => C(A) && !C(he) && !C(j)),
    we = W(() => t.ariaLabel ?? (C(Se) ? `Scrollable content` : null));
  var Z = lt();
  let Te;
  var Ee = E(Z),
    De = (e) => {
      var i = at(),
        a = E(i);
      Y(
        a,
        L(
          { onclick: ne, ariaLabel: `Scroll previous` },
          () => (typeof t.testId == `string` ? { testId: `${t.testId}-prev` } : {}),
          {
            children: (e, i) => {
              var a = v(),
                c = B(a),
                l = (e) => {
                  var n = v(),
                    r = B(n);
                  s(r, () => t.arrowPrevious), o(e, n);
                },
                u = (e) => {
                  var t = it();
                  f(t, () => (r() === `horizontal` ? Oe : Ae), !0), n(t), o(e, t);
                };
              d(c, (e) => {
                typeof t.arrowPrevious == `function` ? e(l) : e(u, -1);
              }),
                o(e, a);
            },
            $$slots: { default: !0 },
          },
        ),
      ),
        n(i),
        o(e, i);
    };
  d(Ee, (e) => {
    C(he) && C(w) && e(De);
  });
  var Q = R(Ee, 2),
    je = (e) => {
      var t = ot();
      o(e, t);
    };
  d(Q, (e) => {
    C(_e) && C(w) && e(je);
  });
  var $ = R(Q, 2);
  let Me;
  var Ne = E($);
  s(Ne, () => t.children),
    n($),
    S(
      $,
      (e) => H(y, e),
      () => C(y),
    );
  var Pe = R($, 2),
    Fe = (e) => {
      var t = st();
      o(e, t);
    };
  d(Pe, (e) => {
    C(_e) && C(D) && e(Fe);
  });
  var Ie = R(Pe, 2),
    Le = (e) => {
      var i = ct(),
        a = E(i);
      Y(
        a,
        L(
          { onclick: re, ariaLabel: `Scroll next` },
          () => (typeof t.testId == `string` ? { testId: `${t.testId}-next` } : {}),
          {
            children: (e, i) => {
              var a = v(),
                c = B(a),
                l = (e) => {
                  var n = v(),
                    r = B(n);
                  s(r, () => t.arrowNext), o(e, n);
                },
                u = (e) => {
                  var t = it();
                  f(t, () => (r() === `horizontal` ? ke : ve), !0), n(t), o(e, t);
                };
              d(c, (e) => {
                typeof t.arrowNext == `function` ? e(l) : e(u, -1);
              }),
                o(e, a);
            },
            $$slots: { default: !0 },
          },
        ),
      ),
        n(i),
        o(e, i);
    };
  d(Ie, (e) => {
    C(he) && C(D) && e(Le);
  }),
    n(Z),
    P(() => {
      (Te = G(Z, 1, `scroller ${t.classes ?? `` ?? ``}`, `svelte-63b34c`, Te, {
        horizontal: r() === `horizontal`,
        vertical: r() === `vertical`,
      })),
        N(Z, `data-pw`, typeof t.testId == `string` ? t.testId : null),
        N(Z, `testid`, typeof t.testId == `string` ? t.testId : null),
        (Me = G($, 1, `scroll-container svelte-63b34c`, null, Me, {
          "hide-scrollbar": m(),
          snap: p(),
          dragging: C(k),
        })),
        N($, `aria-label`, C(we)),
        N($, `tabindex`, C(Se) ? 0 : -1);
    }),
    b(`scroll`, $, J),
    x(`mousedown`, $, function (...e) {
      (u() ? ae : null)?.apply(this, e);
    }),
    x(`keydown`, $, ie),
    o(e, Z),
    _();
}
c([`mousedown`, `keydown`]);
var dt = e({ ssr: () => !1 }),
  ft = y(`<nav aria-label="Page sections"><!></nav>`);
function pt(e, t) {
  i(t, !0);
  let r = T(0);
  k(() => {
    if (typeof IntersectionObserver > `u`) return;
    let e = [];
    return (
      t.sections.forEach((t, n) => {
        let i = document.getElementById(t.id);
        if (!i) return;
        let a = new IntersectionObserver(
          (e) => {
            e[0]?.isIntersecting && H(r, n, !0);
          },
          { rootMargin: `-20% 0px -70% 0px` },
        );
        a.observe(i), e.push(a);
      }),
      () => e.forEach((e) => e.disconnect())
    );
  });
  function a(e) {
    H(r, e, !0);
    let n = t.sections[e];
    if (!n) return;
    let i = document.getElementById(n.id);
    i && i.scrollIntoView({ behavior: `smooth`, block: `start` });
  }
  var s = ft(),
    c = E(s);
  {
    let e = W(() => t.sections.map((e) => e.label));
    ze(c, {
      get items() {
        return C(e);
      },
      get activeIndex() {
        return C(r);
      },
      onchange: a,
    });
  }
  n(s), o(e, s), _();
}
var mt = y(
    `<a target="_blank" rel="noopener noreferrer" class="ext-link svelte-17etibv"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15,3 21,3 21,9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg></a>`,
  ),
  ht = y(
    `<button class="toggle-btn svelte-17etibv"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"></path></svg></button>`,
  ),
  gt = y(`<p class="item-desc svelte-17etibv"> </p>`),
  _t = y(`<div class="code-block svelte-17etibv"><span class="code-label svelte-17etibv">Install</span> <!></div>`),
  vt = y(`<div class="code-block svelte-17etibv"><span class="code-label svelte-17etibv">Usage</span> <!></div>`),
  yt = y(`<div class="item-code svelte-17etibv"><!> <!></div>`),
  bt = y(
    `<div class="actionable-item svelte-17etibv"><div class="item-header svelte-17etibv"><div class="item-left svelte-17etibv"><!> <span class="item-name svelte-17etibv"> </span></div> <div class="item-right svelte-17etibv"><span class="url-status svelte-17etibv"> </span> <!> <!></div></div> <!> <!></div>`,
  );
function xt(e, t) {
  i(t, !0);
  let r = T(!1),
    a = W(() => !!(t.item.installCommand || t.item.code)),
    s = W(() =>
      t.item.urlStatus === `live` || t.item.urlStatus === `ok`
        ? `var(--ok-bg)`
        : t.item.urlStatus === `redirect`
          ? `var(--warn-bg)`
          : t.item.urlStatus === `dead` || t.item.urlStatus === `error`
            ? `var(--bad-bg)`
            : `var(--neutral-bg)`,
    ),
    c = W(() =>
      t.item.urlStatus === `live` || t.item.urlStatus === `ok`
        ? `var(--ok)`
        : t.item.urlStatus === `redirect`
          ? `var(--warn)`
          : t.item.urlStatus === `dead` || t.item.urlStatus === `error`
            ? `var(--bad)`
            : `var(--neutral)`,
    ),
    l = W(() =>
      t.item.urlStatus === `live` || t.item.urlStatus === `ok`
        ? `Live`
        : t.item.urlStatus === `redirect`
          ? `Redirect`
          : t.item.urlStatus === `dead` || t.item.urlStatus === `error`
            ? `Dead`
            : t.item.urlStatus || `—`,
    );
  var u = bt(),
    f = E(u),
    p = E(f),
    m = E(p);
  oe(m, {
    get text() {
      return t.item.type;
    },
  });
  var h = R(m, 2),
    g = F(h, !0);
  n(p);
  var v = R(p, 2),
    y = E(v),
    b = F(y, !0),
    S = R(y, 2),
    D = (e) => {
      var n = mt();
      P(() => {
        N(n, `href`, t.item.url),
          N(n, `title`, `Open ${t.item.name ?? ``}`),
          N(n, `aria-label`, `Open ${t.item.name ?? ``} (opens in new tab)`);
      }),
        o(e, n);
    };
  d(S, (e) => {
    t.item.url && e(D);
  });
  var O = R(S, 2),
    k = (e) => {
      var t = ht(),
        n = F(t);
      P(() => {
        N(t, `aria-expanded`, C(r)),
          N(t, `aria-label`, C(r) ? `Collapse details` : `Expand details`),
          w(n, `transform: rotate(${C(r) ? 180 : 0}deg); transition: transform var(--t-fast)`);
      }),
        x(`click`, t, () => {
          H(r, !C(r));
        }),
        o(e, t);
    };
  d(O, (e) => {
    C(a) && e(k);
  }),
    n(v),
    n(f);
  var A = R(f, 2),
    j = (e) => {
      var n = gt(),
        r = F(n, !0);
      P(() => K(r, t.item.description)), o(e, n);
    };
  d(A, (e) => {
    t.item.description && e(j);
  });
  var M = R(A, 2),
    I = (e) => {
      Q(e, {
        get expand() {
          return C(r);
        },
        children: (e, r) => {
          var i = yt(),
            a = E(i),
            s = (e) => {
              var r = _t();
              rt(R(E(r), 2), {
                get text() {
                  return t.item.installCommand;
                },
                prompt: `$`,
                showCopyButton: !0,
              }),
                n(r),
                o(e, r);
            };
          d(a, (e) => {
            t.item.installCommand && e(s);
          });
          var c = R(a, 2),
            l = (e) => {
              var r = vt();
              rt(R(E(r), 2), {
                get text() {
                  return t.item.code;
                },
                showCopyButton: !0,
              }),
                n(r),
                o(e, r);
            };
          d(c, (e) => {
            t.item.code && e(l);
          }),
            n(i),
            o(e, i);
        },
        $$slots: { default: !0 },
      });
    };
  d(M, (e) => {
    C(a) && e(I);
  }),
    n(u),
    P(() => {
      K(g, t.item.name),
        w(
          y,
          `color:${C(c) ?? ``};background:${C(s) ?? ``};border-color:color-mix(in srgb,${C(c) ?? ``} 30%,transparent)`,
        ),
        K(b, C(l));
    }),
    o(e, u),
    _();
}
c([`click`]);
var St = y(`<span class="rail-dur svelte-1ap7pnz"> </span>`),
  Ct = y(
    `<a class="rail-card svelte-1ap7pnz"><div class="rail-thumb svelte-1ap7pnz"><!> <!></div> <div class="rail-meta svelte-1ap7pnz"><p class="rail-title svelte-1ap7pnz"> </p> <span class="rail-creator svelte-1ap7pnz"> </span></div></a>`,
  ),
  wt = y(`<div class="rail svelte-1ap7pnz"></div>`);
function Tt(e, r) {
  i(r, !0);
  let a = W(() => r.ids.map((e) => J(e)).filter((e) => e !== void 0));
  var s = v(),
    c = B(s),
    l = (e) => {
      ut(e, {
        direction: `horizontal`,
        showArrows: !0,
        dragToScroll: !0,
        hideScrollbar: !0,
        children: (e) => {
          var r = wt();
          j(
            r,
            21,
            () => C(a),
            t,
            (e, t) => {
              var r = Ct(),
                i = E(r),
                a = E(i),
                s = (e) => {
                  _e(e, {
                    get src() {
                      return C(t).thumb;
                    },
                    get alt() {
                      return C(t).title;
                    },
                    classes: `rail-thumb-img`,
                  });
                };
              d(a, (e) => {
                C(t).thumb && e(s);
              });
              var c = R(a, 2),
                l = (e) => {
                  var n = St(),
                    r = F(n, !0);
                  P((e) => K(r, e), [() => ie(C(t).durationSec)]), o(e, n);
                };
              d(c, (e) => {
                C(t).durationSec > 0 && e(l);
              }),
                n(i);
              var u = R(i, 2),
                f = E(u),
                p = F(f, !0),
                m = R(f, 2),
                h = F(m);
              n(u),
                n(r),
                P(
                  (e) => {
                    N(r, `href`, e), N(r, `title`, C(t).title), K(p, C(t).title), K(h, `@${C(t).username ?? ``}`);
                  },
                  [() => `/video/` + encodeURIComponent(C(t).id)],
                ),
                o(e, r);
            },
          ),
            n(r),
            o(e, r);
        },
        $$slots: { default: !0 },
      });
    };
  d(c, (e) => {
    C(a).length > 0 && e(l);
  }),
    o(e, s),
    _();
}
var Et = y(
    `<a target="_blank" rel="noopener noreferrer" class="ig-link svelte-vkyiuk" aria-label="Open Instagram reel"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"></circle></svg> Instagram</a>`,
  ),
  Dt = y(`<a target="_blank" rel="noopener noreferrer" class="ig-link svelte-vkyiuk"> </a>`),
  Ot = y(
    `<span class="meta-sep svelte-vkyiuk" aria-hidden="true">·</span> <span class="meta-item svelte-vkyiuk"> </span>`,
    1,
  ),
  kt = y(`<div class="tags-row svelte-vkyiuk" aria-label="Tags"></div>`),
  At = y(`<div class="tags-row svelte-vkyiuk" aria-label="Applies to projects"></div>`),
  jt = y(
    `<video class="video-player svelte-vkyiuk" controls="" preload="metadata"><track kind="captions"/> Your browser does not support the video element.</video>`,
    2,
  ),
  Mt = y(`<img class="thumb-img svelte-vkyiuk" loading="lazy" decoding="async"/>`),
  Nt = y(`<p class="thin-note svelte-vkyiuk"> </p>`),
  Pt = y(`<li class="svelte-vkyiuk"> </li>`),
  Ft = y(`<ul class="takeaways-list svelte-vkyiuk"></ul>`),
  It = y(`<p class="empty-text svelte-vkyiuk">No takeaways available.</p>`),
  Lt = y(`<div class="transcript-body svelte-vkyiuk"><pre class="transcript-pre svelte-vkyiuk"> </pre></div>`),
  Rt = y(`<p class="empty-text svelte-vkyiuk">No transcript available.</p>`),
  zt = y(`<p class="prose svelte-vkyiuk"> </p>`),
  Bt = y(`<p class="empty-text svelte-vkyiuk">No visual description available.</p>`),
  Vt = y(`<div class="tools-list svelte-vkyiuk"></div>`),
  Ht = y(`<p class="empty-text svelte-vkyiuk">No tools extracted.</p>`),
  Ut = y(`<span class="link-desc svelte-vkyiuk"> </span>`),
  Wt = y(
    `<li class="link-item svelte-vkyiuk"><a target="_blank" rel="noopener noreferrer" class="link-anchor svelte-vkyiuk"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" class="link-icon svelte-vkyiuk"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15,3 21,3 21,9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg> </a> <!></li>`,
  ),
  Gt = y(`<ul class="links-list svelte-vkyiuk"></ul>`),
  Kt = y(`<p class="empty-text svelte-vkyiuk">No links extracted.</p>`),
  qt = y(`<p class="sidebar-prose svelte-vkyiuk"> </p>`),
  Jt = y(
    `<div class="stat-row svelte-vkyiuk"><dt class="svelte-vkyiuk">Usefulness</dt> <dd class="stat-text svelte-vkyiuk"> </dd></div>`,
  ),
  Yt = y(
    `<div class="sidebar-card svelte-vkyiuk"><h3 class="sidebar-section-title svelte-vkyiuk">Related</h3> <!></div>`,
  ),
  Xt = y(
    `<div class="layout svelte-vkyiuk"><div class="main svelte-vkyiuk"><h1 class="title svelte-vkyiuk"> </h1> <div class="meta-row svelte-vkyiuk"><!> <!> <!> <!> <!> <!> <!></div> <!> <!> <div class="media-wrap svelte-vkyiuk"><!></div> <!> <!>  <section class="content-section svelte-vkyiuk" id="takeaways" aria-labelledby="takeaways-heading"><h2 id="takeaways-heading" class="section-heading svelte-vkyiuk">Key Takeaways</h2> <!></section> <section class="content-section svelte-vkyiuk" id="transcript" aria-labelledby="transcript-heading"><h2 id="transcript-heading" class="section-heading svelte-vkyiuk">Transcript</h2> <!></section> <section class="content-section svelte-vkyiuk" id="onscreen" aria-labelledby="onscreen-heading"><h2 id="onscreen-heading" class="section-heading svelte-vkyiuk">On-screen</h2> <!></section> <section class="content-section svelte-vkyiuk" id="tools" aria-labelledby="tools-heading"><h2 id="tools-heading" class="section-heading svelte-vkyiuk">Tools &amp; Resources</h2> <!></section> <section class="content-section svelte-vkyiuk" id="links" aria-labelledby="links-heading"><h2 id="links-heading" class="section-heading svelte-vkyiuk">Links</h2> <!></section></div> <aside class="sidebar svelte-vkyiuk" aria-label="Video details and related"><div class="sidebar-card svelte-vkyiuk"><div class="verif-header svelte-vkyiuk"><!></div> <!> <dl class="stats-dl svelte-vkyiuk"><div class="stat-row svelte-vkyiuk"><dt class="svelte-vkyiuk">Implementability</dt> <dd class="svelte-vkyiuk"><div class="score-bar-wrap svelte-vkyiuk"><div class="progress-wrap svelte-vkyiuk"><!></div> <span class="score-val svelte-vkyiuk"> <span class="score-denom svelte-vkyiuk">/10</span></span></div></dd></div> <!></dl></div> <!></aside></div>`,
  ),
  Zt = y(`<div class="video-page svelte-vkyiuk"><!> <!></div>`);
function Qt(e, r) {
  i(r, !0);
  let a = W(() => decodeURIComponent(q.params.id ?? ``)),
    s = T(null),
    c = T(!0),
    l = T(!1);
  k(() => {
    let e = C(a);
    H(c, !0),
      H(l, !1),
      H(s, null),
      ee(e).then((e) => {
        H(s, e, !0), H(c, !1), e || H(l, !0);
      });
  });
  let u = W(() =>
      C(s)
        ? [
            { label: `Home`, href: `/` },
            { label: C(s).category, href: `/category/${encodeURIComponent(C(s).category)}` },
            { label: C(s).title },
          ]
        : [{ label: `Home`, href: `/` }, { label: `Video` }],
    ),
    f = [
      { id: `takeaways`, label: `Takeaways` },
      { id: `transcript`, label: `Transcript` },
      { id: `onscreen`, label: `On-screen` },
      { id: `tools`, label: `Tools` },
      { id: `links`, label: `Links` },
    ];
  var p = Zt();
  U(`vkyiuk`, (e) => {
    O(() => {
      m.title = C(s) ? `${C(s).title} — Dopamine` : `Video — Dopamine`;
    });
  });
  var h = E(p);
  le(h, {
    get items() {
      return C(u);
    },
  });
  var g = R(h, 2),
    v = (e) => {
      we(e, {});
    },
    y = (e) => {
      Z(e, { message: `This video could not be found.`, icon: `◌` });
    },
    b = (e) => {
      var r = Xt(),
        i = E(r),
        a = E(i),
        c = F(a, !0),
        l = R(a, 2),
        u = E(l);
      de(u, {
        get name() {
          return C(s).username;
        },
        get fullName() {
          return C(s).fullName;
        },
      });
      var p = R(u, 2);
      se(p, {
        get cat() {
          return C(s).category;
        },
      });
      var m = R(p, 2),
        h = (e) => {
          var t = Et();
          P((e) => N(t, `href`, e), [() => ne(C(s).code)]), o(e, t);
        };
      d(m, (e) => {
        C(s).code && e(h);
      });
      var g = R(m, 2),
        _ = (e) => {
          var t = Dt(),
            n = F(t);
          P(
            (e, r) => {
              N(t, `href`, C(s).sourceUrl), N(t, `aria-label`, e), K(n, `Open original on ${r ?? ``}`);
            },
            [() => `Open original on ` + re(C(s).source), () => re(C(s).source)],
          ),
            o(e, t);
        };
      d(g, (e) => {
        C(s).sourceUrl && e(_);
      });
      var v = R(g, 2),
        y = (e) => {
          var t = Ot(),
            n = R(B(t), 2),
            r = F(n, !0);
          P((e) => K(r, e), [() => te(C(s).date)]), o(e, t);
        };
      d(v, (e) => {
        C(s).date && e(y);
      });
      var b = R(v, 2),
        x = (e) => {
          var t = Ot(),
            n = R(B(t), 2),
            r = F(n);
          P((e) => K(r, `${e ?? ``} likes`), [() => ce(C(s).likes)]), o(e, t);
        };
      d(b, (e) => {
        C(s).likes > 0 && e(x);
      });
      var S = R(b, 2),
        w = (e) => {
          var t = Ot(),
            n = R(B(t), 2),
            r = F(n, !0);
          P((e) => K(r, e), [() => ie(C(s).durationSec)]), o(e, t);
        };
      d(S, (e) => {
        C(s).durationSec > 0 && e(w);
      }),
        n(l);
      var T = R(l, 2),
        D = (e) => {
          var r = kt();
          j(
            r,
            21,
            () => C(s).tags,
            t,
            (e, t) => {
              ue(e, {
                get tag() {
                  return C(t);
                },
              });
            },
          ),
            n(r),
            o(e, r);
        };
      d(T, (e) => {
        C(s).tags.length > 0 && e(D);
      });
      var O = R(T, 2),
        k = (e) => {
          var r = At();
          j(
            r,
            21,
            () => C(s).appliesTo,
            t,
            (e, t) => {
              fe(e, {
                get project() {
                  return C(t);
                },
              });
            },
          ),
            n(r),
            o(e, r);
        };
      d(O, (e) => {
        (C(s).appliesTo ?? []).length > 0 && e(k);
      });
      var A = R(O, 2),
        I = E(A),
        L = (e) => {
          var t = jt();
          P(() => {
            N(t, `src`, C(s).videoPath), N(t, `poster`, C(s).thumb), N(t, `aria-label`, C(s).title);
          }),
            o(e, t);
        },
        z = (e) => {
          var t = Mt();
          P(() => {
            N(t, `src`, C(s).thumb), N(t, `alt`, C(s).title);
          }),
            o(e, t);
        };
      d(I, (e) => {
        C(s).videoPath ? e(L) : C(s).thumb && e(z, 1);
      }),
        n(A);
      var V = R(A, 2),
        H = (e) => {
          var t = Nt(),
            n = F(t, !0);
          P((e) => K(n, e), [() => ae(C(s).thinReason)]), o(e, t);
        };
      d(V, (e) => {
        C(s).tier === `thin` && C(s).thinReason && e(H);
      });
      var U = R(V, 2);
      pt(U, {
        get sections() {
          return f;
        },
      });
      var G = R(U, 2),
        q = R(E(G), 2),
        ee = (e) => {
          var r = Ft();
          j(
            r,
            21,
            () => C(s).keyTakeaways,
            t,
            (e, t) => {
              var n = Pt(),
                r = F(n, !0);
              P(() => K(r, C(t))), o(e, n);
            },
          ),
            n(r),
            o(e, r);
        },
        J = (e) => {
          var t = It();
          o(e, t);
        };
      d(q, (e) => {
        C(s).keyTakeaways.length > 0 ? e(ee) : e(J, -1);
      }),
        n(G);
      var Y = R(G, 2),
        oe = R(E(Y), 2),
        le = (e) => {
          var t = Lt(),
            r = E(t),
            i = F(r, !0);
          n(t), P(() => K(i, C(s).transcript)), o(e, t);
        },
        pe = (e) => {
          var t = Rt();
          o(e, t);
        };
      d(oe, (e) => {
        C(s).transcript ? e(le) : e(pe, -1);
      }),
        n(Y);
      var X = R(Y, 2),
        me = R(E(X), 2),
        he = (e) => {
          var t = zt(),
            n = F(t, !0);
          P(() => K(n, C(s).visualDescription)), o(e, t);
        },
        ge = W(() => C(s).visualDescription && !C(s).visualDescription.includes(`[object Object]`)),
        _e = (e) => {
          var t = Bt();
          o(e, t);
        };
      d(me, (e) => {
        C(ge) ? e(he) : e(_e, -1);
      }),
        n(X);
      var ve = R(X, 2),
        ye = R(E(ve), 2),
        be = (e) => {
          var r = Vt();
          j(
            r,
            21,
            () => C(s).actionableItems,
            t,
            (e, t) => {
              xt(e, {
                get item() {
                  return C(t);
                },
              });
            },
          ),
            n(r),
            o(e, r);
        },
        xe = (e) => {
          var t = Ht();
          o(e, t);
        };
      d(ye, (e) => {
        C(s).actionableItems.length > 0 ? e(be) : e(xe, -1);
      }),
        n(ve);
      var Ce = R(ve, 2),
        we = R(E(Ce), 2),
        Z = (e) => {
          var r = Gt();
          j(
            r,
            21,
            () => C(s).links,
            t,
            (e, t) => {
              var r = Wt(),
                i = E(r),
                a = R(E(i));
              n(i);
              var s = R(i, 2),
                c = (e) => {
                  var n = Ut(),
                    r = F(n, !0);
                  P(() => K(r, C(t).description)), o(e, n);
                };
              d(s, (e) => {
                C(t).description && e(c);
              }),
                n(r),
                P(() => {
                  N(i, `href`, C(t).url), K(a, ` ${(C(t).name || C(t).url) ?? ``}`);
                }),
                o(e, r);
            },
          ),
            n(r),
            o(e, r);
        },
        Te = (e) => {
          var t = Kt();
          o(e, t);
        };
      d(we, (e) => {
        C(s).links.length > 0 ? e(Z) : e(Te, -1);
      }),
        n(Ce),
        n(i);
      var Ee = R(i, 2),
        De = E(Ee),
        Q = E(De),
        Oe = E(Q);
      Se(Oe, {
        get score() {
          return C(s).verification;
        },
        get confidence() {
          return C(s).confidence;
        },
      }),
        n(Q);
      var ke = R(Q, 2),
        Ae = (e) => {
          var t = qt(),
            n = F(t, !0);
          P(() => K(n, C(s).verificationSummary)), o(e, t);
        };
      d(ke, (e) => {
        C(s).verificationSummary && e(Ae);
      });
      var je = R(ke, 2),
        $ = E(je),
        Me = R(E($), 2),
        Ne = E(Me),
        Pe = E(Ne);
      Ke(E(Pe), {
        get value() {
          return C(s).implementability;
        },
        max: 10,
      }),
        n(Pe);
      var Fe = R(Pe, 2),
        Ie = E(Fe, !0);
      M(), n(Fe), n(Ne), n(Me), n($);
      var Le = R($, 2),
        Re = (e) => {
          var t = Jt(),
            r = R(E(t), 2),
            i = F(r, !0);
          n(t), P(() => K(i, C(s).usefulness)), o(e, t);
        };
      d(Le, (e) => {
        C(s).usefulness && C(s).usefulness !== `unknown` && e(Re);
      }),
        n(je),
        n(De);
      var ze = R(De, 2),
        Be = (e) => {
          var t = Yt();
          Tt(R(E(t), 2), {
            get ids() {
              return C(s).relatedIds;
            },
          }),
            n(t),
            o(e, t);
        };
      d(ze, (e) => {
        C(s).relatedIds.length > 0 && e(Be);
      }),
        n(Ee),
        n(r),
        P(() => {
          K(c, C(s).title),
            N(Ne, `aria-label`, `Implementability ${C(s).implementability ?? ``}/10`),
            K(Ie, C(s).implementability);
        }),
        o(e, r);
    };
  d(g, (e) => {
    C(c) ? e(v) : C(l) || !C(s) ? e(y, 1) : e(b, -1);
  }),
    n(p),
    o(e, p),
    _();
}
export { Qt as component, dt as universal };
