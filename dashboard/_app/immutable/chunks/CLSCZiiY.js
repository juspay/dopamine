import {
  A as e,
  Et as t,
  H as n,
  N as r,
  Tt as i,
  W as a,
  at as o,
  et as s,
  k as c,
  kt as l,
  m as u,
  mt as d,
  nt as f,
  rt as p,
  z as m,
} from "./D8rp-yav.js";
var h = a(`<a class="svelte-1jovwxm"> </a>`),
  g = a(`<span class="svelte-1jovwxm"> </span>`),
  _ = a(`<span class="sep svelte-1jovwxm" aria-hidden="true">›</span>`),
  v = a(`<li class="svelte-1jovwxm"><!> <!></li>`),
  y = a(`<nav class="breadcrumbs svelte-1jovwxm" aria-label="Breadcrumb"><ol class="svelte-1jovwxm"></ol></nav>`);
function b(a, b) {
  t(b, !0);
  var x = y(),
    S = s(x);
  c(
    S,
    21,
    () => b.items,
    e,
    (e, t, i) => {
      var a = v(),
        c = s(a),
        y = (e) => {
          var r = h(),
            i = f(r, !0);
          d(() => {
            u(r, `href`, o(t).href), m(i, o(t).label);
          }),
            n(e, r);
        },
        x = (e) => {
          var r = g(),
            a = f(r, !0);
          d(() => {
            u(r, `aria-current`, i === b.items.length - 1 ? `page` : void 0), m(a, o(t).label);
          }),
            n(e, r);
        };
      r(c, (e) => {
        o(t).href && i < b.items.length - 1 ? e(y) : e(x, -1);
      });
      var S = p(c, 2),
        C = (e) => {
          var t = _();
          n(e, t);
        };
      r(S, (e) => {
        i < b.items.length - 1 && e(C);
      }),
        l(a),
        n(e, a);
    },
  ),
    l(S),
    l(x),
    n(a, x),
    i();
}
export { b as t };
