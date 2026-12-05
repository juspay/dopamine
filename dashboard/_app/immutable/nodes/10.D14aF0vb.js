import {
  Et as e,
  H as t,
  N as n,
  Q as r,
  Tt as i,
  W as a,
  at as o,
  et as s,
  ft as c,
  kt as l,
  mt as u,
  nt as d,
  rt as f,
  w as p,
  wt as m,
  z as h,
} from "../chunks/D8rp-yav.js";
import "../chunks/DgKB3CG3.js";
import { t as g } from "../chunks/DAy10oIx.js";
import { a as _, o as v } from "../chunks/D0gNssjx.js";
import { t as y } from "../chunks/B8drAlxH.js";
import { t as b } from "../chunks/CLSCZiiY.js";
import { t as x } from "../chunks/D6bBbTVC.js";
var S = a(`<p class="count svelte-x60zy"> </p>`),
  C = a(
    `<div class="tag-page svelte-x60zy"><!> <header class="page-header svelte-x60zy"><h1 class="tag-heading svelte-x60zy"><span class="hash svelte-x60zy" aria-hidden="true">#</span> </h1> <!></header> <!></div>`,
  );
function w(a, w) {
  e(w, !0);
  let T = m(() => decodeURIComponent(g.params.tag ?? ``)),
    E = m(_),
    D = m(v),
    O = m(() => o(E).filter((e) => e.tags.some((e) => e.toLowerCase() === o(T).toLowerCase()))),
    k = m(() => [{ label: `Home`, href: `/` }, { label: `#${o(T)}` }]);
  var A = C();
  p(`x60zy`, (e) => {
    c(() => {
      r.title = `#${o(T) ?? ``} — Dopamine`;
    });
  });
  var j = s(A);
  b(j, {
    get items() {
      return o(k);
    },
  });
  var M = f(j, 2),
    N = s(M),
    P = f(s(N), 1, !0);
  l(N);
  var F = f(N, 2),
    I = (e) => {
      var n = S(),
        r = d(n);
      u(() => h(r, `${o(O).length ?? ``} ${o(O).length === 1 ? `video` : `videos`}`)), t(e, n);
    };
  n(F, (e) => {
    o(D) && e(I);
  }),
    l(M);
  var L = f(M, 2),
    R = (e) => {
      x(e, {});
    },
    z = (e) => {
      {
        let t = m(() => `No videos tagged #${o(T)}.`);
        y(e, {
          get items() {
            return o(O);
          },
          get emptyMessage() {
            return o(t);
          },
        });
      }
    };
  n(L, (e) => {
    o(D) ? e(z, -1) : e(R);
  }),
    l(A),
    u(() => h(P, o(T))),
    t(a, A),
    i();
}
export { w as component };
