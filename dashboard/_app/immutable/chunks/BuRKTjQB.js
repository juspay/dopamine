import {
  Dt as e,
  Et as t,
  H as n,
  I as r,
  J as i,
  K as a,
  N as o,
  Tt as s,
  U as c,
  W as l,
  Y as u,
  a as d,
  at as f,
  bt as p,
  d as m,
  dt as h,
  et as g,
  f as _,
  ht as v,
  j as y,
  kt as b,
  m as x,
  mt as S,
  nt as ee,
  rt as C,
  t as w,
  tt as T,
  u as E,
  vt as D,
  wt as O,
  x as k,
  z as A,
} from "./D8rp-yav.js";
import { n as te, r as ne, t as re } from "./CLd-M03W.js";
var j = l(`<div> </div>`);
function M(e, t) {
  let r = w(t, `alert`, 3, !1);
  var i = j();
  let a;
  var o = ee(i, !0);
  S(() => {
    x(i, `id`, t.id),
      x(i, `role`, r() ? `alert` : null),
      (a = k(i, 1, y(t.classes ?? (r() ? `field-error` : `field-info`)), `svelte-1y69coa`, a, {
        "sui-field-message-default": typeof t.classes != `string`,
      })),
      x(i, `data-pw`, t.testId),
      x(i, `testid`, t.testId),
      A(o, t.text);
  }),
    n(e, i);
}
var N = (e) => typeof e == `string` && e !== ``;
function ie(e, t) {
  let n = `${e}-error`,
    r = `${e}-info`,
    i = N(t.error ?? null),
    a = N(t.info ?? null),
    o = [];
  return (
    i && o.push(n),
    a && o.push(r),
    {
      errorId: n,
      infoId: r,
      showsError: i,
      showsInfo: a,
      describedBy: o.length > 0 ? o.join(` `) : null,
      ariaInvalid: i || t.invalid === !0 ? `true` : null,
    }
  );
}
function P(e) {
  let t = e.ownerDocument.defaultView?.HTMLFormElement;
  return typeof t == `function` && `form` in e && e.form instanceof t ? e.form : null;
}
function ae(e, t, n = () => P(e)) {
  let r = new Set(),
    i = !0,
    a = (e) => {
      e.target === n() && t(e);
    },
    o = (e) => {
      r.has(e) || (r.add(e), e.addEventListener(`reset`, a, !0));
    };
  o(e.ownerDocument);
  let s = () => {
    if (!i) return;
    let t = e.getRootNode();
    t instanceof ShadowRoot && o(t);
  };
  return (
    s(),
    queueMicrotask(s),
    () => {
      (i = !1), r.forEach((e) => e.removeEventListener(`reset`, a, !0)), r.clear();
    }
  );
}
function oe(e, t, n) {
  let r = new Set(),
    i = ae(e, (i) => {
      let a = t(),
        o = setTimeout(() => {
          r.delete(o), !i.defaultPrevented && e.isConnected && n(a);
        }, 0);
      r.add(o);
    });
  return () => {
    i(), r.forEach((e) => clearTimeout(e)), r.clear();
  };
}
var se = l(`<textarea></textarea>`),
  ce = l(`<input/>`),
  le = l(`<span class="input-mandatory-asterisk svelte-sft3ey" aria-hidden="true">*</span>`),
  ue = l(
    `<div class="label-row svelte-sft3ey"><label class="label svelte-sft3ey"> <!></label> <span class="svelte-sft3ey"><!></span></div>`,
  ),
  de = l(`<label class="label svelte-sft3ey"> <!></label>`),
  fe = l(`<button type="button" class="input-icon input-icon-left input-icon-button svelte-sft3ey"><!></button>`),
  pe = l(`<span class="input-icon input-icon-left svelte-sft3ey"><!></span>`),
  me = l(`<button type="button" class="input-icon input-icon-right input-icon-button svelte-sft3ey"><!></button>`),
  he = l(`<span class="input-icon input-icon-right svelte-sft3ey"><!></span>`),
  ge = l(`<div><!> <!> <!></div>`),
  _e = l(`<div> </div>`),
  ve = l(`<div><!> <!> <!> <!> <!></div>`);
function F(i, l) {
  let y = a();
  t(l, !0);
  let j = (e) => {
      var t = c(),
        r = T(t),
        i = (e) => {
          var t = se();
          h(t),
            _(
              t,
              () => ({
                class: P() ? (l.classes ?? ``) : null,
                ...l.nativeAttrs,
                id: f(K),
                value: F(),
                placeholder: ye(),
                "aria-label": f(q) ? null : (l.ariaLabel ?? null),
                autocomplete: ke(),
                inputmode: l.inputMode,
                name: H(),
                role: l.role,
                "aria-expanded": l.ariaExpanded,
                "aria-autocomplete": l.ariaAutocomplete,
                "aria-controls": l.ariaControls,
                "aria-activedescendant": l.ariaActivedescendant,
                "aria-required": f(G) || null,
                "aria-invalid": l.nativeAttrs?.[`aria-invalid`] ?? f(Z).ariaInvalid,
                "aria-describedby": f(qe),
                required: f(G) || null,
                onfocus: l.onfocus,
                onfocusout: nt,
                oninput: $e,
                onpaste: et,
                onclick: l.onclick,
                onkeydown: l.onkeydown,
                "data-pw": U(),
                testID: U(),
                style: `--focus-border: ${+!!De()}px;`,
                rows: l.rows ?? null,
                disabled: Se(),
                readonly: Ce() || null,
                spellcheck: we(),
                maxlength: f(Xe),
                minlength: Oe(),
                [E]: { "input-unstyled": P(), "action-input": B() },
                [m]: { resize: f(Ze) },
              }),
              void 0,
              void 0,
              void 0,
              `svelte-sft3ey`,
            ),
            d(t, He, () => f(J)),
            n(e, t);
        },
        a = (e) => {
          var t = ce();
          _(
            t,
            () => ({
              class: P() ? (l.classes ?? ``) : null,
              ...l.nativeAttrs,
              id: f(K),
              type: I(),
              value: F(),
              placeholder: ye(),
              "aria-label": f(q) ? null : (l.ariaLabel ?? null),
              autocomplete: ke(),
              inputmode: l.inputMode,
              name: H(),
              role: l.role,
              "aria-expanded": l.ariaExpanded,
              "aria-autocomplete": l.ariaAutocomplete,
              "aria-controls": l.ariaControls,
              "aria-activedescendant": l.ariaActivedescendant,
              "aria-required": f(G) || null,
              "aria-invalid": l.nativeAttrs?.[`aria-invalid`] ?? f(Z).ariaInvalid,
              "aria-describedby": f(qe),
              required: f(G) || null,
              onfocus: l.onfocus,
              onfocusout: nt,
              oninput: $e,
              onpaste: et,
              onclick: l.onclick,
              onkeydown: l.onkeydown,
              "data-pw": U(),
              testID: U(),
              disabled: Se(),
              readonly: Ce() || null,
              spellcheck: we(),
              maxlength: f(Xe),
              minlength: Oe(),
              min: l.min,
              max: l.max,
              [E]: { "input-unstyled": P(), "action-input": B() },
            }),
            void 0,
            void 0,
            void 0,
            `svelte-sft3ey`,
            !0,
          ),
            d(t, He, () => f(J)),
            n(e, t);
        };
      o(r, (e) => {
        V() ? e(i) : e(a, -1);
      }),
        n(e, t);
    },
    N = w(l, `native`, 3, !1),
    P = w(l, `unstyled`, 3, !1),
    oe = w(l, `element`, 15),
    F = w(l, `value`, 15, ``),
    ye = w(l, `placeholder`, 3, ``),
    I = w(l, `dataType`, 3, `text`),
    L = w(l, `label`, 3, ``),
    be = w(l, `autofocus`, 3, !1),
    R = w(l, `onErrorMessage`, 3, ``),
    z = w(l, `infoMessage`, 3, ``),
    xe = w(l, `validators`, 19, () => []),
    Se = w(l, `disable`, 3, !1),
    Ce = w(l, `readonly`, 3, !1),
    we = w(l, `spellcheck`, 3, null),
    Te = w(l, `validationPattern`, 3, null),
    Ee = w(l, `inProgressPattern`, 3, null),
    De = w(l, `addFocusColor`, 3, !1),
    Oe = w(l, `minLength`, 3, 0),
    B = w(l, `actionInput`, 3, !1),
    V = w(l, `useTextArea`, 3, !1),
    ke = w(l, `autoComplete`, 3, `on`),
    H = w(l, `name`, 3, ``),
    U = w(l, `testId`, 3, ``),
    Ae = w(l, `textTransformers`, 19, () => []),
    je = w(l, `textViewPresentation`, 19, () => []),
    Me = w(l, `onstatechange`, 3, () => {}),
    Ne = w(l, `leftIconLabel`, 3, `Leading action`),
    Pe = w(l, `rightIconLabel`, 3, `Trailing action`),
    Fe = w(l, `mandatory`, 3, !1),
    Ie = w(l, `forceError`, 3, !1),
    W = w(l, `autoResize`, 3, !1),
    Le = w(l, `resize`, 3, `none`),
    Re = w(l, `showCount`, 3, !1),
    G = O(() => (typeof l.required == `boolean` ? l.required : Fe())),
    K = O(() => l.id || (H() === `` ? y : `${H()}-${y}`)),
    q = O(() => typeof L() == `string` && L() !== `` && !B());
  function ze() {
    try {
      f(J)?.focus(), f(J)?.scrollIntoView({ behavior: re() ? `auto` : `smooth`, block: `center` });
    } catch (e) {
      console.error(`Error focusing or scrolling inputElement:`, e);
    }
  }
  function Be() {
    try {
      f(J)?.blur();
    } catch (e) {
      console.error(`Error blurring inputElement:`, e);
    }
  }
  function Ve() {
    return f(J);
  }
  let J = p(null),
    He = (e) => {
      D(J, e, !0), oe(e);
    },
    Y = 0;
  v(() => {
    let e = f(J);
    if (!e) return;
    let t = null,
      n = ae(e, (n) => {
        t !== null && clearTimeout(t);
        let r = Y,
          i = F();
        t = setTimeout(() => {
          !n.defaultPrevented && e.isConnected && e === f(J) && r === Y && F() === i && F(e.defaultValue);
        }, 0);
      });
    return () => {
      n(), t !== null && clearTimeout(t);
    };
  });
  let Ue = !1;
  v(() => {
    be() && f(J) && !Ue && (f(J).focus(), (Ue = !0));
  });
  let X = O(() => {
    if (N()) return `Valid`;
    let e = te(F(), I(), Te(), Ee(), xe());
    return e === `InProgress` && F().length > 0 && f(J) !== null && f(J) !== ne(f(J)) ? `Invalid` : e;
  });
  v(() => {
    N() || Me()(f(X));
  });
  let We = O(() => f(X) === `Invalid`),
    Ge = O(() => f(We) || Ie()),
    Ke = O(() => f(Ge) && !B()),
    Z = O(() =>
      ie(f(K), {
        error: f(Ke) && R() != null && R() !== `` ? R() : null,
        info: !B() && z() !== `` ? z() : null,
        invalid: f(Ke),
      }),
    ),
    qe = O(() => [l.nativeAttrs?.[`aria-describedby`], f(Z).describedBy].filter(Boolean).join(` `) || null),
    Q = O(() => typeof l.leftIcon == `function`),
    Je = O(() => typeof l.rightIcon == `function`),
    Ye = O(() => F()?.length ?? 0),
    $ = O(() => l.maxLength ?? 1e3),
    Xe = O(
      () =>
        l.nativeAttrs?.maxlength ?? (N() ? (l.maxLength ?? null) : I() === `tel` || l.maxLength === null ? null : f($)),
    ),
    Ze = O(() => (W() ? `none` : Le()));
  function Qe() {
    let e = f(J);
    if (!e || !V() || !W()) return;
    e.style.height = `auto`;
    let t = window.getComputedStyle(e),
      n = parseFloat(t.lineHeight) || 20,
      r = parseFloat(t.paddingTop) + parseFloat(t.paddingBottom),
      i = parseFloat(t.borderTopWidth) + parseFloat(t.borderBottomWidth),
      a = (l.minRows ?? l.rows ?? 2) * n + r + i,
      o = l.maxRows == null ? 1 / 0 : l.maxRows * n + r + i,
      s = parseFloat(t.maxHeight),
      c = Math.min(o, Number.isFinite(s) ? s : 1 / 0),
      u = Math.min(Math.max(e.scrollHeight, a), c);
    (e.style.height = `${u}px`), (e.style.overflowY = e.scrollHeight > c ? `auto` : `hidden`);
  }
  v(() => {
    F(), V() && W() && Qe();
  });
  function $e(e) {
    if (f(J) === null) return;
    if ((Y++, N())) {
      F(f(J).value), l.oninput?.(F(), e);
      return;
    }
    let t = f(J).value;
    if (I() === `tel` && t.length > 0) {
      (t = Ae().reduce((e, t) => t(e), t)), (t = t.replace(/\D+|\D/gm, ``));
      let e = t.length;
      if (e === 0) {
        f(J).value = F();
        return;
      }
      if (e > f($)) {
        if (F().length === f($)) {
          f(J).value = tt(F());
          return;
        }
        t = t.substring(e - f($));
      }
      (t = tt(t)), (f(J).value = t);
    }
    F(f(J).value), l.oninput?.(f(J).value, e);
  }
  function et(e) {
    if (f(J) !== null) {
      if (N()) l.onpaste?.(e);
      else if (I() !== `tel`) l.onpaste?.(e);
      else if (e.clipboardData && I() === `tel`) {
        let t = e.clipboardData.getData(`text`);
        t = Ae().reduce((e, t) => t(e), t);
        let n = t.replace(/\D+|\D/gm, ``),
          r = n.length;
        if ((n.length === 0 && e.preventDefault(), n.length > f($))) {
          let t = tt(n.substring(r - f($)));
          F(t), l.onpaste?.(e), e.preventDefault();
        }
      }
    }
  }
  function tt(e) {
    return je().reduce((e, t) => t(e), e);
  }
  function nt(e) {
    f(X) === `InProgress` && F().length > 0 && D(X, `Invalid`), l.onfocusout?.(e), l.onblur?.(e);
  }
  var rt = { focus: ze, blur: Be, getInputRef: Ve },
    it = c(),
    at = T(it),
    ot = (e) => {
      j(e);
    },
    st = (t) => {
      var i = ve();
      let a;
      var s = g(i),
        d = (e) => {
          var t = ue(),
            i = g(t),
            a = g(i, !0),
            s = C(a),
            c = (e) => {
              var t = le();
              n(e, t);
            };
          o(s, (e) => {
            f(G) && e(c);
          }),
            b(i);
          var u = C(i, 2),
            d = g(u);
          r(d, () => l.labelSuffix),
            b(u),
            b(t),
            S(() => {
              x(i, `for`, f(K)), A(a, L());
            }),
            n(e, t);
        },
        p = (e) => {
          var t = de(),
            r = g(t, !0),
            i = C(r),
            a = (e) => {
              var t = le();
              n(e, t);
            };
          o(i, (e) => {
            f(G) && e(a);
          }),
            b(t),
            S(() => {
              x(t, `for`, f(K)), A(r, L());
            }),
            n(e, t);
        };
      o(s, (e) => {
        f(q) && typeof l.labelSuffix == `function` ? e(d) : f(q) && e(p, 1);
      });
      var m = C(s, 2),
        h = (t) => {
          var i = ge();
          let a;
          var s = g(i),
            d = (t) => {
              var i = c(),
                a = T(i),
                s = (t) => {
                  var i = fe(),
                    a = g(i);
                  r(a, () => l.leftIcon ?? e),
                    b(i),
                    S(() => x(i, `aria-label`, Ne())),
                    u(`click`, i, function (...e) {
                      l.onlefticonclick?.apply(this, e);
                    }),
                    n(t, i);
                },
                d = (t) => {
                  var i = pe(),
                    a = g(i);
                  r(a, () => l.leftIcon ?? e), b(i), n(t, i);
                };
              o(a, (e) => {
                l.onlefticonclick ? e(s) : e(d, -1);
              }),
                n(t, i);
            };
          o(s, (e) => {
            f(Q) && e(d);
          });
          var p = C(s, 2);
          j(p);
          var m = C(p, 2),
            h = (t) => {
              var i = c(),
                a = T(i),
                s = (t) => {
                  var i = me(),
                    a = g(i);
                  r(a, () => l.rightIcon ?? e),
                    b(i),
                    S(() => x(i, `aria-label`, Pe())),
                    u(`click`, i, function (...e) {
                      l.onrighticonclick?.apply(this, e);
                    }),
                    n(t, i);
                },
                d = (t) => {
                  var i = he(),
                    a = g(i);
                  r(a, () => l.rightIcon ?? e), b(i), n(t, i);
                };
              o(a, (e) => {
                l.onrighticonclick ? e(s) : e(d, -1);
              }),
                n(t, i);
            };
          o(m, (e) => {
            f(Je) && e(h);
          }),
            b(i),
            S(
              () =>
                (a = k(i, 1, `input-field-wrap svelte-sft3ey`, null, a, {
                  "has-left-icon": f(Q),
                  "has-right-icon": f(Je),
                })),
            ),
            n(t, i);
        },
        _ = (e) => {
          j(e);
        };
      o(m, (e) => {
        f(Q) || f(Je) ? e(h) : e(_, -1);
      });
      var v = C(m, 2),
        y = (e) => {
          {
            let t = O(() => (typeof U() == `string` && U().length > 0 ? `${U()}-error-message` : null));
            M(e, {
              get id() {
                return f(Z).errorId;
              },
              get text() {
                return R();
              },
              get testId() {
                return f(t);
              },
              alert: !0,
              classes: `error-message sui-input-field-message`,
            });
          }
        };
      o(v, (e) => {
        f(Z).showsError && e(y);
      });
      var w = C(v, 2),
        E = (e) => {
          {
            let t = O(() => (typeof U() == `string` && U().length > 0 ? `${U()}-info-message` : null));
            M(e, {
              get id() {
                return f(Z).infoId;
              },
              get text() {
                return z();
              },
              get testId() {
                return f(t);
              },
              classes: `info-message sui-input-field-message`,
            });
          }
        };
      o(w, (e) => {
        f(Z).showsInfo && e(E);
      });
      var D = C(w, 2),
        te = (e) => {
          var t = _e();
          let r;
          var i = ee(t);
          S(() => {
            (r = k(t, 1, `input-char-count svelte-sft3ey`, null, r, { "at-limit": f(Ye) >= f($) })),
              A(i, `${f(Ye) ?? ``}/${f($) ?? ``}`);
          }),
            n(e, t);
        };
      o(D, (e) => {
        V() && Re() && !B() && e(te);
      }),
        b(i),
        S(
          () =>
            (a = k(i, 1, `input-container ${l.classes ?? `` ?? ``}`, `svelte-sft3ey`, a, {
              "input-error": f(Ge) && !B(),
            })),
        ),
        n(t, i);
    };
  return (
    o(at, (e) => {
      P() ? e(ot) : e(st, -1);
    }),
    n(i, it),
    s(rt)
  );
}
i([`click`]);
export { M as i, oe as n, ie as r, F as t };
