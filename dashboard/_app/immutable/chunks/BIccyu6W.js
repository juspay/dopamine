import "./kArhq8yi.js";
import { A as e, J as t, N as n, i as r, j as i, nt as a } from "./CEmUP5mX.js";
import { n as o } from "./CoKja0Ud.js";
var s = n(`<span class="empty-icon svelte-13862ru" aria-hidden="true"> </span>`);
function c(n, c) {
  let l = (n) => {
      var r = s(),
        o = a(r, !0);
      t(() => e(o, d())), i(n, r);
    },
    u = r(c, `message`, 3, `Nothing here yet.`),
    d = r(c, `icon`, 3, `○`);
  o(n, {
    get title() {
      return u();
    },
    description: ``,
    get icon() {
      return l;
    },
  });
}
export { c as t };
