import {chromium} from 'playwright'
import {mkdirSync,writeFileSync,mkdtempSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {start} from '../serve.mjs'
import {live} from './live.mjs'
import {isDeepStrictEqual} from 'node:util'
import {join} from 'node:path'

const mode=process.argv[2]??'test'
mkdirSync('reports',{recursive:true})
const out=mkdtempSync('reports/'+mode+'-'+new Date().toISOString().replace(/[:.]/g,'-')+'-')
const events=[],trace=[],errors=[]
let assertions=0,shots=0
console.log('Report',out)
function log(type,data){
  events.push({type,...data})
  if(type!=='assert'&&type!=='input')console.log(type,JSON.stringify(data))
}
function verify(label,frame,expected,observed,perFrame=false){
  ++assertions
  const actual=Object.fromEntries(Object.keys(expected).map(k=>[k,observed?.[k]]))
  const ok=isDeepStrictEqual(actual,expected)
  const record={label,frame,expected,actual,ok}
  if(perFrame)trace.push(JSON.stringify(record))
  else log('assert',record)
  if(!ok){
    log('FIRST_DIFFERENCE',record)
    throw Error('First difference '+label+' frame='+frame)
  }
}
const {server,url}=await start()
let browser,page
try{
  browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
  page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
  log('environment',{node:process.version,chromium:browser.version(),mode,seed:15247})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const snap=async name=>{await page.screenshot({path:join(out,name+'.png')});shots++}
  const kit={page,url,snap,verify,log}
  if(mode==='live')await live(kit)
  else await (await import('./replay.mjs')).replay(kit,mode==='fault')
  verify('browser errors',null,{errors:[]},{errors})
  log('PASS',{assertions,...(trace.length?{frames:trace.length}:{}),shots})
}catch(e){
  process.exitCode=1
  if(page&&!page.isClosed())await page.screenshot({path:join(out,'failure.png'),timeout:5000}).catch(()=>{})
  log('FAIL',{message:e.message.split('\n')[0],errors,assertions,frames:trace.length})
}finally{
  writeFileSync(join(out,'events.json'),JSON.stringify(events,null,2)+'\n')
  if(trace.length)writeFileSync(join(out,'frames.ndjson.gz'),gzipSync(trace.join('\n')+'\n'))
  await browser?.close()
  server.close()
}
