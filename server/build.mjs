import {mkdir,copyFile} from 'node:fs/promises'
import {files} from './static.mjs'
const root=new URL('../',import.meta.url)
await mkdir(new URL('public/',root),{recursive:true})
for(const f of files)await copyFile(new URL(f,root),new URL('public/'+f,root))
