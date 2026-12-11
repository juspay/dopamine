import {
  At as e,
  C as t,
  Et as n,
  F as r,
  H as i,
  I as a,
  J as o,
  K as s,
  N as c,
  O as l,
  Tt as u,
  U as d,
  W as f,
  X as p,
  Y as m,
  _ as h,
  a as g,
  at as _,
  b as ee,
  bt as v,
  ct as te,
  et as y,
  f as ne,
  g as re,
  ht as b,
  it as ie,
  j as ae,
  k as oe,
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
} from "./BKwz_nvs.js";
import { i as _e, n as ve, r as ye } from "./DpFiT07t.js";
import { a as be, i as xe, r as Se } from "./Bl0eYjtW.js";
import { r as Ce } from "./CLd-M03W.js";
import { r as we } from "./DaeDngYe.js";
import { t as Te } from "./D3SttYcm.js";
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
  return (n(), () => r.disconnect());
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
    _ = g ? r.top - s - i.height : r.bottom + s,
    ee = a.height - i.height - t,
    v = n === `auto` && Number.isFinite(a.height) ? Math.min(_, ee) : _,
    te = Number.isFinite(a.height) && i.height > 0 ? Math.max(t, v) : _;
  return { left: f, top: te, minWidth: c, width: u, flippedUp: g };
}
var Fe = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <polyline points="20 6 9 17 4 12"></polyline>
</svg>
`,
  Ie = f(`<option disabled=""> </option>`),
  Le = f(`<option> </option>`),
  Re = f(`<!> <!>`, 1),
  ze = f(`<select><!></select>`),
  Be = f(`<div class="select-empty svelte-15sddv8">No results</div>`),
  Ve = f(`<span class="select-option-check svelte-15sddv8"></span>`),
  He = f(`<span class="select-option-dash svelte-15sddv8"></span>`),
  Ue = f(`<span aria-hidden="true"><!></span>`),
  We = f(`<div><!> </div>`),
  Ge = f(`<span class="select-option-tick svelte-15sddv8" aria-hidden="true"></span>`),
  Ke = f(`<div><!> <!> <span class="select-option-label svelte-15sddv8"> </span> <!></div>`),
  qe = f(`<option selected=""></option>`),
  Je = f(`<option data-current=""></option>`),
  Ye = f(`<select class="select-form-control svelte-15sddv8" multiple="" aria-hidden="true"><!><!></select>`),
  Xe = f(`<input class="select-search svelte-15sddv8" type="text" autocomplete="off"/>`),
  Ze = f(`<span class="select-placeholder svelte-15sddv8"> </span>`),
  Qe = f(`<span aria-hidden="true"> </span><span class="select-a11y-value svelte-15sddv8"> </span>`, 1),
  $e = f(`<span><!></span>`),
  et = f(
    `<button type="button" class="select-clear svelte-15sddv8" aria-label="Clear selection"><span aria-hidden="true">×</span></button>`,
  ),
  tt = f(
    `<input class="select-menu-search svelte-15sddv8" type="search" aria-label="Search options" autocomplete="off"/>`,
  ),
  nt = f(`<div class="select-bottom-content svelte-15sddv8"><!></div>`),
  rt = f(`<div><!> <div role="listbox" tabindex="-1"><!></div> <!></div>`),
  it = f(`<div role="listbox"><!></div>`),
  at = f(`<div><!> <div><div><!> <!> <span class="select-arrow svelte-15sddv8"></span></div> <!></div> <!> <!></div>`);
function ot(o, f) {
  let A = s();
  n(f, !0);
  let De = (e) => {
      var t = d(),
        n = T(t),
        r = (e) => {
          var t = d(),
            n = T(t);
          a(n, () => f.children), i(e, t);
        },
        o = (e) => {
          var t = Re(),
            n = T(t),
            r = (e) => {
              var t = Ie(),
                n = ce(t, !0);
              (t.value = t.__value = ``),
                S(() => {
                  ge(t, M().length === 0), k(n, P());
                }),
                i(e, t);
            };
          c(n, (e) => {
            P() && e(r);
          });
          var a = C(n, 2);
          oe(
            a,
            17,
            () => _(L),
            (e) => e.id,
            (e, t) => {
              var n = Le(),
                r = ce(n, !0),
                a = {};
              S(
                (e) => {
                  (n.disabled = _(t).disabled),
                    ge(n, e),
                    k(r, _(t).label),
                    a !== (a = _(t).id) && (n.value = (n.__value = a) ?? ``);
                },
                [() => M().includes(_(t).id)],
              ),
                i(e, n);
            },
          ),
            i(e, t);
        };
      c(n, (e) => {
        f.children ? e(r) : e(o, -1);
      }),
        i(e, t);
    },
    Oe = w(f, `native`, 3, !1),
    j = w(f, `required`, 3, !1),
    ke = w(f, `element`, 15),
    M = w(f, `value`, 31, () => ie([])),
    N = w(f, `multiple`, 3, !1),
    Me = w(f, `searchable`, 3, !1),
    ot = w(f, `searchPosition`, 3, `trigger`),
    P = w(f, `placeholder`, 3, ``),
    st = w(f, `disabled`, 3, !1),
    ct = w(f, `error`, 3, !1),
    lt = w(f, `clearable`, 3, !1),
    ut = w(f, `showSelectAll`, 3, !1),
    dt = w(f, `selectAllLabel`, 3, `Select all`),
    ft = w(f, `showSelectedTick`, 3, !1),
    F = w(f, `open`, 15, !1),
    pt = w(f, `dropdownAlign`, 3, `left`),
    mt = w(f, `hierarchy`, 3, `default`),
    I = w(f, `usePortal`, 3, !1);
  function ht(e) {
    return e.map((e) => (typeof e == `string` ? { id: e, label: e } : e));
  }
  let L = D(() => ht(f.items)),
    R = v(``),
    gt = !1,
    z = v(-1),
    B = v(null),
    V = v(null),
    H = v(null),
    U = v(null),
    W = v(0),
    _t = v(0),
    vt = v(0),
    yt = v(``),
    bt = te(() => [...M()]),
    xt = v(null),
    St = v(!1),
    Ct = v(!1),
    G = D(() => st() || (!Oe() && _(Ct))),
    wt = D(() => _(St) && j() && !_(G) && M().length === 0),
    Tt = D(() =>
      ct() && typeof f.errorMessage == `string` && f.errorMessage.trim().length > 0
        ? f.errorMessage
        : _(wt)
          ? `Choose an option to continue.`
          : null,
    );
  b(() => {
    let e = _(B);
    if (e === null) E(Ct, !1);
    else
      return Ne(e, (e) => {
        E(Ct, e, !0), e && te(() => F()) && $();
      });
  }),
    b(() => {
      (M().length > 0 || !j()) && E(St, !1);
    }),
    b(() => {
      let e = _(xt);
      if (([...M()], e !== null)) for (let t of e.options) t.selected = t.hasAttribute(`data-current`);
    }),
    b(() => {
      let e = _(xt);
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
      t === Ce(t) && (_(V) ?? _(H))?.focus();
    });
  }
  let Dt = D(() => f.placement ?? (pt() === `right` ? `bottom-right` : `bottom-left`)),
    Ot = D(() => f.placement != null && f.placement !== `auto`),
    kt = v(null),
    At = D(() => (_(Dt) === `auto` ? (_(kt) ?? `bottom-left`) : _(Dt))),
    jt = D(() => _(Dt) === `auto` && _(kt) === null),
    K = D(() => (_(At) === `bottom-right` || _(At) === `top-right` ? `right` : `left`));
  function Mt(e) {
    if (_(B) === null || typeof window > `u`) return `bottom-left`;
    let t = _(B).getBoundingClientRect(),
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
    Y = D(() => ye(q, { error: _(Tt), invalid: ct() || _(wt) })),
    Pt = D(() => (typeof f.ariaLabel == `string` && f.ariaLabel.trim() !== `` ? f.ariaLabel : null)),
    Ft = D(() =>
      _(Pt) === null && typeof f.ariaLabelledby == `string` && f.ariaLabelledby.trim() !== ``
        ? f.ariaLabelledby.trim()
        : null,
    ),
    It = D(() => lt() && !_(G) && M().length > 0);
  function Lt(e) {
    e.stopPropagation(),
      M().length !== 0 &&
        (M([]),
        f.onchange?.(M()),
        f.onclear?.(),
        Me() && _(V) !== null ? ((gt = !0), _(V).focus(), (gt = !1)) : _(H)?.focus());
  }
  function Rt(e) {
    let t = _(L).find((t) => t.id === e);
    return typeof t == `object` ? t.label : e;
  }
  let X = D(() =>
      Me() && _(R).length > 0 ? _(L).filter((e) => e.label.toLowerCase().includes(_(R).toLowerCase())) : _(L),
    ),
    zt = D(() => N() && ut() && _(X).length > 0),
    Bt = D(() => _(X).filter((e) => M().includes(e.id)).length),
    Vt = D(() => _(X).length > 0 && _(Bt) === _(X).length),
    Ht = D(() => _(Bt) > 0 && _(Bt) < _(X).length),
    Z = D(() =>
      _(zt)
        ? [{ kind: `select-all` }, ..._(X).map((e) => ({ kind: `item`, item: e }))]
        : _(X).map((e) => ({ kind: `item`, item: e })),
    ),
    Q = D(() => {
      let e = M().at(0);
      return typeof e == `string` ? Rt(e) : ``;
    }),
    Ut = D(() => {
      let e = _(L).find((e) => e.id === M().at(0))?.displayLabel;
      return typeof e == `string` && e.trim().length > 0 ? e : _(Q);
    }),
    Wt = D(() => (typeof f.triggerPrefix == `string` && f.triggerPrefix.length > 0 ? `${f.triggerPrefix}: ` : ``)),
    Gt = D(() => (F() && !_(G) && _(z) >= 0 && _(z) < _(Z).length ? `${q}-option-${_(z)}` : null)),
    Kt = D(() => (F() && _(Q).length > 0 ? _(Q) : P()));
  b(() => {
    if (F() && typeof window < `u`)
      return be(() => {
        E(vt, _(vt) + 1);
      });
  });
  let qt = (e) => {
      if (!I()) return;
      let t = _(B) ?? e.parentElement,
        n = new Set([`--select-dropdown-width`, `--select-dropdown-min-width`, `--select-dropdown-max-width`]),
        r = () => {
          if (!t) return;
          let e = getComputedStyle(t),
            r = [],
            i = _(H)?.getBoundingClientRect().width ?? t.getBoundingClientRect().width;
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
      if (!I() || !F() || _(H) === null) return null;
      _(vt);
      let e = _(H).getBoundingClientRect(),
        t =
          typeof window > `u`
            ? { width: 1 / 0, height: 1 / 0 }
            : { width: window.innerWidth, height: window.innerHeight };
      return Pe({
        trigger: { left: e.left, right: e.right, top: e.top, bottom: e.bottom, width: e.width },
        dropdown: { width: _(W), height: _(_t) },
        matchTriggerWidth: !1,
        viewport: t,
        align: _(K),
        vertical: _(Ot) ? (_(At) === `top-left` || _(At) === `top-right` ? `top` : `bottom`) : `auto`,
        gap: 4,
      });
    }),
    Yt = D(() => {
      if ((_(W), _(yt), _(U) === null)) return 0;
      let e = getComputedStyle(_(U));
      return Number.parseFloat(e.borderLeftWidth) + Number.parseFloat(e.borderRightWidth);
    }),
    Xt = D(() => {
      let e = _(Jt);
      if (e === null || _(H) === null) return ``;
      let t = Se(xe(_(H), !0), e.left, e.top),
        n = t.transform === `` ? `` : `transform-origin:0 0;transform:${t.transform};`,
        r = Math.max(0, document.documentElement.clientWidth - 16 - _(Yt)),
        i = `min-width:max(min(${e.minWidth}px,${r}px),var(--select-dropdown-min-width,0px));`;
      return `top:${t.top}px;left:${t.left}px;${n}--_select-available-width:${r}px;${i}${_(yt)}`;
    }),
    Zt = D(() => {
      if (I() || !F() || _(B) === null || typeof window > `u`) return ``;
      _(vt);
      let e = _(B).getBoundingClientRect(),
        t = document.documentElement.clientWidth,
        n = f.placement == null || _(jt) ? t - 16 : _(K) === `right` ? e.right - 8 : t - e.left - 8,
        r = Math.max(0, n - _(Yt)),
        i = Math.max(0, e.width - (_(K) === `left` ? _(Yt) : 0)),
        a = `--_select-available-width:${r}px;--_select-trigger-min-width:${Math.min(i, r)}px;`;
      if (f.placement == null && _(W) > 0) {
        let n = _(K) === `right` ? e.right - _(W) : e.left,
          r = Math.max(8, Math.min(n, t - 8 - _(W))),
          i = _(K) === `right` ? n - r : r - n;
        a += `--_select-dropdown-shift:${i}px;`;
      }
      return a;
    }),
    Qt = D(() => {
      let e = _(Jt);
      return e === null
        ? _(At)
        : e.flippedUp
          ? _(K) === `right`
            ? `top-right`
            : `top-left`
          : _(K) === `right`
            ? `bottom-right`
            : `bottom-left`;
    }),
    $t = (e) => (
      _(Dt) === `auto` &&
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
    _(G) || F() || (F(!0), f.onopen?.(), E(z, -1), E(R, ``), _(J) && (await me(), _(V) !== null && _(V).focus()));
  }
  function $() {
    (fn = ``), (pn = 0), F(!1), f.onclose?.(), E(R, ``), E(z, -1);
  }
  function tn(e) {
    _(G) ||
      (_(L).find((t) => t.id === e)?.disabled !== !0 &&
        (N() ? M(M().includes(e) ? M().filter((t) => t !== e) : [...M(), e]) : (M([e]), $(), _(Nt) && _(H)?.focus()),
        f.onchange?.(M())));
  }
  function nn(e) {
    _(G) || (M(M().filter((t) => t !== e)), f.onchange?.(M()));
  }
  function rn() {
    _(G) ||
      (_(Vt)
        ? M(M().filter((e) => !_(X).some((t) => t.id === e)))
        : M([...new Set([...M(), ..._(X).map((e) => e.id)])]),
      f.onchange?.(M()));
  }
  function an() {
    if (_(z) < 0 || _(z) >= _(Z).length) return;
    let e = _(Z).at(_(z));
    typeof e == `object` && e && (e.kind === `select-all` ? rn() : tn(e.item.id));
  }
  async function on(e) {
    let t = _(z) + e,
      n = t >= 0 && t < _(Z).length ? t : F() ? un(t < 0 ? `last` : `first`) : -1;
    n < 0 || (await sn(n));
  }
  async function sn(e) {
    E(z, e, !0), await me();
    let t = _(U)?.querySelector(`.select-option.highlighted`);
    t instanceof HTMLElement && t.scrollIntoView({ block: `nearest` });
  }
  function cn(e) {
    return e.kind === `select-all` || e.item.disabled !== !0;
  }
  function ln(e) {
    return e.ctrlKey || e.metaKey || e.altKey || e.shiftKey;
  }
  function un(e) {
    return e === `first` ? _(Z).findIndex(cn) : _(Z).findLastIndex(cn);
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
      o = i || r === `` ? _(z) + 1 : Math.max(0, _(z));
    for (let t = 0; t < _(Z).length; t++) {
      let n = (o + t) % _(Z).length,
        r = _(Z).at(n);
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
    return _(U) === null ? [] : [..._(U).querySelectorAll(gn)];
  }
  function vn(e) {
    if (_(H) === null || typeof document > `u`) return;
    let t = [...document.querySelectorAll(gn)].filter((e) => e.closest(`.select-dropdown`) === null);
    t.at(t.indexOf(e) + 1)?.focus();
  }
  function yn(e) {
    if (!_(G))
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
          if (N() && _(R) === `` && M().length > 0) {
            let e = M().at(-1);
            typeof e == `string` && nn(e);
          }
          break;
        case `Tab`: {
          if (!F()) break;
          let t = _n(),
            n = _(J) && _(V) !== null ? _(V) : _(H);
          if (t.length === 0 || n === null) {
            _(U) !== null && (_(U).inert = !0), $();
            break;
          }
          let r = Ce(_(H));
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
    e.key === `Tab` && e.target !== _(V) && yn(e);
  }
  let xn = (e) => (e.addEventListener(`keydown`, bn), { destroy: () => e.removeEventListener(`keydown`, bn) });
  function Sn(e) {
    e.target instanceof HTMLInputElement && (E(R, e.target.value, !0), !F() && !_(Nt) && en(), E(z, -1));
  }
  function Cn() {
    !F() && !gt && en();
  }
  function wn(e) {
    return {
      destroy: Ae({
        element: () => _(B),
        onOutside: (e) => {
          je(_(U), e) || $();
        },
        onEscape: () => {
          $(), !_(J) && _(H) !== null && _(H).focus();
        },
      }),
    };
  }
  r(() => () => {
    F() && f.onclose?.();
  });
  var Tn = d(),
    En = T(Tn),
    Dn = (e) => {
      var t = d(),
        n = T(t),
        r = (e) => {
          var t = ze();
          ne(
            t,
            () => ({
              ...f.nativeAttrs,
              id: f.id,
              name: f.name,
              multiple: !0,
              required: j(),
              disabled: _(G),
              class: f.classes ?? ``,
              "aria-label": f.ariaLabel ?? null,
              "aria-labelledby": f.ariaLabelledby ?? null,
              "data-pw": f.testId,
              [he]: { "select-native": !0 },
            }),
            void 0,
            void 0,
            void 0,
            `svelte-15sddv8`,
          ),
            se(t, () => {
              var e = y(t),
                n = d(),
                r = T(n);
              De(r), i(e, n);
            }),
            g(
              t,
              (e) => ke(e),
              () => ke(),
            ),
            h(
              t,
              () => M(),
              (e) => {
                M(typeof e == `string` ? [e] : e), f.onchange?.(M());
              },
            ),
            i(e, t);
        },
        a = (e) => {
          var t = ze();
          ne(
            t,
            () => ({
              ...f.nativeAttrs,
              id: f.id,
              name: f.name,
              required: j(),
              disabled: _(G),
              class: f.classes ?? ``,
              "aria-label": f.ariaLabel ?? null,
              "aria-labelledby": f.ariaLabelledby ?? null,
              "data-pw": f.testId,
              [he]: { "select-native": !0 },
            }),
            void 0,
            void 0,
            void 0,
            `svelte-15sddv8`,
          ),
            se(t, () => {
              var e = y(t),
                n = d(),
                r = T(n);
              De(r), i(e, n);
            }),
            g(
              t,
              (e) => ke(e),
              () => ke(),
            ),
            h(
              t,
              () => M()[0] ?? ``,
              (e) => {
                M(typeof e == `string` ? [e] : e), f.onchange?.(M());
              },
            ),
            i(e, t);
        };
      c(n, (e) => {
        N() ? e(r) : e(a, -1);
      }),
        i(e, t);
    },
    On = (n) => {
      var r = at();
      ne(
        r,
        () => ({
          class: `select ${f.classes ?? `` ?? ``}`,
          ...(typeof f.testId == `string` ? { "data-pw": f.testId, testID: f.testId } : {}),
          [he]: { open: F(), disabled: _(G), error: ct() || _(wt), ghost: mt() === `ghost` },
        }),
        void 0,
        void 0,
        void 0,
        `svelte-15sddv8`,
      );
      {
        let n = (t) => {
          var n = d(),
            r = T(n),
            o = (e) => {
              var t = Be();
              i(e, t);
            },
            s = (t) => {
              var n = d(),
                r = T(n);
              oe(
                r,
                19,
                () => _(Z),
                (e) => (e.kind === `select-all` ? `select-all` : e.item.id),
                (t, n, r) => {
                  var o = d(),
                    s = T(o),
                    u = (t) => {
                      var n = We(),
                        o = () => E(z, _(r), !0);
                      ne(
                        n,
                        () => ({
                          class: `select-option select-all`,
                          role: `option`,
                          id: `${q}-option-${_(r)}`,
                          "aria-selected": _(Vt),
                          "aria-label": _(Ht) ? `${dt()}, ${_(Bt)} of ${_(X).length} selected` : dt(),
                          tabindex: `-1`,
                          ...(typeof f.testId == `string`
                            ? { "data-pw": `${f.testId}-select-all`, testID: `${f.testId}-select-all` }
                            : {}),
                          onclick: rn,
                          onmouseenter: o,
                          [he]: { multi: N(), selected: _(Vt), highlighted: _(r) === _(z) },
                        }),
                        void 0,
                        void 0,
                        void 0,
                        `svelte-15sddv8`,
                      );
                      var s = y(n),
                        u = (e) => {
                          var t = d(),
                            n = T(t);
                          a(
                            n,
                            () => f.optionIndicator,
                            () => ({ checked: _(Vt), indeterminate: _(Ht) }),
                          ),
                            i(e, t);
                        },
                        p = (t) => {
                          var n = Ue();
                          let r;
                          var a = y(n),
                            o = (t) => {
                              var n = Ve();
                              l(n, () => Fe, !0), e(n), i(t, n);
                            },
                            s = (e) => {
                              var t = He();
                              S(() => {
                                x(t, `data-pw`, typeof f.testId == `string` ? `${f.testId}-select-all-dash` : null),
                                  x(t, `testid`, typeof f.testId == `string` ? `${f.testId}-select-all-dash` : null);
                              }),
                                i(e, t);
                            };
                          c(a, (e) => {
                            _(Vt) ? e(o) : _(Ht) && e(s, 1);
                          }),
                            e(n),
                            S(() => {
                              (r = O(n, 1, `select-option-indicator svelte-15sddv8`, null, r, {
                                checked: _(Vt),
                                indeterminate: _(Ht),
                              })),
                                x(n, `data-checked`, _(Vt) ? `true` : `false`),
                                x(
                                  n,
                                  `data-pw`,
                                  typeof f.testId == `string` ? `${f.testId}-select-all-indicator` : null,
                                ),
                                x(n, `testid`, typeof f.testId == `string` ? `${f.testId}-select-all-indicator` : null);
                            }),
                            i(t, n);
                        };
                      c(s, (e) => {
                        typeof f.optionIndicator == `function` ? e(u) : e(p, -1);
                      });
                      var m = C(s);
                      e(n), S(() => k(m, ` ${dt() ?? ``}`)), i(t, n);
                    },
                    p = (t) => {
                      var o = Ke(),
                        s = () => tn(_(n).item.id),
                        u = () => {
                          _(n).item.disabled !== !0 && E(z, _(r), !0);
                        };
                      ne(
                        o,
                        (e, t) => ({
                          class: `select-option`,
                          role: `option`,
                          id: `${q}-option-${_(r)}`,
                          "aria-selected": e,
                          "aria-disabled": _(n).item.disabled === !0 ? `true` : null,
                          tabindex: `-1`,
                          ...(typeof _(n).item.testId == `string`
                            ? { "data-pw": _(n).item.testId, testID: _(n).item.testId }
                            : typeof f.itemTestId == `string`
                              ? {
                                  "data-pw": `${f.itemTestId}-${_(n).item.id}`,
                                  testID: `${f.itemTestId}-${_(n).item.id}`,
                                }
                              : typeof f.testId == `string`
                                ? { "data-pw": `${f.testId}-${_(n).item.id}`, testID: `${f.testId}-${_(n).item.id}` }
                                : {}),
                          onclick: s,
                          onmouseenter: u,
                          [he]: {
                            multi: N(),
                            tickable: ft() && !N(),
                            selected: t,
                            highlighted: _(r) === _(z),
                            "select-option-disabled": _(n).item.disabled === !0,
                          },
                        }),
                        [() => M().includes(_(n).item.id), () => M().includes(_(n).item.id)],
                        void 0,
                        void 0,
                        `svelte-15sddv8`,
                      );
                      var p = y(o),
                        m = (t) => {
                          var r = d(),
                            o = T(r),
                            s = (e) => {
                              var t = d(),
                                r = T(t);
                              {
                                let e = D(() => ({ checked: M().includes(_(n).item.id), indeterminate: !1 }));
                                a(
                                  r,
                                  () => f.optionIndicator,
                                  () => _(e),
                                );
                              }
                              i(e, t);
                            },
                            u = (t) => {
                              var r = Ue();
                              let a;
                              var o = y(r),
                                s = (t) => {
                                  var n = Ve();
                                  l(n, () => Fe, !0), e(n), i(t, n);
                                },
                                u = D(() => M().includes(_(n).item.id));
                              c(o, (e) => {
                                _(u) && e(s);
                              }),
                                e(r),
                                S(
                                  (e, t) => {
                                    (a = O(r, 1, `select-option-indicator svelte-15sddv8`, null, a, { checked: e })),
                                      x(r, `data-checked`, t),
                                      x(
                                        r,
                                        `data-pw`,
                                        typeof f.testId == `string`
                                          ? `${f.testId}-option-indicator-${_(n).item.id}`
                                          : null,
                                      ),
                                      x(
                                        r,
                                        `testid`,
                                        typeof f.testId == `string`
                                          ? `${f.testId}-option-indicator-${_(n).item.id}`
                                          : null,
                                      );
                                  },
                                  [
                                    () => M().includes(_(n).item.id),
                                    () => (M().includes(_(n).item.id) ? `true` : `false`),
                                  ],
                                ),
                                i(t, r);
                            };
                          c(o, (e) => {
                            typeof f.optionIndicator == `function` ? e(s) : e(u, -1);
                          }),
                            i(t, r);
                        };
                      c(p, (e) => {
                        N() && e(m);
                      });
                      var h = C(p, 2),
                        g = (e) => {
                          Te(e, {
                            inlineSvg: !0,
                            get src() {
                              return _(n).item.icon;
                            },
                            alt: ``,
                            fallback: ``,
                            classes: `select-option-icon`,
                          });
                        };
                      c(h, (e) => {
                        typeof _(n).item.icon == `string` && _(n).item.icon.length > 0 && e(g);
                      });
                      var ee = C(h, 2),
                        v = ce(ee, !0),
                        te = C(ee, 2),
                        re = (t) => {
                          var n = Ge();
                          l(n, () => Fe, !0), e(n), i(t, n);
                        },
                        b = D(() => ft() && !N() && M().includes(_(n).item.id));
                      c(te, (e) => {
                        _(b) && e(re);
                      }),
                        e(o),
                        S(() => k(v, _(n).item.label)),
                        i(t, o);
                    };
                  c(s, (e) => {
                    _(n).kind === `select-all` ? e(u) : e(p, -1);
                  }),
                    i(t, o);
                },
              ),
                i(t, n);
            };
          c(r, (e) => {
            _(X).length === 0 ? e(o) : e(s, -1);
          }),
            i(t, n);
        };
        var o = y(r),
          s = (t) => {
            var n = Ye();
            x(n, `tabindex`, -1);
            var r = y(n);
            oe(
              r,
              16,
              () => bt,
              (e) => e,
              (e, t, n, r) => {
                var a = qe(),
                  o = {};
                S(() => {
                  o !== (o = t) && (a.value = (a.__value = o) ?? ``);
                }),
                  i(e, a);
              },
            );
            var a = C(r);
            oe(
              a,
              16,
              M,
              (e) => e,
              (e, t, n, r) => {
                var a = Je(),
                  o = {};
                S(() => {
                  o !== (o = t) && (a.value = (a.__value = o) ?? ``);
                }),
                  i(e, a);
              },
            ),
              e(n),
              g(
                n,
                (e) => E(xt, e),
                () => _(xt),
              ),
              S(() => {
                x(n, `name`, typeof f.name == `string` && f.name.length > 0 ? f.name : null),
                  (n.required = j()),
                  (n.disabled = _(G));
              }),
              p(`focus`, n, Et),
              p(`invalid`, n, () => E(St, !0)),
              i(t, n);
          };
        c(o, (e) => {
          (j() || (typeof f.name == `string` && f.name.length > 0)) && e(s);
        });
        var u = C(o, 2);
        let Ce;
        var h = y(u);
        ne(
          h,
          () => ({
            class: `select-trigger`,
            onclick: hn,
            onkeydown: yn,
            role: `combobox`,
            "aria-expanded": F(),
            "aria-haspopup": `listbox`,
            "aria-controls": F() && !_(G) ? q : null,
            "aria-label": _(Pt),
            "aria-labelledby": _(Ft),
            "aria-disabled": _(G) ? `true` : null,
            "aria-required": j() ? `true` : null,
            "aria-invalid": _(Y).ariaInvalid,
            "aria-describedby": _(Y).describedBy,
            ...(_(Gt) === null ? {} : { "aria-activedescendant": _(Gt) }),
            tabindex: _(G) || _(J) ? -1 : 0,
          }),
          void 0,
          void 0,
          void 0,
          `svelte-15sddv8`,
        );
        var v = y(h),
          te = (e) => {
            Te(
              e,
              pe(
                {
                  inlineSvg: !0,
                  get src() {
                    return f.leftIcon;
                  },
                  alt: ``,
                  fallback: ``,
                  classes: `select-left-icon`,
                },
                () => (typeof f.leftIconTestId == `string` ? { testId: f.leftIconTestId } : {}),
              ),
            );
          };
        c(v, (e) => {
          typeof f.leftIcon == `string` && f.leftIcon.length > 0 && e(te);
        });
        var b = C(v, 2),
          ie = (e) => {
            var t = d(),
              n = T(t),
              r = (e) => {
                var t = Re(),
                  n = T(t);
                a(
                  n,
                  () => f.triggerSummary,
                  () => ({ value: M(), items: _(L) }),
                );
                var r = C(n, 2),
                  o = (e) => {
                    var t = Xe();
                    ue(t),
                      g(
                        t,
                        (e) => E(V, e),
                        () => _(V),
                      ),
                      S(() => {
                        re(t, _(R)),
                          x(t, `placeholder`, M().length === 0 ? P() : ``),
                          (t.disabled = _(G)),
                          x(t, `aria-label`, _(Pt)),
                          x(t, `aria-labelledby`, _(Ft)),
                          x(t, `aria-required`, j() ? `true` : null),
                          x(t, `aria-invalid`, _(Y).ariaInvalid),
                          x(t, `aria-describedby`, _(Y).describedBy),
                          x(t, `tabindex`, _(G) ? -1 : 0),
                          x(t, `data-pw`, typeof f.testId == `string` ? `${f.testId}-search` : null),
                          x(t, `testid`, typeof f.testId == `string` ? `${f.testId}-search` : null);
                      }),
                      m(`input`, t, Sn),
                      p(`focus`, t, Cn),
                      i(e, t);
                  };
                c(r, (e) => {
                  _(J) && e(o);
                }),
                  i(e, t);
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
                              return _(n);
                            },
                            dismissible: !0,
                            get disabled() {
                              return _(G);
                            },
                            ondismiss: () => nn(t),
                          },
                          () => (typeof f.testId == `string` ? { testId: `${f.testId}-pill-${t}` } : {}),
                        ),
                      );
                    }
                  },
                );
                var r = C(n, 2),
                  a = (e) => {
                    var t = Xe();
                    ue(t),
                      g(
                        t,
                        (e) => E(V, e),
                        () => _(V),
                      ),
                      S(() => {
                        re(t, _(R)),
                          x(t, `placeholder`, M().length === 0 ? P() : ``),
                          (t.disabled = _(G)),
                          x(t, `aria-label`, _(Pt)),
                          x(t, `aria-labelledby`, _(Ft)),
                          x(t, `aria-required`, j() ? `true` : null),
                          x(t, `aria-invalid`, _(Y).ariaInvalid),
                          x(t, `aria-describedby`, _(Y).describedBy),
                          x(t, `tabindex`, _(G) ? -1 : 0),
                          x(t, `data-pw`, typeof f.testId == `string` ? `${f.testId}-search` : null),
                          x(t, `testid`, typeof f.testId == `string` ? `${f.testId}-search` : null);
                      }),
                      m(`input`, t, Sn),
                      p(`focus`, t, Cn),
                      i(e, t);
                  },
                  o = (e) => {
                    var t = Ze(),
                      n = ce(t, !0);
                    S(() => k(n, P())), i(e, t);
                  };
                c(r, (e) => {
                  _(J) ? e(a) : M().length === 0 && e(o, 1);
                }),
                  i(e, t);
              };
            c(n, (e) => {
              typeof f.triggerSummary == `function` ? e(r) : e(o, -1);
            }),
              i(e, t);
          },
          se = (e) => {
            var t = Xe();
            ue(t),
              g(
                t,
                (e) => E(V, e),
                () => _(V),
              ),
              S(() => {
                re(t, F() ? _(R) : _(Q)),
                  x(t, `placeholder`, _(Kt)),
                  (t.disabled = _(G)),
                  x(t, `aria-label`, _(Pt)),
                  x(t, `aria-labelledby`, _(Ft)),
                  x(t, `aria-required`, j() ? `true` : null),
                  x(t, `aria-invalid`, _(Y).ariaInvalid),
                  x(t, `aria-describedby`, _(Y).describedBy),
                  x(t, `tabindex`, _(G) ? -1 : 0),
                  x(t, `data-pw`, typeof f.testId == `string` ? `${f.testId}-search` : null),
                  x(t, `testid`, typeof f.testId == `string` ? `${f.testId}-search` : null);
              }),
              m(`input`, t, Sn),
              p(`focus`, t, Cn),
              i(e, t);
          },
          me = (t) => {
            var n = $e(),
              r = y(n),
              a = (e) => {
                var t = Qe(),
                  n = T(t),
                  r = ce(n),
                  a = C(n),
                  o = ce(a, !0);
                S(() => {
                  k(r, `${_(Wt) ?? ``}${_(Ut) ?? ``}`), k(o, _(Q));
                }),
                  i(e, t);
              },
              o = (e) => {
                var t = fe();
                S(() => k(t, `${_(Wt) ?? ``}${(_(Q).length > 0 ? _(Q) : P()) ?? ``}`)), i(e, t);
              };
            c(r, (e) => {
              _(Q).length > 0 && _(Ut) !== _(Q) ? e(a) : e(o, -1);
            }),
              e(n),
              S(() => {
                O(n, 1, ae(_(Q).length > 0 ? `select-value` : `select-placeholder`), `svelte-15sddv8`),
                  x(n, `title`, _(Ut) === _(Q) ? void 0 : _(Q));
              }),
              i(t, n);
          };
        c(b, (e) => {
          N() ? e(ie) : _(J) ? e(se, 1) : e(me, -1);
        });
        var w = C(b, 2);
        l(w, () => Ee, !0),
          e(w),
          e(h),
          g(
            h,
            (e) => E(H, e),
            () => _(H),
          );
        var ge = C(h, 2),
          ve = (e) => {
            var t = et();
            S(() => {
              x(t, `data-pw`, typeof f.testId == `string` ? `${f.testId}-clear` : null),
                x(t, `testid`, typeof f.testId == `string` ? `${f.testId}-clear` : null);
            }),
              m(`keydown`, t, (e) => {
                (e.key === `Enter` || e.key === ` `) && e.stopPropagation();
              }),
              m(`click`, t, Lt),
              i(e, t);
          };
        c(ge, (e) => {
          _(It) && e(ve);
        }),
          e(u);
        var ye = C(u, 2),
          be = (e) => {
            {
              let t = D(() => (typeof f.testId == `string` ? `${f.testId}-error-message` : null));
              _e(e, {
                get id() {
                  return _(Y).errorId;
                },
                get text() {
                  return _(Tt);
                },
                get testId() {
                  return _(t);
                },
                alert: !0,
                classes: `select-error-message sui-select-field-message`,
              });
            }
          };
        c(ye, (e) => {
          _(Y).showsError && e(be);
        });
        var xe = C(ye, 2),
          Se = (r) => {
            var o = d(),
              s = T(o),
              l = (r) => {
                var o = rt();
                let s;
                var l = y(o),
                  u = (e) => {
                    var t = tt();
                    ue(t),
                      g(
                        t,
                        (e) => E(V, e),
                        () => _(V),
                      ),
                      S(() => {
                        re(t, _(R)),
                          x(t, `placeholder`, P().length > 0 ? P() : `Search`),
                          x(t, `aria-controls`, q),
                          x(t, `data-pw`, typeof f.testId == `string` ? `${f.testId}-menu-search` : null),
                          x(t, `testid`, typeof f.testId == `string` ? `${f.testId}-menu-search` : null);
                      }),
                      m(`input`, t, Sn),
                      m(`keydown`, t, yn),
                      i(e, t);
                  };
                c(l, (e) => {
                  _(Nt) && e(u);
                });
                var d = C(l, 2);
                let p;
                var h = y(d);
                n(h), e(d);
                var v = C(d, 2),
                  te = (t) => {
                    var n = nt(),
                      r = y(n);
                    a(r, () => f.bottomContent), e(n), i(t, n);
                  };
                c(v, (e) => {
                  typeof f.bottomContent == `function` && e(te);
                }),
                  e(o),
                  t(o, (e) => $t?.(e)),
                  g(
                    o,
                    (e) => E(U, e),
                    () => _(U),
                  ),
                  de(() => le(o, `clientWidth`, (e) => E(W, e))),
                  de(() => le(o, `clientHeight`, (e) => E(_t, e))),
                  t(o, (e) => xn?.(e)),
                  t(o, (e) => qt?.(e)),
                  t(o, (e) => wn?.(e)),
                  S(() => {
                    (s = O(o, 1, `select-dropdown svelte-15sddv8`, null, s, {
                      "select-dropdown-right": _(K) === `right`,
                      "select-dropdown-up": !I() && (_(Qt) === `top-left` || _(Qt) === `top-right`),
                      "select-dropdown-measuring": _(jt),
                      "select-dropdown-portal": I(),
                    })),
                      x(o, `data-placement`, _(Qt)),
                      ee(o, I() ? _(Xt) : _(Zt)),
                      x(d, `id`, q),
                      x(d, `aria-label`, _(Pt)),
                      x(d, `aria-labelledby`, _(Ft)),
                      x(d, `aria-multiselectable`, N()),
                      (p = O(d, 1, `svelte-15sddv8`, null, p, { "select-menu-list": _(Nt) }));
                  }),
                  i(r, o);
              },
              u = (r) => {
                var a = it();
                let o;
                var s = y(a);
                n(s),
                  e(a),
                  t(a, (e) => $t?.(e)),
                  g(
                    a,
                    (e) => E(U, e),
                    () => _(U),
                  ),
                  de(() => le(a, `clientWidth`, (e) => E(W, e))),
                  de(() => le(a, `clientHeight`, (e) => E(_t, e))),
                  t(a, (e) => qt?.(e)),
                  t(a, (e) => wn?.(e)),
                  S(() => {
                    (o = O(a, 1, `select-dropdown svelte-15sddv8`, null, o, {
                      "select-dropdown-right": _(K) === `right`,
                      "select-dropdown-up": !I() && (_(Qt) === `top-left` || _(Qt) === `top-right`),
                      "select-dropdown-measuring": _(jt),
                      "select-dropdown-portal": I(),
                    })),
                      x(a, `data-placement`, _(Qt)),
                      x(a, `id`, q),
                      x(a, `aria-label`, _(Pt)),
                      x(a, `aria-labelledby`, _(Ft)),
                      x(a, `aria-multiselectable`, N()),
                      ee(a, I() ? _(Xt) : _(Zt));
                  }),
                  i(r, a);
              };
            c(s, (e) => {
              _(Nt) || typeof f.bottomContent == `function` ? e(l) : e(u, -1);
            }),
              i(r, o);
          };
        c(xe, (e) => {
          F() && !_(G) && e(Se);
        }),
          e(r),
          g(
            r,
            (e) => E(B, e),
            () => _(B),
          ),
          S(() => (Ce = O(u, 1, `select-control svelte-15sddv8`, null, Ce, { "has-clear": _(It) })));
      }
      i(n, r);
    };
  c(En, (e) => {
    Oe() ? e(Dn) : e(On, -1);
  }),
    i(o, Tn),
    u();
}
o([`input`, `keydown`, `click`]);
export { Ae as i, Fe as n, je as r, ot as t };
