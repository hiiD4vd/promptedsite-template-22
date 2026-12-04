import { SceneMesh } from './SceneMesh.js';
import { AnimationMixer, InterpolateLinear } from 'three';
import * as theatre from '@theatre/core';
import { mergeDeep } from 'immutable';
import { sceneStore } from '../state.js';
class AnimatedMesh extends SceneMesh {
  constructor(
    e = {
      ref: null,
      scene: null,
      animations: null,
      materialOpts: null,
      objectKey: '',
    },
  ) {
    super(e);
    this.animationClips = [];
  }
  build() {
    if ((super.build(), this.options.ref)) {
      const e = this.options.animations?.filter((t) =>
        t.name
          .toLowerCase()
          .startsWith(`${this.options.name.toLowerCase()}_action`),
      );
      if (e.length > 0) {
        this.animationMixer = new AnimationMixer(this);
        e.forEach((item) => {
          const i = this.animationMixer.clipAction(item.clone());
          i.timeScale = this.options.timeScale;
          i.time = 0;
          i.clampWhenFinished = true;
          i.loop = this.options.loop || InterpolateLinear;
          i.play();
          i.paused = true;
          i.setEffectiveWeight(0);
          this.animationClips.push(i);
        });
        this.animationClips[0].setEffectiveWeight(1);
      }
    }
  }
  update() {
    this.animationMixer?.update(this.Webgl.clockDelta);
  }
  addGui(e = {}) {
    const t = [],
      i = {};
    if (this.animationClips.length > 0) {
      const n = {};
      this.animationClips.forEach((item, index) => {
        Object.assign(i, {
          [`animation_${index}`]: theatre.types.number(
            item.time / item.getClip().duration,
            {
              range: [0, 1],
              nudgeMultiplier: 0.01,
            },
          ),
        });
        n[index] = item.getClip().name;
      });
      Object.assign(i, {
        activeAnimation: theatre.types.stringLiteral(
          0,
          {
            ...n,
          },
          {
            as: 'menu',
          },
        ),
      });
      t.push('position', 'rotation', 'scale');
    }
    const o = mergeDeep(
      {
        exclude: t,
        additionalConfig: i,
      },
      e,
    );
    super.addGui(o);
    sceneStore.theatre.objects[this.options.scene.prettyName][
      this.name
    ].onValuesChange((values) => {
      this.animationClips.forEach((item, index) => {
        item.time = values[`animation_${index}`] * item.getClip().duration;
      });
      if (values.activeAnimation !== undefined) {
        this.animationClips.forEach((item, index) => {
          item.setEffectiveWeight(index == values.activeAnimation ? 1 : 0);
        });
      }
    });
  }
}
export { AnimatedMesh };
