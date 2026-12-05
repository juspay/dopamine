function e(e) {
  if (e === null) return null;
  let t = e.getRootNode(),
    n = t instanceof Document || t instanceof ShadowRoot ? t.activeElement : null;
  for (n ??= e.ownerDocument?.activeElement ?? null; n?.shadowRoot?.activeElement; ) n = n.shadowRoot.activeElement;
  return n;
}
function t(e) {
  if (e.length === 0) return `InProgress`;
  let t = e.startsWith(`+`) ? e.slice(1) : e;
  if (/[^0-9\s()\-.]/.test(t)) return `Invalid`;
  let n = t.replace(/[^0-9]/g, ``);
  return n.length > 15 ? `Invalid` : n.length >= 4 ? `Valid` : `InProgress`;
}
function n(e, t, n, s, c, l = {}) {
  let u = `Valid`;
  switch (t) {
    case `email`:
      u = a(e);
      break;
    case `tel`:
      u = n === null ? o(e, l.telPreset ?? null) : r(e, n, s);
      break;
    case `password`:
      u = i(e, n, s);
      break;
    case `text`:
      u = r(e, n, s);
  }
  return (
    c.forEach((t) => {
      let n = t(e, u);
      u =
        n === `Invalid` ? `Invalid` : n === `InProgress` ? `InProgress` : u === `Valid` && n === `Valid` ? `Valid` : u;
    }),
    u
  );
}
function r(e, t, n) {
  return t === null || t.test(e) ? `Valid` : (n !== null && n.test(e)) || e.length === 0 ? `InProgress` : `Invalid`;
}
function i(e, t, n) {
  return t === null || t.test(e) ? `Valid` : n !== null && n.test(e) && e.length === 0 ? `InProgress` : `Invalid`;
}
function a(e) {
  try {
    let t = new RegExp(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      ),
      n = new RegExp(/[^ ]{1,}[\w0-9.,_,@]{0,}/);
    return t.test(e) ? `Valid` : n.test(e) || e.length === 0 ? `InProgress` : `Invalid`;
  } catch (e) {
    console.error(`Email Regex creation failed: `, e);
  }
  return `Valid`;
}
function o(e, n) {
  return n === null
    ? t(e)
    : n.valid.test(e)
      ? `Valid`
      : n.inProgress.test(e) || e.length === 0
        ? `InProgress`
        : `Invalid`;
}
function s() {
  return (
    typeof window < `u` &&
    typeof window.matchMedia == `function` &&
    window.matchMedia(`(prefers-reduced-motion: reduce)`).matches
  );
}
export { n, e as r, s as t };
