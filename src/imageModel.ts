export type Format='image/webp'|'image/jpeg'|'image/png';
export type Recipe={format:Format;width:number;height:number;mode:'fit'|'cover';quality:number;background:string;position:number;prefix:string;targetKB?:number};
export const presets:Record<string,Recipe>={
 web:{format:'image/webp',width:1600,height:1600,mode:'fit',quality:82,background:'#ffffff',position:50,prefix:''},
 catalog:{format:'image/webp',width:1200,height:1200,mode:'cover',quality:85,background:'#ffffff',position:50,prefix:'catalogo-'},
 social:{format:'image/jpeg',width:1080,height:1350,mode:'cover',quality:90,background:'#ffffff',position:50,prefix:'social-'},
 original:{format:'image/png',width:0,height:0,mode:'fit',quality:100,background:'#ffffff',position:50,prefix:''}
};
export const extension=(format:Format)=>format==='image/jpeg'?'jpg':format.split('/')[1];
export function dimensions(w:number,h:number,r:Recipe){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w*h>40000000)throw Error('Immagine troppo grande o non valida.');
 for(const d of [r.width,r.height])if(!Number.isInteger(d)||d<0||d>8192)throw Error('Dimensioni consentite: 0–8192 px.');
 if(r.mode==='cover'&&(!r.width||!r.height))throw Error('Per ritagliare indica larghezza e altezza.');
 const ratio=Math.min(1,r.width?r.width/w:1,r.height?r.height/h:1);
 const width=r.mode==='cover'?r.width:Math.max(1,Math.round(w*ratio)),height=r.mode==='cover'?r.height:Math.max(1,Math.round(h*ratio));
 if(width*height>40000000)throw Error('Output troppo grande.');
 return {width,height};
}
export function outputName(name:string,r:Recipe,index:number){
 const clean=(v:string)=>v.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,70);
 return (clean(r.prefix)?clean(r.prefix)+'-':'')+String(index+1).padStart(2,'0')+'-'+(clean(name.replace(/\.[^.]+$/,''))||'immagine')+'.'+extension(r.format);
}
export function qualitySteps(quality:number,targetKB=0){
 if(!Number.isFinite(quality)||quality<1||quality>100||!Number.isInteger(targetKB)||targetKB<0||targetKB>20480)throw Error('Peso obiettivo: da 0 a 20480 KB.');
 if(!targetKB)return [quality];
 const floor=Math.min(quality,20);
 return [...new Set(Array.from({length:6},(_,i)=>Math.round(quality-(quality-floor)*i/5)))];
}
export async function encodeForTarget(encode:(quality:number)=>Promise<Blob>,quality:number,targetKB=0){
 let best:{blob:Blob;quality:number}|undefined;
 for(const q of qualitySteps(quality,targetKB)){
  const blob=await encode(q);
  if(!best||blob.size<best.blob.size)best={blob,quality:q};
  if(!targetKB||blob.size<=targetKB*1024)return {blob,quality:q,targetMet:true};
 }
 return {...best!,targetMet:false};
}
export async function processImage(file:File,r:Recipe,index:number){
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>20*1024*1024)throw Error('Usa PNG, JPG o WebP fino a 20 MB.');
 if(!['image/png','image/jpeg','image/webp'].includes(r.format)||!Number.isFinite(r.quality)||r.quality<1||r.quality>100||!/^#[0-9a-f]{6}$/i.test(r.background)||!Number.isFinite(r.position)||r.position<0||r.position>100)throw Error('Impostazioni non valide.');
 const url=URL.createObjectURL(file),img=new Image();let canvas:HTMLCanvasElement|undefined;
 try{
  img.src=url;await img.decode();
  const originalWidth=img.naturalWidth,originalHeight=img.naturalHeight,{width,height}=dimensions(originalWidth,originalHeight,r);
  canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas non disponibile.');
  if(r.format==='image/jpeg'){ctx.fillStyle=r.background;ctx.fillRect(0,0,width,height)}
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  if(r.mode==='cover'){const scale=Math.max(width/originalWidth,height/originalHeight);const dw=originalWidth*scale,dh=originalHeight*scale;ctx.drawImage(img,(width-dw)*r.position/100,(height-dh)*r.position/100,dw,dh)}
  else ctx.drawImage(img,0,0,width,height);
  const c=canvas;const encode=(quality:number)=>new Promise<Blob>((resolve,reject)=>c.toBlob(b=>{if(!b)reject(Error('Esportazione non riuscita.'));else if(b.type!==r.format)reject(Error('Il browser non supporta questo formato in esportazione.'));else resolve(b)},r.format,quality/100));
  const result=await encodeForTarget(encode,r.quality,r.format==='image/png'?0:r.targetKB??0);
  return {...result,name:outputName(file.name,r,index),width,height,originalWidth,originalHeight};
 }finally{URL.revokeObjectURL(url);img.removeAttribute('src');if(canvas){canvas.width=0;canvas.height=0}}
}
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
export function crc32(bytes:Uint8Array){let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
export async function makeZip(files:{name:string;blob:Blob}[]){
 if(!files.length||files.length>30||files.reduce((s,f)=>s+f.blob.size,0)>150*1024*1024)throw Error('Archivio troppo grande.');
 const enc=new TextEncoder(),parts:BlobPart[]=[],central:BlobPart[]=[];let offset=0,centralSize=0;
 for(const f of files){const name=enc.encode(f.name),bytes=new Uint8Array(await f.blob.arrayBuffer()),crc=crc32(bytes);
 const local=new Uint8Array(30+name.length),l=new DataView(local.buffer);l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(6,0x0800,true);l.setUint16(12,33,true);l.setUint32(14,crc,true);l.setUint32(18,bytes.length,true);l.setUint32(22,bytes.length,true);l.setUint16(26,name.length,true);local.set(name,30);
 const c=new Uint8Array(46+name.length),v=new DataView(c.buffer);v.setUint32(0,0x02014b50,true);v.setUint16(4,20,true);v.setUint16(6,20,true);v.setUint16(8,0x0800,true);v.setUint16(14,33,true);v.setUint32(16,crc,true);v.setUint32(20,bytes.length,true);v.setUint32(24,bytes.length,true);v.setUint16(28,name.length,true);v.setUint32(42,offset,true);c.set(name,46);
 parts.push(local,f.blob);central.push(c);offset+=local.length+bytes.length;centralSize+=c.length;
 }
 const end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);
 return new Blob([...parts,...central,end],{type:'application/zip'});
}
