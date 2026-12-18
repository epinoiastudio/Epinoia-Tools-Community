import {calculate,decimal,errors,localDate,uid,type Quote} from './model';
export type Brand={name:string;tagline:string;colors:string[];font:'sans'|'serif'|'mono';logo:string};
export const palettes=[{name:'Contemporary',colors:['#6E52EC','#211B2B','#F1EBFF','#FFFFFF']},{name:'Botanical',colors:['#246B55','#183C31','#DFEEE5','#FAFCF9']},{name:'Editorial',colors:['#9C735C','#332923','#F3E9DF','#FFFFFF']},{name:'Ocean',colors:['#285C91','#122D47','#DEECFA','#FFFFFF']}];
export const initialBrand=():Brand=>({name:'',tagline:'',colors:[...palettes[0].colors],font:'sans',logo:''});
function lum(hex:string){if(!/^#[0-9a-f]{6}$/i.test(hex))throw Error('Colore non valido');return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0)}
export function contrast(a:string,b:string){const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
export function safeName(s:string,fallback:string){return s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,70)||fallback}
export function validateBrand(value:unknown):Brand{
 if(!value||typeof value!=='object')throw Error('Kit non valido.');
 const x=value as Record<string,unknown>,str=(v:unknown,n:number)=>{if(typeof v!=='string'||v.length>n)throw Error('Campo non valido.');return v};
 if(!Array.isArray(x.colors)||x.colors.length!==4||!['sans','serif','mono'].includes(String(x.font)))throw Error('Kit non valido.');
 const colors=x.colors.map(c=>{const v=str(c,7);lum(v);return v}),logo=str(x.logo,2800000);
 if(logo&&!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(logo))throw Error('Logo non valido.');
 return {name:str(x.name,150),tagline:str(x.tagline,150),colors,font:x.font as Brand['font'],logo};
}
export function brandCSS(b:Brand){b.colors.forEach(lum);return ':root {\n'+b.colors.map((c,i)=>'  --brand-'+['primary','ink','soft','surface'][i]+': '+c+';').join('\n')+'\n  --brand-font: '+({sans:'Arial, Helvetica, sans-serif',serif:'Georgia, serif',mono:'Courier New, monospace'}[b.font])+';\n}\n'}
export type Phase={id:string;name:string;start:string;end:string;status:'todo'|'doing'|'done';amount:string;paid:boolean;received?:string};
export type Plan={schema:1;name:string;client:string;notes:string;budget:string;accent:string;phases:Phase[]};
export const newPhase=():Phase=>({id:uid(),name:'',start:localDate(),end:localDate(),status:'todo',amount:'',paid:false});
export const newPlan=():Plan=>({schema:1,name:'',client:'',notes:'',budget:'',accent:'#6E52EC',phases:[newPhase()]});
export function validDate(s:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T12:00:00Z');return !isNaN(d.getTime())&&d.toISOString().slice(0,10)===s}
export const normalizeHex=(s:string)=>{const v=s.trim().replace(/^#/,'');return /^[0-9a-f]{6}$/i.test(v)?'#'+v.toUpperCase():null};
const cash=(s:string)=>/^\d{1,12}([.,]\d{0,2})?$/.test(s||'0')?decimal(s||'0'):null;
export function phaseReceived(v:Phase){return cash(v.received??(v.paid?v.amount:'0'))}
export function planTotals(p:Plan){let scheduled=decimal('0')!,paid=decimal('0')!;const budget=cash(p.budget),issues:string[]=[];if(!budget)issues.push('Budget non valido.');p.phases.forEach((v,i)=>{const a=cash(v.amount);if(!a)issues.push('Fase '+(i+1)+': importo non valido.');else{scheduled=scheduled.plus(a);const r=phaseReceived(v);if(!r||r.gt(a))issues.push('Fase '+(i+1)+': incasso non valido o superiore al previsto.');else paid=paid.plus(r)}if(!v.name.trim())issues.push('Fase '+(i+1)+': inserisci un nome.');if(!validDate(v.start)||!validDate(v.end)||v.end<v.start)issues.push('Fase '+(i+1)+': controlla le date.');});return {budget:budget??decimal('0')!,scheduled,paid,remaining:scheduled.minus(paid),difference:(budget??decimal('0')!).minus(scheduled),progress:p.phases.length?Math.round(p.phases.filter(v=>v.status==='done').length/p.phases.length*100):0,issues}}
export function timeline(p:Plan){const rows=p.phases.filter(v=>validDate(v.start)&&validDate(v.end)&&v.end>=v.start);if(!rows.length)return [];const day=86400000,t=(s:string)=>Date.parse(s+'T00:00:00Z');const first=Math.min(...rows.map(v=>t(v.start))),last=Math.max(...rows.map(v=>t(v.end)))+day,span=last-first;return rows.map(v=>({id:v.id,left:(t(v.start)-first)/span*100,width:(t(v.end)+day-t(v.start))/span*100}))}
export function validatePlan(value:unknown):Plan{if(!value||typeof value!=='object')throw Error('Piano non valido.');const x=value as Record<string,unknown>,str=(v:unknown,n:number)=>{if(typeof v!=='string'||v.length>n)throw Error('Campo non valido.');return v};if(x.schema!==1||!Array.isArray(x.phases)||x.phases.length>60)throw Error('Formato piano non supportato.');const accent=str(x.accent,7);lum(accent);const phases=x.phases.map((v:unknown)=>{if(!v||typeof v!=='object')throw Error('Fase non valida.');const a=v as Record<string,unknown>;if(!['todo','doing','done'].includes(String(a.status))||typeof a.paid!=='boolean')throw Error('Stato non valido.');return {id:uid(),name:str(a.name,150),start:str(a.start,10),end:str(a.end,10),status:a.status as Phase['status'],amount:str(a.amount,25),paid:a.paid,...(a.received!==undefined?{received:str(a.received,25)}:{})}});return {schema:1,name:str(x.name,150),client:str(x.client,150),notes:str(x.notes,3000),budget:str(x.budget,25),accent,phases}}
export function examplePlan():Plan{const p=newPlan(),start=localDate(),add=(n:number)=>{const d=new Date(start+'T12:00:00');d.setDate(d.getDate()+n);return localDate(d)};return {...p,name:'Sito web dimostrativo',client:'Progetto Aurora',budget:'1200',phases:[{...newPhase(),name:'Analisi e proposta',start,end:add(2),status:'done',amount:'300',paid:true},{...newPhase(),name:'Design e sviluppo',start:add(3),end:add(10),status:'doing',amount:'600'},{...newPhase(),name:'Consegna e revisione',start:add(11),end:add(14),amount:'300'}]}}

// Round cumulative shares so discounts, taxes and fractional quantities never lose a cent.
export function planFromQuote(q:Quote):Plan {
 if(q.kind==='proforma'||errors(q).length)throw Error('Completa il preventivo prima di creare il piano.');
 if(q.items.length>60)throw Error('Il piano può contenere fino a 60 voci.');
 const {total,subtotal,lines}=calculate(q);
 if(total.gt('999999999999.99'))throw Error('Il totale supera il limite del piano.');
 const title=q.title.trim()||q.number.trim();
 if([title,q.client.name,...q.items.map(i=>i.title)].some(s=>s.trim().length>150))
   throw Error('Per il piano, limita titolo, cliente e nomi delle voci a 150 caratteri.');
 let running=decimal('0')!,allocated=decimal('0')!;
 const phases=q.items.map((item,index)=>{
   running=running.plus(lines[index]);
   const through=subtotal.isZero()?total:total.mul(running).div(subtotal).toDecimalPlaces(2);
   const amount=through.minus(allocated).toFixed(2);
   allocated=through;
   return {...newPhase(),name:item.title.trim(),amount};
 });
 return {...newPlan(),name:title,client:q.client.name.trim(),budget:total.toFixed(2),phases};
}
