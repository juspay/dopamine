import {
  $ as e,
  A as t,
  B as n,
  I as r,
  J as i,
  L as a,
  M as o,
  N as s,
  ct as c,
  et as l,
  ft as u,
  h as d,
  i as f,
  j as p,
  k as m,
  lt as h,
  rt as g,
  ut as _,
} from "./CEmUP5mX.js";
import { t as v } from "./BKmOIGat.js";
import "./kArhq8yi.js";
import "./gl8m3vlw.js";
import { n as y } from "./0vcjkheO.js";
function b(e, t) {
  _(t, !0);
  let r = f(t, `size`, 3, `sm`);
  function i(e) {
    e.stopPropagation(), t.onclick ? t.onclick(e) : v(`/tag/` + encodeURIComponent(t.tag));
  }
  {
    let a = c(() => (t.tag.startsWith(`#`) ? t.tag : `#` + t.tag));
    y(e, {
      get label() {
        return n(a);
      },
      get size() {
        return r();
      },
      onclick: i,
    });
  }
  h();
}
var x = s(`<a class="creator-link svelte-11cl8ko"><span class="at svelte-11cl8ko" aria-hidden="true">@</span> </a>`),
  S = s(`<span class="creator-link creator-unknown svelte-11cl8ko" title="Unknown creator">unknown</span>`);
function C(n, r) {
  _(r, !0);
  function s(e) {
    e.stopPropagation(), r.onclick && r.onclick(e);
  }
  var c = o(),
    f = l(c),
    v = (n) => {
      var o = x(),
        c = g(e(o), 1, !0);
      u(o),
        i(
          (e) => {
            d(o, `href`, e), d(o, `title`, r.fullName || r.name), t(c, r.name);
          },
          [() => `/creator/` + encodeURIComponent(r.name)],
        ),
        a(`click`, o, s),
        p(n, o);
    },
    y = (e) => {
      var t = S();
      p(e, t);
    };
  m(f, (e) => {
    r.name ? e(v) : e(y, -1);
  }),
    p(n, c),
    h();
}
r([`click`]);
export { b as n, C as t };
