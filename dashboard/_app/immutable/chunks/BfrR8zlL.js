import {
  At as e,
  H as t,
  W as n,
  at as r,
  b as i,
  et as a,
  m as o,
  mt as s,
  nt as c,
  rt as l,
  t as u,
  wt as d,
  x as f,
  z as p,
} from "./BKwz_nvs.js";
var m = n(`<div></div>`);
function h(e, n) {
  let i = u(n, `variant`, 3, `default`),
    a = d(() => (i() === `border` || i() === `orbit` ? i() : `default`));
  var c = m();
  s(() => {
    f(c, 1, `loader loader-${r(a) ?? ``} ${n.classes ?? `` ?? ``}`, `svelte-19nlkku`),
      o(c, `role`, n.ariaLabel ? `status` : null),
      o(c, `aria-label`, n.ariaLabel ?? null),
      o(c, `data-pw`, typeof n.testId == `string` ? n.testId : null),
      o(c, `testid`, typeof n.testId == `string` ? n.testId : null);
  }),
    t(e, c);
}
var g = n(
  `<div class="spinner-wrap svelte-f4erjd" role="status"><span class="loader-sizer svelte-f4erjd"><!></span> <span class="sr-only svelte-f4erjd"> </span></div>`,
);
function _(n, f) {
  let m = u(f, `size`, 3, 24),
    _ = u(f, `label`, 3, `Loading…`),
    v = d(() => Math.round(m() * 0.5)),
    y = d(() => Math.round(m() * 0.75));
  var b = g(),
    x = a(b);
  h(a(x), {}), e(x);
  var S = l(x, 2),
    C = c(S, !0);
  e(b),
    s(() => {
      o(b, `aria-label`, _()),
        i(
          x,
          `--loader-width:${m() ?? ``}px; --loader-height:${m() ?? ``}px; --loader-before-width:${r(v) ?? ``}px; --loader-before-height:${r(v) ?? ``}px; --loader-after-width:${r(y) ?? ``}px; --loader-after-height:${r(y) ?? ``}px;`,
        ),
        p(C, _());
    }),
    t(n, b);
}
export { h as n, _ as t };
