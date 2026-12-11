import {
  A as e,
  At as t,
  Et as n,
  H as r,
  N as i,
  Tt as a,
  W as o,
  at as s,
  et as c,
  k as l,
  m as u,
  mt as d,
  nt as f,
  rt as p,
  z as m,
} from "./BKwz_nvs.js";
var h = o(`<a class="svelte-1jovwxm"> </a>`),
  g = o(`<span class="svelte-1jovwxm"> </span>`),
  _ = o(`<span class="sep svelte-1jovwxm" aria-hidden="true">›</span>`),
  v = o(`<li class="svelte-1jovwxm"><!> <!></li>`),
  y = o(`<nav class="breadcrumbs svelte-1jovwxm" aria-label="Breadcrumb"><ol class="svelte-1jovwxm"></ol></nav>`);
function b(o, b) {
  n(b, !0);
  var x = y(),
    S = c(x);
  l(
    S,
    21,
    () => b.items,
    e,
    (e, n, a) => {
      var o = v(),
        l = c(o),
        y = (e) => {
          var t = h(),
            i = f(t, !0);
          d(() => {
            u(t, `href`, s(n).href), m(i, s(n).label);
          }),
            r(e, t);
        },
        x = (e) => {
          var t = g(),
            i = f(t, !0);
          d(() => {
            u(t, `aria-current`, a === b.items.length - 1 ? `page` : void 0), m(i, s(n).label);
          }),
            r(e, t);
        };
      i(l, (e) => {
        s(n).href && a < b.items.length - 1 ? e(y) : e(x, -1);
      });
      var S = p(l, 2),
        C = (e) => {
          var t = _();
          r(e, t);
        };
      i(S, (e) => {
        a < b.items.length - 1 && e(C);
      }),
        t(o),
        r(e, o);
    },
  ),
    t(S),
    t(x),
    r(o, x),
    a();
}
export { b as t };
