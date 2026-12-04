import { withSceneLifecycle } from './lifecycle.js';
import { LineSegments, LineBasicMaterial } from 'three';
import { mergeDeep } from 'immutable';
import * as theatre from '@theatre/core';
import { sceneStore } from '../state.js';
class SceneLine extends withSceneLifecycle(LineSegments) {
  constructor(
    e = {
      ref: null,
      scene: null,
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
      this.morphTargetDictionary = ref.morphTargetDictionary;
      this.morphTargetInfluences = ref.morphTargetInfluences
        ? [...ref.morphTargetInfluences]
        : [];
      this.geometry.morphAttributes.position =
        ref.geometry.morphAttributes.position;
      this.geometry.computeBoundingBox();
      this.geometry.computeBoundingSphere();
    }
  }
  updateMorphTargetValues(e, t) {
    if (this.morphTargetDictionary && this.morphTargetInfluences) {
      const i = this.morphTargetDictionary[e];
      if (i !== undefined) {
        this.morphTargetInfluences[i] = t;
      }
    }
  }
  addGui() {
    let e = {};
    if (this.morphTargetDictionary) {
      e = {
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
      };
    }
    sceneStore.theatre.helper
      .autoAddObject(this, this.options.scene.prettyName, {
        exclude: ['uSize', 'ltc_1', 'ltc_2', 'uRandomColor'],
        additionalConfig: e,
      })
      .onValuesChange((values) => {
        if (this.morphTargetDictionary) {
          Object.keys(this.morphTargetDictionary).forEach((item) => {
            const s = this.morphTargetDictionary[item];
            this.morphTargetInfluences[s] = values.blendShapes[item];
          });
        }
      });
  }
}
export { SceneLine };
