import "./kArhq8yi.js";
import {
  $ as e,
  B as t,
  J as n,
  M as r,
  N as i,
  ct as a,
  et as o,
  ft as s,
  h as c,
  i as l,
  j as u,
  k as d,
  lt as f,
  ut as p,
  y as m,
} from "./CEmUP5mX.js";
import { d as h, o as g } from "./CoKja0Ud.js";
import { d as _, f as v } from "./0vcjkheO.js";
var y = i(`<span class="verif-dot svelte-niia12" role="img"></span>`),
  b = i(`<span class="verif-pill-wrap svelte-niia12"><!></span>`);
function x(i, x) {
  p(x, !0);
  let S = l(x, `size`, 3, `badge`),
    C = a(() => v(x.score)),
    w = a(() => _(x.score)),
    T = a(() => (x.confidence == null ? t(C) : `${t(C)} (${Math.round(x.confidence * 100)}% confidence)`)),
    E = a(() =>
      x.score === `verified_useful`
        ? `var(--ok-bg)`
        : x.score === `partially_verified`
          ? `var(--warn-bg)`
          : x.score === `outdated`
            ? `var(--bad-bg)`
            : `var(--neutral-bg)`,
    ),
    D = a(() =>
      x.score === `verified_useful`
        ? `color-mix(in srgb, var(--ok)      28%, transparent)`
        : x.score === `partially_verified`
          ? `color-mix(in srgb, var(--warn)    28%, transparent)`
          : x.score === `outdated`
            ? `color-mix(in srgb, var(--bad)     28%, transparent)`
            : `color-mix(in srgb, var(--neutral) 28%, transparent)`,
    ),
    O = a(() =>
      x.score === `verified_useful`
        ? `color-mix(in srgb, var(--ok)      35%, transparent)`
        : x.score === `partially_verified`
          ? `color-mix(in srgb, var(--warn)    35%, transparent)`
          : x.score === `outdated`
            ? `color-mix(in srgb, var(--bad)     35%, transparent)`
            : `color-mix(in srgb, var(--neutral) 35%, transparent)`,
    );
  var k = r(),
    A = o(k),
    j = (e) => {
      g(e, {
        get text() {
          return t(T);
        },
        position: `top`,
        children: (e) => {
          var r = y();
          n(() => {
            m(r, `background:${t(w) ?? ``}`), c(r, `aria-label`, t(T));
          }),
            u(e, r);
        },
        $$slots: { default: !0 },
      });
    },
    M = (r) => {
      var i = b(),
        a = e(i);
      h(a, {
        get text() {
          return t(C);
        },
      }),
        s(i),
        n(() =>
          m(
            i,
            `--pill-color:${t(w) ?? ``};--pill-background:${t(E) ?? ``};--pill-hover-background:${t(D) ?? ``};--pill-hover-color:${t(w) ?? ``};--pill-border:1px solid ${t(O) ?? ``}`,
          ),
        ),
        u(r, i);
    };
  d(A, (e) => {
    S() === `dot` ? e(j) : e(M, -1);
  }),
    u(i, k),
    f();
}
export { x as t };
