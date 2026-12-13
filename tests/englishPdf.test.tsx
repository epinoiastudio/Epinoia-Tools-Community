import {it,expect,vi} from 'vitest';
import {isValidElement} from 'react';
import {renderToBuffer} from '@react-pdf/renderer';
vi.mock('../src/locale',async importOriginal=>{
 const actual=await importOriginal<typeof import('../src/locale')>();
 return {...actual,locale:'en',tr:(s:string)=>actual.tr(s,'en'),localMoney:(s:string)=>actual.localMoney(s,'en'),localDateLabel:(s:string)=>actual.localDateLabel(s,'en'),localDecimal:(s:string)=>actual.localDecimal(s,'en')};
});
import {QuoteDocument} from '../src/QuotePdf';
import {example,copyAsProforma} from '../src/model';
function texts(node:unknown):string[]{
 if(typeof node==='string'||typeof node==='number')return [String(node)];
 if(Array.isArray(node))return node.flatMap(texts);
 if(isValidElement(node))return texts((node.props as {children?:unknown}).children);
 return [];
}
for(const kind of ['quote','proforma'] as const)it('English PDF: '+kind,async()=>{
 const original=example(),q=kind==='proforma'?copyAsProforma(original):original;
 q.number='TEST-001';q.date='2026-12-13';q.expiry='2026-12-30';q.title='Testo originale del cliente';q.taxEnabled=true;q.taxRate='22';q.discountType='percent';q.discount='10';q.delivery='Consegna concordata';
 const tree=QuoteDocument({q}),copy=texts(tree).join(' ');
 expect(tree.props.language).toBe('en');
 expect(copy).toContain(kind==='quote'?'COMMERCIAL QUOTE':'NOT A TAX INVOICE');
 for(const label of ['DESCRIPTION','QTY','UNIT PRICE','AMOUNT','Subtotal','Discount','Taxable amount','Tax 22%','Total','FROM','TO','PAYMENT','TIMELINE AND DELIVERY','13 Dec 2026','Testo originale del cliente','Consegna concordata'])expect(copy).toContain(label);
 expect(copy).not.toContain('Subtotale');expect(copy).not.toContain('Imponibile');
 const buffer=await renderToBuffer(<QuoteDocument q={q}/>);expect(buffer.toString('latin1').startsWith('%PDF-')).toBe(true);
},20000);

import {PlanDocument,BrandDocument} from '../src/WorkspacePdf';
import {examplePlan,initialBrand} from '../src/workspaceModel';
it('English project plan PDF preserves user text and uses English labels',async()=>{const p=examplePlan();p.name='Progetto originale';p.client='Cliente originale';p.notes='Note originali';const tree=PlanDocument({p}),copy=texts(tree).join(' ');expect(tree.props.language).toBe('en');for(const label of ['PROJECT PLAN','Client:','Progress:','Planned budget:','Scheduled payments:','Received:','Outstanding:','Phases and deadlines','Completed','In progress','To do','Progetto originale','Cliente originale','Note originali'])expect(copy).toContain(label);expect(copy).not.toContain('Pagamenti pianificati');const buffer=await renderToBuffer(<PlanDocument p={p}/>);expect(buffer.toString('latin1').startsWith('%PDF-')).toBe(true)},20000);
it('English brand kit PDF keeps entered brand name and translates headings',async()=>{const b=initialBrand();b.name='Marchio originale';b.tagline='Testo originale';const tree=BrandDocument({b}),copy=texts(tree).join(' ');expect(tree.props.language).toBe('en');for(const label of ['VISUAL IDENTITY','Colour palette','Primary','Text','Secondary','Background','Typography','Contrast','Marchio originale','Testo originale'])expect(copy).toContain(label);expect(copy).not.toContain('Palette cromatica');const buffer=await renderToBuffer(<BrandDocument b={b}/>);expect(buffer.toString('latin1').startsWith('%PDF-')).toBe(true)},20000);
