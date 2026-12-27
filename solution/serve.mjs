import {createServer} from 'node:http'
import {readFile,copyFile,mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {extname,join} from 'node:path'
import {once} from 'node:events'

const root=fileURLToPath(new URL('dist/',import.meta.url))
export async function start(port=0) {
  const server=createServer(async(req,res)=>{
    const name=req.url.split('?')[0].slice(1)||'index.html'
    const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.txt':'text/plain'}
    try {
      if(!/^[\w.-]+$/.test(name)||!types[extname(name)])throw Error()
      const data=await readFile(join(root,name))
      res.writeHead(200,{'Content-Type':types[extname(name)]+'; charset=utf-8','Cache-Control':'no-store'})
      res.end(data)
    } catch {res.writeHead(404);res.end()}
  })
  server.listen(port,'127.0.0.1')
  await once(server,'listening')
  return {server,url:'http://127.0.0.1:'+server.address().port+'/'}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  if(process.argv[2]==='build'){
    await mkdir(root,{recursive:true})
    for(const n of ['index.html','style.css'])await copyFile(n,join(root,n))
    await copyFile('node_modules/three/build/three.module.min.js',join(root,'three.js'))
    await copyFile('node_modules/three/LICENSE',join(root,'three-license.txt'))
  }else{
    const {url}=await start(Number(process.env.PORT??0))
    console.log('Nightgate  '+url+'  (Ctrl+C)')
  }
}
