// Tẩy nhãn: chỉ vùng nhìn thấy trong một khung hình, rồi lấp màu từ viền vào.
import sharp from 'sharp'; import {luoi} from './luoi.mjs';
const W=720,H=420,S=2048;
export async function tay(name,marks,out){
  const {pos,uv,size}=luoi(`goc/${name}/meshes/model.obj`),R=Math.hypot(...size)/2,ctr=[0,size[1]/2,0],n=pos.length/9;
  const {data:px}=await sharp(`goc/${name}/materials/textures/texture.png`,{limitInputPixels:false}).resize(S,S).removeAlpha().raw().toBuffer({resolveWithObject:true});
  const cover=new Int32Array(S*S).fill(-1),mask=new Uint8Array(S*S);
  const each=(P,w,h,f)=>{const x0=Math.max(0,Math.floor(Math.min(P[0],P[2],P[4]))),x1=Math.min(w-1,Math.ceil(Math.max(P[0],P[2],P[4]))),y0=Math.max(0,Math.floor(Math.min(P[1],P[3],P[5]))),y1=Math.min(h-1,Math.ceil(Math.max(P[1],P[3],P[5])));
    const d=(P[2]-P[0])*(P[5]-P[1])-(P[4]-P[0])*(P[3]-P[1]);if(!d)return;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const X=x+.5,Y=y+.5,b=((X-P[0])*(P[5]-P[1])-(P[4]-P[0])*(Y-P[1]))/d,c=((P[2]-P[0])*(Y-P[1])-(X-P[0])*(P[3]-P[1]))/d,a=1-b-c;if(a>-.02&&b>-.02&&c>-.02)f(x,y,a,b,c);}};
  const UV=t=>[0,1,2].flatMap(k=>[uv[t*6+k*2]*S,uv[t*6+k*2+1]*S]);
  for(let t=0;t<n;t++)each(UV(t),S,S,(x,y)=>cover[y*S+x]=t);
  for(const m of marks){
    const flip=size[0]>size[2]?90:0,A=(m.v[0]+flip)*Math.PI/180,Pp=m.v[1]*Math.PI/180,D=R*(m.z??2.2),eye=[ctr[0]+D*Math.sin(Pp)*Math.sin(A),ctr[1]+D*Math.cos(Pp),ctr[2]+D*Math.sin(Pp)*Math.cos(A)];
    const nrm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    const f=nrm(ctr.map((c,i)=>c-eye[i])),r=nrm(cr(f,[0,1,0])),u=cr(r,f),F=H/2/Math.tan(14*Math.PI/180);
    const pr=(x,y,z)=>{const e=[x-eye[0],y-eye[1],z-eye[2]],d=dt(e,f);return [W/2+F*dt(e,r)/d,H/2-F*dt(e,u)/d,d];};
    const Z=new Float32Array(W*H).fill(1e9),Q=[];for(let t=0;t<n;t++){const q=[0,1,2].map(k=>pr(...pos.slice(t*9+k*3,t*9+k*3+3)));Q.push(q);each(q.flatMap(p=>[p[0],p[1]]),W,H,(x,y,a,b,c)=>{const d=a*q[0][2]+b*q[1][2]+c*q[2][2];if(d<Z[y*W+x])Z[y*W+x]=d;});}
    const [x0,y0,x1,y1]=m.r;
    for(let t=0;t<n;t++){const q=Q[t];if(q.every(p=>p[0]<x0)||q.every(p=>p[0]>x1)||q.every(p=>p[1]<y0)||q.every(p=>p[1]>y1))continue;
      each(UV(t),S,S,(x,y,a,b,c)=>{const p=pr(...[0,1,2].map(k=>a*pos[t*9+k]+b*pos[t*9+3+k]+c*pos[t*9+6+k]));if(p[0]<x0||p[0]>x1||p[1]<y0||p[1]>y1)return;const X=p[0]|0,Y=p[1]|0;if(p[2]>Z[Y*W+X]+.004)return;
        if(m.bright){const i=(y*S+x)*3,mx=Math.max(px[i],px[i+1],px[i+2]),mn=Math.min(px[i],px[i+1],px[i+2]);if(mx<m.bright||mx-mn>mx*.38)return;}mask[y*S+x]=m.bright?2:1;});}
  }
  for(let k=0;k<4;k++){const o=mask.slice();for(let y=1;y<S-1;y++)for(let x=1;x<S-1;x++){const i=y*S+x;if(!o[i]&&(k<2||o[i-1]===2||o[i+1]===2||o[i-S]===2||o[i+S]===2))mask[i]=o[i-1]||o[i+1]||o[i-S]||o[i+S];}}
  const L=[];for(let i=0;i<S*S;i++)if(mask[i]&&cover[i]>=0)L.push(i);
  const v=new Float32Array(S*S*3);for(let i=0;i<v.length;i++)v[i]=px[i];
  // khởi tạo bằng trung bình viền rồi lặp cho mượt
  const ok=i=>i>=0&&i<S*S&&cover[i]>=0;let done=new Uint8Array(S*S);for(const i of L)done[i]=1;let left=L.slice();
  while(left.length){const nx=[],set=[];for(const i of left){let s=[0,0,0],c=0;for(const j of [i-1,i+1,i-S,i+S])if(ok(j)&&!done[j]){s[0]+=v[j*3];s[1]+=v[j*3+1];s[2]+=v[j*3+2];c++;}c?set.push([i,s.map(q=>q/c)]):nx.push(i);}if(!set.length)break;for(const [i,s] of set){v[i*3]=s[0];v[i*3+1]=s[1];v[i*3+2]=s[2];done[i]=0;}left=nx;}
  for(let it=0;it<1500;it++)for(const i of L){for(let k=0;k<3;k++){let s=0,c=0;for(const j of [i-1,i+1,i-S,i+S])if(ok(j)){s+=v[j*3+k];c++;}if(c)v[i*3+k]+=1.85*(s/c-v[i*3+k]);}}
  for(const i of L){const g=(Math.random()-.5)*5;for(let k=0;k<3;k++)px[i*3+k]=Math.max(0,Math.min(255,v[i*3+k]+g));}
  await sharp(px,{raw:{width:S,height:S,channels:3}}).png({compressionLevel:3}).toFile(out);return L.length;
}
