import {
  A as e,
  Et as t,
  H as n,
  J as r,
  N as i,
  Tt as a,
  W as o,
  Y as s,
  at as c,
  b as l,
  bt as u,
  et as d,
  ht as f,
  it as p,
  k as m,
  kt as h,
  m as g,
  mt as _,
  nt as v,
  rt as y,
  vt as b,
  wt as x,
  x as S,
  z as C,
} from "../chunks/D8rp-yav.js";
import "../chunks/DgKB3CG3.js";
import { t as ee } from "../chunks/Bv_HcChB.js";
import { t as w } from "../chunks/DAy10oIx.js";
import { a as te, l as ne, o as re, r as ie } from "../chunks/D0gNssjx.js";
import { m as T, o as ae, s as oe } from "../chunks/DjyBsSpb.js";
import { t as se } from "../chunks/B8drAlxH.js";
import { t as ce } from "../chunks/D6bBbTVC.js";
import { t as le } from "../chunks/BuRKTjQB.js";
import { t as ue } from "../chunks/DBmWrQzv.js";
var de = o(`<span class="count-badge svelte-yxunt"> </span>`),
  fe = o(`<button class="clear-btn svelte-yxunt" type="button">Clear filters</button>`),
  pe = o(`<button type="button"> </button>`),
  me = o(`<button type="button"> <span class="cat-chip-count svelte-yxunt"> </span></button>`),
  he = o(`<div class="cat-chips svelte-yxunt" role="group" aria-label="Filter by category"></div>`),
  ge = o(`<div class="cat-chips svelte-yxunt" role="group" aria-label="Filter by project"></div>`),
  _e = o(`<span class="verif-dot svelte-yxunt" aria-hidden="true"></span>`),
  ve = o(`<button type="button"><!> </button>`),
  ye = o(
    `<div class="library-page svelte-yxunt"><div class="page-header svelte-yxunt"><div class="header-left svelte-yxunt"><h1 class="page-title svelte-yxunt">Library</h1> <!></div> <!></div> <div class="controls svelte-yxunt"><div class="search-wrap svelte-yxunt"><!></div> <div class="select-wrap svelte-yxunt"><!></div> <!></div> <!> <!> <div class="verif-pills svelte-yxunt" role="group" aria-label="Filter by verification"></div> <div class="verif-pills svelte-yxunt" role="group" aria-label="Filter by actionability"></div> <div class="results svelte-yxunt"><!></div></div>`,
  );
function E(r, o) {
  t(o, !0),
    f(() => {
      ne();
    });
  let E = x(te),
    D = x(re),
    O = x(ie),
    k = x(() => w.url.searchParams),
    A = u(``),
    j = u(p([])),
    M = u(p([])),
    N = u(`all`),
    P = u(`all`),
    F = u(`date-desc`),
    I = u(!1);
  f(() => {
    b(A, c(k).get(`q`) ?? ``, !0),
      b(N, c(k).get(`verif`) ?? `all`, !0),
      b(P, c(k).get(`act`) ?? `all`, !0),
      b(F, c(k).get(`sort`) ?? `date-desc`, !0),
      b(I, c(k).get(`thin`) === `1`);
    let e = c(k).get(`cat`);
    b(j, e ? e.split(`,`).filter(Boolean) : [], !0);
    let t = c(k).get(`project`);
    b(M, t ? t.split(`,`).filter(Boolean) : [], !0);
  });
  function L() {
    let e = new URL(w.url.href);
    c(A).trim() ? e.searchParams.set(`q`, c(A).trim()) : e.searchParams.delete(`q`),
      c(j).length ? e.searchParams.set(`cat`, c(j).join(`,`)) : e.searchParams.delete(`cat`),
      c(M).length ? e.searchParams.set(`project`, c(M).join(`,`)) : e.searchParams.delete(`project`),
      c(N) === `all` ? e.searchParams.delete(`verif`) : e.searchParams.set(`verif`, c(N)),
      c(P) === `all` ? e.searchParams.delete(`act`) : e.searchParams.set(`act`, c(P)),
      c(F) === `date-desc` ? e.searchParams.delete(`sort`) : e.searchParams.set(`sort`, c(F)),
      c(I) ? e.searchParams.set(`thin`, `1`) : e.searchParams.delete(`thin`),
      ee(e.toString(), { replace: !0, reset: !1 });
  }
  let R = x(() => (c(O) ? c(O).categories.map((e) => e.name) : [...new Set(c(E).map((e) => e.category))].sort())),
    z = x(() => c(O)?.projects?.map((e) => e.name) ?? []),
    be = [
      { value: `all`, label: `All` },
      { value: `verified_useful`, label: `Verified` },
      { value: `partially_verified`, label: `Partial` },
      { value: `not_verified`, label: `Unverified` },
      { value: `outdated`, label: `Outdated` },
      { value: `unknown`, label: `Not analysed` },
    ],
    xe = [
      { value: `all`, label: `All` },
      { value: `apply-now`, label: `Apply now` },
      { value: `evaluate-later`, label: `Evaluate later` },
      { value: `reference-only`, label: `Reference` },
      { value: `skip`, label: `Saved` },
      { value: `untriaged`, label: `Not triaged` },
    ],
    B = (e) =>
      ({
        "apply-now": `#12924a`,
        "evaluate-later": `#0b8ea3`,
        "reference-only": `#a06a2c`,
        skip: `#7d8896`,
        untriaged: `#9aa0a6`,
      })[e] ?? `#7d8896`,
    Se = [
      { id: `best`, label: `Best first` },
      { id: `date-desc`, label: `Newest first` },
      { id: `date-asc`, label: `Oldest first` },
      { id: `dur-desc`, label: `Longest first` },
      { id: `likes-desc`, label: `Most liked` },
      { id: `cat-asc`, label: `Category A–Z` },
    ],
    V = { featured: 0, standard: 1, thin: 2 };
  function H(e) {
    let t = c(A).trim().toLowerCase();
    return !(
      (t &&
        ![e.title, e.username, e.fullName, e.category, e.subcategory, ...e.tags].join(` `).toLowerCase().includes(t)) ||
      (c(M).length && !c(M).some((t) => (e.appliesTo ?? []).includes(t))) ||
      (c(N) !== `all` && e.verification !== c(N)) ||
      (c(P) !== `all` && e.actionability !== c(P))
    );
  }
  let Ce = x(() => {
    let e = new Map();
    for (let t of c(E)) (c(I) || t.tier !== `thin`) && H(t) && e.set(t.category, (e.get(t.category) ?? 0) + 1);
    return e;
  });
  function U(e) {
    return c(j).length && !c(j).includes(e.category) ? !1 : H(e);
  }
  let we = x(() => () => {
    let e = c(E).filter((e) => U(e) && (c(I) || e.tier !== `thin`));
    switch (c(F)) {
      case `best`:
        e = [...e].sort((e, t) => V[e.tier] - V[t.tier] || t.quality - e.quality || t.date.localeCompare(e.date));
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
  function Te(e) {
    b(j, c(j).includes(e) ? c(j).filter((t) => t !== e) : [...c(j), e], !0), L();
  }
  function Ee(e) {
    b(M, c(M).includes(e) ? c(M).filter((t) => t !== e) : [...c(M), e], !0), L();
  }
  function De() {
    b(A, ``), b(j, [], !0), b(M, [], !0), b(N, `all`), b(P, `all`), b(F, `date-desc`), b(I, !1), L();
  }
  function Oe() {
    b(I, !c(I)), L();
  }
  let ke = x(() => (c(I) ? 0 : c(E).filter((e) => e.tier === `thin` && U(e)).length));
  function Ae(e) {
    let t = e[0];
    t && t !== c(F) && (b(F, t, !0), L());
  }
  let je = x(
    () =>
      c(A).trim() !== `` ||
      c(j).length > 0 ||
      c(M).length > 0 ||
      c(N) !== `all` ||
      c(P) !== `all` ||
      c(F) !== `date-desc` ||
      c(I),
  );
  var W = ye(),
    G = d(W),
    K = d(G),
    Me = y(d(K), 2),
    Ne = (e) => {
      var t = de(),
        r = v(t, !0);
      _((e) => C(r, e), [() => c(we)().length.toLocaleString()]), n(e, t);
    };
  i(Me, (e) => {
    c(D) && e(Ne);
  }),
    h(K);
  var Pe = y(K, 2),
    Fe = (e) => {
      var t = fe();
      s(`click`, t, De), n(e, t);
    };
  i(Pe, (e) => {
    c(je) && e(Fe);
  }),
    h(G);
  var q = y(G, 2),
    J = d(q),
    Ie = d(J);
  le(Ie, {
    get value() {
      return c(A);
    },
    placeholder: `Search titles, creators, tags…`,
    addFocusColor: !0,
    autoComplete: `off`,
    oninput: (e) => {
      b(A, e, !0), L();
    },
    classes: `videos-search-input`,
  }),
    h(J);
  var Y = y(J, 2),
    Le = d(Y);
  {
    let e = x(() => [c(F)]);
    ue(Le, {
      get items() {
        return Se;
      },
      get value() {
        return c(e);
      },
      onchange: Ae,
      classes: `videos-sort-select`,
    });
  }
  h(Y);
  var Re = y(Y, 2),
    ze = (e) => {
      var t = pe();
      let r;
      var i = v(t, !0);
      _(() => {
        (r = S(t, 1, `thin-toggle svelte-yxunt`, null, r, { active: c(I) })),
          g(t, `aria-pressed`, c(I)),
          C(i, c(I) ? `Hide low-quality` : `Show ${c(ke)} low-quality`);
      }),
        s(`click`, t, Oe),
        n(e, t);
    };
  i(Re, (e) => {
    (c(I) || c(ke) > 0) && e(ze);
  }),
    h(q);
  var Be = y(q, 2),
    Ve = (t) => {
      var r = he();
      m(
        r,
        21,
        () => c(R),
        e,
        (e, t) => {
          let r = x(() => c(j).includes(c(t))),
            i = x(() => c(Ce).get(c(t)));
          var a = me();
          let o;
          var u = d(a, !0),
            f = y(u),
            p = v(f, !0);
          h(a),
            _(
              (e, n) => {
                (o = S(a, 1, `cat-chip svelte-yxunt`, null, o, { active: c(r) })),
                  g(a, `aria-pressed`, c(r)),
                  l(a, `--chip-color:${e ?? ``};--chip-bg:${n ?? ``}`),
                  C(u, c(t)),
                  C(p, c(i) ?? 0);
              },
              [() => oe(c(t)), () => ae(c(t))],
            ),
            s(`click`, a, () => Te(c(t))),
            n(e, a);
        },
      ),
        h(r),
        n(t, r);
    };
  i(Be, (e) => {
    c(R).length > 0 && e(Ve);
  });
  var X = y(Be, 2),
    He = (t) => {
      var r = ge();
      m(
        r,
        21,
        () => c(z),
        e,
        (e, t) => {
          let r = x(() => c(M).includes(c(t)));
          var i = pe();
          let a;
          var o = v(i);
          _(() => {
            (a = S(i, 1, `cat-chip svelte-yxunt`, null, a, { active: c(r) })),
              g(i, `aria-pressed`, c(r)),
              C(o, `→ ${c(t) ?? ``}`);
          }),
            s(`click`, i, () => Ee(c(t))),
            n(e, i);
        },
      ),
        h(r),
        n(t, r);
    };
  i(X, (e) => {
    c(z).length > 0 && e(He);
  });
  var Z = y(X, 2);
  m(
    Z,
    21,
    () => be,
    e,
    (e, t) => {
      let r = x(() => c(N) === c(t).value);
      var a = ve();
      let o;
      var u = d(a),
        f = (e) => {
          var r = _e();
          _((e) => l(r, `background:${e ?? ``}`), [() => T(c(t).value)]), n(e, r);
        };
      i(u, (e) => {
        c(t).value !== `all` && e(f);
      });
      var p = y(u);
      h(a),
        _(
          (e) => {
            (o = S(a, 1, `verif-pill svelte-yxunt`, null, o, { active: c(r) })),
              g(a, `aria-pressed`, c(r)),
              l(a, e),
              C(p, ` ${c(t).label ?? ``}`);
          },
          [() => (c(t).value === `all` ? `` : `--pill-color:${T(c(t).value)}`)],
        ),
        s(`click`, a, () => {
          b(N, c(t).value, !0), L();
        }),
        n(e, a);
    },
  ),
    h(Z);
  var Q = y(Z, 2);
  m(
    Q,
    21,
    () => xe,
    e,
    (e, t) => {
      let r = x(() => c(P) === c(t).value);
      var a = ve();
      let o;
      var u = d(a),
        f = (e) => {
          var r = _e();
          _((e) => l(r, `background:${e ?? ``}`), [() => B(c(t).value)]), n(e, r);
        };
      i(u, (e) => {
        c(t).value !== `all` && e(f);
      });
      var p = y(u);
      h(a),
        _(
          (e) => {
            (o = S(a, 1, `verif-pill svelte-yxunt`, null, o, { active: c(r) })),
              g(a, `aria-pressed`, c(r)),
              l(a, e),
              C(p, ` ${c(t).label ?? ``}`);
          },
          [() => (c(t).value === `all` ? `` : `--pill-color:${B(c(t).value)}`)],
        ),
        s(`click`, a, () => {
          b(P, c(t).value, !0), L();
        }),
        n(e, a);
    },
  ),
    h(Q);
  var $ = y(Q, 2),
    Ue = d($),
    We = (e) => {
      ce(e, { label: `Loading library…` });
    },
    Ge = (e) => {
      {
        let t = x(() => c(we)()),
          n = x(() => (c(je) ? `No videos match your filters. Try adjusting or clearing them.` : `No videos found.`));
        se(e, {
          get items() {
            return c(t);
          },
          get emptyMessage() {
            return c(n);
          },
        });
      }
    };
  i(Ue, (e) => {
    c(D) ? e(Ge, -1) : e(We);
  }),
    h($),
    h(W),
    n(r, W),
    a();
}
r([`click`]);
export { E as component };
