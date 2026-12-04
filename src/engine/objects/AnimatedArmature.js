import { withSceneLifecycle } from './lifecycle.js';
import {
  Group,
  InterpolateLinear,
  Texture,
  AnimationMixer,
  Vector3,
  Sphere,
  MathUtils,
} from 'three';
import { mergeDeep } from 'immutable';
import { PaperMaterial } from '../materials/PaperMaterial.js';
import { measureObjectSize } from './geometry.js';
import { SkinnedOutline } from './SkinnedOutline.js';
import { AnimatedEdgesGeometry } from './AnimatedEdgesGeometry.js';
import * as theatre from '@theatre/core';
import { sceneStore } from '../state.js';
class AnimatedArmature extends withSceneLifecycle(Group) {
  constructor(
    e = {
      armature: null,
      animations: null,
      scene: null,
    },
  ) {
    super();
    e = mergeDeep(
      {
        timeScale: 1,
        clone: true,
        loop: InterpolateLinear,
        clamp: true,
      },
      e,
    );
    this.options = mergeDeep(this.options, e);
    this.options.name = this.options.armature.name.replace('_armature', '');
    this.name = this.options.name;
    this.material = new PaperMaterial(e.materialOpts || {});
    this.animationClips = [];
  }
  build() {
    this.add(this.options.armature);
    this.skinnedMesh = this.getObjectByProperty('type', 'SkinnedMesh');
    this.computeBounding();
    this.skinnedMesh.material = this.material;
    this.material.uniforms = mergeDeep(this.material.uniforms, {
      tVoronoi: {
        value: this.options.scene.assets.textures.voronoi || new Texture(),
      },
      uSize: {
        value: measureObjectSize(this.skinnedMesh),
      },
      tNoise: {
        value: this.options.scene.assets.textures.voronoi || new Texture(),
      },
      ...this.options.scene.globalUniforms.sun,
    });
    if (this.name === 'paper_roll') {
      Object.assign(this.material.uniforms, {
        tTexture: {
          value: this.options.scene.assets.textures.paper_roll,
        },
        uWipeProgress: {
          value: 0,
          gui: {
            min: 0,
            max: 1,
            step: 0.001,
          },
        },
      });
    }
    this.material.defines = mergeDeep(this.material.defines, {
      DYNAMIC_SHADOWS: this.options.scene.sun.castShadow,
      USE_TEXTURE_MAP: this.name == 'paper_roll',
    });
    this.skinnedMesh.castShadow = true;
    this.skinnedMesh.receiveShadow = true;
    const e = this.options.animations.filter((item) =>
      item.name.toLowerCase().includes(this.options.name.toLowerCase()),
    );
    this.animationMixer = new AnimationMixer(this.children[0]);
    e.forEach((item) => {
      const o = this.animationMixer.clipAction(item.clone());
      o.timeScale = this.options.timeScale;
      o.time = 0;
      o.clampWhenFinished = true;
      o.loop = this.options.loop || InterpolateLinear;
      o.play();
      o.paused = true;
      o.setEffectiveWeight(0);
      this.animationClips.push(o);
    });
    this.animationClips[0].setEffectiveWeight(1);
    const t = this.getObjectByProperty('type', 'LineSegments');
    if (t) {
      this.lineEdges = new SkinnedOutline({
        ref: t,
        skeleton: this.skinnedMesh.skeleton,
        objectKey: t.name,
        materialOpts: {
          color: 0,
        },
        scene: this.options.scene,
        excludes: ['visible'],
      });
      this.lineEdges.build();
      this.lineEdges.position.copy(t.position);
      this.lineEdges.scale.copy(t.scale);
      this.lineEdges.rotation.copy(t.rotation);
      this.lineEdges.renderOrder = 1;
      t.parent.add(this.lineEdges);
      t.parent.remove(t);
    } else {
      const i = new AnimatedEdgesGeometry(this.skinnedMesh.geometry, 60);
      this.lineEdges = new SkinnedOutline({
        ref: {
          geometry: i,
        },
        skeleton: this.skinnedMesh.skeleton,
        objectKey: `${this.skinnedMesh.name}_edges`,
        materialOpts: {
          color: 0,
        },
        scene: this.options.scene,
        excludes: ['visible'],
      });
      this.lineEdges.build();
      this.lineEdges.position.copy(this.skinnedMesh.position);
      this.lineEdges.scale.copy(this.skinnedMesh.scale);
      this.lineEdges.rotation.copy(this.skinnedMesh.rotation);
      this.lineEdges.renderOrder = 1;
      this.skinnedMesh.parent.add(this.lineEdges);
    }
  }
  computeBounding() {
    this.skinnedMesh.geometry.computeBoundingBox();
    this.skinnedMesh.geometry.boundingBox.expandByVector(new Vector3(5, 5, 5));
    this.skinnedMesh.geometry.boundingSphere = new Sphere();
    this.skinnedMesh.geometry.boundingBox.getBoundingSphere(
      this.skinnedMesh.geometry.boundingSphere,
    );
    this.skinnedMesh.geometry.boundingSphere.radius *= 1.15;
    this.boundingBox = this.skinnedMesh.geometry.boundingBox;
    this.boundingSphere = this.skinnedMesh.geometry.boundingSphere;
  }
  update() {
    this.animationMixer.update(this.Webgl.clockDelta);
  }
  addGui() {
    const e = {},
      t = {};
    if (this.animationClips.length > 0) {
      this.animationClips.forEach((item, index) => {
        Object.assign(e, {
          [`animation_${index}`]: theatre.types.number(
            item.time / item.getClip().duration || 0,
            {
              range: [0, 1],
              nudgeMultiplier: 0.01,
            },
          ),
        });
        t[index] = item.getClip().name;
      });
    }
    Object.assign(e, {
      activeAnimation: theatre.types.stringLiteral(
        0,
        {
          ...t,
        },
        {
          as: 'menu',
        },
      ),
      receiveShadowSun: theatre.types.compound(
        {
          x: theatre.types.number(
            this.skinnedMesh.material.uniforms.uReceiveShadow.value[0],
            {
              nudgeMultiplier: 1,
              range: [0, 1],
            },
          ),
          y: theatre.types.number(
            this.skinnedMesh.material.uniforms.uReceiveShadow.value[1],
            {
              nudgeMultiplier: 1,
              range: [0, 1],
            },
          ),
        },
        {
          label: 'shadow per sun',
        },
      ),
      castShadow: theatre.types.boolean(this.castShadow),
      receiveShadow: theatre.types.boolean(this.receiveShadow),
    });
    sceneStore.theatre.helper
      .autoAddObject(this.skinnedMesh, this.options.scene.prettyName, {
        exclude: [
          'ltc_1',
          'ltc_2',
          'uReceiveShadow',
          'uWipeProgress',
          'uDiffuseThreshold',
          'uDiffuseSmoothness',
        ],
        additionalConfig: e,
      })
      .onValuesChange((values) => {
        this.animationClips.forEach((item, index) => {
          item.time = item.getClip().duration * values[`animation_${index}`];
        });
        if (this.name === 'paper_roll') {
          this.skinnedMesh.material.uniforms.uWipeProgress.value =
            1 - (0.48 + MathUtils.smoothstep(values.animation_0, 0.65, 0.67));
        }
        if (values.activeAnimation !== undefined) {
          this.animationClips.forEach((item, index) => {
            item.setEffectiveWeight(index == values.activeAnimation ? 1 : 0);
          });
        }
        this.skinnedMesh.material.uniforms.uReceiveShadow.value[0] =
          values.receiveShadowSun.x;
        this.skinnedMesh.material.uniforms.uReceiveShadow.value[1] =
          values.receiveShadowSun.y;
        this.skinnedMesh.castShadow = values.castShadow;
        this.skinnedMesh.receiveShadow = values.receiveShadow;
        this.lineEdges.visible = values.visible;
      });
  }
}
export { AnimatedArmature };
