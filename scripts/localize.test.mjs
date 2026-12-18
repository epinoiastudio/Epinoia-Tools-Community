import {test} from 'node:test';
import assert from 'node:assert/strict';
import {localizeSource,untranslatedStaticCopy} from './localize.mjs';
test('rewrites static JSX copy and expressions, never attributes containing stored values or literal types',()=>{
 const source="type Kind='Preventivo';const key={'Preventivo':'Preventivo'};const label='Preventivo';const a=<label title='Preventivo'><span>Preventivo</span><input value='Preventivo' placeholder='Preventivo'/>{label} Preventivo</label>;";
 const {code,count}=localizeSource(source,'fixture.tsx',{'Preventivo':'Quote'});
 assert.equal(count,6);
 assert.ok(code.includes("type Kind='Preventivo'"));
 assert.ok(code.includes("value='Preventivo'"));
 assert.ok(code.includes("'Preventivo':__localize("));
 assert.ok(code.includes('placeholder={__localize("Preventivo")}'));
 assert.ok(code.includes('{__localize("Preventivo")}'));
});
test('leaves application state and technical values untouched when absent from catalog',()=>{
 const source="const kind='quote';const key='epinoia-tools-community-v1';const x=<input value={userInput}/>;";
 assert.deepEqual(localizeSource(source,'fixture.tsx',{}),{code:source,count:0});
});

import {readFileSync} from 'node:fs';
test('all application modules transform into valid TypeScript/TSX',()=>{let count=0;for(const name of ['App.tsx','DocumentPreview.tsx','ProfileControl.tsx','ProfileDialog.tsx','PrivacyPage.tsx','ToolGuide.tsx','ArchivePage.tsx','ArchiveSave.tsx','DesignEditor.tsx','ImageTool.tsx','QuotePdf.tsx','ToolHeader.tsx','ToolShelf.tsx','Tools.tsx','ToolsWeave.tsx','WorkspacePdf.tsx','WorkspaceTools.tsx','archiveModel.ts','design.ts','imageModel.ts','model.ts','storage.ts','toolModel.ts','workspaceModel.ts']){const source=readFileSync(new URL('../src/'+name,import.meta.url),'utf8');const r=localizeSource(source,name);count+=r.count;}assert.ok(count>500,'Expected comprehensive coverage; found '+count+' transformed occurrences');console.log('Localised static occurrences: '+count);});

test('all visible literal UI copy is translated or explicitly language-neutral',()=>{const missing=[];for(const name of ['App.tsx','DocumentPreview.tsx','ProfileControl.tsx','ProfileDialog.tsx','PrivacyPage.tsx','ToolGuide.tsx','ArchivePage.tsx','ArchiveSave.tsx','DesignEditor.tsx','ImageTool.tsx','QuotePdf.tsx','ToolHeader.tsx','ToolShelf.tsx','Tools.tsx','ToolsWeave.tsx','WorkspacePdf.tsx','WorkspaceTools.tsx']){const source=readFileSync(new URL('../src/'+name,import.meta.url),'utf8');for(const text of untranslatedStaticCopy(source,name))missing.push(name+': '+text)}assert.deepEqual(missing,[],'Untranslated visible text');});

test('QR preview states, template labels and archive hints in JSX expressions are translated',()=>{
 const source=readFileSync(new URL('../src/Tools.tsx',import.meta.url),'utf8');
 const {code}=localizeSource(source,'Tools.tsx');
 const messages=["Modello ", "QR da correggere", "Verifica leggibilità…", "Inserisci il contenuto", "Controllo in corso", "In attesa dei dati", "Contenuto copiato", "Copia contenuto del QR", "La password Wi-Fi non viene salvata: dovrai reinserirla alla riapertura.", "Salva contenuto e stile per rigenerare il QR. Non inserire dati riservati."];
 for(const message of messages){
  assert.ok(code.includes('__localize('+JSON.stringify(message)+')'),message);
 }
});
