import { withSceneLifecycle } from './lifecycle.js';
import {
  Group,
  Texture,
  LineSegments,
  LineBasicMaterial,
  AnimationMixer,
  InterpolateDiscrete,
  EdgesGeometry,
} from 'three';
import { mergeDeep } from 'immutable';
import { PaperMaterial } from '../materials/PaperMaterial.js';
import { measureObjectSize } from './geometry.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { OutlineMaterial } from '../materials/OutlineMaterial.js';
import * as theatre from '@theatre/core';
import { sceneStore } from '../state.js';
class BuildingGroup extends withSceneLifecycle(Group) {
  constructor() {
    super();
    this.animationClips = [];
    this.options = mergeDeep(this.options, {
      name: 'building',
    });
  }
  build() {
    if (this.parent.assets.models.building) {
      for (
        let t = this.parent.assets.models.building.scene.children.length - 1;
        t >= 0;
        t--
      ) {
        const i = this.parent.assets.models.building.scene.children[t];
        i.isMesh
          ? ((i.material = new PaperMaterial()),
            (i.material.uniforms = mergeDeep(i.material.uniforms, {
              tVoronoi: {
                value: this.parent.assets.textures.voronoi || new Texture(),
              },
              uSize: {
                value: measureObjectSize(i),
              },
              tNoise: {
                value: this.parent.assets.textures.voronoi || new Texture(),
              },
              ...this.parent.globalUniforms.sun,
            })),
            (i.material.uniforms.uDiffuseSmoothness = {
              value: 0.5,
            }),
            (i.material.defines = mergeDeep(i.material.defines, {
              DYNAMIC_SHADOWS: this.parent.sun?.castShadow,
            })),
            i.name.toLowerCase().includes('facade') || (i.castShadow = true),
            (i.receiveShadow = true),
            !i.morphTargetDictionary &&
              !i.name.toLowerCase().includes('facade') &&
              i.add(this.addOutlines(i)),
            this.add(i))
          : i instanceof LineSegments &&
            ((i.renderOrder = 1),
            this.add(i),
            (i.material = new LineBasicMaterial({
              color: 0,
              transparent: true,
              opacity: 1,
            })));
      }
      const e = this.parent.assets.models.building.animations?.filter((t) =>
        t.name
          .toLowerCase()
          .startsWith(`${this.options.name.toLowerCase()}_animation`),
      );
      if (e.length > 0) {
        this.animationMixer = new AnimationMixer(this);
        e.forEach((item) => {
          const i = this.animationMixer.clipAction(item.clone());
          i.timeScale = 1;
          i.time = 0;
          i.clampWhenFinished = true;
          i.loop = InterpolateDiscrete;
          i.play();
          i.paused = true;
          i.setEffectiveWeight(0);
          this.animationClips.push(i);
        });
        this.animationClips[0].setEffectiveWeight(1);
      }
    }
  }
  addOutlines(e) {
    const t = new EdgesGeometry(e.geometry, 55),
      i = new LineSegmentsGeometry().setPositions(t.attributes.position.array),
      o = new LineSegments2(
        i,
        new OutlineMaterial({
          transparent: true,
          uniforms: {
            opacity: {
              value: 0.5,
            },
            linewidth: {
              value: 2,
              gui: {
                min: 0,
                step: 0.01,
              },
            },
          },
        }),
      );
    o.renderOrder = 1;
    o.name = `${this.name}_edges`;
    return o;
  }
  updateOutlines(e) {
    for (let t = 0; t < this.children.length; t++) {
      const i = this.children[t];
      if (!i.name.toLowerCase().includes('facade')) {
        i instanceof LineSegments
          ? i.material.color.copy(e.color)
          : i.children[0] instanceof LineSegments2 &&
            ((i.children[0].material.uniforms.linewidth.value = e.thickness),
            i.children[0].material.uniforms.diffuse.value.copy(e.color));
      }
    }
  }
  update() {
    this.animationMixer?.update(this.Webgl.clockDelta);
  }
  addGui(e = {}) {
    const t = ['uDiffuseThreshold', 'uDiffuseSmoothness'],
      i = {};
    if (this.animationClips.length > 0) {
      const n = {};
      this.animationClips.forEach((item, index) => {
        Object.assign(i, {
          [`animation_${index}`]: theatre.types.number(
            item.time / item.getClip().duration,
            {
              range: [0, 1],
              nudgeMultiplier: 1e-4,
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
    sceneStore.theatre.helper
      .autoAddObject(this, this.parent.prettyName, o)
      .onValuesChange((values) => {
        this.animationClips.forEach((item, index) => {
          item.time = values[`animation_${index}`] * item.getClip().duration;
        });
        if (values.activeAnimation !== undefined) {
          this.animationClips.forEach((item, index) => {
            item.setEffectiveWeight(index == values.activeAnimation ? 1 : 0);
          });
        }
      });
    for (const n of this.children) {
      if (n.isLineSegments) {
        n.name = `${this.name} / ${n.name}`;
        sceneStore.theatre.helper.autoAddObject(n, this.parent.prettyName, {
          exclude: ['position', 'rotation', 'scale'],
        });
        continue;
      }
      if (!n.isMesh) continue;
      const u = {
          visible: theatre.types.boolean(n.visible),
          receiveShadow: theatre.types.compound({
            x: theatre.types.number(
              n.material.uniforms.uReceiveShadow.value[0],
              {
                nudgeMultiplier: 1,
                range: [0, 1],
              },
            ),
            y: theatre.types.number(
              n.material.uniforms.uReceiveShadow.value[1],
              {
                nudgeMultiplier: 1,
                range: [0, 1],
              },
            ),
          }),
        },
        d = sceneStore.theatre.helper.autoAddUniforms(u, n.material.uniforms, [
          'uDiffuseThreshold',
          'uDiffuseSmoothness',
        ]);
      sceneStore.theatre.helper
        .addSheetObject(this.parent.prettyName, `${this.name} / ${n.name}`, u)
        .onValuesChange((values) => {
          n.visible = values.visible;
          n.material.uniforms.uReceiveShadow.value[0] = values.receiveShadow.x;
          n.material.uniforms.uReceiveShadow.value[1] = values.receiveShadow.y;
          for (let r = 0; r < d.length; r++) d[r](null, values);
        });
    }
  }
}
export { BuildingGroup };
