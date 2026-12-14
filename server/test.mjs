import {Service} from './service.mjs'
import assert from 'node:assert/strict'
const storage=new Map()
const db={get:k=>structuredClone(storage.get(k)),put:(k,v)=>storage.set(k,structuredClone(v)),delete:k=>storage.delete(k)}
let now=100000
const service=new Service(db,()=>now)
const client=()=>{
 let cookie=''
 return async (op,data={},status=200)=>{
  const origin='https://game.test'
  const r=await service.fetch(new Request(origin+'/api/'+op,{method:'POST',headers:{cookie,origin,'content-type':'application/json'},body:JSON.stringify(data)}))
  if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0]
  let msg=await r.json();assert.equal(r.status,status,msg?.error);return msg
 }
}
const a=client(),b=client(),c=client()
const user={name:'DriverOne',proof:'e'.repeat(64),save:{paint:["#c22995"],coats:[2],money:1200,levels:[2],parts:{tires:[1]},champ:3}}
await a('signup',user);await b('signup',{name:'DriverTwo',proof:'f'.repeat(64)})
await c('signup',user,409)
await c('login',{...user,proof:'d'.repeat(64)},401)
const signed=await c('login',user);assert.equal(signed.save.parts.tires[0],1)
await a('save',{revision:0,save:{...signed.save,money:1850}})
await c('save',{revision:0,save:{}},409)
assert.equal((await c('session')).save.money,1850)
await c('logout');await c('create',{},401)
await a('avatar',{revision:1,avatar:'data:image/jpeg;base64,/9j/AA=='})
let room=await a('create',{cfg:{capacity:2,track:1,size:2,laps:2}})
const code=room.code
room=await b('join',{code,car:8})
assert.equal(room.members[0].color,"#c22995");assert.equal(room.members[0].coat,2);assert(!room.members[0].colors);assert(room.members[0].avatar);assert.equal(room.members[1].car,8)
await b('configure',{code,cfg:{}},403);await b('start',{code},403)
await a('start',{code},400)
for(const f of [a,b])await f('ready',{code,ready:true})
const {start}=await a('start',{code})
now=start+5
assert.equal((await a('tick',{code,start,pos:[1]})).members[0].end,null)
for(let step=1;step<=12;step++){
 now+=11000
 await a('tick',{code,start,pos:[step/12,1,88]})
 now+=200
 room=await b('tick',{code,start,pos:[step/12,3,88]})
}
assert.equal(room.phase,'results');assert(room.members[0].end<room.members[1].end)
await a('again',{code})
await a('leave',{code})
assert.equal((await b('tick',{code})).owner,'drivertwo')
console.log('Accounts, conflicting saves, permissions, profile, ordered finish, host transfer OK')
