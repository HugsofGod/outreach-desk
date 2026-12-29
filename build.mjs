import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {validateAll} from './src/core.js';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const sample=validateAll(JSON.parse(read('examples/demo.json')),'2026-12-29');
const parts={
  STYLE:read('src/style.css'),
  CORE:read('src/core.js').replace(/^export /gm,''),
  SAMPLES:JSON.stringify(sample).replaceAll('<','\\u003c'),
  APP:read('src/app.js')
};
let html=read('src/page.html');
for(const [key,s] of Object.entries(parts)){
  if(!html.includes('/*'+key+'*/')||/<\/(script|style)/i.test(s)) throw Error('Invalid template part '+key);
  html=html.replace('/*'+key+'*/',()=>s);
}
mkdirSync(new URL('dist/',import.meta.url),{recursive:true});
writeFileSync(new URL('dist/index.html',import.meta.url),html);
