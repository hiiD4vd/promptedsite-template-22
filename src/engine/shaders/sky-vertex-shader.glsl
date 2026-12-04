#include <default_pars>
#include <normals_tangents_vert_pars>
#include <world_position_transform_vert_pars>
varying vec2 vUv;varying vec3 vPosition;varying vec3 vWorldNormal;varying vec4 vScreenSpacePosition;void main(){vUv=uv;vPosition=position;vec4 transformedPosition=vec4(position,1.0);
#include <normals_tangents_vert>
#include <instance_offset_vert>
#include <world_position_transform_vert>
/***Do any world transformations here**e.g. worldPosition.y=worldPosition.y+sin(uTime*2.)*5.;*/
#include <mv_position_transform_vert>
#include <varyings_vert>
vWorldNormal=normalize((modelMatrix*vec4(objectNormal,0.0)).xyz);gl_Position=projectionMatrix*mvPosition;vScreenSpacePosition=gl_Position;}