import {localizePlugin} from './scripts/localize.mjs';
import {defineConfig} from 'vite';
export default defineConfig({plugins:[localizePlugin()],server:{host:'0.0.0.0',port:3000,allowedHosts:true},preview:{host:'0.0.0.0',port:3000,allowedHosts:true},build:{target:'es2022'}});