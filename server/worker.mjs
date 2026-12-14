import {DurableObject} from 'cloudflare:workers'
import {Service} from './service.mjs'
export class Grid extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.grid=new Service(ctx.storage)}
 async fetch(req){
  const url=new URL(req.url)
  if(req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return this.grid.fetch(req,req.headers.get('cf-connecting-ip')||'local')
  if(req.headers.get('Origin')!==url.origin)return new Response(null,{status:403})
  const user=await this.grid.identify(req),room=this.grid.rooms.get(url.searchParams.get('code'))
  const member=room?.members.find(m=>m.hash===user?.hash)
  if(!member||room.phase!=='race')return new Response(null,{status:403})
  const [client,server]=Object.values(new WebSocketPair())
  server.accept()
  let last=0
  server.addEventListener('message',ev=>{
   const now=Date.now()
   if(now-last<30)return
   last=now
   try{
    if(typeof ev.data!=='string'||ev.data.length>1024||!room.members.includes(member)||user.until<now||this.grid.rooms.get(room.code)!==room)return server.close(1008,'Ended')
    const data=JSON.parse(ev.data)
    this.grid.sweep(now)
    this.grid.update(room,member,data,now)
    server.send(JSON.stringify(this.grid.snapshot(room,user.id,data.version,now)))
    if(room.phase!=='race')server.close(1000,'Finished')
   }catch{server.close(1008,'Invalid message')}
  })
  return new Response(null,{status:101,webSocket:client})
 }
}
export default {
 fetch(req,env){
  const url=new URL(req.url)
  if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(req)
  if(Number(req.headers.get('Content-Length'))>66000)return new Response(null,{status:413})
  return env.GRID.get(env.GRID.idFromName('apex-v1')).fetch(req)
 }
}
