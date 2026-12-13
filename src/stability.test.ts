import {describe,it,expect} from 'vitest';
import {examplePlan,planTotals,validatePlan,normalizeHex} from './workspaceModel';
import {orderArchive,stableWork} from './sessionModel';
import {newQuote,validateImport,copyAsProforma,newItem} from './model';
describe('Stabilità v2.6.0',()=>{
 it('incasso parziale e compatibilità storica',()=>{const p=examplePlan();expect(planTotals(p).paid.toFixed(2)).toBe('300.00');p.phases[1].received='150,50';const t=planTotals(validatePlan(p));expect(t.paid.toFixed(2)).toBe('450.50');expect(t.remaining.toFixed(2)).toBe('749.50');p.phases[1].received='999';expect(planTotals(p).issues.length).toBeGreaterThan(0)});
 it('HEX e confronto stabile delle ricette',()=>{expect(normalizeHex(' 6e52ec ')).toBe('#6E52EC');expect(normalizeHex('#12')).toBeNull();expect(stableWork({a:1,b:2,c:undefined})).toBe(stableWork({b:2,a:1}))});
 it('ordina tutti i tipi di archivio per data e non inventa date storiche',()=>{const rows=[{id:'a',name:'A'},{id:'b',name:'B',updatedAt:'2026-01-02T00:00:00Z'},{id:'c',name:'C',updatedAt:'2026-01-03T00:00:00Z'}];expect(orderArchive(rows).map(x=>x.id)).toEqual(['c','b','a'])});
 it('importazioni limitate e nuove pro forma senza timestamp copiato',()=>{const q={...newQuote(),updatedAt:'2026-01-01T00:00:00Z'};expect(copyAsProforma(q).updatedAt).toBeUndefined();expect(()=>validateImport({...q,items:Array.from({length:201},newItem)})).toThrow();expect(()=>validateImport({...q,items:[null]})).toThrow()})
});
