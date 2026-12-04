import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';
import { ref } from '../engine/signals';
export const nextTick = (callback) => Promise.resolve().then(callback);
import { emitSceneEvent, sceneStore } from '../engine';
gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
CustomEase.create('joe.in', 'M0,0 C0.8,0 0.8,0.5 1,1');
CustomEase.create('joe.out', 'M0,0 C0.2,0 0.1,1 1,1');
CustomEase.create('joe.inOut', 'M0,0 C0.333,0 0,1 1,1');
gsap.defaults({
  ease: 'joe.out',
  duration: 0.8,
});
gsap.ticker.lagSmoothing(0);
ScrollTrigger.config({
  ignoreMobileResize: true,
});
export { ref, emitSceneEvent };
export const query = (selector, root = document) =>
  root.querySelector(selector);
export const queryAll = (selector, root = document) => [
  ...root.querySelectorAll(selector),
];
export const elementRef = (name, component) => {
  const element = query(`[data-motion-ref="${component}.${name}"]`);
  return {
    value:
      name === 'inputBtn'
        ? {
            $el: element,
          }
        : element,
  };
};
export const currentRoute = () => ({
  query: Object.fromEntries(new URLSearchParams(location.search)),
});
export const browserLinks = () => ({
  openInSystemBrowser: () => null,
});
const cleanups = [];
let ready = false;
let mountedCallbacks = [];
let lenis;
const readyCallbacks = new Set();
const width = ref(window.innerWidth);
const height = ref(window.innerHeight);
export const viewport = () => ({
  width,
  height,
});
const breakpoints = {
  xsm: '(min-width: 480px)',
  sm: '(min-width: 768px)',
  md: '(min-width: 1024px)',
  lg: '(min-width: 1080px)',
  xlg: '(min-width: 1536px)',
  xxlg: '(min-width: 1921px)',
  retina: '(min-width: 2400px)',
  '4k': '(min-width: 3840px)',
  ipadpro: '(hover: none) and (pointer: coarse) and (min-width: 1024px)',
  touch: '(pointer: coarse)',
  nottouch: '(hover: hover) and (pointer: fine)',
  portrait: '(orientation: portrait)',
};
export const mediaQueries = () => ({
  breakpoints,
  is: (name) => ({
    get value() {
      return matchMedia(breakpoints[name]).matches;
    },
  }),
});
export const onReady = (callback) => mountedCallbacks.push(callback);
export function onResize(callback) {
  const resize = () => {
    width.value = innerWidth;
    height.value = innerHeight;
    callback();
  };
  window.addEventListener('resize', resize);
  cleanups.push(() => window.removeEventListener('resize', resize));
}
export function onSceneReady(callback) {
  if (ready) callback();
  else readyCallbacks.add(callback);
  cleanups.push(() => readyCallbacks.delete(callback));
}
export function revealPage() {
  ready = true;
  gridMask().open();
  emitSceneEvent('loader:hide');
  for (const callback of readyCallbacks) callback();
  readyCallbacks.clear();
}
export function responsive(callback, options = {}) {
  const media = gsap.matchMedia();
  onReady(() =>
    callback(
      Object.fromEntries(
        Object.entries({
          ...breakpoints,
          ...options.breakpoints,
        }).map(([key, query]) => [
          key,
          {
            add: (fn) => media.add(query, fn),
          },
        ]),
      ),
    ),
  );
  cleanups.push(() => media.revert());
  return media;
}
const unwrap = (value) => value?.value ?? value;
export function animation(callback) {
  const ctx = gsap.context(() => {});
  const run = (fn) => {
    let result;
    ctx.add(() => {
      result = fn();
    });
    return result;
  };
  const api = {
    gsap,
    ctx,
    timeline: (options) => run(() => gsap.timeline(options)),
    scrollTrigger: (element, options) =>
      run(() =>
        ScrollTrigger.create({
          ...options,
          trigger: unwrap(element),
        }),
      ),
    splitText: (element, options) =>
      run(() => new SplitText(unwrap(element), options)),
    to: (element, options) => run(() => gsap.to(unwrap(element), options)),
    from: (element, options) => run(() => gsap.from(unwrap(element), options)),
    fromTo: (element, from, to) =>
      run(() => gsap.fromTo(unwrap(element), from, to)),
    set: (element, options) => run(() => gsap.set(unwrap(element), options)),
    add: (fn) => ctx.add(fn),
    revert: () => ctx.revert(),
    cleanup: () => ctx.revert(),
  };
  if (callback) onReady(() => ctx.add(() => callback(api)));
  cleanups.push(() => ctx.revert());
  return api;
}
export function smoothScroll() {
  return {
    lenis: {
      value: lenis,
    },
    lockScroll: () => lenis?.stop(),
    unlockScroll: () => lenis?.start(),
    scrollTo: (target, options) => lenis?.scrollTo(target, options),
  };
}
let maskState = 'closed';
function maskDimensions(state) {
  const grid = query('.js-grid-width').getBoundingClientRect().width;
  const { is } = mediaQueries();
  const horizontal = (count) => 100 - ((grid * count) / innerWidth) * 100;
  const vertical = (count) => 100 - ((grid * count) / innerHeight) * 100;
  if (state === 'closed')
    return {
      left: 50,
      right: 50,
      top: 50,
      bottom: 50,
    };
  if (state === 'fullyOpen')
    return {
      left: 100,
      right: 100,
      top: 100,
      bottom: 100,
    };
  if (typeof state === 'object') return state;
  const side = is('lg').value ? 2 : 1;
  return {
    left: horizontal(
      state === 'toLeft' ? (is('retina').value ? 53 : 38) : side,
    ),
    right: horizontal(
      state === 'toRight' ? (is('retina').value ? 53 : 38) : side,
    ),
    top: vertical(
      state === 'open'
        ? is('ipadpro').value
          ? 30
          : 28
        : is('ipadpro').value
          ? 9
          : 6,
    ),
    bottom: vertical(is('ipadpro').value ? 4 : is('lg').value ? 1.5 : 0),
  };
}
export function gridMask() {
  const getTweenToState = (
    target,
    from = maskState,
    ease = 'none',
    duration = 1.6,
  ) => {
    const start = maskDimensions(from),
      end = maskDimensions(target);
    const timeline = gsap.timeline({
      defaults: {
        duration,
        ease,
        immediateRender: false,
      },
      onComplete: () => {
        maskState = target;
      },
      onUpdate: () => {
        if (target === 'open' && from === 'closed')
          emitSceneEvent('introProgress', timeline.progress());
      },
    });
    const inset = (side, value) =>
      ({
        left: `inset(0 ${value}vw 0 0)`,
        right: `inset(0 0 0 ${value}vw)`,
        top: `inset(0 0 ${value}vh 0)`,
        bottom: `inset(${value}vh 0 0 0)`,
      })[side];
    for (const side of ['left', 'right', 'top', 'bottom'])
      timeline.fromTo(
        `.js-hole-${side}`,
        {
          clipPath: inset(side, start[side]),
        },
        {
          clipPath: inset(side, end[side]),
        },
        0,
      );
    return timeline;
  };
  return {
    getTweenToState,
    open: () => getTweenToState('open', 'closed', 'joe.inOut', 1.8),
  };
}
export async function mountPageMotion(mountSections) {
  await document.fonts.ready;
  document.documentElement.classList.add('lenis-active');
  const wrapper = query('[data-lenis-wrapper]');
  const content = query('[data-lenis-content]');
  const isIos =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  lenis = new Lenis({
    wrapper,
    content,
    lerp: 0.06,
    autoRaf: false,
    anchors: false,
    syncTouch: isIos,
  });
  sceneStore.SmoothScroll.Lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  ScrollTrigger.defaults({
    scroller: wrapper,
  });
  ScrollTrigger.scrollerProxy(wrapper, {
    scrollTop(value) {
      if (value)
        lenis.scrollTo(value, {
          immediate: true,
        });
      return wrapper.scrollTop;
    },
    getBoundingClientRect: () => ({
      top: 0,
      left: 0,
      width: innerWidth,
      height: innerHeight,
    }),
  });
  let wasDesktop = mediaQueries().is('lg').value;
  onResize(() => {
    const desktop = mediaQueries().is('lg').value;
    if (desktop !== wasDesktop)
      lenis.scrollTo(0, { immediate: true, force: true });
    wasDesktop = desktop;
    const state =
      !desktop && ['toLeft', 'toRight'].includes(maskState)
        ? 'openToNav'
        : maskState;
    const dimensions = maskDimensions(state);
    gsap.set('.js-hole-left', {
      clipPath: `inset(0 ${dimensions.left}vw 0 0)`,
    });
    gsap.set('.js-hole-right', {
      clipPath: `inset(0 0 0 ${dimensions.right}vw)`,
    });
    gsap.set('.js-hole-top', { clipPath: `inset(0 0 ${dimensions.top}vh 0)` });
    gsap.set('.js-hole-bottom', {
      clipPath: `inset(${dimensions.bottom}vh 0 0 0)`,
    });
  });
  const raf = (time) => lenis?.raf(time * 1000);
  gsap.ticker.add(raf);
  mountSections.forEach((mount) => {
    const cleanup = mount();
    if (typeof cleanup === 'function') cleanups.push(cleanup);
  });
  const callbacks = mountedCallbacks;
  mountedCallbacks = [];
  callbacks.forEach((callback) => callback());
  ScrollTrigger.refresh();
  if (new URLSearchParams(location.search).has('visual-check'))
    window.__visualCheck = {
      gsap,
      ScrollTrigger,
      emitSceneEvent,
      sceneStore,
    };
  return () => {
    cleanups
      .splice(0)
      .reverse()
      .forEach((cleanup) => cleanup());
    gsap.ticker.remove(raf);
    lenis.destroy();
    lenis = undefined;
    document.documentElement.classList.remove('lenis-active');
    ready = false;
  };
}
