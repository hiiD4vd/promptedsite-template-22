import { withSceneLifecycle } from './lifecycle.js';
import {
  Mesh,
  BufferGeometry,
  MeshBasicMaterial,
  LineSegments,
  EdgesGeometry,
} from 'three';
import { mergeDeep } from 'immutable';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { OutlineMaterial } from '../materials/OutlineMaterial.js';
import * as theatre from '@theatre/core';
import { sceneStore } from '../state.js';
class FooterMesh extends withSceneLifecycle(Mesh) {
  constructor(
    e = {
      ref: null,
      scene: null,
      materialOpts: null,
    },
  ) {
    super(
      e.ref?.geometry || new BufferGeometry(),
      new MeshBasicMaterial({
        color: 16711680,
      }),
    );
    e = mergeDeep(
      {
        objectKey: null,
      },
      e,
    );
    this.options = mergeDeep(this.options, e);
    this.options.name = 'GPU';
    this.name = this.options.name;
  }
  build() {
    if (this.options.ref) {
      const ref = this.options.ref;
      this.position.copy(ref.position);
      this.scale.copy(ref.scale);
      this.rotation.copy(ref.rotation);
      this.geometry.computeBoundingBox();
      this.geometry.computeBoundingSphere();
      for (const t of ref.children) {
        if (!(t instanceof LineSegments)) continue;
        const i = new LineSegmentsGeometry();
        i.setPositions(t.geometry.toNonIndexed().attributes.position.array);
        this.lineEdges = new LineSegments2(i, new OutlineMaterial());
        this.lineEdges.renderOrder = 1;
        this.add(this.lineEdges);
      }
      if (ref.children.length === 0) {
        const t = new EdgesGeometry(this.geometry, 20),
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
    const t = ['uSize', 'ltc_1', 'ltc_2', 'uRandomColor'],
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
      .autoAddObject(this, this.options.scene.prettyName, o)
      .onValuesChange((values) => {
        if (this.lineEdges) {
          this.lineEdges.visible = values.lineEdges;
        }
      });
  }
}
export { FooterMesh };
