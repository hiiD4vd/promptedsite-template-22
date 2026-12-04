import { ShaderChunk, UniformsLib, Color } from 'three';
import defaultParsChunk from './default-pars-chunk.glsl?raw';
import defaultFragParsChunk from './default-frag-pars-chunk.glsl?raw';
import normalsVertChunk from './normals-vert-chunk.glsl?raw';
import tonemappingFragChunk from './tonemapping-frag-chunk.glsl?raw';
import cubeUVreflectionFragChunk from './cube-u-vreflection-frag-chunk.glsl?raw';
import msdfVertParsChunk from './msdf-vert-pars-chunk.glsl?raw';
import msdfFragParsChunk from './msdf-frag-pars-chunk.glsl?raw';
import msdfBaseAnimVertParsChunk from './msdf-base-anim-vert-pars-chunk.glsl?raw';
import msdfBaseAnimVertChunk from './msdf-base-anim-vert-chunk.glsl?raw';
import msdfBaseAnimFragChunk from './msdf-base-anim-frag-chunk.glsl?raw';
import normalsTangentsVertChunk from './normals-tangents-vert-chunk.glsl?raw';
import instanceOffsetVertChunk from './instance-offset-vert-chunk.glsl?raw';
import dynamicFragParsChunk from './dynamic-frag-pars-chunk.glsl?raw';
import dynamicFragChunk from './dynamic-frag-chunk.glsl?raw';
import dynamicHighlightFragParsChunk from './dynamic-highlight-frag-pars-chunk.glsl?raw';
import dynamicHighlightFragChunk from './dynamic-highlight-frag-chunk.glsl?raw';
function stripShaderPragma(n) {
  return n.replace(/#define\sGLSLIFY\s./, '');
}
var msdfVertChunk =
  'vUv=uv;vPosition=aPosition;vOffset=aOffset;vSize=aSize;vIndex=aIndex;vWord=aWord;vLine=aLine;vLength=aLength;vPage=aPage;vec3 transformedPos=position;';
var msdfFragChunk =
  'vec3 bitmap=msdf();float range=pxRange();float sigDist=median(bitmap.r,bitmap.g,bitmap.b);float pxDist=range*(sigDist-0.5);float alpha=clamp(pxDist+0.5,0.0,1.0);float mask=clamp(alpha*uOpacity,0.,1.);gl_FragColor=vec4(uColor.xyz,alpha);';
var msdfBaseAnimFragParsChunk = 'varying float vDiff;';
var normalsTangentsVertParsChunk =
  'attribute vec4 tangent;varying vec3 vNormal;varying vec3 vTangent;varying vec3 vBitangent;';
var worldPositionTransformVertParsChunk =
  'varying vec3 vViewPosition;varying vec4 vWorldPosition;';
var worldPositionTransformVertChunk =
  'vec4 worldPosition=modelMatrix*transformedPosition;';
var mvPositionTransformVertChunk = 'vec4 mvPosition=viewMatrix*worldPosition;';
var varyingsVertChunk =
  'vViewPosition=-mvPosition.xyz;vWorldPosition=worldPosition;';
function registerShaderChunks() {
  ShaderChunk.default_pars = stripShaderPragma(defaultParsChunk);
  ShaderChunk.default_frag_pars = stripShaderPragma(defaultFragParsChunk);
  ShaderChunk.normalsVert = stripShaderPragma(normalsVertChunk);
  ShaderChunk.tonemapping_frag = stripShaderPragma(tonemappingFragChunk);
  ShaderChunk.cubeUVreflectionFrag = stripShaderPragma(
    cubeUVreflectionFragChunk,
  );
  ShaderChunk.msdf_vert_pars = stripShaderPragma(msdfVertParsChunk);
  ShaderChunk.msdf_vert = stripShaderPragma(msdfVertChunk);
  ShaderChunk.msdf_frag_pars = stripShaderPragma(msdfFragParsChunk);
  ShaderChunk.msdf_frag = stripShaderPragma(msdfFragChunk);
  ShaderChunk.msdf_base_anim_vert_pars = stripShaderPragma(
    msdfBaseAnimVertParsChunk,
  );
  ShaderChunk.msdf_base_anim_vert = stripShaderPragma(msdfBaseAnimVertChunk);
  ShaderChunk.msdf_base_anim_frag_pars = stripShaderPragma(
    msdfBaseAnimFragParsChunk,
  );
  ShaderChunk.msdf_base_anim_frag = stripShaderPragma(msdfBaseAnimFragChunk);
  ShaderChunk.normals_tangents_vert_pars = stripShaderPragma(
    normalsTangentsVertParsChunk,
  );
  ShaderChunk.normals_tangents_vert = stripShaderPragma(
    normalsTangentsVertChunk,
  );
  ShaderChunk.world_position_transform_vert_pars = stripShaderPragma(
    worldPositionTransformVertParsChunk,
  );
  ShaderChunk.world_position_transform_vert = stripShaderPragma(
    worldPositionTransformVertChunk,
  );
  ShaderChunk.instance_offset_vert = stripShaderPragma(instanceOffsetVertChunk);
  ShaderChunk.mv_position_transform_vert = stripShaderPragma(
    mvPositionTransformVertChunk,
  );
  ShaderChunk.varyings_vert = stripShaderPragma(varyingsVertChunk);
  ShaderChunk.dynamic_frag_pars = stripShaderPragma(dynamicFragParsChunk);
  ShaderChunk.dynamic_frag = stripShaderPragma(dynamicFragChunk);
  ShaderChunk.dynamic_highlight_frag_pars = stripShaderPragma(
    dynamicHighlightFragParsChunk,
  );
  ShaderChunk.dynamic_highlight_frag = stripShaderPragma(
    dynamicHighlightFragChunk,
  );
  return ShaderChunk;
}
function registerUniforms() {
  UniformsLib.msdf = {
    uOpacity: {
      value: 1,
    },
    uColor: {
      value: new Color('#FFFFFF'),
    },
    uFontBase: {
      value: 0,
    },
    uFontLineHeight: {
      value: 0,
    },
    uFontSize: {
      value: 0,
    },
    uLayoutDescender: {
      value: 0,
    },
    uLayoutAscender: {
      value: 0,
    },
  };
  UniformsLib.msdfBaseAnim = {
    uProgress: {
      value: 0,
    },
    uStagger: {
      value: 0,
    },
  };
  return UniformsLib;
}
export {
  stripShaderPragma,
  msdfVertChunk,
  msdfFragChunk,
  msdfBaseAnimFragParsChunk,
  normalsTangentsVertParsChunk,
  worldPositionTransformVertParsChunk,
  worldPositionTransformVertChunk,
  mvPositionTransformVertChunk,
  varyingsVertChunk,
  registerShaderChunks,
  registerUniforms,
};
