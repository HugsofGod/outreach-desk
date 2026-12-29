import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validate,validateAll,isPastOrToday,matching,totals,breakdown,readWorkingFile,workingFile,publicJSON,publicCSV} from '../src/core.js';
const fixture=JSON.parse(readFileSync(new URL('../examples/demo.json',import.meta.url)));
const rows=validateAll(fixture,'2026-12-29');
const base=rows[0], change=x=>({...base,...x});
test('sample data is fictional and marked in both export formats',()=>{
 assert.equal(JSON.parse(publicJSON(rows,true)).sample,true);
 assert.equal(publicCSV(rows,true).split('FICTIONAL EXAMPLE').length-1,4);
});
test('only reviewed attendance, shifts and services are in aggregates',()=>{
 let s=totals(rows);
 assert.deepEqual([s.all,s.reviewed,s.drafts,s.attendance,s.volunteers,s.services,s.servicesKnown,s.regions],[6,4,2,369,41,368,3,3]);
 assert.equal(s.attendance,s.countedTotal+s.estimatedTotal);
 assert.equal(s.estimatedTotal,96);
});
test('reviewing one draft changes exactly its totals',()=>{
 const next=rows.map((r,i)=>i===1?{...r,status:'reviewed'}:r);
 const s=totals(next);
 assert.deepEqual([s.reviewed,s.attendance,s.volunteers,s.services],[5,445,49,444]);
});
test('missing attendance remains different from zero',()=>{
 for(const [input,expected] of [[0,0],['0',0],[null,null],['',null],[undefined,null]]){
  const r=validate(change({attendance:input}));
  assert.equal(r.attendance,expected);assert.equal(totals([r]).attendance,expected);
  if(expected===null)assert.equal(r.basis,'unknown');
 }
});
test('count rejects negatives, bad syntax, floats and extreme values',()=>{
 for(const value of [-1,'3.5','1e2','-8',NaN,1.4,1000000000,true,'  '])assert.throws(()=>validate(change({volunteers:value})));
});
test('unknown date allowed, invalid dates and future dates rejected',()=>{
 assert.equal(validate(change({date:null})).date,null);
 assert.ok(isPastOrToday('2024-02-29','2024-02-29'));
 for(const d of ['2026-02-29','2026-04-31','not a date','2026-12-30','2026-01-00',''])
   assert.throws(()=>validate(change({date:d}),'2026-12-29'));
});
test('matches missing date and filters year, region, status and words together',()=>{
 assert.equal(matching(rows,{year:'unknown'}).length,1);
 assert.deepEqual(matching(rows,{year:'2026',region:'rivers',status:'reviewed',q:'MARKET volunteers'}),[base]);
});
test('programme groups and case-insensitive region groups reflect reviewed rows',()=>{
 assert.deepEqual(breakdown(rows).map(r=>r.attendance),[189,96,84]);
 assert.equal(breakdown(rows,'region')[0].attendance,212);
 assert.equal(breakdown([base,change({region:'RIVERS',title:'Example B',id:'r2'})],'region').length,1);
});
test('normalised event keys catch likely duplicates but allow a different date',()=>{
 assert.throws(()=>validateAll([base,change({id:'repeated',title:' MARKET  health checks '})]),/already exist/);
 assert.throws(()=>validateAll([base,change({title:'Another event'})]),/Repeated/);
 assert.equal(validateAll([base,change({id:'fresh',date:'2026-12-10'})]).length,2);
});
test('guards common contact details and invisible control characters',()=>{
 for(const summary of ['Contact us at team@example.org','www.example.org','0801 234 5678','https://example.org','abc\u202ebad']){
  assert.throws(()=>validate(change({summary})));
 }
});
test('only allowed keys reach output, including working files',()=>{
 for(const fn of [publicJSON,publicCSV,workingFile]){
   const data=fn([change({internalNote:'SENSITIVE-FIELD'})]);
   assert.ok(!data.includes('SENSITIVE-FIELD'));
 }
});
test('public exports exclude drafts and reject empty selections',()=>{
 for(const fn of [publicJSON,publicCSV]){
   assert.ok(!fn(rows).includes(rows[1].title));assert.throws(()=>fn([rows[1]]));assert.throws(()=>fn([]));
 }
});
test('CSV quotes commas and double quotes and guards formula prefixes',()=>{
 const out=publicCSV([change({title:'  =2+2',partner:'Friends, "Together"'})]);
 assert.ok(out.includes('"\u0027=2+2"'));assert.ok(out.includes('"Friends, ""Together"""'));
 assert.ok(out.endsWith('\r\n'));
});
test('local restore needs explicit trust to retain review decisions',()=>{
 const data=workingFile(rows);
 assert.deepEqual(readWorkingFile(data,true),rows);
 assert.equal(totals(readWorkingFile(data)).reviewed,0);
});
test('working file import rejects malformed, public or oversized data',()=>{
 for(const s of ['','{}','null',publicJSON(rows),JSON.stringify({format:'outreach-desk/working/v1',sample:true,reports:rows}), ' '.repeat(12000001)]){
   assert.throws(()=>readWorkingFile(s));
 }
});
test('a malformed entry stops the full import',()=>{
 const file=JSON.parse(workingFile(rows));file.reports[2].status='ok';
 assert.throws(()=>readWorkingFile(JSON.stringify(file)),/Report 3/);
});
test('single-file build is self-contained and executable',()=>{
 const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
 assert.ok(!/<(?:script|link|img)[^>]+(?:src|href)=/i.test(html));
 assert.ok(!/\b(fetch|XMLHttpRequest|localStorage|indexedDB|sessionStorage|WebSocket)\b/.test(html));
 const code=html.split('<script>')[1].split('</script>')[0];
 assert.doesNotThrow(()=>new Function(code));
});
