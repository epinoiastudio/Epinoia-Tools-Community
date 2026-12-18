import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
export const routes=JSON.parse(await readFile(resolve(root,'src/routes.json'),'utf8'));
export const guides=JSON.parse(await readFile(resolve(root,'src/toolGuides.json'),'utf8'));
export const englishRoutes=JSON.parse(await readFile(resolve(root,'src/routes.en.json'),'utf8'));
export const englishGuides=JSON.parse(await readFile(resolve(root,'src/toolGuides.en.json'),'utf8'));
const allRoutes=[...routes,...englishRoutes];
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
export function renderPage(template,route){
 const en=route.locale==='en',localRoutes=en?englishRoutes:routes,localGuides=en?englishGuides:guides;const g=localGuides[route.id];
 const link=r=>'<a href="'+esc(r.path)+'">'+esc(r.title.split(' | ')[0])+'</a>';
 const guide=g?'<section class="tool-guide"><h2>'+esc(g.heading)+'</h2><p>'+esc(g.intro)+'</p><ol>'+g.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol><p>'+esc(g.tip)+'</p><nav aria-label="'+(en?'Related tools':'Strumenti correlati')+'">'+g.related.map(id=>{const r=localRoutes.find(item=>item.id===id&&item.public);if(!r)throw Error('Related route missing: '+id);return link(r)}).join(' ')+'</nav></section>':'';
 const preview=route.id==='epimind'?'<meta data-epimind-preview property="og:image" content="https://epinoia-tools-community.pages.dev/epimind.png"><meta data-epimind-preview property="og:image:alt" content="Epimind · One memory. Every AI."><meta data-epimind-preview name="twitter:card" content="summary_large_image">'+'<meta data-epimind-preview property="og:title" content="'+esc(route.title)+'"><meta data-epimind-preview property="og:description" content="'+esc(route.description)+'">' :'';
 const fallback='<main class="seo-start"><h1>'+esc(route.title)+'</h1><p>'+esc(route.description)+'</p><p>'+(en?'JavaScript is required to use the interactive tools.':'Per utilizzare gli strumenti interattivi è necessario JavaScript.')+'</p>'+guide+'<nav aria-label="'+(en?'Available tools':'Strumenti disponibili')+'"><ul>'+localRoutes.filter(r=>r.public).map(r=>'<li>'+link(r)+'</li>').join('')+'</ul></nav><a href="'+localRoutes.find(r=>r.id==='privacy').path+'">'+(en?'Privacy and how it works':'Privacy e funzionamento')+'</a> · <a href="'+(en?routes:englishRoutes).find(r=>r.id===route.id).path+'">'+(en?'Italiano':'English')+'</a></main>';
 if(!/<div id="root">\s*<\/div>/.test(template))throw Error('Root HTML mancante');
 return template.replace('</head>',preview+'</head>').replace('<html lang="it">','<html lang="'+(en?'en':'it')+'">').replace(/<meta name="robots" content="[^"]*">/,'<meta name="robots" content="noindex,nofollow">').replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+esc(route.description)+'">').replace(/<title>.*?<\/title>/,'<title>'+esc(route.title)+'</title>').replace(/<link\s+rel="canonical"[^>]*>/g,'').replace(/<div id="root">\s*<\/div>/,()=>'<div id="root">'+fallback+'</div>');
}
export function renderNotFound(){return '<!doctype html><html lang="it"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Pagina non trovata | Epinoia Tools Community</title></head><body><main><h1>Pagina non trovata</h1><a href="/">Torna agli strumenti</a></main></body></html>'}
export async function buildSEO(output=resolve(root,'dist')){
 const template=await readFile(resolve(output,'index.html'),'utf8');
 for(const route of allRoutes){const path=resolve(output,route.path.slice(1),'index.html');await mkdir(dirname(path),{recursive:true});await writeFile(path,renderPage(template,route))}
 await writeFile(resolve(output,'404.html'),renderNotFound());
 await writeFile(resolve(output,'en/404.html'),renderNotFound().replace('lang="it"','lang="en"').replaceAll('Pagina non trovata','Page not found').replace('Torna agli strumenti','Back to tools').replace('href="/"','href="/en/"'));
 await copyFile(resolve(root,'LICENSE'),resolve(output,'LICENSE'));
 await writeFile(resolve(output,'robots.txt'),'User-agent: *\nAllow: /\n# Community preview; pages carry noindex.\n');
 console.log('Community: '+allRoutes.length+' static pages, noindex; no production sitemap');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)await buildSEO();
