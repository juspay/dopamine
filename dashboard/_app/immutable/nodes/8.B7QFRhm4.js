import "../chunks/kArhq8yi.js";
import {
  $ as e,
  A as t,
  B as n,
  D as r,
  E as i,
  F as a,
  G as o,
  I as s,
  J as c,
  L as l,
  N as u,
  R as d,
  S as f,
  U as p,
  W as m,
  Y as h,
  Z as g,
  _,
  at as v,
  b as y,
  ct as b,
  d as x,
  dt as S,
  et as C,
  ft as w,
  h as T,
  i as E,
  it as D,
  j as O,
  k,
  lt as ee,
  m as te,
  nt as A,
  o as j,
  ot as M,
  q as N,
  rt as P,
  s as ne,
  st as F,
  u as re,
  ut as ie,
  v as ae,
} from "../chunks/CEmUP5mX.js";
import { t as oe } from "../chunks/CTsjDlw0.js";
import { a as se, l as I, o as ce, r as L } from "../chunks/C6ajxBjT.js";
import { t as le } from "../chunks/msg6DXri.js";
import { t as ue } from "../chunks/CoKja0Ud.js";
var R = M(D({})),
  z = M(!1),
  B = M(null),
  V = M(0),
  H = null;
function de() {
  return (
    H ||
    ((H = (async () => {
      try {
        let e = await fetch(`/api/labels`);
        if (!e.ok) throw Error(`HTTP ${e.status}`);
        let t = await e.json();
        v(R, t.labels ?? {}, !0);
      } catch (e) {
        v(B, `Labels unavailable: ${e instanceof Error ? e.message : String(e)}`);
      } finally {
        v(z, !0);
      }
    })()),
    H)
  );
}
function fe(e) {
  return n(R)[e];
}
function pe() {
  return n(R);
}
function me() {
  return n(z);
}
function he() {
  return n(B);
}
var U = { projects: [], tags: [], verdict: `applies`, note: ``, updatedAt: `` };
async function W(e, t) {
  let r = n(R)[e],
    i = { ...(r ?? U), ...t, updatedAt: new Date().toISOString() };
  v(R, { ...n(R), [e]: i }, !0), F(V), v(B, null);
  try {
    let r = await fetch(`/api/labels/${encodeURIComponent(e)}`, {
      method: `PUT`,
      headers: { "Content-Type": `application/json` },
      body: JSON.stringify(t),
    });
    if (!r.ok) throw Error(`HTTP ${r.status}`);
    let { label: i } = await r.json();
    if (i) v(R, { ...n(R), [e]: i }, !0);
    else {
      let { [e]: t, ...r } = n(R);
      v(R, r, !0);
    }
  } catch (t) {
    if (r) v(R, { ...n(R), [e]: r }, !0);
    else {
      let { [e]: t, ...r } = n(R);
      v(R, r, !0);
    }
    v(B, `Save failed: ${t instanceof Error ? t.message : String(t)}`);
  } finally {
    F(V, -1);
  }
}
function G(e, t) {
  let r = n(R)[e]?.projects ?? [],
    i = r.includes(t) ? r.filter((e) => e !== t) : [...r, t];
  return W(e, { projects: i, ...(i.length ? { verdict: `applies` } : {}) });
}
function ge(e, t) {
  return W(e, t === `none` ? { verdict: t, projects: [] } : { verdict: t });
}
function K(e, t) {
  return W(e, { tags: t });
}
function q(e, t) {
  return W(e, { note: t });
}
function J(e) {
  let t = n(R)[e];
  return t ? t.verdict === `none` || t.projects.length > 0 || t.tags.length > 0 || t.note.trim() !== `` : !1;
}
var _e = u(`<span class="dot svelte-11a69os" aria-hidden="true">•</span>`),
  ve = u(`<button type="button"> <!></button>`),
  Y = u(`<button type="button" class="tag svelte-11a69os" title="Remove tag"> </button>`),
  ye = u(
    `<div class="note-edit svelte-11a69os"><textarea rows="2" placeholder="why?" class="svelte-11a69os"></textarea> <button type="button" class="mini svelte-11a69os">Save</button></div>`,
  ),
  be = u(`<button type="button" class="mini ghost svelte-11a69os"> </button>`),
  xe = u(
    `<div class="row svelte-11a69os"><span class="lede svelte-11a69os">Tags</span> <div class="chips svelte-11a69os"><!> <input class="tag-input svelte-11a69os" type="text" placeholder="add tag…"/></div></div> <div class="row svelte-11a69os"><span class="lede svelte-11a69os">Note</span> <!></div>`,
    1,
  ),
  X = u(`<p class="state svelte-11a69os"><!></p>`),
  Z = u(
    `<div><div class="row svelte-11a69os"><span class="lede svelte-11a69os">Applies to</span> <div class="chips svelte-11a69os"><!> <button type="button" title="Confirmed non-match — a positive datum, not a skip">Nothing</button></div></div> <!> <!></div>`,
  );
function Se(s, u) {
  ie(u, !0);
  let f = E(u, `suggested`, 19, () => []),
    p = E(u, `compact`, 3, !1),
    h = b(() => fe(u.id)),
    g = b(() => n(h)?.projects ?? []),
    _ = b(() => n(h)?.verdict ?? `applies`),
    S = b(() => J(u.id)),
    D = M(``),
    j = M(!1),
    N = M(``);
  function ne() {
    v(N, n(h)?.note ?? ``, !0), v(j, !0);
  }
  function F() {
    let e = n(D).trim();
    if (!e) return;
    let t = [...(n(h)?.tags ?? []), e];
    v(D, ``), K(u.id, t);
  }
  function re(e) {
    e.key === `Enter` && (e.preventDefault(), F());
  }
  function ae(e) {
    K(
      u.id,
      (n(h)?.tags ?? []).filter((t) => t !== e),
    );
  }
  function oe() {
    q(u.id, n(N)), v(j, !1);
  }
  let se = b(
    () =>
      f().length > 0 &&
      n(g).length === f().length &&
      f().every((e) => n(g).some((t) => t.toLowerCase() === e.toLowerCase())),
  );
  var I = Z();
  let ce;
  var L = e(I),
    le = P(e(L), 2),
    ue = e(le);
  i(
    ue,
    17,
    () => u.projects,
    r,
    (r, i) => {
      let a = b(() => n(g).some((e) => e.toLowerCase() === n(i).toLowerCase())),
        o = b(() => f().some((e) => e.toLowerCase() === n(i).toLowerCase()));
      var s = ve();
      let d;
      var p = e(s, !0),
        m = P(p),
        h = (e) => {
          var t = _e();
          O(e, t);
        };
      k(m, (e) => {
        n(o) && e(h);
      }),
        w(s),
        c(() => {
          (d = y(s, 1, `pick svelte-11a69os`, null, d, { on: n(a), suggested: n(o) && !n(a) })),
            T(s, `aria-pressed`, n(a)),
            T(s, `title`, n(o) ? `The pipeline mapped this here` : void 0),
            t(p, n(i));
        }),
        l(`click`, s, () => G(u.id, n(i))),
        O(r, s);
    },
  );
  var R = P(ue, 2);
  let z;
  w(le), w(L);
  var B = P(L, 2),
    V = (a) => {
      var s = xe(),
        u = C(s),
        f = P(e(u), 2),
        p = e(f);
      i(
        p,
        17,
        () => n(h)?.tags ?? [],
        r,
        (e, r) => {
          var i = Y(),
            a = A(i);
          c(() => t(a, `${n(r) ?? ``} ×`)), l(`click`, i, () => ae(n(r))), O(e, i);
        },
      );
      var g = P(p, 2);
      te(g), w(f), w(u);
      var _ = P(u, 2),
        y = P(e(_), 2),
        b = (t) => {
          var r = ye(),
            i = e(r);
          o(i), m(i, !0);
          var a = P(i, 2);
          w(r),
            x(
              i,
              () => n(N),
              (e) => v(N, e),
            ),
            l(`click`, a, oe),
            O(t, r);
        },
        S = (e) => {
          var r = be(),
            i = A(r, !0);
          c((e) => t(i, e), [() => (n(h)?.note ? n(h).note.slice(0, 80) : `add note`)]), l(`click`, r, ne), O(e, r);
        };
      k(y, (e) => {
        n(j) ? e(b) : e(S, -1);
      }),
        w(_),
        l(`keydown`, g, re),
        d(`blur`, g, F),
        x(
          g,
          () => n(D),
          (e) => v(D, e),
        ),
        O(a, s);
    };
  k(B, (e) => {
    p() || e(V);
  });
  var H = P(B, 2),
    de = (r) => {
      var i = X(),
        o = e(i),
        s = (e) => {
          var t = a(`Marked as applying nowhere`);
          O(e, t);
        },
        l = (e) => {
          var t = a(`Confirms the pipeline`);
          O(e, t);
        },
        u = (e) => {
          var r = a();
          c((e) => t(r, `Corrected → ${e ?? ``}`), [() => n(g).join(`, `)]), O(e, r);
        },
        d = (e) => {
          var t = a(`Reviewed`);
          O(e, t);
        };
      k(o, (e) => {
        n(_) === `none` ? e(s) : n(se) ? e(l, 1) : n(g).length ? e(u, 2) : e(d, -1);
      }),
        w(i),
        O(r, i);
    };
  k(H, (e) => {
    n(S) && e(de);
  }),
    w(I),
    c(() => {
      (ce = y(I, 1, `label-panel svelte-11a69os`, null, ce, { compact: p(), reviewed: n(S) })),
        (z = y(R, 1, `pick none svelte-11a69os`, null, z, { on: n(_) === `none` })),
        T(R, `aria-pressed`, n(_) === `none`);
    }),
    l(`click`, R, () => ge(u.id, n(_) === `none` ? `applies` : `none`)),
    O(s, I),
    ee();
}
s([`click`, `keydown`]);
var Ce = u(`<p class="err svelte-1mr7uv1"> </p>`),
  we = u(`<option> </option>`),
  Te = u(`<p class="progress svelte-1mr7uv1"><strong> </strong> </p>`),
  Ee = u(`<p class="done svelte-1mr7uv1">Nothing left in this scope. Widen the scope or untick “hide reviewed”.</p>`),
  De = u(`<span class="sep svelte-1mr7uv1">·</span> `, 1),
  Oe = u(
    `<li class="row svelte-1mr7uv1"><div class="meta svelte-1mr7uv1"><a class="title svelte-1mr7uv1"> </a> <span class="sub2 svelte-1mr7uv1"> <!> <!></span></div> <!></li>`,
  ),
  ke = u(`<button class="more svelte-1mr7uv1">Show more</button>`),
  Ae = u(`<ul class="rows svelte-1mr7uv1"></ul> <!>`, 1),
  je =
    u(`<div class="review svelte-1mr7uv1"><!> <header class="head svelte-1mr7uv1"><h1 class="svelte-1mr7uv1">Review</h1> <p class="sub svelte-1mr7uv1">Mark where each learning actually applies. Your verdicts are the only ground truth in the system —
      everything else is the pipeline grading its own work.</p></header> <!> <div class="controls svelte-1mr7uv1"><div class="group svelte-1mr7uv1"><span class="lbl svelte-1mr7uv1">Scope</span> <button>Mapped</button> <button>Actionable</button> <button>All</button></div> <div class="group svelte-1mr7uv1"><span class="lbl svelte-1mr7uv1">Project</span> <select class="svelte-1mr7uv1"><option>any</option><!></select></div> <label class="chk svelte-1mr7uv1"><input type="checkbox"/> hide reviewed</label> <button class="seg svelte-1mr7uv1"> </button></div> <!> <!></div>`);
function Q(a, o) {
  ie(o, !0);
  let s = () => ne(oe, `$page`, u),
    [u, d] = j();
  h(() => {
    I(), de();
  });
  let m = b(se),
    x = b(() => ce() && me()),
    E = b(he),
    F = b(() => (L()?.projects ?? []).map((e) => e.name)),
    R = M(`mapped`),
    z = M(!0),
    B = M(``),
    V = M(25),
    H = !1;
  h(() => {
    let e = s().url.searchParams.get(`project`) ?? ``;
    !H && e && (v(B, e, !0), (H = !0));
  });
  let fe = new Set([`apply-now`, `evaluate-later`]),
    U = b(() => {
      let e = n(m);
      return (
        n(R) === `mapped`
          ? (e = e.filter((e) => (e.appliesTo ?? []).length > 0))
          : n(R) === `actionable` && (e = e.filter((e) => fe.has(e.actionability))),
        n(B) && (e = e.filter((e) => (e.appliesTo ?? []).some((e) => e.toLowerCase() === n(B).toLowerCase()))),
        [...e].sort((e, t) => (t.quality ?? 0) - (e.quality ?? 0))
      );
    }),
    W = b(() => (pe(), n(U).filter((e) => J(e.id)).length)),
    G = M(D([]));
  function ge() {
    let e = n(z) ? n(U).filter((e) => !J(e.id)) : n(U);
    v(G, e.slice(0, n(V)), !0);
  }
  h(() => {
    n(R), n(B), n(z), n(V), n(x), p(ge);
  });
  let K = b(() => n(G)),
    q = b(() => (pe(), n(G).filter((e) => J(e.id)).length)),
    _e = b(() => Object.keys(pe()).length),
    ve = [{ label: `Home`, href: `/` }, { label: `→ Review` }];
  var Y = je();
  f(`1mr7uv1`, (e) => {
    N(() => {
      g.title = `Review — Dopamine`;
    });
  });
  var ye = e(Y);
  le(ye, {
    get items() {
      return ve;
    },
  });
  var be = P(ye, 4),
    xe = (e) => {
      var r = Ce(),
        i = A(r);
      c(() => t(i, `${n(E) ?? ``} — the dashboard server must be running for labelling to save.`)), O(e, r);
    };
  k(be, (e) => {
    n(E) && e(xe);
  });
  var X = P(be, 2),
    Z = e(X),
    Q = P(e(Z), 2);
  let Me;
  var Ne = P(Q, 2);
  let Pe;
  var Fe = P(Ne, 2);
  let Ie;
  w(Z);
  var Le = P(Z, 2),
    $ = P(e(Le), 2),
    Re = e($);
  Re.value = Re.__value = ``;
  var ze = P(Re);
  i(
    ze,
    17,
    () => n(F),
    r,
    (e, r) => {
      var i = we(),
        a = A(i, !0),
        o = {};
      c(() => {
        t(a, n(r)), o !== (o = n(r)) && (i.value = (i.__value = o) ?? ``);
      }),
        O(e, i);
    },
  ),
    w($),
    ae($),
    w(Le);
  var Be = P(Le, 2),
    Ve = e(Be);
  te(Ve), S(), w(Be);
  var He = P(Be, 2),
    Ue = A(He);
  w(X);
  var We = P(X, 2),
    Ge = (r) => {
      var i = Te(),
        a = e(i),
        o = A(a, !0),
        s = P(a);
      w(i),
        c(() => {
          t(o, n(W)), t(s, ` of ${n(U).length ?? ``} in scope reviewed · ${n(_e) ?? ``} labelled overall`);
        }),
        O(r, i);
    };
  k(We, (e) => {
    n(x) && e(Ge);
  });
  var Ke = P(We, 2),
    qe = (e) => {
      ue(e, {});
    },
    Je = (e) => {
      var t = Ee();
      O(e, t);
    },
    Ye = (r) => {
      var a = Ae(),
        o = C(a);
      i(
        o,
        21,
        () => n(K),
        (e) => e.id,
        (r, i) => {
          var a = Oe(),
            o = e(a),
            s = e(o),
            l = A(s, !0),
            u = P(s, 2),
            d = e(u, !0),
            f = P(d),
            p = (e) => {
              var r = De(),
                a = P(C(r), 1, !0);
              c(() => t(a, n(i).actionability)), O(e, r);
            };
          k(f, (e) => {
            n(i).actionability && e(p);
          });
          var m = P(f, 2),
            h = (e) => {
              var r = De(),
                a = P(C(r));
              c((e) => t(a, `pipeline says ${e ?? ``}`), [() => n(i).appliesTo.join(`, `)]), O(e, r);
            };
          k(m, (e) => {
            (n(i).appliesTo ?? []).length && e(h);
          }),
            w(u),
            w(o);
          var g = P(o, 2);
          {
            let e = b(() => n(i).appliesTo ?? []);
            Se(g, {
              get id() {
                return n(i).id;
              },
              get projects() {
                return n(F);
              },
              get suggested() {
                return n(e);
              },
            });
          }
          w(a),
            c(
              (e) => {
                T(s, `href`, e), t(l, n(i).title), t(d, n(i).category);
              },
              [() => `/video/` + encodeURIComponent(n(i).id)],
            ),
            O(r, a);
        },
      ),
        w(o);
      var s = P(o, 2),
        u = (e) => {
          var t = ke();
          l(`click`, t, () => v(V, n(V) + 25)), O(e, t);
        };
      k(s, (e) => {
        n(K).length >= n(V) && e(u);
      }),
        O(r, a);
    };
  k(Ke, (e) => {
    n(x) ? (n(K).length === 0 ? e(Je, 1) : e(Ye, -1)) : e(qe);
  }),
    w(Y),
    c(() => {
      (Me = y(Q, 1, `seg svelte-1mr7uv1`, null, Me, { on: n(R) === `mapped` })),
        (Pe = y(Ne, 1, `seg svelte-1mr7uv1`, null, Pe, { on: n(R) === `actionable` })),
        (Ie = y(Fe, 1, `seg svelte-1mr7uv1`, null, Ie, { on: n(R) === `all` })),
        (He.disabled = n(q) === 0),
        t(Ue, `Clear reviewed${n(q) ? ` (${n(q)})` : ``}`);
    }),
    l(`click`, Q, () => v(R, `mapped`)),
    l(`click`, Ne, () => v(R, `actionable`)),
    l(`click`, Fe, () => v(R, `all`)),
    _(
      $,
      () => n(B),
      (e) => v(B, e),
    ),
    re(
      Ve,
      () => n(z),
      (e) => v(z, e),
    ),
    l(`click`, He, ge),
    O(a, Y),
    ee(),
    d();
}
s([`click`]);
export { Q as component };
