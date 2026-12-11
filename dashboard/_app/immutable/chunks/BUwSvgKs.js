import { Et as e, Tt as t, at as n, t as r, wt as i } from "./BKwz_nvs.js";
import { n as a } from "./DaeDngYe.js";
import { t as o } from "./DRB6VaTA.js";
function s(s, c) {
  e(c, !0);
  let l = r(c, `size`, 3, `sm`);
  function u(e) {
    e.stopPropagation(), c.onclick ? c.onclick(e) : o(`/project/` + encodeURIComponent(c.project));
  }
  {
    let e = i(() => `→ ` + c.project);
    a(s, {
      get label() {
        return n(e);
      },
      get size() {
        return l();
      },
      onclick: u,
    });
  }
  t();
}
export { s as t };
