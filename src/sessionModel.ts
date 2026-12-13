// Compare in-memory work without including files or writing anything to disk.
export function stableWork(value:unknown):string{
 const normalize=(v:unknown):unknown=>Array.isArray(v)?v.map(normalize):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([,x])=>x!==undefined).sort(([a],[b])=>a.localeCompare(b)).map(([k,x])=>[k,normalize(x)])):v;
 return JSON.stringify(normalize(value));
}
export function archiveTime(value:unknown){if(typeof value!=='string')return 0;const n=Date.parse(value);return Number.isFinite(n)?n:0}
export function orderArchive<T extends {name:string;updatedAt?:string;id:string}>(entries:T[]):T[]{return [...entries].sort((a,b)=>archiveTime(b.updatedAt)-archiveTime(a.updatedAt)||a.name.localeCompare(b.name,'it')||a.id.localeCompare(b.id))}
