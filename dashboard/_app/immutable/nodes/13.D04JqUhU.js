import "../chunks/kArhq8yi.js";
import { t as e } from "../chunks/BKmOIGat.js";
import {
  $ as t,
  A as n,
  B as r,
  D as i,
  E as a,
  I as o,
  J as s,
  L as c,
  N as l,
  Y as u,
  at as d,
  b as f,
  ct as p,
  ft as m,
  h,
  it as g,
  j as _,
  k as v,
  lt as y,
  nt as b,
  o as ee,
  ot as x,
  rt as S,
  s as te,
  ut as ne,
  y as C,
} from "../chunks/CEmUP5mX.js";
import { t as re } from "../chunks/CTsjDlw0.js";
import "../chunks/gl8m3vlw.js";
import { a as ie, l as ae, o as oe, r as se } from "../chunks/C6ajxBjT.js";
import { d as w, i as ce, r as le } from "../chunks/0vcjkheO.js";
import { t as ue } from "../chunks/CHYIwBtu.js";
import { m as de, t as fe, u as pe } from "../chunks/CoKja0Ud.js";
var me = l(`<span class="count-badge svelte-yxunt"> </span>`),
  he = l(`<button class="clear-btn svelte-yxunt" type="button">Clear filters</button>`),
  ge = l(`<button type="button"> </button>`),
  _e = l(`<button type="button"> <span class="cat-chip-count svelte-yxunt"> </span></button>`),
  ve = l(`<div class="cat-chips svelte-yxunt" role="group" aria-label="Filter by category"></div>`),
  ye = l(`<div class="cat-chips svelte-yxunt" role="group" aria-label="Filter by project"></div>`),
  be = l(`<span class="verif-dot svelte-yxunt" aria-hidden="true"></span>`),
  T = l(`<button type="button"><!> </button>`),
  xe = l(
    `<div class="library-page svelte-yxunt"><div class="page-header svelte-yxunt"><div class="header-left svelte-yxunt"><h1 class="page-title svelte-yxunt">Library</h1> <!></div> <!></div> <div class="controls svelte-yxunt"><div class="search-wrap svelte-yxunt"><!></div> <div class="select-wrap svelte-yxunt"><!></div> <!></div> <!> <!> <div class="verif-pills svelte-yxunt" role="group" aria-label="Filter by verification"></div> <div class="verif-pills svelte-yxunt" role="group" aria-label="Filter by actionability"></div> <div class="results svelte-yxunt"><!></div></div>`,
  );
function E(o, l) {
  ne(l, !0);
  let E = () => te(re, `$page`, Se),
    [Se, Ce] = ee();
  u(() => {
    ae();
  });
  let D = p(ie),
    O = p(oe),
    k = p(se),
    A = p(() => E().url.searchParams),
    j = x(``),
    M = x(g([])),
    N = x(g([])),
    P = x(`all`),
    F = x(`all`),
    I = x(`date-desc`),
    L = x(!1);
  u(() => {
    d(j, r(A).get(`q`) ?? ``, !0),
      d(P, r(A).get(`verif`) ?? `all`, !0),
      d(F, r(A).get(`act`) ?? `all`, !0),
      d(I, r(A).get(`sort`) ?? `date-desc`, !0),
      d(L, r(A).get(`thin`) === `1`);
    let e = r(A).get(`cat`);
    d(M, e ? e.split(`,`).filter(Boolean) : [], !0);
    let t = r(A).get(`project`);
    d(N, t ? t.split(`,`).filter(Boolean) : [], !0);
  });
  function R() {
    let t = new URL(E().url);
    r(j).trim() ? t.searchParams.set(`q`, r(j).trim()) : t.searchParams.delete(`q`),
      r(M).length ? t.searchParams.set(`cat`, r(M).join(`,`)) : t.searchParams.delete(`cat`),
      r(N).length ? t.searchParams.set(`project`, r(N).join(`,`)) : t.searchParams.delete(`project`),
      r(P) === `all` ? t.searchParams.delete(`verif`) : t.searchParams.set(`verif`, r(P)),
      r(F) === `all` ? t.searchParams.delete(`act`) : t.searchParams.set(`act`, r(F)),
      r(I) === `date-desc` ? t.searchParams.delete(`sort`) : t.searchParams.set(`sort`, r(I)),
      r(L) ? t.searchParams.set(`thin`, `1`) : t.searchParams.delete(`thin`),
      e(t.toString(), { replaceState: !0, keepFocus: !0, noScroll: !0 });
  }
  let z = p(() => (r(k) ? r(k).categories.map((e) => e.name) : [...new Set(r(D).map((e) => e.category))].sort())),
    B = p(() => r(k)?.projects?.map((e) => e.name) ?? []),
    we = [
      { value: `all`, label: `All` },
      { value: `verified_useful`, label: `Verified` },
      { value: `partially_verified`, label: `Partial` },
      { value: `not_verified`, label: `Unverified` },
      { value: `outdated`, label: `Outdated` },
      { value: `unknown`, label: `Not analysed` },
    ],
    Te = [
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
    Ee = [
      { id: `best`, label: `Best first` },
      { id: `date-desc`, label: `Newest first` },
      { id: `date-asc`, label: `Oldest first` },
      { id: `dur-desc`, label: `Longest first` },
      { id: `likes-desc`, label: `Most liked` },
      { id: `cat-asc`, label: `Category A–Z` },
    ],
    H = { featured: 0, standard: 1, thin: 2 };
  function U(e) {
    let t = r(j).trim().toLowerCase();
    return !(
      (t &&
        ![e.title, e.username, e.fullName, e.category, e.subcategory, ...e.tags].join(` `).toLowerCase().includes(t)) ||
      (r(N).length && !r(N).some((t) => (e.appliesTo ?? []).includes(t))) ||
      (r(P) !== `all` && e.verification !== r(P)) ||
      (r(F) !== `all` && e.actionability !== r(F))
    );
  }
  let De = p(() => {
    let e = new Map();
    for (let t of r(D)) (r(L) || t.tier !== `thin`) && U(t) && e.set(t.category, (e.get(t.category) ?? 0) + 1);
    return e;
  });
  function W(e) {
    return r(M).length && !r(M).includes(e.category) ? !1 : U(e);
  }
  let Oe = p(() => () => {
    let e = r(D).filter((e) => W(e) && (r(L) || e.tier !== `thin`));
    switch (r(I)) {
      case `best`:
        e = [...e].sort((e, t) => H[e.tier] - H[t.tier] || t.quality - e.quality || t.date.localeCompare(e.date));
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
    d(M, r(M).includes(e) ? r(M).filter((t) => t !== e) : [...r(M), e], !0), R();
  }
  function Ae(e) {
    d(N, r(N).includes(e) ? r(N).filter((t) => t !== e) : [...r(N), e], !0), R();
  }
  function je() {
    d(j, ``), d(M, [], !0), d(N, [], !0), d(P, `all`), d(F, `all`), d(I, `date-desc`), d(L, !1), R();
  }
  function Me() {
    d(L, !r(L)), R();
  }
  let Ne = p(() => (r(L) ? 0 : r(D).filter((e) => e.tier === `thin` && W(e)).length));
  function Pe(e) {
    let t = e[0];
    t && t !== r(I) && (d(I, t, !0), R());
  }
  let Fe = p(
    () =>
      r(j).trim() !== `` ||
      r(M).length > 0 ||
      r(N).length > 0 ||
      r(P) !== `all` ||
      r(F) !== `all` ||
      r(I) !== `date-desc` ||
      r(L),
  );
  var G = xe(),
    K = t(G),
    q = t(K),
    Ie = S(t(q), 2),
    Le = (e) => {
      var t = me(),
        i = b(t, !0);
      s((e) => n(i, e), [() => r(Oe)().length.toLocaleString()]), _(e, t);
    };
  v(Ie, (e) => {
    r(O) && e(Le);
  }),
    m(q);
  var Re = S(q, 2),
    ze = (e) => {
      var t = he();
      c(`click`, t, je), _(e, t);
    };
  v(Re, (e) => {
    r(Fe) && e(ze);
  }),
    m(K);
  var J = S(K, 2),
    Y = t(J),
    Be = t(Y);
  de(Be, {
    get value() {
      return r(j);
    },
    placeholder: `Search titles, creators, tags…`,
    addFocusColor: !0,
    autoComplete: `off`,
    onInput: (e) => {
      d(j, e, !0), R();
    },
    classes: `videos-search-input`,
  }),
    m(Y);
  var X = S(Y, 2),
    Ve = t(X);
  {
    let e = p(() => [r(I)]);
    pe(Ve, {
      get items() {
        return Ee;
      },
      get value() {
        return r(e);
      },
      onchange: Pe,
      classes: `videos-sort-select`,
    });
  }
  m(X);
  var He = S(X, 2),
    Ue = (e) => {
      var t = ge();
      let i;
      var a = b(t, !0);
      s(() => {
        (i = f(t, 1, `thin-toggle svelte-yxunt`, null, i, { active: r(L) })),
          h(t, `aria-pressed`, r(L)),
          n(a, r(L) ? `Hide low-quality` : `Show ${r(Ne)} low-quality`);
      }),
        c(`click`, t, Me),
        _(e, t);
    };
  v(He, (e) => {
    (r(L) || r(Ne) > 0) && e(Ue);
  }),
    m(J);
  var We = S(J, 2),
    Ge = (e) => {
      var o = ve();
      a(
        o,
        21,
        () => r(z),
        i,
        (e, i) => {
          let a = p(() => r(M).includes(r(i))),
            o = p(() => r(De).get(r(i)));
          var l = _e();
          let u;
          var d = t(l, !0),
            g = S(d),
            v = b(g, !0);
          m(l),
            s(
              (e, t) => {
                (u = f(l, 1, `cat-chip svelte-yxunt`, null, u, { active: r(a) })),
                  h(l, `aria-pressed`, r(a)),
                  C(l, `--chip-color:${e ?? ``};--chip-bg:${t ?? ``}`),
                  n(d, r(i)),
                  n(v, r(o) ?? 0);
              },
              [() => ce(r(i)), () => le(r(i))],
            ),
            c(`click`, l, () => ke(r(i))),
            _(e, l);
        },
      ),
        m(o),
        _(e, o);
    };
  v(We, (e) => {
    r(z).length > 0 && e(Ge);
  });
  var Z = S(We, 2),
    Ke = (e) => {
      var t = ye();
      a(
        t,
        21,
        () => r(B),
        i,
        (e, t) => {
          let i = p(() => r(N).includes(r(t)));
          var a = ge();
          let o;
          var l = b(a);
          s(() => {
            (o = f(a, 1, `cat-chip svelte-yxunt`, null, o, { active: r(i) })),
              h(a, `aria-pressed`, r(i)),
              n(l, `→ ${r(t) ?? ``}`);
          }),
            c(`click`, a, () => Ae(r(t))),
            _(e, a);
        },
      ),
        m(t),
        _(e, t);
    };
  v(Z, (e) => {
    r(B).length > 0 && e(Ke);
  });
  var Q = S(Z, 2);
  a(
    Q,
    21,
    () => we,
    i,
    (e, i) => {
      let a = p(() => r(P) === r(i).value);
      var o = T();
      let l;
      var u = t(o),
        g = (e) => {
          var t = be();
          s((e) => C(t, `background:${e ?? ``}`), [() => w(r(i).value)]), _(e, t);
        };
      v(u, (e) => {
        r(i).value !== `all` && e(g);
      });
      var y = S(u);
      m(o),
        s(
          (e) => {
            (l = f(o, 1, `verif-pill svelte-yxunt`, null, l, { active: r(a) })),
              h(o, `aria-pressed`, r(a)),
              C(o, e),
              n(y, ` ${r(i).label ?? ``}`);
          },
          [() => (r(i).value === `all` ? `` : `--pill-color:${w(r(i).value)}`)],
        ),
        c(`click`, o, () => {
          d(P, r(i).value, !0), R();
        }),
        _(e, o);
    },
  ),
    m(Q);
  var $ = S(Q, 2);
  a(
    $,
    21,
    () => Te,
    i,
    (e, i) => {
      let a = p(() => r(F) === r(i).value);
      var o = T();
      let l;
      var u = t(o),
        g = (e) => {
          var t = be();
          s((e) => C(t, `background:${e ?? ``}`), [() => V(r(i).value)]), _(e, t);
        };
      v(u, (e) => {
        r(i).value !== `all` && e(g);
      });
      var y = S(u);
      m(o),
        s(
          (e) => {
            (l = f(o, 1, `verif-pill svelte-yxunt`, null, l, { active: r(a) })),
              h(o, `aria-pressed`, r(a)),
              C(o, e),
              n(y, ` ${r(i).label ?? ``}`);
          },
          [() => (r(i).value === `all` ? `` : `--pill-color:${V(r(i).value)}`)],
        ),
        c(`click`, o, () => {
          d(F, r(i).value, !0), R();
        }),
        _(e, o);
    },
  ),
    m($);
  var qe = S($, 2),
    Je = t(qe),
    Ye = (e) => {
      fe(e, { label: `Loading library…` });
    },
    Xe = (e) => {
      {
        let t = p(() => r(Oe)()),
          n = p(() => (r(Fe) ? `No videos match your filters. Try adjusting or clearing them.` : `No videos found.`));
        ue(e, {
          get items() {
            return r(t);
          },
          get emptyMessage() {
            return r(n);
          },
        });
      }
    };
  v(Je, (e) => {
    r(O) ? e(Xe, -1) : e(Ye);
  }),
    m(qe),
    m(G),
    _(o, G),
    y(),
    Ce();
}
o([`click`]);
export { E as component };
