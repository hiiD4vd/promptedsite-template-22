import {
  Timer,
  ShaderChunk,
  UniformsLib,
  Vector2,
  MathUtils,
  WebGLRenderer,
  PCFShadowMap,
  Color,
  Texture,
  LinearMipmapLinearFilter,
  LinearFilter,
  ClampToEdgeWrapping,
  LinearSRGBColorSpace,
  UVMapping,
  CompressedTexture,
} from 'three';
import { registerShaderChunks, registerUniforms } from './shaders/register.js';
import {
  sceneStore,
  objectData,
  sceneNames,
  scheduleInterval,
  emitSceneEvent,
  SceneEvents,
  isTouchBrowser,
  getDevicePixelRatio,
  isMobileBrowser,
} from './state.js';
import { assetLoader } from './assets.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import {
  ComposerPassList,
  EnvironmentMapCache,
  FadeTransition,
  InstantTransition,
} from './rendering.js';
import { DisabledInspector } from './services.js';
import { mergeDeep } from 'immutable';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { SceneShaderMaterial } from './materials/SceneShaderMaterial.js';
import fxaaVertexShader from './shaders/fxaa-vertex-shader.glsl?raw';
import fxaaFragmentShader from './shaders/fxaa-fragment-shader.glsl?raw';
import compositeVertexShader from './shaders/composite-vertex-shader.glsl?raw';
import compositeFragmentShader from './shaders/composite-fragment-shader.glsl?raw';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
class WebglEngine {
  static instance;
  el;
  containerEl;
  uuid;
  renderer;
  composer;
  composerEnabled;
  composerPasses;
  fxaaPass;
  compositePass;
  outputPass;
  pmremHandler;
  stats;
  rtViewer;
  clock = new Timer();
  clockDelta = 0;
  normalizedDelta = 0;
  enabled = false;
  ready = false;
  built = false;
  assets = {
    textures: {},
    fonts: {},
    models: {},
  };
  globalUniforms;
  factory = {};
  additionalScene = {};
  scenes = {};
  activeScene;
  sceneName;
  composerPassOrder = {
    HomeScene: 0,
    postfx: 200,
  };
  transitions = [];
  activeTransition;
  isTransitioning = false;
  constructor() {
    WebglEngine.instance = this;
    window.store = this;
    Object.assign(ShaderChunk, registerShaderChunks());
    Object.assign(UniformsLib, registerUniforms());
    this.globalUniforms = {
      uDelta: {
        value: 0,
      },
      uNormalizedDelta: {
        value: 0,
      },
      uTime: {
        value: 0,
      },
      uResolution: {
        value: new Vector2(0, 0),
      },
      uDevCameraActive: {
        value: false,
      },
    };
    sceneStore.objectDatas = objectData;
    sceneStore.scenes = sceneNames;
    if (sceneStore.scenes[0]) {
      sceneStore.sceneName = String(sceneStore.scenes[0]);
    }
    this.factory = {};
    this.transitions = [];
  }
  init(t) {
    if (this.uuid && this.ready) {
      this.destroy(this.uuid);
    }
    this.uuid = MathUtils.generateUUID();
    sceneStore.sceneName = t.activeScene;
    this.additionalScene = t.scenes;
    this.addScenes(this.additionalScene);
    this.clock.connect(document);
    this.renderer = new WebGLRenderer({
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance',
      stencil: false,
    });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.info.autoReset = false;
    this.el = this.renderer.domElement;
    this.ready = true;
    assetLoader.ktxLoader.detectSupport(this.renderer);
    this.setViewport();
    this.globalUniforms.uResolution.value.set(
      sceneStore.window.w * sceneStore.window.dpr,
      sceneStore.window.h * sceneStore.window.dpr,
    );
    const e = this.renderer
      .getContext()
      .getExtension('WEBGL_debug_renderer_info');
    if (e != null) {
      const s = this.renderer
        .getContext()
        .getParameter(e.UNMASKED_RENDERER_WEBGL);
      if (s.includes('Intel') && (s.includes('Plus') || s.includes('HD'))) {
        sceneStore.isLowTierGPU = true;
      }
    }
    this.renderer.setPixelRatio(sceneStore.window.dpr);
    this.renderer.setSize(sceneStore.window.w, sceneStore.window.h);
    this.renderer.info.autoReset = false;
    this.composer = new EffectComposer(this.renderer);
    this.composerEnabled = !sceneStore.urlParams.has('controls');
    this.composerPasses = new ComposerPassList(this.composer.passes);
    if (sceneStore.env !== 'production') {
      this.rtViewer = new DisabledInspector();
      this.rtViewer?.registerRT(this.composer.renderTarget1, 'Composer Result');
    }
    this.pmremHandler = new EnvironmentMapCache(this.renderer);
    this.scenes = {};
    for (const s in this.factory) {
      if (!sceneStore.scenes.includes(s)) {
        sceneStore.scenes.push(s);
      }
      this.scenes[s] = new this.factory[s](s, {});
      this.scenes[s].init();
    }
    this.buildStats();
    this.transitions = [new FadeTransition(), new InstantTransition()];
    this.load();
  }
  buildTransitions() {
    this.transitions.forEach((item) => item.build());
  }
  addScenes(scenes) {
    this.factory = mergeDeep(this.factory, scenes);
  }
  removeScenes(scenes) {
    this.factory = Object.fromEntries(
      Object.entries(this.factory).filter(([e]) => !(e in scenes)),
    );
  }
  inject(t) {
    this.containerEl = t;
    this.containerEl.appendChild(this.el);
  }
  build() {
    this.built = true;
    this.sceneName =
      sceneStore.sceneName && this.scenes[sceneStore.sceneName]
        ? sceneStore.sceneName
        : Object.keys(this.scenes)[0];
    for (const t in this.scenes) this.scenes[t]?.build();
    this.buildPasses();
    this.buildTransitions();
  }
  buildPasses() {
    this.fxaaPass = new ShaderPass(
      new SceneShaderMaterial({
        vertexShader: fxaaVertexShader,
        fragmentShader: fxaaFragmentShader,
        uniforms: {
          tDiffuse: {
            value: null,
          },
        },
        defines: {
          EDGE_THRESHOLD_MIN: 0.001,
          EDGE_THRESHOLD_MAX: 0.125,
          SUBPIXEL_QUALITY: 0.9,
          SAMPLES: 10,
        },
        name: 'FXAAMaterial',
      }),
    );
    this.fxaaPass.name = 'FXAA';
    this.fxaaPass.material.name = 'FXAA';
    this.compositePass = new ShaderPass(
      new SceneShaderMaterial({
        vertexShader: compositeVertexShader,
        fragmentShader: compositeFragmentShader,
        uniforms: {
          tDiffuse: {
            value: null,
          },
          uEnabled: {
            value: true,
          },
          uChromaticAberration: {
            value: !sceneStore.isLowTierGPU,
          },
          uVignette: {
            value: true,
          },
          uNoise: {
            value: true,
          },
          uMaxDistort: {
            value: 0.449,
          },
          uBendAmount: {
            value: -0.1739,
          },
          uVignetteStrength: {
            value: 0.842,
          },
          uVignetteRadius: {
            value: 0.75,
          },
          uVignetteSmoothness: {
            value: 0.25,
          },
          uVignetteColor: {
            value: new Color(0),
          },
          uNoiseStrength: {
            value: 0.19,
          },
        },
        name: 'FinalComposite',
      }),
    );
    this.compositePass.name = 'Final Composite';
    this.outputPass = new OutputPass();
    this.outputPass.name = 'Output';
    this.outputPass.enabled = true;
    this.composerPasses.add(this.outputPass, 999);
  }
  buildStats() {
    if (sceneStore.env !== 'production' && sceneStore.urlParams.has('stats')) {
      this.stats = new DisabledInspector({
        trackGPU: true,
        samplesLog: 40,
        graphsPerSecond: 4,
        logsPerSecond: 4,
      });
      this.stats.visible = true;
      this.stats.init(this.renderer);
      const t = document.createElement('div');
      t.classList.add('scene-stats');
      t.innerHTML = `
				<div class="js-scene-stats-geometries"></div>
				<div class="js-scene-stats-materials"></div>
				<div class="js-scene-stats-textures"></div>
				<div class="js-scene-stats-draw-calls"></div>
				<div class="js-scene-stats-triangles"></div>
				<div class="js-scene-stats-lines"></div>
			`;
      this.stats.dom.appendChild(t);
      const e = this.stats.dom.querySelector('.js-scene-stats-geometries'),
        s = this.stats.dom.querySelector('.js-scene-stats-materials'),
        i = this.stats.dom.querySelector('.js-scene-stats-textures'),
        o = this.stats.dom.querySelector('.js-scene-stats-draw-calls'),
        r = this.stats.dom.querySelector('.js-scene-stats-triangles'),
        a = this.stats.dom.querySelector('.js-scene-stats-lines');
      this.stats.dom.classList.add('js-stats');
      Object.assign(this.stats.dom.style, {
        display: 'flex',
        width: '100%',
        justifyContent: 'center',
        pointerEvents: 'none',
      });
      const c = `
				.js-stats > * {
					position: static !important;
					font-family: monospace;
				}

				.scene-stats {
					display: flex;
					flex-direction: column;
					font-size: 10px;
					background: rgba(0, 0, 0, 0.5);
					color: white;
					padding: 2px 3px;
					max-height: 48px;
					flex-wrap: wrap;
					gap: 3px 6px;
					line-height: 1.2;
				}
			`,
        u = document.createElement('style');
      u.innerHTML = c;
      this.stats.dom.appendChild(u);
      document.body.appendChild(this.stats.dom);
      scheduleInterval(() => {
        if (this.stats.visible) {
          e.textContent = `Geometries: ${this.renderer.info.memory.geometries}`;
          i.textContent = `Textures: ${this.renderer.info.memory.textures}`;
          s.textContent = `Materials: ${this.renderer.info.programs.length}`;
          o.textContent = `Draw Calls: ${this.renderer.info.render.calls}`;
          r.textContent = `Triangles: ${this.renderer.info.render.triangles}`;
          a.textContent = `Lines: ${this.renderer.info.render.lines}`;
        }
      }, 500);
    }
  }
  showStats() {
    this.stats.dom.style.display = 'flex';
    this.stats.visible = true;
  }
  hideStats() {
    this.stats.dom.style.display = 'none';
    this.stats.visible = false;
  }
  preRender() {
    for (const t in this.scenes) {
      if (this.scenes[t]) {
        this.renderer.compile(this.scenes[t], this.scenes[t].activeCamera);
        this.renderer.render(this.scenes[t], this.scenes[t].activeCamera);
      }
    }
  }
  start() {
    if (!this.enabled) {
      this.enabled = true;
      this.addEvents();
      this.rtViewer?.enable();
      this.scenes[this.sceneName]?.start();
      if (sceneStore.theatre && sceneStore.isTheatre) {
        sceneStore.theatre.enableRAF();
      }
    }
  }
  stop() {
    if (this.enabled) {
      this.enabled = false;
      this.removeEvents();
      this.rtViewer?.disable();
      this.scenes[this.sceneName]?.stop();
      if (sceneStore.theatre) {
        sceneStore.theatre.disableRAF();
        sceneStore.theatre.studio?.ui.hide();
      }
    }
  }
  addEvents() {}
  removeEvents() {}
  beforeRender(time) {
    if (this.enabled) {
      this.clock.update(time * 1e3);
      this.clockDelta = this.clock.getDelta();
      this.globalUniforms.uDelta.value =
        this.clockDelta > 0.016 ? 0.016 : this.clockDelta;
      this.globalUniforms.uTime.value = time;
      this.clockDelta = Math.round(this.clockDelta * 1e3) / 1e3;
      this.clockDelta = MathUtils.clamp(this.clockDelta, 0, 0.016);
      this.normalizedDelta = this.clockDelta / 0.016;
      this.globalUniforms.uNormalizedDelta.value = this.normalizedDelta;
      this.renderer.info.reset();
    }
  }
  render() {
    if (this.enabled) {
      this.isTransitioning
        ? this.activeTransition.render()
        : this.renderer.render(this.activeScene, this.activeScene.activeCamera);
      emitSceneEvent('webgl:render');
      this.stats?.update();
      if (sceneStore.Gui) {
        sceneStore.Gui.refresh(false);
      }
    }
  }
  resize() {
    this.setViewport();
    if (this.renderer) {
      this.renderer.setSize(sceneStore.window.w, sceneStore.window.h);
      this.composer.setSize(sceneStore.window.w, sceneStore.window.h);
    }
    this.globalUniforms.uResolution.value.set(
      sceneStore.window.w * sceneStore.window.dpr,
      sceneStore.window.h * sceneStore.window.dpr,
    );
  }
  mouseMove(event) {
    const clientX = event.clientX,
      clientY = event.clientY;
    if (
      ((sceneStore.pointer.x = clientX),
      (sceneStore.pointer.y = clientY),
      sceneStore.pointer.gl.set(
        sceneStore.pointer.x - sceneStore.window.w / 2,
        -sceneStore.pointer.y + sceneStore.window.h / 2,
      ),
      sceneStore.pointer.glNormalized.set(
        (sceneStore.pointer.x / sceneStore.window.w) * 2 - 1,
        -(sceneStore.pointer.y / sceneStore.window.h) * 2 + 1,
      ),
      sceneStore.pointer.glScreenSpace.set(
        sceneStore.pointer.x / sceneStore.window.w,
        1 - sceneStore.pointer.y / sceneStore.window.h,
      ),
      sceneStore.pointer.isDragging)
    ) {
      const i = {
        deltaX: sceneStore.pointer.x - sceneStore.pointer.dragInfo.px,
        deltaY: sceneStore.pointer.y - sceneStore.pointer.dragInfo.py,
        startX: sceneStore.pointer.dragInfo.x,
        startY: sceneStore.pointer.dragInfo.y,
        totalX: sceneStore.pointer.x - sceneStore.pointer.dragInfo.x,
        totalY: sceneStore.pointer.y - sceneStore.pointer.dragInfo.y,
      };
      event.pointerType === 'mouse'
        ? emitSceneEvent(SceneEvents.MOUSE_DRAG, {
            e: event,
            args: i,
          })
        : emitSceneEvent(SceneEvents.TOUCH_DRAG, {
            e: event,
            args: i,
          });
      sceneStore.pointer.dragInfo.px = sceneStore.pointer.x;
      sceneStore.pointer.dragInfo.py = sceneStore.pointer.y;
    }
  }
  mouseDown(event) {
    this.mouseMove(event);
    sceneStore.pointer.isDragging = true;
    sceneStore.pointer.dragInfo.x = sceneStore.pointer.dragInfo.px =
      sceneStore.pointer.x;
    sceneStore.pointer.dragInfo.y = sceneStore.pointer.dragInfo.py =
      sceneStore.pointer.y;
  }
  mouseUp(event) {
    sceneStore.pointer.isDragging = false;
    this.mouseMove(event);
    sceneStore.pointer.dragInfo.x = 0;
    sceneStore.pointer.dragInfo.y = 0;
    sceneStore.pointer.dragInfo.px = 0;
    sceneStore.pointer.dragInfo.py = 0;
  }
  setViewport() {
    const innerHeight = window.innerHeight,
      availHeight = screen.availHeight,
      s = window.visualViewport ? window.visualViewport.height : innerHeight,
      i = isTouchBrowser()
        ? Math.max(innerHeight, availHeight, s)
        : document.documentElement.clientHeight;
    sceneStore.urlParams = new URLSearchParams(window.location.search);
    sceneStore.window.w = document.documentElement.clientWidth;
    sceneStore.window.lvh = innerHeight;
    sceneStore.window.svh = availHeight;
    sceneStore.window.dvh = s;
    sceneStore.window.h = i;
    sceneStore.window.ratio = document.documentElement.clientWidth / i;
    sceneStore.window.dpr = getDevicePixelRatio(1.5);
    sceneStore.window.isMobile = isMobileBrowser();
    sceneStore.window.isTablet = !isMobileBrowser() && isTouchBrowser();
    sceneStore.window.isDesktop = !isMobileBrowser() && !isTouchBrowser();
  }
  generateTexture(image, options = {}) {
    if (image instanceof HTMLImageElement) {
      image = new Texture(image);
    }
    image.minFilter = options.minFilter || LinearMipmapLinearFilter;
    image.magFilter = options.magFilter || LinearFilter;
    image.wrapS = image.wrapT = options.wrapping || ClampToEdgeWrapping;
    image.flipY = options.flipY !== undefined ? options.flipY : true;
    image.colorSpace = options.colorSpace || LinearSRGBColorSpace;
    image.mapping = options.mapping || UVMapping;
    if (!(image instanceof CompressedTexture)) {
      image.generateMipmaps =
        options.generateMipmaps !== undefined ? options.generateMipmaps : true;
    }
    image.anisotropy = options.anisotropy || 1;
    this.renderer.initTexture(image);
    return image;
  }
  load() {}
  destroy(t) {
    if (this.uuid === t) {
      this.stop();
      for (const e in this.scenes) this.scenes[e]?.destroy();
      this.removeScenes(this.additionalScene);
      this.additionalScene = {};
      this.ready = false;
      this.built = false;
    }
  }
}
export { WebglEngine };
