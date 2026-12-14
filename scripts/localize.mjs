import ts from 'typescript';
import {readFileSync} from 'node:fs';
const dictionary=JSON.parse(readFileSync(new URL('../src/strings.en.json',import.meta.url),'utf8'));
// Only application copy is eligible. No DOM rewriting, runtime translation service,
// user-provided strings, imported documents, identifiers, routes or storage keys.
const files=new Set(['AiWorkspace.tsx','App.tsx','DocumentPreview.tsx','ProfileControl.tsx','ProfileDialog.tsx','PrivacyPage.tsx','ToolGuide.tsx','ArchivePage.tsx','ArchiveSave.tsx','DesignEditor.tsx','ImageTool.tsx','QuotePdf.tsx','ToolHeader.tsx','ToolShelf.tsx','Tools.tsx','ToolsWeave.tsx','WorkspacePdf.tsx','WorkspaceTools.tsx','archiveModel.ts','design.ts','imageModel.ts','model.ts','storage.ts','toolModel.ts','workspaceModel.ts']);
const attributes=new Set(['aria-label','title','alt','placeholder','label','desc','defaultName','hint']);
const has=(map,key)=>Object.prototype.hasOwnProperty.call(map,key);
const call=key=>'__localize('+JSON.stringify(key)+')';
export function localizeSource(code,filename,map=dictionary){
 const ast=ts.createSourceFile(filename,code,ts.ScriptTarget.Latest,true,filename.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
 if(ast.parseDiagnostics.length)throw Error('Localisation: invalid source '+filename);
 const edits=[];
 const edit=(start,end,value)=>edits.push({start,end,value});
 function visit(n){
  if(ts.isJsxText(n)){
   const raw=code.slice(n.pos,n.end),key=raw.trim().replace(/\s+/g,' ');
   if(key&&has(map,key)){
    const leading=/^\s/.test(raw)&&!/^\s*\n/.test(raw)?' ':'';
    const trailing=/\s$/.test(raw)&&!/\n\s*$/.test(raw)?' ':'';
    edit(n.pos,n.end,'{'+(leading?JSON.stringify(leading)+'+':'')+call(key)+(trailing?'+'+JSON.stringify(trailing):'')+'}');
   }
   return;
  }
  if(ts.isStringLiteral(n)||ts.isNoSubstitutionTemplateLiteral(n)){
   const key=n.text,p=n.parent;
   if(!has(map,key))return;
   if(ts.isJsxAttribute(p)){
    if(attributes.has(p.name.getText(ast)))edit(n.getStart(ast),n.end,'{'+call(key)+'}');
    return;
   }
   // Keep literal types, keys, imports, property access, directives and enum members.
   if(ts.isLiteralTypeNode(p)||ts.isImportDeclaration(p)||ts.isExportDeclaration(p)||ts.isExternalModuleReference(p)||ts.isModuleDeclaration(p)||ts.isImportTypeNode(p)||ts.isElementAccessExpression(p)||ts.isExpressionStatement(p)||((ts.isPropertyAssignment(p)||ts.isPropertyDeclaration(p)||ts.isMethodDeclaration(p)||ts.isEnumMember(p)||ts.isPropertySignature(p))&&p.name===n))return;
   edit(n.getStart(ast),n.end,call(key));return;
  }
  ts.forEachChild(n,visit);
 }
 visit(ast);
 if(!edits.length)return {code,count:0};
 let out=code;
 for(const e of edits.sort((a,b)=>b.start-a.start))out=out.slice(0,e.start)+e.value+out.slice(e.end);
 out="import {tr as __localize} from './locale';\n"+out;
 const check=ts.createSourceFile(filename,out,ts.ScriptTarget.Latest,true,filename.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
 if(check.parseDiagnostics.length)throw Error('Localisation: generated invalid source '+filename);
 return {code:out,count:edits.length};
}
export function localizePlugin(){
 return {name:'epinoia-local-copy',enforce:'pre',transform(code,id){
  const filename=id.split('?')[0].replace(/\\/g,'/');
  if(!filename.includes('/src/')||!files.has(filename.split('/').pop()))return null;
  const result=localizeSource(code,filename);
  return result.count?{code:result.code,map:null}:null;
 }};
}

// Audit every visible static JSX text node and literal UI attribute. Keep a small,
// explicit allowlist for language-neutral text (names, technical units and symbols).
const neutral=new Set(['Community','community','Epinoia Tools Community','Epinoia Tools Community home','v3.4.1-community.1','ἐπίνοια','Epinoia','epinoia','Tools','Tools.','tools','Studio','Brand Studio','Project Planner','Business','Home','Editor','Demo','PDF','JSON','PNG','JPG','SVG','WebP','Wi-Fi','Email','WhatsApp','WPA','WEP','WPA / WPA2','S','M','L','Aa','Aa Bb Cc 0123456789','A4','· A4','BRAND / PREVIEW','Social 4:5','Timeline','PNG:','px','px ·','/h','epinoia-qr','English','Italiano','Epinoia Tools home','IT','EN','×']);
export function untranslatedStaticCopy(code,filename){
 const ast=ts.createSourceFile(filename,code,ts.ScriptTarget.Latest,true,filename.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
 const missing=new Set();
 function check(raw){const key=raw.trim().replace(/\s+/g,' ');if(!key||!/\p{L}/u.test(key)||has(dictionary,key)||neutral.has(key)||/^v\d+\.\d+\.\d+$/.test(key)||/^https?:\/\//.test(key))return;missing.add(key)}
 function visit(n){if(ts.isJsxText(n))check(code.slice(n.pos,n.end));else if(ts.isJsxAttribute(n)&&attributes.has(n.name.getText(ast))&&n.initializer&&ts.isStringLiteral(n.initializer))check(n.initializer.text);ts.forEachChild(n,visit)}
 visit(ast);return [...missing];
}
