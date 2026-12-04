vec3 objectNormal=vec3(normal);vec3 objectTangent=vec3(tangent.xyz);vec3 transformedNormal=objectNormal;
#ifdef USE_INSTANCING
mat3 m=mat3(instanceMatrix);transformedNormal/=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));transformedNormal=m*transformedNormal;
#endif
transformedNormal=normalMatrix*transformedNormal;vec3 transformedTangent=(modelViewMatrix*vec4(objectTangent,0.0)).xyz;vNormal=normalize(transformedNormal);vTangent=normalize(transformedTangent);vBitangent=normalize(cross(vNormal,vTangent)*tangent.w);