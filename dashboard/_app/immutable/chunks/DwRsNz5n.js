import "./kArhq8yi.js";
import { t as e } from "./BKmOIGat.js";
import { B as t, ct as n, i as r, lt as i, ut as a } from "./CEmUP5mX.js";
import { n as o } from "./0vcjkheO.js";
import "./gl8m3vlw.js";
function s(s, c) {
  a(c, !0);
  let l = r(c, `size`, 3, `sm`);
  function u(t) {
    t.stopPropagation(), c.onclick ? c.onclick(t) : e(`/project/` + encodeURIComponent(c.project));
  }
  {
    let e = n(() => `→ ` + c.project);
    o(s, {
      get label() {
        return t(e);
      },
      get size() {
        return l();
      },
      onclick: u,
    });
  }
  i();
}
export { s as t };
