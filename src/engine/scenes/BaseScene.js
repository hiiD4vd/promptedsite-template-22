import {
  Scene,
  Vector2,
  Euler,
  Quaternion,
  Color,
  Texture,
  Object3D,
  PerspectiveCamera,
  Vector3,
  CameraHelper,
  GridHelper,
} from 'three';
import {
  sceneStore,
  onSceneEvent,
  SceneEvents,
  emitSceneEvent,
  offSceneEvent,
  readCachedModel,
  deleteCachedModel,
} from '../state.js';
import { WebglEngine } from '../Renderer.js';
import { mergeDeep } from 'immutable';
import {
  loadModule,
  DisabledInspector,
  emptyPreloadList,
  trackAsset,
} from '../services.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { SceneRenderPass, SceneBlendPass } from '../rendering.js';
import { assetLoader } from '../assets.js';
class BaseScene extends Scene {
  objectData;
  components = {};
  options = {
    cameraFocalLength: 50,
    cameraXTranslate: 0,
    cameraYTranslate: 0,
    cameraZTranslate: 0,
    cameraPivotStrength: 0,
    cameraPivotOffset: 20,
    cameraPivotAngle: new Vector2(0.05, 0.05),
    cameraPivotRollAmount: 0.2,
    pointerLerpSpeed1: 0.032,
    pointerLerpSpeed2: 0.025,
    controls: sceneStore.urlParams.has('controls'),
    passes: [],
  };
  Webgl = WebglEngine.instance;
  enabled = false;
  cameraLayers = {
    all: 0,
  };
  originalOptions = {};
  globalUniforms = {};
  globalDefines = {};
  prettyName;
  camera;
  devCamera;
  activeCamera;
  controls;
  cameraPosition;
  cameraLookAt;
  cameraHelper;
  renderPass;
  savePass;
  _euler = new Euler();
  _quaternion = new Quaternion();
  smoothMouse = [new Vector2(), new Vector2()];
  isTheatreScene = false;
  cubeRenderTargets = {};
  assets = {
    models: {},
    textures: {},
  };
  constructor(name, e = {}) {
    super();
    this.name = name;
    this.prettyName =
      name.charAt(0).toUpperCase() + name.slice(1).replace('-', '');
    this.options = mergeDeep(this.options, e);
    this.originalOptions = {
      ...this.options,
    };
    this.background = new Color(2236962);
    this.load();
  }
  start() {
    if (!this.enabled) {
      this.enabled = true;
      this.Webgl.activeScene = this;
      this.addEvents();
      for (const t in this.components) this.components[t].start?.();
    }
  }
  stop() {
    if (this.enabled) {
      this.enabled = false;
      this.removeEvents();
      for (const t in this.components) this.components[t].stop?.();
    }
  }
  init() {
    for (const t in this.components) this.components[t].init();
  }
  build() {
    if (
      (this.isTheatreScene && sceneStore.isTheatre && this.buildTheatreSheet(),
      this.assets.textures.envmap instanceof Texture &&
        (this.environment = this.assets.textures.envmap),
      this.buildCameras(),
      this.buildDebugEnvironment(),
      this.buildPasses(),
      this.assets.models.gltf &&
        'scene' in this.assets.models.gltf &&
        this.assets.models.gltf.scene)
    )
      this.add(this.assets.models.gltf.scene);
    else
      for (const t in this.components) {
        if (this.components[t] instanceof Object3D) {
          this.add(this.components[t]);
        }
        this.components[t].build?.(this.objectData);
        this.components[t].addGui?.();
      }
    this.setupRenderPerfTracking();
    onSceneEvent(SceneEvents.RESIZE, this.onResize);
    if (
      sceneStore.urlParams.has('gui') &&
      !sceneStore.isTheatre &&
      this.name === this.Webgl.sceneName
    ) {
      loadModule(
        async () => {
          const { Gui: Gui } = await Promise.resolve({
            Gui: DisabledInspector,
          });
          return {
            Gui: Gui,
          };
        },
        emptyPreloadList([0, 1, 2]),
        import.meta.url,
      ).then(({ Gui: Gui }) => {
        sceneStore.Gui = new Gui(this.name || 'BaseScene');
        emitSceneEvent(SceneEvents.GUI_READY);
      });
    }
    this.addGui();
  }
  buildTheatreSheet() {}
  buildCameras() {
    this.camera = new PerspectiveCamera(
      45,
      sceneStore.window.w / sceneStore.window.h,
      0.1,
      500,
    );
    this.camera.setFocalLength(this.options.cameraFocalLength);
    this.cameraPosition = new Vector3(0, 0, 20);
    this.cameraLookAt = new Vector3(0, 0, 0);
    this.camera.position.copy(this.cameraPosition);
    this.camera.lookAt(this.cameraLookAt);
    this.cameraHelper = new CameraHelper(this.camera);
    this.cameraHelper.visible = false;
    this.add(this.cameraHelper);
    this.devCamera = new PerspectiveCamera(
      45,
      sceneStore.window.w / sceneStore.window.h,
      0.1,
      1e4,
    );
    this.devCamera.position.z = 20;
    this.devCamera.position.y = 3;
    this.controls = new OrbitControls(
      this.devCamera,
      this.Webgl.renderer.domElement,
    );
    this.controls.target.set(0, 0, 0);
    this.controls.zoomToCursor = true;
    this.controls.enabled = this.options.controls;
    this.activeCamera = this.camera;
    if (this.options.controls) {
      this.Webgl.renderer.domElement.style.zIndex = '0';
      this.Webgl.globalUniforms.uDevCameraActive.value = true;
    }
    for (const t in this.cameraLayers) {
      this.camera.layers.enable(this.cameraLayers[t]);
      this.devCamera.layers.enable(this.cameraLayers[t]);
    }
  }
  buildDebugEnvironment() {
    const t = new GridHelper(200, 50);
    t.position.y = -10;
    t.material.opacity = 0.5;
    t.material.transparent = true;
    this.add(t);
  }
  buildPasses() {
    this.renderPass = new SceneRenderPass(this, this.activeCamera);
    this.renderPass.name = `${this.name} Render`;
    this.renderPass.enabled = false;
    this.savePass = new SceneBlendPass();
    this.savePass.name = `${this.name} Final`;
    this.savePass.enabled = false;
    this.Webgl.composerPasses.add(this.renderPass, 0);
    this.Webgl.composerPasses.add(this.savePass, 1);
  }
  setupRenderPerfTracking() {
    if (sceneStore.urlParams.has('measurePerf')) {
      this.traverse((object) => {
        if (object.isMesh) {
          const e = object.name !== '' ? object.name : object.constructor.name;
          let s;
          object.onBeforeRender = () => {
            s = performance.now();
          };
          object.onAfterRender = () => {
            performance.measure('render ' + e, {
              start: s,
              detail: {
                devtools: {
                  trackGroup: 'WebGL',
                  track: 'Object Render Times',
                },
              },
            });
          };
        }
      });
    }
  }
  addEvents() {
    onSceneEvent(SceneEvents.RAF, this.onRaf, 3);
  }
  removeEvents() {
    offSceneEvent(SceneEvents.RAF, this.onRaf);
  }
  updateCameras() {
    this.camera.position.copy(this.cameraPosition);
    this.camera.lookAt(this.cameraLookAt);
    this.camera.translateX(this.options.cameraXTranslate);
    this.camera.translateY(this.options.cameraYTranslate);
    this.camera.translateZ(this.options.cameraZTranslate);
    this.updateCameraPivotMovement(this.camera);
    this.camera.updateProjectionMatrix();
  }
  updateCameraFocalLength() {
    if (this.camera.getFocalLength() !== this.options.cameraFocalLength) {
      this.camera.setFocalLength(Number(this.options.cameraFocalLength));
    }
    if (this.devCamera.getFocalLength() !== this.options.cameraFocalLength) {
      this.devCamera.setFocalLength(Number(this.options.cameraFocalLength));
    }
  }
  updateCameraPivotMovement(t) {
    if (!sceneStore.mq.touch.value) {
      t.translateZ(-this.options.cameraPivotOffset);
      this._euler.set(
        this.smoothMouse[0].y *
          this.options.cameraPivotAngle.y *
          this.options.cameraPivotStrength,
        -this.smoothMouse[0].x *
          this.options.cameraPivotAngle.x *
          this.options.cameraPivotStrength,
        0,
      );
      this._quaternion.setFromEuler(this._euler);
      t.quaternion.multiply(this._quaternion);
      this._euler.set(
        0,
        0,
        (this.smoothMouse[0].x - this.smoothMouse[1].x) *
          -this.options.cameraPivotRollAmount *
          this.options.cameraPivotStrength,
      );
      this._quaternion.setFromEuler(this._euler);
      t.quaternion.multiply(this._quaternion);
      t.translateZ(this.options.cameraPivotOffset);
      t.updateMatrixWorld();
    }
  }
  onRaf = () => {
    if (this.controls?.enabled) {
      this.controls.update();
    }
    this.smoothMouse[0].lerp(
      sceneStore.pointer.glNormalized,
      this.options.pointerLerpSpeed1 * this.Webgl.normalizedDelta,
    );
    this.smoothMouse[1].lerp(
      sceneStore.pointer.glNormalized,
      this.options.pointerLerpSpeed2 * this.Webgl.normalizedDelta,
    );
    this.updateCameras();
    this.update();
    if (this.controls?.enabled) {
      if (this.cameraHelper.visible) {
        this.cameraHelper.update();
      }
      this.Webgl.renderer.render(this, this.devCamera);
    }
  };
  update() {
    for (const t in this.components) this.components[t].update?.();
  }
  onResize = () => {
    this.camera.aspect = sceneStore.window.w / sceneStore.window.h;
    this.camera.updateProjectionMatrix();
    this.devCamera.aspect = sceneStore.window.w / sceneStore.window.h;
    this.devCamera.updateProjectionMatrix();
  };
  load() {
    if (window.localStorage.getItem('glbUpdated')) {
      window.localStorage.removeItem('glbUpdated');
      trackAsset(
        new Promise((t) => {
          readCachedModel().then((asset) => {
            if (asset) {
              assetLoader.gltfLoader.parse(
                asset,
                '',
                (s) => {
                  this.assets.models.gltf = s;
                  deleteCachedModel();
                  t(true);
                },
                (s) => {
                  console.error('GLB parse error:', s);
                },
              );
            }
          });
        }),
      );
    }
  }
  addGui() {}
  destroy() {
    this.stop();
    for (const t in this.components) {
      if (this.components[t].destroy) {
        this.components[t].destroy();
      }
    }
    this.components = {};
    Object.assign(this.options, this.originalOptions);
    if (this.renderPass) {
      this.Webgl.composerPasses.remove(this.renderPass);
      this.renderPass.dispose();
    }
    if (this.savePass) {
      this.Webgl.composerPasses.remove(this.savePass);
      this.savePass.dispose();
    }
    if (sceneStore.Gui) {
      sceneStore.Gui.dispose();
    }
  }
}
export { BaseScene };
