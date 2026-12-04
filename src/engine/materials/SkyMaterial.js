import { SceneShaderMaterial } from './SceneShaderMaterial.js';
import { mergeDeep } from 'immutable';
import skyVertexShader from '../shaders/sky-vertex-shader.glsl?raw';
import skyFragmentShader from '../shaders/sky-fragment-shader.glsl?raw';
import { Color, Vector2, BackSide } from 'three';
class SkyMaterial extends SceneShaderMaterial {
  constructor(e = {}) {
    e = mergeDeep(
      {
        vertexShader: skyVertexShader,
        fragmentShader: skyFragmentShader,
        uniforms: {
          uColorGradient: {
            value: true,
          },
          uColor1: {
            value: new Color('#bdd0dc'),
          },
          uColor2: {
            value: new Color('#1C354d'),
          },
          uGradientRamp: {
            value: new Vector2(0.4, 0.6),
            gui: {
              min: -1,
              max: 1,
              step: 0.001,
              label: 'Gradient ramp',
            },
          },
          uNoiseScale: {
            value: new Vector2(100, 100),
            gui: {
              min: 0.01,
              step: 0.01,
            },
          },
          uNoiseStrength: {
            value: 0.25,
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
        defines: {},
        side: BackSide,
      },
      e,
    );
    super(e);
  }
}
export { SkyMaterial };
