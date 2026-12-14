import {blankParty,partyFields,type Party,type Quote} from './model';
import {initialBrand,validateBrand,type Brand} from './workspaceModel';
import {normalizeDesign} from './design';

export const profileKey='epinoia-tools-community-profile-v1';
export type Profile={schema:1;issuer:Party;brand:Brand};
export function readProfile(raw:string):Profile{
 const value=JSON.parse(raw);
 if(value?.schema!==1)throw Error();
 const issuer=blankParty();
 for(const {key} of partyFields){
   const field=value.issuer?.[key];
   if(typeof field!=='string'||field.length>300)throw Error();
   issuer[key]=field;
 }
 return {schema:1,issuer,brand:validateBrand(value.brand)};
}

// Never persist clients, document contents, totals or payment details.
export function fromDocument(q:Quote,previous?:Profile):Profile{
 const brand=previous?.brand??initialBrand();
 return readProfile(JSON.stringify({
   schema:1,issuer:q.issuer,brand:{...brand,name:q.issuer.name.slice(0,150),
     colors:[q.accent,...brand.colors.slice(1)],logo:q.logo,font:normalizeDesign(q.design).font}
 }));
}
export function fromKit(brand:Brand,previous?:Profile):Profile{
 const issuer=previous?.issuer??blankParty();
 return {schema:1,issuer:{...issuer,name:issuer.name||brand.name},brand:validateBrand(brand)};
}
export function documentFields(profile:Profile,q:Quote):Partial<Quote>{
 const {issuer,brand}=profile;
 return {issuer:{...issuer},accent:brand.colors[0],logo:brand.logo,design:{...normalizeDesign(q.design),font:brand.font}};
}
