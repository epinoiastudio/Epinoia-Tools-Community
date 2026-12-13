import {describe,it,expect} from 'vitest';
import {dimensions,presets,outputName,crc32,makeZip,qualitySteps,encodeForTarget} from './imageModel';
import {newQuote,newProforma,copyAsProforma,validateImport,documentName,documentDisclaimer,newWithBrand} from './model';
describe('Studio immagini',()=>{
 it('adatta senza ingrandire e mantiene proporzioni',()=>{expect(dimensions(3200,1600,presets.web)).toEqual({width:1600,height:800});expect(dimensions(600,300,presets.web)).toEqual({width:600,height:300})});
 it('ritaglia alle dimensioni esatte e limita input',()=>{expect(dimensions(1000,800,presets.social)).toEqual({width:1080,height:1350});expect(()=>dimensions(9000,9000,presets.web)).toThrow();expect(()=>dimensions(100,100,{...presets.social,width:0})).toThrow()});
 it('nomi distinti e sicuri',()=>{expect(outputName('../foto.png',presets.web,0)).toBe('01-foto.webp');expect(outputName('foto.png',presets.catalog,1)).toBe('catalogo-02-foto.webp')});
 it('CRC32 e struttura archivio',async()=>{expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);const zip=await makeZip([{name:'01-test.png',blob:new Blob(['abc'])},{name:'02-test.png',blob:new Blob(['def'])}]);const b=new DataView(await zip.arrayBuffer());expect(b.getUint32(0,true)).toBe(0x04034b50);expect(b.getUint32(b.byteLength-22,true)).toBe(0x06054b50);expect(b.getUint16(b.byteLength-12,true)).toBe(2)});
});
describe('Pro forma',()=>{
 it('distinta e compatibile con le vecchie bozze',()=>{const quote=newQuote(),p=copyAsProforma(quote);expect(p.id).not.toBe(quote.id);expect(p.items[0].id).not.toBe(quote.items[0].id);expect(p.number).toBe('');expect(documentName(quote)).toBe('Preventivo');expect(documentName(validateImport(newProforma()))).toBe('Fattura pro forma');expect(documentDisclaimer(p)).toContain('non fiscale');expect(validateImport(quote).kind).toBeUndefined();expect(()=>validateImport({...quote,kind:'fattura'})).toThrow()});
});

import {priceScenarios,qrExportName} from './toolModel';
describe('Rifiniture v2.3.1',()=>{
 it('peso obiettivo: sei tentativi al massimo e limite esplicito',async()=>{
  expect(qualitySteps(82,100)).toEqual([82,70,57,45,32,20]);expect(qualitySteps(82,0)).toEqual([82]);expect(()=>qualitySteps(82,-1)).toThrow();
  const result=await encodeForTarget(async q=>new Blob([new Uint8Array(q*20)]),82,1);expect(result.targetMet).toBe(true);expect(result.quality).toBe(45);
  const miss=await encodeForTarget(async q=>new Blob([new Uint8Array(2000+q)]),82,1);expect(miss.targetMet).toBe(false);expect(miss.quality).toBe(20);
 });
 it('riusa identità senza trasferire cliente o prezzi',()=>{
  const q=newQuote();q.issuer.name='Studio';q.client.name='Cliente';q.number='123';q.logo='logo';q.items[0].price='100';
  const p=newWithBrand(q,'proforma');expect(p.id).not.toBe(q.id);expect(p.issuer.name).toBe('Studio');expect(p.logo).toBe('logo');expect(p.client.name).toBe('');expect(p.items[0].price).toBe('');expect(p.number).toBe('');expect(p.kind).toBe('proforma');
 });
 it('scenari di prezzo mantengono costi invariati',()=>{
  const s=priceScenarios('actual','200','300');expect(s.map(x=>x.price.toFixed(2))).toEqual(['270.00','300.00','330.00']);expect(s.map(x=>x.profit.toFixed(2))).toEqual(['70.00','100.00','130.00']);
 });
 it('nome QR sanificato e fallback',()=>{expect(qrExportName('Caffè / menu')).toBe('Caffe-menu');expect(qrExportName('../')).toBe('epinoia-qr')});
});
