import fs from 'node:fs';import sharp from 'sharp';import {Document,NodeIO} from '@gltf-transform/core';import {weld,reorder,simplify} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptSimplifier} from 'meshoptimizer';
import {MAU} from './mau.mjs';import {tay} from './tay.mjs';import {luoi} from './luoi.mjs';import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';
if(isMainThread){const pick=process.argv.slice(2);const list=MAU.filter(m=>!pick.length||pick.includes(m.id));fs.mkdirSync('ra',{recursive:true});
 await Promise.all(list.map(m=>new Promise((ok,no)=>{const w=new Worker(new URL(import.meta.url),{workerData:m.id});w.on('message',x=>console.log(x));w.on('error',no);w.on('exit',ok);})));
}else{const m=MAU.find(x=>x.id===workerData);const n=await tay(m.goc,m.marks,`ra/${m.id}.png`);
 const g=luoi(`goc/${m.goc}/meshes/model.obj`),d=new Document();d.getLogger=()=>({debug(){},info(){},warn(){},error(){}});const b=d.createBuffer();
 Object.assign(d.getRoot().getAsset(),{copyright:'Google Scanned Objects (c) 2020 Google LLC, CC BY 4.0. Edited: brand marks removed, resized.',generator:'nguyenphattai.id.vn'});
 const img=await sharp(`ra/${m.id}.png`).jpeg({quality:84,mozjpeg:true,chromaSubsampling:'4:4:4'}).toBuffer();
 const mat=d.createMaterial('giay').setBaseColorTexture(d.createTexture('mau').setImage(img).setMimeType('image/jpeg')).setRoughnessFactor(m.rough).setMetallicFactor(0);
 const acc=(t,a)=>d.createAccessor().setType(t).setArray(new Float32Array(a)).setBuffer(b);
 const p=d.createPrimitive().setMaterial(mat).setAttribute('POSITION',acc('VEC3',g.pos)).setAttribute('NORMAL',acc('VEC3',g.nor)).setAttribute('TEXCOORD_0',acc('VEC2',g.uv));
 d.createScene().addChild(d.createNode('giay').setMesh(d.createMesh().addPrimitive(p)));await MeshoptEncoder.ready;await MeshoptSimplifier.ready;await d.transform(weld(),simplify({simplifier:MeshoptSimplifier,ratio:Math.min(1,6500/(g.pos.length/3/6*1.18)),error:.0006}),reorder({encoder:MeshoptEncoder}));
 const bin=await new NodeIO().writeBinary(d);fs.writeFileSync(`ra/${m.id}.glb`,bin);
 parentPort.postMessage(`${m.id} tẩy ${n} điểm ảnh, ${Math.round(bin.length/1024)} KB (ảnh ${Math.round(img.length/1024)}), ${g.size.map(x=>(x*100).toFixed(1)).join(' x ')} cm`);}
