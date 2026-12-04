import {
  PMREMGenerator,
  CubeTexture,
  WebGLCubeRenderTarget,
  HalfFloatType,
  RGBAFormat,
  LinearSRGBColorSpace,
  SRGBColorSpace,
  CubeReflectionMapping,
  EquirectangularReflectionMapping,
  WebGLRenderTarget,
  Mesh,
  PlaneGeometry,
  MathUtils,
  Color,
  UniformsUtils,
  ShaderMaterial,
  NoBlending,
} from 'three';
import { WebglEngine } from './Renderer.js';
import { sceneStore, onSceneEvent, SceneEvents } from './state.js';
import { TransitionMaterial } from './materials/TransitionMaterial.js';
import * as theatre from '@theatre/core';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { CopyShader } from 'three/addons/shaders/CopyShader.js';
class ComposerPassList {
  array = [];
  sourceArray;
  constructor(t) {
    this.sourceArray = t;
  }
  add(t, e) {
    this.array.push({
      index: e,
      item: t,
    });
    this.array.sort(this.sort);
    this.updateSourceArray();
  }
  remove(t) {
    for (let e = 0; e < this.array.length; e++) {
      if (this.array[e].item === t) {
        this.array.splice(e, 1);
      }
    }
    this.updateSourceArray();
  }
  updateSourceArray() {
    this.sourceArray.length = 0;
    for (let t = 0; t < this.array.length; t++)
      this.sourceArray[t] = this.array[t].item;
  }
  sort(t, e) {
    return t.index > e.index ? 1 : -1;
  }
}
class EnvironmentMapCache {
  pmremGenerator;
  textures = [];
  constructor(t) {
    this.pmremGenerator = new PMREMGenerator(t);
    this.pmremGenerator.compileCubemapShader();
    this.pmremGenerator.compileEquirectangularShader();
  }
  buildEnvironmentTexture(t, e) {
    for (let i = 0; i < this.textures.length; i++)
      if (this.textures[i].texture === e) return this.textures[i].pmrem;
    const s = this.buildPMREM(t, e, false, 'environment');
    this.textures.push({
      texture: e,
      pmrem: s,
    });
    return s;
  }
  buildFogTexture(t) {
    for (let s = 0; s < this.textures.length; s++)
      if (this.textures[s].texture === t) return this.textures[s].pmrem;
    const e = this.createPMREM(t);
    this.textures.push({
      texture: t,
      pmrem: e,
    });
    return e;
  }
  buildPMREM(t, e, s = true, i) {
    if (e.isHDR === undefined || e.isHDR === null) {
      console.error(
        `Environment texture ${e.name} is missing .isHDR parameter`,
      );
    }
    let o = e;
    if (!(e instanceof CubeTexture)) {
      o = this.equiToCube(t, e, s, i);
    }
    o.name = e.name;
    return this.createPMREM(o);
  }
  equiToCube(t, e, s = true, i) {
    return s
      ? (t.cubeRenderTargets.default ||
          (t.cubeRenderTargets.default = new WebGLCubeRenderTarget(
            e.image.height / 2,
            {
              type: HalfFloatType,
              format: RGBAFormat,
              colorSpace: e.isHDR ? LinearSRGBColorSpace : SRGBColorSpace,
            },
          )),
        t.cubeRenderTargets.default.fromEquirectangularTexture(
          WebglEngine.instance.renderer,
          e,
        ),
        t.cubeRenderTargets.default.texture)
      : ((t.cubeRenderTargets[`${i}RT`] = new WebGLCubeRenderTarget(
          e.image.height / 2,
          {
            type: HalfFloatType,
            format: RGBAFormat,
            colorSpace: e.isHDR ? LinearSRGBColorSpace : SRGBColorSpace,
          },
        )),
        t.cubeRenderTargets[`${i}RT`].fromEquirectangularTexture(
          WebglEngine.instance.renderer,
          e,
        ),
        t.cubeRenderTargets[`${i}RT`].texture);
  }
  createPMREM(t) {
    if (t instanceof CubeTexture) {
      const s = this.cubeUVfromCubemap(t);
      s.name = `${t.name} PMREM`;
      return s;
    }
    const e = this.fromEquirectangular(t);
    e.name = `${t.name} PMREM`;
    return e;
  }
  cubeUVfromCubemap(t) {
    t.mapping = CubeReflectionMapping;
    return this.pmremGenerator.fromCubemap(t).texture;
  }
  fromEquirectangular(t) {
    t.mapping = EquirectangularReflectionMapping;
    return this.pmremGenerator.fromEquirectangular(t).texture;
  }
  generateCubeUVSize(t) {
    const e = t,
      s = Math.log2(t) - 2,
      i = 1 / e;
    return {
      texelWidth: 1 / (3 * Math.max(Math.pow(2, s), 112)),
      texelHeight: i,
      maxMip: s,
    };
  }
  generateShaderDefines(t) {
    if (!t.image)
      return {
        CUBEUV_TEXEL_WIDTH: 0.0006510416666666666,
        CUBEUV_TEXEL_HEIGHT: 0.00048828125,
        CUBEUV_MAX_MIP: 9,
      };
    const e = this.generateCubeUVSize(t.image.height);
    return {
      CUBEUV_TEXEL_WIDTH: e.texelWidth,
      CUBEUV_TEXEL_HEIGHT: e.texelHeight,
      CUBEUV_MAX_MIP: e.maxMip,
    };
  }
}
class SceneTransition {
  constructor(t, e) {
    this.fromScene = WebglEngine.instance.scenes[t];
    this.toScene = WebglEngine.instance.scenes[e];
  }
  build() {
    this.addGui();
  }
  render() {}
  addGui() {}
  resize() {}
  destroy() {}
}
class FadeTransition extends SceneTransition {
  constructor() {
    super('main-scene', 'open-letter-scene');
    this.renderTarget = new WebGLRenderTarget(
      sceneStore.window.w * WebglEngine.instance.renderer.getPixelRatio(),
      sceneStore.window.h * WebglEngine.instance.renderer.getPixelRatio(),
    );
    this.renderTarget.texture.generateMipmaps = false;
    this.renderTarget.stencilBuffer = false;
  }
  build() {
    this.transitionPlane = new Mesh(
      new PlaneGeometry(1, 1, 1, 1),
      new TransitionMaterial(),
    );
    this.transitionPlane.position.z = -1;
    this.transitionPlane.renderOrder = 999;
    this.fromScene.cameras.camera1.add(this.transitionPlane);
    this.fromScene.add(this.fromScene.cameras.camera1);
    this.resize();
    onSceneEvent(SceneEvents.RESIZE, this.resize);
    onSceneEvent('cubesStart', (t) => {
      WebglEngine.instance.isTransitioning = true;
      WebglEngine.instance.activeTransition = this;
      t > 0
        ? this.toScene.start()
        : ((WebglEngine.instance.renderer.shadowMap.enabled = true),
          this.fromScene.start());
    });
    onSceneEvent('cubesComplete', (t) => {
      WebglEngine.instance.isTransitioning = false;
      WebglEngine.instance.activeTransition = null;
      t > 0
        ? (this.fromScene.stop(),
          (WebglEngine.instance.activeScene = this.toScene),
          (WebglEngine.instance.renderer.shadowMap.enabled = false))
        : (this.toScene.stop(),
          (WebglEngine.instance.activeScene = this.fromScene));
    });
    onSceneEvent('cubesProgress', (t) => {
      this.transitionPlane.material.uniforms.uProgress.value = t;
    });
    this.addGui();
  }
  render() {
    const renderer = WebglEngine.instance.renderer;
    renderer.setRenderTarget(this.renderTarget);
    renderer.render(this.toScene, this.toScene.activeCamera);
    renderer.setRenderTarget(null);
    this.transitionPlane.material.uniforms.tScene.value =
      this.renderTarget.texture;
    renderer.render(this.fromScene, this.fromScene.activeCamera);
  }
  addGui() {
    const t = {
      revealAngle: theatre.types.number(
        MathUtils.radToDeg(
          this.transitionPlane.material.uniforms.uRotation.value,
        ),
        {
          range: [0, 45],
          nudgeMultiplier: 0.1,
        },
      ),
    };
    sceneStore.theatre.helper
      .addSheetObject(this.fromScene.prettyName, 'HomeToLetterTransition', t)
      .onValuesChange((values) => {
        this.transitionPlane.material.uniforms.uRotation.value =
          MathUtils.degToRad(values.revealAngle);
      });
  }
  resize = () => {
    const t = this.fromScene.cameras.camera1.fov * (Math.PI / 180),
      e = 2 * Math.tan(t / 2) * Math.abs(this.transitionPlane.position.z),
      s = sceneStore.window.w / sceneStore.window.h,
      i = e * s;
    this.transitionPlane.scale.set(i, e, 1);
    this.renderTarget.setSize(
      sceneStore.window.w * WebglEngine.instance.renderer.getPixelRatio(),
      sceneStore.window.h * WebglEngine.instance.renderer.getPixelRatio(),
    );
  };
}
class InstantTransition extends SceneTransition {
  constructor() {
    super('open-letter-scene', 'footer-scene');
  }
  build() {
    onSceneEvent('letterStop', () => {
      this.fromScene.stop();
      WebglEngine.instance.activeScene = this.toScene;
      WebglEngine.instance.isTransitioning = false;
      WebglEngine.instance.activeTransition = null;
      this.toScene.start();
    });
    onSceneEvent('letterStart', () => {
      this.toScene.stop();
      WebglEngine.instance.activeScene = this.fromScene;
      WebglEngine.instance.isTransitioning = false;
      WebglEngine.instance.activeTransition = null;
      this.fromScene.start();
    });
  }
}
class SceneRenderPass extends Pass {
  constructor(scene, camera, s = null, i = null, n = null) {
    super();
    this.scene = scene;
    this.camera = camera;
    this.overrideMaterial = s;
    this.clearColor = i;
    this.clearAlpha = n;
    this.clear = true;
    this.clearDepth = false;
    this.needsSwap = false;
    this.isRenderPass = true;
    this._oldClearColor = new Color();
  }
  render(t, e, s) {
    const autoClear = t.autoClear;
    t.autoClear = false;
    let n, o;
    if (this.overrideMaterial !== null) {
      o = this.scene.overrideMaterial;
      this.scene.overrideMaterial = this.overrideMaterial;
    }
    if (this.clearColor !== null) {
      t.getClearColor(this._oldClearColor);
      t.setClearColor(this.clearColor, t.getClearAlpha());
    }
    if (this.clearAlpha !== null) {
      n = t.getClearAlpha();
      t.setClearAlpha(this.clearAlpha);
    }
    if (this.clearDepth == true) {
      t.clearDepth();
    }
    t.setRenderTarget(this.renderToScreen ? null : s);
    if (this.clear === true) {
      t.clear(t.autoClearColor, t.autoClearDepth, t.autoClearStencil);
    }
    t.render(this.scene, this.camera);
    if (this.clearColor !== null) {
      t.setClearColor(this._oldClearColor);
    }
    if (this.clearAlpha !== null) {
      t.setClearAlpha(n);
    }
    if (this.overrideMaterial !== null) {
      this.scene.overrideMaterial = o;
    }
    t.autoClear = autoClear;
  }
}
class SceneBlendPass extends Pass {
  constructor(t) {
    super();
    this.uniforms = UniformsUtils.clone(CopyShader.uniforms);
    this.material = new ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: CopyShader.vertexShader,
      fragmentShader: CopyShader.fragmentShader,
      blending: NoBlending,
    });
    this.renderTarget = t;
    if (this.renderTarget === undefined) {
      this.renderTarget = new WebGLRenderTarget(1, 1, {
        type: HalfFloatType,
      });
      this.renderTarget.texture.name = 'SavePass.rt';
    }
    this.needsSwap = false;
    this._fsQuad = new FullScreenQuad(this.material);
  }
  render(t, e, s) {
    this.uniforms.tDiffuse.value = s.texture;
    t.setRenderTarget(this.renderTarget);
    if (this.clear) {
      t.clear();
    }
    this._fsQuad.render(t);
  }
  setSize(t, e) {
    this.renderTarget.setSize(t, e);
  }
  dispose() {
    this.renderTarget.dispose();
    this.material.dispose();
    this._fsQuad.dispose();
  }
}
export {
  ComposerPassList,
  EnvironmentMapCache,
  SceneTransition,
  FadeTransition,
  InstantTransition,
  SceneRenderPass,
  SceneBlendPass,
};
