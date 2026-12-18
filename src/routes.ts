import routes from './routes.json';
import enRoutes from './routes.en.json';
import {locale,type Locale} from './locale';
import type {DocumentKind} from './model';
export type Page='home'|'editor'|'drafts'|'privacy'|'price'|'qr'|'images'|'brand'|'planner'|'epimind';
export type Route={id:string;page:Page;kind?:DocumentKind;path:string;title:string;description:string;public:boolean;locale?:Locale};
export const allRoutes=routes as Route[];
export const englishRoutes=enRoutes as Route[];
export const localizedRoutes=[...allRoutes,...englishRoutes];
export const routesForLanguage=(language:Locale=locale)=>language==='en'?englishRoutes:allRoutes;
export function normalizePath(path:string){return '/'+path.split('/').filter(Boolean).join('/')+(path.split('/').filter(Boolean).length?'/':'')}
export function routeFromPath(path:string):Route|undefined{return localizedRoutes.find(r=>r.path===normalizePath(path))}
export function routeFor(page:Page,kind:DocumentKind='quote',language:Locale=locale):Route{const list=routesForLanguage(language);return list.find(r=>r.page===page&&(page!=='editor'||r.kind===kind))??list[0]}
export function toolPath(id:string,language:Locale=locale){return routesForLanguage(language).find(r=>r.id===id)?.path??routesForLanguage(language)[0].path}
export function updateMetadata(route:Route){
 document.documentElement.lang=route.locale??'it';
 document.querySelectorAll('[data-epimind-preview]').forEach(node=>node.remove());
 if(route.id==='epimind'){
  for(const [key,value] of Object.entries({'og:image':'https://epinoia-tools-community.pages.dev/epimind.png','og:image:alt':'Epimind · One memory. Every AI.','twitter:card':'summary_large_image','og:title':route.title,'og:description':route.description})){
   const meta=document.createElement('meta');
   meta.dataset.epimindPreview='';
   meta.setAttribute(key.startsWith('og:')?'property':'name',key);
   meta.content=value;
   document.head.append(meta);
  }
 }
 document.title=route.title;document.querySelector('meta[name=description]')?.setAttribute('content',route.description);
 document.querySelectorAll('link[rel=canonical],link[rel=alternate][hreflang]').forEach(node=>node.remove());
 document.querySelector('meta[name=robots]')?.setAttribute('content','noindex,nofollow');
}
