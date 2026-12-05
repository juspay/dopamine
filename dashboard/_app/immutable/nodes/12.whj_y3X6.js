import { t as e } from "../chunks/P3Pd_6ND.js";
import {
  A as t,
  Dt as n,
  Et as r,
  F as i,
  H as a,
  I as o,
  J as s,
  K as c,
  M as l,
  N as u,
  O as d,
  Ot as f,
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
} from "../chunks/D8rp-yav.js";
import "../chunks/DgKB3CG3.js";
import { t as q } from "../chunks/DAy10oIx.js";
import { c as ee, n as J } from "../chunks/D0gNssjx.js";
import { a as Y, c as te, d as ne, f as re, l as ie, p as ae, r as oe, t as se, u as ce } from "../chunks/DjyBsSpb.js";
import { t as le } from "../chunks/CLSCZiiY.js";
import { n as ue, t as de } from "../chunks/JUhaBlfR.js";
import { t as fe } from "../chunks/BUJwmguD.js";
import { n as pe, r as X, t as me } from "../chunks/dXA2tNc8.js";
import { r as he, t as ge } from "../chunks/CLd-M03W.js";
import { n as _e } from "../chunks/WW4nuTUe.js";
import { t as ve } from "../chunks/DGeM-E2o.js";
import { l as ye, o as be, s as xe, t as Se, u as Ce } from "../chunks/DjNPavdx.js";
import { t as we } from "../chunks/D6bBbTVC.js";
import { t as Z } from "../chunks/CWKuQVmE.js";
var Te = y(`<details><summary><!></summary> <!></details>`),
  Ee = y(`<div role="button"><!></div>`),
  De = y(`<!> <div><div class="accordion-content svelte-1iqrk4i"><!></div></div>`, 1);
function Q(e, t) {
  let i = c();
  r(t, !0);
  let s = z(t, `native`, 3, !1),
    l = z(t, `element`, 15),
    d = z(t, `expand`, 15, !1),
    f = z(t, `disabled`, 3, !1),
    p = z(t, `lazy`, 3, !1),
    m = W(() => t.panelId ?? `accordion-panel-${i}`),
    g = `accordion-trigger-${i}`,
    y = !1,
    b = W(() => ((!p() || d()) && (y = !0), y));
  function w() {
    f() || (d(!d()), t.ontoggle?.(d()));
  }
  var T = v(),
    O = B(T),
    k = (e) => {
      var r = Te(),
        i = (e) => t.ontoggle?.(e.currentTarget.open);
      D(
        r,
        () => ({ ...t.nativeAttrs, class: t.classes ?? ``, "data-pw": t.testId, ontoggle: i }),
        void 0,
        void 0,
        void 0,
        `svelte-1iqrk4i`,
      );
      var s = E(r),
        c = (e) => {
          f() && e.preventDefault();
        };
      D(
        s,
        () => ({
          ...t.summaryAttrs,
          class: t.triggerClasses ?? ``,
          "aria-disabled": f() || null,
          tabindex: f() ? -1 : null,
          onclick: c,
        }),
        void 0,
        void 0,
        void 0,
        `svelte-1iqrk4i`,
      );
      var u = E(s);
      o(
        u,
        () => t.trigger ?? n,
        () => ({ expanded: d() }),
      ),
        M(s);
      var p = R(s, 2);
      o(p, () => t.children ?? n),
        M(r),
        h(r, () => t.attachment),
        S(
          r,
          (e) => l(e),
          () => l(),
        ),
        A(`open`, `toggle`, r, d, d),
        a(e, r);
    },
    j = (e) => {
      var r = De(),
        i = B(r),
        s = (e) => {
          var n = Ee();
          let r;
          var i = E(n);
          o(
            i,
            () => t.trigger,
            () => ({ expanded: d() }),
          ),
            M(n),
            P(() => {
              (r = G(n, 1, `accordion-trigger ${t.triggerClasses ?? `` ?? ``}`, `svelte-1iqrk4i`, r, {
                disabled: f(),
              })),
                N(n, `id`, g),
                N(n, `tabindex`, f() ? -1 : 0),
                N(n, `aria-expanded`, d()),
                N(n, `aria-controls`, C(m)),
                N(n, `aria-disabled`, f());
            }),
            x(`click`, n, w),
            x(`keydown`, n, (e) => {
              (e.key === `Enter` || e.key === ` `) && (e.preventDefault(), w());
            }),
            a(e, n);
        };
      u(i, (e) => {
        t.trigger && e(s);
      });
      var c = R(i, 2);
      let l;
      var h = E(c),
        _ = E(h);
      o(_, () => (C(b) ? t.children : null) ?? n),
        M(h),
        M(c),
        P(() => {
          N(c, `id`, C(m)),
            N(c, `role`, t.trigger ? `region` : null),
            N(c, `aria-labelledby`, t.trigger ? g : null),
            (l = G(c, 1, `accordion ${t.classes ?? `` ?? ``}`, `svelte-1iqrk4i`, l, { expanded: d() })),
            (c.inert = p() && !d()),
            N(c, `data-pw`, typeof t.testId == `string` ? t.testId : null),
            N(c, `testid`, typeof t.testId == `string` ? t.testId : null);
        }),
        a(e, r);
    };
  u(O, (e) => {
    s() ? e(k) : e(j, -1);
  }),
    a(e, T),
    _();
}
s([`click`, `keydown`]);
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
  r(t, !0);
  let n = z(t, `activeIndex`, 15, 0),
    i = z(t, `disabled`, 3, !1),
    s = z(t, `orientation`, 3, `horizontal`),
    c = z(t, `activationMode`, 3, `automatic`),
    f = z(t, `loop`, 3, !0),
    p = z(t, `navigation`, 3, !1),
    m = W(() => s() === `vertical`),
    y = W(
      () =>
        p() &&
        Array.isArray(t.items) &&
        t.items.length > 0 &&
        t.items.every((e) => typeof e == `object` && typeof e.href == `string` && e.href.length > 0),
    ),
    b = W(() => t.items.length > 0 && typeof t.items.at(0) == `object`);
  function S(e) {
    return typeof e == `object` ? e : null;
  }
  function O(e) {
    return typeof e == `string` ? e : e.label;
  }
  function k(e, t) {
    return typeof e == `object` ? e.key : String(t);
  }
  function A(e) {
    if (i()) return !0;
    let n = t.items.at(e);
    return typeof n == `object` && n.disabled === !0;
  }
  let I = W(() =>
    C(b)
      ? typeof t.activeKey == `string`
        ? t.items.findIndex((e) => S(e)?.key === t.activeKey)
        : -1
      : Number.isInteger(n()) && n() >= 0 && n() < t.items.length
        ? n()
        : -1,
  );
  function L(e) {
    return e === C(I);
  }
  let U = T(null),
    q = W(() => (C(U) === null ? -1 : t.items.findIndex((e, t) => k(e, t) === C(U)))),
    ee = W(() => t.items.findIndex((e, t) => !A(t))),
    J = W(() => (i() ? -1 : C(q) >= 0 && !A(C(q)) ? C(q) : C(I) >= 0 && !A(C(I)) ? C(I) : C(ee))),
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
    ue = W(() => (C(m) ? C(re) : C(te))),
    de = W(() => (C(m) ? C(ie) : C(ne))),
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
    if (C(m)) {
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
    if (Y === null || C(y)) {
      H(le, !1);
      return;
    }
    if ((C(m) ? Y.clientHeight : Y.clientWidth) <= 0) return;
    let e = Y.querySelector(`.tabs-item.active`);
    e === null
      ? (H(le, !1), H(ae, 0), H(oe, 0), H(se, 0), H(ce, 0))
      : (C(m)
          ? (H(se, e.offsetTop, !0), H(ce, e.offsetHeight, !0))
          : (H(ae, e.offsetLeft, !0), H(oe, e.offsetWidth, !0)),
        H(le, !0));
  }
  function Ce(e) {
    if (Y === null) return;
    let t = ge() ? `auto` : `smooth`;
    if (C(m)) {
      let n = Y.clientHeight * 0.6;
      Y.scrollBy({ top: e === `start` ? -n : n, behavior: t });
      return;
    }
    let n = Y.clientWidth * 0.6;
    Y.scrollBy({ left: e === `start` ? -n : n, behavior: t });
  }
  function we(e) {
    if (A(e)) return;
    let r = t.items.at(e);
    if (C(b)) {
      if (typeof r != `object` || r.key === t.activeKey) return;
      t.onkeychange?.(r.key);
    } else typeof r == `string` && e !== n() && (n(e), t.onchange?.(e, r));
  }
  function Z(e) {
    we(e);
  }
  function Te(e, t) {
    A(e) && t.preventDefault();
  }
  function Ee(e, t) {
    (t.key === `Enter` || t.key === ` `) && Te(e, t);
  }
  function De(e) {
    let n = t.items.at(e);
    (typeof n == `string` || typeof n == `object`) && (H(U, k(n, e), !0), X().at(e)?.focus());
  }
  function Q(e, n) {
    return pe(t.items.length, e, n, f(), A);
  }
  function ze(e) {
    return e === `start` ? t.items.findIndex((e, t) => !A(t)) : t.items.reduce((e, t, n) => (A(n) ? e : n), -1);
  }
  function Be(e, t) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || i()) return;
    if (e.key === `Enter` || e.key === ` `) {
      e.preventDefault(), we(t);
      return;
    }
    let n = !C(m) && me(),
      r = C(m) ? `ArrowDown` : n ? `ArrowLeft` : `ArrowRight`,
      a = C(m) ? `ArrowUp` : n ? `ArrowRight` : `ArrowLeft`,
      o;
    if (e.key === r) o = Q(t, 1);
    else if (e.key === a) o = Q(t, -1);
    else if (e.key === `Home`) o = ze(`start`);
    else if (e.key === `End`) o = ze(`end`);
    else return;
    e.preventDefault(), o < 0 || o === t || (De(o), c() === `automatic` && we(o));
  }
  function Ve(e) {
    let n = e.target;
    if (!(n instanceof HTMLElement)) return;
    let r = X().indexOf(n),
      i = t.items.at(r);
    r < 0 || (typeof i != `string` && typeof i != `object`) || H(U, k(i, r), !0);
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
      a = C(I) >= 0 && (typeof i == `string` || typeof i == `object`) ? k(i, C(I)) : null,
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
    let s = o && C(I) >= 0 && !A(C(I)) ? C(I) : C(J),
      c = e.at(s);
    if (!(c instanceof HTMLElement)) return;
    let l = t.items.at(s);
    (typeof l == `string` || typeof l == `object`) && H(U, k(l, s), !0), he(c) !== c && c.focus();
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
      [V]: { disabled: i(), vertical: C(m) },
    }),
    void 0,
    void 0,
    void 0,
    `svelte-rox494`,
  );
  var Je = E(qe),
    Ye = (e) => {
      var n = je(),
        r = E(n),
        i = (e) => {
          var n = v(),
            r = B(n);
          o(r, () => t.scrollLeftIcon), a(e, n);
        },
        s = (e) => {
          var t = v(),
            n = B(t);
          d(n, () => (C(m) ? Ae : Oe)), a(e, t);
        };
      u(r, (e) => {
        typeof t.scrollLeftIcon == `function` ? e(i) : e(s, -1);
      }),
        M(n),
        P(() => N(n, `aria-label`, C(m) ? `Scroll tabs up` : `Scroll tabs left`)),
        x(`click`, n, () => Ce(`start`)),
        a(e, n);
    };
  u(Je, (e) => {
    C(ue) && e(Ye);
  });
  var Xe = R(Je, 2);
  g(
    Xe,
    () => (C(y) ? `nav` : `div`),
    !1,
    (e, n) => {
      h(e, () => Ge),
        D(
          e,
          () => ({
            class: `tabs-bar`,
            role: C(y) ? null : `tablist`,
            "aria-orientation": C(y) || !C(m) ? null : `vertical`,
            "aria-label": typeof t.ariaLabel == `string` ? t.ariaLabel : null,
            "data-orientation": s(),
            onscroll: xe,
            onfocusin: C(y) ? null : Ve,
            onfocusout: C(y) ? null : He,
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
        (e, t) => (C(b) ? (S(e)?.key ?? t) : t),
        (e, n, r) => {
          let i = W(() => S(C(n))),
            c = W(() => O(C(n)));
          var d = Fe(),
            f = B(d),
            p = (e) => {
              var t = $(),
                n = F(t, !0);
              P(() => K(n, C(i).sectionLabel)), a(e, t);
            };
          u(f, (e) => {
            typeof C(i)?.sectionLabel == `string` && C(i).sectionLabel.length > 0 && e(p);
          });
          var m = R(f, 2);
          g(
            m,
            () => (C(y) ? `a` : `div`),
            !1,
            (e, n) => {
              D(
                e,
                (e, t, n, a, o, c) => ({
                  href: C(y) ? C(i)?.href : null,
                  class: `tabs-item`,
                  role: C(y) ? null : `tab`,
                  id: C(i)?.id,
                  "aria-controls": C(y) ? null : C(i)?.panelId,
                  "aria-selected": e,
                  "aria-current": t,
                  "aria-disabled": n,
                  tabindex: C(y) ? null : C(r) === C(J) ? 0 : -1,
                  "data-state": a,
                  "data-disabled": o,
                  "data-orientation": s(),
                  "data-pw": C(i)?.testId,
                  testID: C(i)?.testId,
                  onclick: C(y) ? (e) => Te(C(r), e) : () => Z(C(r)),
                  onkeydown: C(y) ? (e) => Ee(C(r), e) : (e) => Be(e, C(r)),
                  [V]: { active: c },
                }),
                [
                  () => (C(y) ? null : L(C(r))),
                  () => (C(y) && L(C(r)) ? `page` : null),
                  () => (A(C(r)) ? `true` : null),
                  () => (L(C(r)) ? `active` : `inactive`),
                  () => (A(C(r)) ? `` : null),
                  () => L(C(r)),
                ],
                void 0,
                void 0,
                `svelte-rox494`,
              );
              var d = v(),
                f = B(d),
                p = (e) => {
                  var n = v(),
                    s = B(n);
                  {
                    let e = W(() => ({
                      label: C(c),
                      index: C(r),
                      active: L(C(r)),
                      subtitle: C(i)?.subtitle,
                      icon: C(i)?.icon,
                      status: C(i)?.status,
                    }));
                    o(
                      s,
                      () => t.tab,
                      () => C(e),
                    );
                  }
                  a(e, n);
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
                  u(n, (e) => {
                    typeof C(i)?.icon == `string` && C(i).icon.length > 0 && e(r);
                  });
                  var o = R(n, 2);
                  l(
                    o,
                    () => C(c),
                    (e) => {
                      var t = Me(),
                        n = F(t, !0);
                      P(() => {
                        N(t, `data-text`, C(c)), K(n, C(c));
                      }),
                        a(e, t);
                    },
                  );
                  var s = R(o, 2),
                    d = (e) => {
                      var t = Ne();
                      P(() => G(t, 1, `tabs-item-status status-${C(i).status ?? ``}`, `svelte-rox494`)), a(e, t);
                    };
                  u(s, (e) => {
                    C(i)?.status && C(i).status !== `none` && e(d);
                  }),
                    a(e, t);
                };
              u(f, (e) => {
                typeof t.tab == `function` ? e(p) : e(m, -1);
              }),
                a(n, d);
            },
          ),
            a(e, d);
        },
      );
      var c = R(i, 2),
        d = (e) => {
          var t = Ie();
          P(() => w(t, C(m) ? `top: ${C(se)}px; height: ${C(ce)}px;` : `left: ${C(ae)}px; width: ${C(oe)}px;`)),
            a(e, t);
        };
      u(c, (e) => {
        C(le) && !C(y) && e(d);
      }),
        a(n, r);
    },
  );
  var Ze = R(Xe, 2),
    Qe = (e) => {
      var n = Le(),
        r = E(n),
        i = (e) => {
          var n = v(),
            r = B(n);
          o(r, () => t.scrollRightIcon), a(e, n);
        },
        s = (e) => {
          var t = v(),
            n = B(t);
          d(n, () => (C(m) ? ve : ke)), a(e, t);
        };
      u(r, (e) => {
        typeof t.scrollRightIcon == `function` ? e(i) : e(s, -1);
      }),
        M(n),
        P(() => N(n, `aria-label`, C(m) ? `Scroll tabs down` : `Scroll tabs right`)),
        x(`click`, n, () => Ce(`end`)),
        a(e, n);
    };
  u(Ze, (e) => {
    C(de) && e(Qe);
  }),
    M(qe),
    a(e, qe),
    _();
}
s([`click`]);
var Be = y(`<div></div>`),
  Ve = y(`<div class="label svelte-16tp3zi"><!></div>`),
  He = y(`<div role="progressbar"><!> <div><!></div> <!></div>`),
  Ue = y(`<div class="progress-header svelte-16tp3zi"><!> <!></div>`),
  We = y(`<div class="progress-note svelte-16tp3zi"><!></div>`),
  Ge = y(`<div class="progress-root svelte-16tp3zi"><!> <!> <!></div>`);
function Ke(e, n) {
  let r = (e) => {
      var r = He();
      N(r, `aria-valuemin`, 0), N(r, `aria-valuemax`, 100);
      var i = E(r),
        l = (e) => {
          var t = v(),
            r = B(t);
          o(r, () => n.leadingLabel), a(e, t);
        };
      u(i, (e) => {
        typeof n.leadingLabel == `function` && e(l);
      });
      var y = R(i, 2);
      let b;
      var x = E(y),
        S = (e) => {
          var n = v(),
            r = B(n);
          j(
            r,
            17,
            () => Array(C(h)),
            t,
            (e, t, n) => {
              var r = Be();
              let i;
              P(() => (i = G(r, 1, `segment svelte-16tp3zi`, null, i, { filled: n < C(_) }))), a(e, r);
            },
          ),
            a(e, n);
        },
        T = (e) => {
          var t = Be();
          let n, r;
          P(() => {
            (n = G(t, 1, `bar svelte-16tp3zi`, null, n, { indeterminate: C(f) })),
              (r = w(t, ``, r, { width: C(f) ? null : `${C(d)}%` }));
          }),
            a(e, t);
        };
      u(x, (e) => {
        C(g) ? e(S) : e(T, -1);
      }),
        M(y);
      var D = R(y, 2),
        O = (e) => {
          var t = v(),
            r = B(t);
          o(r, () => n.trailingLabel), a(e, t);
        },
        k = (e) => {
          var t = Ve(),
            n = E(t),
            r = (e) => {
              {
                let t = W(() => `${Math.round(C(d))}%`);
                X(e, {
                  get value() {
                    return C(t);
                  },
                });
              }
            },
            i = (e) => {
              var t = I();
              P(() => K(t, C(m))), a(e, t);
            };
          u(n, (e) => {
            c() ? e(r) : e(i, -1);
          }),
            M(t),
            a(e, t);
        };
      u(D, (e) => {
        typeof n.trailingLabel == `function` ? e(O) : s() && !C(f) && e(k, 1);
      }),
        M(r),
        P(() => {
          G(r, 1, `container ${n.classes ?? `` ?? ``}`, `svelte-16tp3zi`),
            N(r, `data-pw`, typeof n.testId == `string` ? n.testId : null),
            N(r, `testid`, typeof n.testId == `string` ? n.testId : null),
            N(r, `aria-valuenow`, C(f) ? null : C(p)),
            N(r, `aria-valuetext`, C(f) ? `indeterminate` : null),
            N(r, `aria-busy`, C(f) ? !0 : null),
            N(r, `aria-label`, n.ariaLabel ?? C(m)),
            (b = G(y, 1, `track svelte-16tp3zi`, null, b, { segmented: C(g) }));
        }),
        a(e, r);
    },
    i = z(n, `max`, 3, 100),
    s = z(n, `showLabel`, 3, !1),
    c = z(n, `animateValue`, 3, !1),
    l = W(() => Number.isFinite(n.value) && Number.isFinite(i()) && i() > 0),
    d = W(() => (C(l) ? Math.min(100, Math.max(0, (n.value / i()) * 100)) : 0)),
    f = W(() => n.value < 0),
    p = W(() => Math.round(C(d) * 100) / 100),
    m = W(() => (C(f) ? `Loading` : `${Math.round(C(d))}%`)),
    h = W(() =>
      typeof n.segments == `number` && Number.isFinite(n.segments) && n.segments > 0
        ? Math.min(1e3, Math.floor(n.segments))
        : 0,
    ),
    g = W(() => !C(f) && C(h) > 0),
    _ = W(() => Math.ceil((C(d) / 100) * C(h)));
  var y = v(),
    b = B(y),
    x = (e) => {
      var t = Ge(),
        i = E(t),
        s = (e) => {
          var t = Ue(),
            r = E(t),
            i = (e) => {
              var t = v(),
                r = B(t);
              o(r, () => n.headerStart), a(e, t);
            };
          u(r, (e) => {
            typeof n.headerStart == `function` && e(i);
          });
          var s = R(r, 2),
            c = (e) => {
              var t = v(),
                r = B(t);
              o(r, () => n.headerEnd), a(e, t);
            };
          u(s, (e) => {
            typeof n.headerEnd == `function` && e(c);
          }),
            M(t),
            a(e, t);
        };
      u(i, (e) => {
        (typeof n.headerStart == `function` || typeof n.headerEnd == `function`) && e(s);
      });
      var c = R(i, 2);
      r(c);
      var l = R(c, 2),
        d = (e) => {
          var t = We(),
            r = E(t);
          o(r, () => n.note), M(t), a(e, t);
        };
      u(l, (e) => {
        typeof n.note == `function` && e(d);
      }),
        M(t),
        a(e, t);
    },
    S = (e) => {
      r(e);
    };
  u(b, (e) => {
    typeof n.headerStart == `function` || typeof n.headerEnd == `function` || typeof n.note == `function`
      ? e(x)
      : e(S, -1);
  }),
    a(e, y);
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
        return Xe(e, Error(`Clipboard API is unavailable in this context.`)), !1;
      try {
        await navigator.clipboard.writeText(i);
      } catch (t) {
        return Xe(e, t), !1;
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
  r(t, !0);
  let n = z(t, `prompt`, 3, `$`),
    i = z(t, `showCopyButton`, 3, !0),
    s = z(t, `copiedLabel`, 3, `Copied!`),
    c = z(t, `copyResetMs`, 3, 2e3),
    l = z(t, `multiline`, 3, !1),
    f = Ze({
      get copyResetMs() {
        return c();
      },
      get oncopy() {
        return t.oncopy;
      },
      get onerror() {
        return t.onerror;
      },
    });
  p(f.destroy);
  let m = () => {
    f.copy(t.text);
  };
  var h = nt(),
    g = E(h),
    y = E(g),
    b = (e) => {
      var t = Qe(),
        r = F(t, !0);
      P(() => K(r, n())), a(e, t);
    };
  u(y, (e) => {
    (l() && n() === ``) || e(b);
  });
  var x = R(y, 2),
    S = F(x, !0);
  M(g);
  var C = R(g, 2),
    w = (e) => {
      var n = tt(),
        r = B(n),
        i = E(r);
      Y(
        i,
        L({ variant: `ghost`, onclick: m }, () => (f.copied ? {} : { ariaLabel: `Copy to clipboard` }), {
          children: (e, n) => {
            var r = v(),
              i = B(r),
              c = (e) => {
                var t = $e(),
                  n = F(t, !0);
                P(() => K(n, s())), a(e, t);
              },
              l = (e) => {
                var n = v(),
                  r = B(n);
                o(r, () => t.copyIcon), a(e, n);
              },
              p = (e) => {
                var t = et();
                d(t, () => me, !0), M(t), a(e, t);
              };
            u(i, (e) => {
              f.copied ? e(c) : typeof t.copyIcon == `function` ? e(l, 1) : e(p, -1);
            }),
              a(e, r);
          },
          $$slots: { default: !0 },
        }),
      ),
        M(r);
      var c = R(r, 2),
        l = F(c, !0);
      P(() => K(l, f.copied ? s() : ``)), a(e, n);
    };
  u(C, (e) => {
    i() && e(w);
  }),
    M(h),
    P(() => {
      G(h, 1, `snippet ${t.classes ?? `` ?? ``}`, `svelte-un7zfm`),
        N(h, `data-multiline`, l() ? `` : null),
        N(h, `data-has-copy`, l() && i() ? `` : null),
        N(h, `data-pw`, typeof t.testId == `string` ? t.testId : null),
        N(h, `testid`, typeof t.testId == `string` ? t.testId : null),
        K(S, t.text);
    }),
    a(e, h),
    _();
}
var it = y(`<span class="arrow-icon svelte-63b34c"></span>`),
  at = y(`<div class="arrow arrow-prev svelte-63b34c"><!></div>`),
  ot = y(`<div class="gradient gradient-start svelte-63b34c"></div>`),
  st = y(`<div class="gradient gradient-end svelte-63b34c"></div>`),
  ct = y(`<div class="arrow arrow-next svelte-63b34c"><!></div>`),
  lt = y(`<div><!> <!>  <div role="region"><!></div> <!> <!></div>`);
function ut(e, t) {
  r(t, !0);
  let n = z(t, `direction`, 3, `horizontal`),
    s = z(t, `showArrows`, 3, !0),
    c = z(t, `showGradient`, 3, !0),
    l = z(t, `dragToScroll`, 3, !1),
    f = z(t, `snapToItem`, 3, !1),
    p = z(t, `hideScrollbar`, 3, !0),
    m = z(t, `hideArrowsOnTouch`, 3, !0),
    h = z(t, `smoothScroll`, 3, !0),
    g = T(null),
    y = T(!1),
    w = T(!1),
    D = T(!1),
    O = T(!1),
    k = T(!1),
    A = T(!1),
    j = 0,
    F = 0,
    I = null,
    V = null,
    U = null,
    K = !1,
    q = [`tabindex`, `disabled`, `hidden`, `inert`, `href`, `contenteditable`, `controls`, `open`, `class`, `style`];
  function ee(e) {
    return n() === `horizontal`
      ? { scrollOffset: e.scrollLeft, scrollSize: e.scrollWidth, clientSize: e.clientWidth }
      : { scrollOffset: e.scrollTop, scrollSize: e.scrollHeight, clientSize: e.clientHeight };
  }
  function J() {
    if (C(g) === null) return;
    let { scrollOffset: e, scrollSize: n, clientSize: r } = ee(C(g));
    if ((H(y, e > 1), H(w, e < n - r - 1), H(k, n - r > 1), typeof t.onscrollposition == `function`)) {
      let i = n - r,
        a = { scrollOffset: e, scrollSize: n, clientSize: r, progress: i > 0 ? e / i : 0 };
      t.onscrollposition(a);
    }
  }
  function te(e) {
    if (C(g) === null) return;
    let { clientSize: r } = ee(C(g)),
      i = t.scrollAmount ?? r,
      a = { behavior: se() };
    n() === `horizontal` ? (a.left = e * i) : (a.top = e * i), C(g).scrollBy(a);
  }
  function ne() {
    te(-1);
  }
  function re() {
    te(1);
  }
  function ie(e) {
    if (C(g) === null || e.target !== C(g) || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)
      return;
    let [r, i] = n() === `horizontal` ? [`ArrowLeft`, `ArrowRight`] : [`ArrowUp`, `ArrowDown`];
    if (e.key !== r && e.key !== i) return;
    e.preventDefault();
    let { clientSize: a } = ee(C(g)),
      o = f() ? (t.scrollAmount ?? a) : 40,
      s = e.key === i ? o : -o,
      c = { behavior: `instant` };
    n() === `horizontal` ? (c.left = s) : (c.top = s), C(g).scrollBy(c);
  }
  function ae(e) {
    l() &&
      C(g) !== null &&
      (H(O, !0),
      (j = n() === `horizontal` ? e.clientX : e.clientY),
      (F = n() === `horizontal` ? C(g).scrollLeft : C(g).scrollTop),
      (C(g).style.scrollBehavior = `auto`),
      (C(g).style.userSelect = `none`));
  }
  function oe(e) {
    if (!C(O) || C(g) === null) return;
    let t = n() === `horizontal` ? e.clientX : e.clientY,
      r = j - t;
    n() === `horizontal` ? (C(g).scrollLeft = F + r) : (C(g).scrollTop = F + r);
  }
  function se() {
    return h() && !ge() ? `smooth` : `auto`;
  }
  function ce() {
    C(O) && C(g) !== null && (H(O, !1), (C(g).style.scrollBehavior = se()), (C(g).style.userSelect = ``));
  }
  function le() {
    if (C(g) !== null && I !== null && V !== null) {
      I.disconnect(),
        V.disconnect(),
        I.observe(C(g)),
        V.observe(C(g), { childList: !0, subtree: !0, characterData: !0 });
      for (let e = be(C(g)); e; e = be(e)) V.observe(e, { attributes: !0, childList: !0, attributeFilter: q });
      for (let e of xe(C(g)))
        I.observe(e),
          V.observe(e, { childList: !0, subtree: !0, characterData: !0, attributes: !0, attributeFilter: q });
      for (let e of Ce(C(g), { includeHidden: !0 })) I.observe(e);
    }
  }
  function ue() {
    C(g) !== null && H(A, ye(C(g)), !0);
  }
  function de() {
    C(g) !== null && (le(), J(), ue());
  }
  function fe() {
    if (C(g) === null) return;
    let { scrollSize: e, clientSize: t } = ee(C(g));
    H(k, e - t > 1), ue();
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
  i(
    () => (
      H(D, `ontouchstart` in window || navigator.maxTouchPoints > 0, !0),
      C(g) !== null &&
        ((I = new ResizeObserver(() => {
          J(), ue();
        })),
        (V = new MutationObserver((e) => {
          pe(e.some((e) => e.type !== `attributes`));
        })),
        de(),
        C(g).addEventListener(`slotchange`, X),
        window.addEventListener(`resize`, me),
        l() && (window.addEventListener(`mousemove`, oe), window.addEventListener(`mouseup`, ce))),
      () => {
        I?.disconnect(),
          V?.disconnect(),
          C(g)?.removeEventListener(`slotchange`, X),
          window.removeEventListener(`resize`, me),
          U !== null && (cancelAnimationFrame(U), (U = null)),
          l() && (window.removeEventListener(`mousemove`, oe), window.removeEventListener(`mouseup`, ce));
      }
    ),
  );
  let he = W(() => s() && !(m() && C(D))),
    _e = W(() => c() && !(m() && C(D))),
    Se = W(() => C(k) && !C(he) && !C(A)),
    we = W(() => t.ariaLabel ?? (C(Se) ? `Scrollable content` : null));
  var Z = lt();
  let Te;
  var Ee = E(Z),
    De = (e) => {
      var r = at(),
        i = E(r);
      Y(
        i,
        L(
          { onclick: ne, ariaLabel: `Scroll previous` },
          () => (typeof t.testId == `string` ? { testId: `${t.testId}-prev` } : {}),
          {
            children: (e, r) => {
              var i = v(),
                s = B(i),
                c = (e) => {
                  var n = v(),
                    r = B(n);
                  o(r, () => t.arrowPrevious), a(e, n);
                },
                l = (e) => {
                  var t = it();
                  d(t, () => (n() === `horizontal` ? Oe : Ae), !0), M(t), a(e, t);
                };
              u(s, (e) => {
                typeof t.arrowPrevious == `function` ? e(c) : e(l, -1);
              }),
                a(e, i);
            },
            $$slots: { default: !0 },
          },
        ),
      ),
        M(r),
        a(e, r);
    };
  u(Ee, (e) => {
    C(he) && C(y) && e(De);
  });
  var Q = R(Ee, 2),
    je = (e) => {
      var t = ot();
      a(e, t);
    };
  u(Q, (e) => {
    C(_e) && C(y) && e(je);
  });
  var $ = R(Q, 2);
  let Me;
  var Ne = E($);
  o(Ne, () => t.children),
    M($),
    S(
      $,
      (e) => H(g, e),
      () => C(g),
    );
  var Pe = R($, 2),
    Fe = (e) => {
      var t = st();
      a(e, t);
    };
  u(Pe, (e) => {
    C(_e) && C(w) && e(Fe);
  });
  var Ie = R(Pe, 2),
    Le = (e) => {
      var r = ct(),
        i = E(r);
      Y(
        i,
        L(
          { onclick: re, ariaLabel: `Scroll next` },
          () => (typeof t.testId == `string` ? { testId: `${t.testId}-next` } : {}),
          {
            children: (e, r) => {
              var i = v(),
                s = B(i),
                c = (e) => {
                  var n = v(),
                    r = B(n);
                  o(r, () => t.arrowNext), a(e, n);
                },
                l = (e) => {
                  var t = it();
                  d(t, () => (n() === `horizontal` ? ke : ve), !0), M(t), a(e, t);
                };
              u(s, (e) => {
                typeof t.arrowNext == `function` ? e(c) : e(l, -1);
              }),
                a(e, i);
            },
            $$slots: { default: !0 },
          },
        ),
      ),
        M(r),
        a(e, r);
    };
  u(Ie, (e) => {
    C(he) && C(w) && e(Le);
  }),
    M(Z),
    P(() => {
      (Te = G(Z, 1, `scroller ${t.classes ?? `` ?? ``}`, `svelte-63b34c`, Te, {
        horizontal: n() === `horizontal`,
        vertical: n() === `vertical`,
      })),
        N(Z, `data-pw`, typeof t.testId == `string` ? t.testId : null),
        N(Z, `testid`, typeof t.testId == `string` ? t.testId : null),
        (Me = G($, 1, `scroll-container svelte-63b34c`, null, Me, {
          "hide-scrollbar": p(),
          snap: f(),
          dragging: C(O),
        })),
        N($, `aria-label`, C(we)),
        N($, `tabindex`, C(Se) ? 0 : -1);
    }),
    b(`scroll`, $, J),
    x(`mousedown`, $, function (...e) {
      (l() ? ae : null)?.apply(this, e);
    }),
    x(`keydown`, $, ie),
    a(e, Z),
    _();
}
s([`mousedown`, `keydown`]);
var dt = e({ ssr: () => !1 }),
  ft = y(`<nav aria-label="Page sections"><!></nav>`);
function pt(e, t) {
  r(t, !0);
  let n = T(0);
  k(() => {
    if (typeof IntersectionObserver > `u`) return;
    let e = [];
    return (
      t.sections.forEach((t, r) => {
        let i = document.getElementById(t.id);
        if (!i) return;
        let a = new IntersectionObserver(
          (e) => {
            e[0]?.isIntersecting && H(n, r, !0);
          },
          { rootMargin: `-20% 0px -70% 0px` },
        );
        a.observe(i), e.push(a);
      }),
      () => e.forEach((e) => e.disconnect())
    );
  });
  function i(e) {
    H(n, e, !0);
    let r = t.sections[e];
    if (!r) return;
    let i = document.getElementById(r.id);
    i && i.scrollIntoView({ behavior: `smooth`, block: `start` });
  }
  var o = ft(),
    s = E(o);
  {
    let e = W(() => t.sections.map((e) => e.label));
    ze(s, {
      get items() {
        return C(e);
      },
      get activeIndex() {
        return C(n);
      },
      onchange: i,
    });
  }
  M(o), a(e, o), _();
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
  r(t, !0);
  let n = T(!1),
    i = W(() => !!(t.item.installCommand || t.item.code)),
    o = W(() =>
      t.item.urlStatus === `live` || t.item.urlStatus === `ok`
        ? `var(--ok-bg)`
        : t.item.urlStatus === `redirect`
          ? `var(--warn-bg)`
          : t.item.urlStatus === `dead` || t.item.urlStatus === `error`
            ? `var(--bad-bg)`
            : `var(--neutral-bg)`,
    ),
    s = W(() =>
      t.item.urlStatus === `live` || t.item.urlStatus === `ok`
        ? `var(--ok)`
        : t.item.urlStatus === `redirect`
          ? `var(--warn)`
          : t.item.urlStatus === `dead` || t.item.urlStatus === `error`
            ? `var(--bad)`
            : `var(--neutral)`,
    ),
    c = W(() =>
      t.item.urlStatus === `live` || t.item.urlStatus === `ok`
        ? `Live`
        : t.item.urlStatus === `redirect`
          ? `Redirect`
          : t.item.urlStatus === `dead` || t.item.urlStatus === `error`
            ? `Dead`
            : t.item.urlStatus || `—`,
    );
  var l = bt(),
    d = E(l),
    f = E(d),
    p = E(f);
  oe(p, {
    get text() {
      return t.item.type;
    },
  });
  var m = R(p, 2),
    h = F(m, !0);
  M(f);
  var g = R(f, 2),
    v = E(g),
    y = F(v, !0),
    b = R(v, 2),
    S = (e) => {
      var n = mt();
      P(() => {
        N(n, `href`, t.item.url),
          N(n, `title`, `Open ${t.item.name ?? ``}`),
          N(n, `aria-label`, `Open ${t.item.name ?? ``} (opens in new tab)`);
      }),
        a(e, n);
    };
  u(b, (e) => {
    t.item.url && e(S);
  });
  var D = R(b, 2),
    O = (e) => {
      var t = ht(),
        r = F(t);
      P(() => {
        N(t, `aria-expanded`, C(n)),
          N(t, `aria-label`, C(n) ? `Collapse details` : `Expand details`),
          w(r, `transform: rotate(${C(n) ? 180 : 0}deg); transition: transform var(--t-fast)`);
      }),
        x(`click`, t, () => {
          H(n, !C(n));
        }),
        a(e, t);
    };
  u(D, (e) => {
    C(i) && e(O);
  }),
    M(g),
    M(d);
  var k = R(d, 2),
    A = (e) => {
      var n = gt(),
        r = F(n, !0);
      P(() => K(r, t.item.description)), a(e, n);
    };
  u(k, (e) => {
    t.item.description && e(A);
  });
  var j = R(k, 2),
    I = (e) => {
      Q(e, {
        get expand() {
          return C(n);
        },
        children: (e, n) => {
          var r = yt(),
            i = E(r),
            o = (e) => {
              var n = _t();
              rt(R(E(n), 2), {
                get text() {
                  return t.item.installCommand;
                },
                prompt: `$`,
                showCopyButton: !0,
              }),
                M(n),
                a(e, n);
            };
          u(i, (e) => {
            t.item.installCommand && e(o);
          });
          var s = R(i, 2),
            c = (e) => {
              var n = vt();
              rt(R(E(n), 2), {
                get text() {
                  return t.item.code;
                },
                showCopyButton: !0,
              }),
                M(n),
                a(e, n);
            };
          u(s, (e) => {
            t.item.code && e(c);
          }),
            M(r),
            a(e, r);
        },
        $$slots: { default: !0 },
      });
    };
  u(j, (e) => {
    C(i) && e(I);
  }),
    M(l),
    P(() => {
      K(h, t.item.name),
        w(
          v,
          `color:${C(s) ?? ``};background:${C(o) ?? ``};border-color:color-mix(in srgb,${C(s) ?? ``} 30%,transparent)`,
        ),
        K(y, C(c));
    }),
    a(e, l),
    _();
}
s([`click`]);
var St = y(`<span class="rail-dur svelte-1ap7pnz"> </span>`),
  Ct = y(
    `<a class="rail-card svelte-1ap7pnz"><div class="rail-thumb svelte-1ap7pnz"><!> <!></div> <div class="rail-meta svelte-1ap7pnz"><p class="rail-title svelte-1ap7pnz"> </p> <span class="rail-creator svelte-1ap7pnz"> </span></div></a>`,
  ),
  wt = y(`<div class="rail svelte-1ap7pnz"></div>`);
function Tt(e, n) {
  r(n, !0);
  let i = W(() => n.ids.map((e) => J(e)).filter((e) => e !== void 0));
  var o = v(),
    s = B(o),
    c = (e) => {
      ut(e, {
        direction: `horizontal`,
        showArrows: !0,
        dragToScroll: !0,
        hideScrollbar: !0,
        children: (e) => {
          var n = wt();
          j(
            n,
            21,
            () => C(i),
            t,
            (e, t) => {
              var n = Ct(),
                r = E(n),
                i = E(r),
                o = (e) => {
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
              u(i, (e) => {
                C(t).thumb && e(o);
              });
              var s = R(i, 2),
                c = (e) => {
                  var n = St(),
                    r = F(n, !0);
                  P((e) => K(r, e), [() => ie(C(t).durationSec)]), a(e, n);
                };
              u(s, (e) => {
                C(t).durationSec > 0 && e(c);
              }),
                M(r);
              var l = R(r, 2),
                d = E(l),
                f = F(d, !0),
                p = R(d, 2),
                m = F(p);
              M(l),
                M(n),
                P(
                  (e) => {
                    N(n, `href`, e), N(n, `title`, C(t).title), K(f, C(t).title), K(m, `@${C(t).username ?? ``}`);
                  },
                  [() => `/video/` + encodeURIComponent(C(t).id)],
                ),
                a(e, n);
            },
          ),
            M(n),
            a(e, n);
        },
        $$slots: { default: !0 },
      });
    };
  u(s, (e) => {
    C(i).length > 0 && e(c);
  }),
    a(e, o),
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
function Qt(e, n) {
  r(n, !0);
  let i = W(() => decodeURIComponent(q.params.id ?? ``)),
    o = T(null),
    s = T(!0),
    c = T(!1);
  k(() => {
    let e = C(i);
    H(s, !0),
      H(c, !1),
      H(o, null),
      ee(e).then((e) => {
        H(o, e, !0), H(s, !1), e || H(c, !0);
      });
  });
  let l = W(() =>
      C(o)
        ? [
            { label: `Home`, href: `/` },
            { label: C(o).category, href: `/category/${encodeURIComponent(C(o).category)}` },
            { label: C(o).title },
          ]
        : [{ label: `Home`, href: `/` }, { label: `Video` }],
    ),
    d = [
      { id: `takeaways`, label: `Takeaways` },
      { id: `transcript`, label: `Transcript` },
      { id: `onscreen`, label: `On-screen` },
      { id: `tools`, label: `Tools` },
      { id: `links`, label: `Links` },
    ];
  var p = Zt();
  U(`vkyiuk`, (e) => {
    O(() => {
      m.title = C(o) ? `${C(o).title} — Dopamine` : `Video — Dopamine`;
    });
  });
  var h = E(p);
  le(h, {
    get items() {
      return C(l);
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
      var n = Xt(),
        r = E(n),
        i = E(r),
        s = F(i, !0),
        c = R(i, 2),
        l = E(c);
      de(l, {
        get name() {
          return C(o).username;
        },
        get fullName() {
          return C(o).fullName;
        },
      });
      var p = R(l, 2);
      se(p, {
        get cat() {
          return C(o).category;
        },
      });
      var m = R(p, 2),
        h = (e) => {
          var t = Et();
          P((e) => N(t, `href`, e), [() => ne(C(o).code)]), a(e, t);
        };
      u(m, (e) => {
        C(o).code && e(h);
      });
      var g = R(m, 2),
        _ = (e) => {
          var t = Dt(),
            n = F(t);
          P(
            (e, r) => {
              N(t, `href`, C(o).sourceUrl), N(t, `aria-label`, e), K(n, `Open original on ${r ?? ``}`);
            },
            [() => `Open original on ` + re(C(o).source), () => re(C(o).source)],
          ),
            a(e, t);
        };
      u(g, (e) => {
        C(o).sourceUrl && e(_);
      });
      var v = R(g, 2),
        y = (e) => {
          var t = Ot(),
            n = R(B(t), 2),
            r = F(n, !0);
          P((e) => K(r, e), [() => te(C(o).date)]), a(e, t);
        };
      u(v, (e) => {
        C(o).date && e(y);
      });
      var b = R(v, 2),
        x = (e) => {
          var t = Ot(),
            n = R(B(t), 2),
            r = F(n);
          P((e) => K(r, `${e ?? ``} likes`), [() => ce(C(o).likes)]), a(e, t);
        };
      u(b, (e) => {
        C(o).likes > 0 && e(x);
      });
      var S = R(b, 2),
        w = (e) => {
          var t = Ot(),
            n = R(B(t), 2),
            r = F(n, !0);
          P((e) => K(r, e), [() => ie(C(o).durationSec)]), a(e, t);
        };
      u(S, (e) => {
        C(o).durationSec > 0 && e(w);
      }),
        M(c);
      var T = R(c, 2),
        D = (e) => {
          var n = kt();
          j(
            n,
            21,
            () => C(o).tags,
            t,
            (e, t) => {
              ue(e, {
                get tag() {
                  return C(t);
                },
              });
            },
          ),
            M(n),
            a(e, n);
        };
      u(T, (e) => {
        C(o).tags.length > 0 && e(D);
      });
      var O = R(T, 2),
        k = (e) => {
          var n = At();
          j(
            n,
            21,
            () => C(o).appliesTo,
            t,
            (e, t) => {
              fe(e, {
                get project() {
                  return C(t);
                },
              });
            },
          ),
            M(n),
            a(e, n);
        };
      u(O, (e) => {
        (C(o).appliesTo ?? []).length > 0 && e(k);
      });
      var A = R(O, 2),
        I = E(A),
        L = (e) => {
          var t = jt();
          P(() => {
            N(t, `src`, C(o).videoPath), N(t, `poster`, C(o).thumb), N(t, `aria-label`, C(o).title);
          }),
            a(e, t);
        },
        z = (e) => {
          var t = Mt();
          P(() => {
            N(t, `src`, C(o).thumb), N(t, `alt`, C(o).title);
          }),
            a(e, t);
        };
      u(I, (e) => {
        C(o).videoPath ? e(L) : C(o).thumb && e(z, 1);
      }),
        M(A);
      var V = R(A, 2),
        H = (e) => {
          var t = Nt(),
            n = F(t, !0);
          P((e) => K(n, e), [() => ae(C(o).thinReason)]), a(e, t);
        };
      u(V, (e) => {
        C(o).tier === `thin` && C(o).thinReason && e(H);
      });
      var U = R(V, 2);
      pt(U, {
        get sections() {
          return d;
        },
      });
      var G = R(U, 2),
        q = R(E(G), 2),
        ee = (e) => {
          var n = Ft();
          j(
            n,
            21,
            () => C(o).keyTakeaways,
            t,
            (e, t) => {
              var n = Pt(),
                r = F(n, !0);
              P(() => K(r, C(t))), a(e, n);
            },
          ),
            M(n),
            a(e, n);
        },
        J = (e) => {
          var t = It();
          a(e, t);
        };
      u(q, (e) => {
        C(o).keyTakeaways.length > 0 ? e(ee) : e(J, -1);
      }),
        M(G);
      var Y = R(G, 2),
        oe = R(E(Y), 2),
        le = (e) => {
          var t = Lt(),
            n = E(t),
            r = F(n, !0);
          M(t), P(() => K(r, C(o).transcript)), a(e, t);
        },
        pe = (e) => {
          var t = Rt();
          a(e, t);
        };
      u(oe, (e) => {
        C(o).transcript ? e(le) : e(pe, -1);
      }),
        M(Y);
      var X = R(Y, 2),
        me = R(E(X), 2),
        he = (e) => {
          var t = zt(),
            n = F(t, !0);
          P(() => K(n, C(o).visualDescription)), a(e, t);
        },
        ge = W(() => C(o).visualDescription && !C(o).visualDescription.includes(`[object Object]`)),
        _e = (e) => {
          var t = Bt();
          a(e, t);
        };
      u(me, (e) => {
        C(ge) ? e(he) : e(_e, -1);
      }),
        M(X);
      var ve = R(X, 2),
        ye = R(E(ve), 2),
        be = (e) => {
          var n = Vt();
          j(
            n,
            21,
            () => C(o).actionableItems,
            t,
            (e, t) => {
              xt(e, {
                get item() {
                  return C(t);
                },
              });
            },
          ),
            M(n),
            a(e, n);
        },
        xe = (e) => {
          var t = Ht();
          a(e, t);
        };
      u(ye, (e) => {
        C(o).actionableItems.length > 0 ? e(be) : e(xe, -1);
      }),
        M(ve);
      var Ce = R(ve, 2),
        we = R(E(Ce), 2),
        Z = (e) => {
          var n = Gt();
          j(
            n,
            21,
            () => C(o).links,
            t,
            (e, t) => {
              var n = Wt(),
                r = E(n),
                i = R(E(r));
              M(r);
              var o = R(r, 2),
                s = (e) => {
                  var n = Ut(),
                    r = F(n, !0);
                  P(() => K(r, C(t).description)), a(e, n);
                };
              u(o, (e) => {
                C(t).description && e(s);
              }),
                M(n),
                P(() => {
                  N(r, `href`, C(t).url), K(i, ` ${(C(t).name || C(t).url) ?? ``}`);
                }),
                a(e, n);
            },
          ),
            M(n),
            a(e, n);
        },
        Te = (e) => {
          var t = Kt();
          a(e, t);
        };
      u(we, (e) => {
        C(o).links.length > 0 ? e(Z) : e(Te, -1);
      }),
        M(Ce),
        M(r);
      var Ee = R(r, 2),
        De = E(Ee),
        Q = E(De),
        Oe = E(Q);
      Se(Oe, {
        get score() {
          return C(o).verification;
        },
        get confidence() {
          return C(o).confidence;
        },
      }),
        M(Q);
      var ke = R(Q, 2),
        Ae = (e) => {
          var t = qt(),
            n = F(t, !0);
          P(() => K(n, C(o).verificationSummary)), a(e, t);
        };
      u(ke, (e) => {
        C(o).verificationSummary && e(Ae);
      });
      var je = R(ke, 2),
        $ = E(je),
        Me = R(E($), 2),
        Ne = E(Me),
        Pe = E(Ne);
      Ke(E(Pe), {
        get value() {
          return C(o).implementability;
        },
        max: 10,
      }),
        M(Pe);
      var Fe = R(Pe, 2),
        Ie = E(Fe, !0);
      f(), M(Fe), M(Ne), M(Me), M($);
      var Le = R($, 2),
        Re = (e) => {
          var t = Jt(),
            n = R(E(t), 2),
            r = F(n, !0);
          M(t), P(() => K(r, C(o).usefulness)), a(e, t);
        };
      u(Le, (e) => {
        C(o).usefulness && C(o).usefulness !== `unknown` && e(Re);
      }),
        M(je),
        M(De);
      var ze = R(De, 2),
        Be = (e) => {
          var t = Yt();
          Tt(R(E(t), 2), {
            get ids() {
              return C(o).relatedIds;
            },
          }),
            M(t),
            a(e, t);
        };
      u(ze, (e) => {
        C(o).relatedIds.length > 0 && e(Be);
      }),
        M(Ee),
        M(n),
        P(() => {
          K(s, C(o).title),
            N(Ne, `aria-label`, `Implementability ${C(o).implementability ?? ``}/10`),
            K(Ie, C(o).implementability);
        }),
        a(e, n);
    };
  u(g, (e) => {
    C(s) ? e(v) : C(c) || !C(o) ? e(y, 1) : e(b, -1);
  }),
    M(p),
    a(e, p),
    _();
}
export { Qt as component, dt as universal };
