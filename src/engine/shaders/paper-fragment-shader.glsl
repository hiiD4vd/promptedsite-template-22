#include <packing>
#include <default_pars>
#include <default_frag_pars>
struct IncidentLight{vec3 color;vec3 direction;bool visible;};struct ReflectedLight{vec3 directDiffuse;vec3 directSpecular;vec3 indirectDiffuse;vec3 indirectSpecular;};vec3 BRDF_Lambert(const in vec3 diffuseColor){return RECIPROCAL_PI*diffuseColor;}
#include <lights_pars_begin>
#include <lights_lambert_pars_fragment>
varying vec2 vUv;varying vec2 vColorMapUv;varying vec3 vNormal;varying vec3 vWorldPosition;uniform float uDiffuseThreshold;uniform float uDiffuseSmoothness;
#ifdef USE_VIDEO_TEXTURE
uniform sampler2D tVideoTexture;uniform sampler2D tGridTexture;uniform sampler2D tDetailsTexture;uniform vec3 uVideoAiColor;uniform vec3 uMouseHitPos;uniform float uRadiusExpand;uniform float uRadius;uniform float uRadiusSmoothness;uniform float uRadiusReveal;uniform float uWipeProgress;uniform float uGridProgress;
#endif
#ifdef USE_TEXTURE_MAP
uniform sampler2D tTexture;uniform float uWipeProgress;
#endif
#ifdef IS_SECOND_PAPER
uniform sampler2D tTexture;uniform sampler2D tAnnotationTexture;uniform vec3 uAnnotationColor;
#endif
#ifdef IS_SWATCH
uniform sampler2D tTexture;uniform float uColorMix;uniform vec3 uSwatchColor;varying float vSwatchSelect;
#endif
uniform sampler2D tVoronoi;uniform sampler2D tSpray2;uniform vec2 uSprayRamp;uniform float uSprayScale;uniform vec3 uBaseColor;uniform vec3 uBaseColor2;uniform bool uColorGradient;uniform vec2 uGradientRamp;uniform vec3 uSize;uniform sampler2D tNoise;uniform vec2 uNoiseScale;uniform float uNoiseIntensity;uniform bool uNoiseGradient;uniform vec2 uNoiseGradientRamp;uniform vec2 uResolution;uniform vec2 uShadowEdgeRamp;uniform float uShadowEdgeSmoothness;uniform float uShadowContrast;uniform bool uDebugShadow;uniform vec3 uShadowColor;uniform float uShadowIntensity;
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
uniform float uReceiveShadow[NUM_DIR_LIGHTS];
#endif
#ifdef DYNAMIC_SHADOWS
highp float rand(const in vec2 uv){const highp float a=12.9898,b=78.233,c=43758.5453;highp float dt=dot(uv.xy,vec2(a,b)),sn=mod(dt,PI);return fract(sin(sn)*c);}
#define LIGHT_WORLD_SIZE 0.005
#define LIGHT_FRUSTUM_WIDTH 3.75
#define LIGHT_SIZE_UV (LIGHT_WORLD_SIZE / LIGHT_FRUSTUM_WIDTH)
#define NEAR_PLANE 3.0
#define NUM_SAMPLES 10
#define NUM_RINGS 6
#define BLOCKER_SEARCH_NUM_SAMPLES NUM_SAMPLES
vec2 poissonDisk[NUM_SAMPLES];void initPoissonSamples(const in vec2 randomSeed){float ANGLE_STEP=PI2*float(NUM_RINGS)/float(NUM_SAMPLES);float INV_NUM_SAMPLES=1.0/float(NUM_SAMPLES);float angle=rand(randomSeed)*PI2;float radius=INV_NUM_SAMPLES;float radiusStep=radius;for(int i=0;i<NUM_SAMPLES;i++){poissonDisk[i]=vec2(cos(angle),sin(angle))*pow(radius,0.75);radius+=radiusStep;angle+=ANGLE_STEP;}}float penumbraSize(const in float zReceiver,const in float zBlocker){return(zReceiver-zBlocker)/zBlocker;}float findBlocker(sampler2D shadowMap,const in vec2 uv,const in float zReceiver){float searchRadius=LIGHT_SIZE_UV*(zReceiver-NEAR_PLANE)/zReceiver;float blockerDepthSum=0.0;int numBlockers=0;for(int i=0;i<BLOCKER_SEARCH_NUM_SAMPLES;i++){float shadowMapDepth=texture2D(shadowMap,uv+poissonDisk[i]*searchRadius).r;if(shadowMapDepth<zReceiver){blockerDepthSum+=shadowMapDepth;numBlockers++;}}if(numBlockers==0)return-1.0;return blockerDepthSum/float(numBlockers);}float PCF_Filter(sampler2D shadowMap,vec2 uv,float zReceiver,float filterRadius){float sum=0.0;float depth;
#pragma unroll_loop_start
for(int i=0;i<NUM_SAMPLES;i++){depth=texture2D(shadowMap,uv+poissonDisk[i]*filterRadius).r;if(zReceiver<=depth)sum+=1.0;}
#pragma unroll_loop_end
#pragma unroll_loop_start
for(int i=0;i<NUM_SAMPLES;i++){depth=texture2D(shadowMap,uv+-poissonDisk[i].yx*filterRadius).r;if(zReceiver<=depth)sum+=1.0;}
#pragma unroll_loop_end
return sum/(2.0*float(NUM_SAMPLES));}float PCSS(sampler2D shadowMap,vec4 coords){vec2 uv=coords.xy;float zReceiver=coords.z;initPoissonSamples(uv);float avgBlockerDepth=findBlocker(shadowMap,uv,zReceiver);if(avgBlockerDepth==-1.0)return 1.0;float penumbraRatio=penumbraSize(zReceiver,avgBlockerDepth);float filterRadius=penumbraRatio*LIGHT_SIZE_UV*NEAR_PLANE/zReceiver;return PCF_Filter(shadowMap,uv,zReceiver,filterRadius);}
#if NUM_SPOT_LIGHT_COORDS > 0
varying vec4 vSpotLightCoord[NUM_SPOT_LIGHT_COORDS];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
uniform sampler2D spotLightMap[NUM_SPOT_LIGHT_MAPS];
#endif
#ifdef USE_SHADOWMAP
#if NUM_DIR_LIGHT_SHADOWS > 0
#if defined( SHADOWMAP_TYPE_PCF )
uniform sampler2DShadow directionalShadowMap[NUM_DIR_LIGHT_SHADOWS];
#else
uniform sampler2D directionalShadowMap[NUM_DIR_LIGHT_SHADOWS];
#endif
varying vec4 vDirectionalShadowCoord[NUM_DIR_LIGHT_SHADOWS];struct DirectionalLightShadow{float shadowIntensity;float shadowBias;float shadowNormalBias;float shadowRadius;vec2 shadowMapSize;};uniform DirectionalLightShadow directionalLightShadows[NUM_DIR_LIGHT_SHADOWS];
#endif
#if NUM_SPOT_LIGHT_SHADOWS > 0
#if defined( SHADOWMAP_TYPE_PCF )
uniform sampler2DShadow spotShadowMap[NUM_SPOT_LIGHT_SHADOWS];
#else
uniform sampler2D spotShadowMap[NUM_SPOT_LIGHT_SHADOWS];
#endif
struct SpotLightShadow{float shadowIntensity;float shadowBias;float shadowNormalBias;float shadowRadius;vec2 shadowMapSize;};uniform SpotLightShadow spotLightShadows[NUM_SPOT_LIGHT_SHADOWS];
#endif
#if NUM_POINT_LIGHT_SHADOWS > 0
#if defined( SHADOWMAP_TYPE_PCF )
uniform samplerCubeShadow pointShadowMap[NUM_POINT_LIGHT_SHADOWS];
#elif defined( SHADOWMAP_TYPE_BASIC )
uniform samplerCube pointShadowMap[NUM_POINT_LIGHT_SHADOWS];
#endif
varying vec4 vPointShadowCoord[NUM_POINT_LIGHT_SHADOWS];struct PointLightShadow{float shadowIntensity;float shadowBias;float shadowNormalBias;float shadowRadius;vec2 shadowMapSize;float shadowCameraNear;float shadowCameraFar;};uniform PointLightShadow pointLightShadows[NUM_POINT_LIGHT_SHADOWS];
#endif
#if defined( SHADOWMAP_TYPE_PCF )
float interleavedGradientNoise(vec2 position){return fract(52.9829189*fract(dot(position,vec2(0.06711056,0.00583715))));}vec2 vogelDiskSample(int sampleIndex,int samplesCount,float phi){const float goldenAngle=2.399963229728653;float r=sqrt((float(sampleIndex)+0.5)/float(samplesCount));float theta=float(sampleIndex)*goldenAngle+phi;return vec2(cos(theta),sin(theta))*r;}
#endif
#if defined( SHADOWMAP_TYPE_PCF )
float getShadow(sampler2DShadow shadowMap,vec2 shadowMapSize,float shadowIntensity,float shadowBias,float shadowRadius,vec4 shadowCoord,float sprayMask){float shadow=1.0;shadowCoord.xyz/=shadowCoord.w;shadowCoord.z+=shadowBias;bool inFrustum=shadowCoord.x>=0.0&&shadowCoord.x<=1.0&&shadowCoord.y>=0.0&&shadowCoord.y<=1.0;bool frustumTest=inFrustum&&shadowCoord.z<=1.0;if(frustumTest){vec2 texelSize=vec2(1.0)/shadowMapSize;float radius=shadowRadius*texelSize.x;float phi=interleavedGradientNoise(gl_FragCoord.xy)*PI2;shadow=(texture(shadowMap,vec3(shadowCoord.xy+vogelDiskSample(0,5,phi)*radius,shadowCoord.z))+texture(shadowMap,vec3(shadowCoord.xy+vogelDiskSample(1,5,phi)*radius,shadowCoord.z))+texture(shadowMap,vec3(shadowCoord.xy+vogelDiskSample(2,5,phi)*radius,shadowCoord.z))+texture(shadowMap,vec3(shadowCoord.xy+vogelDiskSample(3,5,phi)*radius,shadowCoord.z))+texture(shadowMap,vec3(shadowCoord.xy+vogelDiskSample(4,5,phi)*radius,shadowCoord.z)))*0.2;}return mix(1.0,shadow,shadowIntensity);}
#elif defined( SHADOWMAP_TYPE_VSM )
float getShadow(sampler2D shadowMap,vec2 shadowMapSize,float shadowIntensity,float shadowBias,float shadowRadius,vec4 shadowCoord,float sprayMask){float shadow=1.0;shadowCoord.xyz/=shadowCoord.w;
#ifdef USE_REVERSED_DEPTH_BUFFER
shadowCoord.z-=shadowBias;
#else
shadowCoord.z+=shadowBias;
#endif
bool inFrustum=shadowCoord.x>=0.0&&shadowCoord.x<=1.0&&shadowCoord.y>=0.0&&shadowCoord.y<=1.0;bool frustumTest=inFrustum&&shadowCoord.z<=1.0;if(frustumTest){vec2 distribution=texture2D(shadowMap,shadowCoord.xy).rg;float mean=distribution.x;float variance=distribution.y*distribution.y;
#ifdef USE_REVERSED_DEPTH_BUFFER
float hard_shadow=step(mean,shadowCoord.z);
#else
float hard_shadow=step(shadowCoord.z,mean);
#endif
if(hard_shadow==1.0){shadow=1.0;}else{variance=max(variance,0.0000001);float d=shadowCoord.z-mean;float p_max=variance/(variance+d*d);p_max=clamp((p_max-0.3)/0.65,0.0,1.0);shadow=max(hard_shadow,p_max);}}return mix(1.0,shadow,shadowIntensity);}
#else
float getShadow(sampler2D shadowMap,vec2 shadowMapSize,float shadowIntensity,float shadowBias,float shadowRadius,vec4 shadowCoord,float sprayMask){return PCSS(shadowMap,shadowCoord);}
#endif
#endif
float getShadowMask(float sprayMask){float shadow=1.0;
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
#ifdef USE_SHADOWMAP
DirectionalLight directionalLight;IncidentLight directLight;
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
DirectionalLightShadow directionalLightShadow;
#endif
#pragma unroll_loop_start
for(int i=0;i<NUM_DIR_LIGHTS;i++){directionalLight=directionalLights[i];getDirectionalLightInfo(directionalLight,directLight);
#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
directionalLightShadow=directionalLightShadows[i];shadow*=(directLight.visible&&receiveShadow&&uReceiveShadow[i]>0.0)? getShadow(directionalShadowMap[i],directionalLightShadow.shadowMapSize,directionalLightShadow.shadowIntensity,directionalLightShadow.shadowBias,directionalLightShadow.shadowRadius,vDirectionalShadowCoord[i],sprayMask): 1.0;
#endif
}
#pragma unroll_loop_end
#if 0 > 0
SpotLightShadow spotLight;
#endif
#if 0 > 0
PointLightShadow pointLight;
#endif
#endif
#endif
return shadow;}float getCustomShadowMask(float sprayMask){float softShadow=getShadowMask(sprayMask);float sprayAdjust=0.0;float shadowEdgeMask=(1.0-smoothstep(uShadowEdgeRamp.y - uShadowEdgeSmoothness+sprayAdjust,uShadowEdgeRamp.y+uShadowEdgeSmoothness+sprayAdjust,softShadow));softShadow=mix(1.0,(blendMultiply(vec3(softShadow),vec3(sprayMask),0.90).r),shadowEdgeMask);softShadow=clamp(softShadow,0.0,1.0);softShadow=pow(softShadow,uShadowContrast);return softShadow;}
#endif
float random(vec2 p){vec3 p3=fract(vec3(p.xyx)*443.8975);p3+=dot(p3,p3.yzx+19.19);return fract((p3.x+p3.y)*p3.z);}vec2 fade(vec2 t){return t*t*t*(t*(t*6.0-15.0)+10.0);}vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x,289.0);}vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}vec3 fade(vec3 t){return t*t*t*(t*(t*6.0-15.0)+10.0);}float cnoise(vec2 P){vec4 Pi=floor(P.xyxy)+vec4(0.0,0.0,1.0,1.0);vec4 Pf=fract(P.xyxy)-vec4(0.0,0.0,1.0,1.0);Pi=mod(Pi,289.0);vec4 ix=Pi.xzxz;vec4 iy=Pi.yyww;vec4 fx=Pf.xzxz;vec4 fy=Pf.yyww;vec4 i=permute(permute(ix)+iy);vec4 gx=2.0*fract(i*0.0243902439)-1.0;vec4 gy=abs(gx)-0.5;vec4 tx=floor(gx+0.5);gx=gx-tx;vec2 g00=vec2(gx.x,gy.x);vec2 g10=vec2(gx.y,gy.y);vec2 g01=vec2(gx.z,gy.z);vec2 g11=vec2(gx.w,gy.w);vec4 norm=1.79284291400159-0.85373472095314*vec4(dot(g00,g00),dot(g01,g01),dot(g10,g10),dot(g11,g11));g00*=norm.x;g01*=norm.y;g10*=norm.z;g11*=norm.w;float n00=dot(g00,vec2(fx.x,fy.x));float n10=dot(g10,vec2(fx.y,fy.y));float n01=dot(g01,vec2(fx.z,fy.z));float n11=dot(g11,vec2(fx.w,fy.w));vec2 fade_xy=fade(Pf.xy);vec2 n_x=mix(vec2(n00,n01),vec2(n10,n11),fade_xy.x);float n_xy=mix(n_x.x,n_x.y,fade_xy.y);return 2.3*n_xy;}void main(){vec2 screenSpaceUv=gl_FragCoord.xy/uResolution;
#ifdef USE_VIDEO_TEXTURE
vec2 flipUv=vec2(vUv.x,vUv.y);vec3 videoColor=texture2D(tVideoTexture,flipUv).rgb;vec3 detailsColor=texture2D(tDetailsTexture,flipUv).rgb;vec3 invertedColor=1.0-smoothstep(0.4,1.0,detailsColor);vec3 gridColor=texture2D(tGridTexture,flipUv).rgb;invertedColor=min(invertedColor,0.6);videoColor=max(smoothstep(0.1,0.9,videoColor),0.23);vec3 color=videoColor*uBaseColor;vec3 shadowColor=videoColor*uShadowColor;float dist=distance(vWorldPosition,uMouseHitPos);float smoothness=uRadiusSmoothness;float revealNoise=(cnoise(vUv*15.0)*0.5+1.0);float radius=uRadius+revealNoise*0.05;radius+=uRadiusExpand;radius=mix(0.0,radius,uRadiusReveal);float interaction=smoothstep(radius,radius-smoothness,dist);color=mix(color,detailsColor*uVideoAiColor,interaction);shadowColor=mix(shadowColor,detailsColor*uVideoAiColor*0.8,interaction);color=mix(color,uVideoAiColor*gridColor,uGridProgress);shadowColor=mix(shadowColor,uVideoAiColor*gridColor*0.8,uGridProgress);float mappedX=map(vUv.x,-0.3,1.3,0.0,1.0);float wipeFactor=smoothstep(1.0-uWipeProgress+0.1+revealNoise*0.04,1.0 - uWipeProgress - 0.1 - revealNoise*0.04,mappedX)+0.5;wipeFactor=clamp(wipeFactor,0.0,1.0);color=mix(uBaseColor,color,wipeFactor);shadowColor=mix(uShadowColor,shadowColor,wipeFactor);
#elif defined(USE_TEXTURE_MAP)
vec3 textureSample=texture2D(tTexture,1.0-vUv).rgb;vec3 color=textureSample*uBaseColor;vec3 shadowColor=textureSample*uShadowColor;float mappedX=map(vUv.x,-0.2,1.2,0.0,1.0);float wipeFactor=smoothstep(1.0-uWipeProgress+0.05,1.0 - uWipeProgress - 0.05,mappedX);color=mix(uBaseColor,color,wipeFactor);shadowColor=mix(uShadowColor,shadowColor,wipeFactor);
#elif defined(IS_SECOND_PAPER)
vec3 color=texture2D(tTexture,vec2(vUv.y,1.0-vUv.x)).rgb*uBaseColor;float annotationOverlay=1.-texture2D(tAnnotationTexture,vec2(1. - vUv.x,vUv.y)).r;color=mix(color,uAnnotationColor,annotationOverlay);vec3 shadowColor=color*uShadowColor;
#elif defined(IS_SWATCH)
vec3 textureColor=texture2D(tTexture,vUv).rgb;textureColor=smoothstep(0.25,1.0,textureColor);vec3 color=textureColor*uBaseColor;color=mix(color,uSwatchColor*textureColor,uColorMix*vSwatchSelect);vec3 shadowColor=textureColor*uShadowColor;shadowColor=mix(shadowColor,uSwatchColor*textureColor*0.8,uColorMix*vSwatchSelect);
#else
vec3 color=uBaseColor;vec3 shadowColor=uShadowColor;
#endif
if(uColorGradient){float gradientFactor=smoothstep(uGradientRamp.x,uGradientRamp.y,vWorldPosition.y/uSize.y);color=mix(color,uBaseColor2,gradientFactor);}
#ifdef USE_DIFFUSE_LIGHTING
float faceDirection=gl_FrontFacing ? 1.0 :-1.0;vec3 normal=normalize(vNormal);
#ifdef DOUBLE_SIDED
normal*=faceDirection;
#endif
IncidentLight directLight;
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
DirectionalLight directionalLight;vec3 geometryNormal=normal;directionalLight=directionalLights[0];getDirectionalLightInfo(directionalLight,directLight);float diffuseFactor=max(dot(geometryNormal,directLight.direction),0.0);diffuseFactor=smoothstep(uDiffuseThreshold,uDiffuseThreshold+uDiffuseSmoothness,diffuseFactor);color=mix(shadowColor*0.5,color,diffuseFactor);
#endif
#endif
gl_FragColor=vec4(color,1.);float sprayMask=smoothstep(uSprayRamp.x,uSprayRamp.y,texture2D(tVoronoi,(vUv-0.5+0.23459558)*uSprayScale*0.8+0.5).r);
#ifdef DYNAMIC_SHADOWS
float shadow=getCustomShadowMask(sprayMask);gl_FragColor.rgb=blendDarken(gl_FragColor.rgb,shadowColor,(1.0-shadow)*uShadowIntensity);if(uDebugShadow){gl_FragColor.rgb=vec3(shadow);}
#endif
vec3 noise=texture2D(tNoise,(vUv-0.5)*uNoiseScale+0.5).rgb;float noiseStrength=1.00;if(uNoiseGradient){noiseStrength=smoothstep(uNoiseGradientRamp.x,uNoiseGradientRamp.y,vWorldPosition.y/uSize.y);}gl_FragColor.rgb=blendOverlay(gl_FragColor.rgb,noise,noiseStrength*uNoiseIntensity);gl_FragColor=linearToOutputTexel(gl_FragColor);}