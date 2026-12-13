// Runs Grimspire's game script in Node with @napi-rs/canvas and a stub DOM (no WebGL: the classic 2D path).
// Usage: const H=require('./harness.cjs'); const G=await H.boot(path, {w,h,hash});
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const NC = require('@napi-rs/canvas');

function stubEl(tag) {
  const listeners = {};
  const el = {
    tagName: (tag || 'div').toUpperCase(), style: new Proxy({setProperty(){},removeProperty(){},getPropertyValue(){return ''}}, { get: (o, k) => (k in o ? o[k] : ''), set: (o, k, v) => { o[k] = v; return true } }),
    classList: { _s: new Set(), add(...a) { a.forEach(x => this._s.add(x)) }, remove(...a) { a.forEach(x => this._s.delete(x)) }, toggle(x, f) { const on = f === undefined ? !this._s.has(x) : f; on ? this._s.add(x) : this._s.delete(x); return on }, contains(x) { return this._s.has(x) } },
    dataset: {}, children: [], childNodes: [], attributes: {}, textContent: '', innerHTML: '', value: '', checked: false, disabled: false, hidden: false,
    offsetWidth: 100, offsetHeight: 20, clientWidth: 100, clientHeight: 20, scrollTop: 0, scrollHeight: 0,
    addEventListener(t, f) { (listeners[t] = listeners[t] || []).push(f) }, removeEventListener() { }, dispatchEvent() { return true },
    appendChild(c) { this.children.push(c); return c }, append(...c) { this.children.push(...c) }, prepend() { }, insertBefore(c) { return c }, removeChild(c) { return c }, remove() { }, replaceChildren() { this.children = [] },
    setAttribute(k, v) { this.attributes[k] = v }, getAttribute(k) { return this.attributes[k] ?? null }, removeAttribute() { }, hasAttribute() { return false },
    querySelector() { return stubEl('div') }, querySelectorAll() { return [] }, closest() { return null }, contains() { return false },
    getBoundingClientRect() { return { x: 0, y: 0, left: 0, top: 0, right: 100, bottom: 20, width: 100, height: 20 } },
    focus() { }, blur() { }, click() { }, scrollIntoView() { }, animate() { return { finished: Promise.resolve(), cancel() { } } },
    cloneNode() { return stubEl(tag) }, _l: listeners,
  };
  return new Proxy(el,{get:(o,k)=>{if(k in o)return o[k];if(typeof k==='symbol')return undefined;if(/^(on|offset|client|scroll|inner|outer|node|parent|first|last|next|previous)/.test(k))return k.startsWith('on')?null:(/Width|Height|Left|Top/.test(k)?0:null);return function(){return undefined}},set:(o,k,v)=>{o[k]=v;return true}});
}

function mkCanvas(w = 300, h = 150) {
  const c = NC.createCanvas(Math.max(1, w | 0), Math.max(1, h | 0));
  const base = stubEl('canvas');
  // keep the native canvas object (drawImage needs it); bolt DOM-ish props on
  for (const k of Object.keys(base)) if (!(k in c)) { try { c[k] = base[k] } catch (e) { } }
  const gc = c.getContext.bind(c);
  c.getContext = (t, o) => (t === '2d' ? gc('2d', o) : null);
  c.toDataURL = c.toDataURL ? c.toDataURL.bind(c) : () => '';
  return c;
}

async function boot(file, opt = {}) {
  const W = opt.w || 1280, Hh = opt.h || 720;
  const html = fs.readFileSync(file, 'utf8');
  const s0 = html.indexOf('<script>') + 8, s1 = html.lastIndexOf('</script>');
  let src = html.slice(s0, s1);
  for (const [a, b] of (opt.patches || [])) { if (src.split(a).length !== 2) console.error('PATCH not unique/found:', a.slice(0, 60)); src = src.replace(a, b) }
  const raf = [];
  const byId = {};
  const main = mkCanvas(W, Hh); main.id = 'cv';
  byId.cv = main;
  const doc = {
    body: stubEl('body'), head: stubEl('head'), documentElement: stubEl('html'), activeElement: null, hidden: false, title: '',
    fonts: { ready: Promise.resolve(), load: () => Promise.resolve([]), check: () => true, add() { } },
    createElement: t => (t === 'canvas' ? mkCanvas() : t === 'img' ? new NC.Image() : stubEl(t)),
    createElementNS: (_, t) => stubEl(t),
    createTextNode: t => ({ textContent: t }),
    getElementById: id => byId[id] || (byId[id] = stubEl('div')),
    querySelector: s => { if (s[0] === '#') { const id = s.slice(1); return byId[id] || (byId[id] = (id === 'cv' ? main : stubEl('div'))) } return stubEl('div') },
    querySelectorAll: () => [], addEventListener() { }, removeEventListener() { },
    fullscreenEnabled: false, exitFullscreen() { },
  };
  const store = {};
  let rs = 12345; const SM = Object.create(Math); SM.random = () => { rs = (rs * 1103515245 + 12345) >>> 0; return ((rs >>> 8) & 0xffffff) / 0x1000000 };
  Object.getOwnPropertyNames(Math).forEach(k => { if (k !== 'random') Object.defineProperty(SM, k, { value: Math[k] }) });
  const ctx = {
    console, Math: SM, Date, JSON, Promise, Map, Set, WeakMap, Array, Object, Number, String, Boolean, Symbol, Error, TypeError, RegExp, Proxy, Reflect,
    Float32Array, Float64Array, Int32Array, Uint8Array, Uint8ClampedArray, Uint16Array, Int16Array, Uint32Array, Int8Array, ArrayBuffer, DataView,
    setTimeout, clearTimeout, setInterval: () => 0, clearInterval() { }, queueMicrotask, structuredClone, TextEncoder, TextDecoder, atob, btoa, URL, URLSearchParams,
    isFinite, isNaN, parseFloat, parseInt, encodeURIComponent, decodeURIComponent, BigInt,
    document: doc, navigator: { userAgent: 'node', maxTouchPoints: 0, hardwareConcurrency: 4, clipboard: {}, vibrate() { } },
    location: { hash: opt.hash || '', search: '', href: 'http://local/', pathname: '/', origin: 'http://local', protocol: 'http:', host: 'local', reload() { } },
    history: { replaceState() { }, pushState() { } },
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v) }, removeItem: k => { delete store[k] } },
    sessionStorage: { getItem: () => null, setItem() { }, removeItem() { } },
    matchMedia: () => ({ matches: false, addEventListener() { }, addListener() { } }),
    requestAnimationFrame: f => { raf.push(f); return raf.length }, cancelAnimationFrame() { },
    performance: { now: () => Number(process.hrtime.bigint() / 1000n) / 1000 },
    innerWidth: W, innerHeight: Hh, devicePixelRatio: 1, screen: { width: W, height: Hh },
    Image: NC.Image, ImageData: NC.ImageData, Path2D: NC.Path2D, DOMMatrix: NC.DOMMatrix, OffscreenCanvas: undefined,
    addEventListener() { }, removeEventListener() { }, dispatchEvent() { }, getComputedStyle: () => new Proxy({}, { get: () => '' }),
    fetch: () => Promise.reject(new Error('no fetch')), Audio: function () { return { play: () => Promise.resolve(), pause() { }, addEventListener() { } } },
    ResizeObserver: function () { return { observe() { }, disconnect() { } } }, MutationObserver: function () { return { observe() { }, disconnect() { } } },
    IntersectionObserver: function () { return { observe() { }, disconnect() { } } },
    visualViewport: { width: W, height: Hh, scale: 1, addEventListener() { } },
    crypto: { getRandomValues: a => { for (let i = 0; i < a.length; i++)a[i] = (Math.random() * 256) | 0; return a }, randomUUID: () => 'x' },
    alert() { }, confirm: () => false, prompt: () => null, scrollTo() { }, open() { },
  };
  ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  try { vm.runInContext(src, ctx, { filename: 'grimspire.js' }) } catch (e) { console.error('BOOT ERR', e.message, e.stack.split('\n').slice(0, 4).join('\n')) }
  const G = ctx.__G;
  return { ctx, G, main, raf, seed: v => { rs = v >>> 0 }, tick: (n = 1) => { for (let i = 0; i < n; i++) { const fs_ = raf.splice(0); for (const f of fs_) try { f(ctx.performance.now()) } catch (e) { console.error('RAF', e.message) } } } };
}
module.exports = { boot, NC, mkCanvas };
