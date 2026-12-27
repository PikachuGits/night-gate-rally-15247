import {order,gates,ink,lanes,hazards,required,type Race} from './course.js'
export const el=(id:string)=>document.getElementById(id)!
const put=(id:string,html:string)=>{
  const node=el(id)
  if(node.innerHTML!==html)node.innerHTML=html
}
const format=(f:number)=>(f/60).toFixed(2)
const standard=el('plan').innerHTML
export function hud(s:Race){
  const {next,route,frame,phase}=s
  const hard=s.mode==='极限'
  const meters=s.units/60
  const delta=(m:number)=>Math.max(0,Math.ceil(m-meters))
  const name=lanes[route]+'道'
  document.body.dataset.phase=phase
  document.body.classList.toggle('fast',s.speed===20&&phase==='run')
  el('expert').classList.toggle('selected',hard)
  el('normal').classList.toggle('selected',!hard)
  put('plan',hard?'依次过 <b class="blue">蓝</b> › <b class="gold">黄</b> › <b class="red">红</b> 门，另有 20 处路检，遇限速按住空格。<br>过门余 ≥ 25 秒选左，否则右。按路标避障并按末门指示冲线。':standard)
  const parts=format(s.remaining).split('.')
  put('time',parts[0]+'<small>.'+parts[1]+'</small>')
  el('time').classList.toggle('red',s.remaining<600)
  put('seq',order.map((g,i)=>{
    const active=i===next
    return '<span class="'+(active?'lit':i<next?'done':'')+'" style="'+(active?'background:'+ink[g]+';border-color:'+ink[g]:'color:'+ink[g])+'">'+(i<next?'✓ ':'0'+(i+1)+' ')+g+'</span>'
  }).join(''))
  const goal=gates[next]
  let guide=goal?'穿'+order[next]+'门　'+delta(goal.at)+' m':'终点 · '+name+'　'+delta(420)+' m'
  const check=hard?hazards[s.checks]:null
  if(check&&check.at<(goal?.at??420)){
    guide=(check.rule==='慢'?'按住空格 · 限 5 m/s':(check.rule==='线'?'路线核验':'避障')+' · 走'+lanes[required(check,route)]+'道')+'　'+delta(check.at)+' m'
  }
  put('guide',guide)
  put('call',check&&check.rule==='慢'&&delta(check.at)<=12?'保持制动至线后':!check&&next===3&&s.lane!==route?'按 '+(route?'D →':'A ←')+' 切入'+name:'')
  const age=frame-s.stampFrame
  put('toast',age<56?s.stamp:'')
  el('toast').style.opacity=String(Math.min(1,Math.max(0,(56-age)/19)))
  el('flash').style.opacity=String(Math.max(0,.45-age*.033))
  put('route',next?'过门余 '+format(3000-s.splits[next-1])+' s　▸ '+name:(hard?'极限赛　/　20 路检':'标准赛　/　≥ 25 秒选左'))
  put('lane','当前 · '+lanes[s.lane]+'道')
  put('speed',String(s.speed))
  put('reserve',s.speed===5?'制动中':'加速余量 '+(s.boost/60).toFixed(1)+' s')
  el('fuel').style.setProperty('--left',s.boost/6+'%')
  el('fill').style.width=meters/4.2+'%'
  put('meter',String(Math.floor(meters)))
  if(phase==='run'||phase==='ready')return
  const paused=phase==='pause',won=phase==='win'
  put('kind',s.mode+'赛　/　'+(paused?'PAUSED':won?'FINISH':'DNF　无成绩'))
  put('result',paused?'比赛暂停':won?'夜航达成':s.reason==='错色'?'错色违规':s.reason)
  put('stats',format(frame)+' s　·　'+Math.floor(meters)+' m　·　剩余 '+format(s.remaining)+' s')
  const info:Record<string,string>={
    '错色':goal?'第 '+(next+1)+' 门需要'+order[next]+'色，你进入了'+goal.ports[s.lane]+'洞。下次选左道。':'',
    '终点错道':'第三门剩 '+format(3000-s.splits[2])+' 秒，应从'+name+'冲线。',
    '超速':'过限速带时需按住空格，将速度降至 5 m/s。',
    '超时':'50 秒已用尽。松开空格恢复巡航，按住 W 可加速。',
    '撞栏':'第 '+(s.checks+1)+' 处路检撞栏，注意顶部的开放车道。',
    '偏航':'应按上一个灯门指示进入'+name+'。'
  }
  put('explain',paused?'里程和倒计时已冻结。按 ESC 继续，按 R 返回发车区。<br>过门剩余 ≥ 25 秒选左道，少于 25 秒选右道。':
    won?'蓝、黄、红三门认证完成　·　'+name+'冲线　·　成绩 '+format(s.score!)+' 秒结余<br>'+s.splits.map((f,i)=>order[i]+' '+format(f)+' s').join('　 /　 ')+(hard?'　·　20 项路检合格':''):info[s.reason])
  el('retry').dataset.key=paused?'Escape':'KeyR'
  put('retry',paused?'继续比赛 <small>ESC</small> <strong>❯❯</strong>':'重新开局 <small>R</small> <strong>↻</strong>')
}
