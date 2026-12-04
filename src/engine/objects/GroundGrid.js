import { withSceneLifecycle } from './lifecycle.js';
import { Mesh, PlaneGeometry } from 'three';
import { GridMaterial } from '../materials/GridMaterial.js';
import { mergeDeep } from 'immutable';
class GroundGrid extends withSceneLifecycle(Mesh) {
  constructor(e = {}) {
    super(
      new PlaneGeometry(1, 1, 1, 1).rotateX(-Math.PI / 2),
      new GridMaterial(),
    );
    this.options = mergeDeep(
      {
        name: 'GridPlane',
      },
      e,
    );
  }
  update() {}
  load() {}
}
export { GroundGrid };
