#include <default_pars>
#include <packing>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
attribute vec2 uv1;varying vec2 vUv;varying vec2 vColorMapUv;varying vec3 vNormal;varying vec3 vWorldPosition;varying vec3 vViewPosition;
#ifdef DYNAMIC_SHADOWS
#include <shadowmap_pars_vertex>
#endif
#ifdef IS_CLOUDS
attribute vec3 _pos;attribute float _speed;uniform float uCloudsSpeed;
#endif
#ifdef IS_SWATCH
attribute vec3 _select;varying float vSwatchSelect;
#endif
uniform float uTime;void main(){vUv=uv;vColorMapUv=uv1;
#ifdef IS_SWATCH
vSwatchSelect=_select.x;
#endif
#include <morphinstance_vertex>
vec4 transformedPosition=vec4(position,1.0);
#ifdef IS_CLOUDS
vec2 xBounds=vec2(-35.0,-13.0);float range=xBounds.y-xBounds.x;transformedPosition.x+=mod(_pos.x+clamp(_speed,0.3,0.8)*uTime*uCloudsSpeed,range)+xBounds.x-_pos.x;
#endif
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <normal_vertex>
#ifdef USE_MORPHTARGETS
transformedPosition.xyz*=morphTargetBaseInfluence;for(int i=0;i<MORPHTARGETS_COUNT;i++){if(morphTargetInfluences[i]!=0.0)transformedPosition.xyz+=getMorph(gl_VertexID,i,0).xyz*morphTargetInfluences[i];}
#endif
#ifdef USE_SKINNING
vec4 skinVertex=bindMatrix*vec4(transformedPosition.xyz,1.0);vec4 skinned=vec4(0.0);skinned+=boneMatX*skinVertex*skinWeight.x;skinned+=boneMatY*skinVertex*skinWeight.y;skinned+=boneMatZ*skinVertex*skinWeight.z;skinned+=boneMatW*skinVertex*skinWeight.w;transformedPosition.xyz=(bindMatrixInverse*skinned).xyz;
#endif
vec4 worldPosition=modelMatrix*transformedPosition;vWorldPosition=worldPosition.xyz;vec4 mvPosition=viewMatrix*worldPosition;vViewPosition=-mvPosition.xyz;gl_Position=projectionMatrix*mvPosition;
#ifdef DYNAMIC_SHADOWS
#include <shadowmap_vertex>
#endif
}