import type {ToolId} from './ToolShelf';
import {allRoutes} from './routes';

const key='epinoia-tools-community-shortcuts-v1';
export type Shortcuts={favorites:ToolId[];recent:ToolId[]};
const ids=allRoutes.filter(route=>route.public&&route.page!=='home').map(route=>route.id);
export function cleanShortcuts(value:unknown):Shortcuts{
 const clean=(list:unknown)=>[...new Set(Array.isArray(list)?list:[])].filter((id):id is ToolId=>ids.includes(id));
 const raw=value as Partial<Shortcuts>|null;
 return {favorites:clean(raw?.favorites),recent:clean(raw?.recent).slice(0,3)};
}
export function readShortcuts(){
 try{return cleanShortcuts(JSON.parse(localStorage.getItem(key)??'null'))}
 catch{return cleanShortcuts(null)}
}
export function saveShortcuts(next:Shortcuts){
 try{localStorage.setItem(key,JSON.stringify(next));return true}
 catch{return false}
}
export function recordVisit(id:string){
 if(!ids.includes(id))return;
 const prev=readShortcuts();
 if(prev.recent[0]!==id)saveShortcuts(cleanShortcuts({...prev,recent:[id,...prev.recent]}));
}
