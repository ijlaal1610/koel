import{C as e,_ as t,d as n,f as r,g as i,p as a,t as o,y as s}from"./three.module-DjXMmAHh.js";import{t as c}from"./pixelRatio-p4UBfrp6.js";import{n as l,t as u}from"./frameLoop-C7y_7MAx.js";var d={vertex:`
        varying float x;
        varying float y;
        varying float z;
        varying vec3 vUv;
        uniform float u_time;
        uniform float u_amplitude;
        uniform float[64] u_data_arr;
        void main() {
          vUv = position;
          x = abs(position.x);
          y = abs(position.y);
          float floor_x = round(x);
          float floor_y = round(y);
          float x_multiplier = (64.0 - x) / 4.0;
          float y_multiplier = (64.0 - y) / 4.0;
          z = sin(u_data_arr[int(floor_x)] / 40.0 + u_data_arr[int(floor_y)] / 40.0) * u_amplitude;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x, position.y, z, 1.0);
        }
    `,fragment:`
        varying float x;
        varying float y;
        varying float z;
        varying vec3 vUv;
        uniform float u_time;
        uniform float[64] u_data_arr;
        void main() {
          // gl_FragColor = vec4((u_data_arr[32])/205.0, 0, (u_data_arr[8])/205.0, 1.0);
          gl_FragColor = vec4((64.0 - abs(x)) / 32.0, (32.0 - abs(y)) / 32.0, (abs(x + y) / 2.0) / 32.0, 1.0);
        }
    `},f=[{rotation:{x:-Math.PI/2},scale:2,position:{x:0,y:40,z:10}},{rotation:{x:Math.PI/2},scale:2,position:{x:0,y:-40,z:10}},{rotation:{y:Math.PI/2},scale:2,position:{x:40,y:0,z:10}},{rotation:{y:-Math.PI/2},scale:2,position:{x:-40,y:0,z:10}},{rotation:{x:-Math.PI/2},scale:2,position:{x:0,y:40,z:-118}},{rotation:{x:Math.PI/2},scale:2,position:{x:0,y:-40,z:-118}},{rotation:{y:Math.PI/2},scale:2,position:{x:40,y:0,z:-118}},{rotation:{y:-Math.PI/2},scale:2,position:{x:-40,y:0,z:-118}}],p=p=>{let m={u_time:{type:`f`,value:2},u_amplitude:{type:`f`,value:4},u_data_arr:{type:`float[64]`,value:new Uint8Array}},h=l({fftSize:1024}),g=new Uint8Array(h.frequencyBinCount),_=p.clientWidth,v=p.clientHeight,y=new i,b=new o(11184810);b.castShadow=!1;let x=new s(16777215);x.intensity=.9,x.position.set(-10,40,20),x.castShadow=!0;let S=new r(85,_/v,1,1e3);S.position.z=80;let C=new e;C.setPixelRatio(c()),C.setSize(_,v),C.setClearAlpha(0),p.appendChild(C.domElement);let w=new a(64,64,64,64),T=new t({uniforms:m,vertexShader:d.vertex,fragmentShader:d.fragment,wireframe:!0});f.forEach(e=>{let t=new n(w,T);e.rotation.x===void 0?t.rotation.y=e.rotation.y:t.rotation.x=e.rotation.x,t.scale.x=e.scale,t.scale.y=e.scale,t.scale.z=e.scale,t.position.x=e.position.x,t.position.y=e.position.y,t.position.z=e.position.z,y.add(t)}),y.add(b),y.add(x);let E=()=>{h.getByteFrequencyData(g),m.u_data_arr.value=g,S.rotation.z+=.001,C.render(y,S)},D=()=>{let e=p.clientWidth,t=p.clientHeight;C.setPixelRatio(c()),C.setSize(e,t),S.aspect=e/t,S.updateProjectionMatrix()},O=e=>{let t=S.position.z+e.deltaY/100;S.position.z=Math.min(Math.max(t,0),256)};window.addEventListener(`resize`,D),document.addEventListener(`wheel`,O);let k=u(E);return()=>{k(),C.domElement.remove(),C.dispose(),C.forceContextLoss(),window.removeEventListener(`resize`,D),document.removeEventListener(`wheel`,O)}};export{p as init};