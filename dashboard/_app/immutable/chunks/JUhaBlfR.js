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
  et as l,
  kt as u,
  m as d,
  mt as f,
  rt as p,
  t as m,
  tt as h,
  wt as g,
  z as _,
} from "./D8rp-yav.js";
import { t as v } from "./Bv_HcChB.js";
import { n as y } from "./DjyBsSpb.js";
function b(t, n) {
  e(n, !0);
  let r = m(n, `size`, 3, `sm`);
  function a(e) {
    e.stopPropagation(), n.onclick ? n.onclick(e) : v(`/tag/` + encodeURIComponent(n.tag));
  }
  {
    let e = g(() => (n.tag.startsWith(`#`) ? n.tag : `#` + n.tag));
    y(t, {
      get label() {
        return c(e);
      },
      get size() {
        return r();
      },
      onclick: a,
    });
  }
  i();
}
var x = o(`<a class="creator-link svelte-11cl8ko"><span class="at svelte-11cl8ko" aria-hidden="true">@</span> </a>`),
  S = o(`<span class="creator-link creator-unknown svelte-11cl8ko" title="Unknown creator">unknown</span>`);
function C(n, o) {
  e(o, !0);
  function c(e) {
    e.stopPropagation(), o.onclick && o.onclick(e);
  }
  var m = a(),
    g = h(m),
    v = (e) => {
      var n = x(),
        r = p(l(n), 1, !0);
      u(n),
        f(
          (e) => {
            d(n, `href`, e), d(n, `title`, o.fullName || o.name), _(r, o.name);
          },
          [() => `/creator/` + encodeURIComponent(o.name)],
        ),
        s(`click`, n, c),
        t(e, n);
    },
    y = (e) => {
      var n = S();
      t(e, n);
    };
  r(g, (e) => {
    o.name ? e(v) : e(y, -1);
  }),
    t(n, m),
    i();
}
n([`click`]);
export { b as n, C as t };
