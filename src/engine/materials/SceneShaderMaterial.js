import { ShaderMaterial } from 'three';
import { mergeDeep } from 'immutable';
import defaultVertexShader from '../shaders/default-vertex-shader.glsl?raw';
import defaultFragmentShader from '../shaders/default-fragment-shader.glsl?raw';
import { WebglEngine } from '../Renderer.js';
class SceneShaderMaterial extends ShaderMaterial {
  globalUniforms;
  constructor(t = {}) {
    const globalUniforms = t.globalUniforms;
    delete t.globalUniforms;
    t = mergeDeep(
      {
        vertexShader: defaultVertexShader,
        fragmentShader: defaultFragmentShader,
        uniforms: {
          ...WebglEngine.instance.globalUniforms,
        },
      },
      t,
    );
    super(t);
    this.name = this.constructor.name;
    this.globalUniforms = globalUniforms;
    this.uniforms = Object.assign(this.uniforms, this.globalUniforms);
  }
  clone() {
    const t = super.clone();
    t.uniforms = Object.assign(t.uniforms, this.globalUniforms);
    return t;
  }
  cloneWithUniforms(t) {
    const e = super.clone();
    e.uniforms = Object.assign(e.uniforms, this.globalUniforms);
    e.uniforms = Object.assign(e.uniforms, t);
    return e;
  }
}
export { SceneShaderMaterial };
