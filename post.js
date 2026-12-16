
(function(){
 const NAV=[{sec:'MENU'},{e:'🏆',t:'KPI',p:7},{e:'🏬',t:'Visit Jabar',p:3},{e:'⏱️',t:'Waiting Time',p:4},
  {e:'📊',t:'tNPS',k:'tn',ch:[{e:'📱',t:'tNPS Mobile',p:1},{e:'🏠',t:'tNPS Fixed',p:11},{e:'📞',t:'FU tNPS Mobile',p:12},{e:'📞',t:'FU tNPS Fixed',p:16}]},
  {e:'🎫',t:'Tiket',k:'tk',ch:[{e:'📱',t:'Tiket Mobile',p:2},{e:'📡',t:'Tiket Fixed',p:6},{e:'⚠️',t:'Bad Ticket Jabar',p:17}]},
  {e:'🛡️',t:'CAPS',p:5},
  {e:'🧾',t:'Order',k:'or',ch:()=>[{t:'Semua Order',p:13,ot:'all',c:ORD.rows.length},...ORD.ty.map((x,i)=>({t:x,p:13,ot:i,c:ORD.rows.filter(r=>r[0]==i).length}))]},
  {e:'🧑‍💻',t:'Kawalan Admin CC',k:'ac',ch:()=>Object.keys(ACT).map(k=>({t:ACT[k][0].replace(/^create tiket$/,'Create Tiket'),p:14,as:k}))},
  {e:'🎬',t:'Roleplay',p:15},{e:'📋',t:'Ceklist Visit SQ',p:18}];
 const OPEN={};const nv=$('snav');
 const isOn=c=>st.p==c.p&&(c.ot===undefined||String(st.ot)==String(c.ot))&&(c.as===undefined||st.as==c.as);
 const go=c=>{showTab(c.p);if(c.ot!==undefined){st.ot=c.ot;renderOR()}if(c.as!==undefined){st.as=c.as;renderAC()}document.body.classList.remove('sno');window.scrollTo(0,0)};
 let ITEMS=[];
 function draw(){ITEMS=[];let h='<div class="lg"><span style="font-size:24px">📈</span><div><b class="mq">MONIQ</b><small>Monitoring by SQ Jabar</small></div></div>';
  NAV.forEach((n,i)=>{if(n.sec){h+=`<div class="sec">${n.sec}</div>`;return}
   if(!n.ch){ITEMS.push(n);h+=`<button class="it${isOn(n)?' on':''}" data-i="${ITEMS.length-1}"><span class="e">${n.e}</span>${n.t}</button>`;return}
   const ch=typeof n.ch=='function'?n.ch():n.ch,act=ch.some(isOn);if(act&&OPEN[n.k]===undefined)OPEN[n.k]=true;
   h+=`<div class="g${OPEN[n.k]?' op':''}${act?' act':''}"><button class="gh" data-k="${n.k}"><span class="e">${n.e}</span>${n.t}<span class="ar">▼</span></button><div class="sub">`+
    ch.map(c=>{ITEMS.push(c);return`<button class="it${isOn(c)?' on':''}" data-i="${ITEMS.length-1}">${c.e?`<span class="e">${c.e}</span>`:''}${c.t}${c.c!=null?`<span class="c">${c.c.toLocaleString('id-ID')}</span>`:''}</button>`}).join('')+'</div></div>'});
  const sc=nv.scrollTop;nv.innerHTML=h;nv.scrollTop=sc;
  nv.querySelectorAll('.it').forEach(b=>b.onclick=()=>go(ITEMS[+b.dataset.i]));
  nv.querySelectorAll('.gh').forEach(b=>b.onclick=()=>{const k=b.dataset.k;OPEN[k]=!b.parentElement.classList.contains('op');b.parentElement.classList.toggle('op',OPEN[k])});}
 window.navSync=draw;
 const s0=showTab;showTab=function(p){s0(p);try{draw()}catch(e){console.error(e)}};
 const r1=renderOR;renderOR=function(){r1.apply(this,arguments);try{draw()}catch(e){}};
 const r2=renderAC;renderAC=function(){r2.apply(this,arguments);try{draw()}catch(e){}};
 $('snb').onclick=()=>document.body.classList.toggle('sno');
 draw();
})();

;
(function(){const SRC={1:'Source by CCM HQ',11:'Source by area',12:'Source by DSC',16:'Source by Link area',5:'Source by Retention Area',13:'Source by Utoip',4:'Source by Region',3:'Source by Region'},U=p=>{try{const t=SRC[+p];document.getElementById('srcb').style.display=t?'':'none';if(t)document.getElementById('srct').textContent=t}catch(e){}};const S=window.showTab;window.showTab=function(p){const r=S.apply(this,arguments);U(p);return r};U(st.p)})();
;
(function(){/* filter per menu: tiap report simpan filter sendiri */
const snap=()=>{const o={};for(const k in st){if(k=='p'||k=='sort')continue;const v=st[k];if(v==null||typeof v!='object')o[k]=v}return o};
const D0=snap(),PF={};let cur=+st.p;const S=window.showTab;
showTab=function(p){p=+p;if(p!==cur){PF[cur]=snap();const t=PF[p]||D0;let ch=0;for(const k in t)if(st[k]!==t[k]){st[k]=t[k];ch=1}cur=p;const r=S.apply(this,arguments);if(ch){try{sync()}catch(e){}try{render()}catch(e){console.error(e)}}return r}return S.apply(this,arguments)};
})();
;
(function(){
const TL={DIAMOND:'💎 Diamond',PLATINUM:'🥈 Platinum',GOLD:'🥇 Gold',SILVER:'⚪ Silver',REGULER:'🔹 Reguler',UNDEFINED:'❔ Non Tsel'};
const TC={DIAMOND:'#2F4F3E',PLATINUM:'#5B7F5A',GOLD:'#C9A227',SILVER:'#A8B5A0',REGULER:'#8FAF7E',UNDEFINED:'#D9CBB0'};
const nf=v=>v.toLocaleString('id-ID'),pc=(a,b)=>b?(a/b*100).toFixed(1)+'%':'–';
function tog(){const hv=st.vt=='hvc';[...$('pg3').children].forEach(e=>{if(e.id=='vsub'||e.id=='vhvc')return;e.style.display=hv?'none':''});$('vhvc').style.display=hv?'':'none';
 $('vsub').querySelectorAll('.sb').forEach(b=>b.classList.toggle('on',b.dataset.v==(st.vt||'main')))}
function tbl(title,ic,keys,lab,get,T){const tot=T.map(()=>0);let body='';keys.forEach(k=>{const c=get(k),n=c.reduce((a,b)=>a+b,0);if(!n)return;c.forEach((v,i)=>tot[i]+=v);
  body+=`<tr><td style="text-align:left;font-weight:700">${lab(k)}</td>${c.map(v=>`<td>${v?nf(v):'–'}<div style="font-size:11px;color:var(--mu)">${v?pc(v,n):''}</div></td>`).join('')}<td><b>${nf(n)}</b></td><td><b>${pc(c[0]+c[1]+c[2],n)}</b></td></tr>`});
 const N=tot.reduce((a,b)=>a+b,0);
 body+=`<tr style="font-weight:700;border-top:2px solid var(--bd)"><td style="text-align:left">Total</td>${tot.map(v=>`<td>${v?nf(v):'–'}<div style="font-size:11px;color:var(--mu)">${v?pc(v,N):''}</div></td>`).join('')}<td>${nf(N)}</td><td>${pc(tot[0]+tot[1]+tot[2],N)}</td></tr>`;
 return`<div class="card"><h2><span class="ic">${ic}</span>${title}</h2><div class="tw" style="max-height:440px"><table><thead><tr><th style="text-align:left">${title.includes('GraPARI')?'GraPARI':title.includes('Layanan')?'Layanan':'Branch'}</th>${T.map(t=>`<th>${TL[t]}</th>`).join('')}<th>Total</th><th>% Gold ke atas</th></tr></thead><tbody>${body}</tbody></table></div></div>`}
window.renderVH=function(){tog();if(st.vt!='hvc')return;const el=$('vhvc');
 if(st.vm=='all'||+st.vm<VH.m0){el.innerHTML=`<div class="card"><p class="note" style="margin:0">Kategori pelanggan (HVC) tersedia mulai report Visit <b>${V.m[VH.m0]}</b> 2026. Pilih bulan ${V.m[VH.m0]} untuk melihat data ini.</p></div>`;return}
 const T=VH.t,rs0=VH.rows.filter(r=>V.mo[r[0]]==+st.vm&&vf(r,st.b,st.u)),hs=st.vhs||'all',rs=rs0;
 const cnt=f=>{const c=T.map(()=>0);rs.forEach(r=>{if(f(r))c[r[3]]+=r[4]});return c};
 const all=cnt(()=>1),N=all.reduce((a,b)=>a+b,0),per=V.m[st.vm]+(+st.vm==VLM&&VPART?` (1–${vlast()})`:'');
 const sn='Semua layanan',hsn=hs=='all'?'Semua layanan':hs=='0'?'Telkomsel (Mobile)':'IndiHome';
 const ttl=st.u!='ALL'?st.u:st.b!='ALL'?'Branch '+st.b:'Jabar';
 let k=T.map((t,i)=>all[i]?`<div class="card kpi" style="border-left-color:${TC[t]}"><div class="t">${TL[t]} · ${per}</div><div class="v">${nf(all[i])}</div><div class="note">${pc(all[i],N)} dari ${nf(N)} visit</div></div>`:'').join('');
 const bar=`<div class="card"><h2><span class="ic">📊</span>Komposisi Kategori Pelanggan · ${ttl} · ${per}</h2><p class="note" style="margin:0 0 8px">${sn} · Telkomsel memakai kolom <b>HVC Tsel</b>, IndiHome memakai kolom <b>HVC Indihome</b> · total ${nf(N)} visit</p>
  <div style="display:flex;height:30px;border-radius:8px;overflow:hidden;margin:6px 0 10px">${T.map((t,i)=>all[i]?`<div title="${TL[t]} ${nf(all[i])}" style="width:${all[i]/N*100}%;background:${TC[t]};color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;overflow:hidden">${all[i]/N>=.06?pc(all[i],N):''}</div>`:'').join('')}</div>
  <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:#6B7466">${T.map((t,i)=>all[i]?`<span><span style="display:inline-block;width:12px;height:12px;background:${TC[t]};border-radius:3px;vertical-align:-1px"></span> ${TL[t]} ${pc(all[i],N)}</span>`:'').join('')}</div></div>`;
 const svT=1?tbl('Kategori per Layanan','🧩',[0,1],x=>x?'🏠 IndiHome':'📱 Telkomsel (Mobile)',x=>cnt(r=>r[2]==x),T):'';
 const brs=[...new Set(V.u.map((u,i)=>V.br[V.ub[i]]))].sort();
 const hf=r=>hs=='all'||r[2]==+hs;const sel=`<div class="bar" style="margin:0 0 10px"><label>Tipe service<select id="vhs">${[['all','Semua'],['0','Telkomsel (Mobile)'],['1','IndiHome']].map(([v,l])=>`<option value="${v}"${v==hs?' selected':''}>${l}</option>`).join('')}</select></label><span class="note" style="align-self:center">Berlaku untuk tabel Kategori per Branch &amp; per GraPARI</span></div>`;const t1=tbl('Kategori per Branch'+(hs=='all'?'':' · '+hsn),'🗺️',brs,x=>x,x=>cnt(r=>hf(r)&&vbrn(r)==x),T);
 const rh=rs.filter(hf),us=[...new Set(rh.map(r=>r[1]))].sort((a,b)=>{const s=i=>rh.filter(r=>r[1]==i).reduce((p,r)=>p+r[4],0);return s(b)-s(a)});
 const t2=tbl('Kategori per GraPARI'+(hs=='all'?'':' · '+hsn),'🏬',us,x=>V.u[x],x=>cnt(r=>hf(r)&&r[1]==x),T);
 el.innerHTML=`<div class="grid">${k}</div>`+bar+svT+sel+t1+t2+`<p class="note">% Gold ke atas = (Diamond + Platinum + Gold) ÷ total visit. Visit tanpa kategori HVC dihitung sebagai Non Tsel.</p>`;$('vhs').onchange=e=>{st.vhs=e.target.value;renderVH()}};
$('vsub').querySelectorAll('.sb').forEach(b=>b.onclick=()=>{st.vt=b.dataset.v;renderVH()});
const R0=renderV;renderV=function(){const r=R0.apply(this,arguments);try{renderVH()}catch(e){console.error(e)}return r};
st.vt='main';
})();
;
(function(){
const MN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const fmt=v=>v==null?'n/a':Math.round(v).toLocaleString('id-ID');
function renderAP(){acSub();if(st.apm==null)st.apm=11;const m=+st.apm;
 $('acttl').textContent='Productivity/ Agent';
 $('acmeta').textContent=`Sumber: ${ACC.src.split(' + ').pop().replace(/ \(.*\)/,'')} · jumlah pekerjaan per agent Admin CC · Avg = rata-rata per bulan Jan–${m>0?MN[m-1]:'-'} 2026 (bulan yang ada datanya)`;
 $('acb').style.display='none';$('ack').innerHTML='';
 const C=AP.cat.map(k=>[k,AP.v[k]]);
 const val=(o,g,mm)=>o.tot[mm]?o.c[g][mm]:null;
 const avg=(o,g)=>{const ms=[...Array(m).keys()].filter(i=>o.tot[i]>0);return ms.length?ms.reduce((s,i)=>s+o.c[g][i],0)/ms.length:null};
 const avgT=o=>{const ms=[...Array(m).keys()].filter(i=>o.tot[i]>0);return ms.length?ms.reduce((s,i)=>s+AP.ag.reduce((p,g)=>p+o.c[g][i],0),0)/ms.length:null};
 const HC='background:#2F4F3E;color:#fff;font-weight:700;text-align:center;border:1px solid #FCFAF5',SC='background:#5B7F5A;color:#fff;font-weight:700;text-align:center;border:1px solid #FCFAF5';
 let t=`<div style="display:flex;gap:10px;align-items:center;margin:4px 0 10px"><label style="font-size:12px;color:var(--mu)">Bulan <select id="apm">${MN.map((x,i)=>`<option value="${i}"${i==m?' selected':''}>${x} 2026</option>`).join('')}</select></label><span class="note">Tabel menampilkan bulan terpilih &amp; rata-rata Jan s.d. bulan sebelumnya.</span></div>`;
 t+=`<div class="tw" id="apt"><table style="border-collapse:collapse"><thead><tr><th rowspan="2" style="${HC};min-width:150px">Nama Petugas</th>${C.map(([k,o])=>`<th colspan="2" style="${HC}">${o.l}</th>`).join('')}</tr><tr>${C.map(()=>`<th style="${SC}">${MN[m]}</th><th style="${SC}">Avg</th>`).join('')}</tr></thead><tbody>`;
 AP.ag.forEach(g=>{t+=`<tr><td style="text-align:left;font-weight:700">${g.toUpperCase()}</td>${C.map(([k,o])=>`<td>${fmt(val(o,g,m))}</td><td style="color:var(--mu)">${fmt(avg(o,g))}</td>`).join('')}</tr>`});
 t+=`<tr style="font-weight:700;background:var(--sf);border-top:2px solid var(--bd)"><td style="text-align:left">Total</td>${C.map(([k,o])=>{const v=o.tot[m]?AP.ag.reduce((p,g)=>p+o.c[g][m],0):null;return`<td>${fmt(v)}</td><td>${fmt(avgT(o))}</td>`}).join('')}</tr></tbody></table></div>`;
 const lt=C.map(([k,o])=>`${o.l} s.d. ${AP.last[k]?AP.last[k].split('-').reverse().slice(0,2).join('/'):'-'}`).join(' · ');
 t+=`<p class="note">n/a = tidak ada data pada bulan tsb di sheet sumber. Data terakhir: ${lt}. Agent: ${AP.ag.join(', ')} (Syalsya termasuk isian “ELSA”/“CACA”, Sayuliana termasuk “SAYU”).</p>`;
 $('acbody').innerHTML=t;$('apm').onchange=e=>{st.apm=+e.target.value;renderAP()}}
const R0=renderAC;renderAC=function(){if(st.as=='pa')return renderAP();$('acb').style.display='';return R0.apply(this,arguments)};
})();