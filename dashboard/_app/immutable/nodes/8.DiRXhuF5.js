import {
  A as e,
  At as t,
  Et as n,
  F as r,
  H as i,
  J as a,
  N as o,
  Ot as s,
  Q as c,
  Tt as l,
  U as u,
  W as d,
  X as f,
  Y as p,
  _ as m,
  at as h,
  b as g,
  bt as _,
  c as v,
  et as y,
  h as b,
  it as x,
  k as S,
  m as C,
  mt as w,
  nt as T,
  p as E,
  pt as D,
  rt as O,
  t as k,
  tt as A,
  v as j,
  vt as M,
  w as ee,
  wt as N,
  x as te,
  z as P,
} from "../chunks/BKwz_nvs.js";
import { t as F } from "../chunks/D-hO4Nhs.js";
import { t as I } from "../chunks/DkpxtNth.js";
import { t as ne } from "../chunks/BfrR8zlL.js";
var L = _(x([])),
  R = _(null),
  z = _(!1),
  B = _(!1),
  V = _(null),
  H = _(x({})),
  U = _(x({})),
  W = _(``),
  G = null;
function K(e) {
  return e.replace(/\s+/g, ` `).trim();
}
function q(e) {
  let t = Array.from(K(e)).length;
  return t >= 3 && t <= 500;
}
async function J(e) {
  try {
    let t = await e.json();
    if (typeof t.error == `string` && t.error) return Error(`${t.error} (HTTP ${e.status})`);
  } catch {}
  return Error(`HTTP ${e.status}`);
}
var Y = (e) => (e instanceof Error ? e.message : String(e));
function re() {
  return (
    (G ??= X().finally(() => {
      G = null;
    })),
    G
  );
}
async function X() {
  M(B, !0), M(V, null);
  try {
    let [e, t] = await Promise.all([fetch(`/api/proposals`), fetch(`/api/proposals/progress`)]);
    if (!e.ok) throw await J(e);
    if (!t.ok) throw await J(t);
    let n = await e.json(),
      r = await t.json();
    if (!Array.isArray(n)) throw Error(`unexpected response from /api/proposals`);
    M(L, n, !0),
      M(R, r && Array.isArray(r.repos) ? r : { updatedAt: null, tokensUsedToday: 0, dailyBudget: 0, repos: [] }, !0);
  } catch (e) {
    M(V, `Proposals unavailable: ${Y(e)}`);
  } finally {
    M(z, !0), M(B, !1);
  }
}
var ie = () => h(L),
  ae = () => h(R),
  oe = () => h(z),
  se = () => h(B),
  ce = () => h(V),
  le = (e) => h(H)[e] === !0,
  Z = (e) => h(U)[e] ?? null,
  ue = () => h(W),
  Q = { approve: `Approved`, reject: `Rejected`, defer: `Deferred` };
async function $(e, t, n) {
  if (h(H)[e]) return !1;
  let r = h(L).find((t) => t.id === e);
  if (!r) return !1;
  if (t === `reject` && !q(n ?? ``))
    return (M(U, { ...h(U), [e]: `A reject needs a reason of 3 to 500 characters.` }, !0), !1);
  M(H, { ...h(H), [e]: !0 }, !0);
  let { [e]: i, ...a } = h(U);
  M(U, a, !0);
  try {
    let i = await fetch(`/api/proposals/${encodeURIComponent(e)}/decision`, {
      method: `PUT`,
      headers: { "Content-Type": `application/json` },
      body: JSON.stringify(n === void 0 ? { decision: t } : { decision: t, reason: K(n) }),
    });
    if (!i.ok) throw await J(i);
    let a = await i.json();
    if (typeof a?.state != `string`) throw Error(`unexpected response from the decision endpoint`);
    return (
      M(
        L,
        h(L).map((t) => (t.id === e ? { ...t, state: a.state } : t)),
        !0,
      ),
      M(W, `${Q[t]}: ${r.title}`),
      !0
    );
  } catch (n) {
    let r = `${Q[t]} not saved: ${Y(n)}`;
    return (M(U, { ...h(U), [e]: r }, !0), M(W, r), !1);
  } finally {
    let { [e]: t, ...n } = h(H);
    M(H, n, !0);
  }
}
async function de(e, t) {
  let n = [];
  for (let r of e) (await $(r, `reject`, t)) || n.push(r);
  let r = e.length - n.length;
  return (
    M(
      W,
      n.length
        ? `Rejected ${r} of ${e.length}; ${n.length} failed, see the marked cards.`
        : `Rejected ${r} proposal${r === 1 ? `` : `s`}.`,
      !0,
    ),
    n
  );
}
function fe(e) {
  let t = new Map();
  for (let n of e) {
    let e = t.get(n.project);
    e ? e.push(n) : t.set(n.project, [n]);
  }
  return [...t.entries()].sort(([e], [t]) => (e < t ? -1 : +(e > t))).map(([e, t]) => ({ project: e, items: t }));
}
var pe = (e) => (Number.isFinite(e.score) ? e.score : -1 / 0);
function me(e) {
  return [...e].sort((e, t) => {
    let n = pe(e),
      r = pe(t);
    return n === r ? 0 : r > n ? 1 : -1;
  });
}
function he(e) {
  return !Number.isFinite(e.answered) || !Number.isFinite(e.total) || e.total <= 0
    ? 0
    : Math.min(100, Math.max(0, Math.round((e.answered / e.total) * 100)));
}
function ge(e, t) {
  return e.filter((e) => (t.state === `all` || e.state === t.state) && (t.project === null || e.project === t.project));
}
function _e(e) {
  let t;
  try {
    t = new URL(e.trim());
  } catch {
    return null;
  }
  return t.protocol === `http:` || t.protocol === `https:` ? t.href : null;
}
var ve = /^\s*[A-Za-z][A-Za-z0-9+.-]*:/;
function ye(e) {
  return e.trim() === `` ? null : ve.test(e) ? _e(e) : `/video/${encodeURIComponent(e)}`;
}
var be = d(`<span class="short svelte-15aucqt"> </span>`),
  xe = d(
    `<div class="drain svelte-15aucqt"><div class="head svelte-15aucqt"><span class="name svelte-15aucqt"> </span> <span class="count svelte-15aucqt"> </span></div> <div class="track svelte-15aucqt" role="progressbar"><div class="fill svelte-15aucqt"></div></div> <div class="foot svelte-15aucqt"><span> </span> <!></div></div>`,
  );
function Se(e, r) {
  n(r, !0);
  let a = N(() => he(r.repo));
  var s = xe(),
    c = y(s),
    u = y(c),
    d = T(u, !0),
    f = O(u, 2),
    p = T(f);
  t(c);
  var m = O(c, 2);
  C(m, `aria-valuemin`, 0), C(m, `aria-valuemax`, 100);
  var _ = T(m),
    v = O(m, 2),
    b = y(v),
    x = T(b),
    S = O(b, 2),
    E = (e) => {
      var t = be(),
        n = T(t);
      w(() => P(n, `${r.repo.shortfall ?? ``} short of this week's minimum`)), i(e, t);
    };
  o(S, (e) => {
    r.repo.shortfall > 0 && e(E);
  }),
    t(v),
    t(s),
    w(() => {
      P(d, r.repo.project),
        P(p, `${r.repo.answered ?? ``} / ${r.repo.total ?? ``} answered · ${h(a) ?? ``}%`),
        C(m, `aria-label`, `${r.repo.project ?? ``} backlog answered`),
        C(m, `aria-valuenow`, h(a)),
        g(_, `width:${h(a) ?? ``}%`),
        P(x, `${r.repo.proposed ?? ``} proposed`);
    }),
    i(e, s),
    l();
}
var Ce = d(`<a class="src svelte-tuw9el" target="_blank" rel="noopener noreferrer"> </a>`),
  we = d(`<span class="src blocked svelte-tuw9el" title="Not a safe link"> </span>`),
  Te = d(`<div class="row sources svelte-tuw9el"><span class="lbl svelte-tuw9el">Sources</span> <!></div>`),
  Ee = d(
    `<li class="svelte-tuw9el"><span class="loc svelte-tuw9el"> </span> <q class="quote svelte-tuw9el"> </q></li>`,
  ),
  De = d(`<ul class="cites svelte-tuw9el" aria-label="Citations"></ul>`),
  Oe = d(`<li class="svelte-tuw9el"> </li>`),
  ke = d(
    `<div class="unverified svelte-tuw9el"><span class="warn-lbl svelte-tuw9el">Unverified claims</span> <ul class="svelte-tuw9el"></ul></div>`,
  ),
  Ae = d(
    `<div class="strip svelte-tuw9el"><div class="row svelte-tuw9el"><span class="tier svelte-tuw9el"> </span> <span class="tier-text svelte-tuw9el"> </span></div> <!> <!> <!></div>`,
  );
function je(r, a) {
  n(a, !0);
  let s = { A: `live, licensed repo with a commit this year`, B: `verified, or a live link`, C: `unverified source` },
    c = N(() => a.learningIds.map((e) => ({ id: e, href: ye(e) })));
  var d = Ae(),
    f = y(d),
    p = y(f),
    m = T(p),
    g = O(p, 2),
    _ = T(g, !0);
  t(f);
  var v = O(f, 2),
    b = (n) => {
      var r = Te(),
        a = O(y(r), 2);
      S(
        a,
        17,
        () => h(c),
        e,
        (e, t) => {
          var n = u(),
            r = A(n),
            a = (e) => {
              var n = Ce(),
                r = T(n, !0);
              w(() => {
                C(n, `href`, h(t).href), P(r, h(t).id);
              }),
                i(e, n);
            },
            s = (e) => {
              var n = we(),
                r = T(n, !0);
              w(() => P(r, h(t).id)), i(e, n);
            };
          o(r, (e) => {
            h(t).href ? e(a) : e(s, -1);
          }),
            i(e, n);
        },
      ),
        t(r),
        i(n, r);
    };
  o(v, (e) => {
    h(c).length && e(b);
  });
  var x = O(v, 2),
    E = (n) => {
      var r = De();
      S(
        r,
        21,
        () => a.citations,
        e,
        (e, n) => {
          var r = Ee(),
            a = y(r),
            o = T(a),
            s = O(a, 2),
            c = T(s, !0);
          t(r),
            w(() => {
              P(o, `${h(n).file ?? ``}:${h(n).line ?? ``}`), P(c, h(n).quote);
            }),
            i(e, r);
        },
      ),
        t(r),
        i(n, r);
    };
  o(x, (e) => {
    a.citations.length && e(E);
  });
  var D = O(x, 2),
    k = (n) => {
      var r = ke(),
        o = O(y(r), 2);
      S(
        o,
        21,
        () => a.unverifiedClaims,
        e,
        (e, t) => {
          var n = Oe(),
            r = T(n, !0);
          w(() => P(r, h(t))), i(e, n);
        },
      ),
        t(o),
        t(r),
        i(n, r);
    };
  o(D, (e) => {
    a.unverifiedClaims.length && e(k);
  }),
    t(d),
    w(() => {
      C(p, `data-tier`, a.tier), P(m, `Tier ${a.tier ?? ``}`), P(_, s[a.tier] ?? `unknown tier`);
    }),
    i(r, d),
    l();
}
var Me = d(`<span class="tag new svelte-10l1slo">new</span>`),
  Ne = d(`<span class="lines svelte-10l1slo"> </span>`),
  Pe = d(`<li class="file svelte-10l1slo"><span class="fname svelte-10l1slo"> </span> <!> <!></li>`),
  Fe = d(`<li class="dir"><span class="dirname svelte-10l1slo"> </span> <ul class="svelte-10l1slo"></ul></li>`),
  Ie = d(`<ul class="map svelte-10l1slo"></ul>`),
  Le = d(`<p class="none svelte-10l1slo">No files named.</p>`);
function Re(e, r) {
  n(r, !0);
  let a = k(r, `newFiles`, 19, () => []),
    c = k(r, `citations`, 19, () => []),
    d = N(() => {
      let e = new Map();
      for (let t of c()) e.set(t.file, [...(e.get(t.file) ?? []), t.line]);
      let t = new Map(),
        n = (n, r) => {
          let i = n.lastIndexOf(`/`),
            a = i < 0 ? `.` : n.slice(0, i),
            o = i < 0 ? n : n.slice(i + 1),
            s = t.get(a) ?? [];
          s.some((e) => e.name === o) ||
            (s.push({ name: o, isNew: r, lines: [...(e.get(n) ?? [])].sort((e, t) => e - t) }), t.set(a, s));
        };
      for (let e of r.files) n(e, !1);
      for (let e of a()) n(e, !0);
      return [...t.entries()].sort(([e], [t]) => (e < t ? -1 : +(e > t)));
    });
  var f = u(),
    p = A(f),
    m = (e) => {
      var n = Ie();
      S(
        n,
        21,
        () => h(d),
        ([e, t]) => e,
        (e, n) => {
          var r = N(() => s(h(n), 2));
          let a = () => h(r)[0],
            c = () => h(r)[1];
          var l = Fe(),
            u = y(l),
            d = T(u),
            f = O(u, 2);
          S(
            f,
            21,
            c,
            (e) => e.name,
            (e, n) => {
              var r = Pe(),
                a = y(r),
                s = T(a, !0),
                c = O(a, 2),
                l = (e) => {
                  var t = Me();
                  i(e, t);
                };
              o(c, (e) => {
                h(n).isNew && e(l);
              });
              var u = O(c, 2),
                d = (e) => {
                  var t = Ne(),
                    r = T(t);
                  w((e) => P(r, `line ${e ?? ``}`), [() => h(n).lines.join(`, `)]), i(e, t);
                };
              o(u, (e) => {
                h(n).lines.length && e(d);
              }),
                t(r),
                w(() => P(s, h(n).name)),
                i(e, r);
            },
          ),
            t(f),
            t(l),
            w(() => P(d, `${a() ?? ``}/`)),
            i(e, l);
        },
      ),
        t(n),
        i(e, n);
    },
    g = (e) => {
      var t = Le();
      i(e, t);
    };
  o(p, (e) => {
    h(d).length ? e(m) : e(g, -1);
  }),
    i(e, f),
    l();
}
var ze = d(`<span></span>`),
  Be = d(
    `<div class="meter svelte-y477f4"><span class="lbl svelte-y477f4">Risk</span> <span class="segs svelte-y477f4" aria-hidden="true"></span> <span class="val svelte-y477f4"> </span> <span class="sep svelte-y477f4" aria-hidden="true">·</span> <span class="lbl svelte-y477f4">Effort</span> <span class="val svelte-y477f4"> </span></div>`,
  );
function Ve(n, r) {
  let a = { low: 1, medium: 2, high: 3 },
    o = N(() => a[r.risk] ?? 0),
    s = { S: `small`, M: `medium`, L: `large` };
  var c = Be(),
    l = O(y(c), 2);
  S(
    l,
    20,
    () => [1, 2, 3],
    e,
    (e, t) => {
      var n = ze();
      let r;
      w(() => (r = te(n, 1, `seg svelte-y477f4`, null, r, { on: t <= h(o) }))), i(e, n);
    },
  ),
    t(l);
  var u = O(l, 2),
    d = T(u, !0),
    f = O(u, 6),
    p = T(f, !0);
  t(c),
    w(() => {
      C(c, `data-risk`, r.risk), P(d, r.risk), P(p, s[r.effort] ?? r.effort);
    }),
    i(n, c);
}
var He = d(`<p class="err svelte-ri61h8" role="alert"> </p>`),
  Ue = d(
    `<form class="reject svelte-ri61h8"><label class="svelte-ri61h8">Reason for rejecting</label> <input type="text" required="" class="svelte-ri61h8"/> <span class="hint svelte-ri61h8"> </span> <div class="actions svelte-ri61h8"><button type="submit" class="btn danger svelte-ri61h8">Confirm reject</button> <button type="button" class="btn svelte-ri61h8">Cancel</button></div></form>`,
  ),
  We = d(`<span class="saving svelte-ri61h8">Saving…</span>`),
  Ge = d(
    `<div class="actions svelte-ri61h8"><button type="button" class="btn primary svelte-ri61h8">Approve</button> <button type="button" class="btn svelte-ri61h8">Reject…</button> <button type="button" class="btn svelte-ri61h8">Defer</button> <!></div>`,
  ),
  Ke = d(
    `<article class="card svelte-ri61h8"><header class="top svelte-ri61h8"><label class="pick svelte-ri61h8"><input type="checkbox" class="svelte-ri61h8"/> <span class="sr-only svelte-ri61h8"> </span></label> <div class="titles svelte-ri61h8"><h3 class="title svelte-ri61h8"> </h3> <p class="idea svelte-ri61h8"> </p></div> <div class="badges svelte-ri61h8"><span class="state svelte-ri61h8"> </span> <span class="score svelte-ri61h8" title="Score"> </span></div></header> <!> <section class="block svelte-ri61h8"><h4 class="svelte-ri61h8">Files</h4> <!></section> <section class="block svelte-ri61h8"><h4 class="svelte-ri61h8">Evidence</h4> <!></section> <section class="block svelte-ri61h8"><h4 class="svelte-ri61h8">First PR</h4> <p class="first-pr svelte-ri61h8"> </p></section> <!> <!></article>`,
  );
function qe(e, r) {
  n(r, !0);
  let a = k(r, `locked`, 3, !1),
    s = N(() => le(r.proposal.id) || a()),
    c = N(() => Z(r.proposal.id)),
    u = N(() => `p-${r.proposal.id.replace(/[^A-Za-z0-9_-]/g, `_`)}`),
    d = _(!1),
    m = _(``),
    g = N(() => q(h(m)));
  async function x(e) {
    e.preventDefault(), !h(s) && h(g) && (await $(r.proposal.id, `reject`, h(m))) && (M(d, !1), M(m, ``));
  }
  var S = Ke(),
    D = y(S),
    A = y(D),
    j = y(A);
  E(j);
  var ee = O(j, 2),
    te = T(ee);
  t(A);
  var F = O(A, 2),
    I = y(F),
    ne = T(I, !0),
    L = O(I, 2),
    R = T(L, !0);
  t(F);
  var z = O(F, 2),
    B = y(z),
    V = T(B, !0),
    H = O(B, 2),
    U = T(H, !0);
  t(z), t(D);
  var W = O(D, 2);
  Ve(W, {
    get risk() {
      return r.proposal.grounding.risk;
    },
    get effort() {
      return r.proposal.grounding.effort;
    },
  });
  var G = O(W, 2);
  Re(O(y(G), 2), {
    get files() {
      return r.proposal.grounding.files;
    },
    get newFiles() {
      return r.proposal.grounding.newFiles;
    },
    get citations() {
      return r.proposal.grounding.citations;
    },
  }),
    t(G);
  var K = O(G, 2);
  je(O(y(K), 2), {
    get tier() {
      return r.proposal.evidenceTier;
    },
    get learningIds() {
      return r.proposal.learningIds;
    },
    get citations() {
      return r.proposal.grounding.citations;
    },
    get unverifiedClaims() {
      return r.proposal.unverifiedClaims;
    },
  }),
    t(K);
  var J = O(K, 2),
    Y = O(y(J), 2),
    re = T(Y, !0);
  t(J);
  var X = O(J, 2),
    ie = (e) => {
      var t = He(),
        n = T(t, !0);
      w(() => P(n, h(c))), i(e, t);
    };
  o(X, (e) => {
    h(c) && e(ie);
  });
  var ae = O(X, 2),
    oe = (e) => {
      var n = Ue(),
        r = y(n),
        a = O(r, 2);
      E(a);
      var o = O(a, 2),
        c = T(o),
        l = O(o, 2),
        _ = y(l),
        b = O(_, 2);
      t(l),
        t(n),
        w(() => {
          C(r, `for`, `${h(u) ?? ``}-reason`),
            C(a, `id`, `${h(u) ?? ``}-reason`),
            C(a, `maxlength`, 500),
            C(a, `minlength`, 3),
            C(a, `aria-describedby`, `${h(u) ?? ``}-hint`),
            (a.disabled = h(s)),
            C(o, `id`, `${h(u) ?? ``}-hint`),
            P(c, `At least 3 characters.`),
            (_.disabled = h(s) || !h(g)),
            (b.disabled = h(s));
        }),
        f(`submit`, n, x),
        v(
          a,
          () => h(m),
          (e) => M(m, e),
        ),
        p(`click`, b, () => (M(d, !1), M(m, ``))),
        i(e, n);
    },
    se = (e) => {
      var n = Ge(),
        a = y(n),
        c = O(a, 2),
        l = O(c, 2),
        u = O(l, 2),
        f = (e) => {
          var t = We();
          i(e, t);
        },
        m = N(() => le(r.proposal.id));
      o(u, (e) => {
        h(m) && e(f);
      }),
        t(n),
        w(() => {
          (a.disabled = h(s) || r.proposal.state === `approved`),
            (c.disabled = h(s) || r.proposal.state === `rejected`),
            (l.disabled = h(s) || r.proposal.state === `deferred`);
        }),
        p(`click`, a, () => $(r.proposal.id, `approve`)),
        p(`click`, c, () => M(d, !0)),
        p(`click`, l, () => $(r.proposal.id, `defer`)),
        i(e, n);
    };
  o(ae, (e) => {
    h(d) ? e(oe) : e(se, -1);
  }),
    t(S),
    w(
      (e) => {
        C(S, `data-state`, r.proposal.state),
          C(S, `aria-labelledby`, `${h(u) ?? ``}-title`),
          b(j, r.selected),
          (j.disabled = h(s)),
          P(te, `Select for bulk reject: ${r.proposal.title ?? ``}`),
          C(I, `id`, `${h(u) ?? ``}-title`),
          P(ne, r.proposal.title),
          P(R, r.proposal.summary),
          C(B, `data-state`, r.proposal.state),
          P(V, r.proposal.state),
          P(U, e),
          P(re, r.proposal.grounding.firstPr);
      },
      [() => (Number.isFinite(r.proposal.score) ? r.proposal.score.toFixed(2) : `—`)],
    ),
    p(`change`, j, (e) => r.onselect(r.proposal.id, e.currentTarget.checked)),
    i(e, S),
    l();
}
a([`change`, `click`]);
var Je = d(
    `<div class="err svelte-68c2ls" role="alert"><span> </span> <button type="button" class="seg svelte-68c2ls">Retry</button></div>`,
  ),
  Ye = d(`<span class="sep svelte-68c2ls">·</span> `, 1),
  Xe = d(`<p class="note svelte-68c2ls"> </p>`),
  Ze = d(
    `<section class="drain svelte-68c2ls" aria-labelledby="drain-h"><h2 id="drain-h" class="svelte-68c2ls">Backlog drain</h2> <p class="meta svelte-68c2ls"> <!></p> <!> <div class="bars svelte-68c2ls"></div></section>`,
  ),
  Qe = d(`<option> </option>`),
  $e = d(
    `<form class="bulk svelte-68c2ls" aria-label="Bulk reject"><span class="bulk-count svelte-68c2ls"> </span> <label class="bulk-field svelte-68c2ls"><span>Shared reason for rejecting</span> <input type="text" required="" class="svelte-68c2ls"/></label> <div class="bulk-actions svelte-68c2ls"><button type="submit" class="seg danger svelte-68c2ls"> </button> <button type="button" class="seg svelte-68c2ls">Clear selection</button></div></form>`,
  ),
  et = d(`<p class="done svelte-68c2ls">No proposals match these filters.</p>`),
  tt = d(
    `<section class="repo svelte-68c2ls"><h2 class="svelte-68c2ls"> <span class="n svelte-68c2ls"> </span></h2> <div class="cards svelte-68c2ls"></div></section>`,
  ),
  nt = d(
    `<div class="controls svelte-68c2ls"><label class="group svelte-68c2ls"><span class="lbl svelte-68c2ls">State</span> <select class="svelte-68c2ls"><option>all</option><!></select></label> <label class="group svelte-68c2ls"><span class="lbl svelte-68c2ls">Project</span> <select class="svelte-68c2ls"><option>any</option><!></select></label> <span class="count svelte-68c2ls"> </span></div> <!> <!>`,
    1,
  ),
  rt = d(`<!> <!>`, 1),
  it =
    d(`<div class="proposals svelte-68c2ls"><!> <header class="head svelte-68c2ls"><h1 class="svelte-68c2ls">Proposals</h1> <p class="sub svelte-68c2ls">Changes the backlog drain grounded in your repos. Approve the ones worth building, reject the rest with a
      reason, or defer them for 30 days.</p></header> <p class="status svelte-68c2ls" aria-live="polite" role="status"> </p> <!> <!></div>`);
function at(a, s) {
  n(s, !0),
    r(() => {
      re();
    });
  let d = N(ie),
    g = N(ae),
    b = N(oe),
    k = N(ce),
    te = [`drafted`, `approved`, `rejected`, `deferred`, `implementing`, `pr-open`, `merged`, `closed`, `failed`],
    L = _(`all`),
    R = _(``),
    z = N(() => [...new Set(h(d).map((e) => e.project))].sort()),
    B = N(() => ge(me(h(d)), { state: h(L), project: h(R) || null })),
    V = N(() => fe(h(B))),
    H = N(() => (h(g)?.repos ?? []).filter((e) => e.shortfall > 0)),
    U = _(x({})),
    W = N(() =>
      h(B)
        .filter((e) => h(U)[e.id])
        .map((e) => e.id),
    ),
    G = _(``),
    K = _(!1),
    J = N(() => q(h(G)));
  function Y(e, t) {
    if (t) M(U, { ...h(U), [e]: !0 }, !0);
    else {
      let { [e]: t, ...n } = h(U);
      M(U, n, !0);
    }
  }
  async function X(e) {
    if ((e.preventDefault(), !h(K) && h(J) && h(W).length !== 0)) {
      M(K, !0);
      try {
        let e = new Set(await de(h(W), h(G))),
          t = {};
        for (let n of e) t[n] = !0;
        M(U, t, !0), e.size === 0 && M(G, ``);
      } finally {
        M(K, !1);
      }
    }
  }
  let le = [{ label: `Home`, href: `/` }, { label: `→ Proposals` }];
  var Z = it();
  ee(`68c2ls`, (e) => {
    D(() => {
      c.title = `Proposals — Dopamine`;
    });
  });
  var Q = y(Z);
  F(Q, {
    get items() {
      return le;
    },
  });
  var $ = O(Q, 4),
    pe = T($, !0),
    he = O($, 2),
    _e = (e) => {
      var n = Je(),
        r = y(n),
        a = T(r),
        o = O(r, 2);
      t(n),
        w(
          (e) => {
            P(a, `${h(k) ?? ``}. The dashboard server must be running for proposals to load.`), (o.disabled = e);
          },
          [() => se()],
        ),
        p(`click`, o, () => re()),
        i(e, n);
    };
  o(he, (e) => {
    h(k) && e(_e);
  });
  var ve = O(he, 2),
    ye = (e) => {
      ne(e, { label: `Loading proposals…` });
    },
    be = (n) => {
      var r = rt(),
        a = A(r),
        s = (e) => {
          var n = Ze(),
            r = O(y(n), 2),
            a = y(r),
            s = O(a),
            c = (e) => {
              var t = Ye(),
                n = O(A(t));
              w((e) => P(n, `last answer ${e ?? ``}`), [() => new Date(h(g).updatedAt).toLocaleString()]), i(e, t);
            };
          o(s, (e) => {
            h(g).updatedAt && e(c);
          }),
            t(r);
          var l = O(r, 2),
            u = (e) => {
              var t = Xe(),
                n = T(t);
              w(
                (e) =>
                  P(
                    n,
                    `Below this week's minimum in ${h(H).length ?? ``} repo${h(H).length === 1 ? `` : `s`}: ${e ?? ``}. The drain had too few grounded ideas worth proposing there.`,
                  ),
                [
                  () =>
                    h(H)
                      .map((e) => `${e.project} (${e.shortfall} short)`)
                      .join(`, `),
                ],
              ),
                i(e, t);
            };
          o(l, (e) => {
            h(H).length && e(u);
          });
          var d = O(l, 2);
          S(
            d,
            21,
            () => h(g).repos,
            (e) => e.project,
            (e, t) => {
              Se(e, {
                get repo() {
                  return h(t);
                },
              });
            },
          ),
            t(d),
            t(n),
            w(
              (e, t) => P(a, `${e ?? ``} of ${t ?? ``} tokens used today`),
              [() => h(g).tokensUsedToday.toLocaleString(), () => h(g).dailyBudget.toLocaleString()],
            ),
            i(e, n);
        };
      o(a, (e) => {
        h(g) && h(g).repos.length && e(s);
      });
      var c = O(a, 2),
        l = (e) => {
          I(e, {
            message:
              "No proposals yet: they appear after `npm run proposals:drain` grounds mapped learnings in your enrolled repos.",
          });
        },
        _ = (n) => {
          var r = nt(),
            a = A(r),
            s = y(a),
            c = O(y(s), 2),
            l = y(c);
          l.value = l.__value = `all`;
          var g = O(l);
          S(
            g,
            17,
            () => te,
            e,
            (e, t) => {
              var n = Qe(),
                r = T(n, !0),
                a = {};
              w(() => {
                P(r, h(t)), a !== (a = h(t)) && (n.value = (n.__value = a) ?? ``);
              }),
                i(e, n);
            },
          ),
            t(c),
            j(c),
            t(s);
          var _ = O(s, 2),
            b = O(y(_), 2),
            x = y(b);
          x.value = x.__value = ``;
          var D = O(x);
          S(
            D,
            17,
            () => h(z),
            e,
            (e, t) => {
              var n = Qe(),
                r = T(n, !0),
                a = {};
              w(() => {
                P(r, h(t)), a !== (a = h(t)) && (n.value = (n.__value = a) ?? ``);
              }),
                i(e, n);
            },
          ),
            t(b),
            j(b),
            t(_);
          var k = O(_, 2),
            ee = T(k);
          t(a);
          var F = O(a, 2),
            I = (e) => {
              var n = $e(),
                r = y(n),
                a = T(r),
                o = O(r, 2),
                s = O(y(o), 2);
              E(s), t(o);
              var c = O(o, 2),
                l = y(c),
                u = T(l, !0),
                d = O(l, 2);
              t(c),
                t(n),
                w(() => {
                  P(a, `${h(W).length ?? ``} selected`),
                    C(s, `maxlength`, 500),
                    C(s, `minlength`, 3),
                    (s.disabled = h(K)),
                    C(s, `placeholder`, `At least 3 characters`),
                    (l.disabled = h(K) || !h(J)),
                    P(u, h(K) ? `Rejecting…` : `Reject ${h(W).length}`),
                    (d.disabled = h(K));
                }),
                f(`submit`, n, X),
                v(
                  s,
                  () => h(G),
                  (e) => M(G, e),
                ),
                p(`click`, d, () => M(U, {}, !0)),
                i(e, n);
            };
          o(F, (e) => {
            h(W).length && e(I);
          });
          var ne = O(F, 2),
            H = (e) => {
              var t = et();
              i(e, t);
            },
            q = (e) => {
              var n = u(),
                r = A(n);
              S(
                r,
                19,
                () => h(V),
                (e) => e.project,
                (e, n, r) => {
                  var a = tt(),
                    o = y(a),
                    s = y(o),
                    c = O(s),
                    l = T(c, !0);
                  t(o);
                  var u = O(o, 2);
                  S(
                    u,
                    21,
                    () => h(n).items,
                    (e) => e.id,
                    (e, t) => {
                      {
                        let n = N(() => h(U)[h(t).id] === !0);
                        qe(e, {
                          get proposal() {
                            return h(t);
                          },
                          get selected() {
                            return h(n);
                          },
                          get locked() {
                            return h(K);
                          },
                          onselect: Y,
                        });
                      }
                    },
                  ),
                    t(u),
                    t(a),
                    w(() => {
                      C(a, `aria-labelledby`, `repo-${h(r) ?? ``}`),
                        C(o, `id`, `repo-${h(r) ?? ``}`),
                        P(s, `${h(n).project ?? ``} `),
                        P(l, h(n).items.length);
                    }),
                    i(e, a);
                },
              ),
                i(e, n);
            };
          o(ne, (e) => {
            h(V).length === 0 ? e(H) : e(q, -1);
          }),
            w(() => P(ee, `${h(B).length ?? ``} of ${h(d).length ?? ``} shown`)),
            m(
              c,
              () => h(L),
              (e) => M(L, e),
            ),
            m(
              b,
              () => h(R),
              (e) => M(R, e),
            ),
            i(n, r);
        };
      o(c, (e) => {
        h(d).length === 0 ? e(l) : e(_, -1);
      }),
        i(n, r);
    };
  o(ve, (e) => {
    h(b) ? h(k) || e(be, 1) : e(ye);
  }),
    t(Z),
    w((e) => P(pe, e), [() => ue()]),
    i(a, Z),
    l();
}
a([`click`]);
export { at as component };
