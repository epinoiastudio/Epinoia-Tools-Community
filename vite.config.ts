import {readFileSync} from 'node:fs';
import {defineConfig} from 'vite';

const headersFile = readFileSync(new URL('./public/_headers', import.meta.url), 'utf8');
const headers = Object.fromEntries(
  headersFile.split('\n').filter(line => line.startsWith('  ')).map(line => {
    const separator = line.indexOf(':');
    return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()];
  }),
);

export default defineConfig({
  server: {host: '127.0.0.1', port: 3101, strictPort: true},
  preview: {host: '127.0.0.1', port: 3101, strictPort: true, headers},
  build: {target: 'es2022'},
});
