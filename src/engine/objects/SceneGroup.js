import { withSceneLifecycle } from './lifecycle.js';
import { Group } from 'three';
import { mergeDeep } from 'immutable';
import { sceneStore } from '../state.js';
class SceneGroup extends withSceneLifecycle(Group) {
  constructor(
    e = {
      ref: null,
      scene: null,
    },
  ) {
    super();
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
      this.position.copy(ref.position);
      this.scale.copy(ref.scale);
      this.rotation.copy(ref.rotation);
      this.matrixWorld.copy(ref.matrixWorld);
      this.updateMatrixWorld();
      this.castShadow = true;
      this.receiveShadow = true;
    }
  }
  addGui() {
    sceneStore.theatre.helper.autoAddObject(
      this,
      this.options.scene.prettyName,
      {
        exclude: ['ltc_1', 'ltc_2'],
      },
    );
  }
}
export { SceneGroup };
