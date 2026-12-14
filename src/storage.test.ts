import {describe,it,expect,beforeEach,vi} from 'vitest';
import 'fake-indexeddb/auto';
import {IDBFactory} from 'fake-indexeddb';
import {listDrafts,listWorks,saveDraft,saveWork,deleteWork} from './storage';
import {newQuote} from './model';
import {examplePlan} from './workspaceModel';
import {makeWork} from './archiveModel';
import {exampleAiMemory} from './aiMemory';
let store:Map<string,string>;
beforeEach(()=>{vi.stubGlobal('indexedDB',new IDBFactory());store=new Map();vi.stubGlobal('localStorage',{getItem:(k:string)=>store.get(k)??null,setItem:(k:string,v:string)=>store.set(k,v),removeItem:(k:string)=>store.delete(k)})});
async function createV1(q:ReturnType<typeof newQuote>){await new Promise<void>((ok,no)=>{const req=indexedDB.open('epinoia-tools-community-v1',1);req.onupgradeneeded=()=>{req.result.createObjectStore('quotes',{keyPath:'id'}).add(q)};req.onsuccess=()=>{req.result.close();ok()};req.onerror=()=>no(req.error)})}
describe('Migrazione reale su IndexedDB emulato',()=>{
 it('mantiene preventivo storico, aggiunge piano una volta e conserva originale',async()=>{const q=newQuote();q.title='Storico';await createV1(q);const old=JSON.stringify(examplePlan());store.set('epinoia-tools-community-plan-v1',old);expect(await listDrafts()).toEqual([q]);const works=await listWorks();expect(works).toHaveLength(1);expect(works[0].id).toBe('legacy-plan-v1');expect(store.get('epinoia-tools-community-plan-v1')).toBe(old);expect(await listWorks()).toEqual(works);await saveDraft({...q,title:'Aggiornato'});const docs=await listDrafts();expect(docs[0].title).toBe('Aggiornato');expect(docs[0].updatedAt).toBeTruthy();await deleteWork(works[0].id);expect(await listWorks()).toEqual([]);expect(store.has('epinoia-tools-community-plan-v1')).toBe(false)});
 it('non cancella preventivi se il piano storico è corrotto',async()=>{const q=newQuote();await createV1(q);store.set('epinoia-tools-community-plan-v1','{broken');expect(await listDrafts()).toEqual([q]);expect(await listWorks()).toEqual([]);expect(store.get('epinoia-tools-community-plan-v1')).toBe('{broken')});
 it('database nuovo, aggiornamenti distinti per tipo',async()=>{const q=newQuote();await saveDraft(q);const w=makeWork('planner','Piano',examplePlan());await saveWork(w);expect((await listDrafts())[0].id).toBe(q.id);expect(await listWorks()).toEqual([w])})
});

it('saves AI memory separately from existing project plans and documents',async()=>{const q=newQuote();await saveDraft(q);const plan=makeWork('planner','Piano',examplePlan());await saveWork(plan);const memory=makeWork('ai','Demo',exampleAiMemory());await saveWork(memory);expect((await listWorks()).find(w=>w.id===memory.id)).toEqual(memory);await deleteWork(memory.id);expect(await listWorks()).toEqual([plan]);expect((await listDrafts())[0].id).toBe(q.id)});
