import {initial,gates,order} from './course.js'
import {makeWorld} from './world.js'
import {control,tick} from './rules.js'
import {hud,el} from './hud.js'

const canvas=el('city') as HTMLCanvasElement
const world=makeWorld(canvas)
const s=initial()
let sound=true,ctx:AudioContext|undefined
// Short original UI transients only.
function ping(hz:number,span=.097){
  if(!sound||!ctx)return
  const at=ctx.currentTime
  const a=ctx.createOscillator(),v=ctx.createGain()
  a.type='triangle'
  a.frequency.setValueAtTime(hz,at)
  a.frequency.exponentialRampToValueAtTime(hz*.58,at+span)
  v.gain.setValueAtTime(.094,at)
  v.gain.exponentialRampToValueAtTime(.0001,at+span)
  a.connect(v).connect(ctx.destination);a.start(at);a.stop(at+span)
}
function report(){
  // Observation only. No API for writing state, ticking, warping or scoring.
  const detail=Object.freeze({...s,
    color:order[s.next]??'终',ports:gates[s.next]?.ports.join('')??'终终',
    splits:Object.freeze([...s.splits]),routes:Object.freeze([...s.routes])})
  window.dispatchEvent(new CustomEvent('nightgate:frame',{detail}))
}
let last=performance.now(),debt=0,dirty=true
function advance(now:number){
  const dt=Math.max(0,now-last)
  last=Math.max(last,now)
  if(s.phase!=='run')return
  debt+=dt*60
  while(debt>=1000-1e-6&&s.phase==='run'){
    const passed=s.next,hazards=s.checks
    debt-=1000
    tick(s)
    dirty=true
    report()
    if(String(s.phase)==='loss')ping(128,.4)
    else if(String(s.phase)==='win')ping(1460,.51)
    else if(passed!==s.next)ping(850,.24)
    else if(hazards!==s.checks)ping(640)
  }
}
function paint(){
  if(dirty){hud(s);world.paint(s);dirty=false}
}
function loop(){
  advance(performance.now());paint()
  requestAnimationFrame(loop)
}
const keys=['Enter','Escape','KeyR','KeyX','KeyA','KeyD','Space','KeyW']
function input(key:string,down=true){
  advance(performance.now())
  const old=s.phase,side=s.lane
  control(s,key,down)
  if(key==='KeyR'&&down)debt=0
  if(old!==s.phase){ping(521);document.querySelectorAll('kbd').forEach(x=>x.classList.remove('on'))}
  if(side!==s.lane)ping(325)
  document.querySelectorAll('kbd[data-key="'+key+'"]').forEach(x=>x.classList.toggle('on',down))
  dirty=true;report();paint()
}
function unlock(){
  if(!ctx&&sound&&window.AudioContext)ctx=new AudioContext()
  if(ctx?.state==='suspended')void ctx.resume()
}
for(const type of ['keydown','keyup'] as const)window.addEventListener(type,e=>{
  if(!e.isTrusted||e.metaKey||e.ctrlKey||e.altKey||!keys.includes(e.code))return
  e.preventDefault()
  if(e.repeat)return
  if(type==='keydown')unlock()
  input(e.code,type==='keydown')
})
function bind(){
  document.querySelectorAll<HTMLElement>('[data-key],.tabs button,#sound').forEach(btn=>{
    btn.onpointerdown=e=>{
      if(!e.isTrusted||e.button!==0)return
      e.preventDefault()
      unlock()
      if(btn.id==='sound'){
        sound=!sound;btn.classList.toggle('off',!sound);ping(600);return
      }
      if(btn.id==='expert'||btn.id==='normal'){
        if((btn.id==='expert')!==(s.mode==='极限'))input('KeyX')
        return
      }
      const key=btn.dataset.key!
      btn.setPointerCapture(e.pointerId)
      input(key)
      const release=()=>{btn.onlostpointercapture=null;input(key,false)}
      btn.onlostpointercapture=release
    }
  })
}
bind()
canvas.onpointerdown=e=>{
  if(!e.isTrusted||e.button!==0||s.phase!=='run')return
  const hit=world.pick(e.clientX,e.clientY)
  if(hit===null)return
  const key=hit?'KeyD':'KeyA'
  input(key);input(key,false)
}
window.onresize=()=>{dirty=true}
window.addEventListener('blur',()=>{if(s.phase==='run')input('Escape')})
loop()
