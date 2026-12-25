// Đọc OBJ của Google, xoay y lên trên, đặt giữa sàn. Trả về tam giác, uv, pháp tuyến mượt.
import fs from 'node:fs';
export function luoi(file,rotate=0){
  const V=[],T=[],pos=[],uv=[];
  for(const l of fs.readFileSync(file,'utf8').split('\n')){
    if(l.startsWith('v ')){const [,x,y,z]=l.split(/\s+/).map(Number);V.push([x,z,-y]);}
    else if(l.startsWith('vt ')){const [,u,v]=l.split(/\s+/).map(Number);T.push([u,1-v]);}
    else if(l.startsWith('f ')){const c=l.trim().split(/\s+/).slice(1).map(s=>s.split('/').map(n=>+n-1)); for(let i=1;i<c.length-1;i++) for(const k of [c[0],c[i],c[i+1]]){pos.push(...V[k[0]]);uv.push(...T[k[1]]);}}
  }
  const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],c=Math.cos(rotate),s=Math.sin(rotate);
  for(let i=0;i<pos.length;i+=3){const x=pos[i],z=pos[i+2];pos[i]=c*x+s*z;pos[i+2]=-s*x+c*z;for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],pos[i+k]);hi[k]=Math.max(hi[k],pos[i+k]);}}
  const mid=[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2];for(let i=0;i<pos.length;i++)pos[i]-=mid[i%3];
  const N=new Map(),key=i=>`${pos[i].toFixed(6)},${pos[i+1].toFixed(6)},${pos[i+2].toFixed(6)}`;
  for(let i=0;i<pos.length;i+=9){const a=[0,1,2].map(k=>pos[i+3+k]-pos[i+k]),b=[0,1,2].map(k=>pos[i+6+k]-pos[i+k]),n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    for(const j of [i,i+3,i+6]){const k=key(j),m=N.get(k)??[0,0,0];N.set(k,m.map((v,q)=>v+n[q]));}}
  const nor=[];for(let i=0;i<pos.length;i+=3){const n=N.get(key(i)),l=Math.hypot(...n)||1;nor.push(...n.map(v=>v/l));}
  return {pos,uv,nor,size:[hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]]};
}
