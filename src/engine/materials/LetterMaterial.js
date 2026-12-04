import { SceneShaderMaterial } from './SceneShaderMaterial.js';
import { mergeDeep } from 'immutable';
import letterVertexShader from '../shaders/letter-vertex-shader.glsl?raw';
import letterFragmentShader from '../shaders/letter-fragment-shader.glsl?raw';
import { Color, Vector2 } from 'three';
class LetterMaterial extends SceneShaderMaterial {
  constructor(e = {}) {
    e = mergeDeep(
      {
        vertexShader: letterVertexShader,
        fragmentShader: letterFragmentShader,
        uniforms: {
          uBaseColor: {
            value: new Color(251742390),
          },
          uBaseColor2: {
            value: new Color(12762032),
          },
          uBaseColor3: {
            value: new Color(12762032),
          },
          uNoiseScale: {
            value: new Vector2(100, 100),
            gui: {
              min: 0.01,
              step: 0.01,
            },
          },
          uNoiseIntensity: {
            value: 0.15,
            gui: {
              min: 0,
              max: 1,
              step: 0.01,
            },
          },
          uNoiseGradient: {
            value: false,
          },
          uNoiseGradientRamp: {
            value: new Vector2(0.4, 0.6),
            gui: {
              min: -1,
              max: 1,
              step: 0.001,
              label: 'Noise gradient ramp',
            },
          },
        },
      },
      e,
    );
    super(e);
  }
}
export { LetterMaterial };
