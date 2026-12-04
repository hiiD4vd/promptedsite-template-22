import { withSceneLifecycle } from './lifecycle.js';
import { SkinnedMesh, LineBasicMaterial } from 'three';
import { mergeDeep } from 'immutable';
import { sceneStore } from '../state.js';
class SkinnedOutline extends withSceneLifecycle(SkinnedMesh) {
  constructor(
    e = {
      ref: null,
      skeleton: null,
      scene: null,
      excludes: [],
    },
  ) {
    super(
      e.ref.geometry,
      new LineBasicMaterial(
        e.materialOpts || {
          color: 0,
        },
      ),
    );
    this.isLine = true;
    this.isLineSegments = true;
    this.isMesh = false;
    this.skeleton = e.skeleton;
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
    this.geometry.computeBoundingBox();
    this.geometry.computeBoundingSphere();
    this.addGui();
  }
  addGui() {
    const e = ['uSize', 'ltc_1', 'ltc_2', 'uRandomColor'];
    e.push(...this.options.excludes);
    sceneStore.theatre.helper.autoAddObject(
      this,
      this.options.scene.prettyName,
      {
        exclude: e,
      },
    );
  }
}
export { SkinnedOutline };
