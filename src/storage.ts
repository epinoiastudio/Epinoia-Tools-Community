import type {Quote} from './model';
import type {WorkEntry} from './archiveModel';
import {validatePlan} from './workspaceModel';
const DB='epinoia-tools-community-v1';
async function open(){return new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open(DB,2);r.onupgradeneeded=()=>{const db=r.result;if(!db.objectStoreNames.contains('quotes'))db.createObjectStore('quotes',{keyPath:'id'});if(!db.objectStoreNames.contains('works')){const store=db.createObjectStore('works',{keyPath:'id'});try{const raw=localStorage.getItem('epinoia-tools-community-plan-v1');if(raw){const data=validatePlan(JSON.parse(raw));const entry:WorkEntry={schema:1,id:'legacy-plan-v1',kind:'planner',name:(data.name.trim()||'Piano salvato').slice(0,120),updatedAt:new Date().toISOString(),data};store.add(entry)}}catch{/* keep original legacy copy untouched */}}};r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();resolve(r.result)};r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Archivio bloccato'))})}
export async function listDrafts(){const db=await open();try{return await new Promise<Quote[]>((resolve,reject)=>{const r=db.transaction('quotes').objectStore('quotes').getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}finally{db.close()}}
async function write(action:(s:IDBObjectStore)=>void,store='quotes'){const db=await open();try{await new Promise<void>((resolve,reject)=>{const tx=db.transaction(store,'readwrite');action(tx.objectStore(store));tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}finally{db.close()}}
export const saveDraft=(q:Quote)=>write(s=>{s.put({...q,updatedAt:new Date().toISOString()})});
export const deleteDraft=(id:string)=>write(s=>{s.delete(id)});
export const clearDrafts=()=>write(s=>{s.clear()});
export async function listWorks(){const db=await open();try{return await new Promise<WorkEntry[]>((resolve,reject)=>{const r=db.transaction('works').objectStore('works').getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}finally{db.close()}}
export const saveWork=(w:WorkEntry)=>write(s=>{s.put(w)},'works');
export async function deleteWork(id:string){await write(s=>{s.delete(id)},'works');if(id==='legacy-plan-v1')try{localStorage.removeItem('epinoia-tools-community-plan-v1')}catch{/* browser may deny access to legacy storage */}}
export function download(blob:Blob,name:string){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
export async function logoFromFile(file:File){if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>10*1024*1024)throw Error('Scegli un PNG, JPEG o WebP fino a 10 MB.');const u=URL.createObjectURL(file);try{const img=new Image();img.src=u;await img.decode();if(!img.width||!img.height||img.width*img.height>40000000)throw Error('Immagine troppo grande');const ratio=Math.min(1,800/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*ratio));c.height=Math.max(1,Math.round(img.height*ratio));const ctx=c.getContext('2d');if(!ctx)throw Error('Immagine non supportata');ctx.drawImage(img,0,0,c.width,c.height);let data=c.toDataURL('image/png');while(data.length>2800000&&Math.max(c.width,c.height)>1){const next=document.createElement('canvas');next.width=Math.max(1,Math.floor(c.width*.8));next.height=Math.max(1,Math.floor(c.height*.8));const n=next.getContext('2d');if(!n)throw Error('Immagine non supportata');n.drawImage(c,0,0,next.width,next.height);c.width=next.width;c.height=next.height;ctx.drawImage(next,0,0);data=c.toDataURL('image/png')}return data}finally{URL.revokeObjectURL(u)}}
export async function logoFromDataURL(data: string) {
  const prefix = 'data:image/png;base64,';
  if (!data.startsWith(prefix) || data.length > 2_800_000) {
    throw Error('Logo non valido');
  }
  const bytes = Uint8Array.from(atob(data.slice(prefix.length)), char => char.charCodeAt(0));
  const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];
  if (!pngSignature.every((byte, index) => byte === bytes[index])) {
    throw Error('Logo non valido');
  }
  return logoFromFile(new File([bytes], 'logo.png', {type: 'image/png'}));
}
