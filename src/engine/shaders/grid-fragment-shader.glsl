#include <default_pars>
#include <default_frag_pars>
varying vec2 vUv;varying vec3 vNormal;uniform vec3 uLineColor;uniform float uOpacity;uniform float uScaleX;uniform float uScaleY;uniform float uFadeSize;uniform float uFadeSmoothness;void main(){vec2 scaledUV=(vUv-0.5)*vec2(uScaleX,uScaleY)+0.5;vec2 grid=abs(fract(scaledUV-0.5)- 0.5)/fwidth(scaledUV);float line=min(grid.x,grid.y);float alpha=1.0-min(line,1.0);float distToCenter=length(vUv-0.5);float fade=smoothstep(uFadeSize,uFadeSize+uFadeSmoothness,distToCenter);alpha*=1.0-fade;gl_FragColor=vec4(uLineColor,alpha*uOpacity);
#include <colorspace_fragment>
}