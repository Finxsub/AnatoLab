import {rotation,rotate,colors} from './render.js'
// Two render targets: shaded anatomy and a per-pixel part/material ID.
// The second pass shades contact edges from the actual depth buffer.
const meshVS=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
uniform vec3 center;
uniform mat3 camera;
uniform vec4 fit;
out vec3 N;
out vec3 point;
void main(){
  vec3 p=(pos-center)*camera;
  gl_Position=vec4(p.xy*fit.xy+fit.zw,-p.z/2600.,1.);
  N=normal*camera;
  point=pos;
}`
const meshFS=`#version 300 es
precision highp float;
in vec3 N;
in vec3 point;
uniform vec3 base;
uniform vec3 code;
layout(location=0) out vec4 shade;
layout(location=1) out vec4 pick;
void main(){
 vec3 n=normalize(N);
 n=n.z<0.?-n:n;
 float light=dot(n,normalize(vec3(-.55,.7,.62)));
 float spec=pow(max(dot(n,normalize(vec3(-.34,.42,1.))),0.),23.);
 float rim=pow(1.-n.z,3.);
 float t=round(code.b*255.);
 float f=point.x*1.73+point.y*.12+point.z*.78+sin(.11*point.y+.25*point.x);
 float fibers=(sin(f*3.)*.04+.035*cos(f*6.12)+.03*sin(f*1.07))/(1.+.55*fwidth(f));
 float noise=fract(sin(dot(floor(point.xy*2.+point.z),vec2(12.9898,78.233)))*43758.5453)-.5;
 float tex=t==4.||t==3.||t==2.?fibers*2.:t==0.?.043*noise+.015*sin(f)*cos(point.z):0.;
 vec3 col=base*(.69+.33*light+.06*n.z+tex)+vec3(.8,.9,1.)*(spec*(t==1.?.24:.087)+rim*.16);
 col+=base*max(dot(n,vec3(.65,-.24,.2)),0.)*.13;
 shade=vec4(col,1.);
 pick=vec4(code,1.);
}`
const passVS=`#version 300 es
out vec2 uv;
void main(){uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(uv*2.-1.,0.,1.);}`
const passFS=`#version 300 es
precision highp float;
in vec2 uv;
uniform highp sampler2D depthMap;
uniform sampler2D shadeMap;
uniform vec2 stepXY;
uniform float unit;
uniform int samples;
out vec4 color;
void main(){
 vec4 rgb=texture(shadeMap,uv);
 if(rgb.a<.5){color=vec4(0.);return;}
 float z=texture(depthMap,uv).r;
 float occ=0.;
 vec2 dir=vec2(.707,.707);
 for(int i=0;i<samples;i++){
  float r=.8+pow(float(i+1)/float(samples),1.68)*.04/stepXY.y;
  dir=mat2(-.737,.676,-.676,-.737)*dir;
  float dz=(z-texture(depthMap,uv+dir*stepXY*r).r)*unit;
  occ+=smoothstep(.4,1.8,dz/r)*(1.-smoothstep(.03,.18,dz*stepXY.y));
 }
 color=vec4(rgb.rgb*(1.-min(.6,1.5*occ/float(samples))),1.);
}`
function compile(gl,vs,fs,names){
 const p=gl.createProgram()
 for(let [kind,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(p,s);gl.deleteShader(s)
 }
 gl.linkProgram(p)
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
 let u={p}
 for(let n of names.split(' '))u[n]=gl.getUniformLocation(p,n)
 return u
}
export function graphics(cn){
 const gl=cn.getContext('webgl2',{antialias:false,alpha:true,premultipliedAlpha:true,powerPreference:'high-performance'})
 if(!gl||!gl.createShader)return
 const m=compile(gl,meshVS,meshFS,'camera center fit base code'),f=compile(gl,passVS,passFS,'shadeMap depthMap unit stepXY samples')
 const fb=gl.createFramebuffer(),textures=[0,1,2].map(()=>gl.createTexture())
 const cache=new WeakMap()
 let w=0,h=0,pixels,ids,types
 function setup(W,H){
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
  gl.viewport(0,0,W,H)
  if(W===w&&H===h)return
  w=W;h=H;pixels=new Uint8Array(w*h*4);ids=new Uint16Array(w*h);types=new Uint8Array(w*h)
  textures.forEach((t,i)=>{
   gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
   gl.texImage2D(gl.TEXTURE_2D,0,i===2?gl.DEPTH_COMPONENT24:gl.RGBA8,W,H,0,i===2?gl.DEPTH_COMPONENT:gl.RGBA,i===2?gl.UNSIGNED_INT:gl.UNSIGNED_BYTE,null)
   gl.framebufferTexture2D(gl.FRAMEBUFFER,i===2?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0)
  })
  gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1])
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Framebuffer not available')
 }
 function attach(o,move){
  let data=cache.get(o)
  if(!data){
   let vao=gl.createVertexArray();gl.bindVertexArray(vao)
   const bufs=[o.v,o.norm].map((a,i)=>{
    let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.DYNAMIC_DRAW)
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,0,0);return b
   })
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,o.idx,gl.STATIC_DRAW)
   data={vao,bufs,changed:false};cache.set(o,data)
  }
  gl.bindVertexArray(data.vao)
  if(move||data.changed){
   let {v,norm:n}=o
   if(move){
    let a=data.a??=new Float32Array(v.length),b=data.b??=new Float32Array(n.length)
    for(let i=0;i<v.length;i+=3){
     let q=move(v[i],v[i+1],v[i+2],n[i],n[i+1],n[i+2],o.mat)
     a[i]=q[0];a[i+1]=q[1];a[i+2]=q[2];b[i]=q[3];b[i+1]=q[4];b[i+2]=q[5]
    }
    v=a;n=b
   }
   gl.bindBuffer(gl.ARRAY_BUFFER,data.bufs[0]);gl.bufferSubData(gl.ARRAY_BUFFER,0,v)
   gl.bindBuffer(gl.ARRAY_BUFFER,data.bufs[1]);gl.bufferSubData(gl.ARRAY_BUFFER,0,n)
   data.changed=!!move
  }
 }
 function read(){
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);gl.readBuffer(gl.COLOR_ATTACHMENT1)
  gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
  for(let y=0;y<h;y++)for(let x=0,i=((h-y-1)*w)*4;x<w;x++,i+=4){ids[y*w+x]=pixels[i]+pixels[i+1]*256;types[y*w+x]=pixels[i+2]}
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null)
  return ids
 }
 return function draw(W,H,items,{target,yaw,pitch,roll,scale,ox,oy},fast){
  setup(W,H)
  const matrix=rotation(yaw,pitch,roll)
  gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.useProgram(m.p)
  gl.uniform3fv(m.center,target);gl.uniformMatrix3fv(m.camera,false,matrix)
  gl.uniform4f(m.fit,2*scale/W,2*scale/H,2*ox/W,-2*oy/H)
  items.forEach((ob,i)=>{
   for(let o of ob.mesh){
    if(!ob.show(o.mat))continue
    attach(o,ob.move)
    let color=colors[ob.active?5:ob.paint(o.mat)]
    gl.uniform3f(m.base,color[0]/255,color[1]/255,color[2]/255)
    gl.uniform3f(m.code,((i+1)&255)/255,((i+1)>>8)/255,o.mat/255)
    gl.drawElements(gl.TRIANGLES,o.idx.length,gl.UNSIGNED_SHORT,0)
   }
  })
  gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST)
  gl.useProgram(f.p);gl.uniform1i(f.shadeMap,0);gl.uniform1i(f.depthMap,2)
  gl.uniform1f(f.unit,5200*scale);gl.uniform2f(f.stepXY,1/W,1/H);gl.uniform1i(f.samples,fast?5:24)
  gl.drawArrays(gl.TRIANGLES,0,3)
  return {read,which:ids,types,project(p){const [x,y,z]=rotate(matrix,p[0]-target[0],p[1]-target[1],p[2]-target[2]);return [W/2+ox+x*scale,H/2+oy-y*scale,z*scale]}}
 }
}
