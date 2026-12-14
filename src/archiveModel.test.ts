import {describe,it,expect} from 'vitest';
import {makeWork,validateWork,validateQR,validateRecipe,archiveName} from './archiveModel';
import {presets} from './imageModel';
import {initialBrand,examplePlan} from './workspaceModel';
import {newQuote,validateImport,copyAsProforma} from './model';
import {exampleAiMemory} from './aiMemory';
describe('Archivio universale',()=>{
 it('salva e riapre tutti i sei tipi utility',()=>{const cases=[makeWork('price','Prezzi',{mode:'actual',cost:'100',value:'200',hours:'1',fixed:'0',itemTitle:'Servizio'}),makeWork('qr','QR',{input:{type:'url',value:'https://example.com',message:'',subject:'',security:'WPA',hidden:false},presetId:'classic',filename:'qr'}),makeWork('images','Web',presets.web),makeWork('brand','Kit',initialBrand()),makeWork('planner','Piano',examplePlan()),makeWork('ai','Memoria',exampleAiMemory())];for(const w of cases){const copy=validateWork(JSON.parse(JSON.stringify(w)));expect(copy.kind).toBe(w.kind);expect(copy.id).toBe(w.id);expect(copy.name).toBe(w.name)}expect(new Set(cases.map(w=>w.id)).size).toBe(6)});
 it('non conserva password Wi-Fi né foto',()=>{const q=validateQR({input:{type:'wifi',value:'Rete',message:'secret-password',subject:'',security:'WPA',hidden:false},presetId:'classic',filename:'wifi'});expect(q.input.message).toBe('');expect(JSON.stringify(q)).not.toContain('secret-password');const r=validateRecipe({...presets.web,photos:['private']});expect(r).not.toHaveProperty('photos')});
 it('rifiuta dati e nomi non validi',()=>{expect(()=>archiveName(' ')).toThrow();expect(()=>validateRecipe({...presets.web,width:9000})).toThrow();expect(()=>makeWork('price','X',{mode:'bad'})).toThrow();expect(()=>validateWork({schema:9})).toThrow()});
 it('mantiene nome archivio separato e documenti storici compatibili',()=>{const q=newQuote();expect(validateImport(q).archiveName).toBeUndefined();const named={...q,archiveName:'Cliente A',title:'Offerta'};expect(validateImport(named).archiveName).toBe('Cliente A');expect(validateImport(named).title).toBe('Offerta');expect(copyAsProforma(named).archiveName).toBeUndefined()});
});
