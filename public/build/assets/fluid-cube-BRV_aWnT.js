import{S as e}from"./helpers-DQ2huGs3.js";import{n as t,t as n}from"./frameLoop-C7y_7MAx.js";var r={vertex:e=>`
  attribute vec3 a_pos;
  uniform vec2 u_res;
  uniform float u_frame;
  uniform int u_spectrumValue[128];
  varying float v_frame;
  varying vec3 vv_pos;
  void main () {
    v_frame = u_frame;
    float pi = 3.141592653589793;
    float rad = u_frame / 2.0 / 180.0 * pi;
    int spectrumIndex = 12 + int(mod(a_pos.x + ${Math.floor(e/2)}.0, ${e}.0) + mod(a_pos.y + ${Math.floor(e/2)}.0, ${e**2}.0) + (a_pos.z + ${Math.floor(e/2)}.0) / ${e**2}.0);
    float value = float(u_spectrumValue[spectrumIndex]) / 100.0;
    vec3 v_pos = a_pos;
    vec3 t = vec3(1, 1, 1);

    vv_pos = v_pos;
    float dist = abs(${Math.floor(e/2)}.0 - sqrt(vv_pos.x * vv_pos.x + vv_pos.y * vv_pos.y + vv_pos.z * vv_pos.z));

    t.x = v_pos.x * cos(rad) + v_pos.z * sin(rad);
    t.y = v_pos.y;
    t.z = - v_pos.x * sin(rad) + v_pos.z * cos(rad);

    v_pos = t;


    t.x = v_pos.x * cos(rad) - v_pos.y * sin(rad);
    t.y = v_pos.x * sin(rad) + v_pos.y * cos(rad);
    t.z = v_pos.z;

    v_pos = t;

    t.x = v_pos.x;
    t.y = v_pos.y * cos(rad) - v_pos.z * sin(rad);
    t.z = v_pos.y * sin(rad) + v_pos.z * cos(rad);

    v_pos = t;

    v_pos.z -= 20.0;

    // Make reaction on spectrum
    v_pos.z += value * dist;
    v_pos.y += value / 100.0;

    v_pos.x += sin(u_frame / 30.0 + v_pos.y / 4.0) * 1.2;
    v_pos.y += cos(u_frame / 20.0 + v_pos.z / 5.0) * 1.0;


    v_pos.x /= v_pos.z;
    v_pos.y /= v_pos.z;

    v_pos.x /= u_res.x / u_res.y;

    gl_Position = vec4(v_pos.xy, 0.0, 1.0);
    gl_PointSize = dist;
  }`,fragment:()=>`
  precision mediump float;
  uniform vec4 u_color;
  varying float v_frame;
  varying vec3 vv_pos;
  float hue2rgb(float f1, float f2, float hue) {
      if (hue < 0.0)
          hue += 1.0;
      else if (hue > 1.0)
          hue -= 1.0;
      float res;
      if ((6.0 * hue) < 1.0)
          res = f1 + (f2 - f1) * 6.0 * hue;
      else if ((2.0 * hue) < 1.0)
          res = f2;
      else if ((3.0 * hue) < 2.0)
          res = f1 + (f2 - f1) * ((2.0 / 3.0) - hue) * 6.0;
      else
          res = f1;
      return res;
  }

  vec3 hsl2rgb(vec3 hsl) {
      vec3 rgb;

      if (hsl.y == 0.0) {
          rgb = vec3(hsl.z); // Luminance
      } else {
          float f2;

          if (hsl.z < 0.5)
              f2 = hsl.z * (1.0 + hsl.y);
          else
              f2 = hsl.z + hsl.y - hsl.y * hsl.z;

          float f1 = 2.0 * hsl.z - f2;

          rgb.r = hue2rgb(f1, f2, hsl.x + (1.0/3.0));
          rgb.g = hue2rgb(f1, f2, hsl.x);
          rgb.b = hue2rgb(f1, f2, hsl.x - (1.0/3.0));
      }
      return rgb;
  }

  vec3 hsl2rgb(float h, float s, float l) {
      return hsl2rgb(vec3(h, s, l));
  }
  void main () {
    float dist = sqrt(vv_pos.x * vv_pos.x + vv_pos.y * vv_pos.y + vv_pos.z * vv_pos.z);
    float i_frame = mod(v_frame + dist * 20.0, 360.0);
    gl_FragColor = vec4(hsl2rgb((i_frame) / 360.0, 1.0, .5), 1.0);
  }`},i=async i=>{let a=i.appendChild(document.createElement(`canvas`)),o=i.appendChild(document.createElement(`canvas`));a.style.cssText=`position: absolute; inset: 0; width: 100%; height: 100%`,o.style.cssText=`${a.style.cssText}; filter: blur(4px); mix-blend-mode: screen`;let s=a.getContext(`webgl`),c=o.getContext(`2d`),l=t({fftSize:128,smoothing:.6}),u=new Uint8Array(l.frequencyBinCount),d=(t,n)=>{let r=s.createShader(t);if(s.shaderSource(r,n),s.compileShader(r),s.getShaderParameter(r,s.COMPILE_STATUS))return r;e.error(`shader compile error`,s.getShaderInfoLog(r)),s.deleteShader(r)},f=function(t,n){let r=s.createProgram();if(s.attachShader(r,t),s.attachShader(r,n),s.linkProgram(r),s.getProgramParameter(r,s.LINK_STATUS))return r;e.error(`program link error`,s.getProgramInfoLog(r)),s.deleteProgram(r)}(d(s.VERTEX_SHADER,r.vertex(15)),d(s.FRAGMENT_SHADER,r.fragment())),p=s.getAttribLocation(f,`a_pos`),m=s.getUniformLocation(f,`u_res`),h=s.getUniformLocation(f,`u_frame`),g=s.getUniformLocation(f,`u_spectrumValue`),_=[],v=s.createBuffer(),y=0,b=()=>{y++,l.getByteFrequencyData(u),s.uniform1iv(g,u),(a.width!==a.offsetWidth||a.height!==a.offsetHeight)&&(a.width=a.offsetWidth,a.height=a.offsetHeight,o.width=a.width,o.height=a.height,s.uniform2fv(m,[a.width,a.height]),s.viewport(0,0,a.width,a.height)),s.uniform1f(h,y),s.clear(s.COLOR_BUFFER_BIT),s.drawArrays(s.POINTS,0,_.length/3),c.drawImage(a,0,0)};s.clearColor(0,0,0,1),s.viewport(0,0,a.width,a.height),s.useProgram(f),s.uniform2fv(m,new Float32Array([a.width,a.height]));for(let e=0;e<3375;e++){let t=e%15,n=Math.floor(e/15)%15,r=Math.floor(e/225);t-=15/2-.5,n-=15/2-.5,r-=15/2-.5,_.push(t),_.push(n),_.push(r)}s.enableVertexAttribArray(p),s.bindBuffer(s.ARRAY_BUFFER,v),s.vertexAttribPointer(p,3,s.FLOAT,!1,0,0),s.bufferData(s.ARRAY_BUFFER,new Float32Array(_),s.STATIC_DRAW);let x=n(b);return()=>{x(),s.getExtension(`WEBGL_lose_context`)?.loseContext()}};export{i as init};