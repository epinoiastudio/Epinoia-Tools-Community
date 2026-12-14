import {tr,type Locale,locale} from './locale';

export const memoryFields=['objective','instructions','progress','next_steps'] as const;
export type MemoryField=typeof memoryFields[number];
export type AiMemory=Record<MemoryField,string>;
export const memoryLimit=4000;
export const memoryFileLimit=128*1024;
export const emptyAiMemory=():AiMemory=>({objective:'',instructions:'',progress:'',next_steps:''});
export const memoryLabels:Record<MemoryField,string>={objective:'Obiettivo',instructions:'Istruzioni',progress:'Avanzamento',next_steps:'Prossimi passi'};

// A conservative local hint, not a DLP or encryption guarantee.
// Never include the matched value in errors or logs.
const sensitive=/(?:\b(?:api[_ -]?key|password|token|secret|chiave[ _-]?api)\s*[:=]\s*\S+|\b(?:sk-[a-z0-9_-]{12,}|gh[pousr]_[a-z0-9]{20,}|AKIA[A-Z0-9]{16})\b|-----BEGIN [A-Z ]*PRIVATE KEY-----|\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b)/i;
export function isAiMemoryShape(v:unknown):v is AiMemory{
 if(!v||typeof v!=='object'||Array.isArray(v))return false;
 const keys=Object.keys(v);
 return keys.length===memoryFields.length&&memoryFields.every(k=>Object.hasOwn(v,k)&&typeof (v as Record<string,unknown>)[k]==='string'&&((v as Record<string,string>)[k]).length<=memoryLimit);
}
export function memoryProblem(v:unknown):'invalid'|'sensitive'|'empty'|null{
 if(!isAiMemoryShape(v))return 'invalid';
 if(memoryFields.some(k=>sensitive.test(v[k])))return 'sensitive';
 if(!v.objective.trim())return 'empty';
 return null;
}
export function validateAiMemory(v:unknown):AiMemory{
 const issue=memoryProblem(v);
 if(issue)throw Error(tr(issue==='sensitive'?'Rimuovi i possibili dati sensibili.':issue==='empty'?'Serve un obiettivo.':'Memoria non valida.'));
 const x=v as AiMemory;
 return {objective:x.objective,instructions:x.instructions,progress:x.progress,next_steps:x.next_steps};
}
export function readAiMemoryJSON(text:string):AiMemory{
 if(new TextEncoder().encode(text).length>memoryFileLimit)throw Error(tr('File non valido o troppo grande.'));
 const raw:unknown=JSON.parse(text);
 if(raw&&typeof raw==='object'&&!Array.isArray(raw)&&'kind'in raw&&raw.kind==='ai'&&'schema'in raw&&raw.schema===1&&'data'in raw)return validateAiMemory(raw.data);
 return validateAiMemory(raw);
}
export function memoryText(v:AiMemory,language:Locale=locale):string{
 return '# '+tr('Contesto del progetto',language)+'\n\n'+memoryFields.map(k=>'## '+tr(memoryLabels[k],language)+'\n'+(v[k]||'—')).join('\n\n');
}
export const exampleAiMemory=(language:Locale=locale):AiMemory=>({
 objective:tr('Preparare una pagina dimostrativa per un progetto inventato.',language),
 instructions:tr('Usare un linguaggio semplice, mantenere il tema viola e non pubblicare nulla senza approvazione.',language),
 progress:tr('Struttura e palette definite; prima bozza pronta.',language),
 next_steps:tr('Verificare il layout mobile e rivedere i testi.',language)
});
