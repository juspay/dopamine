import { H as e, W as t, mt as n, nt as r, t as i, z as a } from "./D8rp-yav.js";
import { t as o } from "./WW4nuTUe.js";
var s = t(`<span class="empty-icon svelte-13862ru" aria-hidden="true"> </span>`);
function c(t, c) {
  let l = (t) => {
      var i = s(),
        o = r(i, !0);
      n(() => a(o, d())), e(t, i);
    },
    u = i(c, `message`, 3, `Nothing here yet.`),
    d = i(c, `icon`, 3, `○`);
  o(t, {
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
