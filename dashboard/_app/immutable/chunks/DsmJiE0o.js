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
  et as u,
  m as d,
  mt as f,
  rt as p,
  t as m,
  tt as h,
  wt as g,
  z as _,
} from "./BKwz_nvs.js";
import { t as v } from "./DRB6VaTA.js";
import { n as y } from "./DaeDngYe.js";
function b(e, n) {
  t(n, !0);
  let r = m(n, `size`, 3, `sm`);
  function i(e) {
    e.stopPropagation(), n.onclick ? n.onclick(e) : v(`/tag/` + encodeURIComponent(n.tag));
  }
  {
    let t = g(() => (n.tag.startsWith(`#`) ? n.tag : `#` + n.tag));
    y(e, {
      get label() {
        return l(t);
      },
      get size() {
        return r();
      },
      onclick: i,
    });
  }
  a();
}
var x = s(`<a class="creator-link svelte-11cl8ko"><span class="at svelte-11cl8ko" aria-hidden="true">@</span> </a>`),
  S = s(`<span class="creator-link creator-unknown svelte-11cl8ko" title="Unknown creator">unknown</span>`);
function C(r, s) {
  t(s, !0);
  function l(e) {
    e.stopPropagation(), s.onclick && s.onclick(e);
  }
  var m = o(),
    g = h(m),
    v = (t) => {
      var r = x(),
        i = p(u(r), 1, !0);
      e(r),
        f(
          (e) => {
            d(r, `href`, e), d(r, `title`, s.fullName || s.name), _(i, s.name);
          },
          [() => `/creator/` + encodeURIComponent(s.name)],
        ),
        c(`click`, r, l),
        n(t, r);
    },
    y = (e) => {
      var t = S();
      n(e, t);
    };
  i(g, (e) => {
    s.name ? e(v) : e(y, -1);
  }),
    n(r, m),
    a();
}
r([`click`]);
export { b as n, C as t };
