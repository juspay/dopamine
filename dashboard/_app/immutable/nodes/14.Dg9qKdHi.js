import {
  A as e,
  At as t,
  Et as n,
  H as r,
  J as i,
  N as a,
  Tt as o,
  W as s,
  Y as c,
  at as l,
  b as u,
  bt as d,
  et as f,
  ht as p,
  it as m,
  k as h,
  m as g,
  mt as _,
  nt as v,
  rt as y,
  vt as b,
  wt as x,
  x as S,
  z as C,
} from "../chunks/BKwz_nvs.js";
import "../chunks/rK8GScyv.js";
import { t as ee } from "../chunks/DRB6VaTA.js";
import { t as w } from "../chunks/B7cbjud-.js";
import { a as te, l as ne, o as re, r as ie } from "../chunks/Cp8cBDAh.js";
import { m as T, o as ae, s as oe } from "../chunks/DaeDngYe.js";
import { t as se } from "../chunks/DcsRuWEA.js";
import { t as ce } from "../chunks/BfrR8zlL.js";
import { t as le } from "../chunks/DpFiT07t.js";
import { t as ue } from "../chunks/BZfgowTY.js";
var de = s(`<span class="count-badge svelte-yxunt"> </span>`),
  fe = s(`<button class="clear-btn svelte-yxunt" type="button">Clear filters</button>`),
  pe = s(`<div class="select-wrap svelte-yxunt"><!></div>`),
  me = s(`<button type="button"> </button>`),
  he = s(`<button type="button"> <span class="cat-chip-count svelte-yxunt"> </span></button>`),
  ge = s(`<div class="cat-chips svelte-yxunt" role="group" aria-label="Filter by category"></div>`),
  _e = s(`<div class="cat-chips svelte-yxunt" role="group" aria-label="Filter by project"></div>`),
  ve = s(`<span class="verif-dot svelte-yxunt" aria-hidden="true"></span>`),
  ye = s(`<button type="button"><!> </button>`),
  be = s(
    `<div class="library-page svelte-yxunt"><div class="page-header svelte-yxunt"><div class="header-left svelte-yxunt"><h1 class="page-title svelte-yxunt">Library</h1> <!></div> <!></div> <div class="controls svelte-yxunt"><div class="search-wrap svelte-yxunt"><!></div> <!> <div class="select-wrap svelte-yxunt"><!></div> <!></div> <!> <!> <div class="verif-pills svelte-yxunt" role="group" aria-label="Filter by verification"></div> <div class="verif-pills svelte-yxunt" role="group" aria-label="Filter by actionability"></div> <div class="results svelte-yxunt"><!></div></div>`,
  );
function E(i, s) {
  n(s, !0),
    p(() => {
      ne();
    });
  let E = x(te),
    D = x(re),
    O = x(ie),
    k = x(() => w.url.searchParams),
    A = d(``),
    j = d(m([])),
    M = d(m([])),
    N = d(`all`),
    P = d(`all`),
    F = d(`all`),
    I = d(`date-desc`),
    L = d(!1);
  p(() => {
    b(A, l(k).get(`q`) ?? ``, !0),
      b(N, l(k).get(`verif`) ?? `all`, !0),
      b(P, l(k).get(`act`) ?? `all`, !0),
      b(F, l(k).get(`account`) ?? `all`, !0),
      b(I, l(k).get(`sort`) ?? `date-desc`, !0),
      b(L, l(k).get(`thin`) === `1`);
    let e = l(k).get(`cat`);
    b(j, e ? e.split(`,`).filter(Boolean) : [], !0);
    let t = l(k).get(`project`);
    b(M, t ? t.split(`,`).filter(Boolean) : [], !0);
  });
  function R() {
    let e = new URL(w.url.href);
    l(A).trim() ? e.searchParams.set(`q`, l(A).trim()) : e.searchParams.delete(`q`),
      l(j).length ? e.searchParams.set(`cat`, l(j).join(`,`)) : e.searchParams.delete(`cat`),
      l(M).length ? e.searchParams.set(`project`, l(M).join(`,`)) : e.searchParams.delete(`project`),
      l(N) === `all` ? e.searchParams.delete(`verif`) : e.searchParams.set(`verif`, l(N)),
      l(P) === `all` ? e.searchParams.delete(`act`) : e.searchParams.set(`act`, l(P)),
      l(F) === `all` ? e.searchParams.delete(`account`) : e.searchParams.set(`account`, l(F)),
      l(I) === `date-desc` ? e.searchParams.delete(`sort`) : e.searchParams.set(`sort`, l(I)),
      l(L) ? e.searchParams.set(`thin`, `1`) : e.searchParams.delete(`thin`),
      ee(e.toString(), { replace: !0, reset: !1 });
  }
  let z = x(() => (l(O) ? l(O).categories.map((e) => e.name) : [...new Set(l(E).map((e) => e.category))].sort())),
    B = x(() => l(O)?.projects?.map((e) => e.name) ?? []),
    xe = [
      { value: `all`, label: `All` },
      { value: `verified_useful`, label: `Verified` },
      { value: `partially_verified`, label: `Partial` },
      { value: `not_verified`, label: `Unverified` },
      { value: `outdated`, label: `Outdated` },
      { value: `unknown`, label: `Not analysed` },
    ],
    Se = [
      { value: `all`, label: `All` },
      { value: `apply-now`, label: `Apply now` },
      { value: `evaluate-later`, label: `Evaluate later` },
      { value: `reference-only`, label: `Reference` },
      { value: `skip`, label: `Saved` },
      { value: `untriaged`, label: `Not triaged` },
    ],
    V = (e) =>
      ({
        "apply-now": `#12924a`,
        "evaluate-later": `#0b8ea3`,
        "reference-only": `#a06a2c`,
        skip: `#7d8896`,
        untriaged: `#9aa0a6`,
      })[e] ?? `#7d8896`,
    H = x(() => [
      { id: `all`, label: `All accounts` },
      ...[...new Set(l(E).flatMap((e) => e.labels ?? []))].sort().map((e) => ({ id: e, label: e })),
    ]),
    Ce = x(() => l(H).length > 2),
    we = [
      { id: `best`, label: `Best first` },
      { id: `date-desc`, label: `Newest first` },
      { id: `date-asc`, label: `Oldest first` },
      { id: `dur-desc`, label: `Longest first` },
      { id: `likes-desc`, label: `Most liked` },
      { id: `cat-asc`, label: `Category A–Z` },
    ],
    U = { featured: 0, standard: 1, thin: 2 };
  function Te(e) {
    let t = l(A).trim().toLowerCase();
    return !(
      (t &&
        ![e.title, e.username, e.fullName, e.category, e.subcategory, ...e.tags].join(` `).toLowerCase().includes(t)) ||
      (l(M).length && !l(M).some((t) => (e.appliesTo ?? []).includes(t))) ||
      (l(N) !== `all` && e.verification !== l(N)) ||
      (l(P) !== `all` && e.actionability !== l(P)) ||
      (l(F) !== `all` && !(e.labels ?? []).includes(l(F)))
    );
  }
  let Ee = x(() => {
    let e = new Map();
    for (let t of l(E)) (l(L) || t.tier !== `thin`) && Te(t) && e.set(t.category, (e.get(t.category) ?? 0) + 1);
    return e;
  });
  function De(e) {
    return l(j).length && !l(j).includes(e.category) ? !1 : Te(e);
  }
  let Oe = x(() => () => {
    let e = l(E).filter((e) => De(e) && (l(L) || e.tier !== `thin`));
    switch (l(I)) {
      case `best`:
        e = [...e].sort((e, t) => U[e.tier] - U[t.tier] || t.quality - e.quality || t.date.localeCompare(e.date));
        break;
      case `date-asc`:
        e = [...e].sort((e, t) => e.date.localeCompare(t.date));
        break;
      case `date-desc`:
        e = [...e].sort((e, t) => t.date.localeCompare(e.date));
        break;
      case `dur-desc`:
        e = [...e].sort((e, t) => t.durationSec - e.durationSec);
        break;
      case `likes-desc`:
        e = [...e].sort((e, t) => t.likes - e.likes);
        break;
      case `cat-asc`:
        e = [...e].sort((e, t) => e.category.localeCompare(t.category));
    }
    return e;
  });
  function ke(e) {
    b(j, l(j).includes(e) ? l(j).filter((t) => t !== e) : [...l(j), e], !0), R();
  }
  function Ae(e) {
    b(M, l(M).includes(e) ? l(M).filter((t) => t !== e) : [...l(M), e], !0), R();
  }
  function je() {
    b(A, ``), b(j, [], !0), b(M, [], !0), b(N, `all`), b(P, `all`), b(F, `all`), b(I, `date-desc`), b(L, !1), R();
  }
  function Me() {
    b(L, !l(L)), R();
  }
  let Ne = x(() => (l(L) ? 0 : l(E).filter((e) => e.tier === `thin` && De(e)).length));
  function Pe(e) {
    let t = e[0];
    t && t !== l(I) && (b(I, t, !0), R());
  }
  function Fe(e) {
    let t = e[0];
    t && t !== l(F) && (b(F, t, !0), R());
  }
  let Ie = x(
    () =>
      l(A).trim() !== `` ||
      l(j).length > 0 ||
      l(M).length > 0 ||
      l(N) !== `all` ||
      l(P) !== `all` ||
      l(F) !== `all` ||
      l(I) !== `date-desc` ||
      l(L),
  );
  var W = be(),
    G = f(W),
    K = f(G),
    Le = y(f(K), 2),
    Re = (e) => {
      var t = de(),
        n = v(t, !0);
      _((e) => C(n, e), [() => l(Oe)().length.toLocaleString()]), r(e, t);
    };
  a(Le, (e) => {
    l(D) && e(Re);
  }),
    t(K);
  var ze = y(K, 2),
    Be = (e) => {
      var t = fe();
      c(`click`, t, je), r(e, t);
    };
  a(ze, (e) => {
    l(Ie) && e(Be);
  }),
    t(G);
  var q = y(G, 2),
    J = f(q),
    Ve = f(J);
  le(Ve, {
    get value() {
      return l(A);
    },
    placeholder: `Search titles, creators, tags…`,
    addFocusColor: !0,
    autoComplete: `off`,
    oninput: (e) => {
      b(A, e, !0), R();
    },
    classes: `videos-search-input`,
  }),
    t(J);
  var He = y(J, 2),
    Ue = (e) => {
      var n = pe(),
        i = f(n);
      {
        let e = x(() => [l(F)]);
        ue(i, {
          get items() {
            return l(H);
          },
          get value() {
            return l(e);
          },
          onchange: Fe,
          classes: `videos-account-select`,
        });
      }
      t(n), r(e, n);
    };
  a(He, (e) => {
    l(Ce) && e(Ue);
  });
  var Y = y(He, 2),
    We = f(Y);
  {
    let e = x(() => [l(I)]);
    ue(We, {
      get items() {
        return we;
      },
      get value() {
        return l(e);
      },
      onchange: Pe,
      classes: `videos-sort-select`,
    });
  }
  t(Y);
  var Ge = y(Y, 2),
    Ke = (e) => {
      var t = me();
      let n;
      var i = v(t, !0);
      _(() => {
        (n = S(t, 1, `thin-toggle svelte-yxunt`, null, n, { active: l(L) })),
          g(t, `aria-pressed`, l(L)),
          C(i, l(L) ? `Hide low-quality` : `Show ${l(Ne)} low-quality`);
      }),
        c(`click`, t, Me),
        r(e, t);
    };
  a(Ge, (e) => {
    (l(L) || l(Ne) > 0) && e(Ke);
  }),
    t(q);
  var qe = y(q, 2),
    Je = (n) => {
      var i = ge();
      h(
        i,
        21,
        () => l(z),
        e,
        (e, n) => {
          let i = x(() => l(j).includes(l(n))),
            a = x(() => l(Ee).get(l(n)));
          var o = he();
          let s;
          var d = f(o, !0),
            p = y(d),
            m = v(p, !0);
          t(o),
            _(
              (e, t) => {
                (s = S(o, 1, `cat-chip svelte-yxunt`, null, s, { active: l(i) })),
                  g(o, `aria-pressed`, l(i)),
                  u(o, `--chip-color:${e ?? ``};--chip-bg:${t ?? ``}`),
                  C(d, l(n)),
                  C(m, l(a) ?? 0);
              },
              [() => oe(l(n)), () => ae(l(n))],
            ),
            c(`click`, o, () => ke(l(n))),
            r(e, o);
        },
      ),
        t(i),
        r(n, i);
    };
  a(qe, (e) => {
    l(z).length > 0 && e(Je);
  });
  var X = y(qe, 2),
    Ye = (n) => {
      var i = _e();
      h(
        i,
        21,
        () => l(B),
        e,
        (e, t) => {
          let n = x(() => l(M).includes(l(t)));
          var i = me();
          let a;
          var o = v(i);
          _(() => {
            (a = S(i, 1, `cat-chip svelte-yxunt`, null, a, { active: l(n) })),
              g(i, `aria-pressed`, l(n)),
              C(o, `→ ${l(t) ?? ``}`);
          }),
            c(`click`, i, () => Ae(l(t))),
            r(e, i);
        },
      ),
        t(i),
        r(n, i);
    };
  a(X, (e) => {
    l(B).length > 0 && e(Ye);
  });
  var Z = y(X, 2);
  h(
    Z,
    21,
    () => xe,
    e,
    (e, n) => {
      let i = x(() => l(N) === l(n).value);
      var o = ye();
      let s;
      var d = f(o),
        p = (e) => {
          var t = ve();
          _((e) => u(t, `background:${e ?? ``}`), [() => T(l(n).value)]), r(e, t);
        };
      a(d, (e) => {
        l(n).value !== `all` && e(p);
      });
      var m = y(d);
      t(o),
        _(
          (e) => {
            (s = S(o, 1, `verif-pill svelte-yxunt`, null, s, { active: l(i) })),
              g(o, `aria-pressed`, l(i)),
              u(o, e),
              C(m, ` ${l(n).label ?? ``}`);
          },
          [() => (l(n).value === `all` ? `` : `--pill-color:${T(l(n).value)}`)],
        ),
        c(`click`, o, () => {
          b(N, l(n).value, !0), R();
        }),
        r(e, o);
    },
  ),
    t(Z);
  var Q = y(Z, 2);
  h(
    Q,
    21,
    () => Se,
    e,
    (e, n) => {
      let i = x(() => l(P) === l(n).value);
      var o = ye();
      let s;
      var d = f(o),
        p = (e) => {
          var t = ve();
          _((e) => u(t, `background:${e ?? ``}`), [() => V(l(n).value)]), r(e, t);
        };
      a(d, (e) => {
        l(n).value !== `all` && e(p);
      });
      var m = y(d);
      t(o),
        _(
          (e) => {
            (s = S(o, 1, `verif-pill svelte-yxunt`, null, s, { active: l(i) })),
              g(o, `aria-pressed`, l(i)),
              u(o, e),
              C(m, ` ${l(n).label ?? ``}`);
          },
          [() => (l(n).value === `all` ? `` : `--pill-color:${V(l(n).value)}`)],
        ),
        c(`click`, o, () => {
          b(P, l(n).value, !0), R();
        }),
        r(e, o);
    },
  ),
    t(Q);
  var $ = y(Q, 2),
    Xe = f($),
    Ze = (e) => {
      ce(e, { label: `Loading library…` });
    },
    Qe = (e) => {
      {
        let t = x(() => l(Oe)()),
          n = x(() => (l(Ie) ? `No videos match your filters. Try adjusting or clearing them.` : `No videos found.`));
        se(e, {
          get items() {
            return l(t);
          },
          get emptyMessage() {
            return l(n);
          },
        });
      }
    };
  a(Xe, (e) => {
    l(D) ? e(Qe, -1) : e(Ze);
  }),
    t($),
    t(W),
    r(i, W),
    o();
}
i([`click`]);
export { E as component };
