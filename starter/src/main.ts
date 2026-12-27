import {initial,lanes} from './course.js'
import {makeWorld} from './world.js'
const canvas=document.querySelector('canvas')!
const scene=makeWorld(canvas)
const demo=initial()
// Preview a stationary section 18 m before the arch. This is a model viewer.
demo.phase='run'
demo.units=82*60
let started=false,elapsed=0,last=performance.now()
function show(){
  document.getElementById('clock')!.textContent=(50-elapsed/1000).toFixed(2)+' s'
  document.getElementById('status')!.textContent=lanes[demo.lane]+'道　 /　 '+(started?'试钟中':'静止预览')
}
function key(code:string){
  document.getElementById('key')!.textContent='按键回显　·　'+code
  if(code==='Enter')started=true
  if(code==='Escape')started=!started
  if(code==='KeyR'){started=false;elapsed=0;demo.lane=0}
  if(code==='KeyA')demo.lane=0
  if(code==='KeyD')demo.lane=1
  show()
}
window.onkeydown=e=>{if(!e.repeat)key(e.code)}
canvas.onpointerdown=e=>{
  const hit=scene.pick(e.clientX,e.clientY)
  if(hit!==null)key(hit?'KeyD':'KeyA')
}
function preview(now:number){
  if(started)elapsed=Math.min(50000,elapsed+Math.max(0,now-last))
  if(elapsed===50000)started=false
  last=now
  demo.frame=Math.round(now*.06)
  show()
  scene.paint(demo)
  requestAnimationFrame(preview)
}
requestAnimationFrame(preview)
// TODO: replace preview with the 60 Hz race, inputs, gate certification and results.
