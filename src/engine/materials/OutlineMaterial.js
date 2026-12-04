import { SceneShaderMaterial } from './SceneShaderMaterial.js';
import { mergeDeep } from 'immutable';
import outlineVertexShader from '../shaders/outline-vertex-shader.glsl?raw';
import outlineFragmentShader from '../shaders/outline-fragment-shader.glsl?raw';
import { Texture, Color } from 'three';
class OutlineMaterial extends SceneShaderMaterial {
  constructor(e = {}) {
    e = mergeDeep(
      {
        vertexShader: outlineVertexShader,
        fragmentShader: outlineFragmentShader,
        uniforms: {
          tPosition: {
            value: new Texture(),
          },
          diffuse: {
            value: new Color(0),
          },
          opacity: {
            value: 1,
          },
          linewidth: {
            value: 0.15,
            gui: {
              min: 0,
              step: 0.01,
            },
          },
          dashOffset: {
            value: 0,
          },
          dashScale: {
            value: 1,
          },
          dashSize: {
            value: 1,
          },
          gapSize: {
            value: 1,
          },
          uFloatSpeed: {
            value: 1,
            gui: {
              min: 0,
              max: 10,
              step: 0.01,
            },
          },
          uFloatIntensity: {
            value: 0.25,
            gui: {
              min: 0,
              max: 1,
              step: 0.01,
            },
          },
          uFloatFrequency: {
            value: 1,
            gui: {
              min: 0,
              max: 10,
              step: 0.01,
            },
          },
          uCloudsSpeed: {
            value: 1,
            gui: {
              min: 0,
              max: 3,
              step: 0.001,
            },
          },
          uRandom: {
            value: Math.random(),
          },
        },
        defines: {
          WORLD_UNITS: false,
          AMBIENT_MOVEMENT: false,
          POSITION_SIM: false,
        },
        transparent: false,
      },
      e,
    );
    super(e);
  }
}
export { OutlineMaterial };
