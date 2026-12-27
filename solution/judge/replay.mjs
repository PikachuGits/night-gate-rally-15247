import {cases,expected,faultCase} from './cases.mjs'

// Browser-side test fixture controls only time and records immutable observations.
// Several ticks may be rendered together; NO logical tick can be skipped in the trace.
function fixture(){
  let now=0,id=0,queue=new Map(),last=null,seen=[]
  Object.defineProperty(performance,'now',{value:()=>now})
  window.requestAnimationFrame=cb=>{queue.set(++id,cb);return id}
  window.cancelAnimationFrame=i=>queue.delete(i)
  window.addEventListener('nightgate:frame',e=>{last=e.detail;seen.push(last)})
  window.observe=()=>last
  window.pulse=frames=>{
    seen=[]
    now+=frames*1000/60
    const pending=queue
    queue=new Map()
    pending.forEach(fn=>fn(now))
    return seen
  }
}

export async function replay({page,url,snap,verify,log},fault){
  if(fault)await page.route('**/rules.js',async route=>{
    const response=await route.fetch()
    const source=await response.text()
    const bad=source.replace('s.remaining >= 25 * 60','s.remaining > 25 * 60')
    if(source===bad)throw Error('Mutation target missing')
    await route.fulfill({response,body:bad})
    log('fault',{mutation:'>= to > at 25 s; isolated response only'})
  })
  await page.addInitScript(fixture)
  await page.goto(url)
  const read=()=>page.evaluate(()=>window.observe())
  const step=n=>page.evaluate(n=>window.pulse(n),n)
  const key=async (id,frame,k,action='press')=>{
    const before=await read()
    await page.keyboard[action](k)
    const actual=await read()
    log('input',{id,frame:before?.frame??frame,key:k,action,observed:actual?.frame,phase:actual?.phase,lane:actual?.lane})
  }
  const state=async (id,frame,obj)=>verify(id,frame,obj,await read())
  const reset={phase:'ready',lane:0,next:0,color:'蓝',ports:'蓝红',frame:0,units:0,
    speed:10,remaining:3000,score:null,route:0,splits:[],routes:[],boost:600,reason:'',brake:false,sprint:false,checks:0}
  await snap('ready')
  if(!fault){
    const id='T00'
    for(const k of ['a','d','Space','w','Escape'])await key(id,0,k)
    await state(id+' idle guards',0,reset)
    await key(id,0,'Enter')
    await key(id,0,'d')
    await key(id,0,'Space','down')
    await step(37)
    await key(id,37,'Escape')
    const frozen={phase:'pause',frame:37,lane:1,units:185,remaining:2963,brake:false}
    await state(id+' freeze',37,frozen)
    for(const k of ['a','w','x','Enter','ArrowLeft','Space'])await key(id,37,k)
    const paused=await step(240)
    verify(id+' no ticks',37,{count:0},{count:paused.length})
    await state(id+' guards',37,frozen)
    await snap('T00-pause')
    await key(id,37,'Space','up')
    await key(id,37,'Escape')
    await step(1)
    await state(id+' resume',38,{phase:'run',units:195,lane:1,frame:38,speed:10})
    await key(id,38,'Escape')
    await key(id,38,'r')
    await state(id+' paused reset',0,reset)
    await key(id,0,'Enter')
    await key(id,0,'w','down')
    await key(id,0,'x')
    await key(id,0,'ArrowRight')
    await step(12)
    await state(id+' running guards',12,{mode:'标准',lane:0,units:240,boost:588})
    await key(id,12,'r')
    await key(id,0,'w','up')
    await state(id+' running reset',0,reset)
  }
  let standard
  const examples={}
  for(const c of fault?[faultCase]:cases){
    const id=c.id
    await key(id,0,'r')
    await state(id+' reset',0,reset)
    if(((await read()).mode==='极限')!==Boolean(c.hard))await key(id,0,'x')
    await key(id,0,'Enter')
    await state(id+' start',0,expected(c,0))
    const actions=c.lanes.map(([frame,lane])=>[frame,lane?'d':'a','press'])
    if(c.w)actions.push([0,'w','down'],[c.w,'w','up'])
    for(const [a,b] of c.brakes??[])actions.push([a,'Space','down'],[b,'Space','up'])
    const stops=[...new Set([0,c.end,...c.splits,...actions.map(a=>a[0]),...(c.photos??[])])]
      .filter(f=>f<=c.end).sort((a,b)=>a-b)
    let frame=0
    for(const at of stops){
      while(frame<at){
        const n=Math.min(at-frame,60),states=await step(n)
        for(let j=0;j<n;j++){
          ++frame
          verify(id,frame,expected(c,frame),states[j],true)
        }
        if(states.length!==n)verify(id+' clock',frame,{length:n},{length:states.length})
      }
      if(at===0||c.splits.includes(at)||at===c.end||c.photos?.includes(at)){
        const observed=await read()
        if(id==='T01'&&at===2040)examples.at34=observed.remaining/60
        if(id==='T01'&&at===2520)examples.at42=observed.remaining/60
        if(id==='T05'&&at===1440)examples.at24=observed.remaining/60
        verify(id+' checkpoint',at,expected(c,at),observed)
        const ui=await page.evaluate(()=>({
          phase:document.body.dataset.phase,
          clock:document.getElementById('time').textContent,
          meter:document.getElementById('meter').textContent,
          lane:document.getElementById('lane').textContent,
          result:document.getElementById('result').textContent
        }))
        const e=expected(c,at)
        verify(id+' HUD',at,{phase:e.phase,clock:((3000-at)/60).toFixed(2),meter:String(Math.floor(e.units/60)),
          lane:'当前 · '+(e.lane?'右':'左')+'道',...(at===c.end?{result:c.reason==='错色'?'错色违规':c.reason??'夜航达成'}:{})},ui)
      }
      if(c.photos?.includes(at))await snap(id+'-'+at)
      for(const [f,k,a] of actions)if(f===at)await key(id,at,k,a)
      if(actions.some(([f])=>f===at))await state(id+' after input',at,expected(c,at,true))
    }
    const result=await read()
    if(id==='T01')standard=result
    if(id==='T14')verify(id+' same seed',frame,standard,result)
    if(id==='T01'||id==='T02'){
      for(const k of ['a','d','w','Enter','Space','Escape','x'])await key(id,frame,k)
      await step(120)
      await state(id+' final guards',frame,result)
    }
    log('finish',{id,frame,phase:result.phase,remaining:result.remaining,score:result.score,
      splits:result.splits,routes:result.routes,lane:result.lane,checks:result.checks,reason:result.reason})
  }
  if(!fault){
    await key('T19',0,'r')
    await state('T19 hard reset',0,{...reset,mode:'极限'})
    await snap('T19-reset')
    verify('T20 examples',null,{at34:16,at42:8,at24:26},examples)
  }
}
