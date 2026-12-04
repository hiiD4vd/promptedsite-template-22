import { SceneShaderMaterial } from './SceneShaderMaterial.js';
import { mergeDeep } from 'immutable';
import gridVertexShader from '../shaders/grid-vertex-shader.glsl?raw';
import gridFragmentShader from '../shaders/grid-fragment-shader.glsl?raw';
import { Color } from 'three';
class GridMaterial extends SceneShaderMaterial {
  constructor(e = {}) {
    e = mergeDeep(
      {
        vertexShader: gridVertexShader,
        fragmentShader: gridFragmentShader,
        uniforms: {
          uLineColor: {
            value: new Color(16777215),
          },
          uOpacity: {
            value: 1,
            gui: {
              min: 0,
              max: 1,
              step: 0.01,
            },
          },
          uScaleX: {
            value: 20,
            gui: {
              min: 0.1,
              max: 200,
              step: 0.1,
            },
          },
          uScaleY: {
            value: 20,
            gui: {
              min: 0.1,
              max: 200,
              step: 0.1,
            },
          },
          uFadeSize: {
            value: 0.1,
            gui: {
              min: 0,
              max: 1,
              step: 0.01,
            },
          },
          uFadeSmoothness: {
            value: 0.1,
            gui: {
              min: 0,
              max: 1,
              step: 0.01,
            },
          },
        },
        transparent: true,
      },
      e,
    );
    super(e);
  }
}
export { GridMaterial };
