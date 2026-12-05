import {
  Et as e,
  H as t,
  J as n,
  N as r,
  Tt as i,
  U as a,
  W as o,
  Y as s,
  at as c,
  bt as l,
  et as u,
  kt as d,
  m as f,
  mt as p,
  nt as m,
  t as h,
  tt as g,
  vt as _,
  wt as v,
  x as y,
  z as b,
} from "./D8rp-yav.js";
import { n as x } from "./WW4nuTUe.js";
var S = o(`<span class="avatar-img-wrapper svelte-dhoaw2"><!></span>`),
  C = o(`<span class="avatar-initials svelte-dhoaw2"> </span>`),
  w = o(`<button type="button"><!></button>`),
  T = o(`<div><!></div>`);
function E(n, o) {
  e(o, !0);
  let E = (e) => {
      var n = a(),
        i = g(n),
        s = (e) => {
          var n = S(),
            r = u(n);
          x(r, {
            get src() {
              return o.src;
            },
            get alt() {
              return D();
            },
            onerror: M,
          }),
            d(n),
            t(e, n);
        },
        l = (e) => {
          var n = C(),
            r = m(n, !0);
          p(() => b(r, c(j))), t(e, n);
        };
      r(i, (e) => {
        c(A) && typeof o.src == `string` ? e(s) : e(l, -1);
      }),
        t(e, n);
    },
    D = h(o, `alt`, 3, ``),
    O = h(o, `size`, 3, `medium`),
    k = l(null),
    A = v(() => typeof o.src == `string` && o.src.length > 0 && c(k) !== o.src),
    j = v(() => {
      if (typeof o.name != `string` || o.name.trim().length === 0) return ``;
      let e = o.name.trim().split(/\s+/);
      if (e.length === 0) return ``;
      let t = e.at(0),
        n = e.at(-1);
      return (
        (typeof t == `string` && t.length > 0 ? t.charAt(0) : ``) +
        (e.length > 1 && typeof n == `string` && n.length > 0 ? n.charAt(0) : ``)
      ).toUpperCase();
    });
  function M() {
    _(k, o.src ?? null, !0);
  }
  var N = a(),
    P = g(N),
    F = (e) => {
      var n = w(),
        r = u(n);
      E(r),
        d(n),
        p(() => {
          y(n, 1, `avatar avatar-${O() ?? ``} ${o.classes ?? `` ?? ``}`, `svelte-dhoaw2`),
            f(n, `aria-label`, D()),
            f(n, `data-pw`, o.testId),
            f(n, `testid`, o.testId);
        }),
        s(`click`, n, function (...e) {
          o.onclick?.apply(this, e);
        }),
        t(e, n);
    },
    I = (e) => {
      var n = T(),
        r = u(n);
      E(r),
        d(n),
        p(() => {
          y(n, 1, `avatar avatar-${O() ?? ``} ${o.classes ?? `` ?? ``}`, `svelte-dhoaw2`),
            f(n, `role`, D().length > 0 ? `img` : null),
            f(n, `aria-label`, D().length > 0 ? D() : null),
            f(n, `aria-hidden`, D().length === 0 ? `true` : null),
            f(n, `data-pw`, o.testId),
            f(n, `testid`, o.testId);
        }),
        t(e, n);
    };
  r(P, (e) => {
    typeof o.onclick == `function` ? e(F) : e(I, -1);
  }),
    t(n, N),
    i();
}
n([`click`]);
export { E as t };
