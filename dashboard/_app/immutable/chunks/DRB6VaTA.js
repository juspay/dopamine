import { payload as e } from "../entry/payload.DSmR2FwN.js";
import {
  At as t,
  D as n,
  Dt as r,
  Et as i,
  F as a,
  H as o,
  L as s,
  N as c,
  R as l,
  Tt as u,
  U as d,
  V as f,
  W as p,
  a as m,
  at as h,
  bt as g,
  et as _,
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
} from "./BKwz_nvs.js";
import {
  a as ie,
  c as ae,
  d as oe,
  i as se,
  l as ce,
  n as w,
  o as le,
  r as ue,
  s as de,
  t as T,
  u as E,
} from "./B7cbjud-.js";
function fe(e) {
  try {
    e();
  } catch (e) {
    return e;
  }
}
var pe = class {
    constructor(e) {
      (this.status = e.status), (this.body = e);
    }
    toString() {
      return JSON.stringify(this.body);
    }
  },
  me = class extends pe {},
  he = class {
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
  ge = class extends Error {
    constructor(e, t, n) {
      super(n), (this.status = e), (this.text = t);
    }
  };
new TextEncoder(), new TextDecoder();
var _e = 2 ** 32 - 1,
  ve = _e - 1,
  ye = class extends Error {
    constructor(e, t, n, r) {
      super(e), (this.name = `DevalueError`), (this.path = t.join(``)), (this.value = n), (this.root = r);
    }
  },
  be = Symbol();
function xe(e, t) {
  let n = [];
  for (let r = 0; r < e.length; r += 1) {
    let i = e[r];
    i === be ? n.push(`.get(${t(e[++r])})`) : typeof i == `number` ? n.push(`[${i}]`) : n.push(Le(i));
  }
  return n;
}
var Se = Object.getOwnPropertyNames(Object.prototype).sort().join(`\0`);
function Ce(e) {
  let t = Object.getPrototypeOf(e);
  return (
    t === Object.prototype ||
    t === null ||
    Object.getPrototypeOf(t) === null ||
    Object.getOwnPropertyNames(t).sort().join(`\0`) === Se
  );
}
function we(e) {
  return Object.prototype.toString.call(e).slice(8, -1);
}
function Te(e) {
  return typeof Buffer < `u` && Buffer.isBuffer(e);
}
var Ee = /["<\\\u0000-\u001f\u2028\u2029]/,
  De = /[\ud800-\udfff]/,
  Oe = typeof String.prototype.isWellFormed == `function` ? (e) => e.isWellFormed() : (e) => !De.test(e),
  ke = /[<\u2028\u2029]/g,
  Ae = { "<": `\\u003C`, "\u2028": `\\u2028`, "\u2029": `\\u2029` };
function je(e) {
  return Ae[e];
}
function D(e) {
  return !Ee.test(e) && Oe(e) ? `"${e}"` : JSON.stringify(e).replace(ke, je);
}
var Me = 64,
  Ne = new Map();
function Pe(e) {
  if (e.length > Me) return D(e);
  let t = Ne.get(e);
  return (t === void 0 && (Ne.size >= 1024 && Ne.clear(), (t = D(e)), Ne.set(e, t)), t);
}
function Fe(e) {
  let t = Object.getOwnPropertySymbols(e);
  return t.length === 0 ? t : t.filter((t) => Object.getOwnPropertyDescriptor(e, t)?.enumerable);
}
var Ie = /^[a-zA-Z_$][a-zA-Z_$0-9]*$/;
function Le(e) {
  return Ie.test(e) ? `.` + e : `[` + JSON.stringify(e) + `]`;
}
function Re(e) {
  return !(!Number.isInteger(e) || e < 0 || e > ve);
}
function ze(e) {
  return !(!Number.isInteger(e) || e < 0 || e > _e);
}
function Be(e) {
  if (e.length === 0 || (e.length > 1 && e.charCodeAt(0) === 48)) return !1;
  for (let t = 0; t < e.length; t++) {
    let n = e.charCodeAt(t);
    if (n < 48 || n > 57) return !1;
  }
  return Re(+e);
}
function Ve(e) {
  for (var t = e.length - 1; t >= 0 && !Be(e[t]); t--);
  return t + 1;
}
function He(e) {
  let t = Object.keys(e);
  return ((t.length = Ve(t)), t);
}
function Ue(e) {
  return new Uint8Array(e).toBase64();
}
function We(e) {
  return Uint8Array.fromBase64(e).buffer;
}
function Ge(e) {
  return Buffer.from(e).toString(`base64`);
}
function Ke(e) {
  return Uint8Array.from(Buffer.from(e, `base64`)).buffer;
}
function qe(e) {
  let t = new Uint8Array(e),
    n = ``,
    r = 32768;
  for (let e = 0; e < t.length; e += r) {
    let i = t.subarray(e, e + r);
    n += String.fromCharCode.apply(null, i);
  }
  return btoa(n);
}
function Je(e) {
  let t = atob(e),
    n = t.length,
    r = new Uint8Array(n);
  for (let e = 0; e < n; e++) r[e] = t.charCodeAt(e);
  return r.buffer;
}
var Ye = typeof Uint8Array.fromBase64 == `function`,
  Xe = typeof process == `object` && process.versions?.node !== void 0,
  Ze = Ye ? Ue : Xe ? Ge : qe,
  Qe = Ye ? We : Xe ? Ke : Je;
function $e(e, t) {
  if (!t) return e;
  let n = {};
  for (let r of Object.keys(e)) n[r] = t[r] ?? e[r];
  return n;
}
var et = Object.freeze({ kind: `not-plain` }),
  tt = Object.freeze({ kind: `symbol-keys` }),
  nt = Object.freeze({
    identify: (e) => e,
    typeOf: (e) => (e === null ? `null` : typeof e),
    toPrimitive: (e) => e,
    tagOf: (e) => we(e),
    isThenable: (e) => typeof e.then == `function`,
    toPromise: (e) => Promise.resolve(e),
    unbox: (e) => e.valueOf(),
    toISOString: (e) => (isNaN(e.getDate()) ? `` : e.toISOString()),
    toStringValue: (e) => e.toString(),
    regExpInfo: (e) => ({ source: e.source, flags: e.flags }),
    valuesOf: (e) => e,
    entriesOf: (e) => e,
    viewInfo: (e) => (
      Te(e) && (e = new Uint8Array(e)),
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
    indicesOf: (e) => He(e),
    shapeOf: (e) =>
      Ce(e)
        ? Fe(e).length > 0
          ? tt
          : { kind: Object.getPrototypeOf(e) === null ? `null-proto` : `plain`, keys: Object.keys(e) }
        : et,
    get: (e, t) => e[t],
  }),
  rt = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, `byteLength`)?.get,
  it =
    typeof SharedArrayBuffer > `u`
      ? void 0
      : Object.getOwnPropertyDescriptor(SharedArrayBuffer.prototype, `byteLength`)?.get,
  at = Object.freeze({
    fromPrimitive: (e) => e,
    fromISOString: (e) => new Date(e),
    fromStringValue: (e, t) =>
      e === `URL` ? new URL(t) : e === `URLSearchParams` ? new URLSearchParams(t) : Temporal[e.slice(9)].from(t),
    fromArrayBuffer: (e) => e,
    fromRegExpInfo: (e, t) => new RegExp(e, t),
    fromViewInfo: (e, t, n, r) => {
      try {
        rt.call(t);
      } catch (e) {
        if (!it) throw e;
        it.call(t);
      }
      let i = globalThis[e];
      return n === void 0 ? new i(t) : new i(t, n, r);
    },
    box: (e) => Object(e),
    createArray: (e) => Array(e),
    createSparseArray: (e) => {
      let t = [];
      return ((t[ve] = void 0), delete t[ve], (t.length = e), t);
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
function O() {
  throw Error(`Invalid input`);
}
function ot(e, t, n) {
  return st(JSON.parse(e), t, n);
}
function st(e, t, n) {
  let r = $e(at, n?.operations);
  if (typeof e == `number`) return c(e, !0);
  (Array.isArray(e) && e.length !== 0) || O();
  let i = e,
    a = Array(i.length),
    o = null;
  function s(e) {
    return ((!Re(e) || e >= i.length) && O(), i[e]);
  }
  function c(e, n = !1) {
    if (e === -1) return r.fromPrimitive(void 0);
    if (e === -3) return r.fromPrimitive(NaN);
    if (e === -4) return r.fromPrimitive(1 / 0);
    if (e === -5) return r.fromPrimitive(-1 / 0);
    if (e === -6) return r.fromPrimitive(-0);
    if (((n || typeof e != `number`) && O(), e in a)) return a[e];
    e >= i.length && O();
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
          return (o.add(t), (a[e] = u(c(t))), o.delete(t), a[e]);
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
              (e !== void 0 && typeof e != `object`) || n || O();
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
            (Array.isArray(i) && i[0] === `ArrayBuffer`) || O();
            let o = c(t);
            a[e] = r.fromViewInfo(n, o, l[2], l[3]);
            break;
          }
          case `ArrayBuffer`: {
            let t = l[1];
            if (typeof t != `string`) throw Error(`Invalid ArrayBuffer encoding`);
            a[e] = r.fromArrayBuffer(Qe(t));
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
        ze(t) || O();
        let n = r.createSparseArray(t);
        a[e] = n;
        for (let e = 2; e < l.length; e += 2) {
          let i = l[e];
          (!Re(i) || i >= t) && O(), r.set(n, i, c(l[e + 1]));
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
function ct(e, t, n) {
  let r = lt(!1, e, t, n);
  return typeof r == `string` ? r : `[${r.join(`,`)}]`;
}
function lt(e, t, n, r) {
  let i = $e(nt, r?.operations),
    a = [],
    o = new Map(),
    s = [];
  if (n) for (let e of Object.getOwnPropertyNames(n)) s.push({ key: e, fn: n[e] });
  let c = [],
    l = 0;
  function u(e, n) {
    throw new ye(
      e,
      xe(c, (e) => {
        let t = i.typeOf(e);
        return t !== `object` && t !== `function` && t !== `symbol` ? ut(i.toPrimitive(e)) : `...`;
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
      if (i) return ((a[n] = `["${e}",${d(i)}]`), n);
    }
    r === `function`
      ? u(`Cannot stringify a function`, t)
      : r === `symbol` && u(`Cannot stringify a Symbol primitive`, t);
    let m = ``;
    if (r !== `object`) m = ut(r === `number` ? f : i.toPrimitive(t));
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
          m = `["URL",${D(i.toStringValue(t))}]`;
          break;
        case `URLSearchParams`:
          m = `["URLSearchParams",${D(i.toStringValue(t))}]`;
          break;
        case `RegExp`:
          let { source: n, flags: r } = i.regExpInfo(t);
          m = r ? `["RegExp",${D(n)},"${r}"]` : `["RegExp",${D(n)}]`;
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
          for (let [e, n] of i.entriesOf(t)) c.push(be, e), (m += `,${d(e)},${d(n)}`), c.pop(), c.pop();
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
          m = `["ArrayBuffer","${Ze(i.toArrayBuffer(t))}"]`;
          break;
        case `Temporal.Duration`:
        case `Temporal.Instant`:
        case `Temporal.PlainDate`:
        case `Temporal.PlainTime`:
        case `Temporal.PlainDateTime`:
        case `Temporal.PlainMonthDay`:
        case `Temporal.PlainYearMonth`:
        case `Temporal.ZonedDateTime`:
          m = `["${e}",${D(i.toStringValue(t))}]`;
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
                (m += `,${Pe(n)},${d(i.get(t, n))}`),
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
                (m += `${Pe(r)}:${d(i.get(t, r))}`),
                c.pop();
            m += `}`;
          }
        }
      }
    }
    return ((a[n] = m), n);
  }
  let f = d(t);
  return f < 0 ? `${f}` : a;
}
function ut(e) {
  let t = typeof e;
  return t === `string`
    ? D(e)
    : e === void 0
      ? `-1`
      : e === 0 && 1 / e < 0
        ? `-6`
        : t === `bigint`
          ? `["BigInt","${e}"]`
          : String(e);
}
var k = () => {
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
    (k = (e) => ct(e, dt)),
    (A = (e) => ot(e, ft));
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
    return ((u.errors.length = u.layouts.length = Math.max(u.errors.length, u.layouts.length)), u);
  });
  function a(t) {
    let n = t < 0;
    return (n && (t = ~t), [n, e[t]]);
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
function wt(e, t) {
  return e.getAttribute(`data-sveltekit-${t}`);
}
var Tt = { ...M, "": M.hover };
function Et(e) {
  let t = e.assignedSlot ?? e.parentNode;
  return (t?.nodeType === 11 && (t = t.host), t);
}
function Dt(e, t) {
  for (; e && e !== t; ) {
    if ((e instanceof HTMLAnchorElement || e instanceof SVGAElement) && e.hasAttribute(`href`)) return e;
    e = Et(e);
  }
}
function Ot(e, t, n) {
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
    a = !r || !!i || kt(r, t, n) || (e.getAttribute(`rel`) || ``).split(/\s+/).includes(`external`),
    o = r?.origin === xt && e.hasAttribute(`download`);
  return { url: r, external: a, target: i, download: o };
}
function N(e) {
  let t = null,
    n = null,
    r = null,
    i = null,
    a = null,
    o = e;
  for (; o && o !== document.documentElement; )
    t === null && (t = wt(o, `preload-code`)),
      n === null && (n = wt(o, `preload-data`)),
      r === null && (r = wt(o, `reload`)),
      i === null && (i = wt(o, `replacestate`)),
      a === null && (a = wt(o, `reset`)),
      (o = Et(o));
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
    preload_code: Tt[t ?? `false`],
    preload_data: Tt[n ?? `false`],
    reload: s(r),
    replace_state: s(i),
    reset: s(a) ?? !0,
  };
}
function kt(e, t, n) {
  return e.origin !== xt || !e.pathname.startsWith(t) ? !0 : n ? e.pathname !== location.pathname : !1;
}
function At(e, t) {
  let n = t ? (e.hash.split(`#`, 3)[2] ?? ``) : e.hash.slice(1);
  return n ? document.getElementById(decodeURIComponent(n)) : null;
}
function jt(e) {}
function Mt(e) {
  let t = document.activeElement;
  e && (t instanceof HTMLElement || t instanceof SVGElement) && t !== document.body && t.blur();
}
function Nt(e) {
  let t = e.getAttribute(`tabindex`);
  e.setAttribute(`tabindex`, `-1`),
    e.focus({ preventScroll: !0, focusVisible: !1 }),
    t === null ? e.removeAttribute(`tabindex`) : e.setAttribute(`tabindex`, t);
}
function Pt(e) {
  let t = window.parent === window || document.hasFocus(),
    n = document.querySelector(`[autofocus]`);
  if (n) t && n.focus();
  else {
    t && Nt(At(e, !1) ?? document.body);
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
var Ft = !0;
function It(e, t, n) {
  if (t && Ft) {
    if (n) scrollTo(n.x, n.y);
    else {
      let t = At(e, !1);
      t ? t.scrollIntoView() : scrollTo(0, 0);
    }
  }
  Ft = !0;
}
function Lt(e) {
  throw Error(`https://svelte.dev/e/kit/navigation_external_url`);
}
function Rt(e) {
  throw Error(`https://svelte.dev/e/kit/navigation_route_missing`);
}
function zt(e) {
  throw Error(`https://svelte.dev/e/kit/redirect_loop`);
}
var P = gt(`sveltekit:navigation-snapshot`) ?? {},
  Bt = new Set();
function Vt() {
  return new Set(Bt);
}
function Ht(e) {
  Bt.size === 0 ? delete P[e] : (P[e] = Object.fromEntries(Array.from(Bt, ({ id: e, capture: t }) => [e, k(t())])));
}
function Ut(e, t) {
  let n = P[e];
  for (let e of Bt) n && Object.hasOwn(n, e.id) ? e.restore(A(n[e.id])) : t?.has(e) && e.reset?.();
}
function Wt(e) {
  delete P[e];
}
function Gt(e) {
  Ht(e), _t(yt, P);
}
var Kt = new Set([`load`, `prerender`, `csr`, `ssr`, `trailingSlash`, `config`]);
[...Kt], [...new Set([...Kt])];
function F() {}
var qt = p(
    `<div id="svelte-announcer" aria-live="assertive" aria-atomic="true" style="position: absolute; left: 0; top: 0; clip: rect(0 0 0 0); clip-path: inset(50%); overflow: hidden; white-space: nowrap; width: 1px; height: 1px"><!></div>`,
  ),
  Jt = p(`<!> <!>`, 1);
function Yt(e, a) {
  i(a, !0);
  let s = (e, t = r, i = r) => {
      let u = (e, t = r) => {
          var i = d(),
            a = S(i);
          n(
            a,
            () => h(g),
            (e, n) => {
              n(e, {
                get error() {
                  return t();
                },
              });
            },
          ),
            o(e, i);
        },
        p = ne(() => t().component),
        g = ne(() => t().error),
        _ = ne(() => t().data);
      var v = d(),
        y = S(v);
      f(
        y,
        {
          get failed() {
            return h(g) ? u : void 0;
          },
          get onerror() {
            return h(g) ? a.onerror : void 0;
          },
        },
        (e) => {
          var r = d(),
            u = S(r),
            f = (e) => {
              var r = d(),
                c = S(r);
              n(
                c,
                () => h(p),
                (e, n) => {
                  m(
                    n(e, {
                      get data() {
                        return h(_);
                      },
                      get form() {
                        return a.form;
                      },
                      get params() {
                        return a.page.params;
                      },
                      children: (e, n) => {
                        s(
                          e,
                          () => t().child,
                          () => i() + 1,
                        );
                      },
                      $$slots: { default: !0 },
                    }),
                    (e) => (l()[i()] = e),
                    () => l()?.[i()],
                  );
                },
              ),
                o(e, r);
            },
            g = (e) => {
              var t = d(),
                r = S(t);
              n(
                r,
                () => h(p),
                (e, t) => {
                  m(
                    t(e, {
                      get data() {
                        return h(_);
                      },
                      get form() {
                        return a.form;
                      },
                      get params() {
                        return a.page.params;
                      },
                      get error() {
                        return a.error;
                      },
                    }),
                    (e) => (l()[i()] = e),
                    () => l()?.[i()],
                  );
                },
              ),
                o(e, t);
            };
          c(u, (e) => {
            t().child ? e(f) : e(g, -1);
          }),
            o(e, r);
        },
      ),
        o(e, v);
    },
    l = te(a, `components`, 7),
    p = g(!1),
    y = g(!1),
    x = g(``);
  rr(() => {
    h(p) ? (C(y, !0), C(x, document.title || `untitled page`, !0)) : C(p, !0);
  });
  var ie = Jt(),
    ae = S(ie);
  s(
    ae,
    () => a.tree,
    () => 0,
  );
  var oe = b(ae, 2),
    se = (e) => {
      var n = qt(),
        r = _(n),
        i = (e) => {
          var t = ee();
          v(() => re(t, h(x))), o(e, t);
        };
      c(r, (e) => {
        h(y) && e(i);
      }),
        t(n),
        o(e, n);
    };
  c(oe, (e) => {
    h(p) && e(se);
  }),
    o(e, ie),
    u();
}
var Xt = class {
    #e;
    get form() {
      return h(this.#e);
    }
    set form(e) {
      C(this.#e, e);
    }
    #t;
    get error() {
      return h(this.#t);
    }
    set error(e) {
      C(this.#t, e);
    }
    page;
    components = [];
    tree;
    onerror;
    constructor({ page: e, tree: t, form: n, error: r, onerror: i = F }) {
      (this.page = e), (this.tree = t), (this.onerror = i), (this.#e = g(n)), (this.#t = g(r));
    }
  },
  Zt = class {
    component;
    error;
    #e = g({});
    get data() {
      return h(this.#e);
    }
    set data(e) {
      C(this.#e, e);
    }
    #t = g();
    get child() {
      return h(this.#t);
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
  I = new Set(),
  L = gt(`sveltekit:history-info`) ?? {},
  tn = gt(`sveltekit:snapshot`) ?? {},
  R;
function nn(e) {
  L[e].scroll = Ct();
}
function rn(e, t) {
  L[e] = { ...L[e], resetIndex: t.resetIndex };
}
function an(e, t) {
  Wt(e);
  let n = e + 1;
  for (; L[n]; ) delete L[n], Wt(n), (n += 1);
  for (n = t + 1; tn[n]; ) delete tn[n], (n += 1);
}
function on(e, t = !1) {
  return (t ? location.replace(e.href) : (location.href = e.href), new Promise(F));
}
async function sn() {
  try {
    if (`serviceWorker` in navigator) {
      let e = await navigator.serviceWorker.getRegistration(E || `/`);
      e && (await e.update());
    }
  } catch {}
}
var cn,
  ln,
  un,
  z,
  dn,
  B,
  fn = {},
  pn = {},
  mn = [],
  V = null;
function hn() {
  V?.fork?.then((e) => e?.discard()), (V = null), (Q = { element: void 0, href: void 0 });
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
    for (let e in t) fn[e] = t[e];
    for (let e in r) fn[e] = r[e];
    for (let e in i) fn[e] = i[e];
    for (let e in n) pn[e] = n[e];
  }
  document.URL !== location.href && (location.href = location.href),
    (B = t),
    pt(B.hooks.transport ?? {}),
    await t.hooks.init?.(),
    (cn = ht(t)),
    (z = document.documentElement),
    (dn = n),
    (ln = t.nodes[0]),
    (un = t.nodes[1]);
  let [i] = await Promise.all([ln(), un()]),
    a = new Zt(i.component, void 0);
  R = new Xt({ page: T, tree: a, form: void 0, error: void 0, onerror: (e, t) => I.add(t) });
  let o = Sn();
  (K = o?.historyIndex ?? 0),
    (q = o?.navigationIndex ?? 0),
    (J = o?.resetIndex ?? 0),
    K ||
      ((K = q = J = Date.now()),
      history.replaceState(
        {
          ...history.state,
          [j]: { historyIndex: K, navigationIndex: q, state: k({}), persistState: !1, resetIndex: K },
        },
        ``,
      )),
    rn(K, Sn());
  let s = L[K]?.scroll;
  function c() {
    s && ((history.scrollRestoration = `manual`), scrollTo(s.x, s.y));
  }
  r
    ? (c(), await lr(dn, r))
    : (await Zn({
        type: `enter`,
        url: St(B.hash ? fr(new URL(location.href)) : location.href),
        replace_state: !0,
        state: o?.persistState ? A(o.state) : {},
        persist_state: o?.persistState ?? !1,
      }),
      c()),
    cr();
}
function kn() {
  (mn.length = 0), (xn = !1);
}
function An(e) {
  R.components.some((e) => e?.snapshot) && (tn[e] = R.components.map((e) => e?.snapshot?.capture()));
}
function jn(e) {
  tn[e]?.forEach((e, t) => {
    R.components[t]?.snapshot?.restore(e);
  });
}
function Mn() {
  nn(K), _t(bt, L), An(q), _t(vt, tn), Gt(K);
}
async function Nn(e, t = {}, n = 0, r = {}, i) {
  let a, o;
  t.refreshAll && hn(),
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
  if (e.id !== V?.id) {
    hn();
    let t = {};
    Cn.add(t),
      (V = {
        id: e.id,
        token: t,
        promise: Un({ ...e, preload: t }).finally(() => {
          Cn.delete(t);
        }),
        fork: null,
      }),
      V.promise.catch(hn);
  }
  return V.promise;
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
    (n ? s : l)(Yt, {
      target: t,
      props: R,
      transformError: async (e) => {
        let t = await $(e, U.nav);
        return (ue({ error: t, status: t.status }), t);
      },
    }),
    await Promise.resolve(),
    n)
  ) {
    let e = {
      from: null,
      to: { ...r, scroll: L[K]?.scroll ?? Ct() },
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
  if (E && (e.pathname === E || e.pathname === E + `/`)) c = `always`;
  else for (let e of n) e?.slash !== void 0 && (c = e.slash);
  (e.pathname = le(e.pathname, c)), (e.search = e.search);
  let l = {
    type: `loaded`,
    state: { url: e, params: t, branch: n, error: a, route: o },
    props: { page: { ...T }, tree: {} },
  };
  a && (l.props.error = a), s !== void 0 && (l.props.form = s);
  let u = {},
    d = !T,
    f = r && (await Qt(n, r, (e) => e().then((e) => e.component))),
    p = l.props.tree,
    m = 1,
    h = R.tree;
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
    (!U.url || e.href !== U.url.href || U.error !== a || (s !== void 0 && s !== T.form) || d) &&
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
  for (let e of i.dependencies) if (mn.some((t) => t(new URL(e)))) return !0;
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
  if (!o && V?.id === e) return (Cn.delete(V.token), V.promise);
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
        if (t instanceof he) return { type: `redirect`, status: t.status, location: t.location };
        if (a && Cn.has(a)) throw await $(t, { params: r, url: n, route: { id: i.id } });
        let o;
        if (t instanceof pe) o = await $(t, { params: r, url: n, route: { id: i.id } });
        else {
          if (await se.check()) return (await sn(), await on(n));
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
          loader: ln,
          url: t,
          params: r,
          route: n,
          parent: () => Promise.resolve({}),
          server_data_node: Vn(null),
        }),
        { node: await un(), loader: un, universal: null, server: null, data: null },
      ],
      error: e,
      errors: [],
      route: null,
    });
  } catch (e) {
    if (e instanceof he) {
      await Nn(new URL(e.location, location.href));
      return;
    }
    let i = await B.get_error_template(),
      a = await $(e, { url: t, params: r, route: n }),
      o = String(a?.message ?? ``)
        .replace(/&/g, `&amp;`)
        .replace(/</g, `&lt;`)
        .replace(/>/g, `&gt;`),
      s = i({ status: a.status, message: o }),
      c = new DOMParser().parseFromString(s, `text/html`);
    throw (
      document.documentElement.replaceChild(document.adoptNode(c.head), document.head),
      document.documentElement.replaceChild(document.adoptNode(c.body), document.body),
      e
    );
  }
}
async function qn(e) {
  return e;
}
async function Z(e, t) {
  if (e && !kt(e, E, B.hash)) {
    let n = await qn(e);
    if (!n) return;
    let r = Jn(n);
    for (let n of cn) {
      let i = n.exec(r);
      if (i) return { id: Yn(e), invalidating: t, route: n, params: i, url: e };
    }
  }
}
function Jn(e) {
  return ie(B.hash ? e.hash.replace(/^#/, ``).replace(/[?#].+/, ``) : e.pathname.slice(E.length)) || `/`;
}
function Yn(e) {
  return (B.hash ? e.hash.replace(/^#/, ``) : e.pathname) + e.search;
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
  return (W || gn.forEach((e) => e(u)), c ? null : l);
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
    let e = kt(t, E, B.hash),
      n = e && !1;
    if (e && !n) return await on(t, i);
    b = await er(
      t,
      { id: null },
      await $(new ge(404, `Not Found`, `Not found: ${t.pathname}${n ? ` (did you forget the hash?)` : ``}`), {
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
      V?.id === f?.id && hn(),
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
          fe(() => zt({ url: t.href })),
          { url: t, params: {}, route: { id: null } },
        ),
        url: t,
        route: { id: null },
      })),
      !b)
    )
      return;
  } else if (b.props.page.status >= 400 && (await se.check())) return (await sn(), await on(t, i));
  if (
    (kn(),
    yn && !n && (nn(_), An(v), i ? Wt(_) : Ht(_)),
    b.props.page.url.pathname !== t.pathname && (t.pathname = b.props.page.url.pathname),
    n)
  )
    a = n.state;
  else {
    let n = k(a);
    a = A(n);
    let s = +!i;
    e !== `enter` && r && (J += 1);
    let c = { [j]: { historyIndex: (K += s), navigationIndex: (q += s), state: n, persistState: o, resetIndex: J } };
    (i ? history.replaceState : history.pushState).call(history, c, ``, t), rn(K, c[j]), i || an(K, q);
  }
  let x = f && V?.id === f.id ? V.fork : null;
  V?.fork && !x ? hn() : ((V = null), (Q = { element: void 0, href: void 0 })),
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
      Mt(r);
    let i = x && (await x);
    if (i) {
      te = i.commit();
      for (let e of I) e();
      I.clear();
    } else
      pr(b),
        (te = y().then(() => {
          for (let e of I) e();
          I.clear();
        }));
    bn = !0;
  } else await Ln(b, dn, !1);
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
      ? (It(n, i, r),
        i && document.activeElement === document.body && Pt(n),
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
    : await on(e, r);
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
  z.addEventListener(`mouseover`, (e) => {
    if (!(e.target instanceof Element)) return;
    let n = Dt(e.target, z);
    if (!n || n === t) return;
    r(), (t = n);
    let a = N(n);
    (a.preload_code < M.hover && a.preload_data < M.hover) ||
      (n.addEventListener(`mousemove`, i), n.addEventListener(`mouseleave`, r, { once: !0 }), i());
  });
  function a(e) {
    if (e.defaultPrevented) return;
    let t = Dt(e.composedPath()[0], z);
    t && s(t, M.tap);
  }
  z.addEventListener(`mousedown`, a), z.addEventListener(`touchstart`, a, { passive: !0 });
  let o = new IntersectionObserver(
    (e) => {
      for (let t of e) t.isIntersecting && (In(new URL(t.target.href)), o.unobserve(t.target));
    },
    { threshold: 0 },
  );
  async function s(e, t) {
    let r = e === Q.element && e?.href === Q.href && t >= n;
    if (!e || r) return;
    let { url: i, external: a, download: o } = Ot(e, E, B.hash);
    if (a || o) return;
    let s = N(e),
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
    for (let e of z.querySelectorAll(`a`)) {
      let { url: t, external: n, download: r } = Ot(e, E, B.hash);
      if (n || r) continue;
      let i = N(e);
      i.reload || (i.preload_code === M.viewport && o.observe(e), i.preload_code === M.eager && In(t));
    }
  }
  H.add(c), c();
}
async function $(e, t) {
  if (e instanceof me) return e.body;
  let n;
  n =
    e instanceof pe
      ? { kind: `app`, error: e.body }
      : e instanceof ge
        ? { kind: `framework`, error: { status: e.status, message: e.text } }
        : { kind: `unknown`, error: e };
  let r = n.kind === `unknown` ? { status: 500, message: `Internal Error` } : n.error,
    i = { ...n, event: t },
    a = await B.hooks.handleError(i);
  return { ...r, ...a };
}
function nr(e, t) {
  a(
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
  n.origin !== xt && Lt({ caller: t, url: String(e) });
  let r = await Z(n, !1);
  return (r || Rt({ caller: t, url: String(e) }), r);
}
async function ar(e, t = {}) {
  let n = t.replace ?? t.replaceState ?? !1,
    r = await ir(e, `goto`);
  return t.shallow
    ? sr(r, t.state ?? {}, { replace: n, persist_state: t.persistState ?? !1, reset: t.reset ?? !1 }, `goto`)
    : Nn(r.url, { ...t, replace: n, refreshAll: t.refreshAll ?? t.invalidateAll }, 0, {}, r);
}
function or(e) {
  if (typeof e == `function`) mn.push(e);
  else {
    let { href: t } = new URL(e, location.href);
    mn.push((e) => e.href === t);
  }
}
async function sr(e, t, { replace: n, persist_state: r, reset: i }, a) {
  let o = e.url,
    s = Vt(),
    c = a === `goto` ? Xn({ url: o, type: `goto`, intent: e, shallow: !0 }) : void 0;
  if (!c && a === `goto`) return;
  let l = {};
  c && ((Y = X = l), (W = !0), w(c.navigation)), n ? Wt(K) : (nn(K), Ht(K)), i && (J += 1);
  let u = k(t);
  t = A(u);
  let d = {
    [j]: {
      historyIndex: (K += +!n),
      navigationIndex: q,
      pageUrl: T.url.href,
      state: u,
      persistState: r,
      resetIndex: J,
    },
  };
  (n ? history.replaceState : history.pushState).call(history, d, ``, o),
    rn(K, d[j]),
    n || ((bn = !0), an(K, q)),
    c && (await Qn(c.navigation)),
    Mt(i),
    ue({ state: t, shallow: { params: e?.params ?? null, route: e ? { id: e.route.id } : null, url: o } }),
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
    z.addEventListener(`click`, async (t) => {
      if (t.button || t.metaKey || t.ctrlKey || t.shiftKey || t.altKey || t.defaultPrevented) return;
      let n = Dt(t.composedPath()[0], z);
      if (!n) return;
      let { url: r, external: i, target: a, download: o } = Ot(n, E, B.hash);
      if (!r) return;
      if (a === `_parent` || a === `_top`) {
        if (window.parent !== window) return;
      } else if (a && a !== `_self`) return;
      let s = N(n);
      if (
        (!(n instanceof SVGAElement) &&
          r.protocol !== location.protocol &&
          r.protocol !== `https:` &&
          r.protocol !== `http:`) ||
        o
      )
        return;
      let [c, l] = (B.hash ? r.hash.replace(/^#/, ``) : r.href).split(`#`),
        u = c === de(location);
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
        if (((G = { ...Sn(), resetIndex: J + +!!s.reset }), nn(K), e(r), !s.replace_state)) return;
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
    z.addEventListener(`submit`, (e) => {
      if (e.defaultPrevented) return;
      let t = HTMLFormElement.prototype.cloneNode.call(e.target),
        n = e.submitter;
      if ((n?.formTarget || t.target) === `_blank` || (n?.formMethod || t.method) !== `get`) return;
      let r = new URL((n?.hasAttribute(`formaction`) && n?.formAction) || t.action);
      if (kt(r, E, !1)) return;
      let i = e.target,
        a = N(i);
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
          i = L[K];
        if (r === K) return;
        Y = X = {};
        let a = r - K,
          o = n.resetIndex,
          s = o !== (i?.resetIndex ?? J),
          c = L[r]?.scroll,
          l = A(n.state),
          u = new URL(n.pageUrl ?? location.href),
          d = n.navigationIndex,
          f = U.url && (location.href + U.url.href).includes(`#`) ? de(location) === de(U.url) : !1,
          p = d === q && ((bn && (n.pageUrl === void 0 || n.pageUrl === location.href)) || f),
          m = n.pageUrl ? new URL(location.href) : null,
          h = K,
          g = q,
          _ = J;
        nn(h), p || An(g), Ht(h), (K = r), (q = d), (J = o);
        let v = Y,
          y = m ? await Z(m, !1) : void 0;
        if (Y !== v) return;
        let ee = m ? { params: y?.params ?? null, route: y ? { id: y.route.id } : null, url: m } : null;
        if (p) {
          Mt(s), ue({ state: l, shallow: ee }), e(u), s && c && scrollTo(c.x, c.y), Ut(K, Vt()), (W = !1), w(null);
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
      } else G || (e(new URL(location.href)), B.hash && location.reload());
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
          rn(K, e);
      }
    });
  for (let e of document.querySelectorAll(`link`)) en.has(e.rel) && (e.href = e.href);
  addEventListener(`pageshow`, (e) => {
    if (e.persisted) {
      w(null);
      let e = L[K]?.scroll;
      e && scrollTo(e.x, e.y);
    }
  });
  function e(e) {
    (U.url = e), ue({ url: e });
  }
}
async function lr(e, { status: t, error: n, node_ids: r, params: i, route: a, server_route: o, data: s, form: c }) {
  vn = !0;
  let l = new URL(location.href),
    u;
  ({ params: i = {}, route: a = { id: null } } = (await Z(l, !1)) || {}), (u = cn.find(({ id: e }) => e === a.id));
  let d,
    f = !0;
  try {
    let e = r.map(async (t, n) => {
        let r = s[n];
        return (
          r?.uses && (r.uses = ur(r.uses)),
          zn({
            loader: B.nodes[t],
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
    if (t instanceof he) return await on(new URL(t.location, location.href));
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
  return ((t.hash = decodeURIComponent(e.hash)), t);
}
function pr(e) {
  ue(e.props.page),
    (R.tree.data = e.props.tree.data),
    (R.tree.child = e.props.tree.child),
    `form` in e.props && (R.form = e.props.form),
    `error` in e.props && (R.error = e.props.error);
}
export { En as n, jt as r, ar as t };
