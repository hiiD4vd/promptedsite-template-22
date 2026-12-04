import { TimelineScene } from './TimelineScene.js';
import {
  Vector3,
  Vector2,
  Euler,
  Raycaster,
  Color,
  RepeatWrapping,
} from 'three';
import { SkyDome } from '../objects/SkyDome.js';
import { sceneStore, onSceneEvent, SceneEvents } from '../state.js';
import { DisabledInspector } from '../services.js';
import * as theatre from '@theatre/core';
import { LetterBlock } from '../objects/LetterBlock.js';
import { gsap } from 'gsap';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { assetLoader } from '../assets.js';
class OpenLetterScene extends TimelineScene {
  _camRight = new Vector3();
  _camUp = new Vector3();
  _camFwd = new Vector3();
  _impulseDir = new Vector3();
  _pointerDelta = new Vector2();
  constructor() {
    super('open-letter');
    Object.assign(this.components, {
      skybox: new SkyDome({
        position: new Vector3(0, -150, 100),
        rotation: new Euler(0, 0, 0),
      }),
    });
    Object.assign(this.globalUniforms, {});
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
  build() {
    if (
      (this.buildTheatre(), (this.cubeComponents = []), this.assets.models.gltf)
    )
      for (
        let o = this.assets.models.gltf.scene.children.length - 1;
        o >= 0;
        o--
      ) {
        const s = this.assets.models.gltf.scene.children[o];
        if (s.isMesh) {
          this.assets.models[s.name] = s;
          if (!Object.keys(this.components).includes(s.name)) {
            this.components[s.name] = new LetterBlock({
              ref: s,
              objectKey: s.name,
            });
            this.cubeComponents.push(this.components[s.name]);
          }
        }
      }
    this.cubeComponents.sort((o, s) => o.name.localeCompare(s.name));
    const e = [
        new Vector3(-4.5, 2, 0),
        new Vector3(4.5, 2, 0),
        new Vector3(4.5, -2, 0),
        new Vector3(-4.5, -2, 0),
      ],
      t = [
        new Vector3(-3, 2, 0),
        new Vector3(3, 2, 0),
        new Vector3(3, -2, 0),
        new Vector3(-3, -2, 0),
      ],
      i = sceneStore.mq.sm.value ? e : t;
    this.cubeComponents.forEach((item, index) => {
      item.position.copy(i[index % i.length]);
    });
    this.cubePhysics = this.cubeComponents.map((item, index) => ({
      restPosition: i[index % i.length].clone(),
      restRotation: new Euler(),
      displacement: new Vector3(),
      velocity: new Vector3(),
      rotOffset: new Vector3(),
      angularVelocity: new Vector3(),
      phaseOffset: (index / this.cubeComponents.length) * Math.PI * 2,
    }));
    this.cubeHitStates = this.cubeComponents.map(() => false);
    this.cubeRaycaster = new Raycaster();
    this.previousPointer = sceneStore.pointer.glNormalized.clone();
    this.buildCameras();
    for (const o in this.components) {
      this.add(this.components[o]);
      this.components[o].build?.();
      this.components[o].addGui?.();
    }
    this.cubeComponents.forEach((item, index) => {
      this.cubePhysics[index].restRotation.copy(item.rotation);
    });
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
    onSceneEvent('cubesProgress', (o) => {
      this.scrollTween.progress(o);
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
  update() {
    if ((super.update(), !this.cubePhysics?.length || !this.activeCamera))
      return;
    const clockDelta = this.Webgl.clockDelta,
      glNormalized = sceneStore.pointer.glNormalized,
      i = 3,
      o = 3,
      s = 7,
      n = 6;
    if (
      (this._pointerDelta.set(
        glNormalized.x - this.previousPointer.x,
        glNormalized.y - this.previousPointer.y,
      ),
      this._pointerDelta.length() > 0.001)
    ) {
      this.cubeRaycaster.setFromCamera(glNormalized, this.activeCamera);
      const f = this._pointerDelta.length(),
        p = this._pointerDelta.x / f,
        r = this._pointerDelta.y / f;
      this.activeCamera.matrixWorld.extractBasis(
        this._camRight,
        this._camUp,
        this._camFwd,
      );
      this._impulseDir
        .copy(this._camRight)
        .multiplyScalar(p)
        .addScaledVector(this._camUp, r);
      for (let c = 0; c < this.cubeComponents.length; c++) {
        const g = this.cubePhysics[c],
          y =
            this.cubeRaycaster.intersectObject(this.cubeComponents[c], false)
              .length > 0;
        if (y && !this.cubeHitStates[c]) {
          g.velocity.addScaledVector(this._impulseDir, s);
          g.angularVelocity.y += p * n;
          g.angularVelocity.x += -r * n;
        }
        this.cubeHitStates[c] = y;
      }
    }
    const d = this.Webgl.globalUniforms.uTime.value;
    for (let f = 0; f < this.cubeComponents.length; f++) {
      const p = this.cubeComponents[f],
        r = this.cubePhysics[f],
        phaseOffset = r.phaseOffset;
      r.velocity.x += (-20 * r.displacement.x - i * r.velocity.x) * clockDelta;
      r.velocity.y += (-20 * r.displacement.y - i * r.velocity.y) * clockDelta;
      r.velocity.z += (-20 * r.displacement.z - i * r.velocity.z) * clockDelta;
      r.displacement.addScaledVector(r.velocity, clockDelta);
      const g = Math.sin(d * 0.8 + phaseOffset) * 0.2;
      p.position.copy(r.restPosition).add(r.displacement);
      p.position.y += g;
      const y = Math.sin(d * 0.4 + phaseOffset) * 0.09,
        m = Math.sin(d * 0.3 + phaseOffset + 1.2) * 0.12;
      r.angularVelocity.x +=
        (-30 * r.rotOffset.x - o * r.angularVelocity.x) * clockDelta;
      r.angularVelocity.y +=
        (-30 * r.rotOffset.y - o * r.angularVelocity.y) * clockDelta;
      r.rotOffset.x += r.angularVelocity.x * clockDelta;
      r.rotOffset.y += r.angularVelocity.y * clockDelta;
      p.rotation.x = r.restRotation.x + r.rotOffset.x + y;
      p.rotation.y = r.restRotation.y + r.rotOffset.y + m;
      p.rotation.z = r.restRotation.z;
    }
    this.previousPointer.copy(glNormalized);
  }
  load() {
    assetLoader.loadGltf('/webgl/models/letter_scene.glb').then((asset) => {
      this.assets.models.gltf = asset;
    });
    assetLoader
      .loadTexture('/webgl/textures/monument-studio_light.png', {
        wrapping: RepeatWrapping,
        flipY: false,
      })
      .then((asset) => {
        this.assets.textures.lightMap = asset;
      });
    assetLoader
      .loadTexture('/webgl/textures/voronoi.png', {
        wrapping: RepeatWrapping,
      })
      .then((asset) => {
        this.assets.textures.voronoi = asset;
      });
  }
}
export { OpenLetterScene };
