import "../chunks/kArhq8yi.js";
import {
  $ as e,
  A as t,
  B as n,
  J as r,
  K as i,
  N as a,
  S as o,
  Z as s,
  ct as c,
  ft as l,
  j as u,
  k as d,
  lt as f,
  nt as p,
  o as m,
  rt as h,
  s as g,
  ut as _,
} from "../chunks/CEmUP5mX.js";
import { t as v } from "../chunks/CTsjDlw0.js";
import { a as y, o as b } from "../chunks/C6ajxBjT.js";
import { t as x } from "../chunks/CHYIwBtu.js";
import { t as S } from "../chunks/msg6DXri.js";
import { t as C } from "../chunks/CoKja0Ud.js";
var w = a(`<p class="count svelte-x60zy"> </p>`),
  T = a(
    `<div class="tag-page svelte-x60zy"><!> <header class="page-header svelte-x60zy"><h1 class="tag-heading svelte-x60zy"><span class="hash svelte-x60zy" aria-hidden="true">#</span> </h1> <!></header> <!></div>`,
  );
function E(a, E) {
  _(E, !0);
  let D = () => g(v, `$page`, O),
    [O, k] = m(),
    A = c(() => decodeURIComponent(D().params.tag ?? ``)),
    j = c(y),
    M = c(b),
    N = c(() => n(j).filter((e) => e.tags.some((e) => e.toLowerCase() === n(A).toLowerCase()))),
    P = c(() => [{ label: `Home`, href: `/` }, { label: `#${n(A)}` }]);
  var F = T();
  o(`x60zy`, (e) => {
    i(() => {
      s.title = `#${n(A) ?? ``} — Dopamine`;
    });
  });
  var I = e(F);
  S(I, {
    get items() {
      return n(P);
    },
  });
  var L = h(I, 2),
    R = e(L),
    z = h(e(R), 1, !0);
  l(R);
  var B = h(R, 2),
    V = (e) => {
      var i = w(),
        a = p(i);
      r(() => t(a, `${n(N).length ?? ``} ${n(N).length === 1 ? `video` : `videos`}`)), u(e, i);
    };
  d(B, (e) => {
    n(M) && e(V);
  }),
    l(L);
  var H = h(L, 2),
    U = (e) => {
      C(e, {});
    },
    W = (e) => {
      {
        let t = c(() => `No videos tagged #${n(A)}.`);
        x(e, {
          get items() {
            return n(N);
          },
          get emptyMessage() {
            return n(t);
          },
        });
      }
    };
  d(H, (e) => {
    n(M) ? e(W, -1) : e(U);
  }),
    l(F),
    r(() => t(z, n(A))),
    u(a, F),
    f(),
    k();
}
export { E as component };
