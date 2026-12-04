import { TimelineScene } from './TimelineScene.js';
import { GroundGrid } from '../objects/GroundGrid.js';
import { Color, MathUtils } from 'three';
import { sceneStore, onSceneEvent, SceneEvents } from '../state.js';
import { DisabledInspector } from '../services.js';
import * as theatre from '@theatre/core';
import { FooterMesh } from '../objects/FooterMesh.js';
import { gsap } from 'gsap';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { assetLoader } from '../assets.js';
class FooterScene extends TimelineScene {
  constructor() {
    super('footer');
    Object.assign(this.components, {
      gridPlane: new GroundGrid(),
    });
    this.background = new Color(18100);
    this.scrollValue = 0;
  }
  buildTheatre() {
    this.buildTheatreSheet();
    if (sceneStore.env !== 'production' && sceneStore.urlParams.has('gui')) {
      this.devTools = new DisabledInspector(this);
    }
    this.buildLookAtTargets();
  }
  get theatreSequenceLength() {
    return theatre.val(
      sceneStore.theatre.sheets[this.prettyName].sequence.pointer.length,
    );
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
        cameraXTranslateMobile: theatre.types.number(
          this.options.cameraXTranslate,
          {
            nudgeMultiplier: 0.01,
          },
        ),
        cameraYTranslateMobile: theatre.types.number(
          this.options.cameraYTranslate,
          {
            nudgeMultiplier: 0.01,
          },
        ),
        cameraZTranslateMobile: theatre.types.number(
          this.options.cameraZTranslate,
          {
            nudgeMultiplier: 0.01,
          },
        ),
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
        sceneStore.mq.lg.value
          ? ((this.options.cameraXTranslate = values.cameraXTranslate),
            (this.options.cameraYTranslate = values.cameraYTranslate),
            (this.options.cameraZTranslate = values.cameraZTranslate))
          : ((this.options.cameraXTranslate = values.cameraXTranslateMobile),
            (this.options.cameraYTranslate = values.cameraYTranslateMobile),
            (this.options.cameraZTranslate = values.cameraZTranslateMobile));
        this.options.cameraPivotStrength = values.cameraPivotStrength;
        this.options.cameraPivotOffset = values.cameraPivotOffset;
        this.options.pointerLerpSpeed1 = values.pointerLerpSpeed1;
        this.options.pointerLerpSpeed2 = values.pointerLerpSpeed2;
        this.options.cameraPivotAngle.x = values.cameraPivotAngle.x;
        this.options.cameraPivotAngle.y = values.cameraPivotAngle.y;
        this.options.cameraPivotRollAmount = values.cameraPivotRollAmount;
      });
  }
  updateCameras() {
    for (const e in this.cameras) {
      const t = this.cameras[e];
      if (t._followPath && this.cameraPaths[t._followPath]) {
        const o = this.cameraPaths[t._followPath].getPointAt(
          MathUtils.clamp(t._pathProgress, 0, 1),
        );
        t.position.copy(o);
      } else
        sceneStore.mq.lg.value
          ? t.position.copy(t._position)
          : t.position.copy(t._positionMob);
      t._enableLookAt
        ? (t._finalLookAtTarget.lerpVectors(
            this.lookAtTargets[t._lookAtTargetA].position,
            this.lookAtTargets[t._lookAtTargetB].position,
            t._lookAtTargetMix,
          ),
          t.lookAt(t._finalLookAtTarget),
          (t.rotation.x += t._rotation.x),
          (t.rotation.y += t._rotation.y),
          (t.rotation.z += t._rotation.z))
        : this.devTools?.transformControls.dragging ||
          (sceneStore.mq.lg.value
            ? t.rotation.copy(t._rotation)
            : t.rotation.copy(t._rotationMob));
      t.translateX(this.options.cameraXTranslate);
      t.translateY(this.options.cameraYTranslate);
      t.translateZ(this.options.cameraZTranslate);
      this.updateCameraPivotMovement(t);
      t.updateProjectionMatrix();
    }
  }
  build() {
    if (
      (this.buildTheatre(),
      sceneStore.theatre.helper
        .addSheetObject(this.prettyName, 'Scene Background', {
          color: sceneStore.theatre.helper.parseColor(this.background),
        })
        .onValuesChange((values) => {
          this.background.setHex(values.color.toString().replace('#', '0x'));
        }),
      this.assets.models.gltf)
    ) {
      const t = this.assets.models.gltf.scene.children[0];
      if (t.isMesh) {
        this.assets.models[t.name] = t;
        if (!Object.keys(this.components).includes(t.name)) {
          this.components[t.name] = new FooterMesh({
            ref: t,
            objectKey: t.name,
            scene: this,
          });
        }
      }
    }
    for (const t in this.components) {
      this.add(this.components[t]);
      this.components[t].build?.();
      this.components[t].addGui?.();
    }
    this.buildCameras();
    this.buildGlobalGui();
    this.setupRenderPerfTracking();
    onSceneEvent(SceneEvents.RESIZE, this.onResize);
    this.devTools?.init();
    this.scrollTween = gsap.fromTo(
      this,
      {
        scrollValue: 0,
      },
      {
        scrollValue: 1,
        ease: 'none',
        paused: true,
        onUpdate: () => {
          sceneStore.theatre.sheets[this.prettyName].sequence.position =
            this.scrollValue * this.theatreSequenceLength;
        },
      },
    );
    onSceneEvent('footer:progress', (t) => {
      this.scrollTween.progress(t);
    });
  }
  buildPasses() {}
  buildGlobalGui() {
    const e = {
      outlines: {
        color: sceneStore.theatre.helper.parseColor(new Color(0)),
        thickness: theatre.types.number(0.6, {
          range: [0, 10],
          nudgeMultiplier: 0.1,
        }),
      },
    };
    sceneStore.theatre.helper
      .addSheetObject(this.prettyName, 'Outlines', e)
      .onValuesChange(
        this.updateGlobalUniformsGui,
        sceneStore.theatre.rafDriver,
      );
  }
  updateGlobalUniformsGui = (e) => {
    for (const t in this.components) {
      if (
        this.components[t].lineEdges &&
        this.components[t].lineEdges instanceof LineSegments2
      ) {
        this.components[t].lineEdges.material.uniforms.linewidth.value =
          e.outlines.thickness;
        this.components[t].lineEdges.material.uniforms.diffuse.value.copy(
          e.outlines.color,
        );
      }
    }
  };
  start() {
    super.start();
  }
  load() {
    assetLoader.loadGltf('/webgl/models/footer.glb').then((asset) => {
      this.assets.models.gltf = asset;
    });
  }
}
export { FooterScene };
