// Public routes only. Never include a document title or other user data.
export function shareTags(route) {
 if(!route.public)return {};
 const origin='https://epinoia-tools-community.pages.dev';
 const lang=route.locale==='en'?'en':'it';
 const image=route.id==='epimind'?'epimind.png':'share-'+lang+'.png';
 return {
  'og:title':route.title,'og:description':route.description,'og:url':origin+route.path,
  'og:type':'website','og:locale':lang==='en'?'en_US':'it_IT',
  'og:image':origin+'/'+image,'og:image:alt':route.id==='epimind'?'Epimind · One memory. Every AI.':'Epinoia Tools Community',
  'twitter:card':'summary_large_image'
 };
}
