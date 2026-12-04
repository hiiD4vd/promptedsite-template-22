import { BaseScene } from './BaseScene.js';
import {
  Object3D,
  Vector3,
  CatmullRomCurve3,
  PerspectiveCamera,
  Euler,
  MathUtils,
} from 'three';
import { sceneStore, onSceneEvent, SceneEvents } from '../state.js';
import { DisabledInspector } from '../services.js';
import * as theatre from '@theatre/core';
class TimelineScene extends BaseScene {
  devTools;
  lookAtTargets = {};
  cameraPaths = {};
  cameras = {};
  isTheatreScene = true;
  theatreIsPlaying = false;
  runNextTheatreSequence = true;
  constructor(t, e = {}) {
    super(t, e);
    this.lookAtTargets = {
      default: new Object3D(),
    };
    this.lookAtTargets.default.name = 'default';
    this.cameraPaths = {};
    this.cameras = {};
  }
  start() {
    super.start();
    this.devTools?.createTheatreObject();
    this.onResize();
  }
  stop() {
    super.stop();
    this.devTools?.disable();
    this.devTools?.detachTheatreObject();
  }
  build() {
    this.buildTheatreSheet();
    if (sceneStore.env !== 'production' && sceneStore.urlParams.has('gui')) {
      this.devTools = new DisabledInspector(this);
    }
    this.buildLookAtTargets();
    if (this.assets.models.gltf) {
      this.buildCameraPathsFromGroup(this.assets.models.gltf.scene);
      this.addLookAtTargetsFromGroup(this.assets.models.gltf.scene);
      this.add(this.assets.models.gltf.scene);
      this.assets.models.gltf.scene.traverse((object) => {
        if (object.isMesh) {
          sceneStore.theatre.helper.autoAddObject(object, this.prettyName);
        }
      });
    }
    for (const t in this.components) {
      if (this.components[t] instanceof Object3D) {
        this.add(this.components[t]);
      }
      this.components[t].build?.(this.objectData);
      this.components[t].addGui?.();
    }
    this.buildCameras();
    this.buildPasses();
    this.setupRenderPerfTracking();
    onSceneEvent(SceneEvents.RESIZE, this.onResize);
    this.devTools?.init();
  }
  buildTheatreSheet() {
    sceneStore.theatre.studioSheets[this.prettyName] =
      sceneStore.theatre.studioProject?.sheet(this.prettyName);
    sceneStore.theatre.sheets[this.prettyName] =
      sceneStore.theatre.project.sheet(this.prettyName);
    sceneStore.theatre.sheets[this.prettyName]._webglScene = this;
  }
  buildCameraPathsFromGroup(t) {
    t.traverse((object) => {
      if (
        object.isLineSegments &&
        object.name.toLowerCase().includes('campath')
      ) {
        this.cameraPaths[object.name] = this.buildPathFromGeometry(object);
        object.visible = false;
      }
    });
  }
  buildPathFromGeometry(t) {
    const e = [],
      position = t.geometry.attributes.position;
    for (let i = 0; i < position.count; i++)
      e.push(new Vector3(position.getX(i), position.getY(i), position.getZ(i)));
    return new CatmullRomCurve3(e);
  }
  buildLookAtTargets() {
    for (const t in this.lookAtTargets) {
      sceneStore.theatre.helper.autoAddObject(
        this.lookAtTargets[t],
        this.prettyName,
        {
          exclude: ['rotation', 'scale'],
          objectNameSpace: 'Cameras / LookAt Targets / ',
        },
      );
      this.add(this.lookAtTargets[t]);
    }
  }
  addLookAtTargetsFromGroup(t) {
    if (t) {
      t.traverse((object) => {
        if (object.name.toLowerCase().includes('lookat')) {
          this.lookAtTargets[object.name] = object;
          object.visible = false;
        }
      });
    }
  }
  buildCameras() {
    if (Object.keys(this.cameras).length === 0) {
      this.cameras.camera1 = this.createCamera('Camera 1');
    }
    this.activeCamera = this.cameras[Object.keys(this.cameras)[0]];
    sceneStore.theatre.helper
      .addSheetObject(this.prettyName, 'Cameras / Global Settings', {
        cameraXTranslate: theatre.types.number(this.options.cameraXTranslate, {
          nudgeMultiplier: 0.01,
        }),
        cameraYTranslate: theatre.types.number(this.options.cameraYTranslate, {
          nudgeMultiplier: 0.01,
        }),
        cameraZTranslate: theatre.types.number(this.options.cameraZTranslate, {
          nudgeMultiplier: 0.01,
        }),
        cameraPivotStrength: theatre.types.number(
          this.options.cameraPivotStrength,
          {
            nudgeMultiplier: 0.01,
          },
        ),
        cameraPivotOffset: theatre.types.number(
          this.options.cameraPivotOffset,
          {
            nudgeMultiplier: 0.01,
          },
        ),
        pointerLerpSpeed1: theatre.types.number(
          this.options.pointerLerpSpeed1,
          {
            nudgeMultiplier: 0.001,
          },
        ),
        pointerLerpSpeed2: theatre.types.number(
          this.options.pointerLerpSpeed2,
          {
            nudgeMultiplier: 0.001,
          },
        ),
        cameraPivotAngle: theatre.types.compound({
          x: theatre.types.number(this.options.cameraPivotAngle.x, {
            nudgeMultiplier: 0.001,
          }),
          y: theatre.types.number(this.options.cameraPivotAngle.y, {
            nudgeMultiplier: 0.001,
          }),
        }),
        cameraPivotRollAmount: theatre.types.number(
          this.options.cameraPivotRollAmount,
          {
            nudgeMultiplier: 0.001,
          },
        ),
      })
      .onValuesChange((values) => {
        this.options.cameraXTranslate = values.cameraXTranslate;
        this.options.cameraYTranslate = values.cameraYTranslate;
        this.options.cameraZTranslate = values.cameraZTranslate;
        this.options.cameraPivotStrength = values.cameraPivotStrength;
        this.options.cameraPivotOffset = values.cameraPivotOffset;
        this.options.pointerLerpSpeed1 = values.pointerLerpSpeed1;
        this.options.pointerLerpSpeed2 = values.pointerLerpSpeed2;
        this.options.cameraPivotAngle.x = values.cameraPivotAngle.x;
        this.options.cameraPivotAngle.y = values.cameraPivotAngle.y;
        this.options.cameraPivotRollAmount = values.cameraPivotRollAmount;
      });
  }
  createCamera(t, e = null) {
    e
      ? ((e.aspect = sceneStore.window.w / sceneStore.window.h),
        e.updateProjectionMatrix())
      : ((e = new PerspectiveCamera(
          45,
          sceneStore.window.w / sceneStore.window.h,
          0.1,
          500,
        )),
        (e.name = t));
    e._position = new Vector3(0, 0, 20);
    e._positionMob = new Vector3(0, 0, 20);
    e._rotation = new Euler();
    e._rotationMob = new Euler();
    e._lookAt = new Vector3();
    e._focalLength = this.options.cameraFocalLength;
    e._followPath = 'none';
    e._camPaths = {
      none: 'none',
    };
    for (const s in this.cameraPaths) e._camPaths[s] = s;
    e._enableLookAt = false;
    e._lookAtTargetsList = {};
    for (const s in this.lookAtTargets) e._lookAtTargetsList[s] = s;
    e._lookAtTargetsList.default = 'default';
    e._lookAtTargetA = 'default';
    e._lookAtTargetB = 'default';
    e._lookAtTargetMix = 0;
    e._finalLookAtTarget = new Vector3();
    e.position.copy(e._position);
    e.rotation.copy(e._rotation);
    e.lookAt(this.lookAtTargets[e._lookAtTargetA].position);
    e.setFocalLength(e._focalLength);
    for (const s in this.cameraLayers) e.layers.enable(this.cameraLayers[s]);
    this.createCameraTheatreObject(t, e);
    return e;
  }
  createCameraTheatreObject(t, e) {
    sceneStore.theatre.helper
      .addSheetObject(
        this.prettyName,
        'Cameras / ' + t + ' / Options',
        {
          transforms: {
            position: theatre.types.compound({
              x: theatre.types.number(e._position.x, {
                nudgeMultiplier: 0.001,
              }),
              y: theatre.types.number(e._position.y, {
                nudgeMultiplier: 0.001,
              }),
              z: theatre.types.number(e._position.z, {
                nudgeMultiplier: 0.001,
              }),
            }),
            rotation: theatre.types.compound({
              x: theatre.types.number(e._rotation.x, {
                nudgeMultiplier: 0.001,
              }),
              y: theatre.types.number(e._rotation.y, {
                nudgeMultiplier: 0.001,
              }),
              z: theatre.types.number(e._rotation.z, {
                nudgeMultiplier: 0.001,
              }),
            }),
          },
          mobileTransforms: {
            position: theatre.types.compound({
              x: theatre.types.number(e._positionMob.x, {
                nudgeMultiplier: 0.001,
              }),
              y: theatre.types.number(e._positionMob.y, {
                nudgeMultiplier: 0.001,
              }),
              z: theatre.types.number(e._positionMob.z, {
                nudgeMultiplier: 0.001,
              }),
            }),
            rotation: theatre.types.compound({
              x: theatre.types.number(e._rotationMob.x, {
                nudgeMultiplier: 0.001,
              }),
              y: theatre.types.number(e._rotationMob.y, {
                nudgeMultiplier: 0.001,
              }),
              z: theatre.types.number(e._rotationMob.z, {
                nudgeMultiplier: 0.001,
              }),
            }),
          },
          followPath: theatre.types.stringLiteral('none', e._camPaths),
          pathProgress: theatre.types.number(0, {
            range: [0, 1],
            nudgeMultiplier: 0.01,
          }),
          enableLookAt: theatre.types.boolean(e._enableLookAt),
          lookAtTargetA: theatre.types.stringLiteral(
            'default',
            e._lookAtTargetsList,
          ),
          lookAtTargetB: theatre.types.stringLiteral(
            'default',
            e._lookAtTargetsList,
          ),
          lookAtTargetMix: theatre.types.number(0, {
            range: [0, 1],
            nudgeMultiplier: 0.01,
          }),
          near: theatre.types.number(e.near, {
            range: [0, 1 / 0],
          }),
          far: theatre.types.number(e.far, {
            range: [0, 1 / 0],
          }),
          zoom: theatre.types.number(e.zoom, {
            range: [0.01, 50],
          }),
          focalLength: theatre.types.number(e.getFocalLength(), {
            range: [0, 1e3],
          }),
        },
        e,
      )
      .onValuesChange((values) => {
        if (values.followPath === 'none') {
          e._position.copy(values.transforms.position);
          e._positionMob.copy(values.mobileTransforms.position);
        }
        e._followPath = values.followPath;
        e._pathProgress = values.pathProgress;
        e._rotation.set(
          values.transforms.rotation.x,
          values.transforms.rotation.y,
          values.transforms.rotation.z,
        );
        e._rotationMob.set(
          values.mobileTransforms.rotation.x,
          values.mobileTransforms.rotation.y,
          values.mobileTransforms.rotation.z,
        );
        e._enableLookAt = values.enableLookAt;
        e._lookAtTargetA = values.lookAtTargetA;
        e._lookAtTargetB = values.lookAtTargetB;
        e._lookAtTargetMix = values.lookAtTargetMix;
        e.near = values.near;
        e.far = values.far;
        e.zoom = values.zoom;
        e._focalLength = values.focalLength;
        e.setFocalLength(e._focalLength);
      });
  }
  pauseTheatreSequence() {}
  playTheatreSequence() {}
  updateCameras() {
    for (const t in this.cameras) {
      const e = this.cameras[t];
      if (e._followPath && this.cameraPaths[e._followPath]) {
        const i = this.cameraPaths[e._followPath].getPointAt(
          MathUtils.clamp(e._pathProgress, 0, 1),
        );
        e.position.copy(i);
      } else e.position.copy(e._position);
      e._enableLookAt
        ? (e._finalLookAtTarget.lerpVectors(
            this.lookAtTargets[e._lookAtTargetA].position,
            this.lookAtTargets[e._lookAtTargetB].position,
            e._lookAtTargetMix,
          ),
          e.lookAt(e._finalLookAtTarget),
          (e.rotation.x += e._rotation.x),
          (e.rotation.y += e._rotation.y),
          (e.rotation.z += e._rotation.z))
        : this.devTools?.transformControls.dragging ||
          e.rotation.copy(e._rotation);
      e.translateX(this.options.cameraXTranslate);
      e.translateY(this.options.cameraYTranslate);
      e.translateZ(this.options.cameraZTranslate);
      this.updateCameraPivotMovement(e);
      e.updateProjectionMatrix();
    }
  }
  onResize = () => {
    for (const t in this.cameras) {
      const e = this.cameras[t];
      e.aspect = sceneStore.window.w / sceneStore.window.h;
      e.setFocalLength(e._focalLength);
      e.updateProjectionMatrix();
    }
    this.onSceneResize?.();
    this.devTools?.onResize();
  };
  onSceneResize() {
    for (const t in this.components) this.components[t].resize?.();
  }
  destroy() {
    super.destroy();
    sceneStore.theatre.helper.deleteSheet(this.prettyName);
    if (sceneStore.env !== 'production') {
      sceneStore.theatre.helper.detachAllStudioSheetObjects(this.prettyName);
    }
    this.devTools?.destroy();
  }
}
export { TimelineScene };
