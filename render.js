// Orthographic triangle rasterizer. Model coordinates in mm, anterior = +Z.
export const rad=Math.PI/180, clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const center=(a,b)=>a.map((x,i)=>(x+b[i])/2)
export function geometry(data,parts){
 const out=[]
 for(let [mat,start,n,f] of parts){
 const v=new Float32Array(new Int16Array(data,start*2,n*3)), idx=new Uint16Array(data,(start+n*3)*2,f*3),norm=new Float32Array(n*3)
 for(let i=0;i<v.length;i++)v[i]/=16
 for(let i=0;i<idx.length;i+=3){
  let a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2],x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2],u=v[c]-v[a],w=v[c+1]-v[a+1],q=v[c+2]-v[a+2]
  let nx=y*q-z*w,ny=z*u-x*q,nz=x*w-y*u
  for(let j of [a,b,c]){norm[j]+=nx;norm[j+1]+=ny;norm[j+2]+=nz}
 }
 for(let i=0;i<v.length;i+=3){let s=1/(Math.hypot(norm[i],norm[i+1],norm[i+2])||1);norm[i]*=s;norm[i+1]*=s;norm[i+2]*=s}
 out.push({v,idx,norm,mat,buf:new Float32Array(n*5)})
 }return out
}
export function rotation(yaw,pitch,roll=0){
 const a=Math.cos(yaw*rad),b=Math.sin(yaw*rad),c=Math.cos(pitch*rad),d=Math.sin(pitch*rad),e=Math.cos(roll*rad),f=Math.sin(roll*rad)
 return [a*e-b*d*f,-c*f,b*e+a*d*f,a*f+b*d*e,c*e,b*f-a*d*e,-b*c,d,a*c]
}
export function rotate(m,x,y,z){return [x*m[0]+y*m[1]+z*m[2],x*m[3]+y*m[4]+z*m[5],x*m[6]+y*m[7]+z*m[8]]}
export const colors=[[245,219,185],[131,190,211],[219,213,184],[241,221,207],[204,65,55],[255,112,80],[235,185,86],[166,135,247],[59,169,157],[209,222,229],[208,54,58],[99,157,212],[95,115,143]]
export function raster(W,H,items,view,hi=true,buffer={}){
 const {target,scale:S,yaw,pitch,roll=0,ox=0,oy=0}=view,M=rotation(yaw,pitch,roll),X=W/2+ox,Y=H/2+oy
 let L=W*H
 if(buffer.depth?.length!==L)Object.assign(buffer,{depth:new Float32Array(L),which:new Uint16Array(L),light:new Float32Array(L),type:new Uint8Array(L),grain:new Float32Array(L),pixels:new Uint8ClampedArray(L*4)})
 const {depth:Z,which:I,light:B,type:T,grain:G,pixels:P}=buffer
 Z.fill(-1e6);I.fill(0);P.fill(0)
 function project(p){
  let [x,y,z]=rotate(M,p[0]-target[0],p[1]-target[1],p[2]-target[2]);return [X+S*x,Y-S*y,z*S]
 }
 for(let num=0;num<items.length;num++){
  let {mesh,move,show,paint,active}=items[num]
  if(!mesh)continue
  for(let {v,idx,norm,mat,buf:b} of mesh){
   if(show&&!show(mat))continue
   const color=active?5:paint?.(mat)??mat
   for(let i=0,j=0;i<v.length;i+=3,j+=5){
    let x=v[i],y=v[i+1],z=v[i+2],nx=norm[i],ny=norm[i+1],nz=norm[i+2]
    let noise=x*1.8+.16*y+z*.85+Math.sin(y*.13+x*.21)
    if(move){let a=move(x,y,z,nx,ny,nz,mat);x=a[0];y=a[1];z=a[2];nx=a[3];ny=a[4];nz=a[5]}
    x-=target[0];y-=target[1];z-=target[2]
    b[j]=X+(x*M[0]+y*M[1]+z*M[2])*S;b[j+1]=Y-(x*M[3]+y*M[4]+z*M[5])*S;b[j+2]=(x*M[6]+y*M[7]+z*M[8])*S
    let u=nx*M[0]+ny*M[1]+nz*M[2],w=nx*M[3]+ny*M[4]+nz*M[5],t=nx*M[6]+ny*M[7]+nz*M[8]
    let d=(-.54*u+.61*w+.58*t)*(t<-.08?-1:1),spec=Math.max(0,-.32*u+.38*w+.868*t)
    b[j+3]=.69+.31*d+.065*Math.abs(t)+.1*Math.pow(1-Math.abs(t),4)+(mat===1?.19:.053)*Math.pow(spec,22)
    b[j+4]=noise
   }
   for(let k=0;k<idx.length;k+=3){
    let a=idx[k]*5,c=idx[k+1]*5,d=idx[k+2]*5,x0=b[a],y0=b[a+1],x1=b[c],y1=b[c+1],x2=b[d],y2=b[d+1]
    let l=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),r=Math.min(W-1,Math.floor(Math.max(x0,x1,x2)))
    if(l>r)continue
    let top=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),bt=Math.min(H-1,Math.floor(Math.max(y0,y1,y2)))
    if(top>bt)continue
    let dx=x1-x0,dy=y1-y0,ex=x2-x0,ey=y2-y0,det=dx*ey-dy*ex
    if(!det)continue
    let du=ey/det,dv=-dy/det,zu=b[c+2]-b[a+2],zv=b[d+2]-b[a+2]
    for(let y=top;y<=bt;y++){
     let u=(l-x0)*du-(y-y0)*ex/det,vv=(l-x0)*dv+(y-y0)*dx/det
     for(let x=l,p=y*W+l;x<=r;x++,p++,u+=du,vv+=dv){
      if(u<-.00001||vv<-.00001||u+vv>1.00001)continue
      let z=b[a+2]+u*zu+vv*zv
      if(z<=Z[p])continue
      Z[p]=z;I[p]=num+1;T[p]=color
      B[p]=b[a+3]*(1-u-vv)+b[c+3]*u+b[d+3]*vv
      G[p]=b[a+4]*(1-u-vv)+b[c+4]*u+b[d+4]*vv
     }
    }
   }
  }
 }
 // Depth-dependent contact shading at several scales, plus fibrous and porous material detail.
 const offs=[],ds=[]
 for(let i=0;i<(hi?32:9);i++){
  let a=i*2.4,s=1+Math.pow((i+.5)/(hi?32:9),1.75)*Math.min(W,H)*.064
  offs.push(Math.round(s*Math.cos(a))+W*Math.round(s*Math.sin(a)));ds.push(s)
 }
 for(let p=0;p<L;p++){
  if(!I[p])continue
  let ao=0,z=Z[p],t=T[p],c=colors[t]
  for(let i=0;i<offs.length;i++){
   let h=Z[p+offs[i]]-z
   if(h>ds[i]*.45)ao+=Math.min(1,h/(ds[i]+1)-.35)*Math.max(0,1-h/(W*.16))
  }
  ao=Math.min(.62,ao*1.7/offs.length)
  let grain=(((p*16807)^(p*88937>>>4)^(p*p*13))&255)/255-.5
  let f=G[p],fiber= t===4||t===3||t===2
  let b=B[p]*(1-ao)+(hi?grain*(t===0?.067:.036):0)
  if(fiber)b+=.042*Math.sin(f*3)+.03*Math.cos(f*6.12)+.024*Math.sin(f*1.07)
  if(t===0)b+=.013*Math.sin(f)*Math.cos(z*.48)+.012*Math.sin(f*.18+z*.09)
  let shine=Math.max(0,b-.94)*(t===1?170:t===4?109:70)
  P[p*4]=c[0]*b+shine;P[p*4+1]=c[1]*b+shine-ao*12;P[p*4+2]=c[2]*b+shine+Math.max(0,1-b)*9-ao*19;P[p*4+3]=255
 }
 return {pixels:P,which:I,types:T,depth:Z,project}
}
