'use strict'
;(()=>{
 const panel=$('network'),hosted=typeof location!=='undefined'&&['https:','http:'].includes(location.protocol)
 const invite=hosted?location.hash.match(/^#room=([A-F0-9]{8})$/i)?.[1]:null
 let account=null,room=null,oldSettings=null,saving=Promise.resolve(),dirty=false,saveTimer,pollTimer,socket=null,serial=0,misses=0,finished=0
 let pictures={},busy=false,clockOffset=0,lastResponse=0,leaveAt=-1
 const fieldIds=['track','lengthSelect','weather','mode','handling']
 const sched=(ms=700)=>{clearTimeout(pollTimer);if(room)pollTimer=setTimeout(poll,ms)}
 const setMsg=t=>{$('netMessage').textContent=t}
 function element(tag,text,cls){
  const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e
 }
 async function post(action,body={}){
  const res=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(10000)})
  let data
  try{data=await res.json()}catch{throw Error('Account service unavailable. Use the game server.')}
  if(!res.ok)throw Object.assign(Error(data.error||'Connection failed'),{status:res.status})
  return data
 }
 function portrait(name,url){
  if(!url)return element('div',name.slice(0,2).toUpperCase(),'portrait')
  const img=element('img');img.alt=name;img.src=url;return img
 }
 function status(text){
  $('saveStatus').textContent=text
  $('syncBadge').textContent=(account?.name||'')+'  ·  '+text
  $('syncBadge').hidden=!account||state!=='menu'||!panel.hidden
 }
 function install(profile){
  account=profile
  if(profile){
   save=structuredClone(profile.save);ensureParts()
   for(let i=0;i<lineup.length;i++){paintwork[i]=save.paint[i];coats[i]=save.coats[i]}
   $('car').selectedIndex=save.lastCar;round=Math.min(8,save.champ)
   for(const k of ['handling','difficulty'])$(k).selectedIndex=save.preferences[k]
   for(const k of ['assist','flatRoad','manual'])$(k).checked=save.preferences[k]
   if(state==='menu')chooseTab(0)
   $('myName').textContent=profile.name;$('myPicture').replaceChildren(portrait(profile.name,profile.avatar))
   status('Saved')
  }
 }
 function sync(){
  clearTimeout(saveTimer)
  if(!account)return saving
  saving=saving.then(async()=>{
   if(!dirty||!account)return
   dirty=false
   try{
    const user=await post('save',{save,revision:account.revision})
    account=user;status(dirty?'Saving…':'Saved')
   }catch(e){dirty=true;status('Save paused');setMsg(e.message)}
  })
  return saving
 }
 function queue(){
  dirty=true;status('Saving…');clearTimeout(saveTimer);saveTimer=setTimeout(sync,220)
 }
 function page(id,title){
  for(const n of ['driverAuth','localInfo','club','roomPane'])$(n).hidden=n!==id
  $('netTitle').textContent=title;panel.hidden=false;$('syncBadge').hidden=true
 }
 function openPanel(){
  setMsg('')
  if(!hosted){page('localInfo','Multiplayer');return}
  if(room){paintLobby();return}
  if(!account){page('driverAuth','Driver account');return}
  page('club','Multiplayer')
  if(invite)$('roomCode').value=invite
  if(dirty)sync()
 }
 async function act(fn){
  if(busy)return
  busy=true;setMsg('')
  try{await fn()}catch(e){setMsg(e.message)}finally{busy=false}
 }
 async function authenticate(op){
  if(!$('driverAuth').reportValidity())return
  const name=$('driverName').value.trim(),input=$('driverPass')
  const enc=new TextEncoder()
  setMsg('Securing account…')
  const raw=await crypto.subtle.importKey('raw',enc.encode(input.value),'PBKDF2',false,['deriveBits'])
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode('ApexVelocity/v1/'+name.toLowerCase()),iterations:600000,hash:'SHA-256'},raw,256)
  const proof=Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('')
  const profile=await post(op,{name,proof,save:op==='signup'?save:undefined})
  input.value='';install(profile);openPanel()
 }
 async function updatePhoto(){
  const file=$('photo').files[0];if(!file)return
  if(file.size>8000000||!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Choose a JPG, PNG or WebP under 8 MB.')
  const bitmap=await createImageBitmap(file),d=Math.min(bitmap.width,bitmap.height)
  const canvas=document.createElement('canvas');canvas.width=canvas.height=96
  canvas.getContext('2d').drawImage(bitmap,(bitmap.width-d)/2,(bitmap.height-d)/2,d,d,0,0,96,96);bitmap.close()
  await sync();if(dirty)return
  const user=await post('avatar',{revision:account.revision,avatar:canvas.toDataURL('image/jpeg',.76)})
  account=user;$('myPicture').replaceChildren(portrait(account.name,account.avatar));setMsg('Photo saved')
 }
 function myMember(){return room.members.find(p=>p.id===room.you)}
 function settings(){
  return {track:$('roomTrack').selectedIndex,size:$('roomSize').selectedIndex,weather:$('roomWeather').selectedIndex,
   laps:$('roomLaps').selectedIndex+1,capacity:$('roomSeats').selectedIndex+2}
 }
 function showTrack(cfg){
  const path=new T.CatmullRomCurve3(paths[cfg.track].map(p=>new V(...p)),true)
  const points=path.getSpacedPoints(120),bounds=new T.Box3().setFromPoints(points),center=bounds.getCenter(new V()),size=bounds.getSize(new V())
  const k=Math.min(160/size.x,95/size.z)
  $('roomPath').setAttribute('points',points.map(p=>[100+(p.x-center.x)*k,57+(p.z-center.z)*k].join(',')).join(' '))
  $('roomKm').textContent=(path.getLength()*[1,1.5,2][cfg.size]*cfg.laps/1000).toFixed(2)+' KM • '+cfg.laps+' LAP'+(cfg.laps===1?'':'S')
  $('routeLabel').textContent=routeNames[cfg.track]
 }
 function leaderboard(){
  return [...room.members].sort((a,b)=>{
   const n=p=>typeof p.end==='number'?p.end:p.end==='DNF'?Infinity:1e9-(p.pos?.[0]||0)
   return n(a)-n(b)
  })
 }
 function paintLobby(){
  const host=room.you===room.owner,end=room.phase==='results',cfg=room.cfg,member=myMember()
  page('roomPane',end?'Race results':'Room '+room.code)
  $('seatCount').textContent=room.members.length+' / '+cfg.capacity+' drivers'
  $('netClose').hidden=true
  $('driverList').replaceChildren()
  const list=end?leaderboard():room.members
  list.forEach((p,i)=>{
   const row=element('div',null,'driverRow'+(p.id===room.you?' self':'')),body=element('div')
   body.append(element('b',p.name+(p.id===room.you?' • You':'')),element('small',(room.owner===p.id?'Host  /  ':'')+lineup[p.car][0]))
   const chip=element('span',null,'chip')
   chip.style.backgroundColor=p.color||lineup[p.car][8]
   chip.title=(p.color||'Factory')+' · '+['Gloss','Satin','Metallic'][p.coat]
   body.lastElementChild.prepend(chip)
   const text=end?(typeof p.end==='number'?'P'+(i+1)+' · '+clock(p.end/1000):'DNF'):p.ready?'READY':'IN GARAGE'
   row.append(portrait(p.name,pictures[p.id]),body,element('em',text,p.ready?'set':''));$('driverList').append(row)
  })
  $('roomCar').selectedIndex=member.car;$('roomCar').disabled=end
  for(const [id,value] of Object.entries({roomTrack:cfg.track,roomSize:cfg.size,roomWeather:cfg.weather,roomLaps:cfg.laps-1,roomSeats:cfg.capacity-2})){
   $(id).selectedIndex=value;$(id).disabled=!host||end
  }
  $('readyUp').hidden=end;$('readyUp').className=member.ready?'set':''
  $('readyUp').textContent=member.ready?'✓ Ready · Undo':'Ready'
  $('launchRoom').hidden=!host;$('launchRoom').textContent=end?'Rematch':'Start race ›'
  $('launchRoom').disabled=!end&&(list.length<2||!list.every(p=>p.ready))
  $('roomHint').textContent=end?(host?'Open the lobby for another race.':'Waiting for the host.'):'Non-contact race · '+(host?'Everyone must be ready.':'The host sets the course.')
  showTrack(cfg)
 }
 function closeSocket(){if(socket){socket.onmessage=socket.onclose=null;socket.close();socket=null}}
 function leaveLocal(){
  serial++;clearTimeout(pollTimer);closeSocket()
  if(race)restoreGarage()
  room=null;pictures={};finished=0;$('netClose').hidden=false;openPanel()
 }
 async function action(op,extra={}){
  await act(async()=>{
   const ticket=++serial
   clearTimeout(pollTimer)
   try{
    if(op==='create'||op==='join'){await sync();if(dirty)throw Error('Resolve the paused save before racing.')}
    const startTime=Date.now()
    const result=await post(op,{code:room?.code,...extra})
    if(ticket!==serial)return
    if(op==='leave'){leaveLocal();return}
    receive(result,startTime,true)
   }finally{sched()}
  })
 }
 function restoreGarage(){
  race=null;keys={};$('netRace').hidden=true;$('pause').textContent='Ⅱ'
  for(const a of cars.slice(1)){a.remote=null;a.v=a.s=a.lift=a.roll=a.tilt=a.thrust=0;a.boost=false}
  for(const id of fieldIds)$(id).selectedIndex=oldSettings[id]
  $('flatRoad').checked=oldSettings.flatRoad;tab=oldSettings.tab;showMenu('menu')
 }
 function begin(){
  oldSettings={tab,flatRoad:$('flatRoad').checked}
  for(const id of fieldIds)oldSettings[id]=$(id).selectedIndex
  tab=0;$('track').selectedIndex=room.cfg.track;$('lengthSelect').selectedIndex=room.cfg.size
  $('weather').selectedIndex=room.cfg.weather;$('flatRoad').checked=false
  $('mode').selectedIndex=4;$('car').selectedIndex=myMember().car
  race={...room,waiting:false,retire:false,go:false}
  panel.hidden=true;$('netRace').hidden=false;$('pause').textContent='Exit'
  $('netNotice').textContent='';leaveAt=-1
  refresh();start()
  me.x=myMember().pos[1];me.s=0
  let i=1
  for(const m of room.members){
   if(m.id===room.you)continue
   const a=cars[i++];setCar(a,m.car,true);paintCar(m.color,a,m.car,m.coat);a.remote=m.id;a.s=0;a.x=m.pos[1];a.aim=m.pos
  }
  // Six side-by-side grid positions give everyone the same start line.
  for(const a of cars.slice(i)){a.remote=null;a.v=0}
  beforeFrame();connect()
 }
 function connect(){
  if(!race||location.protocol!=='https:'&&!location.search.includes('ws=1'))return
  const ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/api/live?code='+room.code)
  socket=ws
  ws.onmessage=e=>{if(ws===socket)receive(JSON.parse(e.data),Date.now(),false)}
  ws.onclose=()=>{if(socket===ws)socket=null}
 }
 function receive(msg,sent,force){
  if(room&&room.code===msg.code&&msg.version<room.version)return
  misses=0;lastResponse=Date.now()
  const changed=msg.version!==room?.version
  if(!race)clockOffset=msg.now-(Date.now()+sent)/2
  room=msg
  for(const p of room.members)if(p.avatar!==undefined)pictures[p.id]=p.avatar
  if(room.phase==='race'){
   if(!race)begin()
   race.members=room.members
   for(const a of cars.slice(1)){
    const p=room.members.find(p=>p.id===a.remote)
    if(!p){a.remote=null;a.v=0;continue}
    a.aim=p.pos;a.sampleAt=performance.now();a.done=p.end
   }
   if(myMember().end)race.waiting=true
   const list=leaderboard();rank=list.findIndex(p=>p.id===room.you)+1
   const signature=list.map(p=>p.id+'-'+p.end).join()
   if(signature!==race.order){
    race.order=signature
    $('netPlaces').replaceChildren(...list.map((p,i)=>element('div',(i+1)+'   '+p.name+(p.end?p.end==='DNF'?' • DNF':' ✓':''),p.id===room.you?'mine':'')))
   }
  }else{
   if(race){
    closeSocket()
    const m=myMember(),place=leaderboard().findIndex(p=>p.id===m.id)+1
    if(typeof m.end==='number'&&finished!==room.start){
     finished=room.start
     const amount=300+75*(room.members.length-place)
     save.money+=amount;persist();setMsg('P'+place+'  •  +'+amount+' CR')
     if(place===1)fanfare()
    }
    restoreGarage()
   }
   if(force||changed||panel.hidden)paintLobby()
  }
 }
 function packet(){
  if(!race)return {code:room.code,version:room.version}
  return {code:room.code,version:room.version,start:room.start,retire:race.retire,
   pos:[me.s/(L*room.cfg.laps),me.x,me.v,lift,yaw+spinAngle,roll,boost?1:0,pedal].map(n=>Math.round(n*100000)/100000)}
 }
 async function poll(){
  if(!room)return
  const ticket=serial,sent=Date.now()
  try{
   if(socket?.readyState===1&&sent-lastResponse<2200){socket.send(JSON.stringify(packet()));return}
   if(socket?.readyState===1)closeSocket()
   const msg=await post('tick',packet())
   if(ticket===serial)receive(msg,sent,false)
  }catch(e){
   if(ticket!==serial)return
   if([401,403,404].includes(e.status)||++misses>9){leaveLocal();setMsg(e.message);return}
   setMsg('Reconnecting…')
  }finally{if(ticket===serial)sched(misses?1300:race?70:800)}
 }
 function beforeFrame(){
  if(!race.go){
   time=(Date.now()+clockOffset-room.start)/1000
   if(time>=0){time=0;race.go=true}
  }
  $('netNotice').textContent=performance.now()<leaveAt?'Press Exit again to leave':Date.now()-lastResponse>3000?'Reconnecting…':race.waiting?'Waiting for other drivers…':''
 }
 function racingStep(dt){
  if(!race.waiting&&(ruined||me.s>=L*race.cfg.laps)){
   race.waiting=true;race.retire=ruined;me.v=0;boost=false;thrust=0;keys={}
  }
  for(const a of cars.slice(1)){
   if(!a.remote)continue
   const [progress,x,v,h,angle,r,on,b]=a.aim
   const age=Math.max(0,Math.min(.16,(performance.now()-a.sampleAt)/1000))||0
   const goal=progress*L*race.cfg.laps+(a.done?0:age*v)
   const k=1-Math.exp(-dt*16)
   a.s+=Math.abs(goal-a.s)>25?goal-a.s:(goal-a.s)*k
   a.x+=(x-a.x)*k;a.v=v;a.lift+=(h-a.lift)*k;a.remoteYaw=angle;a.roll=r;a.thrust=on;a.boost=!!on;a.brake=b
  }
 }
 net={get user(){return account},save:queue,beforeFrame,racingStep,
  blocksInput(e){
   if(!panel.hidden){if(e.code==='Escape'&&!room)$('netClose').click();return true}
   return false
  },
  askLeave(){
   if(performance.now()<leaveAt){post('leave').catch(()=>{});leaveLocal()}
   else leaveAt=performance.now()+2400
  }}
 $('multiplayer').onclick=$('syncBadge').onclick=openPanel
 $('netClose').onclick=()=>{if(!room){panel.hidden=true;$('syncBadge').hidden=!account}}
 $('driverAuth').onsubmit=e=>{e.preventDefault();act(()=>authenticate('login'))}
 $('register').onclick=()=>act(()=>authenticate('signup'))
 $('logout').onclick=()=>act(async()=>{await sync();if(!dirty){await post('logout');location.replace(location.pathname)}})
 $('photo').onchange=()=>act(updatePhoto)
 $('roomTrack').innerHTML=routeNames.map(t=>'<option>'+t+'</option>').join('')
 $('roomCar').innerHTML=lineup.map(t=>'<option>'+t[0]+'</option>').join('')
 $('createRoom').onclick=()=>action('create',{car:kind,cfg:{track,size:$('lengthSelect').selectedIndex,weather:$('weather').selectedIndex,capacity:6,laps:1}})
 $('joinRoom').onclick=()=>action('join',{car:kind,code:$('roomCode').value.trim()})
 $('roomCar').onchange=()=>action('car',{car:$('roomCar').selectedIndex})
 for(const key of ['Track','Size','Laps','Seats','Weather'])$('room'+key).onchange=()=>action('configure',{cfg:settings()})
 $('readyUp').onclick=()=>{wakeAudio();action('ready',{ready:!myMember().ready})}
 $('launchRoom').onclick=()=>{wakeAudio();action(room.phase==='lobby'?'start':'again')}
 $('leaveRoom').onclick=()=>action('leave')
 $('copyCode').onclick=async()=>{
  const link=location.origin+location.pathname+'#room='+room.code
  try{await navigator.clipboard.writeText(link);setMsg('Invite link copied')}catch{setMsg(link)}
 }
 if(hosted){
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)sync()})
  post('session').then(profile=>{if(profile)install(profile);if(invite)openPanel()}).catch(()=>{if(invite)openPanel()})
 }
})()
