import "./kArhq8yi.js";
import {
  $ as e,
  A as t,
  B as n,
  D as r,
  E as i,
  F as a,
  G as o,
  H as s,
  I as c,
  J as l,
  L as u,
  M as d,
  N as f,
  O as p,
  R as m,
  T as h,
  a as g,
  at as _,
  b as v,
  ct as y,
  et as b,
  f as x,
  ft as S,
  g as C,
  h as w,
  i as T,
  it as E,
  j as D,
  k as O,
  l as k,
  lt as A,
  m as j,
  n as M,
  nt as N,
  ot as P,
  p as F,
  pt as I,
  rt as L,
  ut as R,
  w as z,
  x as B,
  y as V,
  z as H,
} from "./CEmUP5mX.js";
function U(e, t, n, r, i) {
  let a = `Valid`;
  switch (t) {
    case `email`:
      a = K(e);
      break;
    case `tel`:
      a = n === null ? ee(e) : W(e, n, r);
      break;
    case `password`:
      a = G(e, n, r);
      break;
    case `text`:
      a = W(e, n, r);
  }
  return (
    i.forEach((t) => {
      let n = t(e, a);
      a =
        n === `Invalid` ? `Invalid` : n === `InProgress` ? `InProgress` : a === `Valid` && n === `Valid` ? `Valid` : a;
    }),
    a
  );
}
function W(e, t, n) {
  return t === null || t.test(e) ? `Valid` : (n !== null && n.test(e)) || e.length === 0 ? `InProgress` : `Invalid`;
}
function G(e, t, n) {
  return t === null || t.test(e) ? `Valid` : n !== null && n.test(e) && e.length === 0 ? `InProgress` : `Invalid`;
}
function K(e) {
  try {
    let t = new RegExp(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      ),
      n = new RegExp(/[^ ]{1,}[\w0-9.,_,@]{0,}/);
    return t.test(e) ? `Valid` : n.test(e) || e.length === 0 ? `InProgress` : `Invalid`;
  } catch (e) {
    console.error(`Email Regex creation failed: `, e);
  }
  return `Valid`;
}
function ee(e) {
  try {
    let t = RegExp(`^[6-9]{1}[0-9]{9}$`),
      n = RegExp(`^[6-9]{1}[0-9]{0,9}$`);
    return t.test(e) ? `Valid` : n.test(e) || e.length === 0 ? `InProgress` : `Invalid`;
  } catch (e) {
    console.error(`Phone Regex creation failed`, e);
  }
  return e.length === 10 ? `Valid` : e.length > 10 ? `InProgress` : `Invalid`;
}
var q = f(`<div></div>`);
function J(e, t) {
  var n = q();
  l(() => v(n, 1, `loader ${t.classes ?? `` ?? ``}`, `svelte-19nlkku`)), D(e, n);
}
var te = f(`<div class="button-progress-bar svelte-pcqgy8"></div>`),
  ne = f(`<div class="button-loader svelte-pcqgy8"><!></div>`),
  Y = f(`<div class="button-icon svelte-pcqgy8"><!></div>`),
  X = f(`<div class="button-text svelte-pcqgy8"></div>`),
  re = f(`<div><!> <button><!> <!> <!> <!></button></div>`);
function ie(t, r) {
  R(r, !0);
  let i = T(r, `enable`, 3, !0),
    a = T(r, `disabled`, 3, !1),
    o = T(r, `showLoader`, 3, !1),
    s = T(r, `type`, 3, `button`),
    c = T(r, `onkeyup`, 3, () => {}),
    f = T(r, `showProgressBar`, 15, !1),
    p = y(() => !i() || a() || o());
  function m(e) {
    f() || (r.onclick?.(e), o() && r.loaderType === `ProgressBar` && f(!0));
  }
  var g = re(),
    _ = e(g),
    x = (e) => {
      var t = te();
      D(e, t);
    };
  O(_, (e) => {
    f() && e(x);
  });
  var C = L(_, 2);
  let E;
  var k = e(C),
    j = (t) => {
      var n = ne();
      J(e(n), {}), S(n), D(t, n);
    };
  O(k, (e) => {
    o() && r.loaderType === `Circular` && e(j);
  });
  var M = L(k, 2),
    N = (t) => {
      var n = Y(),
        i = e(n);
      z(i, () => r.icon), S(n), D(t, n);
    };
  O(M, (e) => {
    typeof r.icon == `function` && e(N);
  });
  var P = L(M, 2),
    F = (e) => {
      var t = X();
      h(t, () => r.text, !0), S(t), D(e, t);
    };
  O(P, (e) => {
    typeof r.text == `string` && r.text.length > 0 && e(F);
  });
  var I = L(P, 2),
    B = (e) => {
      var t = d(),
        n = b(t);
      z(n, () => r.children), D(e, t);
    };
  O(I, (e) => {
    typeof r.children == `function` && e(B);
  }),
    S(C),
    S(g),
    l(() => {
      v(g, 1, `button-container ${r.classes ?? `` ?? ``}`, `svelte-pcqgy8`),
        (C.disabled = n(p)),
        w(C, `type`, s()),
        w(C, `data-pw`, r.testId),
        w(C, `aria-label`, r.ariaLabel),
        w(C, `aria-expanded`, r.ariaExpanded),
        w(C, `aria-selected`, r.ariaSelected),
        w(C, `role`, r.role),
        (E = v(C, 1, `svelte-pcqgy8`, null, E, { disabled: n(p) }));
    }),
    u(`click`, C, m),
    u(`keyup`, C, function (...e) {
      c()?.apply(this, e);
    }),
    D(t, g),
    A();
}
c([`click`, `keyup`]), c([`click`, `keydown`]);
var ae = f(`<label class="label svelte-sft3ey"> </label>`),
  oe = f(`<textarea></textarea>`),
  se = f(`<input/>`),
  Z = f(`<div class="error-message svelte-sft3ey"> </div>`),
  ce = f(`<div class="info-message svelte-sft3ey"> </div>`),
  le = f(`<div><!> <!> <!> <!></div>`);
function ue(r, i) {
  R(i, !0);
  let a = T(i, `value`, 15, ``),
    s = T(i, `placeholder`, 3, ``),
    c = T(i, `dataType`, 3, `text`),
    d = T(i, `label`, 3, ``),
    f = T(i, `onErrorMessage`, 3, ``),
    p = T(i, `infoMessage`, 3, ``),
    h = T(i, `validators`, 19, () => []),
    g = T(i, `disable`, 3, !1),
    b = T(i, `validationPattern`, 3, null),
    x = T(i, `inProgressPattern`, 3, null),
    E = T(i, `addFocusColor`, 3, !1),
    M = T(i, `maxLength`, 3, 1e3),
    F = T(i, `minLength`, 3, 0),
    I = T(i, `actionInput`, 3, !1),
    z = T(i, `useTextArea`, 3, !1),
    B = T(i, `autoComplete`, 3, `on`),
    H = T(i, `name`, 3, ``),
    W = T(i, `testId`, 3, ``),
    G = T(i, `textTransformers`, 19, () => []),
    K = T(i, `textViewPresentation`, 19, () => []),
    ee = T(i, `onFocus`, 3, () => {}),
    q = T(i, `onFocusout`, 3, () => {}),
    J = T(i, `onBlur`, 3, () => {}),
    te = T(i, `onInput`, 3, () => {}),
    ne = T(i, `onPaste`, 3, () => {}),
    Y = T(i, `onStateChange`, 3, () => {}),
    X = T(i, `onClick`, 3, () => {}),
    re = T(i, `onKeyDown`, 3, () => {});
  function ie() {
    try {
      n(Q)?.focus(), n(Q)?.scrollIntoView({ behavior: `smooth`, block: `center` });
    } catch (e) {
      console.error(`Error focusing or scrolling inputElement:`, e);
    }
  }
  function ue() {
    try {
      n(Q)?.blur();
    } catch (e) {
      console.error(`Error blurring inputElement:`, e);
    }
  }
  function de() {
    return n(Q);
  }
  let Q = P(null),
    $ = y(() => {
      let e = U(a(), c(), b(), x(), h());
      return e === `InProgress` && a().length > 0 && n(Q) !== null && n(Q) !== document.activeElement ? `Invalid` : e;
    }),
    fe = y(() => n($) === `Invalid`);
  function pe(e) {
    if (n(Q) === null) return;
    let t = n(Q).value;
    if (c() === `tel` && t.length > 0) {
      (t = G().reduce((e, t) => t(e), t)), (t = t.replace(/\D+|\D/gm, ``));
      let e = t.length;
      if (e === 0) {
        n(Q).value = a();
        return;
      }
      if (e > M()) {
        if (a().length === M()) {
          n(Q).value = he(a());
          return;
        }
        t = t.substring(e - M());
      }
      (t = he(t)), (n(Q).value = t);
    }
    a(n(Q).value), te()(n(Q).value, e);
  }
  function me(e) {
    if (n(Q) !== null && e.clipboardData && c() === `tel`) {
      let t = e.clipboardData.getData(`text`);
      t = G().reduce((e, t) => t(e), t);
      let n = t.replace(/\D+|\D/gm, ``),
        r = n.length;
      if ((n.length === 0 && e.preventDefault(), n.length > M())) {
        let t = he(n.substring(r - M()));
        a(t), ne()(e), e.preventDefault();
      }
    }
  }
  function he(e) {
    return K().reduce((e, t) => t(e), e);
  }
  function ge(e) {
    n($) === `InProgress` && a().length > 0 && _($, `Invalid`), q()(e), J()(e);
  }
  y(() => {
    let e = n($);
    return Y()(e), e;
  });
  var _e = { focus: ie, blur: ue, getInputRef: de },
    ve = le();
  let ye;
  var be = e(ve),
    xe = (e) => {
      var n = ae(),
        r = N(n, !0);
      l(() => {
        w(n, `for`, H()), t(r, d());
      }),
        D(e, n);
    };
  O(be, (e) => {
    typeof d() == `string` && d() !== `` && !I() && e(xe);
  });
  var Se = L(be, 2),
    Ce = (e) => {
      var t = oe();
      o(t);
      let r;
      k(
        t,
        (e) => _(Q, e),
        () => n(Q),
      ),
        l(() => {
          C(t, a()),
            w(t, `placeholder`, s()),
            w(t, `autocomplete`, B()),
            w(t, `name`, H()),
            w(t, `role`, i.role),
            w(t, `aria-expanded`, i.ariaExpanded),
            w(t, `aria-autocomplete`, i.ariaAutocomplete),
            w(t, `aria-controls`, i.ariaControls),
            w(t, `aria-activedescendant`, i.ariaActivedescendant),
            V(t, `--focus-border: ${+!!E()}px;`),
            (t.disabled = g()),
            w(t, `maxlength`, c() === `tel` ? null : M()),
            w(t, `minlength`, F()),
            (r = v(t, 1, `svelte-sft3ey`, null, r, { "action-input": I() }));
        }),
        m(`focus`, t, function (...e) {
          ee()?.apply(this, e);
        }),
        u(`focusout`, t, ge),
        u(`input`, t, pe),
        m(`paste`, t, me),
        u(`click`, t, function (...e) {
          X()?.apply(this, e);
        }),
        u(`keydown`, t, function (...e) {
          re()?.apply(this, e);
        }),
        D(e, t);
    },
    we = (e) => {
      var t = se();
      j(t);
      let r;
      k(
        t,
        (e) => _(Q, e),
        () => n(Q),
      ),
        l(() => {
          w(t, `type`, c()),
            C(t, a()),
            w(t, `placeholder`, s()),
            w(t, `autocomplete`, B()),
            w(t, `name`, H()),
            w(t, `role`, i.role),
            w(t, `aria-expanded`, i.ariaExpanded),
            w(t, `aria-autocomplete`, i.ariaAutocomplete),
            w(t, `aria-controls`, i.ariaControls),
            w(t, `aria-activedescendant`, i.ariaActivedescendant),
            w(t, `data-pw`, W()),
            (t.disabled = g()),
            w(t, `maxlength`, c() === `tel` ? null : M()),
            w(t, `minlength`, F()),
            w(t, `min`, i.min),
            w(t, `max`, i.max),
            (r = v(t, 1, `svelte-sft3ey`, null, r, { "action-input": I() }));
        }),
        m(`focus`, t, function (...e) {
          ee()?.apply(this, e);
        }),
        u(`focusout`, t, ge),
        u(`input`, t, pe),
        m(`paste`, t, me),
        u(`click`, t, function (...e) {
          X()?.apply(this, e);
        }),
        u(`keydown`, t, function (...e) {
          re()?.apply(this, e);
        }),
        D(e, t);
    };
  O(Se, (e) => {
    z() ? e(Ce) : e(we, -1);
  });
  var Te = L(Se, 2),
    Ee = (e) => {
      var n = Z(),
        r = N(n, !0);
      l(() => t(r, f())), D(e, n);
    };
  O(Te, (e) => {
    f() !== `` && n(fe) && !I() && e(Ee);
  });
  var De = L(Te, 2),
    Oe = (e) => {
      var n = ce(),
        r = N(n, !0);
      l(() => t(r, p())), D(e, n);
    };
  return (
    O(De, (e) => {
      p() !== `` && !I() && e(Oe);
    }),
    S(ve),
    l(
      () =>
        (ye = v(ve, 1, `input-container ${i.classes ?? `` ?? ``}`, `svelte-sft3ey`, ye, {
          "input-error": n($) === `Invalid` && !I(),
        })),
    ),
    D(r, ve),
    A(_e)
  );
}
c([`focusout`, `input`, `click`, `keydown`]), c([`keyup`]);
var de = f(`<div><div class="accordion-content svelte-1iqrk4i"><!></div></div>`);
function Q(t, n) {
  let r = T(n, `expand`, 3, !1);
  var i = de();
  let a;
  var o = e(i),
    s = e(o);
  z(s, () => n.children ?? I),
    S(o),
    S(i),
    l(() => (a = v(i, 1, `accordion ${n.classes ?? `` ?? ``}`, `svelte-1iqrk4i`, a, { expanded: r() }))),
    D(t, i);
}
var $ = f(`<img/>`);
function fe(e, t) {
  R(t, !0);
  let r = y(() => t.src);
  function i() {
    typeof t.fallback == `string` && t.fallback.length > 0 && n(r) !== t.fallback ? _(r, t.fallback) : t.onerror?.();
  }
  var a = $();
  l(() => {
    v(a, 1, p(t.classes ?? ``), `svelte-1ro3m36`), w(a, `src`, n(r)), w(a, `alt`, t.alt);
  }),
    m(`error`, a, i),
    H(a),
    D(e, a),
    A();
}
c([`click`, `keydown`]), c([`click`, `keydown`]), c([`click`, `keydown`]);
var pe = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`,
  me = f(`<div class="pill-dismiss svelte-1nobt1y"><!></div>`),
  he = f(`<div><span class="pill-text svelte-1nobt1y"> </span> <!></div>`);
function ge(r, i) {
  R(i, !0);
  let a = T(i, `dismissible`, 3, !1),
    o = T(i, `disabled`, 3, !1),
    s = y(() => typeof i.onclick == `function`);
  function c(e) {
    o() || i.onclick?.(e);
  }
  function f(e) {
    (e.key === `Enter` || e.key === ` `) &&
      (e.preventDefault(), e.currentTarget instanceof HTMLElement && e.currentTarget.click());
  }
  function p(e) {
    e.stopPropagation(), o() || i.ondismiss?.();
  }
  var m = he();
  let _;
  var x = e(m),
    C = N(x, !0),
    E = L(x, 2),
    k = (t) => {
      var n = me();
      ie(
        e(n),
        g(
          {
            get disabled() {
              return o();
            },
            onclick: p,
            ariaLabel: `Dismiss`,
          },
          () => (typeof i.testId == `string` ? { testId: `${i.testId}-dismiss` } : {}),
          {
            children: (e, t) => {
              var n = d(),
                r = b(n),
                a = (e) => {
                  var t = d(),
                    n = b(t);
                  z(n, () => i.dismissIcon), D(e, t);
                },
                o = (e) => {
                  var t = d(),
                    n = b(t);
                  h(n, () => pe), D(e, t);
                };
              O(r, (e) => {
                typeof i.dismissIcon == `function` ? e(a) : e(o, -1);
              }),
                D(e, n);
            },
            $$slots: { default: !0 },
          },
        ),
      ),
        S(n),
        D(t, n);
    };
  O(E, (e) => {
    a() && e(k);
  }),
    S(m),
    l(() => {
      (_ = v(m, 1, `pill ${i.classes ?? `` ?? ``}`, `svelte-1nobt1y`, _, { disabled: o() })),
        w(m, `role`, n(s) ? `button` : null),
        w(m, `tabindex`, n(s) ? 0 : null),
        w(m, `aria-disabled`, n(s) && o() ? !0 : null),
        w(m, `data-pw`, typeof i.testId == `string` ? i.testId : null),
        t(C, i.text);
    }),
    u(`click`, m, function (...e) {
      (n(s) ? c : null)?.apply(this, e);
    }),
    u(`keydown`, m, function (...e) {
      (n(s) ? f : null)?.apply(this, e);
    }),
    D(r, m),
    A();
}
c([`click`, `keydown`]);
var _e = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <polyline points="6 9 12 15 18 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`,
  ve = f(`<input class="select-search svelte-15sddv8" type="text" autocomplete="off"/>`),
  ye = f(`<span class="select-placeholder svelte-15sddv8"> </span>`),
  be = f(`<!> <!>`, 1),
  xe = f(`<span> </span>`),
  Se = f(`<div class="select-empty svelte-15sddv8">No results</div>`),
  Ce = f(`<div role="option" tabindex="-1"> </div>`),
  we = f(`<div class="select-dropdown svelte-15sddv8" role="listbox"><!></div>`),
  Te = f(`<div><div><!> <span class="select-arrow svelte-15sddv8"></span></div> <!></div>`);
function Ee(r, a) {
  R(a, !0);
  let o = T(a, `value`, 31, () => E([])),
    c = T(a, `multiple`, 3, !1),
    f = T(a, `searchable`, 3, !1),
    I = T(a, `placeholder`, 3, ``),
    z = T(a, `disabled`, 3, !1),
    B = P(!1),
    V = P(``),
    H = P(-1),
    U = P(null),
    W = P(null),
    G = P(null),
    K = `select-listbox-${Math.random().toString(36).slice(2, 9)}`;
  function ee(e) {
    let t = a.items.find((t) => t.id === e);
    return typeof t == `object` ? t.label : e;
  }
  let q = y(() =>
      f() && n(V).length > 0 ? a.items.filter((e) => e.label.toLowerCase().includes(n(V).toLowerCase())) : a.items,
    ),
    J = y(() => {
      let e = o().at(0);
      return typeof e == `string` ? ee(e) : ``;
    }),
    te = y(() => (n(H) >= 0 ? `${K}-option-${n(H)}` : null)),
    ne = y(() => (n(B) && n(J).length > 0 ? n(J) : I()));
  async function Y() {
    z() || n(B) || (_(B, !0), _(H, -1), _(V, ``), f() && (await s(), n(W) !== null && n(W).focus()));
  }
  function X() {
    _(B, !1), _(V, ``), _(H, -1);
  }
  function re(e) {
    z() || (c() ? o(o().includes(e) ? o().filter((t) => t !== e) : [...o(), e]) : (o([e]), X()), a.onchange?.(o()));
  }
  function ie(e) {
    z() || (o(o().filter((t) => t !== e)), a.onchange?.(o()));
  }
  function ae() {
    if (n(H) < 0 || n(H) >= n(q).length) return;
    let e = n(q).at(n(H));
    typeof e == `object` && e && re(e.id);
  }
  async function oe(e) {
    let t = n(H) + e;
    if (!(t < 0 || t >= n(q).length) && (_(H, t), await s(), n(U) !== null)) {
      let e = n(U).querySelector(`.select-option.highlighted`);
      e instanceof HTMLElement && e.scrollIntoView({ block: `nearest` });
    }
  }
  function se(e) {
    e.target instanceof HTMLInputElement ? n(B) || Y() : c() && f() ? Y() : n(B) ? X() : Y();
  }
  function Z(e) {
    if (!z())
      switch (e.key) {
        case `Enter`:
          e.preventDefault(), n(B) ? ae() : Y();
          break;
        case ` `:
          e.target instanceof HTMLInputElement || (e.preventDefault(), n(B) ? ae() : Y());
          break;
        case `ArrowDown`:
          e.preventDefault(), n(B) ? oe(1) : Y();
          break;
        case `ArrowUp`:
          e.preventDefault(), oe(-1);
          break;
        case `Escape`:
          n(B) && (X(), !f() && n(G) !== null && n(G).focus());
          break;
        case `Backspace`:
          if (c() && n(V) === `` && o().length > 0) {
            let e = o().at(-1);
            typeof e == `string` && ie(e);
          }
          break;
        case `Tab`:
          n(B) && X();
      }
  }
  function ce(e) {
    e.target instanceof HTMLInputElement && (_(V, e.target.value, !0), n(B) || _(B, !0), _(H, -1));
  }
  function le() {
    n(B) || Y();
  }
  function ue(e) {
    e.target instanceof Node && n(U) !== null && !n(U).contains(e.target) && X();
  }
  M(
    () => (
      document.addEventListener(`click`, ue),
      () => {
        document.removeEventListener(`click`, ue);
      }
    ),
  );
  var de = Te();
  F(
    de,
    () => ({
      class: `select ${a.classes ?? `` ?? ``}`,
      ...(typeof a.testId == `string` ? { "data-pw": a.testId } : {}),
      [x]: { open: n(B), disabled: z() },
    }),
    void 0,
    void 0,
    void 0,
    `svelte-15sddv8`,
  );
  var Q = e(de);
  F(
    Q,
    () => ({
      class: `select-trigger`,
      onclick: se,
      onkeydown: Z,
      role: `combobox`,
      "aria-expanded": n(B),
      "aria-haspopup": `listbox`,
      "aria-controls": K,
      ...(n(te) === null ? {} : { "aria-activedescendant": n(te) }),
      tabindex: z() || f() ? -1 : 0,
    }),
    void 0,
    void 0,
    void 0,
    `svelte-15sddv8`,
  );
  var $ = e(Q),
    fe = (e) => {
      var r = be(),
        s = b(r);
      i(
        s,
        16,
        o,
        (e) => e,
        (e, t) => {
          {
            let r = y(() => ee(t));
            ge(
              e,
              g(
                {
                  get text() {
                    return n(r);
                  },
                  dismissible: !0,
                  get disabled() {
                    return z();
                  },
                  ondismiss: () => ie(t),
                },
                () => (typeof a.testId == `string` ? { testId: `${a.testId}-pill-${t}` } : {}),
              ),
            );
          }
        },
      );
      var c = L(s, 2),
        d = (e) => {
          var t = ve();
          j(t),
            k(
              t,
              (e) => _(W, e),
              () => n(W),
            ),
            l(() => {
              C(t, n(V)),
                w(t, `placeholder`, o().length === 0 ? I() : ``),
                (t.disabled = z()),
                w(t, `tabindex`, z() ? -1 : 0);
            }),
            u(`input`, t, ce),
            m(`focus`, t, le),
            D(e, t);
        },
        p = (e) => {
          var n = ye(),
            r = N(n, !0);
          l(() => t(r, I())), D(e, n);
        };
      O(c, (e) => {
        f() ? e(d) : o().length === 0 && e(p, 1);
      }),
        D(e, r);
    },
    pe = (e) => {
      var t = ve();
      j(t),
        k(
          t,
          (e) => _(W, e),
          () => n(W),
        ),
        l(() => {
          C(t, n(B) ? n(V) : n(J)), w(t, `placeholder`, n(ne)), (t.disabled = z()), w(t, `tabindex`, z() ? -1 : 0);
        }),
        u(`input`, t, ce),
        m(`focus`, t, le),
        D(e, t);
    },
    me = (e) => {
      var r = xe(),
        i = N(r, !0);
      l(() => {
        v(r, 1, p(n(J).length > 0 ? `select-value` : `select-placeholder`), `svelte-15sddv8`),
          t(i, n(J).length > 0 ? n(J) : I());
      }),
        D(e, r);
    };
  O($, (e) => {
    c() ? e(fe) : f() ? e(pe, 1) : e(me, -1);
  });
  var he = L($, 2);
  h(he, () => _e, !0),
    S(he),
    S(Q),
    k(
      Q,
      (e) => _(G, e),
      () => n(G),
    );
  var Ee = L(Q, 2),
    De = (r) => {
      var a = we(),
        s = e(a),
        f = (e) => {
          var t = Se();
          D(e, t);
        },
        p = (e) => {
          var r = d(),
            a = b(r);
          i(
            a,
            19,
            () => n(q),
            (e) => e.id,
            (e, r, i) => {
              var a = Ce();
              let s;
              var c = N(a, !0);
              l(
                (e, o) => {
                  (s = v(a, 1, `select-option svelte-15sddv8`, null, s, { selected: e, highlighted: n(i) === n(H) })),
                    w(a, `id`, `${K}-option-${n(i)}`),
                    w(a, `aria-selected`, o),
                    t(c, n(r).label);
                },
                [() => o().includes(n(r).id), () => o().includes(n(r).id)],
              ),
                u(`click`, a, () => re(n(r).id)),
                m(`mouseenter`, a, () => _(H, n(i), !0)),
                D(e, a);
            },
          ),
            D(e, r);
        };
      O(s, (e) => {
        n(q).length === 0 ? e(f) : e(p, -1);
      }),
        S(a),
        l(() => {
          w(a, `id`, K), w(a, `aria-multiselectable`, c());
        }),
        D(r, a);
    };
  O(Ee, (e) => {
    n(B) && !z() && e(De);
  }),
    S(de),
    k(
      de,
      (e) => _(U, e),
      () => n(U),
    ),
    D(r, de),
    A();
}
c([`input`, `click`]), c([`click`, `keydown`]), c([`click`, `keydown`]), c([`click`]), c([`click`, `keydown`]);
var De = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <polyline points="18 15 12 9 6 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`,
  Oe = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <polyline points="18 15 12 9 6 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>
  <polyline points="6 17 12 23 18 17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>
</svg>
`,
  ke = f(`<div class="table-title svelte-10tzejy"> </div>`),
  Ae = f(`<caption class="sr-only svelte-10tzejy"> </caption>`),
  je = f(`<span class="sort-icon"></span>`),
  Me = f(`<span class="sort-icon sort-icon-idle"></span>`),
  Ne = f(`<div class="sort-button svelte-10tzejy"><!></div>`),
  Pe = f(`<th><span class="table-header-content svelte-10tzejy"> <!></span></th>`),
  Fe = f(`<tr><td class="table-empty svelte-10tzejy"><!></td></tr>`),
  Ie = f(`<td class="table-content svelte-10tzejy"><div><!></div></td>`),
  Le = f(`<tr></tr>`),
  Re = f(`<div><table class="svelte-10tzejy"><!><thead><tr></tr></thead><tbody><!></tbody></table></div>`),
  ze = f(`<!> <!>`, 1);
function Be(o, s) {
  R(s, !0);
  let c = T(s, `tableTitle`, 3, ``),
    f = T(s, `tableHeaders`, 19, () => []),
    m = T(s, `tableData`, 19, () => []),
    g = T(s, `sortable`, 3, !0),
    x = T(s, `stickyHeader`, 3, !1),
    C = T(s, `isTableScrollable`, 3, !1),
    E = T(s, `isContentScrollable`, 3, !1),
    k = P(null),
    j = P(`asc`);
  function M(e) {
    return g() ? !s.sortableColumns || s.sortableColumns.includes(e) : !1;
  }
  let F = y(() => {
    if (n(k) === null) return [...m()];
    let e = n(k),
      t = n(j);
    return [...m()].sort((n, r) => {
      let i = n[e],
        a = r[e];
      return typeof i == `number` && typeof a == `number`
        ? t === `asc`
          ? i - a
          : a - i
        : typeof i == `string` && typeof a == `string`
          ? t === `asc`
            ? i.localeCompare(a)
            : a.localeCompare(i)
          : typeof i == `boolean` && typeof a == `boolean`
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
  });
  function I(e) {
    M(e) && (n(k) === e ? _(j, n(j) === `asc` ? `desc` : `asc`, !0) : (_(k, e, !0), _(j, `asc`)), s.onSort?.(e, n(j)));
  }
  function B(e, t) {
    s.onRowClick?.(e, t);
  }
  function V(e, t, n) {
    (e.key === `Enter` || e.key === ` `) && (e.preventDefault(), s.onRowClick?.(t, n));
  }
  let H = y(() => typeof s.onRowClick == `function`),
    U = y(() => x() || C());
  var W = ze(),
    G = b(W),
    K = (e) => {
      var n = ke(),
        r = N(n, !0);
      l(() => t(r, c())), D(e, n);
    };
  O(G, (e) => {
    typeof c() == `string` && c().length > 0 && e(K);
  });
  var ee = L(G, 2),
    q = (o) => {
      var c = Re(),
        m = e(c),
        g = e(m),
        _ = (e) => {
          var n = Ae(),
            r = N(n, !0);
          l(() => t(r, s.caption)), D(e, n);
        };
      O(g, (e) => {
        s.caption && e(_);
      });
      var x = L(g),
        T = e(x);
      i(T, 21, f, r, (r, i, a) => {
        var o = Pe();
        let c;
        var u = e(o),
          f = e(u),
          p = L(f),
          m = (t) => {
            var r = Ne();
            ie(e(r), {
              onclick: () => I(a),
              get ariaLabel() {
                return `Sort by ${n(i) ?? ``}`;
              },
              children: (e, t) => {
                var r = d(),
                  i = b(r),
                  o = (e) => {
                    var t = d(),
                      n = b(t),
                      r = (e) => {
                        var t = d(),
                          n = b(t);
                        z(n, () => s.sortAscIcon), D(e, t);
                      },
                      i = (e) => {
                        var t = je();
                        h(t, () => De, !0), S(t), D(e, t);
                      };
                    O(n, (e) => {
                      typeof s.sortAscIcon == `function` ? e(r) : e(i, -1);
                    }),
                      D(e, t);
                  },
                  c = (e) => {
                    var t = d(),
                      n = b(t),
                      r = (e) => {
                        var t = d(),
                          n = b(t);
                        z(n, () => s.sortDescIcon), D(e, t);
                      },
                      i = (e) => {
                        var t = je();
                        h(t, () => _e, !0), S(t), D(e, t);
                      };
                    O(n, (e) => {
                      typeof s.sortDescIcon == `function` ? e(r) : e(i, -1);
                    }),
                      D(e, t);
                  },
                  l = (e) => {
                    var t = d(),
                      n = b(t);
                    z(n, () => s.sortDefaultIcon), D(e, t);
                  },
                  u = (e) => {
                    var t = Me();
                    h(t, () => Oe, !0), S(t), D(e, t);
                  };
                O(i, (e) => {
                  n(k) === a && n(j) === `asc`
                    ? e(o)
                    : n(k) === a && n(j) === `desc`
                      ? e(c, 1)
                      : typeof s.sortDefaultIcon == `function`
                        ? e(l, 2)
                        : e(u, -1);
                }),
                  D(e, r);
              },
              $$slots: { default: !0 },
            }),
              S(r),
              D(t, r);
          },
          g = y(() => M(a));
        O(p, (e) => {
          n(g) && e(m);
        }),
          S(u),
          S(o),
          l(() => {
            (c = v(o, 1, `table-header svelte-10tzejy`, null, c, { "table-header-sticky": n(U) })),
              t(f, `${n(i) ?? ``} `);
          }),
          D(r, o);
      }),
        S(T),
        S(x);
      var A = L(x),
        P = e(A),
        R = (t) => {
          var n = Fe(),
            r = e(n),
            i = e(r);
          z(i, () => s.empty), S(r), S(n), l(() => w(r, `colspan`, f().length)), D(t, n);
        },
        W = (o) => {
          var c = d(),
            f = b(c);
          i(
            f,
            17,
            () => n(F),
            r,
            (o, c, f) => {
              var m = Le();
              let h;
              i(
                m,
                21,
                () => n(c),
                r,
                (r, i, o) => {
                  var c = Ie(),
                    u = e(c),
                    m = e(u),
                    h = (e) => {
                      var t = d(),
                        r = b(t);
                      z(
                        r,
                        () => s.cell,
                        () => n(i),
                        () => f,
                        () => o,
                      ),
                        D(e, t);
                    },
                    g = (e) => {
                      var r = a();
                      l(() => t(r, n(i))), D(e, r);
                    };
                  O(m, (e) => {
                    typeof s.cell == `function` ? e(h) : e(g, -1);
                  }),
                    S(u),
                    S(c),
                    l(() => v(u, 1, p(E() ? `scrollable-content` : ``), `svelte-10tzejy`)),
                    D(r, c);
                },
              ),
                S(m),
                l(() => {
                  (h = v(m, 1, `table-row svelte-10tzejy`, null, h, { "table-row-clickable": n(H) })),
                    w(m, `tabindex`, n(H) ? 0 : null);
                }),
                u(`click`, m, function (...e) {
                  (n(H) ? () => B(f, n(c)) : null)?.apply(this, e);
                }),
                u(`keydown`, m, function (...e) {
                  (n(H) ? (e) => V(e, f, n(c)) : null)?.apply(this, e);
                }),
                D(o, m);
            },
          ),
            D(o, c);
        };
      O(P, (e) => {
        n(F).length === 0 && typeof s.empty == `function` ? e(R) : e(W, -1);
      }),
        S(A),
        S(m),
        S(c),
        l(() => {
          v(c, 1, `table-container ${C() ? `scrollable-table` : ``} ${s.classes ?? `` ?? ``}`, `svelte-10tzejy`),
            w(c, `data-pw`, s.testId);
        }),
        D(o, c);
    };
  O(ee, (e) => {
    (f().length !== 0 || m().length !== 0) && e(q);
  }),
    D(o, W),
    A();
}
c([`click`, `keydown`]), c([`click`, `keydown`]), c([`click`]), c([`click`, `keydown`]), c([`change`]);
var Ve = f(`<span class="avatar-img-wrapper svelte-dhoaw2"><!></span>`),
  He = f(`<span class="avatar-initials svelte-dhoaw2"> </span>`),
  Ue = f(`<button type="button"><!></button>`),
  We = f(`<div role="img"><!></div>`);
function Ge(r, i) {
  R(i, !0);
  let a = (r) => {
      var a = d(),
        o = b(a),
        s = (t) => {
          var n = Ve();
          fe(e(n), {
            get src() {
              return i.src;
            },
            get alt() {
              return i.alt;
            },
            onerror: p,
          }),
            S(n),
            D(t, n);
        },
        u = (e) => {
          var r = He(),
            i = N(r, !0);
          l(() => t(i, n(f))), D(e, r);
        };
      O(o, (e) => {
        n(c) && typeof i.src == `string` ? e(s) : e(u, -1);
      }),
        D(r, a);
    },
    o = T(i, `size`, 3, `medium`),
    s = P(!1),
    c = y(() => typeof i.src == `string` && i.src.length > 0 && !n(s)),
    f = y(() => {
      if (typeof i.name != `string` || i.name.trim().length === 0) return ``;
      let e = i.name.trim().split(/\s+/);
      if (e.length === 0) return ``;
      let t = e.at(0),
        n = e.at(-1);
      return (
        (typeof t == `string` && t.length > 0 ? t.charAt(0) : ``) +
        (e.length > 1 && typeof n == `string` && n.length > 0 ? n.charAt(0) : ``)
      ).toUpperCase();
    });
  function p() {
    _(s, !0);
  }
  var m = d(),
    h = b(m),
    g = (t) => {
      var n = Ue(),
        r = e(n);
      a(r),
        S(n),
        l(() => {
          v(n, 1, `avatar avatar-${o() ?? ``} ${i.classes ?? `` ?? ``}`, `svelte-dhoaw2`),
            w(n, `aria-label`, i.alt),
            w(n, `data-pw`, i.testId);
        }),
        u(`click`, n, function (...e) {
          i.onclick?.apply(this, e);
        }),
        D(t, n);
    },
    x = (t) => {
      var n = We(),
        r = e(n);
      a(r),
        S(n),
        l(() => {
          v(n, 1, `avatar avatar-${o() ?? ``} ${i.classes ?? `` ?? ``}`, `svelte-dhoaw2`),
            w(n, `aria-label`, i.alt),
            w(n, `data-pw`, i.testId);
        }),
        D(t, n);
    };
  O(h, (e) => {
    typeof i.onclick == `function` ? e(g) : e(x, -1);
  }),
    D(r, m),
    A();
}
c([`click`]);
var Ke = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M10 12L6 8L10 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`,
  qe = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M6 4L10 8L6 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`,
  Je = f(`<button class="tabs-arrow tabs-arrow-left svelte-rox494" aria-label="Scroll tabs left"><!></button>`),
  Ye = f(`<span class="tabs-indicator svelte-rox494"></span>`),
  Xe = f(`<div role="tab"><!> <!></div>`),
  Ze = f(`<button class="tabs-arrow tabs-arrow-right svelte-rox494" aria-label="Scroll tabs right"><!></button>`),
  Qe = f(`<div><!> <div role="tablist"></div> <!></div>`);
function $e(o, s) {
  R(s, !0);
  let c = T(s, `activeIndex`, 7, 0),
    f = T(s, `disabled`, 3, !1),
    p = null,
    g = P(!1),
    y = P(!1);
  function x() {
    if (p === null) return;
    let { scrollLeft: e, scrollWidth: t, clientWidth: n } = p;
    _(g, e > 1), _(y, e + n < t - 1);
  }
  function C(e) {
    if (p === null) return;
    let t = p.clientWidth * 0.6;
    p.scrollBy({ left: e === `left` ? -t : t, behavior: `smooth` });
  }
  function E(e) {
    f() || e === c() || (c(e), s.onchange?.(e, s.items[e]));
  }
  function k(e, t) {
    (e.key === `Enter` || e.key === ` `) && (e.preventDefault(), E(t));
  }
  function j(e) {
    (p = e), x();
    let t = new MutationObserver(x);
    return (
      t.observe(e, { childList: !0, subtree: !0 }),
      {
        destroy() {
          t.disconnect();
        },
      }
    );
  }
  var M = Qe();
  let N;
  var F = e(M),
    I = (t) => {
      var n = Je(),
        r = e(n),
        i = (e) => {
          var t = d(),
            n = b(t);
          z(n, () => s.scrollLeftIcon), D(e, t);
        },
        a = (e) => {
          var t = d(),
            n = b(t);
          h(n, () => Ke), D(e, t);
        };
      O(r, (e) => {
        typeof s.scrollLeftIcon == `function` ? e(i) : e(a, -1);
      }),
        S(n),
        u(`click`, n, () => C(`left`)),
        D(t, n);
    };
  O(F, (e) => {
    n(g) && e(I);
  });
  var V = L(F, 2);
  let H;
  i(
    V,
    21,
    () => s.items,
    r,
    (r, i, o) => {
      var p = Xe();
      let m;
      var h = e(p),
        g = (e) => {
          var t = d(),
            r = b(t);
          z(
            r,
            () => s.tab,
            () => ({ label: n(i), index: o, active: o === c() }),
          ),
            D(e, t);
        },
        _ = (e) => {
          var r = a();
          l(() => t(r, n(i))), D(e, r);
        };
      O(h, (e) => {
        s.tab ? e(g) : e(_, -1);
      });
      var y = L(h, 2),
        x = (e) => {
          var t = Ye();
          D(e, t);
        };
      O(y, (e) => {
        o === c() && e(x);
      }),
        S(p),
        l(() => {
          (m = v(p, 1, `tabs-item svelte-rox494`, null, m, { active: o === c() })),
            w(p, `aria-selected`, o === c()),
            w(p, `aria-disabled`, f() ? !0 : null),
            w(p, `tabindex`, o === c() ? 0 : -1);
        }),
        u(`click`, p, () => E(o)),
        u(`keydown`, p, (e) => k(e, o)),
        D(r, p);
    },
  ),
    S(V),
    B(V, (e) => j?.(e));
  var U = L(V, 2),
    W = (t) => {
      var n = Ze(),
        r = e(n),
        i = (e) => {
          var t = d(),
            n = b(t);
          z(n, () => s.scrollRightIcon), D(e, t);
        },
        a = (e) => {
          var t = d(),
            n = b(t);
          h(n, () => qe), D(e, t);
        };
      O(r, (e) => {
        typeof s.scrollRightIcon == `function` ? e(i) : e(a, -1);
      }),
        S(n),
        u(`click`, n, () => C(`right`)),
        D(t, n);
    };
  O(U, (e) => {
    n(y) && e(W);
  }),
    S(M),
    l(() => {
      (N = v(M, 1, `tabs-wrapper ${s.classes ?? `` ?? ``}`, `svelte-rox494`, N, { disabled: f() })),
        w(M, `data-pw`, s.testId),
        (H = v(V, 1, `tabs-bar svelte-rox494`, null, H, { "fade-left": n(g), "fade-right": n(y) }));
    }),
    m(`scroll`, V, x),
    D(o, M),
    A();
}
c([`click`, `keydown`]), c([`click`, `keydown`]), c([`input`, `change`]);
var et = f(
    `<div role="tooltip"><div class="tooltip-arrow svelte-1dcurka"></div> <span class="tooltip-text"> </span></div>`,
  ),
  tt = f(`<div role="none"><!> <!></div>`);
function nt(r, i) {
  let a = T(i, `position`, 3, `top`),
    o = T(i, `delay`, 3, 0),
    s = P(!1),
    c = P(null);
  function d() {
    o() > 0
      ? _(
          c,
          setTimeout(() => {
            _(s, !0);
          }, o()),
          !0,
        )
      : _(s, !0);
  }
  function f() {
    n(c) !== null && (clearTimeout(n(c)), _(c, null)), _(s, !1);
  }
  var p = tt(),
    h = e(p);
  z(h, () => i.children);
  var g = L(h, 2),
    y = (n) => {
      var r = et(),
        o = L(e(r), 2),
        s = N(o, !0);
      S(r),
        l(() => {
          v(r, 1, `tooltip-bubble ${a() ?? ``}`, `svelte-1dcurka`), t(s, i.text);
        }),
        D(n, r);
    };
  O(g, (e) => {
    n(s) && e(y);
  }),
    S(p),
    l(() => {
      v(p, 1, `tooltip-container ${i.classes ?? `` ?? ``}`, `svelte-1dcurka`), w(p, `data-pw`, i.testId);
    }),
    m(`mouseenter`, p, d),
    m(`mouseleave`, p, f),
    u(`focusin`, p, d),
    u(`focusout`, p, f),
    D(r, p);
}
c([`focusin`, `focusout`]);
var rt = f(`<div class="label svelte-16tp3zi"> </div>`),
  it = f(`<div><div class="track svelte-16tp3zi"><div></div></div> <!></div>`);
function at(r, i) {
  let a = T(i, `max`, 3, 100),
    o = T(i, `showLabel`, 3, !1),
    s = y(() => Math.min(100, Math.max(0, (i.value / a()) * 100))),
    c = y(() => i.value < 0);
  var u = it(),
    d = e(u),
    f = e(d);
  let p, m;
  S(d);
  var h = L(d, 2),
    g = (e) => {
      var r = rt(),
        i = N(r);
      l((e) => t(i, `${e ?? ``}%`), [() => Math.round(n(s))]), D(e, r);
    };
  O(h, (e) => {
    o() && !n(c) && e(g);
  }),
    S(u),
    l(() => {
      v(u, 1, `container ${i.classes ?? `` ?? ``}`, `svelte-16tp3zi`),
        w(u, `data-pw`, typeof i.testId == `string` ? i.testId : null),
        (p = v(f, 1, `bar svelte-16tp3zi`, null, p, { indeterminate: n(c) })),
        (m = V(f, ``, m, { width: n(c) ? null : `${n(s)}%` }));
    }),
    D(r, u);
}
c([`click`]);
var ot = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
</svg>
`,
  st = f(`<span class="snippet-copied svelte-un7zfm">Copied!</span>`),
  ct = f(`<span class="snippet-copy-icon svelte-un7zfm"></span>`),
  lt = f(`<div class="snippet-copy svelte-un7zfm"><!></div>`),
  ut = f(
    `<div><code class="snippet-code svelte-un7zfm"><span class="snippet-prompt svelte-un7zfm"> </span> <span class="snippet-text svelte-un7zfm"> </span></code> <!></div>`,
  );
function dt(r, i) {
  R(i, !0);
  let a = T(i, `prompt`, 3, `$`),
    o = T(i, `showCopyButton`, 3, !0),
    s = P(!1);
  async function c() {
    try {
      await navigator.clipboard.writeText(i.text),
        _(s, !0),
        i.oncopy?.(),
        setTimeout(() => {
          _(s, !1);
        }, 2e3);
    } catch {}
  }
  var u = ut(),
    f = e(u),
    p = e(f),
    m = N(p, !0),
    g = L(p, 2),
    y = N(g, !0);
  S(f);
  var x = L(f, 2),
    C = (t) => {
      var r = lt();
      ie(e(r), {
        onclick: c,
        ariaLabel: `Copy to clipboard`,
        children: (e, t) => {
          var r = d(),
            a = b(r),
            o = (e) => {
              var t = st();
              D(e, t);
            },
            c = (e) => {
              var t = d(),
                n = b(t);
              z(n, () => i.copyIcon), D(e, t);
            },
            l = (e) => {
              var t = ct();
              h(t, () => ot, !0), S(t), D(e, t);
            };
          O(a, (e) => {
            n(s) ? e(o) : typeof i.copyIcon == `function` ? e(c, 1) : e(l, -1);
          }),
            D(e, r);
        },
        $$slots: { default: !0 },
      }),
        S(r),
        D(t, r);
    };
  O(x, (e) => {
    o() && e(C);
  }),
    S(u),
    l(() => {
      v(u, 1, `snippet ${i.classes ?? `` ?? ``}`, `svelte-un7zfm`),
        w(u, `data-pw`, typeof i.testId == `string` ? i.testId : null),
        t(m, a()),
        t(y, i.text);
    }),
    D(r, u),
    A();
}
c([`click`, `keydown`]), c([`click`, `keydown`]), c([`click`, `keydown`]);
var ft = f(`<span class="arrow-icon svelte-63b34c"></span>`),
  pt = f(`<div class="arrow arrow-prev svelte-63b34c"><!></div>`),
  mt = f(`<div class="gradient gradient-start svelte-63b34c"></div>`),
  ht = f(`<div class="gradient gradient-end svelte-63b34c"></div>`),
  gt = f(`<div class="arrow arrow-next svelte-63b34c"><!></div>`),
  _t = f(`<div><!> <!> <div role="region" tabindex="-1"><!></div> <!> <!></div>`);
function vt(t, r) {
  R(r, !0);
  let i = T(r, `direction`, 3, `horizontal`),
    a = T(r, `showArrows`, 3, !0),
    o = T(r, `showGradient`, 3, !0),
    s = T(r, `dragToScroll`, 3, !1),
    c = T(r, `snapToItem`, 3, !1),
    f = T(r, `hideScrollbar`, 3, !0),
    p = T(r, `hideArrowsOnTouch`, 3, !0),
    x = T(r, `smoothScroll`, 3, !0),
    C = P(null),
    E = P(!1),
    j = P(!1),
    N = P(!1),
    F = P(!1),
    I = 0,
    B = 0,
    V = null;
  function H(e) {
    return i() === `horizontal`
      ? { scrollOffset: e.scrollLeft, scrollSize: e.scrollWidth, clientSize: e.clientWidth }
      : { scrollOffset: e.scrollTop, scrollSize: e.scrollHeight, clientSize: e.clientHeight };
  }
  function U() {
    if (n(C) === null) return;
    let { scrollOffset: e, scrollSize: t, clientSize: i } = H(n(C));
    if ((_(E, e > 1), _(j, e < t - i - 1), typeof r.onscrollposition == `function`)) {
      let n = t - i,
        a = { scrollOffset: e, scrollSize: t, clientSize: i, progress: n > 0 ? e / n : 0 };
      r.onscrollposition(a);
    }
  }
  function W(e) {
    if (n(C) === null) return;
    let { clientSize: t } = H(n(C)),
      a = r.scrollAmount ?? t,
      o = { behavior: x() ? `smooth` : `auto` };
    i() === `horizontal` ? (o.left = e * a) : (o.top = e * a), n(C).scrollBy(o);
  }
  function G() {
    W(-1);
  }
  function K() {
    W(1);
  }
  function ee(e) {
    s() &&
      n(C) !== null &&
      (_(F, !0),
      (I = i() === `horizontal` ? e.clientX : e.clientY),
      (B = i() === `horizontal` ? n(C).scrollLeft : n(C).scrollTop),
      (n(C).style.scrollBehavior = `auto`),
      (n(C).style.userSelect = `none`));
  }
  function q(e) {
    if (!n(F) || n(C) === null) return;
    let t = i() === `horizontal` ? e.clientX : e.clientY,
      r = I - t;
    i() === `horizontal` ? (n(C).scrollLeft = B + r) : (n(C).scrollTop = B + r);
  }
  function J() {
    n(F) &&
      n(C) !== null &&
      (_(F, !1), (n(C).style.scrollBehavior = x() ? `smooth` : `auto`), (n(C).style.userSelect = ``));
  }
  M(
    () => (
      _(N, `ontouchstart` in window || navigator.maxTouchPoints > 0, !0),
      n(C) !== null &&
        (U(),
        (V = new ResizeObserver(() => {
          U();
        })),
        V.observe(n(C)),
        s() && (window.addEventListener(`mousemove`, q), window.addEventListener(`mouseup`, J))),
      () => {
        V?.disconnect(), s() && (window.removeEventListener(`mousemove`, q), window.removeEventListener(`mouseup`, J));
      }
    ),
  );
  let te = y(() => a() && !(p() && n(N))),
    ne = y(() => o() && !(p() && n(N)));
  var Y = _t();
  let X;
  var re = e(Y),
    ae = (t) => {
      var n = pt();
      ie(
        e(n),
        g(
          { onclick: G, ariaLabel: `Scroll previous` },
          () => (typeof r.testId == `string` ? { testId: `${r.testId}-prev` } : {}),
          {
            children: (e, t) => {
              var n = d(),
                a = b(n),
                o = (e) => {
                  var t = d(),
                    n = b(t);
                  z(n, () => r.arrowPrevious), D(e, t);
                },
                s = (e) => {
                  var t = ft();
                  h(t, () => (i() === `horizontal` ? Ke : De), !0), S(t), D(e, t);
                };
              O(a, (e) => {
                typeof r.arrowPrevious == `function` ? e(o) : e(s, -1);
              }),
                D(e, n);
            },
            $$slots: { default: !0 },
          },
        ),
      ),
        S(n),
        D(t, n);
    };
  O(re, (e) => {
    n(te) && n(E) && e(ae);
  });
  var oe = L(re, 2),
    se = (e) => {
      var t = mt();
      D(e, t);
    };
  O(oe, (e) => {
    n(ne) && n(E) && e(se);
  });
  var Z = L(oe, 2);
  let ce;
  var le = e(Z);
  z(le, () => r.children),
    S(Z),
    k(
      Z,
      (e) => _(C, e),
      () => n(C),
    );
  var ue = L(Z, 2),
    de = (e) => {
      var t = ht();
      D(e, t);
    };
  O(ue, (e) => {
    n(ne) && n(j) && e(de);
  });
  var Q = L(ue, 2),
    $ = (t) => {
      var n = gt();
      ie(
        e(n),
        g(
          { onclick: K, ariaLabel: `Scroll next` },
          () => (typeof r.testId == `string` ? { testId: `${r.testId}-next` } : {}),
          {
            children: (e, t) => {
              var n = d(),
                a = b(n),
                o = (e) => {
                  var t = d(),
                    n = b(t);
                  z(n, () => r.arrowNext), D(e, t);
                },
                s = (e) => {
                  var t = ft();
                  h(t, () => (i() === `horizontal` ? qe : _e), !0), S(t), D(e, t);
                };
              O(a, (e) => {
                typeof r.arrowNext == `function` ? e(o) : e(s, -1);
              }),
                D(e, n);
            },
            $$slots: { default: !0 },
          },
        ),
      ),
        S(n),
        D(t, n);
    };
  O(Q, (e) => {
    n(te) && n(j) && e($);
  }),
    S(Y),
    l(() => {
      (X = v(Y, 1, `scroller ${r.classes ?? `` ?? ``}`, `svelte-63b34c`, X, {
        horizontal: i() === `horizontal`,
        vertical: i() === `vertical`,
      })),
        w(Y, `data-pw`, typeof r.testId == `string` ? r.testId : null),
        (ce = v(Z, 1, `scroll-container svelte-63b34c`, null, ce, {
          "hide-scrollbar": f(),
          snap: c(),
          dragging: n(F),
        }));
    }),
    m(`scroll`, Z, U),
    u(`mousedown`, Z, function (...e) {
      (s() ? ee : null)?.apply(this, e);
    }),
    D(t, Y),
    A();
}
c([`mousedown`]),
  c([`click`, `keydown`, `input`]),
  c([`contextmenu`, `keydown`, `click`]),
  c([`keydown`, `click`]),
  c([`click`]),
  c([`keydown`, `touchstart`, `touchend`, `mousedown`, `mouseup`, `click`]);
var yt = f(`<div class="empty-state-icon svelte-egygdw"><!></div>`),
  bt = f(`<div class="empty-state-actions svelte-egygdw"><!></div>`),
  xt = f(
    `<div><!> <div class="empty-state-title svelte-egygdw"> </div> <div class="empty-state-description svelte-egygdw"> </div> <!></div>`,
  );
function St(n, r) {
  var i = xt(),
    a = e(i),
    o = (t) => {
      var n = yt(),
        i = e(n);
      z(i, () => r.icon), S(n), D(t, n);
    };
  O(a, (e) => {
    typeof r.icon == `function` && e(o);
  });
  var s = L(a, 2),
    c = N(s, !0),
    u = L(s, 2),
    d = N(u, !0),
    f = L(u, 2),
    p = (t) => {
      var n = bt(),
        i = e(n);
      z(i, () => r.children), S(n), D(t, n);
    };
  O(f, (e) => {
    typeof r.children == `function` && e(p);
  }),
    S(i),
    l(() => {
      v(i, 1, `empty-state ${r.classes ?? `` ?? ``}`, `svelte-egygdw`), t(c, r.title), t(d, r.description);
    }),
    D(n, i);
}
c([`click`]), c([`pointerdown`, `pointermove`, `pointerup`]);
var Ct = f(
  `<div class="spinner-wrap svelte-f4erjd" role="status"><span class="loader-sizer svelte-f4erjd"><!></span> <span class="sr-only svelte-f4erjd"> </span></div>`,
);
function wt(r, i) {
  let a = T(i, `size`, 3, 24),
    o = T(i, `label`, 3, `Loading…`),
    s = y(() => Math.round(a() * 0.5)),
    c = y(() => Math.round(a() * 0.75));
  var u = Ct(),
    d = e(u);
  J(e(d), {}), S(d);
  var f = L(d, 2),
    p = N(f, !0);
  S(u),
    l(() => {
      w(u, `aria-label`, o()),
        V(
          d,
          `--loader-width:${a() ?? ``}px; --loader-height:${a() ?? ``}px; --loader-before-width:${n(s) ?? ``}px; --loader-before-height:${n(s) ?? ``}px; --loader-after-width:${n(c) ?? ``}px; --loader-after-height:${n(c) ?? ``}px;`,
        ),
        t(p, o());
    }),
    D(r, u);
}
export {
  at as a,
  Ge as c,
  ge as d,
  fe as f,
  dt as i,
  Be as l,
  ue as m,
  St as n,
  nt as o,
  Q as p,
  vt as r,
  $e as s,
  wt as t,
  Ee as u,
};
