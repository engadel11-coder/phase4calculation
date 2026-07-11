/* ===== Adel-Shoring Calc — Engineering diagrams (BMD / SFD / Deflection) =====
   Pure SVG, offline. Real diagram shapes for a continuous member (coef. 1/10,1/24,
   0.6, 1/145) consistent with the calculation engine. Values annotated on curves. */
function _f(v,dp){if(v==null||isNaN(v))return'—';const a=Math.abs(v);dp=dp??(a>=100?0:a>=10?1:a>=1?2:3);return Number(v).toFixed(dp)}
function _chk(R,sheet,inc,inc2){return R.checks.find(c=>c.sheet===sheet&&c.desc.includes(inc)&&(!inc2||c.desc.includes(inc2)))}
function _nd(R,k){const n=R.nodes.find(x=>x.key===k);return n?n.value:NaN}

/* ---- primitives ---- */
function udlArrows(x,y,w,n,color){let a=`<line x1="${x}" y1="${y-15}" x2="${x+w}" y2="${y-15}" stroke="${color}" stroke-width="1.4"/>`;
 const st=w/(n-1);for(let i=0;i<n;i++){const px=x+i*st;a+=`<line x1="${px}" y1="${y-15}" x2="${px}" y2="${y-2}" stroke="${color}" stroke-width="1.1"/><polygon points="${px-2.5},${y-6} ${px+2.5},${y-6} ${px},${y-1}" fill="${color}"/>`}return a}
function sup(x,y){return `<polygon points="${x-6},${y+11} ${x+6},${y+11} ${x},${y+1}" fill="#475569"/>`}
function utilTag(x,y,ratio,label,anchor){const r=ratio,fill=r<=0.85?'#16a34a':(r<=1?'#d97706':'#dc2626');
 return `<text x="${x}" y="${y}" font-size="9.5" font-weight="700" fill="${fill}" text-anchor="${anchor||'start'}">${label} ${(r*100).toFixed(0)}%</text>`}

/* continuous-beam BMD: hogging peaks (−wL²/10) at interior supports, sagging (+wL²/24) at mid-spans.
   drawn over nSpan spans across width w. returns path + labels. */
function bmdPath(x,yBase,w,nSpan,amp){
 const sw=w/nSpan; let d=`M ${x} ${yBase}`;
 for(let i=0;i<nSpan;i++){const x0=x+i*sw,xm=x0+sw/2,x1=x0+sw;
  // sag (down = positive moment plotted below axis): quadratic to +amp at mid then back
  d+=` Q ${xm} ${yBase+amp*1.6} ${x1} ${yBase}`;
 }
 // hogging spikes at interior supports (up = negative)
 let hog='';
 for(let i=1;i<nSpan;i++){const xs=x+i*sw;hog+=`<path d="M ${xs-sw*0.22} ${yBase} Q ${xs} ${yBase-amp*2.0} ${xs+sw*0.22} ${yBase}" fill="none" stroke="#b45309" stroke-width="1.6"/>`}
 return {sag:`<path d="${d}" fill="rgba(37,99,235,.12)" stroke="#2563eb" stroke-width="1.6"/>`,hog};
}
/* SFD: sawtooth, +0.6wL at each support dropping linearly across span to -0.6wL */
function sfdPath(x,yBase,w,nSpan,amp){
 const sw=w/nSpan;let d=`M ${x} ${yBase}`;let lbl='';
 for(let i=0;i<nSpan;i++){const x0=x+i*sw,x1=x0+sw;
  d+=` L ${x0} ${yBase-amp} L ${x1} ${yBase+amp} L ${x1} ${yBase}`;}
 return `<path d="${d}" fill="rgba(220,38,38,.10)" stroke="#dc2626" stroke-width="1.4"/>`;
}
/* deflection: smooth wave dipping in each span */
function deflPath(x,yBase,w,nSpan,amp){const sw=w/nSpan;let d=`M ${x} ${yBase}`;
 for(let i=0;i<nSpan;i++){const x0=x+i*sw,xm=x0+sw/2,x1=x0+sw;d+=` Q ${xm} ${yBase+amp} ${x1} ${yBase}`;}
 return `<path d="${d}" fill="none" stroke="#0e7490" stroke-width="1.8"/>`;}

/* full element panel: load model + BMD + SFD + Deflection, each with values */
function elementPanel(idx,title,subtitle,color,span,nSpan,M,Mall,Mr,V,Vall,Vr,D,Dall,Dr,unitM){
 const W=580,mx=44,w=W-2*mx;
 const rowH=78, y0=70;
 function axis(y,lab){return `<line x1="${mx}" y1="${y}" x2="${mx+w}" y2="${y}" stroke="#475569" stroke-width="1"/><text x="${mx-6}" y="${y+3}" font-size="9" fill="#475569" text-anchor="end">${lab}</text>`}
 let spans='';for(let i=0;i<=nSpan;i++)spans+=sup(mx+i*(w/nSpan),y0);
 const bm=bmdPath(mx,y0+rowH,w,nSpan,20);
 const H=y0+rowH*3+34;
 return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px" font-family="Arial">
  <text x="${mx-8}" y="18" font-size="13" font-weight="800" fill="#1F4E78">${title}</text>
  <text x="${mx-8}" y="32" font-size="10" fill="#64748b">${subtitle}</text>
  <!-- load model -->
  ${udlArrows(mx,y0,w,13,color)}<rect x="${mx}" y="${y0}" width="${w}" height="7" fill="${color}" rx="2"/>${spans}
  <text x="${mx+w}" y="${y0-6}" font-size="9.5" fill="${color}" text-anchor="end">w (UDL) · span ${span} · ${nSpan>1?nSpan+' spans (continuous)':'1 span'}</text>
  <!-- BMD -->
  ${axis(y0+rowH,'BMD')}${bm.sag}${bm.hog}
  <text x="${mx+w*0.5}" y="${y0+rowH+34}" font-size="9.5" fill="#2563eb" text-anchor="middle">+M(mid)≈wL²/24</text>
  <text x="${mx+w/nSpan}" y="${y0+rowH-24}" font-size="9.5" fill="#b45309" text-anchor="middle">−M(sup)=wL²/10 = ${_f(M)} ${unitM}</text>
  ${utilTag(mx+w,y0+rowH+46,Mr,'M '+_f(M)+'/'+_f(Mall)+' =','end')}
  <!-- SFD -->
  ${axis(y0+rowH*2,'SFD')}${sfdPath(mx,y0+rowH*2,w,nSpan,17)}
  <text x="${mx+2}" y="${y0+rowH*2-20}" font-size="9.5" fill="#dc2626">V=0.6wL = ${_f(V)} kN</text>
  ${utilTag(mx+w,y0+rowH*2+30,Vr,'V '+_f(V)+'/'+_f(Vall)+' =','end')}
  <!-- Deflection -->
  ${axis(y0+rowH*3,'δ')}${deflPath(mx,y0+rowH*3,w,nSpan,Math.max(6,Math.min(24,Dr*24)))}
  <text x="${mx+w*0.5}" y="${y0+rowH*3+30}" font-size="9.5" fill="#0e7490" text-anchor="middle">δmax=wL⁴/145EI = ${_f(D)} mm (limit ${_f(Dall)} mm)</text>
  ${utilTag(mx+w,y0+rowH*3-18,Dr,'δ =','end')}
 </svg>`;
}
/* standard: axial force diagram (constant) + slenderness note + util */
function standardPanel(H,lift,P,SWL,ratio,comb,lam,Pcr){
 const W=580,cx=110,top=44,bot=210,h=bot-top,nl=Math.max(1,Math.round(H/lift));
 let nodes='',br='';
 for(let i=0;i<=nl;i++){const py=top+i*(h/nl);nodes+=`<line x1="${cx-9}" y1="${py}" x2="${cx+9}" y2="${py}" stroke="#94a3b8"/><circle cx="${cx}" cy="${py}" r="2.6" fill="#1F4E78"/>`}
 for(let i=0;i<nl;i++){const y1=top+i*(h/nl),y2=top+(i+1)*(h/nl);br+=`<line x1="${cx-9}" y1="${y1}" x2="${cx+9}" y2="${y2}" stroke="#cbd5e1" stroke-dasharray="3,2"/>`}
 // axial force diagram (constant P) as a filled column to the right
 const ax=300,aw=90;
 return `<svg viewBox="0 0 ${W} 250" width="100%" style="max-width:${W}px" font-family="Arial">
  <text x="20" y="18" font-size="13" font-weight="800" fill="#1F4E78">4) Cuplock standard — axial</text>
  <text x="20" y="32" font-size="10" fill="#64748b">Ø48.3×3.2 · H=${H} m · ${nl} lifts · braced each lift (K=1.0)</text>
  <line x1="${cx}" y1="${top-16}" x2="${cx}" y2="${top-2}" stroke="#dc2626" stroke-width="2"/><polygon points="${cx-4},${top-7} ${cx+4},${top-7} ${cx},${top-1}" fill="#dc2626"/>
  <text x="${cx+8}" y="${top-6}" font-size="11" font-weight="700" fill="#dc2626">P=${_f(P,2)} kN</text>
  ${br}<rect x="${cx-4}" y="${top}" width="8" height="${h}" fill="#1F4E78" rx="2"/>${nodes}
  <polygon points="${cx-15},${bot} ${cx+15},${bot} ${cx+21},${bot+10} ${cx-21},${bot+10}" fill="#475569"/>
  <text x="${cx}" y="${bot+23}" font-size="9" fill="#475569" text-anchor="middle">base jack + sole</text>
  <!-- AFD -->
  <text x="${ax+aw/2}" y="${top-6}" font-size="9.5" fill="#7c3aed" text-anchor="middle">Axial force (constant)</text>
  <rect x="${ax}" y="${top}" width="${aw}" height="${h}" fill="rgba(124,58,237,.12)" stroke="#7c3aed" stroke-width="1.4"/>
  <text x="${ax+aw+6}" y="${top+h/2}" font-size="10" fill="#7c3aed">N = P = ${_f(P,2)} kN</text>
  <text x="${ax+aw+6}" y="${top+h/2+16}" font-size="9" fill="#64748b">λ=KL/r=${_f(lam,0)}, Pcr=${_f(Pcr,0)} kN</text>
  ${utilTag(ax,bot+8,ratio,'P/SWL('+_f(SWL,1)+') = '+_f(P,1)+'/'+_f(SWL,1)+' →')}
  ${utilTag(ax,bot+24,comb,'Combined axial+wind →')}
 </svg>`;
}

function buildDiagrams(R){
 const c=R.meta.config,I=k=>_nd(R,k);
 const unit=(chk)=>chk.unit;
 // Plywood: span = joist spacing, treat as continuous (many supports) -> show 3 spans
 const pB=_chk(R,'Slab','Plywood','bending'),pS=_chk(R,'Slab','Plywood','shear'),pD=_chk(R,'Slab','Plywood','deflection');
 const svgPly=elementPanel(1,'1) Plywood deck','18 mm, spanning between secondary members',' #8b5e34',
   (c.s*1000)+' mm',3, pB.value,pB.allow,pB.ratio, pS.value,pS.allow,pS.ratio, pD.value,pD.allow,pD.ratio, pB.unit);
 // Secondary
 const sB=R.checks.find(x=>x.sheet==='Slab'&&x.desc.startsWith('Secondary')&&x.desc.includes('bending'));
 const sS=R.checks.find(x=>x.sheet==='Slab'&&x.desc.startsWith('Secondary')&&x.desc.includes('shear'));
 const sD=R.checks.find(x=>x.desc==='Secondary — deflection');
 const svgWood=elementPanel(2,'2) Secondary — '+R.meta.secText,'carries deck load, continuous over standards',
   R.meta.secText.includes('Alu')?'#0e7490':'#2f7d3a',c.gx+' m',3, sB.value,sB.allow,sB.ratio, sS.value,sS.allow,sS.ratio, sD.value,sD.allow,sD.ratio, sB.unit);
 // Aluminium primary (slab)
 const aB=R.checks.find(x=>x.sheet==='Slab'&&x.desc==='Aluminium primary — bending M');
 const aS=R.checks.find(x=>x.sheet==='Slab'&&x.desc==='Aluminium primary — shear V');
 const aD=R.checks.find(x=>x.sheet==='Slab'&&x.desc==='Aluminium primary — deflection');
 const svgAlu=elementPanel(3,'3) Aluminium primary beam','spans between standards, continuous ≥3 spans','#0e7490',
   c.gy+' m',3, aB.value,aB.allow,aB.ratio, aS.value,aS.allow,aS.ratio, aD.value,aD.allow,aD.ratio, 'kN.m');
 // Standard
 const std=_chk(R,'Slab','Cuplock standard (slab)'),comb=_chk(R,'Slab','Combined');
 const svgStd=standardPanel(I('H')||6,I('lift')||1.5,c.P,c.SWL,std.ratio,comb.ratio,I('lam'),I('Pcr'));
 return {svgPly,svgWood,svgAlu,svgStd};
}
if(typeof module!=='undefined')module.exports={buildDiagrams};
