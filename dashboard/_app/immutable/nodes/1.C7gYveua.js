import "../chunks/kArhq8yi.js";
import { A as e, J as t, N as n, et as r, j as i, lt as a, nt as o, rt as s, ut as c } from "../chunks/CEmUP5mX.js";
import { a as l, i as u, r as d } from "../chunks/BKmOIGat.js";
var f = {
  get data() {
    return l.data;
  },
  get error() {
    return l.error;
  },
  get form() {
    return l.form;
  },
  get params() {
    return l.params;
  },
  get route() {
    return l.route;
  },
  get state() {
    return l.state;
  },
  get status() {
    return l.status;
  },
  get url() {
    return l.url;
  },
};
Object.defineProperty(
  {
    get from() {
      return u.current ? u.current.from : null;
    },
    get to() {
      return u.current ? u.current.to : null;
    },
    get type() {
      return u.current ? u.current.type : null;
    },
    get willUnload() {
      return u.current ? u.current.willUnload : null;
    },
    get delta() {
      return u.current ? u.current.delta : null;
    },
    get complete() {
      return u.current ? u.current.complete : null;
    },
  },
  "current",
  {
    get() {
      throw Error(`Replace navigating.current.<prop> with navigating.<prop>`);
    },
  },
),
  d.updated.check;
var p = f,
  m = n(`<h1> </h1> <p> </p>`, 1);
function h(n, l) {
  c(l, !0);
  var u = m(),
    d = r(u),
    f = o(d, !0),
    h = s(d, 2),
    g = o(h, !0);
  t(() => {
    e(f, p.status), e(g, p.error?.message);
  }),
    i(n, u),
    a();
}
export { h as component };
