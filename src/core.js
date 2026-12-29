// Portable data functions. No DOM, library, storage or network access.
export const programmes = ['Health', 'Education', 'Water & hygiene', 'Welfare', 'Environment', 'Other'];
export const fields = ['id','title','programme','team','partner','venue','region','date','attendance','basis','services','volunteers','summary','status'];
const sizes = {title:110,team:100,partner:100,venue:120,region:75,summary:1300};
const names = {title:'Report title',team:'Team',partner:'Partner',venue:'Venue',region:'State or region',summary:'Summary',attendance:'Attendance',services:'Service contacts',volunteers:'Volunteers'};

export function localDay(now=new Date()){
  const pad = n => String(n).padStart(2,'0');
  return [now.getFullYear(),pad(now.getMonth()+1),pad(now.getDate())].join('-');
}
export function isPastOrToday(s,today=localDay()){
  if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<'0001-01-01'||s>today) return false;
  const dt=new Date(s+'T00:00:00Z');
  return !isNaN(dt.valueOf()) && dt.toISOString().slice(0,10)===s;
}
export function parseCount(value,field){
  if(value===null || value===undefined || value==='') return null;
  if(typeof value==='string' && /^[0-9]{1,9}$/.test(value)) value=Number(value);
  if(!Number.isSafeInteger(value)||value<0||value>999999999)
    throw new Error(names[field]+' must be a whole number from 0 to 999,999,999 or left blank.');
  return value;
}
function shortText(s,key){
  if(s===undefined && key==='partner') return '';
  if(typeof s!=='string') throw new Error(names[key]+' needs text.');
  s=s.trim().replace(/\s+/gu,' ');
  if(!s && key!=='partner') throw new Error('Enter the '+names[key].toLowerCase()+'.');
  if(s.length>sizes[key]) throw new Error(names[key]+' is too long. Limit it to '+sizes[key]+' characters.');
  if(/[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/u.test(s)) throw new Error('Remove control characters from '+names[key].toLowerCase()+'.');
  if(/\S+@\S+|https?:\/\/|www\.|(?:\d[ ()+.-]*){10,}/iu.test(s))
    throw new Error('Remove the possible contact detail or link from '+names[key].toLowerCase()+'. Use aggregate information only.');
  return s;
}
// Rebuild each report from the permitted fields so extra keys never reach an export.
export function validate(row,today=localDay()){
  if(!row || typeof row!=='object' || Array.isArray(row)) throw new Error('Each report must be an object.');
  if(typeof row.id!=='string'||! /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,47}$/.test(row.id)) throw new Error('Invalid report ID.');
  if(!programmes.includes(row.programme)) throw new Error('Choose a programme.');
  if(!['draft','reviewed'].includes(row.status)) throw new Error('Choose draft or reviewed.');
  const r={id:row.id,programme:row.programme,status:row.status};
  for(const key of Object.keys(sizes)) r[key]=shortText(row[key],key);
  if(row.date!==null && !isPastOrToday(row.date,today)) throw new Error('Enter a valid date up to today or select Date unconfirmed.');
  r.date=row.date;
  for(const k of ['attendance','services','volunteers']) r[k]=parseCount(row[k],k);
  if(r.attendance===null) r.basis='unknown';
  else if(['counted','estimated'].includes(row.basis)) r.basis=row.basis;
  else throw new Error('Choose counted or estimated for attendance.');
  return r;
}
export function eventKey(r){
  return JSON.stringify([r.title,r.venue,r.region,r.date].map(v=>String(v).normalize('NFKC').toLowerCase().trim().replace(/\s+/gu,' ')));
}
export function validateAll(rows,today=localDay()){
  if(!Array.isArray(rows)||rows.length>1000) throw new Error('Use a list of up to 1,000 reports.');
  const ids=new Set(),events=new Set();
  return rows.map((row,i)=>{
    try {
      const r=validate(row,today), k=eventKey(r);
      if(ids.has(r.id)) throw new Error('Repeated report ID.');
      if(events.has(k)) throw new Error('That title, venue, region and date already exist. Check the original report or distinguish the events.');
      ids.add(r.id); events.add(k);
      return r;
    }catch(err){throw new Error('Report '+(i+1)+'. '+err.message);}
  });
}
export function matching(rows,{q='',region='',year='',status=''}={}){
  const words=q.toLowerCase().trim().split(/\s+/u);
  return rows.filter(r=>(!region||r.region.toLowerCase()===region.toLowerCase())
    &&(!year||(r.date?.slice(0,4)||'unknown')===year)
    &&(!status||r.status===status)
    && words.every(w=>[r.title,r.venue,r.programme,r.region,r.team,r.partner,r.summary].join(' ').toLowerCase().includes(w)));
}
export function totals(rows){
  const ok=rows.filter(r=>r.status==='reviewed');
  const sum=(list,k)=>list.reduce((n,r)=>n+(r[k]??0),0);
  const known=(list,k)=>list.filter(r=>r[k]!==null).length;
  const s={all:rows.length,reviewed:ok.length,drafts:rows.length-ok.length,
    regions:new Set(ok.map(r=>r.region.toLowerCase())).size,undated:ok.filter(r=>!r.date).length};
  for(const k of ['attendance','services','volunteers']){
    s[k+'Known']=known(ok,k);
    s[k]=s[k+'Known']?sum(ok,k):null;
  }
  const estimated=ok.filter(r=>r.basis==='estimated');
  s.estimates=estimated.length;
  s.estimatedTotal=sum(estimated,'attendance');
  s.countedTotal=sum(ok.filter(r=>r.basis==='counted'),'attendance');
  return s;
}
export function breakdown(rows,field='programme'){
  if(!['programme','region'].includes(field)) throw new Error('Invalid grouping.');
  const groups=new Map();
  for(const r of rows.filter(r=>r.status==='reviewed')){
    const key=r[field].toLowerCase();
    if(!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(r);
  }
  return [...groups.values()].map(list=>({label:list[0][field],...totals(list)}))
    .sort((a,b)=>(b.attendance??-1)-(a.attendance??-1)||a.label.localeCompare(b.label));
}
function selected(rows){
  const ok=validateAll(rows).filter(r=>r.status==='reviewed');
  if(!ok.length) throw new Error('Review at least one report before exporting.');
  return ok;
}
function csvCell(value){
  if(value===null) return '""';
  let cell=String(value);
  // Guard common formula prefixes when a CSV is opened as a spreadsheet.
  if(/^[\s\u0000-\u001F\u200B-\u200F\uFEFF]*[=+@\-＝＋＠－]/u.test(cell)) cell="'"+cell;
  return '"'+cell.replaceAll('"','""')+'"';
}
export function publicCSV(rows,sample=false){
  const head=['dataset',...fields];
  const body=selected(rows).map(r=>[sample?'FICTIONAL EXAMPLE':'reports',...fields.map(k=>r[k])]);
  return [head,...body].map(line=>line.map(csvCell).join(',')).join('\r\n')+'\r\n';
}
export function publicJSON(rows,sample=false){
  return JSON.stringify({format:'outreach-desk/public/v1',sample:!!sample,reports:selected(rows)},null,2);
}
export function workingFile(rows){
  return JSON.stringify({format:'outreach-desk/working/v1',sample:false,reports:validateAll(rows)},null,2);
}
export function readWorkingFile(str,keepReviewed=false){
  if(typeof str!=='string'||str.length>12000000) throw new Error('Choose a working file below 12 MB.');
  let parsed;
  try{parsed=JSON.parse(str.replace(/^\uFEFF/u,''));}catch{throw new Error('Unreadable JSON. Choose a working file saved from Outreach Desk.');}
  if(parsed?.format!=='outreach-desk/working/v1'||parsed.sample!==false)
    throw new Error('Choose your saved working file. Public exports and sample files are separate.');
  return validateAll(parsed.reports).map(r=>keepReviewed?r:{...r,status:'draft'});
}
