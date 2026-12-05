import "./kArhq8yi.js";
import { t as e } from "./BKmOIGat.js";
import {
  $ as t,
  B as n,
  J as r,
  N as i,
  R as a,
  Y as o,
  at as s,
  d as c,
  dt as l,
  ft as u,
  h as d,
  i as f,
  j as p,
  lt as m,
  m as h,
  ot as g,
  rt as _,
  ut as v,
} from "./CEmUP5mX.js";
import "./gl8m3vlw.js";
var y = i(
  `<form class="search-box svelte-1o0c7a1" role="search"><span class="search-icon svelte-1o0c7a1" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.35-4.35"></path></svg></span> <input class="search-input svelte-1o0c7a1" type="search" name="q" aria-label="Search" autocomplete="off" spellcheck="false"/> <button class="search-submit svelte-1o0c7a1" type="submit" aria-label="Submit search"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"></path></svg></button></form>`,
);
function b(i, b) {
  v(b, !0);
  let x = f(b, `placeholder`, 3, `Search videos, tools, creators…`),
    S = f(b, `initialValue`, 3, ``),
    C = g(``);
  o(() => {
    s(C, S());
  });
  function w(t) {
    t.preventDefault();
    let r = n(C).trim();
    r && (b.onSubmit ? b.onSubmit(r) : e(`/search?q=` + encodeURIComponent(r)));
  }
  var T = y(),
    E = _(t(T), 2);
  h(E),
    l(2),
    u(T),
    r(() => d(E, `placeholder`, x())),
    a(`submit`, T, w),
    c(
      E,
      () => n(C),
      (e) => s(C, e),
    ),
    p(i, T),
    m();
}
export { b as t };
