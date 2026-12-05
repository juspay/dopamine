import {
  Et as e,
  H as t,
  Ot as n,
  Tt as r,
  W as i,
  X as a,
  at as o,
  bt as s,
  c,
  et as l,
  ht as u,
  kt as d,
  m as f,
  mt as p,
  p as m,
  rt as h,
  t as g,
  vt as _,
} from "./D8rp-yav.js";
import { t as v } from "./Bv_HcChB.js";
var y = i(
  `<form class="search-box svelte-1o0c7a1" role="search"><span class="search-icon svelte-1o0c7a1" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.35-4.35"></path></svg></span> <input class="search-input svelte-1o0c7a1" type="search" name="q" aria-label="Search" autocomplete="off" spellcheck="false"/> <button class="search-submit svelte-1o0c7a1" type="submit" aria-label="Submit search"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"></path></svg></button></form>`,
);
function b(i, b) {
  e(b, !0);
  let x = g(b, `placeholder`, 3, `Search videos, tools, creators…`),
    S = g(b, `initialValue`, 3, ``),
    C = s(``);
  u(() => {
    _(C, S());
  });
  function w(e) {
    e.preventDefault();
    let t = o(C).trim();
    t && (b.onSubmit ? b.onSubmit(t) : v(`/search?q=` + encodeURIComponent(t)));
  }
  var T = y(),
    E = h(l(T), 2);
  m(E),
    n(2),
    d(T),
    p(() => f(E, `placeholder`, x())),
    a(`submit`, T, w),
    c(
      E,
      () => o(C),
      (e) => _(C, e),
    ),
    t(i, T),
    r();
}
export { b as t };
