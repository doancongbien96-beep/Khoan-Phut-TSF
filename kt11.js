// KT1-1. Core boundaries and tray offsets follow the existing field photo viewer.
function kt11Data(h){
 const core=[[0, 1.3, "CW?", "Màu nâu đỏ, bở rời. Có thể có lớp phủ."], [1.3, 2.4, "CW–HW", "Nâu đỏ, nhiều cục và đoạn dạng trụ."], [2.4, 4, "CW–HW", "Vật liệu xám nâu xen mảnh hạt thô."], [4, 5.6, "CW–HW", "Nhiều mảnh ngắn, nền xám và nâu."], [5.6, 7, "CW–HW", "Xen đoạn trụ màu be và vật liệu rời."], [7, 8, "CW–HW", "Dạng trụ, có vết nứt ngang."], [8, 9.3, "CW–HW", "Mẫu vàng nâu, có vùng rời vụn."], [9.3, 11, "CW–HW", "Xám be, có các đoạn hình trụ dài."], [11, 11.8, "CW–HW", "Nõn nâu chuyển sang đá hạt rõ ở cuối hiệp."], [11.8, 13.25, "SW", "Chuyển sang granit đốm, vài mặt tách xiên."], [13.25, 14.55, "MW–SW", "Nhiều đoạn ngắn và vết ố nâu quanh 13,3–13,6 m."], [14.55, 16, "SW–UW", "Đoạn dài, ít mặt tách rõ."], [16, 17.6, "SW–UW", "Nõn dài, đá xám trắng có vệt mảnh."], [17.6, 19, "SW", "Vết ố cục bộ và một đoạn ngắn cuối hàng."], [19, 20.7, "SW–UW", "Nõn dài, có vệt trắng mảnh ở cuối hàng 19–20 m."], [20.7, 22, "MW–SW", "Cụm mảnh ngắn, ố nâu quanh 21,3 m."], [22, 23.5, "SW–UW", "Hai đoạn dài chiếm phần lớn hiệp."], [23.5, 25.2, "SW", "Có vệt ố nâu và mặt tách gần đầu hiệp."]]
 const offsets=[44,227,365,32,135,255,355,17,114,233,336,21,119,230,330,24,146,255,364,33,141,261,359,26,128,240]
 const heights=[480,456,441,436,483,468,447]
 const pieces=(a,b)=>{
  let out=[]
  for(let i=Math.floor(a);i<b&&i<offsets.length;i++){
   const tray=Math.floor((i+1)/4),start=Math.max(i,a),end=Math.min(i+1,b,25.2),factor=i===25?1.13168724:1
   out.push({tray,start,end,x:(start-i)*factor,w:(end-start)*factor,y:offsets[i]/heights[tray],height:74/heights[tray]})
  }
  return out
 }
 const make=(key,name,data)=>data.map(([a,b,v,...more],i)=>({key:key+i,group:key,name,a,b,v,more,i}))
 const runs=make('r','Hiệp',core),tests=[...make('w','Đổ nước',h.water),...make('l','Ép nước',h.lu)],grout=make('g','Phụt vữa',h.grout)
 const missing={key:'missing',group:'missing',name:'Chưa có ảnh nõn',a:core.at(-1)[1],b:h.depth}
 const sections=[...runs,missing,...tests,...grout]
 const id=t=>String(t.i+1).padStart(2,'0')
 const label=t=>t.name+(t.group==='r'?' '+id(t):'')
 const rl=t=>range(h.z-t.a,h.z-t.b)+' mRL'
 const value=t=>t.group==='l'?fmt(t.v)+' LU':t.group==='w'?'K = '+exp(t.v)+' cm/s':t.group==='g'?fmt(t.v,1)+' lít':t.v||''
 const info=t=>label(t)+' · '+range(t.a,t.b)+' m&#10;'+rl(t)+'&#10;'+value(t)
 const strip=t=>'<span class="k-strips">'+pieces(t.a,t.b).map(p=>`<span style="flex:${p.end-p.start}"><img alt="" src="assets/kt1-1-${p.tray+1}.webp" style="left:${-100*p.x/p.w}%;width:${100/p.w}%;top:${-100*p.y/p.height}%;height:${100/p.height}%"></span>`).join('')+'</span>'
 return {runs,tests,grout,sections,missing,pieces,id,label,rl,value,info,strip}
}
function kt11Log(h){
 const {runs,tests,grout,missing,id,label,rl,value,info,strip}=kt11Data(h)
 const scale=48,pos=({a,b})=>'top:'+a*scale+'px;height:'+(b-a)*scale+'px;'
 const pair=(a,b)=>'<span>'+fmt(a)+'<br>'+fmt(b)+'</span>'
 const action=t=>`type="button" data-kt="${t.key}" data-tip="${info(t)}" aria-label="${label(t)}, ${range(t.a,t.b)} m, ${value(t)}" style="${pos(t)}"`
 const headers=[['Hiệp','số'],['Sâu','m'],['Cao độ','mRL'],['Đới','hồ sơ'],['Đới','từ ảnh'],['Nõn khoan theo hiệp','Chọn ảnh để xem khay nõn'],['Đổ nước và ép nước','K (cm/s) · LU'],['Phụt vữa · 17/12/2026','Lít · Xi măng (kg) · Áp suất (bar)']]
 const peak=Math.max(...grout.map(t=>t.v))
 const test=t=>{
  let water=t.group==='w',c=water?'#037582':color(t.v),k=water?t.v:t.v*1.3e-5
  return `<button class="k-box" ${action(t)}><span style="--tone:${c}">
   <b>${water?'Đổ nước · ':''}${range(t.a,t.b)} m</b><small>${rl(t)}</small>
   <strong>${water?'K = '+exp(k):value(t)}</strong>
   ${water?'<small>Q ổn định 2,19 lít/phút</small>':'<b style="color:var(--tone)">'+(t.v<3?'Dưới 3 LU':'Gấp '+fmt(t.v/3)+' lần ngưỡng 3 LU')+'</b><small>K ≈ '+exp(k)+'</small>'}
   </span></button>`
 }
 const injection=t=>{
  const [kg,p,mix]=t.more
  return `<button class="k-box k-grout" ${action(t)}><span style="--tone:${t.v===peak?'#bd510e':'#00776a'}">
   <b>${range(t.a,t.b)} m</b><small>${rl(t)}</small><strong>${value(t)}</strong>
   <span class="gauge"><i style="width:${100*t.v/peak}%"></i></span>
   <b>XM ${fmt(kg)} kg</b><small>${fmt(kg/(t.b-t.a))} kg/m${p==null?'':' · '+fmt(p,1)+' bar'}</small><b>${mix}</b>
   </span></button>`
 }
 return `<section class="logbook block kt-live" aria-label="Biểu đồ tổng hợp KT1-1">
 <div class="k-tool row"><div><h2>Nõn khoan, độ thấm và phụt vữa</h2><p>Chọn hiệp khoan hoặc đoạn thí nghiệm để đối chiếu theo độ sâu.</p></div>
 <form id="kLocate"><select aria-label="Tra theo"><option value="d">Độ sâu (m)</option><option value="z">Cao độ (mRL)</option></select><input type="text" inputmode="decimal" placeholder="0–33 m" aria-label="Giá trị tra cứu" required><button class="btn primary">Tra cứu</button></form></div>
 <div class="logscroll"><div class="k-grid">
 <div class="k-head">${headers.map(([a,b])=>'<div>'+a+'<small>'+b+'</small></div>').join('')}</div>
 <div class="k-body" style="height:${h.depth*scale}px">
 <div class="k-geo">${h.rock.map(([a,b,z],i)=>`<div style="${pos({a,b})}background:${i?'#cee5e7':'#f3d2ae'}">${z.split(', ').join('<br>')}</div>`).join('')}</div>
 <div class="k-runs">${runs.map(t=>`<button class="k-run" ${action(t)}><b>${id(t)}</b>${pair(t.a,t.b)}${pair(h.z-t.a,h.z-t.b)}<b class="k-zone" style="background:${({'CW?':'#eab284','CW–HW':'#f6d8a9','SW':'#bfe0d8','MW–SW':'#f3e2b3','SW–UW':'#c9e0ed'})[t.v]}">${t.v}</b>${strip(t)}</button>`).join('')}
 <button class="k-run k-empty" ${action(missing)}><b>—</b>${pair(missing.a,missing.b)}${pair(h.z-missing.a,h.z-missing.b)}<span>Chưa có ảnh nõn từ 25,20 đến 33,00 m<small>Chọn để xem kết quả thấm và phụt vữa</small></span></button></div>
 <div class="k-tests"><div class="k-gw"><b>Mực nước ngầm</b><small>Cao độ theo nguồn (mRL)</small>
 ${[[h.gw,'Tổng hợp'],[54.25,'Ép nước'],[53.55,'Đổ nước']].map(([z,s])=>`<span style="top:${(h.z-z)*scale}px">${fmt(z)} · ${s}</span>`).join('')}</div>
 ${tests.map(test).join('')}<div class="k-ref" style="top:${(h.z-52)*scale}px"><b>52 mRL · ${fmt(h.z-52)} m</b></div></div>
 <div class="k-grouts">${grout.map(injection).join('')}</div>
 <div class="k-focus" hidden></div></div></div></div>
 <div class="logfoot"><div class="row"><b>Đới phong hóa</b><div class="links"><a href="kt1-1.html" class="link">Tra cứu ảnh nõn →</a><a class="link" href="assets/kt11.webp" download="KT1-1.webp">Tải biểu đồ gốc ↓</a></div></div>
 <p>Hồ sơ · IA1 mãnh liệt, IA2 mạnh, IB vừa, IIA nhẹ, IIB đá tươi.</p>
 <p>Ước tính từ ảnh · CW hoàn toàn, HW mạnh, MW vừa, SW nhẹ, UW đá tươi. Vị trí trên khay là gần đúng.</p>
 ${legend(['Thực tế không thấm','Thấm yếu','Thấm yếu','Thấm vừa','Thấm mạnh'].map((n,i)=>[colors[i],n+' · '+levels[i]+' LU']))}</div>
 <dialog id="kDialog" aria-labelledby="kTitle"></dialog>
 <img class="k-print" src="assets/kt11.webp" alt="Bản in hồ sơ KT1-1"></section>`
}
function bindKT11(h){
 const root=$('kLocate'),dlg=$('kDialog')
 if(!root?.querySelector)return
 const {runs,tests,grout,sections,missing,pieces,label,rl,value}=kt11Data(h)
 const form=root,input=form.querySelector('input'),mode=form.querySelector('select')
 const panel=form.closest('.kt-live'),body=panel.querySelector('.k-body'),focus=body.querySelector('.k-focus')
 const get=key=>sections.find(t=>t.key===key)
 const mark=el=>{
  if(!el){focus.hidden=true;return}
  focus.hidden=false;focus.style.top=el.style.top;focus.style.height=el.style.height
 }
 for(const el of body.querySelectorAll('button[data-kt]')){
  el.onpointerenter=el.onfocus=()=>mark(el)
  el.onpointerleave=el.onblur=()=>mark(null)
  el.onclick=()=>open(get(el.dataset.kt))
 }
 mode.onchange=()=>{input.value='';input.placeholder=mode.value==='z'?'26,55–59,55':'0–33 m';input.setCustomValidity('')}
 input.oninput=()=>input.setCustomValidity('')
 form.onsubmit=e=>{
  e.preventDefault()
  const raw=input.value.trim().replace(',','.'),num=Number(raw),z=mode.value==='z',d=+(z?h.z-num:num).toFixed(6)
  if(!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw)||!Number.isFinite(d)||d<0||d>h.depth){
   input.setCustomValidity(z?'Nhập cao độ từ 26,55 đến 59,55 mRL.':'Nhập độ sâu từ 0 đến 33 m.')
   input.reportValidity();return
  }
  open(runs.find(t=>t.a<=d&&d<t.b)||missing,d)
 }
 const photo=t=>{
  const segments=pieces(t.a,t.b)
  return [...new Set(segments.map(p=>p.tray))].map(k=>{
   const marks=segments.filter(p=>p.tray===k).map(p=>`<i style="left:${100*p.x}%;width:${100*p.w}%;top:${100*p.y}%;height:${100*p.height}%"></i>`).join('')
   return `<div class="k-photo"><button class="k-zoom" aria-pressed="false" aria-label="Phóng to khay ${k+1}"><img src="assets/kt1-1-${k+1}.webp" alt="Khay nõn ${k+1} · KT1-1">${marks}</button></div><p>Khay ${k+1} · Khung vàng đánh dấu gần đúng phần nõn của hiệp. Chọn ảnh để phóng to hoặc thu nhỏ.</p>`
  }).join('')
 }
 function open(t,d=null){
  tip.hidden=true
  const isRun=t.group==='r',isGap=t===missing,selected=d!==null
  const overlaps=r=>selected?(r.a<=d&&(d<r.b||d===h.depth&&r.b===d)):(r.a<t.b&&r.b>t.a)
  const group=sections.filter(r=>r.group===t.group),i=group.indexOf(t)
  const go=(r,s)=>`<button ${r?'data-open="'+r.key+'"':'disabled'}>${s}</button>`
  const block=(title,records)=>{
   const entries=records.filter(r=>r!==t&&overlaps(r))
   if(!entries.length)return ''
   return '<div class="k-related"><h3>'+title+'</h3>'+entries.map(r=>`<button data-open="${r.key}"><span>${label(r)} · ${range(r.a,r.b)} m</span><b>${value(r)} ↗</b></button>`).join('')+'</div>'
  }
  let desc=isRun?'Đới từ ảnh · '+t.v+'　'+t.more[0]:isGap?'Chưa có ảnh nõn cho khoảng này.':value(t)
  if(t.group==='l')desc+='　·　K ≈ '+exp(t.v*1.3e-5)+' cm/s　·　'+(t.v<3?'Dưới 3 LU':'Gấp '+fmt(t.v/3)+' lần ngưỡng 3 LU')
  if(t.group==='w')desc+='　·　Q ổn định 2,19 lít/phút'
  if(t.group==='g'){
   const [kg,p,mix]=t.more
   desc+='　·　Xi măng '+fmt(kg)+' kg ('+fmt(kg/(t.b-t.a))+' kg/m)　·　'+(p==null?'Chưa ghi áp suất':fmt(p,1)+' bar')+'　·　W:C:B:A = '+mix
  }
  dlg.innerHTML=`<div class="k-dtop"><div><h2 id="kTitle">KT1-1 · ${label(t)}</h2><p>${range(t.a,t.b)} m　/　${rl(t)}</p></div>
  <button aria-label="Đóng" data-close>×</button></div>
  <div class="k-content">
  ${selected?'<div class="k-point">Vị trí tra cứu · '+fmt(d)+' m　/　'+fmt(h.z-d)+' mRL</div>':''}
  <div class="k-descr">${desc}</div>
  ${isRun?photo(t):''}
  ${block('Thí nghiệm cùng khoảng sâu',tests)}
  ${!tests.some(overlaps)?'<p>Chưa có kết quả thí nghiệm thấm tại vị trí này.</p>':''}
  ${block('Phụt vữa cùng khoảng sâu',grout)}
  ${!isRun?block('Nõn khoan cùng khoảng sâu',[...runs,missing]):''}
  <p class="note">Giá trị thí nghiệm và khối lượng vữa tính cho cả đoạn ghi trên từng dòng.</p></div>
  <div class="k-nav">${go(group[i-1],'← '+(isRun?'Hiệp':'Đoạn')+' trước')}<span>${i+1} / ${group.length}</span>${go(group[i+1],(isRun?'Hiệp':'Đoạn')+' sau →')}</div>`
  if(typeof localFiles==='function')localFiles(dlg)
  if(!dlg.open)dlg.showModal()
  dlg.querySelector('[data-close]').focus({preventScroll:true})
  dlg.querySelector('.k-nav').hidden=group.length<2
  dlg.scrollTop=0
  mark(body.querySelector('[data-kt="'+t.key+'"]'))
 }
 dlg.onclick=e=>{
  if(e.target.closest('[data-close]'))return dlg.close()
  const dest=e.target.closest('[data-open]'),zoom=e.target.closest('.k-zoom')
  if(dest)return open(get(dest.dataset.open))
  if(zoom){
   const large=zoom.classList.toggle('is-big')
   zoom.setAttribute('aria-pressed',large)
   zoom.setAttribute('aria-label',zoom.getAttribute('aria-label').replace(large?'Phóng to':'Thu nhỏ',large?'Thu nhỏ':'Phóng to'))
   const m=zoom.querySelector('i'),wrap=zoom.parentElement
   wrap.scrollLeft=large?m.offsetLeft+(m.offsetWidth-wrap.clientWidth)/2:0
   wrap.scrollTop=large?m.offsetTop+(m.offsetHeight-wrap.clientHeight)/2:0
  }
 }
 dlg.onclose=()=>mark(null)
}
