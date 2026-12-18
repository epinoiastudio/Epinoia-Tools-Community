import dictionary from './strings.en.json';
export type Locale='it'|'en';
export const languageKey='epinoia-tools-community-language';
const valid=(value:unknown):value is Locale=>value==='it'||value==='en';
export function chooseLocale(explicit:unknown,saved:unknown,browser:string|undefined):Locale{
 if(valid(explicit))return explicit;
 if(valid(saved))return saved;
 return !browser||/^it(?:[-_]|$)/i.test(browser)?'it':'en';
}
function readLocale():Locale{
 if(typeof window==='undefined')return 'it';
 const query=new URLSearchParams(window.location.search).get('lang');
 const explicit=valid(query)?query:/^\/en(?:\/|$)/.test(window.location.pathname)?'en':/^\/strumenti\/epimind\/?$/.test(window.location.pathname)?'it':undefined;
 let saved:unknown;
 try{saved=window.localStorage.getItem(languageKey)}catch{/* storage can be disabled */}
 return chooseLocale(explicit,saved,window.navigator.languages?.[0]||window.navigator.language);
}
export const locale=readLocale();
const english:Readonly<Record<string,string>>=dictionary;
export function tr(value:string,language:Locale=locale):string{
 return language==='en'&&Object.prototype.hasOwnProperty.call(english,value)?english[value]:value;
}
export function localDecimal(value:string,language:Locale=locale){return language==='it'?value.replace('.',','):value.replace(',','.')}
export function localMoney(fixed:string,language:Locale=locale){
 const [integer,fraction='00']=fixed.split('.');
 return language==='it'?integer.replace(/\B(?=(\d{3})+(?!\d))/g,'.')+','+fraction+' €':(integer.startsWith('-')?'-€'+integer.slice(1).replace(/\B(?=(\d{3})+(?!\d))/g,','):'€'+integer.replace(/\B(?=(\d{3})+(?!\d))/g,','))+'.'+fraction;
}
export function localDateLabel(value:string,language:Locale=locale){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return '—';
 if(language==='it')return value.split('-').reverse().join('/');
 const [year,month,day]=value.split('-').map(Number);
 const date=new Date(Date.UTC(year,month-1,day));
 if(!Number.isFinite(date.getTime())||date.getUTCFullYear()!==year||date.getUTCMonth()!==month-1||date.getUTCDate()!==day)return '—';
 return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(date);
}
export function navigateLanguage(next:Locale,path:string){
 try{window.localStorage.setItem(languageKey,next)}catch{/* URL still preserves the choice */}
 window.location.assign(path+'?lang='+next);
}
