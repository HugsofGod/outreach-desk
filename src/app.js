// Browser controller. Both workspaces are in memory until the tab is closed.
const icons={
 list:'M8 5h13M8 12h13M8 19h13M3 5h.6M3 12h.6M3 19h.6',
 chart:'M4 20h16M6 16v-4M12 16V4M18 16V8',
 folder:'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8c-.8.3-1 1-1 2M12 17h.01',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3',
 plus:'M12 5v14M5 12h14', close:'M6 6l12 12M6 18 18 6', search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
 shield:'M12 3 4 6v5q0 7 8 10 8-3 8-10V6zM8.5 11.5l2.5 2.5 4-4.3',
 check:'M5 12l4 4L19 6',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
 edit:'M16 4l4 4M4 20l4-1L21 6l-3-3L5 16z',
 file:'M5 3h9l5 5v13H5zM14 3v5h5M9 12h6M9 16h6',
 copy:'M9 9h11v12H9zM14 6V3H4v12h2',
 print:'M6 8V3h12v5M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11h.2',
 0:'M2 12h5l3-8 4 16 3-8h5',
 1:'M12 7C9 5 6 5 2 5v14q6-1 10 1 4-2 10-1V5q-6 0-10 2zM12 7v13',
 2:'M12 2q7 8 7 12a7 7 0 1 1-14 0q0-4 7-12M9 14q0 3 3 3',
 3:'M12 20 4 12C-2 5 8 0 12 7c4-7 14-2 8 5z',
 4:'M4 20 16 8M7 17C1 3 18 7 21 3c-1 12-4 18-14 14z',
 5:'M3 7h18v13H3zM8 7V4h8v3M3 12h18'
};
const $=s=>document.querySelector(s);
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const int=new Intl.NumberFormat('en-GB');
const nf=n=>n==null?'N/A':int.format(n);
const dt=s=>s?new Date(s+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'Unconfirmed';
const regIcon=r=>`<span class="art a${programmes.indexOf(r.programme)}">${icon(programmes.indexOf(r.programme))}</span>`;
const badge=r=>r.status==='reviewed'?`<span class="pill ok">${icon('check')}Reviewed</span>`:`<span class="pill pending">${icon('clock')}Draft</span>`;
const btn=(name,label,kind='',sym='')=>`<button type="button" class="${kind}" data-do="${name}">${sym?icon(sym):''}${label}</button>`;
const regTitle='Outreach register',sumTitle='Outreach summary';
let mine=[],sample=true,summary=false,dirty=false,selectedId=null,pendingFile=null,changedForm=false,timer;
const rows=()=>sample?examples:mine;
const active=()=>rows().find(x=>x.id===selectedId);
const dialog=$('#dialog');
const plural=(n,t)=>nf(n)+' '+t+(n===1?'':t==='match'?'es':'s');
const filters=()=>Object.fromEntries(['q','year','region','status'].map(k=>[k,$('#'+k).value]));
const shown=()=>matching(rows(),filters()).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
function notify(t){
 clearTimeout(timer); $('#toast').textContent=t;
 timer=setTimeout(()=>$('#toast').textContent='',4800);
}
function scopeText(){
 const f=filters();
 return [f.q.trim()?'“'+f.q.trim()+'”':'',f.year==='unknown'?'Unconfirmed date':f.year,f.region].filter(Boolean).join(' / ')||'All dates and regions';
}
function syncSelect(name,choices,label){
 const el=$('#'+name), before=el.value;
 el.innerHTML=`<option value="">${label}</option>`+choices.map(x=>`<option value="${esc(x)}">${x==='unknown'&&name==='year'?'Unconfirmed':esc(x)}</option>`).join('');
 el.value=choices.includes(before)?before:'';
}
function syncOptions(){
 syncSelect('year',[...new Set(rows().filter(x=>x.date).map(x=>x.date.slice(0,4)))].sort().reverse().concat(rows().some(r=>!r.date)?['unknown']:[]),'All years');
 const areas=new Map(rows().map(r=>[r.region.toLowerCase(),r.region]));
 syncSelect('region',[...areas.values()].sort(),'All regions');
}
function clearFilters(){
 for(const k of Object.keys(filters())) $('#'+k).value='';
}
function render(reset=false){
 if(reset) clearFilters();
 syncOptions();
 $('#heading').textContent=summary?sumTitle:regTitle;
 $('#mode').innerHTML=sample?`<span class="sample">Fictional examples</span>${btn('switch','Use my reports','link')}`:
   `<span class="my">My reports</span>${btn('switch','View examples','link')}${dirty?btn('save','Save file','link','download'):''}`;
 document.querySelectorAll('nav button').forEach(b=>{
   if((b.dataset.do==='summary')===summary) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current');
 });
 $('#status').hidden=summary;
 $('#status').options[0].textContent=window.matchMedia('(max-width:375px)').matches?'Status':'All statuses';
 if(summary) $('#status').value='';
 $('#saveStatus').innerHTML=sample?'Sample reports are separate from your files.':
   (dirty?`Unsaved changes. ${btn('save','Save working file','link')}`:'Save a working file before closing this tab.');
 draw();
}
function stat(name,value,sub){
 return `<div class="stat"><div>${name}</div><strong>${value}</strong><small>${sub}</small></div>`;
}
function metrics(s){
 const details=(k,base)=>s.reviewed===0?'No reviewed reports':s[k+'Known']<s.reviewed?
   (s.reviewed-s[k+'Known'])+' unreported'+(k==='attendance'&&s.estimates?' · includes estimates':''):base;
 return stat('Reviewed reports',nf(s.reviewed),s.drafts?plural(s.drafts,'draft')+' pending':s.all?'All reports reviewed':'No reports')+
 stat('Attendance',nf(s.attendance),details('attendance',s.estimates?'Includes '+plural(s.estimates,'estimate'):'Counted per event'))+
 stat('Volunteer shifts',nf(s.volunteers),details('volunteers','Across '+plural(s.regions,'region')));
}
function chart(list){
 const groups=breakdown(list).filter(g=>g.attendance!==null), gs=groups.slice(0,3);
 return `<div class="bars"><div>${gs.length?(groups.length>3?'Top 3 programmes by attendance':'Attendance by programme'):'Review queue'}</div>${gs.length?
 gs.map(g=>`<div class="bar"><span>${esc(g.label)}</span><span class="track"><span style="width:${100*g.attendance/(gs[0].attendance||1)}%"></span></span><b>${nf(g.attendance)}</b></div>`).join(''):
 '<small>Reviewed attendance will appear here once you record a headcount.</small>'}</div>`;
}
function draw(){
 const list=shown(),s=totals(list),filtered=Object.values(filters()).some(Boolean);
 $('#stats').innerHTML=metrics(s)+chart(list);
 $('#export').disabled=!s.reviewed;
 $('#export').title=s.reviewed?'Export reviewed reports':'Review a report first';
 $('#filterMessage').hidden=!filtered;
 $('#filterMessage').innerHTML=plural(list.length,'match')+' from '+plural(rows().length,'report')+btn('clear','Clear filters','link');
 const empty=`<div class="empty">${icon(filtered?'search':'file')}<h2>${filtered?'No matching reports':'Start your register'}</h2>
 <p>${filtered?'Try a shorter search or clear the filters.':'Add an outreach or open a working file from your device.'}</p>
 ${filtered?btn('clear','Clear filters'):btn('files','Open a file','','folder')}</div>`;
 $('#content').innerHTML=!list.length?empty:summary?summaryHTML(list):register(list);
}
function register(list){
 return `<div class="sheet">
 <div class="columns" aria-hidden="true"><span>Outreach</span><span>Date</span><span>Region</span><span class="num">Attendance</span><span>Review status</span></div>
 ${list.map(r=>`<button class="report" data-id="${esc(r.id)}">
 <span class="subject">${regIcon(r)}<span><strong>${esc(r.title)}</strong><small>${esc(r.venue)}</small></span></span>
 <span class="date">${dt(r.date)}</span><span class="region">${esc(r.region)}</span>
 <span class="num">${nf(r.attendance)}${r.basis==='estimated'?'<small>Estimated</small>':''}</span>
 ${badge(r)}</button>`).join('')}</div>
 <div class="fine"><span>${plural(list.length,'report')}</span><span>Only reviewed reports contribute to attendance and volunteer totals.</span></div>`;
}
function summaryHTML(list){
 const s=totals(list);
 if(!s.reviewed) return `<div class="empty"><h2>No reviewed reports</h2><p>Open a draft in the register and check its details before including it in a summary.</p>${btn('register','View register')}</div>`;
 const table=field=>`<section class="group"><h2>${field==='programme'?'By programme':'By region'}</h2>
 <table><thead><tr><th scope="col">${field==='programme'?'Programme':'Region'}</th><th scope="col">Reports</th><th scope="col">Attendance</th></tr></thead>
 <tbody>${breakdown(list,field).map(g=>`<tr><td>${esc(g.label)}</td><td>${g.reviewed}</td><td>${nf(g.attendance)}${g.estimates?'*':''}${g.attendance!==null&&g.attendanceKnown!==g.reviewed?' †':''}</td></tr>`).join('')}</tbody></table></section>`;
 return `<div class="summary">
 <div class="scope">${sample?'Fictional examples':'My reports'} / ${esc(scopeText())}</div>
 <div class="pair">${table('programme')}${table('region')}</div>
 <section class="group notes"><h2>How to read these totals</h2>
 <p>${s.reviewed} reviewed. Drafts excluded · ${s.drafts}. Unconfirmed dates among reviewed reports · ${s.undated}.</p>
 <p>Counted attendance · ${s.attendanceKnown>s.estimates?nf(s.countedTotal):'N/A'}. Estimated attendance · ${s.estimates?nf(s.estimatedTotal):'N/A'}. Missing headcounts · ${s.reviewed-s.attendanceKnown}. A person may attend more than one event.</p>
 <p>Service contacts · ${nf(s.services)} across ${plural(s.servicesKnown,'report')}. A person can receive several services at one event. Volunteer shifts · ${nf(s.volunteers)} across ${plural(s.volunteersKnown,'report')}.</p>
 <small>* Includes estimates. &nbsp; † Some headcounts are missing. &nbsp; N/A means no value was reported.</small></section></div>`;
}
function modal(title,body,foot='',type=''){
 changedForm=false;
 dialog.className=type;
 dialog.innerHTML=`<div class="modalTop"><h2 id="dialogTitle" tabindex="-1">${esc(title)}</h2>${btn('close','<span class="sr">Close</span>','round','close')}</div>
 <div class="inside">${body}<div id="error" role="alert"></div></div>${foot?'<div class="modalFoot">'+foot+'</div>':''}`;
 if(!dialog.open) dialog.showModal();
 $('#dialogTitle').focus();dialog.scrollTop=0;
}
function closeModal(){
 if(changedForm&&!window.confirm('Discard changes to this form?')) return;
 changedForm=false;dialog.close();pendingFile=null;
}
function detailContent(r){
 const pairs=[['Date',dt(r.date)],['Programme',r.programme],['Venue',r.venue],['State or region',r.region],['Team',r.team],['Partner',r.partner||'None listed']];
 return `<div class="details"><div class="dataset">${sample?'Fictional example':'My reports'} ${badge(r)}</div>
 <h3>${esc(r.title)}</h3>
 <dl>${pairs.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
 <div class="counts">${stat('Attendance',nf(r.attendance),r.basis==='estimated'?'Estimated':r.basis==='counted'?'Counted':'Unreported')}${stat('Service contacts',nf(r.services),'Individual services')}${stat('Volunteers',nf(r.volunteers),'At this event')}</div>
 <h4>What happened</h4><p>${esc(r.summary)}</p></div>`;
}
function showReport(){
 const r=active(); if(!r)return;
 const ok=r.status==='reviewed';
 const review=`<label class="checkRow"><input type="checkbox" id="checked">I checked the figures and permissions. The text is suitable for sharing and contains no identifying details.</label>`;
 modal('Report details',detailContent(r)+(ok?'<p class="hint">Editing a report returns it to draft for a new review.</p>':review),
 btn('edit','Edit','','edit')+(ok?btn('reopen','Return to draft','subtle')+btn('copy','Copy text','','copy')+btn('print-one','Print','primary','print'):
 btn('review','Mark reviewed','primary','check')),'large');
}
function setStatus(status){
 const r=active();
 if(status==='reviewed'&&!$('#checked')?.checked) throw new Error('Please confirm the review before continuing.');
 r.status=status;
 if(!sample)dirty=true;
 $('#status').value='';render();showReport();
}
function editReport(r=null){
 const v=r||{},attrs=(k)=>`id="f-${k}" name="${k}"`;
 const field=(k,label,size,placeholder='',opt=false)=>`<label>${label}${opt?' <small>(optional)</small>':''}<input type="text" ${attrs(k)} maxlength="${size}" placeholder="${esc(placeholder)}" value="${esc(v[k])}" ${opt?'':'required'}></label>`;
 const count=(k,label)=>`<label>${label}<input type="text" ${attrs(k)} inputmode="numeric" pattern="[0-9]{1,9}" maxlength="9" placeholder="Unknown" value="${esc(v[k])}"></label>`;
 const form=`<form id="form" autocomplete="off">
 <p class="notice">${!r&&sample?'This report will go into My reports. ':sample?'You are editing a fictional example. ':''}Use group totals only. Leave out names of individuals, personal contact details and medical records.</p>
 <div class="formGrid">
 <div class="wide">${field('title','Report title',110,'e.g. Community reading day')}</div>
 <label>Programme<select name="programme">${programmes.map(p=>`<option ${p===v.programme?'selected':''}>${esc(p)}</option>`).join('')}</select></label>
 <div><label>Event date<input type="date" ${attrs('date')} required max="${localDay()}" value="${esc(v.date)}"></label>
 <label class="tick"><input type="checkbox" id="unknown" ${v.date===null?'checked':''}>Date unconfirmed</label></div>
 ${field('venue','Venue or community',120)}${field('region','State or region',75)}
 ${field('team','Organising team or axis',100)}${field('partner','Partner organisation',100,'',true)}
 <div class="wide"><h4>Event totals</h4><p class="hint">Count a person once per event, even if they used several services. Leave unknown figures blank. Zero means none.</p></div>
 ${count('attendance','Attendance')}<label>Attendance source<select name="basis" id="f-basis"><option value="counted">Counted</option><option value="estimated" ${v.basis==='estimated'?'selected':''}>Estimated</option></select></label>
 ${count('services','Service contacts')}${count('volunteers','Volunteers')}
 <label class="wide">What happened<textarea name="summary" required maxlength="1300" rows="4" placeholder="Describe the work and any follow-up.">${esc(v.summary)}</textarea></label>
 </div></form>`;
 modal(r?'Edit report':'New report',form,(r?btn('remove','Delete','danger'):'')+btn('close','Cancel')+'<button class="primary" form="form" type="submit">Save draft</button>','large');
 const update=()=>{
  $('#f-date').disabled=$('#unknown').checked;
  $('#f-basis').disabled=!$('#f-attendance').value;
 };
 update();$('#form').addEventListener('input',()=>{changedForm=true;update();});
 $('#form').addEventListener('submit',e=>{
  e.preventDefault();
  try{
   const data=Object.fromEntries(new FormData(e.target));
   data.date=$('#unknown').checked?null:data.date; data.status='draft';
   data.id=r?r.id:'evt-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
   const list=r?rows():mine;
   const clean=validateAll(r?list.map(a=>a.id===r.id?data:a):[data,...list]);
   if(!r) sample=false;
   list.splice(0,list.length,...clean);
   if(!sample)dirty=true;
   selectedId=data.id; changedForm=false; summary=false;
   render(true);showReport();
  }catch(ex){showError(ex.message);}
 });
}
function showError(msg){
 const el=$('#error');
 if(dialog.open&&el){el.textContent=msg; el.scrollIntoView({block:'nearest'});}
 else notify(msg);
}
function download(name,str,mime='application/json'){
 const u=URL.createObjectURL(new Blob([str],{type:mime+';charset=utf-8'}));
 const a=document.createElement('a');a.href=u;a.download=name;(dialog.open?dialog:document.body).append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(u),30000);
}
function openFiles(){
 modal('Working files',`<p>You have ${plural(mine.length,'report')} in My reports. Your entries live in this tab until you close or reload it. Save a file first to keep your work.</p>
 <div class="actions">${btn('save','Save working file','primary','download')}${btn('choose','Open working file','','folder')}</div>
 <p class="hint">The working file includes drafts and reviewed reports from My reports. It is an unencrypted JSON file. Keep it private. Fictional examples stay separate.</p>
 <h4>Work without downloads</h4><div class="actions">${btn('show-working','Copy working data') }${btn('paste-working','Paste working data')}</div>
 <h4>Sharing a report</h4><p>Use Export in the register for reviewed reports only. Check the downloaded file before sharing.</p>`);
 dialog.querySelectorAll('[data-do="save"],[data-do="show-working"]').forEach(b=>b.disabled=!mine.length);
}
async function loadFile(f){
 if(!f)return;
 try{
  if(f.size>12000000) throw new Error('Choose a working file below 12 MB.');
  const raw=await f.text();
  if(dialog.open) stageFile(raw,f.name);
 }catch(e){showError(e.message);}
}
function stageFile(raw,name){
  try{
  const list=readWorkingFile(raw,true);
  if(!list.length) throw new Error('There are no reports in this working file.');
  if(!dialog.open)return;
  pendingFile=raw;
  modal('Open working file',`<p>Open ${plural(list.length,'report')} from <strong>${esc(name)}</strong>?</p>
   ${mine.length?`<p class="notice">This replaces the ${plural(mine.length,'report')} currently in My reports. Save your current file first if you need to keep it.</p>`:''}
   <label class="checkRow"><input type="checkbox" id="trust">I trust this file and want to keep its previous review decisions.</label>
   <p class="hint">Otherwise all loaded reports will return to draft.</p>`,
   btn('files','Cancel')+btn('open',mine.length?'Replace reports':'Open reports','primary'));
 }catch(e){showError(e.message);}
}
function dataText(title,text,back){
 modal(title,'<p class="hint">Select all the text and copy it into a file on this device. Working copies include drafts. Keep them private.</p><textarea rows="12" id="dataText" aria-label="Data to copy" readonly></textarea>',btn(back,'Back')+btn('select-text','Select all','primary'));
 $('#dataText').value=text;
 $('#dataText').select();
}
function exportDialog(){
 const s=totals(shown());
 modal('Export reviewed reports',`<div class="scope">${sample?'Fictional examples':'My reports'} / ${esc(scopeText())}</div>
 <p>${plural(s.reviewed,'reviewed report')} selected. Drafts are excluded. Check all text for identifying details before sharing.</p>
 <div class="exports">${btn('csv','Spreadsheet (CSV)','','download')}${btn('json','Public data (JSON)','','download')}${btn('print','Print summary or save as PDF','','print')}</div>
 <p class="hint">For an editable copy with drafts, use Files and save a working file.</p>
 <div class="actions">${btn('show-csv','Copy CSV','subtle','copy')}${btn('show-json','Copy JSON','subtle','copy')}</div>`);
}
function printArea(html){
 const out=$('#printArea');out.innerHTML='<div class="printBrand">Outreach Desk</div>'+html;
 dialog.close();window.print();
}
function copyReport(){
 const r=active();if(r?.status!=='reviewed')return;
 const t=[sample?'FICTIONAL EXAMPLE':'OUTREACH REPORT',r.title,dt(r.date)+' / '+r.venue+', '+r.region,
 r.programme+' / '+r.team,r.partner?'Partner organisation · '+r.partner:'','',
 'Attendance · '+nf(r.attendance)+' ('+r.basis+')','Service contacts · '+nf(r.services),
 'Volunteers · '+nf(r.volunteers),'',r.summary].join('\n');
 modal('Copy report',`<textarea id="textCopy" rows="13" aria-label="Report text" readonly>${esc(t)}</textarea><p class="hint" id="copyHint">Select and copy the text above if clipboard access is unavailable.</p>`,btn('back','Back to report'));
 $('#textCopy').select();
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText(t).then(()=>{
   if($('#copyHint'))$('#copyHint').textContent='Copied to the clipboard on this device.';
 }).catch(()=>{});
}
function help(){
 modal('How to use Outreach Desk',`<h4>Try the sample workspace</h4>
 <p>Open Reading club launch, check the fictional details and mark it reviewed. Check the change in Summary. Reloading resets the examples.</p>
 <h4>Record your own outreach</h4><p>New reports go to My reports. Save each as a draft, then check the text, numbers and permissions. Only reviewed reports appear in public exports. Editing makes a report a draft again.</p>
 <h4>Keep a local copy</h4><p>Use Files to save a working file before closing the tab. Open this file next time. There is no account, cloud storage or automatic backup.</p>
 <h4>Protect participants</h4><p>Keep names of individuals, phone numbers, photos and patient information out of the register. Review is a manual check. Anyone with the working file can change it.</p>
 <h4>Interpret totals</h4><p>Attendance adds event headcounts, including estimates. It cannot count unique people across events. Each volunteer is counted once per event. Service contacts count separate services.</p>`,btn('close','Got it','primary'));
}
function action(key){
 switch(key){
  case 'register': case 'summary': summary=key==='summary';render();break;
  case 'clear':render(true);break;
  case 'switch':sample=!sample;render(true);break;
  case 'help':help();break;
  case 'files':openFiles();break;
  case 'save':
   if(!mine.length)return;
   download('outreach-working-'+localDay()+'.json',workingFile(mine));
   dirty=false;closeModal();render();notify('Download requested. Check your saved file before closing.');break;
  case 'show-working':if(mine.length)dataText('Copy working data',workingFile(mine),'files');break;
  case 'select-text':$('#dataText').select();break;
  case 'paste-working':
   modal('Paste working data','<p class="hint">Paste the complete JSON from Copy working data. This accepts working files only.</p><textarea id="pasteData" rows="12" maxlength="12000000" aria-label="Working data" spellcheck="false"></textarea>',btn('files','Cancel')+btn('read-pasted','Check data','primary'));break;
  case 'read-pasted':stageFile($('#pasteData').value,'your pasted data');break;
  case 'show-csv':dataText('Copy reviewed CSV',publicCSV(shown(),sample),'export');break;
  case 'show-json':dataText('Copy reviewed JSON',publicJSON(shown(),sample),'export');break;
  case 'choose':$('#upload').value='';$('#upload').click();break;
  case 'open':
   if(!pendingFile)return;
   mine=readWorkingFile(pendingFile,$('#trust').checked);dirty=!$('#trust').checked;
   closeModal();sample=false;summary=false;render(true);notify('Working file opened.');break;
  case 'export':exportDialog();break;
  case 'csv': case 'json': {
   const isCSV=key==='csv', data=shown();
   download((sample?'fictional-':'')+'reviewed-'+localDay()+'.'+key,
    isCSV?'\uFEFF'+publicCSV(data,sample):publicJSON(data,sample),isCSV?'text/csv':'application/json');
   closeModal();notify('Download requested for reviewed reports only.');break;
  }
  case 'new':selectedId=null;editReport();break;
  case 'edit':editReport(active());break;
  case 'review':setStatus('reviewed');break;
  case 'reopen':setStatus('draft');break;
  case 'back':showReport();break;
  case 'copy':copyReport();break;
  case 'remove':{
   if(!active()||!window.confirm('Delete this report from the current workspace? This cannot be undone here.'))return;
   rows().splice(rows().indexOf(active()),1);changedForm=false;dirty=sample?dirty:!!mine.length;
   closeModal();render(true);notify('Report removed from this tab.');break;
  }
  case 'print': {
   const l=shown(), s=totals(l);
   if(s.reviewed) printArea(`<h1>Outreach summary</h1><div class="printStats">${metrics(s)}</div>`+summaryHTML(l));
   break;
  }
  case 'print-one':if(active()?.status==='reviewed') printArea(detailContent(active()));break;
  case 'close':closeModal();break;
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button'); if(!b||b.disabled)return;
 try{
  if(b.dataset.id){selectedId=b.dataset.id;showReport();}
  else if(b.dataset.do) action(b.dataset.do);
 }catch(err){showError(err.message);}
});
dialog.addEventListener('cancel',e=>{e.preventDefault();closeModal();});
$('#upload').addEventListener('change',e=>loadFile(e.target.files[0]));
$('#q').addEventListener('input',draw);
for(const name of ['#region','#year','#status']) $(name).addEventListener('change',draw);
window.addEventListener('beforeunload',e=>{
 if(dirty||changedForm){e.preventDefault();e.returnValue='';}
});
window.addEventListener('afterprint',()=>$('#printArea').replaceChildren());
render();
