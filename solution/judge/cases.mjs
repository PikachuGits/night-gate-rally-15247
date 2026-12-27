// Hand-derived crossing frames. Inputs take effect AFTER the named completed frame.
// No solution imports. Each stint [start,end] affects ticks start+1 ... end.
const normal={id:'T01',end:2520,splits:[600,1320,2040],routes:[0,0,1],lanes:[[2040,1]],photos:[0,575,600,1320,2020,2040,2160,2520]}
const first={id:'T02',end:600,splits:[],routes:[],lanes:[[0,1]],reason:'错色',photos:[599,600]}
const boundary={id:'T06',end:1980,splits:[300,780,1500],routes:[0,0,0],lanes:[],w:540,photos:[1500,1980]}
const hard={
  id:'T15',hard:true,end:2592,splits:[624,1368,2112],routes:[0,0,1],
  lanes:[[99,1],[225,0],[354,1],[536,0],[669,1],[778,0],[900,1],[1006,0],[1114,1],[1296,0],
    [1410,1],[1520,0],[1620,1],[1730,0],[1940,1],[2045,0],[2270,1],[2350,0],[2450,1]],
  brakes:[[480,528],[1242,1290],[1866,1914]],
  checks:[192,312,408,504,738,840,966,1068,1176,1266,1482,1584,1686,1788,1890,1998,2226,2316,2412,2496],
  photos:[0,155,472,498,1368,2412,2592]
}
export const faultCase=boundary
export const cases=[
  normal,first,
  {...normal,id:'T03',lanes:[],reason:'终点错道',photos:[2110,2520]},
  {...normal,id:'T04',lanes:[[1,1],[551,0],[2519,1]],photos:[2519]},
  {id:'T05',end:1920,splits:[300,720,1440],routes:[0,0,0],lanes:[],w:750,photos:[225,1440,1920]},
  boundary,
  {...boundary,id:'T07',end:1981,splits:[300,781,1501],routes:[0,0,1],w:539,lanes:[[1501,1]],photos:[1501]},
  {...normal,id:'T08',end:1320,splits:[600],routes:[0],lanes:[[1319,1]],reason:'错色',photos:[]},
  {...normal,id:'T09',end:2040,splits:[600,1320],routes:[0,0],lanes:[[2039,1]],reason:'错色',photos:[2040]},
  {...normal,id:'T10',end:3000,splits:[1080,1800,2520],routes:[0,1,1],lanes:[[2530,1]],brakes:[[0,960]],photos:[1800,3000]},
  {...normal,id:'T11',end:3000,splits:[1081,1801,2521],routes:[0,1,1],lanes:[[2530,1]],brakes:[[0,961]],reason:'超时',photos:[3000]},
  {...normal,id:'T12',end:2490,splits:[570,1290,2010],lanes:[[2013,1]],brakes:[[0,60]],w:120,photos:[60]},
  {id:'T13',end:3000,splits:[1200,2640],routes:[0,1],lanes:[],brakes:[[0,3000]],reason:'超时'},
  {...normal,id:'T14',photos:[]},
  hard,
  {...hard,id:'T16',end:192,reason:'撞栏',checks:[],lanes:[],splits:[],routes:[],photos:[192]},
  {...hard,id:'T17',end:492,reason:'超速',checks:[192,312,408],brakes:[],splits:[],routes:[],photos:[492]},
  {...hard,id:'T18',end:840,reason:'偏航',checks:[192,312,408,504,738],lanes:hard.lanes.slice(0,5),splits:[624],routes:[0],photos:[840]}
]
function overlap(t,a,b){return Math.max(0,Math.min(t,b)-a)}
export function expected(c,t,after=false){
  const brakeSum=f=>(c.brakes??[]).reduce((sum,[a,b])=>sum+overlap(f,a,b),0)
  const budget=f=>Math.min(f,c.w??0)
  const used=f=>Math.min(600,budget(f)-brakeSum(budget(f)))
  const speed=t===0?10:brakeSum(t)!==brakeSum(t-1)?5:used(t)>used(t-1)?20:10
  const splits=c.splits.filter(f=>f<=t),next=splits.length,routes=c.routes.slice(0,next)
  const lane=c.lanes.filter(([f])=>f<t||after&&f===t).at(-1)?.[1]??0
  const phase=t<c.end?'run':c.reason?'loss':'win'
  return {seed:15247,mode:c.hard?'极限':'标准',frame:t,remaining:3000-t,
    units:Math.min(25200,10*t-5*brakeSum(t)+10*used(t)),speed,lane,boost:600-used(t),
    next,color:['蓝','黄','红','终'][next],ports:['蓝红','黄蓝','红黄','终终'][next],
    splits,routes,route:routes.at(-1)??0,checks:(c.checks??[]).filter(f=>f<=t).length,
    phase,reason:t===c.end?c.reason??'':'',score:phase==='win'?3000-t:null}
}
