import {describe,it,expect} from 'vitest';
import {emptyAiMemory,exampleAiMemory,memoryFields,memoryLimit,memoryProblem,validateAiMemory,readAiMemoryJSON,memoryText} from './aiMemory';
import {makeWork,validateWork} from './archiveModel';
describe('AI Workspace local context',()=>{
 it('starts empty and requires an objective before saving',()=>{expect(memoryProblem(emptyAiMemory())).toBe('empty');expect(()=>validateAiMemory(emptyAiMemory())).toThrow();});
 it('preserves the four MCP fields and their exact user text',()=>{const v={...exampleAiMemory('it'),objective:'  Test\n example  '};expect(validateAiMemory(v)).toEqual(v);expect(Object.keys(validateAiMemory(v))).toEqual([...memoryFields]);expect(readAiMemoryJSON(JSON.stringify(v))).toEqual(v)});
 it('rejects unknown fields, wrong types and over-limit text',()=>{const v=exampleAiMemory('en');expect(memoryProblem({...v,extra:'x'})).toBe('invalid');expect(memoryProblem({...v,progress:1})).toBe('invalid');expect(memoryProblem({...v,progress:'a'.repeat(memoryLimit+1)})).toBe('invalid');expect(()=>validateAiMemory(null)).toThrow()});
 it('rejects likely secrets without echoing their contents',()=>{const v={...exampleAiMemory(),instructions:'password: synthetic-secret-value'};expect(memoryProblem(v)).toBe('sensitive');expect(()=>validateAiMemory(v)).toThrow();try{validateAiMemory(v)}catch(e){expect(String(e)).not.toContain('synthetic-secret-value')}});
 it('rejects potential email addresses and private keys',()=>{expect(memoryProblem({...exampleAiMemory(),progress:'demo@example.invalid'})).toBe('sensitive');expect(memoryProblem({...exampleAiMemory(),progress:'-----BEGIN PRIVATE KEY-----'})).toBe('sensitive')});
 it('creates a bilingual manual handoff without changing content',()=>{const v=exampleAiMemory('it');expect(memoryText(v,'it')).toContain('## Obiettivo');expect(memoryText(v,'en')).toContain('## Objective');expect(memoryText(v,'en')).toContain(v.objective)});
 it('reads a valid archive export without trusting archive metadata',()=>{const v=exampleAiMemory();const w=makeWork('ai','Demo',v);expect(validateWork(w)).toEqual(w);expect(readAiMemoryJSON(JSON.stringify(w))).toEqual(v);expect(()=>readAiMemoryJSON(JSON.stringify({...w,data:{...v,extra:1}}))).toThrow()});
 it('rejects malformed or oversized JSON',()=>{expect(()=>readAiMemoryJSON('{bad')).toThrow();expect(()=>readAiMemoryJSON(' '.repeat(130*1024))).toThrow()});
});
