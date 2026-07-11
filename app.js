/* ================= Adel-Shoring Calc — App ================= */
/* Safe storage (in-memory fallback keeps the app functional anywhere) */
const mem={};const store={
 get(k){try{return localStorage.getItem(k)}catch(e){return mem[k]??null}},
 set(k,v){try{localStorage.setItem(k,v)}catch(e){mem[k]=v}},
 del(k){try{localStorage.removeItem(k)}catch(e){delete mem[k]}}};

/* ---- White-label data model: Company Profile (global) is separate from Project (per-doc) ---- */
const COMPANY_FIELDS=[
 ['companyName','Company Name'],['department','Engineering Department'],
 ['address','Address'],['phone','Phone'],['email','Email'],['website','Website'],
 ['cr','Commercial Registration (optional)'],
 ['defEngineer','Default Engineer'],['defChecker','Default Checker'],['defApprover','Default Approver'],
 ['companyNotes','Company Notes (optional)']];
const PROJECT_FIELDS=[
 ['projectName','Project Name'],['projectNo','Project Number'],['location','Project Location'],
 ['client','Client / Contractor'],['consultant','Consultant'],
 ['drawingNo','Drawing Number'],['revision','Revision'],['date','Date'],['docNo','Document Number']];
const LEDGER_OPTS=[0.6,0.9,1.0,1.2,1.25,1.3,1.6,1.8,2.0,2.4];

/* state: company (global, persisted separately) + project (per document) + inputs/overrides.
   Namespaced storage keys leave room for future Project Library / Templates / Settings. */
let state={
  company:{logo:null},
  project:{date:new Date().toISOString().slice(0,10)},
  inputs:{},overrides:{},tab:'company',
  cards:{step1:true,step2:false,step3:false,step4:false,step5:false,step6:false,step7:false,step8:false,step9:true,step10:false,step11:false,step12:false},
  showNote:false,
  showLibrary:false,
  showTemplates:false,
  showRecent:false,
  showFav:false,
  showHistory:false,
  hist:{rtl:false,view:null},
  lib:{q:'',fsys:'',fstat:'',fdate:'',rtl:false,mode:'grid'},
  tpl:{q:'',rtl:false},
  rec:{rtl:false},
  favv:{rtl:false},
  lastSavedAt:null,
  saveStatus:'saved'
};
INPUT_DEFS.forEach(d=>state.inputs[d[0]]=d[3]);
// load company profile (persists across all projects & sessions)
try{const c=store.get('asc:company');if(c)state.company={...state.company,...JSON.parse(c)};}catch(e){}
// load last working project/session
try{const s=store.get('asc:auto');if(s){const p=JSON.parse(s);
  state.project={...state.project,...(p.project||{})};
  state.inputs={...state.inputs,...(p.inputs||{})};
  state.overrides=p.overrides||{}; if(p.tab)state.tab=p.tab;
  if(p.savedAt)state.lastSavedAt=p.savedAt;
}}catch(e){}
// migrate any legacy company fields that used to live on project
try{const legacy=state.project;if(legacy){
  if(legacy.companyName&&!state.company.companyName)state.company.companyName=legacy.companyName;
  if(legacy.engineer&&!state.company.defEngineer)state.company.defEngineer=legacy.engineer;
  if(legacy.checkedBy&&!state.company.defChecker)state.company.defChecker=legacy.checkedBy;
  ['companyName','engineer','checkedBy','contractor','notes'].forEach(k=>{});
}}catch(e){}

function saveCompany(){try{localStorage.setItem('asc:company',JSON.stringify(state.company));return true;}catch(e){try{mem['asc:company']=JSON.stringify(state.company);}catch(_){}return false;}}
let _saveTimer=null;
function fmtTime(iso){if(!iso)return '—';const d=new Date(iso);if(isNaN(d))return '—';return d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit'});}
function updSaveInd(){const el=document.getElementById('saveInd');if(!el)return;
 if(state.saveStatus==='saving'){el.className='saveInd saving';el.innerHTML='⟳ Saving…';}
 else{el.className='saveInd saved';el.innerHTML='✓ Saved · '+fmtTime(state.lastSavedAt);}}
function saveSession(){try{
  const ts=new Date().toISOString();
  store.set('asc:auto',JSON.stringify({project:state.project,inputs:state.inputs,overrides:state.overrides,tab:state.tab,savedAt:ts}));
  state.lastSavedAt=ts;state.saveStatus='saving';updSaveInd();
  if(_saveTimer)clearTimeout(_saveTimer);
  _saveTimer=setTimeout(()=>{state.saveStatus='saved';updSaveInd();},450); // cosmetic Saving→Saved; only touches the indicator, never re-renders inputs
}catch(e){}}

let R=null; // last compute result
function num(v,dp){if(v===undefined||v===null||isNaN(v))return'—';
 const a=Math.abs(v);const d=dp??(a>=1000?0:a>=1?2:3);return Number(v).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})}

/* ---------- validation ---------- */
function validateInputs(){
 const errs=[];
 INPUT_DEFS.forEach(([k,label,unit,def,min,max])=>{
  const v=Number(state.inputs[k]);
  if(isNaN(v))errs.push({k,msg:`${label}: value required`});
  else if(v<min||v>max)errs.push({k,msg:`${label} = ${v} out of range [${min} – ${max}] ${unit}`});
 });
 if(!LEDGER_OPTS.includes(Number(state.inputs.gx)))errs.push({k:'gx',msg:'gx must be a Cuplock ledger size'});
 if(!LEDGER_OPTS.includes(Number(state.inputs.by)))errs.push({k:'by',msg:'by must be a Cuplock ledger size'});
 if(Number(state.inputs.jExt)>Number(state.inputs.jExtMax))errs.push({k:'jExt',msg:'Jack design extension exceeds max'});
 return errs;
}

/* ---------- live recompute ---------- */
function recalc(){
 const errs=validateInputs();
 R=errs.length?null:compute(state.inputs,state.overrides);
 saveSession();
 render(errs);
}

/* ---------- UI ---------- */
const TABS=[['company','Company Profile'],['proj','Project Info'],['des','Design Inputs'],['mat','Materials & Parameters'],['prop','Proposal & Overrides'],['res','Results'],['diag','Load Diagrams'],['note','Calculation Note']];
function acc(id,title,inner,hint){
 const open=state.cards[id]!==false;
 return `<div class="acc${open?' open':''}"><div class="accH" onclick="toggleCard('${id}')"><span class="accT">${title}${hint?`<span class="accHint">${hint}</span>`:''}</span><span class="accX">${open?'▾':'▸'}</span></div><div class="accB">${inner}</div></div>`;
}
function toggleCard(id){state.cards[id]=(state.cards[id]===false);render();}
function kpi(label,value,icon,tone,sub){return `<div class="kpi ${tone||''}"><div class="kpiIcon">${icon}</div><div class="kpiBody"><div class="kpiL">${label}</div><div class="kpiV">${value}</div>${sub?`<div class="kpiS">${sub}</div>`:''}</div></div>`;}
function wcard(id,num,icon,title,subtitle,badge,inner){
 const open=state.cards[id]!==false;
 const b=String(badge);
 const bcls=/^safe$|ready|^ok$/i.test(b)?'ok':(/review|fail/i.test(b)?'bad':(/phase 9/i.test(b)?'muted':(/optional|defaults/i.test(b)?'soft':'info')));
 return `<div class="wcard${open?' open':''}"><div class="wcH" onclick="toggleCard('${id}')"><div class="wcNum">${num}</div><div class="wcIcon">${icon}</div><div class="wcTitles"><div class="wcT">${title}</div><div class="wcS">${subtitle}</div></div><div class="wcBadge ${bcls}">${b}</div><div class="wcX">${open?'▾':'▸'}</div></div><div class="wcB">${inner}</div></div>`;
}
function togglePreview(v){state.showNote=(v!==undefined?v:!state.showNote);render();}
function render(errs){
 // preserve focus + caret so typing (e.g. decimals in Slab thickness) isn't interrupted
 let _fid=null,_caret=null;
 try{const ae=document.activeElement;if(ae&&ae.id&&(ae.id.startsWith('inp-')||ae.id.startsWith('co-')||ae.id.startsWith('pj-'))){_fid=ae.id;_caret=ae.selectionStart;}}catch(e){}
 const tb=document.getElementById('tabs');if(tb)tb.innerHTML='';
 const ui=document.getElementById('appUI'),note=document.getElementById('noteArea');
 const hdrLogo=document.getElementById('hdrLogo');
 if(hdrLogo){if(state.company.logo){hdrLogo.src=state.company.logo;hdrLogo.style.display='';}else{hdrLogo.style.display='none';}}
 // full-screen Calculation Note preview (reuses buildNoteHTML + noteArea)
 if(state.showNote){ui.style.display='none';note.style.display='block';note.innerHTML=`<div class="noprint" style="margin:0 0 12px"><button class="btn ghost" onclick="togglePreview(false)">← Back to workflow</button></div>`+buildNoteHTML();return}
 // Project Library view (UI/navigation layer; reuses existing project storage)
 if(state.showLibrary){note.style.display='none';ui.style.display='block';ui.innerHTML=libraryHTML();const _b=document.getElementById('actionBar');if(_b)_b.style.display='none';return}
 if(state.showTemplates){note.style.display='none';ui.style.display='block';ui.innerHTML=templatesHTML();const _b=document.getElementById('actionBar');if(_b)_b.style.display='none';return}
 if(state.showRecent){note.style.display='none';ui.style.display='block';ui.innerHTML=recentHTML();const _b=document.getElementById('actionBar');if(_b)_b.style.display='none';return}
 if(state.showFav){note.style.display='none';ui.style.display='block';ui.innerHTML=favHTML();const _b=document.getElementById('actionBar');if(_b)_b.style.display='none';return}
 if(state.showHistory){note.style.display='none';ui.style.display='block';ui.innerHTML=historyHTML();const _b=document.getElementById('actionBar');if(_b)_b.style.display='none';return}
 ui.style.display='block';note.style.display='none';
 let h='';
 if(errs&&errs.length)h+=`<div class="card"><h2>Input Validation</h2>${errs.map(e=>`<div class="msg error">⛔ ${e.msg}</div>`).join('')}</div>`;
 if(R&&R.warnings.length)h+=`<div class="card">${R.warnings.map(w=>`<div class="msg ${w.type==='error'?'error':'warn'}">${w.type==='error'?'⛔':'⚠️'} ${w.msg}</div>`).join('')}</div>`;
 // ===== PHASE 4 — Home Dashboard (UI layout only; reuses all existing builders) =====
 const P=state.project||{}, projName=(String(P.projectName||'').trim())||'Untitled Project';
 const safe=R&&R.meta.allSafe, govR=R?R.checks.reduce((a,c)=>c.ratio>a.ratio?c:a,{ratio:0,desc:'—'}):null;
 let saved=false;try{saved=!!store.get('asc:auto')}catch(e){}
 // top area: title · version · save · export · print · projects
 h+=`<div class="topbar"><div class="tbBrand"><div class="tbTitle">Adel Shoring Calc</div><div class="tbVer">Cuplock Falsework · v2.1</div></div>
   <div id="saveInd" class="saveInd ${state.saveStatus==='saving'?'saving':'saved'}">${state.saveStatus==='saving'?'⟳ Saving…':(state.lastSavedAt?'✓ Saved · '+fmtTime(state.lastSavedAt):'✓ Auto-save on')}</div>
   <div class="tbActions">
    <button class="tbBtn" onclick="saveProjectDlg()">💾 <span>Save</span></button>
    <button class="tbBtn" onclick="pickExport('pdf')">📤 <span>Export</span></button>
    <button class="tbBtn" onclick="printNote()">🖨 <span>Print</span></button>
    <button class="tbBtn" onclick="openLibrary()">📁 <span>Projects</span></button>
    <button class="tbBtn" onclick="openTemplates()">🧩 <span>Templates</span></button>
    <button class="tbBtn" onclick="openRecent()">🕘 <span>Recent</span></button>
    <button class="tbBtn" onclick="openFav()">⭐ <span>Favorites</span></button>
    <button class="tbBtn" onclick="openHistory()">🕑 <span>History</span></button>
   </div></div>`;
 // four KPI cards
 h+=`<div class="kpiWrap">
   ${kpi('Current Project',esc(projName),'📋','',(P.projectNo?('No. '+esc(P.projectNo)):'no project number'))}
   ${kpi('Engineering Status',R?(safe?'SAFE':'REVIEW'):'Pending',safe?'✅':(R?'⚠️':'⏳'),R?(safe?'ok':'bad'):'na',R?('Governing '+(govR?govR.ratio.toFixed(2):'—')+' · FoS '+R.meta.config.FoS.toFixed(2)):'awaiting valid inputs')}
   ${kpi('Last Saved',state.lastSavedAt?fmtTime(state.lastSavedAt):(saved?'Auto-saved':'Not saved'),state.lastSavedAt||saved?'🕓':'—',state.lastSavedAt||saved?'ok':'na',state.lastSavedAt?('auto-saved · '+new Date(state.lastSavedAt).toISOString().slice(0,10)):(saved?'session restored on load':'save to keep a copy'))}
   ${kpi('Report Status',R?'Ready':'Pending',R?'📄':'—',R?'ok':'na',R?'12-section note ready':'fix inputs')}
  </div>`;
 // twelve numbered workflow cards (each: number · icon · title · subtitle · status badge · expand arrow)
 h+=wcard('step1',1,'🏢','Project Information','Company, client, drawing & revision','Input',companyUI()+projUI());
 h+=wcard('step2',2,'📐','Structural Geometry','Support height & braced lift','Input',inputsUI('P',{keys:['H','lift'],bare:true}));
 h+=wcard('step3',3,'🧱','Slab Parameters','Slab thickness & soil bearing','Input',inputsUI('P',{keys:['t','soil'],bare:true}));
 h+=wcard('step4',4,'🏗️','Beam Parameters','Soffit width & depth','Input',inputsUI('P',{keys:['beam_w','beam_d'],bare:true}));
 h+=wcard('step5',5,'📏','Whitewood','Secondary timber section (b × d)','Input',inputsUI('C',{keys:['wb_','wd_'],bare:true}));
 h+=wcard('step6',6,'▦','Grid Layout','Ledger grid & proposal target','Input',inputsUI('P',{keys:['gx','by','target'],bare:true}));
 h+=wcard('step7',7,'⚙️','Materials','Timber · aluminium · cuplock · steel · wind · safety','Defaults',inputsUI('C',{bare:true,exclude:['wb_','wd_']}));
 h+=wcard('step8',8,'🎛️','Advanced Settings','Wind speed, tube factor & manual overrides','Optional',inputsUI('P',{keys:['Vw','tubef'],bare:true})+propUI());
 h+=wcard('step9',9,'📊','Engineering Results',R?('27-check verification — '+(safe?'all safe':'review required')):'awaiting valid inputs',R?(safe?'SAFE':'REVIEW'):'—',R?resultsUI()+diagramsUI():'<div class="msg error">Fix input validation errors to see results.</div>');
 h+=wcard('step10',10,'📄','Calculation Note','12-section professional report',R?'Ready':'—',`<div class="expRow"><button class="btn" onclick="togglePreview(true)">📄 Preview Calculation Note</button><button class="btn" onclick="printNote()">🖨 Print</button></div><div class="small" style="margin-top:8px">Follows the 11-step sequence with equations, Pass/Fail tables, governing checks and an engineering conclusion.</div>`);
 h+=wcard('step11',11,'💼','Commercial Proposal','Priced BOQ & branded offer','Phase 9','<div class="msg warn">Commercial Proposal is planned for Roadmap Phase 9 (priced BOQ → branded proposal with the calculation note as annex). This step is a placeholder in the workflow.</div>');
 h+=wcard('step12',12,'📦','Export Center','PDF · Word · Excel','Ready',`<div class="expRow"><button class="btn" onclick="pickExport('pdf')">📄 PDF</button><button class="btn" onclick="pickExport('docx')">📝 Word</button><button class="btn" onclick="pickExport('xlsx')">📊 Excel</button><button class="btn" onclick="togglePreview(true)">📄 Note</button></div>`);
 ui.innerHTML=h;
 // sticky action bar (status + quick export) — reuses existing actions, no export/calc change
 const bar=document.getElementById('actionBar');
 if(bar){
  const govR=R?R.checks.reduce((a,c)=>c.ratio>a.ratio?c:a,{ratio:0,desc:'—'}):null;
  const safe=R&&R.meta.allSafe;
  bar.innerHTML=R?`<div class="abStatus ${safe?'ok':'bad'}">${safe?'✓ SAFE':'✕ REVIEW'}</div><div class="abMeta">Governing ${govR?govR.ratio.toFixed(2):'—'} · ${R.checks.length} checks · FoS ${R.meta.config.FoS.toFixed(2)}</div><div class="abSpacer"></div><button class="btn" onclick="togglePreview(true)">📄 Note</button><button class="btn" onclick="pickExport('pdf')">PDF</button><button class="btn" onclick="pickExport('xlsx')">Excel</button>`:'';
  bar.style.display=R?'':'none';
 }
 if(_fid){try{const el=document.getElementById(_fid);if(el){el.focus();if(_caret!=null&&el.setSelectionRange)el.setSelectionRange(_caret,_caret);}}catch(e){}}
}

/* ---- Company Profile (global, white-label) ---- */
function companyUI(){
 const co=state.company;
 const logoBox=co.logo
   ? `<img src="${co.logo}" style="max-height:60px;border:1px solid #e2e8f0;border-radius:8px;padding:4px;background:#fff">
      <button class="rst" onclick="clearLogo()">Remove logo</button>`
   : `<div class="logoPh">LOGO</div>`;
 return `<div class="card"><h2>Company Profile <span class="pill" style="background:var(--light);color:var(--navy)">saved on this device — used on every report</span></h2>
   <p class="small">Set once. These details brand every calculation note automatically (white-label). Leave a field blank to hide it.</p>
   <div class="grid">
     <div class="f" style="grid-column:1/-1"><label>Company Logo</label>
       <input type="file" accept="image/*" onchange="loadLogo(this)">
       <div style="margin-top:6px;display:flex;align-items:center;gap:10px">${logoBox}</div>
     </div>
     ${COMPANY_FIELDS.map(([k,l])=>k==='companyNotes'
       ?`<div class="f" style="grid-column:1/-1"><label>${l}</label><textarea id="co-${k}" rows="2" oninput="setCo('${k}',this.value)">${state.company[k]||''}</textarea></div>`
       :`<div class="f"><label>${l}</label><input id="co-${k}" type="${k==='email'?'email':'text'}" value="${state.company[k]||''}" oninput="setCo('${k}',this.value)"></div>`).join('')}
   </div></div>`;
}
function setCo(k,v){state.company[k]=v;saveCompany();
 // live-refresh header logo/name without rebuilding the field being typed
 try{const el=document.getElementById('hdrLogo');if(el&&k==='logo'){}}catch(e){}
}
function clearLogo(){state.company.logo=null;saveCompany();recalc()}
function loadLogo(inp){
 const f=inp.files&&inp.files[0];if(!f)return;
 const r=new FileReader();
 r.onerror=()=>alert('Could not read the image file. Try another image (PNG or JPG).');
 r.onload=()=>{
  const img=new Image();
  img.onload=()=>{
   try{
    // downscale to max 480px longest side, output compact PNG (normalizes HEIC/large photos)
    const max=480; let w=img.width||1,h=img.height||1;
    const sc=Math.min(1,max/Math.max(w,h)); w=Math.round(w*sc); h=Math.round(h*sc);
    const cv=document.createElement('canvas'); cv.width=w; cv.height=h;
    const ctx=cv.getContext('2d'); ctx.clearRect(0,0,w,h); ctx.drawImage(img,0,0,w,h);
    let out; try{out=cv.toDataURL('image/png');}catch(e){out=cv.toDataURL('image/jpeg',0.9);}
    // if still large, fall back to JPEG to stay well under storage limits
    if(out.length>700000){out=cv.toDataURL('image/jpeg',0.85);}
    state.company.logo=out;
    if(!saveCompany()){alert('Logo saved for this session, but it was too large to store permanently. Use a smaller image if you want it to persist.');}
    recalc();
   }catch(e){alert('Could not process the image. Please try a PNG or JPG logo.');}
  };
  img.onerror=()=>alert('Unsupported image format. Please upload a PNG or JPG logo.');
  img.src=r.result;
 };
 r.readAsDataURL(f);
}

/* ---- Project Information (per document, separate from company) ---- */
function projUI(){
 return `<div class="card"><h2>Project Information</h2>
 <p class="small">Specific to this calculation. Company details come from the Company Profile tab.</p>
 <div class="grid">
  ${PROJECT_FIELDS.map(([k,l])=>
    `<div class="f"><label>${l}</label><input id="pj-${k}" type="${k==='date'?'date':'text'}" value="${state.project[k]||''}" oninput="setProj('${k}',this.value)"></div>`).join('')}
 </div></div>`;
}
function setProj(k,v){state.project[k]=v;saveSession();}
function inputsUI(group,opts){
 opts=opts||{};
 let defs=opts.keys?opts.keys.map(k=>INPUT_DEFS.find(d=>d[0]===k)).filter(Boolean):INPUT_DEFS.filter(d=>d[6]===group);
 if(opts.exclude&&opts.exclude.length)defs=defs.filter(d=>!opts.exclude.includes(d[0]));
 const grid=`<div class="grid">`+defs.map(([k,l,u,def,min,max])=>{
  const v=state.inputs[k];const bad=isNaN(Number(v))||Number(v)<min||Number(v)>max;
  if(k==='gx'||k==='by')return `<div class="f"><label>${l}</label><select onchange="setInp('${k}',this.value)">${LEDGER_OPTS.map(o=>`<option ${Number(v)===o?'selected':''}>${o}</option>`).join('')}</select><span class="u">m — Cuplock ledger</span></div>`;
  if(k==='tubef')return `<div class="f"><label>${l}</label><select onchange="setInp('${k}',this.value)"><option value="1" ${v==1?'selected':''}>1.0 — Sound tube</option><option value="0.8" ${v==0.8?'selected':''}>0.8 — Used / rental</option></select></div>`;
  if(k==='kShear')return `<div class="f"><label>${l}</label><select onchange="setInp('${k}',this.value)"><option value="1" ${Number(v)===1?'selected':''}>1.0 — τ = V/(b·d) (default)</option><option value="1.5" ${Number(v)===1.5?'selected':''}>1.5 — τ = 1.5·V/(b·d)</option></select></div>`;
  return `<div class="f"><label>${l}</label><input id="inp-${k}" class="${bad?'err':''}" type="text" inputmode="decimal" value="${v}" oninput="setInp('${k}',this.value)"><span class="u">${u} &nbsp; [${min} – ${max}]</span></div>`;
 }).join('')+`</div>`;
 if(opts.bare)return grid;
 const title=group==='P'?'Design Inputs (primary)':'Materials & Calculation Parameters (edit only if specifications change)';
 return `<div class="card"><h2>${title}</h2>${grid}</div>`;
}
function setInp(k,v){state.inputs[k]=v;queueVersion('Edited '+(labelFor(k)||k));recalc()}
function setOv(k,v){if(v===''||v===null)delete state.overrides[k];else state.overrides[k]=Number(v);queueVersion('Override '+(labelFor(k)||k));recalc()}

/* =========================================================================
   VERSION HISTORY — UI / snapshot layer (Phase 4.8)
   Snapshots of the working session (project + inputs + overrides) are stored
   in a SEPARATE key (asc:versions). The engine, formulas, Excel mapping and
   export engine are never touched; compute() is only used read-only to show a
   version's result summary. Edits are captured debounced so typing is smooth.
   ========================================================================= */
function labelFor(k){const d=INPUT_DEFS.find(x=>x[0]===k);return d?d[1]:k;}
function getVersions(){try{return JSON.parse(store.get('asc:versions')||'[]')}catch(e){return[]}}
function saveVersions(a){try{store.set('asc:versions',JSON.stringify(a.slice(0,30)))}catch(e){}}
function snapshotVersion(action){
 const arr=getVersions();
 const v=(arr.length?arr[0].v:0)+1;
 arr.unshift({v,at:new Date().toISOString(),action:action||'Saved',
   project:JSON.parse(JSON.stringify(state.project)),
   inputs:JSON.parse(JSON.stringify(state.inputs)),
   overrides:JSON.parse(JSON.stringify(state.overrides))});
 saveVersions(arr);
 return v;
}
let _verTimer=null,_verPending=0;
function queueVersion(action){_verPending++;if(_verTimer)clearTimeout(_verTimer);
 _verTimer=setTimeout(()=>{const n=_verPending;_verPending=0;snapshotVersion(n>1?(n+' edits'):action);if(state.showHistory){const ui=document.getElementById('appUI');if(ui)ui.innerHTML=historyHTML();}},1200);
}
function openHistory(){state.showLibrary=state.showTemplates=state.showRecent=state.showFav=false;state.showHistory=true;render();}
function closeHistory(){state.showHistory=false;render();}
function histToggleRTL(){state.hist.rtl=!state.hist.rtl;render();}
function histView(v){state.hist.view=(state.hist.view===v?null:v);const ui=document.getElementById('appUI');if(ui)ui.innerHTML=historyHTML();}
function restoreVersion(v){const ver=getVersions().find(x=>x.v===v);if(!ver)return;
 if(!confirm('Restore version '+v+'? Current unsaved edits will be snapshotted first.'))return;
 snapshotVersion('Backup before restore of v'+v);
 state.project={...state.project,...(ver.project||{})};
 state.inputs={...state.inputs,...(ver.inputs||{})};
 state.overrides=ver.overrides?JSON.parse(JSON.stringify(ver.overrides)):{};
 snapshotVersion('Restored v'+v);
 state.showHistory=false;recalc();
}
function historyHTML(){
 const arr=getVersions();
 const rtl=state.hist.rtl;
 const row=x=>{
   let summary='—';try{const r=compute(x.inputs,x.overrides||{});summary=r.meta.allSafe?('SAFE · util '+r.meta.overall.toFixed(2)+' · FoS '+r.meta.config.FoS.toFixed(2)):('REVIEW · util '+r.meta.overall.toFixed(2));}catch(e){summary='(inputs incomplete)';}
   const pn=(x.project&&x.project.projectName)||'—';
   const open=state.hist.view===x.v;
   const detail=open?`<div class="verDetail"><div><b>Project:</b> ${esc(pn)}</div><div><b>Result:</b> ${esc(summary)}</div><div><b>Key inputs:</b> t=${esc(x.inputs.t)} · H=${esc(x.inputs.H)} · beam ${esc(x.inputs.beam_w)}×${esc(x.inputs.beam_d)} · grid ${esc(x.inputs.gx)}×${esc(x.inputs.by)}</div><div class="verNote">Read-only preview (computed from the saved snapshot; nothing is applied until you Restore).</div></div>`:'';
   return `<div class="verCard${open?' open':''}"><div class="verMain">
     <div class="verBadge">v${x.v}</div>
     <div class="verBody"><div class="verAction">${esc(x.action)}</div><div class="verTime">🕓 ${fmtDateTime(x.at)}</div><div class="verSum">${esc(summary)}</div></div>
     <div class="verActions"><button class="btn ghost" onclick="histView(${x.v})">${open?'Hide':'View'}</button><button class="btn" onclick="restoreVersion(${x.v})">↩ Restore</button></div>
    </div>${detail}</div>`;
 };
 const body=arr.length?`<div class="verList">${arr.map(row).join('')}</div>`:`<div class="libEmpty">No versions yet. Edit inputs, open a project, or tap "Save Version" to start the history.</div>`;
 return `<div class="lib${rtl?' rtl':''}" dir="${rtl?'rtl':'ltr'}">
   <div class="libHead">
     <div class="libTitleWrap"><button class="btn ghost" onclick="closeHistory()">← Dashboard</button><div class="libTitle">Version History <span>سجلّ الإصدارات</span></div></div>
     <div class="libTools">
       <button class="tbBtn accent" onclick="snapshotVersion('Manual save');(document.getElementById('appUI')||{}).innerHTML=historyHTML()">＋ Save Version</button>
       <button class="tbBtn dark" onclick="histToggleRTL()">🌐 ${rtl?'LTR':'RTL'}</button>
     </div>
   </div>
   <div class="libSect"><div class="libSectH">🕑 Versions — الإصدارات (${arr.length})</div>${body}</div>
 </div>`;
}
function fmtDateTime(iso){if(!iso)return '—';const s=String(iso).replace('T',' ');return s.length>=16?s.slice(0,16):s;}
function resetOv(k){delete state.overrides[k];recalc()}
function resetAllOverrides(){state.overrides={};recalc()}
function propUI(){
 if(!R)return'';
 const cfg=R.meta.config;
 const KEY=['sProp','secText:txt','gyProp','bxProp','pProp','soleProp','Pgov','gxSug'];
 const propNodes=R.nodes.filter(n=>['sPly','s75raw','s75','s100raw','s100','sAluraw','sAlu','secType','sProp','kw','gyCu','gyM','gyV','gyD','gyMax','gyProp','gxSug','bxProp','pPly','p75raw','p75','p100raw','p100','pAluraw','pAlu','pType','pProp','Pgov','soleProp'].includes(n.key));
 const adopted=R.nodes.filter(n=>['joist_sp','slab_gy','beam_gx','purlin_sp','sole'].includes(n.key));
 const others=R.nodes.filter(n=>!propNodes.includes(n)&&!adopted.includes(n));
 const row=n=>`<tr class="ovRow"><td>${n.label} <span class="small">(${n.key})</span>${n.overridden?' <span class="pill ovTag">OVERRIDE</span>':''}</td>
   <td class="small">${n.formula}</td><td class="num">${num(n.value)}</td><td>${n.unit}</td>
   <td><input type="number" step="any" placeholder="manual" value="${n.overridden?state.overrides[n.key]:''}" onchange="setOv('${n.key}',this.value)" class="${n.overridden?'ovr':''}"></td>
   <td><button class="rst" onclick="resetOv('${n.key}')">Reset</button></td></tr>`;
 return `<div class="card"><h2>Adopted Configuration (live)</h2>
   <div class="summary-cards">
    <div class="sc"><div class="l">Slab grid gx × gy</div><div class="v">${cfg.gx} × ${cfg.gy} m</div></div>
    <div class="sc"><div class="l">Secondary (slab)</div><div class="v" style="font-size:14px">${R.meta.secText} @ ${cfg.s*1000} mm</div></div>
    <div class="sc"><div class="l">Beam grid bx × by</div><div class="v">${cfg.bx} × ${cfg.by} m</div></div>
    <div class="sc"><div class="l">Purlin</div><div class="v" style="font-size:14px">${R.meta.pText} @ ${cfg.p*1000} mm</div></div>
    <div class="sc"><div class="l">Sole board</div><div class="v">${cfg.sole} × ${cfg.sole} mm</div></div>
    <div class="sc"><div class="l">Standard load P</div><div class="v">${num(cfg.P,2)} kN</div></div>
   </div></div>
 <div class="card"><h2>Adopted values — type a manual value to override the proposal</h2>
   <table><tr><th>Quantity</th><th>Basis</th><th>Value</th><th>Unit</th><th>Override</th><th></th></tr>${adopted.map(row).join('')}</table></div>
 <div class="card"><h2>Automatic Grid Proposal (all intermediate values overridable)</h2>
   <table><tr><th>Quantity</th><th>Formula</th><th>Value</th><th>Unit</th><th>Override</th><th></th></tr>${propNodes.map(row).join('')}</table></div>
 <div class="card"><h2>All other computed values</h2>
   <table><tr><th>Quantity</th><th>Formula</th><th>Value</th><th>Unit</th><th>Override</th><th></th></tr>${others.map(row).join('')}</table></div>`;
}
function diagramsUI(){
 if(!R)return'<div class="card"><div class="msg error">Fix validation errors to see diagrams.</div></div>';
 const d=buildDiagrams(R);
 return `<div class="card"><h2>Load Diagrams — load path & utilisation (live)</h2>
   <p class="small">Simplified UDL diagrams for each element with support arrangement and utilisation bars (green ≤85%, amber ≤100%, red &gt;100%; dashed line = target 95%).</p>
   <div class="diagWrap">
    <div class="diagBox">${d.svgPly}</div>
    <div class="diagBox">${d.svgWood}</div>
    <div class="diagBox">${d.svgAlu}</div>
    <div class="diagBox">${d.svgStd}</div>
   </div></div>`;
}
function resultsUI(){
 if(!R)return'<div class="card"><div class="msg error">Fix input validation errors to see results.</div></div>';
 const ov=Object.keys(state.overrides).length;
 const badge=R.meta.allSafe?`<span class="pill" style="background:var(--green);color:var(--greenT)">ALL SAFE — governing ${R.meta.overall.toFixed(2)}</span>`
   :`<span class="pill" style="background:var(--red);color:var(--redT)">REVIEW — governing ${R.meta.overall.toFixed(2)}</span>`;
 const rows=R.checks.map(c=>`<tr><td>${c.sheet}</td><td>${c.desc}</td><td class="small">${c.formula}</td>
   <td class="num">${num(c.value)} ${c.unit}</td><td class="num">${num(c.allow)} ${c.unit}</td>
   <td class="ratioC${c.status==='PASS'&&c.ratio>=0.90&&c.ratio<1?' warnHi':''}">${c.ratio.toFixed(2)}</td><td class="${c.status==='PASS'?(c.ratio>=0.90&&c.ratio<1?'warn':'pass'):'fail'}">${c.status==='PASS'?(c.ratio>=0.90&&c.ratio<1?'⚠ PASS':'✓ PASS'):'✕ FAIL'}</td>
   <td class="small">${c.remark}</td></tr>`).join('');
 return `<div class="card"><h2>Results ${badge} ${ov?`<span class="pill ovTag">${ov} override(s) active</span>`:''}</h2>
  <div style="overflow:auto;max-height:70vh"><table>
  <tr><th>Sheet</th><th>Description</th><th>Formula</th><th>Calculated</th><th>Allowable</th><th>Ratio</th><th>PASS/FAIL</th><th>Remarks</th></tr>${rows}</table></div></div>`;
}

/* ---------- Projects (save / load) ---------- */
function projList(){try{return JSON.parse(store.get('asc:projects')||'{}')}catch(e){return{}}}
function saveProjectDlg(){
 const name=prompt('Project save name:',state.project.projectName||'Project 1');if(!name)return;
 const all=projList();all[name]={project:state.project,inputs:state.inputs,overrides:state.overrides,saved:new Date().toISOString()};
 store.set('asc:projects',JSON.stringify(all));alert('Saved ✓');toggleProjects(true);
}
function toggleProjects(force){
 const p=document.getElementById('projectsPanel');
 const show=force===true?true:p.style.display==='none';
 p.style.display=show?'block':'none';if(!show)return;
 const all=projList();const keys=Object.keys(all);
 p.innerHTML=`<h2>Saved Projects</h2>`+(keys.length?keys.map(k=>
  `<div style="display:flex;gap:8px;align-items:center;padding:5px 0;border-bottom:1px solid #eef2f7">
   <b style="flex:1">${k}</b><span class="small">${(all[k].saved||'').slice(0,16).replace('T',' ')}</span>
   <button class="btn" onclick="loadProject('${k.replace(/'/g,"\\'")}')">Load</button>
   <button class="rst" onclick="delProject('${k.replace(/'/g,"\\'")}')">Delete</button></div>`).join('')
  :'<div class="small">No saved projects yet.</div>');
}
function loadProject(k){const all=projList();if(!all[k])return;const p=all[k];
 state.project=p.project||{};state.inputs={...state.inputs,...p.inputs};state.overrides=p.overrides||{};
 snapshotVersion('Opened project — '+((p.project&&p.project.projectName)||k));
 recalc();toggleProjects(true)}
function delProject(k){const all=projList();delete all[k];store.set('asc:projects',JSON.stringify(all));const m=libMeta();delete m[k];store.set('asc:projmeta',JSON.stringify(m));toggleProjects(true)}

/* =========================================================================
   PROJECT LIBRARY — UI / navigation / project-management layer (Phase 4.2)
   Builds on the existing project storage (asc:projects). Extra library
   metadata lives in a SEPARATE key (asc:projmeta) so the calculation data
   model, engine, formulas and exports are never touched.
   ========================================================================= */
function libMeta(){try{return JSON.parse(store.get('asc:projmeta')||'{}')}catch(e){return{}}}
function setLibMeta(k,patch){const m=libMeta();m[k]={...(m[k]||{}),...patch};store.set('asc:projmeta',JSON.stringify(m));}
function openLibrary(){state.showTemplates=state.showRecent=state.showFav=state.showHistory=false;state.showLibrary=true;render();}
function closeLibrary(){state.showLibrary=false;render();}
function libSetSearch(v){state.lib.q=v;renderLibrary();}
function libSetFilter(kind,v){state.lib['f'+kind]=v;renderLibrary();}
function libClearFilters(){state.lib.fsys='';state.lib.fstat='';state.lib.fdate='';renderLibrary();}
function libResetSearch(){state.lib.q='';state.lib.fsys='';state.lib.fstat='';state.lib.fdate='';renderLibrary();}
function inDateRange(iso,kind){
 if(!iso)return false;const d=new Date(iso);if(isNaN(d))return false;const now=new Date();
 if(kind==='today')return d.toDateString()===now.toDateString();
 if(kind==='year')return d.getFullYear()===now.getFullYear();
 const days=(now-d)/86400000;
 if(kind==='7')return days<=7;
 if(kind==='30')return days<=30;
 return true;
}
function libToggleRTL(){state.lib.rtl=!state.lib.rtl;render();}
function libMode(m){state.lib.mode=m;render();}
function renderLibrary(){const ui=document.getElementById('appUI');if(ui)ui.innerHTML=libraryHTML();}
function libToggleFav(k){const m=libMeta();const cur=(m[k]||{}).fav;setLibMeta(k,{fav:!cur});const ui=document.getElementById('appUI');if(!ui)return;if(state.showFav){ui.innerHTML=favHTML();}else{ui.innerHTML=libraryHTML();}}
function favPin(k){setLibMeta(k,{fav:true});const ui=document.getElementById('appUI');if(ui)ui.innerHTML=state.showFav?favHTML():libraryHTML();}
function favUnpin(k){setLibMeta(k,{fav:false});const ui=document.getElementById('appUI');if(ui)ui.innerHTML=state.showFav?favHTML():libraryHTML();}
function openFav(){state.showLibrary=state.showTemplates=state.showRecent=state.showHistory=false;state.showFav=true;render();}
function closeFav(){state.showFav=false;render();}
function favToggleRTL(){state.favv.rtl=!state.favv.rtl;render();}
function favHTML(){
 const all=projList();const meta=libMeta();
 const favs=Object.keys(all).filter(k=>(meta[k]||{}).fav);
 const grid=favs.length?`<div class="pgrid">${favs.map(k=>pcard(k,all[k],meta[k]||{})).join('')}</div>`
   :`<div class="libEmpty">No favourite projects yet. Tap the ☆ star on any project to pin it here.</div>`;
 return `<div class="lib${state.favv.rtl?' rtl':''}" dir="${state.favv.rtl?'rtl':'ltr'}">
   ${flashBanner()}
   <div class="libHead">
     <div class="libTitleWrap"><button class="btn ghost" onclick="closeFav()">← Dashboard</button><div class="libTitle">Favourite Projects <span>المشاريع المفضّلة</span></div></div>
     <div class="libTools">
       <button class="tbBtn dark" onclick="favToggleRTL()">🌐 ${state.favv.rtl?'LTR':'RTL'}</button>
       <button class="tbBtn accent" onclick="openLibrary()">📁 Project Library</button>
     </div>
   </div>
   <div class="libSect"><div class="libSectH">★ Pinned Projects — المثبّتة (${favs.length})</div>${grid}</div>
 </div>`;
}
function libOpen(k){const all=projList();if(!all[k])return;setLibMeta(k,{lastOpened:new Date().toISOString()});loadProject(k);state.showLibrary=false;render();}
function libEdit(k){libOpen(k);state.cards.step1=true;render();}
function libDuplicate(k){
 const id=duplicateProject(k); // Task 4.9A data-model clone: deep copy + unique "(Copy)" name, original untouched
 if(!id)return;
 // carry library metadata over to the copy (favourite reset, fresh created stamp)
 const m=libMeta();setLibMeta(id,{...(m[k]||{}),fav:false,created:new Date().toISOString(),lastOpened:undefined});
 if(typeof snapshotVersion==='function')snapshotVersion('Duplicated "'+k+'" → "'+id+'"');
 // refresh the project list + show success confirmation
 libFlash('Project duplicated successfully');
}
function flashBanner(){return state.lib.flash?`<div id="libFlash" class="libFlash${state.lib.flashErr?' err':''}">${state.lib.flashErr?'⚠':'✓'} ${esc(state.lib.flash)}</div>`:'';}
function libFlash(msg,isErr){state.lib.flash=msg;state.lib.flashErr=!!isErr;
 const ui=document.getElementById('appUI');if(ui)ui.innerHTML=state.showFav?favHTML():libraryHTML();
 if(typeof setTimeout==='function')setTimeout(()=>{state.lib.flash='';state.lib.flashErr=false;const b=document.getElementById('libFlash');if(b)b.style.display='none';},3200);
}

/* =========================================================================
   BACKUP & RESTORE — project-library data/UI layer (Phase 4.10)
   Exports every saved project (asc:projects) plus library metadata
   (asc:projmeta) into one versioned, timestamped JSON file, and imports it
   back with schema + version validation, conflict detection and safe ID
   re-assignment. Engineering inputs, overrides and results are copied
   verbatim, so a restored project computes and exports identically.
   The engine, formulas, Excel mapping and export engine are NOT touched.
   ========================================================================= */
const BACKUP_SCHEMA='adel-shoring-calc.backup';
const BACKUP_VERSION=1;
function buildBackup(){
 const projects=projList();const meta=libMeta();
 return {schema:BACKUP_SCHEMA,version:BACKUP_VERSION,app:'Adel Shoring Calc',appVersion:'v2.2',
   createdAt:new Date().toISOString(),count:Object.keys(projects).length,projects,meta};
}
function backupProjects(){
 try{
  const data=buildBackup();
  if(!data.count){libFlash('No saved projects to back up.',true);return null;}
  const stamp=data.createdAt.slice(0,19).replace(/[:T]/g,'-');
  download(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),`AdelShoringCalc_Backup_${stamp}.json`);
  libFlash('Backup created successfully — '+data.count+' project'+(data.count>1?'s':'')+' exported.');
  return data;
 }catch(e){libFlash('Backup failed: '+(e&&e.message||'unknown error'),true);return null;}
}
function validateBackup(data){
 if(!data||typeof data!=='object')return 'File is not a valid backup (not a JSON object).';
 if(data.schema!==BACKUP_SCHEMA)return 'Unrecognised backup file (schema mismatch).';
 if(typeof data.version!=='number')return 'Backup version missing.';
 if(data.version>BACKUP_VERSION)return 'Backup version '+data.version+' is newer than this app supports (v'+BACKUP_VERSION+'). Please update the app.';
 if(!data.projects||typeof data.projects!=='object')return 'Backup contains no projects section.';
 const bad=Object.keys(data.projects).find(k=>{const p=data.projects[k];return !p||typeof p!=='object'||typeof p.inputs!=='object';});
 if(bad)return 'Backup is corrupt: project "'+bad+'" has no engineering inputs.';
 return null;
}
function restoreBackupData(data,overwrite){
 const all=projList();const meta=libMeta();
 let added=0,renamed=0,replaced=0;
 Object.keys(data.projects).forEach(id=>{
  const rec=JSON.parse(JSON.stringify(data.projects[id])); // verbatim copy of inputs/overrides/results
  const m=data.meta&&data.meta[id]?JSON.parse(JSON.stringify(data.meta[id])):{};
  let key=id;
  if(all[key]){
   if(overwrite){replaced++;}
   else{ // duplicate ID detected → assign a new unique ID, keeping all engineering data
    let base=id+' (Restored)',n=base,i=2;while(all[n]){n=base+' '+i;i++;}
    key=n;renamed++;
    if(rec.project)rec.project.projectName=key;
   }
  }else{added++;}
  all[key]=rec;meta[key]={...m,restoredAt:new Date().toISOString()};
 });
 store.set('asc:projects',JSON.stringify(all));
 store.set('asc:projmeta',JSON.stringify(meta));
 return {added,renamed,replaced};
}
function restoreProjects(){
 try{
  const inp=document.createElement('input');inp.type='file';inp.accept='application/json,.json';
  inp.onchange=e=>{
   const f=e.target.files&&e.target.files[0];if(!f)return;
   const rd=new FileReader();
   rd.onerror=()=>libFlash('Restore failed: the file could not be read.',true);
   rd.onload=()=>{
    let data;
    try{data=JSON.parse(rd.result);}catch(_){libFlash('Restore failed: the file is not valid JSON.',true);return;}
    const err=validateBackup(data);
    if(err){libFlash('Restore failed: '+err,true);return;}
    const existing=projList();
    const clash=Object.keys(data.projects).filter(k=>existing[k]);
    let overwrite=false;
    if(clash.length){
     overwrite=confirm(clash.length+' project'+(clash.length>1?'s':'')+' in this backup already exist ('+clash.slice(0,3).join(', ')+(clash.length>3?', …':'')+').\n\nOK = overwrite the existing project(s).\nCancel = keep both (restored copies get new IDs).');
    }
    const r=restoreBackupData(data,overwrite);
    if(typeof snapshotVersion==='function')snapshotVersion('Restored backup ('+(r.added+r.renamed+r.replaced)+' projects)');
    libFlash('Projects restored successfully — '+r.added+' added'+(r.renamed?', '+r.renamed+' renamed to avoid duplicates':'')+(r.replaced?', '+r.replaced+' overwritten':'')+'.');
   };
   rd.readAsText(f);
  };
  inp.click();
 }catch(e){libFlash('Restore failed: '+(e&&e.message||'unknown error'),true);}
}
function libDelete(k){if(!confirm('Delete project "'+k+'"? This cannot be undone.'))return;delProject(k);renderLibrary();}

/* =========================================================================
   duplicateProject(projectId) — Task 4.9A
   Pure project-data-model / storage operation. Clones the COMPLETE project
   object (project information, geometry, materials, loads, advanced settings,
   overrides and any stored results), assigns a new unique identifier, and
   appends "(Copy)" to the project name. Engineering inputs, calculation
   parameters and overrides are preserved exactly. The original project is
   never modified (deep clone, no shared references). Does NOT touch the
   engine, calculations, Excel mapping, export engine, UI/CSS, or the existing
   save/load (saveSession/loadProject/saveProjectDlg) functions.
   Returns the new unique project id (or null if the source is missing).
   ========================================================================= */
function duplicateProject(projectId){
 const all=projList();
 if(!all[projectId])return null;
 // 1) clone the complete project object (deep — no shared references)
 const clone=JSON.parse(JSON.stringify(all[projectId]));
 // 2) generate a new unique project id with a "(Copy)" suffix
 let base=projectId+' (Copy)',id=base,i=2;
 while(all[id]){id=base+' '+i;i++;}
 // 3) keep inputs / calculation parameters / overrides unchanged; only rename
 if(clone.project)clone.project.projectName=id;
 clone.saved=new Date().toISOString();
 // 4) persist the new entry (original entry is left exactly as-is)
 all[id]=clone;
 store.set('asc:projects',JSON.stringify(all));
 return id;
}
function libNewProject(){
 const g=id=>{const el=document.getElementById(id);return el?String(el.value||'').trim():'';};
 const name=g('np-name');if(!name){alert('Project Name is required.');return;}
 const all=projList();if(all[name]&&!confirm('A project named "'+name+'" exists. Overwrite?'))return;
 const proj={...state.project,projectName:name,client:g('np-client'),location:g('np-loc'),date:new Date().toISOString().slice(0,10)};
 const freshInputs={};INPUT_DEFS.forEach(d=>freshInputs[d[0]]=d[3]);
 all[name]={project:proj,inputs:freshInputs,overrides:{},saved:new Date().toISOString()};
 store.set('asc:projects',JSON.stringify(all));
 setLibMeta(name,{systemType:g('np-sys')||'Cuplock',status:'Draft',contact:g('np-contact'),mobile:g('np-mobile'),projectType:g('np-ptype'),engineer:g('np-eng'),branch:g('np-branch'),created:new Date().toISOString(),lastOpened:new Date().toISOString(),fav:false});
 libOpen(name);
}
function pcard(k,rec,meta){
 const p=rec.project||{};const nm=p.projectName||k;const cl=p.client||'—';const loc=p.location||'—';
 const sys=(meta.systemType)||'Cuplock';const st=(meta.status)||'Draft';const fav=!!meta.fav;
 const mod=(rec.saved||meta.created||'').slice(0,16).replace('T',' ')||'—';
 const stcls=/approv|final|safe/i.test(st)?'ok':(/review|reject/i.test(st)?'bad':'info');
 const q=s=>String(s).replace(/'/g,"\\'");
 return `<div class="pcard"><div class="pcTop"><div class="pcName">${esc(nm)}</div>
   <button class="pcFav ${fav?'on':''}" title="Favourite" onclick="libToggleFav('${q(k)}')">${fav?'★':'☆'}</button></div>
   <div class="pcMeta"><span>👤 ${esc(cl)}</span><span>📍 ${esc(loc)}</span></div>
   <div class="pcTags"><span class="chip sys">${esc(sys)}</span><span class="chip ${stcls}">${esc(st)}</span></div>
   <div class="pcDate">🕓 Last modified: ${esc(mod)}</div>
   <div class="pcActions">
    <button class="btn" onclick="libOpen('${q(k)}')">Open</button>
    <button class="btn ghost" onclick="libEdit('${q(k)}')">Edit</button>
    <button class="btn ghost" onclick="libDuplicate('${q(k)}')">Duplicate</button>
    <button class="btn ghost pinBtn ${fav?'on':''}" onclick="${fav?"favUnpin":"favPin"}('${q(k)}')">${fav?'★ Unpin':'☆ Pin'}</button>
    <button class="rst" onclick="libDelete('${q(k)}')">Delete</button>
   </div></div>`;
}
function libraryHTML(){
 const all=projList();const meta=libMeta();let keys=Object.keys(all);
 const q=(state.lib.q||'').toLowerCase();
 const match=k=>{const p=all[k].project||{};const m=meta[k]||{};const hay=[k,p.projectName,p.client,p.location].filter(Boolean).join(' ').toLowerCase();
   if(q&&hay.indexOf(q)<0)return false;
   if(state.lib.fsys&&(m.systemType||'Cuplock')!==state.lib.fsys)return false;
   if(state.lib.fstat&&(m.status||'Draft')!==state.lib.fstat)return false;
   if(state.lib.fdate&&!inDateRange(m.lastOpened||all[k].saved,state.lib.fdate))return false;
   return true;};
 let shown=keys.filter(match);
 const favs=shown.filter(k=>(meta[k]||{}).fav);
 const recents=[...keys].filter(k=>(meta[k]||{}).lastOpened).sort((a,b)=>((meta[b].lastOpened||'').localeCompare(meta[a].lastOpened||''))).slice(0,4);
 const active=keys.filter(k=>{const s=(meta[k]||{}).status||'Draft';return !/archiv|complete|final/i.test(s)}).length;
 const kpi=(l,v,ic,tone)=>`<div class="libKpi ${tone||''}"><div class="lkIcon">${ic}</div><div><div class="lkV">${v}</div><div class="lkL">${l}</div></div></div>`;
 const sysOpt=['','Cuplock','Ringlock','Formwork'];const statOpt=['','Draft','In Review','Approved','Archived'];
 const dateOpt=[['','All dates'],['today','Today'],['7','Last 7 days'],['30','Last 30 days'],['year','This year']];
 const activeF=[state.lib.fsys,state.lib.fstat,state.lib.fdate].filter(Boolean).length;
 const filterRow=state.lib.mode==='filter'?`<div class="filterRow">
   <label>System <select onchange="libSetFilter('sys',this.value)">${sysOpt.map(o=>`<option value="${o}" ${state.lib.fsys===o?'selected':''}>${o||'All'}</option>`).join('')}</select></label>
   <label>Status <select onchange="libSetFilter('stat',this.value)">${statOpt.map(o=>`<option value="${o}" ${state.lib.fstat===o?'selected':''}>${o||'All'}</option>`).join('')}</select></label>
   <label>Date <select onchange="libSetFilter('date',this.value)">${dateOpt.map(o=>`<option value="${o[0]}" ${state.lib.fdate===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></label>
   <span class="fCount">${activeF?activeF+' filter'+(activeF>1?'s':'')+' active':'no filters'}</span>
   <button class="btn ghost" onclick="libClearFilters()">Clear filters</button>
   <button class="btn warn" onclick="libResetSearch()">Reset all</button></div>`:'';
 const newForm=state.lib.mode==='new'?`<div class="libForm"><div class="lfHead">New Project — بيانات المشروع</div>
   <div class="lfGrid">
    <div class="f"><label>Project Name — اسم المشروع *</label><input id="np-name" placeholder="e.g. Tower A — Slab S1"></div>
    <div class="f"><label>Client Company — الشركة العميلة</label><input id="np-client"></div>
    <div class="f"><label>Contact Person — الشخص المسؤول</label><input id="np-contact"></div>
    <div class="f"><label>Mobile Number — رقم الجوال</label><input id="np-mobile" inputmode="tel"></div>
    <div class="f"><label>Project Location — الموقع</label><input id="np-loc"></div>
    <div class="f"><label>Project Type — نوع المشروع</label><input id="np-ptype" placeholder="Slab / Beam / Podium"></div>
    <div class="f"><label>System Type — نوع النظام</label><select id="np-sys"><option>Cuplock</option><option>Ringlock</option><option>Formwork</option></select></div>
    <div class="f"><label>Engineer Name — المهندس</label><input id="np-eng" value="${esc(state.company.defEngineer||'')}"></div>
    <div class="f"><label>Branch — الفرع</label><input id="np-branch"></div>
    <div class="f"><label>Creation Date — تاريخ الإنشاء</label><input id="np-date" value="${new Date().toISOString().slice(0,10)}" disabled></div>
   </div>
   <div class="lfActions"><button class="btn" onclick="libNewProject()">✓ Create Project</button><button class="btn ghost" onclick="libMode('grid')">Cancel</button></div></div>`:'';
 const grid=shown.length?`<div class="pgrid">${shown.map(k=>pcard(k,all[k],meta[k]||{})).join('')}</div>`:`<div class="libEmpty">No projects match. ${keys.length?'Adjust search/filter.':'Create your first project.'}</div>`;
 const favSect=favs.length?`<div class="libSect"><div class="libSectH">★ Favourite Projects — المفضّلة</div><div class="pgrid">${favs.map(k=>pcard(k,all[k],meta[k]||{})).join('')}</div></div>`:'';
 const recSect=recents.length?`<div class="libSect"><div class="libSectH">🕓 Recent Projects — الأحدث</div><div class="recRow">${recents.map(k=>{const mod=((meta[k]||{}).lastOpened||'').slice(0,16).replace('T',' ');return `<div class="recItem"><div class="recN">${esc(all[k].project&&all[k].project.projectName||k)}</div><div class="recD">${esc(mod)}</div><button class="btn" onclick="libOpen('${k.replace(/'/g,"\\'")}')">Open</button></div>`}).join('')}</div></div>`:'';
 return `<div class="lib${state.lib.rtl?' rtl':''}" dir="${state.lib.rtl?'rtl':'ltr'}">
   ${flashBanner()}
   <div class="libHead">
     <div class="libTitleWrap"><button class="btn ghost" onclick="closeLibrary()">← Dashboard</button><div class="libTitle">Project Library <span>مكتبة المشاريع</span></div></div>
     <div class="libTools">
       <input class="libSearch" placeholder="🔍 Search by name, client or location" title="Search by Project Name, Client, or Location" value="${esc(state.lib.q)}" oninput="libSetSearch(this.value)">
       <button class="tbBtn dark" onclick="libMode('${state.lib.mode==='filter'?'grid':'filter'}')">⚗ Filter</button>
       <button class="tbBtn dark" onclick="backupProjects()" title="Export all projects + metadata to a JSON backup">⬇ Backup</button>
       <button class="tbBtn dark" onclick="restoreProjects()" title="Import a backup JSON file">⬆ Restore</button>
       <button class="tbBtn dark" onclick="libToggleRTL()">🌐 ${state.lib.rtl?'LTR':'RTL'}</button>
       <button class="tbBtn accent" onclick="libMode('new')">＋ New Project</button>
     </div>
   </div>
   ${filterRow}
   <div class="libKpiWrap">
     ${kpi('Total Projects — الإجمالي',keys.length,'📁','')}
     ${kpi('Active Projects — النشطة',active,'🟢','ok')}
     ${kpi('Favourite — المفضّلة',favs.length,'★','')}
     ${kpi('Recent — الأحدث',recents.length,'🕓','')}
   </div>
   ${newForm}
   ${favSect}
   ${recSect}
   <div class="libSect"><div class="libSectH">📚 All Projects — كل المشاريع (${shown.length})</div>${grid}</div>
 </div>`;
}

/* =========================================================================
   PROJECT TEMPLATES — UI / navigation layer (Phase 4.3)
   Lets engineers start a new project quickly. Reuses the SAME project-creation
   path as the Library (asc:projects + asc:projmeta + libOpen). No engine,
   formula, Excel-mapping, export or calculation-workflow change: every template
   simply seeds fresh INPUT_DEFS defaults and tags the project's system type.
   ========================================================================= */
const TEMPLATES=[
 {id:'cuplock-slab',icon:'🏗️',name:'Cuplock Slab Shoring',sys:'Cuplock',desc:'Vertical slab support on Cuplock standards — the standard 11-step falsework note.'},
 {id:'ringlock',icon:'🔩',name:'Ringlock Shoring',sys:'Ringlock',desc:'Modular ringlock shoring layout; verified with the same vertical-support methodology.'},
 {id:'wall-form',icon:'🧱',name:'Wall Formwork',sys:'Formwork',desc:'Vertical wall formwork with ties and walers — project scaffold ready for inputs.'},
 {id:'column-form',icon:'▭',name:'Column Formwork',sys:'Formwork',desc:'Column box formwork configuration — start point for a new calculation.'},
 {id:'beam-form',icon:'🪵',name:'Beam Formwork',sys:'Formwork',desc:'Beam soffit and side formwork with vertical support beneath the soffit.'}
];
function openTemplates(){state.showLibrary=state.showRecent=state.showFav=state.showHistory=false;state.showTemplates=true;render();}
function closeTemplates(){state.showTemplates=false;render();}
function tplSetSearch(v){state.tpl.q=v;const ui=document.getElementById('appUI');if(ui)ui.innerHTML=templatesHTML();}
function tplToggleRTL(){state.tpl.rtl=!state.tpl.rtl;render();}
function createFromTemplate(id){
 const t=TEMPLATES.find(x=>x.id===id);if(!t)return;
 const all=projList();let base=t.name,n=base,i=2;while(all[n]){n=base+' '+i;i++;}
 const proj={...state.project,projectName:n,date:new Date().toISOString().slice(0,10)};
 const freshInputs={};INPUT_DEFS.forEach(d=>freshInputs[d[0]]=d[3]); // standard engine defaults — no formula change
 all[n]={project:proj,inputs:freshInputs,overrides:{},saved:new Date().toISOString()};
 store.set('asc:projects',JSON.stringify(all));
 setLibMeta(n,{systemType:t.sys,status:'Draft',template:t.id,projectType:t.name,created:new Date().toISOString(),lastOpened:new Date().toISOString(),fav:false});
 state.showTemplates=false;libOpen(n); // reuse existing open-project path
}
function tcard(t){
 return `<div class="tcard"><div class="tcIcon">${t.icon}</div>
   <div class="tcName">${t.name}</div>
   <div class="tcSys"><span class="chip sys">${t.sys}</span></div>
   <div class="tcDesc">${t.desc}</div>
   <button class="btn tcBtn" onclick="createFromTemplate('${t.id}')">＋ Create From Template</button></div>`;
}
function templatesHTML(){
 const q=(state.tpl.q||'').toLowerCase();
 const list=TEMPLATES.filter(t=>!q||[t.name,t.sys,t.desc].join(' ').toLowerCase().indexOf(q)>=0);
 const grid=list.length?`<div class="tplGrid">${list.map(tcard).join('')}</div>`:`<div class="libEmpty">No templates match your search.</div>`;
 return `<div class="lib${state.tpl.rtl?' rtl':''}" dir="${state.tpl.rtl?'rtl':'ltr'}">
   <div class="libHead">
     <div class="libTitleWrap"><button class="btn ghost" onclick="closeTemplates()">← Dashboard</button><div class="libTitle">Project Templates <span>قوالب المشاريع</span></div></div>
     <div class="libTools">
       <input class="libSearch" placeholder="🔍 Search templates" value="${esc(state.tpl.q)}" oninput="tplSetSearch(this.value)">
       <button class="tbBtn dark" onclick="tplToggleRTL()">🌐 ${state.tpl.rtl?'LTR':'RTL'}</button>
       <button class="tbBtn accent" onclick="openLibrary()">📁 Project Library</button>
     </div>
   </div>
   <div class="tplIntro">Start a new project quickly from a professional engineering template. Creating from a template opens a fresh project (standard calculation defaults) — the calculation workflow, engine and exports are unchanged.</div>
   <div class="libSect"><div class="libSectH">🧩 Templates — القوالب (${list.length})</div>${grid}</div>
 </div>`;
}

/* =========================================================================
   RECENT PROJECTS — UI / navigation layer (Phase 4.4)
   Reads the existing project store (asc:projects) + library metadata
   (asc:projmeta.lastOpened). Reuses libOpen() for quick-open. No engine,
   formula, Excel-mapping, export or calculation-data change.
   ========================================================================= */
function openRecent(){state.showLibrary=state.showTemplates=state.showFav=state.showHistory=false;state.showRecent=true;render();}
function closeRecent(){state.showRecent=false;render();}
function recToggleRTL(){state.rec.rtl=!state.rec.rtl;render();}
function fmtDT(iso){if(!iso)return '—';const s=String(iso).replace('T',' ');return s.length>=16?s.slice(0,16):s;}
function recentHTML(){
 const all=projList();const meta=libMeta();
 const rows=Object.keys(all)
   .map(k=>({k,rec:all[k],m:meta[k]||{}}))
   .filter(x=>x.m.lastOpened||x.rec.saved)
   .sort((a,b)=>String(b.m.lastOpened||b.rec.saved||'').localeCompare(String(a.m.lastOpened||a.rec.saved||'')));
 const q=s=>String(s).replace(/'/g,"\\'");
 const card=x=>{const p=x.rec.project||{};const nm=p.projectName||x.k;const cl=p.client||'—';const sys=x.m.systemType||'Cuplock';
   return `<div class="rProj"><div class="rpMain">
     <div class="rpName">${esc(nm)}</div>
     <div class="rpMeta"><span>👤 ${esc(cl)}</span><span class="chip sys">${esc(sys)}</span></div>
     <div class="rpTimes"><span>🕓 Opened: <b>${fmtDT(x.m.lastOpened)}</b></span><span>✏️ Modified: <b>${fmtDT(x.rec.saved)}</b></span></div>
    </div><button class="btn rpOpen" onclick="libOpen('${q(x.k)}')">↗ Quick Open</button></div>`;
 };
 const body=rows.length?`<div class="rGrid">${rows.map(card).join('')}</div>`:`<div class="libEmpty">No recent projects yet. Open or create a project to see it here.</div>`;
 return `<div class="lib${state.rec.rtl?' rtl':''}" dir="${state.rec.rtl?'rtl':'ltr'}">
   <div class="libHead">
     <div class="libTitleWrap"><button class="btn ghost" onclick="closeRecent()">← Dashboard</button><div class="libTitle">Recent Projects <span>المشاريع الأخيرة</span></div></div>
     <div class="libTools">
       <button class="tbBtn dark" onclick="recToggleRTL()">🌐 ${state.rec.rtl?'LTR':'RTL'}</button>
       <button class="tbBtn accent" onclick="openLibrary()">📁 Project Library</button>
     </div>
   </div>
   <div class="libSect"><div class="libSectH">🕘 Recently Opened & Modified — الأحدث (${rows.length})</div>${body}</div>
 </div>`;
}
function esc(s){return String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function runHeaderContent(){
 const co=state.company,P=state.project;
 const logo=co.logo?`<img class="rh-logo" src="${co.logo}">`:`<div class="rh-logoPh">${esc((co.companyName||'CO').slice(0,2).toUpperCase())}</div>`;
 const contact=[co.address,co.phone,co.email,co.website].filter(Boolean).map(esc).join(' · ');
 return `<div class="runHdr">
   <div class="rh-left">${logo}<div>
     <div class="rh-co">${esc(co.companyName)||'&nbsp;'}</div>
     <div class="rh-dept">${esc(co.department)||''}</div>
     ${contact?`<div class="rh-contact">${contact}</div>`:''}
   </div></div>
   <div class="rh-right">
     <div><b>Document No:</b> ${esc(P.docNo)||'—'}</div>
     <div><b>Revision:</b> ${esc(P.revision)||'—'} &nbsp; <b>Date:</b> ${esc(P.date)||'—'}</div>
     <div class="rh-page">Page <span class="pageNo"></span></div>
   </div>
 </div>`;
}
function runFooterContent(){
 const co=state.company,P=state.project;
 const mid=`Generated by Adel Shoring Calc \u00b7 Rev ${esc(P.revision)||'\u2014'}`;
 return `<div class="runFoot"><div>${esc(co.companyName)||'&nbsp;'}</div><div class="rf-mid">${mid}</div><div class="rf-page">Page <span class="pageNo"></span> of <span class="pageCt"></span></div></div>`;
}
function designScopeText(){
 const t=Number(state.inputs.t),bd=Number(state.inputs.beam_d),bw=Number(state.inputs.beam_w),H=Number(state.inputs.H);
 return `Vertical support (falsework) design for a solid slab t = ${num(t)} m and a downstand beam ${num(bd)} m deep × ${num(bw)} m wide, total support height H = ${num(H)} m, using Cuplock standards, aluminium primary beams, whitewood secondary members and 18 mm plywood decking. The support grid and members are auto-proposed by the calculation engine and verified per the standard 11-step design sequence.`;
}
function coverPageHTML(){
 const co=state.company,P=state.project;
 const logo=co.logo?`<img class="cvLogo" src="${co.logo}">`:`<div class="cvLogoPh">${esc((co.companyName||'CO').slice(0,2).toUpperCase())}</div>`;
 const projRows=PROJECT_FIELDS.map(([k,l])=>`<tr><td>${l}</td><td>${esc(P[k])||'—'}</td></tr>`).join('');
 const coInfo=[['Company Name',co.companyName],['Engineering Department',co.department],['Address',co.address],['Phone',co.phone],['Email',co.email],['Website',co.website],['Commercial Registration',co.cr]];
 const coRows=coInfo.filter(([l,v])=>v).map(([l,v])=>`<tr><td>${l}</td><td>${esc(v)}</td></tr>`).join('')||'<tr><td>Company Name</td><td>—</td></tr>';
 const stds=['SBC 301','ACI 347','BS EN 12811','BS 5975','ASCE 7-22'];
 const sign=[['Prepared By',co.defEngineer,'Design Engineer'],['Checked By',co.defChecker,'Technical Reviewer'],['Approved By',co.defApprover,'Temporary Works Coordinator']];
 return `<div class="cover">
  <div class="cvBrand">${logo}<div class="cvBrandTxt"><div class="cvCo">${esc(co.companyName)||'&nbsp;'}</div><div class="cvDept">${esc(co.department)||''}</div></div>
   <div class="cvDoc"><div><span>Document</span> ${esc(P.docNo)||'—'}</div><div><span>Revision</span> ${esc(P.revision)||'—'}</div><div><span>Date</span> ${esc(P.date)||'—'}</div></div>
  </div>
  <div class="cvTitle">CUPLOCK FALSEWORK</div>
  <div class="cvTitle2">STRUCTURAL CALCULATION NOTE</div>
  <div class="cvSub">Slab &amp; Beam Vertical Support — prepared to the Manar Al-Eskan Standard Calculation Note</div>
  <div class="cvGrid">
   <div class="cvCol">
    <div class="cvSecH"><span>1</span>Project Information</div>
    <table class="cvT">${projRows}</table>
   </div>
   <div class="cvCol">
    <div class="cvSecH"><span>2</span>Company Information</div>
    <table class="cvT">${coRows}</table>
   </div>
  </div>
  <div class="cvSecH"><span>3</span>Design Scope</div>
  <p class="cvScope">${designScopeText()}</p>
  <div class="cvSecH"><span>4</span>Applicable Standards</div>
  <div class="cvStd">${stds.map(s=>`<span class="cvStdItem">${s}</span>`).join('')}</div>
  <p class="cvStdNote">Steel-tube combined axial + wind checked to AISC 360 (ASD), clause H1-1. Deflection limit L/360 unless otherwise specified.</p>
  <div class="cvSecH"><span>5</span>Approvals</div>
  <table class="cvSig">
   <tr>${sign.map(([role])=>`<th>${role}</th>`).join('')}</tr>
   <tr class="cvSigRole">${sign.map(([,,r])=>`<td>${r}</td>`).join('')}</tr>
   <tr class="cvSigName">${sign.map(([,n])=>`<td>${esc(n)||'&nbsp;'}</td>`).join('')}</tr>
   <tr class="cvSigLine">${sign.map(()=>'<td>Signature</td>').join('')}</tr>
   <tr class="cvSigDate">${sign.map(()=>'<td>Date</td>').join('')}</tr>
  </table>
 </div><div class="pageBreak"></div>`;
}
function checkTableHTML(rows){
 if(!rows||!rows.length)return '<p class="small">— No checks in this category for the current configuration.</p>';
 return `<table class="ck ckv np"><colgroup><col class="c-chk"><col class="c-frm"><col class="c-cal"><col class="c-alw"><col class="c-rat"><col class="c-sta"></colgroup><thead><tr><th>Check</th><th>Formula</th><th class="tR">Calculated</th><th class="tR">Allowable</th><th class="tR">Ratio</th><th class="tC">Status</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${x.desc}${x.remark?` <i class="small">(${x.remark})</i>`:''}</td><td class="fx">${x.formula}</td><td class="tR">${num(x.value)}&nbsp;${x.unit}</td><td class="tR">${num(x.allow)}</td><td class="${x.status==='PASS'&&x.ratio>=0.90&&x.ratio<1?'tR warnHi':'tR'}">${x.ratio.toFixed(2)}</td><td class="${x.status==='PASS'?(x.ratio>=0.90&&x.ratio<1?'warn':'pass'):'fail'}">${x.status==='PASS'?(x.ratio>=0.90&&x.ratio<1?'⚠ PASS':'✓ PASS'):'✕ FAIL'}</td></tr>`).join('')}</tbody></table>`;
}
function buildNoteHTML(){
 if(!R)return'<div class="msg error">Fix validation errors first.</div>';
 const P=state.project,co=state.company,c=R.meta.config,cks=R.checks;
 const gnode=k=>{const n=R.nodes.find(x=>x.key===k);return n?n.value:null};
 /* display grouping only — every value comes straight from the engine */
 const slabCk=cks.filter(x=>x.sheet==='Slab'&&!x.desc.includes('Combined'));
 const beamCk=cks.filter(x=>x.sheet==='Beam');
 const stabCk=cks.filter(x=>x.sheet==='Wind');
 const windCk=cks.filter(x=>x.desc.includes('Combined'));
 const jackCk=cks.filter(x=>x.sheet==='Jacks'&&!/u-?head/i.test(x.desc));
 const uheadCk=cks.filter(x=>x.sheet==='Jacks'&&/u-?head/i.test(x.desc));
 const inpRows=INPUT_DEFS.filter(d=>d[6]==='P').map(d=>`<tr><td>${d[1]}</td><td class="tR">${num(state.inputs[d[0]])}</td><td>${d[2]}</td></tr>`).join('');
 const ovList=R.nodes.filter(n=>n.overridden).map(n=>`${n.label} = ${num(n.value)} ${n.unit}`).join('; ');
 const sec=(n,t)=>`<h3 class="sec"><span>${n}</span>${t}</h3>`;
 const wp=[['Design wind speed V',num(Number(state.inputs.Vw)),'m/s'],['Frame wind pressure p',num(gnode('pw'),3),'kN/m²'],['Wind force per standard per lift Fw',num(gnode('Fwl'),3),'kN'],['Wind bending on tube Mw',num(gnode('Mw'),3),'kN·m']].filter(r=>r[1]!=='—');
 const windPar=`<table class="ck ck3 np"><colgroup><col class="c-k"><col class="c-v"><col class="c-u"></colgroup><thead><tr><th>Wind parameter</th><th class="tR">Value</th><th>Unit</th></tr></thead><tbody>${wp.map(r=>`<tr><td>${r[0]}</td><td class="tR">${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>`;
 const ut=cks.filter(x=>x.mode!=='fos');
 const crit=ut.length?ut.reduce((a,b)=>b.ratio>a.ratio?b:a):null;
 const dg=buildDiagrams(R);
 const figs=[['Fig. 1 — Plywood deck (18 mm)','BMD, SFD and deflection over the joist spans, with utilisation.',dg.svgPly],
  ['Fig. 2 — Secondary member ('+R.meta.secText+')','Continuous over the supports; governing member of the timber system.',dg.svgWood],
  ['Fig. 3 — Aluminium primary beam','Continuous over ≥ 3 standards (span = gy).',dg.svgAlu],
  ['Fig. 4 — Cuplock standard','Axial force diagram, slenderness and combined utilisation.',dg.svgStd]];
 const diagHTML=`<div class="diagWrap">${figs.map(f=>`<div class="diagBox np"><div class="diagTitle">${f[0]}</div>${f[2]}<div class="diagCap">${f[1]}</div></div>`).join('')}</div>`;
 const passCount=cks.filter(x=>x.status==='PASS').length;
 const utilPct=Math.min(R.meta.overall*100,100);
 const utilBand=R.meta.overall<0.75?'lo':(R.meta.overall<0.90?'mid':'hi');
 const conclBox=`<div class="conclBox ${R.meta.allSafe?'ok':'bad'} np">
   <div class="cbStatus">${R.meta.allSafe?'✓ SAFE FOR CONSTRUCTION':'✕ REVIEW REQUIRED — DO NOT PROCEED'}</div>
   <div class="cbMetrics">
    <div class="cbCard">
     <div class="cbCardL">Overall Result</div>
     <div class="cbCardV">${R.meta.allSafe?'SAFE':'REVIEW'}</div>
     <div class="cbCardS">${passCount} of ${cks.length} checks pass</div>
    </div>
    <div class="cbCard">
     <div class="cbCardL">Maximum Utilisation</div>
     <div class="cbCardV">${R.meta.overall.toFixed(2)}</div>
     <div class="cbBar ${utilBand}"><span style="width:${utilPct.toFixed(0)}%"></span></div>
     <div class="cbCardS">${utilPct.toFixed(0)}% of allowable capacity</div>
    </div>
    <div class="cbCard">
     <div class="cbCardL">Overturning FoS</div>
     <div class="cbCardV">${num(c.FoS)}</div>
     <div class="cbCardS">stability limit ≥ 1.5</div>
    </div>
   </div>
   <table class="cbT">
    <tr><td>Overall Status</td><td><b>${R.meta.allSafe?'SAFE FOR CONSTRUCTION':'REVIEW REQUIRED'}</b></td></tr>
    <tr><td>Maximum Utilisation</td><td>${R.meta.overall.toFixed(2)} (${utilPct.toFixed(0)}%)</td></tr>
    <tr><td>Overturning FoS</td><td>${num(c.FoS)} ≥ 1.5</td></tr>
    <tr><td>Total Checks / Passed</td><td>${cks.length} total · <b>${passCount} passed</b></td></tr>
    <tr><td>Critical (Governing) Check</td><td>${crit?'<b>'+esc(crit.desc)+'</b> — utilisation '+crit.ratio.toFixed(2)+(crit.sheet?' ('+esc(crit.sheet)+')':''):'—'}</td></tr>
    <tr><td>Design Standards</td><td>SBC 301 · ACI 347 · BS EN 12811 · BS 5975 · ASCE 7-22 &nbsp;<span class="cbMuted">(steel-tube combined axial + wind to AISC 360 ASD, H1-1)</span></td></tr>
    <tr><td>Engineering Notes</td><td>Aluminium primaries continuous over ≥ 3 standards; diagonal bracing every lift + plan bracing (K = 1.0); jack / U-head extension ≤ ${num(Number(state.inputs.jExtMax),0)} mm; concentrated construction loads distributed by spreader boards or runways; deflection limit L/360. Timber shear factor k = ${num(Number(state.inputs.kShear),1)}; tube condition factor ${num(Number(state.inputs.tubef),1)} (SWL_eff = ${num(c.SWL)} kN)${ovList?'; manual overrides: '+ovList:''}.</td></tr>
   </table></div>`;

 /* ---- professional report helpers (presentation only; values from engine) ---- */
 const I=k=>Number(state.inputs[k]);
 const toc=[ '1  Cover Page','2  Table of Contents','3  Project Information','4  Design Codes',
  '5  Design Criteria','6  Geometry','7  Applied Loads','8  Engineering Calculations',
  '9  Engineering Checks','10  Governing Member','11  Engineering Conclusion','12  Appendix' ];
 const tocHTML=`<table class="toc np">${toc.map(t=>{const i=t.indexOf('  ');return `<tr><td class="tocN">${t.slice(0,i)}</td><td class="tocT">${t.slice(i+2)}</td></tr>`}).join('')}</table>`;

 const projRows2=PROJECT_FIELDS.map(([k,l])=>`<tr><td>${l}</td><td>${esc(P[k])||'—'}</td></tr>`).join('');
 const codeRows=[['SBC 301','Saudi Building Code — loads'],['ACI 347','Guide to Formwork for Concrete'],['BS EN 12811','Temporary works equipment — performance & design'],['BS 5975','Code of practice for temporary works & falsework'],['ASCE 7-22','Minimum design loads (wind)'],['AISC 360 (ASD)','Steel tube combined axial + wind, clause H1-1']];

 const criteriaHTML=`<table class="kv np">
   <tr><td>Analysis basis</td><td>Continuous members: M = wL²/10, V = 0.6·wL, δ = wL⁴/(145·EI)</td></tr>
   <tr><td>Deflection limit</td><td>L/360 unless otherwise specified</td></tr>
   <tr><td>Stability factor of safety</td><td>Overturning FoS ≥ 1.5</td></tr>
   <tr><td>Effective length factor</td><td>K = 1.0 (braced every lift + plan bracing)</td></tr>
   <tr><td>Tube condition factor</td><td>${num(I('tubef'),1)} → Cuplock SWL_eff = ${num(c.SWL)} kN</td></tr>
   <tr><td>Timber shear factor k</td><td>${num(I('kShear'),1)} (τ = ${I('kShear')===1.5?'1.5·':''}V/(b·d))</td></tr>
   <tr><td>Material grades</td><td>Whitewood Fb = ${num(I('Fbw0'),2)} / Fv = ${num(I('Fvw0'),2)} N/mm² · Aluminium Mallow = ${num(gnode('Ma')||I('Ma'))} kN·m / Vallow = ${num(gnode('Va')||I('Va'))} kN · Cuplock SWL = ${num(c.SWL)} kN</td></tr>
  </table>`;

 const geomHTML=`<table class="ck ck3 np"><colgroup><col class="c-k"><col class="c-v"><col class="c-u"></colgroup><thead><tr><th>Geometry parameter</th><th class="tR">Value</th><th>Unit</th></tr></thead><tbody>
   <tr><td>Slab thickness t</td><td class="tR">${num(I('t'))}</td><td>m</td></tr>
   <tr><td>Total support height H</td><td class="tR">${num(I('H'))}</td><td>m</td></tr>
   <tr><td>Braced lift height</td><td class="tR">${num(I('lift'))}</td><td>m</td></tr>
   <tr><td>Beam soffit width × depth</td><td class="tR">${num(I('beam_w'))} × ${num(I('beam_d'))}</td><td>m</td></tr>
   <tr><td>Slab grid gx × gy</td><td class="tR">${c.gx} × ${c.gy}</td><td>m</td></tr>
   <tr><td>Beam grid bx × by</td><td class="tR">${c.bx} × ${c.by}</td><td>m</td></tr>
   <tr><td>Secondary member</td><td class="tR">${R.meta.secText} @ ${c.s*1000}</td><td>mm</td></tr>
   <tr><td>Purlins</td><td class="tR">${R.meta.pText} @ ${c.p*1000}</td><td>mm</td></tr>
   <tr><td>Sole board</td><td class="tR">${c.sole} × ${c.sole}</td><td>mm</td></tr>
  </tbody></table>`;

 const loadCard=(t,val,unit,note)=>`<div class="ldCard np"><div class="ldT">${t}</div><div class="ldV">${val} <span>${unit}</span></div><div class="ldN">${note}</div></div>`;
 const loadsHTML=`<div class="ldWrap">
   ${loadCard('Concrete','25·t = '+num(25*I('t'),2),'kN/m²','wet concrete self-weight')}
   ${loadCard('Formwork','${?}'.replace('${?}',num(I('fw'),2)),'kN/m²','formwork self-weight allowance (deck + secondary + primary)')}
   ${loadCard('Live Load','${?}'.replace('${?}',num(I('LL'),2)),'kN/m²','construction / working load (ACI 347 min)')}
   ${loadCard('Slab service ws','${?}'.replace('${?}',num(gnode('ws_sl'),2)),'kN/m²','ws = 25·t + '+num(I('fw'),2)+' + '+num(I('LL'),2))}
   ${loadCard('Slab factored wu','${?}'.replace('${?}',num(gnode('wu_sl'),2)),'kN/m²','wu = 1.10·ws')}
   ${loadCard('Wind pressure p','${?}'.replace('${?}',num(gnode('pw'),3)),'kN/m²','ASCE 7-22 · V = '+num(I('Vw'))+' m/s')}
  </div>
  <p class="small np">Beam soffit: service ws = ${num(gnode('ws_bm'),2)} kN/m² · factored wu = ${num(gnode('wu_bm'),2)} kN/m². All load values are taken directly from the calculation engine.</p>`;

 /* Engineering Checks summary table: Member · Demand · Capacity · Utilisation % · FoS · Status */
 const sumRows=cks.map(x=>{
   const isFos=x.mode==='fos';
   const util=isFos?'—':(x.ratio*100).toFixed(0)+'%';
   const fos=isFos?num(x.value):(x.ratio>0?(1/x.ratio).toFixed(2):'—');
   const badge=x.status==='PASS'?(x.ratio>=0.90&&x.ratio<1&&!isFos?'<span class="bdg warn">⚠ PASS</span>':'<span class="bdg pass">✓ PASS</span>'):'<span class="bdg fail">✕ FAIL</span>';
   return `<tr><td>${x.desc}</td><td class="tR">${num(x.value)}&nbsp;${x.unit}</td><td class="tR">${isFos?'≥ 1.5':num(x.allow)}</td><td class="tR">${util}</td><td class="tR">${fos}</td><td class="tC">${badge}</td></tr>`;
 }).join('');
 const summaryTable=`<table class="ck ckS np"><thead><tr><th>Member / Check</th><th class="tR">Demand</th><th class="tR">Capacity</th><th class="tR">Utilisation</th><th class="tR">FoS</th><th class="tC">Status</th></tr></thead><tbody>${sumRows}</tbody></table>`;

 const govHTML=crit?`<div class="govCard np"><div class="govIcon">${R.meta.allSafe?'ⓘ':'⚠'}</div><div class="govBody"><div class="govL">Governing Member</div><div class="govName">${esc(crit.desc)}</div><div class="govMeta"><span>Demand <b>${num(crit.value)} ${crit.unit}</b></span><span>Capacity <b>${num(crit.allow)}</b></span><span>Utilisation <b>${(crit.ratio*100).toFixed(0)}%</b></span><span>Status <b>${crit.status}</b></span></div><div class="govBar"><span style="width:${Math.min(crit.ratio*100,100).toFixed(0)}%"></span></div><div class="govNote">This member controls the design at utilisation ${crit.ratio.toFixed(2)}${crit.sheet?' in the '+esc(crit.sheet)+' system':''}. All other members have lower utilisation.</div></div></div>`:'';

 /* Appendix */
 const matRows=`<tr><td>Whitewood Fb / Fv</td><td class="tR">${num(I('Fbw0'),2)} / ${num(I('Fvw0'),2)}</td><td>N/mm²</td></tr><tr><td>Whitewood E</td><td class="tR">${num(I('Ew'),0)}</td><td>N/mm²</td></tr><tr><td>Plywood Fb / Fs</td><td class="tR">${num(I('Fbp'),2)} / ${num(I('Fsp'),2)}</td><td>N/mm²</td></tr><tr><td>Aluminium Mallow / Vallow</td><td class="tR">${num(I('Ma'))} / ${num(I('Va'))}</td><td>kN·m / kN</td></tr><tr><td>Cuplock SWL (catalogue)</td><td class="tR">${num(I('SWL0'))}</td><td>kN</td></tr><tr><td>Steel Fy / E</td><td class="tR">${num(I('Fy'),0)} / ${num(I('Esteel'),0)}</td><td>N/mm²</td></tr>`;
 const secRows=`<tr><td>Whitewood section b × d</td><td class="tR">${I('wb_')} × ${I('wd_')}</td><td>mm</td></tr><tr><td>Cuplock OD × t</td><td class="tR">48.3 × 3.2</td><td>mm</td></tr><tr><td>Cuplock area A</td><td class="tR">${num(I('Ast'),0)}</td><td>mm²</td></tr><tr><td>Cuplock radius of gyration r</td><td class="tR">${num(I('rst'),0)}</td><td>mm</td></tr><tr><td>Aluminium I / E</td><td class="tR">${num(I('Ia'),0)} / ${num(I('Ea'),0)}</td><td>mm⁴ / N/mm²</td></tr>`;
 const parRows=`<tr><td>Impact / dynamic factor</td><td class="tR">${num(I('imp'),2)}</td><td>-</td></tr><tr><td>Deflection denominator</td><td class="tR">${num(I('defl_n'),0)}</td><td>-</td></tr><tr><td>Wind Kz · Kzt · Kd · Gf · Cf</td><td class="tR">${num(I('Kz'),2)} · ${num(I('Kzt'),2)} · ${num(I('Kd'),2)} · ${num(I('Gf'),2)} · ${num(I('Cf'),2)}</td><td>-</td></tr><tr><td>Jack SWL / FoS</td><td class="tR">${num(I('jSWL'))} / ${num(I('jFoS'),1)}</td><td>kN / -</td></tr>`;
 const apxTbl=(cap,rows)=>`<div class="apxT np"><div class="apxCap">${cap}</div><table class="ck ck3"><colgroup><col class="c-k"><col class="c-v"><col class="c-u"></colgroup><thead><tr><th>Item</th><th class="tR">Value</th><th>Unit</th></tr></thead><tbody>${rows}</tbody></table></div>`;
 const appendixHTML=apxTbl('A · Material Properties',matRows)+apxTbl('B · Section Properties',secRows)+apxTbl('C · Design Parameters',parRows)
   +`<div class="apxT np"><div class="apxCap">D · Input Summary</div><table class="ck ck3"><colgroup><col class="c-k"><col class="c-v"><col class="c-u"></colgroup><thead><tr><th>Parameter</th><th class="tR">Value</th><th>Unit</th></tr></thead><tbody>${inpRows}</tbody></table></div>`;

 const bodyContent=`
  ${sec('2','Table of Contents')}${tocHTML}
  ${sec('3','Project Information')}<table class="kv np">${projRows2}</table>
  ${sec('4','Design Codes')}<table class="ck ck3 np"><colgroup><col class="c-k"><col class="c-v"><col class="c-u"></colgroup><thead><tr><th>Code</th><th colspan="2">Scope</th></tr></thead><tbody>${codeRows.map(r=>`<tr><td><b>${r[0]}</b></td><td colspan="2">${r[1]}</td></tr>`).join('')}</tbody></table>
  ${sec('5','Design Criteria')}${criteriaHTML}
  ${sec('6','Geometry')}${geomHTML}
  ${sec('7','Applied Loads')}${loadsHTML}
  ${sec('8','Engineering Calculations')}
  <div class="calcGrp"><div class="calcGrpH">8.1 Slab Verification</div>${checkTableHTML(slabCk)}</div>
  <div class="calcGrp"><div class="calcGrpH">8.2 Beam Verification</div>${checkTableHTML(beamCk)}</div>
  <div class="calcGrp"><div class="calcGrpH">8.3 Stability Checks</div>${checkTableHTML(stabCk)}</div>
  <div class="calcGrp"><div class="calcGrpH">8.4 Wind Checks</div>${windPar}${checkTableHTML(windCk)}</div>
  <div class="calcGrp"><div class="calcGrpH">8.5 Base Jack Checks</div>${checkTableHTML(jackCk)}</div>
  <div class="calcGrp"><div class="calcGrpH">8.6 U-Head Checks</div>${checkTableHTML(uheadCk)}</div>
  <div class="calcGrp"><div class="calcGrpH">8.7 Load Diagrams</div>${diagHTML}</div>
  ${sec('9','Engineering Checks')}${summaryTable}
  ${sec('10','Governing Member')}${govHTML}
  ${sec('11','Engineering Conclusion')}${conclBox}
  ${sec('12','Appendix')}${appendixHTML}
  <div class="sigWrap np"><h3 class="sec"><span>—</span>Signatures</h3>
  <table class="sig np"><thead><tr><th>Prepared By (Engineer)</th><th>Checked By</th><th>Approved By (TWC)</th></tr></thead>
  <tbody><tr class="sigName"><td>${esc(co.defEngineer)||''}</td><td>${esc(co.defChecker)||''}</td><td>${esc(co.defApprover)||''}</td></tr>
  <tr class="sigLine"><td>Signature:</td><td>Signature:</td><td>Signature:</td></tr>
  <tr class="sigStamp"><td>Stamp:</td><td>Stamp:</td><td>Stamp:</td></tr>
  <tr><td>Date: ${esc(P.date)||''}</td><td>Date:</td><td>Date:</td></tr></tbody></table></div>`;
 return `<div class="note">
  ${coverPageHTML()}
  <table class="rptWrap">
   <thead class="rptThead"><tr><td class="rptHeadCell">${runHeaderContent()}</td></tr></thead>
   <tfoot class="rptTfoot"><tr><td class="rptFootCell">${runFooterContent()}</td></tr></tfoot>
   <tbody><tr><td>${bodyContent}</td></tr></tbody>
  </table>
 </div>`;
}
function printNote(){state.tab='note';recalc();setTimeout(()=>window.print(),150)}
function exportPdf(){printNote()} /* browser Print → Save as PDF (offline-safe, no external libs) */

/* ================= Minimal ZIP writer (store, CRC32) ================= */
const CRC_T=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c}return t})();
function crc32(u8){let c=0xFFFFFFFF;for(let i=0;i<u8.length;i++)c=CRC_T[(c^u8[i])&0xFF]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
const enc=s=>new TextEncoder().encode(s);
function buildZip(files){ // files:[{name,data:Uint8Array}]
 const parts=[],cd=[];let off=0;
 for(const f of files){
  const n=enc(f.name),d=f.data,crc=crc32(d);
  const lh=new Uint8Array(30+n.length);const dv=new DataView(lh.buffer);
  dv.setUint32(0,0x04034b50,true);dv.setUint16(4,20,true);dv.setUint16(8,0,true);
  dv.setUint32(14,crc,true);dv.setUint32(18,d.length,true);dv.setUint32(22,d.length,true);
  dv.setUint16(26,n.length,true);lh.set(n,30);
  parts.push(lh,d);
  const ce=new Uint8Array(46+n.length);const cv=new DataView(ce.buffer);
  cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);
  cv.setUint32(16,crc,true);cv.setUint32(20,d.length,true);cv.setUint32(24,d.length,true);
  cv.setUint16(28,n.length,true);cv.setUint32(42,off,true);ce.set(n,46);
  cd.push(ce);off+=lh.length+d.length;
 }
 const cdLen=cd.reduce((a,b)=>a+b.length,0);
 const eocd=new Uint8Array(22);const ev=new DataView(eocd.buffer);
 ev.setUint32(0,0x06054b50,true);ev.setUint16(8,files.length,true);ev.setUint16(10,files.length,true);
 ev.setUint32(12,cdLen,true);ev.setUint32(16,off,true);
 return new Blob([...parts,...cd,eocd]);
}
function download(blob,name){
 try{
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=name;a.rel='noopener';
  document.body&&document.body.appendChild(a);a.click();
  setTimeout(()=>{try{document.body&&document.body.removeChild(a);}catch(e){}URL.revokeObjectURL(url);},4000);
 }catch(e){
  try{const url=URL.createObjectURL(blob);window.open(url,'_blank');}catch(_){alert('Export could not start on this browser. Try opening the app from the GitHub Pages link (https), not from a file.');}
 }
}
const xml=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

/* ================= Export: professional XLSX ================= */
function exportXlsx(){
 if(!R){alert('Fix validation errors first');return}
 const P=state.project,CO=state.company;
 // styles: 0 default |1 title |2 header |3 kv-key |4 pass |5 fail |6 num |7 bold |8 override
 const styles=`<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
 <fonts count="5"><font><sz val="10"/><name val="Arial"/></font>
  <font><b/><sz val="13"/><color rgb="FFFFFFFF"/><name val="Arial"/></font>
  <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Arial"/></font>
  <font><b/><sz val="10"/><name val="Arial"/></font>
  <font><b/><sz val="10"/><color rgb="FF006100"/><name val="Arial"/></font></fonts>
 <fills count="7"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>
  <fill><patternFill patternType="solid"><fgColor rgb="FF1F4E78"/></patternFill></fill>
  <fill><patternFill patternType="solid"><fgColor rgb="FFDDEBF7"/></patternFill></fill>
  <fill><patternFill patternType="solid"><fgColor rgb="FFC6EFCE"/></patternFill></fill>
  <fill><patternFill patternType="solid"><fgColor rgb="FFFFC7CE"/></patternFill></fill>
  <fill><patternFill patternType="solid"><fgColor rgb="FFFFF2CC"/></patternFill></fill></fills>
 <borders count="2"><border/><border><left style="thin"><color rgb="FFBFBFBF"/></left><right style="thin"><color rgb="FFBFBFBF"/></right><top style="thin"><color rgb="FFBFBFBF"/></top><bottom style="thin"><color rgb="FFBFBFBF"/></bottom></border></borders>
 <cellStyleXfs count="1"><xf/></cellStyleXfs>
 <cellXfs count="9">
  <xf borderId="1" applyBorder="1"/>
  <xf fontId="1" fillId="2" applyFont="1" applyFill="1"/>
  <xf fontId="2" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1"/>
  <xf fontId="3" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1"/>
  <xf fontId="3" fillId="4" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
  <xf fontId="3" fillId="5" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
  <xf borderId="1" applyBorder="1" applyNumberFormat="1" numFmtId="4"/>
  <xf fontId="3" borderId="1" applyFont="1" applyBorder="1"/>
  <xf fillId="6" borderId="1" applyFill="1" applyBorder="1" applyNumberFormat="1" numFmtId="4"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
 const col=i=>{let s='';i++;while(i>0){s=String.fromCharCode(65+(i-1)%26)+s;i=Math.floor((i-1)/26)}return s};
 function sheetXML(rows,widths,title,opts){ // rows: [[{v,s,n?},...],...]  opts:{freeze,filter,ncol}
  opts=opts||{};
  let r='';rows.forEach((row,ri)=>{r+=`<row r="${ri+1}">`;row.forEach((c,ci)=>{if(c==null)return;
   const ref=col(ci)+(ri+1);
   if(c.n!==undefined&&c.n!==null&&!isNaN(c.n))r+=`<c r="${ref}" s="${c.s||0}"><v>${c.n}</v></c>`;
   else r+=`<c r="${ref}" t="inlineStr" s="${c.s||0}"><is><t xml:space="preserve">${xml(c.v)}</t></is></c>`;});r+='</row>'});
  // auto column widths from content (overrides manual): width = clamp(longestCell+2, 9, 58)
  const ncol=opts.ncol||Math.max(...rows.map(rw=>rw?rw.length:0),widths?widths.length:0);
  const auto=[];for(let ci=0;ci<ncol;ci++){let mx=9;rows.forEach(rw=>{const c=rw&&rw[ci];if(!c)return;const t=(c.n!==undefined&&c.n!==null&&!isNaN(c.n))?(Math.round(c.n*1000)/1000).toString():String(c.v||'');mx=Math.max(mx,t.length+2)});auto.push(Math.min(58,Math.max(9,mx)))}
  const wArr=(widths&&widths.length===ncol)?widths.map((w,i)=>Math.max(w,auto[i])):auto;
  const cols=`<cols>${wArr.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols>`;
  // freeze panes below the header row
  const fz=opts.freeze?`<sheetViews><sheetView workbookViewId="0"><pane ySplit="${opts.freeze}" topLeftCell="A${opts.freeze+1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A${opts.freeze+1}" sqref="A${opts.freeze+1}"/></sheetView></sheetViews>`:'';
  // autofilter across the check-table header row
  const af=opts.filter?`<autoFilter ref="A${opts.filter}:${col(ncol-1)}${rows.length}"/>`:'';
  // merged title banner across all columns
  const mg=ncol>1?`<mergeCells count="1"><mergeCell ref="A1:${col(ncol-1)}1"/></mergeCells>`:'';
  return `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${fz}${cols}<sheetData>${r}</sheetData>${af}${mg}
  <headerFooter><oddHeader>&amp;L${xml(CO.companyName||'')}${CO.department?' — '+xml(CO.department):''}&amp;C${xml(title)}&amp;R${xml(P.docNo||'')} Rev ${xml(P.revision||'')}</oddHeader>
  <oddFooter>&amp;L${xml(CO.companyName||'')} — Rev ${xml(P.revision||'—')} — Doc ${xml(P.docNo||'—')} — Generated by Adel Shoring Calc&amp;CPage &amp;P of &amp;N&amp;R${xml(P.date||'')}</oddFooter></headerFooter></worksheet>`;
 }
 const T=(v,s)=>({v,s}),Nn=(n,s)=>({n,s:s??6});
 const ckRows=rows=>[[T('Check',2),T('Formula',2),T('Calculated',2),T('Unit',2),T('Allowable',2),T('Ratio',2),T('Status',2),T('Remarks',2)],
  ...rows.map(x=>[T(x.desc,0),T(x.formula,0),Nn(x.value),T(x.unit,0),Nn(x.allow),Nn(x.ratio),T((x.status==='PASS'?'\u2713 ':'\u2715 ')+x.status,x.status==='PASS'?4:5),T(x.remark||'',0)])];
 const xSlab=R.checks.filter(x=>x.sheet==='Slab'&&!x.desc.includes('Combined'));
 const xBeam=R.checks.filter(x=>x.sheet==='Beam');
 const xStab=[...R.checks.filter(x=>x.sheet==='Wind'),...R.checks.filter(x=>x.desc.includes('Combined')),...R.checks.filter(x=>x.sheet==='Jacks')];
 const cfg=R.meta.config;
 const xut=R.checks.filter(x=>x.mode!=='fos');const xcrit=xut.length?xut.reduce((a,b)=>b.ratio>a.ratio?b:a):null;
 const s1=[[T('PROJECT INFORMATION',1)],[],[T('COMPANY',7)],
  ...COMPANY_FIELDS.filter(([k])=>CO[k]).map(([k,l])=>[T(l,3),T(CO[k]||'\u2014',0)]),
  [],[T('PROJECT',7)],...PROJECT_FIELDS.map(([k,l])=>[T(l,3),T(P[k]||'\u2014',0)])];
 const s2=[[T('DESIGN INPUTS',1)],[],[T('Parameter',2),T('Value',2),T('Unit',2)],
  ...INPUT_DEFS.map(d=>[T(d[1],d[6]==='P'?3:0),Nn(state.inputs[d[0]]),T(d[2],0)])];
 const s3=[[T('SLAB DESIGN \u2014 VERIFICATION',1)],[],...ckRows(xSlab)];
 const s4=[[T('BEAM DESIGN \u2014 VERIFICATION',1)],[],...ckRows(xBeam)];
 const s5=[[T('STABILITY, WIND, BASE JACKS & U-HEAD',1)],[],...ckRows(xStab)];
 const s6=[[T('SUMMARY \u2014 ADOPTED CONFIGURATION & CONCLUSION',1)],[],
  [T('Slab grid gx \u00d7 gy',3),T(`${cfg.gx} \u00d7 ${cfg.gy} m`,0)],
  [T('Secondary (slab)',3),T(`${R.meta.secText} @ ${cfg.s*1000} mm`,0)],
  [T('Beam grid bx \u00d7 by',3),T(`${cfg.bx} \u00d7 ${cfg.by} m`,0)],
  [T('Purlins',3),T(`${R.meta.pText} @ ${cfg.p*1000} mm`,0)],
  [T('Sole board',3),T(`${cfg.sole} \u00d7 ${cfg.sole} mm`,0)],
  [T('Standard load P (slab / beam)',3),T(`${num(cfg.P)} / ${num(cfg.Pbm)} kN`,0)],
  [T('Overturning FoS',3),Nn(cfg.FoS)],
  [T('GOVERNING UTILISATION',3),Nn(R.meta.overall)],
  [T('CRITICAL CHECK',3),T(xcrit?xcrit.desc:'\u2014',0)],
  [T('RESULT',3),T(R.meta.allSafe?'\u2713 SAFE FOR CONSTRUCTION':'\u2715 REVIEW REQUIRED',R.meta.allSafe?4:5)]];
 const sheets=[
  ['Project Information',s1,[30,46],{freeze:1,ncol:2}],
  ['Design Inputs',s2,[46,14,10],{freeze:3,ncol:3}],
  ['Slab',s3,[38,30,12,8,12,8,13,24],{freeze:3,filter:3,ncol:8}],
  ['Beam',s4,[38,30,12,8,12,8,13,24],{freeze:3,filter:3,ncol:8}],
  ['Stability',s5,[38,30,12,8,12,8,13,24],{freeze:3,filter:3,ncol:8}],
  ['Summary',s6,[32,46],{freeze:1,ncol:2}]];
 const files=[
  {name:'[Content_Types].xml',data:enc(`<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`)},
  {name:'_rels/.rels',data:enc(`<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`)},
  {name:'xl/workbook.xml',data:enc(`<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s,i)=>`<sheet name="${xml(s[0])}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`)},
  {name:'xl/_rels/workbook.xml.rels',data:enc(`<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rIdS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`)},
  {name:'xl/styles.xml',data:enc(`<?xml version="1.0"?>`+styles)},
  ...sheets.map((s,i)=>({name:`xl/worksheets/sheet${i+1}.xml`,data:enc(`<?xml version="1.0"?>`+sheetXML(s[1],s[2],s[0],s[3]))})),
 ];
 download(buildZip(files),`AdelShoringCalc_${(P.projectNo||'calc')}.xlsx`);
}


/* ---- SVG string -> PNG dataURL (for Word embedding), browser canvas ---- */
function svgToPng(svg,scale){return new Promise((res,rej)=>{
 try{
  const wm=/width="100%"/.test(svg);
  let vb=(svg.match(/viewBox="([\d.\s]+)"/)||[])[1];
  let w=560,h=300; if(vb){const p=vb.trim().split(/\s+/).map(Number);w=p[2];h=p[3];}
  const s=svg.replace('width="100%"',`width="${w}"`).replace(/style="max-width:[^"]*"/,'');
  const blob=new Blob([s],{type:'image/svg+xml;charset=utf-8'});
  const url=URL.createObjectURL(blob);const img=new Image();
  img.onload=()=>{const cv=document.createElement('canvas');const sc=scale||2;cv.width=w*sc;cv.height=h*sc;
   const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(img,0,0,cv.width,cv.height);
   URL.revokeObjectURL(url);res({data:cv.toDataURL('image/png'),w,h});};
  img.onerror=e=>{URL.revokeObjectURL(url);rej(e)};img.src=url;
 }catch(e){rej(e)}});}

/* ================= Export: professional DOCX ================= */
async function exportDocx(){
 if(!R){alert('Fix validation errors first');return}
 // rasterise diagrams to PNG for embedding
 const dg=buildDiagrams(R); let diagPng=[];
 try{ for(const sv of [dg.svgPly,dg.svgWood,dg.svgAlu,dg.svgStd]) diagPng.push(await svgToPng(sv,2)); }catch(e){ diagPng=[]; }
 const P=state.project,CO=state.company,cfg=R.meta.config;
 const run=(t,o={})=>`<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="${o.sz||20}"/>${o.b?'<w:b/>':''}${o.col?`<w:color w:val="${o.col}"/>`:''}${o.i?'<w:i/>':''}</w:rPr><w:t xml:space="preserve">${xml(t)}</w:t></w:r>`;
 const par=(t,o={})=>`<w:p><w:pPr>${o.shd?`<w:shd w:val="clear" w:fill="${o.shd}"/>`:''}<w:spacing w:after="${o.after??80}"/></w:pPr>${run(t,o)}</w:p>`;
 const cell=(t,o={})=>`<w:tc><w:tcPr><w:tcW w:w="${o.w||2000}" w:type="dxa"/>${o.shd?`<w:shd w:val="clear" w:fill="${o.shd}"/>`:''}<w:vAlign w:val="center"/><w:tcBorders><w:top w:val="single" w:color="C9D6E3" w:sz="4"/><w:bottom w:val="single" w:color="C9D6E3" w:sz="4"/><w:left w:val="single" w:color="C9D6E3" w:sz="4"/><w:right w:val="single" w:color="C9D6E3" w:sz="4"/></w:tcBorders></w:tcPr><w:p><w:pPr><w:spacing w:after="0"/>${o.al?`<w:jc w:val="${o.al}"/>`:''}</w:pPr>${run(t,{sz:o.sz||17,b:o.b,col:o.col})}</w:p></w:tc>`;
 const tbl=rows=>`<w:tbl><w:tblPr><w:tblW w:w="9800" w:type="dxa"/></w:tblPr>${rows.map(r=>`<w:tr>${r}</w:tr>`).join('')}</w:tbl><w:p><w:pPr><w:spacing w:after="60"/></w:pPr></w:p>`;
 const hdrRow=(labels,ws)=>labels.map((l,i)=>cell(l,{w:ws[i],b:1,col:'FFFFFF',shd:'1F4E78'})).join('');
 let logoRel='',logoXML='',media=[];
 if(CO.logo&&typeof CO.logo==='string'&&CO.logo.startsWith('data:image')){
  try{
   const b64=CO.logo.split(',')[1];const bin=atob(b64);const u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
   const ext=CO.logo.indexOf('image/png')>=0?'png':'jpeg';
   media.push({name:`word/media/logo.${ext}`,data:u8,ext});
   logoRel=`<Relationship Id="rIdL" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/logo.${ext}"/>`;
   logoXML=`<w:p><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="1400000" cy="700000"/><wp:docPr id="1" name="logo"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="1" name="logo"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rIdL"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="1400000" cy="700000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
  }catch(e){logoRel='';logoXML='';media=media.filter(m=>!m.name.startsWith('word/media/logo'));}
 }

 // embed diagram PNGs
 let diagRels='',diagBody='';
 diagPng.forEach((pg,i)=>{
   const b64=pg.data.split(',')[1];const bin=atob(b64);const u8=new Uint8Array(bin.length);for(let j=0;j<bin.length;j++)u8[j]=bin.charCodeAt(j);
   media.push({name:`word/media/diag${i}.png`,data:u8});
   diagRels+=`<Relationship Id="rIdD${i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/diag${i}.png"/>`;
   const cx=Math.round(5200000), cy=Math.round(5200000*pg.h/pg.w);
   diagBody+=`<w:p><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${100+i}" name="diag${i}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${100+i}" name="diag${i}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rIdD${i}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
 });
 const kvRows=PROJECT_FIELDS.map(([k,l])=>cell(l,{w:2600,b:1,shd:'DDEBF7'})+cell(P[k]||'—',{w:7200}));
 const coContact=[CO.address,CO.phone,CO.email,CO.website].filter(Boolean).join(' · ');
 const checkTbl=rows=>{
  return tbl([hdrRow(['Check','Formula','Calculated','Allowable','Ratio','Status'],[2900,2500,1500,1300,700,900]),
   ...rows.map((x,i)=>{const z=i%2?'F6F9FC':null;return cell(x.desc,{w:2900,shd:z})+cell(x.formula,{w:2500,sz:15,shd:z})+cell(num(x.value)+' '+x.unit,{w:1500,al:'right',shd:z})+cell(num(x.allow),{w:1300,al:'right',shd:z})+cell(x.ratio.toFixed(2),{w:700,al:'right',shd:z})+cell((x.status==='PASS'?'\u2713 ':'\u2715 ')+x.status,{w:900,b:1,al:'center',col:x.status==='PASS'?'006100':'9C0006',shd:x.status==='PASS'?'E2EFDA':'FCE4E4'})})]);}
 const slabCk=R.checks.filter(x=>x.sheet==='Slab'&&!x.desc.includes('Combined'));
 const beamCk=R.checks.filter(x=>x.sheet==='Beam');
 const stabCk=R.checks.filter(x=>x.sheet==='Wind');
 const windCk=R.checks.filter(x=>x.desc.includes('Combined'));
 const jackCk=R.checks.filter(x=>x.sheet==='Jacks'&&!/u-?head/i.test(x.desc));
 const uheadCk=R.checks.filter(x=>x.sheet==='Jacks'&&/u-?head/i.test(x.desc));
 const gnodeD=k=>{const n=R.nodes.find(x=>x.key===k);return n?n.value:null};
 const utD=R.checks.filter(x=>x.mode!=='fos');const critD=utD.length?utD.reduce((a,b)=>b.ratio>a.ratio?b:a):null;
 const secT=t=>`<w:p><w:pPr><w:shd w:val="clear" w:fill="EAF2FA"/><w:spacing w:before="60" w:after="60"/><w:pBdr><w:left w:val="single" w:sz="24" w:space="6" w:color="1F4E78"/><w:bottom w:val="single" w:sz="4" w:space="2" w:color="1F4E78"/></w:pBdr><w:ind w:left="80"/></w:pPr>${run(t,{sz:24,b:1,col:'1F4E78'})}</w:p>`;
 const pageBreak=`<w:p><w:r><w:br w:type="page"/></w:r></w:p>`;
 /* ---- COVER PAGE (no calculations) ---- */
 const coInfo=[['Company Name',CO.companyName],['Engineering Department',CO.department],['Address',CO.address],['Phone',CO.phone],['Email',CO.email],['Website',CO.website],['Commercial Registration',CO.cr]].filter(r=>r[1]);
 const coInfoRows=coInfo.length?coInfo.map(([l,v])=>cell(l,{w:3266,b:1,shd:'DDEBF7'})+cell(v,{w:6534})):[cell('Company Name',{w:3266,b:1,shd:'DDEBF7'})+cell('—',{w:6534})];
 const cover=logoXML
  +(CO.companyName?par(CO.companyName,{sz:30,b:1,col:'1F4E78',after:0}):'')
  +(CO.department?par(CO.department,{sz:20,col:'2E75B6',after:20}):'')
  +(coContact?par(coContact,{sz:15,col:'808080',after:160}):'')
  +par('DESIGN CALCULATION NOTE',{sz:40,b:1,col:'FFFFFF',shd:'1F4E78'})
  +par('Cuplock Falsework — Slab & Beam Vertical Support',{sz:24,b:1,col:'FFFFFF',shd:'2E75B6'})
  +secT('1. Project Information')
  +tbl(kvRows)
  +secT('2. Company Information')
  +tbl(coInfoRows)
  +secT('3. Design Scope')
  +par(designScopeText(),{sz:18,after:120})
  +secT('4. Applicable Standards')
  +par('SBC 301 · ACI 347 · BS EN 12811 · BS 5975 · ASCE 7-22',{sz:18,b:1,col:'1F4E78',after:20})
  +par('Steel-tube combined axial + wind checked to AISC 360 (ASD), clause H1-1. Deflection limit L/360 unless otherwise specified.',{sz:15,col:'808080',after:160})
  +secT('5. Approvals')
  +tbl([hdrRow(['Prepared By','Checked By','Approved By'],[3266,3266,3266]),
        cell('Design Engineer',{w:3266,shd:'F6F9FC',col:'2E75B6'})+cell('Technical Reviewer',{w:3266,shd:'F6F9FC',col:'2E75B6'})+cell('Temporary Works Coordinator',{w:3266,shd:'F6F9FC',col:'2E75B6'}),
        cell(CO.defEngineer||'',{w:3266,b:1})+cell(CO.defChecker||'',{w:3266,b:1})+cell(CO.defApprover||'',{w:3266,b:1}),
        cell('Signature:',{w:3266})+cell('Signature:',{w:3266})+cell('Signature:',{w:3266}),
        cell('Date:',{w:3266})+cell('Date:',{w:3266})+cell('Date:',{w:3266})])
  +pageBreak;
 const windParTbl=tbl([hdrRow(['Wind parameter','Value','Unit'],[5200,2600,2000]),
   cell('Design wind speed V',{w:5200,b:1,shd:'DDEBF7'})+cell(num(Number(state.inputs.Vw)),{w:2600})+cell('m/s',{w:2000}),
   cell('Frame wind pressure p',{w:5200,b:1,shd:'DDEBF7'})+cell(num(gnodeD('pw'),3),{w:2600})+cell('kN/m2',{w:2000}),
   cell('Wind force per standard per lift Fw',{w:5200,b:1,shd:'DDEBF7'})+cell(num(gnodeD('Fwl'),3),{w:2600})+cell('kN',{w:2000})]);
 const body=cover
  +secT('1. Design Inputs')
  +tbl([hdrRow(['Parameter','Value','Unit'],[5200,2600,2000]),...INPUT_DEFS.filter(d=>d[6]==='P').map(d=>cell(d[1],{w:5200,b:1,shd:'DDEBF7'})+cell(num(state.inputs[d[0]]),{w:2600})+cell(d[2],{w:2000}))])
  +secT('2. Adopted Configuration')
  +tbl([cell('Slab grid gx × gy',{w:2600,b:1,shd:'DDEBF7'})+cell(`${cfg.gx} × ${cfg.gy} m — secondary: ${R.meta.secText} @ ${cfg.s*1000} mm`,{w:7200}),
        cell('Beam grid bx × by',{w:2600,b:1,shd:'DDEBF7'})+cell(`${cfg.bx} × ${cfg.by} m — purlins: ${R.meta.pText} @ ${cfg.p*1000} mm`,{w:7200}),
        cell('Sole board / SWL_eff',{w:2600,b:1,shd:'DDEBF7'})+cell(`${cfg.sole} × ${cfg.sole} mm  |  SWL_eff = ${num(cfg.SWL)} kN`,{w:7200}),
        cell('Standard load / FoS',{w:2600,b:1,shd:'DDEBF7'})+cell(`P = ${num(cfg.P)} kN  |  Overturning FoS = ${num(cfg.FoS)}`,{w:7200})])
  +secT('3. Slab Verification')+checkTbl(slabCk)
  +secT('4. Beam Verification')+checkTbl(beamCk)
  +secT('5. Stability Checks')+checkTbl(stabCk)
  +secT('6. Wind Checks')+windParTbl+checkTbl(windCk)
  +secT('7. Base Jack Checks')+checkTbl(jackCk)
  +secT('8. U-Head Checks')+checkTbl(uheadCk)
  +(diagBody?secT('9. Load Diagrams')+diagBody:'')
  +secT('10. Engineering Conclusion')
  +par(`${R.meta.allSafe?'\u2713 SAFE FOR CONSTRUCTION':'\u2715 REVIEW REQUIRED — DO NOT PROCEED'}`,{sz:26,b:1,col:'FFFFFF',shd:R.meta.allSafe?'16A34A':'DC2626'})
  +tbl([hdrRow(['Overall Result','Governing Utilisation','Overturning FoS'],[3266,3266,3266]),
        cell(R.meta.allSafe?'SAFE':'REVIEW',{w:3266,b:1,al:'center',sz:22,col:'1F4E78'})+cell(`${R.meta.overall.toFixed(2)}  (${(R.meta.overall*100).toFixed(0)} %)`,{w:3266,b:1,al:'center',sz:22,col:'1F4E78'})+cell(num(cfg.FoS),{w:3266,b:1,al:'center',sz:22,col:'1F4E78'}),
        cell(`${R.checks.filter(x=>x.status==='PASS').length} of ${R.checks.length} checks pass`,{w:3266,al:'center',sz:15,col:'808080'})+cell('of allowable capacity',{w:3266,al:'center',sz:15,col:'808080'})+cell('stability limit \u2265 1.5',{w:3266,al:'center',sz:15,col:'808080'})])
  +tbl([cell('Critical (Governing) Check',{w:2900,b:1,shd:'F6F9FC',col:'1F4E78'})+cell(critD?`${critD.desc} — utilisation ${critD.ratio.toFixed(2)}${critD.sheet?' ('+critD.sheet+')':''}`:'—',{w:6900}),
        cell('Design Standards',{w:2900,b:1,shd:'F6F9FC',col:'1F4E78'})+cell('SBC 301 · ACI 347 · BS EN 12811 · BS 5975 · ASCE 7-22  (steel-tube combined axial + wind to AISC 360 ASD, H1-1)',{w:6900}),
        cell('Conditions',{w:2900,b:1,shd:'F6F9FC',col:'1F4E78'})+cell(`Aluminium primaries continuous over \u2265 3 standards; diagonal bracing every lift + plan bracing (K = 1.0); jack/U-head extension \u2264 ${num(Number(state.inputs.jExtMax),0)} mm; concentrated construction loads distributed by spreader boards or runways; deflection limit L/360.`,{w:6900}),
        cell('Summary Notes',{w:2900,b:1,shd:'F6F9FC',col:'1F4E78'})+cell(`Timber shear factor k = ${num(Number(state.inputs.kShear),1)} (\u03c4 = ${Number(state.inputs.kShear)===1.5?'1.5\u00b7':''}V/(b\u00b7d)); tube condition factor ${num(Number(state.inputs.tubef),1)} (SWL_eff = ${num(cfg.SWL)} kN). Prepared per the Manar Al-Eskan Standard Calculation Note 11-step sequence.`,{w:6900})])
  +secT('11. Signatures')
  +tbl([hdrRow(['Prepared By (Engineer)','Checked By','Approved By (TWC)'],[3266,3266,3266]),
        cell(CO.defEngineer||'',{w:3266})+cell(CO.defChecker||'',{w:3266})+cell(CO.defApprover||'',{w:3266}),
        cell('Signature:',{w:3266})+cell('Signature:',{w:3266})+cell('Signature:',{w:3266}),
        cell('Stamp:',{w:3266})+cell('Stamp:',{w:3266})+cell('Stamp:',{w:3266}),
        cell('Date: '+(P.date||''),{w:3266})+cell('Date:',{w:3266})+cell('Date:',{w:3266})]);
 // ---- real Word header & footer (repeat on every page) ----
 const coContactF=[CO.address,CO.phone,CO.email,CO.website].filter(Boolean).join(' · ');
 const hdrLogoXML=logoXML?`<w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="900000" cy="450000"/><wp:docPr id="900" name="hlogo"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="900" name="hlogo"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rIdHL"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="900000" cy="450000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`:'';
 const hCell=(inner,w,al)=>`<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/><w:tcBorders><w:bottom w:val="single" w:color="1F4E78" w:sz="8"/></w:tcBorders></w:tcPr>${inner}</w:tc>`;
 const rp=(t,o={})=>`<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="${o.sz||16}"/>${o.b?'<w:b/>':''}${o.col?`<w:color w:val="${o.col}"/>`:''}</w:rPr><w:t xml:space="preserve">${xml(t)}</w:t></w:r>`;
 const pcell=(runs,al)=>`<w:p><w:pPr><w:spacing w:after="0"/>${al?`<w:jc w:val="${al}"/>`:''}</w:pPr>${runs}</w:p>`;
 const headerXML=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
 <w:tbl><w:tblPr><w:tblW w:w="9800" w:type="dxa"/><w:tblBorders><w:bottom w:val="single" w:color="1F4E78" w:sz="8"/></w:tblBorders></w:tblPr>
  <w:tr>
   ${hCell(pcell(hdrLogoXML+pcell(rp(CO.companyName||'',{b:1,sz:20,col:'1F4E78'}))+pcell(rp(CO.department||'',{sz:14,col:'2E75B6'}))),6200)}
   ${hCell(pcell(rp('Document No: '+(P.docNo||'—'),{sz:15,b:1}),'right')+pcell(rp('Rev: '+(P.revision||'—')+'   Date: '+(P.date||'—'),{sz:15}),'right')+pcell(rp('Page ',{sz:14,col:'808080'})+'<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="14"/><w:color w:val="808080"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="14"/><w:color w:val="808080"/></w:rPr><w:instrText xml:space="preserve">PAGE</w:instrText></w:r><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="14"/><w:color w:val="808080"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r>'+rp(' of ',{sz:14,col:'808080'})+'<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="14"/><w:color w:val="808080"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="14"/><w:color w:val="808080"/></w:rPr><w:instrText xml:space="preserve">NUMPAGES</w:instrText></w:r><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="14"/><w:color w:val="808080"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r>','right'),3600,'right')}
  </w:tr>
 </w:tbl>
 <w:p><w:pPr><w:spacing w:after="0"/></w:pPr></w:p>
</w:hdr>`;
 const footerXML=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
 <w:p><w:pPr><w:pBdr><w:top w:val="single" w:sz="6" w:color="1F4E78"/></w:pBdr><w:tabs><w:tab w:val="center" w:pos="4900"/><w:tab w:val="right" w:pos="9800"/></w:tabs><w:spacing w:after="0"/><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="14"/><w:color w:val="808080"/></w:rPr></w:pPr>
  <w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="14"/><w:color w:val="808080"/></w:rPr><w:t xml:space="preserve">${xml(CO.companyName||'')} — Rev ${xml(P.revision||'—')} — Doc ${xml(P.docNo||'—')} — Generated by Adel Shoring Calc</w:t></w:r>
  <w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="14"/><w:color w:val="808080"/></w:rPr><w:tab/><w:t xml:space="preserve">${xml(coContactF)}</w:t></w:r>
  <w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="14"/><w:color w:val="808080"/></w:rPr><w:tab/><w:t xml:space="preserve">Page </w:t></w:r>
  <w:r><w:fldSimple w:instr="PAGE"/></w:r>
  <w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="14"/><w:color w:val="808080"/></w:rPr><w:t xml:space="preserve"> of </w:t></w:r>
  <w:r><w:fldSimple w:instr="NUMPAGES"/></w:r>
 </w:p>
</w:ftr>`;
 const hdrRels=`<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${logoXML?`<Relationship Id="rIdHL" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/logo.${CO.logo&&CO.logo.indexOf('image/png')>=0?'png':'jpeg'}"/>`:''}</Relationships>`;
 const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>${body}<w:sectPr><w:headerReference w:type="default" r:id="rIdHdr"/><w:footerReference w:type="default" r:id="rIdFtr"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1700" w:right="1000" w:bottom="1200" w:left="1000" w:header="600" w:footer="500"/></w:sectPr></w:body></w:document>`;
 const files=[
  {name:'[Content_Types].xml',data:enc(`<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>`)},
  {name:'_rels/.rels',data:enc(`<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`)},
  {name:'word/_rels/document.xml.rels',data:enc(`<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${logoRel}${diagRels}<Relationship Id="rIdHdr" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/><Relationship Id="rIdFtr" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>`)},
  {name:'word/header1.xml',data:enc(headerXML)},
  {name:'word/footer1.xml',data:enc(footerXML)},
  {name:'word/_rels/header1.xml.rels',data:enc(hdrRels)},
  {name:'word/document.xml',data:enc(doc)},
  ...media.map(m=>({name:m.name,data:m.data})),
 ];
 download(buildZip(files),`AdelShoringCalc_${(P.projectNo||'calc')}.docx`);
}

/* ---------- Export dropdown (UI only) ---------- */
function toggleExportMenu(e){
 if(e)e.stopPropagation();
 const m=document.getElementById('exportMenu');
 if(m)m.classList.toggle('open');
}
function closeExportMenu(){const m=document.getElementById('exportMenu');if(m)m.classList.remove('open');}
function pickExport(kind){
 closeExportMenu();
 try{
  if(kind==='xlsx')exportXlsx();
  else if(kind==='docx'){const p=exportDocx();if(p&&p.catch)p.catch(err=>alert('Word export failed: '+(err&&err.message||err)+'. The other formats should still work.'));}
  else if(kind==='pdf')exportPdf();
 }catch(err){alert('Export failed: '+(err&&err.message||err));}
}
try{document.addEventListener('click',ev=>{
 const dd=ev.target.closest && ev.target.closest('.dropdown');
 if(!dd)closeExportMenu();
});}catch(e){}

/* ---------- PWA ---------- */
try{if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});}catch(e){}
recalc();
