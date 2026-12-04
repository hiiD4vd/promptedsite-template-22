import { SceneShaderMaterial } from './SceneShaderMaterial.js';
import { mergeDeep } from 'immutable';
import paperVertexShader from '../shaders/paper-vertex-shader.glsl?raw';
import paperFragmentShader from '../shaders/paper-fragment-shader.glsl?raw';
import { Color, Vector2, DoubleSide, UniformsUtils, UniformsLib } from 'three';
class PaperMaterial extends SceneShaderMaterial {
  constructor(e = {}) {
    e = mergeDeep(
      {
        vertexShader: paperVertexShader,
        fragmentShader: paperFragmentShader,
        uniforms: {
          uBaseColor: {
            value: new Color(12762032),
          },
          uColorGradient: {
            value: false,
          },
          uSize: {
            value: new Vector2(1, 1),
          },
          uBaseColor2: {
            value: new Color(12762032),
          },
          uGradientRamp: {
            value: new Vector2(0.4, 0.6),
            gui: {
              min: -1,
              max: 1,
              step: 0.01,
              label: 'Gradient ramp',
            },
          },
          uShadowColor: {
            value: new Color(149686),
          },
          uSprayRamp: {
            value: new Vector2(0.5, 0.47),
            gui: {
              min: 0,
              max: 1,
              step: 0.01,
              label: 'Spray texture smoothstep ramp',
            },
          },
          uSprayScale: {
            value: 30,
            gui: {
              min: 0,
              step: 0.01,
            },
          },
          uShadowEdgeRamp: {
            value: new Vector2(0.04, 0.73),
            gui: {
              min: 0,
              max: 1,
              step: 0.01,
              label: 'Smoothstep values for the shadow edge',
            },
          },
          uShadowEdgeSmoothness: {
            value: 0.32,
            gui: {
              min: 0,
              max: 1,
              step: 0.01,
              label: 'shadow edge smoothness',
            },
          },
          uShadowContrast: {
            value: 1.6,
            gui: {
              min: 0,
              max: 10,
              step: 0.01,
            },
          },
          uShadowIntensity: {
            value: 1,
            gui: {
              min: 0,
              max: 1,
              step: 0.01,
            },
          },
          uDebugShadow: {
            value: false,
          },
          uNoiseScale: {
            value: new Vector2(100, 100),
            gui: {
              min: 0.01,
              step: 0.01,
            },
          },
          uNoiseIntensity: {
            value: 0.5,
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
          uReceiveShadow: {
            value: [1, 1],
          },
        },
        lights: true,
        side: DoubleSide,
        defines: {
          IS_CLOUDS: false,
          DYNAMIC_SHADOWS: false,
          USE_DIFFUSE_LIGHTING: true,
          USE_VIDEO_TEXTURE: false,
          IS_SWATCH: false,
          IS_SECOND_PAPER: false,
          USE_TEXTURE_MAP: false,
        },
      },
      e,
    );
    super(e);
    Object.assign(this.uniforms, UniformsUtils.clone(UniformsLib.lights));
  }
}
export { PaperMaterial };
