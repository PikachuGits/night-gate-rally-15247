import {initial,gates,order,limit,finish,lanes,hazards,required,type Race} from './course.js'
export function control(s:Race, key:string, down=true){
  if(!down){
    if(key==='Space')s.brake=false
    if(key==='KeyW')s.sprint=false
    return
  }
  if(key==='KeyR')return Object.assign(s,initial(s.mode))
  if(s.phase==='ready'){
    if(key==='KeyX')s.mode=s.mode==='标准'?'极限':'标准'
    if(key==='Enter')s.phase='run'
    return
  }
  if(key==='Escape'&&(s.phase==='run'||s.phase==='pause')){
    s.brake=s.sprint=false
    s.phase=s.phase==='run'?'pause':'run'
    return
  }
  if(s.phase!=='run')return
  if(key==='KeyD')s.lane=1
  if(key==='KeyA')s.lane=0
  if(key==='Space')s.brake=true
  if(key==='KeyW')s.sprint=true
}
function lose(s:Race,why:string){
  s.reason=why
  s.phase='loss'
  s.brake=s.sprint=false
}
function stamp(s:Race,what:string){
  s.stamp=what
  s.stampFrame=s.frame
}
// 1 unit = 1/60 m. Movement and tests are integer operations even at 5 m/s.
export function tick(s:Race){
  if(s.phase!=='run') return
  ++s.frame
  s.remaining=limit-s.frame
  s.speed=s.brake?5:s.sprint&&s.boost>0?20:10
  if(s.speed===20)--s.boost
  s.units+=s.speed
  const g=gates[s.next]
  if(g&&s.units>=60*g.at){
    const actual=g.ports[s.lane]
    if(actual!==order[s.next])return lose(s,'错色')
    s.splits.push(s.frame)
    s.route=s.remaining>=25*60?0:1
    s.routes.push(s.route)
    s.next++
    stamp(s,actual+'门通过  /  '+lanes[s.route]+'道')
  }
  const h=hazards[s.checks]
  if(s.mode==='极限'&&h&&s.units>=h.at*60){
    if(h.rule==='慢'){
      if(s.speed>5)return lose(s,'超速')
    }else if(s.lane!==required(h,s.route))return lose(s,h.rule==='线'?'偏航':'撞栏')
    s.checks++
    stamp(s,h.rule==='慢'?'制动合格':'穿越  '+s.checks+' / '+hazards.length)
  }
  if(s.units>=finish*60){
    s.units=finish*60
    if(s.route!==s.lane)return lose(s,'终点错道')
    s.phase='win'
    s.score=s.remaining
    s.sprint=s.brake=false
    return
  }
  if(!s.remaining)lose(s,'超时')
}
