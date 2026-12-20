import {test} from 'node:test';import assert from 'node:assert/strict';
import {routes,guides,englishRoutes,englishGuides,renderPage,renderNotFound} from './seo.mjs';
const html='<html lang="it"><head><meta name="robots" content="noindex,nofollow"><meta name="description" content="test"><title>test</title></head><body><div id="root"></div></body></html>';
test('all 11 routes are unique',()=>{assert.equal(routes.length,11);assert.equal(new Set(routes.map(r=>r.path)).size,11);assert.equal(new Set(routes.map(r=>r.title)).size,11)});
test('all 11 static routes stay noindex with no production canonical',()=>{for(const r of routes){const p=renderPage(html,r);assert.ok(p.includes('content="noindex,nofollow"'));assert.ok(!p.includes('rel="canonical"'));assert.ok(!/href="https?:\/\//.test(p));assert.ok(p.includes('<main'))}});
test('all eight guides and related paths remain available',()=>{const publicTools=routes.filter(r=>r.public&&r.id!=='home');assert.deepEqual(Object.keys(guides).sort(),publicTools.map(r=>r.id).sort());for(const r of publicTools){const g=guides[r.id];assert.equal(g.steps.length,3);assert.ok(g.intro.length>70&&g.tip.length>50);const p=renderPage(html,r);assert.ok(p.includes(g.heading.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')));for(const id of g.related){const related=publicTools.find(t=>t.id===id);assert.ok(related&&id!==r.id);assert.ok(p.includes('href="'+related.path+'"'))}}});
test('404 remains standalone',()=>{const p=renderNotFound();assert.match(p,/noindex,nofollow/);assert.ok(!p.includes('<script'));assert.ok(!p.includes('id="root"'))});
test('no accidental original origin or commercial links in guides',()=>{assert.ok(!JSON.stringify(guides).includes('studioPath'));assert.ok(!JSON.stringify(guides).includes('studioLink'))});

test('English pages stay local and noindex',()=>{assert.equal(englishRoutes.length,11);assert.equal(Object.keys(englishGuides).length,8);assert.equal(new Set([...routes,...englishRoutes].map(r=>r.path)).size,22);for(const r of englishRoutes){const p=renderPage(html,r);assert.ok(p.includes('<html lang="en">'));assert.ok(p.includes('noindex,nofollow'));assert.ok(!p.includes('href="https://')&&!p.includes('href="http://'));assert.ok(!p.includes('rel="canonical"'));if(englishGuides[r.id])assert.ok(p.includes(englishGuides[r.id].heading))}});

test('Epimind shares an image, never local work, in each language',()=>{
 for(const pages of [routes,englishRoutes]){
  const tool=pages.find(r=>r.id==='epimind');
  assert.ok(tool.public);
  const p=renderPage(html,tool,true);
  assert.match(p,/og:image" content="https:\/\/[^"]+\/epimind\.png"/);
  assert.ok(p.includes('ChatGPT')&&p.includes('Claude'));
  assert.ok(!renderPage(html,pages[0],true).includes('epimind.png'));
 }
});

test('social cards are localized, unique and restricted to public pages',()=>{
 for(const r of [...routes,...englishRoutes]){
  const page=renderPage(html,r,true);
  for(const name of ['og:title','og:description','og:image','og:url','twitter:card']){
   assert.equal(page.split('"'+name+'"').length-1,r.public?1:0,r.path+' '+name);
  }
  if(r.public&&r.id!=='epimind')assert.ok(page.includes('/'+(r.id==='epidrop'?'epidrop':'share')+'-'+(r.locale||'it')+'.png'));
 }
});
