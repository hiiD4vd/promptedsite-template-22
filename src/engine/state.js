import { Vector2 } from 'three';
import { ref, computed } from './signals.js';
import { onReady } from './services.js';
function createEventBus(n) {
  n = n || new Map();
  return {
    callbacks: n,
    $on(eventName, handler, priority = 0) {
      const i = n.get(eventName),
        o = {
          handler: handler,
          index: priority,
        };
      i
        ? (i.push(o), i.sort((r, a) => r.index - a.index))
        : n.set(eventName, [o]);
    },
    $off(eventName, handler) {
      const s = n.get(eventName);
      if (s)
        if (handler) {
          const i = s.findIndex((o) => o.handler === handler);
          if (i !== -1) {
            s.splice(i, 1);
          }
        } else n.set(eventName, []);
    },
    $emit(eventName, payload) {
      const s = n.get(eventName);
      if (s) {
        s.slice().map(({ handler: handler }) => {
          handler(payload);
        });
      }
    },
    $get(eventName) {
      const e = n.get(eventName);
      return e || [];
    },
  };
}
const SceneEvents = {
  RAF: 'global:raf',
  RESIZE: 'global:resize',
  POINTER_MOVE: 'global:pointer:move',
  POINTER_UP: 'global:pointer:up',
  POINTER_DOWN: 'global:pointer:down',
  MOUSE_DRAG: 'webgl:mouse:drag',
  TOUCH_DRAG: 'webgl:touch:drag',
  GUI_READY: 'webgl:gui:ready',
};
const {
  $off: offSceneEvent,
  $on: onSceneEvent,
  $emit: emitSceneEvent,
} = createEventBus();
const sceneStore = {
  guiReady: new Promise((n) => {
    onSceneEvent(SceneEvents.GUI_READY, () => n());
  }),
  isLowTierGPU: false,
  isTheatre: false,
  gpuTier: 4,
  env: '',
  urlParams: new URLSearchParams(),
  sceneName: '',
  scenes: [],
  webglFonts: {},
  objectDatas: {},
  SmoothScroll: {},
  mq: {},
  window: {
    w: 0,
    lvh: 0,
    svh: 0,
    dvh: 0,
    h: 0,
    ratio: 0,
    dpr: 0,
    isMobile: false,
    isTablet: false,
    isDesktop: false,
  },
  pointer: {
    x: -1,
    y: -1,
    isDragging: false,
    dragInfo: {
      x: 0,
      y: 0,
      px: 0,
      py: 0,
    },
    gl: new Vector2(),
    glNormalized: new Vector2(),
    glScreenSpace: new Vector2(),
  },
};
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
const mediaMatches = {};
let mediaInitialized = false;
function getMediaQueries() {
  if (Object.keys(mediaMatches).length === 0) {
    Object.keys(breakpoints).forEach((item) => {
      mediaMatches[item] = ref(false);
    });
  }
  onReady(() => {
    if (!(mediaInitialized || typeof window === 'undefined')) {
      mediaInitialized = true;
      Object.entries(breakpoints).forEach(([e, s]) => {
        const i = window.matchMedia(s);
        mediaMatches[e].value = i.matches;
        const o = (r) => {
          mediaMatches[e].value = r.matches;
        };
        i.addEventListener('change', o);
      });
    }
  });
  return {
    is: (e) => mediaMatches[e] ?? ref(false),
    isBetween: (e, s) =>
      computed(
        () =>
          (mediaMatches[e]?.value ?? false) &&
          !(mediaMatches[s]?.value ?? false),
      ),
    queries: mediaMatches,
    breakpoints: breakpoints,
  };
}
const { queries: sharedMediaQueries } = getMediaQueries();
const mobileDevicePattern =
  /(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|FBAN|FBAV|fennec|hiptop|iemobile|ip(hone|od)|Instagram|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino/i;
const legacyMobileDevicePattern =
  /1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw-(n|u)|c55\/|capi|ccwa|cdm-|cell|chtm|cldc|cmd-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc-s|devi|dica|dmob|do(c|p)o|ds(12|-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(-|_)|g1 u|g560|gene|gf-5|g-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd-([mpt])|hei-|hi(pt|ta)|hp( i|ip)|hs-c|ht(c([\- _agpst])|tp)|hu(aw|tc)|i-(20|go|ma)|i230|iac([ \-/])|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc-|kyo(c|k)|le(no|xi)|lg( g|\/([klu])|50|54|-[a-w])|libw|lynx|m1-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t([\- ov])|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[23]|n30(0|2)|n50([025])|n7(0(0|1)|10)|ne((c|m)-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan([adt])|pdxg|pg(13|-([1-8c]))|phil|pire|pl(ay|uc)|pn-2|po(ck|rt|se)|prox|psio|pt-g|qa-a|qc(07|12|21|32|60|-[2-7]|i-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h-|oo|p-)|sdk\/|se(c([\-01])|47|mc|nd|ri)|sgh-|shar|sie(-|m)|sk-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h-|v-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl-|tdg-|tel(i|m)|tim-|t-mo|to(pl|sh)|ts(70|m-|m3|m5)|tx-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas-|your|zeto|zte-/i;
function isMobileBrowser() {
  if (typeof navigator === 'undefined') return false;
  const n = navigator.userAgent.toLowerCase();
  return (
    mobileDevicePattern.test(n) ||
    legacyMobileDevicePattern.test(n.substr(0, 4))
  );
}
const tabletDevicePattern =
  /(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|FBAN|FBAV|fennec|hiptop|iemobile|ip(hone|od)|Instagram|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino|android|ipad|playbook|silk/i;
const legacyTabletDevicePattern =
  /1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw-(n|u)|c55\/|capi|ccwa|cdm-|cell|chtm|cldc|cmd-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc-s|devi|dica|dmob|do(c|p)o|ds(12|-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(-|_)|g1 u|g560|gene|gf-5|g-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd-([mpt])|hei-|hi(pt|ta)|hp( i|ip)|hs-c|ht(c([\- _agpst])|tp)|hu(aw|tc)|i-(20|go|ma)|i230|iac([ \-/])|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc-|kyo(c|k)|le(no|xi)|lg( g|\/([klu])|50|54|-[a-w])|libw|lynx|m1-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t([\- ov])|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[23]|n30(0|2)|n50([025])|n7(0(0|1)|10)|ne((c|m)-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan([adt])|pdxg|pg(13|-([1-8c]))|phil|pire|pl(ay|uc)|pn-2|po(ck|rt|se)|prox|psio|pt-g|qa-a|qc(07|12|21|32|60|-[2-7]|i-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h-|oo|p-)|sdk\/|se(c([\-01])|47|mc|nd|ri)|sgh-|shar|sie(-|m)|sk-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h-|v-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl-|tdg-|tel(i|m)|tim-|t-mo|to(pl|sh)|ts(70|m-|m3|m5)|tx-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas-|your|zeto|zte-/i;
function isTabletBrowser() {
  return typeof navigator === 'undefined'
    ? false
    : !!(
        sharedMediaQueries.touch.value &&
        /Intel Mac|iPad/.test(navigator.userAgent)
      );
}
function isTouchBrowser() {
  if (typeof navigator === 'undefined') return false;
  const n = navigator.userAgent.toLowerCase();
  return (
    tabletDevicePattern.test(n) ||
    legacyTabletDevicePattern.test(n.substr(0, 4)) ||
    navigator.maxTouchPoints > 2 ||
    isTabletBrowser()
  );
}
function getDevicePixelRatio(n = 2) {
  return typeof window === 'undefined'
    ? n
    : Math.min(Math.max(window.devicePixelRatio, n), 2);
}
const compressedTexturePaths = [
  '/public/webgl/textures/facades.ktx2',
  '/public/webgl/textures/floor-plan-hand-drawn.ktx2',
  '/public/webgl/textures/floorplan-ai.ktx2',
  '/public/webgl/textures/grid-texture.ktx2',
  '/public/webgl/textures/second-floorplan.ktx2',
  '/public/webgl/textures/second-sketch.ktx2',
  '/public/webgl/textures/voronoi.ktx2',
];
const sceneNames = [];
const objectData = {};
const scheduleInterval = globalThis.setInterval;
const modelDatabaseName = 'GLBStorageDB';
const modelStoreName = 'glbFiles';
const modelCacheKey = 'lastGLB';
function openModelDatabase() {
  return new Promise((a, t) => {
    const e = indexedDB.open(modelDatabaseName, 1);
    e.onupgradeneeded = function (s) {
      const result = s.target.result;
      if (!result.objectStoreNames.contains(modelStoreName)) {
        result.createObjectStore(modelStoreName);
      }
    };
    e.onsuccess = function (s) {
      a(s.target.result);
    };
    e.onerror = function (s) {
      t(s.target.error);
    };
  });
}
async function readCachedModel() {
  const a = await openModelDatabase();
  return new Promise((t, e) => {
    const n = a
      .transaction(modelStoreName, 'readonly')
      .objectStore(modelStoreName)
      .get(modelCacheKey);
    n.onsuccess = (o) => t(o.target.result);
    n.onerror = (o) => e(o);
  });
}
async function deleteCachedModel() {
  const a = await openModelDatabase();
  return new Promise((t, e) => {
    const n = a
      .transaction(modelStoreName, 'readwrite')
      .objectStore(modelStoreName)
      .delete(modelCacheKey);
    n.onsuccess = () => t();
    n.onerror = (o) => e(o);
  });
}
export {
  createEventBus,
  SceneEvents,
  offSceneEvent,
  onSceneEvent,
  emitSceneEvent,
  sceneStore,
  breakpoints,
  mediaMatches,
  mediaInitialized,
  getMediaQueries,
  sharedMediaQueries,
  mobileDevicePattern,
  legacyMobileDevicePattern,
  isMobileBrowser,
  tabletDevicePattern,
  legacyTabletDevicePattern,
  isTabletBrowser,
  isTouchBrowser,
  getDevicePixelRatio,
  compressedTexturePaths,
  sceneNames,
  objectData,
  scheduleInterval,
  modelDatabaseName,
  modelStoreName,
  modelCacheKey,
  openModelDatabase,
  readCachedModel,
  deleteCachedModel,
};
