import{C as e,S as t,_ as n,b as r,c as i,d as a,f as o,g as s,h as c,l,m as u,n as d,o as f,r as p,s as m,u as h,v as g,x as _}from"./three.module-DjXMmAHh.js";import{t as v}from"./pixelRatio-p4UBfrp6.js";import{n as y,t as b}from"./frameLoop-C7y_7MAx.js";var x=class{camera;renderer;container;timer;resizeHandler;constructor(e){this.container=e,this.camera=new o(45,this.container.clientWidth/this.container.clientHeight,.1,100),this.camera.position.z=5,this.camera.updateProjectionMatrix(),this.timer=0,this.initRenderer(),this.resizeHandler=this.resize.bind(this),window.addEventListener(`resize`,this.resizeHandler,!1)}resize(){this.camera.aspect=this.container.clientWidth/this.container.clientHeight,this.camera.updateProjectionMatrix(),this.renderer.setPixelRatio(v()),this.renderer.setSize(this.container.clientWidth,this.container.clientHeight)}initRenderer(){this.renderer=new e,this.renderer.setPixelRatio(v()),this.renderer.setSize(this.container.clientWidth,this.container.clientHeight),this.renderer.autoClear=!0,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=1,this.container.appendChild(this.renderer.domElement)}render(e){for(let t=0;t<e.length;t++)this.renderer.clearDepth(),e[t]();this.timer+=.001,this.timer>999999&&(this.timer=0)}ziggleCam(e){let t=e,n=new _(Math.sin(t),Math.cos(t*.9)*Math.sin(t*.7),Math.cos(t)).normalize();n.multiplyScalar(8+2*Math.sin(2*t)),this.camera.position.copy(n),this.camera.lookAt(0,0,0),this.camera.updateProjectionMatrix()}getInverseMatrix(){return this.camera.matrixWorldInverse}getTimer(){return this.timer==null?0:this.timer}getCamera(){return this.camera}destroy(){window.removeEventListener(`resize`,this.resizeHandler,!1),this.renderer.dispose(),this.renderer.forceContextLoss()}},S=`/build/assets/nx_3js-Cy9daWjt.jpg`,C=`/build/assets/ny_3js-DCLOu6lW.jpg`,w=`/build/assets/nz_3js-DRpo_W7L.jpg`,T=`/build/assets/px_3js-BhfdQe0Y.jpg`,E=`/build/assets/py_3js-DwaDgLQ7.jpg`,ee=`/build/assets/pz_3js-Di46TtRY.jpg`,te=`/build/assets/nx-CMpGmA0_.jpg`,ne=`/build/assets/ny-70iPkrdG.jpg`,re=`/build/assets/nz-ix8381m7.jpg`,D=`/build/assets/px-Ciiyz3sV.jpg`,O=`/build/assets/py-DZ9Mz5fX.jpg`,k=`/build/assets/pz-tsG2tqnV.jpg`,A=`/build/assets/sprite_additive_rect-dyrR4o3L.png`,j=`/build/assets/normal-B8r5iWSD.jpg`,M=`/build/assets/roughness-D1NzhgKJ.jpg`,N=`/build/assets/metallic-DGAeftvt.jpg`,P=class{normalMap;roughnessMap;metallicMap;normal=1;roughness=0;metallic=1;exposure=2;gamma=2.2;constructor(){this.normalMap=new r().load(j),this.normalMap.wrapS=p,this.normalMap.wrapT=p,this.normalMap.magFilter=l,this.normalMap.minFilter=l,this.roughnessMap=new r().load(M),this.roughnessMap.wrapS=p,this.roughnessMap.wrapT=p,this.roughnessMap.magFilter=l,this.roughnessMap.minFilter=l,this.metallicMap=new r().load(N),this.metallicMap.wrapS=p,this.metallicMap.wrapT=p,this.metallicMap.magFilter=l,this.metallicMap.minFilter=l}getNormalMap(){return this.normalMap}getRoughnessMap(){return this.roughnessMap}getMetallicMap(){return this.metallicMap}getExposure(){return this.exposure}getGamma(){return this.gamma}getNormal(){return this.normal}getRoughness(){return this.roughness}getMetallic(){return this.metallic}},F=class{shadowBuffer;light;constructor(){this.shadowBuffer=new t(2048,2048),this.shadowBuffer.depthBuffer=!0,this.shadowBuffer.depthTexture=new m(0,0),this.light=new o(35,this.shadowBuffer.width/this.shadowBuffer.height,.1,1e3),this.light.lookAt(0,0,0)}ziggle(e){let t=e*10;this.light.position.copy(new _(this.light.position.x*Math.sin(t),this.light.position.y,this.light.position.z*Math.cos(t))),this.light.lookAt(0,0,0),this.light.updateProjectionMatrix()}getLight(){return this.light}getLightPosition(){return this.light.position}getShadowMap(){return this.shadowBuffer.depthTexture}destroy(){this.shadowBuffer.dispose()}},I=`

varying float v_noise;

uniform float u_audio_high;
uniform float u_audio_mid;
uniform float u_audio_bass;
uniform float u_audio_level;
uniform float u_audio_history;

vec3 norm(in vec3 _v){
  return length(_v) > .0 ? normalize(_v) : vec3(.0);
}

#if defined(IS_POINTS)
  uniform sampler2D tex_sprite;
#endif

#if defined(IS_PBR) && defined(HAS_CUBEMAP)
  uniform samplerCube cubemap;
  uniform samplerCube cubemap_b;
  uniform float cross_fader;

  uniform sampler2D tex_normal;
  uniform sampler2D tex_roughness;
  uniform sampler2D tex_metallic;

  uniform float u_normal;
  uniform float u_roughness;
  uniform float u_metallic;
  uniform float u_exposure;
  uniform float u_gamma;

  varying vec3 v_world_normal;
  varying vec3 v_object_pos;
  varying vec3 v_eye_pos;
  varying vec3 v_pos;
  varying vec3 v_normal;
  varying vec3 v_world_pos;
  varying vec2 v_uv;

  #define PI 3.1415926535897932384626433832795

  // Filmic tonemapping from
  // http://filmicgames.com/archives/75
  const float A = 0.15;
  const float B = 0.50;
  const float C = 0.10;
  const float D = 0.20;
  const float E = 0.02;
  const float F = 0.30;

  vec3 Uncharted2Tonemap( vec3 x )
  {
    return ((x*(A*x+C*B)+D*E)/((x*(A*x+B)+D*F) + .00001))-E/F;
  }

  // https://www.unrealengine.com/blog/physically-based-shading-on-mobile
  vec3 EnvBRDFApprox( vec3 SpecularColor, float Roughness, float NoV )
  {
    const vec4 c0 = vec4( -1, -0.0275, -0.572, 0.022 );
    const vec4 c1 = vec4( 1, 0.0425, 1.04, -0.04 );
    vec4 r = Roughness * c0 + c1;
    float a004 = min( r.x * r.x, exp2( -9.28 * NoV ) ) * r.x + r.y;
    vec2 AB = vec2( -1.04, 1.04 ) * a004 + r.zw;
    return SpecularColor * AB.x + AB.y;
  }


  // http://the-witness.net/news/2012/02/seamless-cube-map-filtering/
  vec3 fix_cube_lookup( vec3 v, float cube_size, float lod ) {
    float M = max(max(abs(v.x), abs(v.y)), abs(v.z));
    float scale = 1. - exp2(lod) / (cube_size + .00001);
    if (abs(v.x) != M) v.x *= scale;
    if (abs(v.y) != M) v.y *= scale;
    if (abs(v.z) != M) v.z *= scale;
    return v;
  }

  // Normal Blending
  // Source adapted from http://blog.selfshadow.com/publications/blending-in-detail/
  vec3 blendNormalsUnity( vec3 baseNormal, vec3 detailsNormal )
  {
      vec3 n1 = baseNormal;
      vec3 n2 = detailsNormal;
      mat3 nBasis = mat3(
          vec3(n1.z, n1.y, -n1.x), // +90 degree rotation around y axis
          vec3(n1.x, n1.z, -n1.y), // -90 degree rotation around x axis
          vec3(n1.x, n1.y,  n1.z));
      return norm(n2.x*nBasis[0] + n2.y*nBasis[1] + n2.z*nBasis[2]);
  }
  vec3 blendNormals( vec3 n1, vec3 n2 )
  {
    return blendNormalsUnity( n1, n2 );
  }
#endif

#if defined(HAS_SHADOW)
  uniform sampler2D u_shadow_map;
  uniform vec3 u_light_pos;
  uniform bool u_debug_shadow;
  varying vec4 v_shadow_coord;

  float sample_shadow( vec4 sc )
  {
    float s = 1./1024.;

    vec2 unproj2D = vec2 (sc.s / (sc.q + .00001),
                          sc.t / (sc.q + .00001));

    float shadow = 0.0;
    shadow += texture2D( u_shadow_map, unproj2D + vec2(-s,-s) ).r;
    shadow += texture2D( u_shadow_map, unproj2D + vec2(-s, 0.) ).r;
    shadow += texture2D( u_shadow_map, unproj2D + vec2(-s, s) ).r;
    shadow += texture2D( u_shadow_map, unproj2D + vec2( 0.,-s) ).r;
    shadow += texture2D( u_shadow_map, unproj2D + vec2( 0., 0.) ).r;
    shadow += texture2D( u_shadow_map, unproj2D + vec2( 0., s) ).r;
    shadow += texture2D( u_shadow_map, unproj2D + vec2( s,-s) ).r;
    shadow += texture2D( u_shadow_map, unproj2D + vec2( s, 0.) ).r;
    shadow += texture2D( u_shadow_map, unproj2D + vec2( s, s) ).r;

    return shadow/9.0;;
  }
#endif


void main(){
  float m_noise = v_noise;
  float m_noise_inv = 1.-v_noise;

  vec3 m_diffuse = vec3(0.);
  m_diffuse.r += m_noise_inv + m_noise;
  m_diffuse.g += m_noise*1.5;
  //m_diffuse.b += m_noise;
  m_diffuse -= pow(abs(1.-m_noise), 4.)*.95; //<- darken peak
  m_diffuse = clamp(m_diffuse, vec3(0.), vec3(2.));

  m_diffuse *= pow(u_audio_level, 2.);

  vec3 m_col = m_diffuse;


#if defined(IS_SHADOW)
  gl_FragColor = vec4(m_col, 1.);

  return;
#endif


#if defined(IS_PBR) && defined(HAS_CUBEMAP)
  vec3 N = norm( v_world_normal );

  // blend with PBR's
  N = blendNormals( N, texture2D( tex_normal, v_uv ).xyz );

  vec3 V = norm( v_eye_pos );

  // fresnel
  float m_fresnel = pow(1. + dot(norm(v_world_pos - v_eye_pos), v_world_normal), 8.);

#if defined(HAS_SHADOW)
  // Light direction
  vec3  L = norm( u_light_pos - v_world_pos.xyz );
  // Surface reflection vector
  vec3  R = norm( -reflect( L, N ) );
#endif

  // sample the roughness and metallic textures
  float roughnessMask = texture2D( tex_roughness, v_uv ).r;
  float metallicMask  = texture2D( tex_metallic, v_uv ).r;

  // deduce the diffuse and specular color from the baseColor and how metallic the material is
  vec3 m_specular_col = vec3(m_diffuse)*8.;
  vec3 m_diffuse_col = vec3(m_diffuse)*8.;
  vec3 diffuseColor = m_diffuse_col - m_diffuse_col * u_metallic * metallicMask;
  vec3 specularColor  = mix( vec3( 0.08 * m_specular_col ), m_diffuse_col, u_metallic * metallicMask );

  // sample the pre-filtered cubemap at the corresponding mipmap level
  int numMips     = 6;
  float mip     = float(numMips) - 1. + log2( u_roughness * roughnessMask );
  vec3 lookup     = -reflect( V, N );

  vec3 cube_a_rad = pow( abs(textureCube( cubemap, fix_cube_lookup( lookup, 2048., mip ) ).rgb), vec3( 2.2 ) );
  vec3 cube_b_rad = pow( abs(textureCube( cubemap_b, fix_cube_lookup( lookup, 2048., mip ) ).rgb), vec3( 2.2 ) );
  vec3 cube_a_irr = pow( abs(textureCube( cubemap, fix_cube_lookup( N, 2048., 0. ) ).rgb), vec3( 2.2 ) );
  vec3 cube_b_irr = pow( abs(textureCube( cubemap_b, fix_cube_lookup( N, 2048., 0. ) ).rgb), vec3( 2.2 ) );

  vec3 radiance = mix(cube_a_rad, cube_b_rad, cross_fader);
  vec3 irradiance = mix(cube_a_irr, cube_b_irr, cross_fader);

  // get the approximate reflectance
  // float NoV     = saturate( dot( N, V ) );
  float NoV     = clamp( dot( N, V ), 0., 1. );
  vec3 reflectance  = EnvBRDFApprox( specularColor, pow( abs(u_roughness * roughnessMask), 4.0 ), NoV );

  // combine the specular IBL and the BRDF
  vec3 diffuse  = diffuseColor * radiance;
  vec3 specular = radiance * reflectance;
  m_col = (diffuse + specular)*u_audio_level*(1.-min(m_fresnel, .99));

#if defined(HAS_SHADOW)
  // from light source
  vec3 m_light_diffuse_color = vec3(m_diffuse)*3.;
  vec3 m_light_specular_color = vec3(m_diffuse)*3.;
  float m_light_diffuse_intensity = 30.;
  float m_light_specular_intensity = 30.;
  float m_light_diffuse_pow = 150.;
  float m_light_specular_pow = 120.;

  // Diffuse factor
  float NdotL = max( dot( N, L ), 0.0 );
  vec3  D = vec3( NdotL );
  D = pow(abs(D), vec3(m_light_diffuse_pow));
  D *= m_light_diffuse_color * m_light_diffuse_intensity;

  // Specular factor
  vec3  S = pow( max( dot( R, V ), 0.0 ), m_light_specular_pow ) * vec3(1.);
  S *= m_light_specular_color * m_light_specular_intensity;

  m_col += (D + S)*u_audio_level*(1.-min(m_fresnel, .99));

  // cal shadow
  float m_shadow = 1.;
  vec4 m_shadow_coord = v_shadow_coord;
  m_shadow_coord.z += .0003; // <- bias

  m_shadow = sample_shadow(m_shadow_coord);
  m_col *= (m_shadow + m_col*.2 + m_diffuse*.5);
#endif

  // add noise diffuse
  m_col += pow(abs(m_diffuse), vec3(10.))*8.;

  // apply the tone-mapping
  m_col       = Uncharted2Tonemap( m_col * u_exposure );
  // white balance
  m_col       = m_col * ( 1. / (Uncharted2Tonemap( vec3( 20. ) ) + .00001) );

  // gamma correction
  m_col       = pow( abs(m_col), vec3( 1. / (u_gamma + .00001) ) );
#endif




#if defined(IS_WIRE) || defined(IS_POINTS)
  m_col.b -= m_col.g;

  // inner ziggle
  m_col *= .4 * pow(abs(m_noise), 6.);

  // outter ziggle
  m_col.rg += .2 * pow(abs(m_noise_inv), 4.);
  m_col.g *= .5;

  // treble burn
  m_col += pow(abs(u_audio_high), 3.) * 1.;

  // on&off
  m_col *= u_audio_level;

  #if defined(IS_WIRE)
    m_col *= .7;
  #endif
#endif


  gl_FragColor = vec4(m_col, 1.);

#if defined(HAS_SHADOW)
  if(u_debug_shadow)
    gl_FragColor = vec4(vec3(m_shadow), 1.);
#endif


#if defined(IS_POINTS)
  gl_FragColor *= texture2D(tex_sprite, gl_PointCoord);
#endif


#if defined(IS_POP) || defined(IS_POP_OUT)
  gl_FragColor.rgb = pow(abs(gl_FragColor.rgb), vec3(1.2));

  #if defined(IS_POINTS) && defined(IS_POP)
    gl_FragColor.rgb *= pow(u_audio_level, 2.);
    gl_FragColor.rgb *= 50.;
  #endif

  #if defined(IS_WIRE)
    gl_FragColor.rgb *= 2.;

    #if defined(IS_POP_OUT)
      gl_FragColor.rgb *= .2;
    #endif
  #endif
#endif

}
`,L=`
uniform vec2 u_mouse;
uniform vec2 u_mouse_delta;
uniform float u_t;
uniform bool u_is_init;

uniform float u_audio_high;
uniform float u_audio_mid;
uniform float u_audio_bass;
uniform float u_audio_level;
uniform float u_audio_history;

varying float v_noise;




#if defined(IS_PBR) && defined(HAS_CUBEMAP)
  uniform mat4 u_view_matrix_inverse;

  varying vec3 v_world_normal;
  varying vec3 v_eye_pos;
  varying vec3 v_object_pos;
  varying vec3 v_pos;
  varying vec3 v_normal;
  varying vec3 v_world_pos;
  varying vec2 v_uv;
#endif



#if defined(HAS_SHADOW)
  uniform mat4 u_shadow_matrix;
  varying vec4 v_shadow_coord;

  const mat4 biasMat  = mat4(  0.5, 0.0, 0.0, 0.0,
              0.0, 0.5, 0.0, 0.0,
              0.0, 0.0, 0.5, 0.0,
              0.5, 0.5, 0.5, 1.0 );
#endif


// (Keijiro) This shader was slightly modified from the original version.
// It's recommended to use the original version for other purposes.

//
// Description : Array and textureless GLSL 2D/3D/4D simplex
//               noise functions.
//      Author : Ian McEwan, Ashima Arts.
//  Maintainer : ijm
//     Lastmod : 20110822 (ijm)
//     License : Copyright (C) 2011 Ashima Arts. All rights reserved.
//               Distributed under the MIT License. See LICENSE file.
//               https://github.com/ashima/webgl-noise
//

vec3 mod289(vec3 x)
{
    return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 mod289(vec4 x) {
    return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 permute(vec4 x)
{
    return mod289((x * 34.0 + 1.0) * x);
}

vec4 taylorInvSqrt(vec4 r)
{
    return 1.79284291400159 - 0.85373472095314 * r;
}

float snoise(vec3 v)
{
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);

    // First corner
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v   - i + dot(i, C.xxx);

    // Other corners
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);

    // x1 = x0 - i1  + 1.0 * C.xxx;
    // x2 = x0 - i2  + 2.0 * C.xxx;
    // x3 = x0 - 1.0 + 3.0 * C.xxx;
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - 0.5;

    // Permutations
    i = mod289(i); // Avoid truncation effects in permutation
    vec4 p =
      permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0))
                            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
                            + i.x + vec4(0.0, i1.x, i2.x, 1.0));

    // Gradients: 7x7 points over a square, mapped onto an octahedron.
    // The ring size 17*17 = 289 is close to a multiple of 49 (49*6 = 294)
    vec4 j = p - 49.0 * floor(p * (1.0 / 49.0));  // mod(p,7*7)

    vec4 x_ = floor(j * (1.0 / 7.0));
    vec4 y_ = floor(j - 7.0 * x_ );  // mod(j,N)

    vec4 x = x_ * (2.0 / 7.0) + 0.5 / 7.0 - 1.0;
    vec4 y = y_ * (2.0 / 7.0) + 0.5 / 7.0 - 1.0;

    vec4 h = 1.0 - abs(x) - abs(y);

    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);

    //vec4 s0 = vec4(lessThan(b0, 0.0)) * 2.0 - 1.0;
    //vec4 s1 = vec4(lessThan(b1, 0.0)) * 2.0 - 1.0;
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));

    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

    vec3 g0 = vec3(a0.xy, h.x);
    vec3 g1 = vec3(a0.zw, h.y);
    vec3 g2 = vec3(a1.xy, h.z);
    vec3 g3 = vec3(a1.zw, h.w);

    // Normalise gradients
    vec4 norm = taylorInvSqrt(vec4(dot(g0, g0), dot(g1, g1), dot(g2, g2), dot(g3, g3)));
    g0 *= norm.x;
    g1 *= norm.y;
    g2 *= norm.z;
    g3 *= norm.w;

    // Mix final noise value
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    m = m * m;

    vec4 px = vec4(dot(x0, g0), dot(x1, g1), dot(x2, g2), dot(x3, g3));
    return (42.0 * dot(m, px) + 1.) * .5;
}

vec3 norm(in vec3 _v){
  return length(_v) > .0 ? normalize(_v) : vec3(.0);
}

mat4 rotationMatrix(vec3 axis, float angle)
{
    axis = norm(axis);
    float s = sin(angle);
    float c = cos(angle);
    float oc = 1.0 - c;

    return mat4(oc * axis.x * axis.x + c,           oc * axis.x * axis.y - axis.z * s,  oc * axis.z * axis.x + axis.y * s,  0.0,
                oc * axis.x * axis.y + axis.z * s,  oc * axis.y * axis.y + c,           oc * axis.y * axis.z - axis.x * s,  0.0,
                oc * axis.z * axis.x - axis.y * s,  oc * axis.y * axis.z + axis.x * s,  oc * axis.z * axis.z + c,           0.0,
                0.0,                                0.0,                                0.0,                                1.0);
}

void main(){
  float m_bass = u_audio_bass;
  float m_mid = u_audio_mid;
  float m_high = u_audio_high;
  float m_level = u_audio_level;
  float m_history = u_audio_history;

  vec3 m_noise_seed = position.xyz;
  float m_noise_complexity = .6;
  float m_noise_time = u_audio_history * .3;
  float m_noise_scale = 1.2 + m_level;

  vec3 m_tangent_vector = .00001 * norm(cross(position, vec3(1., 0., 0.))
              + cross(position, vec3(0., 1., 0.)));
  vec3 m_bitangent_vector = .00001 * norm(cross(m_tangent_vector, position));

    float m_fbm = 0.;
    float m_fbm_tangent = 0.;
    float m_fbm_bitangent = 0.;

    const int m_noise_oct = 5;
    for(int i = 0; i < m_noise_oct; i++){
      m_fbm += snoise(
        (m_noise_seed) * m_noise_complexity * float(i) +
        m_noise_time * float(i)
      );
      m_fbm_tangent += snoise(
        (m_noise_seed + m_tangent_vector) * m_noise_complexity * float(i) +
        m_noise_time * float(i)
      );
      m_fbm_bitangent += snoise(
        (m_noise_seed + m_bitangent_vector) * m_noise_complexity * float(i) +
        m_noise_time * float(i)
      );
    }
    m_fbm /= (float(m_noise_oct));
    m_fbm_tangent /= (float(m_noise_oct));
    m_fbm_bitangent /= (float(m_noise_oct));

    vec3 m_pos = position + norm(position) * m_fbm * m_noise_scale;
    vec3 m_pos_tangent = (position + m_tangent_vector) + norm(position + m_tangent_vector) * m_fbm * m_noise_scale;
    vec3 m_pos_bitangent = (position + m_bitangent_vector) + norm(position + m_bitangent_vector) * m_fbm * m_noise_scale;

    vec3 m_normal = norm(cross( (m_pos_tangent - m_pos), (m_pos_bitangent - m_pos)));


  // get color
    float m_noise_col = pow(abs(1.-m_fbm), 3.5);
    v_noise = m_noise_col + m_noise_col * m_level * 2.2;

    // rand direction
    float _dirx = snoise(m_pos.zyx * 4. + m_noise_time * .01);
  float _diry = snoise(m_pos.yzx * 4. + m_noise_time * .01);
  float _dirz = snoise(m_pos.zxy * 4. + m_noise_time * .01);
  vec3 _rand_point_dir = vec3(_dirx, _diry, _dirz);
  _rand_point_dir = 1.-2.*_rand_point_dir;

#if defined(IS_WIRE) || defined(IS_POINTS)
  // size
  gl_PointSize = pow(abs(m_fbm), 6.) * 1000. * m_high;

  m_pos += (_rand_point_dir * .3 * m_level);
#endif

#if defined(IS_POP)
  gl_PointSize *= .5;
  m_pos *= 1.1 * m_fbm;
  m_pos = vec3(rotationMatrix(vec3(.3,1.,.2), .5*m_history) * vec4(m_pos, 1.));
#endif
#if defined(IS_POP_OUT)
  gl_PointSize *= .5;
  m_pos *= 1.2;

  m_pos += (_rand_point_dir*_rand_point_dir * .2 * m_high);
  m_pos = vec3(rotationMatrix(vec3(1.,.2,.3), -.5*m_history) * vec4(m_pos, 1.));
#endif



#if defined(IS_PBR) && defined(HAS_CUBEMAP)
  vec4 _world_pos  = modelMatrix * vec4(m_pos, 1.);
    vec4 _view_pos  = viewMatrix * _world_pos;

    v_object_pos = m_pos;
    v_pos = _view_pos.xyz;
  v_normal = normalMatrix * m_normal;
  v_world_pos = _world_pos.xyz;
  v_world_normal = vec3(u_view_matrix_inverse * vec4(v_normal, 0.));
  v_eye_pos = -1. * vec3(u_view_matrix_inverse * (_view_pos - vec4(0.,0.,0.,1.)) );
  v_uv = uv;

#endif

#if defined(HAS_SHADOW)
  v_shadow_coord = (biasMat * u_shadow_matrix) * vec4(m_pos, 1.);
#endif

  gl_Position = projectionMatrix * modelViewMatrix * vec4(m_pos, 1.);
}
`,R=`
#define A 0.15
#define B 0.50
#define C 0.10
#define D 0.20
#define E 0.02
#define F 0.30

uniform samplerCube u_cubemap;
uniform samplerCube u_cubemap_b;
uniform float cross_fader;
uniform float u_exposure;
uniform float u_gamma;
uniform bool u_show_cubemap;

varying vec3 v_direction;

vec3 Uncharted2Tonemap( vec3 x ){
  return ((x*(A*x+C*B)+D*E)/(x*(A*x+B)+D*F))-E/F;
}

void main( void ){
  vec3 cube_a = pow( abs(textureCube( u_cubemap, v_direction ).rgb), vec3( 2.2 ) );
  vec3 cube_b = pow( abs(textureCube( u_cubemap_b, v_direction ).rgb), vec3( 2.2 ) );

  vec3 color   = mix(cube_a, cube_b, cross_fader);

  // apply the tone-mapping
  // color     = Uncharted2Tonemap( color * u_exposure );
  // white balance
  // color    = color * ( 1. / Uncharted2Tonemap( vec3( 20. ) ) );

  // gamma correction
  // color = pow( color, vec3( 1. / u_gamma ) );

  color *= u_show_cubemap ? 1. : 0.;

  gl_FragColor = vec4( color, 1. );
}
`,z=`
varying vec3 v_direction;
void main(){
	v_direction = position.xyz;
	gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xyz, 1.);
}
`,B=class{textSprite;renderer;isInit;showHdr;w;h;shaderCubeMap;pbr;scene;shadowScene;shaderMesh;shaderWire;shaderPoints;shaderShadow;shaderPopPoints;shaderPopWire;shaderPopPointsOut;shaderPopWireOut;light;cubeMapB;cubeMap;analyzer;timer=0;constructor(e,t,n){this.renderer=e,this.analyzer=t,this.light=n,this.isInit=!1,this.showHdr=!0,this.w=e.container.clientWidth,this.h=e.container.clientHeight,this.initTexture(),this.initShader(),this.initScene(),this.initCubeMap()}destroy(){this.renderer.destroy(),this.light.destroy(),this.textSprite?.dispose(),this.shaderCubeMap?.dispose(),this.shaderMesh?.dispose(),this.shaderWire?.dispose(),this.shaderPoints?.dispose(),this.shaderShadow?.dispose(),this.shaderPopPoints?.dispose(),this.shaderPopWire?.dispose(),this.shaderPopPointsOut?.dispose(),this.shaderPopWireOut?.dispose(),this.cubeMapB?.dispose(),this.cubeMap?.dispose()}initTexture(){this.textSprite=new r().load(A),this.textSprite.wrapS=p,this.textSprite.wrapT=p,this.textSprite.magFilter=l,this.textSprite.minFilter=l}initShader(){let e=`vec2( ${this.w.toFixed(1)}, ${this.h.toFixed(1)})`,t=(t,r)=>new n({defines:{SCREEN_RES:e},uniforms:{u_t:{value:0},u_is_init:{value:!1},u_audio_high:{value:0},u_audio_mid:{value:0},u_audio_bass:{value:0},u_audio_level:{value:0},u_audio_history:{value:0}},vertexShader:t,fragmentShader:r});this.shaderCubeMap=new n({defines:{SCREEN_RES:e},uniforms:{u_cubemap:{value:this.cubeMap},u_cubemap_b:{value:this.cubeMapB},u_exposure:{value:2},u_gamma:{value:2.2}},vertexShader:z,fragmentShader:R}),this.shaderMesh=t(L,I),this.shaderWire=t(L,I),this.shaderPoints=t(L,I),this.shaderShadow=t(L,I),this.shaderPopPoints=t(L,I),this.shaderPopWire=t(L,I),this.shaderPopPointsOut=t(L,I),this.shaderPopWireOut=t(L,I),this.shaderMesh.extensions.derivatives=!0,this.shaderMesh.defines.IS_MESH=`true`,this.shaderMesh.defines.HAS_SHADOW=`true`,this.shaderWire.defines.IS_WIRE=`true`,this.shaderPoints.defines.IS_POINTS=`true`,this.shaderShadow.defines.IS_SHADOW=`true`,this.shaderPopPoints.defines.IS_POINTS=`true`,this.shaderPopPoints.defines.IS_POP=`true`,this.shaderPopWire.defines.IS_WIRE=`true`,this.shaderPopWire.defines.IS_POP=`true`,this.shaderPopPointsOut.defines.IS_POINTS=`true`,this.shaderPopPointsOut.defines.IS_POP_OUT=`true`,this.shaderPopWireOut.defines.IS_WIRE=`true`,this.shaderPopWireOut.defines.IS_POP_OUT=`true`;let r=this.light.getLightPosition();r.applyMatrix4(this.renderer.camera.modelViewMatrix);let i=new h;i.identity(),i.multiplyMatrices(this.light.getLight().projectionMatrix,this.light.getLight().modelViewMatrix),this.shaderMesh.uniforms.u_light_pos={value:r},this.shaderMesh.uniforms.u_shadow_matrix={value:i},this.shaderMesh.uniforms.u_shadow_map={value:this.light.getShadowMap()},this.shaderMesh.uniforms.u_debug_shadow={value:!1},this.shaderPoints.uniforms.textSprite={value:this.textSprite},this.shaderPopPoints.uniforms.textSprite={value:this.textSprite},this.shaderPopWire.uniforms.textSprite={value:this.textSprite},this.shaderPopPointsOut.uniforms.textSprite={value:this.textSprite},this.shaderPopWireOut.uniforms.textSprite={value:this.textSprite},this.shaderPoints.blending=2,this.shaderWire.blending=2,this.shaderPopPoints.blending=2,this.shaderPopWire.blending=2,this.shaderPopPointsOut.blending=2,this.shaderPopWireOut.blending=2,this.shaderWire.transparent=!0,this.shaderPoints.transparent=!0,this.shaderPopPoints.transparent=!0,this.shaderPopWire.transparent=!0,this.shaderPopPointsOut.transparent=!0,this.shaderPopWireOut.transparent=!0,this.shaderWire.depthTest=!1,this.shaderPoints.depthTest=!1,this.shaderPopPoints.depthTest=!1,this.shaderPopWire.depthTest=!1,this.shaderPopPointsOut.depthTest=!1,this.shaderPopWireOut.depthTest=!1}initScene(){let e=.7,t=new g(e,128,128),n=new g(e,64,64);this.scene=new s,this.shadowScene=new s;let r=new a(t,this.shaderMesh),o=new i(n,this.shaderWire),c=new u(t,this.shaderPoints),l=new a(t,this.shaderShadow),f=new u(n,this.shaderPopPoints),p=new i(n,this.shaderPopWire),m=new u(n,this.shaderPopPointsOut),_=new i(n,this.shaderPopWireOut);this.scene.add(r),this.scene.add(o),this.scene.add(c),this.scene.add(f),this.scene.add(p),this.scene.add(m),this.scene.add(_),this.shadowScene.add(l);let v=new d(100,100,100),y=new a(v,this.shaderCubeMap),b=new h().identity();b.elements[0]=-1,b.elements[5]=-1,b.elements[10]=-1,v.applyMatrix4(b),this.scene.add(y)}initCubeMap(){this.cubeMap=new f().load([T,S,E,C,ee,w]),this.cubeMap.format=c,this.cubeMapB=new f().load([D,te,O,ne,k,re]),this.cubeMapB.format=c,this.shaderMesh.uniforms.cubemap={value:this.cubeMap},this.shaderCubeMap.uniforms.u_cubemap.value=this.cubeMap,this.shaderMesh.uniforms.cubemap_b={value:this.cubeMapB},this.shaderCubeMap.uniforms.u_cubemap_b.value=this.cubeMapB,this.shaderCubeMap.uniforms.u_show_cubemap={value:this.showHdr},this.shaderMesh.defines.HAS_CUBEMAP=`true`}updateCubeMap(){this.shaderMesh.uniforms.cross_fader={value:0},this.shaderCubeMap.uniforms.cross_fader={value:0},this.shaderCubeMap.uniforms.u_exposure.value=this.pbr.getExposure(),this.shaderCubeMap.uniforms.u_gamma.value=this.pbr.getGamma()}update(){let e=[this.shaderMesh,this.shaderWire,this.shaderPoints,this.shaderPopPoints,this.shaderPopWire,this.shaderPopPointsOut,this.shaderPopWireOut,this.shaderShadow];for(let t=0;t<e.length;t++)e[t].uniforms.u_is_init.value=this.isInit,e[t].uniforms.u_t.value=this.timer,e[t].uniforms.u_audio_high.value=this.analyzer.getHigh(),e[t].uniforms.u_audio_mid.value=this.analyzer.getMid(),e[t].uniforms.u_audio_bass.value=this.analyzer.getBass(),e[t].uniforms.u_audio_level.value=this.analyzer.getLevel(),e[t].uniforms.u_audio_history.value=this.analyzer.getHistory();this.updateCubeMap();let t=this.renderer.getCamera();this.renderer.renderer.render(this.scene,t),this.isInit||=!0,this.timer=this.renderer.getTimer()}setRetina(){this.w*=.5,this.h*=.5}setPBR(e){this.pbr=e,this.shaderMesh.uniforms.tex_normal={value:this.pbr.getNormalMap()},this.shaderMesh.uniforms.tex_roughness={value:this.pbr.getRoughnessMap()},this.shaderMesh.uniforms.tex_metallic={value:this.pbr.getMetallicMap()},this.shaderMesh.uniforms.u_normal={value:this.pbr.getNormal()},this.shaderMesh.uniforms.u_roughness={value:this.pbr.getRoughness()},this.shaderMesh.uniforms.u_metallic={value:this.pbr.getMetallic()},this.shaderMesh.uniforms.u_exposure={value:this.pbr.getExposure()},this.shaderMesh.uniforms.u_gamma={value:this.pbr.getGamma()},this.shaderMesh.uniforms.u_view_matrix_inverse={value:this.renderer.getInverseMatrix()},this.shaderMesh.defines.IS_PBR=`true`}updatePBR(){this.shaderMesh.uniforms.u_normal.value=this.pbr.getNormal(),this.shaderMesh.uniforms.u_roughness.value=this.pbr.getRoughness(),this.shaderMesh.uniforms.u_metallic.value=this.pbr.getMetallic(),this.shaderMesh.uniforms.u_exposure.value=this.pbr.getExposure(),this.shaderMesh.uniforms.u_gamma.value=this.pbr.getGamma(),this.shaderMesh.uniforms.u_view_matrix_inverse.value=this.renderer.getInverseMatrix()}},V=250,H=4e3,U=e=>e.length?e.reduce((e,t)=>e+t,0)/e.length:0,W=(e,t)=>{let n=[],r=[],i=[];return e.forEach((e,a)=>{let o=a*t;o<V?n.push(e):o<H?r.push(e):i.push(e)}),{bass:U(n),mid:U(r),high:U(i)}},G=class{bass=0;mid=0;high=0;level=0;history=0;frame=0;frequencyBinCount;binWidthHz;audioBuffer;analyzer;constructor(){this.analyzer=y({fftSize:1024}),this.frequencyBinCount=this.analyzer.frequencyBinCount,this.binWidthHz=this.analyzer.context.sampleRate/this.analyzer.fftSize,this.audioBuffer=new Uint8Array(this.frequencyBinCount)}update(){this.analyzer.getByteFrequencyData(this.audioBuffer);let e=0,t=0,n=0;if(!this.audioBuffer.some(e=>e>0))this.frame%40==Math.floor(Math.random()*40)&&(e=Math.random(),t=Math.random(),n=Math.random());else{let r=W(Array.from(this.audioBuffer,e=>(e/196)**3),this.binWidthHz);e=r.bass,t=r.mid,n=r.high}this.bass=this.bass>e?this.bass*.96:e,this.mid=this.mid>t?this.mid*.96:t,this.high=this.high>n?this.high*.96:n,this.level=(this.bass+this.mid+this.high)/3,this.history+=this.level*.01+.005,this.frame++}getBass(){return this.bass||0}getMid(){return this.mid||0}getHigh(){return this.high||0}getLevel(){return this.level||0}getHistory(){return this.history||0}},K=class{isRetina(){let e=window.matchMedia(`only screen and (min--moz-device-pixel-ratio: 1.3), only screen and (-o-min-device-pixel-ratio: 2.6/2), only screen and (-webkit-min-device-pixel-ratio: 1.3), only screen  and (min-device-pixel-ratio: 1.3), only screen and (min-resolution: 1.3dppx)`);return e&&e.matches||window.devicePixelRatio>1}},q,J,Y,X,Z,Q,$,ie=e=>{$=new K;let t=$.isRetina();q=new G,J=new x(e),Z=new P,Q=new F,X=new B(J,q,Q),X.setPBR(Z),t&&X.setRetina(),Y=[X.update.bind(X)];let n=b(ae);return()=>{n(),X.destroy()}},ae=()=>{q.update(),X.updatePBR(),Z.exposure=5+30*q.getLevel(),Q.ziggle(J.getTimer()),J.ziggleCam(J.getTimer()),J.render(Y)};export{ie as init};