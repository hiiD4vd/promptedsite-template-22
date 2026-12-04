import { withSceneLifecycle } from './lifecycle.js';
import {
  Mesh,
  BufferGeometry,
  Texture,
  Color,
  LineSegments,
  InstancedInterleavedBuffer,
  InterleavedBufferAttribute,
  EdgesGeometry,
} from 'three';
import { PaperMaterial } from '../materials/PaperMaterial.js';
import { mergeDeep } from 'immutable';
import { measureObjectSize } from './geometry.js';
import { SceneLine } from './SceneLine.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { OutlineMaterial } from '../materials/OutlineMaterial.js';
import * as theatre from '@theatre/core';
import { sceneStore } from '../state.js';
class SceneMesh extends withSceneLifecycle(Mesh) {
  constructor(
    e = {
      ref: null,
      scene: null,
      materialOpts: null,
      objectKey: '',
    },
  ) {
    super(
      e.ref?.geometry || new BufferGeometry(),
      new PaperMaterial(e.materialOpts || {}),
    );
    e = mergeDeep(
      {
        objectKey: null,
      },
      e,
    );
    this.options = mergeDeep(this.options, e);
    this.options.name = this.options.objectKey;
    this.name = this.options.name;
  }
  build() {
    if (this.options.ref) {
      const ref = this.options.ref;
      this.material.uniforms = mergeDeep(this.material.uniforms, {
        tVoronoi: {
          value: this.options.scene.assets.textures.voronoi || new Texture(),
        },
        uSize: {
          value: measureObjectSize(ref),
        },
        tNoise: {
          value: this.options.scene.assets.textures.voronoi || new Texture(),
        },
        ...this.options.scene.globalUniforms.sun,
      });
      this.material.defines = mergeDeep(this.material.defines, {
        DYNAMIC_SHADOWS: this.options.scene.sun?.castShadow,
        USE_DIFFUSE_LIGHTING: !(
          this.name.includes('cloud') ||
          this.name.includes('Skyline') ||
          this.name.includes('Fill')
        ),
        IS_CLOUDS: this.name.includes('cloud'),
      });
      this.name.includes('cloud')
        ? Object.assign(this.material.uniforms, {
            uCloudsSpeed: {
              value: 1,
              gui: {
                min: 0,
                max: 3,
                step: 0.001,
              },
            },
          })
        : this.name === 'book_swatch' &&
          ((this.material.uniforms.uColorMix = {
            value: 0,
            gui: {
              min: 0,
              max: 1,
              step: 0.01,
            },
          }),
          (this.material.uniforms.uSwatchColor = {
            value: new Color(16777215),
          }),
          (this.material.defines.IS_SWATCH = true));
      this.position.copy(ref.position);
      this.scale.copy(ref.scale);
      this.rotation.copy(ref.rotation);
      this.morphTargetDictionary = ref.morphTargetDictionary;
      this.morphTargetInfluences = ref.morphTargetInfluences;
      this.geometry.morphAttributes = ref.geometry.morphAttributes;
      this.geometry.computeBoundingBox();
      this.geometry.computeBoundingSphere();
      this.castShadow = true;
      this.receiveShadow = true;
      for (const t of ref.children)
        if (t instanceof LineSegments) {
          if (this.morphTargetDictionary) {
            this.lineEdges = new SceneLine({
              ref: t,
              objectKey: t.name,
              materialOpts: {
                color: 0,
              },
              scene: this.options.scene,
            });
            this.lineEdges.build();
          } else {
            const i = new LineSegmentsGeometry(),
              o = t.geometry.toNonIndexed();
            if (
              (i.setPositions(o.attributes.position.array),
              this.name.includes('cloud'))
            ) {
              const _speed = o.attributes._speed,
                n = new Float32Array(_speed.count);
              for (
                let r = 0, c = 0, count = _speed.count;
                r < count;
                r++, c += 2
              ) {
                n[c] = _speed.getX(c);
                n[c + 1] = _speed.getX(c + 1);
              }
              const u = new InstancedInterleavedBuffer(n, 2, 1);
              i.setAttribute(
                'instanceSpeedStart',
                new InterleavedBufferAttribute(u, 1, 0),
              );
              i.setAttribute(
                'instanceSpeedEnd',
                new InterleavedBufferAttribute(u, 1, 1),
              );
              const _posx = o.attributes._posx,
                f = new Float32Array(_posx.count);
              for (
                let r = 0, c = 0, count = _posx.count;
                r < count;
                r++, c += 2
              ) {
                f[c] = _posx.getX(c);
                f[c + 1] = _posx.getX(c + 1);
              }
              const p = new InstancedInterleavedBuffer(f, 2, 1);
              i.setAttribute(
                'instanceCenterPosStart',
                new InterleavedBufferAttribute(p, 1, 0),
              );
              i.setAttribute(
                'instanceCenterPosEnd',
                new InterleavedBufferAttribute(p, 1, 1),
              );
            }
            this.lineEdges = new LineSegments2(
              i,
              new OutlineMaterial({
                defines: {
                  IS_CLOUDS: this.material.defines.IS_CLOUDS,
                },
              }),
            );
          }
          this.lineEdges.renderOrder = 1;
          this.add(this.lineEdges);
        }
      if (ref.children.length === 0 && !this.morphTargetDictionary) {
        const t = new EdgesGeometry(this.geometry, 35),
          i = new LineSegmentsGeometry().setPositions(
            t.attributes.position.array,
          );
        this.lineEdges = new LineSegments2(i, new OutlineMaterial());
        this.lineEdges.renderOrder = 1;
        this.lineEdges.name = `${this.name}_edges`;
        this.add(this.lineEdges);
      }
    }
  }
  addGui(e = {}) {
    const t = [
        'uSize',
        'ltc_1',
        'ltc_2',
        'uRandomColor',
        'uReceiveShadow',
        'uDiffuseThreshold',
        'uDiffuseSmoothness',
      ],
      i = {};
    if (this.lineEdges) {
      Object.assign(i, {
        lineEdges: theatre.types.boolean(this.lineEdges.visible, {
          label: 'Show Edges',
        }),
      });
    }
    if (this.morphTargetDictionary) {
      Object.assign(i, {
        blendShapes: {
          ...Object.fromEntries(
            Object.keys(this.morphTargetDictionary).map((item) => [
              item,
              theatre.types.number(
                this.morphTargetInfluences[this.morphTargetDictionary[item]],
                {
                  range: [0, 1],
                  nudgeMultiplier: 0.01,
                },
              ),
            ]),
          ),
        },
      });
    }
    Object.assign(i, {
      receiveShadowSun: theatre.types.compound(
        {
          x: theatre.types.number(
            this.material.uniforms.uReceiveShadow.value[0],
            {
              nudgeMultiplier: 1,
              range: [0, 1],
            },
          ),
          y: theatre.types.number(
            this.material.uniforms.uReceiveShadow.value[1],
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
    const o = mergeDeep(
      {
        exclude: t,
        additionalConfig: i,
      },
      e,
    );
    sceneStore.theatre.helper
      .autoAddObject(this, this.options.scene.prettyName, o)
      .onValuesChange((values) => {
        if (this.morphTargetDictionary) {
          Object.keys(this.morphTargetDictionary).forEach((item) => {
            const d = this.morphTargetDictionary[item];
            this.morphTargetInfluences[d] = values.blendShapes[item];
            this.lineEdges?.updateMorphTargetValues(
              item,
              values.blendShapes[item],
            );
          });
        }
        if (this.lineEdges) {
          this.lineEdges.visible = values.lineEdges;
          if (
            this.lineEdges.material instanceof OutlineMaterial &&
            this.name.includes('cloud')
          ) {
            this.lineEdges.material.uniforms.uCloudsSpeed.value =
              this.material.uniforms.uCloudsSpeed.value;
          }
        }
        this.material.uniforms.uReceiveShadow.value[0] =
          values.receiveShadowSun.x;
        this.material.uniforms.uReceiveShadow.value[1] =
          values.receiveShadowSun.y;
        this.castShadow = values.castShadow;
        this.receiveShadow = values.receiveShadow;
      });
  }
}
export { SceneMesh };
