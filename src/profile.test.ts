import {it,expect} from 'vitest';
import {newQuote,newProforma} from './model';
import {initialBrand} from './workspaceModel';
import {fromDocument,fromKit,readProfile,documentFields} from './profile';
import {cleanShortcuts} from './shortcuts';

it('keeps only valid, distinct shortcut IDs, at most three recent tools',()=>{
 expect(cleanShortcuts({favorites:['quote','quote','drafts','home','qr'],recent:['brand','privacy','brand','planner','images','qr']}))
 .toEqual({favorites:['quote','qr'],recent:['brand','planner','images']});
});
it('reuses issuer and kit without transferring a client, pricing or the document ID',()=>{
 const source=newQuote();
 source.issuer.name='Studio';source.issuer.city='Torino';source.client.name='Private';source.items[0].price='347.20';
 const profile=fromDocument(source);
 expect(JSON.stringify(profile)).not.toMatch(/Private|347\.20/);
 const saved=fromKit({...initialBrand(),name:'Brand',font:'serif',colors:['#456ABC','#000000','#DDDDDD','#FFFFFF']},profile);
 const target=newProforma();
 const result={...target,...documentFields(readProfile(JSON.stringify(saved)),target)};
 expect(result.issuer).toEqual(source.issuer);
 expect(result.client.name).toBe('');
 expect(result.id).toBe(target.id);expect(result.kind).toBe('proforma');
 expect(result.accent).toBe('#456ABC');expect(result.design?.font).toBe('serif');
 expect(()=>readProfile(JSON.stringify({...saved,brand:{...saved.brand,logo:'https://example.com'}}))).toThrow();
});
