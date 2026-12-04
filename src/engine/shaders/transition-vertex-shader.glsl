#include <default_pars>
#include <default_frag_pars>
varying vec2 vUv;uniform float uRotation;uniform float uProgress;uniform sampler2D tScene;void main(){vec4 toSceneColor=texture2D(tScene,vUv);vec4 transparentColor=vec4(0.0,0.0,0.0,0.0);float rotation=uRotation*(1.0-uProgress);float cutout=step(uProgress-vUv.y,(1.0 - vUv.x)*tan(rotation));gl_FragColor=mix(toSceneColor,transparentColor,cutout);if(gl_FragColor.a<0.01)discard;
#include <colorspace_fragment>
}