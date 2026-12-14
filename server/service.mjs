// Shared by the desktop server and Cloudflare. One serialized room coordinator.
const enc=new TextEncoder()
const hex=bytes=>Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('')
const random=n=>hex(crypto.getRandomValues(new Uint8Array(n)))
const digest=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)))
const limit=(x,a,b)=>Math.min(b,Math.max(a,Number.isFinite(x)?x:a))
const int=(x,a,b)=>Math.floor(limit(x,a,b))
const meters=[2454,2799,3309,3820,3900,4423]
const sizes=[1,1.5,2]
function check(ok,message,status=400){if(!ok)throw Object.assign(new Error(message),{status})}
function same(a,b){let n=a.length^b.length;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0}
async function verifier(proof,salt){
 const k=await crypto.subtle.importKey('raw',enc.encode(proof),'PBKDF2',false,['deriveBits'])
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:100000,hash:'SHA-256'},k,256))
}
function cleanSave(s){
 const row=a=>Array.from({length:20},(_,i)=>int(a?.[i],0,3))
 return {money:int(s?.money,0,999999999),levels:row(s?.levels),parts:Object.fromEntries(['tires','brakes','nitro'].map(k=>[k,row(s?.parts?.[k])])),
 champ:int(s?.champ,0,9),record:int(s?.record,0,10000000),lastCar:int(s?.lastCar,0,19),
 paint:Array.from({length:20},(_,i)=>/^#[a-f0-9]{6}$/i.test(s?.paint?.[i])?s.paint[i]:null),coats:row(s?.coats).map(x=>Math.min(2,x)),
 preferences:{handling:int(s?.preferences?.handling??1,0,1),difficulty:int(s?.preferences?.difficulty??1,0,2),manual:!!s?.preferences?.manual,assist:s?.preferences?.assist!==false,flatRoad:!!s?.preferences?.flatRoad,manualBoostUpdate:true},
 best:Object.fromEntries(Object.entries(s?.best||{}).filter(([k,v])=>/^[0-9-]{3,40}$/.test(k)&&v>0&&Number.isFinite(v)).slice(-1000))}
}
function picture(p){
 if(!p)return ''
 check(typeof p==='string'&&p.length<=16000&&/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/=]+$/.test(p),'Choose a smaller JPG or PNG')
 return p
}
function config(x={}){
 return {track:int(x.track,0,5),size:int(x.size,0,2),laps:int(x.laps,1,5),weather:int(x.weather,0,2),capacity:int(x.capacity??6,2,6)}
}
const headers={'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff'}
const reply=(value,status=200,more={})=>new Response(JSON.stringify(value),{status,headers:{...headers,...more}})
export class Service{
 constructor(db,clock=Date.now){
  this.db=db;this.now=clock;this.rooms=new Map();this.throttle=new Map();this.tail=Promise.resolve()
 }
 fetch(req,ip='local'){
  const task=this.tail.then(()=>this.request(req,ip)).catch(e=>reply({error:e.status?e.message:'Server error. Try again.'},e.status||500))
  this.tail=task.then(()=>{})
  return task
 }
 async identify(req){
  const raw=req.headers.get('cookie')?.match(/(?:^|; *)av_session=([a-f0-9]{64})(?:;|$)/)?.[1]
  if(!raw)return null
  const hash=await digest(raw),session=await this.db.get('s:'+hash)
  return session?.until>this.now()?{...session,hash}:null
 }
 throttleIP(id,max){
  const now=this.now()
  let bucket=this.throttle.get(id)
  if(!bucket||bucket.end<=now)this.throttle.set(id,bucket={end:now+60000,n:0})
  check(++bucket.n<=max,'Please wait a minute and retry',429)
  if(this.throttle.size>1200)for(const [k,v] of this.throttle)if(v.end<=now)this.throttle.delete(k)
 }
 async request(req,ip){
  const url=new URL(req.url),op=url.pathname.slice(5),now=this.now()
  check(req.method==='POST'&&req.headers.get('origin')===url.origin&&req.headers.get('content-type')?.startsWith('application/json'),'Same-origin requests only',403)
  const text=await req.text()
  check(text.length<=65000,'Request too large',413)
  let data;try{data=JSON.parse(text)}catch{}
  check(data&&typeof data==='object','Invalid request')
  const cookie=token=>({'set-cookie':'av_session='+token+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+(token?2592000:0)+(url.protocol==='https:'?'; Secure':'')})
  const profile=a=>({name:a.name,avatar:a.avatar,revision:a.revision,save:a.save})
  if(op==='signup'||op==='login'){
   this.throttleIP('auth:'+ip,18)
   check(typeof data.name==='string'&&/^[A-Za-z0-9_-]{3,22}$/.test(data.name),'Use 3–22 letters, digits, hyphens or underscores')
   check(typeof data.proof==='string'&&/^[a-f0-9]{64}$/.test(data.proof),'Invalid sign-in')
   const id=data.name.toLowerCase(),key='u:'+id
   let a=await this.db.get(key)
   const salt=a?.salt||random(16),hash=await verifier(data.proof,salt)
   if(op==='signup'){
    check(!a,'Driver name is taken',409)
    a={name:data.name,salt,hash,avatar:picture(data.avatar),revision:0,save:cleanSave(data.save),tokens:[]}
   }else check(a&&same(a.hash,hash),'Incorrect name or password',401)
   const raw=random(32),token=await digest(raw)
   a.tokens.push(token)
   while(a.tokens.length>5)await this.db.delete('s:'+a.tokens.shift())
   await this.db.put(key,a);await this.db.put('s:'+token,{id,until:now+2592000000})
   return reply(profile(a),200,cookie(raw))
  }
  const session=await this.identify(req)
  if(op==='session'&&!session)return reply(null)
  check(session,'Sign in again',401)
  const {id,hash}=session,key='u:'+id
  if(op==='logout'){
   await this.db.delete('s:'+hash)
   this.leave(id,hash)
   return reply({},200,cookie(''))
  }
  if(['session','avatar','save'].includes(op)){
   const a=await this.db.get(key)
   if(op!=='session'){
    check(data.revision===a.revision,'Another session has a newer save. Reload before continuing.',409)
    if(op==='save')a.save=cleanSave(data.save)
    else a.avatar=picture(data.avatar)
    a.revision++;await this.db.put(key,a)
   }
   return reply(profile(a))
  }
  this.sweep(now)
  if(op==='leave'){this.leave(id,hash);return reply({})}
  const code=String(data.code||'').trim().toUpperCase()
  let room=this.rooms.get(code)
  if(op==='create'||op==='join'){
   this.throttleIP('join:'+ip,45)
   if(op==='create'){
    let pin
    do{pin=random(4).toUpperCase()}while(this.rooms.has(pin))
    room={code:pin,owner:id,cfg:config(data.cfg),phase:'lobby',members:[],version:1,start:0}
   }
   check(room,'Room not found',404)
   check(room.phase==='lobby','This room is racing')
   check(room.members.length<room.cfg.capacity,'Room is full')
   check(!room.members.some(m=>m.id===id),'Already joined on another tab')
   const a=await this.db.get(key)
   this.leave(id)
   room.members.push({id,name:a.name,hash,avatar:a.avatar,colors:a.save.paint,coats:a.save.coats,car:int(data.car,0,19),last:now,ready:false})
   this.rooms.set(room.code,room);room.version++
  }
  check(room,'Room closed',404)
  const m=room.members.find(x=>x.id===id&&x.hash===hash)
  check(m,'You are no longer in this room',403);m.last=now
  if(['configure','start','again'].includes(op))check(id===room.owner,'Host only',403)
  if(['configure','car','ready','start'].includes(op))check(room.phase==='lobby','Race in progress')
  if(op==='configure'){
   const next=config(data.cfg);check(next.capacity>=room.members.length,'More drivers than seats')
   room.cfg=next;for(const p of room.members)p.ready=false
   room.version++
  }
  if(op==='car'){m.car=int(data.car,0,19);m.ready=false;room.version++}
  if(op==='ready'){m.ready=!!data.ready;room.version++}
  if(op==='start'){
   check(room.members.length>1&&room.members.every(x=>x.ready),'Every driver must be ready')
   room.deadline=null;room.phase='race';room.start=now+6500;room.version++
   room.distance=meters[room.cfg.track]*sizes[room.cfg.size]*room.cfg.laps
   room.members.forEach((p,i)=>{p.slot=i;p.pos=[0,[-1.2,1.2,-3.6,3.6,-6,6][i],0,0,0,0,0,0];p.end=null;p.stamp=room.start})
  }
  if(op==='again'){
   check(room.phase==='results','Wait for the finish')
   room.phase='lobby';room.start=0;room.version++
   for(const p of room.members){p.ready=false;p.end=null;p.pos=null}
  }
  if(op==='tick')this.update(room,m,data,now)
  return reply(this.snapshot(room,id,data.version,now))
 }
 update(room,m,data,now){
  m.last=now
  if(room.phase!=='race'||m.end||now<room.start||data.start!==room.start)return
  if(data.retire)m.end='DNF'
  else if(Array.isArray(data.pos)){
   const p=data.pos
   const progress=limit(p[0],0,1),maxDelta=(Math.max(0,now-m.stamp)*.21+45)/room.distance
   if(progress-m.pos[0]>maxDelta||progress*room.distance>(now-room.start)*.17+45)return
   m.pos=[progress,limit(p[1],-36,36),limit(p[2],0,170),limit(p[3],0,10),limit(p[4],-12,12),limit(p[5],-8,8),p[6]?1:0,limit(p[7],0,1)]
   m.stamp=now
   if(progress>=1)m.end=Math.max(1,now-room.start)
  }
  if(m.end){room.version++;if(m.end!=='DNF')room.deadline??=now+60000}
  this.checkEnd(room,now)
 }
 checkEnd(room,now){
  if(room.phase==='race'&&(room.members.every(p=>p.end)||now>=Math.min(room.deadline||Infinity,room.start+2700000))){
   for(const p of room.members)if(!p.end)p.end='DNF'
   room.phase='results';room.version++
  }
 }
 snapshot(room,id,version,now){
  const full=room.version!==version
  return {code:room.code,owner:room.owner,you:id,phase:room.phase,cfg:room.cfg,start:room.start,now,version:room.version,
   members:room.members.map(p=>({id:p.id,name:p.name,avatar:full?p.avatar:undefined,car:p.car,color:p.colors[p.car],coat:p.coats[p.car],ready:p.ready,slot:p.slot,pos:p.pos,end:p.end}))}
 }
 leave(id,hash){
  for(const [k,r] of this.rooms){
   const i=r.members.findIndex(p=>p.id===id&&(!hash||p.hash===hash))
   if(i<0)continue
   r.members.splice(i,1);r.version++
   if(!r.members.length){this.rooms.delete(k);continue}
   if(id===r.owner)r.owner=r.members[0].id
   this.checkEnd(r,this.now())
  }
 }
 sweep(now){
  for(const r of this.rooms.values()){
   for(const p of [...r.members])if(now-p.last>35000)this.leave(p.id,p.hash)
   this.checkEnd(r,now)
  }
 }
}
