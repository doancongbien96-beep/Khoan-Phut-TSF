// Borehole tracks use the actual interval limits of each source.
function profileData(h){
 const first=h.id==='KT1-1',photo=pic(h),journal=!photo&&!!h.drillRuns
 let core=[],offsets=[],heights=[]
 if(first){
 core=[[0, 1.3, "Màu nâu đỏ, bở rời."], [1.3, 2.4, "Nâu đỏ, nhiều cục và đoạn dạng trụ."], [2.4, 4, "Vật liệu xám nâu xen mảnh hạt thô."], [4, 5.6, "Nhiều mảnh ngắn, nền xám và nâu."], [5.6, 7, "Xen đoạn trụ màu be và vật liệu rời."], [7, 8, "Dạng trụ, có vết nứt ngang."], [8, 9.3, "Mẫu vàng nâu, có vùng rời vụn."], [9.3, 11, "Xám be, có các đoạn hình trụ dài."], [11, 11.8, "Nõn nâu chuyển sang đá hạt rõ ở cuối hiệp."], [11.8, 13.25, "Chuyển sang granit đốm, vài mặt tách xiên."], [13.25, 14.55, "Nhiều đoạn ngắn và vết ố nâu quanh 13,3–13,6 m."], [14.55, 16, "Đoạn dài, ít mặt tách rõ."], [16, 17.6, "Nõn dài, đá xám trắng có vệt mảnh."], [17.6, 19, "Vết ố cục bộ và một đoạn ngắn cuối hàng."], [19, 20.7, "Nõn dài, có vệt trắng mảnh ở cuối hàng 19–20 m."], [20.7, 22, "Cụm mảnh ngắn, ố nâu quanh 21,3 m."], [22, 23.5, "Hai đoạn dài chiếm phần lớn hiệp."], [23.5, 25.2, "Có vệt ố nâu và mặt tách gần đầu hiệp."]]
 // Full tray 23–27 supersedes the partial 23–25 view for locating the last runs.
 core[17][1]=25
 core[17][2]+=' Thẻ trên ảnh 23–27 m ghi 25,00 m. Bản tra cứu cũ ghi khoảng 25,20 m.'
 core.push(...[[25,26.45],[26.45,28],[28,29.5],[29.5,31],[31,32],[32,33]].map(([a,b])=>[a,b,'Mốc theo thẻ trên khay bổ sung.']))
 offsets=[44,227,365,32,135,255,355,17,114,233,336,21,119,230,330,24,146,255,364,33,141,261,359,26,128,247,349,29,129,244,345,26,150]
 heights=[480,456,441,436,483,468,447,456,459,489]

 }else if(h.id==='KT1-4'){
  core=[[0, 2, "Nâu đỏ đến xám, vật liệu rời xen đoạn trụ. "], [2, 3.5, "Mảnh đá đốm xen nền nâu xám. "], [3.5, 5, "Cục rời và đoạn trụ xám be xen nhau. Đọc kèm thẻ liền kề"], [5, 7, "Nõn màu be, phần cuối vỡ vụn. Đọc kèm thẻ liền kề"], [7, 8.5, "Mảnh rời ở đầu hiệp, tiếp đến nõn xám. "], [8.5, 10, "Xám be, xen mảng nâu vàng. "], [10, 11.5, "Nõn xám nâu còn dạng trụ. "], [11.5, 13, "Chuyển sang đá dạng hạt, đốm đen trắng. "], [13, 14.4, "Tách dọc, xiên và ố nâu cục bộ. Đọc kèm thẻ liền kề"], [14.4, 16, "Đá đốm xám trắng, đường sáng mảnh. "], [16, 17.5, "Nõn khá dài, vài mặt tách xiên. "], [17.5, 19, "Nhiều vết tách xiên về cuối hiệp. "], [19, 20.5, "Mảnh ngắn có vệt nâu gỉ, sau đó dài hơn. "], [20.5, 22, "Đá đốm xám trắng, phần lớn còn dạng trụ. "], [22, 23.5, "Đoạn dài xen một số mặt tách. "], [23.5, 25, "Đá hạt rõ, có đoạn màu sẫm. "], [25, 26, "Nõn dài có vết nâu mảnh. "], [26, 27, "Nhiều đoạn ngắn, có vết tách xiên. "], [27, 28, "Đoạn trụ dài ở phần cuối hiệp. "], [28, 29, "Đá xám, dải màu sẫm. "], [29, 30.3, "Một số mặt tách gần cuối hiệp. "], [30.3, 31.8, "Đá xám đốm, vài vết tách. "], [31.8, 33, "Màu sẫm, vệt sáng và mặt tách xiên. "]]
  offsets=[45, 215, 415, 598, 39, 215, 383, 581, 56, 235, 433, 616, 45, 225, 430, 623, 27, 247, 418, 586, 56, 224, 425, 592, 37, 217, 406, 591, 33, 221, 425, 605, 74]
  heights=[752,719,758,786,729,745,748,758,742]
 }
 const cards=photographedRuns[h.id]||[]
 if(!core.length&&cards.length)core=cards.map((entry,i)=>[cards[i-1]?.[0]??0,entry[0],runNote(h,entry)])
 const rows=photo?coreRows(h,offsets,heights):[]
 const pieces=(a,b)=>clipCore(rows,a,b)
 const make=(key,name,data)=>data.map(([a,b,v,...more],i)=>({key:key+i,group:key,name,a,b,v,more,i}))
 const tests=[...make('w','Đổ nước',h.water),...make('l','Ép nước',h.lu)]
 const grout=make('g','Phụt vữa',aggregates(h)).sort((a,b)=>a.a-b.a)
 const trays=photo?traysFor(h):[]
 const extent=Math.max(h.depth,trays.at(-1)?.b||0,...[...tests,...grout].map(r=>r.b))
 let runs=make('r','Hiệp',core.map(([a,b,note])=>[a,b,'',note]))
 runs.forEach((r,i)=>{
  r.card=cards[i]
  r.review=!!r.card&&(r.card[4]===1||r.card[1]===null)
  if(r.review)r.name='Khoảng'
 })
 if(photo&&!runs.length)runs=make('c','Khay',trays.map(p=>[p.a,p.b,'',p]))
 if(photo&&runs.at(-1).b<extent)runs.push({key:'missing',group:'missing',name:'Ngoài khoảng đã chia hiệp',a:runs.at(-1).b,b:extent})
 if(journal)runs=make('j','Nhật ký khoan',h.drillRuns.map(([day,a,b])=>[a,b,day+'/2026']))
 if(!photo&&!journal){
  // These are navigation intervals, never presented as recovered core runs.
  const ranges=[]
  for(let a=0;a<extent;a+=5){
   let b=Math.min(a+5,extent)
   if(extent-b<1) b=extent
   ranges.push([a,b,''])
   if(b===extent)break
  }
  runs=make('d','Khoảng tra cứu',ranges)
 }
 const sections=[...runs,...tests,...grout]
 const id=t=>String(t.i+1).padStart(2,'0')+(t.review?'*':'')
 const label=t=>t.name+(['r','c'].includes(t.group)?' '+id(t):'')
 const rl=t=>range(h.z-t.a,h.z-t.b)+' mRL'
 const value=t=>t.group==='l'?fmt(t.v)+' LU':t.group==='w'?t.v==null?'Mất nước':'K = '+exp(t.v)+' cm/s':t.group==='g'?fmt(t.v,1)+' lít':t.v||''
 const info=t=>label(t)+' · '+range(t.a,t.b)+' m&#10;'+rl(t)+'&#10;'+value(t)
 const strip=t=>coreStrip(h,pieces(t.a,t.b))
 return {rows,first,photo,journal,extent,runs,tests,grout,sections,pieces,id,label,rl,value,info,strip}
}
function profileLog(h){
 const {first,photo,journal,extent,runs,tests,grout,id,label,rl,value,info,strip}=profileData(h)
 const scale=extent>45?36:48,pos=({a,b})=>'top:'+a*scale+'px;height:'+(b-a)*scale+'px;'
 const pair=(a,b)=>'<span>'+fmt(a)+'<br>'+fmt(b)+'</span>'
 const action=(t,extra='')=>`type="button" data-kt="${t.key}" data-tip="${info(t)}" aria-label="${label(t)}, ${range(t.a,t.b)} m${value(t)?', '+value(t):''}" style="${pos(t)}${extra}"`
 const byTray=runs[0]?.group==='c'
 const headers=[[photo?byTray?'Khay':'Hiệp':'Đoạn','số'],['Sâu','m'],['Cao độ','mRL'],['Đới','hồ sơ Excel'],...(photo?[[byTray?'Ảnh nõn theo khay':'Nõn khoan theo hiệp',byTray?'Khoảng sâu theo tên ảnh':'Chọn ảnh để xem khay nõn']]:[[journal?'Nhật ký khoan':'Khoảng tra cứu','Chưa có ảnh nõn']]),['Đổ nước và ép nước','K (cm/s) · LU'],[first?'Phụt vữa · 17/12/2026':'Phụt vữa','Lít · Xi măng (kg) · Áp suất (bar)']]
 const peak=Math.max(0,...grout.map(t=>t.v))
 const tracks=testTracks(tests.map(t=>[t.a,t.b]))
 const test=(t,i)=>{
  const water=t.group==='w',k=water?t.v:t.v*1.3e-5
  const c=color(water&&k!=null?k/1.3e-5:t.v)
  const ink=c===colors[1]?'#225a21':c===colors[2]?'#745b00':c
  const {col,count}=tracks[i]
  const lane=count>1?'left:'+(100*col/count)+'%;width:'+(100/count)+'%;':''
  const small=(t.b-t.a)*scale<75
  return `<button class="k-box ${lane?'k-lane':''} ${small?'k-short':''}" ${action(t,lane)}><span style="--tone:${c}">
   <b>${water&&!small?'Đổ nước · ':''}${range(t.a,t.b)} m</b><small>${rl(t)}</small>
   <strong style="color:${ink}">${water?t.v===null?'Mất nước':'K = '+exp(k):value(t)}</strong>
   ${water?(first?'<small>Q ổn định 2,19 lít/phút</small>':''):'<b style="color:${ink}">'+(t.v<3?'Dưới 3 LU':lane?'≥ 3 LU':'Gấp '+fmt(t.v/3)+' lần ngưỡng 3 LU')+'</b><small>K ≈ '+exp(k)+'</small>'}
   </span></button>`
 }
 const injection=t=>{
  const [kg,p,mix]=t.more,compact=(t.b-t.a)*scale<165
  return `<button class="k-box k-grout ${compact?'k-compact':''}" ${action(t)}><span style="--tone:${t.v===peak?'#bd510e':'#00776a'}">
   <b>${range(t.a,t.b)} m</b><small>${rl(t)}</small><strong>${value(t)}</strong>
   <span class="gauge"><i style="width:${peak?100*t.v/peak:0}%"></i></span>
   <b>XM ${fmt(kg)} kg</b><small>${fmt(kg/(t.b-t.a))} kg/m${p.length?' · '+p.map(v=>fmt(v,1)).join(' / ')+' bar':''}</small><b>${mix.length>1?mix.length+' cấp phối':mix[0]}</b>
   </span></button>`
 }
 const row=t=>{
  const empty=t.group==='missing',base=pair(t.a,t.b)+pair(h.z-t.a,h.z-t.b)
  let detail=''
  if(empty)detail='<span>Chưa chia hiệp từ '+fmt(t.a)+' đến '+fmt(t.b)+' m<small>Chọn để xem kết quả thấm và phụt vữa</small></span>'
  else if(t.group==='c')detail='<span class="tray-thumb"><img loading="lazy" src="'+t.more[0].src+'" alt="'+h.id+' · '+label(t)+'"></span>'
  else if(photo)detail=strip(t)
  else {
   const count=arr=>arr.filter(r=>r.a<t.b&&r.b>t.a).length
   detail=`<span class="k-interval"><b>${journal?t.v:range(t.a,t.b)+' m'}</b><small>${journal?'Khoan '+fmt(t.b-t.a)+' m':count(tests)+' đoạn thử · '+count(grout)+' đoạn phụt'}</small></span>`
  }
  if((t.b-t.a)*scale<32&&t.group==='r')return `<button class="k-run k-short ${t.review?'review':''}" ${action(t)}><b>${id(t)}</b><span>${range(t.a,t.b)} m</span>${detail}</button>`
  if((t.b-t.a)*scale<30)return `<button class="k-run k-gap" ${action(t)}><span>${range(t.a,t.b)} m · Chưa chia hiệp</span></button>`
  return `<button class="k-run ${empty?'k-empty':t.review?'review':''}" ${action(t)}><b>${empty?'—':id(t)}</b>${base}${detail}</button>`
 }
 const geoColors={IA1:'#f2cca2',IA2:'#f7dea9',IB:'#f3e7bf',IIA:'#c9e6df',IIB:'#c8dfe9'}
 const levelsGW=first?[[h.gw,'Tổng hợp'],[54.25,'Ép nước'],[53.55,'Đổ nước']]:[]
 const gaps=[]
 if(!h.lu.length)gaps.push('Chưa có kết quả ép nước')
 if(!grout.length)gaps.push('Chưa có số liệu phụt vữa')
 if(!h.rock.length)gaps.push('Chưa có phân đới trong hồ sơ Excel')
 
 return `<section class="logbook block kt-live" aria-label="Biểu đồ tổng hợp ${h.id}">
 <div class="k-tool row"><div><h2>${photo?'Nõn khoan, độ thấm và phụt vữa':'Độ thấm và phụt vữa theo cao độ'}</h2><p>Chọn ${photo?byTray?'khay nõn':'hiệp khoan':'khoảng sâu'} hoặc đoạn thí nghiệm để đối chiếu theo độ sâu.</p></div>
 <form id="kLocate"><select aria-label="Tra theo"><option value="d">Độ sâu (m)</option><option value="z">Cao độ (mRL)</option></select><input type="text" inputmode="decimal" placeholder="0–${fmt(extent)} m" aria-label="Giá trị tra cứu" required><button class="btn primary">Tra cứu</button></form></div>
 ${photo?'<div class="photo-source"><a class="link" href="#anh/'+h.id+'">'+coreSummary(h)+' ↗</a><small>Mốc hiệp đọc sơ bộ từ thẻ ảnh. Vị trí trên khay là gần đúng.</small>'+(runs.some(r=>r.review)?'<span>* Khoảng cần đối chiếu nhật ký.</span>':'')+(coreWarning(h)?'<span>'+coreWarning(h)+'</span>':'')+'</div>':''}
 <div class="logscroll"><div class="k-grid ${photo?'':'k-nocore'}" style="--print-scale:${extent>45?.40:.55}">
 <div class="k-head">${headers.map(([a,b])=>'<div>'+a+'<small>'+b+'</small></div>').join('')}</div>
 <div class="k-body" style="height:${extent*scale}px">
 <div class="k-geo">${h.rock.map(([a,b,z])=>`<div style="${pos({a,b})}background:${geoColors[z.split(/[+,]/)[0]]||'#f1f5f7'}">${z.split(/, |\+/).join('<br>')}<small>${fmt(a)}<br>${fmt(b)} m</small></div>`).join('')||'<span class="k-na">—</span>'}</div>
 <div class="k-runs">${runs.map(row).join('')}</div>
 <div class="k-tests"><div class="k-gw"><b>Mực nước ngầm</b><small>${first?'Cao độ theo nguồn (mRL)':h.gw==null?'Chưa có số liệu':fmt(h.gw)+' mRL · Sâu '+fmt(h.z-h.gw)+' m'}</small>
 ${levelsGW.map(([z,s])=>`<span style="top:${(h.z-z)*scale}px">${fmt(z)} · ${s}</span>`).join('')}</div>
 ${tests.map(test).join('')}${!h.lu.length?'<div class="k-none" style="top:'+((h.water.at(-1)?.[1]||0)*scale+24)+'px">Chưa có kết quả ép nước</div>':''}
 ${!first&&h.gw!=null?'<i class="k-level" style="top:'+((h.z-h.gw)*scale)+'px"></i>':''}
 <div class="k-ref" style="top:${(h.z-52)*scale}px"><b>52 mRL · ${fmt(h.z-52)} m</b></div></div>
 <div class="k-grouts">${grout.map(injection).join('')||'<div class="k-none">Chưa có số liệu phụt vữa</div>'}</div>
 ${extent>h.depth?'<div class="k-limit" style="top:'+h.depth*scale+'px"><b>Đáy hố '+fmt(h.depth)+' m</b></div>':''}
 <div class="k-focus" hidden></div></div></div></div>
 <div class="logfoot"><div class="row"><b>Đới phong hóa và mức độ thấm</b><div class="links">${photo?'<a class="link" href="#anh/'+h.id+'">Tra cứu ảnh nõn →</a>':''}</div></div>
 <p>${gaps.length?gaps.join(' · ')+'.':''}</p>
 ${h.rock.length?'<p>Hồ sơ Excel · IA1 mãnh liệt, IA2 mạnh, IB vừa, IIA nhẹ, IIB đá tươi.</p>':''}
 <p>${photo?byTray?'Khoảng sâu theo tên ảnh, không phải ranh giới hiệp khoan.':'Vị trí trên khay là gần đúng.':journal?'Các đoạn khoan theo nhật ký Sông Đà.':'Khoảng tra cứu dùng để chọn độ sâu. Số đoạn thử và phụt tính theo phần giao với mỗi khoảng.'}</p>
 ${grout.length?'<p>Vữa và xi măng được cộng theo đoạn phụt. Chọn đoạn để xem từng lần phụt.</p>':''}
 ${legend([...['Thực tế không thấm','Thấm yếu','Thấm yếu','Thấm vừa','Thấm mạnh'].map((n,i)=>[colors[i],n+' · '+levels[i]+' LU']),...(h.lu.some(r=>r[2]===0)?[[colors[5],'0 LU ghi nhận']]:[]),...(h.water.some(r=>r[2]===null)?[['#111','Mất nước']]:[])])}</div>
 <dialog id="kDialog" aria-labelledby="kTitle"></dialog>
 </section>`
}
function bindProfile(h){
 const root=$('kLocate'),dlg=$('kDialog')
 if(!root?.querySelector)return
 const {runs,tests,grout,sections,first,photo:hasPhotos,journal,extent,pieces,label,rl,value}=profileData(h)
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
 mode.onchange=()=>{input.value='';input.placeholder=mode.value==='z'?range(h.z-extent,h.z)+' mRL':'0–'+fmt(extent)+' m';input.setCustomValidity('')}
 input.oninput=()=>input.setCustomValidity('')
 form.onsubmit=e=>{
  e.preventDefault()
  const raw=input.value.trim().replace(',','.'),num=Number(raw),z=mode.value==='z',d=+(z?h.z-num:num).toFixed(6)
  if(!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw)||!Number.isFinite(d)||d<0||d>extent){
   input.setCustomValidity(z?'Nhập cao độ từ '+fmt(h.z-extent)+' đến '+fmt(h.z)+' mRL.':'Nhập độ sâu từ 0 đến '+fmt(extent)+' m.')
   input.reportValidity();return
  }
  open(runs.find(t=>t.a<=d&&d<t.b)||runs.at(-1),d)
 }
 const photo=(t,d)=>{
  const segments=pieces(t.a,t.b)
  return [...new Set(segments.map(p=>p.tray))].map(k=>{
   const marks=segments.filter(p=>p.tray===k).map(p=>`<i style="left:${100*p.x}%;width:${100*p.w}%;top:${100*p.y}%;height:${100*p.height}%"></i>`).join('')
   const p=traysFor(h)[k],part=segments.filter(x=>x.tray===k)
   const a=part[0].start,b=part.at(-1).end,point=d!==null&&d>=a&&d<=b?d:+((a+b)/2).toFixed(4)
   return `<div class="k-photo"><button class="k-zoom" aria-pressed="false" aria-label="Phóng to khay ${k+1}"><img src="${p.src}" alt="Khay nõn ${k+1} · ${h.id}">${marks}</button></div><p class="row"><span>Khay ${k+1} · Khung vàng chỉ vị trí gần đúng. Bấm ảnh để phóng to.</span><a class="link" href="#anh/${h.id}/${k+1}/${point}">Tra cứu từng mét ↗</a></p>`
  }).join('')
 }
 function open(t,d=null){
  tip.hidden=true
  const isRow=runs.includes(t),isRun=t.group==='r',isGap=t.group==='missing',selected=d!==null
  const overlaps=r=>selected?(r.a<=d&&(d<r.b||d===extent&&r.b===d)):(r.a<t.b&&r.b>t.a)
  const group=isRow?runs:sections.filter(r=>r.group===t.group),i=group.indexOf(t)
  const go=(r,s)=>`<button ${r?'data-open="'+r.key+'"':'disabled'}>${s}</button>`
  const block=(title,records)=>{
   const entries=records.filter(r=>r!==t&&overlaps(r))
   if(!entries.length)return ''
   return '<div class="k-related"><h3>'+title+'</h3>'+entries.map(r=>`<button data-open="${r.key}"><span>${label(r)} · ${range(r.a,r.b)} m</span><b>${value(r)} ↗</b></button>`).join('')+'</div>'
  }
  let desc=isRun?t.more[0]:isGap?'Khoảng nằm ngoài các mốc hiệp đã xác định. '+coreWarning(h):value(t)
  if(t.group==='c')desc='Khoảng sâu theo tên ảnh. '+coreWarning(h)
  if(!hasPhotos&&isRow)desc=(journal?'Ngày khoan '+t.v+' · '+fmt(t.b-t.a)+' m. ':'')+'Chưa có ảnh nõn cho hố này.'
  if(t.group==='l')desc+='　·　K ≈ '+exp(t.v*1.3e-5)+' cm/s　·　'+(t.v<3?'Dưới 3 LU':'Gấp '+fmt(t.v/3)+' lần ngưỡng 3 LU')
  if(t.group==='w'&&first)desc+='　·　Q ổn định 2,19 lít/phút'
  if(t.group==='g'){
   const [kg]=t.more
   desc+='　·　Xi măng '+fmt(kg)+' kg ('+fmt(kg/(t.b-t.a))+' kg/m)'
   const detail=h.grout.filter(r=>r[0]===t.a&&r[1]===t.b)
   desc+=detail.map(([, ,l,x,p,mix],j)=>'<p style="margin-top:7px">'+(detail.length>1?'Lần '+(j+1)+' · '+fmt(l,1)+' lít · '+fmt(x)+' kg · ':'')+(p==null?'Chưa ghi áp suất':fmt(p,1)+' bar')+' · W:C:B:A = '+mix+'</p>').join('')
  }
  const rock=h.rock.filter(([a,b])=>overlaps({a,b})).map(([a,b,z])=>z+' ('+range(a,b)+' m)')
  if(rock.length)desc+='<p>Đới theo hồ sơ Excel · '+rock.join(' · ')+'</p>'
  if((selected?d:t.b)>h.depth)desc+='<p>Khoảng hiển thị vượt chiều sâu khoan '+fmt(h.depth)+' m. Cần đối chiếu hồ sơ.</p>'
  dlg.innerHTML=`<div class="k-dtop"><div><h2 id="kTitle">${h.id} · ${label(t)}</h2><p>${range(t.a,t.b)} m　/　${rl(t)}</p></div>
  <button aria-label="Đóng" data-close>×</button></div>
  <div class="k-content">
  ${selected?'<div class="k-point">Vị trí tra cứu · '+fmt(d)+' m　/　'+fmt(h.z-d)+' mRL</div>':''}
  <div class="run-intro">${isRun?runCard(h,t):''}<div class="k-descr">${desc}</div></div>
  ${isRun?photo(t,d):t.group==='c'?corePicture(h,t.more[0]):''}
  ${isRow&&!isGap&&hasPhotos?extraPhotos(h,t).map(p=>corePicture(h,p)).join(''):''}
  ${block('Thí nghiệm cùng khoảng sâu',tests)}
  ${!tests.some(overlaps)?'<p>Chưa có kết quả thí nghiệm thấm tại vị trí này.</p>':''}
  ${block('Phụt vữa cùng khoảng sâu',grout)}
  ${!grout.some(overlaps)?'<p>Chưa có số liệu phụt vữa tại vị trí này.</p>':''}
  ${!isRow?block(hasPhotos?'Nõn khoan cùng khoảng sâu':journal?'Nhật ký khoan':'Khoảng tra cứu',runs):''}
  <p class="note">Giá trị thí nghiệm và khối lượng vữa tính cho cả đoạn ghi trên từng dòng.</p></div>
  <div class="k-nav">${go(group[i-1],'← '+(isRow&&hasPhotos?(runs[0].group==='r'?'Hiệp':runs[0].name):'Đoạn')+' trước')}<span>${i+1} / ${group.length}</span>${go(group[i+1],(isRow&&hasPhotos?(runs[0].group==='r'?'Hiệp':runs[0].name):'Đoạn')+' sau →')}</div>`
  if(typeof localFiles==='function')localFiles(dlg)
  if(!dlg.open)dlg.showModal()
  dlg.querySelector('[data-close]').focus({preventScroll:true})
  dlg.querySelector('.k-nav').hidden=group.length<2
  dlg.scrollTop=0
  dlg.querySelector('.k-content').scrollTop=0
  mark(body.querySelector('[data-kt="'+t.key+'"]'))
 }
 dlg.onclick=e=>{
  if(e.target.closest('[data-close]'))return dlg.close()
  const dest=e.target.closest('[data-open]'),zoom=e.target.closest('.k-zoom')
  if(dest)return open(get(dest.dataset.open))
  if(zoom)zoomPhoto(zoom,e)

 }
 dlg.onclose=()=>mark(null)
}
