import{C as e,_ as t,a as n,d as r,f as i,g as a,i as o,p as s,t as c,y as l}from"./three.module-DjXMmAHh.js";import{t as u}from"./pixelRatio-p4UBfrp6.js";import{n as d,t as f}from"./frameLoop-C7y_7MAx.js";var p=class{scene;fov;container;camera;clock;renderer;uniforms;onWindowResize;onDocumentWheel;constructor(t,r=36){this.container=t,this.fov=r,this.camera=new i(this.fov,this.container.clientWidth/this.container.clientHeight,1,1e3),this.camera.position.z=128,this.clock=new o,this.scene=new a,this.uniforms={u_time:{type:`f`,value:1},colorB:{type:`vec3`,value:new n(16773120)},colorA:{type:`vec3`,value:new n(16777215)}},this.renderer=new e({antialias:!0}),this.renderer.setPixelRatio(u()),this.renderer.setSize(this.container.clientWidth,this.container.clientHeight),t.appendChild(this.renderer.domElement);let s=new c(16777215,.7);s.castShadow=!1,this.scene.add(s);let d=new l(16777215,.55);d.castShadow=!0,d.position.set(0,80,10),this.scene.add(d),this.onWindowResize=()=>{this.camera.aspect=this.container.clientWidth/this.container.clientHeight,this.camera.updateProjectionMatrix(),this.renderer.setPixelRatio(u()),this.renderer.setSize(this.container.clientWidth,this.container.clientHeight)},this.onDocumentWheel=e=>{let t=this.camera.position.z+e.deltaY/100;this.camera.position.z=Math.min(Math.max(t,84),256)},window.addEventListener(`resize`,this.onWindowResize,!1),document.addEventListener(`wheel`,this.onDocumentWheel,!1)}render(){this.uniforms.u_time.value+=this.clock.getDelta(),this.renderer.render(this.scene,this.camera)}destroy(){window.removeEventListener(`resize`,this.onWindowResize,!1),document.removeEventListener(`wheel`,this.onDocumentWheel,!1),this.renderer.domElement.remove(),this.renderer.dispose(),this.renderer.forceContextLoss()}},m={vertex:`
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
      z = sin(u_data_arr[int(floor_x)] / 50.0 + u_data_arr[int(floor_y)] / 20.0) * u_amplitude * 2.0;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x, position.y, z, 1.0);
    }
  `,fragment:`
    varying float x;
    varying float y;
    varying float z;
    varying vec3 vUv;
    uniform float u_time;
    void main() {
      gl_FragColor = vec4((32.0 - abs(x)) / 32.0, (32.0 - abs(y)) / 32.0, (abs(x + y) / 2.0) / 32.0, 1.0);
    }
  `},h=e=>{let n=new p(e),i=d({fftSize:512}),a=new Uint8Array(i.frequencyBinCount),o={u_time:{type:`f`,value:1},u_amplitude:{type:`f`,value:3},u_data_arr:{type:`float[64]`,value:a}},c=new s(64,64,64,64),l=new t({uniforms:o,vertexShader:m.vertex,fragmentShader:m.fragment,wireframe:!0}),u=new r(c,l);u.rotation.x=-Math.PI/2+Math.PI/4,u.scale.x=2,u.scale.y=2,u.scale.z=2,u.position.y=8,n.scene.add(u);let h=f(()=>{i.getByteFrequencyData(a),n.render()});return()=>{h(),n.destroy()}};export{h as init};