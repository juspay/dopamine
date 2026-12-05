import {
  C as e,
  Et as t,
  F as n,
  H as r,
  I as i,
  J as a,
  K as o,
  N as s,
  O as c,
  Tt as l,
  U as u,
  W as d,
  X as f,
  Y as p,
  _ as m,
  a as h,
  at as g,
  b as ee,
  bt as _,
  ct as te,
  et as v,
  f as ne,
  g as re,
  ht as y,
  it as ie,
  j as ae,
  k as oe,
  kt as b,
  l as se,
  m as x,
  mt as S,
  nt as ce,
  o as le,
  p as ue,
  pt as de,
  q as fe,
  r as pe,
  rt as C,
  st as me,
  t as w,
  tt as T,
  u as he,
  vt as E,
  wt as D,
  x as O,
  y as ge,
  z as k,
} from "./D8rp-yav.js";
import { i as _e, n as ve, r as ye } from "./BuRKTjQB.js";
import { a as be, i as xe, r as Se } from "./DjNPavdx.js";
import { r as Ce } from "./CLd-M03W.js";
import { r as we } from "./DjyBsSpb.js";
import { n as Te } from "./WW4nuTUe.js";
import { t as Ee } from "./DGeM-E2o.js";
var A = [];
function De() {
  return A.length === 0 ? null : A[A.length - 1];
}
function Oe(e, t) {
  return je(t, e);
}
function j(e) {
  if (e.key !== `Escape` || e.isComposing || e.keyCode === 229) return;
  let t = De();
  t?.onEscape && (e.preventDefault(), t.onEscape());
}
function ke(e) {
  let t = De();
  t === null || Oe(e, t.element()) || t.onOutside?.(e);
}
var M = { capture: !0 };
function N(e) {
  if (typeof document > `u`) return;
  let t = e ? document.addEventListener.bind(document) : document.removeEventListener.bind(document);
  t(`keydown`, j, M), t(`pointerdown`, ke, M);
}
function Ae(e) {
  A.push(e), A.length === 1 && N(!0);
  let t = !1;
  return () => {
    if (t) return;
    t = !0;
    let n = A.lastIndexOf(e);
    n !== -1 && A.splice(n, 1), A.length === 0 && N(!1);
  };
}
function je(e, t) {
  if (e === null) return !1;
  let n = typeof t.composedPath == `function` ? t.composedPath() : [];
  if (n.length > 0) return n.includes(e);
  let r = t.target;
  return r instanceof Node && e.contains(r);
}
function Me(e) {
  for (let t = e.parentElement; t !== null; t = t.parentElement)
    if (
      t instanceof HTMLFieldSetElement &&
      t.disabled &&
      Array.from(t.children)
        .find((e) => e.localName === `legend`)
        ?.contains(e) !== !0
    )
      return !0;
  return !1;
}
function Ne(e, t) {
  let n = () => t(Me(e)),
    r = new MutationObserver(n);
  for (let t = e.parentElement; t !== null; t = t.parentElement)
    t instanceof HTMLFieldSetElement && r.observe(t, { attributes: !0, attributeFilter: [`disabled`], childList: !0 });
  return n(), () => r.disconnect();
}
function Pe(e) {
  let t = e.margin ?? 8,
    n = e.vertical ?? `auto`,
    { trigger: r, dropdown: i, viewport: a, align: o, gap: s } = e,
    c = r.width,
    l = e.matchTriggerWidth !== !1,
    u = o === `left` && l ? r.width : null,
    d = Math.max(o === `right` || !l ? i.width : r.width, r.width),
    f = o === `right` ? r.right - d : r.left;
  if (Number.isFinite(a.width)) {
    let e = a.width - d - t;
    f = Math.max(t, Math.min(f, e));
  }
  let p = a.height - r.bottom,
    m = r.top,
    h = !(i.height > 0 && p < i.height + s),
    g = n === `auto` ? !h && m > p : n === `top`,
    ee = g ? r.top - s - i.height : r.bottom + s,
    _ = a.height - i.height - t,
    te = n === `auto` && Number.isFinite(a.height) ? Math.min(ee, _) : ee,
    v = Number.isFinite(a.height) && i.height > 0 ? Math.max(t, te) : ee;
  return { left: f, top: v, minWidth: c, width: u, flippedUp: g };
}
var Fe = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <polyline points="20 6 9 17 4 12"></polyline>
</svg>
`,
  Ie = d(`<option disabled=""> </option>`),
  Le = d(`<option> </option>`),
  Re = d(`<!> <!>`, 1),
  ze = d(`<select><!></select>`),
  Be = d(`<div class="select-empty svelte-15sddv8">No results</div>`),
  Ve = d(`<span class="select-option-check svelte-15sddv8"></span>`),
  He = d(`<span class="select-option-dash svelte-15sddv8"></span>`),
  Ue = d(`<span aria-hidden="true"><!></span>`),
  We = d(`<div><!> </div>`),
  Ge = d(`<span class="select-option-tick svelte-15sddv8" aria-hidden="true"></span>`),
  Ke = d(`<div><!> <!> <span class="select-option-label svelte-15sddv8"> </span> <!></div>`),
  qe = d(`<option selected=""></option>`),
  Je = d(`<option data-current=""></option>`),
  Ye = d(`<select class="select-form-control svelte-15sddv8" multiple="" aria-hidden="true"><!><!></select>`),
  Xe = d(`<input class="select-search svelte-15sddv8" type="text" autocomplete="off"/>`),
  Ze = d(`<span class="select-placeholder svelte-15sddv8"> </span>`),
  Qe = d(`<span aria-hidden="true"> </span><span class="select-a11y-value svelte-15sddv8"> </span>`, 1),
  $e = d(`<span><!></span>`),
  et = d(
    `<button type="button" class="select-clear svelte-15sddv8" aria-label="Clear selection"><span aria-hidden="true">×</span></button>`,
  ),
  tt = d(
    `<input class="select-menu-search svelte-15sddv8" type="search" aria-label="Search options" autocomplete="off"/>`,
  ),
  nt = d(`<div class="select-bottom-content svelte-15sddv8"><!></div>`),
  rt = d(`<div><!> <div role="listbox" tabindex="-1"><!></div> <!></div>`),
  it = d(`<div role="listbox"><!></div>`),
  at = d(`<div><!> <div><div><!> <!> <span class="select-arrow svelte-15sddv8"></span></div> <!></div> <!> <!></div>`);
function ot(a, d) {
  let A = o();
  t(d, !0);
  let De = (e) => {
      var t = u(),
        n = T(t),
        a = (e) => {
          var t = u(),
            n = T(t);
          i(n, () => d.children), r(e, t);
        },
        o = (e) => {
          var t = Re(),
            n = T(t),
            i = (e) => {
              var t = Ie(),
                n = ce(t, !0);
              (t.value = t.__value = ``),
                S(() => {
                  ge(t, M().length === 0), k(n, P());
                }),
                r(e, t);
            };
          s(n, (e) => {
            P() && e(i);
          });
          var a = C(n, 2);
          oe(
            a,
            17,
            () => g(L),
            (e) => e.id,
            (e, t) => {
              var n = Le(),
                i = ce(n, !0),
                a = {};
              S(
                (e) => {
                  (n.disabled = g(t).disabled),
                    ge(n, e),
                    k(i, g(t).label),
                    a !== (a = g(t).id) && (n.value = (n.__value = a) ?? ``);
                },
                [() => M().includes(g(t).id)],
              ),
                r(e, n);
            },
          ),
            r(e, t);
        };
      s(n, (e) => {
        d.children ? e(a) : e(o, -1);
      }),
        r(e, t);
    },
    Oe = w(d, `native`, 3, !1),
    j = w(d, `required`, 3, !1),
    ke = w(d, `element`, 15),
    M = w(d, `value`, 31, () => ie([])),
    N = w(d, `multiple`, 3, !1),
    Me = w(d, `searchable`, 3, !1),
    ot = w(d, `searchPosition`, 3, `trigger`),
    P = w(d, `placeholder`, 3, ``),
    st = w(d, `disabled`, 3, !1),
    ct = w(d, `error`, 3, !1),
    lt = w(d, `clearable`, 3, !1),
    ut = w(d, `showSelectAll`, 3, !1),
    dt = w(d, `selectAllLabel`, 3, `Select all`),
    ft = w(d, `showSelectedTick`, 3, !1),
    F = w(d, `open`, 15, !1),
    pt = w(d, `dropdownAlign`, 3, `left`),
    mt = w(d, `hierarchy`, 3, `default`),
    I = w(d, `usePortal`, 3, !1);
  function ht(e) {
    return e.map((e) => (typeof e == `string` ? { id: e, label: e } : e));
  }
  let L = D(() => ht(d.items)),
    R = _(``),
    gt = !1,
    z = _(-1),
    B = _(null),
    V = _(null),
    H = _(null),
    U = _(null),
    W = _(0),
    _t = _(0),
    vt = _(0),
    yt = _(``),
    bt = te(() => [...M()]),
    xt = _(null),
    St = _(!1),
    Ct = _(!1),
    G = D(() => st() || (!Oe() && g(Ct))),
    wt = D(() => g(St) && j() && !g(G) && M().length === 0),
    Tt = D(() =>
      ct() && typeof d.errorMessage == `string` && d.errorMessage.trim().length > 0
        ? d.errorMessage
        : g(wt)
          ? `Choose an option to continue.`
          : null,
    );
  y(() => {
    let e = g(B);
    if (e === null) E(Ct, !1);
    else
      return Ne(e, (e) => {
        E(Ct, e, !0), e && te(() => F()) && $();
      });
  }),
    y(() => {
      (M().length > 0 || !j()) && E(St, !1);
    }),
    y(() => {
      let e = g(xt);
      if (([...M()], e !== null)) for (let t of e.options) t.selected = t.hasAttribute(`data-current`);
    }),
    y(() => {
      let e = g(xt);
      if (e === null) return;
      let t = e.getRootNode(),
        n = t instanceof ShadowRoot && t.host.localName === `sui-select` ? t.host : null,
        r = () => {
          E(St, !0);
        };
      n?.addEventListener(`invalid`, r);
      let i = ve(
        n ?? e,
        () => [...M()],
        (e) => {
          E(St, !1), n === null && M().length === e.length && M().every((t, n) => t === e.at(n)) && M([...bt]);
        },
      );
      return () => {
        n?.removeEventListener(`invalid`, r), i();
      };
    });
  function Et(e) {
    let t = e.currentTarget;
    queueMicrotask(() => {
      t === Ce(t) && (g(V) ?? g(H))?.focus();
    });
  }
  let Dt = D(() => d.placement ?? (pt() === `right` ? `bottom-right` : `bottom-left`)),
    Ot = D(() => d.placement != null && d.placement !== `auto`),
    kt = _(null),
    At = D(() => (g(Dt) === `auto` ? (g(kt) ?? `bottom-left`) : g(Dt))),
    jt = D(() => g(Dt) === `auto` && g(kt) === null),
    K = D(() => (g(At) === `bottom-right` || g(At) === `top-right` ? `right` : `left`));
  function Mt(e) {
    if (g(B) === null || typeof window > `u`) return `bottom-left`;
    let t = g(B).getBoundingClientRect(),
      n = e.getBoundingClientRect(),
      r = window.innerWidth,
      i = window.innerHeight,
      a = t.left + n.width > r - 8,
      o = t.right - n.width >= 8,
      s = t.right > r - t.left,
      c = a && (o || s) ? `right` : `left`,
      l = t.bottom + n.height > i - 8,
      u = t.top - n.height >= 8;
    return `${l && u ? `top` : `bottom`}-${c}`;
  }
  let q = `select-listbox-${A}`,
    J = D(() => Me() && ot() !== `menu`),
    Nt = D(() => Me() && ot() === `menu`),
    Y = D(() => ye(q, { error: g(Tt), invalid: ct() || g(wt) })),
    Pt = D(() => (typeof d.ariaLabel == `string` && d.ariaLabel.trim() !== `` ? d.ariaLabel : null)),
    Ft = D(() =>
      g(Pt) === null && typeof d.ariaLabelledby == `string` && d.ariaLabelledby.trim() !== ``
        ? d.ariaLabelledby.trim()
        : null,
    ),
    It = D(() => lt() && !g(G) && M().length > 0);
  function Lt(e) {
    e.stopPropagation(),
      M().length !== 0 &&
        (M([]),
        d.onchange?.(M()),
        d.onclear?.(),
        Me() && g(V) !== null ? ((gt = !0), g(V).focus(), (gt = !1)) : g(H)?.focus());
  }
  function Rt(e) {
    let t = g(L).find((t) => t.id === e);
    return typeof t == `object` ? t.label : e;
  }
  let X = D(() =>
      Me() && g(R).length > 0 ? g(L).filter((e) => e.label.toLowerCase().includes(g(R).toLowerCase())) : g(L),
    ),
    zt = D(() => N() && ut() && g(X).length > 0),
    Bt = D(() => g(X).filter((e) => M().includes(e.id)).length),
    Vt = D(() => g(X).length > 0 && g(Bt) === g(X).length),
    Ht = D(() => g(Bt) > 0 && g(Bt) < g(X).length),
    Z = D(() =>
      g(zt)
        ? [{ kind: `select-all` }, ...g(X).map((e) => ({ kind: `item`, item: e }))]
        : g(X).map((e) => ({ kind: `item`, item: e })),
    ),
    Q = D(() => {
      let e = M().at(0);
      return typeof e == `string` ? Rt(e) : ``;
    }),
    Ut = D(() => {
      let e = g(L).find((e) => e.id === M().at(0))?.displayLabel;
      return typeof e == `string` && e.trim().length > 0 ? e : g(Q);
    }),
    Wt = D(() => (typeof d.triggerPrefix == `string` && d.triggerPrefix.length > 0 ? `${d.triggerPrefix}: ` : ``)),
    Gt = D(() => (F() && !g(G) && g(z) >= 0 && g(z) < g(Z).length ? `${q}-option-${g(z)}` : null)),
    Kt = D(() => (F() && g(Q).length > 0 ? g(Q) : P()));
  y(() => {
    if (F() && typeof window < `u`)
      return be(() => {
        E(vt, g(vt) + 1);
      });
  });
  let qt = (e) => {
      if (!I()) return;
      let t = g(B) ?? e.parentElement,
        n = new Set([`--select-dropdown-width`, `--select-dropdown-min-width`, `--select-dropdown-max-width`]),
        r = () => {
          if (!t) return;
          let e = getComputedStyle(t),
            r = [],
            i = g(H)?.getBoundingClientRect().width ?? t.getBoundingClientRect().width;
          for (let t = 0; t < e.length; t++) {
            let a = e.item(t);
            if (a.startsWith(`--select-`)) {
              let t = e.getPropertyValue(a),
                o = n.has(a)
                  ? t.replace(/([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)%/gi, (e, t) => `${(Number(t) * i) / 100}px`)
                  : t;
              r.push(`${a}:${o};`);
            }
          }
          r.push(
            `font-family:${e.fontFamily};font-size:${e.fontSize};font-weight:${e.fontWeight};line-height:${e.lineHeight};letter-spacing:${e.letterSpacing};color:${e.color};direction:${e.direction};text-align:${e.textAlign};`,
          ),
            E(yt, r.join(``), !0);
        };
      r();
      let i = new MutationObserver(r),
        a = t;
      for (; a; ) {
        i.observe(a, { attributes: !0, attributeFilter: [`class`, `style`, `theme`, `data-theme`, `dir`] });
        let e = a.getRootNode();
        a = a.parentElement ?? (e instanceof ShadowRoot ? e.host : null);
      }
      return (
        window.addEventListener(`resize`, r),
        xe(e, !0).appendChild(e),
        {
          destroy: () => {
            i.disconnect(), window.removeEventListener(`resize`, r), E(yt, ``), e.remove();
          },
        }
      );
    },
    Jt = D(() => {
      if (!I() || !F() || g(H) === null) return null;
      g(vt);
      let e = g(H).getBoundingClientRect(),
        t =
          typeof window > `u`
            ? { width: 1 / 0, height: 1 / 0 }
            : { width: window.innerWidth, height: window.innerHeight };
      return Pe({
        trigger: { left: e.left, right: e.right, top: e.top, bottom: e.bottom, width: e.width },
        dropdown: { width: g(W), height: g(_t) },
        matchTriggerWidth: !1,
        viewport: t,
        align: g(K),
        vertical: g(Ot) ? (g(At) === `top-left` || g(At) === `top-right` ? `top` : `bottom`) : `auto`,
        gap: 4,
      });
    }),
    Yt = D(() => {
      if ((g(W), g(yt), g(U) === null)) return 0;
      let e = getComputedStyle(g(U));
      return Number.parseFloat(e.borderLeftWidth) + Number.parseFloat(e.borderRightWidth);
    }),
    Xt = D(() => {
      let e = g(Jt);
      if (e === null || g(H) === null) return ``;
      let t = Se(xe(g(H), !0), e.left, e.top),
        n = t.transform === `` ? `` : `transform-origin:0 0;transform:${t.transform};`,
        r = Math.max(0, document.documentElement.clientWidth - 16 - g(Yt)),
        i = `min-width:max(min(${e.minWidth}px,${r}px),var(--select-dropdown-min-width,0px));`;
      return `top:${t.top}px;left:${t.left}px;${n}--_select-available-width:${r}px;${i}${g(yt)}`;
    }),
    Zt = D(() => {
      if (I() || !F() || g(B) === null || typeof window > `u`) return ``;
      g(vt);
      let e = g(B).getBoundingClientRect(),
        t = document.documentElement.clientWidth,
        n = d.placement == null || g(jt) ? t - 16 : g(K) === `right` ? e.right - 8 : t - e.left - 8,
        r = Math.max(0, n - g(Yt)),
        i = Math.max(0, e.width - (g(K) === `left` ? g(Yt) : 0)),
        a = `--_select-available-width:${r}px;--_select-trigger-min-width:${Math.min(i, r)}px;`;
      if (d.placement == null && g(W) > 0) {
        let n = g(K) === `right` ? e.right - g(W) : e.left,
          r = Math.max(8, Math.min(n, t - 8 - g(W))),
          i = g(K) === `right` ? n - r : r - n;
        a += `--_select-dropdown-shift:${i}px;`;
      }
      return a;
    }),
    Qt = D(() => {
      let e = g(Jt);
      return e === null
        ? g(At)
        : e.flippedUp
          ? g(K) === `right`
            ? `top-right`
            : `top-left`
          : g(K) === `right`
            ? `bottom-right`
            : `bottom-left`;
    }),
    $t = (e) => (
      g(Dt) === `auto` &&
        me().then(() => {
          E(kt, Mt(e), !0);
        }),
      {
        destroy: () => {
          E(kt, null);
        },
      }
    );
  async function en() {
    g(G) || F() || (F(!0), d.onopen?.(), E(z, -1), E(R, ``), g(J) && (await me(), g(V) !== null && g(V).focus()));
  }
  function $() {
    (fn = ``), (pn = 0), F(!1), d.onclose?.(), E(R, ``), E(z, -1);
  }
  function tn(e) {
    g(G) ||
      (g(L).find((t) => t.id === e)?.disabled !== !0 &&
        (N() ? M(M().includes(e) ? M().filter((t) => t !== e) : [...M(), e]) : (M([e]), $(), g(Nt) && g(H)?.focus()),
        d.onchange?.(M())));
  }
  function nn(e) {
    g(G) || (M(M().filter((t) => t !== e)), d.onchange?.(M()));
  }
  function rn() {
    g(G) ||
      (g(Vt)
        ? M(M().filter((e) => !g(X).some((t) => t.id === e)))
        : M([...new Set([...M(), ...g(X).map((e) => e.id)])]),
      d.onchange?.(M()));
  }
  function an() {
    if (g(z) < 0 || g(z) >= g(Z).length) return;
    let e = g(Z).at(g(z));
    typeof e == `object` && e && (e.kind === `select-all` ? rn() : tn(e.item.id));
  }
  async function on(e) {
    let t = g(z) + e,
      n = t >= 0 && t < g(Z).length ? t : F() ? un(t < 0 ? `last` : `first`) : -1;
    n < 0 || (await sn(n));
  }
  async function sn(e) {
    E(z, e, !0), await me();
    let t = g(U)?.querySelector(`.select-option.highlighted`);
    t instanceof HTMLElement && t.scrollIntoView({ block: `nearest` });
  }
  function cn(e) {
    return e.kind === `select-all` || e.item.disabled !== !0;
  }
  function ln(e) {
    return e.ctrlKey || e.metaKey || e.altKey || e.shiftKey;
  }
  function un(e) {
    return e === `first` ? g(Z).findIndex(cn) : g(Z).findLastIndex(cn);
  }
  async function dn(e) {
    let t = un(e);
    t < 0 || (await sn(t));
  }
  let fn = ``,
    pn = 0;
  function mn(e) {
    if (!F() || Me() || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || Array.from(e.key).length !== 1) return;
    let t = Date.now(),
      n = e.key.toLocaleLowerCase(),
      r = t - pn < 500 ? fn : ``;
    (fn = r + n), (pn = t);
    let i = Array.from(fn).every((e) => e === n),
      a = i ? n : fn,
      o = i || r === `` ? g(z) + 1 : Math.max(0, g(z));
    for (let t = 0; t < g(Z).length; t++) {
      let n = (o + t) % g(Z).length,
        r = g(Z).at(n);
      if (r?.kind === `item` && cn(r) && r.item.label.toLocaleLowerCase().startsWith(a)) {
        e.preventDefault(), sn(n);
        return;
      }
    }
  }
  function hn(e) {
    e.target instanceof HTMLInputElement ? F() || en() : F() ? $() : en();
  }
  let gn = `a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])`;
  function _n() {
    return g(U) === null ? [] : [...g(U).querySelectorAll(gn)];
  }
  function vn(e) {
    if (g(H) === null || typeof document > `u`) return;
    let t = [...document.querySelectorAll(gn)].filter((e) => e.closest(`.select-dropdown`) === null);
    t.at(t.indexOf(e) + 1)?.focus();
  }
  function yn(e) {
    if (!g(G))
      switch (e.key) {
        case `Enter`:
          e.preventDefault(), F() ? an() : en();
          break;
        case ` `:
          e.target instanceof HTMLInputElement || (e.preventDefault(), F() ? an() : en());
          break;
        case `ArrowDown`:
          e.preventDefault(), F() ? on(1) : en();
          break;
        case `ArrowUp`:
          e.preventDefault(), on(-1);
          break;
        case `Home`:
          F() && !(e.target instanceof HTMLInputElement) && !ln(e) && (e.preventDefault(), dn(`first`));
          break;
        case `End`:
          F() && !(e.target instanceof HTMLInputElement) && !ln(e) && (e.preventDefault(), dn(`last`));
          break;
        case `Backspace`:
          if (N() && g(R) === `` && M().length > 0) {
            let e = M().at(-1);
            typeof e == `string` && nn(e);
          }
          break;
        case `Tab`: {
          if (!F()) break;
          let t = _n(),
            n = g(J) && g(V) !== null ? g(V) : g(H);
          if (t.length === 0 || n === null) {
            g(U) !== null && (g(U).inert = !0), $();
            break;
          }
          let r = Ce(g(H));
          if (e.shiftKey) {
            r === n ? $() : r === t[0] && (e.preventDefault(), n.focus());
            break;
          }
          if (r === n) {
            e.preventDefault(), t[0].focus();
            break;
          }
          r === t.at(-1) && (e.preventDefault(), $(), vn(n));
          break;
        }
        default:
          mn(e);
      }
  }
  function bn(e) {
    e.key === `Tab` && e.target !== g(V) && yn(e);
  }
  let xn = (e) => (e.addEventListener(`keydown`, bn), { destroy: () => e.removeEventListener(`keydown`, bn) });
  function Sn(e) {
    e.target instanceof HTMLInputElement && (E(R, e.target.value, !0), !F() && !g(Nt) && en(), E(z, -1));
  }
  function Cn() {
    !F() && !gt && en();
  }
  function wn(e) {
    return {
      destroy: Ae({
        element: () => g(B),
        onOutside: (e) => {
          je(g(U), e) || $();
        },
        onEscape: () => {
          $(), !g(J) && g(H) !== null && g(H).focus();
        },
      }),
    };
  }
  n(() => () => {
    F() && d.onclose?.();
  });
  var Tn = u(),
    En = T(Tn),
    Dn = (e) => {
      var t = u(),
        n = T(t),
        i = (e) => {
          var t = ze();
          ne(
            t,
            () => ({
              ...d.nativeAttrs,
              id: d.id,
              name: d.name,
              multiple: !0,
              required: j(),
              disabled: g(G),
              class: d.classes ?? ``,
              "aria-label": d.ariaLabel ?? null,
              "aria-labelledby": d.ariaLabelledby ?? null,
              "data-pw": d.testId,
              [he]: { "select-native": !0 },
            }),
            void 0,
            void 0,
            void 0,
            `svelte-15sddv8`,
          ),
            se(t, () => {
              var e = v(t),
                n = u(),
                i = T(n);
              De(i), r(e, n);
            }),
            h(
              t,
              (e) => ke(e),
              () => ke(),
            ),
            m(
              t,
              () => M(),
              (e) => {
                M(typeof e == `string` ? [e] : e), d.onchange?.(M());
              },
            ),
            r(e, t);
        },
        a = (e) => {
          var t = ze();
          ne(
            t,
            () => ({
              ...d.nativeAttrs,
              id: d.id,
              name: d.name,
              required: j(),
              disabled: g(G),
              class: d.classes ?? ``,
              "aria-label": d.ariaLabel ?? null,
              "aria-labelledby": d.ariaLabelledby ?? null,
              "data-pw": d.testId,
              [he]: { "select-native": !0 },
            }),
            void 0,
            void 0,
            void 0,
            `svelte-15sddv8`,
          ),
            se(t, () => {
              var e = v(t),
                n = u(),
                i = T(n);
              De(i), r(e, n);
            }),
            h(
              t,
              (e) => ke(e),
              () => ke(),
            ),
            m(
              t,
              () => M()[0] ?? ``,
              (e) => {
                M(typeof e == `string` ? [e] : e), d.onchange?.(M());
              },
            ),
            r(e, t);
        };
      s(n, (e) => {
        N() ? e(i) : e(a, -1);
      }),
        r(e, t);
    },
    On = (t) => {
      var n = at();
      ne(
        n,
        () => ({
          class: `select ${d.classes ?? `` ?? ``}`,
          ...(typeof d.testId == `string` ? { "data-pw": d.testId, testID: d.testId } : {}),
          [he]: { open: F(), disabled: g(G), error: ct() || g(wt), ghost: mt() === `ghost` },
        }),
        void 0,
        void 0,
        void 0,
        `svelte-15sddv8`,
      );
      {
        let t = (e) => {
          var t = u(),
            n = T(t),
            a = (e) => {
              var t = Be();
              r(e, t);
            },
            o = (e) => {
              var t = u(),
                n = T(t);
              oe(
                n,
                19,
                () => g(Z),
                (e) => (e.kind === `select-all` ? `select-all` : e.item.id),
                (e, t, n) => {
                  var a = u(),
                    o = T(a),
                    l = (e) => {
                      var t = We(),
                        a = () => E(z, g(n), !0);
                      ne(
                        t,
                        () => ({
                          class: `select-option select-all`,
                          role: `option`,
                          id: `${q}-option-${g(n)}`,
                          "aria-selected": g(Vt),
                          "aria-label": g(Ht) ? `${dt()}, ${g(Bt)} of ${g(X).length} selected` : dt(),
                          tabindex: `-1`,
                          ...(typeof d.testId == `string`
                            ? { "data-pw": `${d.testId}-select-all`, testID: `${d.testId}-select-all` }
                            : {}),
                          onclick: rn,
                          onmouseenter: a,
                          [he]: { multi: N(), selected: g(Vt), highlighted: g(n) === g(z) },
                        }),
                        void 0,
                        void 0,
                        void 0,
                        `svelte-15sddv8`,
                      );
                      var o = v(t),
                        l = (e) => {
                          var t = u(),
                            n = T(t);
                          i(
                            n,
                            () => d.optionIndicator,
                            () => ({ checked: g(Vt), indeterminate: g(Ht) }),
                          ),
                            r(e, t);
                        },
                        f = (e) => {
                          var t = Ue();
                          let n;
                          var i = v(t),
                            a = (e) => {
                              var t = Ve();
                              c(t, () => Fe, !0), b(t), r(e, t);
                            },
                            o = (e) => {
                              var t = He();
                              S(() => {
                                x(t, `data-pw`, typeof d.testId == `string` ? `${d.testId}-select-all-dash` : null),
                                  x(t, `testid`, typeof d.testId == `string` ? `${d.testId}-select-all-dash` : null);
                              }),
                                r(e, t);
                            };
                          s(i, (e) => {
                            g(Vt) ? e(a) : g(Ht) && e(o, 1);
                          }),
                            b(t),
                            S(() => {
                              (n = O(t, 1, `select-option-indicator svelte-15sddv8`, null, n, {
                                checked: g(Vt),
                                indeterminate: g(Ht),
                              })),
                                x(t, `data-checked`, g(Vt) ? `true` : `false`),
                                x(
                                  t,
                                  `data-pw`,
                                  typeof d.testId == `string` ? `${d.testId}-select-all-indicator` : null,
                                ),
                                x(t, `testid`, typeof d.testId == `string` ? `${d.testId}-select-all-indicator` : null);
                            }),
                            r(e, t);
                        };
                      s(o, (e) => {
                        typeof d.optionIndicator == `function` ? e(l) : e(f, -1);
                      });
                      var p = C(o);
                      b(t), S(() => k(p, ` ${dt() ?? ``}`)), r(e, t);
                    },
                    f = (e) => {
                      var a = Ke(),
                        o = () => tn(g(t).item.id),
                        l = () => {
                          g(t).item.disabled !== !0 && E(z, g(n), !0);
                        };
                      ne(
                        a,
                        (e, r) => ({
                          class: `select-option`,
                          role: `option`,
                          id: `${q}-option-${g(n)}`,
                          "aria-selected": e,
                          "aria-disabled": g(t).item.disabled === !0 ? `true` : null,
                          tabindex: `-1`,
                          ...(typeof g(t).item.testId == `string`
                            ? { "data-pw": g(t).item.testId, testID: g(t).item.testId }
                            : typeof d.itemTestId == `string`
                              ? {
                                  "data-pw": `${d.itemTestId}-${g(t).item.id}`,
                                  testID: `${d.itemTestId}-${g(t).item.id}`,
                                }
                              : typeof d.testId == `string`
                                ? { "data-pw": `${d.testId}-${g(t).item.id}`, testID: `${d.testId}-${g(t).item.id}` }
                                : {}),
                          onclick: o,
                          onmouseenter: l,
                          [he]: {
                            multi: N(),
                            tickable: ft() && !N(),
                            selected: r,
                            highlighted: g(n) === g(z),
                            "select-option-disabled": g(t).item.disabled === !0,
                          },
                        }),
                        [() => M().includes(g(t).item.id), () => M().includes(g(t).item.id)],
                        void 0,
                        void 0,
                        `svelte-15sddv8`,
                      );
                      var f = v(a),
                        p = (e) => {
                          var n = u(),
                            a = T(n),
                            o = (e) => {
                              var n = u(),
                                a = T(n);
                              {
                                let e = D(() => ({ checked: M().includes(g(t).item.id), indeterminate: !1 }));
                                i(
                                  a,
                                  () => d.optionIndicator,
                                  () => g(e),
                                );
                              }
                              r(e, n);
                            },
                            l = (e) => {
                              var n = Ue();
                              let i;
                              var a = v(n),
                                o = (e) => {
                                  var t = Ve();
                                  c(t, () => Fe, !0), b(t), r(e, t);
                                },
                                l = D(() => M().includes(g(t).item.id));
                              s(a, (e) => {
                                g(l) && e(o);
                              }),
                                b(n),
                                S(
                                  (e, r) => {
                                    (i = O(n, 1, `select-option-indicator svelte-15sddv8`, null, i, { checked: e })),
                                      x(n, `data-checked`, r),
                                      x(
                                        n,
                                        `data-pw`,
                                        typeof d.testId == `string`
                                          ? `${d.testId}-option-indicator-${g(t).item.id}`
                                          : null,
                                      ),
                                      x(
                                        n,
                                        `testid`,
                                        typeof d.testId == `string`
                                          ? `${d.testId}-option-indicator-${g(t).item.id}`
                                          : null,
                                      );
                                  },
                                  [
                                    () => M().includes(g(t).item.id),
                                    () => (M().includes(g(t).item.id) ? `true` : `false`),
                                  ],
                                ),
                                r(e, n);
                            };
                          s(a, (e) => {
                            typeof d.optionIndicator == `function` ? e(o) : e(l, -1);
                          }),
                            r(e, n);
                        };
                      s(f, (e) => {
                        N() && e(p);
                      });
                      var m = C(f, 2),
                        h = (e) => {
                          Te(e, {
                            inlineSvg: !0,
                            get src() {
                              return g(t).item.icon;
                            },
                            alt: ``,
                            fallback: ``,
                            classes: `select-option-icon`,
                          });
                        };
                      s(m, (e) => {
                        typeof g(t).item.icon == `string` && g(t).item.icon.length > 0 && e(h);
                      });
                      var ee = C(m, 2),
                        _ = ce(ee, !0),
                        te = C(ee, 2),
                        re = (e) => {
                          var t = Ge();
                          c(t, () => Fe, !0), b(t), r(e, t);
                        },
                        y = D(() => ft() && !N() && M().includes(g(t).item.id));
                      s(te, (e) => {
                        g(y) && e(re);
                      }),
                        b(a),
                        S(() => k(_, g(t).item.label)),
                        r(e, a);
                    };
                  s(o, (e) => {
                    g(t).kind === `select-all` ? e(l) : e(f, -1);
                  }),
                    r(e, a);
                },
              ),
                r(e, t);
            };
          s(n, (e) => {
            g(X).length === 0 ? e(a) : e(o, -1);
          }),
            r(e, t);
        };
        var a = v(n),
          o = (e) => {
            var t = Ye();
            x(t, `tabindex`, -1);
            var n = v(t);
            oe(
              n,
              16,
              () => bt,
              (e) => e,
              (e, t, n, i) => {
                var a = qe(),
                  o = {};
                S(() => {
                  o !== (o = t) && (a.value = (a.__value = o) ?? ``);
                }),
                  r(e, a);
              },
            );
            var i = C(n);
            oe(
              i,
              16,
              M,
              (e) => e,
              (e, t, n, i) => {
                var a = Je(),
                  o = {};
                S(() => {
                  o !== (o = t) && (a.value = (a.__value = o) ?? ``);
                }),
                  r(e, a);
              },
            ),
              b(t),
              h(
                t,
                (e) => E(xt, e),
                () => g(xt),
              ),
              S(() => {
                x(t, `name`, typeof d.name == `string` && d.name.length > 0 ? d.name : null),
                  (t.required = j()),
                  (t.disabled = g(G));
              }),
              f(`focus`, t, Et),
              f(`invalid`, t, () => E(St, !0)),
              r(e, t);
          };
        s(a, (e) => {
          (j() || (typeof d.name == `string` && d.name.length > 0)) && e(o);
        });
        var l = C(a, 2);
        let Ce;
        var m = v(l);
        ne(
          m,
          () => ({
            class: `select-trigger`,
            onclick: hn,
            onkeydown: yn,
            role: `combobox`,
            "aria-expanded": F(),
            "aria-haspopup": `listbox`,
            "aria-controls": F() && !g(G) ? q : null,
            "aria-label": g(Pt),
            "aria-labelledby": g(Ft),
            "aria-disabled": g(G) ? `true` : null,
            "aria-required": j() ? `true` : null,
            "aria-invalid": g(Y).ariaInvalid,
            "aria-describedby": g(Y).describedBy,
            ...(g(Gt) === null ? {} : { "aria-activedescendant": g(Gt) }),
            tabindex: g(G) || g(J) ? -1 : 0,
          }),
          void 0,
          void 0,
          void 0,
          `svelte-15sddv8`,
        );
        var _ = v(m),
          te = (e) => {
            Te(
              e,
              pe(
                {
                  inlineSvg: !0,
                  get src() {
                    return d.leftIcon;
                  },
                  alt: ``,
                  fallback: ``,
                  classes: `select-left-icon`,
                },
                () => (typeof d.leftIconTestId == `string` ? { testId: d.leftIconTestId } : {}),
              ),
            );
          };
        s(_, (e) => {
          typeof d.leftIcon == `string` && d.leftIcon.length > 0 && e(te);
        });
        var y = C(_, 2),
          ie = (e) => {
            var t = u(),
              n = T(t),
              a = (e) => {
                var t = Re(),
                  n = T(t);
                i(
                  n,
                  () => d.triggerSummary,
                  () => ({ value: M(), items: g(L) }),
                );
                var a = C(n, 2),
                  o = (e) => {
                    var t = Xe();
                    ue(t),
                      h(
                        t,
                        (e) => E(V, e),
                        () => g(V),
                      ),
                      S(() => {
                        re(t, g(R)),
                          x(t, `placeholder`, M().length === 0 ? P() : ``),
                          (t.disabled = g(G)),
                          x(t, `aria-label`, g(Pt)),
                          x(t, `aria-labelledby`, g(Ft)),
                          x(t, `aria-required`, j() ? `true` : null),
                          x(t, `aria-invalid`, g(Y).ariaInvalid),
                          x(t, `aria-describedby`, g(Y).describedBy),
                          x(t, `tabindex`, g(G) ? -1 : 0),
                          x(t, `data-pw`, typeof d.testId == `string` ? `${d.testId}-search` : null),
                          x(t, `testid`, typeof d.testId == `string` ? `${d.testId}-search` : null);
                      }),
                      p(`input`, t, Sn),
                      f(`focus`, t, Cn),
                      r(e, t);
                  };
                s(a, (e) => {
                  g(J) && e(o);
                }),
                  r(e, t);
              },
              o = (e) => {
                var t = Re(),
                  n = T(t);
                oe(
                  n,
                  16,
                  M,
                  (e) => e,
                  (e, t, n, r) => {
                    {
                      let n = D(() => Rt(t));
                      we(
                        e,
                        pe(
                          {
                            get text() {
                              return g(n);
                            },
                            dismissible: !0,
                            get disabled() {
                              return g(G);
                            },
                            ondismiss: () => nn(t),
                          },
                          () => (typeof d.testId == `string` ? { testId: `${d.testId}-pill-${t}` } : {}),
                        ),
                      );
                    }
                  },
                );
                var i = C(n, 2),
                  a = (e) => {
                    var t = Xe();
                    ue(t),
                      h(
                        t,
                        (e) => E(V, e),
                        () => g(V),
                      ),
                      S(() => {
                        re(t, g(R)),
                          x(t, `placeholder`, M().length === 0 ? P() : ``),
                          (t.disabled = g(G)),
                          x(t, `aria-label`, g(Pt)),
                          x(t, `aria-labelledby`, g(Ft)),
                          x(t, `aria-required`, j() ? `true` : null),
                          x(t, `aria-invalid`, g(Y).ariaInvalid),
                          x(t, `aria-describedby`, g(Y).describedBy),
                          x(t, `tabindex`, g(G) ? -1 : 0),
                          x(t, `data-pw`, typeof d.testId == `string` ? `${d.testId}-search` : null),
                          x(t, `testid`, typeof d.testId == `string` ? `${d.testId}-search` : null);
                      }),
                      p(`input`, t, Sn),
                      f(`focus`, t, Cn),
                      r(e, t);
                  },
                  o = (e) => {
                    var t = Ze(),
                      n = ce(t, !0);
                    S(() => k(n, P())), r(e, t);
                  };
                s(i, (e) => {
                  g(J) ? e(a) : M().length === 0 && e(o, 1);
                }),
                  r(e, t);
              };
            s(n, (e) => {
              typeof d.triggerSummary == `function` ? e(a) : e(o, -1);
            }),
              r(e, t);
          },
          se = (e) => {
            var t = Xe();
            ue(t),
              h(
                t,
                (e) => E(V, e),
                () => g(V),
              ),
              S(() => {
                re(t, F() ? g(R) : g(Q)),
                  x(t, `placeholder`, g(Kt)),
                  (t.disabled = g(G)),
                  x(t, `aria-label`, g(Pt)),
                  x(t, `aria-labelledby`, g(Ft)),
                  x(t, `aria-required`, j() ? `true` : null),
                  x(t, `aria-invalid`, g(Y).ariaInvalid),
                  x(t, `aria-describedby`, g(Y).describedBy),
                  x(t, `tabindex`, g(G) ? -1 : 0),
                  x(t, `data-pw`, typeof d.testId == `string` ? `${d.testId}-search` : null),
                  x(t, `testid`, typeof d.testId == `string` ? `${d.testId}-search` : null);
              }),
              p(`input`, t, Sn),
              f(`focus`, t, Cn),
              r(e, t);
          },
          me = (e) => {
            var t = $e(),
              n = v(t),
              i = (e) => {
                var t = Qe(),
                  n = T(t),
                  i = ce(n),
                  a = C(n),
                  o = ce(a, !0);
                S(() => {
                  k(i, `${g(Wt) ?? ``}${g(Ut) ?? ``}`), k(o, g(Q));
                }),
                  r(e, t);
              },
              a = (e) => {
                var t = fe();
                S(() => k(t, `${g(Wt) ?? ``}${(g(Q).length > 0 ? g(Q) : P()) ?? ``}`)), r(e, t);
              };
            s(n, (e) => {
              g(Q).length > 0 && g(Ut) !== g(Q) ? e(i) : e(a, -1);
            }),
              b(t),
              S(() => {
                O(t, 1, ae(g(Q).length > 0 ? `select-value` : `select-placeholder`), `svelte-15sddv8`),
                  x(t, `title`, g(Ut) === g(Q) ? void 0 : g(Q));
              }),
              r(e, t);
          };
        s(y, (e) => {
          N() ? e(ie) : g(J) ? e(se, 1) : e(me, -1);
        });
        var w = C(y, 2);
        c(w, () => Ee, !0),
          b(w),
          b(m),
          h(
            m,
            (e) => E(H, e),
            () => g(H),
          );
        var ge = C(m, 2),
          ve = (e) => {
            var t = et();
            S(() => {
              x(t, `data-pw`, typeof d.testId == `string` ? `${d.testId}-clear` : null),
                x(t, `testid`, typeof d.testId == `string` ? `${d.testId}-clear` : null);
            }),
              p(`keydown`, t, (e) => {
                (e.key === `Enter` || e.key === ` `) && e.stopPropagation();
              }),
              p(`click`, t, Lt),
              r(e, t);
          };
        s(ge, (e) => {
          g(It) && e(ve);
        }),
          b(l);
        var ye = C(l, 2),
          be = (e) => {
            {
              let t = D(() => (typeof d.testId == `string` ? `${d.testId}-error-message` : null));
              _e(e, {
                get id() {
                  return g(Y).errorId;
                },
                get text() {
                  return g(Tt);
                },
                get testId() {
                  return g(t);
                },
                alert: !0,
                classes: `select-error-message sui-select-field-message`,
              });
            }
          };
        s(ye, (e) => {
          g(Y).showsError && e(be);
        });
        var xe = C(ye, 2),
          Se = (n) => {
            var a = u(),
              o = T(a),
              c = (n) => {
                var a = rt();
                let o;
                var c = v(a),
                  l = (e) => {
                    var t = tt();
                    ue(t),
                      h(
                        t,
                        (e) => E(V, e),
                        () => g(V),
                      ),
                      S(() => {
                        re(t, g(R)),
                          x(t, `placeholder`, P().length > 0 ? P() : `Search`),
                          x(t, `aria-controls`, q),
                          x(t, `data-pw`, typeof d.testId == `string` ? `${d.testId}-menu-search` : null),
                          x(t, `testid`, typeof d.testId == `string` ? `${d.testId}-menu-search` : null);
                      }),
                      p(`input`, t, Sn),
                      p(`keydown`, t, yn),
                      r(e, t);
                  };
                s(c, (e) => {
                  g(Nt) && e(l);
                });
                var u = C(c, 2);
                let f;
                var m = v(u);
                t(m), b(u);
                var _ = C(u, 2),
                  te = (e) => {
                    var t = nt(),
                      n = v(t);
                    i(n, () => d.bottomContent), b(t), r(e, t);
                  };
                s(_, (e) => {
                  typeof d.bottomContent == `function` && e(te);
                }),
                  b(a),
                  e(a, (e) => $t?.(e)),
                  h(
                    a,
                    (e) => E(U, e),
                    () => g(U),
                  ),
                  de(() => le(a, `clientWidth`, (e) => E(W, e))),
                  de(() => le(a, `clientHeight`, (e) => E(_t, e))),
                  e(a, (e) => xn?.(e)),
                  e(a, (e) => qt?.(e)),
                  e(a, (e) => wn?.(e)),
                  S(() => {
                    (o = O(a, 1, `select-dropdown svelte-15sddv8`, null, o, {
                      "select-dropdown-right": g(K) === `right`,
                      "select-dropdown-up": !I() && (g(Qt) === `top-left` || g(Qt) === `top-right`),
                      "select-dropdown-measuring": g(jt),
                      "select-dropdown-portal": I(),
                    })),
                      x(a, `data-placement`, g(Qt)),
                      ee(a, I() ? g(Xt) : g(Zt)),
                      x(u, `id`, q),
                      x(u, `aria-label`, g(Pt)),
                      x(u, `aria-labelledby`, g(Ft)),
                      x(u, `aria-multiselectable`, N()),
                      (f = O(u, 1, `svelte-15sddv8`, null, f, { "select-menu-list": g(Nt) }));
                  }),
                  r(n, a);
              },
              l = (n) => {
                var i = it();
                let a;
                var o = v(i);
                t(o),
                  b(i),
                  e(i, (e) => $t?.(e)),
                  h(
                    i,
                    (e) => E(U, e),
                    () => g(U),
                  ),
                  de(() => le(i, `clientWidth`, (e) => E(W, e))),
                  de(() => le(i, `clientHeight`, (e) => E(_t, e))),
                  e(i, (e) => qt?.(e)),
                  e(i, (e) => wn?.(e)),
                  S(() => {
                    (a = O(i, 1, `select-dropdown svelte-15sddv8`, null, a, {
                      "select-dropdown-right": g(K) === `right`,
                      "select-dropdown-up": !I() && (g(Qt) === `top-left` || g(Qt) === `top-right`),
                      "select-dropdown-measuring": g(jt),
                      "select-dropdown-portal": I(),
                    })),
                      x(i, `data-placement`, g(Qt)),
                      x(i, `id`, q),
                      x(i, `aria-label`, g(Pt)),
                      x(i, `aria-labelledby`, g(Ft)),
                      x(i, `aria-multiselectable`, N()),
                      ee(i, I() ? g(Xt) : g(Zt));
                  }),
                  r(n, i);
              };
            s(o, (e) => {
              g(Nt) || typeof d.bottomContent == `function` ? e(c) : e(l, -1);
            }),
              r(n, a);
          };
        s(xe, (e) => {
          F() && !g(G) && e(Se);
        }),
          b(n),
          h(
            n,
            (e) => E(B, e),
            () => g(B),
          ),
          S(() => (Ce = O(l, 1, `select-control svelte-15sddv8`, null, Ce, { "has-clear": g(It) })));
      }
      r(t, n);
    };
  s(En, (e) => {
    Oe() ? e(Dn) : e(On, -1);
  }),
    r(a, Tn),
    l();
}
a([`input`, `keydown`, `click`]);
export { Ae as i, Fe as n, je as r, ot as t };
