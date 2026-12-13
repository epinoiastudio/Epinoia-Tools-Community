import {readFile} from 'node:fs/promises';

const lock = JSON.parse(await readFile(new URL('../package-lock.json', import.meta.url), 'utf8'));
const packages = Object.entries(lock.packages ?? {}).filter(([path]) => path);
if (lock.lockfileVersion !== 3 || !packages.length) {
  throw Error('A version 3 npm lockfile with pinned dependencies is required.');
}

for (const [path, dependency] of packages) {
  const resolved = new URL(dependency.resolved);
  const registryTarball = resolved.origin === 'https://registry.npmjs.org'
    && !resolved.username && !resolved.password
    && !resolved.search && !resolved.hash && resolved.pathname.endsWith('.tgz');
  const integrityPinned = /^sha512-[A-Za-z0-9+/]{86}==$/.test(dependency.integrity ?? '');
  if (!dependency.version || !registryTarball || !integrityPinned) {
    throw Error(`Invalid registry or integrity for ${path}`);
  }
}
console.log(`Verified registry URLs and SHA-512 entries for ${packages.length} dependencies.`);
