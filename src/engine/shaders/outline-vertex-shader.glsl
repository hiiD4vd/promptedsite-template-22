#include <common>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <color_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
uniform float linewidth;uniform vec2 uResolution;
#ifdef POSITION_SIM
uniform sampler2D tPosition;uniform float uIndex;
#endif
#ifdef AMBIENT_MOVEMENT
uniform float uFloatSpeed;uniform float uFloatIntensity;uniform float uFloatFrequency;uniform float uRandom;
#endif
#ifdef IS_CLOUDS
attribute float instanceSpeedStart;attribute float instanceSpeedEnd;attribute float instanceCenterPosStart;attribute float instanceCenterPosEnd;uniform float uCloudsSpeed;
#endif
uniform float uTime;attribute vec3 instanceStart;attribute vec3 instanceEnd;attribute vec3 instanceColorStart;attribute vec3 instanceColorEnd;varying vec3 vWorldPosition;
#ifdef WORLD_UNITS
varying vec4 worldPos;varying vec3 worldStart;varying vec3 worldEnd;
#endif
varying vec2 vUv;uniform float dashScale;attribute float instanceDistanceStart;attribute float instanceDistanceEnd;varying float vLineDistance;void trimSegment(const in vec4 start,inout vec4 end){float a=projectionMatrix[2][2];float b=projectionMatrix[3][2];float nearEstimate=-0.5*b/a;float alpha=(nearEstimate-start.z)/(end.z - start.z);end.xyz=mix(start.xyz,end.xyz,alpha);}void main(){
#ifdef USE_COLOR
vColor.xyz=(position.y<0.5)? instanceColorStart : instanceColorEnd;
#endif
vLineDistance=(position.y<0.5)? dashScale*instanceDistanceStart : dashScale*instanceDistanceEnd;vUv=uv;float aspect=uResolution.x/uResolution.y;vec3 worldStart=instanceStart;vec3 worldEnd=instanceEnd;
#ifdef IS_CLOUDS
vec2 xBounds=vec2(-35.0,-13.0);float range=xBounds.y-xBounds.x;worldStart.x+=mod(instanceCenterPosStart+clamp(instanceSpeedStart,0.3,0.8)*uTime*uCloudsSpeed,range)+xBounds.x-instanceCenterPosStart;worldEnd.x+=mod(instanceCenterPosEnd+clamp(instanceSpeedEnd,0.3,0.8)*uTime*uCloudsSpeed,range)+xBounds.x-instanceCenterPosEnd;
#endif
#ifdef AMBIENT_MOVEMENT
worldStart.y+=sin(uFloatSpeed*uFloatFrequency+uTime*uFloatSpeed+uRandom*PI*2.0)*uFloatIntensity;worldEnd.y+=sin(uFloatSpeed*uFloatFrequency+uTime*uFloatSpeed+uRandom*PI*2.0)*uFloatIntensity;
#endif
vec4 start=modelMatrix*vec4(worldStart,1.0);vec4 end=modelMatrix*vec4(worldEnd,1.0);
#ifdef POSITION_SIM
vec4 simPosition=texture2D(tPosition,vec2(uIndex/4.0,0.0));start.xyz+=simPosition.xyz;end.xyz+=simPosition.xyz;
#endif
start=viewMatrix*start;end=viewMatrix*end;
#ifdef WORLD_UNITS
worldStart=start.xyz;worldEnd=end.xyz;
#else
vUv=uv;
#endif
vUv=uv;bool perspective=(projectionMatrix[2][3]==-1.0);if(perspective){if(start.z<0.0&&end.z>=0.0){trimSegment(start,end);}else if(end.z<0.0&&start.z>=0.0){trimSegment(end,start);}}vec4 clipStart=projectionMatrix*start;vec4 clipEnd=projectionMatrix*end;vec3 ndcStart=clipStart.xyz/clipStart.w;vec3 ndcEnd=clipEnd.xyz/clipEnd.w;vec2 dir=ndcEnd.xy-ndcStart.xy;dir.x*=aspect;dir=normalize(dir);
#ifdef WORLD_UNITS
vec3 worldDir=normalize(end.xyz-start.xyz);vec3 tmpFwd=normalize(mix(start.xyz,end.xyz,0.5));vec3 worldUp=normalize(cross(worldDir,tmpFwd));vec3 worldFwd=cross(worldDir,worldUp);worldPos=position.y<0.5 ? start: end;float hw=linewidth*0.5;worldPos.xyz+=position.x<0.0 ? hw*worldUp :-hw*worldUp;
#ifndef USE_DASH
worldPos.xyz+=position.y<0.5 ?-hw*worldDir : hw*worldDir;worldPos.xyz+=worldFwd*hw;if(position.y>1.0||position.y<0.0){worldPos.xyz-=worldFwd*2.0*hw;}
#endif
vec4 clip=projectionMatrix*worldPos;vec3 clipPose=(position.y<0.5)? ndcStart : ndcEnd;clip.z=clipPose.z*clip.w;
#else
vec2 offset=vec2(dir.y,-dir.x);dir.x/=aspect;offset.x/=aspect;if(position.x<0.0)offset*=-1.0;if(position.y<0.0){offset+=-dir;}else if(position.y>1.0){offset+=dir;}offset*=linewidth;offset/=uResolution.y;vec4 clip=(position.y<0.5)? clipStart : clipEnd;offset*=clip.w;clip.xy+=offset;
#endif
gl_Position=clip;vec3 worldPosition=(position.y<0.5)? instanceStart : instanceEnd;vWorldPosition=worldPosition;vec4 mvPosition=(position.y<0.5)? start : end;
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
}