import {
  A as e,
  At as t,
  Ct as n,
  Et as r,
  H as i,
  J as a,
  N as o,
  Q as s,
  Tt as c,
  W as l,
  X as u,
  Y as d,
  _ as f,
  at as p,
  bt as m,
  c as h,
  ct as g,
  dt as ee,
  et as _,
  ht as v,
  it as y,
  k as b,
  kt as x,
  m as S,
  mt as C,
  nt as w,
  p as te,
  pt as T,
  q as E,
  rt as D,
  s as O,
  t as k,
  tt as A,
  ut as j,
  v as ne,
  vt as M,
  w as re,
  wt as N,
  x as P,
  z as F,
} from "../chunks/BKwz_nvs.js";
import "../chunks/rK8GScyv.js";
import { t as ie } from "../chunks/B7cbjud-.js";
import { a as ae, l as oe, o as se, r as I } from "../chunks/Cp8cBDAh.js";
import { t as ce } from "../chunks/D-hO4Nhs.js";
import { t as L } from "../chunks/BfrR8zlL.js";
var R = m(y({})),
  z = m(!1),
  B = m(null),
  V = m(0),
  H = null;
function le() {
  return (
    H ||
    ((H = (async () => {
      try {
        let e = await fetch(`/api/labels`);
        if (!e.ok) throw Error(`HTTP ${e.status}`);
        let t = await e.json();
        M(R, t.labels ?? {}, !0);
      } catch (e) {
        M(B, `Labels unavailable: ${e instanceof Error ? e.message : String(e)}`);
      } finally {
        M(z, !0);
      }
    })()),
    H)
  );
}
function U(e) {
  return p(R)[e];
}
function W() {
  return p(R);
}
function ue() {
  return p(z);
}
function de() {
  return p(B);
}
var fe = { projects: [], tags: [], verdict: `applies`, note: ``, updatedAt: `` };
async function G(e, t) {
  let r = p(R)[e],
    i = { ...(r ?? fe), ...t, updatedAt: new Date().toISOString() };
  M(R, { ...p(R), [e]: i }, !0), n(V), M(B, null);
  try {
    let n = await fetch(`/api/labels/${encodeURIComponent(e)}`, {
      method: `PUT`,
      headers: { "Content-Type": `application/json` },
      body: JSON.stringify(t),
    });
    if (!n.ok) throw Error(`HTTP ${n.status}`);
    let { label: r } = await n.json();
    if (r) M(R, { ...p(R), [e]: r }, !0);
    else {
      let { [e]: t, ...n } = p(R);
      M(R, n, !0);
    }
  } catch (t) {
    if (r) M(R, { ...p(R), [e]: r }, !0);
    else {
      let { [e]: t, ...n } = p(R);
      M(R, n, !0);
    }
    M(B, `Save failed: ${t instanceof Error ? t.message : String(t)}`);
  } finally {
    n(V, -1);
  }
}
function K(e, t) {
  let n = p(R)[e]?.projects ?? [],
    r = n.includes(t) ? n.filter((e) => e !== t) : [...n, t];
  return G(e, { projects: r, ...(r.length ? { verdict: `applies` } : {}) });
}
function pe(e, t) {
  return G(e, t === `none` ? { verdict: t, projects: [] } : { verdict: t });
}
function me(e, t) {
  return G(e, { tags: t });
}
function q(e, t) {
  return G(e, { note: t });
}
function J(e) {
  let t = p(R)[e];
  return t ? t.verdict === `none` || t.projects.length > 0 || t.tags.length > 0 || t.note.trim() !== `` : !1;
}
var he = l(`<span class="dot svelte-11a69os" aria-hidden="true">•</span>`),
  ge = l(`<button type="button"> <!></button>`),
  _e = l(`<button type="button" class="tag svelte-11a69os" title="Remove tag"> </button>`),
  Y = l(
    `<div class="note-edit svelte-11a69os"><textarea rows="2" placeholder="why?" class="svelte-11a69os"></textarea> <button type="button" class="mini svelte-11a69os">Save</button></div>`,
  ),
  X = l(`<button type="button" class="mini ghost svelte-11a69os"> </button>`),
  Z = l(
    `<div class="row svelte-11a69os"><span class="lede svelte-11a69os">Tags</span> <div class="chips svelte-11a69os"><!> <input class="tag-input svelte-11a69os" type="text" placeholder="add tag…"/></div></div> <div class="row svelte-11a69os"><span class="lede svelte-11a69os">Note</span> <!></div>`,
    1,
  ),
  ve = l(`<p class="state svelte-11a69os"><!></p>`),
  Q = l(
    `<div><div class="row svelte-11a69os"><span class="lede svelte-11a69os">Applies to</span> <div class="chips svelte-11a69os"><!> <button type="button" title="Confirmed non-match — a positive datum, not a skip">Nothing</button></div></div> <!> <!></div>`,
  );
function ye(n, a) {
  r(a, !0);
  let s = k(a, `suggested`, 19, () => []),
    l = k(a, `compact`, 3, !1),
    f = N(() => U(a.id)),
    g = N(() => p(f)?.projects ?? []),
    v = N(() => p(f)?.verdict ?? `applies`),
    y = N(() => J(a.id)),
    x = m(``),
    T = m(!1),
    O = m(``);
  function ne() {
    M(O, p(f)?.note ?? ``, !0), M(T, !0);
  }
  function re() {
    let e = p(x).trim();
    if (!e) return;
    let t = [...(p(f)?.tags ?? []), e];
    M(x, ``), me(a.id, t);
  }
  function ie(e) {
    e.key === `Enter` && (e.preventDefault(), re());
  }
  function ae(e) {
    me(
      a.id,
      (p(f)?.tags ?? []).filter((t) => t !== e),
    );
  }
  function oe() {
    q(a.id, p(O)), M(T, !1);
  }
  let se = N(
    () =>
      s().length > 0 &&
      p(g).length === s().length &&
      s().every((e) => p(g).some((t) => t.toLowerCase() === e.toLowerCase())),
  );
  var I = Q();
  let ce;
  var L = _(I),
    R = D(_(L), 2),
    z = _(R);
  b(
    z,
    17,
    () => a.projects,
    e,
    (e, n) => {
      let r = N(() => p(g).some((e) => e.toLowerCase() === p(n).toLowerCase())),
        c = N(() => s().some((e) => e.toLowerCase() === p(n).toLowerCase()));
      var l = ge();
      let u;
      var f = _(l, !0),
        m = D(f),
        h = (e) => {
          var t = he();
          i(e, t);
        };
      o(m, (e) => {
        p(c) && e(h);
      }),
        t(l),
        C(() => {
          (u = P(l, 1, `pick svelte-11a69os`, null, u, { on: p(r), suggested: p(c) && !p(r) })),
            S(l, `aria-pressed`, p(r)),
            S(l, `title`, p(c) ? `The pipeline mapped this here` : void 0),
            F(f, p(n));
        }),
        d(`click`, l, () => K(a.id, p(n))),
        i(e, l);
    },
  );
  var B = D(z, 2);
  let V;
  t(R), t(L);
  var H = D(L, 2),
    le = (n) => {
      var r = Z(),
        a = A(r),
        s = D(_(a), 2),
        c = _(s);
      b(
        c,
        17,
        () => p(f)?.tags ?? [],
        e,
        (e, t) => {
          var n = _e(),
            r = w(n);
          C(() => F(r, `${p(t) ?? ``} ×`)), d(`click`, n, () => ae(p(t))), i(e, n);
        },
      );
      var l = D(c, 2);
      te(l), t(s), t(a);
      var m = D(a, 2),
        g = D(_(m), 2),
        v = (e) => {
          var n = Y(),
            r = _(n);
          ee(r), j(r, !0);
          var a = D(r, 2);
          t(n),
            h(
              r,
              () => p(O),
              (e) => M(O, e),
            ),
            d(`click`, a, oe),
            i(e, n);
        },
        y = (e) => {
          var t = X(),
            n = w(t, !0);
          C((e) => F(n, e), [() => (p(f)?.note ? p(f).note.slice(0, 80) : `add note`)]), d(`click`, t, ne), i(e, t);
        };
      o(g, (e) => {
        p(T) ? e(v) : e(y, -1);
      }),
        t(m),
        d(`keydown`, l, ie),
        u(`blur`, l, re),
        h(
          l,
          () => p(x),
          (e) => M(x, e),
        ),
        i(n, r);
    };
  o(H, (e) => {
    l() || e(le);
  });
  var W = D(H, 2),
    ue = (e) => {
      var n = ve(),
        r = _(n),
        a = (e) => {
          var t = E(`Marked as applying nowhere`);
          i(e, t);
        },
        s = (e) => {
          var t = E(`Confirms the pipeline`);
          i(e, t);
        },
        c = (e) => {
          var t = E();
          C((e) => F(t, `Corrected → ${e ?? ``}`), [() => p(g).join(`, `)]), i(e, t);
        },
        l = (e) => {
          var t = E(`Reviewed`);
          i(e, t);
        };
      o(r, (e) => {
        p(v) === `none` ? e(a) : p(se) ? e(s, 1) : p(g).length ? e(c, 2) : e(l, -1);
      }),
        t(n),
        i(e, n);
    };
  o(W, (e) => {
    p(y) && e(ue);
  }),
    t(I),
    C(() => {
      (ce = P(I, 1, `label-panel svelte-11a69os`, null, ce, { compact: l(), reviewed: p(y) })),
        (V = P(B, 1, `pick none svelte-11a69os`, null, V, { on: p(v) === `none` })),
        S(B, `aria-pressed`, p(v) === `none`);
    }),
    d(`click`, B, () => pe(a.id, p(v) === `none` ? `applies` : `none`)),
    i(n, I),
    c();
}
a([`click`, `keydown`]);
var be = l(`<p class="err svelte-1mr7uv1"> </p>`),
  xe = l(`<option> </option>`),
  Se = l(`<p class="progress svelte-1mr7uv1"><strong> </strong> </p>`),
  Ce = l(`<p class="done svelte-1mr7uv1">Nothing left in this scope. Widen the scope or untick “hide reviewed”.</p>`),
  we = l(`<span class="sep svelte-1mr7uv1">·</span> `, 1),
  Te = l(
    `<li class="row svelte-1mr7uv1"><div class="meta svelte-1mr7uv1"><a class="title svelte-1mr7uv1"> </a> <span class="sub2 svelte-1mr7uv1"> <!> <!></span></div> <!></li>`,
  ),
  Ee = l(`<button class="more svelte-1mr7uv1">Show more</button>`),
  De = l(`<ul class="rows svelte-1mr7uv1"></ul> <!>`, 1),
  Oe =
    l(`<div class="review svelte-1mr7uv1"><!> <header class="head svelte-1mr7uv1"><h1 class="svelte-1mr7uv1">Review</h1> <p class="sub svelte-1mr7uv1">Mark where each learning actually applies. Your verdicts are the only ground truth in the system —
      everything else is the pipeline grading its own work.</p></header> <!> <div class="controls svelte-1mr7uv1"><div class="group svelte-1mr7uv1"><span class="lbl svelte-1mr7uv1">Scope</span> <button>Mapped</button> <button>Actionable</button> <button>All</button></div> <div class="group svelte-1mr7uv1"><span class="lbl svelte-1mr7uv1">Project</span> <select class="svelte-1mr7uv1"><option>any</option><!></select></div> <label class="chk svelte-1mr7uv1"><input type="checkbox"/> hide reviewed</label> <button class="seg svelte-1mr7uv1"> </button></div> <!> <!></div>`);
function ke(n, a) {
  r(a, !0),
    v(() => {
      oe(), le();
    });
  let l = N(ae),
    u = N(() => se() && ue()),
    h = N(de),
    ee = N(() => (I()?.projects ?? []).map((e) => e.name)),
    E = m(`mapped`),
    k = m(!0),
    j = m(``),
    R = m(25),
    z = !1;
  v(() => {
    let e = ie.url.searchParams.get(`project`) ?? ``;
    !z && e && (M(j, e, !0), (z = !0));
  });
  let B = new Set([`apply-now`, `evaluate-later`]),
    V = N(() => {
      let e = p(l);
      return (
        p(E) === `mapped`
          ? (e = e.filter((e) => (e.appliesTo ?? []).length > 0))
          : p(E) === `actionable` && (e = e.filter((e) => B.has(e.actionability))),
        p(j) && (e = e.filter((e) => (e.appliesTo ?? []).some((e) => e.toLowerCase() === p(j).toLowerCase()))),
        [...e].sort((e, t) => (t.quality ?? 0) - (e.quality ?? 0))
      );
    }),
    H = N(() => (W(), p(V).filter((e) => J(e.id)).length)),
    U = m(y([]));
  function fe() {
    let e = p(k) ? p(V).filter((e) => !J(e.id)) : p(V);
    M(U, e.slice(0, p(R)), !0);
  }
  v(() => {
    p(E), p(j), p(k), p(R), p(u), g(fe);
  });
  let G = N(() => p(U)),
    K = N(() => (W(), p(U).filter((e) => J(e.id)).length)),
    pe = N(() => Object.keys(W()).length),
    me = [{ label: `Home`, href: `/` }, { label: `→ Review` }];
  var q = Oe();
  re(`1mr7uv1`, (e) => {
    T(() => {
      s.title = `Review — Dopamine`;
    });
  });
  var he = _(q);
  ce(he, {
    get items() {
      return me;
    },
  });
  var ge = D(he, 4),
    _e = (e) => {
      var t = be(),
        n = w(t);
      C(() => F(n, `${p(h) ?? ``} — the dashboard server must be running for labelling to save.`)), i(e, t);
    };
  o(ge, (e) => {
    p(h) && e(_e);
  });
  var Y = D(ge, 2),
    X = _(Y),
    Z = D(_(X), 2);
  let ve;
  var Q = D(Z, 2);
  let ke;
  var Ae = D(Q, 2);
  let je;
  t(X);
  var Me = D(X, 2),
    $ = D(_(Me), 2),
    Ne = _($);
  Ne.value = Ne.__value = ``;
  var Pe = D(Ne);
  b(
    Pe,
    17,
    () => p(ee),
    e,
    (e, t) => {
      var n = xe(),
        r = w(n, !0),
        a = {};
      C(() => {
        F(r, p(t)), a !== (a = p(t)) && (n.value = (n.__value = a) ?? ``);
      }),
        i(e, n);
    },
  ),
    t($),
    ne($),
    t(Me);
  var Fe = D(Me, 2),
    Ie = _(Fe);
  te(Ie), x(), t(Fe);
  var Le = D(Fe, 2),
    Re = w(Le);
  t(Y);
  var ze = D(Y, 2),
    Be = (e) => {
      var n = Se(),
        r = _(n),
        a = w(r, !0),
        o = D(r);
      t(n),
        C(() => {
          F(a, p(H)), F(o, ` of ${p(V).length ?? ``} in scope reviewed · ${p(pe) ?? ``} labelled overall`);
        }),
        i(e, n);
    };
  o(ze, (e) => {
    p(u) && e(Be);
  });
  var Ve = D(ze, 2),
    He = (e) => {
      L(e, {});
    },
    Ue = (e) => {
      var t = Ce();
      i(e, t);
    },
    We = (e) => {
      var n = De(),
        r = A(n);
      b(
        r,
        21,
        () => p(G),
        (e) => e.id,
        (e, n) => {
          var r = Te(),
            a = _(r),
            s = _(a),
            c = w(s, !0),
            l = D(s, 2),
            u = _(l, !0),
            d = D(u),
            f = (e) => {
              var t = we(),
                r = D(A(t), 1, !0);
              C(() => F(r, p(n).actionability)), i(e, t);
            };
          o(d, (e) => {
            p(n).actionability && e(f);
          });
          var m = D(d, 2),
            h = (e) => {
              var t = we(),
                r = D(A(t));
              C((e) => F(r, `pipeline says ${e ?? ``}`), [() => p(n).appliesTo.join(`, `)]), i(e, t);
            };
          o(m, (e) => {
            (p(n).appliesTo ?? []).length && e(h);
          }),
            t(l),
            t(a);
          var g = D(a, 2);
          {
            let e = N(() => p(n).appliesTo ?? []);
            ye(g, {
              get id() {
                return p(n).id;
              },
              get projects() {
                return p(ee);
              },
              get suggested() {
                return p(e);
              },
            });
          }
          t(r),
            C(
              (e) => {
                S(s, `href`, e), F(c, p(n).title), F(u, p(n).category);
              },
              [() => `/video/` + encodeURIComponent(p(n).id)],
            ),
            i(e, r);
        },
      ),
        t(r);
      var a = D(r, 2),
        s = (e) => {
          var t = Ee();
          d(`click`, t, () => M(R, p(R) + 25)), i(e, t);
        };
      o(a, (e) => {
        p(G).length >= p(R) && e(s);
      }),
        i(e, n);
    };
  o(Ve, (e) => {
    p(u) ? (p(G).length === 0 ? e(Ue, 1) : e(We, -1)) : e(He);
  }),
    t(q),
    C(() => {
      (ve = P(Z, 1, `seg svelte-1mr7uv1`, null, ve, { on: p(E) === `mapped` })),
        (ke = P(Q, 1, `seg svelte-1mr7uv1`, null, ke, { on: p(E) === `actionable` })),
        (je = P(Ae, 1, `seg svelte-1mr7uv1`, null, je, { on: p(E) === `all` })),
        (Le.disabled = p(K) === 0),
        F(Re, `Clear reviewed${p(K) ? ` (${p(K)})` : ``}`);
    }),
    d(`click`, Z, () => M(E, `mapped`)),
    d(`click`, Q, () => M(E, `actionable`)),
    d(`click`, Ae, () => M(E, `all`)),
    f(
      $,
      () => p(j),
      (e) => M(j, e),
    ),
    O(
      Ie,
      () => p(k),
      (e) => M(k, e),
    ),
    d(`click`, Le, fe),
    i(n, q),
    c();
}
a([`click`]);
export { ke as component };
