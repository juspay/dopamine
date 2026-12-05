import {
  H as e,
  W as t,
  at as n,
  b as r,
  et as i,
  kt as a,
  m as o,
  mt as s,
  nt as c,
  rt as l,
  t as u,
  wt as d,
  x as f,
  z as p,
} from "./D8rp-yav.js";
var m = t(`<div></div>`);
function h(t, r) {
  let i = u(r, `variant`, 3, `default`),
    a = d(() => (i() === `border` || i() === `orbit` ? i() : `default`));
  var c = m();
  s(() => {
    f(c, 1, `loader loader-${n(a) ?? ``} ${r.classes ?? `` ?? ``}`, `svelte-19nlkku`),
      o(c, `role`, r.ariaLabel ? `status` : null),
      o(c, `aria-label`, r.ariaLabel ?? null),
      o(c, `data-pw`, typeof r.testId == `string` ? r.testId : null),
      o(c, `testid`, typeof r.testId == `string` ? r.testId : null);
  }),
    e(t, c);
}
var g = t(
  `<div class="spinner-wrap svelte-f4erjd" role="status"><span class="loader-sizer svelte-f4erjd"><!></span> <span class="sr-only svelte-f4erjd"> </span></div>`,
);
function _(t, f) {
  let m = u(f, `size`, 3, 24),
    _ = u(f, `label`, 3, `Loading…`),
    v = d(() => Math.round(m() * 0.5)),
    y = d(() => Math.round(m() * 0.75));
  var b = g(),
    x = i(b);
  h(i(x), {}), a(x);
  var S = l(x, 2),
    C = c(S, !0);
  a(b),
    s(() => {
      o(b, `aria-label`, _()),
        r(
          x,
          `--loader-width:${m() ?? ``}px; --loader-height:${m() ?? ``}px; --loader-before-width:${n(v) ?? ``}px; --loader-before-height:${n(v) ?? ``}px; --loader-after-width:${n(y) ?? ``}px; --loader-after-height:${n(y) ?? ``}px;`,
        ),
        p(C, _());
    }),
    e(t, b);
}
export { h as n, _ as t };
