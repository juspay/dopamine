import "./kArhq8yi.js";
import {
  $ as e,
  A as t,
  B as n,
  D as r,
  E as i,
  J as a,
  N as o,
  ft as s,
  h as c,
  j as l,
  k as u,
  lt as d,
  nt as f,
  rt as p,
  ut as m,
} from "./CEmUP5mX.js";
var h = o(`<a class="svelte-1jovwxm"> </a>`),
  g = o(`<span class="svelte-1jovwxm"> </span>`),
  _ = o(`<span class="sep svelte-1jovwxm" aria-hidden="true">›</span>`),
  v = o(`<li class="svelte-1jovwxm"><!> <!></li>`),
  y = o(`<nav class="breadcrumbs svelte-1jovwxm" aria-label="Breadcrumb"><ol class="svelte-1jovwxm"></ol></nav>`);
function b(o, b) {
  m(b, !0);
  var x = y(),
    S = e(x);
  i(
    S,
    21,
    () => b.items,
    r,
    (r, i, o) => {
      var d = v(),
        m = e(d),
        y = (e) => {
          var r = h(),
            o = f(r, !0);
          a(() => {
            c(r, `href`, n(i).href), t(o, n(i).label);
          }),
            l(e, r);
        },
        x = (e) => {
          var r = g(),
            s = f(r, !0);
          a(() => {
            c(r, `aria-current`, o === b.items.length - 1 ? `page` : void 0), t(s, n(i).label);
          }),
            l(e, r);
        };
      u(m, (e) => {
        n(i).href && o < b.items.length - 1 ? e(y) : e(x, -1);
      });
      var S = p(m, 2),
        C = (e) => {
          var t = _();
          l(e, t);
        };
      u(S, (e) => {
        o < b.items.length - 1 && e(C);
      }),
        s(d),
        l(r, d);
    },
  ),
    s(S),
    s(x),
    l(o, x),
    d();
}
export { b as t };
