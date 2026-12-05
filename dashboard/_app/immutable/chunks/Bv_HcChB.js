import { payload as e } from "../entry/payload.DSmR2FwN.js";
import {
  D as t,
  Dt as n,
  Et as r,
  F as i,
  H as a,
  L as o,
  N as s,
  R as c,
  Tt as l,
  U as u,
  V as d,
  W as f,
  a as p,
  at as m,
  bt as h,
  et as g,
  kt as _,
  mt as v,
  ot as y,
  q as ee,
  rt as b,
  st as x,
  t as te,
  tt as S,
  vt as C,
  wt as ne,
  z as re,
} from "./D8rp-yav.js";
import {
  a as ie,
  c as ae,
  d as oe,
  i as se,
  l as ce,
  n as w,
  o as le,
  r as T,
  s as ue,
  t as E,
  u as D,
} from "./DAy10oIx.js";
function de(e) {
  try {
    e();
  } catch (e) {
    return e;
  }
}
var fe = class {
    constructor(e) {
      (this.status = e.status), (this.body = e);
    }
    toString() {
      return JSON.stringify(this.body);
    }
  },
  pe = class extends fe {},
  me = class {
    constructor(e, t) {
      try {
        new Headers({ location: t });
      } catch {
        throw Error(
          `Invalid redirect location ${JSON.stringify(t)}: this string contains characters that cannot be used in HTTP headers`,
        );
      }
      (this.status = e), (this.location = t);
    }
  },
  he = class extends Error {
    constructor(e, t, n) {
      super(n), (this.status = e), (this.text = t);
    }
  };
new TextEncoder(), new TextDecoder();
var ge = 2 ** 32 - 1,
  _e = ge - 1,
  ve = class extends Error {
    constructor(e, t, n, r) {
      super(e), (this.name = `DevalueError`), (this.path = t.join(``)), (this.value = n), (this.root = r);
    }
  },
  ye = Symbol();
function be(e, t) {
  let n = [];
  for (let r = 0; r < e.length; r += 1) {
    let i = e[r];
    i === ye ? n.push(`.get(${t(e[++r])})`) : typeof i == `number` ? n.push(`[${i}]`) : n.push(Ie(i));
  }
  return n;
}
var xe = Object.getOwnPropertyNames(Object.prototype).sort().join(`\0`);
function Se(e) {
  let t = Object.getPrototypeOf(e);
  return (
    t === Object.prototype ||
    t === null ||
    Object.getPrototypeOf(t) === null ||
    Object.getOwnPropertyNames(t).sort().join(`\0`) === xe
  );
}
function Ce(e) {
  return Object.prototype.toString.call(e).slice(8, -1);
}
function we(e) {
  return typeof Buffer < `u` && Buffer.isBuffer(e);
}
var Te = /["<\\\u0000-\u001f\u2028\u2029]/,
  Ee = /[\ud800-\udfff]/,
  De = typeof String.prototype.isWellFormed == `function` ? (e) => e.isWellFormed() : (e) => !Ee.test(e),
  Oe = /[<\u2028\u2029]/g,
  ke = { "<": `\\u003C`, "\u2028": `\\u2028`, "\u2029": `\\u2029` };
function Ae(e) {
  return ke[e];
}
function O(e) {
  return !Te.test(e) && De(e) ? `"${e}"` : JSON.stringify(e).replace(Oe, Ae);
}
var je = 64,
  Me = new Map();
function Ne(e) {
  if (e.length > je) return O(e);
  let t = Me.get(e);
  return t === void 0 && (Me.size >= 1024 && Me.clear(), (t = O(e)), Me.set(e, t)), t;
}
function Pe(e) {
  let t = Object.getOwnPropertySymbols(e);
  return t.length === 0 ? t : t.filter((t) => Object.getOwnPropertyDescriptor(e, t)?.enumerable);
}
var Fe = /^[a-zA-Z_$][a-zA-Z_$0-9]*$/;
function Ie(e) {
  return Fe.test(e) ? `.` + e : `[` + JSON.stringify(e) + `]`;
}
function Le(e) {
  return !(!Number.isInteger(e) || e < 0 || e > _e);
}
function Re(e) {
  return !(!Number.isInteger(e) || e < 0 || e > ge);
}
function ze(e) {
  if (e.length === 0 || (e.length > 1 && e.charCodeAt(0) === 48)) return !1;
  for (let t = 0; t < e.length; t++) {
    let n = e.charCodeAt(t);
    if (n < 48 || n > 57) return !1;
  }
  return Le(+e);
}
function Be(e) {
  for (var t = e.length - 1; t >= 0 && !ze(e[t]); t--);
  return t + 1;
}
function Ve(e) {
  let t = Object.keys(e);
  return (t.length = Be(t)), t;
}
function He(e) {
  return new Uint8Array(e).toBase64();
}
function Ue(e) {
  return Uint8Array.fromBase64(e).buffer;
}
function We(e) {
  return Buffer.from(e).toString(`base64`);
}
function Ge(e) {
  return Uint8Array.from(Buffer.from(e, `base64`)).buffer;
}
function Ke(e) {
  let t = new Uint8Array(e),
    n = ``,
    r = 32768;
  for (let e = 0; e < t.length; e += r) {
    let i = t.subarray(e, e + r);
    n += String.fromCharCode.apply(null, i);
  }
  return btoa(n);
}
function qe(e) {
  let t = atob(e),
    n = t.length,
    r = new Uint8Array(n);
  for (let e = 0; e < n; e++) r[e] = t.charCodeAt(e);
  return r.buffer;
}
var Je = typeof Uint8Array.fromBase64 == `function`,
  Ye = typeof process == `object` && process.versions?.node !== void 0,
  Xe = Je ? He : Ye ? We : Ke,
  Ze = Je ? Ue : Ye ? Ge : qe;
function Qe(e, t) {
  if (!t) return e;
  let n = {};
  for (let r of Object.keys(e)) n[r] = t[r] ?? e[r];
  return n;
}
var $e = Object.freeze({ kind: `not-plain` }),
  et = Object.freeze({ kind: `symbol-keys` }),
  tt = Object.freeze({
    identify: (e) => e,
    typeOf: (e) => (e === null ? `null` : typeof e),
    toPrimitive: (e) => e,
    tagOf: (e) => Ce(e),
    isThenable: (e) => typeof e.then == `function`,
    toPromise: (e) => Promise.resolve(e),
    unbox: (e) => e.valueOf(),
    toISOString: (e) => (isNaN(e.getDate()) ? `` : e.toISOString()),
    toStringValue: (e) => e.toString(),
    regExpInfo: (e) => ({ source: e.source, flags: e.flags }),
    valuesOf: (e) => e,
    entriesOf: (e) => e,
    viewInfo: (e) => (
      we(e) && (e = new Uint8Array(e)),
      {
        buffer: e.buffer,
        byteOffset: e.byteOffset,
        byteLength: e.byteLength,
        length: e.length,
        bufferByteLength: e.buffer.byteLength,
      }
    ),
    toArrayBuffer: (e) => e,
    lengthOf: (e) => e.length,
    hasOwn: (e, t) => Object.hasOwn(e, t),
    indicesOf: (e) => Ve(e),
    shapeOf: (e) =>
      Se(e)
        ? Pe(e).length > 0
          ? et
          : { kind: Object.getPrototypeOf(e) === null ? `null-proto` : `plain`, keys: Object.keys(e) }
        : $e,
    get: (e, t) => e[t],
  }),
  nt = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, `byteLength`)?.get,
  rt =
    typeof SharedArrayBuffer > `u`
      ? void 0
      : Object.getOwnPropertyDescriptor(SharedArrayBuffer.prototype, `byteLength`)?.get,
  it = Object.freeze({
    fromPrimitive: (e) => e,
    fromISOString: (e) => new Date(e),
    fromStringValue: (e, t) =>
      e === `URL` ? new URL(t) : e === `URLSearchParams` ? new URLSearchParams(t) : Temporal[e.slice(9)].from(t),
    fromArrayBuffer: (e) => e,
    fromRegExpInfo: (e, t) => new RegExp(e, t),
    fromViewInfo: (e, t, n, r) => {
      try {
        nt.call(t);
      } catch (e) {
        if (!rt) throw e;
        rt.call(t);
      }
      let i = globalThis[e];
      return n === void 0 ? new i(t) : new i(t, n, r);
    },
    box: (e) => Object(e),
    createArray: (e) => Array(e),
    createSparseArray: (e) => {
      let t = [];
      return (t[_e] = void 0), delete t[_e], (t.length = e), t;
    },
    createObject: () => ({}),
    createNullPrototypeObject: () => Object.create(null),
    createSet: () => new Set(),
    createMap: () => new Map(),
    set: (e, t, n) => {
      e[t] = n;
    },
    addValue: (e, t) => {
      e.add(t);
    },
    addEntry: (e, t, n) => {
      e.set(t, n);
    },
  });
function k() {
  throw Error(`Invalid input`);
}
function at(e, t, n) {
  return ot(JSON.parse(e), t, n);
}
function ot(e, t, n) {
  let r = Qe(it, n?.operations);
  if (typeof e == `number`) return c(e, !0);
  (Array.isArray(e) && e.length !== 0) || k();
  let i = e,
    a = Array(i.length),
    o = null;
  function s(e) {
    return (!Le(e) || e >= i.length) && k(), i[e];
  }
  function c(e, n = !1) {
    if (e === -1) return r.fromPrimitive(void 0);
    if (e === -3) return r.fromPrimitive(NaN);
    if (e === -4) return r.fromPrimitive(1 / 0);
    if (e === -5) return r.fromPrimitive(-1 / 0);
    if (e === -6) return r.fromPrimitive(-0);
    if (((n || typeof e != `number`) && k(), e in a)) return a[e];
    e >= i.length && k();
    let l = i[e];
    if (!l || typeof l != `object`) a[e] = r.fromPrimitive(l);
    else if (Array.isArray(l)) {
      if (typeof l[0] == `string`) {
        let n = l[0],
          u = t && Object.hasOwn(t, n) ? t[n] : void 0;
        if (u) {
          let t = l[1];
          if ((typeof t != `number` && (t = i.push(l[1]) - 1), Object.hasOwn(a, t))) return (a[e] = u(a[t]));
          if (((o ??= new Set()), o.has(t))) throw Error(`Invalid circular reference`);
          return o.add(t), (a[e] = u(c(t))), o.delete(t), a[e];
        }
        switch (n) {
          case `Date`:
            a[e] = r.fromISOString(l[1]);
            break;
          case `Set`:
            let t = r.createSet();
            a[e] = t;
            for (let e = 1; e < l.length; e += 1) r.addValue(t, c(l[e]));
            break;
          case `Map`:
            let i = r.createMap();
            a[e] = i;
            for (let e = 1; e < l.length; e += 2) r.addEntry(i, c(l[e]), c(l[e + 1]));
            break;
          case `RegExp`:
            a[e] = r.fromRegExpInfo(l[1], l[2]);
            break;
          case `Object`: {
            let t = l[1];
            if (t !== -3 && t !== -4 && t !== -5 && t !== -6) {
              let e = s(t),
                n = Array.isArray(e) && e[0] === `BigInt`;
              (e !== void 0 && typeof e != `object`) || n || k();
            }
            a[e] = r.box(c(t));
            break;
          }
          case `BigInt`:
            a[e] = r.fromPrimitive(BigInt(l[1]));
            break;
          case `null`:
            let o = r.createNullPrototypeObject();
            a[e] = o;
            for (let e = 1; e < l.length; e += 2) {
              let t = l[e];
              if (typeof t != `string`) throw Error(`Cannot parse an object with a non-string key`);
              if (t === `__proto__`) throw Error("Cannot parse an object with a `__proto__` property");
              r.set(o, t, c(l[e + 1]));
            }
            break;
          case `Int8Array`:
          case `Uint8Array`:
          case `Uint8ClampedArray`:
          case `Int16Array`:
          case `Uint16Array`:
          case `Float16Array`:
          case `Int32Array`:
          case `Uint32Array`:
          case `Float32Array`:
          case `Float64Array`:
          case `BigInt64Array`:
          case `BigUint64Array`:
          case `DataView`: {
            let t = l[1],
              i = s(t);
            (Array.isArray(i) && i[0] === `ArrayBuffer`) || k();
            let o = c(t);
            a[e] = r.fromViewInfo(n, o, l[2], l[3]);
            break;
          }
          case `ArrayBuffer`: {
            let t = l[1];
            if (typeof t != `string`) throw Error(`Invalid ArrayBuffer encoding`);
            a[e] = r.fromArrayBuffer(Ze(t));
            break;
          }
          case `URL`:
          case `URLSearchParams`:
          case `Temporal.Duration`:
          case `Temporal.Instant`:
          case `Temporal.PlainDate`:
          case `Temporal.PlainTime`:
          case `Temporal.PlainDateTime`:
          case `Temporal.PlainMonthDay`:
          case `Temporal.PlainYearMonth`:
          case `Temporal.ZonedDateTime`:
            a[e] = r.fromStringValue(n, l[1]);
            break;
          default:
            throw Error(`Unknown type ${n}`);
        }
      } else if (l[0] === -7) {
        let t = l[1];
        Re(t) || k();
        let n = r.createSparseArray(t);
        a[e] = n;
        for (let e = 2; e < l.length; e += 2) {
          let i = l[e];
          (!Le(i) || i >= t) && k(), r.set(n, i, c(l[e + 1]));
        }
      } else {
        let t = r.createArray(l.length);
        a[e] = t;
        for (let e = 0; e < l.length; e += 1) {
          let n = l[e];
          n !== -2 && r.set(t, e, c(n));
        }
      }
    } else {
      let t = r.createObject();
      a[e] = t;
      for (let e of Object.keys(l)) {
        if (e === `__proto__`) throw Error("Cannot parse an object with a `__proto__` property");
        r.set(t, e, c(l[e]));
      }
    }
    return a[e];
  }
  return c(0);
}
function st(e, t, n) {
  let r = ct(!1, e, t, n);
  return typeof r == `string` ? r : `[${r.join(`,`)}]`;
}
function ct(e, t, n, r) {
  let i = Qe(tt, r?.operations),
    a = [],
    o = new Map(),
    s = [];
  if (n) for (let e of Object.getOwnPropertyNames(n)) s.push({ key: e, fn: n[e] });
  let c = [],
    l = 0;
  function u(e, n) {
    throw new ve(
      e,
      be(c, (e) => {
        let t = i.typeOf(e);
        return t !== `object` && t !== `function` && t !== `symbol` ? lt(i.toPrimitive(e)) : `...`;
      }),
      n,
      t,
    );
  }
  function d(t, n) {
    let r = i.typeOf(t);
    if (r === `undefined`) return -1;
    let f;
    if (r === `number`) {
      if (((f = i.toPrimitive(t)), Number.isNaN(f))) return -3;
      if (f === 1 / 0) return -4;
      if (f === -1 / 0) return -5;
      if (f === 0 && 1 / f < 0) return -6;
    }
    let p = i.identify(t);
    if (o.has(p)) return o.get(p);
    (n ??= l++), o.set(p, n);
    for (let { key: e, fn: r } of s) {
      let i = r(t);
      if (i) return (a[n] = `["${e}",${d(i)}]`), n;
    }
    r === `function`
      ? u(`Cannot stringify a function`, t)
      : r === `symbol` && u(`Cannot stringify a Symbol primitive`, t);
    let m = ``;
    if (r !== `object`) m = lt(r === `number` ? f : i.toPrimitive(t));
    else if (i.isThenable(t)) {
      e || u(`Cannot stringify a Promise or thenable — use stringifyAsync instead`, t);
      let r = c.slice();
      (m = i.toPromise(t).then((e) => {
        c = r;
        let t = d(e, n);
        t < 0 && (a[n] = t);
      })),
        m.catch(() => {});
    } else {
      let e = i.tagOf(t);
      switch (e) {
        case `Number`:
        case `String`:
        case `Boolean`:
        case `BigInt`:
          m = `["Object",${d(i.unbox(t))}]`;
          break;
        case `Date`:
          m = `["Date","${i.toISOString(t)}"]`;
          break;
        case `URL`:
          m = `["URL",${O(i.toStringValue(t))}]`;
          break;
        case `URLSearchParams`:
          m = `["URLSearchParams",${O(i.toStringValue(t))}]`;
          break;
        case `RegExp`:
          let { source: n, flags: r } = i.regExpInfo(t);
          m = r ? `["RegExp",${O(n)},"${r}"]` : `["RegExp",${O(n)}]`;
          break;
        case `Array`: {
          let e = !1,
            n = i.lengthOf(t);
          m = `[`;
          for (let r = 0; r < n; r += 1)
            if ((r > 0 && (m += `,`), i.hasOwn(t, r))) c.push(r), (m += d(i.get(t, r))), c.pop();
            else if (e) m += -2;
            else {
              let r = i.indicesOf(t),
                a = r.length,
                o = String(n).length;
              if ((n - a) * 3 > 4 + o + a * (o + 1)) {
                m = `[-7,` + n;
                for (let e = 0; e < r.length; e++) {
                  let n = r[e];
                  c.push(+n), (m += `,` + n + `,` + d(i.get(t, n))), c.pop();
                }
                break;
              }
              (e = !0), (m += -2);
            }
          m += `]`;
          break;
        }
        case `Set`:
          m = `["Set"`;
          for (let e of i.valuesOf(t)) m += `,${d(e)}`;
          m += `]`;
          break;
        case `Map`:
          m = `["Map"`;
          for (let [e, n] of i.entriesOf(t)) c.push(ye, e), (m += `,${d(e)},${d(n)}`), c.pop(), c.pop();
          m += `]`;
          break;
        case `Int8Array`:
        case `Uint8Array`:
        case `Uint8ClampedArray`:
        case `Int16Array`:
        case `Uint16Array`:
        case `Float16Array`:
        case `Int32Array`:
        case `Uint32Array`:
        case `Float32Array`:
        case `Float64Array`:
        case `BigInt64Array`:
        case `BigUint64Array`: {
          let n = i.viewInfo(t);
          (m = `["` + e + `",` + d(n.buffer)),
            n.byteLength !== n.bufferByteLength && (m += `,${n.byteOffset},${n.length}`),
            (m += `]`);
          break;
        }
        case `DataView`: {
          let n = i.viewInfo(t);
          (m = `["` + e + `",` + d(n.buffer)),
            n.byteLength !== n.bufferByteLength && (m += `,${n.byteOffset},${n.byteLength}`),
            (m += `]`);
          break;
        }
        case `ArrayBuffer`:
          m = `["ArrayBuffer","${Xe(i.toArrayBuffer(t))}"]`;
          break;
        case `Temporal.Duration`:
        case `Temporal.Instant`:
        case `Temporal.PlainDate`:
        case `Temporal.PlainTime`:
        case `Temporal.PlainDateTime`:
        case `Temporal.PlainMonthDay`:
        case `Temporal.PlainYearMonth`:
        case `Temporal.ZonedDateTime`:
          m = `["${e}",${O(i.toStringValue(t))}]`;
          break;
        default: {
          let e = i.shapeOf(t);
          if (
            (e.kind === `not-plain` && u(`Cannot stringify arbitrary non-POJOs`, t),
            e.kind === `symbol-keys` && u(`Cannot stringify POJOs with symbolic keys`, t),
            e.kind === `null-proto`)
          ) {
            m = `["null"`;
            for (let n of e.keys)
              n === `__proto__` && u(`Cannot stringify objects with __proto__ keys`, t),
                c.push(n),
                (m += `,${Ne(n)},${d(i.get(t, n))}`),
                c.pop();
            m += `]`;
          } else {
            m = `{`;
            let n = !1;
            for (let r of e.keys)
              r === `__proto__` && u(`Cannot stringify objects with __proto__ keys`, t),
                n && (m += `,`),
                (n = !0),
                c.push(r),
                (m += `${Ne(r)}:${d(i.get(t, r))}`),
                c.pop();
            m += `}`;
          }
        }
      }
    }
    return (a[n] = m), n;
  }
  let f = d(t);
  return f < 0 ? `${f}` : a;
}
function lt(e) {
  let t = typeof e;
  return t === `string`
    ? O(e)
    : e === void 0
      ? `-1`
      : e === 0 && 1 / e < 0
        ? `-6`
        : t === `bigint`
          ? `["BigInt","${e}"]`
          : String(e);
}
var ut = () => {
    throw Error(``);
  },
  A = () => {
    throw Error(``);
  },
  dt = {},
  ft = {};
function pt(e) {
  let t = Object.entries(e);
  t.length,
    (dt = Object.fromEntries(t.map(([e, t]) => [e, t.encode]))),
    (ft = Object.fromEntries(t.map(([e, t]) => [e, t.decode]))),
    (ut = (e) => st(e, dt)),
    (A = (e) => at(e, ft));
}
function mt(e, t) {
  return e + `/` + t;
}
window.fetch;
function ht({ nodes: e, server_loads: t, dictionary: n, matchers: r }) {
  let i = new Set(t);
  return Object.entries(n).map(([t, [n, i, s]]) => {
    let { pattern: c, params: l } = ce(t),
      u = {
        id: t,
        exec: (e) => {
          let t = c.exec(e);
          if (t) return ae(t, l, r);
        },
        errors: [1, ...(s || [])].map((t) => e[t]),
        layouts: [0, ...(i || [])].map(o),
        leaf: a(n),
      };
    return (u.errors.length = u.layouts.length = Math.max(u.errors.length, u.layouts.length)), u;
  });
  function a(t) {
    let n = t < 0;
    return n && (t = ~t), [n, e[t]];
  }
  function o(t) {
    return t === void 0 ? t : [i.has(t), e[t]];
  }
}
function gt(e, t = JSON.parse) {
  try {
    return t(sessionStorage[e]);
  } catch {}
}
function _t(e, t, n = JSON.stringify) {
  let r = n(t);
  try {
    sessionStorage[e] = r;
  } catch {}
}
var vt = `sveltekit:snapshot`,
  yt = `sveltekit:navigation-snapshot`,
  bt = `sveltekit:history-info`,
  j = `sveltekit:metadata`,
  M = { tap: 1, hover: 2, viewport: 3, eager: 4, false: -1 },
  xt = location.origin;
function St(e) {
  if (e instanceof URL) return e;
  let t = document.baseURI;
  if (!t) {
    let e = document.getElementsByTagName(`base`);
    t = e.length ? e[0].href : document.URL;
  }
  return new URL(e, t);
}
function Ct() {
  return { x: pageXOffset, y: pageYOffset };
}
function N(e, t) {
  return e.getAttribute(`data-sveltekit-${t}`);
}
var wt = { ...M, "": M.hover };
function Tt(e) {
  let t = e.assignedSlot ?? e.parentNode;
  return t?.nodeType === 11 && (t = t.host), t;
}
function Et(e, t) {
  for (; e && e !== t; ) {
    if ((e instanceof HTMLAnchorElement || e instanceof SVGAElement) && e.hasAttribute(`href`)) return e;
    e = Tt(e);
  }
}
function Dt(e, t, n) {
  let r;
  try {
    if (
      ((r = new URL(e instanceof SVGAElement ? e.href.baseVal : e.href, document.baseURI)), n && r.hash.match(/^#[^/]/))
    ) {
      let e = location.hash.split(`#`)[1] || `/`;
      r.hash = `#${e}${r.hash}`;
    }
  } catch {}
  let i = e instanceof SVGAElement ? e.target.baseVal : e.target,
    a = !r || !!i || Ot(r, t, n) || (e.getAttribute(`rel`) || ``).split(/\s+/).includes(`external`),
    o = r?.origin === xt && e.hasAttribute(`download`);
  return { url: r, external: a, target: i, download: o };
}
function P(e) {
  let t = null,
    n = null,
    r = null,
    i = null,
    a = null,
    o = e;
  for (; o && o !== document.documentElement; )
    t === null && (t = N(o, `preload-code`)),
      n === null && (n = N(o, `preload-data`)),
      r === null && (r = N(o, `reload`)),
      i === null && (i = N(o, `replacestate`)),
      a === null && (a = N(o, `reset`)),
      (o = Tt(o));
  function s(e) {
    switch (e) {
      case ``:
      case `true`:
        return !0;
      case `false`:
        return !1;
      default:
        return;
    }
  }
  return {
    preload_code: wt[t ?? `false`],
    preload_data: wt[n ?? `false`],
    reload: s(r),
    replace_state: s(i),
    reset: s(a) ?? !0,
  };
}
function Ot(e, t, n) {
  return e.origin !== xt || !e.pathname.startsWith(t) ? !0 : n ? e.pathname !== location.pathname : !1;
}
function kt(e, t) {
  let n = t ? (e.hash.split(`#`, 3)[2] ?? ``) : e.hash.slice(1);
  return n ? document.getElementById(decodeURIComponent(n)) : null;
}
function At(e) {}
function jt(e) {
  let t = document.activeElement;
  e && (t instanceof HTMLElement || t instanceof SVGElement) && t !== document.body && t.blur();
}
function Mt(e) {
  let t = e.getAttribute(`tabindex`);
  e.setAttribute(`tabindex`, `-1`),
    e.focus({ preventScroll: !0, focusVisible: !1 }),
    t === null ? e.removeAttribute(`tabindex`) : e.setAttribute(`tabindex`, t);
}
function Nt(e) {
  let t = window.parent === window || document.hasFocus(),
    n = document.querySelector(`[autofocus]`);
  if (n) t && n.focus();
  else {
    t && Mt(kt(e, !1) ?? document.body);
    let n = getSelection();
    if (n && n.type !== `None`) {
      let e = [];
      for (let t = 0; t < n.rangeCount; t += 1) e.push(n.getRangeAt(t));
      setTimeout(() => {
        if (n.rangeCount === e.length) {
          for (let t = 0; t < n.rangeCount; t += 1) {
            let r = e[t],
              i = n.getRangeAt(t);
            if (
              r.commonAncestorContainer !== i.commonAncestorContainer ||
              r.startContainer !== i.startContainer ||
              r.endContainer !== i.endContainer ||
              r.startOffset !== i.startOffset ||
              r.endOffset !== i.endOffset
            )
              return;
          }
          n.removeAllRanges();
        }
      });
    }
  }
}
var Pt = !0;
function Ft(e, t, n) {
  if (t && Pt) {
    if (n) scrollTo(n.x, n.y);
    else {
      let t = kt(e, !1);
      t ? t.scrollIntoView() : scrollTo(0, 0);
    }
  }
  Pt = !0;
}
function It(e) {
  throw Error(`https://svelte.dev/e/kit/navigation_external_url`);
}
function Lt(e) {
  throw Error(`https://svelte.dev/e/kit/navigation_route_missing`);
}
function Rt(e) {
  throw Error(`https://svelte.dev/e/kit/redirect_loop`);
}
var zt = gt(`sveltekit:navigation-snapshot`) ?? {},
  Bt = new Set();
function Vt() {
  return new Set(Bt);
}
function Ht(e) {
  Bt.size === 0 ? delete zt[e] : (zt[e] = Object.fromEntries(Array.from(Bt, ({ id: e, capture: t }) => [e, ut(t())])));
}
function Ut(e, t) {
  let n = zt[e];
  for (let e of Bt) n && Object.hasOwn(n, e.id) ? e.restore(A(n[e.id])) : t?.has(e) && e.reset?.();
}
function Wt(e) {
  delete zt[e];
}
function Gt(e) {
  Ht(e), _t(yt, zt);
}
var Kt = new Set([`load`, `prerender`, `csr`, `ssr`, `trailingSlash`, `config`]);
[...Kt], [...new Set([...Kt])];
function F() {}
var qt = f(
    `<div id="svelte-announcer" aria-live="assertive" aria-atomic="true" style="position: absolute; left: 0; top: 0; clip: rect(0 0 0 0); clip-path: inset(50%); overflow: hidden; white-space: nowrap; width: 1px; height: 1px"><!></div>`,
  ),
  Jt = f(`<!> <!>`, 1);
function Yt(e, i) {
  r(i, !0);
  let o = (e, r = n, l = n) => {
      let f = (e, r = n) => {
          var i = u(),
            o = S(i);
          t(
            o,
            () => m(g),
            (e, t) => {
              t(e, {
                get error() {
                  return r();
                },
              });
            },
          ),
            a(e, i);
        },
        h = ne(() => r().component),
        g = ne(() => r().error),
        _ = ne(() => r().data);
      var v = u(),
        y = S(v);
      d(
        y,
        {
          get failed() {
            return m(g) ? f : void 0;
          },
          get onerror() {
            return m(g) ? i.onerror : void 0;
          },
        },
        (e) => {
          var n = u(),
            d = S(n),
            f = (e) => {
              var n = u(),
                s = S(n);
              t(
                s,
                () => m(h),
                (e, t) => {
                  p(
                    t(e, {
                      get data() {
                        return m(_);
                      },
                      get form() {
                        return i.form;
                      },
                      get params() {
                        return i.page.params;
                      },
                      children: (e, t) => {
                        o(
                          e,
                          () => r().child,
                          () => l() + 1,
                        );
                      },
                      $$slots: { default: !0 },
                    }),
                    (e) => (c()[l()] = e),
                    () => c()?.[l()],
                  );
                },
              ),
                a(e, n);
            },
            g = (e) => {
              var n = u(),
                r = S(n);
              t(
                r,
                () => m(h),
                (e, t) => {
                  p(
                    t(e, {
                      get data() {
                        return m(_);
                      },
                      get form() {
                        return i.form;
                      },
                      get params() {
                        return i.page.params;
                      },
                      get error() {
                        return i.error;
                      },
                    }),
                    (e) => (c()[l()] = e),
                    () => c()?.[l()],
                  );
                },
              ),
                a(e, n);
            };
          s(d, (e) => {
            r().child ? e(f) : e(g, -1);
          }),
            a(e, n);
        },
      ),
        a(e, v);
    },
    c = te(i, `components`, 7),
    f = h(!1),
    y = h(!1),
    x = h(``);
  rr(() => {
    m(f) ? (C(y, !0), C(x, document.title || `untitled page`, !0)) : C(f, !0);
  });
  var ie = Jt(),
    ae = S(ie);
  o(
    ae,
    () => i.tree,
    () => 0,
  );
  var oe = b(ae, 2),
    se = (e) => {
      var t = qt(),
        n = g(t),
        r = (e) => {
          var t = ee();
          v(() => re(t, m(x))), a(e, t);
        };
      s(n, (e) => {
        m(y) && e(r);
      }),
        _(t),
        a(e, t);
    };
  s(oe, (e) => {
    m(f) && e(se);
  }),
    a(e, ie),
    l();
}
var Xt = class {
    #e;
    get form() {
      return m(this.#e);
    }
    set form(e) {
      C(this.#e, e);
    }
    #t;
    get error() {
      return m(this.#t);
    }
    set error(e) {
      C(this.#t, e);
    }
    page;
    components = [];
    tree;
    onerror;
    constructor({ page: e, tree: t, form: n, error: r, onerror: i = F }) {
      (this.page = e), (this.tree = t), (this.onerror = i), (this.#e = h(n)), (this.#t = h(r));
    }
  },
  Zt = class {
    component;
    error;
    #e = h({});
    get data() {
      return m(this.#e);
    }
    set data(e) {
      C(this.#e, e);
    }
    #t = h();
    get child() {
      return m(this.#t);
    }
    set child(e) {
      C(this.#t, e);
    }
    constructor(e, t) {
      (this.component = e), (this.error = t);
    }
  };
function Qt(e, t, n) {
  let r = [void 0],
    i = -1;
  for (let a = 1; a < e.length; a += 1) {
    if (!e[a]) continue;
    let o = a - 1;
    for (; o > i + 1 && t[o] == null; ) --o;
    i = o;
    let s = t[o];
    r.push(s == null ? void 0 : n(s)?.catch(() => void 0));
  }
  return Promise.all(r);
}
function* $t(e, t, n) {
  for (; e--; ) {
    let r = n[e];
    if (r != null) {
      let n = e;
      for (; !t[n]; ) --n;
      yield { error: r, idx: n + 1 };
    }
  }
}
var en = new Set([`icon`, `shortcut icon`, `apple-touch-icon`]),
  tn = new Set(),
  I = gt(`sveltekit:history-info`) ?? {},
  nn = gt(`sveltekit:snapshot`) ?? {},
  L;
function rn(e) {
  I[e].scroll = Ct();
}
function an(e, t) {
  I[e] = { ...I[e], resetIndex: t.resetIndex };
}
function on(e, t) {
  Wt(e);
  let n = e + 1;
  for (; I[n]; ) delete I[n], Wt(n), (n += 1);
  for (n = t + 1; nn[n]; ) delete nn[n], (n += 1);
}
function sn(e, t = !1) {
  return t ? location.replace(e.href) : (location.href = e.href), new Promise(F);
}
async function cn() {
  try {
    if (`serviceWorker` in navigator) {
      let e = await navigator.serviceWorker.getRegistration(D || `/`);
      e && (await e.update());
    }
  } catch {}
}
var ln,
  un,
  dn,
  R,
  fn,
  z,
  pn = {},
  mn = {},
  hn = [],
  B = null;
function V() {
  B?.fork?.then((e) => e?.discard()), (B = null), (Q = { element: void 0, href: void 0 });
}
var gn = new Set(),
  _n = new Set(),
  H = new Set(),
  U = { branch: [], error: null, url: null, nav: null },
  vn = !1,
  yn = !1,
  W = !1,
  G = null,
  bn = !1,
  xn = !1,
  K,
  q,
  J;
function Sn(e = history.state) {
  return e?.[j];
}
var Y,
  X,
  Cn = new Set(),
  wn = new Map(),
  Tn = new Map();
oe(async (e) => {
  typeof e == `string` && (e = new URL(e, location.href));
  let t = await Z(e, !1);
  return t ? { id: t.route.id, params: t.params } : null;
}),
  Promise.resolve();
function En(e, t, n) {
  return On(e, t, n);
}
function* Dn(e) {
  for (let [t, n] of e) for (let [e, r] of n) yield [mt(t, e), r];
}
async function On(t, n, r) {
  if (e.data) {
    let { q: t = {}, p: n = {}, l: r = {}, f: i = {} } = e.data;
    for (let e in t) pn[e] = t[e];
    for (let e in r) pn[e] = r[e];
    for (let e in i) pn[e] = i[e];
    for (let e in n) mn[e] = n[e];
  }
  document.URL !== location.href && (location.href = location.href),
    (z = t),
    pt(z.hooks.transport ?? {}),
    await t.hooks.init?.(),
    (ln = ht(t)),
    (R = document.documentElement),
    (fn = n),
    (un = t.nodes[0]),
    (dn = t.nodes[1]);
  let [i] = await Promise.all([un(), dn()]),
    a = new Zt(i.component, void 0);
  L = new Xt({ page: E, tree: a, form: void 0, error: void 0, onerror: (e, t) => tn.add(t) });
  let o = Sn();
  (K = o?.historyIndex ?? 0),
    (q = o?.navigationIndex ?? 0),
    (J = o?.resetIndex ?? 0),
    K ||
      ((K = q = J = Date.now()),
      history.replaceState(
        {
          ...history.state,
          [j]: { historyIndex: K, navigationIndex: q, state: ut({}), persistState: !1, resetIndex: K },
        },
        ``,
      )),
    an(K, Sn());
  let s = I[K]?.scroll;
  function c() {
    s && ((history.scrollRestoration = `manual`), scrollTo(s.x, s.y));
  }
  r
    ? (c(), await lr(fn, r))
    : (await Zn({
        type: `enter`,
        url: St(z.hash ? fr(new URL(location.href)) : location.href),
        replace_state: !0,
        state: o?.persistState ? A(o.state) : {},
        persist_state: o?.persistState ?? !1,
      }),
      c()),
    cr();
}
function kn() {
  (hn.length = 0), (xn = !1);
}
function An(e) {
  L.components.some((e) => e?.snapshot) && (nn[e] = L.components.map((e) => e?.snapshot?.capture()));
}
function jn(e) {
  nn[e]?.forEach((e, t) => {
    L.components[t]?.snapshot?.restore(e);
  });
}
function Mn() {
  rn(K), _t(bt, I), An(q), _t(vt, nn), Gt(K);
}
async function Nn(e, t = {}, n = 0, r = {}, i) {
  let a, o;
  t.refreshAll && V(),
    await Zn({
      type: t.type ?? `goto`,
      url: St(e),
      reset: t.reset,
      replace_state: t.replace,
      state: t.state,
      persist_state: t.persistState,
      event: t.event,
      action_result: t.action_result,
      redirect_count: n,
      nav_token: r,
      intent: i,
      accept: () => {
        if (t.refreshAll) {
          (xn = !0), (a = new Set());
          for (let [e, t] of Dn(wn)) t.resource?.reset(), a.add(e);
          o = new Set();
          for (let [e] of Dn(Tn)) o.add(e);
        }
        t.invalidate && t.invalidate.forEach(or);
      },
    }),
    t.refreshAll &&
      x()
        .then(x)
        .then(() => {
          for (let [e, { resource: t }] of Dn(wn)) a?.has(e) && t.start();
          for (let [e, { resource: t }] of Dn(Tn)) o?.has(e) && t.reconnect();
        });
}
async function Pn(e) {
  if (e.id !== B?.id) {
    V();
    let t = {};
    Cn.add(t),
      (B = {
        id: e.id,
        token: t,
        promise: Un({ ...e, preload: t }).finally(() => {
          Cn.delete(t);
        }),
        fork: null,
      }),
      B.promise.catch(V);
  }
  return B.promise;
}
async function Fn(e) {
  await Promise.all([...e.layouts, e.leaf].filter(Boolean).map(([, e]) => e()));
}
async function In(e) {
  let t = (await Z(e, !1))?.route;
  t && (await Fn(t));
}
async function Ln(e, t, n) {
  let r = { params: e.state.params, route: { id: e.state.route?.id ?? null }, url: new URL(location.href) };
  if (
    ((U = { ...e.state, nav: r }),
    pr(e),
    (n ? o : c)(Yt, {
      target: t,
      props: L,
      transformError: async (e) => {
        let t = await $(e, U.nav);
        return T({ error: t, status: t.status }), t;
      },
    }),
    await Promise.resolve(),
    n)
  ) {
    let e = {
      from: null,
      to: { ...r, scroll: I[K]?.scroll ?? Ct() },
      willUnload: !1,
      type: `enter`,
      shallow: !1,
      complete: Promise.resolve(),
    };
    H.forEach((t) => t(e));
  }
  jn(q), vn && Ut(K), (yn = !0);
}
async function Rn({ url: e, params: t, branch: n, errors: r, status: i, error: a, route: o, form: s }) {
  let c = `never`;
  if (D && (e.pathname === D || e.pathname === D + `/`)) c = `always`;
  else for (let e of n) e?.slash !== void 0 && (c = e.slash);
  (e.pathname = le(e.pathname, c)), (e.search = e.search);
  let l = {
    type: `loaded`,
    state: { url: e, params: t, branch: n, error: a, route: o },
    props: { page: { ...E }, tree: {} },
  };
  a && (l.props.error = a), s !== void 0 && (l.props.form = s);
  let u = {},
    d = !E,
    f = r && (await Qt(n, r, (e) => e().then((e) => e.component))),
    p = l.props.tree,
    m = 1,
    h = L.tree;
  for (let e = 0; e < n.length; e += 1) {
    let t = n[e],
      r = U.branch[e];
    if (
      t &&
      (d || !h || t?.data !== r?.data ? ((p.data = { ...u, ...t.data }), (d = !0)) : (p.data = h.data),
      (u = p.data),
      e < n.length - 1)
    ) {
      let t = e + 1;
      for (; t < n.length && !n[t]; ) t += 1;
      let r = n[t];
      r && ((p = p.child = new Zt(r.node.component, f?.[m++])), (h = h?.child));
    }
  }
  return (
    (!U.url || e.href !== U.url.href || U.error !== a || (s !== void 0 && s !== E.form) || d) &&
      (l.props.page = {
        error: a,
        params: t,
        route: { id: o?.id ?? null },
        state: {},
        shallow: null,
        status: i ?? a?.status ?? 200,
        url: new URL(e),
        form: s ?? null,
        data: u,
      }),
    l
  );
}
async function zn({ loader: e, parent: t, url: n, params: r, route: i, server_data_node: a }) {
  let o = { dependencies: new Set(), params: new Set(), parent: !1, route: !1, url: !1, search_params: new Set() },
    s = await e();
  return {
    node: s,
    loader: e,
    server: a,
    universal: s.universal?.load ? { type: `data`, data: null, uses: o } : null,
    data: a?.data ?? null,
    slash: s.universal?.trailingSlash ?? a?.slash,
  };
}
function Bn(e, t, n, r, i, a) {
  if (xn) return !0;
  if (!i) return !1;
  if ((i.parent && e) || (i.route && t) || (i.url && n)) return !0;
  for (let e of i.search_params) if (r.has(e)) return !0;
  for (let e of i.params) if (a[e] !== U.params[e]) return !0;
  for (let e of i.dependencies) if (hn.some((t) => t(new URL(e)))) return !0;
  return !1;
}
function Vn(e, t) {
  return e?.type === `data` ? e : e?.type === `skip` ? (t ?? null) : null;
}
function Hn(e, t) {
  if (!e) return new Set(t.searchParams.keys());
  let n = new Set([...e.searchParams.keys(), ...t.searchParams.keys()]);
  for (let r of n) {
    let i = e.searchParams.getAll(r).sort(),
      a = t.searchParams.getAll(r).sort();
    i.length === a.length && i.every((e, t) => e === a[t]) && n.delete(r);
  }
  return n;
}
async function Un({ id: e, invalidating: t, url: n, params: r, route: i, preload: a, action_result: o }) {
  if (!o && B?.id === e) return Cn.delete(B.token), B.promise;
  let { errors: s, layouts: c, leaf: l } = i,
    u = [...c, l],
    d = u.length - 1,
    f = o?.type === `error`;
  s.forEach((e) => e?.().catch(F)), u.forEach((e) => e?.[1]().catch(F));
  let p = U.url ? e !== Yn(U.url) : !1,
    m = !U.route || i.id !== U.route.id,
    h = Hn(U.url, n),
    g = !1,
    _ = u.map(async (e, t) => {
      if (!e || (f && t === d)) return;
      let a = U.branch[t];
      return e[1] === a?.loader && !Bn(g, m, p, h, a.universal?.uses, r)
        ? a
        : ((g = !0),
          zn({
            loader: e[1],
            url: n,
            params: r,
            route: i,
            parent: async () => {
              let e = {};
              for (let n = 0; n < t; n += 1) Object.assign(e, (await _[n])?.data);
              return e;
            },
            server_data_node: Vn(e[0] ? { type: `skip` } : null, e[0] ? a?.server : void 0),
          }));
    });
  for (let e of _) e.catch(F);
  let v = [];
  for (let e = 0; e < u.length; e += 1)
    if (u[e])
      try {
        v.push(await _[e]);
      } catch (t) {
        if (t instanceof me) return { type: `redirect`, status: t.status, location: t.location };
        if (a && Cn.has(a)) throw await $(t, { params: r, url: n, route: { id: i.id } });
        let o;
        if (t instanceof fe) o = await $(t, { params: r, url: n, route: { id: i.id } });
        else {
          if (await se.check()) return await cn(), await sn(n);
          o = await $(t, { params: r, url: n, route: { id: i.id } });
        }
        return Gn({ i: e, branch: v, errors: s, error: o, url: n, params: r, route: i });
      }
    else v.push(void 0);
  return o?.type === `error`
    ? Gn({ i: u.length, branch: v, errors: s, error: o.error, status: o.status, url: n, params: r, route: i })
    : Rn({
        url: n,
        params: r,
        branch: v,
        errors: s,
        error: null,
        route: i,
        status: o?.status,
        form: o?.type === `success` || o?.type === `failure` ? (o.data ?? null) : t ? void 0 : null,
      });
}
async function Wn(e, t, n) {
  for (let { error: r, idx: i } of $t(e, t, n))
    try {
      return t.slice(0, i).concat({ node: await r(), loader: r, data: {}, server: null, universal: null });
    } catch {
      continue;
    }
}
async function Gn({ i: e, branch: t, errors: n, error: r, status: i, url: a, params: o, route: s }) {
  let c = await Wn(e, t, n);
  return c ? Rn({ url: a, params: o, branch: c, errors: n, error: r, status: i, route: s }) : er(a, { id: s.id }, r);
}
async function Kn({ error: e, url: t, route: n }) {
  let r = {};
  try {
    return Rn({
      url: t,
      params: r,
      branch: [
        await zn({
          loader: un,
          url: t,
          params: r,
          route: n,
          parent: () => Promise.resolve({}),
          server_data_node: Vn(null),
        }),
        { node: await dn(), loader: dn, universal: null, server: null, data: null },
      ],
      error: e,
      errors: [],
      route: null,
    });
  } catch (e) {
    if (e instanceof me) {
      await Nn(new URL(e.location, location.href));
      return;
    }
    let i = await z.get_error_template(),
      a = await $(e, { url: t, params: r, route: n }),
      o = String(a?.message ?? ``)
        .replace(/&/g, `&amp;`)
        .replace(/</g, `&lt;`)
        .replace(/>/g, `&gt;`),
      s = i({ status: a.status, message: o }),
      c = new DOMParser().parseFromString(s, `text/html`);
    throw (
      (document.documentElement.replaceChild(document.adoptNode(c.head), document.head),
      document.documentElement.replaceChild(document.adoptNode(c.body), document.body),
      e)
    );
  }
}
async function qn(e) {
  return e;
}
async function Z(e, t) {
  if (e && !Ot(e, D, z.hash)) {
    let n = await qn(e);
    if (!n) return;
    let r = Jn(n);
    for (let n of ln) {
      let i = n.exec(r);
      if (i) return { id: Yn(e), invalidating: t, route: n, params: i, url: e };
    }
  }
}
function Jn(e) {
  return ie(z.hash ? e.hash.replace(/^#/, ``).replace(/[?#].+/, ``) : e.pathname.slice(D.length)) || `/`;
}
function Yn(e) {
  return (z.hash ? e.hash.replace(/^#/, ``) : e.pathname) + e.search;
}
function Xn({ url: e, type: t, intent: n, delta: r, event: i, scroll: a, shallow: o = !1, target: s }) {
  let c = !1,
    l = dr(U, n, e, t, a ?? null, o, s);
  l.navigation.type === `popstate` && r !== void 0 && (l.navigation.delta = r),
    i !== void 0 && (l.navigation.event = i);
  let u = {
    ...l.navigation,
    cancel: () => {
      (c = !0), l.reject(Error(`navigation cancelled`));
    },
  };
  return W || gn.forEach((e) => e(u)), c ? null : l;
}
async function Zn({
  type: e,
  url: t,
  popped: n,
  reset: r = !0,
  replace_state: i,
  state: a = {},
  persist_state: o = !1,
  redirect_count: s = 0,
  nav_token: c = {},
  accept: l = F,
  block: u = F,
  event: d,
  intent: f,
  action_result: p,
}) {
  let m = Y,
    h = X;
  (Y = X = c), (f ??= await Z(t, !1));
  let g =
    e === `enter`
      ? dr(U, f, t, e)
      : Xn({
          url: t,
          type: e,
          delta: n?.delta,
          intent: f,
          scroll: n?.scroll,
          shallow: !!n?.shallow,
          target: n?.shallow ?? void 0,
          event: d,
        });
  if (!g) {
    u(), Y === c && (Y = m), X === c && (X = h);
    return;
  }
  let _ = K,
    v = q,
    ee = Vt();
  l(), (W = !0), yn && g.navigation.type !== `enter` && w(g.navigation);
  let b = f && (await Un({ ...f, action_result: p }));
  if (!b) {
    let e = Ot(t, D, z.hash),
      n = e && !1;
    if (e && !n) return await sn(t, i);
    b = await er(
      t,
      { id: null },
      await $(new he(404, `Not Found`, `Not found: ${t.pathname}${n ? ` (did you forget the hash?)` : ``}`), {
        url: t,
        params: {},
        route: { id: null },
      }),
      i,
    );
  }
  if (((t = f?.url || t), Y !== c)) {
    g.reject(Error(`navigation aborted`));
    return;
  }
  if (!b) return;
  if (b.type === `redirect`) {
    if (s < 20) {
      B?.id === f?.id && V(),
        await Zn({
          type: e,
          url: new URL(b.location, t),
          popped: n,
          reset: r,
          replace_state: i,
          state: a,
          persist_state: o,
          redirect_count: s + 1,
          nav_token: c,
        }),
        g.fulfil(void 0);
      return;
    }
    if (
      ((b = await Kn({
        error: await $(
          de(() => Rt({ url: t.href })),
          { url: t, params: {}, route: { id: null } },
        ),
        url: t,
        route: { id: null },
      })),
      !b)
    )
      return;
  } else if (b.props.page.status >= 400 && (await se.check())) return await cn(), await sn(t, i);
  if (
    (kn(),
    yn && !n && (rn(_), An(v), i ? Wt(_) : Ht(_)),
    b.props.page.url.pathname !== t.pathname && (t.pathname = b.props.page.url.pathname),
    n)
  )
    a = n.state;
  else {
    let n = ut(a);
    a = A(n);
    let s = +!i;
    e !== `enter` && r && (J += 1);
    let c = { [j]: { historyIndex: (K += s), navigationIndex: (q += s), state: n, persistState: o, resetIndex: J } };
    (i ? history.replaceState : history.pushState).call(history, c, ``, t), an(K, c[j]), i || on(K, q);
  }
  let x = f && B?.id === f.id ? B.fork : null;
  B?.fork && !x ? V() : ((B = null), (Q = { element: void 0, href: void 0 })),
    (b.props.page.state = a),
    (b.props.page.shallow = n?.shallow ?? null);
  let te;
  if (yn) {
    await Qn(g.navigation);
    let e = n?.shallow
      ? { params: b.state.params, route: { id: b.state.route?.id ?? null }, url: b.state.url }
      : g.navigation.to;
    (U = { ...b.state, nav: { params: e.params, route: e.route, url: e.url } }),
      b.props.page && (b.props.page.url = t),
      jt(r);
    let i = x && (await x);
    if (i) {
      te = i.commit();
      for (let e of tn) e();
      tn.clear();
    } else
      pr(b),
        (te = y().then(() => {
          for (let e of tn) e();
          tn.clear();
        }));
    bn = !0;
  } else await Ln(b, fn, !1);
  (await $n(g, c, t, n?.scroll, r, te)) && (e === `popstate` && jn(q), Ut(K, ee), w(null));
}
async function Qn(e) {
  let t = (await Promise.all(Array.from(_n, (t) => t(e)))).filter((e) => typeof e == `function`);
  if (t.length > 0) {
    function e() {
      t.forEach((e) => H.delete(e));
    }
    t.push(e), t.forEach((e) => H.add(e));
  }
}
async function $n(e, t, n, r, i, a) {
  return (
    await a,
    Y === t
      ? (Ft(n, i, r),
        i && document.activeElement === document.body && Nt(n),
        (W = !1),
        e.fulfil(void 0),
        e.navigation.to && (e.navigation.to.scroll = Ct()),
        H.forEach((t) => t(e.navigation)),
        !0)
      : (e.reject(Error(`navigation aborted`)), !1)
  );
}
async function er(e, t, n, r) {
  return e.origin === xt && e.pathname === location.pathname && !vn
    ? await Kn({ error: n, url: e, route: t })
    : await sn(e, r);
}
var Q = { element: void 0, href: void 0 };
function tr() {
  let e, t, n;
  function r() {
    clearTimeout(e), t?.removeEventListener(`mousemove`, i), t?.removeEventListener(`mouseleave`, r), (t = void 0);
  }
  function i() {
    clearTimeout(e),
      (e = setTimeout(() => {
        t && s(t, M.hover);
      }, 20));
  }
  R.addEventListener(`mouseover`, (e) => {
    if (!(e.target instanceof Element)) return;
    let n = Et(e.target, R);
    if (!n || n === t) return;
    r(), (t = n);
    let a = P(n);
    (a.preload_code < M.hover && a.preload_data < M.hover) ||
      (n.addEventListener(`mousemove`, i), n.addEventListener(`mouseleave`, r, { once: !0 }), i());
  });
  function a(e) {
    if (e.defaultPrevented) return;
    let t = Et(e.composedPath()[0], R);
    t && s(t, M.tap);
  }
  R.addEventListener(`mousedown`, a), R.addEventListener(`touchstart`, a, { passive: !0 });
  let o = new IntersectionObserver(
    (e) => {
      for (let t of e) t.isIntersecting && (In(new URL(t.target.href)), o.unobserve(t.target));
    },
    { threshold: 0 },
  );
  async function s(e, t) {
    let r = e === Q.element && e?.href === Q.href && t >= n;
    if (!e || r) return;
    let { url: i, external: a, download: o } = Dt(e, D, z.hash);
    if (a || o) return;
    let s = P(e),
      c = i && Yn(U.url) === Yn(i);
    if (!(s.reload || c)) {
      if (t <= s.preload_data) {
        (Q = { element: e, href: e.href }), (n = M.tap);
        let t = await Z(i, !1);
        if (!t) return;
        Pn(t).catch(F);
      } else t <= s.preload_code && ((Q = { element: e, href: e.href }), (n = t), In(i));
    }
  }
  function c() {
    o.disconnect();
    for (let e of R.querySelectorAll(`a`)) {
      let { url: t, external: n, download: r } = Dt(e, D, z.hash);
      if (n || r) continue;
      let i = P(e);
      i.reload || (i.preload_code === M.viewport && o.observe(e), i.preload_code === M.eager && In(t));
    }
  }
  H.add(c), c();
}
async function $(e, t) {
  if (e instanceof pe) return e.body;
  let n;
  n =
    e instanceof fe
      ? { kind: `app`, error: e.body }
      : e instanceof he
        ? { kind: `framework`, error: { status: e.status, message: e.text } }
        : { kind: `unknown`, error: e };
  let r = n.kind === `unknown` ? { status: 500, message: `Internal Error` } : n.error,
    i = { ...n, event: t },
    a = await z.hooks.handleError(i);
  return { ...r, ...a };
}
function nr(e, t) {
  i(
    () => (
      e.add(t),
      () => {
        e.delete(t);
      }
    ),
  );
}
function rr(e) {
  nr(H, e);
}
async function ir(e, t) {
  let n = new URL(St(e));
  n.origin !== xt && It({ caller: t, url: String(e) });
  let r = await Z(n, !1);
  return r || Lt({ caller: t, url: String(e) }), r;
}
async function ar(e, t = {}) {
  let n = t.replace ?? t.replaceState ?? !1,
    r = await ir(e, `goto`);
  return t.shallow
    ? sr(r, t.state ?? {}, { replace: n, persist_state: t.persistState ?? !1, reset: t.reset ?? !1 }, `goto`)
    : Nn(r.url, { ...t, replace: n, refreshAll: t.refreshAll ?? t.invalidateAll }, 0, {}, r);
}
function or(e) {
  if (typeof e == `function`) hn.push(e);
  else {
    let { href: t } = new URL(e, location.href);
    hn.push((e) => e.href === t);
  }
}
async function sr(e, t, { replace: n, persist_state: r, reset: i }, a) {
  let o = e.url,
    s = Vt(),
    c = a === `goto` ? Xn({ url: o, type: `goto`, intent: e, shallow: !0 }) : void 0;
  if (!c && a === `goto`) return;
  let l = {};
  c && ((Y = X = l), (W = !0), w(c.navigation)), n ? Wt(K) : (rn(K), Ht(K)), i && (J += 1);
  let u = ut(t);
  t = A(u);
  let d = {
    [j]: {
      historyIndex: (K += +!n),
      navigationIndex: q,
      pageUrl: E.url.href,
      state: u,
      persistState: r,
      resetIndex: J,
    },
  };
  (n ? history.replaceState : history.pushState).call(history, d, ``, o),
    an(K, d[j]),
    n || ((bn = !0), on(K, q)),
    c && (await Qn(c.navigation)),
    jt(i),
    T({ state: t, shallow: { params: e?.params ?? null, route: e ? { id: e.route.id } : null, url: o } }),
    (!c || (await $n(c, l, o, null, i, y()))) && (Ut(K, s), c && w(null));
}
function cr() {
  (history.scrollRestoration = `manual`),
    addEventListener(`beforeunload`, (e) => {
      let t = !1;
      if ((Mn(), !W)) {
        let e = dr(U, void 0, null, `leave`),
          n = {
            ...e.navigation,
            cancel: () => {
              (t = !0), e.reject(Error(`navigation cancelled`));
            },
          };
        gn.forEach((e) => e(n));
      }
      t && (e.preventDefault(), (e.returnValue = ``));
    }),
    addEventListener(`visibilitychange`, () => {
      document.visibilityState === `hidden` ? Mn() : se.check();
    }),
    addEventListener(`focus`, () => {
      se.check();
    }),
    navigator.connection?.saveData || tr(),
    R.addEventListener(`click`, async (t) => {
      if (t.button || t.metaKey || t.ctrlKey || t.shiftKey || t.altKey || t.defaultPrevented) return;
      let n = Et(t.composedPath()[0], R);
      if (!n) return;
      let { url: r, external: i, target: a, download: o } = Dt(n, D, z.hash);
      if (!r) return;
      if (a === `_parent` || a === `_top`) {
        if (window.parent !== window) return;
      } else if (a && a !== `_self`) return;
      let s = P(n);
      if (
        (!(n instanceof SVGAElement) &&
          r.protocol !== location.protocol &&
          r.protocol !== `https:` &&
          r.protocol !== `http:`) ||
        o
      )
        return;
      let [c, l] = (z.hash ? r.hash.replace(/^#/, ``) : r.href).split(`#`),
        u = c === ue(location);
      if (i || (s.reload && (!u || !l))) {
        Xn({ url: r, type: `link`, event: t }) ? (W = !0) : t.preventDefault();
        return;
      }
      if (l !== void 0 && u) {
        let [, i] = U.url.href.split(`#`);
        if (i === l) {
          if ((t.preventDefault(), l === `` || (l === `top` && n.ownerDocument.getElementById(`top`) === null)))
            scrollTo({ top: 0 });
          else {
            let e = n.ownerDocument.getElementById(decodeURIComponent(l));
            e && (e.scrollIntoView(), e.focus());
          }
          return;
        }
        if (((G = { ...Sn(), resetIndex: J + +!!s.reset }), rn(K), e(r), !s.replace_state)) return;
        G = null;
      }
      t.preventDefault(),
        await new Promise((e) => {
          requestAnimationFrame(() => {
            setTimeout(e, 0);
          }),
            setTimeout(e, 100);
        });
      let d = r.href !== location.href;
      await Nn(r, { type: `link`, reset: s.reset, replace: s.replace_state ?? !d, refreshAll: !d, event: t });
    }),
    R.addEventListener(`submit`, (e) => {
      if (e.defaultPrevented) return;
      let t = HTMLFormElement.prototype.cloneNode.call(e.target),
        n = e.submitter;
      if ((n?.formTarget || t.target) === `_blank` || (n?.formMethod || t.method) !== `get`) return;
      let r = new URL((n?.hasAttribute(`formaction`) && n?.formAction) || t.action);
      if (Ot(r, D, !1)) return;
      let i = e.target,
        a = P(i);
      if (a.reload) return;
      e.preventDefault(), e.stopPropagation();
      let o = new FormData(i, n);
      (r.search = new URLSearchParams(o).toString()),
        Zn({
          type: `form`,
          url: r,
          reset: a.reset,
          replace_state: a.replace_state ?? r.href === location.href,
          event: e,
        });
    }),
    addEventListener(`popstate`, async (t) => {
      let n = Sn(t.state);
      if (n?.historyIndex) {
        let r = n.historyIndex,
          i = I[K];
        if (r === K) return;
        Y = X = {};
        let a = r - K,
          o = n.resetIndex,
          s = o !== (i?.resetIndex ?? J),
          c = I[r]?.scroll,
          l = A(n.state),
          u = new URL(n.pageUrl ?? location.href),
          d = n.navigationIndex,
          f = U.url && (location.href + U.url.href).includes(`#`) ? ue(location) === ue(U.url) : !1,
          p = d === q && ((bn && (n.pageUrl === void 0 || n.pageUrl === location.href)) || f),
          m = n.pageUrl ? new URL(location.href) : null,
          h = K,
          g = q,
          _ = J;
        rn(h), p || An(g), Ht(h), (K = r), (q = d), (J = o);
        let v = Y,
          y = m ? await Z(m, !1) : void 0;
        if (Y !== v) return;
        let ee = m ? { params: y?.params ?? null, route: y ? { id: y.route.id } : null, url: m } : null;
        if (p) {
          jt(s), T({ state: l, shallow: ee }), e(u), s && c && scrollTo(c.x, c.y), Ut(K, Vt()), (W = !1), w(null);
          return;
        }
        await Zn({
          type: `popstate`,
          url: u,
          reset: s,
          popped: { state: l, scroll: c, delta: a, shallow: ee },
          block: () => {
            (K = h), (q = g), (J = _), history.go(-a);
          },
          nav_token: v,
          event: t,
        });
      } else G || (e(new URL(location.href)), z.hash && location.reload());
    }),
    addEventListener(`hashchange`, () => {
      if (G) {
        let e = G;
        (G = null),
          (J = e.resetIndex),
          history.replaceState(
            { ...history.state, [j]: { ...e, historyIndex: ++K, navigationIndex: q } },
            ``,
            location.href,
          ),
          an(K, e);
      }
    });
  for (let e of document.querySelectorAll(`link`)) en.has(e.rel) && (e.href = e.href);
  addEventListener(`pageshow`, (e) => {
    if (e.persisted) {
      w(null);
      let e = I[K]?.scroll;
      e && scrollTo(e.x, e.y);
    }
  });
  function e(e) {
    (U.url = e), T({ url: e });
  }
}
async function lr(e, { status: t, error: n, node_ids: r, params: i, route: a, server_route: o, data: s, form: c }) {
  vn = !0;
  let l = new URL(location.href),
    u;
  ({ params: i = {}, route: a = { id: null } } = (await Z(l, !1)) || {}), (u = ln.find(({ id: e }) => e === a.id));
  let d,
    f = !0;
  try {
    let e = r.map(async (t, n) => {
        let r = s[n];
        return (
          r?.uses && (r.uses = ur(r.uses)),
          zn({
            loader: z.nodes[t],
            url: l,
            params: i,
            route: a,
            parent: async () => {
              let t = {};
              for (let r = 0; r < n; r += 1) Object.assign(t, (await e[r]).data);
              return t;
            },
            server_data_node: Vn(r),
          })
        );
      }),
      o = await Promise.all(e);
    if (u) {
      let e = u.layouts;
      for (let t = 0; t < e.length; t++) e[t] || o.splice(t, 0, void 0);
    }
    d = await Rn({ url: l, params: i, branch: o, status: t, error: n, errors: u?.errors, form: c, route: u ?? null });
  } catch (t) {
    if (t instanceof me) return await sn(new URL(t.location, location.href));
    (d = await Kn({ error: await $(t, { url: l, params: i, route: a }), url: l, route: a })),
      (e.textContent = ``),
      (f = !1);
  }
  if (d) {
    if (d.props.page) {
      let e = Sn();
      d.props.page.state = e?.persistState ? A(e.state) : {};
    }
    await Ln(d, e, f);
  }
}
function ur(e) {
  return {
    dependencies: new Set(e?.dependencies ?? []),
    params: new Set(e?.params ?? []),
    parent: !!e?.parent,
    route: !!e?.route,
    url: !!e?.url,
    search_params: new Set(e?.search_params ?? []),
  };
}
function dr(e, t, n, r, i = null, a = !1, o) {
  let s,
    c,
    l = new Promise((e, t) => {
      (s = e), (c = t);
    });
  return (
    l.catch(F),
    {
      navigation: {
        from: r === `enter` ? null : { params: e.params, route: { id: e.route?.id ?? null }, url: e.url, scroll: Ct() },
        to: n && {
          params: o ? o.params : (t?.params ?? null),
          route: { id: o ? (o.route?.id ?? null) : (t?.route?.id ?? null) },
          url: o?.url ?? n,
          scroll: i,
        },
        willUnload: !a && !t,
        type: r,
        shallow: a,
        complete: l,
      },
      fulfil: s,
      reject: c,
    }
  );
}
function fr(e) {
  let t = new URL(e);
  return (t.hash = decodeURIComponent(e.hash)), t;
}
function pr(e) {
  T(e.props.page),
    (L.tree.data = e.props.tree.data),
    (L.tree.child = e.props.tree.child),
    `form` in e.props && (L.form = e.props.form),
    `error` in e.props && (L.error = e.props.error);
}
export { En as n, At as r, ar as t };
