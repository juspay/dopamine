import {
  At as e,
  Et as t,
  H as n,
  N as r,
  Q as i,
  Tt as a,
  W as o,
  at as s,
  et as c,
  ft as l,
  mt as u,
  nt as d,
  rt as f,
  w as p,
  wt as m,
  z as h,
} from "../chunks/BKwz_nvs.js";
import "../chunks/rK8GScyv.js";
import { t as g } from "../chunks/B7cbjud-.js";
import { a as _, o as v } from "../chunks/Cp8cBDAh.js";
import { t as y } from "../chunks/DcsRuWEA.js";
import { t as b } from "../chunks/D-hO4Nhs.js";
import { t as x } from "../chunks/BfrR8zlL.js";
var S = o(`<p class="count svelte-x60zy"> </p>`),
  C = o(
    `<div class="tag-page svelte-x60zy"><!> <header class="page-header svelte-x60zy"><h1 class="tag-heading svelte-x60zy"><span class="hash svelte-x60zy" aria-hidden="true">#</span> </h1> <!></header> <!></div>`,
  );
function w(o, w) {
  t(w, !0);
  let T = m(() => decodeURIComponent(g.params.tag ?? ``)),
    E = m(_),
    D = m(v),
    O = m(() => s(E).filter((e) => e.tags.some((e) => e.toLowerCase() === s(T).toLowerCase()))),
    k = m(() => [{ label: `Home`, href: `/` }, { label: `#${s(T)}` }]);
  var A = C();
  p(`x60zy`, (e) => {
    l(() => {
      i.title = `#${s(T) ?? ``} — Dopamine`;
    });
  });
  var j = c(A);
  b(j, {
    get items() {
      return s(k);
    },
  });
  var M = f(j, 2),
    N = c(M),
    P = f(c(N), 1, !0);
  e(N);
  var F = f(N, 2),
    I = (e) => {
      var t = S(),
        r = d(t);
      u(() => h(r, `${s(O).length ?? ``} ${s(O).length === 1 ? `video` : `videos`}`)), n(e, t);
    };
  r(F, (e) => {
    s(D) && e(I);
  }),
    e(M);
  var L = f(M, 2),
    R = (e) => {
      x(e, {});
    },
    z = (e) => {
      {
        let t = m(() => `No videos tagged #${s(T)}.`);
        y(e, {
          get items() {
            return s(O);
          },
          get emptyMessage() {
            return s(t);
          },
        });
      }
    };
  r(L, (e) => {
    s(D) ? e(z, -1) : e(R);
  }),
    e(A),
    u(() => h(P, s(T))),
    n(o, A),
    a();
}
export { w as component };
