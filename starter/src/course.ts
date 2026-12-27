export const seed=15247
export const lanes=['左','右'] as const
export type Lane=0|1
export const ink={蓝:'#38c2ff',黄:'#ffda31',红:'#ff405c',终:'#6affda'}
export const gates=[
  {at:100,ports:['蓝','红']},
  {at:220,ports:['黄','蓝']},
  {at:340,ports:['红','黄']}
] as const
export const order=['蓝','黄','红'] as const
export const finish=420
export const limit=3000
// The sign denotes the OPEN lane. '=' uses the last certified route.
export interface Check {at:number; rule:'左'|'右'|'慢'|'线'}
export const hazards:Check[]=[
  {at:32,rule:'右'},{at:52,rule:'左'},{at:68,rule:'右'},{at:82,rule:'慢'},
  {at:119,rule:'右'},{at:136,rule:'线'},{at:157,rule:'右'},{at:174,rule:'左'},
  {at:192,rule:'右'},{at:205,rule:'慢'},
  {at:239,rule:'右'},{at:256,rule:'线'},{at:273,rule:'右'},{at:290,rule:'左'},
  {at:305,rule:'慢'},{at:321,rule:'右'},{at:359,rule:'左'},{at:374,rule:'右'},
  {at:390,rule:'左'},{at:404,rule:'右'}
]
export type Mode='标准'|'极限'
export type Phase='ready'|'run'|'pause'|'win'|'loss'
export function initial(mode:Mode='标准'){
  return {seed,mode,phase:'ready' as Phase,frame:0,remaining:limit,units:0,speed:10,
    lane:0 as Lane,next:0,route:0 as Lane,boost:600,brake:false,sprint:false,checks:0,
    reason:'',score:null as number|null,stamp:'',stampFrame:-99,
    splits:[] as number[],routes:[] as Lane[]}
}
export type Race=ReturnType<typeof initial>
export function required(h:Check,route:Lane):Lane {
  return h.rule==='线'?route:h.rule==='右'?1:0
}
