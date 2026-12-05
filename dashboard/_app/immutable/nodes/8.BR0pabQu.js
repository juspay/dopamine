import {
  A as e,
  Ct as t,
  Et as n,
  H as r,
  J as i,
  N as a,
  Ot as o,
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
} from "../chunks/D8rp-yav.js";
import "../chunks/DgKB3CG3.js";
import { t as ie } from "../chunks/DAy10oIx.js";
import { a as ae, l as oe, o as se, r as I } from "../chunks/D0gNssjx.js";
import { t as ce } from "../chunks/CLSCZiiY.js";
import { t as L } from "../chunks/D6bBbTVC.js";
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
async function G(e, n) {
  let r = p(R)[e],
    i = { ...(r ?? fe), ...n, updatedAt: new Date().toISOString() };
  M(R, { ...p(R), [e]: i }, !0), t(V), M(B, null);
  try {
    let t = await fetch(`/api/labels/${encodeURIComponent(e)}`, {
      method: `PUT`,
      headers: { "Content-Type": `application/json` },
      body: JSON.stringify(n),
    });
    if (!t.ok) throw Error(`HTTP ${t.status}`);
    let { label: r } = await t.json();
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
    t(V, -1);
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
function ye(t, i) {
  n(i, !0);
  let o = k(i, `suggested`, 19, () => []),
    s = k(i, `compact`, 3, !1),
    l = N(() => U(i.id)),
    f = N(() => p(l)?.projects ?? []),
    g = N(() => p(l)?.verdict ?? `applies`),
    v = N(() => J(i.id)),
    y = m(``),
    T = m(!1),
    O = m(``);
  function ne() {
    M(O, p(l)?.note ?? ``, !0), M(T, !0);
  }
  function re() {
    let e = p(y).trim();
    if (!e) return;
    let t = [...(p(l)?.tags ?? []), e];
    M(y, ``), me(i.id, t);
  }
  function ie(e) {
    e.key === `Enter` && (e.preventDefault(), re());
  }
  function ae(e) {
    me(
      i.id,
      (p(l)?.tags ?? []).filter((t) => t !== e),
    );
  }
  function oe() {
    q(i.id, p(O)), M(T, !1);
  }
  let se = N(
    () =>
      o().length > 0 &&
      p(f).length === o().length &&
      o().every((e) => p(f).some((t) => t.toLowerCase() === e.toLowerCase())),
  );
  var I = Q();
  let ce;
  var L = _(I),
    R = D(_(L), 2),
    z = _(R);
  b(
    z,
    17,
    () => i.projects,
    e,
    (e, t) => {
      let n = N(() => p(f).some((e) => e.toLowerCase() === p(t).toLowerCase())),
        s = N(() => o().some((e) => e.toLowerCase() === p(t).toLowerCase()));
      var c = ge();
      let l;
      var u = _(c, !0),
        m = D(u),
        h = (e) => {
          var t = he();
          r(e, t);
        };
      a(m, (e) => {
        p(s) && e(h);
      }),
        x(c),
        C(() => {
          (l = P(c, 1, `pick svelte-11a69os`, null, l, { on: p(n), suggested: p(s) && !p(n) })),
            S(c, `aria-pressed`, p(n)),
            S(c, `title`, p(s) ? `The pipeline mapped this here` : void 0),
            F(u, p(t));
        }),
        d(`click`, c, () => K(i.id, p(t))),
        r(e, c);
    },
  );
  var B = D(z, 2);
  let V;
  x(R), x(L);
  var H = D(L, 2),
    le = (t) => {
      var n = Z(),
        i = A(n),
        o = D(_(i), 2),
        s = _(o);
      b(
        s,
        17,
        () => p(l)?.tags ?? [],
        e,
        (e, t) => {
          var n = _e(),
            i = w(n);
          C(() => F(i, `${p(t) ?? ``} ×`)), d(`click`, n, () => ae(p(t))), r(e, n);
        },
      );
      var c = D(s, 2);
      te(c), x(o), x(i);
      var f = D(i, 2),
        m = D(_(f), 2),
        g = (e) => {
          var t = Y(),
            n = _(t);
          ee(n), j(n, !0);
          var i = D(n, 2);
          x(t),
            h(
              n,
              () => p(O),
              (e) => M(O, e),
            ),
            d(`click`, i, oe),
            r(e, t);
        },
        v = (e) => {
          var t = X(),
            n = w(t, !0);
          C((e) => F(n, e), [() => (p(l)?.note ? p(l).note.slice(0, 80) : `add note`)]), d(`click`, t, ne), r(e, t);
        };
      a(m, (e) => {
        p(T) ? e(g) : e(v, -1);
      }),
        x(f),
        d(`keydown`, c, ie),
        u(`blur`, c, re),
        h(
          c,
          () => p(y),
          (e) => M(y, e),
        ),
        r(t, n);
    };
  a(H, (e) => {
    s() || e(le);
  });
  var W = D(H, 2),
    ue = (e) => {
      var t = ve(),
        n = _(t),
        i = (e) => {
          var t = E(`Marked as applying nowhere`);
          r(e, t);
        },
        o = (e) => {
          var t = E(`Confirms the pipeline`);
          r(e, t);
        },
        s = (e) => {
          var t = E();
          C((e) => F(t, `Corrected → ${e ?? ``}`), [() => p(f).join(`, `)]), r(e, t);
        },
        c = (e) => {
          var t = E(`Reviewed`);
          r(e, t);
        };
      a(n, (e) => {
        p(g) === `none` ? e(i) : p(se) ? e(o, 1) : p(f).length ? e(s, 2) : e(c, -1);
      }),
        x(t),
        r(e, t);
    };
  a(W, (e) => {
    p(v) && e(ue);
  }),
    x(I),
    C(() => {
      (ce = P(I, 1, `label-panel svelte-11a69os`, null, ce, { compact: s(), reviewed: p(v) })),
        (V = P(B, 1, `pick none svelte-11a69os`, null, V, { on: p(g) === `none` })),
        S(B, `aria-pressed`, p(g) === `none`);
    }),
    d(`click`, B, () => pe(i.id, p(g) === `none` ? `applies` : `none`)),
    r(t, I),
    c();
}
i([`click`, `keydown`]);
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
function ke(t, i) {
  n(i, !0),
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
      C(() => F(n, `${p(h) ?? ``} — the dashboard server must be running for labelling to save.`)), r(e, t);
    };
  a(ge, (e) => {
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
  x(X);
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
        i = w(n, !0),
        a = {};
      C(() => {
        F(i, p(t)), a !== (a = p(t)) && (n.value = (n.__value = a) ?? ``);
      }),
        r(e, n);
    },
  ),
    x($),
    ne($),
    x(Me);
  var Fe = D(Me, 2),
    Ie = _(Fe);
  te(Ie), o(), x(Fe);
  var Le = D(Fe, 2),
    Re = w(Le);
  x(Y);
  var ze = D(Y, 2),
    Be = (e) => {
      var t = Se(),
        n = _(t),
        i = w(n, !0),
        a = D(n);
      x(t),
        C(() => {
          F(i, p(H)), F(a, ` of ${p(V).length ?? ``} in scope reviewed · ${p(pe) ?? ``} labelled overall`);
        }),
        r(e, t);
    };
  a(ze, (e) => {
    p(u) && e(Be);
  });
  var Ve = D(ze, 2),
    He = (e) => {
      L(e, {});
    },
    Ue = (e) => {
      var t = Ce();
      r(e, t);
    },
    We = (e) => {
      var t = De(),
        n = A(t);
      b(
        n,
        21,
        () => p(G),
        (e) => e.id,
        (e, t) => {
          var n = Te(),
            i = _(n),
            o = _(i),
            s = w(o, !0),
            c = D(o, 2),
            l = _(c, !0),
            u = D(l),
            d = (e) => {
              var n = we(),
                i = D(A(n), 1, !0);
              C(() => F(i, p(t).actionability)), r(e, n);
            };
          a(u, (e) => {
            p(t).actionability && e(d);
          });
          var f = D(u, 2),
            m = (e) => {
              var n = we(),
                i = D(A(n));
              C((e) => F(i, `pipeline says ${e ?? ``}`), [() => p(t).appliesTo.join(`, `)]), r(e, n);
            };
          a(f, (e) => {
            (p(t).appliesTo ?? []).length && e(m);
          }),
            x(c),
            x(i);
          var h = D(i, 2);
          {
            let e = N(() => p(t).appliesTo ?? []);
            ye(h, {
              get id() {
                return p(t).id;
              },
              get projects() {
                return p(ee);
              },
              get suggested() {
                return p(e);
              },
            });
          }
          x(n),
            C(
              (e) => {
                S(o, `href`, e), F(s, p(t).title), F(l, p(t).category);
              },
              [() => `/video/` + encodeURIComponent(p(t).id)],
            ),
            r(e, n);
        },
      ),
        x(n);
      var i = D(n, 2),
        o = (e) => {
          var t = Ee();
          d(`click`, t, () => M(R, p(R) + 25)), r(e, t);
        };
      a(i, (e) => {
        p(G).length >= p(R) && e(o);
      }),
        r(e, t);
    };
  a(Ve, (e) => {
    p(u) ? (p(G).length === 0 ? e(Ue, 1) : e(We, -1)) : e(He);
  }),
    x(q),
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
    r(t, q),
    c();
}
i([`click`]);
export { ke as component };
