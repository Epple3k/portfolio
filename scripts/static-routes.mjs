// Optional static-host deployment: generate route shells for hosts without SPA rewrites.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
const shell=await readFile('dist/index.html','utf8');
const routes=['documentation','lab','info','information','notes','projects/ledgerline','projects/2030canvas','projects/2030-canvas','projects/research-atlas','projects/attention-field','projects/aural-field'];
for(const route of routes){const folder=join('dist',route);await mkdir(folder,{recursive:true});await writeFile(join(folder,'index.html'),shell);}
await writeFile('dist/404.html',shell);
console.log(`Generated ${routes.length} static route shells.`);
