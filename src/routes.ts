import routes from './routes.json';
import type {DocumentKind} from './model';
export type Page='home'|'editor'|'drafts'|'privacy'|'price'|'qr'|'images'|'brand'|'planner';
export type Route={id:string;page:Page;kind?:DocumentKind;path:string;title:string;description:string;public:boolean};
export const allRoutes=routes as Route[];
export function normalizePath(path:string){return '/'+path.split('/').filter(Boolean).join('/')+(path.split('/').filter(Boolean).length?'/':'')}
export function routeFromPath(path:string):Route|undefined{return allRoutes.find(r=>r.path===normalizePath(path))}
export function routeFor(page:Page,kind:DocumentKind='quote'):Route{return allRoutes.find(r=>r.page===page&&(page!=='editor'||r.kind===kind))??allRoutes[0]}
export function toolPath(id:string){return allRoutes.find(r=>r.id===id)?.path??'/'}
export function updateMetadata(route:Route){
 document.title=route.title;document.querySelector('meta[name=description]')?.setAttribute('content',route.description);
 document.querySelector('link[rel=canonical]')?.remove();
 document.querySelector('meta[name=robots]')?.setAttribute('content','noindex,nofollow');
}
