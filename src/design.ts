export const templates=[
 {id:'signature',name:'Signature',description:'Elegante e versatile',accent:'#6E52EC',font:'sans',radius:'soft',density:'normal'},
 {id:'executive',name:'Executive',description:'Formale e strutturato',accent:'#26364B',font:'sans',radius:'square',density:'normal'},
 {id:'minimal',name:'Minimal',description:'Essenziale e arioso',accent:'#333333',font:'sans',radius:'square',density:'airy'},
 {id:'studio',name:'Studio',description:'Creativo e contemporaneo',accent:'#7651BD',font:'sans',radius:'round',density:'normal'},
 {id:'editorial',name:'Editorial',description:'Raffinato, tipografico',accent:'#9C735C',font:'serif',radius:'square',density:'airy'},
] as const;
export type Template=typeof templates[number]['id'];
export type Design={template:Template,font:'sans'|'serif'|'mono',radius:'square'|'soft'|'round',density:'compact'|'normal'|'airy',logoShape:'original'|'soft'|'round',logoSize:'small'|'medium'|'large',logoPosition:'left'|'right'};
export const defaultDesign:Design={template:'signature',font:'sans',radius:'soft',density:'normal',logoShape:'original',logoSize:'medium',logoPosition:'right'};
export const fonts={sans:{label:'Sans moderno',pdf:'Helvetica',bold:'Helvetica-Bold',css:'Arial, Helvetica, sans-serif'},serif:{label:'Serif elegante',pdf:'Times-Roman',bold:'Times-Bold',css:'"Times New Roman", Times, serif'},mono:{label:'Monospaziato',pdf:'Courier',bold:'Courier-Bold',css:'"Courier New", Courier, monospace'}} as const;
const options={template:templates.map(t=>t.id),font:['sans','serif','mono'],radius:['square','soft','round'],density:['compact','normal','airy'],logoShape:['original','soft','round'],logoSize:['small','medium','large'],logoPosition:['left','right']} as const;
export function normalizeDesign(value:unknown,strict=false):Design{if(value===undefined)return {...defaultDesign};if(!value||typeof value!=='object'||Array.isArray(value)){if(strict)throw Error('Stile documento non valido');return {...defaultDesign}}const input=value as Record<string,unknown>;const result={...defaultDesign};for(const key of Object.keys(options) as (keyof Design)[]){const candidate=input[key];if(candidate===undefined)continue;if(typeof candidate!=='string'||!(options[key] as readonly string[]).includes(candidate)){if(strict)throw Error('Impostazione stile non valida');continue}Object.assign(result,{[key]:candidate})}return result}
export function templateDefaults(id:Template,old:Design=defaultDesign):Design{const t=templates.find(x=>x.id===id)??templates[0];return {...old,template:t.id,font:t.font,radius:t.radius,density:t.density}}
export const corner=(d:Design)=>d.radius==='square'?0:d.radius==='round'?12:5;
export const rowPadding=(d:Design)=>d.density==='compact'?6:d.density==='airy'?13:9;
export const logoDimensions=(d:Design)=>{const h=d.logoSize==='small'?40:d.logoSize==='large'?76:56;return {height:h,width:d.logoShape==='round'?h:h*1.9,radius:d.logoShape==='round'?h/2:d.logoShape==='soft'?8:0}};
export const tint=(hex:string)=>'#'+hex.slice(1).match(/../g)!.map(v=>Math.round(parseInt(v,16)*.12+255*.88).toString(16).padStart(2,'0')).join('');
