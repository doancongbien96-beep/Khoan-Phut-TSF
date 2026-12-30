'use strict';
const $=id=>document.getElementById(id),app=$('app'),tip=$('tip'),sources=$('sources');
const paths={
 home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 results:'M3 3v18h18 M8 16V9 M13 16V4 M18 16v-5',
 detail:'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M7 12h10M7 16h6',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v6 M12 7v.4',
 drill:'M4 3h16M7 3v4h10V3M10 7v11l2 3 2-3V7M10 12l4-2m-4 6 4-2M3 19h3m12 0h3',
 ruler:'M3 16 16 3l5 5L8 21zM7 12l2 2m1-5 3 3m0-6 2 2',
 drop:'M19 14a7 7 0 1 1-14 0c0-4 7-12 7-12s7 8 7 12M9 14q0 3 3 3',
 cube:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5m-9 5v10 M8 4.5l9 5',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',save:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4'
};
function icon(k){return '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>'}
for(let i of ['home','results','detail','sourceBtn'])$(i).insertAdjacentHTML('afterbegin',icon(i==='sourceBtn'?'info':i))
const fmt=(v,d=2)=>v==null?'—':v.toLocaleString('vi-VN',{minimumFractionDigits:d,maximumFractionDigits:d});
const exp=v=>v===null?'Mất nước':v===0?'0':v.toExponential(3).replace('.',',').replace(/e-(\d+)/,(_,e)=>' × 10⁻'+[...e].map(i=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[i]).join(''));
const isKT=h=>h.id.startsWith('KT'),byId=n=>holes.find(h=>h.id===n),sum=(a,f)=>a.reduce((p,h)=>p+f(h),0),mass=(h,i)=>h.grout.length?sum(h.grout,r=>r[i]):null;
const pic=h=>['KT1-1','KT1-4'].includes(h.id),range=(a,b)=>fmt(a)+'–'+fmt(b),tag=h=>'<span class="pill '+(isKT(h)?'kt">Kiểm tra':'">Khoan phụt')+'</span>';
const maxLU=h=>h.lu.length?Math.max(...h.lu.map(t=>t[2])):null;
const dot=c=>'<i class="dot" style="--c:'+c+'"></i>',colors=['#84512b','#23844f','#d5aa00','#ce570d','#c22840','#63758b'],levels=['< 1','1 đến < 3','3 đến < 10','10 đến 100','> 100','0 LU ghi nhận'],color=x=>x===null?'#111':colors[x===0?5:x<1?0:x<3?1:x<10?2:x<=100?3:4];
let area=0,metric='rl',kind='',query='',selected='KT1-1',result='tham',view='interactive';
const current=()=>holes.filter(h=>!area||h.area===area),scope=()=>area?'Bãi '+area:'Cả hai bãi'
const choices=(arr,key,v)=>'<div class="tabs">'+arr.map(([id,t])=>'<button class="'+(id==v?'active':'')+'" data-'+key+'="'+id+'">'+t+'</button>').join('')+'</div>';
const areas=()=>choices([[0,'Cả hai bãi'],[1,'Bãi 1'],[2,'Bãi 2']],'area',area);
function title(t,right=''){return '<div class="row title"><div><div class="eyebrow">'+icon('pin')+' Núi Pháo　/　Hạ lưu kênh COT</div><h1>'+t+'</h1></div>'+right+'</div>'}
const card=(k,t,v,u,s)=>'<div class="card"><span class="ico">'+icon(k)+'</span><h3>'+t+'</h3><strong>'+v+' <span>'+u+'</span></strong><div class="sub">'+s+'</div></div>';
const legend=rows=>'<div class="legend">'+rows.map(([c,t])=>'<span>'+dot(c)+t+'</span>').join('')+'</div>'
const svgText=(x,y,s,a='middle',attrs='')=>'<text x="'+x+'" y="'+y+'" font-size="12" text-anchor="'+a+'" '+attrs+'>'+s+'</text>'
const rect=(x,y,w,h,c,r=0,attrs='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="'+r+'" '+attrs+'/>'
const line=(x,y,a,b,c='#e4ebef',dash='')=>'<path d="M'+x+' '+y+' L'+a+' '+b+'" fill="none" stroke="'+c+'" stroke-dasharray="'+dash+'"/>'
function svg(w,h,body,label){return '<div class="scroll"><svg class="plot" role="group" aria-label="'+label+'" viewBox="0 0 '+w+' '+h+'">'+body+'</svg></div>'}
function hit(h,info){return '<g class="hit" role="link" tabindex="0" aria-label="'+h.id+' mở hồ sơ" data-id="'+h.id+'" data-tip="'+h.id+' · Bãi '+h.area+'&#10;'+info+'">'}
const label=(x,y,h)=>svgText(x,y,h.id,'end','transform="rotate(-39 '+x+' '+y+')" style="font-weight:'+(isKT(h)?700:500)+';fill:'+(isKT(h)?'#00796e':'#496273')+'"')
function elevationChart(rows){
 const W=1100,H=334,left=58,right=W-54,step=(right-left)/rows.length
 const valid=h=>Number.isFinite(h.z)&&Number.isFinite(h.depth)
 const top=Math.max(66,...holes.filter(valid).map(h=>h.z+3))
 const bottom=Math.min(0,...holes.filter(valid).map(h=>h.z-h.depth))
 const y=z=>255-(z-bottom)*235/(top-bottom)
 const number=(x,v,t)=>svgText(x,v,fmt(t),'middle','style="font-size:11.5px;font-weight:600;fill:#40586a;paint-order:stroke;stroke:white;stroke-width:3"')
 let b=svgText(15,138,'Cao độ (mRL)','middle','transform="rotate(-90 15 138)" style="font-weight:600"')
 for(let z=Math.ceil(bottom/10)*10;z<=top;z+=10){
  b+=line(left,y(z),right,y(z),z===0?'#c3d0d6':'#e4ebef')+svgText(left-9,y(z)+4,z,'end')
 }
 rows.forEach((h,i)=>{
  const x=left+(i+.5)*step,w=Math.min(36,step*.56)
  const info=valid(h)?'Miệng hố '+fmt(h.z)+' mRL&#10;Đáy hố '+fmt(h.z-h.depth)+' mRL&#10;Độ sâu '+fmt(h.depth)+' m':'Thiếu cao độ hoặc độ sâu'
  b+=hit(h,info)+rect(x-step/2,1,step,H-5,'#eaf4f4',3,'class="shade"')
  if(valid(h)){
   const base=h.z-h.depth
   b+=rect(x-w/2,y(h.z),w,y(base)-y(h.z),isKT(h)?'#e69a47':'#10877f',2)
   b+=number(x,y(h.z)-6,h.z)+number(x,y(base)+14,base)
  }else b+=svgText(x,y(30),'—')
  b+=label(x+4,y(bottom)+30,h)+'</g>'
 })
 const ref=y(52)
 b+='<g pointer-events="none">'+line(left,ref,right,ref,'#fff')+line(left,ref,right,ref,'#334c61','5 3')+svgText(right+4,ref+4,'52 mRL','start','style="font-size:11px;font-weight:600;fill:#334c61"')+'</g>'
 return svg(W,H,b,'Cao độ miệng và đáy hố khoan (mRL)')
}
function barChart(a){
 if(metric==='rl')return elevationChart(a)
 const W=1100,H=266,X=44,Y=200,dx=(W-X-10)/a.length
 let b='',u=metric==='kg'?' tấn':metric==='l'?' lít':' m',fn=h=>metric==='kg'?mass(h,3)/1000:metric==='l'?mass(h,2):h.depth
 let step=metric==='kg'?(Math.max(...a.map(fn))>5?2:1.25):metric==='l'?(area===1?2000:4000):16
 for(let i=0;i<=4;i++){let y=Y-i*45;b+=line(X,y,W-7,y)+svgText(X-8,y+4,fmt(i*step,Number.isInteger(i*step)?0:2),'end')}
 a.forEach((h,i)=>{
 let x=X+(i+.5)*dx,w=Math.min(35,dx*.58),v=fn(h),hh=v/(4*step)*180,has=metric==='m'?!!h.depth:!!h.grout.length
 b+=hit(h,(has?fmt(v,metric==='l'?1:2)+u:'Chưa có số liệu')+'&#10;Bấm để xem hồ sơ')
 b+=rect(x-dx/2,6,dx,248,'#eaf4f4',3,'class="shade"')
 if(has)b+=rect(x-w/2,Y-hh,w,hh,isKT(h)?'#e69a47':'#10877f',3)+svgText(x,Y-hh-6,fmt(v,metric==='l'?0:2),'middle','style="font-size:'+11.5+'px;font-weight:600"')
 else b+=svgText(x,Y-8,'—')
 b+=label(x+4,Y+17,h)+'</g>'
 })
 return svg(W,H,b,'Khối lượng theo hố khoan')
}
function inspectionLengths(rows){
 const kt=rows.filter(isKT),known=kt.filter(h=>Number.isFinite(h.depth))
 const meters=known.length?sum(known,h=>h.depth):null
 const coverage=known.length===kt.length?kt.length+' hố KT · 29/12':known.length+'/'+kt.length+' hố có độ sâu'
 const detailButton='<button class="link" type="button" id="ktDetail" aria-label="Chi tiết chiều dài khoan kiểm tra">Chi tiết ↗</button>'
 return {
  card:card('ruler','Chiều dài khoan KT',fmt(meters),meters==null?'':'m',coverage+' · '+detailButton),
  open(){
   const d=$('ktSummary')
   const entries=kt.map(h=>tr([link(h),'Bãi '+h.area,h.depth==null?'Chưa xác nhận':fmt(h.depth),h.drillRuns?.at(-1)?.[0]||'—',fmt(h.water.at(-1)?.[1])]))
   const msg=known.length?'Tổng chiều dài của '+known.length+' hố có số liệu là <b>'+fmt(meters)+' m</b>.':'Chưa có số liệu chiều dài khoan.'
   const split=area?'':'<p>'+[1,2].map(i=>'Bãi '+i+' · '+fmt(sum(known.filter(h=>h.area===i),h=>h.depth))+' m').join('　　 ')+'</p>'
   d.innerHTML='<form method="dialog"><button aria-label="Đóng">×</button></form><h2 id="ktHeading">Chiều dài khoan kiểm tra</h2><p>'+scope()+' · '+msg+'</p>'+split+'<div class="scroll spaced">'+table(['Mã hố','Khu vực','Đã khoan (m)','Ngày khoan cuối','Đổ nước đến (m)'],entries)+'</div><p class="note">Theo nhật ký Sông Đà đến 29/12/2026. Ngày khoan cuối là ngày gần nhất có khối lượng khoan phát sinh. Chọn mã hố để xem từng đoạn.</p>'
   d.querySelectorAll('a').forEach(l=>l.onclick=()=>d.close())
   d.showModal()
  }
 }
}
function home(){
 let a=current(),kp=a.filter(h=>!isKT(h)),gr=a.filter(h=>h.grout.length),unk=a.filter(h=>!h.depth).length,km=sum(kp,h=>h.depth)
 
 const ktLength=inspectionLengths(a)
 const elevations=metric==='rl'
 const chartTitle=elevations?'Cao độ miệng và đáy hố khoan':'Khối lượng theo hố khoan'
 const chartNote=elevations?'Số trên và dưới mỗi cột là cao độ miệng và đáy hố. Cao độ đáy bằng cao độ miệng trừ chiều sâu khoan, tính theo hố đứng. Nét đứt đánh dấu 52 mRL.':
  metric==='m'?(unk?'Còn '+unk+' hố chưa xác nhận chiều sâu kết thúc.':'Chiều dài khoan KT theo nhật ký Sông Đà đến 29/12/2026. Chọn cột để xem từng hố.'):'Số liệu ngày 19/12/2026 gồm cả đoạn từ 0 m. Dấu gạch ngang chỉ hố chưa có số liệu phụt.'
 app.innerHTML=title('Tổng quan khoan phụt',areas())+'<div class="cards overview-cards">'+card('drill','Tổng số hố',a.length,'hố',kp.length+' khoan phụt · '+(a.length-kp.length)+' kiểm tra')+card('ruler','Chiều dài khoan KP',fmt(km),'m',kp.length+' hố KP · <button class="link" data-info>Đối chiếu ↗</button>')+ktLength.card+card('drop','Vữa hấp thụ',fmt(sum(gr,h=>mass(h,2)),1),'lít',gr.length+' hố có dữ liệu phụt')+card('cube','Xi măng hấp thụ',fmt(sum(gr,h=>mass(h,3))/1000),'tấn','Cập nhật 19/12/2026')+'</div>'+
 '<section class="panel block volumes"><div class="row"><div><h2>'+chartTitle+'</h2><p class="sub">'+scope()+' · Chọn cột để xem hồ sơ</p></div><select id="metric" aria-label="Chỉ tiêu khối lượng">'+[['rl','Cao độ (mRL)'],['m','Độ sâu (m)'],['kg','Xi măng (tấn)'],['l','Vữa (lít)']].map(([id,t])=>'<option value="'+id+'" '+(id===metric?'selected':'')+'>'+t+'</option>').join('')+'</select></div>'+legend([['#10877f','Khoan phụt'],['#e69a47','Kiểm tra']])+barChart(a)+'<p class="note">'+chartNote+'</p></section>'+
 '<section class="panel block"><div class="row"><h2>Danh sách hố khoan <span class="thin" id="count"></span></h2><div class="bar"><label class="search">'+icon('search')+'<input id="query" type="search" aria-label="Tìm hố" placeholder="Tìm mã hố…"></label><select id="kind" aria-label="Loại hố"><option value="">Tất cả loại hố</option><option value="KP">Khoan phụt</option><option value="KT">Kiểm tra</option></select><button id="csv" class="mini">'+icon('save')+'Xuất CSV</button></div></div><div class="tabular scroll" id="list"></div></section>'
 $('ktDetail').onclick=ktLength.open
 $('metric').onchange=e=>{metric=e.target.value;home()};$('kind').value=kind;$('query').value=query
 $('query').oninput=e=>{query=e.target.value;list()};$('kind').onchange=e=>{kind=e.target.value;list()};$('csv').onclick=csv;list()
}
function table(headers,rows){return '<table><thead><tr>'+headers.map(s=>'<th>'+s+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table>'}
const tr=(cells,id)=>'<tr '+(id?'data-id="'+id+'"':'')+'>'+cells.map(t=>'<td>'+t+'</td>').join('')+'</tr>';
const filtered=()=>current().filter(h=>h.id.startsWith(kind)&&h.id.replace('-','').includes(query.trim().toUpperCase().replace(/[- ]/g,'')))
const link=h=>'<a class="link" href="#ho/'+h.id+'">'+h.id+'</a>';
function list(){
 let a=filtered();$('count').textContent=' · '+a.length+'/'+current().length+' hố'
 $('list').innerHTML=a.length?table(['Mã hố','Khu vực','Loại hố','Sâu (m)','Miệng (mRL)','Nước ngầm (mRL)','LU lớn nhất','Vữa (lít)','Xi măng (kg)','Hồ sơ'],a.map(h=>tr([link(h),'Bãi '+h.area,tag(h),fmt(h.depth),fmt(h.z),fmt(h.gw),fmt(maxLU(h)),fmt(mass(h,2),1),fmt(mass(h,3)),pic(h)?'<span class="pill">Ảnh nõn ↗</span>':'Xem →'],h.id))):'<p style="padding:24px">Không tìm thấy hố phù hợp. Hãy đổi mã hố hoặc bộ lọc.</p>'
}
function csv(){
 const rows=[['Hố','Bãi','Loại','Sâu (m)','Miệng (mRL)','Nước ngầm (mRL)','LU max','Vữa (lít)','Xi măng (kg)'],...filtered().map(h=>[h.id,h.area,isKT(h)?'Kiểm tra':'Khoan phụt',h.depth,h.z,h.gw,maxLU(h),mass(h,2),mass(h,3)])]
 const s=rows.map(r=>r.map(x=>typeof x==='number'?String(+x.toFixed(4)).replace('.',','):x??'').join(';')).join('\r\n')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+s],{type:'text/csv;charset=utf-8'}));a.download='COT-ho-khoan.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
const aggregates=h=>{
 let m=new Map()
 for(let r of h.grout){
  const [a,b,l,kg,p,mix]=r,k=a+'-'+b
  if(!m.has(k))m.set(k,[a,b,0,0,[],[]])
  const x=m.get(k);x[2]+=l;x[3]+=kg
  if(!x[4].includes(p)&&p!=null)x[4].push(p)
  if(!x[5].includes(mix))x[5].push(mix)
 }
 return [...m.values()]
}
function profileChart(a,type){
 let W=Math.max(790,72*a.length+85),H=467,step=(W-75)/a.length,x=i=>55+(i+.5)*step,y=z=>380-5.25*z,b='',isG=type==='phut',isLu=type==='lu',both=type==='tham'
 let series=h=>isG?[aggregates(h)]:both?[h.water,h.lu]:[isLu?h.lu:h.water]
 b+=rect(53,y(52),W-69,52.5,'#f1f8fa')
 for(let t=0;t<=60;t+=10)b+=line(53,y(t),W-16,y(t))+svgText(42,y(t)+4,t,'end')
 b+=svgText(12,19,'mRL','start')+line(53,y(52),W-16,y(52),'#456373','5 3')+svgText(42,y(52)-4,52,'end')
 for(let i=0;i<a.length;i++){
  let h=a[i],xx=x(i),pr=a[i-1]
  if(isKT(h))b+=rect(xx-step*.40,23,step*.80,357,'#b5dce9',3,'opacity=".24"')
  for(let [key,c] of [['z','#65798b'],['gw','#007c86']]){
   if(h[key]==null)continue
   if(pr&&pr[key]!=null&&pr.area===h.area)b+=line(x(i-1),y(pr[key]),xx,y(h[key]),c)
   b+='<circle cx="'+xx+'" cy="'+y(h[key])+'" r="3" fill="'+c+'"/>'
  }
  b+=hit(h,'Miệng '+fmt(h.z)+' mRL&#10;Nước ngầm '+fmt(h.gw)+' mRL')+rect(xx-step*.46,23,step*.92,415,'#c0e4e5',3,'class="shade" style="fill-opacity:.35"')+label(xx+5,400,h)+'</g>'
  series(h).forEach((ar,j)=>{
   if(!ar.length&&!both)b+=svgText(xx,y(30),'—')
   ar.forEach(([a0,a1,v,kg],index)=>{
    let lu=isLu||both&&j===1,c=isG?colors[v<100?0:v<500?1:v<1000?2:3]:color(lu?v:v==null?null:v/1.3e-5)
    let overlap=lu&&h.id==='KP1-69'&&index<2
    let w=both?19:Math.min(56,step*.74),left=xx-w/2+(both?(j-.5)*23:0)
    if(overlap){w/=2;left+=index*w}
    let top=y(h.z-a0),height=(a1-a0)*5.25
    let note=isG?fmt(v,1)+' lít · '+fmt(kg)+' kg':lu?fmt(v)+' LU':v===null?'Mất nước':'K = '+exp(v)+' cm/s'
    b+=hit(h,range(a0,a1)+' m&#10;'+range(h.z-a0,h.z-a1)+' mRL&#10;'+note)+rect(left,top,w,height,c,1,'stroke="white" stroke-width=".65"')
    if(!both&&height>=13&&w>=25&&(isLu||isG)){
     let value=isG?fmt(v,0):fmt(v)
     b+=svgText(left+w/2,top+height/2+3.5,value,'middle','style="font-size:'+(overlap?9:11)+'px;font-weight:600;fill:'+(c===colors[2]?'#222':'white')+'"')
    }
    b+='</g>'
   })
  })
 }
 return svg(W,H,b,'Kết quả theo cao độ').replace('class="plot"','class="plot" style="min-width:'+Math.max(740,a.length*60+65)+'px"')
}
function results(){
 let a=current(),isG=result==='phut',isL=result==='lu',both=result==='tham',ar=a.flatMap(h=>h.water),lu=a.flatMap(h=>h.lu)
 let img=isG?'phut':result==='compare'?'bai-1':'tham'
 let src='assets/'+img+'.webp',stamp=isG?'19/12/2026':'29/12/2026'
 let caption=both?'Hệ số thấm K theo cao độ':isL?'Ép nước theo cao độ':isG?'Vữa hấp thụ theo đoạn':'So sánh hệ số thấm từ thí nghiệm đổ nước'
 let desc=isG?a.filter(h=>h.grout.length).length+' hố có số liệu · Tổng hợp các lần phụt cùng đoạn':isL?lu.length+' đoạn có LU · '+lu.filter(r=>r[2]<3).length+' đoạn dưới 3 LU':ar.filter(r=>r[2]!=null).length+' đoạn có K · '+ar.filter(r=>r[2]==null).length+' đoạn mất nước'+(both?' · '+lu.length+' đoạn LU quy đổi':'')
 let org=view==='original'
 let lg=isG?['< 100 lít','100 đến < 500','500 đến < 1.000','≥ 1.000']:isL?levels.map((s,i)=>s+(i===5?'':' LU')):['< 1,30 × 10⁻⁵','1,30 × 10⁻⁵ đến < 3,90 × 10⁻⁵','3,90 × 10⁻⁵ đến < 1,30 × 10⁻⁴','1,30 × 10⁻⁴ đến 1,30 × 10⁻³','> 1,30 × 10⁻³','0 LU ghi nhận']
 let lgrows=lg.map((t,i)=>[colors[i],t]);if(!isG&&!isL)lgrows.push(['black','Mất nước'])
 let note=isG?'Tính cả các đoạn bắt đầu từ 0 m. Xem bản gốc để tra cấp phối và xi măng theo từng đoạn.':isL?'LU theo phiếu ép nước. Hai ô song song tại KP1-69 là các khoảng chồng lấn.':'K (cm/s) đo bằng đổ nước. '+(both?'Cột bên phải mỗi hố là K quy đổi từ ép nước theo K ≈ 1,3 × 10⁻⁵ × LU.':'Ngưỡng so sánh 3 LU tương đương 3,90 × 10⁻⁵ cm/s.')
 let cmp=a.flatMap(h=>h.water.map(([u,v,k])=>tr([link(h),range(u,v),range(h.z-u,h.z-v),fmt(v-u),'<span class="key">'+dot(color(k==null?null:k/1.3e-5))+exp(k)+'</span>',k==null?'—':fmt(k/3.9e-5)+'×'],h.id)))
 app.innerHTML=title('Kết quả tổng hợp',org?'':areas())+
 '<div class="row block"><div class="tabs">'+[['tham','Thấm quy đổi'],['compare','TN Đổ nước'],['lu','Ép nước'],['phut','Phụt vữa']].map(([k,v])=>'<a href="#ket-qua/'+k+'" class="'+(result===k?'active':'')+'">'+v+'</a>').join('')+'</div>'+choices([['interactive','Tương tác'],['original','Hình gốc']],'view',view)+'</div>'+
 '<section class="panel block"><div class="row"><div><h2>'+(org?({phut:'Phụt vữa · 20 hố',tham:'Thí nghiệm thấm · 24 hố','bai-1':'So sánh độ thấm · 13 hố bãi 1'})[img]:caption)+'</h2><p class="sub">'+stamp+' · '+(org?'Bấm ảnh để phóng to hoặc thu nhỏ':desc)+'</p></div><a class="btn mini" href="'+src+'" download>'+icon('save')+'Tải hình '+(img==='bai-1'?'bãi 1':'gốc')+'</a></div>'+
 (org?'<div class="imgbox"><img alt="Biểu đồ gốc '+img+'" src="'+src+'" onclick="this.parentElement.classList.toggle(\'big\')"></div>':
 legend([['#65798b','Cao độ miệng hố'],['#007c86','Mực nước ngầm'],['#b5dce9','Hố kiểm tra']])+
 profileChart(a,result)+legend(lgrows)+'<p class="note">'+note+' Nét đứt tại 52 mRL. Bấm vào cột để mở hồ sơ hố.</p>')+'</section>'+
 (!org&&result==='compare'?'<section class="panel block"><h2>Đối chiếu với ngưỡng 3 LU</h2><div class="scroll tabular">'+table(['Hố','Độ sâu (m)','Cao độ (mRL)','Dài (m)','K (cm/s)','K / ngưỡng'],cmp)+'</div></section>':'')+
 (!org&&!isG?'<section class="panel block"><h2>Phân loại mức độ thấm</h2>'+
  legend(['Thực tế không thấm','Thấm yếu','Thấm yếu','Thấm vừa','Thấm mạnh'].map((name,i)=>[colors[i],name+' · '+levels[i]+' LU']))+
  '<p class="note"><strong>1 LU (Lugeon)</strong> tương ứng với lưu lượng nước hấp thụ 1 lít/phút cho mỗi mét chiều dài đoạn thí nghiệm ở áp lực 1 MPa (10 bar).'+
  (isL||both?' Biểu đồ dùng màu xám riêng cho kết quả 0 LU.':'')+'</p>'+
  '<p class="sub">Các khoảng LU theo quy ước của dự án, tham chiếu Phụ lục D.2 TCVN 8477. Hệ số thấm quy đổi gần đúng theo TCVN 9149:2024.</p></section>':'')
}
// All tracks share a depth scale but retain their own interval boundaries.
function boreholeLog(h){
 const id=h.id,navy='#153347'
 if(id==='KT1-1')return `<section class="logbook block" aria-label="Biểu đồ tổng hợp KT1-1">
  <div class="logscroll"><button type="button" class="logsheet" aria-label="Phóng to biểu đồ KT1-1" aria-pressed="false">
  <img src="assets/kt11.webp" fetchpriority="high" alt="KT1-1 · 18 hiệp khoan, ảnh nõn, đới phong hóa, mực nước ngầm, K, LU và phụt vữa theo cao độ"></button></div>
  <div class="logfoot row"><span>Bấm vào biểu đồ để phóng to hoặc thu nhỏ.</span><div class="links"><a href="kt1-1.html" class="link">Tra cứu ảnh nõn →</a><a class="link" href="assets/kt11.webp" download="KT1-1.webp">Tải biểu đồ ↓</a></div></div></section>`
 const gr=aggregates(h),core=id==='KT1-4',last=Math.max(h.depth||0,...[...h.lu,...h.water,...gr].map(r=>r[1]))
 const scale=core?43:Math.max(25,Math.min(42,1210/last)),H=last*scale
 const rl=(a,b)=>range(h.z-a,h.z-b)+' mRL',pos=(a,b)=>'top:'+(a*scale)+'px;height:'+((b-a)*scale)+'px;'
 const col=(name,unit,v,w=1)=>`<div class="track" style="flex:${w}"><div class="logtitle">${name}<small>${unit}</small></div><div class="trackbody">${v}</div></div>`
 let ticks='',pitch=last<16?2:5
 for(let d=0;d<=last;d+=pitch)if(last-d>1&&Math.abs(d-(h.z-52))*scale>24)ticks+=`<div class="depthtick" style="top:${d*scale}px"><span>${fmt(d)}</span><span>${fmt(h.z-d)}</span></div>`
 ticks+=`<div class="depthtick end"><span>${fmt(last)}</span><span>${fmt(h.z-last)}</span></div>`
 let band=col('Sâu　 /　 Cao độ','m　　　　mRL',ticks,0.58)
 const geoColors={IA1:'#f2cca2',IA2:'#f7dea9',IB:'#f3e7bf',IIA:'#c9e6df',IIB:'#c8dfe9'}
 if(h.rock.length)band+=col('Đới','theo hồ sơ',h.rock.map(([a,b,s])=>`<div class="geo" style="${pos(a,b)}background:${geoColors[s.split(/[+,]/)[0]]||'#e8edef'}"><strong>${s.replaceAll('+',' · ')}</strong><small>${range(a,b)} m</small></div>`).join(''),.58)
 if(core){
  // Source offsets are the central 110 px of each original tray slot.
  const limits=[0,2,3.5,5,7,8.5,10,11.5,13,14.4,16,17.5,19,20.5,22,23.5,25,26,27,28,29,30.3,31.8,33]
  const offsets=[45,215,415,598,39,215,383,581,56,235,433,616,45,225,430,623,27,247,418,586,56,224,425,592,37,217,406,591,33,221,425,605,74]
  const heights=[752,719,758,786,729,745,748,758,742]
  let strips=''
  for(let i=1;i<limits.length;i++){
   let a=limits[i-1],b=limits[i],parts=''
   for(let m=Math.floor(a);m<b;m++){
    let k=Math.floor(m/4),x=Math.max(m,a)-m,w=Math.min(m+1,b)-m-x
    parts+=`<span style="flex:${w}"><img src="assets/kt1-4-${k+1}.webp" alt="" style="width:${100/w}%;left:${-100*x/w}%;height:${100*heights[k]/110}%;top:${-100*offsets[m]/110}%"></span>`
   }
   strips+=`<a href="kt1-4.html" class="run" style="${pos(a,b)}" title="Hiệp ${i} · ${range(a,b)} m"><b>H${String(i).padStart(2,'0')}</b><small>${range(a,b)} m</small><div class="strips">${parts}</div></a>`
  }
  band+=col('Nõn khoan theo hiệp','Độ sâu tăng từ trái sang phải · Ảnh thu nhỏ',strips,2.05)
 }
 if(h.drillRuns && !core && !h.rock.length){
  band+=col('Khoan kiểm tra','Ngày khoan · Chiều dài đoạn',h.drillRuns.map(([day,a,b])=>`<div class="spanbox" style="${pos(a,b)}--s:#08796e"><b>${day} · ${fmt(b-a)} m</b><strong>${range(a,b)} m</strong>${(b-a)*scale>75?'<small>'+rl(a,b)+'</small>':''}</div>`).join(''),1)
 }
 const water=h.water.map(([a,b,k])=>{
  let value=k===null?'Mất nước':'K = '+exp(k),s=color(k===null?null:k/1.3e-5)
  return `<div class="spanbox" style="${pos(a,b)}--s:${s}" title="${range(a,b)} m · ${rl(a,b)} · ${value}">${(b-a)*scale<55?'<b>'+range(a,b)+' m　·　'+value+'</b>':'<b>'+range(a,b)+' m</b><strong>'+value+'</strong><small>'+rl(a,b)+'</small>'}</div>`
 }).join('')
 const waterMark=h.gw!=null?`<div class="watermark" style="top:${(h.z-h.gw)*scale}px">Mực nước ngầm · ${fmt(h.gw)} mRL</div>`:''
 band+=col('Đổ nước','K (cm/s)',waterMark+water)
 if(h.lu.length)band+=col('Ép nước','LU · K quy đổi (cm/s)',h.lu.map(([a,b,v],i)=>{
  let lane=id==='KP1-69'&&i<2?'left:'+(50*i)+'%;width:50%;font-size:11px;':''
  return `<div class="spanbox" style="${pos(a,b)}${lane}--s:${color(v)}"><b>${range(a,b)} m</b><small>${rl(a,b)}</small><strong>${fmt(v)} LU</strong><b>${v<3?'Dưới 3 LU':'≥ 3 LU'}</b><small>K ≈ ${exp(v*1.3e-5)}</small></div>`
 }).join(''),1.08)
 if(gr.length){
  const peak=Math.max(...gr.map(r=>r[2]))
  band+=col('Phụt vữa','Lít · Xi măng (kg) · Áp suất (bar)',gr.map(([a,b,l,kg,p,mix])=>{
   let tall=(b-a)*scale>=125,shade=l===peak?'#bd510e':'#00776a'
   return `<div class="spanbox groutbox" style="${pos(a,b)}--s:${shade}"><b>${range(a,b)} m</b>${tall?'<small>'+rl(a,b)+'</small>':''}<strong>${fmt(l,1)} lít</strong><div class="gauge"><i style="width:${l*100/peak}%"></i></div><b>XM ${fmt(kg)} kg</b>${tall?'<small>'+fmt(kg/(b-a))+' kg/m · '+(p.length?p.map(x=>fmt(x,1)).join(' / ')+' bar':'—')+'</small>':''}${tall&&mix.length===1?'<small>'+mix[0]+'</small>':''}</div>`
  }).join(''),1.15)
 }
 const meta=['Miệng hố '+fmt(h.z)+' mRL',h.depth?'Đáy hố '+fmt(h.z-h.depth)+' mRL':'Chưa xác nhận đáy hố',h.depth?'Sâu '+fmt(h.depth)+' m':'Dữ liệu đến '+fmt(last)+' m']
 const ref=h.z-52
 const tags=[['#12858e','Mực nước ngầm'],[navy,'Mốc 52 mRL']]
 if(h.lu.length)tags.push(...['< 1 LU','1 đến < 3 LU','3 đến < 10 LU','10 đến 100 LU','> 100 LU'].map((s,i)=>[colors[i],s]))
 const note=[!h.lu.length?'Chưa có kết quả ép nước.':'',!gr.length?'Chưa có số liệu phụt.':'',gr.length?'Các lần phụt cùng đoạn được cộng gộp.':'',core?'Vị trí ảnh trong hiệp là ước tính.':''].filter(Boolean).join(' ')
 return `<section class="logbook block" aria-label="Biểu đồ tổng hợp ${id}"><div class="loghead"><h2>${id}　|　${core?'Nõn khoan và độ thấm':gr.length?'Độ thấm và phụt vữa':'Kết quả đổ nước'} theo cao độ</h2><p>${meta.join('　·　')}</p></div><div class="logscroll"><div class="trackgrid" style="--height:${H}px;min-width:${core?900:gr.length?990:550}px;--step:${scale*pitch}px">${band}<div class="ref52" style="top:${60+scale*ref}px"><span>52 mRL · ${fmt(ref)} m</span></div></div></div><div class="logfoot">${legend(tags)}<p>${note}</p></div></section>`
}

function detail(){
 let h=byId(selected),id=h.id,idx=holes.indexOf(h)
 let sel='<div class="bar"><select id="pick" aria-label="Chọn hố khoan">'+[1,2].map(a=>'<optgroup label="Bãi '+a+'">'+holes.filter(e=>e.area===a).map(e=>'<option '+(e.id===id?'selected':'')+'>'+e.id+'</option>').join('')+'</optgroup>').join('')+'</select><button data-id="'+holes[(idx+holes.length-1)%holes.length].id+'" aria-label="Hố trước">←</button><button data-id="'+holes[(idx+1)%holes.length].id+'" aria-label="Hố sau">→</button></div>'
 let log=pic(h)?'<section class="panel block"><div class="row"><div><h2>Ảnh nõn khoan</h2><p class="sub">'+(id==='KT1-1'?'7 khay · 18 hiệp · 0–25,20 m · Còn thiếu ảnh đến 33 m':'9 khay · 23 hiệp · 0–33,00 m')+'</p></div><div class="links"><a class="btn primary" href="'+id.toLowerCase()+'.html">Tra cứu ảnh nõn →</a></div></div><a href="'+id.toLowerCase()+'.html"><img class="heroPhoto" src="assets/'+id.toLowerCase()+'-4.webp" alt="Khay nõn thứ tư của '+id+'"></a></section>':''
 const flags={'KP1-144':'Chiều sâu 57,50 m theo đoạn cuối. Ô tổng ghi 67,50 m, cần đối chiếu.','KP1-65':'Đoạn ép nước và phụt cuối đến 33,00 m, vượt chiều sâu khoan ghi nhận 32,20 m.','KP2-66':'Đoạn phụt cuối đến 33,00 m, vượt chiều sâu khoan ghi nhận 32,80 m.','KT1-1':'Mốc 27,30 m được dùng để nối hai đoạn LU cuối trên biểu đồ. Điểm đầu đoạn cuối trong bảng ghi 27,00 m.','KP1-69':'Hai đoạn ép nước 12–17 m và 14–19 m chồng lấn.','KT1-3':'Mực nước ngầm tạm lấy sâu 6,00 m theo bảng tính.','KT1-4':'Mực nước ngầm tạm lấy sâu 6,00 m theo bảng tính.'}
 let intro=flags[id]||''
 if(!h.depth)intro+=' Chưa xác nhận chiều sâu kết thúc hố. Độ sâu đổ nước cuối là '+fmt(h.water.at(-1)[1])+' m.'
 function panel(t,desc,cols,rows){return '<section class="panel block"><h2>'+t+'</h2><p class="sub">'+desc+'</p>'+(rows.length?'<div class="scroll tabular">'+table(cols,rows)+'</div>':'<p class="note">Chưa có số liệu trong hồ sơ hiện tại.</p>')+'</section>'}
 let levels=(a,b)=>[range(a,b),range(h.z-a,h.z-b)]
 const xy=['Sâu (m)','Cao độ (mRL)']
 app.innerHTML=title('Hồ sơ '+id,sel)+'<div class="bar block">'+tag(h)+'<b>Bãi thử nghiệm '+h.area+'</b><a href="#tong-quan" class="link">Danh sách hố →</a><button class="link" onclick="window.print()">In hồ sơ</button></div>'+
 '<div class="cards">'+card('drill','Độ sâu',fmt(h.depth),'m','Miệng hố '+fmt(h.z)+' mRL')+card('drop','Mực nước ngầm',fmt(h.gw),'mRL',h.gw?'Sâu '+fmt(h.z-h.gw)+' m':'Chưa có số liệu')+card('results','LU lớn nhất',fmt(maxLU(h)),'LU',h.lu.length?h.lu.filter(r=>r[2]<3).length+'/'+h.lu.length+' đoạn dưới 3 LU':'Chưa có số liệu ép nước')+card('cube','Vữa hấp thụ',fmt(mass(h,2),1),'lít',h.grout.length?fmt(mass(h,3))+' kg xi măng':'Chưa có số liệu phụt')+'</div>'+
 boreholeLog(h)+(intro?'<div class="notice">'+intro+'</div>':'')+log+
 (h.drillRuns?panel('Chiều dài khoan kiểm tra','Nhật ký Sông Đà đến 29/12/2026 · Tổng '+fmt(h.depth)+' m',['Ngày khoan',...xy,'Chiều dài đoạn (m)'],h.drillRuns.map(([day,a,b])=>tr([day+'/2026',...levels(a,b),fmt(b-a)]))):'')+
 panel('Đổ nước cột nước không đổi','K đo theo đoạn · Ngưỡng đối chiếu 3,90 × 10⁻⁵ cm/s',[...xy,'Chiều dài (m)','K (cm/s)','K / ngưỡng'],h.water.map(([a,b,v])=>tr([...levels(a,b),fmt(b-a),'<span class="key">'+dot(color(v==null?null:v/1.3e-5))+exp(v)+'</span>',v==null?'—':fmt(v/3.9e-5)+'×'])))+
 panel('Ép nước','Giá trị đo và K quy đổi gần đúng',[...xy,'LU','K quy đổi (cm/s)','So với 3 LU'],h.lu.map(([a,b,v])=>tr([...levels(a,b),'<span class="key">'+dot(color(v))+fmt(v)+'</span>',exp(v*1.3e-5),v<3?'Dưới ngưỡng':'Từ ngưỡng trở lên'])))+
 panel('Phụt vữa','Từng lần phụt · Cấp phối W:C:B:A · 19/12/2026',[...xy,'Vữa (lít)','Xi măng (kg)','kg/m','Áp suất (bar)','Cấp phối'],h.grout.map(([a,b,v,w,p,m])=>tr([...levels(a,b),fmt(v,1),fmt(w),fmt(w/(b-a)),fmt(p,1),m])))+
 (h.rock.length?panel('Đới theo hồ sơ','Ký hiệu theo bảng khoan',[...xy,'Đới'],h.rock.map(([a,b,s])=>tr([...levels(a,b),s]))):'')+
 '<p class="block">Cao độ tính theo hố đứng. '+(pic(h)?'':'Chưa có ảnh nõn trong hồ sơ này.')+'</p>'
 $('pick').onchange=e=>location.hash='ho/'+e.target.value
}
function route(){
 let [r,k]=location.hash.slice(1).split('/')
 let active=r==='ho'?'detail':r==='ket-qua'?'results':'home'
 for(let i of ['home','results','detail'])$(i).classList.toggle('active',i===active)
 tip.hidden=true
 if(r==='ho'){if(byId(k))selected=k;detail()}
 else if(r==='ket-qua'){result=['compare','tham','lu','phut'].includes(k)?k:'tham';results()}
 else home()
 document.title=(r==='ho'?selected:r==='ket-qua'?'Kết quả':'Tổng quan')+' · Khoan phụt TSF'
}
app.addEventListener('click',e=>{
 let sheet=e.target.closest('.logsheet')
 if(sheet){
  let box=sheet.parentElement,old=sheet.getBoundingClientRect()
  let x=e.detail?(e.clientX-old.left)/old.width:.5,y=e.detail?(e.clientY-old.top)/old.height:0
  let big=sheet.classList.toggle('large')
  sheet.setAttribute('aria-pressed',String(big))
  sheet.setAttribute('aria-label',big?'Thu nhỏ biểu đồ KT1-1':'Phóng to biểu đồ KT1-1')
  box.scrollLeft=Math.max(0,sheet.offsetWidth*x-box.clientWidth/2)
  if(e.detail)window.scrollBy(0,sheet.getBoundingClientRect().top+y*sheet.offsetHeight-e.clientY)
  return
 }
 let el=e.target.closest('[data-area],[data-id],[data-info],[data-view]')
 if(!el)return
 let d=el.dataset
 if(d.info!=null)return sources.showModal()
 if(d.id){location.hash='ho/'+d.id;return}
 if(d.area!=null){area=+d.area;query='';kind=''}
 if(d.view)view=d.view
 route()
})
app.addEventListener('keydown',e=>{let t=e.target.closest('g[data-id]');if(t&&e.key==='Enter')location.hash='ho/'+t.dataset.id})
app.addEventListener('pointermove',e=>{
 let t=e.target.closest('[data-tip]')
 if(!t||e.pointerType==='touch'){tip.hidden=true;return}
 tip.textContent=t.dataset.tip;tip.hidden=false;tip.style.left=Math.max(4,Math.min(innerWidth-tip.offsetWidth-10,e.clientX+14))+'px';tip.style.top=Math.max(4,Math.min(innerHeight-tip.offsetHeight-10,e.clientY+12))+'px'
})
app.addEventListener('pointerleave',()=>tip.hidden=true)
window.addEventListener('scroll',()=>tip.hidden=true,true)
window.addEventListener('hashchange',()=>{view='interactive';route();window.scrollTo(0,0)})
route()
