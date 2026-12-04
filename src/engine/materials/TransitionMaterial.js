import { SceneShaderMaterial } from './SceneShaderMaterial.js';
import { mergeDeep } from 'immutable';
import transitionFragmentShader from '../shaders/transition-fragment-shader.glsl?raw';
import transitionVertexShader from '../shaders/transition-vertex-shader.glsl?raw';
import { MathUtils, DoubleSide } from 'three';
class TransitionMaterial extends SceneShaderMaterial {
  constructor(t = {}) {
    t = mergeDeep(
      {
        vertexShader: transitionFragmentShader,
        fragmentShader: transitionVertexShader,
        uniforms: {
          tScene: {
            value: null,
          },
          uRotation: {
            value: MathUtils.degToRad(10),
          },
          uProgress: {
            value: 0,
          },
        },
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
      },
      t,
    );
    super(t);
  }
}
export { TransitionMaterial };
