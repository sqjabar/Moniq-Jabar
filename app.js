
/* data D dimuat dari data/D.json oleh loader.js */
// rows: [branch,unit,nik,score,catClass,catIdx,month] month:0=bulan lalu,1=bulan ini
const R=D.rows,S=D.siad,CATS=D.cats,MN=D.mn;const ML=[31,30,31,30],DCUT=MN.map((m,i)=>{const d=Math.max(0,...R.filter(r=>r[6]==i).map(r=>r[9]));return d<ML[i]?d:99});
const EX={};
const st={m:2,b:'ALL',u:'ALL',s:'cs',sort:{t2:['n',-1],t3:['n',-1],t1:['n',-1],t4:['n',-1]}};
const $=i=>document.getElementById(i);
const cls=s=>s>=9?0:s>=7?1:2;
function ag(rs){let p=0,a=0,d=0;for(const r of rs){const c=cls(r[3]);c==0?p++:c==1?a++:d++}const n=rs.length;return{n,p,a,d,nps:n?(p-d)/n*100:null}}
const f1=v=>v==null?'–':v.toFixed(1);
const dv=(a,b)=>a==null||b==null?null:a-b;
const dl=v=>v==null?'–':`<span class="dl ${v>=0?'pos':'neg'}">${v>=0?'▲ +':'▼ '}${v.toFixed(1)}</span>`;
const isCur=r=>st.m=='all'||r[6]==st.m,isPrv=r=>st.m!='all'&&st.m>0&&r[6]==st.m-1&&r[9]<=DCUT[st.m];const pml=()=>{const c=DCUT[st.m],b=MN[st.m-1].replace(/\s*\(.*\)/,'');return c<ML[st.m-1]?b+' (1–'+c+')':MN[st.m-1]};
const lbl=()=>st.m=='all'?MN.join(' + '):MN[st.m];const mhp=()=>st.m!='all'&&st.m>0;
const inCS=r=>st.s=='all'||r[4]==0;
const CSL=()=>st.s=='all'?'All Respon':'People';
const base=()=>R.filter(r=>(st.b=='ALL'||r[0]==st.b)&&(st.u=='ALL'||r[1]==st.u));
function nb(v){if(v==null)return'';const c=v>=0?'var(--g)':'var(--r)';return`<span class="nb"><i style="background:${c};${v>=0?'left:50%':'right:50%'};width:${Math.abs(v)/2}%"></i></span>`}
function group(rs,keyf){const m=new Map();for(const r of rs){const k=keyf(r);if(!m.has(k))m.set(k,[]);m.get(k).push(r)}return m}
// metrik satu grup: bulan ini (a), bulan lalu (o), CS bulan ini (c), CS bulan lalu (co)
function met(rs){const cur=rs.filter(isCur),prv=rs.filter(isPrv);
 const a=ag(cur),o=ag(prv),c=ag(cur.filter(inCS)),co=ag(prv.filter(inCS));
 return{...a,ps:o.nps,po:o.n,mom:dv(a.nps,o.nps),cn:c.n,cnps:c.nps,cps:co.nps,cmom:dv(c.nps,co.nps),tot:rs.length,
 html:`<td>${a.n}</td><td>${a.p}</td><td>${a.a}</td><td>${a.d}</td><td>${nb(a.nps)}<b class="${a.nps>=0?'pos':'neg'}">${f1(a.nps)}</b></td><td>${f1(o.nps)}</td><td>${dl(dv(a.nps,o.nps))}</td><td>${c.n}</td><td>${f1(c.nps)}</td><td>${f1(co.nps)}</td><td>${dl(dv(c.nps,co.nps))}</td>`}}
const HC=[['Total','n'],['Promotor','p'],['Passive','a'],['Detractor','d'],['tNPS','nps'],['tNPS bln lalu','ps'],['MoM','mom'],['Resp People','cn'],['tNPS People','cnps'],['People bln lalu','cps'],['MoM People','cmom']];
function table(id,rows,cols,onclick,selKey){
  EX[id]={rows,cols};addXb(id);
  const [sk,sd]=st.sort[id]||['n',-1];
  rows.sort((x,y)=>{const a=x[sk],b=y[sk];if(typeof a=='string')return sd*a.localeCompare(b);return sd*((a??-1e9)-(b??-1e9))});
  let h='<table><thead><tr>'+cols.map(c=>`<th data-k="${c[1]}"${sk==c[1]?' data-s="1"':''} title="Klik untuk urutkan tertinggi ↔ terendah">${c[0]}${sk==c[1]?(sd>0?' ▲':' ▼'):''}</th>`).join('')+'</tr></thead><tbody>';
  for(const r of rows)h+=`<tr class="${onclick?'cl ':''}${selKey&&r.key==selKey?'sel':''}" data-key="${String(r.key).replace(/"/g,'&quot;')}">${r.html}</tr>`;
  $(id).innerHTML=h+'</tbody></table>';
  $(id).querySelectorAll('th').forEach(th=>th.onclick=e=>{e.stopPropagation();const k=th.dataset.k;const cur=st.sort[id]||['n',-1];st.sort[id]=[k,cur[0]==k?-cur[1]:(k=='name'||k=='br'?1:-1)];table(id,rows,cols,onclick,selKey)});
  if(onclick)$(id).querySelectorAll('tr.cl').forEach(tr=>tr.onclick=()=>onclick(tr.dataset.key));
}
function kpi(el,title,a,o,sub){
 const pc=x=>a.n?x/a.n*100:0,m=dv(a.nps,o.nps);
 $(el).innerHTML=`<div class="t">${title} · ${lbl()}</div><div class="v ${a.nps>=0?'pos':'neg'}">${f1(a.nps)} <span style="font-size:15px">${dl(m)} MoM</span></div>
 <div class="stack"><i style="width:${pc(a.p)}%;background:var(--g)"></i><i style="width:${pc(a.a)}%;background:var(--y)"></i><i style="width:${pc(a.d)}%;background:var(--r)"></i></div>
 <div class="lg"><span><span class="dot" style="background:var(--g)"></span>Promotor <b>${a.p}</b></span><span><span class="dot" style="background:var(--y)"></span>Passive <b>${a.a}</b></span><span><span class="dot" style="background:var(--r)"></span>Detractor <b>${a.d}</b></span><span>Total <b>${a.n}</b></span></div>
 <div class="note">${mhp()?`<b>${pml()}:</b> tNPS ${f1(o.nps)}`:(st.m==0?`MoM tidak tersedia (tidak ada data sebelum ${MN[0]})`:'MoM tidak berlaku untuk gabungan')}</div>`}
function render(){
 const b=base(),b1=b.filter(isCur),b0=b.filter(isPrv),bs=b.filter(r=>isCur(r)||isPrv(r));
 const pl=mhp()?pml():'bln lalu';HC[5][0]='tNPS '+pl;HC[9][0]=(st.s=='all'?'All':'People')+' '+pl;HC[7][0]='Resp '+(st.s=='all'?'All':'People');HC[8][0]='tNPS '+(st.s=='all'?'All':'People');HC[10][0]='MoM '+(st.s=='all'?'All':'People');
 kpi('k1','📊 tNPS Mobile – Jabar',ag(b1),ag(b0),'(P − D) ÷ total × 100');
 kpi('k2','🎧 tNPS '+CSL(),ag(b1.filter(inCS)),ag(b0.filter(inCS)),'');
 const ub=R.filter(r=>(isCur(r)||isPrv(r))&&(st.u=='ALL'||r[1]==st.u));
 let rows=[...group(ub,r=>r[0])].map(([k,rs])=>({key:k,name:k,...met(rs),html:`<td>${k}</td>`+(met(rs).html.match(/<td[^>]*>.*?<\/td>/gs)||[]).slice(0,7).join('')}));
 table('t1',rows,[['Jabar (branch)','name'],...HC.slice(0,7)],k=>{st.b=st.b==k?'ALL':k;sync();render()},st.b);
 const bb=R.filter(r=>(isCur(r)||isPrv(r))&&(st.b=='ALL'||r[0]==st.b));
 rows=[...group(bb,r=>r[1])].map(([k,rs])=>{const m=met(rs);return{key:k,name:k,br:rs[0][0],...m,html:`<td>${k}</td><td style="text-align:left">${rs[0][0]}</td>`+(m.html.match(/<td[^>]*>.*?<\/td>/gs)||[]).slice(0,7).join('')}});
 table('t2',rows,[['unit_name','name'],['Branch','br'],...HC.slice(0,7)],k=>{st.u=st.u==k?'ALL':k;sync();render()},st.u);
 {const bc=b1;renderCat(bc);narr('nw',bc,'p');narr('nx',bc,'d');narr('ny',bc,'a');tanal('nw','p',b);tanal('nx','d',b)}
 $('t4h').textContent=st.s=='all'?'CSR All Respon':'CSR Respon People';
 const cmode=(arr=>{const c=new Map();arr.forEach(v=>c.set(v,(c.get(v)||0)+1));return[...c].sort((a,b)=>b[1]-a[1])[0][0]});
 const cg=[...group(bs.filter(inCS),r=>r[2])].map(([k,rs])=>{const m=met(rs),x=S[k],cr=rs.filter(isCur),un=cmode(rs.map(r=>r[1])),br=cmode(rs.map(r=>r[0]));return{key:k,name:(x?x[0]:(k=='NA'?'(tanpa NIK)':k)),unit:un,br,...m,html:`<td>${(x?x[0]:(k=='NA'?'(tanpa NIK)':k))}</td><td style="text-align:left">${un}</td>`+(m.html.match(/<td>.*?<\/td>/g)||[]).slice(0,7).join('')}}).filter(r=>r.n>0&&S[r.key]&&!/^T0/i.test(r.key)&&!/^T0/i.test(r.name));
 table('t4',cg,[['Nama CSR','name'],['GraPARI','unit'],...HC.slice(0,7)]);
  renderT();if(st.p==3)renderV();if(st.p==4)renderW();if(st.p==5)renderCP();if(st.p==6)renderF();if(st.p==7)renderK();if(st.p==8)renderH();if(st.p==9)renderI();if(st.p==10)renderO();if(st.p==11)renderTF();
 $('meta').textContent=`Sumber: tNPS_Mobile_4.xlsx (${D.period}) · hanya baris dengan kolom Jabar terisi · ${b1.length} respon pada periode ${lbl()}${mhp()?' (dibanding '+pml()+')':''}`;
}
async function saveFile(name,blob){
 let dl=null;try{if(window.claude&&claude.use)dl=await claude.use('downloads')}catch(e){}
 if(dl){try{await dl.save({filename:name,data:blob})}catch(e){if(e&&e.code!='declined')alert('Unduhan gagal: '+(e.message||e.code))}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
async function exportXlsx(){
 if(typeof XLSX=='undefined'){alert('Library Excel belum termuat. Pastikan terhubung ke internet lalu muat ulang halaman.');return}
 const rd=v=>v==null?'':typeof v=='number'?Math.round(v*100)/100:v;
 const wb=XLSX.utils.book_new(),add=(n,aoa)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(aoa),n);
 const b=base(),b1=b.filter(isCur),b0=b.filter(isPrv),sc=b.filter(r=>isCur(r)||isPrv(r));
 const k=(n,rs)=>{const a=ag(rs);return[n,a.n,a.p,a.a,a.d,rd(a.nps)]};
 const sum=[['Laporan tNPS Mobile Jabar'],['Periode',lbl()],['Branch Jabar',st.b=='ALL'?'Semua':st.b],['unit_name',st.u=='ALL'?'Semua':st.u],['Respon Kategori',CSL()],['Rumus','(Promotor - Detractor) / total respon x 100'],[],['Metrik','Respon','Promotor','Passive','Detractor','tNPS'],k('tNPS Mobile Jabar - '+lbl(),b1),k('tNPS People - '+lbl(),b1.filter(inCS))];
 if(mhp()){sum.push(k('tNPS Mobile Jabar - '+pml(),b0),k('tNPS '+CSL()+' - '+pml(),b0.filter(inCS)),['MoM tNPS Mobile','','','','',rd(dv(ag(b1).nps,ag(b0).nps))],['MoM tNPS People','','','','',rd(dv(ag(b1.filter(inCS)).nps,ag(b0.filter(inCS)).nps))])}
 add('Ringkasan',sum);
 [['t1','Per Jabar'],['t2','Per unit_name'],['cc0','%Category All'],['cc1','%Category Promotor'],['cc2','%Category Detractor'],['cc3','%Category Passive'],['nw','What Went Well'],['nx','What Went Wrong'],['ny','Masukan Passive'],['t4','Per CSR respon People']].forEach(([id,n])=>{const e=EX[id];if(e)add(n,[e.cols.map(c=>c[0]),...e.rows.map(r=>e.cols.map(c=>rd(r[c[1]])))])});
 if(!D._x&&D.x){D.rows.forEach((r,i)=>r.x=D.x[i]);D._x=1}
 add('Data respon',[['Bulan','Tanggal survey','MSISDN','id_trx','Jabar (branch)','unit_name','NIK','Nama CSR','Job Function','Skor q5','Kategori tNPS','Respon People','q6_part1','Komentar pelanggan'],...sc.map(r=>{const s=S[r[2]],x=r.x||['','','',''];return[MN[r[6]],x[2],x[0],x[1],r[0],r[1],r[2],s?s[0]:'',s?s[1]:'',r[3],['Promotor','Passive','Detractor'][cls(r[3])],r[4]==0?'Ya':'Tidak',CATS[r[5]],x[3]]})]);
 const tag=st.m=='all'?'Agu-Okt':MN[st.m].split(' ')[0];
 const out=XLSX.write(wb,{bookType:'xlsx',type:'array'});
 await saveFile('tNPS_Jabar_'+tag+'.xlsx',new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
}
/* data T dimuat dari data/T.json oleh loader.js */
Object.assign(st.sort,{tt1:['n',-1],tt2:['n',-1],tt3:['n',-1],tt4:['n',-1]});st.tm=2;st.tl=6;
const TCUT=T.m.map((m,i)=>{const d=Math.max(0,...T.rows.filter(r=>r[2]==i).map(r=>r[9]));return d<ML[i]?d:99});const tpl=m=>{const c=TCUT[m+1],b=T.m[m];return c<ML[m]?b+' (1–'+c+')':b};
const isTC=r=>st.tm=='all'||r[2]==st.tm,isTP=r=>st.tm!='all'&&st.tm>0&&r[2]==st.tm-1&&r[9]<=TCUT[st.tm];
const tbase=()=>T.rows.filter(r=>(st.b=='ALL'||T.br[r[0]]==st.b)&&(st.u=='ALL'||T.un[r[1]]==st.u));
function tg(rs){const n=rs.length;let cl=0,isl=0,osl=0;for(const r of rs){if(r[3])cl++;if(r[4]==0)isl++;else if(r[4]==1)osl++}return{n,cl,op:n-cl,isl,osl,pc:n?cl/n*100:null,sla:isl+osl?isl/(isl+osl)*100:null}}
const f0=v=>v==null?'–':v.toFixed(1)+'%';
function tops(rs,k){const L=st.tl,m=new Map();for(const r of rs)m.set(r[L],(m.get(r[L])||0)+1);return[...m].sort((a,b)=>b[1]-a[1]).slice(0,k).map(([x,c])=>`${T.l[L-5][x]} (${c})`)}
function tmet(rs){const cur=rs.filter(isTC),prv=rs.filter(isTP),a=tg(cur),o=tg(prv);
 const t1=tops(cur,3),t2=tops(cur.filter(r=>r[4]==1),3);
 return{...a,ps:o.sla,mom:dv(a.sla,o.sla),top1:t1.join('; '),top2:t2.join('; '),
 html:`<td>${a.n}</td><td>${a.cl}</td><td><b style="color:${a.op?'var(--r)':'inherit'}">${a.op}</b></td><td>${f0(a.pc)}</td><td>${a.isl}</td><td>${a.osl}</td><td><b>${f0(a.sla)}</b></td><td>${f0(o.sla)}</td><td>${dl(dv(a.sla,o.sla))}</td>`,
 topH:`<td style="white-space:normal;text-align:left;min-width:220px">${t1.join('<br>')||'–'}</td><td style="white-space:normal;text-align:left;min-width:220px">${t2.join('<br>')||'–'}</td>`}}
const TC=[['Tiket','n'],['Closing','cl'],['Open','op'],['% Closing','pc'],['ISL','isl'],['OSL','osl'],['% in SLA','sla'],['% in SLA bln lalu','ps'],['MoM','mom']];

function renderLP(){
 const mi=(st.tm=='all'||st.tm<1)?2:st.tm,mm=T.m[mi],all=T.rows.filter(r=>r[2]==mi),L=all.filter(r=>r[8]==1);
 const pv=mi>0?T.rows.filter(r=>r[2]==mi-1&&r[9]<=TCUT[mi]):[],pm=mi>0?tpl(mi-1):'';
 const mk=(k,a)=>{const g=a.filter(r=>r[8]==1),t=tg(g),pa=pv.filter(r=>r[0]==(k=='Jabar'?r[0]:T.br.indexOf(k))),pg=pa.filter(r=>r[8]==1);return{key:k,name:k,n:a.length,lp:g.length,pl:a.length?g.length/a.length*100:null,sh:L.length?g.length/L.length*100:null,cl:t.cl,osl:t.osl,sla:t.sla,plp:pg.length,ppl:pa.length?pg.length/pa.length*100:null,mom:pg.length?(g.length-pg.length)/pg.length*100:null}};
 const rw=x=>`<td>${x.name}</td><td>${fi(x.n)}</td><td><b>${fi(x.lp)}</b></td><td><b>${f0(x.pl)}</b></td><td>${f0(x.sh)}</td><td>${fi(x.plp)}</td><td>${f0(x.ppl)}</td><td>${x.mom==null?'–':fp(x.mom)}</td><td>${x.cl}</td><td>${x.osl}</td><td>${f0(x.sla)}</td>`;
 const rows=T.br.map((b,i)=>mk(b,all.filter(r=>r[0]==i))).filter(x=>x.n>0).map(x=>({...x,html:rw(x)}));
 const tot=mk('Jabar',all);
 const cols=[['Jabar (branch)','name'],['Total tiket '+mm,'n'],['Tiket LAPUL','lp'],['% LAPUL dari total tiket','pl'],['% dari LAPUL Jabar','sh'],['LAPUL '+pm,'plp'],['% LAPUL '+pm,'ppl'],['MoM LAPUL','mom'],['LAPUL Closing','cl'],['LAPUL OSL','osl'],['LAPUL % in SLA','sla']];
 st.sort.tlp=st.sort.tlp||['lp',-1];
 table('tlp',rows,cols,null,null);
 EX.tlp.rows=[...EX.tlp.rows,{...tot,html:rw(tot)}];
 const tb=$('tlp').querySelector('tbody');tb.insertAdjacentHTML('beforeend',`<tr style="font-weight:700;background:var(--soft,#f1f5f9)">${rw(tot)}</tr>`);
 const ug=[...group(all,r=>T.un[r[1]])].map(([k,a])=>{const x=mk(T.br[a[0][0]],a),pa=pv.filter(r=>T.un[r[1]]==k),pg=pa.filter(r=>r[8]==1).length,mo=pg?(x.lp-pg)/pg*100:null;return{...x,key:k,name:k,br:T.br[a[0][0]],plp:pg,mom:mo}}).filter(x=>x.lp>0||x.plp>0)
  .map(x=>({...x,html:`<td style="text-align:left">${x.name}</td><td style="text-align:left">${x.br}</td><td>${fi(x.n)}</td><td><b>${fi(x.lp)}</b></td><td><b>${f0(x.pl)}</b></td><td>${f0(x.sh)}</td><td>${fi(x.plp)}</td><td>${x.mom==null?'–':fp(x.mom)}</td><td>${x.osl}</td><td>${f0(x.sla)}</td>`}));
 st.sort.tlpu=st.sort.tlpu||['lp',-1];
 table('tlpu',ug,[['Unit Creator (GraPARI)','name'],['Branch','br'],['Total tiket '+mm,'n'],['Tiket LAPUL','lp'],['% LAPUL dari tiket unit','pl'],['% dari LAPUL Jabar','sh'],['LAPUL '+pm,'plp'],['MoM LAPUL','mom'],['LAPUL OSL','osl'],['LAPUL % in SLA','sla']],null,null);
 $('tlpn').textContent=`Data kolom LAPUL tersedia untuk ${pm} dan ${mm} (Agu tidak lengkap, tidak ditampilkan). LAPUL = tiket closing yang bertanda LAPUL pada kolom LAPUL atau menyebut LAPUL di Notes (${L.length} dari ${all.length} tiket ${mm}). % LAPUL = tiket LAPUL ÷ total tiket branch pada ${mm}. Mengikuti pilihan Bulan tiket (default Okt vs Sep); tidak terpengaruh filter branch/unit.`;
}
function tdaily(id,base,mi,mn){
 const el=$(id),hd=$(id+'h');if(hd)hd.textContent=(st.u!='ALL'?st.u:st.b!='ALL'?'Branch '+st.b:'Jabar');
 if(mi=='all'){el.innerHTML='<p class="note">Pilih satu bulan untuk melihat trend harian.</p>';return}
 const ML=[31,30,31,30],cnt=(m,f)=>{const a=new Array(ML[m]+1).fill(0);base.forEach(r=>{if(r[2]==m&&f(r))a[r[9]]++});return a};
 const c=cnt(mi,r=>true),p=mi>0?cnt(mi-1,r=>true):null,last=Math.max(0,...base.filter(r=>r[2]==mi).map(r=>r[9])),nd=ML[mi];
 const W=1120,H=270,L=44,R=12,T=26,B=40,cw=(W-L-R)/nd,mx=Math.max(1,...c,...(p||[0]))*1.15,Y=v=>T+(H-T-B)*(1-v/mx);
 const dow=d=>new Date(2026,7+mi,d).getDay(),dn=['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
 let g=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;font-family:inherit">`;
 for(let k=0;k<=4;k++){const v=mx/1.15*k/4,y=Y(v);g+=`<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" stroke="#E6E7EF"/><text x="${L-6}" y="${y+4}" text-anchor="end" font-size="11" fill="#8A8DA3">${Math.round(v)}</text>`}
 for(let d=1;d<=nd;d++){const x=L+(d-1)*cw,su=dow(d)==0;
  if(d<=last){const y=Y(c[d]);g+=`<rect x="${x+cw*0.15}" y="${y}" width="${cw*0.7}" height="${H-B-y}" rx="3" fill="${su?'#B9BDD6':'#6C63D9'}"><title>${d} ${mn[mi]} (${dn[dow(d)]}): ${c[d]} tiket${p?` · ${mn[mi-1]} tgl ${d}: ${p[d]??'–'}`:''}</title></rect>`;
   if(nd<=31)g+=`<text x="${x+cw/2}" y="${y-4}" text-anchor="middle" font-size="10" font-weight="700" fill="#2B2D42">${c[d]}</text>`}
  g+=`<text x="${x+cw/2}" y="${H-B+15}" text-anchor="middle" font-size="10.5" fill="${su?'#D7263D':'#6B7089'}">${d}</text>`}
 if(p){const pts=[];for(let d=1;d<=Math.min(nd,ML[mi-1]);d++)pts.push(`${(L+(d-1)*cw+cw/2).toFixed(1)},${Y(p[d]).toFixed(1)}`);g+=`<polyline fill="none" stroke="#E8912D" stroke-width="2" stroke-dasharray="5 4" points="${pts.join(' ')}"/>`}
 g+=`<text x="${L}" y="${H-6}" font-size="11" fill="#6B7089">Tanggal (merah = hari Minggu)</text></svg>`;
 const sc=c.slice(1,last+1).reduce((a,b)=>a+b,0),pl=p?Math.min(last,p.length-1):0,sp=p?p.slice(1,pl+1).reduce((a,b)=>a+b,0):0,av=last?sc/last:0,pk=c.indexOf(Math.max(...c.slice(1)));
 const lg=`<div class="note" style="display:flex;gap:18px;flex-wrap:wrap;margin:0 0 4px"><span><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:#6C63D9;vertical-align:-1px"></span> ${mn[mi]} (tiket per tanggal dibuat)</span>${p?`<span><span style="display:inline-block;width:18px;border-top:2px dashed #E8912D;vertical-align:3px"></span> ${mn[mi-1]} (tanggal yang sama)</span>`:''}<span>Rata-rata <b>${av.toFixed(1)}</b> tiket/hari${p?` · ${mn[mi-1]} 1–${pl}: ${(sp/(pl||1)).toFixed(1)}/hari`:''}</span><span>Puncak: <b>${pk} ${mn[mi]}</b> (${c[pk]} tiket)</span></div>`;
 el.innerHTML=lg+g}
function renderT(){
 const b=tbase(),cur=b.filter(isTC),prv=b.filter(isTP),a=tg(cur),o=tg(prv),hp=st.tm!='all'&&st.tm>0,pm=hp?tpl(st.tm-1):'';
 const per=st.tm=='all'?T.m[0]+'–'+T.m[T.m.length-1]:T.m[st.tm];
 const kc=(t,v,s)=>`<div class="card kpi"><div class="t">${t} · ${per}</div><div class="v">${v}</div><div class="note">${s}</div></div>`;
 const pc=(x,y)=>hp&&y?`<span class="dl ${x>=y?'pos':'neg'}">${x>=y?'▲ +':'▼ '}${((x-y)/y*100).toFixed(1)}%</span>`:'';
 tdaily('tdl',b,st.tm,['Agu','Sep','Okt','Nov']);
 $('tkpi').innerHTML=kc('🎫 Total tiket',a.n,hp?`${pm}: ${o.n} · MoM ${pc(a.n,o.n)}`:'Semua bulan digabung')
  +kc('✅ Closing',`${a.cl} <span style="font-size:15px">${f0(a.pc)}</span>`,`Open: ${a.op}`+(hp?` · ${pm}: ${o.cl} (${f0(o.pc)})`:''))
  +kc('⏱️ % in SLA',f0(a.sla),`ISL ${a.isl} · OSL ${a.osl}`+(hp?` · ${pm}: ${f0(o.sla)} · MoM ${dl(dv(a.sla,o.sla))}`:''))
  +kc('🚨 Tiket OSL',a.osl,`${a.cl?(a.osl/a.cl*100).toFixed(1):0}% dari tiket closing`+(hp?` · ${pm}: ${o.osl}`:''));
 const sc=r=>isTC(r)||isTP(r);
 const ub=T.rows.filter(r=>sc(r)&&(st.u=='ALL'||T.un[r[1]]==st.u));
 let rows=[...group(ub,r=>T.br[r[0]])].map(([k,rs])=>{const m=tmet(rs);return{key:k,name:k,...m,html:`<td>${k}</td>`+m.html}});
 table('tt1',rows,[['Jabar (branch)','name'],...TC],k=>{st.b=st.b==k?'ALL':k;sync();render()},st.b);
 const bb=T.rows.filter(r=>sc(r)&&(st.b=='ALL'||T.br[r[0]]==st.b));
 rows=[...group(bb,r=>T.un[r[1]])].map(([k,rs])=>{const m=tmet(rs),br=T.br[rs[0][0]];return{key:k,name:k,br,...m,html:`<td>${k}</td><td style="text-align:left">${br}</td>`+m.html+m.topH}});
 table('tt2',rows,[['unit_name','name'],['Branch','br'],...TC,['Top tiket','top1'],['Top tiket OSL','top2']],k=>{st.u=st.u==k?'ALL':k;sync();render()},st.u);
 const L=st.tl,nm=r=>T.l[L-5][r[L]],cell='style="text-align:left;white-space:normal;min-width:220px"';
 const osl=cur.filter(r=>r[4]==1);
 rows=[...group(cur,nm)].map(([k,rs])=>{const g=tg(rs);return{key:k,name:k,n:g.n,sh:g.n/cur.length*100,cl:g.cl,osl:g.osl,sla:g.sla,html:`<td ${cell}>${k}</td><td>${g.n}</td><td>${f0(g.n/cur.length*100)}</td><td>${g.cl}</td><td>${g.osl}</td><td>${f0(g.sla)}</td>`}}).sort((x,y)=>y.n-x.n).slice(0,10);
 tbars('tt3',rows,'Tiket',0);
 rows=[...group(osl,nm)].map(([k,rs])=>({key:k,name:k,n:rs.length,sh:rs.length/osl.length*100,html:`<td ${cell}>${k}</td><td>${rs.length}</td><td>${f0(rs.length/osl.length*100)}</td>`})).sort((x,y)=>y.n-x.n).slice(0,10);
 tbars('tt4',rows,'Tiket OSL',1);
 renderM();renderLP();
 $('tmeta').textContent=`Sumber: Tiket_Mobile.xlsx (dibuat 1 Agu – ${TCUT[3]} Nov 2026; Okt s.d. 31 Okt, Nov s.d. ${TCUT[3]} Nov) · kolom JABAR terisi · ${cur.length} tiket pada periode ${per} · ikut filter branch dan unit_name di atas`;
}
$('tm').innerHTML=['Agustus','September','Oktober','November (1–'+TCUT[3]+' Nov, parsial)'].map((m,i)=>`<option value="${i}">${m}</option>`).join('')+'<option value="all">All Month</option>';$('tm').value='2';
$('tm').onchange=e=>{st.tm=e.target.value=='all'?'all':+e.target.value;renderT()};$('tl').onchange=e=>{st.tl=+e.target.value;renderT()};
Object.assign(st.sort,{tmx1:['ord',1],tmx2:['n',-1],tmx3:['n',-1],tmx4:['n',-1]});
const pct=(x,y)=>y?(x-y)/y*100:null;
const dcl=(v,m)=>m=='osl'?(v>0?'neg':v<0?'pos':''):'';
const fp=(v,m)=>v==null?'–':Math.abs(v)<0.05?'0.0%':`<span class="dl ${dcl(v,m)}">${v>=0?'▲ +':'▼ '}${v.toFixed(1)}%</span>`;
const fn=(v,m)=>v==null?'–':v==0?'0':`<span class="dl ${dcl(v,m)}">${v>=0?'▲ +':'▼ '}${v}</span>`;
const MC=[['Tiket','n'],['MoM Tiket','mn'],['Closing','cl'],['OSL','osl'],['MoM OSL','mosl'],['% in SLA','sla'],['MoM % in SLA','msla']];
function mrow(rs){const c=tg(rs.filter(r=>r[2]==st.tm)),p=tg(rs.filter(r=>r[2]!=st.tm));
 return{n:c.n,pn:p.n,mn:pct(c.n,p.n),cl:c.cl,pcl:p.cl,osl:c.osl,posl:p.osl,mosl:c.osl-p.osl,sla:c.sla,psla:p.sla,msla:dv(c.sla,p.sla),
 html:`<td>${c.n}</td><td>${fp(pct(c.n,p.n))}</td><td>${c.cl}</td><td>${c.osl}</td><td>${fn(c.osl-p.osl,'osl')}</td><td>${f0(c.sla)}</td><td>${dl(dv(c.sla,p.sla))}</td>`}}


const CCAN={'Customer Service':'Pelayanan Pelanggan','Network Quality':'Kualitas Jaringan','Product':'Produk','Promo Program':'Program Promo','Payment/Top Up':'Pembayaran/Isi Ulang','(kosong)':'Tidak diisi'};
const CCOL={'Pelayanan Pelanggan':['#8DB8EA','#CBE0F6'],'Kualitas Jaringan':['#A38BE0','#D3C9F2'],'Produk':['#F2A58A','#F9D5C7'],'Program Promo':['#F0C27B','#F8E2BB'],'Pembayaran/Isi Ulang':['#8FCDB0','#CDEADB'],'Tidak diisi':['#9FB7C6','#D2DEE6']};
const PTH=[['Petugas ramah & sopan','Sikap petugas yang ramah, sopan, sabar dan murah senyum menjadi alasan utama pelanggan memberi nilai tinggi.','"Cs nya sangat baik dan ramah"; "Petugas ramah sudah membantu aktivasi nomor saya yang sudah hangus"','Pertahankan standar sapaan, senyum dan etika layanan; jadikan contoh coaching antar-CSR.'],
['Pelayanan cepat & responsif','Proses dilayani cepat tanpa antre lama, terutama untuk penggantian kartu dan aktivasi ulang nomor.','"Proses ganti kartu cepat ditangani dengan mudah"; "Cepat sekali pelayanannya"','Jaga waktu tunggu dan kecepatan proses di jam sibuk.'],
['Membantu & solutif','Pelanggan merasa terbantu: nomor hangus/hilang aktif kembali, kartu rusak diganti, nomor cantik didapat, kebutuhan selesai tuntas.','"Sangat membantu"; "Makasih sudah bantu aktifkan kembali nomor saya yang hilang"','Pertahankan penyelesaian di kunjungan pertama (first-visit resolution).'],
['Informatif & jelas','Penjelasan produk dan prosedur detail serta mudah dimengerti, termasuk penawaran yang sesuai kebutuhan.','"Penjelasannya jelas dapat dipahami"; "Cs baik menjelaskan dengan sangat jelas"','Pertahankan product knowledge dan komunikasi yang sederhana.'],
['Profesional','Petugas dinilai profesional, berempati dan memberi pengalaman menyenangkan.','"Dilayani dengan baik dan profesional"; "Pelayanannya luar biasa profesional dan menyenangkan"','Pertahankan SOP dan kualitas pelayanan.'],
['Produk, jaringan & harga','Sebagian pelanggan juga puas dengan paket yang terjangkau, kuota banyak dan jaringan stabil.','"Harga lebih terjangkau dan kuota banyak"; "Jaringannya bagus, jarang sekali gangguan"','Pastikan penawaran paket yang relevan terus disampaikan di GraPARI.'],
['Puas secara umum','Pelanggan menyampaikan kepuasan dan terima kasih atas pelayanan GraPARI secara umum.','"Pelayanannya sangat memuaskan"; "Pelayanan bagus, nomor lama bisa aktif lagi"','Pertahankan konsistensi pelayanan.']];
const DTH=[['Kualitas jaringan & sinyal','Sinyal/internet lemah atau lambat, terutama di pedesaan, pegunungan dan di rumah/tempat kerja; ada yang berniat pindah.','"Sinyal internet di pedesaan kurang bagus apalagi di pegunungan"; "Jelek lelet"','Eskalasi keluhan area ke tim Network (data lokasi), beri informasi tindak lanjut ke pelanggan.'],
['Harga & produk','Harga paket dinilai mahal dibanding kompetitor dan bundling kurang menarik; pelanggan lama merasa tidak mendapat benefit.','"Terlalu mahal jika dibandingkan dengan yang lain"; "Produk standar dengan harga cukup mahal dibanding kompetitor"','Teruskan masukan harga/benefit ke pusat; tawarkan paket alternatif dan loyalty benefit untuk pelanggan lama.'],
['Layanan GraPARI','Antrean lama (30+ menit), sikap petugas/satpam kurang ramah, informasi keliru dan prosedur dirasa rumit.','"1 pelanggan lebih dari 30 menit"; "Satpam GraPARI tidak ramah terhadap customer"; "Petugas memberikan informasi yang sangat keliru"','Coaching sikap & etika (termasuk satpam), perkuat product knowledge dan akurasi informasi, kelola antrean saat ramai.'],
['Promo & informasi tidak sesuai','Informasi program di aplikasi/chatbot berbeda dengan di GraPARI (mis. kartu gratis ternyata berbayar; hadiah poin tidak tersedia).','"Program penggantian kartu gratis ternyata di GraPARI harus bayar"','Selaraskan informasi program di aplikasi dan GraPARI, pastikan ketersediaan hadiah/stok sebelum dipromosikan.'],
['Aplikasi, kartu & isi ulang','Kendala registrasi, input nomor di MyTelkomsel, penggantian kartu gagal dan isi ulang via dompet digital gagal.','"Sulit registrasi"; "Gagal saat isi ulang data di Dana"; "Ketika masukan no di MyTelkomsel selalu ada kendala"','Bantu penyelesaian langsung di GraPARI dan laporkan kendala sistem ke tim terkait.']];
function cbars(id,rows,tag){
 EX[id]={rows:rows.map((r,i)=>({no:i+1,name:r.name,n:r.n,sh:r.sh})),cols:[['No','no'],['Kategori (kolom P)','name'],['Jumlah','n'],['% of total','sh']]};addXb(id);
 if(!rows.length){$(id).innerHTML='<p class="note">Tidak ada data.</p>';return}
 const mx=Math.max(1,...rows.map(r=>r.sh));
 $(id).innerHTML=rows.map((r,i)=>{const c=CCOL[r.name]||TBC[i%TBC.length];return`<div class="cr"><div class="cl" style="cursor:default"><span class="cn">${i+1}</span>${r.name}</div><div class="ct"><div class="cb" style="width:${(r.sh/mx*100).toFixed(1)}%;background:linear-gradient(90deg,${c[1]},${c[0]})"></div></div><div class="cv"><b>${f1(r.sh)}%</b> <span class="cj">${fi(r.n)}</span></div></div>`}).join('')}
function renderCat(b1){
 const ids=['cc0','cc1','cc2','cc3'];
 [null,0,2,1].forEach((cl,k)=>{const g=b1.filter(r=>cl==null||cls(r[3])==cl);const m=new Map();g.forEach(r=>{const c=CATS[r[5]],n=CCAN[c]||c;m.set(n,(m.get(n)||0)+1)});
  const rows=[...m].map(([name,n])=>({name,n,sh:n/g.length*100})).sort((a,b)=>b.n-a.n);
  cbars(ids[k],rows);const h=$(ids[k]).previousElementSibling;});
}

function tanal(id,kind,b){
 const b1=b.filter(isCur),b0=b.filter(isPrv),hp=mhp(),pl=hp?pml():'',A=ag(b1),O=ag(b0),per=lbl();
 if(!A.n){return}
 const pp=(x,n)=>n?x/n*100:0,sg=v=>(v>=0?'naik ':'turun ')+Math.abs(v).toFixed(1)+'%',mm=v=>v==null?'':` (${v>=0?'▲ +':'▼ '}${Math.abs(v).toFixed(1)}%)`;
 const gm=(kf,min)=>[...group(b,kf)].map(([k,rs])=>{const a=ag(rs.filter(isCur)),o=ag(rs.filter(isPrv));return{k,...a,po:o.nps,pn:o.n,mom:(hp&&o.n>=min&&a.n>=min)?a.nps-o.nps:null}}).filter(x=>x.n>=min);
 const br=gm(r=>r[0],1),un=gm(r=>r[1],30),un2=gm(r=>r[1],20).filter(x=>x.mom!=null);
 const cs=[...group(b1.filter(r=>r[4]==0&&S[r[2]]&&!/^T0/i.test(r[2])),r=>r[2])].map(([k,rs])=>({k,name:S[k][0],...ag(rs)}));
 const nm=x=>`<b>${x.k}</b>`,L=[];
 const C=ag(b1.filter(r=>r[4]==0)),CO=ag(b0.filter(r=>r[4]==0));
 if(kind=='p'){
  L.push(`tNPS Jabar <b>${f1(A.nps)}</b>${hp?` (${sg(A.nps-O.nps)} dari ${pl}: ${f1(O.nps)})`:''} dari ${fi(A.n)} respon; Promotor <b>${f1(pp(A.p,A.n))}%</b> (${fi(A.p)} respon)${hp?`, ${pl}: ${f1(pp(O.p,O.n))}%`:''}.`);
  if(C.n)L.push(`Respon People: tNPS <b>${f1(C.nps)}</b>${hp&&CO.n?` (${sg(C.nps-CO.nps)} dari ${f1(CO.nps)})`:''}, Detractor hanya ${fi(C.d)} dari ${fi(C.n)} respon.`);
  const bs=[...br].sort((a,b)=>b.nps-a.nps);
  if(bs.length>1){const up=hp?bs.filter(x=>x.mom!=null&&x.mom>0):[];L.push(`Branch tertinggi: ${nm(bs[0])} tNPS ${f1(bs[0].nps)}${mm(bs[0].mom)}`+(up.length?`. Branch yang naik: ${up.map(x=>`${x.k} ${mm(x.mom).trim()}`).join(', ')}.`:'.'))}
  const ut=[...un].sort((a,b)=>b.nps-a.nps).slice(0,3);
  if(ut.length)L.push(`GraPARI dengan tNPS tertinggi (min. 30 respon): ${ut.map(x=>`${nm(x)} ${f1(x.nps)} (${x.n})`).join('; ')}.`);
  const ui=[...un2].filter(x=>x.mom>0).sort((a,b)=>b.mom-a.mom).slice(0,3);
  if(ui.length)L.push(`GraPARI dengan kenaikan tNPS terbesar vs ${pl} (min. 20 respon): ${ui.map(x=>`${nm(x)} ${f1(x.po)} → ${f1(x.nps)} (+${x.mom.toFixed(1)}%)`).join('; ')}.`);
  const p100=cs.filter(x=>x.nps===100&&x.n>=15).sort((a,b)=>b.n-a.n);
  if(p100.length)L.push(`<b>${p100.length}</b> CSR (respon People) meraih tNPS 100 dengan minimal 15 respon, antara lain ${p100.slice(0,4).map(x=>`${x.name} (${x.n})`).join(', ')}.`);
 }else{
  L.push(`Detractor <b>${fi(A.d)}</b> (${f1(pp(A.d,A.n))}% dari ${fi(A.n)} respon)${hp?`, ${pl}: ${fi(O.d)} (${f1(pp(O.d,O.n))}%)`:''}; Passive <b>${fi(A.a)}</b> (${f1(pp(A.a,A.n))}%)${hp?`, ${pl}: ${f1(pp(O.a,O.n))}%`:''}. ${A.a>A.d?'Passive lebih banyak dari Detractor, sehingga ruang perbaikan tNPS terbesar ada di menggeser Passive (skor 7–8) menjadi Promotor.':''}`);
  const bs=[...br].sort((a,b)=>a.nps-b.nps);
  if(bs.length>1){const dn=hp?bs.filter(x=>x.mom!=null&&x.mom<0):[];L.push(`Branch terendah: ${nm(bs[0])} tNPS ${f1(bs[0].nps)}${mm(bs[0].mom)} dengan ${fi(bs[0].d)} Detractor dan ${fi(bs[0].a)} Passive`+(dn.length?`. Branch yang turun: ${dn.map(x=>`${x.k} ${mm(x.mom).trim()}`).join(', ')}.`:'.'))}
  const ul=[...un].sort((a,b)=>a.nps-b.nps).slice(0,3);
  if(ul.length)L.push(`GraPARI dengan tNPS terendah (min. 30 respon): ${ul.map(x=>`${nm(x)} ${f1(x.nps)} (${fi(x.d)} Detractor, ${fi(x.a)} Passive)`).join('; ')}.`);
  const ud=[...un2].filter(x=>x.mom<0).sort((a,b)=>a.mom-b.mom).slice(0,3);
  if(ud.length)L.push(`GraPARI dengan penurunan tNPS terbesar vs ${pl} (min. 20 respon): ${ud.map(x=>`${nm(x)} ${f1(x.po)} → ${f1(x.nps)} (${x.mom.toFixed(1)}%)`).join('; ')}.`);
  const md=[...gm(r=>r[1],1)].filter(x=>x.d>0).sort((a,b)=>b.d-a.d).slice(0,3);
  if(md.length)L.push(`Detractor terbanyak ada di: ${md.map(x=>`${nm(x)} (${fi(x.d)} dari ${fi(x.n)} respon = ${f1(pp(x.d,x.n))}%)`).join('; ')}.`);
  const cd=cs.filter(x=>x.d>0).sort((a,b)=>b.d-a.d||a.nps-b.nps).slice(0,4);
  if(cd.length)L.push(`CSR (respon People) dengan Detractor terbanyak: ${cd.map(x=>`${x.name} (${fi(x.d)} dari ${fi(x.n)} respon, tNPS ${f1(x.nps)})`).join('; ')}. Perlu coaching dan review komentar pelanggan terkait.`);
 }
 const box=`<div class="anl" style="margin:0 0 12px;padding:10px 14px;border-left:4px solid ${kind=='p'?'var(--g)':'var(--r)'};background:var(--soft,rgba(127,127,127,.08));border-radius:8px"><div style="font-weight:700;margin-bottom:4px">Analisa tNPS · ${per}${hp?' vs '+pl:''}</div><ul style="margin:0;padding-left:18px;line-height:1.55">${L.map(x=>`<li>${x}</li>`).join('')}</ul></div>`;
 $(id).insertAdjacentHTML('afterbegin',box);
}
const nq=(g,i,st0)=>{const seen=new Set(),o=[];g.filter(r=>r[7]==i&&r[8]).sort((a,b)=>b[8].length-a[8].length).forEach(r=>{const k=r[8].slice(0,30).toLowerCase();if(!seen.has(k)&&o.length<2){seen.add(k);o.push(r)}});
 return o.length?o.map(r=>`<div class="nrq">"${r[8].replace(/</g,'&lt;')}" <b style="font-style:normal;color:var(--tx)">— ${r[1]}</b></div>`).join(''):`<div class="nrq">${st0}</div>`};
function narr(id,b1,kind){
 const T=kind=='p'?PTH:DTH,cl=kind=='p'?0:kind=='a'?1:2,g=b1.filter(r=>cls(r[3])==cl),n=g.length;
 const c=new Array(T.length).fill(0);let nc=0;g.forEach(r=>{if(r[7]>=0)c[r[7]]++;else nc++});
 const tot=c.reduce((a,b)=>a+b,0),idx=c.map((v,i)=>i).filter(i=>c[i]>0).sort((a,b)=>c[b]-c[a]);
 const nm=kind=='p'?'Promotor':kind=='a'?'Passive':'Detractor';
 const lq=(()=>{const q=g.filter(r=>r[8]&&r[7]==idx[0]).sort((a,b)=>b[9]-a[9]||b[8].length-a[8].length)[0];return q?` Contoh komentar terbaru: <i>"${q[8].replace(/</g,'&lt;')}"</i> — ${q[1]}.`:''})();
 let sum;
 if(!n)sum='Tidak ada respon '+nm+' pada filter ini.';
 else if(kind=='p')sum=`Dari <b>${fi(n)}</b> respon Promotor, <b>${fi(tot)}</b> (${f1(tot/n*100)}%) menuliskan komentar yang bermakna; ${fi(nc)} tanpa komentar atau hanya label. Tema yang paling banyak disebut: <b>${idx.slice(0,3).map(i=>T[i][0]).join(', ')||'–'}</b>. ${idx.length?T[idx[0]][1]:''}${lq}`;
 else if(kind=='a')sum=`Dari <b>${fi(n)}</b> respon Passive (skor 7–8), <b>${fi(tot)}</b> dikelompokkan ke tema berikut (komentar bebas atau, bila kosong, kategori kolom P). Tema yang paling banyak: <b>${idx.slice(0,3).map(i=>T[i][0]).join(', ')||'–'}</b>; inilah hal yang menahan pelanggan memberi nilai 9–10.${lq}`;
 else sum=`Dari <b>${fi(n)}</b> respon Detractor, <b>${fi(c.reduce((a,b)=>a+b,0))}</b> dikelompokkan ke tema berikut (komentar bebas atau, bila kosong, kategori kolom P). Tema yang paling banyak: <b>${idx.slice(0,3).map(i=>T[i][0]).join(', ')||'–'}</b>.${lq}`;
 const rows=idx.map(i=>`<tr><td><b>${T[i][0]}</b></td><td class="c">${fi(c[i])}</td><td class="c">${f1(c[i]/(kind=='p'?tot:n)*100)}%</td><td>${T[i][1]}${nq(g,i,T[i][2])}</td><td>${T[i][3]}</td></tr>`).join('');
 const tt=kind=='p'?['Yang sudah baik','Pertahankan']:['Temuan','Yang perlu diperbaiki'];
 const cn=kind=='p'?'% dari promotor berkomentar':kind=='a'?'% dari passive':'% dari detractor';
 $(id).innerHTML=`<p style="margin:0 0 10px;line-height:1.55">${sum}</p>`+(idx.length?`<div class="tw" style="max-height:none"><table class="nr ${kind=='p'?'gd':'rd'}"><thead><tr><th style="text-align:left">Tema</th><th>Jumlah</th><th>${cn}</th><th style="text-align:left">${tt[0]} &amp; contoh suara pelanggan</th><th style="text-align:left">${tt[1]}</th></tr></thead><tbody>${rows}</tbody></table></div>`:'')+`<p class="note">Sumber: komentar bebas pelanggan (kolom S, q6) pada respon ${nm}; tema dikelompokkan otomatis berdasarkan kata kunci dan mengikuti filter bulan, branch dan unit (semua respon, tidak dibatasi pilihan Respon Kategori).</p>`;
 EX[id]={rows:idx.map(i=>({t:T[i][0],n:c[i],sh:c[i]/(kind=='p'?tot:n)*100,i:T[i][1],a:T[i][3]})),cols:[['Tema','t'],['Jumlah','n'],[cn,'sh'],[tt[0],'i'],[tt[1],'a']]};
}
const TBC=[['#8DB8EA','#CBE0F6'],['#A38BE0','#D3C9F2'],['#F2A58A','#F9D5C7'],['#B5A5EE','#DDD7F8'],['#9FB7C6','#D2DEE6'],['#7FB6D9','#C5DFEE'],['#D7A3D2','#EFD6EC'],['#8FCDB0','#CDEADB'],['#F0C27B','#F8E2BB'],['#6A55C8','#B9AEE8']];
function rankList(id,items,lg,ex,note){
 EX[id]={rows:items.map((r,i)=>({no:i+1,...r.x})),cols:ex};addXb(id);
 if(!items.length){$(id).innerHTML='<p class="note">Tidak ada data.</p>';return}
 const mx=Math.max(1,...items.map(r=>r.a+r.b)),C1='#6A55C8',C2='#D9D3FC';
 $(id).innerHTML=(note?`<div class="rkn">${note}</div>`:'')+items.map((r,i)=>`<div class="rk"><span class="rn${i<3?' t':''}">${i+1}</span><div class="rt"><b>${r.name}</b><small>${r.sub||''}</small></div><div class="rb" title="${lg[0]}: ${r.a} · ${lg[1]}: ${r.b}"><span style="width:${(r.a/mx*100).toFixed(1)}%;background:${C1}"></span><span style="width:${(r.b/mx*100).toFixed(1)}%;background:${C2}"></span></div><div class="rv">${r.lbl}</div></div>`).join('')+`<div class="rkl"><span><i style="background:${C1}"></i>${lg[0]}</span><span><i style="background:${C2}"></i>${lg[1]}</span></div>`}
function fRank(cur){
 const cs=s=>{const k=s.indexOf(' - ');return k>0?[s.slice(k+3),s.slice(0,k)]:[s,'']};
 const tot=cur.length,g1=[...group(cur,r=>F.l3[r[7]])].sort((x,y)=>y[1].length-x[1].length).slice(0,10);
 rankList('ft5',g1.map(([k,x])=>{const o=x.filter(r=>r[4]==1).length,[n,c]=cs(k),sh=tot?x.length/tot*100:0;return{name:n,sub:`${c} · ${f1(sh)}% dari total tiket`,a:o,b:x.length-o,lbl:`<b>${fi(x.length)}</b> tiket`,x:{name:k,n:x.length,sh,osl:o}}}),['Out SLA','In SLA'],[['No','no'],['Tiket','name'],['Jumlah','n'],['% of total','sh'],['OSL','osl']]);
 const os=cur.filter(r=>r[4]==1),g2=[...group(os,r=>F.l3[r[7]])].sort((x,y)=>y[1].length-x[1].length).slice(0,10);
 rankList('ft6',g2.map(([k,x])=>{const o=x.filter(r=>r[3]==0).length,[n,c]=cs(k),sh=os.length?x.length/os.length*100:0;return{name:n,sub:`${c} · ${f1(sh)}% dari total OSL`,a:o,b:x.length-o,lbl:`<b>${fi(x.length)}</b> OSL`,x:{name:k,n:x.length,sh,open:o}}}),['Open (In Progress)','Sudah Close'],[['No','no'],['Tiket OSL','name'],['Jumlah','n'],['% of total OSL','sh'],['Masih open','open']]);
 const op=cur.filter(r=>r[3]==0),oo=op.filter(r=>r[4]==1).length,g3=[...group(op,r=>F.un[r[1]])].map(([k,x])=>[k,x,x.filter(r=>r[4]==1).length]).sort((x,y)=>y[2]-x[2]||y[1].length-x[1].length).slice(0,10);
 const s10=g3.reduce((a,x)=>a+x[2],0);
 rankList('ft8',g3.map(([k,x,o])=>({name:k.replace('GraPARI ',''),sub:F.br[x[0][0]],a:o,b:x.length-o,lbl:`<b>${fi(o)}</b> / ${fi(x.length)} open`,x:{name:k,br:F.br[x[0][0]],osl:o,n:x.length}})),['Open Out SLA','Open In SLA'],[['No','no'],['GraPARI','name'],['Branch','br'],['Open OSL','osl'],['Total open','n']],oo?`Top 10 menyumbang ±${Math.round(s10/oo*100)}% dari ${fi(oo)} tiket open Out SLA`:'')}
function tbars(id,rows,lab,osl){
 EX[id]={rows:rows.map((r,i)=>({no:i+1,name:r.name,n:r.n,sh:r.sh})),cols:[['No','no'],[lab,'name'],['Jumlah','n'],['% of total','sh']]};addXb(id);
 if(!rows.length){$(id).innerHTML='<p class="note">Tidak ada data.</p>';return}
 const mx=Math.max(1,...rows.map(r=>r.sh));
 $(id).innerHTML=rows.map((r,i)=>{const c=osl?TBC[4-(i%2)*0+0]:TBC[i%TBC.length];const cc=osl?['#EC6B6B','#F7C0C0']:c;
  return`<div class="cr"><div class="cl" style="cursor:default"><span class="cn">${i+1}</span>${r.name}</div><div class="ct"><div class="cb" style="width:${(r.sh/mx*100).toFixed(1)}%;background:linear-gradient(90deg,${cc[1]},${cc[0]})"></div></div><div class="cv"><b>${f1(r.sh)}%</b> <span class="cj">${fi(r.n)}</span></div></div>`}).join('')}
function tsvg(rows,val,mom,fv,col,line,pid,sm=st.tm){
 const W=460,H=260,pl=46,pr=16,pt=38,pb=62,n=rows.length,sw=(W-pl-pr)/n,vals=rows.map(val);
 let lo,hi;const mxv=Math.max(...vals),mnv=Math.min(...vals);
 if(!line){lo=0;const raw=(mxv*1.1||1)/4,mg=Math.pow(10,Math.floor(Math.log10(raw))),nz=[1,2,2.5,5,10].find(x=>x*mg>=raw)*mg;hi=nz*4}else{const sp=Math.max(mxv-mnv,0.3);lo=mnv-sp*1.2;hi=Math.min(100,mxv+sp*0.4);if(hi<=lo)hi=lo+0.5}
 const Y=v=>pt+(H-pt-pb)*(1-(v-lo)/(hi-lo)),X=i=>pl+sw*(i+.5);
 let g='';for(let k=0;k<=4;k++){const v=lo+(hi-lo)*k/4,y=Y(v);g+=`<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" style="stroke:var(--bd)"/><text x="${pl-6}" y="${y+4}" text-anchor="end" font-size="11" style="fill:var(--mu)">${fv(v,1)}</text>`}
 const sel=i=>sm=='all'||sm==i;let body='';
 if(line){const pts=vals.map((v,i)=>X(i)+','+Y(v)).join(' ');body+=`<polygon points="${X(0)},${H-pb} ${pts} ${X(n-1)},${H-pb}" fill="url(#${pid})" opacity=".55"/><polyline points="${pts}" fill="none" stroke="${col[0]}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`}
 vals.forEach((v,i)=>{const x=X(i),y=Y(v),op=sel(i)?1:.55;
  if(!line){const bw=Math.min(52,sw*.62);body+=`<rect x="${x-bw/2}" y="${y}" width="${bw}" height="${Math.max(2,H-pb-y)}" rx="9" fill="url(#${pid})" opacity="${op}"/>`}
  else body+=`<circle cx="${x}" cy="${y}" r="6" style="fill:var(--card)" stroke="${col[0]}" stroke-width="3" opacity="${op}"/>`;
  const m=mom(i);
  body+=`<text x="${x}" y="${y-11}" text-anchor="middle" font-size="13" font-weight="700" style="fill:var(--tx)">${fv(v)}</text><text x="${x}" y="${H-pb+20}" text-anchor="middle" font-size="12.5" font-weight="${sel(i)&&sm!='all'?700:400}" style="fill:var(--tx)">${rows[i].name}</text><text x="${x}" y="${H-pb+38}" text-anchor="middle" font-size="12" style="fill:var(--mu)">${m}</text>`});
 return`<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:560px;display:block;margin:0 auto"><defs><linearGradient id="${pid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col[0]}"/><stop offset="1" stop-color="${col[1]}"/></linearGradient></defs>${g}${body}</svg>`}
const mt=(v,d)=>v==null?'MoM –':Math.abs(v)<0.05?'MoM 0.0'+d:`MoM ${v>=0?'▲ +':'▼ '}${v.toFixed(1)}${d}`;
function renderM(){
 const b=tbase();
 let rows=T.m.map((m,i)=>{const a=tg(b.filter(r=>r[2]==i)),p=i>0?tg(b.filter(r=>r[2]==i-1&&r[9]<=TCUT[i])):null;
  const mn=p?pct(a.n,p.n):null,mcl=p?pct(a.cl,p.cl):null,mpc=p?dv(a.pc,p.pc):null,mosl=p?a.osl-p.osl:null,msla=p?dv(a.sla,p.sla):null;
  const lb=i==2?m+' (1–31)':i==3?m+' (1–4)':m;return{key:m,name:lb,ord:i,n:a.n,mn,cl:a.cl,mcl,pc:a.pc,mpc,osl:a.osl,mosl,sla:a.sla,msla,
  html:`<td>${lb}</td><td>${a.n}</td><td>${fp(mn)}</td><td>${a.cl}</td><td>${fp(mcl)}</td><td>${f0(a.pc)}</td><td>${dl(mpc)}</td><td>${a.osl}</td><td>${fn(mosl,'osl')}</td><td>${f0(a.sla)}</td><td>${dl(msla)}</td>`}});
 table('tmx1',rows,[['Bulan','name'],['Tiket','n'],['MoM Tiket','mn'],['Closing','cl'],['MoM Closing','mcl'],['% Closing','pc'],['MoM % Closing','mpc'],['OSL','osl'],['MoM OSL','mosl'],['% in SLA','sla'],['MoM % in SLA','msla']]);
 $('tmx1a').innerHTML=tsvg(rows,r=>r.n,i=>mt(rows[i].mn,'%'),(v,a)=>a?Math.round(v):fi(Math.round(v)),['#8DB8EA','#CBE0F6'],false,'gtA');
 $('tmx1b').innerHTML=tsvg(rows,r=>r.pc,i=>mt(rows[i].mpc,''),(v,a)=>v.toFixed(1)+'%',['#A38BE0','#D3C9F2'],true,'gtB');
 const ok=st.tm!='all'&&st.tm>0;
 $('tmxn').textContent=ok?`MoM per Jabar, unit_name dan top tiket: ${T.m[st.tm]} dibanding ${tpl(st.tm-1)} (periode tanggal yang sama; mengikuti pilihan Bulan tiket).`:'MoM per Jabar, unit_name dan top tiket tersedia untuk bulan Agu, Sep, Okt dan Nov. Pilih salah satunya di Bulan tiket.';
 if(!ok){['tmx2','tmx3','tmx4'].forEach(i=>{$(i).innerHTML='';delete EX[i]});return}
 const sc=r=>r[2]==st.tm||r[2]==st.tm-1;
 const ub=T.rows.filter(r=>sc(r)&&(st.u=='ALL'||T.un[r[1]]==st.u));
 rows=[...group(ub,r=>T.br[r[0]])].map(([k,rs])=>{const m=mrow(rs);return{key:k,name:k,...m,html:`<td>${k}</td>`+m.html}});
 table('tmx2',rows,[['Jabar (branch)','name'],...MC],k=>{st.b=st.b==k?'ALL':k;sync();render()},st.b);
 const bb=T.rows.filter(r=>sc(r)&&(st.b=='ALL'||T.br[r[0]]==st.b));
 rows=[...group(bb,r=>T.un[r[1]])].map(([k,rs])=>{const m=mrow(rs),br=T.br[rs[0][0]];return{key:k,name:k,br,...m,html:`<td>${k}</td><td style="text-align:left">${br}</td>`+m.html}});
 table('tmx3',rows,[['unit_name','name'],['Branch','br'],...MC],k=>{st.u=st.u==k?'ALL':k;sync();render()},st.u);
 const L=st.tl,tb=T.rows.filter(r=>sc(r)&&(st.b=='ALL'||T.br[r[0]]==st.b)&&(st.u=='ALL'||T.un[r[1]]==st.u));
 rows=[...group(tb,r=>T.l[L-5][r[L]])].map(([k,rs])=>{const n=rs.filter(r=>r[2]==st.tm).length,pn=rs.length-n;return{key:k,name:k,n,pn,mn:pct(n,pn)}}).filter(r=>r.n>0).sort((x,y)=>y.n-x.n).slice(0,50);
 EX.tmx4={rows:rows.map((r,i)=>({no:i+1,name:r.name,n:r.n,mn:r.mn})),cols:[['No','no'],['Tiket','name'],['Jumlah Tiket','n'],['MoM Tiket %','mn']]};addXb('tmx4');
 const mx4=Math.max(1,...rows.map(r=>r.n));
 $('tmx4').innerHTML=rows.length?rows.map((r,i)=>{const c=TBC[i%TBC.length];return`<div class="cr"><div class="cl" style="cursor:default"><span class="cn">${i+1}</span>${r.name}</div><div class="ct"><div class="cb" style="width:${(r.n/mx4*100).toFixed(1)}%;background:linear-gradient(90deg,${c[1]},${c[0]})"></div></div><div class="cv"><b>${fi(r.n)}</b> ${fp(r.mn)}</div></div>`}).join(''):'<p class="note">Tidak ada data.</p>';
}
async function exportTiket(){
 if(typeof XLSX=='undefined'){alert('Library Excel belum termuat. Pastikan terhubung ke internet lalu muat ulang halaman.');return}
 const rd=v=>v==null?'':typeof v=='number'?Math.round(v*100)/100:v;
 const wb=XLSX.utils.book_new(),add=(n,aoa)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(aoa),n);
 const b=tbase(),cur=b.filter(isTC),prv=b.filter(isTP),hp=st.tm!='all'&&st.tm>0,per=st.tm=='all'?T.m[0]+'–'+T.m[T.m.length-1]:T.m[st.tm];
 const k=(n,rs)=>{const a=tg(rs);return[n,a.n,a.cl,rd(a.pc),a.isl,a.osl,rd(a.sla)]};
 const sum=[['Laporan Tiket Mobile Jabar'],['Periode',per],['Branch Jabar',st.b=='ALL'?'Semua':st.b],['unit_name',st.u=='ALL'?'Semua':st.u],['Level top tiket',['CASE_TYPE_1','CASE_TYPE_2','CASE_TYPE_3'][st.tl-5]],['% in SLA','ISL / (ISL + OSL) dari tiket closed'],[],['Metrik','Tiket','Closing','% Closing','ISL','OSL','% in SLA'],k('Tiket Jabar - '+per,cur)];
 if(hp)sum.push(k('Tiket Jabar - '+tpl(st.tm-1),prv),['MoM % in SLA','','','','','',rd(dv(tg(cur).sla,tg(prv).sla))]);
 add('Ringkasan',sum);
 [['tt1','Tiket per Jabar'],['tt2','Tiket per unit_name'],['tt3','Top tiket'],['tt4','Top tiket OSL'],['tmx1','MoM tren bulanan'],['tmx3','MoM per unit_name'],['tmx4','MoM top tiket']].forEach(([id,n])=>{const e=EX[id];if(e)add(n,[e.cols.map(c=>c[0]),...e.rows.map(r=>e.cols.map(c=>rd(r[c[1]])))])});
 add('Data tiket',[['Bulan','Jabar (branch)','unit_name','Status','SLA','CASE_TYPE_1','CASE_TYPE_2','CASE_TYPE_3'],...b.filter(r=>isTC(r)||isTP(r)).map(r=>[T.m[r[2]],T.br[r[0]],T.un[r[1]],r[3]?'Closed':'Open',['ISL','OSL','OPEN'][r[4]],T.l[0][r[5]],T.l[1][r[6]],T.l[2][r[7]]])]);
 const out=XLSX.write(wb,{bookType:'xlsx',type:'array'});
 await saveFile('Tiket_Jabar_'+per+'.xlsx',new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
}
/* data F dimuat dari data/F.json oleh loader.js */
st.ff=2;Object.assign(st.sort,{ft2:['n',-1],ft3:['n',-1],ft4:['n',-1]});
const FC=r=>st.ff=='all'||r[2]==st.ff,FCUT=F.m.map((m,i)=>{const d=Math.max(0,...F.rows.filter(r=>r[2]==i).map(r=>r[9]));return d<ML[i]?d:99}),FP=r=>st.ff!='all'&&st.ff>0&&r[2]==st.ff-1&&r[9]<=FCUT[st.ff],fpl=k=>{const c=FCUT[k+1];return c<ML[k]?F.m[k]+' (1–'+c+')':F.m[k]},fhp=()=>st.ff!='all'&&st.ff>0;
const flab=i=>F.m[i]+(i==2?' (1–31)':i==3?' (1–'+FCUT[3]+')':'');
function fg(rs){const n=rs.length;let cl=0,o=0;for(const r of rs){if(r[3])cl++;if(r[4])o++}return{n,cl,osl:o,pc:n?cl/n*100:null,sla:n?(n-o)/n*100:null}}
function fbranch(){
 const rs=F.rows.filter(r=>st.u=='ALL'||F.un[r[1]]==st.u);
 const data=F.br.map((b,i)=>{const c=F.m.map((m,k)=>rs.filter(r=>r[0]==i&&r[2]==k).length),L=F.m.length-1,pc=rs.filter(r=>r[0]==i&&r[2]==L-1&&r[9]<=FCUT[L]).length;return{name:b,c,mom:c.length>1?pct(c[L],pc):null}}).filter(d=>st.u=='ALL'||d.c.some(v=>v>0));
 EX.ftb={rows:data.map(d=>({name:d.name,a:d.c[0],b:d.c[1],c:d.c[2],d:d.c[3],mom:d.mom})),cols:[['Branch','name'],...F.m.map((m,k)=>[flab(k),'abcd'[k]]),['MoM Tiket % ('+flab(F.m.length-1)+' vs '+fpl(F.m.length-2)+')','mom']]};addXb('ftb');
 const W=560,H=290,pl=46,pr=12,pt=44,pb=66,n=data.length,gw=(W-pl-pr)/n,mxv=Math.max(1,...data.flatMap(d=>d.c));
 const raw=(mxv*1.1)/4,mg=Math.pow(10,Math.floor(Math.log10(raw))),hi=[1,2,2.5,5,10].find(x=>x*mg>=raw)*mg*4,Y=v=>pt+(H-pt-pb)*(1-v/hi);
 const cols=[['#9FD3B8','#D2EDE0'],['#8DB8EA','#CBE0F6'],['#A38BE0','#D3C9F2'],['#E8A27C','#F6D3BF']];
 let g='';for(let k=0;k<=4;k++){const v=hi*k/4,y=Y(v);g+=`<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" style="stroke:var(--bd)"/><text x="${pl-6}" y="${y+4}" text-anchor="end" font-size="11" style="fill:var(--mu)">${Math.round(v)}</text>`}
 let defs='<defs>'+cols.map((c,k)=>`<linearGradient id="fbg${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>`).join('')+'</defs>';
 let body=F.m.map((m,k)=>`<rect x="${pl+k*125}" y="10" width="14" height="14" rx="4" fill="url(#fbg${k})"/><text x="${pl+k*125+20}" y="22" font-size="12.5" style="fill:var(--tx)">${flab(k)}</text>`).join('');
 const bw=Math.min(30,gw*.2),gap=4;
 data.forEach((d,i)=>{const cx=pl+gw*(i+.5),tot=d.c.length*bw+(d.c.length-1)*gap;
  d.c.forEach((v,k)=>{const x=cx-tot/2+k*(bw+gap),y=Y(v);body+=`<rect x="${x}" y="${y}" width="${bw}" height="${Math.max(2,H-pb-y)}" rx="8" fill="url(#fbg${k})"/><text x="${x+bw/2}" y="${y-6}" text-anchor="middle" font-size="12" font-weight="700" style="fill:var(--tx)">${fi(v)}</text>`});
  body+=`<text x="${cx}" y="${H-pb+20}" text-anchor="middle" font-size="12.5" font-weight="700" style="fill:var(--tx)">${d.name}</text><text x="${cx}" y="${H-pb+38}" text-anchor="middle" font-size="12" style="fill:var(--mu)">${mt(d.mom,'%')}</text>`});
 $('ftb').innerHTML=(st.u!='ALL'?`<div class="note" style="margin:0 0 6px;padding:6px 10px;border-radius:8px;background:#FDF0E3;color:#7A4A12">Filter GraPARI aktif: <b>${st.u}</b> – grafik hanya menampilkan tiket GraPARI ini. <a href="#" onclick="st.u='ALL';sync();render();return false" style="color:#B5541C;font-weight:700">Tampilkan semua GraPARI</a></div>`:'')+`<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:720px;display:block;margin:0 auto">${defs}${g}${body}</svg>`}
function ftab(id,rs,onlyKey){
 const g=[...group(rs,r=>F.un[r[1]])].map(([k,x])=>{const a=fg(x),br=F.br[x[0][0]],op=a.n-a.cl,os=x.filter(r=>r[3]==0&&r[4]==1),t2=[...group(os,r=>F.l3[r[7]])].sort((p,q)=>q[1].length-p[1].length).slice(0,2).map(([c,v])=>`${c} (${v.length})`);return{key:k,name:k,br,n:a.n,op,pc:a.pc,osl:os.length,sla:a.sla,top2:t2.join('; '),html:`<td>${k}</td><td style="text-align:left">${br}</td><td>${a.n}</td><td><b style="color:${op?'var(--r)':'inherit'}">${op}</b></td><td>${f0(a.pc)}</td><td><b style="color:${os.length?'var(--r)':'inherit'}">${os.length}</b></td><td>${f0(a.sla)}</td><td style="white-space:normal;text-align:left;min-width:240px;font-size:12px">${t2.join('<br>')||'–'}</td>`}});
 table(id,g,[['GraPARI','name'],['Branch','br'],['Jumlah Tiket','n'],['Open','op'],['% Closing','pc'],['Open OSL','osl'],['% in SLA','sla'],['Top Tiket Open OSL','top2']],k=>{st.u=st.u==k?'ALL':k;sync();render()},st.u)}
function lgtab(id,rs){
 const g=[...group(rs,r=>F.un[r[1]])].map(([k,x])=>{const a=fg(x),br=F.br[x[0][0]],lp=x.filter(r=>r[11]&1).length,ga=x.filter(r=>r[11]&2).length;return{key:k,name:k,br,lp,ga,n:a.n,pc:a.pc,sla:a.sla,html:`<td>${k}</td><td style="text-align:left">${br}</td><td><b>${lp}</b></td><td><b>${ga}</b></td><td>${a.n}</td><td>${f0(a.pc)}</td><td>${f0(a.sla)}</td>`}});
 st.sort[id]=st.sort[id]||['n',-1];
 table(id,g,[['Unit Creator (GraPARI)','name'],['Branch','br'],['LAPUL','lp'],['GAUL','ga'],['Total LAPUL/GAUL','n'],['% Closing','pc'],['% in SLA','sla']],k=>{st.u=st.u==k?'ALL':k;sync();render()},st.u);
 if(!g.length)$(id).innerHTML='<p class="note">Tidak ada tiket LAPUL/GAUL pada periode dan filter ini.</p>'}
function renderF(){
 const fb=F.rows.filter(r=>(st.b=='ALL'||F.br[r[0]]==st.b)&&(st.u=='ALL'||F.un[r[1]]==st.u)),cur=fb.filter(FC),prv=fb.filter(FP),a=fg(cur),o=fg(prv),hp=fhp(),pm=hp?fpl(st.ff-1):'';
 const per=st.ff=='all'?F.m[0]+'–'+F.m[F.m.length-1]:F.m[st.ff];tdaily('fdl',fb,st.ff,['Agu','Sep','Okt','Nov']);
 const KC=['var(--k1)','var(--k2)','var(--k3)','var(--k4)','#7FB6D9','#D7A3D2','#E8912D','#C0392B'];let kn=0;
 const kc=(t,v,s)=>{const c=KC[kn++];return`<div class="card kpi" style="border-left-color:${c}"><div class="t">${t} · ${per}</div><div class="v">${v}</div><div class="note" style="--kc:${c}">${s}</div></div>`};
 const ar=(v,t)=>`<b style="color:var(--kc);white-space:nowrap">${v>=0?'▲':'▼'} ${t}</b>`;
 const pcx=(x,y)=>hp&&y?ar(x-y,(x>=y?'+':'')+((x-y)/y*100).toFixed(1)+'%'):'';
 const pdx=(x,y)=>hp&&x!=null&&y!=null?ar(x-y,(x>=y?'+':'')+(x-y).toFixed(1)):'';
 const ia=fg(cur.filter(r=>r[5]==1)),io=fg(prv.filter(r=>r[5]==1)),ga=fg(cur.filter(r=>r[6]==1)),go=fg(prv.filter(r=>r[6]==1)),nk=cur.filter(r=>r[8]==1).length,kp=prv.filter(r=>r[8]==1).length,NA=`Data Insera/GAMAS tidak tersedia di file terbaru untuk periode ini`;
 $('fkpi').style.gridTemplateColumns='repeat(auto-fit,minmax(170px,1fr))';
 $('fkpi').innerHTML=kc('🎫 Total tiket',fi(a.n),hp?`${pm}: ${fi(o.n)} · MoM ${pcx(a.n,o.n)}`:'Semua bulan digabung')
  +kc('✅ Closing',`${fi(a.cl)} <span style="font-size:15px">${f0(a.pc)}</span>`,`Open: ${fi(a.n-a.cl)}`+(hp?` · ${pm}: ${f0(o.pc)} · MoM ${pdx(a.pc,o.pc)}`:''))
  +kc('⏱️ % in SLA',f0(a.sla),`In SLA ${fi(a.n-a.osl)} · OSL ${fi(a.osl)}`+(hp?` · ${pm}: ${f0(o.sla)} · MoM ${pdx(a.sla,o.sla)}`:''))
  +kc('🚨 Tiket OSL',fi(a.osl),`${a.n?(a.osl/a.n*100).toFixed(1):0}% dari total tiket`+(hp?` · ${pm}: ${fi(o.osl)} · MoM ${pcx(a.osl,o.osl)}`:''))
   +(()=>{const oc=cur.filter(r=>r[3]==0),oo=oc.filter(r=>r[4]==1).length,po=prv.filter(r=>r[3]==0&&r[4]==1).length;return kc('⏰ Tiket Open OSL',`<span style="color:var(--r)">${fi(oo)}</span>`,`Status In Progress & OSL · ${oc.length?(oo/oc.length*100).toFixed(1):0}% dari ${fi(oc.length)} tiket open`+(hp?` · ${pm}: ${fi(po)}`:''))})()
  +(nk?kc('🛰️ Tiket Insera',fi(ia.n),`${(ia.n/nk*100).toFixed(1)}% dari ${nk<a.n?fi(nk)+' tiket ber-data':'total tiket'}`+(hp&&kp?` · ${pm}: ${fi(io.n)} · MoM ${pcx(ia.n,io.n)}`:'')):'')
  +kc('🌐 Tiket GAMAS',fi(ga.n),`${a.n?(ga.n/a.n*100).toFixed(1):0}% dari total tiket · hashtag #GAMAS: ${fi(cur.filter(r=>r[10]==1).length)}`+(hp?` · ${pm}: ${fi(go.n)} · MoM ${pcx(ga.n,go.n)}`:''))
  +(()=>{const one=(bit,t,d)=>{const c=cur.filter(r=>r[11]&bit).length,p=prv.filter(r=>r[11]&bit).length;return kc(t,fi(c),`${d} · ${a.n?(c/a.n*100).toFixed(1):0}% dari total tiket`+(hp?` · ${pm}: ${fi(p)} · MoM ${pcx(c,p)}`:''))};return one(1,'🔁 Tiket LAPUL','Lapor ulang')+one(2,'⚡ Tiket GAUL','Gangguan ulang')})();
 $('fi3').style.display=nk?'':'none';
 fbranch();
 const bb=F.rows.filter(r=>FC(r)&&(st.b=='ALL'||F.br[r[0]]==st.b));
 ftab('ft2',bb);ftab('ft3',bb.filter(r=>r[5]==1));ftab('ft4',bb.filter(r=>r[6]==1));lgtab('ft7',bb.filter(r=>r[11]>0));
 const mk=(rs,tot)=>[...group(rs,r=>F.l3[r[7]])].map(([k,x])=>({name:k,n:x.length,sh:tot?x.length/tot*100:0})).sort((x,y)=>y.n-x.n).slice(0,10);
 fRank(cur)}
$('ff').innerHTML=F.m.map((m,i)=>`<option value="${i}">${['Agustus','September','Oktober','November (1–'+FCUT[3]+' Nov, parsial)'][i]||m}</option>`).join('')+'<option value="all">All Month</option>';$('ff').value='2';
$('ff').onchange=e=>{st.ff=e.target.value=='all'?'all':+e.target.value;renderF()};
async function exportFixed(){
 if(noXl())return;
 const rd=v=>v==null?'':typeof v=='number'?Math.round(v*100)/100:v;
 const wb=XLSX.utils.book_new(),add=(n,aoa)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(aoa),n);
 const fb=F.rows.filter(r=>(st.b=='ALL'||F.br[r[0]]==st.b)&&(st.u=='ALL'||F.un[r[1]]==st.u)),cur=fb.filter(FC),per=st.ff=='all'?F.m[0]+'–'+F.m[F.m.length-1]:F.m[st.ff],a=fg(cur);
 add('Ringkasan',[['Laporan Tiket Fixed Jabar'],['Periode',per],...finfo().slice(1),['Definisi','Closing = status CLOSE; % in SLA = tiket In SLA / total tiket; OSL = Out SLA'],[],['Metrik','Tiket','Closing','% Closing','OSL','% in SLA'],['Tiket Fixed Jabar - '+per,a.n,a.cl,rd(a.pc),a.osl,rd(a.sla)]]);
 [['ftb','Tiket by Branch'],['ft2','Tiket by GraPARI'],['ft3','GraPARI Tiket Insera'],['ft4','GraPARI Tiket GAMAS'],['ft7','GraPARI LAPUL GAUL'],['ft8','Top 10 GraPARI Open OSL'],['ft5','Top 10 Tiket'],['ft6','Top 10 OSL']].forEach(([id,n])=>{const e=EX[id];if(e)add(n,[e.cols.map(c=>c[0]),...e.rows.map(r=>e.cols.map(c=>rd(r[c[1]])))])});
 add('Data tiket',[['Bulan','Branch','GraPARI','case_type_3','Closing','SLA','Insera','GAMAS'],...cur.map(r=>[F.m[r[2]],F.br[r[0]],F.un[r[1]],F.l3[r[7]],r[3]?'Closed':'Open',r[4]?'OSL':'ISL',r[5]?'Ya':'',r[6]?'Ya':''])]);
 await saveFile('Tiket_Fixed_Jabar_'+per+'.xlsx',new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
}

/* data K dimuat dari data/K.json oleh loader.js */
st.km=1;
const KGC=['#5B47C0','#3F86D4','#8A6FDB','#E0654F','#4DA58C','#C7557F'];
const kpct=v=>v==null||v===''?'–':(v*100).toFixed(2)+'%';
function kcell(c,v,tv){
 if(v==null||v==='')return'<td>–</td>';
 const t=c[2];
 if(typeof v=='string'&&'hTAtotp'.includes(t))return`<td style="color:var(--mu)">${v}</td>`;
 if(t=='s')return`<td style="text-align:left">${v}</td>`;
 if(t=='i')return`<td>${fi(v)}</td>`;
 if(t=='cat')return`<td><span class="pill ${v=='>105%'?'pg':v=='<90%'?'pr':'py'}">${v}</span></td>`;
 if(t=='tot')return`<td><b>${kpct(v)}</b></td>`;
 if(t=='h'){const cl=tv!=null&&tv!==''&&typeof v=='number'?(v>=tv?'kok':'kno'):'';return`<td class="${cl}"><b>${kpct(v)}</b></td>`}
 return`<td>${kpct(v)}</td>`}
function ktable(id,md){
 const blk=K.find(b=>b.md==md&&b.mo==st.km),rows=blk.rows.filter(r=>(st.b=='ALL'||UBR.get(r[0])==st.b)&&(st.u=='ALL'||r[0]==st.u));
 const cols=blk.cols;
 let g1='',g2='',i=0,gi=0;
 while(i<cols.length){const g=cols[i][0];let j=i;while(j<cols.length&&cols[j][0]==g&&(g!=''||j==i))j++;
  const c=KGC[gi%KGC.length];
  if(g==''){for(let k=i;k<j;k++){g1+=`<th rowspan="2" class="g1${k==0?' s1':''}" style="--gc:#2B2150;--gt:#fff">${cols[k][1]}</th>`}}
  else{g1+=`<th colspan="${j-i}" class="g1" style="--gc:${c};--gt:#fff">${g}</th>`;for(let k=i;k<j;k++)g2+=`<th class="g2" style="--gc:${c}22;--gt:var(--tx)">${cols[k][1]}</th>`;gi++}
  i=j}
 const body=rows.map(r=>'<tr>'+cols.map((c,k)=>{const v=r[k+1],tv=c[2]=='h'?r[k+2]:null,h=kcell(c,v,tv);return k==0?h.replace('<td','<td class="s1"'):h}).join('')+'</tr>').join('');
 $(id).innerHTML=rows.length?`<table><thead><tr>${g1}</tr><tr>${g2}</tr></thead><tbody>${body}</tbody></table>`:'<p class="note">Tidak ada data untuk filter ini.</p>';
 EX[id]={rows:rows.map(r=>{const o={};cols.forEach((c,k)=>o['c'+k]=r[k+1]);return o}),cols:cols.map((c,k)=>[(c[0]?c[0]+' - ':'')+c[1],'c'+k])};addXb(id)}
function renderK(){ktable('kt1','MOMO');ktable('kt2','TOMO')}
$('km').innerHTML=['Juli','Agustus'].map((m,i)=>`<option value="${i}">${m}</option>`).join('');$('km').value='1';
$('km').onchange=e=>{st.km=+e.target.value;renderK()};
async function exportKPI(){
 if(noXl())return;renderK();
 const wb=XLSX.utils.book_new(),add=(n,aoa)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(aoa),n);
 add('Filter',[['KPI GraPARI Jabar'],...finfo().slice(1)]);
 [['kt1','MOMO'],['kt2','TOMO']].forEach(([id,n])=>{const e=EX[id];if(e)add(n+' '+['Juli','Agustus'][st.km],aoaOf(e))});
 await saveFile('KPI_MOMO_TOMO_'+['Juli','Agustus'][st.km]+'.xlsx',xlsxBlob(wb));
}

// ===== VISIT JABAR =====
/* data V dimuat dari data/V.json oleh loader.js */
V.mo=[];for(let d=0;d<=V.last;d++)V.mo.push(V.ms.filter(x=>d>=x).length-1);const VLM=V.m.length-1,VML=[31,31,30,31,30,31],VCUT=V.last-V.ms[VLM],VPART=VCUT<VML[VLM]-1;const vcutok=d=>!(VPART&&st.vm==VLM)||d-V.ms[VLM-1]<=VCUT;
const UBR=new Map();R.forEach(r=>UBR.set(r[1],r[0]));T.rows.forEach(r=>{if(!UBR.has(T.un[r[1]]))UBR.set(T.un[r[1]],T.br[r[0]])});V.u.forEach((u,i)=>UBR.set(u,V.br[V.ub[i]]));
const dd=d=>new Date(Date.UTC(2026,6,1+d)),dw=d=>dd(d).getUTCDay(),dnum=d=>dd(d).getUTCDate(),dmon=d=>dd(d).getUTCMonth()+1;
const dlab=d=>String(dnum(d)).padStart(2,'0')+'/'+String(dmon(d)).padStart(2,'0');
Object.assign(st,{vm:3,vs:'all',vk:'aktif',vd:'br',vc:'all',vsel:new Set()});
Object.assign(st.sort,{vt1:['n',-1],vt2:['n',-1],vt3:['n',-1],vtr:['n',-1]});
const SVN={all:'Semua',0:'Telkomsel (Mobile)',1:'IndiHome'};
const VCN={all:'Sheet Jumlah CSR (SIAD Update)',csr:'Sheet Jumlah CSR (SIAD Update)'};
const VCS={"GraPARI Bandung Elektronik Center": 12, "GraPARI Banjar": 3, "GraPARI Bantarkalong": 1, "GraPARI Bojongsoang": 2, "GraPARI Ciamis": 4, "GraPARI Cianjur": 4, "GraPARI Ciledug Cirebon": 2, "GraPARI Cimahi": 5, "GraPARI Cirebon": 3, "GraPARI Cirebon Super Blok": 9, "GraPARI Dago": 9, "GraPARI Ekstensi Cipanas": 1, "GraPARI Garut": 6, "GraPARI Indramayu": 4, "GraPARI Jatibarang": 2, "GraPARI Kuningan": 5, "GraPARI Lembang": 2, "GraPARI Lembong": 7, "GraPARI Majalaya": 3, "GraPARI Majalengka": 4, "GraPARI Metro Trade Center Bandung": 4, "GraPARI Miko Mall Bandung": 6, "GraPARI Padalarang": 4, "GraPARI Pamanukan": 2, "GraPARI Pamengpeuk": 1, "GraPARI Pangandaran": 3, "GraPARI Rancaekek": 4, "GraPARI Singaparna": 3, "GraPARI Soreang": 4, "GraPARI Subang": 4, "GraPARI Sukanagara": 1, "GraPARI Sumber": 4, "GraPARI Sumedang": 4, "GraPARI Supratman": 5, "GraPARI Tasikmalaya": 10, "GraPARI Trans Studio Mall Bandung": 8, "GraPARI Ujung Berung": 3};const VCSN=V.u.map(u=>VCS[u]||0);
const VKN={aktif:'Hari aktif (ada visit)',mf:'Senin–Jumat',ms:'Senin–Sabtu'};
const fT=s=>{if(s==null)return'–';const t=Math.round(Math.abs(s)),m=Math.floor(t/60);return(s<0&&t>0?'-':'')+m+':'+String(t%60).padStart(2,'0')};
const fTd=v=>v==null?'–':Math.abs(v)<0.5?'0:00':`<span class="dl ${v>0?'neg':'pos'}">${v>0?'▲ +':'▼ '}${fT(Math.abs(v))}</span>`;
const vp=(x,y)=>x==null||!y?null:(x-y)/y*100;
const fpg=v=>v==null?'–':Math.abs(v)<0.05?'0.0%':`<span class="dl ${v>=0?'pos':'neg'}">${v>=0?'▲ +':'▼ '}${v.toFixed(1)}%</span>`;
const fx1=v=>v==null?'–':v.toFixed(2);
const vcur=r=>st.vm=='all'||V.mo[r[0]]==st.vm,vprv=r=>st.vm!='all'&&st.vm>0&&V.mo[r[0]]==st.vm-1&&vcutok(r[0]),vhp=()=>st.vm!='all'&&st.vm>0,vsc=r=>vcur(r)||vprv(r);
const vlast=()=>dnum(V.last);
const vlbl=()=>st.vm=='all'?V.m[0]+'–'+V.m[VLM]+' (gabungan)':V.m[st.vm]+(st.vm==VLM&&VPART?` (1–${vlast()})`:'');const vpl=()=>V.m[st.vm-1]+(st.vm==VLM&&VPART?` (1–${vlast()})`:'');
const vbrn=r=>V.br[V.ub[r[1]]];
const vf=(r,b,u)=>(b=='ALL'||vbrn(r)==b)&&(u=='ALL'||V.u[r[1]]==u);
const vbase=()=>V.rows.filter(r=>vsc(r)&&vf(r,st.b,st.u));
const wk=d=>{const w=dw(d);return st.vk=='mf'?w>=1&&w<=5:st.vk=='ms'?w>=1&&w<=6:true};
const calHK=p=>{let c=0;for(let d=0;d<=V.last;d++)if(p(d)&&wk(d))c++;return c};
const vK=()=>({c:calHK(d=>st.vm=='all'||V.mo[d]==st.vm),p:vhp()?calHK(d=>V.mo[d]==st.vm-1&&vcutok(d)):0});
function va(rs){let m0=0,m1=0,n=0,w=0,s=0,iv=0;const ds=new Set(),ks=new Set();
 for(const r of rs){if(r[3]==0)m0+=r[4];else m1+=r[4];
  if(st.vs=='all'||r[3]==st.vs){n+=r[4];w+=r[5];s+=r[6];if(wk(r[0])){iv+=r[4];ds.add(r[0]);ks.add(r[1])}}}
 return{m0,m1,n,w,s,iv,days:ds.size,csr:[...ks].reduce((x,u)=>x+VCSN[u],0)}}
function vmet(rs,K,div=true){const hp=vhp(),a=va(rs.filter(vcur)),o=hp?va(rs.filter(vprv)):null;
 const ha=st.vk=='aktif'?a.days:K.c,hb=o?(st.vk=='aktif'?o.days:K.p):0,dn=x=>div?x.csr:1;
 const idx=ha&&dn(a)?a.iv/dn(a)/ha:null,pidx=o&&hb&&dn(o)?o.iv/dn(o)/hb:null;
 const as=a.n?a.s/a.n:null,aw=a.n?a.w/a.n:null,pas=o&&o.n?o.s/o.n:null,paw=o&&o.n?o.w/o.n:null;
 const tv=a.m0+a.m1,M={m0:a.m0,m1:a.m1,p0:tv?a.m0/tv*100:null,p1:tv?a.m1/tv*100:null,n:a.n,pn:o?o.n:null,mn:o?vp(a.n,o.n):null,as,pas,mas:dv(as,pas),aw,paw,maw:dv(aw,paw),hk:ha,cs:a.csr,idx,pidx,midx:o?vp(idx,pidx):null};
 M.html=`<td>${a.m0}</td><td>${a.m1}</td><td>${M.p0==null?'–':f1(M.p0)+'%'}</td><td>${M.p1==null?'–':f1(M.p1)+'%'}</td><td><b>${a.n}</b></td><td>${fp(M.mn)}</td><td>${fT(as)}</td><td>${fTd(M.mas)}</td><td>${fT(aw)}</td><td>${fTd(M.maw)}</td><td>${ha}</td>${div?`<td>${a.csr}</td>`:''}<td><b>${fx1(idx)}</b></td><td>${fpg(M.midx)}</td>`;
 return M}
const vcols=div=>{const sn=st.vs=='all'?'Total':SVN[st.vs];return[['Visit Telkomsel','m0'],['Visit IndiHome','m1'],['% Telkomsel','p0'],['% IndiHome','p1'],['Visit '+sn,'n'],['MoM Visit (%)','mn'],['Avg Serving (m:ss)','as','t'],['MoM Serving','mas','td'],['Avg Waiting (m:ss)','aw','t'],['MoM Waiting','maw','td'],['Hari Kerja','hk'],...(div?[['Jumlah CSR','cs']]:[]),[div?'Index Visit/CSR/Hari':'Index Visit/Hari','idx'],['MoM Index (%)','midx']]};
function vbuild(kind){const K=vK(),cols=vcols(true);let rows;
 if(kind=='vt1'){const rs=V.rows.filter(r=>vsc(r)&&vf(r,'ALL',st.u));rows=[...group(rs,vbrn)].map(([k,g])=>{const m=vmet(g,K);return{key:k,name:k,...m,html:`<td>${k}</td>`+m.html}});const tm=vmet(rs,K);return{rows,total:{key:'__tot',name:'Total Jabar',...tm,html:`<td>Total Jabar</td>`+tm.html},cols:[['Branch','name'],...cols]}}
 if(kind=='vt2'){const rs=V.rows.filter(r=>vsc(r)&&vf(r,st.b,'ALL'));rows=[...group(rs,r=>r[1])].map(([k,g])=>{const m=vmet(g,K),b=vbrn(g[0]);return{key:V.u[k],name:V.u[k],br:b,...m,html:`<td>${V.u[k]}</td><td style="text-align:left">${b}</td>`+m.html}});return{rows,cols:[['GraPARI','name'],['Branch','br'],...cols]}}
 const q=($('vq').value||'').trim().toLowerCase(),mn=+$('vmin').value||1,cf=$('vcf').value;
 rows=[...group(vbase(),r=>r[2])].map(([k,g])=>{const nik=V.k[k],s=S[nik],m=vmet(g,K,false);
  const uc=new Map();for(const r of g.filter(vcur))uc.set(r[1],(uc.get(r[1])||0)+r[4]);const mu=[...uc].sort((x,y)=>y[1]-x[1])[0],un=mu?V.u[mu[0]]:'–';
  const nm=s?s[0]:'(tidak ada di SIAD)';
  return{key:nik,name:nm,nik,role:s?s[1]:'–',grp:s?s[2]:'–',unit:un,br:mu?V.br[V.ub[mu[0]]]:'–',...m,html:`<td>${s?s[0]:'<i>(tidak ada di SIAD)</i>'}</td><td style="text-align:left">${s?s[1]:'–'}</td><td style="text-align:left">${un}</td>`+m.html}})
  .filter(r=>(r.m0+r.m1)>=mn&&r.role!='–'&&(cf=='ALL'||r.grp=='CSR')&&(!q||(r.name+r.nik).toLowerCase().includes(q)));
 return{rows,cols:[['Nama CSR','name'],['Role (Job Function)','role'],['GraPARI utama','unit'],...vcols(false)]}}
function vtrend(dim){
 const days=[];if(st.vm=='all'){for(let d=0;d<=V.last;d++)days.push(d)}else{const VME=V.ms.map((x,i)=>i<VLM?V.ms[i+1]-1:x+VML[i]-1);for(let d=V.ms[st.vm];d<=VME[st.vm];d++)days.push(d)}
 const kf=dim=='br'?vbrn:dim=='un'?(r=>V.u[r[1]]):(r=>V.k[r[2]]);
 const rs=V.rows.filter(r=>vcur(r)&&(st.vs=='all'||r[3]==st.vs)&&vf(r,st.b,st.u));
 const rows=[...group(rs,kf)].map(([k,g])=>{const o={key:k,name:dim=='csr'?((S[k]?S[k][0]:'(tidak ada di SIAD)')+' · '+k):k,n:0};for(const d of days)o['d'+d]=0;for(const r of g){o['d'+r[0]]+=r[4];o.n+=r[4]}return o}).filter(o=>dim!='csr'||S[o.key]);
 let max=1;for(const o of rows)for(const d of days)if(o['d'+d]>max)max=o['d'+d];
 const cols=[[{br:'Branch',un:'GraPARI',csr:'CSR · NIK'}[dim],'name'],['Total','n'],...days.map(d=>[st.vm=='all'?dlab(d):String(dnum(d)),'d'+d])];
 rows.forEach(o=>{o.html=`<td>${o.name}</td><td><b>${o.n}</b></td>`+days.map(d=>{const v=o['d'+d];return`<td style="${v?`background:rgba(77,84,70,${(v/max*.4).toFixed(2)})`:'color:var(--mu)'}">${v||'·'}</td>`}).join('')});
 return{rows,cols,days}}
const VCOL=['#EC0000','#6A55C8','#3FA7D6','#F2A58A','#A38BE0','#33A67F','#D7A3D2','#2B2150'];
const vnice=m=>{const p=Math.pow(10,Math.floor(Math.log10(m))),f=m/p;return(f<=1?1:f<=2?2:f<=5?5:10)*p};
function vchart(tr){
 let rows=tr.rows.slice().sort((a,b)=>b.n-a.n);const sel=rows.filter(o=>st.vsel.has(o.key));
 rows=(sel.length?sel:rows.slice(0,5)).slice(0,8);const days=tr.days;
 if(!rows.length||!days.length)return'<p class="note">Tidak ada data visit untuk filter ini.</p>';
 const W=900,H=280,L=46,RR=14,T0=14,B=30,pw=W-L-RR,ph=H-T0-B,n=days.length;
 let ym=1;for(const o of rows)for(const d of days)ym=Math.max(ym,o['d'+d]);
 const ys=vnice(ym),X=i=>L+(n>1?pw*i/(n-1):pw/2),Y=v=>T0+ph-ph*v/ys,bw=n>1?pw/(n-1):20,step=n<=16?1:n<=31?2:7;
 let s=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;min-width:640px;color:var(--tx);display:block" role="img" aria-label="Tren visit harian">`;
 days.forEach((d,i)=>{if(dw(d)==0)s+=`<rect x="${(X(i)-bw/2).toFixed(1)}" y="${T0}" width="${bw.toFixed(1)}" height="${ph}" fill="currentColor" opacity=".07"/>`});
 for(let t=0;t<=4;t++){const v=ys*t/4,y=Y(v);s+=`<line x1="${L}" x2="${W-RR}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="currentColor" opacity=".12"/><text x="${L-6}" y="${(y+4).toFixed(1)}" text-anchor="end" font-size="11" fill="currentColor" opacity=".65">${Math.round(v)}</text>`}
 days.forEach((d,i)=>{if(i%step==0)s+=`<text x="${X(i).toFixed(1)}" y="${H-10}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".65">${st.vm=='all'?dlab(d):dnum(d)}</text>`});
 rows.forEach((o,j)=>{const c=VCOL[j%VCOL.length];s+=`<polyline fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round" points="${days.map((d,i)=>d<=V.last?X(i).toFixed(1)+','+Y(o['d'+d]).toFixed(1):'').filter(x=>x).join(' ')}"/>`;
  if(n<=40)days.forEach((d,i)=>{if(d>V.last)return;s+=`<circle cx="${X(i).toFixed(1)}" cy="${Y(o['d'+d]).toFixed(1)}" r="3" fill="${c}"><title>${o.name} · ${dlab(d)}: ${o['d'+d]} visit</title></circle>`})});
 s+='</svg>';
 return s+`<div class="lg" style="margin:6px 0 4px">${rows.map((o,j)=>`<span><span class="dot" style="background:${VCOL[j%VCOL.length]}"></span><b>${o.name}</b> (${o.n})</span>`).join('')}</div>`}
function vcmp(){
 const b=V.rows.filter(r=>vf(r,st.b,st.u)),li=st.vm=='all'?VLM:st.vm,cut=li==VLM&&VPART;let t=0,hh=0,pt=0,ph=0;
 for(const r of b){const mo=V.mo[r[0]];if(mo==li){if(r[3]==0)t+=r[4];else hh+=r[4]}else if(li>0&&mo==li-1&&(!cut||r[0]-V.ms[li-1]<=VCUT)){if(r[3]==0)pt+=r[4];else ph+=r[4]}}
 const hp=li>0,cl=cut?`${V.m[li]} (1–${vlast()})`:V.m[li],pl=hp?(cut?`${V.m[li-1]} (1–${vlast()})`:V.m[li-1]):'',tot=t+hh,ptot=pt+ph,mm=(c,p)=>hp&&p?(c-p)/p*100:null,sh=(v,T)=>T?' · '+(v/T*100).toFixed(1)+'%':'';
 const G=[{name:'Telkomsel (Mobile)'+sh(t,tot),a:hp?pt:null,b:t,mom:mm(t,pt),ga:'#F9D3C4',gb:'#F2A58A',pl,cl},{name:'IndiHome'+sh(hh,tot),a:hp?ph:null,b:hh,mom:mm(hh,ph),ga:'#C9E0F0',gb:'#7FB6D9',pl,cl},{name:'Total Visit',sel:1,a:hp?ptot:null,b:tot,mom:mm(tot,ptot),pl,cl}];
 const chip=(c,tx)=>`<span><span style="display:inline-block;width:12px;height:12px;background:${c};border-radius:3px;vertical-align:-1px"></span> ${tx}</span>`;
 const leg=`<div style="display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:#6B7089;margin-top:4px">${hp?`<span>Batang muda = ${pl}</span>`:''}<span>Batang tua = ${cl}</span>${chip('#F2A58A','Telkomsel (Mobile)')}${chip('#7FB6D9','IndiHome')}${chip('#8b7cf6','Total')}</div>`;
 const sv=cpMomSvg(G,v=>v==null?'–':Math.round(v).toLocaleString('id-ID'),false,hp,'#d9d3fc','#8b7cf6').replace('viewBox="0 0 560 270"','viewBox="0 0 560 270" preserveAspectRatio="xMidYMid meet"');
 return`<div class="card" style="grid-column:1/-1"><h2><span class="ic">📱</span>MoM Visit Telkomsel (Mobile) vs IndiHome – ${cl}</h2><div style="font-size:12px;color:#9a93a8">${hp?`${cl} dibanding ${pl}${cut?' (tanggal yang sama)':''}`:'Bulan pertama data, tanpa pembanding'} · % = porsi visit ${cl} · sumbu dipotong (tinggi batang bukan skala penuh)</div><div style="max-width:760px;margin:0 auto">${sv}</div>${leg}</div>`}
function vtot(t){if(!t.total)return;EX.vt1.rows.push(t.total);const tb=$('vt1').querySelector('tbody');if(tb)tb.insertAdjacentHTML('beforeend',`<tr style="font-weight:700;border-top:2px solid var(--bd)">${t.total.html}</tr>`)}
function renderV(){
 const K=vK(),hp=vhp(),b=vbase(),a=va(b.filter(vcur)),o=hp?va(b.filter(vprv)):null;
 const ha=st.vk=='aktif'?a.days:K.c,hb=o?(st.vk=='aktif'?o.days:K.p):0;
 const idx=ha&&a.csr?a.iv/a.csr/ha:null,pidx=o&&hb&&o.csr?o.iv/o.csr/hb:null,as=a.n?a.s/a.n:null,aw=a.n?a.w/a.n:null,pas=o&&o.n?o.s/o.n:null,paw=o&&o.n?o.w/o.n:null;
 const per=vlbl(),pm=hp?vpl():'';
 const nt=(pv,mo)=>hp?`${pm}: ${pv} · MoM ${mo}`:(st.vm=='all'?'Gabungan semua bulan, tanpa pembanding':'Bulan pertama data, tanpa pembanding');
 const mb=m=>m==null||isNaN(m)?'':`<span style="display:inline-block;vertical-align:middle;margin-left:10px;padding:3px 10px;border-radius:999px;font-size:15px;font-weight:800;background:${m>=0?'#E3F4E8':'#FDE7E7'};color:${m>=0?'#1E7B3C':'#C0392B'}">${m>=0?'▲ +':'▼ '}${Math.abs(m)<0.05?'0.0':m.toFixed(1)}% <span style="font-size:11px;font-weight:700;opacity:.8">MoM</span></span>`;
 const kc=(t,v,s,m)=>`<div class="card kpi"><div class="t">${t} · ${per}</div><div class="v">${v}${mb(m)}</div><div class="note">${s}</div></div>`;
 const sn=st.vs=='all'?'Total':SVN[st.vs];
 $('vkpi').innerHTML=kc('👥 Visit '+sn,a.n.toLocaleString('id-ID'),nt(o?o.n.toLocaleString('id-ID'):'',fp(o?vp(a.n,o.n):null)),o?vp(a.n,o.n):null)
  +kc('📱 Visit Telkomsel (Mobile)',a.m0.toLocaleString('id-ID'),nt(o?o.m0.toLocaleString('id-ID'):'',fp(o?vp(a.m0,o.m0):null)),o?vp(a.m0,o.m0):null)
  +kc('🏠 Visit IndiHome',a.m1.toLocaleString('id-ID'),nt(o?o.m1.toLocaleString('id-ID'):'',fp(o?vp(a.m1,o.m1):null)),o?vp(a.m1,o.m1):null)
  +kc('📈 Index Visit / CSR / Hari Kerja',fx1(idx),nt(fx1(pidx),fpg(o?vp(idx,pidx):null)),o?vp(idx,pidx):null)
  +vcmp();
 const t1=vbuild('vt1'),t2=vbuild('vt2'),t3=vbuild('vt3'),tr=vtrend(st.vd);
 table('vt1',t1.rows,t1.cols,k=>{st.b=st.b==k?'ALL':k;sync();render()},st.b);vtot(t1);
 table('vt2',t2.rows,t2.cols,k=>{st.u=st.u==k?'ALL':k;sync();render()},st.u);
 table('vt3',t3.rows,t3.cols);
 table('vtr',tr.rows,tr.cols,k=>{st.vsel.has(k)?st.vsel.delete(k):st.vsel.add(k);renderV()});
 $('vtr').querySelectorAll('tr.cl').forEach(x=>{if(st.vsel.has(x.dataset.key))x.classList.add('sel')});
 $('vch').innerHTML=vchart(tr);
 $('vtn').textContent=`Tren harian ${per} · tipe service: ${SVN[st.vs]}. Area abu-abu pada grafik = hari Minggu. Klik baris tabel untuk memilih entitas pada grafik (maks. 8); tanpa pilihan, grafik menampilkan 5 teratas.`;
 $('vnote').textContent='';
}
$('vm').innerHTML=[['0','Juli'],['1','Agustus'],['2','September'],['3','Oktober'],['4','November'+(VPART?` (1–${vlast()} Nov, parsial)`:'')],['all','All Month']].map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('');
$('vm').onchange=e=>{const v=e.target.value;st.vm=v=='all'?'all':+v;renderV();if(window.dmSync)dmSync()};
$('vs').onchange=e=>{st.vs=e.target.value=='all'?'all':+e.target.value;renderV()};
$('vk').onchange=e=>{st.vk=e.target.value;renderV()};

$('vd').onchange=e=>{st.vd=e.target.value;st.vsel.clear();renderV()};
['vq','vmin','vcf'].forEach(i=>$(i).oninput=renderV);
// ===== EXPORT EXCEL =====
const rdx=(v,c)=>v==null?'':(c&&c[2]=='t')?fT(v):(c&&c[2]=='td')?(v>0?'+':'')+fT(v):typeof v=='number'?Math.round(v*100)/100:v;
const aoaOf=e=>[e.cols.map(c=>c[0]),...e.rows.map(r=>e.cols.map(c=>rdx(r[c[1]],c)))];
function finfo(){const p=st.p||1,L=[['Tab',['','tNPS Mobile','Tiket Mobile','Visit Jabar','Waiting Time','CAPS','Tiket Fixed','KPI'][p]],['Branch Jabar',st.b=='ALL'?'Semua':st.b],['unit_name / GraPARI',st.u=='ALL'?'Semua':st.u]];
 if(p==1)L.push(['Bulan',lbl()],['Respon Kategori',CSL()]);
 else if(p==2)L.push(['Bulan tiket',st.tm=='all'?T.m[0]+'–'+T.m[T.m.length-1]:T.m[st.tm]],['Level top tiket',['CASE_TYPE_1','CASE_TYPE_2','CASE_TYPE_3'][st.tl-5]]);
 else if(p==7)L.push(['Bulan KPI',['Juli','Agustus'][st.km]]);
 else if(p==6)L.push(['Bulan tiket fixed',st.ff=='all'?F.m[0]+'–'+F.m[F.m.length-1]:F.m[st.ff]]);
 else if(p==5)L.push(['Bulan load CAPS',cpl()],['Pembanding MoM',cphp()?cpPL():'-']);else if(p==4)L.push(['Bulan waiting time',wlbl()],['Pembanding MoM',whp()?W.ms[st.wm-1]:'-']);else L.push(['Bulan visit',vlbl()],['Pembanding MoM',vhp()?vpl():'-'],['Tipe service',SVN[st.vs]],['Basis hari kerja',VKN[st.vk]],['Jumlah CSR (pembagi Index)',VCN.all]);
 return L}
function addXb(id){const el=$(id);if(!el||el.dataset.xb)return;el.dataset.xb='1';let h=el.previousElementSibling;while(h&&h.tagName!='H2')h=h.previousElementSibling;
 if(!h){const c=el.closest('.card');h=c&&c.querySelector('h2')}if(!h)return;
 const ttl=(h.textContent||id).trim().replace(/^[^\p{L}\p{N}%]+/u,''),b=document.createElement('button');b.className='chip xb';b.textContent='⬇ Excel';b.onclick=ev=>{ev.stopPropagation();exportTable(id,ttl)};h.appendChild(b)}
const noXl=()=>{if(typeof XLSX=='undefined'){alert('Library Excel belum termuat. Pastikan terhubung ke internet lalu muat ulang halaman.');return true}return false};
const xlsxBlob=wb=>new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
const shName=s=>String(s).replace(/[\\\/\?\*\[\]:]/g,' ').slice(0,31)||'Data';
async function exportTable(id,title){
 if(noXl())return;const e=EX[id];if(!e)return;
 const wb=XLSX.utils.book_new(),add=(n,aoa)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(aoa),n);
 add(shName(title||id),aoaOf(e));add('Filter',[['Filter aktif'],...finfo()]);
 await saveFile((String(title||id).replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'_').slice(0,40)||id)+'.xlsx',xlsxBlob(wb));
}
async function exportVisit(){
 if(noXl())return;
 const wb=XLSX.utils.book_new(),add=(n,aoa)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(aoa),n);
 const K=vK(),hp=vhp(),b=vbase(),a=va(b.filter(vcur)),o=hp?va(b.filter(vprv)):null,rd=v=>v==null?'':Math.round(v*100)/100;
 const ha=st.vk=='aktif'?a.days:K.c,hb=o?(st.vk=='aktif'?o.days:K.p):0,idx=ha&&a.csr?a.iv/a.csr/ha:null,pidx=o&&hb&&o.csr?o.iv/o.csr/hb:null;
 const as=a.n?a.s/a.n:null,aw=a.n?a.w/a.n:null,pas=o&&o.n?o.s/o.n:null,paw=o&&o.n?o.w/o.n:null,sn=st.vs=='all'?'Total':SVN[st.vs];
 add('Ringkasan',[['Laporan Visit GraPARI Jabar'],...finfo().slice(1),['Rumus Index','Branch, GraPARI & All = total visit / jumlah CSR / hari kerja; CSR = total visit / hari kerja'],[],['Metrik','Periode ini','Bulan lalu','MoM','Satuan MoM'],
  ['Visit '+sn,a.n,o?o.n:'',rd(o?vp(a.n,o.n):null),'%'],['Visit Telkomsel (Mobile)',a.m0,o?o.m0:'',rd(o?vp(a.m0,o.m0):null),'%'],['Visit IndiHome',a.m1,o?o.m1:'',rd(o?vp(a.m1,o.m1):null),'%'],
  ['Avg Serving Time (m:ss)',fT(as),o?fT(pas):'',rdx(dv(as,pas),['','','td']),'m:ss'],['Avg Waiting Time (m:ss)',fT(aw),o?fT(paw):'',rdx(dv(aw,paw),['','','td']),'m:ss'],
  ['Hari Kerja',ha,o?hb:'','',''],['Jumlah CSR (pembagi Index)',a.csr,o?o.csr:'','',''],['Index Visit / Hari Kerja',rd(idx),rd(pidx),rd(o?vp(idx,pidx):null),'%']]);
 [['vt1','Per Branch'],['vt2','Per GraPARI'],['vt3','Per CSR']].forEach(([k,n])=>{const t=vbuild(k);t.rows.sort((x,y)=>y.n-x.n);if(t.total)t.rows.push(t.total);add(n,aoaOf(t))});
 [['br','Tren Branch'],['un','Tren GraPARI'],['csr','Tren CSR']].forEach(([k,n])=>{const t=vtrend(k);t.rows.sort((x,y)=>y.n-x.n);t.cols=t.cols.map((c,i)=>i<2?c:[dlab(t.days[i-2]),c[1]]);add(n,aoaOf(t))});
 add('Data visit',[['Tanggal','Bulan','Branch','GraPARI','NIK','Nama CSR','Role','Service','Visit','Avg Waiting (m:ss)','Avg Serving (m:ss)'],...b.map(r=>{const nik=V.k[r[2]],s=S[nik];return[dd(r[0]).toISOString().slice(0,10),V.m[V.mo[r[0]]],vbrn(r),V.u[r[1]],nik,s?s[0]:'',s?s[1]:'',r[3]?'IndiHome':'Telkomsel',r[4],fT(r[5]/r[4]),fT(r[6]/r[4])]})]);
 await saveFile('Visit_Jabar_'+(st.vm=='all'?V.m[0]+'-'+V.m[VLM]:V.m[st.vm])+'.xlsx',xlsxBlob(wb));
}
/* ===== Waiting Time module ===== */
/* data W dimuat dari data/W.json oleh loader.js */
const WBR=['Bandung','Cirebon','Soreang','Tasikmalaya'],WMD=['MOMO','TOMO'],WTP=['Lite','Small','Medium'],WSTD=['≤ 5 menit','≤ 10 menit','≤ 20 menit'],WCOL=['#4FB08C','#9AD07A','#F0C75E','#F2A05E','#EC5A4F','#B3262B'];
W.u.forEach(x=>{if(!UBR.has(x[0]))UBR.set(x[0],WBR[x[1]])});
st.wm=3;Object.assign(st.sort,{ww1:['name',1],ww2:['kpi',-1],ww3:['name',1],ww4:['kpi',1],ww5:['ord',1]});
const isWC=r=>st.wm=='all'||r[1]==st.wm,isWP=r=>st.wm!='all'&&st.wm>0&&r[1]==st.wm-1;
const wlbl=()=>st.wm=='all'?W.ms[0]+'–'+W.ms[W.ms.length-1]:W.ms[st.wm]+(st.wm==W.ms.length-1&&VPART?` (1–${vlast()})`:'');
const whp=()=>st.wm!='all'&&st.wm>0;
const fi=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const wu=r=>W.u[r[0]];
function wagg(rs){const a={n:0,ok:0,b:[0,0,0,0,0,0]};for(const r of rs){const k=W.kt[wu(r)[3]];a.n+=r[8];for(let i=0;i<6;i++){a.b[i]+=r[2+i];if(i<k)a.ok+=r[2+i]}}a.kpi=a.n?a.ok/a.n*100:null;return a}
const wbOnlyU=()=>W.r.filter(r=>st.u=='ALL'||wu(r)[0]==st.u);
const wbOnlyB=()=>W.r.filter(r=>st.b=='ALL'||WBR[wu(r)[1]]==st.b);
const wbase=()=>W.r.filter(r=>(st.b=='ALL'||WBR[wu(r)[1]]==st.b)&&(st.u=='ALL'||wu(r)[0]==st.u));
const WCOLS=[['Total antrian','n'],['Dalam KPI','ok'],['%WT','kpi'],['%WT bln lalu','pk'],['MoM','mom']];
function wm_(rs){const a=wagg(rs.filter(isWC)),o=wagg(rs.filter(isWP)),hp=whp(),mom=hp?dv(a.kpi,o.kpi):null;
 const sh=a.b.map(x=>a.n?x/a.n*100:null);
 return{n:a.n,ok:a.ok,kpi:a.kpi,pk:hp?o.kpi:null,mom,sh,a,
 html:`<td>${fi(a.n)}</td><td>${fi(a.ok)}</td><td><b>${a.kpi==null?'–':f1(a.kpi)+'%'}</b></td><td>${hp&&o.kpi!=null?f1(o.kpi)+'%':'–'}</td><td>${dl(mom)}</td>`}}
function wrows(rs,keyf,namef,extra){return [...group(rs,keyf)].map(([k,g])=>{const m=wm_(g);return{key:String(k),name:namef(k),...m,...(extra?extra(k,g):{}),html:null,_m:m}})}
function wbars(id,rows,lab,onclick,selKey){
 EX[id]={rows:rows.map(r=>({name:r.name,n:r.n,kpi:r.kpi,mom:r.mom})),cols:[[lab,'name'],['Total antrian','n'],['%WT','kpi'],['MoM','mom']]};addXb(id);
 if(!rows.length){$(id).innerHTML='<p class="note">Tidak ada data.</p>';return}
 const pal=[['#8DB8EA','#CBE0F6'],['#A38BE0','#D3C9F2'],['#F2A58A','#F9D5C7'],['#B5A5EE','#DDD7F8'],['#9FB7C6','#D2DEE6'],['#7FB6D9','#C5DFEE']];
 $(id).innerHTML=rows.map((r,i)=>{const c=pal[i%pal.length],mo=whp()?` ${dl(r.mom)}`:'';
  return`<div class="cr${onclick?' wcl':''}" data-key="${String(r.key).replace(/"/g,'&quot;')}" style="${selKey&&r.key==selKey?'background:var(--hl);':''}${onclick?'cursor:pointer':''}"><div class="cl" style="cursor:inherit;font-weight:700">${r.name}</div><div class="ct"><div class="cb" style="width:${Math.max(0,Math.min(100,r.kpi||0)).toFixed(1)}%;background:linear-gradient(90deg,${c[1]},${c[0]})"></div></div><div class="cv"><b>${r.kpi==null?'–':f1(r.kpi)+'%'}</b>${mo} <span class="cj">${fi(r.n)} antrian</span></div></div>`}).join('');
 if(onclick)$(id).querySelectorAll('.wcl').forEach(d=>d.onclick=()=>onclick(d.dataset.key))}
function wfill(rows,pre){rows.forEach(r=>{r.html=pre(r)+r._m.html});return rows}
function renderW(){
 const b=wbase(),a=wagg(b.filter(isWC)),o=wagg(b.filter(isWP)),hp=whp();
 const card=(el,t,A,O)=>{$(el).innerHTML=`<div class="t">⏱️ %WT ${t} · ${wlbl()}</div><div class="v ${A.kpi!=null&&A.kpi>=95?'pos':''}">${A.kpi==null?'–':f1(A.kpi)+'%'} <span style="font-size:15px">${hp?dl(dv(A.kpi,O.kpi))+' MoM':''}</span></div>`};
 card('wk1','Total Jabar',a,o);
 [['wk2',0],['wk3',1]].forEach(([el,mi])=>{const f=r=>W.u[r[0]][2]==mi;card(el,WMD[mi],wagg(b.filter(isWC).filter(f)),wagg(b.filter(isWP).filter(f)))});
 // distribusi
 const dist=[['Total Jabar',b],...WMD.map((m,i)=>[m,b.filter(r=>wu(r)[2]==i)])].map(([n,rs])=>[n,wagg(rs.filter(isWC))]);
 $('wdist').innerHTML=dist.map(([n,A])=>`<div style="margin:8px 0"><div style="font-size:12px;margin-bottom:3px"><b>${n}</b> · ${fi(A.n)} antrian</div><div class="stack">${A.b.map((x,i)=>`<i style="width:${A.n?x/A.n*100:0}%;background:${WCOL[i]}"></i>`).join('')}</div></div>`).join('')+`<div class="lg">${W.bk.map((l,i)=>`<span><span class="dot" style="background:${WCOL[i]}"></span>${l} mnt</span>`).join('')}</div>`;
 // MOMO vs TOMO
 let rows;
 // Branch (filter unit saja)
 rows=wrows(wbOnlyU(),r=>WBR[wu(r)[1]],k=>k).sort((x,y)=>(y.kpi??-1)-(x.kpi??-1));
 wbars('ww2',rows,'Branch',k=>{st.b=st.b==k?'ALL':k;sync();render()},st.b);
 // Tipe
 // per GraPARI (filter branch saja)
 rows=wfill(wrows(wbOnlyB(),r=>wu(r)[0],k=>k,(k,g)=>{const u=wu(g[0]);return{br:WBR[u[1]],md:WMD[u[2]],tp:WTP[u[3]],std:WSTD[u[3]]}}).map(r=>{W.bk.forEach((_,i)=>r['b'+i]=r.sh[i]);return r}),
  r=>`<td>${r.name}</td><td style="text-align:left">${r.br}</td><td style="text-align:left">${r.md}</td><td style="text-align:left">${r.tp} (${r.std})</td>`);rows.forEach(r=>{r.html=r.html.replace(/(<td><b>[^<]*<\/b><\/td>)<td>[^<]*<\/td>/,'$1');if(r.kpi!=null&&r.kpi<80){r.html=r.html.replace('<td><b>','<td style="color:#E60000"><b>').replace('<td>'+r.name+'</td>','<td style="color:#E60000;font-weight:700">'+r.name+'</td>')}});
 table('ww4',rows,[['GraPARI','name'],['Branch','br'],['Model','md'],['Tipe (standar)','tp'],...WCOLS.filter(c=>c[1]!='pk')],k=>{st.u=st.u==k?'ALL':k;sync();render()},st.u);
 $('wnote').textContent='';
}
async function exportWait(){
 if(noXl())return;renderW();
 const wb=XLSX.utils.book_new(),add=(n,aoa)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(aoa),n);
 const b=wbase(),a=wagg(b.filter(isWC)),o=wagg(b.filter(isWP)),hp=whp(),rd=v=>v==null?'':Math.round(v*100)/100;
 add('Ringkasan',[['Laporan Waiting Time GraPARI Jabar'],...finfo().slice(1),['Rumus %WT','Antrian dalam standar ÷ total antrian. Standar: Lite ≤5 menit, Small ≤10 menit, Medium ≤20 menit'],[],['Metrik','Periode ini','Bulan lalu','MoM'],
  ['Total antrian',a.n,hp?o.n:'',''],['Dalam KPI',a.ok,hp?o.ok:'',''],['%WT Total Jabar',rd(a.kpi),hp?rd(o.kpi):'',hp?rd(dv(a.kpi,o.kpi)):''],
  ...WMD.map((m,i)=>{const f=r=>wu(r)[2]==i,A=wagg(b.filter(isWC).filter(f)),O=wagg(b.filter(isWP).filter(f));return['%WT '+m,rd(A.kpi),hp?rd(O.kpi):'',hp?rd(dv(A.kpi,O.kpi)):'']})]);
 [['ww2','Per Branch'],['ww4','Per GraPARI']].forEach(([id,n])=>{const e=EX[id];if(e)add(n,aoaOf(e))});
 add('Data waiting time',[['Bulan','GraPARI','Branch','Model','Tipe GraPARI','Standar',...W.bk.map(x=>x+' menit'),'Total','Dalam KPI','%WT'],...b.filter(r=>isWC(r)||isWP(r)).map(r=>{const u=wu(r),k=W.kt[u[3]],ok=r.slice(2,2+k).reduce((x,y)=>x+y,0);return[W.ms[r[1]],u[0],WBR[u[1]],WMD[u[2]],WTP[u[3]],WSTD[u[3]],...r.slice(2,8),r[8],ok,r[8]?Math.round(ok/r[8]*10000)/100:'']})]);
 add('Filter',[['Filter aktif'],...finfo()]);
 await saveFile('Waiting_Time_Jabar_'+wlbl().replace(/[^\w]+/g,'-')+'.xlsx',xlsxBlob(wb));
}


/* ===== Sales Halo module ===== */
/* data H dimuat dari data/H.json oleh loader.js */
H.uc=H.u.map(u=>VCS[u]||0);
H.u.forEach((u,i)=>{if(!UBR.has(u))UBR.set(u,H.br[H.ub[i]])});
st.hm=3;Object.assign(st.sort,{ht0:['sales',-1],ht1:['sales',-1],ht2:['sales',-1]});
const isHC=r=>st.hm=='all'||r[0]==st.hm,isHP=r=>st.hm!='all'&&st.hm>0&&r[0]==st.hm-1;
const hlbl=()=>st.hm=='all'?H.ms[0]+'–'+H.ms[H.ms.length-1]:H.ms[st.hm];
const hhp=()=>st.hm!='all'&&st.hm>0;
const hms=m=>m=='all'?H.ms.map((_,i)=>i):[m];
const hHK=m=>hms(m).reduce((a,i)=>a+H.hk[i],0);
const hUOK=i=>(st.b=='ALL'||H.br[H.ub[i]]==st.b)&&(st.u=='ALL'||H.u[i]==st.u);
const hBr=b=>st.b=='ALL'||H.br[H.ub[b]]==st.b;
function hagg(m,unitF){ // m: month idx or 'all'
 const us=H.u.map((_,i)=>i).filter(i=>(unitF||hUOK)(i)),sel=new Set(us);let n=0;const per=new Map();
 for(const r of H.r){if(!(m=='all'||r[0]==m)||!sel.has(r[1]))continue;n+=r[3];per.set(r[1],(per.get(r[1])||0)+r[3])}
 let tg=0,csr=0;for(const i of us){csr+=H.uc[i];for(const mm of hms(m))tg+=H.tg[mm][i]*H.hk[mm]/24}
 const hk=hHK(m);return{n,tg,csr,hk,acv:tg?n/tg*100:null,idx:csr&&hk?n/csr/hk:null,tidx:csr&&hk?tg/csr/hk:null,gap:n-tg,per,us}}
const hcol=(v,t)=>`<span class="dl ${v>=t?'pos':'neg'}">${v==null?'–':f1(v)+'%'}</span>`;
const hgap=g=>`<span class="dl ${g>=0?'pos':'neg'}">${g>=0?'+':'−'}${fi(Math.abs(Math.round(g)))}</span>`;
function renderH(){
 const m=st.hm,a=hagg(m),hp=hhp(),o=hp?hagg(m-1):null,pm=hp?H.ms[m-1]:'';
 const kc=(el,t,v,sub)=>$(el).innerHTML=`<div class="t">${t} · ${hlbl()}</div><div class="v">${v}</div><div class="note">${sub}</div>`;
 const mom=(x,y)=>{if(!hp||!y||x==null)return'';const d=(x-y)/y*100;return` · MoM <span class="dl ${d>=0?'pos':'neg'}">${d>=0?'▲ +':'▼ '}${d.toFixed(1)}%</span>`};
 kc('hk1','💼 Sales Halo',fi(a.n),`Target ${fi(Math.round(a.tg))}`+(hp?mom(a.n/a.hk,o.n/o.hk):''));
 kc('hk2','🎯 ACV to target',`<span class="${a.acv>=100?'pos':'neg'}">${a.acv==null?'–':f1(a.acv)+'%'}</span>`,`Gap ${hgap(a.gap)}`+(hp&&o.acv!=null?` · MoM ${dl(dv(a.acv,o.acv))}`:''));
 kc('hk3','📈 Index Halo / CSR / hari kerja',a.idx==null?'–':a.idx.toFixed(2),`Target index ${a.tidx==null?'–':a.tidx.toFixed(2)} · ${fi(a.csr)} CSR · ${a.hk} hari`+(hp?mom(a.idx,o.idx):''));
 kc('hk4','👥 Jumlah CSR (SIAD)',fi(a.csr),`Sales ÷ CSR ÷ ${a.hk} hari kerja`);
 // per Branch (filter unit saja)
 const br=H.br.map((b,bi)=>{const x=hagg(m,i=>H.ub[i]==bi&&(st.u=='ALL'||H.u[i]==st.u));
  return{key:b,name:b,csr:x.csr,sales:x.n,tg:Math.round(x.tg),acv:x.acv,idx:x.idx,tidx:x.tidx,gap:x.gap,
   html:`<td>${b}</td><td>${x.csr}</td><td><b>${fi(x.n)}</b></td><td>${fi(Math.round(x.tg))}</td><td>${x.tg?hcol(x.acv,100):'–'}</td><td><b>${x.idx==null?'–':x.idx.toFixed(2)}</b></td><td>${x.tidx==null||!x.tg?'–':x.tidx.toFixed(2)}</td><td>${hgap(x.gap)}</td>`}}).filter(r=>r.csr||r.sales);
 table('ht0',br,[['Branch','name'],['Jml CSR','csr'],['Sales Halo','sales'],['Target','tg'],['ACV to target','acv'],['Index','idx'],['Target index','tidx'],['Gap to target','gap']],k=>{st.b=st.b==k?'ALL':k;sync();render()},st.b);
 // per GraPARI (filter branch+unit)
 const rows=a.us.map(i=>{const n=a.per.get(i)||0,tg=hms(m).reduce((x,mm)=>x+H.tg[mm][i]*H.hk[mm]/24,0),csr=H.uc[i],hk=a.hk,acv=tg?n/tg*100:null,idx=csr?n/csr/hk:null,tidx=csr?tg/csr/hk:null;
  return{key:H.u[i],name:H.u[i],br:H.br[H.ub[i]],csr,sales:n,tg:Math.round(tg),acv,idx,tidx,gap:n-tg,
   html:`<td>${H.u[i]}</td><td style="text-align:left">${H.br[H.ub[i]]}</td><td>${csr}</td><td><b>${fi(n)}</b></td><td>${fi(Math.round(tg))}</td><td>${tg?hcol(acv,100):'–'}</td><td><b>${idx==null?'–':idx.toFixed(2)}</b></td><td>${tidx==null||!tg?'–':tidx.toFixed(2)}</td><td>${hgap(n-tg)}</td>`}});
 table('ht1',rows,[['GraPARI','name'],['Branch','br'],['Jml CSR','csr'],['Sales Halo','sales'],['Target','tg'],['ACV to target','acv'],['Index','idx'],['Target index','tidx'],['Gap to target','gap']],k=>{st.u=st.u==k?'ALL':k;sync();render()},st.u);
 // per CSR
 const c=new Map(),sel=new Set(a.us);
 for(const r of H.r){if(!(m=='all'||r[0]==m)||!sel.has(r[1])||r[2]<0)continue;const k=H.k[r[2]],e=c.get(k)||{n:0,u:new Map()};e.n+=r[3];e.u.set(r[1],(e.u.get(r[1])||0)+r[3]);c.set(k,e)}
 const cr=[...c].map(([k,e])=>{const x=S[k]||['','','','',''],u=[...e.u].sort((p,q)=>q[1]-p[1])[0][0],idx=e.n/a.hk;
  return{key:k,name:x[0],nik:k,jf:x[1],unit:H.u[u],br:H.br[H.ub[u]],sales:e.n,idx,
   html:`<td>${x[0]}</td><td style="text-align:left">${k}</td><td style="text-align:left">${x[1]}</td><td style="text-align:left">${H.u[u]}</td><td style="text-align:left">${H.br[H.ub[u]]}</td><td><b>${fi(e.n)}</b></td><td><b>${idx.toFixed(2)}</b></td>`}});
 table('ht2',cr,[['Nama CSR','name'],['NIK','nik'],['Job Function','jf'],['GraPARI','unit'],['Branch','br'],['Sales Halo','sales'],['Index / hari kerja','idx']]);
 // top 5 paket per branch
 {const ms_=hms(m);
 H.br.forEach((b,bi)=>{const cm=new Map();let tot=0;for(const r of H.p){if(!ms_.includes(r[0])||H.ub[r[1]]!=bi||!(st.u=='ALL'||H.u[r[1]]==st.u))continue;cm.set(r[2],(cm.get(r[2])||0)+r[3]);tot+=r[3]}
  const rows=[...cm].sort((x,y)=>y[1]-x[1]).slice(0,5).map(([d,n])=>({name:H.pk[d],n,sh:tot?n/tot*100:0}));
  $('hph'+bi).innerHTML=`<span class="ic">📍</span>${b} <span class="cj" style="font-weight:400">· ${fi(tot)} sales</span>`;
  EX['hp'+bi]={rows:rows.map((r,i)=>({no:i+1,name:r.name,n:r.n,sh:r.sh})),cols:[['No','no'],['Paket (new_offer)','name'],['Jumlah','n'],['% of total','sh']]};addXb('hp'+bi);
  const mx=Math.max(1,...rows.map(r=>r.sh));
  $('hp'+bi).innerHTML=rows.length?rows.map((r,i)=>{const cc=TBC[i%TBC.length];return`<div class="cr" style="grid-template-columns:minmax(140px,44%) 1fr 100px"><div class="cl" style="cursor:default;font-size:12.5px"><span class="cn">${i+1}</span>${r.name}</div><div class="ct"><div class="cb" style="width:${(r.sh/mx*100).toFixed(1)}%;background:linear-gradient(90deg,${cc[1]},${cc[0]})"></div></div><div class="cv"><b>${f1(r.sh)}%</b> <span class="cj">${fi(r.n)}</span></div></div>`}).join(''):'<p class="note">Tidak ada data.</p>'})}
 const un=a.n-cr.reduce((x,r)=>x+r.sales,0);
 $('hnote').textContent=`Klik baris Branch atau GraPARI untuk memfilter. Target dari sheet Target 2026 (New Sales); untuk bulan berjalan target dihitung pro-rata sesuai hari kerja berjalan (target × hari kerja ÷ 24). Index = Sales ÷ jumlah CSR GraPARI (SIAD Update, Frontliner) ÷ hari kerja (${a.hk}; bulan closing = 24 hari, bulan berjalan = Senin–Sabtu berjalan, Okt 1–20 = 17 hari). Index CSR = sales CSR ÷ hari kerja. ${un>0?fi(un)+' sales atas nama yang tidak terdaftar di SIAD dihitung di total tetapi tidak ditampilkan di tabel CSR. ':''}`;
}
async function exportHalo(){
 if(noXl())return;renderH();
 const wb=XLSX.utils.book_new(),add=(n,aoa)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(aoa),n);
 const m=st.hm,a=hagg(m),hp=hhp(),o=hp?hagg(m-1):null,rd=v=>v==null?'':Math.round(v*100)/100;
 add('Ringkasan',[['Laporan Sales Halo GraPARI Jabar'],...finfo().slice(1),['Rumus Index','Sales ÷ jumlah CSR GraPARI (SIAD Update) ÷ hari kerja; hari kerja bulan closing = 24'],[],['Metrik','Periode ini','Bulan lalu'],
  ['Sales Halo',a.n,hp?o.n:''],['Target',Math.round(a.tg),hp?Math.round(o.tg):''],['ACV to target (%)',rd(a.acv),hp?rd(o.acv):''],['Gap to target',Math.round(a.gap),hp?Math.round(o.gap):''],['Jumlah CSR',a.csr,hp?o.csr:''],['Hari kerja',a.hk,hp?o.hk:''],['Index',rd(a.idx),hp?rd(o.idx):''],['Target index',rd(a.tidx),hp?rd(o.tidx):'']]);
 [['ht0','Per Branch'],['ht1','Per GraPARI'],['ht2','Per CSR'],['hp0','Top paket Bandung'],['hp1','Top paket Cirebon'],['hp2','Top paket Soreang'],['hp3','Top paket Tasikmalaya']].forEach(([id,n])=>{const e=EX[id];if(e)add(n,aoaOf(e))});
 add('Data sales Halo',[['Bulan','GraPARI','Branch','NIK','Nama CSR','Sales Halo'],...H.r.filter(r=>(m=='all'||r[0]==m)&&hUOK(r[1])).map(r=>{const k=r[2]<0?'':H.k[r[2]];return[H.ms[r[0]],H.u[r[1]],H.br[H.ub[r[1]]],k,k&&S[k]?S[k][0]:'(tidak ada di SIAD)',r[3]]})]);
 add('Filter',[['Filter aktif'],...finfo()]);
 await saveFile('Sales_Halo_Jabar_'+hlbl().replace(/[^\w]+/g,'-')+'.xlsx',xlsxBlob(wb));
}


/* ===== Sales IndiHome module ===== */
/* data IH dimuat dari data/IH.json oleh loader.js */
IH.uc=IH.u.map(u=>VCS[u]||0);
IH.u.forEach((u,i)=>{if(!UBR.has(u))UBR.set(u,IH.br[IH.ub[i]])});
st.im=3;Object.assign(st.sort,{it0:['sales',-1],it1:['sales',-1],it2:['sales',-1]});
const ilbl=()=>st.im=='all'?IH.ms[0]+'–'+IH.ms[IH.ms.length-1]:IH.ms[st.im];
const ihp=()=>st.im!='all'&&st.im>0;
const ims=m=>m=='all'?IH.ms.map((_,i)=>i):[m];
const iHK=m=>ims(m).reduce((a,i)=>a+IH.hk[i],0);
const IUOK=i=>(st.b=='ALL'||IH.br[IH.ub[i]]==st.b)&&(st.u=='ALL'||IH.u[i]==st.u);
function iagg(m,unitF){
 const us=IH.u.map((_,i)=>i).filter(i=>(unitF||IUOK)(i)),sel=new Set(us);let n=0,c=0;const per=new Map();
 for(const r of IH.r){if(!(m=='all'||r[0]==m)||!sel.has(r[1]))continue;n+=r[3];c+=r[4]?r[3]:0;per.set(r[1],(per.get(r[1])||0)+r[3])}
 let tg=0,csr=0;for(const i of us){csr+=IH.uc[i];for(const mm of ims(m))tg+=IH.tg[mm][i]*IH.hk[mm]/24}
 const hk=iHK(m);return{n,c,pc:n?c/n*100:null,tg,csr,hk,acv:tg?c/tg*100:null,idx:csr&&hk?c/csr/hk:null,tidx:csr&&hk?tg/csr/hk:null,gap:c-tg,per,us}}
const ipct=(x,y)=>{if(x==null||!y)return null;return(x-y)/y*100};
const imom=(d)=>d==null?'–':`<span class="dl ${d>=0?'pos':'neg'}">${d>=0?'▲ +':'▼ -'}${Math.abs(d).toFixed(1)}%</span>`;
const icol=v=>`<span class="dl ${v>=100?'pos':'neg'}">${v==null?'–':f1(v)+'%'}</span>`;
const igap=g=>`<span class="dl ${g>=0?'pos':'neg'}">${g>=0?'+':'−'}${fi(Math.abs(Math.round(g)))}</span>`;
const ICOL=['#8DB8EA','#A38BE0','#F2A58A','#8FCDB0'];
const ISC={'Fallout':'#F2A58A','Unpaid':'#F0C27B','In Progress PC':'#8DB8EA','In Progress PI':'#7FB6D9','Provision Issued':'#8FCDB0','Pending Contract Approval':'#A38BE0','Demand':'#D7A3D2','Tidak diketahui':'#9FB7C6','Unblock':'#B5A5EE'};
function icomplete(){
 const groups=[['Jabar',null],...IH.br.map((b,i)=>[b,i])];
 const data=groups.map(([g,bi])=>IH.ms.map((_,m)=>iagg(m,i=>(bi==null||IH.ub[i]==bi)&&(st.u=='ALL'||IH.u[i]==st.u)).pc));
 EX.ic1={rows:groups.map(([g],gi)=>{const o={name:g};IH.ms.forEach((mm,m)=>o['m'+m]=data[gi][m]);return o}),cols:[['Level','name'],...IH.ms.map((mm,m)=>['%Complete '+mm,'m'+m])]};addXb('ic1');
 const W=900,H2=300,pl=40,pr=10,pt=30,pb=44,gw=(W-pl-pr)/groups.length,bw=Math.min(40,gw/(IH.ms.length+1.2)),Y=v=>pt+(H2-pt-pb)*(1-v/100);
 let g='';for(let k=0;k<=4;k++){const v=k*25,y=Y(v);g+=`<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" style="stroke:var(--bd)"/><text x="${pl-6}" y="${y+4}" text-anchor="end" font-size="11" style="fill:var(--mu)">${v}%</text>`}
 data.forEach((row,gi)=>{const cx=pl+gw*(gi+.5),x0=cx-bw*IH.ms.length/2;row.forEach((v,m)=>{if(v==null)return;const x=x0+m*bw,y=Y(v);g+=`<rect x="${x+2}" y="${y}" width="${bw-4}" height="${Math.max(2,H2-pb-y)}" rx="7" fill="${ICOL[m]}" opacity="${st.im=='all'||st.im==m?1:.5}"/><text x="${x+bw/2}" y="${y-6}" text-anchor="middle" font-size="11.5" font-weight="700" style="fill:var(--tx)">${v.toFixed(0)}%</text>`});
  g+=`<text x="${cx}" y="${H2-pb+22}" text-anchor="middle" font-size="13" font-weight="700" style="fill:var(--tx)">${groups[gi][0]}</text>`});
 $('ic1').innerHTML=`<svg viewBox="0 0 ${W} ${H2}" width="100%" style="display:block">${g}</svg><div class="lgd">${IH.ms.map((mm,m)=>`<span><span class="dot" style="background:${ICOL[m]}"></span>${mm}</span>`).join('')}<span>Angka = % order berstatus COMPLETED dari total order bulan tsb</span></div>`;
}
function ikendala(){
 const m=st.im,ms=ims(m);
 const cnt=(bf)=>{const c=new Map();for(const r of IH.a){if(!ms.includes(r[0])||!bf(r[1]))continue;const s=IH.st[r[2]];c.set(s,(c.get(s)||0)+r[3])}return c};
 const uok=i=>st.u=='ALL'||IH.u[i]==st.u;
 const cj=cnt(uok),tot=[...cj.values()].reduce((a,b)=>a+b,0);
 const rows=[...cj].sort((a,b)=>b[1]-a[1]).map(([n,v])=>({name:n,n:v,sh:v/tot*100}));
 EX.ic2={rows:rows.map((r,i)=>({no:i+1,name:r.name,n:r.n,sh:r.sh})),cols:[['No','no'],['Funneling aktif','name'],['Jumlah','n'],['% of total','sh']]};addXb('ic2');
 const mx=Math.max(1,...rows.map(r=>r.sh));
 $('ic2').innerHTML=rows.length?rows.map((r,i)=>{const c=ISC[r.name]||'#9FB7C6';return`<div class="cr"><div class="cl" style="cursor:default"><span class="cn">${i+1}</span>${r.name}</div><div class="ct"><div class="cb" style="width:${(r.sh/mx*100).toFixed(1)}%;background:linear-gradient(90deg,${c}66,${c})"></div></div><div class="cv"><b>${f1(r.sh)}%</b> <span class="cj">${fi(r.n)}</span></div></div>`}).join('')+`<p class="note">Order aktif = funneling selain COMPLETED dan CANCELLED. Total ${fi(tot)} order.</p>`:'<p class="note">Tidak ada kendala aktif.</p>';
 const sts=IH.st.filter(s=>[...IH.a].some(r=>IH.st[r[2]]==s&&ms.includes(r[0])));
 const brs=IH.br.map((b,bi)=>{const c=cnt(i=>IH.ub[i]==bi&&uok(i));return{name:b,c,t:[...c.values()].reduce((a,x)=>a+x,0)}});
 EX.ic3={rows:brs.map(b=>{const o={name:b.name,t:b.t};sts.forEach(s=>o[s]=b.c.get(s)||0);return o}),cols:[['Branch','name'],['Total aktif','t'],...sts.map(s=>[s,s])]};addXb('ic3');
 const mxt=Math.max(1,...brs.map(b=>b.t));
 $('ic3').innerHTML=brs.map(b=>`<div class="cr" style="grid-template-columns:minmax(110px,22%) 1fr 90px"><div class="cl" style="font-weight:700">${b.name}</div><div class="sk" style="width:${b.t/mxt*100}%">${sts.map(s=>{const v=b.c.get(s)||0;return v?`<i title="${s}: ${v}" style="width:${v/b.t*100}%;background:${ISC[s]||'#9FB7C6'}"></i>`:''}).join('')}</div><div class="cv"><b>${fi(b.t)}</b> <span class="cj">aktif</span></div></div>`).join('')+`<div class="lgd">${sts.map(s=>`<span><span class="dot" style="background:${ISC[s]||'#9FB7C6'}"></span>${s} ${fi(brs.reduce((a,b)=>a+(b.c.get(s)||0),0))}</span>`).join('')}</div>`;
}
function renderI(){
 const m=st.im,a=iagg(m),hp=ihp(),o=hp?iagg(m-1):null,pm=hp?IH.ms[m-1]:'';
 const kc=(el,t,v,sub)=>$(el).innerHTML=`<div class="t">${t} · ${ilbl()}</div><div class="v">${v}</div><div class="note">${sub}</div>`;
 const mom=(x,y)=>hp&&x!=null&&y?` · MoM ${imom(ipct(x,y))}`:'';
 kc('ik1','🌐 RE / PS IndiHome',`${fi(a.n)} / ${fi(a.c)}`,`Target ${fi(Math.round(a.tg))} (ACV dari PS)`+mom(a.idx,o&&o.idx));
 kc('ik2','🎯 ACV to target',`<span class="${a.acv>=100?'pos':'neg'}">${a.acv==null?'–':f1(a.acv)+'%'}</span>`,`Gap ${igap(a.gap)}`+(hp&&o.acv!=null&&a.acv!=null?` · MoM ${dl(dv(a.acv,o.acv))}`:''));
 kc('ik3','📈 Sales index / CSR / hari kerja',a.idx==null?'–':a.idx.toFixed(2),`Target index ${a.tidx==null?'–':a.tidx.toFixed(2)} · ${fi(a.csr)} CSR · ${a.hk} hari`+mom(a.idx,o&&o.idx));
 kc('ik4','✅ %Complete',a.pc==null?'–':f1(a.pc)+'%',`${fi(a.c)} dari ${fi(a.n)} order`+(hp&&o.pc!=null&&a.pc!=null?` · MoM ${dl(dv(a.pc,o.pc))}`:''));
 icomplete();ikendala();
 const mk=(x,hk,key,name,extra)=>{const prev=hp?iagg(m-1,x.unitF):null;return null};
 const row=(key,name,x,xp,pre)=>{const mm=hp&&xp&&xp.idx?ipct(x.idx,xp.idx):null;
  return{key,name,csr:x.csr,sales:x.n,ps:x.c,tg:Math.round(x.tg),acv:x.acv,idx:x.idx,tidx:x.tidx,gap:x.gap,mom:mm,pc:x.pc,
   html:pre+`<td>${x.csr}</td><td>${fi(Math.round(x.tg))}</td><td><b>${fi(x.n)}</b></td><td><b>${fi(x.c)}</b></td><td>${x.tg?icol(x.acv):'–'}</td><td><b>${x.idx==null?'–':x.idx.toFixed(2)}</b></td><td>${igap(x.gap)}</td><td>${hp?imom(mm):'–'}</td><td>${x.pc==null?'–':f1(x.pc)+'%'}</td>`}};
 const cols=pre=>[...pre,['Jml CSR','csr'],['Target','tg'],['RE','sales'],['PS','ps'],['ACV to target','acv'],['Index','idx'],['Gap to target','gap'],['MoM','mom'],['%Complete','pc']];
 const br=IH.br.map((b,bi)=>{const f=i=>IH.ub[i]==bi&&(st.u=='ALL'||IH.u[i]==st.u);return row(b,b,iagg(m,f),hp?iagg(m-1,f):null,`<td>${b}</td>`)}).filter(r=>r.csr||r.sales);
 table('it0',br,cols([['Branch','name']]),k=>{st.b=st.b==k?'ALL':k;sync();render()},st.b);
 const gr=a.us.map(i=>{const f=j=>j==i;return row(IH.u[i],IH.u[i],iagg(m,f),hp?iagg(m-1,f):null,`<td>${IH.u[i]}</td><td style="text-align:left">${IH.br[IH.ub[i]]}</td>`)});
 gr.forEach((r,j)=>r.br=IH.br[IH.ub[a.us[j]]]);
 table('it1',gr,cols([['GraPARI','name'],['Branch','br']]),k=>{st.u=st.u==k?'ALL':k;sync();render()},st.u);
 const sel=new Set(a.us),c=new Map(),cp=new Map();
 for(const r of IH.r){if(!sel.has(r[1])||r[2]<0)continue;const k=IH.k[r[2]];
  if(m=='all'||r[0]==m){const e=c.get(k)||{n:0,c:0,u:new Map()};e.n+=r[3];if(r[4])e.c+=r[3];e.u.set(r[1],(e.u.get(r[1])||0)+r[3]);c.set(k,e)}
  if(hp&&r[0]==m-1&&r[4])cp.set(k,(cp.get(k)||0)+r[3])}
 const cr=[...c].map(([k,e])=>{const x=S[k]||['','','','',''],u=[...e.u].sort((p,q)=>q[1]-p[1])[0][0],idx=e.c/a.hk,pv=cp.get(k),mm=hp&&pv?ipct(idx,pv/o.hk):null;
  return{key:k,name:x[0],nik:k,jf:x[1],unit:IH.u[u],br:IH.br[IH.ub[u]],sales:e.n,ps:e.c,idx,mom:mm,
   html:`<td>${x[0]}</td><td style="text-align:left">${k}</td><td style="text-align:left">${x[1]}</td><td style="text-align:left">${IH.u[u]}</td><td style="text-align:left">${IH.br[IH.ub[u]]}</td><td><b>${fi(e.n)}</b></td><td><b>${fi(e.c)}</b></td><td><b>${idx.toFixed(2)}</b></td><td>${hp?imom(mm):'–'}</td>`}});
 table('it2',cr,[['Nama CSR','name'],['NIK','nik'],['Job Function','jf'],['GraPARI','unit'],['Branch','br'],['RE','sales'],['PS','ps'],['Index / hari kerja','idx'],['MoM','mom']]);
 // top 5 paket per branch
 {const ms_=ims(m);
 IH.br.forEach((b,bi)=>{const cm=new Map();let tot=0;for(const r of IH.p){if(!ms_.includes(r[0])||IH.ub[r[1]]!=bi||!(st.u=='ALL'||IH.u[r[1]]==st.u))continue;cm.set(r[2],(cm.get(r[2])||0)+r[3]);tot+=r[3]}
  const rows=[...cm].sort((x,y)=>y[1]-x[1]).slice(0,5).map(([d,n])=>({name:IH.pk[d],n,sh:tot?n/tot*100:0}));
  $('iph'+bi).innerHTML=`<span class="ic">📍</span>${b} <span class="cj" style="font-weight:400">· ${fi(tot)} PS (complete)</span>`;
  EX['ip'+bi]={rows:rows.map((r,i)=>({no:i+1,name:r.name,n:r.n,sh:r.sh})),cols:[['No','no'],['Paket (product)','name'],['Jumlah','n'],['% of total','sh']]};addXb('ip'+bi);
  const mx=Math.max(1,...rows.map(r=>r.sh));
  $('ip'+bi).innerHTML=rows.length?rows.map((r,i)=>{const cc=TBC[i%TBC.length];return`<div class="cr" style="grid-template-columns:minmax(140px,44%) 1fr 100px"><div class="cl" style="cursor:default;font-size:12.5px"><span class="cn">${i+1}</span>${r.name}</div><div class="ct"><div class="cb" style="width:${(r.sh/mx*100).toFixed(1)}%;background:linear-gradient(90deg,${cc[1]},${cc[0]})"></div></div><div class="cv"><b>${f1(r.sh)}%</b> <span class="cj">${fi(r.n)}</span></div></div>`}).join(''):'<p class="note">Tidak ada data.</p>'})}
 const un=a.n-cr.reduce((x,r)=>x+r.sales,0);
 $('inote').textContent=`RE = jumlah order IndiHome NEW SALES per GraPARI (kolom Cek GraPARI); PS = jumlah order berstatus Completed (kolom funneling); Top 5 Paket hanya menghitung PS (Completed). Target dari sheet target; bulan berjalan pro-rata (target × hari kerja ÷ 24). ACV, Index, Gap, dan MoM dihitung dari PS (Completed). Index = PS ÷ jumlah CSR GraPARI (SIAD Update, Frontliner) ÷ hari kerja (${a.hk}; closing = 24 hari, Okt 1–22 = 19 hari Senin–Sabtu). MoM = perubahan PS per hari kerja (index) dibanding bulan sebelumnya. Nama CSR diambil dari SIAD Update berdasarkan NIK.${un>0?' '+fi(un)+' order atas NIK yang tidak terdaftar di SIAD dihitung di total, tidak ditampilkan di tabel CSR.':''}`;
}
async function exportIndi(){
 if(noXl())return;renderI();
 const wb=XLSX.utils.book_new(),add=(n,aoa)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(aoa),n);
 const m=st.im,a=iagg(m),hp=ihp(),o=hp?iagg(m-1):null,rd=v=>v==null?'':Math.round(v*100)/100;
 add('Ringkasan',[['Laporan Sales IndiHome GraPARI Jabar'],...finfo().slice(1),['Rumus Index','Sales ÷ jumlah CSR GraPARI (SIAD Update) ÷ hari kerja; closing = 24 hari'],[],['Metrik','Periode ini','MoM'],
  ['Sales IndiHome',a.n,hp?rd(ipct(a.idx,o.idx)):''],['Target',Math.round(a.tg),''],['ACV to target (%)',rd(a.acv),hp?rd(dv(a.acv,o.acv)):''],['Gap to target',Math.round(a.gap),''],['Jumlah CSR',a.csr,''],['Hari kerja',a.hk,''],['Index',rd(a.idx),hp?rd(ipct(a.idx,o.idx)):''],['Target index',rd(a.tidx),''],['%Complete',rd(a.pc),hp?rd(dv(a.pc,o.pc)):'']]);
 [['ic1','%Complete per bulan'],['ic2','Kendala aktif Jabar'],['ic3','Kendala aktif Branch'],['it0','Per Branch'],['it1','Per GraPARI'],['it2','Per CSR'],['ip0','Top paket Bandung'],['ip1','Top paket Cirebon'],['ip2','Top paket Soreang'],['ip3','Top paket Tasikmalaya']].forEach(([id,n])=>{const e=EX[id];if(e)add(n,aoaOf(e))});
 add('Data sales IndiHome',[['Bulan','GraPARI','Branch','NIK','Nama CSR','Jumlah order','Complete'],...IH.r.filter(r=>(m=='all'||r[0]==m)&&IUOK(r[1])).map(r=>{const k=r[2]<0?'':IH.k[r[2]];return[IH.ms[r[0]],IH.u[r[1]],IH.br[IH.ub[r[1]]],k,k&&S[k]?S[k][0]:'(tidak ada di SIAD)',r[3],r[4]?r[3]:0]})]);
 add('Filter',[['Filter aktif'],...finfo()]);
 await saveFile('Sales_IndiHome_Jabar_'+ilbl().replace(/[^\w]+/g,'-')+'.xlsx',xlsxBlob(wb));
}


/* ===== Sales ORBIT module ===== */
/* data OH dimuat dari data/OH.json oleh loader.js */
OH.uc=OH.u.map(u=>VCS[u]||0);
OH.u.forEach((u,i)=>{if(!UBR.has(u))UBR.set(u,OH.br[OH.ub[i]])});
st.om=3;Object.assign(st.sort,{ot0:['sales',-1],ot1:['sales',-1],ot2:['sales',-1]});
const olbl=()=>st.om=='all'?OH.ms[0]+'–'+OH.ms[OH.ms.length-1]:OH.ms[st.om];
const ohp=()=>st.om!='all'&&st.om>0;
const oms=m=>m=='all'?OH.ms.map((_,i)=>i):[m];
const oHK=m=>oms(m).reduce((a,i)=>a+OH.hk[i],0);
const OUOK=i=>(st.b=='ALL'||OH.br[OH.ub[i]]==st.b)&&(st.u=='ALL'||OH.u[i]==st.u);
function oagg(m,unitF){
 const us=OH.u.map((_,i)=>i).filter(i=>(unitF||OUOK)(i)),sel=new Set(us);let n=0;const per=new Map();
 for(const r of OH.r){if(!(m=='all'||r[0]==m)||!sel.has(r[1]))continue;n+=r[3];per.set(r[1],(per.get(r[1])||0)+r[3])}
 let tg=0,csr=0;for(const i of us){csr+=OH.uc[i];for(const mm of oms(m))tg+=OH.tg[mm][i]*OH.hk[mm]/24}
 const hk=oHK(m);return{n,tg,csr,hk,acv:tg?n/tg*100:null,idx:csr&&hk?n/csr/hk:null,gap:n-tg,per,us}}
function renderO(){
 const m=st.om,a=oagg(m),hp=ohp(),o=hp?oagg(m-1):null;
 const kc=(el,t,v,sub)=>$(el).innerHTML=`<div class="t">${t} · ${olbl()}</div><div class="v">${v}</div><div class="note">${sub}</div>`;
 const mom=(x,y)=>hp&&x!=null&&y?` · MoM ${imom(ipct(x,y))}`:'';
 kc('ok1','📶 Sales ORBIT',fi(a.n),`Target ${fi(Math.round(a.tg))}`+mom(a.idx,o&&o.idx));
 kc('ok2','🎯 ACV to target',`<span class="${a.acv>=100?'pos':'neg'}">${a.acv==null?'–':f1(a.acv)+'%'}</span>`,`Gap ${igap(a.gap)}`+mom(a.acv,o&&o.acv));
 kc('ok3','📈 Sales index / CSR / hari kerja',a.idx==null?'–':a.idx.toFixed(2),`${fi(a.csr)} CSR · ${a.hk} hari`+mom(a.idx,o&&o.idx));
 kc('ok4','👥 Jumlah CSR (SIAD)',fi(a.csr),`Sales ÷ CSR ÷ ${a.hk} hari kerja`);
 const row=(key,name,x,xp,pre)=>{const mm=hp&&xp&&xp.idx?ipct(x.idx,xp.idx):null;
  return{key,name,csr:x.csr,sales:x.n,tg:Math.round(x.tg),acv:x.acv,idx:x.idx,gap:x.gap,mom:mm,
   html:pre+`<td>${x.csr}</td><td><b>${fi(x.n)}</b></td><td>${fi(Math.round(x.tg))}</td><td>${x.tg?icol(x.acv):'–'}</td><td><b>${x.idx==null?'–':x.idx.toFixed(2)}</b></td><td>${igap(x.gap)}</td><td>${hp?imom(mm):'–'}</td>`}};
 const cols=pre=>[...pre,['Jml CSR','csr'],['Sales','sales'],['Target','tg'],['ACV to target','acv'],['Sales index','idx'],['Gap to target','gap'],['MoM','mom']];
 const br=OH.br.map((b,bi)=>{const f=i=>OH.ub[i]==bi&&(st.u=='ALL'||OH.u[i]==st.u);return row(b,b,oagg(m,f),hp?oagg(m-1,f):null,`<td>${b}</td>`)}).filter(r=>r.csr||r.sales);
 table('ot0',br,cols([['Branch','name']]),k=>{st.b=st.b==k?'ALL':k;sync();render()},st.b);
 const gr=a.us.map(i=>{const f=j=>j==i,r=row(OH.u[i],OH.u[i],oagg(m,f),hp?oagg(m-1,f):null,`<td>${OH.u[i]}</td><td style="text-align:left">${OH.br[OH.ub[i]]}</td>`);r.br=OH.br[OH.ub[i]];return r});
 table('ot1',gr,cols([['GraPARI','name'],['Branch','br']]),k=>{st.u=st.u==k?'ALL':k;sync();render()},st.u);
 const sel=new Set(a.us),c=new Map(),cp=new Map();
 for(const r of OH.r){if(!sel.has(r[1])||r[2]<0)continue;const k=OH.k[r[2]];
  if(m=='all'||r[0]==m){const e=c.get(k)||{n:0,u:new Map()};e.n+=r[3];e.u.set(r[1],(e.u.get(r[1])||0)+r[3]);c.set(k,e)}
  if(hp&&r[0]==m-1)cp.set(k,(cp.get(k)||0)+r[3])}
 const cr=[...c].map(([k,e])=>{const x=S[k]||['','','','',''],u=[...e.u].sort((p,q)=>q[1]-p[1])[0][0],idx=e.n/a.hk,pv=cp.get(k),mm=hp&&pv?ipct(idx,pv/o.hk):null;
  return{key:k,name:x[0],nik:k,jf:x[1],unit:OH.u[u],br:OH.br[OH.ub[u]],sales:e.n,idx,mom:mm,
   html:`<td>${x[0]}</td><td style="text-align:left">${k}</td><td style="text-align:left">${x[1]}</td><td style="text-align:left">${OH.u[u]}</td><td style="text-align:left">${OH.br[OH.ub[u]]}</td><td><b>${fi(e.n)}</b></td><td><b>${idx.toFixed(2)}</b></td><td>${hp?imom(mm):'–'}</td>`}});
 table('ot2',cr,[['Nama CSR','name'],['NIK','nik'],['Job Function','jf'],['GraPARI','unit'],['Branch','br'],['Sales','sales'],['Sales index / hari kerja','idx'],['MoM','mom']]);
 // top device per branch
 const ms=oms(m);
 OH.br.forEach((b,bi)=>{const cm=new Map();let tot=0;for(const r of OH.d){if(!ms.includes(r[0])||OH.ub[r[1]]!=bi||!(st.u=='ALL'||OH.u[r[1]]==st.u))continue;cm.set(r[2],(cm.get(r[2])||0)+r[3]);tot+=r[3]}
  const rows=[...cm].sort((x,y)=>y[1]-x[1]).map(([d,n])=>({name:OH.dv[d],n,sh:tot?n/tot*100:0}));
  $('odh'+bi).innerHTML=`<span class="ic">📍</span>${b} <span class="cj" style="font-weight:400">· ${fi(tot)} unit</span>`;
  EX['od'+bi]={rows:rows.map((r,i)=>({no:i+1,name:r.name,n:r.n,sh:r.sh})),cols:[['No','no'],['Device name','name'],['Jumlah','n'],['% of total','sh']]};addXb('od'+bi);
  const mx=Math.max(1,...rows.map(r=>r.sh));
  $('od'+bi).innerHTML=rows.length?rows.map((r,i)=>{const cc=TBC[i%TBC.length];return`<div class="cr" style="grid-template-columns:minmax(140px,44%) 1fr 100px"><div class="cl" style="cursor:default;font-size:12.5px"><span class="cn">${i+1}</span>${r.name}</div><div class="ct"><div class="cb" style="width:${(r.sh/mx*100).toFixed(1)}%;background:linear-gradient(90deg,${cc[1]},${cc[0]})"></div></div><div class="cv"><b>${f1(r.sh)}%</b> <span class="cj">${fi(r.n)}</span></div></div>`}).join(''):'<p class="note">Tidak ada data.</p>'});
 const un=a.n-cr.reduce((x,r)=>x+r.sales,0);
 $('onote').textContent=`Sales = jumlah unit perangkat ORBIT terjual per GraPARI (kolom CTP). Target dari sheet target; bulan berjalan pro-rata (target × hari kerja ÷ 24). Sales index = Sales ÷ jumlah CSR GraPARI (SIAD Update, Frontliner) ÷ hari kerja (${a.hk}; closing = 24 hari, Okt 1–22 = 19 hari Senin–Sabtu). MoM = perubahan sales per hari kerja dibanding bulan sebelumnya. Nama CSR dari SIAD Update berdasarkan NIK.${un>0?' '+fi(un)+' unit atas NIK yang tidak terdaftar di SIAD dihitung di total, tidak ditampilkan di tabel CSR.':''}`;
}
async function exportOrbit(){
 if(noXl())return;renderO();
 const wb=XLSX.utils.book_new(),add=(n,aoa)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(aoa),n);
 const m=st.om,a=oagg(m),hp=ohp(),o=hp?oagg(m-1):null,rd=v=>v==null?'':Math.round(v*100)/100;
 add('Ringkasan',[['Laporan Sales ORBIT GraPARI Jabar'],...finfo().slice(1),['Rumus Index','Sales ÷ jumlah CSR GraPARI (SIAD Update) ÷ hari kerja; closing = 24 hari'],[],['Metrik','Periode ini','MoM (%)'],
  ['Sales ORBIT',a.n,hp?rd(ipct(a.idx,o.idx)):''],['Target',Math.round(a.tg),''],['ACV to target (%)',rd(a.acv),hp?rd(ipct(a.acv,o.acv)):''],['Gap to target',Math.round(a.gap),''],['Jumlah CSR',a.csr,''],['Hari kerja',a.hk,''],['Sales index',rd(a.idx),hp?rd(ipct(a.idx,o.idx)):'']]);
 [['ot0','Per Branch'],['ot1','Per GraPARI'],['ot2','Per CSR'],['od0','Top device Bandung'],['od1','Top device Cirebon'],['od2','Top device Soreang'],['od3','Top device Tasikmalaya']].forEach(([id,n])=>{const e=EX[id];if(e)add(n,aoaOf(e))});
 add('Data sales ORBIT',[['Bulan','GraPARI','Branch','NIK','Nama CSR','Jumlah unit'],...OH.r.filter(r=>(m=='all'||r[0]==m)&&OUOK(r[1])).map(r=>{const k=r[2]<0?'':OH.k[r[2]];return[OH.ms[r[0]],OH.u[r[1]],OH.br[OH.ub[r[1]]],k,k&&S[k]?S[k][0]:'(tidak ada di SIAD)',r[3]]})]);
 add('Filter',[['Filter aktif'],...finfo()]);
 await saveFile('Sales_ORBIT_Jabar_'+olbl().replace(/[^\w]+/g,'-')+'.xlsx',xlsxBlob(wb));
}

/* ===== CAPS module ===== */
/* data CP dimuat dari data/CP.json oleh loader.js */
CP.u.forEach(u=>{if(!UBR.has(u)&&CP.r.some(r=>CP.u[r[4]]==u&&r[3]>=0))UBR.set(u,CP.br[(CP.r.find(r=>CP.u[r[4]]==u&&r[3]>=0))[3]])});
CP.t={"GraPARI Bandung Elektronik Center":17.837134,"GraPARI Banjar":18.69813,"GraPARI Bantarkalong":0.849915,"GraPARI Ciamis":2.549745,"GraPARI Cianjur":6.795099,"GraPARI Ciledug Cirebon":4.250025,"GraPARI Cimahi":60.306502,"GraPARI Cirebon":49.300286,"GraPARI Cirebon Super Blok":43.350251,"GraPARI Dago":5.945711,"GraPARI Bojongsoang":3.480799,"GraPARI Ekstensi Cipanas":1.698775,"GraPARI Garut":32.29677,"GraPARI Indramayu":7.650044,"GraPARI Jatibarang":1.0,"GraPARI Kuningan":5.10003,"GraPARI Lembang":1.0,"GraPARI Lembong":49.264467,"GraPARI Majalaya":4.350999,"GraPARI Majalengka":8.701999,"GraPARI Metro Trade Center Bandung":5.096324,"GraPARI Miko Mall Bandung":35.674269,"GraPARI Padalarang":34.824882,"GraPARI Pamanukan":4.250025,"GraPARI Pangandaran":8.49915,"GraPARI Rancaekek":26.976196,"GraPARI Singaparna":1.0,"GraPARI Soreang":6.091399,"GraPARI Subang":0.850005,"GraPARI Sumber":3.40002,"GraPARI Sumedang":3.480799,"GraPARI Supratman":43.318755,"GraPARI Tasikmalaya":53.544646,"GraPARI Trans Studio Mall Bandung":17.837134,"GraPARI Ujung Berung":43.318755,"GraPARI Sukanagara":1.0,"GraPARI Pamengpeuk":1.0};CP.tb={"Bandung": 323.917808, "Cirebon": 119.150685, "Soreang": 53.082192, "Tasikmalaya": 118.438356};
CP.tn={"GraPARI Bandung Elektronik Center": 19.0, "GraPARI Banjar": 12.0, "GraPARI Bantarkalong": 1.0, "GraPARI Ciamis": 4.0, "GraPARI Cianjur": 6.0, "GraPARI Ciledug Cirebon": 7.0, "GraPARI Cimahi": 60.0, "GraPARI Cirebon": 42.0, "GraPARI Cirebon Super Blok": 16.0, "GraPARI Dago": 15.0, "GraPARI Bojongsoang": 6.0, "GraPARI Ekstensi Cipanas": 3.0, "GraPARI Garut": 31.0, "GraPARI Indramayu": 6.0, "GraPARI Jatibarang": 1.0, "GraPARI Kuningan": 6.0, "GraPARI Lembang": 1.0, "GraPARI Lembong": 88.0, "GraPARI Majalaya": 5.0, "GraPARI Majalengka": 13.0, "GraPARI Metro Trade Center Bandung": 6.0, "GraPARI Miko Mall Bandung": 44.0, "GraPARI Padalarang": 22.0, "GraPARI Pamanukan": 1.0, "GraPARI Pangandaran": 2.0, "GraPARI Rancaekek": 34.0, "GraPARI Singaparna": 1.0, "GraPARI Soreang": 8.0, "GraPARI Subang": 2.0, "GraPARI Sumber": 5.0, "GraPARI Sumedang": 9.0, "GraPARI Supratman": 37.0, "GraPARI Tasikmalaya": 52.0, "GraPARI Trans Studio Mall Bandung": 28.0, "GraPARI Ujung Berung": 71.0, "GraPARI Sukanagara": 1.0, "GraPARI Pamengpeuk": 1.0};CP.tbn={"Bandung": 401.0, "Cirebon": 86.0, "Soreang": 75.0, "Tasikmalaya": 104.0};CP.pr=25/30;
const cpT=v=>(st.cm==3||st.cm==4)&&v!=null?(st.cm==4?v*CP.pr:v):null;
st.cm=4;Object.assign(st.sort,{cp1:['n',-1],cp2:['n',-1],cp3:['n',-1],cp4:['n',-1],cp5:['n',-1],cp6:['n',-1],cp7:['n',-1],cp8:['n',-1],cp9:['n',-1]});
const cpC=r=>st.cm=='all'?r[0]<5:r[0]==st.cm,cpP=r=>st.cm==4?r[0]==5:(st.cm!='all'&&st.cm>0&&r[0]==st.cm-1),cphp=()=>st.cm!='all'&&st.cm>0,cpPL=()=>CP.ms[st.cm==4?5:st.cm-1];
const cpl=()=>st.cm=='all'?CP.ms.slice(0,5).join(' + '):CP.ms[st.cm];
const cpUF=r=>st.u=='ALL'||CP.u[r[4]]==st.u;
const cpBT=r=>st.b=='ALL'||CP.br[r[2]]==st.b,cpBG=r=>st.b=='ALL'||CP.br[r[3]]==st.b;
const cpNon=r=>r[3]<0,cpGra=r=>r[3]>=0;
function cpagg(rs){let d=0,m=0;for(const r of rs){if(r[1])m++;else d++}const n=d+m;return{d,m,n,rr:n?m/n*100:null}}
const cptm=v=>v==null?'–':`<span class="${v>=0?'':''}">${v>=0?'+':''}${v.toFixed(1)}%</span>`;
function cpm(rs,tg){const hasT=arguments.length>1;const cur=rs.filter(cpC),prv=rs.filter(cpP),a=cpagg(cur),o=cpagg(prv),hp=cphp();
 const mom=hp?dv(a.rr,o.rr):null,tm=hp&&o.n?(a.n-o.n)/o.n*100:null,tv=hasT?cpT(tg):null,gap=tv!=null?a.d-tv:null;
 const tc=hasT?`<td>${tv==null?'–':f1(tv)}</td><td>${gap==null?'–':`<span class="dl ${gap>0?'neg':'pos'}">${gap>0?'+':''}${gap.toFixed(1)}</span>`}</td>`:'';
 return{do:a.d,mo:a.m,n:a.n,rr:a.rr,prr:hp?o.rr:null,mom,tmom:tm,t:tv,gap,
 html:`<td>${fi(a.n)}</td><td>${fi(a.m)}</td><td>${fi(a.d)}</td>${tc}<td><b>${a.rr==null?'–':f1(a.rr)+'%'}</b></td><td>${hp&&o.rr!=null?f1(o.rr)+'%':'–'}</td><td>${dl(mom)}</td><td>${cptm(tm)}</td>`}}
const CPTCOLS=[['Target','t'],['Gap to Target','gap']];
const CPCOLS=[['Total WO','n'],['Total MO','mo'],['Total CAPS','do'],['%RR','rr'],['%RR bln lalu','prr'],['MoM %RR','mom'],['MoM Total WO (%)','tmom']];
function cpmode(a){const m=new Map();a.forEach(x=>m.set(x,(m.get(x)||0)+1));let b=null,c=-1;m.forEach((v,k)=>{if(v>c){c=v;b=k}});return b}
function cptab(id,rs,keyf,namef,o){o=o||{};
 const rows=[...group(rs,keyf)].map(([k,g])=>{const m=o.tgt?cpm(g,o.tgt(k)):cpm(g);const br=o.br?o.br(g):null;return{key:String(k),name:namef(k),br,...m,html:`<td>${namef(k)}</td>`+(o.br?`<td style="text-align:left">${br}</td>`:'')+m.html}}).filter(r=>r.do+r.mo>0||(o.keep));
 table(id,rows,[[o.lab,'name'],...(o.br?[['Branch','br']]:[]),...(o.tgt?[...CPCOLS.slice(0,3),...(st.cm==4?[['Target (pro-rata '+Math.round(CP.pr*30)+'/30)','t'],['Gap to Target','gap']]:CPTCOLS),...CPCOLS.slice(3)]:CPCOLS)],o.click,o.sel);
 if(o.tot!==false){const tt=o.tgt?rows.reduce((x,r)=>x+(r.t||0),0):0,m=o.tgt?cpm(rs,rows.some(r=>r.t!=null)?(st.cm==4?tt/CP.pr:tt):null):cpm(rs),t={key:'Total',name:'Total',br:'',...m};EX[id].rows.push(t);const tb=$(id).querySelector('tbody');if(tb)tb.insertAdjacentHTML('beforeend',`<tr style="font-weight:700;border-top:2px solid var(--bd)"><td>Total</td>${o.br?'<td></td>':''}${m.html}</tr>`)}
 return rows}

const CPBC=[['#8DB8EA','#CBE0F6'],['#A38BE0','#D3C9F2'],['#F2A58A','#F9D5C7'],['#B5A5EE','#DDD7F8'],['#9FB7C6','#D2DEE6'],['#7FB6D9','#C5DFEE'],['#D7A3D2','#EFD6EC'],['#8FCDB0','#CDEADB'],['#F0C27B','#F8E2BB'],['#6A55C8','#B9AEE8']];
function cpTop3(){const T=CP.top||[],tot=T.reduce((a,x)=>a+x[1],0);EX['cp8']={rows:T.map((x,i)=>({no:i+1,name:x[0],n:x[1],pc:x[2]})),cols:[['No','no'],['Alasan','name'],['Jumlah','n'],['%','pc']]};addXb('cp8');
 if(!T.length){$('cp8').innerHTML='<p class="note">Tidak ada data.</p>';return}
 const mx=Math.max(1,...T.map(x=>x[2]));
 $('cp8').innerHTML=`<div class="lg" style="margin:0 0 6px"><span>Sumber: sheet Top CAPS · ${CP.ms[4]} · total ${fi(tot)} CAPS (level Jabar, tidak ikut filter bulan/branch/GraPARI)</span></div>`+T.map((x,i)=>{const c=CPBC[i%CPBC.length];return`<div class="cr"><div class="cl"><span class="cn">${i+1}</span>${x[0]}</div><div class="ct"><div class="cb" style="width:${(x[2]/mx*100).toFixed(1)}%;background:linear-gradient(90deg,${c[1]},${c[0]})"></div></div><div class="cv"><b>${f1(x[2])}%</b> <span class="cj">${fi(x[1])}</span></div></div>`}).join('')}
function cpbars(id,rs,fi_,lab,labs,pal,top){
 const cur=rs.filter(cpC),prv=rs.filter(cpP),hp=cphp(),ct=cur.length,pt=prv.length;
 const gc=group(cur,r=>r[fi_]),gp=group(prv,r=>r[fi_]);
 let rows=[...gc.keys()].map(k=>{const n=gc.get(k).length,pn=(gp.get(k)||[]).length,pc=ct?n/ct*100:0,pp=hp&&pt?pn/pt*100:null,mom=hp&&pp!=null?pc-pp:null;
  const nm=k<0?'(tidak tercatat)':labs[k];return{key:String(k),name:nm,n,pc,pn:hp?pn:null,pp,mom,dn:hp?n-pn:null}}).sort((a,b)=>b.n-a.n).slice(0,top||10);
 EX[id]={rows:rows.map((r,i)=>({...r,no:i+1})),cols:[['No','no'],[lab,'name'],['Jumlah','n'],['% of total','pc'],['Jumlah bln lalu','pn'],['% bln lalu','pp'],['MoM %','mom'],['MoM jumlah','dn']]};addXb(id);
 if(!rows.length){$(id).innerHTML='<p class="note">Tidak ada data.</p>';return}
 const mx=Math.max(1,...rows.map(r=>Math.max(r.pc,r.pp||0)));
 $(id).innerHTML=`<div class="lg" style="margin:0 0 6px"><span><span class="dot" style="background:#8DB8EA"></span>Bulan terpilih (${cpl()})</span>${hp?'<span><span class="cmk"></span>Posisi bulan lalu ('+cpPL()+')</span>':''}<span>% of total dari ${fi(ct)} ${pal?'DO':'MO'}</span></div>`+
 rows.map((r,i)=>{const c=CPBC[i%CPBC.length];return`<div class="cr"><div class="cl"><span class="cn">${i+1}</span>${r.name}</div><div class="ct"><div class="cb" style="width:${(r.pc/mx*100).toFixed(1)}%;background:linear-gradient(90deg,${c[1]},${c[0]})"></div>${r.pp!=null?`<i class="cm" style="left:${(r.pp/mx*100).toFixed(1)}%" title="${cpPL()}: ${f1(r.pp)}%"></i>`:''}</div><div class="cv"><b>${f1(r.pc)}%</b> <span class="cj">${fi(r.n)}</span>${r.mom!=null?` ${dl(r.mom)}<span class="cj"> ${r.dn>=0?'+':''}${r.dn}</span>`:''}</div></div>`}).join('')}
function cptop(id,rs,fi_,lab,labs,ttl){
 const cur=rs.filter(cpC),prv=rs.filter(cpP),hp=cphp(),ct=cur.length,pt=prv.length;
 const gc=group(cur,r=>r[fi_]),gp=group(prv,r=>r[fi_]);
 const keys=new Set([...gc.keys(),...(hp?gp.keys():[])]);
 const rows=[...keys].map(k=>{const n=(gc.get(k)||[]).length,pn=(gp.get(k)||[]).length,pc=ct?n/ct*100:null,pp=hp&&pt?pn/pt*100:null,mom=hp?dv(pc,pp):null,dn=hp?n-pn:null;
  const nm=k<0?'(tidak tercatat)':labs[k];
  return{key:String(k),name:nm,n,pc,pn:hp?pn:null,pp,mom,dn,html:`<td style="text-align:left;white-space:normal">${nm}</td><td>${fi(n)}</td><td><b>${pc==null?'–':f1(pc)+'%'}</b></td><td>${hp?fi(pn):'–'}</td><td>${pp==null?'–':f1(pp)+'%'}</td><td>${dl(mom)}</td><td>${dn==null?'–':(dn>=0?'+':'')+dn}</td>`}}).filter(r=>r.n>0||r.pn>0);
 table(id,rows,[[lab,'name'],['Jumlah','n'],['% of total','pc'],['Jumlah bln lalu','pn'],['% bln lalu','pp'],['MoM %','mom'],['MoM jumlah','dn']]);
 const m={key:'Total',name:'Total',n:ct,pc:ct?100:null,pn:hp?pt:null,pp:hp&&pt?100:null,mom:null,dn:hp?ct-pt:null};EX[id].rows.push(m);
 const tb=$(id).querySelector('tbody');if(tb)tb.insertAdjacentHTML('beforeend',`<tr style="font-weight:700;border-top:2px solid var(--bd)"><td>Total</td><td>${fi(ct)}</td><td>100%</td><td>${hp?fi(pt):'–'}</td><td>${hp?'100%':'–'}</td><td>–</td><td>${hp?(ct-pt>=0?'+':'')+(ct-pt):'–'}</td></tr>`)}
function cpkpi(el,t,v,pv,isRR){const hp=cphp();let m='';if(hp&&v!=null&&pv!=null){m=isRR?dl(v-pv):cptm(pv?(v-pv)/pv*100:null)}
 $(el).innerHTML=`<div class="t">${t} · ${cpl()}</div><div class="v">${v==null?'–':isRR?f1(v)+'%':fi(v)} <span style="font-size:15px">${m?m+' MoM':''}</span></div>${hp&&pv!=null?`<div class="note">${cpPL()}: ${isRR?f1(pv)+'%':fi(pv)}</div>`:''}`}
function cpBrList(){const g=cpscope();if(st.u!='ALL'){const b=[...new Set(g.map(r=>r[3]))];return b.length?b:[0]}return st.b!='ALL'?[CP.br.indexOf(st.b)]:CP.br.map((_,i)=>i)}
function cpGrid(id,kind){const g=cpscope(),L=cpBrList();
 $(id).innerHTML='<div class="cg">'+L.map(b=>`<div class="card"><h2>${st.u!='ALL'?st.u:'Branch '+CP.br[b]}</h2><div id="${id}_${b}"></div></div>`).join('')+'</div>';
 L.forEach(b=>{const rs=g.filter(r=>r[3]==b);if(kind=='rg')cpbars(id+'_'+b,rs.filter(r=>r[1]==0),13,'Reason CAPS',CP.rg,1,3);else cpbars(id+'_'+b,rs.filter(r=>r[1]==1),6,'Paket Retensi',CP.pk,0,3)})}
function cpPrep(){const g=cpscope(),hp=cphp();
 const one=(k,name,x)=>{const c=x.filter(cpC),p=x.filter(cpP),mo=c.filter(r=>r[1]).length,pt=c.filter(r=>r[12]==1).length,pmo=p.filter(r=>r[1]).length,ppt=p.filter(r=>r[12]==1).length,pc=mo?pt/mo*100:null,ppc=hp&&pmo?ppt/pmo*100:null,mom=hp&&ppt?(pt-ppt)/ppt*100:null,dpc=pc!=null&&ppc!=null?pc-ppc:null;
  return{key:k,name,n:c.length,mo,pt,pc,ppt:hp?ppt:null,ppc,mom,dpc,html:`<td>${name}</td><td>${fi(c.length)}</td><td>${fi(mo)}</td><td><b>${fi(pt)}</b></td><td><b>${pc==null?'–':f1(pc)+'%'}</b></td><td>${hp?fi(ppt):'–'}</td><td>${ppc==null?'–':f1(ppc)+'%'}</td><td>${cptm(mom)}</td><td>${dl(dpc)}</td>`}};
 const L=cpBrList(),rows=L.map(b=>one(String(b),CP.br[b],g.filter(r=>r[3]==b))).filter(r=>r.n||r.ppt);
 table('cpq',rows,[['Branch','name'],['Total WO','n'],['Total MO','mo'],['Prepaid taker','pt'],['%Prepaid dari MO','pc'],['Prepaid bln lalu','ppt'],['%Prepaid bln lalu','ppc'],['MoM prepaid taker','mom'],['MoM %Prepaid','dpc']]);
 if(L.length>1){const t=one('Total','Total',g);EX['cpq'].rows.push(t);$('cpq').querySelector('tbody').insertAdjacentHTML('beforeend',`<tr style="font-weight:700;border-top:2px solid var(--bd)">${t.html}</tr>`)}}
function cpProf(){const g=cpscope().filter(r=>r[1]==0&&cpC(r)),L=cpBrList(),hasJ=L.length>1;
 [[8,CP.los],[9,CP.arpu],[10,CP.pt],[11,CP.sg]].forEach(([fx,labs],ti)=>{const id='cpf'+ti,tot=L.map(b=>g.filter(r=>r[3]==b).length),tj=g.length;
  const keys=[...new Set(g.map(r=>r[fx]))];
  const rows=keys.map(k=>{const o={key:String(k),name:k<0?'(tidak tercatat)':labs[k]};let h=`<td>${o.name}</td>`;L.forEach((b,i)=>{const n=g.filter(r=>r[3]==b&&r[fx]==k).length,v=tot[i]?n/tot[i]*100:0;o['b'+b]=v;h+=`<td title="${fi(n)} CAPS">${f1(v)}%</td>`});
   const nj=g.filter(r=>r[fx]==k).length;o.n=nj;o.j=tj?nj/tj*100:0;if(hasJ)h+=`<td title="${fi(nj)} CAPS"><b>${f1(o.j)}%</b></td>`;o.html=h;return o});
  rows.forEach(o=>o.ord=+o.key<0?99:+o.key);if(fx==8||fx==9){rows.sort((a,b)=>a.ord-b.ord);st.sort[id]=st.sort[id]||['ord',1]}
  table(id,rows,[['Kategori','name'],...L.map(b=>[(st.u!='ALL'?st.u.replace('GraPARI ',''):CP.br[b])+' ('+fi(tot[L.indexOf(b)])+')','b'+b]),...(hasJ?[['Jabar ('+fi(tj)+')','j']]:[])])})}
function cpscope(){return CP.r.filter(r=>cpGra(r)&&cpUF(r)&&cpBG(r))}

function cpMomSvg(G,fmt,shared,hp,GR,RD){
 const W=560,H=270,L=10,R=10,BASE=H-40,gw=(W-L-R)/G.length,bw=Math.min(46,gw*.32),LN='#5b5470',TX='#3b3550';
 const vals=G.flatMap(g=>[g.a,g.b]).filter(v=>v!=null),lo=Math.min(...vals),hi=Math.max(...vals),sp=(hi-lo)||1;
 const hh=(v,m)=>v==null?0:shared?60+(v-lo)/sp*95:Math.max(55,60+95*(v-0.7*m)/(0.3*m||1));
 let s=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;font-family:inherit">`;
 G.forEach((g,i)=>{const cx=L+gw*i+gw/2,m=Math.max(g.a||0,g.b||0),xg=cx-bw-2,xr=hp?cx+2:cx-bw/2,hg=hh(g.a,m),hr=hh(g.b,m),yg=BASE-hg,yr=BASE-hr,sel=g.sel?'font-weight:700':'';
  if(hp){s+=`<rect x="${xg}" y="${yg}" width="${bw}" height="${hg}" fill="${g.ga||GR}"><title>${g.name} · ${g.pl}: ${fmt(g.a)}</title></rect><text x="${xg+bw/2}" y="${yg-6}" text-anchor="middle" font-size="12" fill="${TX}">${fmt(g.a)}</text>`}
  s+=`<rect x="${xr}" y="${yr}" width="${bw}" height="${hr}" fill="${g.gb||RD}"><title>${g.name} · ${g.cl}: ${fmt(g.b)}</title></rect><text x="${xr+bw/2}" y="${yr-6}" text-anchor="middle" font-size="12" fill="${TX}">${fmt(g.b)}</text>`;
  const x1=(hp?xg:xr)-8,x2=xr+bw+8,by=BASE-18;
  s+=`<g transform="rotate(-9 ${cx} ${by})"><line x1="${x1}" x2="${x2}" y1="${by}" y2="${by}" stroke="#fff" stroke-width="8"/><line x1="${x1}" x2="${x2}" y1="${by-5}" y2="${by-5}" stroke="#9a93a8" stroke-width="1.2"/><line x1="${x1}" x2="${x2}" y1="${by+5}" y2="${by+5}" stroke="#9a93a8" stroke-width="1.2"/></g>`;
  if(hp&&g.mom!=null){const top=Math.min(yg,yr)-24,yb=Math.max(22,top-22),lg=xg+bw/2,lr=xr+bw/2,neg=g.mom<0,t=(g.mom>=0?'+':'−')+Math.abs(g.mom).toFixed(1).replace('.',',')+'%';
   s+=`<path d="M${lg} ${yg-22} V${yb} H${lr} V${yr-24}" fill="none" stroke="${LN}" stroke-width="1.3"/><path d="M${lr-5} ${yr-30} L${lr+5} ${yr-30} L${lr} ${yr-21} Z" fill="${LN}"/><ellipse cx="${cx}" cy="${yb}" rx="34" ry="12" fill="${neg?'#fde8ea':'#e3f6ec'}" stroke="${neg?'#c0392b':'#1d8a55'}" stroke-width="1.2"/><text x="${cx}" y="${yb+4.5}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${neg?'#c0392b':'#1d8a55'}">${t}</text>`}
  s+=`<text x="${cx}" y="${BASE+20}" text-anchor="middle" font-size="12.5" fill="${TX}" style="${sel}">${g.name}</text>`});
 return s+`<line x1="${L}" x2="${W-R}" y1="${BASE}" y2="${BASE}" stroke="#c9c4d6" stroke-width="1.5"/></svg>`}
function cptrend(){
 const hp=cphp(),base=CP.r.filter(cpGra),pl=hp?cpPL():'',cl=st.cm=='all'?'Total '+CP.ms[0].split(' ')[0]+'–'+CP.ms[4]:cpl();
 const ag=rs=>{const c=cpagg(rs.filter(cpC)),p=cpagg(rs.filter(cpP));return{c,p}};
 let grp=[],LB;
 if(st.u!='ALL'){const ur=base.filter(r=>CP.u[r[4]]==st.u),bi=cpmode(ur.map(r=>r[3]));grp=[[st.u.replace('GraPARI ',''),ur,1],[CP.br[bi],base.filter(r=>r[3]==bi),0],['Jabar',base,0]];LB=st.u}
 else if(st.b!='ALL'){const bi=CP.br.indexOf(st.b),br=base.filter(r=>r[3]==bi),us=[...group(br.filter(cpC),r=>r[4])].sort((x,y)=>y[1].length-x[1].length).slice(0,6).map(x=>x[0]);grp=[...us.map(u=>[CP.u[u].replace('GraPARI ',''),br.filter(r=>r[4]==u),0]),['Br. '+st.b,br,1]];LB='Branch '+st.b}
 else{grp=[...CP.br.map((b,i)=>[b,base.filter(r=>r[3]==i),0]),['Jabar',base,1]];LB='Jabar'}
 const A=grp.map(([n,rs,sel])=>({n,sel,...ag(rs)}));
 const GW=A.map(x=>({name:x.n,sel:x.sel,a:hp?x.p.n:null,b:x.c.n,mom:hp&&x.p.n?(x.c.n-x.p.n)/x.p.n*100:null,pl,cl}));
 const GR=A.map(x=>({name:x.n,sel:x.sel,a:hp?x.p.rr:null,b:x.c.rr,mom:hp&&x.p.rr!=null&&x.c.rr!=null?x.c.rr-x.p.rr:null,pl,cl}));
 const leg=(GR,RD)=>`<span style="display:inline-flex;gap:14px;font-size:12px;color:#6B7089">${hp?`<span><span style="display:inline-block;width:12px;height:12px;background:${GR};border-radius:3px;vertical-align:-1px"></span> ${pl}</span>`:''}<span><span style="display:inline-block;width:12px;height:12px;background:${RD};border-radius:3px;vertical-align:-1px"></span> ${cl}</span></span>`;
 const card=(t,sv,GR,RD)=>`<div style="flex:1 1 420px;min-width:320px;background:linear-gradient(160deg,${RD}14,#fff 60%);border:1px solid ${RD}33;border-radius:14px;padding:12px 14px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><div style="font-weight:700;font-size:15px;color:#3b3550">${t}</div>${leg(GR,RD)}</div>${sv}</div>`;
 const fw=v=>v==null?'–':fi(Math.round(v)),fr=v=>v==null?'–':f1(v)+'%';
 $('cptr').innerHTML=`<h2 style="margin:0 0 4px">📊 MoM WO & %RR – ${LB}</h2><div style="font-size:12px;color:#9a93a8;margin-bottom:10px">${hp?`${cl} dibanding ${pl} (tanggal yang sama)`:'Pilih satu bulan untuk melihat MoM'} · MoM WO = % perubahan jumlah WO · MoM %RR = selisih %RR · sumbu dipotong (tinggi batang bukan skala penuh)</div><div style="display:flex;gap:14px;flex-wrap:wrap">`+card('MoM WO per '+(st.u!='ALL'?'GraPARI':st.b!='ALL'?'GraPARI':'Branch'),cpMomSvg(GW,fw,false,hp,'#d9d3fc','#8b7cf6'),'#d9d3fc','#8b7cf6')+card('MoM %RR per '+(st.u!='ALL'?'GraPARI':st.b!='ALL'?'GraPARI':'Branch'),cpMomSvg(GR,fr,true,hp,'#bfe9e2','#2bb5a0'),'#bfe9e2','#2bb5a0')+'</div>';
}
function renderCP(){cptrend();
 const g=cpscope(),m=cpm(g),hp=cphp(),o=cpagg(g.filter(cpP)),a=cpagg(g.filter(cpC));
 cpkpi('ck1','📋 Total WO',a.n,o.n);cpkpi('ck2','🔁 Total MO',a.m,o.m);cpkpi('ck3','📉 Total CAPS',a.d,o.d);cpkpi('ck4','🎯 %RR',a.rr,o.rr,true);
 cptab('cp6',CP.r.filter(r=>cpGra(r)&&cpUF(r)),r=>r[3],k=>CP.br[k],{lab:'Branch',tgt:k=>st.u=='ALL'?(st.cm==4?CP.tbn:CP.tb)[CP.br[k]]:null,click:k=>{const b=CP.br[+k];st.b=st.b==b?'ALL':b;sync();render()},sel:st.b=='ALL'?null:String(CP.br.indexOf(st.b))});
 const bk=f=>g=>CP.br[cpmode(g.map(f))];
 cptab('cp5',g,r=>r[4],k=>CP.u[k],{lab:'GraPARI',tgt:k=>(st.cm==4?CP.tn:CP.t)[CP.u[k]],br:bk(r=>r[3]),click:k=>{const u=CP.u[+k];st.u=st.u==u?'ALL':u;sync();render()},sel:st.u=='ALL'?null:String(CP.u.indexOf(st.u))});
 {const g=cpscope();$('cpjh').textContent='Top 3 Paket Retensi & Top 3 Reason CAPS – '+(st.u!='ALL'?st.u:st.b!='ALL'?'Branch '+st.b:'Jabar');cpbars('cpj1',g.filter(r=>r[1]==1),6,'Paket Retensi',CP.pk,0,3);cpbars('cpj2',g.filter(r=>r[1]==0),13,'Reason CAPS',CP.rg,1,3)}
 cpGrid('cp8','rg');cpGrid('cp7','pk');cpPrep();cpProf();
 const q=$('cq').value.trim().toLowerCase(),mn=+$('cmin').value||1;
 const rows=[...group(g.filter(r=>r[5]>=0),r=>r[5])].map(([k,x])=>{const mm=cpm(x),c=CP.cs[k];return{key:String(k),name:c[0],nik:c[2],unit:c[1],...mm,html:`<td>${c[0]}</td><td style="text-align:left">${c[2]}</td><td style="text-align:left">${c[1]}</td>`+mm.html}}).filter(r=>S[r.nik]&&!/^T0/i.test(r.nik)&&(r.do+r.mo)>=mn&&(!q||(r.name+r.nik+r.unit).toLowerCase().includes(q)));
 table('cp9',rows,[['Nama CSR','name'],['NIK','nik'],['GraPARI','unit'],...CPCOLS]);
}
async function exportCaps(){
 if(noXl())return;renderCP();
 const wb=XLSX.utils.book_new(),add=(n,aoa)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(aoa),n);
 const g=cpscope(),rd=v=>v==null?'':Math.round(v*100)/100,m=cpm(g);
 add('Ringkasan',[['CAPS GraPARI Jabar'],...finfo().slice(1),['Rumus','%RR = Total MO / Total WO; Total WO = MO + CAPS (DO)'],[],['Metrik','Periode ini','Bulan lalu'],['Total WO',m.n,''],['Total MO',m.mo,''],['Total CAPS',m.do,''],['%RR',rd(m.rr),rd(m.prr)],['MoM %RR',rd(m.mom),''],['MoM Total WO (%)',rd(m.tmom),'']]);
 [['cp6','Per Branch'],['cp5','Per GraPARI'],['cp7','Top 3 Paket'],['cp8','Top 3 CAPS'],['cp9','Per CSR']].forEach(([id,n])=>{const e=EX[id];if(e)add(n,aoaOf(e))});
 const dat=g.filter(r=>cpC(r)||cpP(r));
 add('Data WO',[['Bulan Load','Kategori','Branch (CA)','GraPARI','NIK','Nama CSR','Paket MO','Reason DO'],...dat.map(r=>[CP.ms[r[0]],r[1]?'MO RETENSI':'CAPS (DO)',CP.br[r[3]],CP.u[r[4]],r[5]<0?'':CP.cs[r[5]][2],r[5]<0?'':CP.cs[r[5]][0],r[6]<0?'':CP.pk[r[6]],r[7]<0?'':CP.rs[r[7]]])]);
 add('Filter',[['Filter aktif'],...finfo()]);
 await saveFile('CAPS_GraPARI_Jabar_'+cpl().replace(/[^\w]+/g,'-')+'.xlsx',xlsxBlob(wb));
}

function sync(){$('vm').value=String(st.vm);$('vs').value=String(st.vs);$('vk').value=st.vk;$('vd').value=st.vd;$('fm').value=String(st.m);$('wm').value=String(st.wm);$('om').value=String(st.om);$('im').value=String(st.im);$('hm').value=String(st.hm);$('cm').value=String(st.cm);document.querySelectorAll('#fb .chip').forEach(c=>c.classList.toggle('on',c.dataset.v==st.b));$('fu').value=st.u}
const brs=['ALL',...[...new Set(R.map(r=>r[0]))].sort()];
$('fb').innerHTML=brs.map(x=>`<button class="chip" data-v="${x}">${x=='ALL'?'Semua':x}</button>`).join('');
document.querySelectorAll('#fb .chip').forEach(c=>c.onclick=()=>{st.b=c.dataset.v;if(st.u!='ALL'&&!(st.b=='ALL'||UBR.get(st.u)==st.b))st.u='ALL';sync();render()});
F.rows.forEach(r=>{if(!UBR.has(F.un[r[1]]))UBR.set(F.un[r[1]],F.br[r[0]])});
$('fu').innerHTML='<option value="ALL">Semua unit</option>'+[...UBR.keys()].sort().map(u=>`<option>${u}</option>`).join('');
$('fu').onchange=e=>{st.u=e.target.value;render()};$('fs').onchange=e=>{st.s=e.target.value;$('fs').dataset.v=st.s;render()};$('fs').dataset.v=st.s;
$('rs').onclick=()=>{st.vs='all';st.vk='aktif';st.vd='br';st.vsel.clear();$('vq').value='';$('vmin').value=1;$('vcf').value='ALL';st.b='ALL';st.u='ALL';st.s='cs';$('fs').value='cs';$('fs').dataset.v='cs';sync();render();mqLatest()};
$('fm').innerHTML=[['0','Agustus'],['1','September'],['2','Oktober'],['3','November (1–'+(D.mn[3].match(/–(\d+)/)||[,'?'])[1]+' Nov, parsial)'],['all','All Month']].map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('');
$('fm').onchange=e=>{const v=e.target.value;st.m=v=='all'?v:+v;render()};
$('wm').innerHTML=['Juli','Agustus','September','Oktober','November'+(VPART?` (1–${vlast()} Nov, parsial)`:'')].map((m,i)=>`<option value="${i}">${m}</option>`).join('')+'<option value="all">All Month</option>';$('cm').innerHTML=[['0','Juli'],['1','Agustus'],['2','September'],['3','Oktober'],['4','November (1–'+CP.ms[4].match(/–(\d+)/)[1]+' Nov, parsial)'],['all','All Month']].map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('');$('cm').onchange=e=>{const v=e.target.value;st.cm=v=='all'?v:+v;renderCP()};['cq','cmin'].forEach(i=>$(i).oninput=renderCP);
$('hm').innerHTML=['Juli','Agustus','September','Oktober','All Month'].map((m,i)=>`<option value="${i==4?'all':i}">${m}</option>`).join('');$('hm').onchange=e=>{const v=e.target.value;st.hm=v=='all'?v:+v;renderH()};
$('im').innerHTML=['Juli','Agustus','September','Oktober','All Month'].map((m,i)=>`<option value="${i==4?'all':i}">${m}</option>`).join('');$('im').onchange=e=>{const v=e.target.value;st.im=v=='all'?v:+v;renderI()};
$('om').innerHTML=['Juli','Agustus','September','Oktober','All Month'].map((m,i)=>`<option value="${i==4?'all':i}">${m}</option>`).join('');$('om').onchange=e=>{const v=e.target.value;st.om=v=='all'?v:+v;renderO()};
$('wm').onchange=e=>{const v=e.target.value;st.wm=v=='all'?v:+v;renderW()};
function setGroup(g){document.querySelectorAll('#grp .gb').forEach(b=>b.classList.toggle('on',b.dataset.g==g));document.querySelectorAll('#tabs .tab').forEach(b=>b.style.display=b.dataset.g=='sales'?'none':'');$('tabs').style.display='';st.g=g}
const LASTT={sales:8,svc:3};
function showTab(p){st.p=+p;{const tb=document.querySelector('#tabs .tab[data-p="'+p+'"]'),g=tb?tb.dataset.g:'svc';if(g!='kpi')LASTT[g]=+p;setGroup(g)}$('xl').textContent=p==1?'⬇ Unduh Excel tNPS':p==2?'⬇ Unduh Excel Tiket':p==4?'⬇ Unduh Excel Waiting Time':p==5?'⬇ Unduh Excel CAPS':p==6?'⬇ Unduh Excel Tiket Fixed':p==7?'⬇ Unduh Excel KPI':p==8?'⬇ Unduh Excel Sales Halo':p==9?'⬇ Unduh Excel Sales IndiHome':p==11?'⬇ Unduh Excel tNPS Fixed':p==10?'⬇ Unduh Excel Sales ORBIT':'⬇ Unduh Excel Visit';$('pg1').style.display=p==1?'':'none';$('pg2').style.display=p==2?'':'none';$('pg3').style.display=p==3?'':'none';$('pg4').style.display=p==4?'':'none';$('pg5').style.display=p==5?'':'none';$('pg6').style.display=p==6?'':'none';$('pg7').style.display=p==7?'':'none';$('pg8').style.display=p==8?'':'none';$('pg9').style.display=p==9?'':'none';$('pg10').style.display=p==10?'':'none';$('pg11').style.display=p==11?'':'none';document.querySelector('.bar').style.display=p==11?'none':'';$('omw').style.display=p==10?'':'none';$('imw').style.display=p==9?'':'none';$('hmw').style.display=p==8?'':'none';$('kmw').style.display=p==7?'':'none';$('ffw').style.display=p==6?'':'none';document.querySelectorAll('#tabs .tab').forEach(b=>b.classList.toggle('on',b.dataset.p==p));$('fm').parentElement.style.display=p==1?'':'none';$('tmw').style.display=p==2?'':'none';$('vmw').style.display=p==3?'':'none';$('wmw').style.display=p==4?'':'none';$('cmw').style.display=p==5?'':'none';$('fs').parentElement.style.display=p==1?'':'none';if(p==3)renderV();if(p==4)renderW();if(p==5)renderCP();if(p==6)renderF();if(p==7)renderK();if(p==8)renderH();if(p==9)renderI();if(p==10)renderO();if(p==11)renderTF()}
document.querySelectorAll('#tabs .tab').forEach(b=>b.onclick=()=>showTab(b.dataset.p));document.querySelectorAll('#grp .gb').forEach(b=>b.onclick=()=>showTab(b.dataset.g=='kpi'?7:LASTT[b.dataset.g]));
$('xl').onclick=()=>st.p==11?exportTF():st.p==10?exportOrbit():st.p==9?exportIndi():st.p==8?exportHalo():st.p==7?exportKPI():st.p==6?exportFixed():st.p==5?exportCaps():st.p==4?exportWait():st.p==3?exportVisit():st.p==2?exportTiket():exportXlsx();
/* ===== tNPS Fixed module ===== */
/* data TF dimuat dari data/TF.json oleh loader.js */
st.fm=2;st.fb='ALL';st.fu='ALL';st.fn='ALL';st.fj='ALL';
Object.assign(st.sort,{tf6:['nps',-1],tf1:['ord',1],tf2:['n',-1],tf3:['n',-1],tf4:['nps',-1],tf5:['n',-1]});
const TFCUT=TF.m.map((x,i)=>{const d=Math.max(0,...TF.rows.filter(r=>r[4]==i).map(r=>r[10]));return i==TF.m.length-1&&d<ML[i]?d:99});
const tfC=r=>r[4]==st.fm,tfP=r=>st.fm>0&&r[4]==st.fm-1&&r[10]<=TFCUT[st.fm];
const TFIG=TF.ut.indexOf('GraPARI');
function tfBase(skip){return TF.rows.filter(r=>(skip=='br'||st.fb=='ALL'||TF.br[r[0]]==st.fb)&&(skip=='ut'||st.fu=='ALL'||TF.ut[r[1]]==st.fu)&&(skip=='un'||st.fn=='ALL'||TF.un[r[2]]==st.fn)&&(skip=='jr'||st.fj=='ALL'||TF.jr[r[5]]==st.fj))}
function tfmet(rs){const a=ag(rs.filter(tfC)),o=ag(rs.filter(tfP));
 return{...a,ps:o.nps,po:o.n,mom:dv(a.nps,o.nps),html:`<td>${a.n}</td><td>${a.p}</td><td>${a.a}</td><td>${a.d}</td><td>${nb(a.nps)}<b class="${a.nps>=0?'pos':'neg'}">${f1(a.nps)}</b></td><td>${f1(o.nps)}</td><td>${dl(dv(a.nps,o.nps))}</td>`}}
const TFC=[['Total','n'],['Promotor','p'],['Passive','a'],['Detractor','d'],['tNPS','nps'],['tNPS bln lalu','ps'],['MoM','mom']];
const tfpm=()=>{if(st.fm<=0)return'';const c=TFCUT[st.fm],b=TF.m[st.fm-1].replace(/\s*\(.*\)/,'');return c<ML[st.fm-1]?b+' (1–'+c+')':TF.m[st.fm-1]};
const isPF=r=>r[1]==TFIG&&/customer service/i.test(TF.rs[r[6]]);
function tfTbl(id,skip,keyf,label,sel,onc,extra,flt){
 const rs=tfBase(skip).filter(r=>keyf(r)!=null&&(!flt||flt(r)));
 const big=label=='Unit Type';const rows=[...group(rs,keyf)].map(([k,g])=>{const m=tfmet(g);return{key:k,name:k,...m,br:extra?extra(g):'',html:(big&&k=='GraPARI'?`<td style="font-size:1.3em;font-weight:800;color:#EC0000">${k}</td>`:`<td>${k}</td>`)+(extra?`<td style="text-align:left">${extra(g)}</td>`:'')+m.html}}).filter(x=>x.n>0);
 table(id,rows,[[label,'name'],...(extra?[['Branch','br']]:[]),...TFC],onc,sel);
}
const tfCap=(id,n)=>{const e=$(id);e.style.maxHeight='none';e.style.overflowY='auto';const rs=e.querySelectorAll('tbody tr');if(rs.length>n)e.style.maxHeight=Math.ceil(rs[n-1].getBoundingClientRect().bottom-e.getBoundingClientRect().top+2)+'px'};
const tfTot=(id,skip,f)=>{const tb=$(id).querySelector('tbody');if(!tb||!tb.children.length)return;const m=tfmet(tfBase(skip).filter(f));if(EX[id])EX[id].rows.push({name:'Total Jabar',...m});tb.insertAdjacentHTML('beforeend',`<tr style="font-weight:700;background:var(--sf);border-top:2px solid var(--bd)"><td>Total Jabar</td>${m.html}</tr>`)};
const tfSet=(k,v)=>{st[k]=st[k]==v?'ALL':v;renderTF()};
/* tema freetext GraPARI */
const TFPT=[['Registrasi / pemasangan cepat & mudah','Proses daftar, pasang dan persyaratan dinilai cepat, mudah dan tidak berbelit.','Pertahankan alur registrasi dan pemasangan yang ringkas serta persyaratan yang sederhana.'],
['Penanganan gangguan cepat & responsif','Laporan gangguan/keluhan ditangani cepat, teknisi datang tepat waktu dan masalah selesai.','Jaga kecepatan respon dan ketepatan jadwal teknisi; jadikan praktik terbaik antar-GraPARI.'],
['Petugas / CS ramah & baik','Petugas GraPARI dinilai ramah, sopan, sabar dan membantu.','Pertahankan standar sapaan, etika dan empati pelayanan.'],
['Informasi & prosedur jelas','Penjelasan produk, prosedur dan harga disampaikan jelas dan mudah dipahami.','Pertahankan product knowledge dan komunikasi yang sederhana.'],
['Harga, paket & promo menarik','Harga dinilai terjangkau/bersaing dan promo menarik.','Pastikan promo dan paket relevan terus disampaikan di GraPARI.'],
['Jaringan stabil & cepat','Koneksi internet stabil, cepat dan jarang gangguan.','Jaga kualitas jaringan; teruskan keluhan area ke tim terkait.'],
['Puas secara umum','Pelanggan menyampaikan kepuasan dan terima kasih atas layanan secara umum.','Pertahankan konsistensi pelayanan.']];
const TFDT=[['Gangguan lama / belum ditindaklanjuti','Gangguan sudah dilaporkan berulang namun belum selesai, teknisi belum datang atau tidak ada kejelasan tindak lanjut.','Eskalasi tiket gangguan lama (dari GraPARI ke tim lapangan), beri kepastian jadwal dan tindak lanjut kepada pelanggan.'],
['Harga mahal & biaya tambahan','Harga paket dinilai mahal dibanding kompetitor, kenaikan tarif/biaya administrasi/pro rata tidak dipahami pelanggan.','Jelaskan komponen tagihan dan pro rata dengan transparan; teruskan masukan harga ke pusat; tawarkan paket alternatif.'],
['Kualitas jaringan & kecepatan','Koneksi lambat, tidak stabil atau putus-putus, tidak sesuai paket yang dibayar.','Lakukan pengecekan teknis saat pelanggan datang; eskalasi area bermasalah ke tim Network/Access.'],
['Registrasi, pemasangan & prosedur','Proses pasang baru/berhenti/pindah dianggap lambat, berbelit atau persyaratan menyulitkan.','Sederhanakan alur, beri estimasi waktu jelas dan kabari progres kepada pelanggan.'],
['Informasi tidak jelas / tidak sesuai','Informasi paket, promo dan ketentuan tidak lengkap, berubah tanpa pemberitahuan atau keliru.','Selaraskan informasi di semua kanal, perkuat product knowledge dan konfirmasi perubahan ke pelanggan.'],
['Layanan petugas / CS','Respon petugas/CS kurang cepat, sulit dihubungi, antre atau kurang empati.','Coaching sikap dan kecepatan respon; sediakan kontak/jalur pengaduan yang jelas.'],
['Lainnya','Masukan lain yang tidak masuk tema di atas.','Review komentar secara manual untuk tindak lanjut.']];
function tfTop(rs,kf,n){const m=new Map();rs.forEach(r=>{const k=kf(r);m.set(k,(m.get(k)||0)+1)});return[...m].sort((a,b)=>b[1]-a[1]).slice(0,n)}
function tfUn(rs,min){return[...group(rs.filter(r=>r[2]>=0),r=>TF.un[r[2]])].map(([k,g])=>{const a=ag(g.filter(tfC)),o=ag(g.filter(tfP));return{k,...a,po:o.nps,pn:o.n,mom:(o.n>=Math.min(min,10)&&a.n>=Math.min(min,10)&&st.fm>0)?a.nps-o.nps:null}}).filter(x=>x.n>=min)}
function tfww(id,kind){
 const G=TF.rows.filter(r=>r[1]==TFIG&&(st.fb=='ALL'||TF.br[r[0]]==st.fb)&&(st.fn=='ALL'||TF.un[r[2]]==st.fn));
 const c=G.filter(tfC),hp=st.fm>0,A=ag(c),O=ag(G.filter(tfP)),pl=tfpm(),per=TF.m[st.fm],cl=kind=='p'?0:2,sel=c.filter(r=>cls(r[3])==cl),ns=sel.length;
 const nm=kind=='p'?'Promotor':'Detractor',L=[],pp=(x,n)=>n?x/n*100:0,B=x=>`<b>${x}</b>`;
 const sg=v=>(v>=0?'naik ':'turun ')+Math.abs(v).toFixed(1)+'%';
 if(!A.n){$(id).innerHTML='<p class="note">Tidak ada respon GraPARI pada filter ini.</p>';return}
 const rsn=tfTop(sel,r=>TF.rs[r[6]],4).map(([k,v])=>`${B(k)} (${v}, ${f1(pp(v,ns))}%)`).join('; ');
 const jr=tfTop(sel,r=>TF.jr[r[5]],3).map(([k,v])=>`${B(k)} (${v}, ${f1(pp(v,ns))}%)`).join('; ');
 const brs=[...group(c.filter(r=>r[0]>=0),r=>TF.br[r[0]])].map(([k,g])=>({k,...ag(g),mom:hp?(ag(g).nps-ag(G.filter(tfP).filter(r=>TF.br[r[0]]==k)).nps):null}));
 const u=tfUn(G,15),u2=tfUn(G,10).filter(x=>x.mom!=null);
 if(kind=='p'){
  L.push(`tNPS GraPARI ${B(f1(A.nps))}${hp?` (${sg(A.nps-O.nps)} dari ${pl}: ${f1(O.nps)})`:''} dari ${fi(A.n)} respon; Promotor ${B(fi(A.p))} (${f1(pp(A.p,A.n))}%)${hp?`, ${pl}: ${f1(pp(O.p,O.n))}%`:''}.`);
  if(ns)L.push(`Alasan utama Promotor (kolom Q6): ${rsn}.`);
  if(ns)L.push(`Journey dengan Promotor terbanyak: ${jr}.`);
  const bb=[...brs].sort((a,b)=>b.nps-a.nps);if(bb.length>1)L.push(`Branch tertinggi: ${B(bb[0].k)} tNPS ${f1(bb[0].nps)}${bb[0].mom!=null?` (${bb[0].mom>=0?'▲ +':'▼ '}${Math.abs(bb[0].mom).toFixed(1)}%)`:''}, disusul ${bb.slice(1,3).map(x=>`${x.k} ${f1(x.nps)}`).join(', ')}.`);
  const ut=[...u].sort((a,b)=>b.nps-a.nps).slice(0,3);if(ut.length)L.push(`GraPARI dengan tNPS tertinggi (min. 15 respon): ${ut.map(x=>`${B(x.k)} ${f1(x.nps)} (${x.n})`).join('; ')}.`);
  const ui=u2.filter(x=>x.mom>0).sort((a,b)=>b.mom-a.mom).slice(0,3);if(ui.length)L.push(`Kenaikan tNPS terbesar vs ${pl} (min. 10 respon): ${ui.map(x=>`${B(x.k)} ${f1(x.po)} → ${f1(x.nps)} (+${x.mom.toFixed(1)}%)`).join('; ')}.`);
 }else{
  L.push(`Detractor ${B(fi(A.d))} (${f1(pp(A.d,A.n))}% dari ${fi(A.n)} respon GraPARI)${hp?`, ${pl}: ${fi(O.d)} (${f1(pp(O.d,O.n))}%)`:''}; Passive ${B(fi(A.a))} (${f1(pp(A.a,A.n))}%). tNPS GraPARI ${B(f1(A.nps))}${hp?` (${sg(A.nps-O.nps)} dari ${f1(O.nps)})`:''}.`);
  if(ns)L.push(`Penyebab utama Detractor (kolom Q6): ${rsn}.`);
  if(ns)L.push(`Journey dengan Detractor terbanyak: ${jr}.`);
  const bb=[...brs].sort((a,b)=>a.nps-b.nps);if(bb.length>1)L.push(`Branch terendah: ${B(bb[0].k)} tNPS ${f1(bb[0].nps)} dengan ${bb[0].d} Detractor dari ${bb[0].n} respon${bb[0].mom!=null?` (${bb[0].mom>=0?'▲ +':'▼ '}${Math.abs(bb[0].mom).toFixed(1)}%)`:''}.`);
  const ul=[...u].sort((a,b)=>a.nps-b.nps).slice(0,3);if(ul.length)L.push(`GraPARI dengan tNPS terendah (min. 15 respon): ${ul.map(x=>`${B(x.k)} ${f1(x.nps)} (${x.d} Detractor dari ${x.n})`).join('; ')}.`);
  const md=[...u].filter(x=>x.d>0).sort((a,b)=>b.d-a.d).slice(0,3);if(md.length)L.push(`Detractor terbanyak di: ${md.map(x=>`${B(x.k)} (${x.d} dari ${x.n} respon = ${f1(pp(x.d,x.n))}%)`).join('; ')}.`);
  const ud=u2.filter(x=>x.mom<0).sort((a,b)=>a.mom-b.mom).slice(0,3);if(ud.length)L.push(`Penurunan tNPS terbesar vs ${pl} (min. 10 respon): ${ud.map(x=>`${B(x.k)} ${f1(x.po)} → ${f1(x.nps)} (${x.mom.toFixed(1)}%)`).join('; ')}.`);
 }
 const TH=kind=='p'?TFPT:TFDT,cm=sel.filter(r=>r[7]>=0),cnt=new Array(TH.length).fill(0);cm.forEach(r=>cnt[r[7]]++);
 const idx=cnt.map((v,i)=>i).filter(i=>cnt[i]>0).sort((a,b)=>cnt[b]-cnt[a]);
 const qt=i=>{const seen=new Set(),o=[];cm.filter(r=>r[7]==i&&r[8].length>=30&&r[8].length<=200&&!/\d{5,}|@/.test(r[8])).sort((a,b)=>b[8].length-a[8].length).forEach(r=>{const k=r[8].slice(0,30).toLowerCase();if(!seen.has(k)&&o.length<2){seen.add(k);o.push([r[8],TF.un[r[2]]||''])}});return o};
 const rows=idx.map(i=>`<tr><td><b>${TH[i][0]}</b></td><td class="c">${fi(cnt[i])}</td><td class="c">${f1(pp(cnt[i],cm.length))}%</td><td>${TH[i][1]}${qt(i).map(q=>`<div class="nrq">"${q[0].replace(/^[>\s*]+|[*\s]+$/g,'').replace(/</g,'&lt;')}"${q[1]?` <b style="font-style:normal;color:var(--tx)">— ${q[1]}</b>`:''}</div>`).join('')}</td><td>${TH[i][2]}</td></tr>`).join('');
 const cn=kind=='p'?'% dari promotor berkomentar':'% dari detractor berkomentar';
 const box=`<div class="anl" style="margin:0 0 12px;padding:10px 14px;border-left:4px solid ${kind=='p'?'var(--g)':'var(--r)'};background:var(--soft,rgba(127,127,127,.08));border-radius:8px"><div style="font-weight:700;margin-bottom:4px">Analisa tNPS Fixed · unit GraPARI · ${per}${hp?' vs '+pl:''}${st.fb!='ALL'?' · '+st.fb:''}</div><ul style="margin:0;padding-left:18px;line-height:1.55">${L.map(x=>`<li>${x}</li>`).join('')}</ul></div>`;
 const head=ns?`<p class="nrs">Dari ${B(fi(ns))} respon ${nm} di unit GraPARI, ${B(fi(cm.length))} (${f1(pp(cm.length,ns))}%) menuliskan komentar bebas yang dibedah di bawah; ${fi(ns-cm.length)} tanpa komentar.</p>`:'';
 $(id).innerHTML=box+head+(idx.length?`<div class="tw" style="max-height:none"><table class="nr ${kind=='p'?'gd':'rd'}"><thead><tr><th style="text-align:left">Tema</th><th>Jumlah</th><th>${cn}</th><th style="text-align:left">${kind=='p'?'Yang sudah baik':'Temuan'} &amp; contoh suara pelanggan</th><th style="text-align:left">${kind=='p'?'Pertahankan':'Yang perlu diperbaiki'}</th></tr></thead><tbody>${rows}</tbody></table></div>`:'')+`<p class="note">Sumber: kolom Q6 ans (alasan) dan komentar bebas pelanggan IndiHome pada respon ${nm} dengan unit type 2 = GraPARI; tema dikelompokkan otomatis berdasarkan kata kunci. Mengikuti filter bulan, branch dan unit.</p>`;
 EX[id]={rows:idx.map(i=>({t:TH[i][0],n:cnt[i],sh:pp(cnt[i],cm.length)})),cols:[['Tema','t'],['Jumlah','n'],[cn,'sh']]};
}
function tfBars(id,rs,cl){
 const g0=rs.filter(r=>cl==null||cls(r[3])==cl),k0=TF.rs.indexOf('(tanpa alasan)'),g=g0,nt=g0.filter(r=>r[6]==k0).length,m=new Map();g.forEach(r=>{const k=r[6]==k0?'Tanpa alasan':TF.rs[r[6]];m.set(k,(m.get(k)||0)+1)});
 const rows=[...m].map(([name,n])=>({name,n,sh:n/g.length*100})).sort((a,b)=>b.n-a.n).slice(0,10);
 EX[id]={rows:rows.map((r,i)=>({no:i+1,name:r.name,n:r.n,sh:r.sh})),cols:[['No','no'],['Kategori (Q6 ans)','name'],['Jumlah','n'],['% of total','sh']]};addXb(id);
 if(!rows.length){$(id).innerHTML='<p class="note">Tidak ada data.</p>';return}
 const mx=Math.max(1,...rows.map(r=>r.sh));
 $(id).innerHTML=rows.map((r,i)=>{const c=TBC[i%TBC.length];return`<div class="cr"><div class="cl" style="cursor:default"><span class="cn">${i+1}</span>${r.name}</div><div class="ct"><div class="cb" style="width:${(r.sh/mx*100).toFixed(1)}%;background:linear-gradient(90deg,${c[1]},${c[0]})"></div></div><div class="cv"><b>${f1(r.sh)}%</b> <span class="cj">${fi(r.n)}</span></div></div>`}).join('')+`<p class="note" style="margin-top:6px">% dari seluruh ${fi(g.length)} respon${nt?` (termasuk ${fi(nt)} respon tanpa alasan)`:''}.</p>`}

/* Top tNPS per CSR (GraPARI) */
const TFCSN=nik=>{const x=(D.siad||{})[nik];return x?x[0]:nik};
function tfCSR(){
 const rs=tfBase().filter(r=>r[1]==TFIG&&r[9]>=0),MN=3;
 const mode=a=>{const c=new Map();a.forEach(v=>c.set(v,(c.get(v)||0)+1));return[...c].sort((x,y)=>y[1]-x[1])[0][0]};
 const rows=[...group(rs,r=>r[9])].map(([k,g])=>{const m=tfmet(g),nm=TFCSN(TF.cs[k]),un=TF.un[mode(g.map(r=>r[2]))]||'',br=TF.br[mode(g.map(r=>r[0]))];
  return{key:k,name:nm,unit:un,br,...m,html:`<td style="font-weight:600">${nm}</td><td style="text-align:left">${un}</td><td style="text-align:left">${br}</td>`+m.html}}).filter(x=>x.n>=MN).sort((a,b)=>b.nps-a.nps||b.n-a.n);
 rows.forEach((r,i)=>{r.rank=i+1});
 table('tf6',rows,[['Nama CSR','name'],['GraPARI','unit'],['Branch','br'],...TFC],()=>{});
 tfCap('tf6',5);
 $('tf6n').textContent=`Hanya CSR dengan minimal ${MN} respon di bulan ${TF.m[st.fm]}; ${rows.length} CSR. Tampil 5 teratas, scroll ke bawah untuk selebihnya. Klik judul kolom untuk mengurutkan.`}
function tfDV(){
 if(!TF._x&&TF.x){TF.rows.forEach((r,i)=>r.x=TF.x[i]);TF._x=1}
 const esc=t=>String(t||'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
 const KL=['Promotor','Passiver','Detractor'],KC=['#2E7D32','#B7791F','#C0392B'];
 const rs=tfBase().filter(r=>r[4]==st.fm&&r[1]==TFIG).map(r=>{const t=(r.x&&r.x[3])||r[8]||'';return{r,t:t.trim()}}).filter(o=>o.t.length>=3&&!/^(nan|-|\.|null)$/i.test(o.t)).sort((a,b)=>cls(b.r[3])-cls(a.r[3])||a.r[3]-b.r[3]||((b.r.x||[])[2]||'').localeCompare((a.r.x||[])[2]||''));
 const all=tfBase().filter(r=>r[4]==st.fm&&r[1]==TFIG).length,wc=rs.filter(o=>o.r[9]>=0).length,kn=[2,1,0].map(k=>`${KL[k]} ${rs.filter(o=>cls(o.r[3])==k).length}`).join(' · ');
 $('tfdvn').innerHTML=`${rs.length} dari ${all} respon unit GraPARI pada ${TF.m[st.fm]} menuliskan catatan tambahan di q6_ans (${kn}) · ${wc} di antaranya tercatat nama CSR-nya. Urutan: Detractor, Passiver, lalu Promotor.`;
 if(!rs.length){$('tfdv').innerHTML='<p class="note">Tidak ada respon GraPARI dengan freetext pada pilihan ini.</p>';return}
 $('tfdv').innerHTML='<table><tr><th>Tgl survey</th><th>GraPARI</th><th>Branch</th><th>Nama CSR</th><th>Journey</th><th>Skor</th><th>Kelas</th><th>Kategori Q6</th><th style="min-width:340px">Freetext pelanggan</th></tr>'+rs.map(({r,t})=>{const nk=r[9]>=0?TF.cs[r[9]]:'',sv=nk&&D.siad[nk],d=(r.x&&r.x[2])||'';
  return`<tr><td style="white-space:nowrap">${d?d.slice(8,10)+'/'+d.slice(5,7):r[10]+' '+TF.m[r[4]].slice(0,3)}</td><td style="text-align:left;font-weight:700">${r[2]>=0?TF.un[r[2]]:'(unit tidak terpetakan)'}</td><td>${TF.br[r[0]]||'–'}</td><td style="text-align:left">${sv?esc(sv[0]):nk?nk:'<span style="color:var(--mu)">–</span>'}</td><td style="text-align:left">${esc(TF.jr[r[5]])}</td><td><b style="color:${KC[cls(r[3])]}">${r[3]}</b></td><td style="color:${KC[cls(r[3])]};font-weight:700">${KL[cls(r[3])]}</td><td style="text-align:left">${esc(TF.rs[r[6]])}</td><td style="text-align:left;white-space:normal">${esc(t)}</td></tr>`}).join('')+'</table>';}
function renderTF(){
 const hp=st.fm>0,pl=tfpm(),per=TF.m[st.fm],b=tfBase(),cur=b.filter(tfC),A=ag(cur),O=ag(b.filter(tfP));
 const gb=b.filter(r=>r[1]==TFIG),GA=ag(gb.filter(tfC)),GO=ag(gb.filter(tfP));
 const kc=(el,t,a,o,sub)=>$(el).innerHTML=`<div class="t">${t} · ${per}</div><div class="v ${a.nps>=0?'pos':'neg'}">${f1(a.nps)} <span style="font-size:15px">${hp?dl(dv(a.nps,o.nps))+' MoM':''}</span></div><div class="stack"><i style="width:${a.n?a.p/a.n*100:0}%;background:var(--g)"></i><i style="width:${a.n?a.a/a.n*100:0}%;background:var(--y)"></i><i style="width:${a.n?a.d/a.n*100:0}%;background:var(--r)"></i></div><div class="lg"><span><span class="dot" style="background:var(--g)"></span>Promotor <b>${a.p}</b></span><span><span class="dot" style="background:var(--y)"></span>Passive <b>${a.a}</b></span><span><span class="dot" style="background:var(--r)"></span>Detractor <b>${a.d}</b></span><span>Total <b>${a.n}</b></span></div>`;
 kc('tfk1','📞 tNPS Fixed – Jabar',A,O,'');kc('tfk2','🏬 tNPS Fixed – unit GraPARI',GA,GO,` · ${f1(A.n?GA.n/A.n*100:0)}% dari total respon`);
 {const pb=b.filter(isPF),PA=ag(pb.filter(tfC)),PO=ag(pb.filter(tfP));kc('tfk3','🎧 tNPS People – unit GraPARI',PA,PO,` · respon GraPARI dengan kategori Q6 Customer Service`);}
 $('tfm').value=String(st.fm);$('tfmeta').style.display='none';
 /* 1 total Jabar per bulan */
 const mrows=TF.m.map((m,i)=>{const a=ag(b.filter(r=>r[4]==i)),o=i>0?ag(b.filter(r=>r[4]==i-1&&r[10]<=TFCUT[i])):null,pp=a.n?a.p/a.n*100:null,dd=a.n?a.d/a.n*100:null;
  return{key:m,name:m,ord:i,n:a.n,p:a.p,a:a.a,d:a.d,pp,dd,nps:a.nps,mom:o?dv(a.nps,o.nps):null,html:`<td>${m}</td><td>${a.n}</td><td>${a.p}</td><td>${a.a}</td><td>${a.d}</td><td>${f1(pp)}%</td><td>${f1(dd)}%</td><td>${nb(a.nps)}<b class="${a.nps>=0?'pos':'neg'}">${f1(a.nps)}</b></td><td>${o?dl(dv(a.nps,o.nps)):'–'}</td>`}}).filter(x=>x.n>0);
 table('tf1',mrows,[['Bulan','name'],['Total','n'],['Promotor','p'],['Passive','a'],['Detractor','d'],['% Promotor','pp'],['% Detractor','dd'],['%tNPS','nps'],['MoM','mom']],k=>{st.fm=TF.m.indexOf(k);renderTF()},per);
 tfTbl('tf2','ut',r=>TF.ut[r[1]],'Unit Type',st.fu,k=>tfSet('fu',k));
 tfTbl('tf3b','br',r=>r[11]>=0?TF.br[r[11]]:null,'Branch',null,null);tfTot('tf3b','br',r=>r[11]>=0);tfTbl('tf3','br',r=>r[0]>=0?TF.br[r[0]]:null,'Branch',st.fb,k=>tfSet('fb',k));tfTot('tf3','br',r=>r[0]>=0);
 st.sort.tf4=st.sort.tf4||['nps',-1];tfTbl('tf4','un',r=>r[2]>=0?TF.un[r[2]]:null,'GraPARI',st.fn,k=>tfSet('fn',k),g=>TF.br[g[0][0]]||'–');tfCap('tf4',10);
 tfTbl('tf4p','un',r=>r[2]>=0?TF.un[r[2]]:null,'GraPARI',st.fn,k=>tfSet('fn',k),g=>TF.br[g[0][0]]||'–',isPF);if(!$('tf4p').querySelector('tbody tr'))$('tf4p').innerHTML='<p class="note">Belum ada respon People di unit GraPARI untuk bulan ini.</p>';
 tfTbl('tf5','jr',r=>TF.jr[r[5]],'Journey',st.fj,k=>tfSet('fj',k));
 tfBars('tfc1',cur,0);tfBars('tfc2',cur,2);tfBars('tfc3',cur,1);tfCSR(cur);
 tfww('tfnw','p');tfww('tfnx','d');tfDV();
}
$('tfm').innerHTML=TF.m.map((m,i)=>`<option value="${i}">${['Agustus','September','Oktober','November'][i]}${/\(/.test(m)?' ('+m.replace(/.*\((.*)\)/,'$1')+' '+m.slice(0,3)+', parsial)':''}</option>`).join('');
$('tfm').onchange=e=>{st.fm=+e.target.value;renderTF()};
$('tfr').onclick=()=>{st.fb='ALL';st.fu='ALL';st.fn='ALL';st.fj='ALL';renderTF()};
async function exportTF(){
 if(noXl())return;renderTF();
 const rd=v=>v==null?'':typeof v=='number'?Math.round(v*100)/100:v;
 const wb=XLSX.utils.book_new(),add=(n,aoa)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(aoa),n);
 add('Ringkasan',[['Laporan tNPS Fixed Jabar'],['Bulan',TF.m[st.fm]],['Branch',st.fb],['Unit type 2',st.fu],['unit_name',st.fn],['Journey',st.fj],['Rumus','%tNPS = (Promotor 9–10 − Detractor 0–6) ÷ total respon × 100']]);
 [['tf1','Total Jabar per bulan'],['tf2','Unit Type'],['tf3b','Branch (kolom branch)'],['tf3','Branch GraPARI Jabar'],['tf4','unit_name'],['tf4p','People per GraPARI'],['tf5','Journey'],['tfc1','Top Kategori Promotor'],['tfc2','Top Kategori Detractor'],['tfc3','Top Kategori Passiver'],['tf6','Top tNPS per CSR'],['tfnw','Tema Promotor GraPARI'],['tfnx','Tema Detractor GraPARI']].forEach(([id,n])=>{const e=EX[id];if(e)add(n,[e.cols.map(c=>c[0]),...e.rows.map(r=>e.cols.map(c=>rd(r[c[1]])))])});
 const kom=TF.rows.filter(r=>r[1]==TFIG&&r[4]==st.fm&&r[8]).map(r=>[TF.m[r[4]],TF.br[r[0]],TF.un[r[2]],TF.jr[r[5]],r[3],cls(r[3])==0?'Promotor':'Detractor',TF.rs[r[6]],(cls(r[3])==0?TFPT:TFDT)[r[7]]?.[0]||'',r[8]]);
 add('Komentar GraPARI',[['Bulan','Branch','GraPARI','Journey','Skor','Kelas','Kategori Q6','Tema','Komentar'],...kom]);
 if(!TF._x&&TF.x){TF.rows.forEach((r,i)=>r.x=TF.x[i]);TF._x=1}
 add('Data respon',[['Bulan','Tanggal survey','MSISDN / No. Internet','id_trx','Branch','Unit Type','unit_name','Journey','Skor','Kelas','Kategori Q6','Komentar pelanggan','NIK CSR','Nama CSR'],...tfBase().filter(r=>r[4]==st.fm).map(r=>{const x=r.x||['','','',''],nk=r[9]>=0?TF.cs[r[9]]:'',sv=nk&&D.siad[nk];return[TF.m[r[4]],x[2],x[0],x[1],TF.br[r[0]],TF.ut[r[1]],r[2]>=0?TF.un[r[2]]:'',TF.jr[r[5]],r[3],['Promotor','Passive','Detractor'][cls(r[3])],TF.rs[r[6]],x[3],nk,sv?sv[0]:'']})]);
 await saveFile('tNPS_Fixed_Jabar_'+TF.m[st.fm].replace(/[^\w]+/g,'_')+'.xlsx',xlsxBlob(wb));
}


/* ===== FU tNPS module ===== */
/* data FU dimuat dari data/FU.json oleh loader.js */
st.fum=0;st.fub='ALL';st.fuu='ALL';
function fua(rs){const n=rs.length,sb=rs.filter(r=>r.fus=='Submitted').length,ap=rs.filter(r=>r.aps=='Closed').length,nr=rs.filter(r=>r.aps=='Need Review').length,bl=rs.filter(r=>r.aps=='Belum diproses').length,
 i=rs.filter(r=>r.sla=='In SLA').length,o=rs.filter(r=>r.sla=='Out SLA').length,av=k=>{const v=rs.map(r=>r[k]).filter(x=>x!=null);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null},sc=n?rs.reduce((a,r)=>a+r.sc,0)/n:null;
 return{n,sb,dr:n-sb,ap,nr,bl,pa:n?ap/n*100:null,i,o,ps:i+o?i/(i+o)*100:null,hs:av('hs'),ha:av('ha'),ht:av('ht'),sc}}
const fuh=h=>h==null?'–':h<48?h.toFixed(1)+' jam':(h/24).toFixed(1)+' hari';
const fup=v=>v==null?'–':v.toFixed(1)+'%';
const fuesc=t=>String(t||'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function fubase(noU){return FU.rows.filter(r=>(st.fub=='ALL'||r.br==st.fub)&&(noU||st.fuu=='ALL'||r.u==st.fuu))}
function fucur(){return fubase().filter(r=>st.fum=='all'||r.m==st.fum)}
function renderFU(){
 const fuct=(st.fum!='all'&&/–(\d+)/.test(FU.m[st.fum]))?+FU.m[st.fum].match(/–(\d+)/)[1]:99;const cur=fucur(),prv=st.fum!='all'&&st.fum>0?fubase().filter(r=>r.m==st.fum-1&&+r.sd.slice(8,10)<=fuct):null,a=fua(cur),o=prv?fua(prv):null,per=st.fum=='all'?'Okt–'+FU.m[FU.m.length-1]:FU.m[st.fum],pm=o?FU.m[st.fum-1]+(fuct<99?' (1–'+fuct+')':''):'';
 $('fumeta').textContent=`Sumber: tNPS_Approval.xlsx · survey s.d. ${FU.upd} · ${cur.length} FU pada ${per}`+(st.fub!='ALL'?` · Branch ${st.fub}`:'')+(st.fuu!='ALL'?` · ${st.fuu}`:'');
 if(typeof fuSel=='function')fuSel();
 const kc=(t,v,sub,c)=>`<div class="card kpi" style="border-left-color:${c}"><div class="t">${t} · ${per}</div><div class="v">${v}</div><div class="note">${sub}</div></div>`;
 $('fuk').innerHTML=kc('📞 Jumlah FU',a.n,`Submitted ${a.sb} · Draft ${a.dr}`+(o?` · ${pm}: ${o.n}`:''),'var(--k1)')
  +kc('✅ %Approval',fup(a.pa),`Approved (Closed) ${a.ap} · Need Review ${a.nr} · Belum diproses ${a.bl}`+(o?` · ${pm}: ${fup(o.pa)}`:''),'var(--k2)')
  +kc('⏱️ SLA Approval',fup(a.ps),`In SLA ${a.i} · Out SLA ${a.o} · belum dinilai ${a.n-a.i-a.o}`+(o?` · ${pm}: ${fup(o.ps)}`:''),'var(--k3)');
 // per GraPARI
 const curG=fubase(true).filter(r=>st.fum=='all'||r.m==st.fum);const g=[...group(curG,r=>r.u)].map(([k,rs])=>{const x=fua(rs);return{key:k,name:k,br:rs[0].br,...x,html:`<td>${k}</td><td style="text-align:left">${rs[0].br}</td><td><b>${x.n}</b></td><td>${x.sb}</td><td>${x.ap}</td><td><b>${fup(x.pa)}</b></td><td>${x.i}</td><td>${x.o}</td><td>${fup(x.ps)}</td><td>${x.sc.toFixed(1)}</td>`}});
 st.sort.fu1=st.sort.fu1||['n',-1];
 table('fu1',g,[['GraPARI','name'],['Branch','br'],['Jumlah FU','n'],['Submitted','sb'],['Approved','ap'],['%Approval','pa'],['In SLA','i'],['Out SLA','o'],['%SLA','ps'],['Rata-rata skor','sc']],k=>{st.fuu=st.fuu==k?'ALL':k;renderFU()},st.fuu);
 // SLA per branch
 const bb=[...group(cur,r=>r.br)].map(([k,rs])=>{const x=fua(rs);return{key:k,name:k,...x}});bb.push({key:'Jabar',name:'Jabar',...a,tot:1});
 $('fu2').innerHTML='<table><tr><th>Branch</th><th>Jumlah FU</th><th>Approved</th><th>%Approval</th><th>In SLA</th><th>Out SLA</th><th>Belum dinilai</th><th>%SLA</th><th>Survey → submit</th><th>Submit → approval</th><th>Survey → approval</th></tr>'+
  bb.map(x=>`<tr${x.tot?' style="font-weight:700;background:var(--sf)"':''}><td>${x.name}</td><td>${x.n}</td><td>${x.ap}</td><td>${fup(x.pa)}</td><td>${x.i}</td><td style="color:${x.o?'#C0392B':'inherit'}">${x.o}</td><td>${x.n-x.i-x.o}</td><td><b>${fup(x.ps)}</b></td><td>${fuh(x.hs)}</td><td>${fuh(x.ha)}</td><td>${fuh(x.ht)}</td></tr>`).join('')+'</table>';
 // Kategori 2 x branch
 const k2=[...group(cur,r=>r.k2)].sort((x,y)=>y[1].length-x[1].length),mx2=k2.length?k2[0][1].length/cur.length*100:1,PAL=['#6C63D9'];
 $('fu3').innerHTML=!cur.length?'<p class="note">Tidak ada FU pada periode ini.</p>':`<div style="display:flex;flex-direction:column;gap:8px;max-width:980px">`+k2.map(([k,rs],i)=>{const pc=rs.length/cur.length*100;return`<div style="display:grid;grid-template-columns:230px 1fr 120px;align-items:center;gap:12px" title="${k}: ${rs.length} dari ${cur.length} FU">
  <div style="font-size:13.5px;text-align:right;color:var(--tx,#1F2340)">${k}</div>
  <div style="background:#F0F0F7;border-radius:7px;height:24px;overflow:hidden"><div style="width:${(pc/mx2*100).toFixed(1)}%;height:100%;background:${PAL[Math.min(i,PAL.length-1)]};border-radius:7px"></div></div>
  <div style="font-size:13.5px"><b>${pc.toFixed(1)}%</b> <span style="color:var(--mu)">(${rs.length} FU)</span></div></div>`}).join('')+`<div class="note" style="margin-top:2px">Total ${cur.length} FU${st.fuu!='ALL'?' · '+st.fuu:st.fub!='ALL'?' · Branch '+st.fub:' Jabar'}</div></div>`;
 // themes
 const th=(k,title)=>{const t=[...group(cur,r=>r[k])].sort((x,y)=>y[1].length-x[1].length);return`<table><tr><th>${title}</th><th>Jumlah</th><th>%</th><th>GraPARI</th></tr>`+t.map(([n,rs])=>`<tr><td>${n}</td><td><b>${rs.length}</b></td><td>${fup(rs.length/cur.length*100)}</td><td style="text-align:left;font-size:12px">${[...new Set(rs.map(r=>r.u.replace('GraPARI ','')))].join(', ')}</td></tr>`).join('')+'</table>'};
 $('fu4').innerHTML=th('tf','Tema Customer Feedback');$('fu5').innerHTML=th('tc','Hasil Callback / Follow Up');
 const d=cur.slice().sort((x,y)=>x.sd<y.sd?1:-1);
 $('fu6').innerHTML='<table><tr><th>Tgl survey</th><th>GraPARI</th><th>Skor</th><th>Kategori 2</th><th style="min-width:220px">Customer Feedback</th><th style="min-width:260px">Callback Notes / Follow Up Notes</th><th>Approval</th><th>SLA</th></tr>'+
  d.map(r=>`<tr><td style="white-space:nowrap">${r.sd.slice(8,10)}/${r.sd.slice(5,7)}</td><td style="text-align:left">${r.u.replace('GraPARI ','')}</td><td>${r.sc}</td><td style="text-align:left">${r.k2}</td><td style="text-align:left;white-space:normal">${fuesc(r.fb)||'<span style="color:var(--mu)">–</span>'}</td><td style="text-align:left;white-space:normal">${fuesc(r.cb)}${r.fun&&r.fun!=r.cb?`<div style="color:var(--mu);font-size:12px;margin-top:3px">FU: ${fuesc(r.fun)}</div>`:''}${!r.cb&&!r.fun?'<span style="color:var(--mu)">Belum ada callback</span>':''}</td><td>${r.aps}</td><td style="color:${r.sla=='Out SLA'?'#C0392B':'inherit'}">${r.sla}</td></tr>`).join('')+'</table>';
}
$('fum').innerHTML=FU.m.map((m,i)=>`<option value="${i}">${m.replace(/^Okt$/,'Oktober').replace(/^Nov \((1–\d+)\)$/,'November ($1 Nov, parsial)')}</option>`).join('')+'<option value="all">All Month</option>';$('fum').value='0';
$('fum').onchange=e=>{const v=e.target.value;st.fum=v=='all'?'all':+v;renderFU()};
function fuSel(){const e=$('fub');e.innerHTML=(st.fuu!='ALL'?`<option value="__U">${st.fuu}</option>`:'')+['ALL','Bandung','Cirebon','Soreang','Tasikmalaya'].map(b=>`<option value="${b}">${b=='ALL'?'Semua branch':b}</option>`).join('')+((st.fub!='ALL'||st.fuu!='ALL')?'<option value="__R">↺ Reset filter</option>':'');e.value=st.fuu!='ALL'?'__U':st.fub}fuSel();
$('fub').onchange=e=>{const v=e.target.value;if(v=='__U')return;if(v=='__R'){st.fub='ALL';st.fuu='ALL'}else{st.fub=v;st.fuu='ALL'}renderFU()};
async function exportFU(){const wb=XLSX.utils.book_new(),cur=fucur();
 XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Tgl survey','Bulan','Branch','GraPARI','NIK CSR','Skor','Kategori 1','Kategori 2','Service','KIP','Customer Feedback','Callback Notes','Follow Up Notes','Follow Up Status','Approval Status','Approval Notes','SLA','Survey→Submit (jam)','Submit→Approval (jam)','Tema Feedback','Tema Callback'],
  ...cur.map(r=>[r.sd,FU.m[r.m],r.br,r.u,r.nik,r.sc,r.k1,r.k2,r.svc,r.kip,r.fb,r.cb,r.fun,r.fus,r.aps,r.apn,r.sla,r.hs,r.ha,r.tf,r.tc])]),'Detail FU');
 await saveFile('FU_tNPS_Jabar_'+(st.fum=='all'?'All':FU.m[st.fum]).replace(/[^\w]+/g,'-')+'.xlsx',xlsxBlob(wb));}


/* ===== ORDER module ===== */
/* data ORD dimuat dari data/ORD.json oleh loader.js */
st.ot='all';st.ob='ALL';st.ou='ALL';
const OGN=['Completed (PS)','Fallout','Cancel','In progress'],OGC=['#6C63D9','#E8912D','#C0392B','#7FB6D9'];
function oa(rs){const n=rs.length,g=[0,0,0,0];let i=0,o=0,h=0,hn=0,ov=0,op=0,fo=0,pv3=0,fv3=0;
 for(const r of rs){g[r[5]]++;if(r[8]==1)i++;else if(r[8]==0)o++;else if(r[8]==3){ov++;if(r[5]==3)pv3++;else fv3++}else if(r[8]==2&&r[5]==3)op++;if(r[9]!=null){h+=r[9];hn++}if(r[6]>=0)fo++}
 return{n,pv3,fv3,c:g[0],f:g[1],x:g[2],p:g[3],rp:n?g[0]/n*100:null,i,o,sl:i+o?i/(i+o)*100:null,ov,op,ah:hn?h/hn:null,fo}}
const ofh=h=>h==null?'–':h<1?Math.round(h*60)+' mnt':h<48?h.toFixed(1)+' jam':(h/24).toFixed(1)+' hari';
const ofp=v=>v==null?'–':v.toFixed(1)+'%';
function obase(skipU){const ui=st.ou=='ALL'?-1:ORD.u.indexOf(st.ou);return ORD.rows.filter(r=>(st.ob=='ALL'||ORD.br[r[1]]==st.ob)&&(skipU||st.ou=='ALL'||r[2]==ui))}
function ocur(skipU){return obase(skipU).filter(r=>st.ot=='all'||r[0]==st.ot)}
function orSub(){const el=$('osub'),cnt=ORD.ty.map((_,i)=>ORD.rows.filter(r=>r[0]==i).length);
 el.innerHTML='<span class="sl">Order Type ·</span>'+[['all','Semua',ORD.rows.length],...ORD.ty.map((t,i)=>[i,t,cnt[i]])].map(([k,l,n])=>`<button class="tab sb${String(st.ot)==String(k)?' on':''}" data-o="${k}">${l} <span style="font-weight:500;opacity:.7">(${n})</span></button>`).join('');
 el.querySelectorAll('.sb').forEach(b=>b.onclick=()=>{const v=b.dataset.o;st.ot=v=='all'?'all':+v;renderOR()})}

function orAO(cur){
 const el=$('orao'),ao=ORD.ty.indexOf('AO');if(st.ot!==ao||!ORD.tg){el.innerHTML='';return ''}
 const pr=ORD.d1/30,units=Object.keys(ORD.tg).filter(u=>(st.ob=='ALL'||ORD.tgb[u]==st.ob)&&(st.ou=='ALL'||u==st.ou));
 const rows=units.map(u=>{const ui=ORD.u.indexOf(u),rs=ui<0?[]:cur.filter(r=>r[2]==ui),ps=rs.filter(r=>r[5]==0).length,t=ORD.tg[u],tm=t*pr;
  return{key:u,name:u,br:ORD.tgb[u],t,tm,n:rs.length,ps,a:t?ps/t*100:null,am:tm?ps/tm*100:null,gap:ps-Math.round(tm),html:''}});
 rows.forEach(x=>x.html=`<td>${x.name}</td><td style="text-align:left">${x.br}</td><td>${fi(x.t)}</td><td>${x.tm.toFixed(1)}</td><td>${fi(x.n)}</td><td><b>${fi(x.ps)}</b></td><td><b style="color:${x.a>=x.tm/x.t*100?'#2E7D32':'#C0392B'}">${ofp(x.a)}</b></td><td><b style="color:${x.am>=100?'#2E7D32':'#C0392B'}">${ofp(x.am)}</b></td><td style="color:${x.gap>=0?'#2E7D32':'#C0392B'}">${x.gap>=0?'+':''}${x.gap}</td>`);
 const T=rows.reduce((a,x)=>a+x.t,0),P=rows.reduce((a,x)=>a+x.ps,0),N=rows.reduce((a,x)=>a+x.n,0),TM=T*pr;
 // CSR
 const sd=D.siad||{},cs=[...group(cur,r=>r[14])].map(([k,rs])=>{const nik=ORD.nik[k],sv=sd[nik],x=oa(rs),uu=[...group(rs,r=>r[2])].sort((p,q)=>q[1].length-p[1].length)[0][0];
  return{key:nik||'-',name:sv?sv[0]:'(tidak ada di SIAD)',nik:nik||'-',job:sv?sv[1]:'',gp:sv&&sv[4]?sv[4]:ORD.u[uu],...x,html:`<td>${nik||'–'}</td><td style="text-align:left;font-weight:700">${sv?sv[0]:'<span style="color:var(--mu)">(tidak ada di SIAD)</span>'}</td><td style="text-align:left">${sv?sv[1].replace(/_/g,' '):''}</td><td style="text-align:left">${sv&&sv[4]?sv[4]:ORD.u[uu]}</td><td><b>${x.n}</b></td><td>${x.c}</td><td><b>${ofp(x.rp)}</b></td><td>${ofh(x.ah)}</td>`}});
 const sdc=cs.filter(x=>x.job).length;
 el.innerHTML=`<h2 style="margin-top:16px"><span class="ic">🧑‍💼</span>Performansi/CSR</h2><p class="note" style="margin:0 0 8px">Order AO per CSR berdasarkan NIK pembuat order, nama &amp; GraPARI dari data SIAD · ${cs.length} CSR (${sdc} tercocokkan SIAD) · ditampilkan 10 teratas, gulir untuk melihat lainnya.</p><div class="tw" style="max-height:432px" id="orao2"></div>`;
 st.sort.orao2=st.sort.orao2||['n',-1];table('orao2',cs,[['NIK','nik'],['Nama CSR','name'],['Job Function','job'],['GraPARI','gp'],['Total AO','n'],['PS','c'],['%RE to PS','rp'],['Rata-rata Provi Time','ah']],null,null);
 return{T,P,TM};
}
function renderOR(){
 orSub();const cur=ocur(),a=oa(cur),tl=st.ot=='all'?'Semua Order Type':'Order Type '+ORD.ty[st.ot];
 $('orttl').textContent=tl+(st.ou!='ALL'?' · '+st.ou:st.ob!='ALL'?' · '+st.ob:'');
 $('orfl').innerHTML=st.ou!='ALL'?`<div class="note" style="margin:0 0 10px;padding:8px 12px;border-radius:8px;background:#FDF0E3;color:#7A4A12">Filter GraPARI aktif: <b>${st.ou}</b> – semua angka, chart dan tabel di bawah hanya untuk GraPARI ini. <a href="#" onclick="st.ou='ALL';renderOR();return false" style="color:#B5541C;font-weight:700">Tampilkan semua GraPARI</a></div>`:'';
 $('ormeta').textContent=`Sumber: Order.xlsx (sheet Nov Utoip) · order ${ORD.d0}–${ORD.d1} Nov 2026 · data per ${ORD.cut} · ${a.n} order`;
 const per=`Nov (${ORD.d0}–${ORD.d1})`,kc=(t,v,sub,c)=>`<div class="card kpi" style="border-left-color:${c}"><div class="t">${t} · ${per}</div><div class="v">${v}</div><div class="note">${sub}</div></div>`;
 $('ork').innerHTML=kc('🧾 Total Order',fi(a.n),`MOMO ${fi(cur.filter(r=>r[10]==0).length)} · TOMO ${fi(cur.filter(r=>r[10]==1).length)}`,'var(--k1)')
  +kc('✅ RE to PS',ofp(a.rp),`Completed ${fi(a.c)} dari ${fi(a.n)} order`,'var(--k2)')
  +kc('⏱️ %SLA (RE → Provi)',ofp(a.sl),`In SLA ${fi(a.i)} · Out SLA ${a.o} · rata-rata ${ofh(a.ah)}`,'var(--k3)')
  +kc('⚠️ Fallout',fi(a.f),`Masih fallout saat ini (${a.fv3} sudah lewat SLA) · pernah fallout ${fi(a.fo)} order`,'#E8912D')
  +kc('🚫 Cancel',fi(a.x),`${ofp(a.n?a.x/a.n*100:null)} dari total order`,'#C0392B')
  +kc('🔄 In progress',fi(a.p),`Sudah lewat SLA ${a.pv3} · masih dalam SLA ${a.op}`,'#7FB6D9');
 const isAO=st.ot===ORD.ty.indexOf('AO')&&!!ORD.tg,tgB=b=>Object.keys(ORD.tg||{}).filter(u=>ORD.tgb[u]==b&&(st.ou=='ALL'||u==st.ou)).reduce((a,u)=>a+ORD.tg[u],0),tgAll=()=>ORD.br.filter(b=>st.ob=='ALL'||b==st.ob).reduce((a,b)=>a+tgB(b),0);
 const mkRow=(k,rs,t,extra)=>{const x=oa(rs),ac=isAO&&t?x.c/t*100:null;return{key:k,name:k,...x,t:isAO?t:null,ac,...(extra||{}),html:(extra&&extra.brh||'')+`<td>${isAO?fi(t):'–'}</td><td><b>${fi(x.n)}</b></td><td>${fi(x.c)}</td><td><b>${ofp(x.rp)}</b></td><td><b style="color:${ac==null?'inherit':ac>=ORD.d1/30*100?'#2E7D32':'#C0392B'}">${ofp(ac)}</b></td><td>${ofh(x.ah)}</td>`}};
 const CO=[['Target','t'],['Total Order','n'],['PS','c'],['%RE to PS','rp'],['%Acv','ac'],['Rata-rata Provi Time','ah']];
 const br=ORD.br.filter(b=>st.ob=='ALL'||b==st.ob).map(b=>mkRow(b,cur.filter(r=>ORD.br[r[1]]==b),tgB(b),{brh:`<td>${b}</td>`})).filter(x=>x.n||x.t);
 {const g=orAO(cur);if(g){$('ork').innerHTML+=kc('🎯 Acv to target',ofp(g.T?g.P/g.T*100:null),`AO COMPLETED (PS) ${fi(g.P)} ÷ target Nov ${fi(g.T)}`,'#2E9E6B')}}
 $('or1n').innerHTML=isAO?`Target = target AO November per GraPARI (dijumlahkan per branch). %Acv = PS ÷ target bulan; warna hijau = sudah sesuai laju target s.d. ${ORD.d1} Nov (${(ORD.d1/30*100).toFixed(1)}% dari target). Rata-rata Provi Time = RE Ts → Provi Ts order COMPLETED.`:'Target hanya tersedia untuk Order Type AO. Rata-rata Provi Time = RE Ts → Provi Ts order COMPLETED. Fallout, cancel dan in progress dapat dilihat di Detail Process State.';
 $('or1').innerHTML='<table><tr><th>Branch</th>'+CO.map(c=>`<th>${c[0]}</th>`).join('')+'</tr>'+br.map(x=>`<tr>${x.html}</tr>`).join('')+`<tr style="font-weight:700;background:var(--sf)">${mkRow('Jabar',cur,tgAll(),{brh:`<td>${st.ob=='ALL'&&st.ou=='ALL'?'Jabar':'Total'}</td>`}).html}</tr></table>`;
 const curA=ocur(true),gmap=new Map([...group(curA,r=>ORD.u[r[2]])]);if(isAO)Object.keys(ORD.tg).filter(u=>st.ob=='ALL'||ORD.tgb[u]==st.ob).forEach(u=>{if(!gmap.has(u))gmap.set(u,[])});
 const gu=[...gmap].map(([u,rs])=>{const b=rs.length?ORD.br[rs[0][1]]:ORD.tgb[u]||'';return mkRow(u,rs,isAO?(ORD.tg[u]||0):null,{br:b,brh:`<td>${u}</td><td style="text-align:left">${b}</td>`})});
 st.sort.or2=st.sort.or2||['n',-1];table('or2',gu,[['GraPARI','name'],['Branch','br'],...CO],k=>{st.ou=st.ou==k?'ALL':k;renderOR();$('pg13').scrollIntoView({behavior:'smooth'})},st.ou);
 // daily
 const D0=1,D1=30,W=1120,H=280,L=44,R=12,T=26,B=40,cw=(W-L-R)/(D1-D0+1),dd={};cur.forEach(r=>{(dd[r[3]]=dd[r[3]]||[0,0,0,0])[r[5]]++});
 const mx=Math.max(1,...Object.values(dd).map(v=>v[0]+v[1]+v[2]+v[3]))*1.15,Y=v=>T+(H-T-B)*(1-v/mx),dow=d=>new Date(2026,10,d).getDay();
 let g=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto">`;
 for(let k=0;k<=4;k++){const v=mx/1.15*k/4,y=Y(v);g+=`<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" stroke="#E6E7EF"/><text x="${L-6}" y="${y+4}" text-anchor="end" font-size="11" fill="#8A8DA3">${Math.round(v)}</text>`}
 for(let d=D0;d<=D1;d++){const x=L+(d-D0)*cw,v=dd[d];if(v){let acc=0;v.forEach((c,j)=>{if(!c)return;const y0=Y(acc),y1=Y(acc+c);g+=`<rect x="${x+cw*0.15}" y="${y1}" width="${cw*0.7}" height="${y0-y1}" fill="${OGC[j]}"><title>${d} Nov · ${OGN[j]}: ${c}</title></rect>`;acc+=c});g+=`<text x="${x+cw/2}" y="${Y(acc)-4}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#2B2D42">${acc}</text>`}
  g+=`<text x="${x+cw/2}" y="${H-B+15}" text-anchor="middle" font-size="10.5" fill="${dow(d)==0?'#D7263D':'#6B7089'}">${d}</text>`}
 g+=`<text x="${L}" y="${H-6}" font-size="11" fill="#6B7089">Tanggal order (Order Ts) · merah = hari Minggu</text></svg>`;
 const nd=Object.keys(dd).length,tot=cur.length;
 $('or3').innerHTML=`<div class="note" style="display:flex;gap:16px;flex-wrap:wrap;margin:0 0 4px">${OGN.map((n,j)=>`<span><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${OGC[j]};vertical-align:-1px"></span> ${n}</span>`).join('')}<span>Rata-rata <b>${nd?(tot/nd).toFixed(1):0}</b> order/hari (${nd} hari ada order)</span></div>`+g;
 // per order type
 const tb=obase(),ty=ORD.ty.map((t,i)=>({t,i,...oa(tb.filter(r=>r[0]==i))})),ta=oa(tb);
 const trow=(x,lab,bold)=>`<tr${bold?' style="font-weight:700;background:var(--sf)"':st.ot===x.i?' style="background:#EEEDFC"':''}><td>${lab}</td><td>${fi(x.n)}</td><td>${fi(x.c)}</td><td><b>${ofp(x.rp)}</b></td><td>${x.f}</td><td>${x.x}</td><td>${x.p}</td><td>${x.i}</td><td style="color:${x.o?'#C0392B':'inherit'}">${x.o}</td><td><b>${ofp(x.sl)}</b></td><td>${ofh(x.ah)}</td><td style="color:${x.ov?'#C0392B':'inherit'}">${x.ov}</td></tr>`;
 $('or4').innerHTML='<table><tr><th>Order Type</th><th>Total order</th><th>Completed</th><th>%RE to PS</th><th>Fallout</th><th>Cancel</th><th>In progress</th><th>In SLA</th><th>Out SLA</th><th>%SLA</th><th>Rata-rata RE→Provi</th><th>Fallout + in progress lewat SLA</th></tr>'+ty.filter(x=>x.n).map(x=>trow(x,x.t)).join('')+trow(ta,'Total',1)+'</table>';
 const ps=[...group(cur,r=>r[4])].sort((x,y)=>y[1].length-x[1].length);
 $('or5').innerHTML='<table><tr><th>Process State</th><th>Kelompok</th><th>Jumlah</th><th>%</th></tr>'+ps.map(([k,rs])=>`<tr><td style="text-align:left">${ORD.ps[k]}</td><td style="text-align:left"><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${OGC[rs[0][5]]}"></span> ${OGN[rs[0][5]]}</td><td><b>${rs.length}</b></td><td>${ofp(rs.length/cur.length*100)}</td></tr>`).join('')+'</table>';
 const cp=cur.filter(r=>r[9]!=null),bk=[['< 1 jam',0,1],['1 – 6 jam',1,6],['6 – 24 jam',6,24],['1 – 3 hari',24,72],['3 – 7 hari',72,168],['> 7 hari',168,1e9]];
 $('or6').innerHTML='<table><tr><th>Durasi RE → Provi</th><th>Jumlah</th><th>%</th></tr>'+bk.map(([l,a0,a1])=>{const n=cp.filter(r=>r[9]>=a0&&r[9]<a1).length;return`<tr><td style="text-align:left">${l}</td><td><b>${n}</b></td><td>${ofp(cp.length?n/cp.length*100:null)}</td></tr>`}).join('')+`<tr style="font-weight:700;background:var(--sf)"><td>Total COMPLETED</td><td>${cp.length}</td><td>100%</td></tr></table>`;
 // fallout
 const fr=cur.filter(r=>r[6]>=0),fcg=[...group(fr,r=>r[6])].sort((x,y)=>y[1].length-x[1].length);
 $('or7').innerHTML=!fr.length?'<p class="note">Tidak ada order dengan Fallout Category pada pilihan ini.</p>':'<table><tr><th>Fallout Category</th><th>Order pernah fallout</th><th>% dari order fallout</th><th>% dari total order</th><th>Masih fallout</th><th>Akhirnya Completed</th><th>Cancel</th><th>In progress</th><th style="min-width:280px">Reason teratas</th></tr>'+
  fcg.map(([k,rs])=>{const g=[0,0,0,0];rs.forEach(r=>g[r[5]]++);const top=[...group(rs.filter(r=>r[7]>=0),r=>r[7])].sort((x,y)=>y[1].length-x[1].length).slice(0,3).map(([q,z])=>`${ORD.fr[q]} (${z.length})`).join('; ');
   return`<tr><td style="text-align:left"><b>${ORD.fc[k]}</b></td><td><b>${rs.length}</b></td><td>${ofp(rs.length/fr.length*100)}</td><td>${ofp(rs.length/cur.length*100)}</td><td style="color:${g[1]?'#C0392B':'inherit'}">${g[1]}</td><td>${g[0]}</td><td>${g[2]}</td><td>${g[3]}</td><td style="text-align:left;white-space:normal;font-size:12.5px">${top||'–'}</td></tr>`}).join('')+
  `<tr style="font-weight:700;background:var(--sf)"><td>Total</td><td>${fr.length}</td><td>100%</td><td>${ofp(fr.length/cur.length*100)}</td><td>${fr.filter(r=>r[5]==1).length}</td><td>${fr.filter(r=>r[5]==0).length}</td><td>${fr.filter(r=>r[5]==2).length}</td><td>${fr.filter(r=>r[5]==3).length}</td><td></td></tr></table>`;
 const rr=[...group(fr.filter(r=>r[7]>=0),r=>r[7]+'|'+r[6])].map(([k,rs])=>({k,rs})).sort((x,y)=>y.rs.length-x.rs.length).slice(0,25);
 $('or8').innerHTML=!rr.length?'<p class="note">Tidak ada fallout reason.</p>':'<table><tr><th>#</th><th style="min-width:300px">Fallout Reason (diringkas)</th><th>Fallout Category</th><th>Order</th><th>Masih fallout</th><th>Order Type</th></tr>'+rr.map(({rs},i)=>`<tr><td>${i+1}</td><td style="text-align:left;white-space:normal">${ORD.fr[rs[0][7]]}</td><td style="text-align:left">${ORD.fc[rs[0][6]]}</td><td><b>${rs.length}</b></td><td>${rs.filter(r=>r[5]==1).length}</td><td style="text-align:left">${[...new Set(rs.map(r=>ORD.ty[r[0]]))].join(', ')}</td></tr>`).join('')+'</table>';
}
$('orm').innerHTML=`<option value="0">November (${ORD.d0}–${ORD.d1} Nov, parsial)</option>`;
$('orb').innerHTML=['ALL',...ORD.br].map(b=>`<option value="${b}">${b=='ALL'?'Semua branch':b}</option>`).join('');
$('orb').onchange=e=>{st.ob=e.target.value;st.ou='ALL';renderOR()};
async function exportOrder(){const wb=XLSX.utils.book_new(),cur=ocur();
 XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Tgl order','Order Type','Branch','GraPARI','Unit Type','Bisnis Model','Process State','Kelompok','Target SLA (hari)','RE→Provi (jam)','Status SLA','Fallout Category','Fallout Reason (diringkas)'],
  ...cur.map(r=>[r[3]+' Nov 2026',ORD.ty[r[0]],ORD.br[r[1]],ORD.u[r[2]],ORD.ut[r[11]],r[10]?'TOMO':'MOMO',ORD.ps[r[4]],OGN[r[5]],r[13],r[9],['Out SLA','In SLA','Open (dalam SLA)','Open (lewat SLA)'][r[8]]||'-',r[6]>=0?ORD.fc[r[6]]:'-',r[7]>=0?ORD.fr[r[7]]:'-'])]),'Order');
 await saveFile('Order_Jabar_'+(st.ot=='all'?'Semua':ORD.ty[st.ot])+'.xlsx',xlsxBlob(wb));}


/* ===== Kawalan Admin CC module ===== */
/* data ACC dimuat dari data/ACC.json oleh loader.js */
st.as='ao';st.am=2;st.ab='ALL';
const ACM=['Agustus','September','Oktober','November'],ACS=['Agu','Sep','Okt','Nov'],ACL=[31,30,31,30];
const ACT={ao:['AO','ao'],mo:['Modoroso','mo'],tk:['create tiket','tk'],nm:['Order Non Modoroso','nm'],on:['ONTRUST','on']};
const acp=v=>v==null||isNaN(v)?'–':v.toFixed(1)+'%',acx=(c,p)=>p?((c-p)/p*100):null,acmom=v=>v==null?'–':`<span style="color:${v>=0?'#2E7D32':'#C0392B'}">${v>=0?'▲ +':'▼ '}${v.toFixed(1)}%</span>`;
const acBrIdx=(o)=>{const b=o.br||[];return st.ab=='ALL'?null:b.indexOf(st.ab)};
function acBase(k){const o=ACC[k],bi=o.br?o.br.indexOf(st.ab):-1,col={ao:7,mo:6,tk:3,nm:5,on:2}[k];return o.rows.filter(r=>st.ab=='ALL'||r[col]==bi)}
function acCur(k){return acBase(k).filter(r=>st.am=='all'||r[0]==st.am)}
function acPrv(k){if(st.am=='all'||st.am==0)return null;const cut=st.am==3?ACC[k].nmax:99;return acBase(k).filter(r=>r[0]==st.am-1&&r[1]<=cut)}
const acPer=k=>st.am=='all'?'Agu–Nov':ACS[st.am]+(st.am==3?` (1–${ACC[k].nmax})`:''),acPm=k=>st.am=='all'||st.am==0?'':ACS[st.am-1]+(st.am==3?` (1–${ACC[k].nmax})`:'');
function acKpi(k,t,v,sub,c){return`<div class="card kpi" style="border-left-color:${c}"><div class="t">${t} · ${acPer(k)}</div><div class="v">${v}</div><div class="note">${sub}</div></div>`}
function acTrend(k,rows,gfn,names,colors){
 if(st.am=='all'){const W=1120,H=260,L=48,R=12,T=26,B=40,cw=(W-L-R)/4,c=[0,1,2,3].map(m=>{const a=names.map(()=>0);rows.filter(r=>r[0]==m).forEach(r=>a[gfn(r)]++);return a}),mx=Math.max(1,...c.map(a=>a.reduce((x,y)=>x+y,0)))*1.15,Y=v=>T+(H-T-B)*(1-v/mx);
  let g=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto">`;for(let m=0;m<4;m++){let acc=0;const x=L+m*cw;c[m].forEach((v,j)=>{if(!v)return;g+=`<rect x="${x+cw*.25}" y="${Y(acc+v)}" width="${cw*.5}" height="${Y(acc)-Y(acc+v)}" fill="${colors[j]}"><title>${ACM[m]} · ${names[j]}: ${v}</title></rect>`;acc+=v});g+=`<text x="${x+cw/2}" y="${Y(acc)-5}" text-anchor="middle" font-size="12" font-weight="700" fill="#2B2D42">${fi(acc)}</text><text x="${x+cw/2}" y="${H-B+16}" text-anchor="middle" font-size="12" fill="#6B7089">${ACM[m]}${m==3?' (1–'+ACC[k].nmax+')':''}</text>`}
  return acLeg(names,colors,'Per bulan (pilih satu bulan untuk trend harian)')+g+'</svg>'}
 const m=st.am,nd=ACL[m],last=m==3?ACC[k].nmax:nd,W=1120,H=270,L=44,R=12,T=26,B=40,cw=(W-L-R)/nd,dd={};rows.forEach(r=>{(dd[r[1]]=dd[r[1]]||names.map(()=>0))[gfn(r)]++});
 const pv=acPrv(k),pd={};if(pv)pv.forEach(r=>pd[r[1]]=(pd[r[1]]||0)+1);
 const mx=Math.max(1,...Object.values(dd).map(a=>a.reduce((x,y)=>x+y,0)),...Object.values(pd))*1.15,Y=v=>T+(H-T-B)*(1-v/mx),dow=d=>new Date(2026,7+m,d).getDay();
 let g=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto">`;
 for(let q=0;q<=4;q++){const v=mx/1.15*q/4,y=Y(v);g+=`<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" stroke="#E6E7EF"/><text x="${L-6}" y="${y+4}" text-anchor="end" font-size="11" fill="#8A8DA3">${Math.round(v)}</text>`}
 for(let d=1;d<=nd;d++){const x=L+(d-1)*cw,a=dd[d];if(a){let acc=0;a.forEach((v,j)=>{if(!v)return;g+=`<rect x="${x+cw*.15}" y="${Y(acc+v)}" width="${cw*.7}" height="${Y(acc)-Y(acc+v)}" fill="${colors[j]}"><title>${d} ${ACS[m]} · ${names[j]}: ${v}${pv?` · ${ACS[m-1]} tgl ${d}: ${pd[d]||0}`:''}</title></rect>`;acc+=v});g+=`<text x="${x+cw/2}" y="${Y(acc)-4}" text-anchor="middle" font-size="10" font-weight="700" fill="#2B2D42">${acc}</text>`}
  g+=`<text x="${x+cw/2}" y="${H-B+15}" text-anchor="middle" font-size="10.5" fill="${dow(d)==0?'#D7263D':'#6B7089'}">${d}</text>`}
 if(m>0){const pts=[];for(let d=1;d<=Math.min(nd,ACL[m-1]);d++){const v=acBase(k).filter(r=>r[0]==m-1&&r[1]==d).length;pts.push(`${(L+(d-1)*cw+cw/2).toFixed(1)},${Y(v).toFixed(1)}`)}g+=`<polyline fill="none" stroke="#E8912D" stroke-width="2" stroke-dasharray="5 4" points="${pts.join(' ')}"/>`}
 const tot=rows.length,days=new Set(rows.map(r=>r[1])).size,pk=Object.entries(dd).map(([d,a])=>[d,a.reduce((x,y)=>x+y,0)]).sort((x,y)=>y[1]-x[1])[0];
 return acLeg(names,colors,`Rata-rata <b>${days?(tot/days).toFixed(1):0}</b>/hari aktif${pk?` · puncak <b>${pk[0]} ${ACS[m]}</b> (${pk[1]})`:''}${m>0?` · <span style="display:inline-block;width:18px;border-top:2px dashed #E8912D;vertical-align:3px"></span> ${ACM[m-1]} (tanggal yang sama)`:''}`)+g+`<text x="${L}" y="${H-6}" font-size="11" fill="#6B7089">Tanggal (merah = hari Minggu)</text></svg>`}
function acLeg(n,c,extra){return`<div class="note" style="display:flex;gap:16px;flex-wrap:wrap;margin:0 0 4px">${n.length>1?n.map((x,j)=>`<span><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${c[j]};vertical-align:-1px"></span> ${x}</span>`).join(''):''}<span>${extra}</span></div>`}
function acSimple(rows,lab,labels,idx){const g=[...group(rows,r=>r[idx])].sort((x,y)=>y[1].length-x[1].length),n=rows.length,mx=g.length?g[0][1].length:1;
 return`<table><tr><th style="text-align:left">${lab}</th><th>Jumlah</th><th>%</th><th style="width:45%"></th></tr>`+g.map(([k,rs])=>`<tr><td style="text-align:left">${labels[k]}</td><td><b>${fi(rs.length)}</b></td><td>${acp(rs.length/n*100)}</td><td><div style="background:#F0F0F7;border-radius:6px;height:16px"><div style="width:${(rs.length/mx*100).toFixed(1)}%;height:100%;background:#6C63D9;border-radius:6px"></div></div></td></tr>`).join('')+`<tr style="font-weight:700;background:var(--sf)"><td style="text-align:left">Total</td><td>${fi(n)}</td><td>100%</td><td></td></tr></table>`}
const H2=(ic,t,n)=>`<h2 style="margin-top:16px"><span class="ic">${ic}</span>${t}</h2>${n?`<p class="note" style="margin:0 0 8px">${n}</p>`:''}`;
function acSub(){const el=$('asub');el.innerHTML='<span class="sl">Report ·</span>'+Object.entries(ACT).map(([k,v])=>`<button class="tab sb${st.as==k?' on':''}" data-a="${k}">${v[0]}</button>`).join('');el.querySelectorAll('.sb').forEach(b=>b.onclick=()=>{st.as=b.dataset.a;renderAC()})}
function renderAC(){
 acSub();const k=st.as,o=ACC[k],cur=acCur(k),prv=acPrv(k),pm=acPm(k),n=cur.length,np=prv?prv.length:null;
 $('acttl').textContent=ACT[k][0]+(st.ab!='ALL'?' · '+st.ab:'');
 $('acmeta').textContent=`Sumber: ${ACC.src} · ${{ao:'sheet AO - 0 (tanggal: TGL ORDER)',mo:'sheet MODOROSO - 1 (tanggal: TGL ORDER)',tk:'sheet INPUT TIKET - 2 (tanggal: TANGGAL INPUT)',nm:'sheet INPUT ORDER NON MODOROSO - 6 (tanggal: TANGGAL ORDER)',on:'sheet ONTRUST ONT HVC - 5 (tanggal: TGL INPUT)'}[k]} · data s.d. ${ACC[k].nmax} Nov 2026`;
 const brs=['ALL',...(o.br||[]).filter(b=>b!='(kosong)'&&b!='Lainnya')];if($('acb').dataset.k!=k){$('acb').innerHTML=brs.map(b=>`<option value="${b}">${b=='ALL'?'Semua branch':b}</option>`).join('');$('acb').dataset.k=k;if(!brs.includes(st.ab))st.ab='ALL';$('acb').value=st.ab}
 const momT=pm?` · ${pm}: ${fi(np)} · MoM ${acmom(acx(n,np))}`:'';let K='',Bd='';
 if(k=='ao'){const c=cur.filter(r=>r[3]==0),i=cur.filter(r=>r[3]==1),cp=cur.filter(r=>r[4]==0).length,cc=cur.filter(r=>r[4]==1).length;
  K=acKpi(k,'🆕 Total AO',fi(n),'Order AO yang dikawal'+momT,'var(--k1)')+acKpi(k,'✅ CLOSED',fi(c.length),`${acp(n?c.length/n*100:null)} · Completed ${fi(cp)} · Cancelled ${fi(cc)}`,'var(--k2)')+acKpi(k,'🔄 INPROGRESS',fi(i.length),`${acp(n?i.length/n*100:null)} dari total AO`,'#E8912D');
  const g=[...group(cur,r=>r[2])].map(([u,rs])=>{const a=rs.filter(r=>r[3]==0).length,ip=rs.length-a,b=group(rs,r=>r[7]),bb=[...b].sort((x,y)=>y[1].length-x[1].length)[0][0];return{key:o.u[u],name:o.u[u],br:o.br[bb],n:rs.length,cl:a,cp:rs.filter(r=>r[4]==0).length,cc:rs.filter(r=>r[4]==1).length,ip,pc:a/rs.length*100,html:`<td>${o.u[u]}</td><td style="text-align:left">${o.br[bb]}</td><td><b>${rs.length}</b></td><td>${a}</td><td>${rs.filter(r=>r[4]==0).length}</td><td>${rs.filter(r=>r[4]==1).length}</td><td style="color:${ip?'#C0392B':'inherit'};font-weight:${ip?700:400}">${ip}</td><td>${acp(a/rs.length*100)}</td>`}});
  Bd=H2('📆','Trend Monitoring Daily AO')+'<div id="act1"></div>'+H2('🏬','Detail AO per Unit','Status dari kolom HASIL (CLOSED / INPROGRESS). Completed dan Cancelled dari kolom INPROGRESS.')+'<div class="tw" style="max-height:420px" id="act2"></div>'+H2('⚠️','Fallout Group – AO berstatus INPROGRESS')+'<div class="two"><div class="tw" id="act3"></div><div class="tw" id="act4"></div></div>'+H2('📝','Detail AO INPROGRESS')+'<div class="tw" style="max-height:420px" id="act5"></div>';
  $('ack').innerHTML=K;$('acbody').innerHTML=Bd;$('act1').innerHTML=acTrend(k,cur,r=>r[3],['CLOSED','INPROGRESS'],['#6C63D9','#E8912D']);
  st.sort.act2=st.sort.act2||['n',-1];table('act2',g,[['Unit (Channel Input)','name'],['Branch','br'],['Total AO','n'],['CLOSED','cl'],['Completed','cp'],['Cancelled','cc'],['INPROGRESS','ip'],['% CLOSED','pc']],null,null);
  $('act3').innerHTML=i.length?acSimple(i,'Fallout Group',o.fg,5):'<p class="note">Tidak ada AO berstatus INPROGRESS pada pilihan ini.</p>';
  $('act4').innerHTML=i.length?acSimple(i,'Last Update (INPROGRESS)',o.lu,6):'';
  $('act5').innerHTML=i.length?'<table><tr><th>Tgl order</th><th>Unit</th><th>Branch</th><th>Order ID</th><th>Fallout Group</th><th>Last Update</th><th>Umur (hari)</th><th>Eskalasi ke</th><th style="min-width:240px">Fallout status / Keterangan</th></tr>'+i.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(r=>`<tr><td>${r[1]} ${ACS[r[0]]}</td><td style="text-align:left">${o.u[r[2]]}</td><td>${o.br[r[7]]}</td><td style="font-size:12px">${r[11]}</td><td style="text-align:left">${o.fg[r[5]]}</td><td style="text-align:left">${o.lu[r[6]]}</td><td>${r[9]}</td><td style="text-align:left;font-size:12px">${r[12]||'–'}</td><td style="text-align:left;white-space:normal;font-size:12.5px">${[o.fs[r[8]],r[10]].filter(Boolean).join(' · ')||'–'}</td></tr>`).join('')+'</table>':'';}
 if(k=='mo'){const c=cur.filter(r=>r[4]==0).length,i=n-c;
  K=acKpi(k,'🔁 Total Order Modoroso',fi(n),'Order yang dikawal'+momT,'var(--k1)')+acKpi(k,'✅ CLOSED',fi(c),`${acp(n?c/n*100:null)} · Completed ${fi(cur.filter(r=>r[5]==0).length)} · Cancelled ${fi(cur.filter(r=>r[5]==1).length)}`,'var(--k2)')+acKpi(k,'🔄 INPROGRESS',fi(i),`${acp(n?i/n*100:null)} dari total order`,'#E8912D');
  Bd=H2('📆','Trend Daily Kawalan Modoroso')+'<div id="act1"></div>'+H2('📡','Order Type per Channel Name berdasarkan LAST STATUS')+'<div class="tw" style="max-height:520px" id="act2"></div>'+H2('🧾','Ringkasan per Order Type')+'<div class="tw" id="act3"></div>';
  $('ack').innerHTML=K;$('acbody').innerHTML=Bd;$('act1').innerHTML=acTrend(k,cur,r=>r[4],['CLOSED','INPROGRESS'],['#6C63D9','#E8912D']);
  const chs=[...group(cur,r=>r[2])].sort((x,y)=>y[1].length-x[1].length);
  $('act2').innerHTML='<table data-nosort><tr><th style="text-align:left">Channel Name</th><th style="text-align:left">Order Type</th><th>CLOSED</th><th>INPROGRESS</th><th>Total</th><th>% CLOSED</th></tr>'+chs.map(([ch,rs])=>{const ots=[...group(rs,r=>r[3])].sort((x,y)=>y[1].length-x[1].length),cc=rs.filter(r=>r[4]==0).length;
   return ots.map(([ot,q],j)=>{const a=q.filter(r=>r[4]==0).length;return`<tr><td style="text-align:left;font-weight:700">${j?'':o.ch[ch]}</td><td style="text-align:left">${o.ot[ot]}</td><td>${fi(a)}</td><td style="color:${q.length-a?'#C0392B':'inherit'}">${fi(q.length-a)}</td><td><b>${fi(q.length)}</b></td><td>${acp(a/q.length*100)}</td></tr>`}).join('')+`<tr style="background:var(--sf);font-weight:700"><td></td><td style="text-align:left">Subtotal ${o.ch[ch]}</td><td>${fi(cc)}</td><td>${fi(rs.length-cc)}</td><td>${fi(rs.length)}</td><td>${acp(cc/rs.length*100)}</td></tr>`}).join('')+`<tr style="font-weight:700;background:#E9E8FB"><td style="text-align:left">Total</td><td></td><td>${fi(c)}</td><td>${fi(i)}</td><td>${fi(n)}</td><td>${acp(n?c/n*100:null)}</td></tr></table>`;
  const ots=[...group(cur,r=>r[3])].sort((x,y)=>y[1].length-x[1].length);
  $('act3').innerHTML='<table><tr><th style="text-align:left">Order Type</th><th>CLOSED</th><th>Completed</th><th>Cancelled</th><th>INPROGRESS</th><th>Total</th><th>% CLOSED</th></tr>'+ots.map(([ot,q])=>{const a=q.filter(r=>r[4]==0).length;return`<tr><td style="text-align:left">${o.ot[ot]}</td><td>${fi(a)}</td><td>${fi(q.filter(r=>r[5]==0).length)}</td><td>${fi(q.filter(r=>r[5]==1).length)}</td><td>${fi(q.length-a)}</td><td><b>${fi(q.length)}</b></td><td>${acp(a/q.length*100)}</td></tr>`}).join('')+'</table>';}
 if(k=='tk'){K=acKpi(k,'🎫 Total Create Tiket',fi(n),'Tiket yang diinput Admin CC'+momT,'var(--k1)');
  Bd=H2('📡','Channel Petugas yang Melaporkan')+'<div class="tw" id="act2" style="max-width:900px"></div>'+H2('📆','Trend Daily Create Tiket')+'<div id="act1"></div>';
  $('ack').innerHTML=K;$('acbody').innerHTML=Bd;$('act2').innerHTML=n?acSimple(cur,'Channel',o.ch,2):'<p class="note">Tidak ada data.</p>';$('act1').innerHTML=acTrend(k,cur,r=>0,['Tiket'],['#6C63D9']);}
 if(k=='nm'){const ci=o.st.indexOf('COMPLETED'),c=cur.filter(r=>r[4]==ci).length;
  K=acKpi(k,'🧾 Total Order Non Modoroso',fi(n),'Order yang diinput'+momT,'var(--k1)')+acKpi(k,'✅ % Complete',acp(n?c/n*100:null),`COMPLETED ${fi(c)} dari ${fi(n)} order`,'var(--k2)')+acKpi(k,'⏳ Belum Complete',fi(n-c),o.st.filter(x=>x!='COMPLETED').map(x=>`${x} ${cur.filter(r=>o.st[r[4]]==x).length}`).join(' · '),'#E8912D');
  Bd=H2('📆','Trend Daily Order Non Modoroso')+'<div id="act1"></div>'+H2('🧮','Requestor × Jenis Permintaan','Jumlah order per REQUESTOR dan PERMINTAAN (kolom E). % Complete = STATUS ORDER COMPLETED ÷ total order.')+'<div class="tw" id="act2"></div>'+H2('✅','Status Order')+'<div class="tw" id="act3" style="max-width:900px"></div>';
  $('ack').innerHTML=K;$('acbody').innerHTML=Bd;
  $('act1').innerHTML=acTrend(k,cur,r=>r[4]==ci?0:1,['COMPLETED','Belum complete'],['#6C63D9','#E8912D']);
  const pms=[...group(cur,r=>r[3])].sort((x,y)=>y[1].length-x[1].length).map(x=>x[0]),rqs=[...group(cur,r=>r[2])].sort((x,y)=>y[1].length-x[1].length);
  $('act2').innerHTML=n?'<table><tr><th style="text-align:left">Requestor</th>'+pms.map(p=>`<th>${o.pm[p]}</th>`).join('')+'<th>Total</th><th>Completed</th><th>% Complete</th></tr>'+rqs.map(([rq,rs])=>{const cc=rs.filter(r=>r[4]==ci).length;return`<tr><td style="text-align:left">${o.rq[rq]}</td>`+pms.map(p=>{const q=rs.filter(r=>r[3]==p);return`<td>${q.length?fi(q.length):'·'}</td>`}).join('')+`<td><b>${fi(rs.length)}</b></td><td>${fi(cc)}</td><td><b>${acp(cc/rs.length*100)}</b></td></tr>`}).join('')+
   '<tr style="font-weight:700;background:var(--sf)"><td style="text-align:left">Total</td>'+pms.map(p=>`<td>${fi(cur.filter(r=>r[3]==p).length)}</td>`).join('')+`<td>${fi(n)}</td><td>${fi(c)}</td><td>${acp(c/n*100)}</td></tr>`+'<tr style="background:#E9E8FB"><td style="text-align:left;font-weight:700">% Complete</td>'+pms.map(p=>{const q=cur.filter(r=>r[3]==p);return`<td><b>${acp(q.filter(r=>r[4]==ci).length/q.length*100)}</b></td>`}).join('')+'<td></td><td></td><td></td></tr></table>':'<p class="note">Tidak ada data.</p>';
  $('act3').innerHTML=n?acSimple(cur,'Status Order',o.st,4):'';}
 if(k=='on'){K=acKpi(k,'📶 Total Permintaan ONTRUST',fi(n),'Permintaan ONT HVC'+momT,'var(--k1)');
  Bd=H2('🗺️','Jumlah Permintaan per Branch')+'<div class="tw" id="act2" style="max-width:900px"></div>'+H2('📆','Trend Daily Permintaan ONTRUST')+'<div id="act1"></div>';
  $('ack').innerHTML=K;$('acbody').innerHTML=Bd;$('act2').innerHTML=n?acSimple(cur,'Branch',o.br,2):'<p class="note">Tidak ada data.</p>';$('act1').innerHTML=acTrend(k,cur,r=>0,['Permintaan'],['#6C63D9']);}
}
$('acm').innerHTML=ACM.map((m,i)=>`<option value="${i}">${m}${i==3?' (1–'+Math.max(...Object.values(ACC).filter(v=>v&&v.nmax).map(v=>v.nmax))+' Nov, parsial)':''}</option>`).join('')+'<option value="all">All Month</option>';$('acm').value='2';
$('acm').onchange=e=>{const v=e.target.value;st.am=v=='all'?'all':+v;renderAC()};
$('acb').onchange=e=>{st.ab=e.target.value;renderAC()};
async function exportAC(){const k=st.as,o=ACC[k],cur=acCur(k),wb=XLSX.utils.book_new(),d=r=>`${r[1]} ${ACS[r[0]]} 2026`;let aoa;
 if(k=='ao')aoa=[['Tgl order','Unit (Channel Input)','Branch','HASIL','Status (INPROGRESS)','Fallout Group','Last Update','Umur','Order ID','Eskalasi ke','Fallout status','Keterangan'],...cur.map(r=>[d(r),o.u[r[2]],o.br[r[7]],r[3]?'INPROGRESS':'CLOSED',['COMPLETED','CANCELLED','INPROGRESS'][r[4]],o.fg[r[5]],o.lu[r[6]],r[9],r[11],r[12],o.fs[r[8]],r[10]])];
 if(k=='mo')aoa=[['Tgl order','Channel Name','Order Type','Branch','LAST STATUS','Status','Last Update'],...cur.map(r=>[d(r),o.ch[r[2]],o.ot[r[3]],o.br[r[6]],r[4]?'INPROGRESS':'CLOSED',['COMPLETED','CANCELLED','INPROGRESS'][r[5]],o.lu[r[7]]])];
 if(k=='tk')aoa=[['Tgl input','Channel Petugas yang melaporkan','Branch','Jenis Keluhan'],...cur.map(r=>[d(r),o.ch[r[2]],o.br[r[3]],o.j[r[4]]])];
 if(k=='nm')aoa=[['Tgl order','Requestor','Permintaan','Status Order','Branch'],...cur.map(r=>[d(r),o.rq[r[2]],o.pm[r[3]],o.st[r[4]],o.br[r[5]]])];
 if(k=='on')aoa=[['Tgl input','Branch','Status Input'],...cur.map(r=>[d(r),o.br[r[2]],o.si[r[3]]])];
 XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(aoa),ACT[k][0].slice(0,31));await saveFile('Kawalan_Admin_CC_'+ACT[k][0].replace(/\s+/g,'_')+'_'+(st.am=='all'?'Agu-Nov':ACS[st.am])+'.xlsx',xlsxBlob(wb))}


/* ===== generic sort untuk tabel statis ===== */
(function(){
 const isTot=tr=>{const st_=(tr.getAttribute('style')||'');return /font-weight:\s*700|background:\s*var\(--sf\)|#E9E8FB/i.test(st_)};
 const val=t=>{t=(t||'').replace(/[▲▼⇅]/g,'').trim();if(t===''||t==='–'||t==='-'||t==='·')return null;
  let m=t.match(/^([+−-]?[\d.,]+)\s*(jam|hari|mnt)\b/);if(m){let v=parseFloat(m[1].replace(',','.'));return m[2]=='hari'?v*24:m[2]=='mnt'?v/60:v}
  m=t.match(/^[+−-]?\d{1,3}(\.\d{3})+(?![\d,])/);if(m)return parseFloat(m[0].replace(/\./g,'').replace('−','-'));
  m=t.match(/^[+−-]?\d+(?:[.,]\d+)?/);if(m)return parseFloat(m[0].replace(',','.').replace('−','-'));return t.toLowerCase()};
 document.addEventListener('click',e=>{const th=e.target.closest('th');if(!th||th.dataset.k)return;const tb=th.closest('table');if(!tb||tb.hasAttribute('data-nosort'))return;
  const hr=th.parentElement,idx=[...hr.children].indexOf(th),body=tb.tBodies[0]||tb,all=[...body.querySelectorAll(':scope > tr')].filter(r=>r!==hr&&!r.querySelector('th'));
  const data=all.filter(r=>!isTot(r)),tots=all.filter(isTot);if(data.length<2)return;
  const dir=th.dataset.dir=='-1'?1:-1;hr.querySelectorAll('th').forEach(x=>{x.removeAttribute('data-s');x.textContent=x.textContent.replace(/ [▲▼]$/,'');delete x.dataset.dir});
  th.dataset.dir=dir;th.setAttribute('data-s','1');th.textContent=th.textContent+(dir>0?' ▲':' ▼');
  data.sort((a,b)=>{const x=val(a.children[idx]&&a.children[idx].textContent),y=val(b.children[idx]&&b.children[idx].textContent);
   if(x===null&&y===null)return 0;if(x===null)return 1;if(y===null)return -1;if(typeof x=='string'||typeof y=='string')return dir*String(x).localeCompare(String(y));return dir*(x-y)});
  const par=data[0].parentElement;data.concat(tots).forEach(r=>par.appendChild(r))});
})();


/* ===== Roleplay module ===== */
const RPU={"vio_dago_p1.mp4": "/_blob/2177d83aaba4d1217b5fbb50ba970d58", "vio_dago_p2.mp4": "/_blob/43addcdaf7b74e21148bbc37a2c0f4a0", "vio_dago_p3.mp4": "/_blob/a4706430713b6f1fed6fe6355570661b", "alvin_miko_p1.mp4": "/_blob/14b8de965c91fdbcf89ffb215e2d126d", "alvin_miko_p2.mp4": "/_blob/723cdaeee0b7f2a24ee8033d2bf9b97f", "andra_cirebon_p1.mp4": "/_blob/eaad0b60dbcb9233bb78bfad48c4c214", "andra_cirebon_p2.mp4": "/_blob/57eb8095e8a1f0948fb8657c52d9a92c", "yani_kuningan_p1.mp4": "/_blob/4f1b09cc7977d7fc4b4ba72784e2b2a0", "yani_kuningan_p2.mp4": "/_blob/813f2fabd2e89a19e0cd6046bd43061c", "vio_dago.jpg": "/_blob/3a5dc37a43bf68e76c6f778f3204e892", "alvin_miko.jpg": "/_blob/7584e71cd0313d4e79f23c3890d9fd9d", "andra_cirebon.jpg": "/_blob/1940d35dc3f43cfb8149f93d24ab89d2", "yani_kuningan.jpg": "/_blob/e84190fa82ec10aad70dbe061e884cb7"};
const RP=[{"id": "vio_dago", "nm": "Violenta Poetri Galingging", "gp": "GraPARI Dago", "br": "Bandung", "nik": "", "parts": [540, 540, 533.9]}, {"id": "alvin_miko", "nm": "Alvin Pratama", "gp": "GraPARI Miko Mall Bandung", "br": "Bandung", "nik": "", "parts": [540, 324.2]}, {"id": "andra_cirebon", "nm": "Andra Ramadhan", "gp": "GraPARI Cirebon", "br": "Cirebon", "nik": "", "parts": [540, 407.2]}, {"id": "yani_kuningan", "nm": "Yani Maryani", "gp": "GraPARI Kuningan", "br": "Cirebon", "nik": "24272262", "parts": [540, 260.7]}, {"id": "tsatsa_sumedang", "nm": "Tsa Tsa Assalima", "gp": "GraPARI Sumedang", "br": "Soreang", "nik": "26289222", "parts": []}];st.rpb='ALL';
const rpt=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const RPD={vio_dago:'13X-cCqcKb0WEQPOGQkLvbbOCGOkyNmtE',alvin_miko:'1Gwkw3Y5dIoAkoCvd1WSqrnhNItNeWG2l',andra_cirebon:'14WPbJJfuoUXQ-Lzl8oeXlvDyMdC7Wksy',yani_kuningan:'1z5k_HA8gx6-CMXG0OiPhtuAAeqvWamhw',tsatsa_sumedang:'1rM_O-kOAWgP0FWITPo-GvxiJY2XU-ZPA'};
function renderRP(){
 const L=RP.filter(v=>st.rpb=='ALL'||v.br==st.rpb),tot=L.reduce((a,v)=>a+v.parts.reduce((x,y)=>x+y,0),0);
 $('rpmeta').textContent=`${L.length} video · total durasi ${rpt(tot)} · video diputar dari Google Drive; jika tidak tampil, klik "Buka di Google Drive"`;
 $('rpg').innerHTML=L.map(v=>{const d=v.parts.reduce((x,y)=>x+y,0),g=RPD[v.id];
  return`<div class="card" style="padding:14px;margin:0"><div style="position:relative;width:100%;aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:#111"><iframe src="https://drive.google.com/file/d/${g}/preview" loading="lazy" allow="autoplay; fullscreen" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe></div>
  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-top:10px"><div><div style="font-weight:800;font-size:16px">${v.nm}</div><div class="note" style="margin:2px 0 0">${v.gp} · Branch ${v.br}${v.nik?' · NIK '+v.nik:''}</div></div>${d?`<div class="note" style="white-space:nowrap;margin:0">⏱️ ${rpt(d)}</div>`:''}</div>
  <div style="margin-top:8px"><a class="chip" href="https://drive.google.com/file/d/${g}/view" target="_blank" rel="noopener" style="font-size:12px;padding:4px 10px;text-decoration:none;display:inline-block">▶ Buka di Google Drive</a></div></div>`}).join('')||'<p class="note">Tidak ada video untuk branch ini.</p>';
}
const RPC={};
let RPA=null;
function rpAssets(){if(RPA)return RPA;return RPA=(async()=>{const m={};try{const c=window.claude;if(!c||!c.use)return m;const as=await c.use('assets');if(!as)return m;const r=await as.list();(r.assets||[]).forEach(x=>{if(x&&x.id&&x.url)m[x.id]=x.url})}catch(e){}return m})()}
async function rpDirect(name){const m=await rpAssets(),id=(RPU[name]||'').split('/').pop(),u=m[id];return u&&u!==RPU[name]?u:null}
function rpLoad(name){
 if(RPC[name])return RPC[name];
 const cands=[RPU[name],'roleplay/'+name].filter(Boolean);
 return RPC[name]=(async()=>{const err=[];
  const d=await rpDirect(name);if(d)return d;
  for(const u of cands){try{const r=await fetch(u);if(!r.ok){err.push(u.slice(0,12)+':'+r.status);continue}
   const b=await r.blob();if(!b.size){err.push(u.slice(0,12)+':kosong');continue}
   return URL.createObjectURL(b.type?b:new Blob([b],{type:name.endsWith('.jpg')?'image/jpeg':'video/mp4'}))}catch(e){err.push(u.slice(0,12)+':'+(e.message||'gagal'))}}
  delete RPC[name];throw new Error(err.join(' | ')+' | origin:'+(location.origin||location.protocol))})();
}
async function rpGo(id,i,play){const el=$('rv_'+id),ov=$('ro_'+id);if(!el)return;el.dataset.i=i;
 $('rpg').querySelectorAll(`button[data-v="${id}"]`).forEach(b=>b.classList.toggle('on',+b.dataset.i==i));
 const name=id+"_p"+(i+1)+".mp4";
 if(ov){ov.style.display='flex';ov.querySelector('.rps').textContent='Memuat video bagian '+(i+1)+'…'}
 try{const u=await rpLoad(name);if(+el.dataset.i!==i)return;el.src=u;if(ov)ov.style.display='none';
  if(play)el.play().catch(e=>{if(ov){ov.style.display='flex';ov.querySelector('.rps').textContent='Klik untuk memutar'}})}
 catch(e){if(ov){ov.style.display='flex';ov.querySelector('.rps').textContent='Video gagal dimuat ('+e.message+'). Klik untuk coba lagi'}}}
$('rpb').innerHTML=['ALL',...new Set(RP.map(v=>v.br))].map(b=>`<option value="${b}">${b=='ALL'?'Semua branch':b}</option>`).join('');$('rpb').onchange=e=>{st.rpb=e.target.value;renderRP()};


/* ===== FU tNPS Fixed ===== */
const FF={"m":["Jul","Agu","Sep","Okt","Nov (1–19)"],"u":["GraPARI Bandung Elektronik Center","GraPARI Banjar","GraPARI Bantarkalong","GraPARI Bojongsoang","GraPARI Ciamis","GraPARI Cianjur","GraPARI Ciledug Cirebon","GraPARI Cimahi","GraPARI Cirebon","GraPARI Cirebon Super Blok","GraPARI Dago","GraPARI Ekstensi Cipanas","GraPARI Garut","GraPARI Indramayu","GraPARI Jatibarang","GraPARI Kuningan","GraPARI Lembang","GraPARI Lembong","GraPARI Majalaya","GraPARI Majalengka","GraPARI Metro Trade Center Bandung","GraPARI Miko Mall Bandung","GraPARI Padalarang","GraPARI Pamanukan","GraPARI Pamengpeuk","GraPARI Pangandaran","GraPARI Rancaekek","GraPARI Singaparna","GraPARI Soreang","GraPARI Subang","GraPARI Sukanagara","GraPARI Sumber","GraPARI Sumedang","GraPARI Supratman","GraPARI Tasikmalaya","GraPARI Trans Studio Mall Bandung","GraPARI Ujung Berung"],"br":["Bandung","Tasikmalaya","Tasikmalaya","Soreang","Tasikmalaya","Bandung","Cirebon","Bandung","Cirebon","Cirebon","Bandung","Bandung","Tasikmalaya","Cirebon","Cirebon","Cirebon","Bandung","Bandung","Soreang","Soreang","Bandung","Bandung","Bandung","Cirebon","Tasikmalaya","Tasikmalaya","Soreang","Tasikmalaya","Soreang","Cirebon","Bandung","Cirebon","Soreang","Bandung","Tasikmalaya","Bandung","Bandung"],"rows":[[36,0,1,6,"2026-07-23","GS3020260-22166","62895344324995 / 131184219737","Perbaikan tidak berkualitas – ni dah sering di perbaiki.tapi gangguan lagi.sedang kan yang tetangga.ga pernah ada gangguan","6","Get Support"],[34,0,1,5,"2026-07-23","EX3020260-12013","6285314200099 / 131427182561","Promo kurang menarik","5","Explore"],[33,0,1,5,"2026-07-23","EX3020260-2109","628155915340 / 131173185134","Informasi kurang lengkap – jaringan internet baik bagus sekali cuman tagihan internet tiba-tiba naik tanpa ada pemberitahuan dan kami sudah report ke cs indihome sampai saat ini belum ada kabar. tolong dibantu kak","5","Explore"],[33,0,1,6,"2026-07-23","EX3020260-10480","62895375463164 / 131167109915","Informasi kurang lengkap – 1. masalah tindakan kenaikan daya mbps yg tidak minta persetujuan. sehingga kesannya menaikan harga tanpa persetujuan pelanggan. 2. signal sering turun di malam hari membuat kegiatan internet terganggu. 3. call center yg tidak tau harus lapor ke mana jika terjadi gangguan.","6","Explore"],[27,0,1,0,"2026-07-23","GS3020260-18755","6281220979252 / 131431107490","Pelaporan gangguan sulit – kemarin sudah diperbaiki tapi sekarang ngelos lagi","0","Get Support"],[21,0,1,0,"2026-07-23","BY3020260-11623","6285318869523 / 131177227209","Prosedur tidak jelas – ada oknum petugas...jadi kami bayar nya dobel ( kena denda )","0","Buy"],[18,0,1,5,"2026-07-23","EX3020260-11524","6287743648869 / 131157106730","Harga kurang bersaing – sering terjadi gangguan pada layanan untuk harga demikian","5","Explore"],[17,0,1,4,"2026-07-23","EX3020260-3971","6281802053131 / 131165128052","Informasi kurang lengkap – customer service sangat lemah, komplain setiap hari tidak ada solusi","4","Explore"],[15,0,1,5,"2026-07-23","EX3020260-10572","6283156961997 / 131239123644","Harga kurang bersaing","5","Explore"],[15,0,1,6,"2026-07-23","BY3020260-10336","6281321030545 / 131239110092","Prosedur tidak jelas – adanya ad on yang tidak di approve tp menjadi tagihan","6","Buy"],[12,0,1,6,"2026-07-23","BY3020260-9832","6282265024044 / 131426142633","Prosedur tidak jelas","6","Buy"],[10,0,1,5,"2026-07-23","EX3020260-9031","6281323523613 / 131165205254","Informasi kurang lengkap","5","Explore"],[9,0,1,6,"2026-07-23","TR3020260-2143","6281324478340 / 131232114638","Harga tidak bersaing – kompetitor 100 mbps harga 150 ribu","6","Terminate"],[8,0,1,0,"2026-07-23","EX3020260-11487","6281902447957 / 131245125103","Informasi kurang lengkap","0","Explore"],[8,0,1,6,"2026-07-23","GS3020260-5253","6289515501542 / 131266108629","Perbaikan tidak tepat waktu – untuk respon cs ga 2 arah trs pemprosesannn laporan jg lama kadang ga di gubris","6","Get Support"],[8,0,1,6,"2026-07-23","EX3020260-3829","6285324225666 / 131247104032","Harga kurang bersaing – harga diturunkan.daya tangkap/frekwensinya diperluas.promo lebih ditingkatkan lagi.","6","Explore"],[8,0,1,5,"2026-07-23","EX3020260-7912","6289530056501 / 131233100393","Harga kurang bersaing – hrg tarif trjngkau bersaing dg opr lain... aplgspt sy pensiunan","5","Explore"],[8,0,1,6,"2026-07-23","EX3020260-7995","6287764515584 / 131232121033","Harga kurang bersaing – harga nya terlalu mahal buat 2hp ,, tiap lebih dari tgl 20 lemot","6","Explore"],[1,0,1,5,"2026-07-23","TR3020260-3228","6281910826261 / 131429150349","Harga tidak bersaing – kalah harga sama pesaing lainnya","5","Terminate"],[0,0,1,6,"2026-07-23","EX3020260-4369","6285659009668 / 131168154803","Promo kurang menarik – promo paket lbh murah utk pelanggan lama. spt paket kecepatan dan netflix dan disney+ dgn harga yg lbh murah","6","Explore"],[17,1,1,5,"2026-08-06","TR3220260-79","6281321048333 / 131172162281","Koneksi lambat & tidak stabil – koneksi labil ditingkatkan dan koneksi telp segera dikoneksikan dgn segera dan baik","5","Terminate"],[12,1,1,5,"2026-08-06","TR3220260-1279","6285349614796 / 131426139636","Harga tidak bersaing – harga lebih tinggi dari yang lain dan sering terjadi gangguansebagai yang pernah berlangganan indihome itu terasa tidak nyaman","5","Terminate"],[36,1,1,6,"2026-08-06","GS3220260-1239","6285523571424 / 131184110962","Perbaikan tidak berkualitas – sudah diganti ruternya, kantor saya kalo akses kementrian ahu jadi ga bisa, sekarang katanya saya dapet promo >200 mbps tapi tetap akses masih terasa lemot","6","Get Support"],[14,1,1,1,"2026-08-06","GS3220260-6690","6281394422657 / 131249101203","Perbaikan tidak tepat waktu – antonim dari poin abcde di atas,","1","Get Support"],[8,1,1,6,"2026-08-06","GS3220260-12004","6287825543336 / 131232140396","Perbaikan tidak berkualitas – minimal kerja yang bener aja","6","Get Support"],[33,1,1,4,"2026-08-06","EX3220260-10990","628122107483 / 131167113717","Informasi kurang lengkap – pelayanan purna jual/service provider berkala, tidak ada","4","Explore"],[33,1,1,5,"2026-08-06","EX3220260-457","6282119076596 / 131165223132","Informasi kurang lengkap – pemadaman jaringan yang tidak terinfokan ke konsumen serta tidak ada kejelasan aktif kembali menjadi alasan saya memberi reting buruk pada indihome","5","Explore"],[33,1,1,2,"2026-08-06","EX3220260-2426","628122385062 / 131165129108","Informasi kurang lengkap – stlh ada pengalihan dr seratoptik gantung ke seratoptik underground tanpa kejelasan brp lama proses pengalihan berjalan. customer tdk mendpt kompensasi selama proses tsb. saat cust disarankn utk isolir smntara, tdk diinfokan adanya biaya isolir","2","Explore"],[33,1,1,5,"2026-08-06","EX3220260-347","6281297514913 / 131167130964","Informasi kurang lengkap – b","5","Explore"],[28,1,1,3,"2026-08-06","EX3220260-4924","6289523939870 / 131156142538","Informasi kurang lengkap – wifi saya terkendala sudah 1 bulan ini tidak ada sinyal k perangkat ..pengaduan k grapari tapi katanya aktif ...ketika dirumah tetap tidak ada sinyal k grapari lagi masih belum ada tindakan sudah hampir 2 bulan","3","Explore"],[18,1,1,5,"2026-08-06","EX3220260-10413","6285218144892 / 131175119756","Informasi kurang lengkap – ga ngasih penjelasan yang akurat, cs nya ga pernah balas chat","5","Explore"],[17,1,1,6,"2026-08-06","EX3220260-4634","6281320663542 / 131165207529","Harga kurang bersaing – harga mahal, baru di bayar putus tidak segera diperbaiki","6","Explore"],[17,1,1,0,"2026-08-06","EX3220260-484","62811200938 / 131177128925","Harga kurang bersaing – harga gak kompetitif speed lambat, ada masalah service juga lambat bisa berhari2, kita bayar terlambat 1 hari didenda , ini gak ada internet sampai berhari2 apa kompensasinya??ya buatlah harga dan speed kompetitif dan kalau ada masalah percepat servicenya","0","Explore"],[12,1,1,0,"2026-08-06","EX3220260-11992","6281412429507 / 131436110100","Promo kurang menarik – perbaikan selalu telat, sering gangguan respon 4 hari baru dikerjakan","0","Explore"],[10,1,1,0,"2026-08-06","EX3220260-46","62881080188033 / 131169161620","Informasi kurang lengkap – pelayanan kalian bener2 kacau sekali, tidak ada balasan ke cust dan main blokir seenaknya. dikala mau pasang service gercep, dikala ada masalah boro2 respon, dah lapor 188, ga ada kelanjutan, tiap telp 188 selalu harus repeat case, dikala mau nutup terminasi service ribetnya setengah mati, buang tll banyak waktu dan sangat tidak effisien","0","Explore"],[28,1,1,6,"2026-08-06","BY3220260-1309","6281322534040 / 131174121185","Prosedur tidak jelas – jaringan suka lemot","6","Buy"],[8,1,1,4,"2026-08-06","BY3220260-952","6285324225666 / 131247104032","Prosedur tidak jelas – kemungkinan daya tangkap saya yg kurang zenius.","4","Buy"],[33,1,1,5,"2026-08-06","BY3220260-4045","6285759898120 / 131165214962","Prosedur tidak jelas – tagihan tiba² naik, setelah di cek harga & pilihan layanan tidak sesuai. seringnya gangguan, jaringan sangat lambat. bila ada gangguan tidak pernah ada informasi","5","Buy"],[17,1,1,5,"2026-08-06","BY3220260-3500","628122329195 / 131165102913","Prosedur tidak jelas – tidak pernah melakukan registrasi online","5","Buy"],[17,1,1,0,"2026-08-06","BY3220260-1795","6285101761113 / 131165112408","Persyaratan sulit – b","0","Buy"],[17,1,1,3,"2026-08-06","BY3220260-942","628122857798 / 131165223650","Prosedur tidak jelas – wifi erorr harus 3x bolak balik datang ke kantor indihome..benar\" habis waktu tenaga biaya..slow respon..harus 3x kah ??dijanjiin datang tryata gk datang\"..pdhl ditungguin","3","Buy"],[17,1,1,0,"2026-08-06","BY3220260-2637","6281310678503 / 131165185606","Proses registrasi lambat – sekarang gak bisa dipakai sama sekali. sudah berjalan 2 minggu","0","Buy"],[5,1,1,4,"2026-08-06","BY3220260-5038","62818908682 / 131312137508","Prosedur tidak jelas","4","Buy"],[5,1,1,5,"2026-08-06","BY3220260-6794","6281912184769 / 131312117638","Prosedur tidak jelas – sop penanggulangan masalah baku, belum sesuai dengan kondisi lapangan.kadang penanganan antar personal berbeda, padahal seharusnya sama, karena sop nya sama.ini pertanyaan besar pelanggan","5","Buy"],[35,1,1,5,"2026-08-13","BY3320260-9861","6289680668149 / 131426128344","Persyaratan sulit – promo indihomenya tolong lebih variatif","5","Buy"],[3,1,1,5,"2026-08-13","BY3320260-4964","6285720178856 / 131183184462","Prosedur tidak jelas – kalau ada perubahan paket yg menguntungkan costemertolong diberitahu contoh yg318 jadi 250 ...kan saya rugi ya....berapa bulan tuh...kalau bisa kembalikan uangnya se'ara otomatis lumayan buat bayar paket aku...ngga papa yg sekarang 370 ribu digratisin lah","5","Buy"],[19,1,1,1,"2026-08-13","BY3320260-5446","628122207975 / 131244104652","Prosedur tidak jelas – pelayanan informasi keluhan sulit dan lama, sudah bayar masih ditagih","1","Buy"],[17,1,1,0,"2026-08-13","BY3320260-1383","628138817155 / 131177225376","Prosedur tidak jelas – sinyal jelek siring gangguan tidak untuk di rekomemdasikan kepada keluarga karna jaringanya jelek ga jauh beda sama pake kartu perdana","0","Buy"],[13,1,1,0,"2026-08-13","GS3320260-28846","6285158400424 / 131263127488","Pelaporan gangguan sulit – telpon customer service tidak berbayar, aplikasi menyediakan layanan telpon gratis seperti bca. dan tidak memakai bot. serta layanan real time di perlukan","0","Get Support"],[10,1,1,4,"2026-08-13","EX3320260-2324","6282262430768 / 131184222702","Informasi kurang lengkap – saya kemarin sempat keluar kota 3 minggu lebih, posisi tenggang waktu memang sudah habis, sehingga koneksi mati, saya kira seperti data internet jika tidak di gunakan maka tidak masuk tagihan, pas saya mau bayar ternyata masuk tagihan, dan hal seperti ini saya tidak diberitahukan","4","Explore"],[8,1,1,2,"2026-08-13","GS3320260-6495","6288971973927 / 131234108751","Pelaporan gangguan sulit – jaringan nya sering banget gangguan, pasti setia sebulan sekali gangguan.","2","Get Support"],[7,1,1,0,"2026-08-13","GS3320260-317","6281312518586 / 131177213842","Perbaikan tidak tepat waktu – perbaiki sistem penanggulangan gangguan pda konsumen yg responsif dan cepat","0","Get Support"],[5,1,1,5,"2026-08-13","BY3320260-4043","6287864944417 / 131312143803","Persyaratan sulit – sekarang banyak sekali competitor yg menawarkan harga yg sangat terjangkau dg spek yg lebih bagud","5","Buy"],[17,1,1,6,"2026-08-20","GS3420260-38669","6288709656541 / 131165198235","Pelaporan gangguan sulit – minimal ada pemberitahuan ke kami atas kendala nya,","6","Get Support"],[13,1,1,5,"2026-08-20","GS3420260-4373","6287785970929 / 131263102979","Customer service tidak responsif","5","Get Support"],[13,1,1,3,"2026-08-20","GS3420260-37564","6285314457112 / 131263137777","Perbaikan tidak tepat waktu – saya laporan untuk perbaikan dari selasa sampe sekarang belum datang pihak teknisinya","3","Get Support"],[9,1,1,2,"2026-08-20","GS3420260-26964","6289627806000 / 131232121449","Pelaporan gangguan sulit – jaringan lemot","2","Get Support"],[28,1,1,5,"2026-08-20","GS3420260-37419","6283114681018 / 131174132069","Customer service tidak responsif – saya merubah paket tapi sekarang masih paket lama sebelum ny emng gangguan wifi ny sekarang udah beres cuman paket blum berubah masih paket lama","5","Get Support"],[33,1,1,3,"2026-08-20","EX3420260-13823","6287724004001 / 131184168473","Informasi kurang lengkap","3","Explore"],[18,1,1,5,"2026-08-20","EX3420260-130","6281395064407 / 131175103988","Informasi kurang lengkap – ada teknisi wifi yang terkesan kurang transparan. diduga ingin mendapatkan tambahan pendapatan, teknisi tersebut merekomendasikan pemasangan kabel tambahan yang otomatis menambah biaya, dengan alasan kabel yang tersedia terlalu pendek. padahal, di depan rumah saya terdapat tiang listrik dengan jarak yang cukup dekat, sehingga seharusnya pemasangan dapat dilakukan tanpa tambahan kabel yang signifikan.","5","Explore"],[8,1,1,6,"2026-08-20","EX3420260-1238","6285797771598 / 131232160246","Harga kurang bersaing – harga paket terlalu mahal daripada harga paket internet sebelah","6","Explore"],[28,1,1,6,"2026-08-20","BY3420260-4341","6282115979505 / 131156145668","Prosedur tidak jelas – ticketing tidak ada, downgrade tidak bisa di aplikasi, segala urusan harus ke graphari, nyari graphari di lokasi a ternyata sudah pindah, dan kenapa banyak spam telkomsel why g ada hubungan dengan indihome but why","6","Buy"],[28,1,1,6,"2026-08-20","BY3420260-2911","6281320952295 / 131174125286","Prosedur tidak jelas – pertanyaannya mengenai pengalaman registrasi, registrasi apa yg dimaksud","6","Buy"],[24,1,1,6,"2026-08-20","BY3420260-3188","6285351647000 / 131445108946","Proses registrasi lambat – petugas pelayanannya kurang respect apabila ada kendala susah dihubungi","6","Buy"],[3,1,1,0,"2026-08-20","BY3420260-817","6282188890909 / 131156114598","Prosedur tidak jelas","0","Buy"],[12,1,1,5,"2026-08-20","BY3420260-1522","6285220774434 / 131426146786","Prosedur tidak jelas","5","Buy"],[9,1,1,6,"2026-08-20","BY3420260-4833","6282315487500 / 131238104299","Proses registrasi lambat – konsisten 1 x 24 jam pengajuan indihome baru bisa jalan","6","Buy"],[20,1,1,5,"2026-08-27","GS3520260-75","6281223756890 / 131184190522","Perbaikan tidak berkualitas – akhir akhir ini jaringan internet indihome sangat sangat tidak stabil di wilayah sayacoba perbaiki","5","Get Support"],[13,1,1,4,"2026-08-27","GS3520260-14978","6285888666779 / 131263135222","Perbaikan tidak berkualitas – kemarin saya melaporkan alat wifi dan stb minta diganti. ternyata teknisi datang utk benerin alat wifi saja. stb nya hingga sekarang tidak ada penggantian. saya hubungi teknisinya mundur2in terus dan setelah didesak akhirnya teknisinya bilang kalo dia hanya teknisi wifi saja. kenapa tidak bilangdari awal, dan saya customer gamau tau masalah teknis gt dong","4","Get Support"],[8,1,1,0,"2026-08-27","GS3520260-10694","6289602419823 / 131246106664","Pelaporan gangguan sulit – tolong di permudah untuk menghubungi casentel indihome","0","Get Support"],[27,1,1,6,"2026-08-27","GS3520260-17345","6282216076572 / 131431110903","Perbaikan tidak berkualitas – karena sudah beberapa kali gangguan kurang dari 6 bulan, tolong untuk kabel nya pake yang kwalitas bagus, karena setiap gangguan antara kabelnya ada yg putus klo hujan pernah alatnya ada kemasukan air,","6","Get Support"],[26,1,1,0,"2026-08-27","GS3520260-20913","6281320484424 / 131164137862","Pelaporan gangguan sulit – penawaran produk pernah berbohong","0","Get Support"],[21,1,1,5,"2026-08-27","GS3520260-34758","6288706320180 / 131173160498","Customer service tidak responsif – cs dgn lapangan hrs transparan.","5","Get Support"],[0,1,1,5,"2026-08-27","GS3520260-33384","6288218132038 / 131165211229","Perbaikan tidak berkualitas – tidak ada pilihan .. sebenarnya .. hanya saya kecewa pemasangan yg lain kenapa kabel terbentang satu tapi seperti ada dua wifi","5","Get Support"],[8,1,1,5,"2026-08-27","GS3520260-35239","62882022161391 / 131232111635","Perbaikan tidak berkualitas – segera datang apabila ada keluhan pelanggan tidak menunggu sampai beberapa hari","5","Get Support"],[33,1,1,0,"2026-08-27","EX3520260-418","6285724883272 / 131169120560","Harga kurang bersaing – lelet pelayanan nya padahal saya prioritas, bayar 300mbps up to 500 dapet cuma 125mpbs","0","Explore"],[33,1,1,4,"2026-08-27","EX3520260-13207","6282120807371 / 131161155236","Harga kurang bersaing – harusnya sih bisa ya","4","Explore"],[31,1,1,3,"2026-08-27","EX3520260-8252","62895706676777 / 131245111456","Promo kurang menarik – hapus layanan tambahan","3","Explore"],[28,1,1,0,"2026-08-27","BY3520260-4355","6287848264188 / 131174115941","Prosedur tidak jelas – saya sudah sekitar 10 th, layanan yg kurang :1. tdk ada say hallo atau apapun seperti \"apakah ada kendala selama ini ?\" dll. utamanya kpd pelanggan. padahal itu penting utk mempertahankan pelanggan. selama ini hanya pake mesin penjawab yg notabene pelanggan malas menggunakannya.2. sebenarnya tiap grapari yg membawahi beberapa wilayah tinggal buka line wa, jaman skrg wa terasa lebih tepat dibanding medsos lainnya. jalin komunikasi.3. contoh , misalnya ada kabel telkom yg membahayakan krn turun kejalan. kita pelanggan bisa tinggal foto utk memastikan itu kabel indihome. dan pihak indihome bisa secara cepat bergerak. tapi kenyataannya, kata cs, yg dilayani pelanggan yg datang ke grapari, trus isi form, dah itu nanti diminta foto beberapa posisi kabel. kelamaan. keburu ada korban kecekik.4. pola prabayar, mendingan dipinta diawal bayar dimuka duiu, krn setiap ada pengajuan berhenti, pelanggan merasa dirampok (padahal hitungan dah bener) ????","0","Buy"],[19,1,1,6,"2026-08-27","BY3520260-2532","6285719260994 / 131243102057","Prosedur tidak jelas – saya dulu pasang indihomedi mintain uang sebesar 800rb rupiah sama sales-nya dengan asalasan biaya narik kabel","6","Buy"],[20,1,1,6,"2026-08-31","BY3520260-5634","628156004471 / 131183100024","Proses registrasi lambat – harus cepat reapon dan lsg ditangani","6","Buy"],[16,1,1,5,"2026-08-31","BY3520260-2783","6281321290838 / 131171107641","Proses registrasi lambat – sebetulnya masalah registrasi tidak terlalu masalah. tapi jaringannya sangat lambat bahkan sering mati. terutama beberapa bulan terakhir ini sering sekali mati. kami mau mengecek jaringan saja susah. buka aplikasi mytelkomsel super lambat. di rumah setiap hari ada kelas online jadi ini sangat menghambat. selain itu secara harga sangat tidak worth it. mahal sedangkan jaringan lemot. sayangnya kami tidak ada pilihan provider lain di area kami. tolong perbaiki jaringannya supaya lancar.","5","Buy"],[15,1,1,5,"2026-08-31","BY3520260-10203","6285724048954 / 131239103803","Proses registrasi lambat – sering gangguan","5","Buy"],[8,1,1,3,"2026-08-31","BY3520260-7990","6281931129055 / 131232143062","Proses registrasi lambat – peralihan paket agak lambat untuk pembayaran dibulan berikutnya . tidak ada koreksi tagihan padahal tlp tidak terpakai dan hanya 1 device hanya smart tv 1","3","Buy"],[7,1,1,0,"2026-08-31","BY3520260-7543","62895412039089 / 131177211772","Prosedur tidak jelas","0","Buy"],[1,1,1,6,"2026-08-31","BY3520260-6363","6282119039507 / 131429120356","Proses registrasi lambat – sering terjadi gangguan kecil berupa loading lama, lalu normal lembali","6","Buy"],[6,2,1,0,"2026-09-03","BY3620260-1422","6287884609035 / 131236109422","Proses registrasi lambat","0","Buy"],[17,2,1,6,"2026-09-03","BY3620260-1565","6285163621126 / 131177227436","Proses registrasi lambat – kemarin katanya pas mau pasang bilang sebentar ini tapi pas liat kabel harus pasang panjang malah di undur dan malah ngasih no temen nya buat pasang padahal itu udah jadi tugas nya","6","Buy"],[11,2,1,5,"2026-09-03","BY3620260-1718","6281286558655 / 131313126433","Persyaratan sulit – memberikan promo tarif murah speed cepat","5","Buy"],[35,2,1,0,"2026-09-03","BY3620260-2307","6283821322270 / 131180101050","Prosedur tidak jelas","0","Buy"],[36,2,1,0,"2026-09-03","BY3620260-3477","6289627128188 / 131184215170","Proses registrasi lambat – agar merespon cepat keluhan dari konsumen dan mmperbaiki kembali jaringan yang lemot","0","Buy"],[28,2,1,5,"2026-09-03","BY3620260-3901","6282130130006 / 131156103847","Proses registrasi lambat – bisa menginformasikan kepada calon pelanggan seberapa jauh pencapaian proses registrasi sudah berjalan.","5","Buy"],[35,2,1,4,"2026-09-03","BY3620260-3943","6285220242000 / 131184222738","Proses registrasi lambat – saya ganti paket dr fiilm ke internet + netflix tp netflixnya ga jalan","4","Buy"],[6,2,1,5,"2026-09-03","BY3620260-4931","6282319911960 / 131236107425","Prosedur tidak jelas – kalau ada kondisi yg mengakibatkan los koneksi harus bisa cari cara penyelesaian yg bagus biar tidak terjadi kesalahan terulang","5","Buy"],[19,2,1,6,"2026-09-03","BY3620260-6909","6285255579110 / 131242125059","Proses registrasi lambat – waktu nunggu proses dikantornya agak lama","6","Buy"],[15,2,1,0,"2026-09-03","BY3620260-6913","6282336440958 / 131239134356","Prosedur tidak jelas – aket berubah rubah tanpa ada pemberitahuan dan mahal mahal harga paketnya","0","Buy"],[7,2,1,0,"2026-09-03","EX3620260-14143","6281223344550 / 131177133005","Promo kurang menarik – pelanggan lama ga dapet promo apa2, nanya ke cs kurang update","0","Explore"],[5,2,1,5,"2026-09-03","EX3620260-6388","6282113708115 / 131312126429","Harga kurang bersaing – dengan semakin bertambahnya layanan internet, perlu adanya peninjauan besarnya biaya layanan","5","Explore"],[17,2,1,0,"2026-09-03","EX3620260-8186","6285861147520 / 131165180897","Informasi kurang lengkap – mati lagi indihome di jl braga","0","Explore"],[26,2,1,0,"2026-09-03","TR3620260-601","6281299902219 / 131157104106","Harga tidak bersaing – kalau internet sudah terisolir jangan terus nambah tagihan, yg terpakai 1 bulan tp tagihan jadi 2 bulan, itu namanya korupsi","0","Terminate"],[13,2,1,5,"2026-09-03","GS3620260-18554","6287718603533 / 131263117979","Pelaporan gangguan sulit – pelayan laporan gangguan kurang personil. pergantian modem kulitas dan daya kurang besar bahkan lebih kecil dri modem pertama.petugas kurang teliti dlm pemasangan terburu2 sehingga ada beberapa kabel serabut yg putus dan terpaksa hrs memanggil teknisi dri indi home lgi.","5","Get Support"],[26,2,1,5,"2026-09-03","GS3620260-22236","6285723084949 / 131164121299","Pelaporan gangguan sulit – layanan custemer service online via wa","5","Get Support"],[34,2,1,4,"2026-09-03","GS3620260-37163","6282129888877 / 131427188057","Customer service tidak responsif – pengaduan hari kamis datang teknisinya hari kamis lagi minggu depan,jarak seminggu baru datang teknisi..itu pun saya harus hub lagi via wa cs nya.. semoga diperbaiki kinerjanya","4","Get Support"],[7,2,1,5,"2026-09-07","GS3620260-38395","6283169119070 / 131159138224","Pelaporan gangguan sulit – gangguan lebih dr 3 hari dan harus selalu ke grapari( offline) untuk pengaduan.biaya berlangganan lebih mahal dari pada merk lain","5","Get Support"],[8,2,1,0,"2026-09-07","GS3620260-40596","6287717896119 / 131232183446","Pelaporan gangguan sulit – membutuhkan waktu satu minggu lebih untuk penanganan perbaikan gangguan indihome","0","Get Support"],[34,2,1,5,"2026-09-03","GS3620260-6366","6285222885589 / 131427138442","Pelaporan gangguan sulit – 1.harus lebih geurcep, soal nya tiap hari kita internet tsb di pakai, di perusahaan kami ( pt maya graha indah)","5","Get Support"],[3,2,1,5,"2026-09-10","BY3720260-3169","6285185911401 / 131156148431","Prosedur tidak jelas","5","Buy"],[34,2,1,4,"2026-09-10","BY3720260-2792","6282317451001 / 131427154958","Prosedur tidak jelas – semakin kesini wifi-nya makin jelek, sering gangguan dan lemot","4","Buy"],[36,2,1,0,"2026-09-10","BY3720260-1795","6285222392706 / 131184215190","Proses registrasi lambat – saya melakukan migrasi dari tanggal 26 agustus, sampai sekarang belum selesai selesai","0","Buy"],[21,2,1,0,"2026-09-10","BY3720260-3480","6282118022099 / 131173159543","Prosedur tidak jelas – lebih jelas, cepat tanggap, akurat, bisa dipercaya","0","Buy"],[5,2,1,0,"2026-09-10","BY3720260-4915","6285956662695 / 6285101277332","Proses registrasi lambat","0","Buy"],[5,2,1,5,"2026-09-10","BY3720260-6394","6282130516663 / 131317102722","Proses registrasi lambat – dari awal daftar sampai paket berubah membutuhkan waktu kurang lebih 1 minggu itupun saya harus membuat tiket aduan lagi","5","Buy"],[22,2,1,4,"2026-09-10","BY3720260-6498","6288216166718 / 131179106217","Prosedur tidak jelas","4","Buy"],[10,2,1,6,"2026-09-10","BY3720260-7573","6282154371120 / 131172162205","Proses registrasi lambat – terdata dengan baik, sehingga lebih baik lagi kecepatan layanan nya","6","Buy"],[17,2,1,5,"2026-09-10","BY3720260-7708","6281320496813 / 131182146243","Proses registrasi lambat – layanan nya di daerah saya bermasalah .minta i formasi kurang cepat","5","Buy"],[9,2,1,0,"2026-09-10","BY3720260-4234","6281328198020 / 131246105831","Prosedur tidak jelas – ganti palet sudah seminggu ga selesai.. ga ada kejelasan","0","Buy"],[13,2,1,6,"2026-09-10","BY3720260-7407","6281802351871 / 131263113911","Proses registrasi lambat – tanggal 7 saya sudah melakukan pembayaran tetapi hari ini verifikasinya belum selesai","6","Buy"],[32,2,1,5,"2026-09-10","BY3720260-13833","6285315427560 / 131185167191","Proses registrasi lambat","5","Buy"],[21,2,1,5,"2026-09-10","BY3720260-7215","6282320539910 / 131174104824","Persyaratan sulit – beri penjelasan singkat padat dan persyaratan yg bisa langsung di berikan","5","Buy"],[32,2,1,0,"2026-09-10","BY3720260-7787","6285156518120 / 131185118933","Proses registrasi lambat","0","Buy"],[26,2,1,5,"2026-09-10","BY3720260-10147","6285128070934 / 131442111011","Persyaratan sulit – perluas jaringan supaya orang lain bisa menikmati internet murah","5","Buy"],[1,2,1,5,"2026-09-10","BY3720260-10982","6281320714448 / 131429103258","Prosedur tidak jelas – waktu penjelasan akan masang harus detil berapa harganya,dan jangan lupa pemberitahuan ppn nya.terimakasih.","5","Buy"],[34,2,1,0,"2026-09-10","BY3720260-5010","6282127699296 / 131427128000","Prosedur tidak jelas","0","Buy"],[2,2,1,2,"2026-09-10","BY3720260-5287","6282126523939 / 109000097573\n","Proses registrasi lambat","2","Buy"],[33,2,1,5,"2026-09-10","EX3720260-2239","628158702133 / 6281646847172","Informasi kurang lengkap – pelayanan","5","Explore"],[33,2,1,6,"2026-09-10","EX3720260-13606","6282113458941 / 131184136310","Informasi kurang lengkap – - daya jangkau signal diperluas...- kualitas perangkat ditingkatkan..- harga langganan per bulan bisa lebih ditekan lagi..- ????","6","Explore"],[7,2,1,2,"2026-09-10","EX3720260-5392","6283138130028 / 131177228473","Informasi kurang lengkap – kalo jaringan udah di bayar tuh aktip dongg ini mahal ga aktif","2","Explore"],[17,2,1,0,"2026-09-10","EX3720260-8695","62817205446 / 131165203794","Harga kurang bersaing – harga relatif lebih mahal dibanding provider lain. tapi yang paling penting adalah sangat buruknya tim perbaikan bila ada kerusakan atau gangguan pada indihome baik internet maupun siaran tv nya. saya memiliki 2 langganan indihome dimana keduanya mengalami masalah , tapi sudah lebih dari 14 hari sejak laporan pertama ke 188 belum ada tim perbaikan yang datang ke tempat saya. laporan pertama ke 188 hari senin 31 agustus 2026 diikuti dengan kedatangan saya ke grapari lembong bandung hari kamis 3 september 2026 diterima oleh petugas bernama panji (yang batuk 3x didepan saya tanpa memakai masker). kedatangan ke grapari pun tidak ada tindak lanjut nya. terakhir saya hubungi lagi 188 tanggal 7 september 2026, tapi sampai detik ini tidak ada petugas perbaikan yang datang","0","Explore"],[15,2,1,5,"2026-09-10","EX3720260-13821","628112402345 / 131239108882","Informasi kurang lengkap – 1, kalau ada promo di kasih tahu.2.harga pemakaian lebih mahal 3.kalau lemot ga di kasih.","5","Explore"],[29,2,1,5,"2026-09-10","EX3720260-14803","6281381282833 / 131262105638","Harga kurang bersaing – lambat","5","Explore"],[4,2,1,5,"2026-09-10","EX3720260-12668","6285352021883 / 131428107997","Harga kurang bersaing – pelayanan migrasi paket penuh kendala, lama bisa berminggu-minggu","5","Explore"],[12,2,1,2,"2026-09-10","GS3720260-15032","6281320057298 / 131426152837","Perbaikan tidak tepat waktu – sudah 1 minggu lapor, belum diperbaiki. belum ada teknisi","2","Get Support"],[13,2,1,1,"2026-09-10","GS3720260-37516","6281227566216 / 131263107307","Pelaporan gangguan sulit – wa vi jalan nya tidak lancar cepat di perbaiki guyer2 aja","1","Get Support"],[12,2,1,5,"2026-09-17","TR3820260-1804","6281323986968 / 131444100127","Sering terjadi gangguan – kecepatannya sering lambat jadi harus sering di reset routernya","5","Terminate"],[8,2,1,6,"2026-09-17","TR3820260-3904","628122237240 / 131247111781","Harga tidak bersaing – kalau bisa harganya bisa di turunkan harganya agar bisa bersaing dengan kompetitor yang lain.","6","Terminate"],[8,2,1,2,"2026-09-17","GS3820260-2556","6282319250052 / 131235110812","Pelaporan gangguan sulit – 3 bulan terakhir sangat lemot","2","Get Support"],[17,2,1,5,"2026-09-17","GS3820260-7004","6287722092184 / 131182164018","Pelaporan gangguan sulit","5","Get Support"],[26,2,1,5,"2026-09-17","GS3820260-7944","6282126225286 / 131164125158","Customer service tidak responsif","5","Get Support"],[36,2,1,0,"2026-09-17","GS3820260-9052","6285641256678 / 131184139176","Pelaporan gangguan sulit – pelaporan gangguan harus bisa via online (medsos dll)tidak harus datang ke grapari","0","Get Support"],[17,2,1,6,"2026-09-17","GS3820260-30324","6281220006881 / 131182130588","Pelaporan gangguan sulit – maksimal perbaikan 2hari sejak pengaduan. jangan sampai lebih apalagi udah seminggu","6","Get Support"],[6,2,1,5,"2026-09-17","GS3820260-33131","6281946991299 / 131236116675","Perbaikan tidak tepat waktu – laporan gangguan dari hari senin sampai sekarang blum dperbaiki","5","Get Support"],[33,2,1,6,"2026-09-17","EX3820260-1025","6281573003819 / 131159123260","Harga kurang bersaing – kualitas perlu ditingkatkan, benchmark dgn provider lain.","6","Explore"],[4,2,1,5,"2026-09-17","EX3820260-6655","6283826944397 / 131428125508","Harga kurang bersaing – paket indihome saya 75/25 mbps berlaku fup dengan tagihan 305ribu/bulan, kompetitor menawarkan 50bmps 1:1 no fup dengan tagihan 110ribu/bulan","5","Explore"],[13,2,1,0,"2026-09-17","EX3820260-17039","6281931934799 / 131263108722","Informasi kurang lengkap – akhir akhir ini sudah dua bulan jaringan indihome makin buruk semenjak pergantian modem sinyal ada tapi browsing tidak mau.minta tolong di bantu","0","Explore"],[13,2,1,5,"2026-09-17","EX3820260-17041","6289505224977 / 131263108560","Informasi kurang lengkap","5","Explore"],[10,2,1,6,"2026-09-17","EX3820260-4817","628111399404 / 131169124161","Promo kurang menarik – sering terjadi gangguan di tempat kosan saya di kota bdg kawasan pelesiran tamansari","6","Explore"],[33,2,1,6,"2026-09-17","EX3820260-7284","628112222755 / 131165172597","Informasi kurang lengkap – saya mendatangi grapari pada senin lalu karena ada wa dari indihome atas tagihan tapi saya tidak bisa bayar, info yang saya peroleh, tagihan akan muncul di tagihan oktober karena atas pemakaian 3 bln atau termasuk sept. jd baru akan muncul di okt. fakta yang terjadi, per hari ini (indihome saya di blokir) karena belum dibayar. saya kecewa dengan cara yang tidak tepat dari indihome dan informasi yang tidak konsisten. saya bayar awalnya tidak bisa, diinfokan baru akan bisa di awal bulan depan. skrg tiba2 di blokir, dengan info harus bayar segera. kecewa dengan caranya.","6","Explore"],[26,2,1,5,"2026-09-17","BY3820260-15977","6282123236407 / 131166106373","Prosedur tidak jelas – gara gara telat bayar wifi saya jadi ganyala padahal saya udah bayar walaupun telat, teknisi dan grapari tidak memberikan solusi","5","Buy"],[26,2,1,4,"2026-09-17","BY3820260-7969","628814090766 / 131164138879","Proses registrasi lambat – untuk sekarang\" sinyal wifi sering jelek....","4","Buy"],[26,2,1,5,"2026-09-17","BY3820260-22038","6282116943863 / 131437113143","Proses registrasi lambat – ini saya gangguan indihomenya, belum ada terus teknisi yang ke rumah","5","Buy"],[31,2,1,3,"2026-09-17","BY3820260-22993","6281905063639 / 131246102319","Prosedur tidak jelas – harga kurang kompetitif, bisa tambah add on tapi tidak bisa kurangi add on","3","Buy"],[15,2,1,5,"2026-09-17","BY3820260-23905","6281224665138 / 131238107964","Persyaratan sulit – jika ada keluhan sulit untuk melakukan laporan","5","Buy"],[7,2,1,5,"2026-09-17","BY3820260-6300","6288975555257 / 131173192559","Proses registrasi lambat – sinyal ny perbaiki","5","Buy"],[21,2,1,6,"2026-09-17","BY3820260-8996","6281945465686 / 131177190522","Proses registrasi lambat – registrasi lambat","6","Buy"],[28,2,1,6,"2026-09-18","EX3820260-10818","6282120585507 / 131181112428","Harga kurang bersaing – perbualan terlalu mahal","6","Explore"],[36,2,1,5,"2026-09-18","EX3820260-11347","6289648175592 / 131184136704","Harga kurang bersaing – dengan merebaknya layanan internet dg harga murah alangkah membantunya jika harga internet indihome ikut bersaing jg","5","Explore"],[33,2,1,3,"2026-09-18","EX3820260-13719","6281313778112 / 131183169608","Informasi kurang lengkap – info sebaiknya lengkap apa yg disampaikan cs gradaei harusnya sama dg yg ada (disampaikan 188)","3","Explore"],[35,2,1,2,"2026-09-18","EX3820260-19195","6281292001246 / 131182137142","Informasi kurang lengkap – pelayanan sangat lambat.","2","Explore"],[31,2,1,5,"2026-09-18","EX3820260-22348","Close : sudah dilakukan follow up Jadi yang datang ke grapari karyawan yang lain terkait menanyakan prosedur balik nama dan pda namun pada saat pengiisiin survey yang mengisi pelanggan asli, dimana pelanggan tersebut punya banyak nomor dan mengheluhkan harga paket indihome mahal kurang kompetitip, namun sudah di edukasi terkaitpaket terbaru bisa cek melalui 188 atau bisa ke grapari untuk pilihan paket terbaru ","Harga kurang bersaing – perbaiki kestabilaan jaringan, perbanyak informasi terbaru pada pelanggan, evaluasi biaya pelayanan agar dapat bersaing dengan penyedia layanan lainnya","5","Explore"],[17,2,1,1,"2026-09-18","EX3820260-22416","628121449486 / 131182132395","Informasi kurang lengkap – harap di perhatikan tentang informasi yg hrs indihome sampaikan kpd pelanggan apalagi terhadap prlanggan lama karna seperti skrg permasalahan perbaikan jalur bawah tanah indihome tdk terlebih dahulu mrnginformasikan kpd pelanggan","1","Explore"],[23,2,1,6,"2026-09-18","EX3820260-22718","6281320179339 / 131264105159","Informasi kurang lengkap","6","Explore"],[17,2,1,5,"2026-09-18","EX3820260-23867","6282326212252 / 131165145604","Harga kurang bersaing","5","Explore"],[17,2,1,5,"2026-09-18","EX3820260-25565","6288971541385 / 131182122439","Informasi kurang lengkap – pelayanan di lapangan kurang pemberitahuan saya di oper oper karna engga tah no pelanggan","5","Explore"],[17,2,1,6,"2026-09-18","EX3820260-26023","62816618049 / 131165101933","Harga kurang bersaing – layanan gangguan tidak bisa di aplikasi my telkomsel. harus lapornke gerai telkomsel. harga untuk bundle telepon rumah dan internet tidak murah. padahal telepon rumah jarang dipakai.","6","Explore"],[28,2,1,5,"2026-09-18","EX3820260-27027","6282127028240 / 131174125463","Harga kurang bersaing – dengan harga yang tercantum kurang worth it, karna jaringan indihome sekarang sangat sangat jelek","5","Explore"],[17,2,1,6,"2026-09-18","BY3820260-14968","6282311186670 / 131165113845","Prosedur tidak jelas – bukan prosedur tidak jelas, tetapi kondisi internet yg kadang tidak stabil, bisa tiba\" hilang atau punya ping besar","6","Buy"],[12,2,1,1,"2026-09-18","BY3820260-24694","6282219222389 / 131426160903","Proses registrasi lambat","1","Buy"],[34,2,1,3,"2026-09-22","BY3820260-26943","6281224648181 / 131427144827","Proses registrasi lambat – teknisi lambat responsnya, lama datang ke rumah, harus komplain berkali kali baru datang","3","Buy"],[1,2,1,6,"2026-09-22","BY3820260-30172","6285320460613 / 131433108723","Proses registrasi lambat","6","Buy"],[34,2,1,0,"2026-09-22","BY3820260-31614","6281222131655 / 131427164932","Proses registrasi lambat","0","Buy"],[33,2,1,4,"2026-09-22","BY3820260-21674","6283820763004 / 131165172491","Proses registrasi lambat – antrian pada saat layanan cukup panjang dan lama sekali","4","Buy"],[35,2,1,3,"2026-09-22","BY3820260-27841","6285743134873 / 131165218855","Persyaratan sulit – jangan memepersulit pemutusan layanan indihometerima pembayaran, sudahsaya harus mengembalikan devicesetelah itu membayar penggunaan pro rata, padahal sudah tidak saya pakai lama","3","Buy"],[17,2,1,0,"2026-09-24","GS3920260-27631","6281322110855 / 131165159064","Customer service tidak responsif","0","Get Support"],[33,2,1,5,"2026-09-24","EX3920260-17714","6285871757119 / 131184210317","Promo kurang menarik","5","Explore"],[17,2,1,2,"2026-09-24","EX3920260-17981","6289518898416 / 131165217013","Promo kurang menarik","2","Explore"],[8,2,1,0,"2026-09-24","EX3920260-19517","6289660242960 / 131232178045","Informasi kurang lengkap","0","Explore"],[3,2,1,5,"2026-09-24","TR3920260-4239","6289656541565 / 131184195149","Harga tidak bersaing – untuk penawaran harga kurang bersaing, sebab sudah banyak yang lebih murah. pelanggan lama kurang \"dimanja\", hanya memperhatikan pelanggan baru.ketika diputus, baru menawarkan... kenapa ga dari dulu saja?","5","Terminate"],[8,2,1,0,"2026-09-24","GS3920260-7597","6285797152160 / 131232176108","Perbaikan tidak tepat waktu – ini","0","Get Support"],[2,2,1,0,"2026-09-24","GS3920260-5805","6285137635260 / 131441101396","Pelaporan gangguan sulit – perbaiki w jelek mulu kecepetan 100 mbps ada bantuan jdi 300 mbps masih aja lelet","0","Get Support"],[13,2,1,1,"2026-09-24","GS3920260-25090","62895391368591 / 131263104638","Perbaikan tidak tepat waktu – kerusakan kabel yang menghambat sinyal wify","1","Get Support"],[21,2,1,2,"2026-09-24","GS3920260-10893","6281321520500 / 131174126957","Customer service tidak responsif – saat masalah, customer bilang \"data kami jaringan anda tidak masalah, coba reset.\" sebelum lapor kami sdh reset berkali kali. itu beberapa kali kami lapor ke 188 & veronika. setelah lapor ke grapari dengan nada tegas, baru tehnisi datang, diselesaikan oleh tehnisi.sekecil apapun keluhan pelanggan, itu masalah. 2 hari tanpa wifi itu masalah besar","2","Get Support"],[8,2,1,0,"2026-09-24","TR3920260-411","62895701823900 / 131232101408","Harga tidak bersaing – saya minta koneksi telpon dan internet 250 mbps harga 230 ribu karena megavision 300 mbps harga 250 ribu","0","Terminate"],[17,2,1,5,"2026-09-24","GS3920260-3300","6281224768503 / 131183126446","Perbaikan tidak tepat waktu – perbaiki sinyal,","5","Get Support"],[36,2,1,0,"2026-09-24","TR3920260-3775","6282118914421 / 131166141652","Koneksi lambat & tidak stabil – no","0","Terminate"],[9,2,1,2,"2026-09-24","GS3920260-30592","6289519998274 / 131232165435","Pelaporan gangguan sulit – wifi nya sering ngelag terus bisa konek tp youtobe ga bs ke akses","2","Get Support"],[35,2,1,5,"2026-09-24","EX3920260-15259","6289662276498 / 131182146373","Informasi kurang lengkap – apakah ada kompensasi buat wifi yang mati udh lebih dari 2 minggu karena ada penggalian listrik?","5","Explore"],[22,2,1,6,"2026-09-24","EX3920260-1625","6282119160560 / 131163108612","Harga kurang bersaing – - harga lebih murah (bersaing dg provider lain. - kecepatan /mbps bisa dapat lebih besar","6","Explore"],[35,2,1,0,"2026-09-24","EX3920260-19677","6285794674147 / 131182140413","Harga kurang bersaing – menurut saya, harga paket indihome saat ini kurang kompetitif. bahkan sekarang sudah banyak provider lain yang menawarkan harga lebih murah dengan kecepatan internet yang sama. selain itu, kualitas dan kestabilan koneksi indihome yang saya gunakan juga masih terasa kurang baik. saya berharap indihome dapat memberikan harga yang lebih kompetitif atau meningkatkan kecepatan internet sesuai dengan harga yang dibayarkan pelanggan","0","Explore"],[33,2,1,0,"2026-09-24","EX3920260-7584","62895377332827 / 131165182406","Informasi kurang lengkap – perbaiki tuh karyawan mu, masa gangguan sudah lama tidak ada solusi dan menyarkan ganti baru dan suruh bayar lagi, giliran bayar harus cepet masa ada masalah pada internet ga ada solusi, buruk sekali","0","Explore"],[17,2,1,5,"2026-09-24","EX3920260-4031","6282211397229 / 6289656488895","Informasi kurang lengkap – ketika ada gangguan sulit menyampaikan","5","Explore"],[17,2,1,0,"2026-09-24","EX3920260-21649","6285320527952 / 131165218832","Informasi kurang lengkap – sudah seminggu layanan indihome saya mati dan tidak ada solusi apapun dari pihak indihome. pengaduan via online atau offline pun hasilnya 0 besar. bayar ga boleh telat, tapi kualitas layanan ga sesuai sama harga","0","Explore"],[21,2,1,1,"2026-09-24","GS3920260-15681","6282214355523 / 131173177117","Pelaporan gangguan sulit – susan melaporkan bila ada gangguan","1","Get Support"],[17,2,1,0,"2026-09-24","EX3920260-10470","6281546463763 / 6283822897459","Informasi kurang lengkap – jaringa gangguan mulu","0","Explore"],[17,2,1,4,"2026-09-24","EX3920260-8810","62816622540 / 131165214824","Promo kurang menarik – fup jangan terlalu ketat. belajar lah dari biznet","4","Explore"],[24,2,1,6,"2026-09-24","BY3920260-15087","6282318462098 / 131445103081","Proses registrasi lambat – untuk daerah pelosok sperti saya, diperlukan akses dan layanan fast respon terutama bila ada kendala non tekhnis","6","Buy"],[18,2,1,6,"2026-09-24","BY3920260-6669","6281222252518 / 131175108572","Proses registrasi lambat – supaya cepat tanggap","6","Buy"],[17,2,1,5,"2026-09-24","EX3920260-16314","6285314233389 / 131182170119","Informasi kurang lengkap – jaringan mati, dari tgl 10 september sampai sekarang belum juga bisa saya gunakan","5","Explore"],[33,2,1,5,"2026-09-24","EX3920260-15260","6285173290076 / 131182174901","Informasi kurang lengkap – customer service dan teknisi nya lumayan lambat, saya jaringan mati di tgl 9 dan baru melapor di tanggal 10, dari tgl 10 sampai tgl 23 saya sering cs di 188 cs bilang akan ada orang kerumah tapi itu dari tgl 10 sampai tgl 23 teknisi belum ada yang kerumah, hingga saya datang ke grapari indihome 2 kali, yg pertama bilang bakal ada orang kerumah paling telat hari itu jam 8 tapi sampe besok malamnya gk ada teknisi juga, terus di tgl 23 saya jam 1 ke grapari di kasih kontak csnya dan besoknya selesai, padahal tetangga saya yg memakaikan indihome juga aman aman saja tidak mati internet nya pasca perapih an kabel, jadi di mohon untuk teknisi dan cs nya agar memberitahukan info yang pasti bukan janji palsu, kalau teknisi bilang seminggu lagi dateng bilang saja bukanya di kasih janji palsu besok/malem ini dateng tapi tidak dateng dateng bintang 2 untuk csnya","5","Explore"],[31,2,1,0,"2026-09-24","BY3920260-395","628976002961 / 131245123754","Prosedur tidak jelas – kalo di komplain lambat, ngga ada cs nya hrs lewat dm. sekalian ada kontak person atau cs nya dari grapari terdekat tp tidak direspons juga. bayar bulanan mahal, wifi sering eror","0","Buy"],[26,2,1,5,"2026-09-24","GS3920260-35075","6281224103252 / 131164123474","Pelaporan gangguan sulit – pd hari minggu dan hari libur nasional mohon tetap ada yg piket 24 jam di kantor telkom sehingga bila ada problem pd jaringan indihome bisa segera di atasi, dan ada no yg bisa di hubungi pd kantor telkom terdekat dan dgn petugas yg responsif pd setiap ada problem jaringan.","5","Get Support"],[17,3,1,1,"2026-10-07","GS4020260-14543","628122001140 / 131183141753","Perbaikan tidak tepat waktu – segera selesaikan masalah sayaintinya:jadi satu lokasi saya ada 3 nomor dan 2 modem:- 022-5200061 (segmen bisnis) > problem- 022-42821925 (segmen bisnis) > problem- 022-5227825 (segmen individual) >>> normal*problem: \"the call cannot be answered\"2 modem, 2 kabel optik- modem pertama (5200061, & 5227825) - ?modem kedua (42821925)- tapi 5200061 dan 42821925 kendala sejak september, - ?5227825 sudah normal (bisa panggil keluar dan terima telepon)tolong cek laporan kendala tersebut di nomor tiket: inc53737705 dan inc53101586 yasupaya teknisi bisa segera tepat analisis dan tuntaskan masalahnya.","1","Get Support"],[8,3,1,0,"2026-10-07","GS4020260-37123","6283876945394 / 131266102825","Perbaikan tidak tepat waktu – sudah 2 minggu tidak diperbaiki, padahal sudah laporan sampe 2×","0","Get Support"],[0,3,1,5,"2026-10-07","GS4020260-32283","6282171111772 / 131165229026","Perbaikan tidak tepat waktu – 1.permudah pelaporan gangguan 2.perbaiki kualitas tekhnisi agar tepat waktu","5","Get Support"],[17,3,1,0,"2026-10-07","BY4020260-12190","6281221133838 / 131165220919","Proses registrasi lambat – permintaan upgrade modem lama dan tidak ada kabar sampai saat ini.","0","Buy"],[17,3,1,5,"2026-10-07","BY4020260-3064","6281395399126 / 62813953999126","Prosedur tidak jelas – tolong respon nya lebih jelas, penanganan nya lebih cepat jelassaya internet mati 2 minggu tidak ada kompensasi haduh","5","Buy"],[34,3,1,0,"2026-10-08","TR4020260-3994","6281221625294 / 131432120541","Harga tidak bersaing – provider lain harga murah","0","Terminate"],[7,3,1,6,"2026-10-10","BY4120260-4119","6282268733996 / 131162106086","Persyaratan sulit","6","Buy"],[14,3,1,4,"2026-10-10","BY4120260-795","6281932542662 / 131249110937","Prosedur tidak jelas","4","Buy"],[7,3,1,5,"2026-10-10","EX4120260-16421","6287824349534 / 100000546682","Harga kurang bersaing","5","Explore"],[17,3,1,5,"2026-10-10","EX4120260-5804","62816601369 / 131177169928","Informasi kurang lengkap","5","Explore"],[6,3,1,0,"2026-10-10","TR4120260-2241","6282217777086 / 131237103052","Harga tidak bersaing – harga tidak ramah","0","Terminate"],[0,3,1,5,"2026-10-10","EX4120260-3063","6281214779500 / 131173186195","Promo kurang menarik – indihome sdh diketahui scr umum, shg tdk perlu direkomendasikan lagi","5","Explore"],[7,3,1,6,"2026-10-10","EX4120260-9908","6288218242266 / 131177180189","Harga kurang bersaing – untuk sekarang pelayanan yang kurang bijak, ganguan dari provider tapi bayar tetap, ga ada kebijaksanaan","6","Explore"],[7,3,1,6,"2026-10-10","EX4120260-10716","6283870694716 / 131177140407","Informasi kurang lengkap – misal kalau ada perbaikan jaringan,harus ada informasi terlebih dahulu","6","Explore"],[17,3,1,5,"2026-10-10","EX4120260-19517","6287878585808 / 131177143813","Harga kurang bersaing – jaringan sering tidak stabil dan lemot, harga lebih mahal dari kompetitor, kalau bikin laporan slow respon, yang terakhir kapan wifi kembali normal smenjak perapian kabel/di putusnya jaringan krna perapian kabel oleh pemerintah","5","Explore"],[8,3,1,4,"2026-10-10","EX4120260-17665","6281274750660 / 131232157400","Informasi kurang lengkap – pelayanan terhadap keluhan pelanggan semakin menurun","4","Explore"],[17,3,1,0,"2026-10-10","EX4120260-8610","6285942060240 / 131177207770","Informasi kurang lengkap – harusnya cepat tanggap kalau ada keluhan","0","Explore"],[3,3,1,5,"2026-10-10","BY4120260-410","6281385159900 / 131172111826","Prosedur tidak jelas – setiap perubahan paket malah tidak aktif udah bayar mahal malah dijeda","5","Buy"],[10,3,1,0,"2026-10-10","GS4120260-17960","6281234300786 / 628986860189","Perbaikan tidak tepat waktu – saya lapor banyak kali teknisi ga datang dan ini udah 5 hari internet ga jalan merah terus paling buruk servis","0","Get Support"],[10,3,1,0,"2026-10-10","GS4120260-14276","628986860189 / 131165196906","Perbaikan tidak tepat waktu – saya lapor banyak kali teknisi ga datang dan ini udah 5 hari internet ga jalan merah terus paling buruk servis","0","Get Support"],[5,3,1,5,"2026-10-10","GS4120260-19313","6281282039473 / 131317104812","Perbaikan tidak tepat waktu – point ke 1 :pengajuan laporan kendala respon lambat dan saling lempar sana-sinipoint ke 2 : selama hampir 1 bulan tidak menggunakan internet indihome karena lambatnya perbaikan hingga sudah mendekati pembayaran, sehingga merasa dirugikan tidak menggunakan internet tapi harus membayar penuh","5","Get Support"],[7,3,1,6,"2026-10-10","GS4120260-13624","6285221069622 / 131162200645","Pelaporan gangguan sulit – beri pelanggan cara mudah apabila ada gangguan selain datang ke ktr","6","Get Support"],[7,3,1,1,"2026-10-10","GS4120260-30963","6281321920721 / 131159124646","Customer service tidak responsif – penjelasan yg tidak sesuai kondisi aktual dari cs di grapari indihome. supaya cs lebih jelas dan jujur dalam memberikan penjelasan","1","Get Support"],[20,3,1,6,"2026-10-10","GS4120260-30182","6282117527075 / 131183207942","Perbaikan tidak tepat waktu – konsumsinya laporan haru segera tanggapi , jangan sampai kaya saya laporan tgl 20 perbaikan tgl 5","6","Get Support"],[20,3,1,5,"2026-10-10","BY4120260-5605","6282262359941 / 6289626029426","Prosedur tidak jelas – image","5","Buy"],[10,3,1,5,"2026-10-10","BY4120260-6692","6289650095455 / 6281223344550","Persyaratan sulit – paket harga murah tidak di berikan transparan, harus memaksa & ngemis2 baru dapet paket terbaik.","5","Buy"],[8,3,1,5,"2026-10-10","BY4120260-8185","6289522118284 / 131232183167","Prosedur tidak jelas – kemarin saya update paket terbaru tapi tagihan yg di lampirkan harga tagihan lamaterus kalo ada keluhan yg harus bawa teknisi kalo ngga ada roko ngga bakal diladenin","5","Buy"],[27,3,1,0,"2026-10-10","BY4120260-11002","6285797053594 / 131431104767","Proses registrasi lambat – lebih ditingkatkan kestabilan internet nya karena sekarang sangat naik turun latensinya yang menyebabkan lag pada perangkat","0","Buy"],[17,3,1,5,"2026-10-10","BY4120260-6173","6285659387555 / 6281573115556","Proses registrasi lambat – harga terlalu mahal jika di bandingkan dengan kecepatan dan kualitas internet serta sering kali ada gangguan dan ketika ada gangguan sangat lambat responnyasaat ini sudah lebih dari 1 minggu internet mati tidak ada kejelasan kapan akan normal kembali, tagihan pun dibayat normal","5","Buy"],[17,3,1,2,"2026-10-10","BY4120260-9196","6281220158865 / 131165131607","Proses registrasi lambat – konsekwensi dengan janji di awal, dimana janji follow up 2-3 hari, sudah hampir 10 hari tidak ada kejelasannya, padahal udah jadi pelanggan sejak lama.","2","Buy"],[0,3,1,5,"2026-10-10","BY4120260-10930","6281220456395 / 6281316557058","Proses registrasi lambat – registrasi/menangani perpindahan paket harus secepatnya bukan nunggu sebulan or jatuh tempo","5","Buy"],[33,3,1,5,"2026-10-10","BY4120260-8797","6287777765275 / 131169154904","Prosedur tidak jelas – kurang jelas dalam memberikan informasi atau bila ada gangguan","5","Buy"],[35,3,1,5,"2026-10-10","BY4120260-13046","62811216608 / 131172130793","Prosedur tidak jelas – lbh baik lg ajah untuk proses pemberitahuan paket dll","5","Buy"],[7,3,1,4,"2026-10-10","BY4120260-15041","6283146108655 / 131162117502","Prosedur tidak jelas – respon aduan slow meskipun sudah ke gafari","4","Buy"],[7,3,1,2,"2026-10-10","BY4120260-12311","628122103731 / 131177223046","Prosedur tidak jelas – harga tidak terlalu mahal, koneksi lambat tlong dibenerin. kalo ada masalah tlong dibenerin jng muter2. jangan apke ai veronika buat nerima komplen ga nyelsein msalah! masalah di bandung ga beres soal inet mati!","2","Buy"],[36,3,1,6,"2026-10-10","BY4120260-10839","6282115086904 / 6281221885889","Proses registrasi lambat – jaringan di saya lambat, tapi solusinya kurang, sehingga sampai saat ini tdk bisa ke youtube, kecuali utk jaringan di hp","6","Buy"],[18,3,1,5,"2026-10-10","BY4120260-1096","6285221953906 / 131175110664","Proses registrasi lambat – sekarang saja sudah 3 hari nunggu proses pindah paket belum beres padahal indihome sendiri yg menawarkan","5","Buy"],[17,3,1,6,"2026-10-10","BY4120260-3985","6281281022277 / 131177167562","Prosedur tidak jelas – sebenarnya bukan karena hal tersebut diatas, tetapi mengenai persaingan harga dengan provider yang lain,.. sy sudah beberapa kali mengenalkan indihome respond mereka biasanya tidak cocok di harga paketnya, menurut mereka harga paket di indihome lebih tinggi dibanding provider yang lain","6","Buy"],[33,3,1,5,"2026-10-10","GS4120260-34003","6281223835577 / 131165222488","Perbaikan tidak tepat waktu – tiap bulan saya selalu laporan terkait wifii yang sering tiba² mati/loss ... hanya teknisi tidak pernah berkunjung .. kemarin saya laporan kembali dan teknisi datang ,, wifii nyala tetapi besok nya loss kembali .. tidak adakah solusi untuk wifii saya . dalam sebulan bisa beberapa kali loss internetnya","5","Get Support"],[32,3,1,6,"2026-10-10","BY4120260-13660","6282318962896 / 131185132092","Prosedur tidak jelas – yangrosedur nya belum bisa menjaga pelanggan bisa nyaman menggunakan indihomesaya aja yang sudah berlangganan dari tahun 2018 untuk pengadaan perangkat seperti remote stb sebagai bagian dari menjaga kepuasan dan kenyamanan pelanggan harus beli sendiriseharusnya, indihome tahu kalo merasa masih melayani pelanggan indihome lama untuk menjaganya bisa tetap memfasilitasi apa-apa yang menjadi kendala dalam pelayanan pelanggan lamamisal dalam hal perangkatterus dalam hal paket yang diberikan tidak hanya sepihak merubah fitur tanpa pemberitahuan kepada pelangganuntuk perbaikan kemarin pun tidak langsung tuntas sampai menunggu kabar entah kapan selesai","6","Buy"],[0,3,1,1,"2026-10-10","BY4120260-5400","6281977070107 / 131167134787","Proses registrasi lambat – sudah 2bulan telp rumah saya mati. sudah datang ke grapari dan sudah complain ke 188 juga sampai skrg telp masih mati. belum ada solusi","1","Buy"],[17,3,1,4,"2026-10-15","EX4220260-4072","6282116051605 / 131177140706","Informasi kurang lengkap","4","Explore"],[13,3,1,5,"2026-10-15","GS4220260-10101","628978488215 / 131263110449","Pelaporan gangguan sulit","5","Get Support"],[13,3,1,3,"2026-10-15","GS4220260-13707","6287844746141 / 131263135049","Perbaikan tidak tepat waktu","3","Get Support"],[17,3,1,0,"2026-10-15","TR4220260-2242","6287821268721 / 131182142448","Customer service tidak responsif – sy sdh laporan awal berhenti by wa, sdh ditlp juga 108 , tapi pas ke gerai kasih modem ternyata msh berlum berhenti dan hrs bayar sekitar 65rb krn dianggap blm berhenti","0","Terminate"],[36,3,1,5,"2026-10-15","TR4220260-1108","6283829276534 / 131184176653","Koneksi lambat & tidak stabil – kadang jaringan normal juga kadang tidak","5","Terminate"],[8,3,1,6,"2026-10-15","GS4220260-31891","6281324408804 / 131232150400","Perbaikan tidak tepat waktu – saat ada gangguan pengecekan tidak totalitas pada gangguan jaringan kabel karena setelah perbaikan 4 hari kemudian ada gangguan susulan dan sering terjadi pada jaringan kabel","6","Get Support"],[15,3,1,5,"2026-10-15","GS4220260-37637","6285890144106 / 131239130336","Perbaikan tidak berkualitas – seharusnya indihome dapat memonitor gangguan sedini mungkin, pengalaman sering gangguan sampai 4 hari, kami tidak sempat melapor karena kesibukan lain","5","Get Support"],[30,3,1,1,"2026-10-15","TR4220260-3571","6285860745773 / 131319103967","Koneksi lambat & tidak stabil – sebelum jatuh tempo sudah kena habis..kuota","1","Terminate"],[17,3,1,5,"2026-10-15","GS4220260-13493","6281321652337 / 131177114886","Customer service tidak responsif – telpon ke central 188, tidak pernah diangkat, karna sibuk terus... 24 jam.. akhirnya untuk pengaduan harus ke kantor terdekat... contoh, kemarin2 satu hari full internet tidak bisa digunakan","5","Get Support"],[31,3,1,1,"2026-10-15","EX4220260-17344","6281220978075 / 131245123864","Harga kurang bersaing – jaringan sering gagngguan","1","Explore"],[33,3,1,4,"2026-10-15","EX4220260-1822","6282218712401 / 131165229380","Informasi kurang lengkap – perbaiki komunikasi dengan pelanggan, terutama jika ada gangguan jaringan. pro aktif menyampaikan jika ada gangguan, apa kendalanya, berapa lama bisa diperbaiki. jangan hanya menunggu dikomplain baru menjelaskan. seperti gangguan jaringan pekan lalu. seminggu gangguan jaringan wifi di rumah kami, tidak ada penyampaian apapun dari indihome. malah mengirim pesan tagihan bulan ini. meminta pelanggan bayar tagihan, tapi tidak pro aktif memberikan layanan yang baik.","4","Explore"],[33,3,1,0,"2026-10-15","EX4220260-1279","628163280321 / 131165224162","Informasi kurang lengkap – responnya sangat lambat, dimana wifi dirumah saya pernah mati selama 2 minggu tapi tidak ada solusinya","0","Explore"],[17,3,1,0,"2026-10-15","EX4220260-20531","62882000316338 / 131165224900","Informasi kurang lengkap – sinyalnya di tingkatkan","0","Explore"],[17,3,1,0,"2026-10-15","EX4220260-3297","6281227175849 / 131172125390","Harga kurang bersaing – utamakan pelayanan nya donk..hangan cuma tarik customer","0","Explore"],[7,3,1,3,"2026-10-15","EX4220260-5375","6287721224580 / 131162115142","Informasi kurang lengkap – informasi tentang paket dan ketentuannya tidak lengkap","3","Explore"],[17,3,1,5,"2026-10-15","EX4220260-8637","628121409808 / 131165177584","Harga kurang bersaing – internet lain lebih murah.terus sekarang sedang ada perbaikan jaringan internet indihome didaerah saya sehingga tidak jalan internet nya,,sudah beberapa minggu ini tapi tidak ada solusi lain agar internet bisa jalan lagi untuk sementara waktu.","5","Explore"],[33,3,1,5,"2026-10-15","EX4220260-15309","62895345778782 / 131165187967","Informasi kurang lengkap – tolong informasikan ke pelanggan kalo ada paket yg lebih cepat dan hrg lbh murah. terus gangguan jangan terlalu lama. sy bekerja mengandalkan internet","5","Explore"],[17,3,1,0,"2026-10-15","EX4220260-10334","6281221675967 / 100000533837","Informasi kurang lengkap – sudah terkena dampak mati wifi karena ada pemotongan kabel di bandung dari awal bulan september sampai sekarang bln okt, nmn tagihan bln masih ditagih full dan tidak ada kompensasi","0","Explore"],[34,3,1,5,"2026-10-15","BY4220260-6528","6285224399333 / 131427133172","Prosedur tidak jelas – wifi masih bocor...padahal kan pke pasword","5","Buy"],[5,3,1,5,"2026-10-15","BY4220260-3330","6285222113355 / 131312190005","Persyaratan sulit – sekarang banyak pilihan buat pelanggan, harganya jangan naik terus.","5","Buy"],[33,3,1,0,"2026-10-15","BY4220260-4144","6285848724098 / 131169125042","Prosedur tidak jelas – pegawai cs grafari indihome supratman menyuruh saya dicabut dulu baru pasang lagi supaya memakai paket baru, akhirnya 1 nomer indihome cabang titiran saya putus dan pindah ke provider lain.sedangkan pegawai cs grafari ujungberung bagus dan jelas akhirnya 2 nomer indihome tetap saya pakai.","0","Buy"],[34,3,1,5,"2026-10-15","BY4220260-1152","6285223896696 / 131432120048","Proses registrasi lambat – di daerah saya sekarang\" rada lemot, dan indi home aga mahal di tengah persaingan internet","5","Buy"],[17,3,1,1,"2026-10-15","BY4220260-14108","6287822453839 / 100000530635","Prosedur tidak jelas – setelah dipegang pihak ketiga (telkomsel) tiba-tiba ada biaya administrasi dan kemudian biaya administrasi ini tiba-tiba ada kenaikan pihak ketiga menjadi beban pelanggan","1","Buy"],[21,3,1,6,"2026-10-15","BY4220260-5716","6281321003231 / 131173163331","Proses registrasi lambat – registrasi cepat dilayani di grapari, teknisi yg datang lambat, biasanya 3 x 24 jam, nyatanya 7 x 24 jam baru datang teknisi.","6","Buy"],[21,3,1,5,"2026-10-15","BY4220260-10977","6282119987653 / 62821199877653","Prosedur tidak jelas – kalo dari segi pelayanan saya nilai 7kalo dari segi kenyamanan penggunaan koneksi 5 karena terbatas pemakain nya per paket mempunyai building yg berbeda dan jika sudah mencapai maximal pemakaian koneksi tersebut akan turun dan tidak akan cepat, saya akan menawarkan kepada teman dan kerabat ke provider yang memiliki paket ramah unlimited, koneksi stabil, dan pembayaran flat, oiya alasan saya berhenti berlangganan juga karena pembayaran nya naik tiba\" tanpa ada pemberitahuan","5","Buy"],[0,3,1,0,"2026-10-15","BY4220260-14141","628122306487 / 131177184270","Prosedur tidak jelas – lebih ke jaringan internet sih.sekarang sekarang ini jaringan internet indihome *sangat tidak baik*.harga berlangganan juga mahal dibanding penawaran selain indihome.kecewa sih, sempat akan berhenti berlangganan, dan beralih provider lainnya.*kualitas internet amat sangat buruk, sangat sangat lemot internetnya*.","0","Buy"],[22,3,1,5,"2026-10-15","BY4220260-14258","6289656514526 / 131156142571","Prosedur tidak jelas – baiknya untuk harga diinformasikan di awal karena ternyata terdapat perbedaan paketr antara 1 dengan yang lainnya, saya juga pernah melakukan pemasakan dan diminta untuk membeli alat sebesar 1 juta rupiah dan ternyata alatnya tidak bisa dipakai lagi ketika saya pindah alamat","5","Buy"],[8,3,1,5,"2026-10-15","GS4220260-15124","6281911302060 / 131232161015","Perbaikan tidak tepat waktu – terahir ini sering gagal siaran tv nya.last view channel is loading.berulang","5","Get Support"],[34,3,1,5,"2026-10-15","GS4220260-30098","6282117559937 / 131427121871","Perbaikan tidak berkualitas – jaringan wifi sering kali bermasalah, jaringan hilang ada tanda merah mati total, seminggu ini saja, sudah 4x kami ajukan aduan, mohon lebih di tingkatkan lagikualitasnya","5","Get Support"],[10,3,1,0,"2026-10-15","EX4220260-7708","6287856618448 / 131165229625","Informasi kurang lengkap – kenapa sekarang indihom sering ada gangguan malah sekarang wifi nya mati","0","Explore"],[17,3,1,1,"2026-10-23","GS4320260-42569","6282299224491 / 131165207542","Perbaikan tidak tepat waktu","1","Get Support"],[24,3,1,4,"2026-10-22","GS4320260-3311","6285351647000 / 131445108946","Perbaikan tidak tepat waktu – apabila terjadi gangguan dan kami lapor ke indihome/grapari mohon segera ditindaklanjuti jangan sampai menunggu bbrp hari, kami salaku konsumen merasa kerugian selama terjadi ganguan tsb sehingga kuota kami lebih lg pemakaiannya","4","Get Support"],[34,3,1,0,"2026-10-22","GS4320260-10353","6281313072414 / 131427150920","Perbaikan tidak berkualitas – dalam dunia pelayanan konsumen itu ada hak dan kewajiban. kewajiban konsumen apa dan haknya apa. ketika kewajiban konsumen selalu tertib dan teratur tentunya ada hak hak yang juga harus dipenuhi. semenjak box diganti dari 4g ke 5g , 3 bln yang lalu gangguannya terlalu banyak/sering.yang paling lama itu 7 jam gangguannya. dan itu seminggu bisa 3 at 4 kali gangguannya meskipun durasi waktu berbeda beda. sebelum diganti box, gangguannya jarang, kecuali dari jaringan kabel karena benang layang layang dan kabel yang terlepas. kami berlangganan indihome susah cukup lama, dan saya masih percaya 100% ke telkomsel bisa lebih baik lagi. demikian terimakasih.","0","Get Support"],[31,3,1,0,"2026-10-22","EX4320260-15016","6289617070777 / 131245125569","Informasi kurang lengkap – tidak respect terhadap keluhan pelanggan, dan pelanggan sangat dirugikan terkait pemotongan kabel scra sepihak oleh pemdes kaliwulu","0","Explore"],[34,3,1,5,"2026-10-22","BY4320260-1132","6282220753683 / 131427194872","Proses registrasi lambat – untuk sinyal bulan lalu terkesan lambat untuk 50 mbps, sekarang 20 mbps pun sama saja. dipakai bermain game lambat","5","Buy"],[12,3,1,5,"2026-10-22","EX4320260-3911","6285223450283 / 131426111016","Harga kurang bersaing – sudah baik","5","Explore"],[17,3,1,0,"2026-10-22","BY4320260-414","628122160041 / 131177173169","Prosedur tidak jelas – kalian putuskan kabel internet di tiang sebelum kalian bereskan infrastruktur kabel bawah tanah? perencanaan apaan, ga pake otak ya?","0","Buy"],[17,3,1,6,"2026-10-22","TR4320260-3364","6281513678090 / 131172120874","Sering terjadi gangguan – peningkatan kwa;itas jaringan","6","Terminate"],[9,3,1,0,"2026-10-22","BY4320260-2495","6288971730894 / 131232159923","Prosedur tidak jelas – 3 bulan tidak menggunakan wifi indihome. ketika bayar bulanan tagihan terhitung 3 bulan yg tidak memakai wifi.","0","Buy"],[10,3,1,0,"2026-10-23","EX4320260-6336","6287786183747 / 131167131113","Informasi kurang lengkap – setiap cs tidak membaca email dengan baik, informasi yang diberikan tidak lengkap, sangat lama sekali dalam merespon email","0","Explore"],[7,3,1,1,"2026-10-23","EX4320260-4416","6281214147287 / 131177216381","Promo kurang menarik – wifi gangguan blm di perbaiki udh hampir 3 minggu sudah ke grafari tapi blm juga di di perbaiki","1","Explore"],[10,3,1,4,"2026-10-23","BY4320260-12773","628118310113 / 628221002393","Prosedur tidak jelas – gangguan masal hmpir 3 minggu internet mati tp gak ada pemberitahuan!!","4","Buy"],[28,3,1,5,"2026-10-23","BY4320260-17263","6283188517252 / 131176102793","Proses registrasi lambat – proses dan pemasangan harus di buat lebih cepat dan tidak menunggu","5","Buy"],[8,3,1,0,"2026-10-23","BY4320260-17820","62895636140768 / 131232177593","Prosedur tidak jelas – mohon untuk pengaduan my telkomsel agar cepat merespon & 188 bebas pulsa","0","Buy"],[7,3,1,6,"2026-10-23","BY4320260-3679","6282120637135 / 6282121632135","Prosedur tidak jelas – pelanggan diharapkan di berikan pengetahuan yang lengkap dan jelas atas pilihan paket yg di tawarkan terutama benefit yg lebih untuk pelanggan yg memilih paket yg biaya langgananya & klw bisa pelanggan bukan hanya di berikan akses internetnya saja tp ada fasilitas lain yg bisa di nikmati sperti yg di tawarkan provider yg lain","6","Buy"],[7,3,1,1,"2026-10-23","BY4320260-18455","6281322800504 / 131177166340","Persyaratan sulit – lebih di permudah dan jika ada perubahan harga di beritahu kadang ada paket sama harga beda. lebih murah kami yg pake harga lama lebih mahal kecepatan rendah","1","Buy"],[10,3,1,5,"2026-10-23","BY4320260-2382","628122024435 / 131168120897","Proses registrasi lambat – dibuat lebih simpel aja sepertinya","5","Buy"],[22,3,1,5,"2026-10-23","BY4320260-9486","6285221624728 / 131181104091","Prosedur tidak jelas – saat pasang tarif bulanan murah. bulan bulan selanjutnya mahal..","5","Buy"],[20,3,1,2,"2026-10-23","BY4320260-9473","6281320030018 / 131184196767","Prosedur tidak jelas – saya pelanggan lama harga tinggi, tapi dpt paket lbh rendah fiturnya dari yg bayar 200rban. hrsnya jika byr lbh mahal otomatis pelanggan benefit yg lbh di banding hrg di bawahnya. ini kami hrs dtg ke grafari utk rubah paket","2","Buy"],[33,3,1,3,"2026-10-23","EX4320260-16951","6281804041631 / 131184138246","Informasi kurang lengkap – ketersediaan lapor melalui wattsapp tdk berfungsi dengan baik, seperti dipermainkan . wifi sy sdh hampir satu bulan tdk jln , sdh lapor tdk ada perkembangan perbaikannya. sdh sy bayar , malah dtg tagihan .","3","Explore"],[33,3,1,5,"2026-10-23","EX4320260-19786","6281322008236 / 131165133099","Promo kurang menarik – a","5","Explore"],[33,3,1,6,"2026-10-23","EX4320260-3081","6283127061449 / 131165211660","Promo kurang menarik – jaringan sering lupleup sama gangguan massal","6","Explore"],[5,3,1,5,"2026-10-23","BY4320260-17914","6287820215587 / 131312190350","Proses registrasi lambat – dari registrasi awal nya murah namun makin ke sini makin mahal sma mau nunurun paket an harus nunggu dlu 1 tahun ribet","5","Buy"],[17,3,1,0,"2026-10-23","EX4320260-20061","6281329609512 / 131172158801","Informasi kurang lengkap – percepat perbaikan, sudah tiga minggu tidak berjalan internetnya","0","Explore"],[35,3,1,6,"2026-10-23","BY4320260-6558","6281912323585 / 131172131163","Prosedur tidak jelas – seperti paket kadang tiba-tiba naik tanpa konfirmasi ketika komplen baru dibenerin terlebih ketika diubah paket ada perhitungan yang gabisa dijelasin brp nominal karna udah sm sistem","6","Buy"],[17,3,1,6,"2026-10-23","EX4320260-17416","628122360955 / 628122492774","Harga kurang bersaing – harga kalo bisa bersaing dgn yg lain. maintenance lbh ditingkatkan .keluhan cepat diatasi","6","Explore"],[5,3,1,4,"2026-10-23","GS4320260-41095","6285722323330 / 131317108190","Pelaporan gangguan sulit – beberapa kali di service sinyal tetep jelek dan di hp sering internet tidak ada","4","Get Support"],[26,3,1,6,"2026-10-23","BY4320260-16195","6282129587169 / 131164138187","Proses registrasi lambat – menunggu antrian","6","Buy"],[28,3,1,6,"2026-10-29","BY4420260-2534","131178101731","Proses registrasi lambat","6","Buy"],[33,3,1,6,"2026-10-29","EX4420260-3180","131165156711","Harga kurang bersaing","6","Explore"],[13,3,1,3,"2026-10-29","GS4420260-22353","131248121146","Pelaporan gangguan sulit – pengaduan utk perbaikan sudah 1 minggu msh blm diperbaiki","3","Get Support"],[17,3,1,1,"2026-10-29","GS4420260-2215","131174103412","Pelaporan gangguan sulit – harus responsif kalau ada keluhan","1","Get Support"],[24,3,1,0,"2026-10-29","GS4420260-19640","CLOSED : Cek DSC - OK - Konfirmasi Pelanggan via telpon-  Pelanggan mengeluhkan terkait teknisi yang lama datang serta indihome yang dalam sebulan bisa 3/4 kali lost ","Perbaikan tidak tepat waktu – kalau saya melaporkan ada gangguan wifi harus cepat tanggap dan harus segera di perbaiki.","0","Get Support"],[7,3,1,2,"2026-10-29","EX4420260-2197","131177166936","Informasi kurang lengkap – no internet 1bulan","2","Explore"],[17,3,1,5,"2026-10-29","EX4420260-5838","131165143157","Informasi kurang lengkap – pelayanan","5","Explore"],[36,3,1,5,"2026-10-29","EX4420260-17510","131184177671","Harga kurang bersaing – harga yang datang ke rumah dibawah indihome","5","Explore"],[21,3,1,5,"2026-10-29","BY4420260-11869","6281808318731","Prosedur tidak jelas – penanganan ketika connection lost dan perbarui harga paket","5","Buy"],[3,3,1,0,"2026-10-29","GS4420260-10351","131165218885","Customer service tidak responsif – jangan nunggu terus di lapor sudah seminggu baru di tindak","0","Get Support"],[8,3,1,5,"2026-10-29","BY4420260-1711","131232177593","Proses registrasi lambat – sinyal agak susah (posisi kami dkt dgn laut)","5","Buy"],[10,3,1,5,"2026-10-29","BY4420260-2730","131166135065","Prosedur tidak jelas – sebenarnya untuk proses registrasi atau persyaratan ga lambat atau sulit tapi setelah jadi langganan justru pembayaran tiap bulan selalu ada kenaikan tanpa ada kejelasan atau konfirmasi,ini pengalaman saya setelah 2 tahun berlangganan.","5","Buy"],[34,3,1,6,"2026-10-29","BY4420260-13876","62811943531","Persyaratan sulit – istri saya meninggal dan saya mau balik nama ke saya","6","Buy"],[26,3,1,0,"2026-10-29","GS4420260-12113","131164112058","Pelaporan gangguan sulit – applikasi telkomsel jelek, tidak bisa pake no selain simpati buat login indihome, jd membuat susah bua blaporan gangguan, dan veronika selalu menolak untuk menerima laporan gangguan, semoga balik lagi ke aplikaai indihome aja jangan di satuin sama simpati","0","Get Support"],[31,3,1,6,"2026-10-29","GS4420260-2159","131246102633","Pelaporan gangguan sulit – kalau nelp gangguan kudu pake pulsa, kalo ga langsung ke grapari yang jaraknya lumayan jauh","6","Get Support"],[13,3,1,5,"2026-10-29","BY4420260-7970","6285943578176","Prosedur tidak jelas – jaringan mulai lambat, penanganan ketika gangguan lambat","5","Buy"],[13,3,1,6,"2026-10-29","BY4420260-16598","628122177934","Proses registrasi lambat – proses nya harus cepat","6","Buy"],[28,3,1,5,"2026-10-29","BY4420260-8167","6285315134501","Proses registrasi lambat – keinginan konsumen dan kesulitan konsumen segera direspon.","5","Buy"],[0,4,1,6,"2026-11-09","BY4520260-10701","6282116886678 / 131177204200","Prosedur tidak jelas","6","Buy"],[21,4,1,5,"2026-11-09","BY4520260-6088","6285294864535 / 131173147470","Prosedur tidak jelas","5","Buy"],[34,4,1,4,"2026-11-05","BY4520260-9944","6281222983963 / 131427170487","Persyaratan sulit","4","Buy"],[10,4,1,6,"2026-11-05","EX4520260-6336","6281394439458 / 131161104756","Harga kurang bersaing","6","Explore"],[17,4,1,5,"2026-11-05","EX4520260-8260","6288802368178 / 131177225538","Informasi kurang lengkap","5","Explore"],[7,4,1,0,"2026-11-05","TR4520260-3688","6281320610574 / 131177157690","Sering terjadi gangguan – sinyal dan jaringan internet yang harus di perbaiki karena seringnya hilang dan gangguan","0","Terminate"],[28,4,1,6,"2026-11-05","BY4520260-3379","6281230046836 / 131176102429","Prosedur tidak jelas – khusus daerah kami (pegunungan) belum merata kabelnya. sehingga tidak bisa melakukan pemindahan alamat atau pasang wi-fi baru.","6","Buy"],[6,4,1,2,"2026-11-05","BY4520260-5347","6282219060352 / 131236112237","Proses registrasi lambat – saya pindah alamat rumah mau memindahkan indihome nya udh seminggu ga ada kejelasan","2","Buy"],[34,4,1,6,"2026-11-05","GS4520260-3891","6282129317402 / 131427113828","Pelaporan gangguan sulit – 1.permudah cara pelaporan gangguan, kalau bisa ada cabang indihome terdekat utk pelaporan ganguan, kabel jaringan kualitasnya yg bagus tdk mudah kena gangguan(layang- layang, pemeriksaan kabel/ gangguan di lapangan secara rutin, taripnya diturunkan banyak saingan(internet mnjamur banyak penawaran2), kualitasnya ditingkatkan, biasanya musim hujan banyak gangguan....dsb.","6","Get Support"],[19,4,1,6,"2026-11-05","BY4520260-5995","6285314444464 / 131244101774","Prosedur tidak jelas – speed yg d dapat tidak sesuai sama paket yg d beli","6","Buy"],[10,4,1,0,"2026-11-05","EX4520260-4902","6281322898559 / 131177211798","Harga kurang bersaing – harga terlalu mahal dan internet sering lag","0","Explore"],[24,4,1,0,"2026-11-05","GS4520260-19773","6285318000789 / 131445109254","Perbaikan tidak tepat waktu – kalau ada gangguan respon nya lambat. meskipun kami udah lapor ke kantor dan pegawai yg ada no kontak nya. respon nya bisa 3 sampe 4 hari. sementara kami sangat membutuhkan komunikasi","0","Get Support"],[17,4,1,4,"2026-11-05","EX4520260-90","6281218377796 / 111334105017","Informasi kurang lengkap – ini saya udah hampir 3 minggu gangguan belum ada teknisi yang kesini sampe sekarang,saya udah ke gerai gapari juga udah 2 kali","4","Explore"],[17,4,1,3,"2026-11-05","EX4520260-10850","6289671630189 / 131182152745","Informasi kurang lengkap – customer service","3","Explore"],[33,4,1,3,"2026-11-05","EX4520260-6921","6285106142009 / 131165132070","Informasi kurang lengkap – penanganan masalah sangat lambat, terlalu mengandalkan mesin penjawab, sehingga dilapangan para teknisi/petugas banyak kesulitan","3","Explore"],[17,4,1,0,"2026-11-05","EX4520260-5713","6283829983050 / 131172139440","Informasi kurang lengkap – mengsosialisadikan atau pemberitahusn kepada costumer bahwa akan ada gsnggusn ataupun perbaikan sehingga jaringan internet dan durasi waktunya srberapa lama..sehingga costumer tidak bertanya ataupun pergi oe kantor hy untuk klarifikasi gangguan","0","Explore"],[17,4,1,3,"2026-11-05","EX4520260-8748","6281389444870 / 131165207778","Informasi kurang lengkap – ketika ada gangguan sangat2 susah buat mendapatkan perbaikan","3","Explore"],[33,4,1,0,"2026-11-05","EX4520260-3161","6285155120191 / 131165207533","Informasi kurang lengkap – sampai sekarang aja wifi di rumah belum nyala ! udah hampir sebulan ini tuh, udah dateng ke grapari untuk complaint. katanya mau di hubungin dan dateng teknisi tapi sampai sekarang gak ada info lanjutan, udah nunggu hampir berapa harii ini. terus saya harus gitu kasih rekomen ke orang lain dengan service modelan kaya gini?","0","Explore"],[35,4,1,4,"2026-11-05","EX4520260-11576","6287893650398 / 131182126122","Informasi kurang lengkap – jika ada perbaikan tolong info","4","Explore"],[33,4,1,4,"2026-11-05","EX4520260-16166","6285315291954 / 131182114736","Informasi kurang lengkap – jika ada perbaikan atau gangguan massal, harap diinfokan ke customer. dan, jika sinyal internet lemot dan tidak bisa dipakai. pastikan ada kompensasi dari indihome sesuai dengan berapa lama (hari) customer tidak bisa memakai jaringan internetnya","4","Explore"],[7,4,1,5,"2026-11-05","GS4520260-47330","6283191547519 / 131159170744","Pelaporan gangguan sulit – saya minta no.wa teknisi khusus perbaikan yang fast respon,udah itu aja","5","Get Support"],[0,4,1,6,"2026-11-09","BY4520260-15619","6282115277828 / 131183207889","Proses registrasi lambat – perbaiki proses registrasi, dan juga dipermudah dengan tampilkan paketmya di aplikasi mytelkomsel.karena saya juga butuh info mengenai detail kuota yang dipakai","6","Buy"],[0,4,1,6,"2026-11-09","BY4520260-6106","6289657704373 / 131182163452","Proses registrasi lambat – percepat masalah perbaikan atau semacamnya","6","Buy"],[14,4,1,6,"2026-11-09","BY4520260-13081","6281288883112 / 131249104076","Persyaratan sulit – dengan harga yang lebih tinggi dari provider lain, seharusnya fup tidak berlaku lagi.","6","Buy"],[7,4,1,0,"2026-11-09","BY4520260-2857","6281220545392 / 131177105792","Prosedur tidak jelas – 25 okt saya mengajukan pindah paket ke grapari dan katanya bisa. hingga saat ini saya masih belum pindah paket.saya cek dari tracking link tiba2 tanggal 28 oktober proses instalasi gagal. saya cek berkala setiap hari, proses instalasinya diulur terus sampai awal november. jadi bagaimana ya? saya keberatan untuk bayar dengan harga yang sekarang. saya sudah ke grapari & kata csnya bisa pindah paket, akan efektif 1-2 hari kedepan. kalau tidak bisa, saya mau berhenti langganan saja, pak/bu.","0","Buy"],[21,4,1,5,"2026-11-09","BY4520260-8771","6281220227767 / 131173121179","Proses registrasi lambat – tolong, dipercepat untuk proses registrasi/komplainnya jangan buat customer menunggu dengan berita tidak jelas.","5","Buy"],[10,4,1,0,"2026-11-09","BY4520260-10510","62811774334 / 131167145643","Proses registrasi lambat – udah hampir 3 minggu, indihome ont rusak, udah ke grapari atau telpon call center hingga sekarang tidak ada satu teknisi yang datang ke rumah","0","Buy"],[10,4,1,0,"2026-11-12","BY4620260-12194","628122325340 / 131161111631","Persyaratan sulit – 1. pada saat ganti paket.... administrasi melakukan penggantian nama anak saya....padahal yang bayar saya... email nya saya juga2. ternyata tagihan yll.. dimasukin games dan lain2..yang dibebani tagihan 15000/per item..kita ngga pernah pake3. katanya kecepatan dinaikan 300mpbs...yang kita ngga butuh....kita bukan kantor..tapi rumah tinggal","0","Buy"],[11,4,1,2,"2026-11-12","GS4620260-1706","6285721225315 / 131317111632","Pelaporan gangguan sulit – laporan sebaiknya cukup lewat kantor telkom yang ada di kecamatan. saya laporan lewat 188 tidak beres, makan pulsa saja, ujung ujungnya harus datang ke cianjur. indihome tidak bisa di pakai sampai 2 minggu lebih","2","Get Support"],[36,4,1,5,"2026-11-12","BY4620260-7755","6282321502160 / 131165214094","Prosedur tidak jelas – pelayanan ketika ada gangguan, sebelumnya wifi saya mati total. dan service aftersales nya buruk sekali, teknisi datang hampir 2 minggu. selama itu tidak ada kompensasi dari pihak indihome.","5","Buy"],[8,4,1,5,"2026-11-12","GS4620260-47552","6285316382973 / 131245109047","Perbaikan tidak tepat waktu – perbaikan segera dilakukan apabila menerima laporan gangguan jaringan","5","Get Support"],[29,4,1,5,"2026-11-12","BY4620260-5883","6282240282108 / 131262132858","Prosedur tidak jelas – perbaiki jaringan internet agar sesuai dengan kecepatan yg dipilih pengguna dengan maksimal, berikan pelayanan terbaik ketika ada kendala, apalagi pelanggan setia yg tidak pindah provider selama bertahun tahun","5","Buy"],[26,4,1,6,"2026-11-12","EX4620260-14845","6281220378283 / 131164141517","Promo kurang menarik – signal distabilkan kami pakai dengan indibiz 300 mbps indihome tambahan smg kedepan lebih baik lagi signalnya","6","Explore"],[21,4,1,5,"2026-11-12","BY4620260-3688","6289648197569 / 131173193298","Prosedur tidak jelas","5","Buy"],[0,4,0,null,"2026-11-19","TR4720260-2966","628122145105 / 131165101143","","6",""],[33,4,0,null,"2026-11-19","GS4720260-8785","6285723516734 / 131165190556","","0",""],[35,4,0,null,"2026-11-19","GS4720260-28462","6287823932311 / 131182115402","","5",""],[33,4,0,null,"2026-11-19","GS4720260-33369","6282130536737 / 131182101518","","5",""],[31,4,0,null,"2026-11-19","GS4720260-32799","6289503191403 / 131245112117","","0",""],[28,4,0,null,"2026-11-19","GS4720260-20573","6285794380519 / 131174130656","","0",""],[33,4,0,null,"2026-11-19","EX4720260-1129","62817161182 / 131169123097","","1",""],[17,4,0,null,"2026-11-19","EX4720260-945","62895371954193 / 131165196497","","4",""],[33,4,0,null,"2026-11-19","EX4720260-4138","6289678943642 / 131167158791","","6",""],[28,4,0,null,"2026-11-19","EX4720260-10635","6281320082056 / 131174114480","","6",""],[17,4,0,null,"2026-11-19","BY4720260-1951","628122082268 / 131183163878","","2",""],[12,4,0,null,"2026-11-19","BY4720260-12654","6283179816660 / 6285317698835","","0",""],[33,4,0,null,"2026-11-19","BY4720260-8187","6283100299978 / 131182152882","","5",""]],"src":"Nps_Fixed_FU.xlsx","upd":"19 Nov 2026"};
st.ffb='ALL';st.ffm='all';st.ffs=null;
function ffBase(){return FF.rows.filter(r=>st.ffb=='ALL'||FF.br[r[0]]==st.ffb)}
function renderFF(){
 const B=ffBase(),M=st.ffm=='all'?FF.m.map((_,i)=>i):[+st.ffm],cur=B.filter(r=>M.includes(r[1]));
 const n=cur.length,f=cur.filter(r=>r[2]).length,pf=n?f/n*100:null;
 $('ffmeta').textContent=`Sumber: ${FF.src} · survey s.d. ${FF.upd} · ${st.ffm=='all'?'Jul–'+FF.m[FF.m.length-1]:FF.m[+st.ffm]}`;
 const kc=(t,v,s,c)=>`<div class="card kpi"><div class="t">${t}</div><div class="v" style="color:${c||'inherit'}">${v}</div><div class="note">${s}</div></div>`;
 $('ffk').innerHTML=kc('📨 Jumlah Respon',fi(n),'Respon tNPS Fixed GraPARI yang wajib di-FU')+kc('📞 Jumlah FU',fi(f),'Status Follow Up sudah terisi')+kc('✅ %FU',pf==null?'–':f1(pf)+'%',`${fi(f)} dari ${fi(n)} respon`,pf!=null&&pf>=100?'#2E7D32':'#C0392B')+kc('🎯 Belum FU',fi(n-f),'Target FU yang masih harus dilakukan',n-f?'#C0392B':'#2E7D32');
 // matrix
 const pc=(a,b)=>b?a/b*100:null,cl=v=>v==null?'':v>=100?'#2E7D32':v>=80?'#B7791F':'#C0392B';
 const us=[...new Set(B.map(r=>r[0]))];
 const mk=(k,name,br,rs)=>{const o={key:k,name,br};let h=`<td style="text-align:left;font-weight:600">${name}</td>`;
  M.forEach(m=>{const g=rs.filter(r=>r[1]==m),a=g.length,b=g.filter(r=>r[2]).length,v=pc(b,a);o['n'+m]=a;o['f'+m]=b;o['p'+m]=v;h+=`<td><b style="color:${cl(v)}">${v==null?'–':f1(v)+'%'}</b></td>`});
  const g=rs.filter(r=>M.includes(r[1])),a=g.length,b=g.filter(r=>r[2]).length,v=pc(b,a);o.n=a;o.f=b;o.p=v;o.bl=a-b;
  o.html=h;return o};
 const rows=us.map(u=>mk(String(u),FF.u[u],FF.br[u],B.filter(r=>r[0]==u))).filter(o=>o.n>0);
 const cols=[['GraPARI','name']];M.forEach(m=>{const l=FF.m[m].replace(/ \(.*\)/,'');cols.push([l+' %FU','p'+m])});
 st.sort.ff1=st.sort.ff1||['p',1];table('ff1',rows,cols,null,null);
 const tb=$('ff1').querySelector('tbody');if(tb&&rows.length){const t=mk('Total','Total '+(st.ffb=='ALL'?'Jabar':st.ffb),'',B);EX.ff1.rows.push(t);tb.insertAdjacentHTML('beforeend',`<tr style="font-weight:700;background:var(--sf);border-top:2px solid var(--bd)">${t.html}</tr>`)}
 // belum FU
 const nf=cur.filter(r=>!r[2]),gm=new Map();nf.forEach(r=>{const k=r[0]+'|'+r[1];gm.set(k,(gm.get(k)||[]).concat([r]))});
 const r2=[...gm].map(([k,g])=>{const [u,m]=k.split('|').map(Number),tot=B.filter(r=>r[0]==u&&r[1]==m).length;return{key:k,name:FF.u[u],br:FF.br[u],bl:FF.m[m],mo:m,n:g.length,t:tot,p:pc(tot-g.length,tot),html:`<td style="text-align:left;font-weight:600">${FF.u[u]}</td><td style="text-align:left">${FF.br[u]}</td><td>${FF.m[m]}</td><td><b style="color:#C0392B">${g.length}</b></td><td>${tot}</td><td><b style="color:${cl(pc(tot-g.length,tot))}">${f1(pc(tot-g.length,tot))}%</b></td>`}});
 st.sort.ff2=st.sort.ff2||['n',-1];
 if(!r2.length){$('ff2').innerHTML='<p class="note">Semua respon pada pilihan ini sudah di-FU. 👍</p>'}else{table('ff2',r2,[['GraPARI','name'],['Branch','br'],['Bulan','bl'],['Belum FU','n'],['Total Respon','t'],['%FU','p']],k=>{st.ffs=st.ffs==k?null:k;renderFF()},st.ffs);
  const tb2=$('ff2').querySelector('tbody');if(tb2){const T=r2.reduce((a,x)=>a+x.n,0),TT=r2.reduce((a,x)=>a+x.t,0);tb2.insertAdjacentHTML('beforeend',`<tr style="font-weight:700;background:var(--sf);border-top:2px solid var(--bd)"><td>Total</td><td></td><td></td><td style="color:#C0392B">${T}</td><td>${TT}</td><td></td></tr>`)}}
 // detail
 if(st.ffs&&!gm.has(st.ffs))st.ffs=null;
 const det=(st.ffs?gm.get(st.ffs):nf).slice().sort((a,b)=>a[1]-b[1]||a[3]-b[3]);
 $('ff3h').textContent=st.ffs?`· ${FF.u[+st.ffs.split('|')[0]]} · ${FF.m[+st.ffs.split('|')[1]]} (klik lagi barisnya untuk melihat semua)`:`· semua GraPARI (${det.length} respon)`;
 const esc=t=>String(t||'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
 const dr=det.map((r,i)=>({key:String(i),tg:r[4],u:FF.u[r[0]],br:FF.br[r[0]],bl:FF.m[r[1]],id:r[5],ms:r[6],sk:r[3],jr:r[9],q6:r[7],stt:r[8]||'(kosong)',html:`<td style="white-space:nowrap">${r[4]}</td><td style="text-align:left;font-weight:600">${FF.u[r[0]]}</td><td>${FF.m[r[1]]}</td><td>${esc(r[5])}</td><td style="white-space:nowrap">${esc(r[6])}</td><td><b style="color:${r[3]<=6?'#C0392B':'#B7791F'}">${r[3]}</b></td><td style="text-align:left">${esc(r[9])}</td><td style="text-align:left;white-space:normal;min-width:260px">${esc(r[7])}</td><td style="text-align:left">${esc(r[8]||'(kosong)')}</td>`}));
 if(!dr.length){$('ff3').innerHTML='<p class="note">Tidak ada respon yang belum di-FU.</p>'}else table('ff3',dr,[['Tgl survey','tg'],['GraPARI','u'],['Bulan','bl'],['ID TRX','id'],['MSISDN','ms'],['Skor','sk'],['Journey','jr'],['q6_ans','q6'],['Status FU','stt']],null,null);
}
$('ffb').innerHTML=['ALL','Bandung','Cirebon','Soreang','Tasikmalaya'].map(b=>`<option value="${b}">${b=='ALL'?'Semua branch':b}</option>`).join('');
$('ffb').onchange=e=>{st.ffb=e.target.value;st.ffs=null;renderFF()};
$('ffm').innerHTML=['all',...FF.m.map((_,i)=>i)].map(v=>`<option value="${v}">${v=='all'?'Semua bulan':FF.m[v]}</option>`).join('');
$('ffm').onchange=e=>{st.ffm=e.target.value;st.ffs=null;renderFF()};
/* ===== menu gabungan tNPS & Tiket ===== */
(function(){
 const MAP={tn:{m:1,f:11,u:12,v:16,l:'tNPS',b:'mtn'},tk:{m:2,f:6,l:'Tiket',b:'mtk'}},LS={tn:1,tk:2};
 const orig=showTab;
 const grpOf=p=>p==1||p==11||p==12||p==16?'tn':p==2||p==6?'tk':null;
 showTab=function(p){p=+p;$('pg15').style.display='none';$('pg16').style.display='none';$('xl').style.display='';document.querySelectorAll('#pg15 video').forEach(v=>v.pause());if(p==15){orig(15);$('pg15').style.display='';$('pg13').style.display='none';$('pg14').style.display='none';$('osub').style.display='none';$('asub').style.display='none';$('orw').style.display='none';$('acw').style.display='none';document.querySelector('.bar').style.display='none';$('xl').style.display='none';renderRP();const sb=$('subtabs');if(sb)sb.style.display='none';dmSync();return}$('pg13').style.display='none';$('osub').style.display='none';$('orw').style.display='none';$('pg14').style.display='none';$('asub').style.display='none';$('acw').style.display='none';if(p==14){orig(14);$('pg14').style.display='';$('asub').style.display='';$('acw').style.display='';document.querySelector('.bar').style.display='none';$('xl').textContent='⬇ Unduh Excel Admin CC';renderAC()}else if(p==13){orig(13);$('pg13').style.display='';$('osub').style.display='';$('orw').style.display='';document.querySelector('.bar').style.display='none';$('xl').textContent='⬇ Unduh Excel Order';renderOR()}else if(p==16){orig(11);st.p=16;$('pg11').style.display='none';$('pg12').style.display='none';$('pg16').style.display='';document.querySelector('.bar').style.display='none';$('xl').style.display='none';renderFF()}else if(p==12){orig(1);st.p=12;$('pg1').style.display='none';$('pg12').style.display='';document.querySelector('.bar').style.display='none';$('fm').parentElement.style.display='none';$('xl').textContent='⬇ Unduh Excel FU tNPS';renderFU()}else if(p!=13&&p!=14){orig(p);$('pg12').style.display='none'}const g=grpOf(p);$('tfw').style.display=p==11?'':'none';$('fuw').style.display=p==12?'':'none';$('sbu').style.display=g=='tn'?'':'none';$('sbv').style.display=g=='tn'?'':'none';$('tfw').style.display=p==11?'':'none';
  ['tn','tk'].forEach(k=>{const b=$(MAP[k].b);if(b)b.classList.toggle('on',g==k)});
  const sb=$('subtabs');
  if(g){LS[g]=p;sb.style.display='';$('sl').textContent=MAP[g].l+' ·';sb.querySelectorAll('.sb').forEach(b=>b.classList.toggle('on',MAP[g][b.dataset.s]==p))}
  else sb.style.display='none';dmSync()};
 ['tn','tk'].forEach(k=>{$(MAP[k].b).onclick=()=>showTab(LS[k])});
 const DMM={"Master_CAPS": [["raw data GraPARI Jabar", "Master_CAPS__raw_data_GraPARI_Jabar.csv"], ["Target", "Master_CAPS__Target.csv"]], "Master_FU_tNPS": [["Okt", "Master_FU_tNPS__Okt.csv"], ["Nov", "Master_FU_tNPS__Nov.csv"]], "Master_Order": [["Nov", "Master_Order__Nov.csv"], ["Target AO Nov", "Master_Order__Target_AO_Nov.csv"]], "Master_Tiket_Fixed": [["Okt", "Master_Tiket_Fixed__Okt.csv"], ["sept", "Master_Tiket_Fixed__sept.csv"], ["agt", "Master_Tiket_Fixed__agt.csv"], ["Nov", "Master_Tiket_Fixed__Nov.csv"]], "Master_Tiket_Mobile": [["Agt", "Master_Tiket_Mobile__Agt.csv"], ["Sept", "Master_Tiket_Mobile__Sept.csv"], ["Okt", "Master_Tiket_Mobile__Okt.csv"], ["Nov", "Master_Tiket_Mobile__Nov.csv"]], "Master_Visit_Agustus": [["Agustus", "Master_Visit_Agustus__Agustus.csv"]], "Master_Visit_Juli": [["Juli", "Master_Visit_Juli__Juli.csv"]], "Master_Visit_November": [["November", "Master_Visit_November__November.csv"]], "Master_Visit_Oktober": [["Oktober", "Master_Visit_Oktober__Oktober.csv"]], "Master_Visit_September": [["September", "Master_Visit_September__September.csv"]], "Master_Waiting_Time": [["Sheet1", "Master_Waiting_Time__Sheet1.csv"]], "Master_tNPS_Fixed": [["Agt", "Master_tNPS_Fixed__Agt.csv"], ["Sept", "Master_tNPS_Fixed__Sept.csv"], ["Okt", "Master_tNPS_Fixed__Okt.csv"], ["Nov", "Master_tNPS_Fixed__Nov.csv"]], "Master_tNPS_Mobile": [["Agt", "Master_tNPS_Mobile__Agt.csv"], ["Sept", "Master_tNPS_Mobile__Sept.csv"], ["Okt", "Master_tNPS_Mobile__Okt.csv"], ["Nov", "Master_tNPS_Mobile__Nov.csv"]]},DMF={1:['Master_tNPS_Mobile'],11:['Master_tNPS_Fixed'],12:['Master_FU_tNPS'],2:['Master_Tiket_Mobile'],6:['Master_Tiket_Fixed'],4:['Master_Waiting_Time'],5:['Master_CAPS'],13:['Master_Order']},VMN=['Juli','Agustus','September','Oktober','November'];
 const dmList=()=>st.p==14?[]:st.p==3?(st.vm=='all'?VMN:[VMN[st.vm]]).map(m=>'Master_Visit_'+m):(DMF[st.p]||[]);
 window.dmSync=()=>{const L=dmList();$('dm').style.display=L.length?'':'none';$('dm').textContent='⬇ Data master'+(st.p==3?(st.vm=='all'?' (5 file)':' '+VMN[st.vm]):'')};
 $('dm').onclick=async()=>{const L=dmList();if(!L.length)return;const b=$('dm');b.disabled=true;b.textContent='⏳ Mengunduh data master…';try{if(typeof XLSX=='undefined')throw new Error('library Excel belum termuat, pastikan terhubung ke internet lalu muat ulang halaman');for(const f of L){const wb=XLSX.utils.book_new();for(const [sn,fn] of DMM[f]){const r=await fetch('master/'+fn);if(!r.ok)throw new Error(fn+' ('+r.status+')');const w=XLSX.read(await r.text(),{type:'string',raw:true});XLSX.utils.book_append_sheet(wb,w.Sheets[w.SheetNames[0]],sn.slice(0,31))}await saveFile(f+'.xlsx',xlsxBlob(wb))}}catch(e){alert('Gagal mengunduh data master: '+e.message)}b.disabled=false;dmSync()};
 {const ox=$('xl').onclick;$('xl').onclick=()=>st.p==12?exportFU():st.p==13?exportOrder():st.p==14?exportAC():ox()}
 document.querySelectorAll('#subtabs .sb').forEach(b=>b.onclick=()=>{const g=grpOf(st.p);if(g)showTab(MAP[g][b.dataset.s])});
})();

sync();render();showTab(3);

/* default: bulan terbaru di semua report */
function mqLatest(){['fm','tm','km','ff','vm','om','im','hm','wm','cm','tfm','fum','orm','acm'].forEach(id=>{const e=$(id);if(!e)return;const o=[...e.options].filter(x=>x.value!='all');if(!o.length)return;const v=o[o.length-1].value;if(e.value!==v){e.value=v;try{e.dispatchEvent(new Event('change'))}catch(err){console.error(id,err)}}})}mqLatest();

;

(function(){
 const NAV=[{sec:'MENU'},{e:'🏆',t:'KPI',p:7},{e:'🏬',t:'Visit Jabar',p:3},{e:'⏱️',t:'Waiting Time',p:4},
  {e:'📊',t:'tNPS',k:'tn',ch:[{e:'📱',t:'tNPS Mobile',p:1},{e:'🏠',t:'tNPS Fixed',p:11},{e:'📞',t:'FU tNPS Mobile',p:12},{e:'📞',t:'FU tNPS Fixed',p:16}]},
  {e:'🎫',t:'Tiket',k:'tk',ch:[{e:'📱',t:'Tiket Mobile',p:2},{e:'📡',t:'Tiket Fixed',p:6}]},
  {e:'🛡️',t:'CAPS',p:5},
  {e:'🧾',t:'Order',k:'or',ch:()=>[{t:'Semua Order',p:13,ot:'all',c:ORD.rows.length},...ORD.ty.map((x,i)=>({t:x,p:13,ot:i,c:ORD.rows.filter(r=>r[0]==i).length}))]},
  {e:'🧑‍💻',t:'Kawalan Admin CC',k:'ac',ch:()=>Object.keys(ACT).map(k=>({t:ACT[k][0].replace(/^create tiket$/,'Create Tiket'),p:14,as:k}))},
  {e:'🎬',t:'Roleplay',p:15}];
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
