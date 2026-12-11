import {
  At as e,
  Et as t,
  H as n,
  J as r,
  N as i,
  Tt as a,
  U as o,
  W as s,
  Y as c,
  at as l,
  bt as u,
  et as d,
  m as f,
  mt as p,
  nt as m,
  t as h,
  tt as g,
  vt as _,
  wt as v,
  x as y,
  z as b,
} from "./BKwz_nvs.js";
import { t as x } from "./D3SttYcm.js";
var S = s(`<span class="avatar-img-wrapper svelte-dhoaw2"><!></span>`),
  C = s(`<span class="avatar-initials svelte-dhoaw2"> </span>`),
  w = s(`<button type="button"><!></button>`),
  T = s(`<div><!></div>`);
function E(r, s) {
  t(s, !0);
  let E = (t) => {
      var r = o(),
        a = g(r),
        c = (t) => {
          var r = S(),
            i = d(r);
          x(i, {
            get src() {
              return s.src;
            },
            get alt() {
              return D();
            },
            onerror: M,
          }),
            e(r),
            n(t, r);
        },
        u = (e) => {
          var t = C(),
            r = m(t, !0);
          p(() => b(r, l(j))), n(e, t);
        };
      i(a, (e) => {
        l(A) && typeof s.src == `string` ? e(c) : e(u, -1);
      }),
        n(t, r);
    },
    D = h(s, `alt`, 3, ``),
    O = h(s, `size`, 3, `medium`),
    k = u(null),
    A = v(() => typeof s.src == `string` && s.src.length > 0 && l(k) !== s.src),
    j = v(() => {
      if (typeof s.name != `string` || s.name.trim().length === 0) return ``;
      let e = s.name.trim().split(/\s+/);
      if (e.length === 0) return ``;
      let t = e.at(0),
        n = e.at(-1);
      return (
        (typeof t == `string` && t.length > 0 ? t.charAt(0) : ``) +
        (e.length > 1 && typeof n == `string` && n.length > 0 ? n.charAt(0) : ``)
      ).toUpperCase();
    });
  function M() {
    _(k, s.src ?? null, !0);
  }
  var N = o(),
    P = g(N),
    F = (t) => {
      var r = w(),
        i = d(r);
      E(i),
        e(r),
        p(() => {
          y(r, 1, `avatar avatar-${O() ?? ``} ${s.classes ?? `` ?? ``}`, `svelte-dhoaw2`),
            f(r, `aria-label`, D()),
            f(r, `data-pw`, s.testId),
            f(r, `testid`, s.testId);
        }),
        c(`click`, r, function (...e) {
          s.onclick?.apply(this, e);
        }),
        n(t, r);
    },
    I = (t) => {
      var r = T(),
        i = d(r);
      E(i),
        e(r),
        p(() => {
          y(r, 1, `avatar avatar-${O() ?? ``} ${s.classes ?? `` ?? ``}`, `svelte-dhoaw2`),
            f(r, `role`, D().length > 0 ? `img` : null),
            f(r, `aria-label`, D().length > 0 ? D() : null),
            f(r, `aria-hidden`, D().length === 0 ? `true` : null),
            f(r, `data-pw`, s.testId),
            f(r, `testid`, s.testId);
        }),
        n(t, r);
    };
  i(P, (e) => {
    typeof s.onclick == `function` ? e(F) : e(I, -1);
  }),
    n(r, N),
    a();
}
r([`click`]);
export { E as t };
