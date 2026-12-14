import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {DatabaseSync} from 'node:sqlite'
import {files} from './static.mjs'
import {Service} from './service.mjs'
const port=Number(process.env.PORT||8787)
const db=new DatabaseSync(process.env.APEX_DB||new URL('../players.sqlite',import.meta.url))
db.exec('create table if not exists records (k text primary key, v text not null)')
const get=db.prepare('select v from records where k=?'),put=db.prepare('insert or replace into records values (?,?)'),remove=db.prepare('delete from records where k=?')
const api=new Service({get:k=>JSON.parse(get.get(k)?.v??'null'),put:(k,v)=>put.run(k,JSON.stringify(v)),delete:k=>remove.run(k)})
http.createServer(async (req,res)=>{
 try{
  const host=req.headers.host
  if(!['localhost:'+port,'127.0.0.1:'+port].includes(host)){res.writeHead(403);res.end();return}
  const url=new URL(req.url,'http://'+host)
  if(url.pathname.startsWith('/api/')){
   if(req.method!=='POST'){res.writeHead(405);res.end();return}
   const parts=[];let total=0
   for await (const part of req){total+=part.length;if(total>66000){res.writeHead(413);res.end();return}parts.push(part)}
   const out=await api.fetch(new Request(url,{method:'POST',headers:req.headers,body:Buffer.concat(parts)}))
   res.writeHead(out.status,Object.fromEntries(out.headers));res.end(await out.text());return
  }
  const file=url.pathname.slice(1)||'index.html'
  if(!files.includes(file)){res.writeHead(404);res.end();return}
  const content=await readFile(new URL('../'+file,import.meta.url))
  res.writeHead(200,{'Content-Type':(file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':'text/plain')+'; charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'})
  res.end(content)
 }catch{res.writeHead(500);res.end()}
}).listen(port,'127.0.0.1',()=>console.log('Apex Velocity running at http://127.0.0.1:'+port))
