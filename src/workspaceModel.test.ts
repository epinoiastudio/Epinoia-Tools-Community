import {describe,it,expect} from 'vitest';
import {contrast,initialBrand,brandCSS,newPlan,examplePlan,planTotals,timeline,validatePlan,validateBrand} from './workspaceModel';
describe('Brand Studio',()=>{it('contrasto simmetrico e CSS',()=>{expect(contrast('#ffffff','#000000')).toBe(21);expect(contrast('#000000','#ffffff')).toBe(21);expect(brandCSS(initialBrand())).toContain('--brand-primary: #6E52EC')})});
describe('Project Planner',()=>{it('riepilogo pagamenti e fasi',()=>{const t=planTotals(examplePlan());expect(t.scheduled.toFixed(2)).toBe('1200.00');expect(t.paid.toFixed(2)).toBe('300.00');expect(t.remaining.toFixed(2)).toBe('900.00');expect(t.progress).toBe(33);expect(t.issues).toEqual([])});it('timeline inclusiva',()=>{const p=newPlan();p.phases[0].start='2026-01-01';p.phases[0].end='2026-01-01';expect(timeline(p)[0].width).toBe(100);p.phases[0].end='2025-12-31';expect(timeline(p)).toEqual([])});it('import validato e nuovi identificatori',()=>{const p=examplePlan();expect(validatePlan(p).phases[0].id).not.toBe(p.phases[0].id);expect(()=>validatePlan({...p,accent:'bad'})).toThrow();expect(()=>validatePlan({...p,phases:[{...p.phases[0],status:'bad'}]})).toThrow()})});

describe('Riutilizzo kit',()=>{it('importa solo dati validati e logo PNG locale',()=>{const b=initialBrand();expect(validateBrand(b)).toEqual(b);expect(()=>validateBrand({...b,logo:'https://example.com/logo.png'})).toThrow();expect(()=>validateBrand({...b,colors:['#000000']})).toThrow();expect(()=>validateBrand({...b,font:'external'})).toThrow()})});

import {example,calculate,newItem} from './model';
import {planFromQuote} from './workspaceModel';

describe('Preventivo → piano',()=>{
 it('copies just project data, with fresh identifiers and no payments',()=>{
   const q=example(),before=JSON.stringify(q);
   const plan=planFromQuote(q);
   expect(JSON.stringify(q)).toBe(before);
   expect(plan.client).toBe(q.client.name);
   expect(plan.name).toBe(q.title);
   expect(plan.phases.map(p=>p.name)).toEqual(q.items.map(i=>i.title));
   expect(plan.phases.every(p=>!p.paid&&p.status==='todo'&&!q.items.some(i=>i.id===p.id))).toBe(true);
   expect(plan.notes).toBe('');
   expect(planTotals(validatePlan(plan)).issues).toEqual([]);
   expect(planTotals(plan).remaining.toFixed(2)).toBe('850.00');
 });
 it('preserves the final total even when three equal shares cannot divide one cent',()=>{
   const q=example();q.items=[1,2,3].map(n=>({...newItem(),title:String(n),price:'1.00'}));
   q.discountType='fixed';q.discount='0.01';q.taxEnabled=true;q.taxRate='22';
   const plan=planFromQuote(q),totals=planTotals(plan);
   expect(totals.scheduled.toFixed(2)).toBe(calculate(q).total.toFixed(2));
   expect(totals.difference.isZero()).toBe(true);
   expect(totals.paid.isZero()).toBe(true);
   q.discountType='percent';q.discount='100';
   expect(planFromQuote(q).phases.every(p=>p.amount==='0.00')).toBe(true);
   q.items.forEach(i=>i.price='0');expect(planFromQuote(q).budget).toBe('0.00');
 });
 it('rejects invalid quotes, pro formas and plans beyond the supported limits',()=>{
   const q=example();
   expect(()=>planFromQuote({...q,items:[]})).toThrow();
   expect(()=>planFromQuote({...q,kind:'proforma'})).toThrow();
   expect(()=>planFromQuote({...q,items:Array(61).fill(q.items[0])})).toThrow();
   expect(()=>planFromQuote({...q,title:'x'.repeat(151)})).toThrow();
   q.items[0].price='999999999999.99';expect(()=>planFromQuote(q)).toThrow();
 });
});
