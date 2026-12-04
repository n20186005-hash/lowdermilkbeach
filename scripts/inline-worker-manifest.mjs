import { readFile, writeFile } from 'node:fs/promises';

const server = new URL('../.open-next/server-functions/default/', import.meta.url);
const handlerPath = new URL('handler.mjs', server);
const manifestPath = new URL('.next/server/functions-config-manifest.json', server);
const handler = await readFile(handlerPath, 'utf8');

// Next.js 16.5 reads this manifest with a computed require. OpenNext 1.20.19
// leaves that call in the generated bundle, where Workers cannot read it.
const dynamicRequire = 'require((0,_path.join)(this.distDir,"server",_constants.FUNCTIONS_CONFIG_MANIFEST))';
const occurrences = handler.split(dynamicRequire).length - 1;
if (occurrences !== 1) {
  throw new Error('Recheck the Next.js functions manifest integration after upgrading OpenNext.');
}

const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
await writeFile(handlerPath, handler.replace(dynamicRequire, () => `(${JSON.stringify(manifest)})`));
