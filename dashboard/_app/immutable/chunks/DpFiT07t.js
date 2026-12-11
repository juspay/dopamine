import {
  At as e,
  Dt as t,
  Et as n,
  H as r,
  I as i,
  J as a,
  K as o,
  N as s,
  Tt as c,
  U as l,
  W as u,
  Y as d,
  a as f,
  at as p,
  bt as m,
  d as h,
  dt as g,
  et as _,
  f as v,
  ht as y,
  j as b,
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
} from "./BKwz_nvs.js";
import { n as te, r as ne, t as re } from "./CLd-M03W.js";
var j = u(`<div> </div>`);
function M(e, t) {
  let n = w(t, `alert`, 3, !1);
  var i = j();
  let a;
  var o = ee(i, !0);
  S(() => {
    x(i, `id`, t.id),
      x(i, `role`, n() ? `alert` : null),
      (a = k(i, 1, b(t.classes ?? (n() ? `field-error` : `field-info`)), `svelte-1y69coa`, a, {
        "sui-field-message-default": typeof t.classes != `string`,
      })),
      x(i, `data-pw`, t.testId),
      x(i, `testid`, t.testId),
      A(o, t.text);
  }),
    r(e, i);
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
var se = u(`<textarea></textarea>`),
  ce = u(`<input/>`),
  le = u(`<span class="input-mandatory-asterisk svelte-sft3ey" aria-hidden="true">*</span>`),
  ue = u(
    `<div class="label-row svelte-sft3ey"><label class="label svelte-sft3ey"> <!></label> <span class="svelte-sft3ey"><!></span></div>`,
  ),
  de = u(`<label class="label svelte-sft3ey"> <!></label>`),
  fe = u(`<button type="button" class="input-icon input-icon-left input-icon-button svelte-sft3ey"><!></button>`),
  pe = u(`<span class="input-icon input-icon-left svelte-sft3ey"><!></span>`),
  me = u(`<button type="button" class="input-icon input-icon-right input-icon-button svelte-sft3ey"><!></button>`),
  he = u(`<span class="input-icon input-icon-right svelte-sft3ey"><!></span>`),
  ge = u(`<div><!> <!> <!></div>`),
  _e = u(`<div> </div>`),
  ve = u(`<div><!> <!> <!> <!> <!></div>`);
function F(a, u) {
  let b = o();
  n(u, !0);
  let j = (e) => {
      var t = l(),
        n = T(t),
        i = (e) => {
          var t = se();
          g(t),
            v(
              t,
              () => ({
                class: P() ? (u.classes ?? ``) : null,
                ...u.nativeAttrs,
                id: p(K),
                value: F(),
                placeholder: ye(),
                "aria-label": p(q) ? null : (u.ariaLabel ?? null),
                autocomplete: ke(),
                inputmode: u.inputMode,
                name: H(),
                role: u.role,
                "aria-expanded": u.ariaExpanded,
                "aria-autocomplete": u.ariaAutocomplete,
                "aria-controls": u.ariaControls,
                "aria-activedescendant": u.ariaActivedescendant,
                "aria-required": p(G) || null,
                "aria-invalid": u.nativeAttrs?.[`aria-invalid`] ?? p(Z).ariaInvalid,
                "aria-describedby": p(qe),
                required: p(G) || null,
                onfocus: u.onfocus,
                onfocusout: nt,
                oninput: $e,
                onpaste: et,
                onclick: u.onclick,
                onkeydown: u.onkeydown,
                "data-pw": U(),
                testID: U(),
                style: `--focus-border: ${+!!De()}px;`,
                rows: u.rows ?? null,
                disabled: Se(),
                readonly: Ce() || null,
                spellcheck: we(),
                maxlength: p(Xe),
                minlength: Oe(),
                [E]: { "input-unstyled": P(), "action-input": B() },
                [h]: { resize: p(Ze) },
              }),
              void 0,
              void 0,
              void 0,
              `svelte-sft3ey`,
            ),
            f(t, He, () => p(J)),
            r(e, t);
        },
        a = (e) => {
          var t = ce();
          v(
            t,
            () => ({
              class: P() ? (u.classes ?? ``) : null,
              ...u.nativeAttrs,
              id: p(K),
              type: I(),
              value: F(),
              placeholder: ye(),
              "aria-label": p(q) ? null : (u.ariaLabel ?? null),
              autocomplete: ke(),
              inputmode: u.inputMode,
              name: H(),
              role: u.role,
              "aria-expanded": u.ariaExpanded,
              "aria-autocomplete": u.ariaAutocomplete,
              "aria-controls": u.ariaControls,
              "aria-activedescendant": u.ariaActivedescendant,
              "aria-required": p(G) || null,
              "aria-invalid": u.nativeAttrs?.[`aria-invalid`] ?? p(Z).ariaInvalid,
              "aria-describedby": p(qe),
              required: p(G) || null,
              onfocus: u.onfocus,
              onfocusout: nt,
              oninput: $e,
              onpaste: et,
              onclick: u.onclick,
              onkeydown: u.onkeydown,
              "data-pw": U(),
              testID: U(),
              disabled: Se(),
              readonly: Ce() || null,
              spellcheck: we(),
              maxlength: p(Xe),
              minlength: Oe(),
              min: u.min,
              max: u.max,
              [E]: { "input-unstyled": P(), "action-input": B() },
            }),
            void 0,
            void 0,
            void 0,
            `svelte-sft3ey`,
            !0,
          ),
            f(t, He, () => p(J)),
            r(e, t);
        };
      s(n, (e) => {
        V() ? e(i) : e(a, -1);
      }),
        r(e, t);
    },
    N = w(u, `native`, 3, !1),
    P = w(u, `unstyled`, 3, !1),
    oe = w(u, `element`, 15),
    F = w(u, `value`, 15, ``),
    ye = w(u, `placeholder`, 3, ``),
    I = w(u, `dataType`, 3, `text`),
    L = w(u, `label`, 3, ``),
    be = w(u, `autofocus`, 3, !1),
    R = w(u, `onErrorMessage`, 3, ``),
    z = w(u, `infoMessage`, 3, ``),
    xe = w(u, `validators`, 19, () => []),
    Se = w(u, `disable`, 3, !1),
    Ce = w(u, `readonly`, 3, !1),
    we = w(u, `spellcheck`, 3, null),
    Te = w(u, `validationPattern`, 3, null),
    Ee = w(u, `inProgressPattern`, 3, null),
    De = w(u, `addFocusColor`, 3, !1),
    Oe = w(u, `minLength`, 3, 0),
    B = w(u, `actionInput`, 3, !1),
    V = w(u, `useTextArea`, 3, !1),
    ke = w(u, `autoComplete`, 3, `on`),
    H = w(u, `name`, 3, ``),
    U = w(u, `testId`, 3, ``),
    Ae = w(u, `textTransformers`, 19, () => []),
    je = w(u, `textViewPresentation`, 19, () => []),
    Me = w(u, `onstatechange`, 3, () => {}),
    Ne = w(u, `leftIconLabel`, 3, `Leading action`),
    Pe = w(u, `rightIconLabel`, 3, `Trailing action`),
    Fe = w(u, `mandatory`, 3, !1),
    Ie = w(u, `forceError`, 3, !1),
    W = w(u, `autoResize`, 3, !1),
    Le = w(u, `resize`, 3, `none`),
    Re = w(u, `showCount`, 3, !1),
    G = O(() => (typeof u.required == `boolean` ? u.required : Fe())),
    K = O(() => u.id || (H() === `` ? b : `${H()}-${b}`)),
    q = O(() => typeof L() == `string` && L() !== `` && !B());
  function ze() {
    try {
      p(J)?.focus(), p(J)?.scrollIntoView({ behavior: re() ? `auto` : `smooth`, block: `center` });
    } catch (e) {
      console.error(`Error focusing or scrolling inputElement:`, e);
    }
  }
  function Be() {
    try {
      p(J)?.blur();
    } catch (e) {
      console.error(`Error blurring inputElement:`, e);
    }
  }
  function Ve() {
    return p(J);
  }
  let J = m(null),
    He = (e) => {
      D(J, e, !0), oe(e);
    },
    Y = 0;
  y(() => {
    let e = p(J);
    if (!e) return;
    let t = null,
      n = ae(e, (n) => {
        t !== null && clearTimeout(t);
        let r = Y,
          i = F();
        t = setTimeout(() => {
          !n.defaultPrevented && e.isConnected && e === p(J) && r === Y && F() === i && F(e.defaultValue);
        }, 0);
      });
    return () => {
      n(), t !== null && clearTimeout(t);
    };
  });
  let Ue = !1;
  y(() => {
    be() && p(J) && !Ue && (p(J).focus(), (Ue = !0));
  });
  let X = O(() => {
    if (N()) return `Valid`;
    let e = te(F(), I(), Te(), Ee(), xe());
    return e === `InProgress` && F().length > 0 && p(J) !== null && p(J) !== ne(p(J)) ? `Invalid` : e;
  });
  y(() => {
    N() || Me()(p(X));
  });
  let We = O(() => p(X) === `Invalid`),
    Ge = O(() => p(We) || Ie()),
    Ke = O(() => p(Ge) && !B()),
    Z = O(() =>
      ie(p(K), {
        error: p(Ke) && R() != null && R() !== `` ? R() : null,
        info: !B() && z() !== `` ? z() : null,
        invalid: p(Ke),
      }),
    ),
    qe = O(() => [u.nativeAttrs?.[`aria-describedby`], p(Z).describedBy].filter(Boolean).join(` `) || null),
    Q = O(() => typeof u.leftIcon == `function`),
    Je = O(() => typeof u.rightIcon == `function`),
    Ye = O(() => F()?.length ?? 0),
    $ = O(() => u.maxLength ?? 1e3),
    Xe = O(
      () =>
        u.nativeAttrs?.maxlength ?? (N() ? (u.maxLength ?? null) : I() === `tel` || u.maxLength === null ? null : p($)),
    ),
    Ze = O(() => (W() ? `none` : Le()));
  function Qe() {
    let e = p(J);
    if (!e || !V() || !W()) return;
    e.style.height = `auto`;
    let t = window.getComputedStyle(e),
      n = parseFloat(t.lineHeight) || 20,
      r = parseFloat(t.paddingTop) + parseFloat(t.paddingBottom),
      i = parseFloat(t.borderTopWidth) + parseFloat(t.borderBottomWidth),
      a = (u.minRows ?? u.rows ?? 2) * n + r + i,
      o = u.maxRows == null ? 1 / 0 : u.maxRows * n + r + i,
      s = parseFloat(t.maxHeight),
      c = Math.min(o, Number.isFinite(s) ? s : 1 / 0),
      l = Math.min(Math.max(e.scrollHeight, a), c);
    (e.style.height = `${l}px`), (e.style.overflowY = e.scrollHeight > c ? `auto` : `hidden`);
  }
  y(() => {
    F(), V() && W() && Qe();
  });
  function $e(e) {
    if (p(J) === null) return;
    if ((Y++, N())) {
      F(p(J).value), u.oninput?.(F(), e);
      return;
    }
    let t = p(J).value;
    if (I() === `tel` && t.length > 0) {
      (t = Ae().reduce((e, t) => t(e), t)), (t = t.replace(/\D+|\D/gm, ``));
      let e = t.length;
      if (e === 0) {
        p(J).value = F();
        return;
      }
      if (e > p($)) {
        if (F().length === p($)) {
          p(J).value = tt(F());
          return;
        }
        t = t.substring(e - p($));
      }
      (t = tt(t)), (p(J).value = t);
    }
    F(p(J).value), u.oninput?.(p(J).value, e);
  }
  function et(e) {
    if (p(J) !== null) {
      if (N()) u.onpaste?.(e);
      else if (I() !== `tel`) u.onpaste?.(e);
      else if (e.clipboardData && I() === `tel`) {
        let t = e.clipboardData.getData(`text`);
        t = Ae().reduce((e, t) => t(e), t);
        let n = t.replace(/\D+|\D/gm, ``),
          r = n.length;
        if ((n.length === 0 && e.preventDefault(), n.length > p($))) {
          let t = tt(n.substring(r - p($)));
          F(t), u.onpaste?.(e), e.preventDefault();
        }
      }
    }
  }
  function tt(e) {
    return je().reduce((e, t) => t(e), e);
  }
  function nt(e) {
    p(X) === `InProgress` && F().length > 0 && D(X, `Invalid`), u.onfocusout?.(e), u.onblur?.(e);
  }
  var rt = { focus: ze, blur: Be, getInputRef: Ve },
    it = l(),
    at = T(it),
    ot = (e) => {
      j(e);
    },
    st = (n) => {
      var a = ve();
      let o;
      var c = _(a),
        f = (t) => {
          var n = ue(),
            a = _(n),
            o = _(a, !0),
            c = C(o),
            l = (e) => {
              var t = le();
              r(e, t);
            };
          s(c, (e) => {
            p(G) && e(l);
          }),
            e(a);
          var d = C(a, 2),
            f = _(d);
          i(f, () => u.labelSuffix),
            e(d),
            e(n),
            S(() => {
              x(a, `for`, p(K)), A(o, L());
            }),
            r(t, n);
        },
        m = (t) => {
          var n = de(),
            i = _(n, !0),
            a = C(i),
            o = (e) => {
              var t = le();
              r(e, t);
            };
          s(a, (e) => {
            p(G) && e(o);
          }),
            e(n),
            S(() => {
              x(n, `for`, p(K)), A(i, L());
            }),
            r(t, n);
        };
      s(c, (e) => {
        p(q) && typeof u.labelSuffix == `function` ? e(f) : p(q) && e(m, 1);
      });
      var h = C(c, 2),
        g = (n) => {
          var a = ge();
          let o;
          var c = _(a),
            f = (n) => {
              var a = l(),
                o = T(a),
                c = (n) => {
                  var a = fe(),
                    o = _(a);
                  i(o, () => u.leftIcon ?? t),
                    e(a),
                    S(() => x(a, `aria-label`, Ne())),
                    d(`click`, a, function (...e) {
                      u.onlefticonclick?.apply(this, e);
                    }),
                    r(n, a);
                },
                f = (n) => {
                  var a = pe(),
                    o = _(a);
                  i(o, () => u.leftIcon ?? t), e(a), r(n, a);
                };
              s(o, (e) => {
                u.onlefticonclick ? e(c) : e(f, -1);
              }),
                r(n, a);
            };
          s(c, (e) => {
            p(Q) && e(f);
          });
          var m = C(c, 2);
          j(m);
          var h = C(m, 2),
            g = (n) => {
              var a = l(),
                o = T(a),
                c = (n) => {
                  var a = me(),
                    o = _(a);
                  i(o, () => u.rightIcon ?? t),
                    e(a),
                    S(() => x(a, `aria-label`, Pe())),
                    d(`click`, a, function (...e) {
                      u.onrighticonclick?.apply(this, e);
                    }),
                    r(n, a);
                },
                f = (n) => {
                  var a = he(),
                    o = _(a);
                  i(o, () => u.rightIcon ?? t), e(a), r(n, a);
                };
              s(o, (e) => {
                u.onrighticonclick ? e(c) : e(f, -1);
              }),
                r(n, a);
            };
          s(h, (e) => {
            p(Je) && e(g);
          }),
            e(a),
            S(
              () =>
                (o = k(a, 1, `input-field-wrap svelte-sft3ey`, null, o, {
                  "has-left-icon": p(Q),
                  "has-right-icon": p(Je),
                })),
            ),
            r(n, a);
        },
        v = (e) => {
          j(e);
        };
      s(h, (e) => {
        p(Q) || p(Je) ? e(g) : e(v, -1);
      });
      var y = C(h, 2),
        b = (e) => {
          {
            let t = O(() => (typeof U() == `string` && U().length > 0 ? `${U()}-error-message` : null));
            M(e, {
              get id() {
                return p(Z).errorId;
              },
              get text() {
                return R();
              },
              get testId() {
                return p(t);
              },
              alert: !0,
              classes: `error-message sui-input-field-message`,
            });
          }
        };
      s(y, (e) => {
        p(Z).showsError && e(b);
      });
      var w = C(y, 2),
        E = (e) => {
          {
            let t = O(() => (typeof U() == `string` && U().length > 0 ? `${U()}-info-message` : null));
            M(e, {
              get id() {
                return p(Z).infoId;
              },
              get text() {
                return z();
              },
              get testId() {
                return p(t);
              },
              classes: `info-message sui-input-field-message`,
            });
          }
        };
      s(w, (e) => {
        p(Z).showsInfo && e(E);
      });
      var D = C(w, 2),
        te = (e) => {
          var t = _e();
          let n;
          var i = ee(t);
          S(() => {
            (n = k(t, 1, `input-char-count svelte-sft3ey`, null, n, { "at-limit": p(Ye) >= p($) })),
              A(i, `${p(Ye) ?? ``}/${p($) ?? ``}`);
          }),
            r(e, t);
        };
      s(D, (e) => {
        V() && Re() && !B() && e(te);
      }),
        e(a),
        S(
          () =>
            (o = k(a, 1, `input-container ${u.classes ?? `` ?? ``}`, `svelte-sft3ey`, o, {
              "input-error": p(Ge) && !B(),
            })),
        ),
        r(n, a);
    };
  return (
    s(at, (e) => {
      P() ? e(ot) : e(st, -1);
    }),
    r(a, it),
    c(rt)
  );
}
a([`click`]);
export { M as i, oe as n, ie as r, F as t };
