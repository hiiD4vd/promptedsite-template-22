import { withSceneLifecycle } from './lifecycle.js';
import { Mesh, BufferGeometry, Texture, EdgesGeometry } from 'three';
import { LetterMaterial } from '../materials/LetterMaterial.js';
import { mergeDeep } from 'immutable';
import { measureObjectSize } from './geometry.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { OutlineMaterial } from '../materials/OutlineMaterial.js';
import * as theatre from '@theatre/core';
import { sceneStore } from '../state.js';
class LetterBlock extends withSceneLifecycle(Mesh) {
  constructor(
    e = {
      ref: null,
      materialOpts: null,
      objectKey: '',
    },
  ) {
    super(
      e.ref?.geometry || new BufferGeometry(),
      new LetterMaterial(e.materialOpts || {}),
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
      if (
        ((this.material.uniforms = mergeDeep(this.material.uniforms, {
          tLightMap: {
            value: this.parent.assets.textures.lightMap || new Texture(),
          },
          uSize: {
            value: measureObjectSize(ref),
          },
          tNoise: {
            value: this.parent.assets.textures.voronoi || new Texture(),
          },
          uIndex: {
            value: Number(this.name.match(/\d+$/)?.[0] || '0'),
          },
        })),
        this.scale.copy(ref.scale),
        this.rotation.copy(ref.rotation),
        this.geometry.computeBoundingBox(),
        this.geometry.computeBoundingSphere(),
        ref.children.length === 0 && !this.morphTargetDictionary)
      ) {
        const t = new EdgesGeometry(this.geometry, 40),
          i = new LineSegmentsGeometry().setPositions(
            t.attributes.position.array,
          );
        this.lineEdges = new LineSegments2(
          i,
          new OutlineMaterial({
            uniforms: {
              uIndex: {
                value: this.material.uniforms.uIndex.value,
              },
            },
          }),
        );
        this.lineEdges.renderOrder = 1;
        this.lineEdges.name = `${this.name}_edges`;
        this.add(this.lineEdges);
      }
    }
  }
  update() {}
  addGui(e = {}) {
    const t = [
        'position',
        'rotation',
        'orientation',
        'scale',
        'uSize',
        'uRandomColor',
        'uMousePos',
      ],
      i = {};
    if (this.lineEdges) {
      Object.assign(i, {
        lineEdges: theatre.types.boolean(this.lineEdges.visible, {
          label: 'Show Edges',
        }),
      });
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
        if (this.lineEdges) {
          this.lineEdges.visible = values.lineEdges;
        }
      });
  }
}
export { LetterBlock };
