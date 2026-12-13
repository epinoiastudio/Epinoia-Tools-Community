import Decimal from 'decimal.js';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import {decimal} from './model';
export type PriceMode='margin'|'markup'|'actual'|'hourly';
export function priceCalculation(mode:PriceMode,costText:string,valueText:string,hoursText='1',fixedText='0'){
 const cost=decimal(costText),value=decimal(valueText);
 if(!cost||!value)throw Error('Inserisci importi e percentuali validi, non negativi.');
 let base:Decimal=cost,price:Decimal;
 if(mode==='hourly'){
  const hours=decimal(hoursText),fixed=decimal(fixedText);
  if(!hours?.gt(0)||!fixed)throw Error('Inserisci ore positive e costi extra validi.');
  base=cost.times(hours).plus(fixed);
 }
 if(mode==='margin'||mode==='hourly'){
  if(value.gte(100))throw Error('Il margine deve essere inferiore al 100%.');
  price=base.div(new Decimal(1).minus(value.div(100))).toDecimalPlaces(2,Decimal.ROUND_UP);
 }else if(mode==='markup'){price=base.times(value.div(100).plus(1)).toDecimalPlaces(2,Decimal.ROUND_UP)}
 else{price=value.toDecimalPlaces(2,Decimal.ROUND_HALF_UP)}
 if(price.gte('1000000000000'))throw Error('Importo troppo elevato per il preventivo.');
 const profit=price.minus(base);
 return {price,base,profit,margin:price.gt(0)?profit.div(price).times(100):null,markup:base.gt(0)?profit.div(base).times(100):null};
}
export function priceScenarios(mode:PriceMode,costText:string,valueText:string,hoursText='1',fixedText='0'){
 const result=priceCalculation(mode,costText,valueText,hoursText,fixedText);
 return [-10,0,10].map(delta=>{
  const price=result.price.times(new Decimal(1).plus(new Decimal(delta).div(100))).toDecimalPlaces(2,Decimal.ROUND_HALF_UP);
  const profit=price.minus(result.base);
  return {delta,price,profit,margin:price.gt(0)?profit.div(price).times(100):null};
 });
}
export function qrExportName(name:string){
 const clean=name.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,70);
 return clean||'epinoia-qr';
}
export type QRType='url'|'text'|'whatsapp'|'email'|'wifi';
export type QRInput={type:QRType;value:string;message:string;subject:string;security:'WPA'|'WEP'|'nopass';hidden:boolean};
const wifiEscape=(s:string)=>s.replace(/[\\;,":]/g,'\\$&');
export function qrPayload(input:QRInput){
 const {type,value,message,subject,security,hidden}=input;
 let payload='';
 if(type==='text'){if(!value.trim())throw Error('Inserisci un testo.');payload=value;}
 if(type==='url'){
  let url:URL;try{url=new URL(value.trim())}catch{throw Error('Inserisci un indirizzo completo, es. https://example.com.')}
  if(!['http:','https:'].includes(url.protocol)||!url.hostname||url.username||url.password)throw Error('Usa un indirizzo HTTP o HTTPS senza credenziali.');
  payload=url.href;
 }
 if(type==='whatsapp'){
  const phone=value.replace(/[\s()+-]/g,'');
  if(!/^[1-9]\d{6,14}$/.test(phone))throw Error('Inserisci il numero internazionale con prefisso, es. +39.');
  payload='https://wa.me/'+phone+(message?'?text='+encodeURIComponent(message):'');
 }
 if(type==='email'){
  const email=value.trim();
  if(!/^[^\s@?&#%]+@[^\s@?&#%]+\.[^\s@?&#%]+$/.test(email))throw Error('Inserisci un indirizzo email valido.');
  const fields=[subject?'subject='+encodeURIComponent(subject):'',message?'body='+encodeURIComponent(message):''].filter(Boolean);
  payload='mailto:'+email+(fields.length?'?'+fields.join('&'):'');
 }
 if(type==='wifi'){
  if(!value||new TextEncoder().encode(value).length>32)throw Error('Inserisci un nome rete Wi-Fi fino a 32 byte.');
  if(security!=='nopass'&&!message)throw Error('Inserisci la password della rete.');
  payload='WIFI:T:'+security+';S:'+wifiEscape(value)+';'+(security==='nopass'?'':'P:'+wifiEscape(message)+';')+(hidden?'H:true;':'')+';';
 }
 if(!payload||new TextEncoder().encode(payload).length>800)throw Error('Contenuto troppo lungo: massimo 800 byte codificati.');
 return payload;
}
function luminance(hex:string){if(!/^#[0-9a-f]{6}$/i.test(hex))throw Error('Colore non valido.');const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]}
export function qrContrast(fg:string,bg:string){return (luminance(bg)+.05)/(luminance(fg)+.05)}
export type QRStyle={fg:string;bg:string;shape:'square'|'soft'|'round'};
export type QRPreset=QRStyle&{id:string;name:string;description:string};
export const qrPresets:readonly QRPreset[]=[
 {id:'classic',name:'Classic',description:'Nero · geometrico',fg:'#151515',bg:'#FFFFFF',shape:'square'},
 {id:'epinoia',name:'Epinoia',description:'Viola · smussato',fg:'#2C13BB',bg:'#F1EBFF',shape:'soft'},
 {id:'ink',name:'Ink',description:'Avorio · arrotondato',fg:'#29232E',bg:'#F6F0E7',shape:'round'},
 {id:'ocean',name:'Ocean',description:'Blu · geometrico',fg:'#0B345D',bg:'#D9EDFF',shape:'square'},
 {id:'botanical',name:'Botanical',description:'Salvia · arrotondato',fg:'#174437',bg:'#DCEDE0',shape:'round'},
 {id:'rose',name:'Rose',description:'Rosa · smussato',fg:'#671D3B',bg:'#F8DDE8',shape:'soft'},
 {id:'amber',name:'Amber',description:'Ambra · geometrico',fg:'#58321B',bg:'#FBE3B0',shape:'square'},
 {id:'iris',name:'Iris',description:'Lilla · arrotondato',fg:'#40235F',bg:'#E7D7FC',shape:'round'},
 {id:'terracotta',name:'Terracotta',description:'Pesca · smussato',fg:'#672C22',bg:'#FADCCB',shape:'soft'}
];
export function qrSVG(payload:string,style:QRStyle){
 if(qrContrast(style.fg,style.bg)<4.5)throw Error('Contrasto insufficiente.');
 // Functional modules stay square. Four opaque quiet-zone modules on every edge.
 const {modules:m}=QRCode.create(payload,{errorCorrectionLevel:'Q'}),size=m.size+8;
 let square='',round='';
 for(let y=0;y<m.size;y++)for(let x=0;x<m.size;x++)if(m.get(y,x)){
  const xx=x+4,yy=y+4;
  if(style.shape!=='square'&&!m.isReserved(y,x)){
   const radius=style.shape==='round'?'.30':'.17';
   round+='<rect x="'+(xx+.03)+'" y="'+(yy+.03)+'" width=".94" height=".94" rx="'+radius+'"/>';
  }else square+='M'+xx+' '+yy+'h1v1h-1z';
 }
 return {size,svg:'<svg xmlns="http://www.w3.org/2000/svg" width="'+size*12+'" height="'+size*12+'" viewBox="0 0 '+size+' '+size+'"><rect width="'+size+'" height="'+size+'" fill="'+style.bg+'"/><g fill="'+style.fg+'"><path d="'+square+'"/>'+round+'</g></svg>'};
}
async function raster(svg:string,size:number){
 const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));try{const image=new Image();image.src=url;await image.decode();const canvas=document.createElement('canvas');canvas.width=canvas.height=size;const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('Canvas non disponibile.');ctx.drawImage(image,0,0,size,size);return {canvas,ctx}}finally{URL.revokeObjectURL(url)}
}
export async function verifiedQR(payload:string,style:QRStyle){
 const {svg,size}=qrSVG(payload,style);
 const small=await raster(svg,size*6);
 const check=(ctx:CanvasRenderingContext2D,n:number)=>jsQR(ctx.getImageData(0,0,n,n).data,n,n,{inversionAttempts:'dontInvert'})?.data===payload;
 if(!check(small.ctx,size*6))throw Error('QR non leggibile nel controllo automatico. Prova il modello Classic o riduci la lunghezza del contenuto.');
 const width=size*Math.max(12,Math.ceil(1024/size));const big=await raster(svg,width);
 if(!check(big.ctx,width))throw Error('Il controllo del file ad alta risoluzione non è riuscito. Prova il modello Classic.');
 const png=await new Promise<Blob>((resolve,reject)=>big.canvas.toBlob(b=>b?resolve(b):reject(Error('Esportazione PNG non riuscita.')),'image/png'));
 return {svg,png,preview:small.canvas.toDataURL('image/png'),width};
}
