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
const groutColors=['#84512b','#23844f','#d5aa00','#ce570d']
const isKT=h=>h.id.startsWith('KT'),byId=n=>holes.find(h=>h.id===n),sum=(a,f)=>a.reduce((p,h)=>p+f(h),0),mass=(h,i)=>h.grout.length?sum(h.grout,r=>r[i]):null;
const pic=h=>!!corePhotos[h.id]?.length,range=(a,b)=>fmt(a)+'–'+fmt(b),tag=h=>'<span class="pill '+(isKT(h)?'kt">Kiểm tra':'">Khoan phụt')+'</span>';
const maxLU=h=>h.lu.length?Math.max(...h.lu.map(t=>t[2])):null;
const dot=c=>'<i class="dot" style="--c:'+c+'"></i>',colors=['#096332','#82d676','#d5aa00','#d52732','#7b32bb','#63758b'],levels=['< 1','1 đến < 3','3 đến < 10','10 đến 100','> 100','0 LU ghi nhận'],color=x=>x===null?'#111':colors[x===0?5:x<1?0:x<3?1:x<10?2:x<=100?3:4];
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
  const station=stationB1(h)
  b+=hit(h,info+(station==null?'':'&#10;Dọc tuyến từ KP1-65 · '+fmt(station,1)+' m'))+rect(x-step/2,1,step,H-5,'#eaf4f4',3,'class="shade"')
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
 let b='',u=metric==='kg'?' tấn':' lít',fn=h=>metric==='kg'?mass(h,3)/1000:mass(h,2)
 let step=metric==='kg'?(Math.max(...a.map(fn))>5?2:1.25):(area===1?2000:4000)
 for(let i=0;i<=4;i++){let y=Y-i*45;b+=line(X,y,W-7,y)+svgText(X-8,y+4,fmt(i*step,Number.isInteger(i*step)?0:2),'end')}
 a.forEach((h,i)=>{
 let x=X+(i+.5)*dx,w=Math.min(35,dx*.58),v=fn(h),hh=v/(4*step)*180,has=!!h.grout.length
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
// Reserve the actual pinned height for keyboard focus, including wrapped navigation.
const overviewSize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(entries=>{
 for (const {target} of entries) {
  if (!target.isConnected) continue
  const key=target.matches('header')?'--nav-height':'--summary-height'
  document.documentElement.style.setProperty(key,target.getBoundingClientRect().height+'px')
 }
})
// Collar locations. Easting, Northing in VN-2000 / TM-3 zone 482 (EPSG:5897), checked against 32 matching DXF/KML vertices.
// WGS 84 values precomputed offline with PROJ, EPSG operation 6960.
const locations={
 "KP1-65": {
  "e": 570708.5516,
  "n": 2394077.6713,
  "lat": 21.64103421,
  "lng": 105.6849944,
  "source": "Đổ nước · Thí nghiệm đổ nước Bai thi nghiệm 1(2).xls · KP1-65 · K5 (Đông), K4 (Bắc)",
  "kind": "test",
  "comparison": {
   "e": 570708.552,
   "n": 2394077.671,
   "dist": 0.0004999999888241313,
   "label": "CSV QGIS 27/11 · Dòng 66"
  }
 },
 "KP1-66": {
  "e": 570704.9413,
  "n": 2394079.3935,
  "lat": 21.64104991,
  "lng": 105.6849596,
  "source": "Đổ nước · Thí nghiệm đổ nước Bai thi nghiệm 1(2).xls · K1-66 · K5 (Đông), K4 (Bắc)",
  "kind": "test",
  "comparison": {
   "e": 570704.942,
   "n": 2394079.393,
   "dist": 0.000860232378101105,
   "label": "CSV QGIS 27/11 · Dòng 67"
  }
 },
 "KP2-66": {
  "e": 570707.158,
  "n": 2394079.444,
  "lat": 21.64105028,
  "lng": 105.68498101,
  "source": "Đổ nước · Thí nghiệm đổ nước Bai thi nghiệm 1(2).xls · KP2-66 · K5 (Đông), K4 (Bắc)",
  "kind": "test",
  "comparison": {
   "e": 570707.178,
   "n": 2394079.435,
   "dist": 0.021931712142388815,
   "label": "CSV QGIS 27/11 · Dòng 241"
  }
 },
 "KT1-1": {
  "e": 570703.1362,
  "n": 2394080.255,
  "lat": 21.64105776,
  "lng": 105.6849422,
  "source": "Bảng tọa độ 4 hố kiểm tra Bãi 1 · 31/12/2026 · Easting (Đông), Northing (Bắc)",
  "kind": "manual",
  "comparison": {
   "e": 570699.527,
   "n": 2394081.976,
   "dist": 3.9985204312709834,
   "label": "Phiếu đổ nước KT1-1 (K5, K4) · Chỉ dùng để đối chiếu"
  }
 },
 "KP1-67": {
  "e": 570701.331,
  "n": 2394081.115,
  "lat": 21.6410656,
  "lng": 105.6849248,
  "source": "Đổ nước · Thí nghiệm đổ nước Bai thi nghiệm 1(2).xls · KP1-67 · K5 (Đông), K4 (Bắc)",
  "kind": "test",
  "comparison": {
   "e": 570701.332,
   "n": 2394081.115,
   "dist": 0.0010000000474974513,
   "label": "CSV QGIS 27/11 · Dòng 68"
  }
 },
 "KP2-67": {
  "e": 570703.5478,
  "n": 2394081.1663,
  "lat": 21.64106598,
  "lng": 105.68494621,
  "source": "Đổ nước · Thí nghiệm đổ nước Bai thi nghiệm 1(2).xls · KP2-67 · K5 (Đông), K4 (Bắc)",
  "kind": "test",
  "comparison": {
   "e": 570703.568,
   "n": 2394081.157,
   "dist": 0.022238030528213593,
   "label": "CSV QGIS 27/11 · Dòng 242"
  }
 },
 "KT1-2": {
  "e": 570699.5259,
  "n": 2394081.977,
  "lat": 21.64107346,
  "lng": 105.68490739,
  "source": "Bảng tọa độ 4 hố kiểm tra Bãi 1 · 31/12/2026 · Easting (Đông), Northing (Bắc)",
  "kind": "manual",
  "comparison": {
   "e": 570695.916,
   "n": 2394083.699,
   "dist": 3.9995827295501756,
   "label": "Phiếu đổ nước KT1-2 (K5, K4) · Chỉ dùng để đối chiếu"
  }
 },
 "KP1-68": {
  "e": 570697.72,
  "n": 2394082.838,
  "lat": 21.64108131,
  "lng": 105.68488999,
  "source": "Ép nước · Lugeon - KP1-68.xls · 30-33.1 · H8 (Đông), H7 (Bắc)",
  "kind": "test",
  "comparison": {
   "e": 570697.721,
   "n": 2394082.838,
   "dist": 0.0010000000474974513,
   "label": "CSV QGIS 27/11 · Dòng 69"
  }
 },
 "KT1-3": {
  "e": 570698.64,
  "n": 2394082.4,
  "lat": 21.64107731,
  "lng": 105.68489885,
  "source": "Bảng tọa độ 4 hố kiểm tra Bãi 1 · 31/12/2026 · Easting (Đông), Northing (Bắc)",
  "kind": "manual",
  "comparison": {
   "e": 570698.64,
   "n": 2394082.4073,
   "dist": 0.007300000172108412,
   "label": "Phiếu đổ nước KT1-3 (K5, K4) · Chỉ dùng để đối chiếu"
  }
 },
 "KP2-68": {
  "e": 570699.937,
  "n": 2394082.888,
  "lat": 21.64108167,
  "lng": 105.6849114,
  "source": "Đổ nước · Thí nghiệm đổ nước Bai thi nghiệm 1(2).xls · KP2-68 · K5 (Đông), K4 (Bắc)",
  "kind": "test",
  "comparison": {
   "e": 570699.957,
   "n": 2394082.879,
   "dist": 0.02193171205745951,
   "label": "CSV QGIS 27/11 · Dòng 243"
  }
 },
 "KT1-4": {
  "e": 570702.2336,
  "n": 2394080.685,
  "lat": 21.64106168,
  "lng": 105.6849335,
  "source": "Trung điểm giữa KP1-67 và KT1-1 · 31/12/2026 · Tọa độ tính toán, chưa xác nhận tại hiện trường",
  "kind": "manual",
  "comparison": {
   "e": 570695.0189,
   "n": 2394084.1295,
   "dist": 7.994778066866178,
   "label": "Phiếu đổ nước KT1-4 (K5, K4) · Chỉ dùng để đối chiếu"
  }
 },
 "KP1-69": {
  "e": 570694.1105,
  "n": 2394084.5601,
  "lat": 21.641097,
  "lng": 105.68485519,
  "source": "Đổ nước · Thí nghiệm đổ nước Bai thi nghiệm 1(2).xls · KP1-69 · K5 (Đông), K4 (Bắc)",
  "kind": "test",
  "comparison": {
   "e": 570694.111,
   "n": 2394084.56,
   "dist": 0.0005099019984092773,
   "label": "CSV QGIS 27/11 · Dòng 70"
  }
 },
 "KP2-69": {
  "e": 570696.3272,
  "n": 2394084.6106,
  "lat": 21.64109737,
  "lng": 105.68487661,
  "source": "Đổ nước · Thí nghiệm đổ nước Bai thi nghiệm 1(2).xls · KP2-69 · K5 (Đông), K4 (Bắc)",
  "kind": "test",
  "comparison": {
   "e": 570696.347,
   "n": 2394084.602,
   "dist": 0.021587032977356715,
   "label": "CSV QGIS 27/11 · Dòng 244"
  }
 },
 "KP1-143": {
  "e": 570621.204,
  "n": 2394343.935,
  "lat": 21.64344249,
  "lng": 105.68416193,
  "source": "Bãi 2 (1).csv · Dòng 10 · X (Đông), Y (Bắc)",
  "kind": "qgis",
  "comparison": {
   "e": 570618.979,
   "n": 2394347.466,
   "dist": 4.173557954504406,
   "label": "Phiếu đổ nước và Excel tổng hợp 19/12"
  }
 },
 "KP1-144": {
  "e": 570620.403,
  "n": 2394347.738,
  "lat": 21.64347687,
  "lng": 105.68415435,
  "source": "Bãi 2 (1).csv · Dòng 11 · X (Đông), Y (Bắc)",
  "kind": "qgis",
  "comparison": {
   "e": 570619.306,
   "n": 2394351.452,
   "dist": 3.872622496614103,
   "label": "Excel tổng hợp 19/12"
  }
 },
 "KT2-1": {
  "e": 570620.06,
  "n": 2394349.707,
  "lat": 21.64349466,
  "lng": 105.68415112,
  "source": "Đổ nước · Thí nghiệm đổ nước Bai thi nghiệm 2 KT2-1.xls · KT2-1 10-15 · K5 (Đông), K4 (Bắc)",
  "kind": "test"
 },
 "KP2-144": {
  "e": 570621.175,
  "n": 2394350.44,
  "lat": 21.64350124,
  "lng": 105.68416192,
  "source": "Bãi 2 (1).csv · Dòng 5 · X (Đông), Y (Bắc)",
  "kind": "qgis",
  "comparison": {
   "e": 570621.175,
   "n": 2394350.44,
   "dist": 0.0,
   "label": "Excel tổng hợp 19/12"
  }
 },
 "KP1-145": {
  "e": 570619.7169,
  "n": 2394351.679,
  "lat": 21.64351249,
  "lng": 105.68414789,
  "source": "Bãi 2 (1).csv · Dòng 12 · X (Đông), Y (Bắc)",
  "kind": "qgis",
  "comparison": {
   "e": 570619.717,
   "n": 2394351.679,
   "dist": 9.999994654208422e-05,
   "label": "Excel tổng hợp 19/12"
  }
 },
 "KP2-145": {
  "e": 570620.623,
  "n": 2394354.243,
  "lat": 21.64353561,
  "lng": 105.68415675,
  "source": "Bãi 2 (1).csv · Dòng 6 · X (Đông), Y (Bắc)",
  "kind": "qgis",
  "comparison": {
   "e": 570620.481,
   "n": 2394353.357,
   "dist": 0.8973070822702028,
   "label": "Excel tổng hợp 19/12"
  }
 },
 "KT2-2": {
  "e": 570619.342,
  "n": 2394353.829,
  "lat": 21.64353192,
  "lng": 105.68414436,
  "source": "Đổ nước · Thí nghiệm đổ nước Bai thi nghiệm 2 KT2-2(1).xls · KT2-2 10-15 · K5 (Đông), K4 (Bắc)",
  "kind": "test"
 },
 "KP1-146": {
  "e": 570618.997,
  "n": 2394355.816,
  "lat": 21.64354988,
  "lng": 105.68414111,
  "source": "Bãi 2 (1).csv · Dòng 13 · X (Đông), Y (Bắc)",
  "kind": "qgis",
  "comparison": {
   "e": 570618.282,
   "n": 2394355.816,
   "dist": 0.7149999999674037,
   "label": "Excel tổng hợp 19/12"
  }
 },
 "KP2-146": {
  "e": 570620.066,
  "n": 2394358.078,
  "lat": 21.64357027,
  "lng": 105.68415154,
  "source": "Bãi 2 (1).csv · Dòng 7 · X (Đông), Y (Bắc)",
  "kind": "qgis"
 },
 "KP1-147": {
  "e": 570618.282,
  "n": 2394359.92,
  "lat": 21.64358697,
  "lng": 105.68413438,
  "source": "Bãi 2 (1).csv · Dòng 14 · X (Đông), Y (Bắc)",
  "kind": "qgis",
  "comparison": {
   "e": 570617.365,
   "n": 2394362.345,
   "dist": 2.5925882822739346,
   "label": "Phiếu đổ nước và Excel tổng hợp 19/12"
  }
 },
 "KP2-147": {
  "e": 570619.113,
  "n": 2394360.966,
  "lat": 21.64359639,
  "lng": 105.68414245,
  "source": "Tổng hợp · Chưa có phiếu riêng · NP-Summary for Grouting 19.12.2026(1).xls · Núi pháo - khoan phun · D103 (Đông), E103 (Bắc)",
  "kind": "summary"
 }
}
// Project Site 1 collars onto the KP1-65 → KP1-69 axis, keeping the original coordinates.
function stationB1(h){
 const a=locations['KP1-65'],b=locations['KP1-69'],p=locations[h.id]
 if(h.area!==1||!a||!b||!p)return null
 const east=b.e-a.e,north=b.n-a.n,len=Math.hypot(east,north)
 if(!len)return null
 return Math.round(10*((p.e-a.e)*east+(p.n-a.n)*north)/len)/10
}
// At the same station (0.1 m precision), show the KP hole before the KT hole.
holes.sort((a,b)=>{
 if(a.area!==b.area)return a.area-b.area
 if(a.area!==1)return 0
 const x=stationB1(a),y=stationB1(b)
 if(x===null||y===null)return Number(x===null)-Number(y===null)
 return x-y||Number(isKT(a))-Number(isKT(b))
})
let mapChoice='KT1-1'
const pinPair=p=>p.lat.toFixed(8)+','+p.lng.toFixed(8)
const pinUrl=p=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(pinPair(p))
const mapFrame=p=>'https://www.google.com/maps?hl=vi&q='+encodeURIComponent(pinPair(p))+'&z=19&t=k&output=embed'
const mapNotes={
 ...Object.fromEntries(holes.filter(h=>h.luSheet?.offset).map(h=>[h.id,luOffset(h)])),
 'KP1-68':'Cả 5 phiếu ép nước trùng tọa độ. Phiếu đổ nước cùng tọa độ nhưng ô D6 ghi KP2-67.',
 'KP1-69':'Dùng K5 và K4 của bảng tính đổ nước. Giá trị trên phiếu hiện trường và phiếu ép nước không thống nhất.',
 'KP2-146':'Tọa độ Bắc theo CSV là 2.394.358,078 m. Ô E178 trong bảng tổng hợp ghi 22.394.358,078 m, thừa một chữ số 2.',
 'KP2-147':'Chưa có phiếu riêng. Cả hai tệp CSV đều thiếu mã KP2-147. Tạm dùng Excel tổng hợp ngày 19/12.'
}
const pinKind=h=>locations[h.id].kind
let pinFilter='all'
const mapRows=rows=>rows.filter(h=>pinFilter==='all'||pinKind(h)===pinFilter||(pinFilter==='matched'&&['test','qgis'].includes(pinKind(h))))
function pinComparison(p){
 const c=p.comparison
 if(!c)return ''
 const status=c.dist===0?'Trùng tọa độ':c.dist<.01?'Lệch dưới 0,01 m':'Lệch '+fmt(c.dist)+' m'
 return c.label+' · E '+fmt(c.e,4)+' m · N '+fmt(c.n,4)+' m · '+status
}
// Only the text callouts are manually positioned. Points use a uniform scale in metres.
const callouts={
 'KP1-69':[49,69],'KP2-69':[138,68],'KT1-4':[267,306],'KP1-68':[49,212],
 'KT1-3':[127,253],'KT1-2':[169,288],'KP2-68':[220,91],'KP1-67':[206,339],
 'KT1-1':[300,272],'KP2-67':[305,121],'KP1-66':[389,332],'KP2-66':[399,178],'KP1-65':[428,233],
 'KP1-147':[51,67],'KP2-147':[228,60],'KP2-146':[228,112],'KP1-146':[51,135],
 'KT2-2':[51,171],'KP2-145':[228,174],'KP1-145':[51,211],'KT2-1':[51,244],
 'KP2-144':[228,230],'KP1-144':[51,283],'KP1-143':[228,335]
}
function sitePlan(rows,b){
 const one=b===1,w=one?470:280,s=one?24:16
 const pins=rows.filter(h=>h.area===b).map(h=>{
  const p=locations[h.id],x=one?235+(p.e-570701.33)*s:140+(p.e-570619.8)*s,
   y=one?195-(p.n-2394081.12)*s:198-(p.n-2394352.45)*s
  const [u,v]=callouts[h.id],kt=isKT(h)
  return `<g role="button" tabindex="0" aria-label="Định vị ${h.id}" aria-pressed="${h.id===mapChoice}" class="pin-point ${pinKind(h)==='summary'?'pin-provisional':pinKind(h)==='qgis'?'pin-csv':''} ${kt?'verification':''}" data-pin="${h.id}">
   <path d="M${x} ${y}L${u} ${v}" stroke="#81999f" stroke-width="1.2"/>
   <rect x="${u-38}" y="${v-14}" width="76" height="28" rx="6"/><text x="${u}" y="${v+4.5}" text-anchor="middle">${h.id}</text>
   <circle class="pin-ring" cx="${x}" cy="${y}" r="10"/><circle class="pin-dot" cx="${x}" cy="${y}" r="${one?6:4.5}"/></g>`
 }).join('')
 return `<svg class="site-plan plan-${b}" viewBox="0 0 ${w} 395" aria-label="Sơ đồ tọa độ Bãi ${b}" role="group">
 <defs><pattern id="metres${b}" width="${s*2}" height="${s*2}" patternUnits="userSpaceOnUse"><path d="M0 ${s*2}V0H${s*2}" stroke="#d9e7e9" stroke-width="1.4" fill="none"/></pattern></defs>
 <rect width="100%" height="100%" fill="url(#metres${b})"/>
 <text x="15" y="25" fill="#415e6b" font-size="14" font-weight="700">BÃI ${b}  ·  ${rows.filter(h=>h.area===b).length} HỐ</text>
 <g transform="translate(${w-25},21)" fill="#345663"><text text-anchor="middle" y="-4" font-size="12" font-weight="bold">B</text><path d="M0 0L7 18L0 14L-7 18Z"/></g>
 ${pins}
 <path d="M16 371v6h${s*2}v-6" fill="none" stroke="#486672" stroke-width="2"/><text x="${24+s*2}" y="380" font-size="13" fill="#486672">2 m</text>
 </svg>`
}
// The dashboard and CSV use X = Easting and Y = Northing.
function correctedXY(p){
 return '<b>X (Đông) '+fmt(p.e,4)+' m</b> · <b>Y (Bắc) '+fmt(p.n,3)+' m</b>'
}
function mapDetails(h){
 const p=locations[h.id]
 return `<div class="pin-data"><div><b>${h.id}</b><small>Bãi ${h.area} · ${isKT(h)?'Kiểm tra':'Khoan phụt'}</small></div>
 <div>${p.kind==='manual'?'<small>VN-2000 · Tọa độ đang dùng</small>'+correctedXY(p):'<small>VN-2000 · Đông / Bắc (m)</small><b>'+fmt(p.e,4)+'　/　'+fmt(p.n,4)+'</b>'}</div>
 <div><small>WGS 84 · Vĩ độ / Kinh độ</small><b>${p.lat.toFixed(8)}　/　${p.lng.toFixed(8)}</b></div>
 <div class="links"><a class="link" href="#ho/${h.id}">Hồ sơ hố →</a><a href="${pinUrl(p)}" class="btn mini primary" target="_blank" rel="noopener noreferrer">Mở Google Maps ↗</a></div></div>
 <p class="pin-source">Nguồn · ${p.source}${mapNotes[h.id]?'　<span>'+mapNotes[h.id]+'</span>':''}</p>
 ${p.comparison?'<p class="pin-source">'+pinComparison(p)+'</p>':''}`
}
function mapPanel(all){
 if(!mapRows(all).length)pinFilter='all'
 const rows=mapRows(all),ns=k=>rows.filter(h=>pinKind(h)===k).length
 const counts=[[ns('manual'),'tọa độ cập nhật'],[ns('test'),'phiếu thí nghiệm'],[ns('qgis'),'từ Bãi 2 (1).csv'],[ns('summary'),'Excel tổng hợp (tạm)']].filter(([n])=>n).map(([n,label])=>n+' '+label).join(' · ')
 const h=rows.find(h=>h.id===mapChoice)||rows[0];mapChoice=h.id
 const sites=[...new Set(rows.map(h=>h.area))]
 return `<section class="panel block collar-map" aria-label="Bản đồ vị trí hố khoan">
 <div class="row"><div><h2>Vị trí hố khoan</h2><p class="sub">${scope()} · ${rows.length}/${all.length} hố · ${counts}</p></div>
 <div class="bar">${all.some(h=>pinKind(h)!=='test')?`<select id="pinExtra" aria-label="Lọc nguồn tọa độ">${[['all','Tất cả nguồn'],['matched','Phiếu + CSV'],['qgis','Chỉ CSV Bãi 2'],['test','Chỉ phiếu thí nghiệm'],['manual','Tọa độ cập nhật']].filter(([k])=>k==='all'||k==='matched'||all.some(row=>pinKind(row)===k)).map(([k,l])=>'<option value="'+k+'" '+(pinFilter===k?'selected':'')+'>'+l+'</option>').join('')}</select>`:''}<select id="pinSelect" aria-label="Chọn hố trên bản đồ">${sites.map(b=>'<optgroup label="Bãi '+b+'">'+rows.filter(t=>t.area===b).map(t=>'<option '+(t.id===h.id?'selected':'')+'>'+t.id+'</option>').join('')+'</optgroup>').join('')}</select>
 <button class="mini" id="exportPins" title="Dùng với Google Earth hoặc Google My Maps">${icon('save')}Tải KML (${rows.length} hố)</button></div></div>
 <div class="map-layout"><div class="pin-plans ${sites.length===1?'one-plan':''}">${sites.map(b=>sitePlan(rows,b)).join('')}</div>
 <div class="satellite"><iframe id="gmap" title="Google Maps · ${h.id}" src="${mapFrame(locations[h.id])}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div></div>
 <div class="map-guide">${legend([['#0d8378','Khoan phụt'],['#dd8429','Kiểm tra'],['#143346','Hố đang chọn']])}<small>Google Maps · <b id="pinCaption">${h.id}</b> · Cần kết nối mạng</small></div>
 ${ns('qgis')?`<p class="pin-missing">Nhãn xanh nhạt dùng tọa độ từ Bãi 2 (1).csv.${ns('summary')?' KP2-147 có nhãn nét đứt, tạm dùng Excel tổng hợp vì CSV thiếu mã này.':''}</p>`:''}
 <div id="pinInfo" aria-live="polite">${mapDetails(h)}</div>
 <p class="pin-source"><span><strong>Theo tim tuyến COT · VN-2000, múi 3°, trục 105°.</strong> Ghim chỉ dùng để tra cứu. Cần kiểm tra mốc trắc địa trước khi định vị tại hiện trường.</span></p>
 <details class="note"><summary>Nguồn tọa độ và lưu ý khi sử dụng</summary><p>Sơ đồ từng bãi có thước tỷ lệ riêng. Chọn một hố để đổi ghim Google Maps. Nhập tệp KML vào Google Earth hoặc Google My Maps để xem tất cả các điểm đã lọc.</p>
 <p>VN-2000, múi 3°, kinh tuyến trục 105°, k₀ = 0,9999 (EPSG:5897). Chuyển sang WGS 84 bằng PROJ, phép chuyển EPSG:6960. Cả 32 đỉnh của hai tuyến trong bản vẽ DXF khớp với tệp KML tim tuyến COT ngày 26/09/2026 khi dùng hệ này. Báo cáo khảo sát ghi múi 6° cho các điểm lộ địa chất. Áp dụng múi 6° cho bảng hố khoan làm ghim lệch khoảng 719 m so với tim tuyến.</p>
 <p>KT1-1 đến KT1-3 dùng bảng tọa độ Bãi 1 cập nhật ngày 31/12/2026. X (Đông) lấy từ cột Easting và Y (Bắc) lấy từ cột Northing. KT1-4 dùng tọa độ trung điểm giữa KP1-67 và KT1-1, chưa xác nhận tại hiện trường. KP1-68 dùng phiếu ép nước. Các hố còn lại ở Bãi 1 và hai hố KT2-1, KT2-2 dùng phiếu đổ nước. KT1-1 và KT1-2 chênh khoảng 4 m giữa hai loại phiếu.</p>
 <p>Bãi 2 ưu tiên Bãi 2 (1).csv cho 8 hố trùng mã sau khi chuẩn hóa KP-1- thành KP1-. Tọa độ KP1-143 và KP1-147 lần lượt cách vị trí trên phiếu đổ nước 4,17 m và 2,59 m. Các giá trị thí nghiệm và phụt vữa vẫn theo mã hố trong hồ sơ.</p>
 <p>KP2-147 tạm dùng tọa độ từ bảng tổng hợp ngày 19/12.</p><p>Độ lệch là khoảng cách phẳng giữa hai nguồn tọa độ. Tệp KML chỉ gồm các hố đang hiển thị.</p></details></section>`
}
function pinKml(rows){
 const items=rows.map(h=>{
  const p=locations[h.id],style=isKT(h)?'KT':'KP'
  return `<Placemark><name>${h.id}</name><styleUrl>#${style}</styleUrl><description>Bãi ${h.area} · Sâu ${fmt(h.depth)} m · Miệng hố ${fmt(h.z)} mRL. ${p.source}. ${mapNotes[h.id]||''} ${pinComparison(p)}</description><Point><coordinates>${p.lng},${p.lat},0</coordinates></Point></Placemark>`
 }).join('\n')
 return `<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Hạ lưu kênh COT · ${rows.length} hố · TM-3 105°</name><description>Đối chiếu theo tim tuyến COT 26/09/2026. VN-2000 TM-3 105°, EPSG:5897 chuyển sang WGS 84. Chỉ dùng tra cứu.</description><Style id="KP"><IconStyle><color>ff78830d</color></IconStyle></Style><Style id="KT"><IconStyle><color>ff2984dd</color></IconStyle></Style>${items}</Document></kml>`
}
function bindMap(all){
 const rows=mapRows(all)
 const toggle=$('pinExtra')
 if(toggle)toggle.onchange=()=>{
  pinFilter=toggle.value
  const panel=toggle.closest('.collar-map')
  panel.outerHTML=mapPanel(all)
  bindMap(all)
  $('pinExtra').focus({preventScroll:true})
 }

 const select=$('pinSelect'),frame=$('gmap')
 const show=id=>{
  const h=rows.find(h=>h.id===id)
  if(!h)return
  mapChoice=id;select.value=id
  for(const el of app.querySelectorAll('[data-pin]'))el.setAttribute('aria-pressed',String(el.dataset.pin===id))
  $('pinInfo').innerHTML=mapDetails(h);$('pinCaption').textContent=id
  frame.title='Google Maps · '+id;frame.src=mapFrame(locations[id])
 }
 select.onchange=()=>show(select.value)
 for(const el of app.querySelectorAll?.('[data-pin]')||[]){
  el.onclick=()=>show(el.dataset.pin)
  el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(el.dataset.pin)}}
 }
 $('exportPins').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([pinKml(rows)],{type:'application/vnd.google-earth.kml+xml'}));a.download='COT-'+(area?'Bai-'+area:'Hai-bai')+'-'+rows.length+'-TM3-105.kml'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
}

function home(){
 let a=current(),kp=a.filter(h=>!isKT(h)),gr=a.filter(h=>h.grout.length),km=sum(kp,h=>h.depth)
 
 const ktLength=inspectionLengths(a)
 const elevations=metric==='rl'
 const chartTitle=elevations?'Cao độ miệng và đáy hố khoan':'Khối lượng theo hố khoan'
 const orderNote=area===2?'':'Bãi 1 xếp theo hướng KP1-65 → KP1-69. Khoảng cách giữa các cột không theo tỷ lệ thực địa. '
 const chartNote=elevations?'Số trên và dưới mỗi cột là cao độ miệng và đáy hố. Cao độ đáy bằng cao độ miệng trừ chiều sâu khoan, tính theo hố đứng. Nét đứt đánh dấu 52 mRL.':
  'Số liệu ngày 19/12/2026 gồm cả đoạn từ 0 m. Dấu gạch ngang chỉ hố chưa có số liệu phụt.'
 app.innerHTML='<div class="overview-pin"><div class="shell">'+title('Tổng quan khoan phụt',areas())+'<div class="cards overview-cards">'+card('drill','Tổng số hố',a.length,'hố',kp.length+' khoan phụt · '+(a.length-kp.length)+' kiểm tra')+card('ruler','Chiều dài khoan KP',fmt(km),'m',kp.length+' hố KP · <button class="link" data-info>Đối chiếu ↗</button>')+ktLength.card+card('drop','Vữa hấp thụ',fmt(sum(gr,h=>mass(h,2)),1),'lít',gr.length+' hố có dữ liệu phụt')+card('cube','Xi măng hấp thụ',fmt(sum(gr,h=>mass(h,3))/1000),'tấn','Cập nhật 19/12/2026')+'</div></div></div><div class="shell overview-body">'+
 '<section class="panel block volumes"><div class="row"><div><h2>'+chartTitle+'</h2><p class="sub">'+scope()+' · Chọn cột để xem hồ sơ</p></div><select id="metric" aria-label="Chỉ tiêu khối lượng">'+[['rl','Cao độ (mRL)'],['kg','Xi măng (tấn)'],['l','Vữa (lít)']].map(([id,t])=>'<option value="'+id+'" '+(id===metric?'selected':'')+'>'+t+'</option>').join('')+'</select></div>'+legend([['#10877f','Khoan phụt'],['#e69a47','Kiểm tra']])+barChart(a)+'<p class="note">'+orderNote+chartNote+'</p></section>'+
 mapPanel(a)+
 '<section class="panel block"><div class="row"><h2>Danh sách hố khoan <span class="thin" id="count"></span></h2><div class="bar"><label class="search">'+icon('search')+'<input id="query" type="search" aria-label="Tìm hố" placeholder="Tìm mã hố…"></label><select id="kind" aria-label="Loại hố"><option value="">Tất cả loại hố</option><option value="KP">Khoan phụt</option><option value="KT">Kiểm tra</option></select><button id="csv" class="mini">'+icon('save')+'Xuất CSV</button></div></div><div class="tabular scroll" id="list"></div></section></div>'
 overviewSize?.disconnect()
 overviewSize?.observe(document.querySelector('body > header'))
 overviewSize?.observe(app.querySelector('.overview-pin'))
 bindMap(a)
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
 $('list').innerHTML=a.length?table(['Mã hố','Khu vực','Loại hố','Sâu (m)','Miệng (mRL)','Nước ngầm (mRL)','LU lớn nhất','Vữa (lít)','Xi măng (kg)','Hồ sơ'],a.map(h=>tr([link(h),'Bãi '+h.area,tag(h),fmt(h.depth),fmt(h.z),fmt(h.gw),fmt(maxLU(h)),fmt(mass(h,2),1),fmt(mass(h,3)),pic(h)?'<span class="pill">'+corePhotos[h.id].length+' ảnh ↗</span>':'Xem →'],h.id))):'<p style="padding:24px">Không tìm thấy hố phù hợp. Hãy đổi mã hố hoặc bộ lọc.</p>'
}
function csv(){
 const rows=[['Hố','Bãi','Loại','Sâu (m)','Miệng (mRL)','Nước ngầm (mRL)','LU max','Vữa (lít)','Xi măng (kg)','X (Đông, m)','Y (Bắc, m)'],...filtered().map(h=>[h.id,h.area,isKT(h)?'Kiểm tra':'Khoan phụt',h.depth,h.z,h.gw,maxLU(h),mass(h,2),mass(h,3),locations[h.id].e,locations[h.id].n])]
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
const permeabilityNames=['Thực tế không thấm','Thấm yếu','Thấm yếu','Thấm vừa','Thấm mạnh']
const kBands=['< 1,30 × 10⁻⁵','1,30 × 10⁻⁵ đến < 3,90 × 10⁻⁵','3,90 × 10⁻⁵ đến < 1,30 × 10⁻⁴','1,30 × 10⁻⁴ đến 1,30 × 10⁻³','> 1,30 × 10⁻³']
function permeabilityLegend(type){
 const extra=[]
 if(type!=='compare')extra.push([colors[5],levels[5]])
 if(type!=='lu')extra.push([color(null),'Mất nước'])
 const groups=permeabilityNames.map((name,i)=>
  `<li><strong>${dot(colors[i])}${name}</strong><span class="perm-lu">${levels[i]} LU</span><span class="perm-k">${kBands[i]}</span></li>`
 ).join('')
 return `<div class="perm-key">
  <div class="row"><h3>Phân loại mức độ thấm <span>· K (cm/s) và LU</span></h3>${legend(extra)}</div>
  <ul>${groups}</ul>
 </div>`
}
// Assign parallel tracks to intersecting tests. Touching intervals share a track.
function testTracks(intervals){
 const tracks=[]
 const sorted=intervals.map(([a,b],i)=>({a,b,i})).sort((x,y)=>x.a-y.a||x.b-y.b)
 let ends=[],group=[]
 for(const {a,b,i} of sorted){
  if(ends.every(end=>end<=a)){ends=[];group=[]}
  let col=ends.findIndex(end=>end<=a)
  if(col<0)col=ends.length
  ends[col]=b
  tracks[i]={col,count:1}
  group.push(i)
  for(const idx of group)tracks[idx].count=ends.length
 }
 return tracks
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
   const tracks=testTracks(ar)
   ar.forEach(([a0,a1,v,kg],index)=>{
    let lu=isLu||both&&j===1,c=isG?groutColors[v<100?0:v<500?1:v<1000?2:3]:color(lu?v:v==null?null:v/1.3e-5)
    const track=tracks[index],overlap=lu&&track.count>1
    let w=both?19:Math.min(56,step*.74),left=xx-w/2+(both?(j-.5)*23:0)
    if(overlap){w/=track.count;left+=track.col*w}
    let top=y(h.z-a0),height=(a1-a0)*5.25
    let note=isG?fmt(v,1)+' lít · '+fmt(kg)+' kg':lu?fmt(v)+' LU':v===null?'Mất nước':'K = '+exp(v)+' cm/s'
    if(!isG&&v!==null&&v!==0)note+=' · '+permeabilityNames[colors.indexOf(c)]
    if(lu&&h.luSheet?.segments?.[index]?.note)note+='&#10;Cần đối chiếu thời gian ở cấp 3'
    b+=hit(h,range(a0,a1)+' m&#10;'+range(h.z-a0,h.z-a1)+' mRL&#10;'+note)+rect(left,top,w,height,c,1,'stroke="white" stroke-width=".65"')
    if(!both&&height>=13&&w>=25&&(isLu||isG)){
     let value=isG?fmt(v,0):fmt(v)
     b+=svgText(left+w/2,top+height/2+3.5,value,'middle','style="font-size:'+(overlap?9:11)+'px;font-weight:600;fill:'+(c===colors[1]||c===colors[2]?'#222':'white')+'"')
    }
    b+='</g>'
   })
  })
 }
 return svg(W,H,b,'Kết quả theo cao độ').replace('class="plot"','class="plot" style="min-width:'+Math.max(740,a.length*60+65)+'px"')
}
// Each water test keeps its measured interval. A missing K has no log position.
function waterLogChart(rows){
 const ref=3.9e-5
 const samples=rows.flatMap(h=>h.water.map(([u,v,k])=>({h,u,v,k})))
 const values=samples.map(s=>s.k).filter(k=>k>0)
 const narrow=values.every(k=>k>=2e-5&&k<=1e-3)
 const low=Math.min(narrow?1.8e-5:4e-7,...values.map(k=>k*.94))
 const high=Math.max(narrow?1.12e-3:2e-3,...values.map(k=>k*1.06))
 const x=k=>100*Math.log(k/low)/Math.log(high/low)
 const ticks=narrow?[[2e-5,'2 × 10⁻⁵'],[ref,'3,9 × 10⁻⁵'],[1e-4,'10⁻⁴'],[3e-4,'3 × 10⁻⁴'],[1e-3,'10⁻³']]:
  [[1e-6,'10⁻⁶'],[1e-5,'10⁻⁵'],[ref,'3,9 × 10⁻⁵'],[1e-4,'10⁻⁴'],[1e-3,'10⁻³']]
 const scale=labels=>ticks.map(([k,label])=>`<span class="kw-tick${k===ref?' kw-ref':''}" style="left:${x(k)}%">${labels?label:''}</span>`).join('')
 const grid=scale(false)
 const body=samples.map(({h,u,v,k})=>{
  const kt=isKT(h),ok=k>0,ratio=ok?fmt(k/ref)+'×':'—'
  const deep=range(u,v),elev=range(h.z-u,h.z-v)
  const tipText=[h.id+' · Bãi '+h.area+' · '+(kt?'Kiểm tra':'Khoan phụt'),'Độ sâu '+deep+' m','Cao độ '+elev+' mRL',ok?'K = '+exp(k)+' cm/s':'Mất nước',ok?'K / ngưỡng 3 LU = '+ratio:'Không có giá trị K','Bấm để mở hồ sơ hố'].join('&#10;')
  const mark=ok?`<span class="kw-line" style="left:${Math.min(x(k),x(ref))}%;width:${Math.abs(x(k)-x(ref))}%"></span><span class="kw-point" style="left:${x(k)}%"></span>`:''
  return `<a class="kw-grid kw-entry${kt?' kw-kt':''}" href="#ho/${h.id}" data-tip="${tipText}" style="--kw-color:${color(ok?k/1.3e-5:null)}">
   <span class="kw-id">${h.id}</span><span>${deep}</span><span>${elev}</span><span>${fmt(v-u)}</span>
   <span class="kw-track" aria-hidden="true">${grid}${mark}</span>
   <span class="kw-value">${ok?exp(k):'Mất nước'}</span><b class="${ok&&k<ref?'kw-under':''}">${ratio}</b></a>`
 }).join('')
 return `<section class="panel block kw-panel" aria-labelledby="kw-heading">
  <div class="row"><div><h2 id="kw-heading">Hệ số thấm K theo từng đoạn đổ nước</h2>
  <p class="sub">${scope()} · ${rows.length} hố · ${values.length} đoạn có K${samples.length>values.length?' · '+(samples.length-values.length)+' đoạn mất nước':''}</p></div>
  <strong class="kw-benchmark">3 LU ≈ 3,90 × 10⁻⁵ cm/s</strong></div>
  <div class="kw-key"><span>Khoan phụt</span><span>Kiểm tra</span><small>Chọn một dòng để mở hồ sơ hố</small></div>
  <div class="kw-scroll" role="region" aria-label="So sánh K trên thang logarit" tabindex="0">
   <div class="kw-inner${narrow?'':' kw-wide'}">
    <div class="kw-grid kw-heading"><span>Hố khoan</span><span>Độ sâu (m)</span><span>Cao độ (mRL)</span><span>Dài (m)</span><span>K (cm/s) · Thang logarit</span><span>K (cm/s)</span><span>K / ngưỡng</span></div>
    ${body}
    <div class="kw-grid kw-axis" aria-hidden="true"><span class="kw-track">${scale(true)}</span></div>
   </div>
  </div>
 </section>`
}

function results(){
 let a=current(),isG=result==='phut',isL=result==='lu',both=result==='tham',ar=a.flatMap(h=>h.water),lu=a.flatMap(h=>h.lu)
 let img=isG?'phut':result==='compare'?'bai-1':'tham'
 let src='assets/'+img+'.webp',stamp=isG?'19/12/2026':'29/12/2026'
 let caption=both?'Hệ số thấm K theo cao độ':isL?'Ép nước theo cao độ':isG?'Vữa hấp thụ theo đoạn':'So sánh hệ số thấm từ thí nghiệm đổ nước'
 let desc=isG?a.filter(h=>h.grout.length).length+' hố có số liệu · Tổng hợp các lần phụt cùng đoạn':isL?lu.length+' đoạn có LU · '+lu.filter(r=>r[2]<3).length+' đoạn dưới 3 LU':ar.filter(r=>r[2]!=null).length+' đoạn có K · '+ar.filter(r=>r[2]==null).length+' đoạn mất nước'+(both?' · '+lu.length+' đoạn LU quy đổi':'')
 let org=view==='original'
 const latest=a.map(h=>h.luSheet?.updated||h.luSheet?.date).filter(Boolean).sort((a,b)=>a.split('/').reverse().join('').localeCompare(b.split('/').reverse().join(''))).at(-1)
 if(!org&&(both||isL)&&latest)stamp='Cập nhật '+latest
 if(org&&img==='tham'&&holes.some(h=>h.luSheet))stamp+=' · Hình lưu trước khi bổ sung phiếu KT1-3, KT1-4, KT2-1 và KT2-2'
 const chartKey=isG?legend(['< 100 lít','100 đến < 500','500 đến < 1.000','≥ 1.000'].map((t,i)=>[groutColors[i],t])):permeabilityLegend(result)
 const luInfo=isG?'':'<p class="sub"><strong>1 LU (Lugeon)</strong> tương ứng với lưu lượng nước hấp thụ 1 lít/phút cho mỗi mét chiều dài đoạn thí nghiệm ở áp lực 1 MPa (10 bar).</p>'+
  '<p class="sub">Các khoảng LU theo quy ước của dự án, tham chiếu Phụ lục D.2 TCVN 8477. Hệ số thấm quy đổi gần đúng theo TCVN 9149:2024.</p>'
 let note=isG?'Tính cả các đoạn bắt đầu từ 0 m. Xem bản gốc để tra cấp phối và xi măng theo từng đoạn.':isL?'LU theo phiếu ép nước.':'K (cm/s) đo bằng đổ nước. '+(both?'Cột bên phải mỗi hố là K quy đổi từ ép nước theo K ≈ 1,3 × 10⁻⁵ × LU.':'Ngưỡng so sánh 3 LU tương đương 3,90 × 10⁻⁵ cm/s.')
 if(both||isL){
  const overlaps=a.filter(h=>testTracks(h.lu).some(t=>t.count>1)).map(h=>h.id)
  if(overlaps.length)note+=' Các đoạn ép nước chồng lấn tại '+overlaps.join(' và ')+' được vẽ song song. Mỗi phép thử được tính một lần.'
 }
 if((both||isL)&&a.some(h=>h.id==='KT1-4'))note+=' KT1-4, đoạn 12–17 m dùng kết quả trên phiếu, cần đối chiếu thời gian ở cấp 3.'
 let cmp=a.flatMap(h=>h.water.map(([u,v,k])=>tr([link(h),range(u,v),range(h.z-u,h.z-v),fmt(v-u),'<span class="key">'+dot(color(k==null?null:k/1.3e-5))+exp(k)+'</span>',k==null?'—':fmt(k/3.9e-5)+'×'],h.id)))
 app.innerHTML=title('Kết quả tổng hợp',org?'':areas())+
 '<div class="row block"><div class="tabs">'+[['tham','Thấm quy đổi'],['compare','TN Đổ nước'],['lu','Ép nước'],['phut','Phụt vữa']].map(([k,v])=>'<a href="#ket-qua/'+k+'" class="'+(result===k?'active':'')+'">'+v+'</a>').join('')+'</div>'+choices([['interactive','Tương tác'],['original','Hình gốc']],'view',view)+'</div>'+
 '<section class="panel block"><div class="row"><div><h2>'+(org?({phut:'Phụt vữa · 20 hố',tham:'Thí nghiệm thấm · 24 hố','bai-1':'So sánh độ thấm · 13 hố bãi 1'})[img]:caption)+'</h2><p class="sub">'+stamp+' · '+(org?'Bấm ảnh để phóng to hoặc thu nhỏ':desc)+'</p></div><a class="btn mini" href="'+src+'" download>'+icon('save')+'Tải hình '+(img==='bai-1'?'bãi 1':'gốc')+'</a></div>'+
 (org?'<div class="imgbox"><img alt="Biểu đồ gốc '+img+'" src="'+src+'" onclick="this.parentElement.classList.toggle(\'big\')"></div>':
 legend([['#65798b','Cao độ miệng hố'],['#007c86','Mực nước ngầm'],['#b5dce9','Hố kiểm tra']])+
 profileChart(a,result)+chartKey+'<p class="note">'+note+' Nét đứt tại 52 mRL. Bấm vào cột để mở hồ sơ hố.</p>'+luInfo)+'</section>'+
 (!org&&result==='compare'?waterLogChart(a)+'<section class="panel block"><h2>Đối chiếu với ngưỡng 3 LU</h2><div class="scroll tabular">'+table(['Hố','Độ sâu (m)','Cao độ (mRL)','Dài (m)','K (cm/s)','K / ngưỡng'],cmp)+'</div></section>':'')
}
// All tracks share a depth scale but retain their own interval boundaries.
function luOffset(h){
 return 'Tọa độ phiếu ép nước lệch '+fmt(h.luSheet.offset)+' m so với bản đồ. Kết quả gán theo mã '+h.id+' tại ô D6, giữ nguyên vị trí trên bản đồ.'
}
function luCaption(h){
 const s=h.luSheet
 if(!s)return 'Giá trị đo và K quy đổi gần đúng'
 const review=s.segments?.filter(part=>part.date==='31/12/2036').length
 const stamp=s.dateReview?'Cập nhật '+s.updated+' · '+review+'/'+s.segments.length+' trang ghi 31/12/2036 ở ô L6, cần xác nhận năm thí nghiệm':'Phiếu ngày '+s.date
 return stamp+' · '+s.rock+' · '+(h.lu.length===1?'Chỉ có kết quả cho đoạn '+range(h.lu[0][0],h.lu[0][1])+' m.':h.lu.length+' đoạn có số liệu, mỗi đoạn tính riêng.')
}
function luStages(h){
 const s=h.luSheet
 if(!s)return ''
 return (s.segments||[s]).map((part,j)=>{
  const [a,b,lu]=h.lu[j]
  const times=part.stages.every(stage=>stage.length>4)
  const columns=['Cấp',...(times?['Thời gian tính (phút)']:[]),'Áp kế (kg/cm²)','Áp lực hiệu dụng (kg/cm²)','Q (lít/phút)','LU']
  const rows=part.stages.map(([p,head,q,v,minutes],i)=>tr([i+1,...(times?[fmt(minutes,0)]:[]),fmt(p,1),fmt(head,3),fmt(q),fmt(v,4)]))
  return (part.note?'<p class="notice">'+range(a,b)+' m · '+part.note+'</p>':'')+
   '<details class="note"><summary style="cursor:pointer;color:var(--teal);font-weight:600">'+range(a,b)+' m · Chi tiết '+part.stages.length+' cấp áp lực'+(part.date?' · L6 ghi '+part.date:'')+'</summary><div class="scroll tabular">'+table(columns,rows)+'</div><p>Phiếu Lugeon '+h.id+' · Trang '+part.sheet+' · Trung bình tại ô E28 bằng '+fmt(lu,4)+' LU.</p></details>'
 }).join('')
}
function detail(){
 let h=byId(selected),id=h.id,idx=holes.indexOf(h)
 let sel='<div class="bar"><select id="pick" aria-label="Chọn hố khoan">'+[1,2].map(a=>'<optgroup label="Bãi '+a+'">'+holes.filter(e=>e.area===a).map(e=>'<option '+(e.id===id?'selected':'')+'>'+e.id+'</option>').join('')+'</optgroup>').join('')+'</select><button data-id="'+holes[(idx+holes.length-1)%holes.length].id+'" aria-label="Hố trước">←</button><button data-id="'+holes[(idx+1)%holes.length].id+'" aria-label="Hố sau">→</button></div>'
 let log=pic(h)?corePanel(h):''
 const flags={'KT2-1':'Đoạn 48–53 m chồng lấn với hai đoạn 44,5–49,5 m và 49,5–54,5 m. Kết quả cập nhật 0,5326 LU thay cho 0,5242 LU. Cả 5 phép thử được tính riêng.','KP1-144':'Chiều sâu 57,50 m theo đoạn cuối. Ô tổng ghi 67,50 m, cần đối chiếu.','KP1-65':'Đoạn ép nước và phụt cuối đến 33,00 m, vượt chiều sâu khoan ghi nhận 32,20 m.','KP2-66':'Đoạn phụt cuối đến 33,00 m, vượt chiều sâu khoan ghi nhận 32,80 m.','KT1-1':'Mốc 27,30 m được dùng để nối hai đoạn LU cuối trên biểu đồ. Điểm đầu đoạn cuối trong bảng ghi 27,00 m.','KP1-69':'Hai đoạn ép nước 12–17 m và 14–19 m chồng lấn.','KT1-3':'Mực nước ngầm tạm lấy sâu 6,00 m theo bảng tính. Đoạn 25–30 m chồng lấn với 22–27 m và 27–33 m. Biểu đồ hiển thị song song và tính mỗi phép thử một lần.','KT1-4':'Mực nước ngầm tạm lấy sâu 6,00 m theo bảng tính.'}
 let intro=flags[id]||''
 if(h.luSheet?.offset)intro+=' '+luOffset(h)
 if(!h.depth)intro+=' Chưa xác nhận chiều sâu kết thúc hố. Độ sâu đổ nước cuối là '+fmt(h.water.at(-1)[1])+' m.'
 function panel(t,desc,cols,rows,extra=''){return '<section class="panel block"><h2>'+t+'</h2><p class="sub">'+desc+'</p>'+(rows.length?'<div class="scroll tabular">'+table(cols,rows)+'</div>':'<p class="note">Chưa có số liệu trong hồ sơ hiện tại.</p>')+extra+'</section>'}
 let levels=(a,b)=>[range(a,b),range(h.z-a,h.z-b)]
 const xy=['Sâu (m)','Cao độ (mRL)']
 app.innerHTML=title('Hồ sơ '+id,sel)+'<div class="bar block">'+tag(h)+'<b>Bãi thử nghiệm '+h.area+'</b><a href="#tong-quan" class="link">Danh sách hố →</a>'+(pic(h)?'<a class="link" href="#anh/'+id+'">Ảnh nõn ('+corePhotos[id].length+') →</a>':'')+'<button class="link" onclick="window.print()">In hồ sơ</button></div>'+
 '<div class="cards">'+card('drill','Độ sâu',fmt(h.depth),'m','Miệng hố '+fmt(h.z)+' mRL')+card('drop','Mực nước ngầm',fmt(h.gw),'mRL',h.gw?'Sâu '+fmt(h.z-h.gw)+' m':'Chưa có số liệu')+card('results',h.luSheet&&h.lu.length===1?'Ép nước · '+range(h.lu[0][0],h.lu[0][1])+' m':'LU lớn nhất',fmt(maxLU(h)),'LU',h.lu.length?h.lu.filter(r=>r[2]<3).length+'/'+h.lu.length+' đoạn dưới 3 LU':'Chưa có số liệu ép nước')+card('cube','Vữa hấp thụ',fmt(mass(h,2),1),'lít',h.grout.length?fmt(mass(h,3))+' kg xi măng':'Chưa có số liệu phụt')+'</div>'+
 (locations[id]?.kind==='manual'?'<div class="pin-data block"><div><small>'+id+' · VN-2000</small>'+correctedXY(locations[id])+'</div><div><small>'+locations[id].source+'</small></div></div>':'')+
 profileLog(h)+(intro?'<div class="notice">'+intro+'</div>':'')+log+
 (h.drillRuns?panel('Chiều dài khoan kiểm tra','Nhật ký Sông Đà đến 29/12/2026 · Tổng '+fmt(h.depth)+' m',['Ngày khoan',...xy,'Chiều dài đoạn (m)'],h.drillRuns.map(([day,a,b])=>tr([day+'/2026',...levels(a,b),fmt(b-a)]))):'')+
 panel('Đổ nước cột nước không đổi','K đo theo đoạn · Ngưỡng đối chiếu 3,90 × 10⁻⁵ cm/s',[...xy,'Chiều dài (m)','K (cm/s)','K / ngưỡng'],h.water.map(([a,b,v])=>tr([...levels(a,b),fmt(b-a),'<span class="key">'+dot(color(v==null?null:v/1.3e-5))+exp(v)+'</span>',v==null?'—':fmt(v/3.9e-5)+'×'])))+
 panel('Ép nước',luCaption(h),[...xy,'LU','K quy đổi (cm/s)','So với 3 LU'],h.lu.map(([a,b,v])=>tr([...levels(a,b),'<span class="key">'+dot(color(v))+fmt(v,h.luSheet?4:2)+'</span>',exp(v*1.3e-5),v<3?'Dưới ngưỡng':'Từ ngưỡng trở lên'])),luStages(h))+
 panel('Phụt vữa','Từng lần phụt · Cấp phối W:C:B:A · 19/12/2026',[...xy,'Vữa (lít)','Xi măng (kg)','kg/m','Áp suất (bar)','Cấp phối'],h.grout.map(([a,b,v,w,p,m])=>tr([...levels(a,b),fmt(v,1),fmt(w),fmt(w/(b-a)),fmt(p,1),m])))+
 (h.rock.length?panel('Đới theo hồ sơ Excel','NP-Summary for Grouting 19.12.2026(1).xls · Cột I, J và L',[...xy,'Đới'],h.rock.map(([a,b,s])=>tr([...levels(a,b),s]))):'')+
 '<p class="block">Cao độ tính theo hố đứng. '+(pic(h)?'':'Chưa có ảnh nõn trong hồ sơ này.')+'</p>'
 bindProfile(h)
 $('pick').onchange=e=>location.hash='ho/'+e.target.value
}
function route(){
 let [r,k,no]=location.hash.slice(1).split('/')
 let active=r==='ho'||r==='anh'?'detail':r==='ket-qua'?'results':'home'
 for(let i of ['home','results','detail'])$(i).classList.toggle('active',i===active)
 tip.hidden=true
 if(r==='anh'&&byId(k)&&pic(byId(k))){selected=k;coreGallery(byId(k),no)}
 else if(r==='ho'){if(byId(k))selected=k;detail()}
 else if(r==='ket-qua'){result=['compare','tham','lu','phut'].includes(k)?k:'tham';results()}
 else home()
 document.title=(r==='anh'?'Ảnh nõn · '+selected:r==='ho'?selected:r==='ket-qua'?'Kết quả':'Tổng quan')+' · Khoan phụt TSF'
}
app.addEventListener('click',e=>{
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
