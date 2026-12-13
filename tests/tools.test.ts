import {describe,it,expect} from 'vitest';
import {priceCalculation,qrPayload,qrSVG,qrContrast,qrPresets,type QRInput} from '../src/toolModel';
const input:QRInput={type:'url',value:'https://example.com',message:'',subject:'',security:'WPA',hidden:false};
describe('prezzi e margini',()=>{
 it('margine sul ricavo con arrotondamento per eccesso',()=>{const r=priceCalculation('margin','200','35');expect(r.price.toFixed(2)).toBe('307.70');expect(r.margin!.gte(35)).toBe(true)});
 it('ricarico distinto dal margine',()=>{const r=priceCalculation('markup','200','50');expect(r.price.toFixed(2)).toBe('300.00');expect(r.margin!.toFixed(2)).toBe('33.33')});
 it('verifica prezzo in perdita',()=>{expect(priceCalculation('actual','100','80').profit.toFixed(2)).toBe('-20.00')});
 it('ore e costi extra',()=>{expect(priceCalculation('hourly','30','30','10','50').price.toFixed(2)).toBe('500.00')});
 it('decimali italiani e zero',()=>{expect(priceCalculation('markup','12,35','10').price.toFixed(2)).toBe('13.59');expect(priceCalculation('actual','0','0').margin).toBeNull()});
 it('rifiuta dati invalidi',()=>{for(const v of ['100','-1','abc',''])expect(()=>priceCalculation('margin','200',v)).toThrow();expect(()=>priceCalculation('hourly','30','30','0','0')).toThrow()});
});
describe('QR',()=>{
 it('URL statico valido',()=>{expect(qrPayload(input)).toBe('https://example.com/');expect(()=>qrPayload({...input,value:'javascript:alert(1)'})).toThrow()});
 it('messaggi WhatsApp e mail',()=>{expect(qrPayload({...input,type:'whatsapp',value:'+1 202 555 0100',message:'ciao & grazie'})).toBe('https://wa.me/12025550100?text=ciao%20%26%20grazie');expect(qrPayload({...input,type:'email',value:'a@example.com',subject:'Ciao &',message:'Test'})).toBe('mailto:a@example.com?subject=Ciao%20%26&body=Test')});
 it('Wi-Fi escape e rete aperta',()=>{expect(qrPayload({...input,type:'wifi',value:'A;B',message:'p:q'})).toBe('WIFI:T:WPA;S:A\\;B;P:p\\:q;;');expect(qrPayload({...input,type:'wifi',value:'Guest',security:'nopass',message:'old'})).toBe('WIFI:T:nopass;S:Guest;;')});
 it('testo Unicode e limite byte',()=>{expect(qrPayload({...input,type:'text',value:'Caffè ☕'})).toBe('Caffè ☕');expect(()=>qrPayload({...input,type:'text',value:'é'.repeat(401)})).toThrow()});
 it('quiet zone e contrasto',()=>{const r=qrSVG('https://example.com/',{fg:'#211B2B',bg:'#FFFFFF',shape:'square'});expect(r.svg).toContain('viewBox="0 0 '+r.size+' '+r.size+'"');expect(qrContrast('#000000','#FFFFFF')).toBe(21);expect(()=>qrSVG('test',{fg:'#eeeeee',bg:'#FFFFFF',shape:'soft'})).toThrow()});
});

it('modelli QR univoci, contrasto e area libera',()=>{expect(qrPresets.length).toBe(9);expect(new Set(qrPresets.map(p=>p.id)).size).toBe(qrPresets.length);for(const p of qrPresets){expect(qrContrast(p.fg,p.bg)).toBeGreaterThan(4.5);expect(qrSVG('https://example.com/',p).svg).toContain(p.bg)}});
