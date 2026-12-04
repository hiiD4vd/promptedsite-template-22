import { TimelineScene } from './TimelineScene.js';
import { SkyDome } from '../objects/SkyDome.js';
import {
  Vector3,
  Euler,
  Object3D,
  AnimationMixer,
  InterpolateLinear,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  DirectionalLight,
  DirectionalLightHelper,
  CameraHelper,
  Color,
  SRGBColorSpace,
  ClampToEdgeWrapping,
  RepeatWrapping,
} from 'three';
import { InteractivePaper } from '../objects/InteractivePaper.js';
import { BuildingGroup } from '../objects/BuildingGroup.js';
import { BlueprintPaper } from '../objects/BlueprintPaper.js';
import { sceneStore, onSceneEvent, SceneEvents } from '../state.js';
import { DisabledInspector } from '../services.js';
import { AnimatedArmature } from '../objects/AnimatedArmature.js';
import { AnimatedMesh } from '../objects/AnimatedMesh.js';
import { SceneGroup } from '../objects/SceneGroup.js';
import { gsap } from 'gsap';
import * as theatre from '@theatre/core';
import { SceneLine } from '../objects/SceneLine.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { assetLoader } from '../assets.js';
class HomeScene extends TimelineScene {
  constructor() {
    super('home');
    Object.assign(this.components, {
      skybox: new SkyDome({
        position: new Vector3(0, -150, 100),
        rotation: new Euler(0, 0.5, 0),
      }),
      paper_top: new InteractivePaper({
        objectKey: 'paper_top',
        scene: this,
      }),
      building: new BuildingGroup(),
      paper: new BlueprintPaper({
        objectKey: 'paper',
        scene: this,
      }),
    });
    Object.assign(this.globalUniforms, {
      sun: {
        uDiffuseThreshold: {
          value: 0.1,
        },
        uDiffuseSmoothness: {
          value: 0.1,
        },
      },
    });
    this.ignoreAddComponents = [];
    this.cameraAnimationObject = new Object3D();
    this.cameraAnimationObject.name = 'main_camera';
  }
  buildTheatre() {
    this.buildTheatreSheet();
    if (sceneStore.env !== 'production' && sceneStore.urlParams.has('gui')) {
      this.devTools = new DisabledInspector(this);
    }
    this.buildLookAtTargets();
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
      (this.sun = this.buildSun(0)),
      this.buildSun(1),
      this.assets.models.gltf)
    ) {
      this.buildCameraPathsFromGroup(this.assets.models.gltf.scene);
      this.addLookAtTargetsFromGroup(this.assets.models.gltf.scene);
      for (
        let o = this.assets.models.gltf.scene.children.length - 1;
        o >= 0;
        o--
      ) {
        const s = this.assets.models.gltf.scene.children[o];
        if (!s.name.toLowerCase().includes('cam')) {
          if (s.name.toLowerCase().includes('armature')) {
            this.components[s.name] = new AnimatedArmature({
              armature: s,
              animations: this.assets.models.gltf.animations,
              scene: this,
            });
            continue;
          }
          if (s.isMesh) {
            this.assets.models[s.name] = s;
            if (!Object.keys(this.components).includes(s.name)) {
              this.components[s.name] = new AnimatedMesh({
                ref: s,
                objectKey: s.name,
                scene: this,
                animations: this.assets.models.gltf.animations,
              });
              this.ignoreAddComponents.push(this.components[s.name]);
            }
          } else {
            if (s.isLineSegments) continue;
            this.components[s.name] = new SceneGroup({
              ref: s,
              objectKey: s.name,
              scene: this,
            });
            this.ignoreAddComponents.push(this.components[s.name]);
          }
          this.add(this.components[s.name]);
          this.buildChildren(this.components[s.name], s);
        }
      }
    }
    for (const o in this.components) {
      if (!this.ignoreAddComponents.includes(this.components[o])) {
        this.add(this.components[o]);
      }
      this.components[o].build?.();
      this.components[o].addGui?.();
    }
    this.buildCameras();
    this.buildCameraAnimationsFromGroup(this.assets.models.gltf);
    this.buildGlobalGui();
    this.setupRenderPerfTracking();
    onSceneEvent(SceneEvents.RESIZE, this.onResize);
    this.devTools?.init();
    const t = sceneStore.theatre.sheets[
      this.prettyName
    ].sequence.__experimental_getKeyframes(
      sceneStore.theatre.objects[this.prettyName][
        'Cameras / Camera 1 / Animation'
      ].props.main_camera_action,
    );
    for (let o = 0; o < t.length - 1; o++) {
      const s = t[o],
        n = t[o + 1],
        u = gsap.fromTo(
          sceneStore.theatre.sheets[this.prettyName].sequence,
          {
            position: s.position,
          },
          {
            position: n.position,
            ease: 'none',
            paused: true,
            immediateRender: false,
          },
        );
      onSceneEvent(`scrollProgress:${o}`, (d) => {
        if (sceneStore.mq.lg.value) {
          u.progress(d);
        }
      });
    }
    const i = sceneStore.theatre.sheets[
      this.prettyName
    ].sequence.__experimental_getKeyframes(
      sceneStore.theatre.objects[this.prettyName][
        'Cameras / Camera 1 / Animation'
      ].props.main_camera_action_mobile,
    );
    for (let o = 0; o < i.length - 1; o++) {
      const s = i[o],
        n = i[o + 1],
        u = gsap.fromTo(
          sceneStore.theatre.sheets[this.prettyName].sequence,
          {
            position: s.position,
          },
          {
            position: n.position,
            ease: 'none',
            paused: true,
            immediateRender: false,
          },
        );
      onSceneEvent(`scrollProgress:${o}`, (d) => {
        if (!sceneStore.mq.lg.value) {
          u.progress(d);
        }
      });
    }
    sceneStore.mq.lg.value
      ? (this.introAnimation = gsap.to(
          sceneStore.theatre.sheets[this.prettyName].sequence,
          {
            position: t[0].position,
            ease: 'none',
            paused: true,
            immediateRender: false,
          },
        ))
      : (this.introAnimation = gsap.fromTo(
          sceneStore.theatre.sheets[this.prettyName].sequence,
          {
            position: t[0].position,
          },
          {
            position: t[1].position,
            ease: 'none',
            paused: true,
            immediateRender: false,
          },
        ));
    onSceneEvent('introProgress', (o) => {
      this.introAnimation.progress(o);
    });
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
  buildCameraAnimationsFromGroup(e, t = 'main_camera') {
    if (!e.animations || e.animations.length === 0) return;
    this.cameraAnimationMixer = new AnimationMixer(this.cameraAnimationObject);
    this.cameraAnimationClips = e.animations
      .filter((item) => item.name.toLowerCase().startsWith(t))
      .map((item) => {
        const n = this.cameraAnimationMixer.clipAction(item.clone());
        n.timeScale = 1;
        n.time = 0;
        n.clampWhenFinished = true;
        n.loop = InterpolateLinear;
        n.play();
        n.paused = true;
        n.setEffectiveWeight(0);
        return n;
      });
    this.cameraAnimationClips[0].setEffectiveWeight(1);
    const i = {};
    this.cameraAnimationClips.forEach((item, index) => {
      Object.assign(i, {
        [item.getClip().name]: theatre.types.number(
          item.time / item.getClip().duration,
          {
            range: [0, 1],
            nudgeMultiplier: 1e-4,
          },
        ),
      });
    });
    sceneStore.theatre.helper
      .addSheetObject(this.prettyName, 'Cameras / Camera 1 / Animation', i)
      .onValuesChange((values) => {
        this.cameraAnimationClips.forEach((item) => {
          item.time = values[item.getClip().name] * item.getClip().duration;
        });
      });
  }
  onSceneResize() {
    super.onSceneResize();
    const e = this.cameraAnimationClips.find((item) =>
        item.getClip().name.toLowerCase().includes('main_camera_action'),
      ),
      t = this.cameraAnimationClips.find((item) =>
        item.getClip().name.toLowerCase().includes('main_camera_action_mobile'),
      );
    sceneStore.mq.lg.value
      ? (e?.setEffectiveWeight(1), t?.setEffectiveWeight(0))
      : (e?.setEffectiveWeight(0), t?.setEffectiveWeight(1));
  }
  buildChildren(e, t = e) {
    for (let i = t.children.length - 1; i >= 0; i--) {
      const o = t.children[i];
      if (o.isMesh) {
        this.assets.models[o.name] = o;
        if (!Object.keys(this.components).includes(o.name)) {
          this.components[o.name] = new AnimatedMesh({
            ref: o,
            objectKey: o.name,
            scene: this,
            animations: this.assets.models.gltf.animations,
          });
          this.ignoreAddComponents.push(this.components[o.name]);
        }
      } else {
        if (o.isLineSegments) continue;
        this.components[o.name] = new SceneGroup({
          ref: o,
          objectKey: o.name,
          scene: this,
        });
        this.ignoreAddComponents.push(this.components[o.name]);
      }
      if (o.name === 'book_swatch') {
        this.components[o.name].material.uniforms.tTexture = {
          value: this.assets.textures.book_swatch,
        };
      }
      e.add(this.components[o.name]);
      this.buildChildren(this.components[o.name], o);
    }
  }
  addDebugShadowMesh() {
    const e = `
        varying vec2 vUv;

        void main() {
            gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
            vUv = uv;
        }
    `,
      t = `
        #include <common>
        #include <packing>

        uniform sampler2D tTexture;

        varying vec2 vUv;

        void main() {

            #ifdef IS_DEPTH_TEXTURE
                float depth = 1.0 - unpackRGBAToDepth( texture2D( tTexture, vUv ) );
                gl_FragColor = vec4( vec3( depth ), 1.0 );
            #else
                gl_FragColor = texture2D(tTexture, vUv);
            #endif

			// gl_FragColor = vec4(vec3(1.0, 0.0, 0.0), 1.0);

        }
    	`;
    this.debugShadowMesh = new Mesh(
      new PlaneGeometry(),
      new ShaderMaterial({
        vertexShader: e,
        fragmentShader: t,
        uniforms: {
          tTexture: {
            value: this.sun.shadow.map ? this.sun.shadow.map.texture : null,
          },
        },
        defines: {
          IS_DEPTH_TEXTURE: true,
        },
        transparent: true,
        depthTest: false,
      }),
    );
    this.debugShadowMesh.name = 'Debug shadow';
    this.debugShadowMesh.renderOrder = 1e3;
    this.debugShadowMesh.position.copy(new Vector3(-1, -1, -5));
    this.activeCamera.add(this.debugShadowMesh);
    this.add(this.activeCamera);
  }
  buildSun(e = 0) {
    const t = new DirectionalLight(16777215, 1);
    t.shadow.autoUpdate = true;
    t.position.set(-9.6, 7.3, 6.5);
    t.target.position.set(0.5, 0.1, -0.4);
    t.castShadow = true;
    t.shadow.mapSize.width = sceneStore.mq.touch.value
      ? 2048
      : sceneStore.isLowTierGPU
        ? 512
        : 2048;
    t.shadow.mapSize.height = sceneStore.mq.touch.value
      ? 2048
      : sceneStore.isLowTierGPU
        ? 512
        : 2048;
    t.shadow.camera.near = 2;
    t.shadow.camera.far = 15.7;
    t.shadow.camera.left = -4.1;
    t.shadow.camera.right = 3.9;
    t.shadow.camera.top = 3.8;
    t.shadow.camera.bottom = -2.1;
    t.shadow.blurSamples = 10;
    t.shadow.radius = 2.4;
    t.shadow.bias = -0.0011000000000000085;
    t.shadow.normalBias = 0.004199999999999925;
    this.add(t);
    this.add(t.target);
    const i = new DirectionalLightHelper(t);
    i.visible = false;
    this.add(i);
    const o = new CameraHelper(t.shadow.camera);
    o.visible = false;
    this.add(o);
    sceneStore.theatre.helper
      .addStudioSheetObject(this.prettyName, `Sun ${e}`, {
        visible: theatre.types.boolean(i.visible, {
          label: 'sun helper',
        }),
        shadowHelper: theatre.types.boolean(o.visible, {
          label: 'shadow helper',
        }),
      })
      .onValuesChange((values) => {
        i.visible = values.visible;
        o.visible = values.shadowHelper;
        t.shadow.camera.updateProjectionMatrix();
        t.shadow.needsUpdate = true;
        this.Webgl.renderer.shadowMap.needsUpdate = true;
        i.update();
        o.update();
      });
    const n = {
      visible: theatre.types.boolean(t.visible),
      enableShadows: theatre.types.boolean(t.castShadow, {
        label: 'enable dynamic shadows',
      }),
      position: theatre.types.compound({
        x: theatre.types.number(t.position.x, {
          nudgeMultiplier: 0.1,
        }),
        y: theatre.types.number(t.position.y, {
          nudgeMultiplier: 0.1,
        }),
        z: theatre.types.number(t.position.z, {
          nudgeMultiplier: 0.1,
        }),
      }),
      target: theatre.types.compound({
        x: theatre.types.number(t.target.position.x, {
          nudgeMultiplier: 0.1,
        }),
        y: theatre.types.number(t.target.position.y, {
          nudgeMultiplier: 0.1,
        }),
        z: theatre.types.number(t.target.position.z, {
          nudgeMultiplier: 0.1,
        }),
      }),
      shadowCamera: theatre.types.compound({
        near: theatre.types.number(t.shadow.camera.near, {
          nudgeMultiplier: 0.1,
        }),
        far: theatre.types.number(t.shadow.camera.far, {
          nudgeMultiplier: 0.1,
        }),
        left: theatre.types.number(t.shadow.camera.left, {
          nudgeMultiplier: 0.1,
        }),
        right: theatre.types.number(t.shadow.camera.right, {
          nudgeMultiplier: 0.1,
        }),
        top: theatre.types.number(t.shadow.camera.top, {
          nudgeMultiplier: 0.1,
        }),
        bottom: theatre.types.number(t.shadow.camera.bottom, {
          nudgeMultiplier: 0.1,
        }),
      }),
      bias: theatre.types.number(t.shadow.bias, {
        nudgeMultiplier: 1e-4,
      }),
      normalBias: theatre.types.number(t.shadow.normalBias, {
        nudgeMultiplier: 1e-4,
      }),
      blurSamples: theatre.types.number(t.shadow.blurSamples, {
        nudgeMultiplier: 1,
        range: [0, 20],
      }),
      shadowRadius: theatre.types.number(t.shadow.radius, {
        nudgeMultiplier: 0.1,
        range: [0, 20],
      }),
    };
    if (e === 0) {
      Object.assign(n, {
        diffuseThreshold: theatre.types.number(
          this.globalUniforms.sun.uDiffuseThreshold.value,
          {
            nudgeMultiplier: 0.001,
            range: [0, 1],
          },
        ),
        diffuseSmoothness: theatre.types.number(
          this.globalUniforms.sun.uDiffuseSmoothness.value,
          {
            nudgeMultiplier: 0.001,
            range: [0, 1],
          },
        ),
      });
    }
    sceneStore.theatre.helper
      .addSheetObject(this.prettyName, `Sun ${e}`, n)
      .onValuesChange((values) => {
        t.visible = values.visible;
        t.position.set(values.position.x, values.position.y, values.position.z);
        t.target.position.set(
          values.target.x,
          values.target.y,
          values.target.z,
        );
        t.castShadow = values.enableShadows;
        t.shadow.camera.near = values.shadowCamera.near;
        t.shadow.camera.far = values.shadowCamera.far;
        t.shadow.camera.left = values.shadowCamera.left;
        t.shadow.camera.right = values.shadowCamera.right;
        t.shadow.camera.top = values.shadowCamera.top;
        t.shadow.camera.bottom = values.shadowCamera.bottom;
        t.shadow.bias = values.bias;
        t.shadow.normalBias = values.normalBias;
        t.shadow.blurSamples = values.blurSamples;
        t.shadow.radius = values.shadowRadius;
        t.shadow.camera.updateProjectionMatrix();
        t.shadow.needsUpdate = true;
        this.Webgl.renderer.shadowMap.needsUpdate = true;
        i.update();
        o.update();
        if (e == 0) {
          this.globalUniforms.sun.uDiffuseThreshold.value =
            values.diffuseThreshold;
          this.globalUniforms.sun.uDiffuseSmoothness.value =
            values.diffuseSmoothness;
        }
      }, sceneStore.theatre.rafDriver);
    return t;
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
      if (this.components[t].lineEdges) {
        this.components[t].lineEdges instanceof SceneLine
          ? (this.components[t].lineEdges.material.color = e.outlines.color)
          : this.components[t].lineEdges instanceof LineSegments2 &&
            ((this.components[t].lineEdges.material.uniforms.linewidth.value =
              e.outlines.thickness),
            this.components[t].lineEdges.material.uniforms.diffuse.value.copy(
              e.outlines.color,
            ));
      }
    }
    this.components.building.updateOutlines(e.outlines);
  };
  updateCameras() {
    this.cameraAnimationMixer?.update(this.Webgl.clockDelta);
    this.cameras.camera1.position.copy(this.cameraAnimationObject.position);
    this.cameras.camera1.quaternion.copy(this.cameraAnimationObject.quaternion);
    this.cameras.camera1.translateX(this.options.cameraXTranslate);
    this.cameras.camera1.translateY(this.options.cameraYTranslate);
    this.cameras.camera1.translateZ(this.options.cameraZTranslate);
    this.updateCameraPivotMovement(this.cameras.camera1);
    this.cameras.camera1.updateProjectionMatrix();
  }
  load() {
    assetLoader.loadGltf('/webgl/models/scene.glb').then((asset) => {
      this.assets.models.gltf = asset;
    });
    assetLoader.loadGltf('/webgl/models/building.glb').then((asset) => {
      this.assets.models.building = asset;
    });
    assetLoader
      .loadTexture('/webgl/textures/floorplan-ai.jpg', {
        colorSpace: SRGBColorSpace,
        wrapping: ClampToEdgeWrapping,
      })
      .then((asset) => {
        this.assets.textures.blueprint = asset;
      });
    assetLoader
      .loadTexture('/webgl/textures/grid-texture.jpg', {
        colorSpace: SRGBColorSpace,
        wrapping: ClampToEdgeWrapping,
      })
      .then((asset) => {
        this.assets.textures.grid = asset;
      });
    assetLoader
      .loadTexture('/webgl/textures/voronoi.png', {
        wrapping: RepeatWrapping,
      })
      .then((asset) => {
        this.assets.textures.voronoi = asset;
      });
    assetLoader
      .loadTexture('/webgl/textures/second-sketch.jpg')
      .then((asset) => {
        this.assets.textures.paper_roll = asset;
      });
    assetLoader
      .loadTexture('/webgl/textures/facades.jpg', {
        flipY: false,
      })
      .then((asset) => {
        this.assets.textures.book_swatch = asset;
      });
  }
}
export { HomeScene };
