import * as T from 'three'
import {Form,gleam,type Point} from './form.js'
// Faceted mid-engine coupe. Each row is one cross section from nose to tail.
export function coupe(){
  const car=new T.Group(),body=new Form()
  const shell=[
    [-2.21,.93,.41,.88,.48],[-1.83,1.05,.55,.89,.64],
    [-1.15,1.07,.61,.89,.70],[-.36,1.03,.68,.70,1.17],
    [.34,1.06,.68,.71,1.20],[1.27,1.14,.72,.85,.76],[1.97,1.12,.66,.87,.74],
    [2.13,1.03,.61,.93,.68]
  ]
  const black='#101126'
  for(let i=1;i<shell.length;i++){
    const at=(j:number,sign:number):Point[]=>{
      const [z,w,b,k,h]=shell[j]
      return [[sign*(w-.06),.17,z],[sign*w,b-.09,z],[sign*w,b,z],[sign*(w-.13),b+.051,z],[sign*k,h,z]]
    }
    for(const side of [-1,1]){
      const a=at(i-1,side),b=at(i,side)
      const panel=[side>0?'#bb1339':'#e72e22','#ff5432','#ff8950',i===3||i===4||i===5?'#291f49':'#ff4517']
      for(let j=0;j<4;j++)body.quad(panel[j],a[j],a[j+1],b[j+1],b[j])
      if(i===6||i===3||i===5){
        body.quad('#ff7137',a[4],b[4],[b[4][0]-.055*side,b[4][1]+.008,b[4][2]],[a[4][0]-.055*side,a[4][1]+.008,a[4][2]])
      }
    }
    body.quad(i===3?'#50386a':i===5?'#171938':i===4?'#ff7943':'#ff511f',at(i-1,-1)[4],at(i-1,1)[4],at(i,1)[4],at(i,-1)[4])
  }
  for(let i=0;i<6;i++){
    body.box(0,1.17-i*.062,.45+i*.133,1.4+i*.032,.033,.071,'#11122b','#423758')
  }
  for(const x of [-1,1]){
    for(const z of [1.41,-1.46]){
      for(let t=0;t<20;t++){
        const pt=(j:number,r:number,offset:number):Point=>{
          const a=j*Math.PI/10
          return [x*offset,.344+r*Math.cos(a),z+r*Math.sin(a)]
        }
        body.quad(t%2?'#101222':'#131428',pt(t,.34,.757),pt(t,.34,1.121),pt(t+1,.34,1.121),pt(t+1,.34,.757))
        for(const [r,k,c] of [[.34,.25,black],[.25,.225,'#df7368'],[.225,0,t%4===0?'#625272':'#1d1d31']] as const)
          body.quad(c,pt(t,r,1.121),pt(t,k,1.121),pt(t+1,k,1.121),pt(t+1,r,1.121))
      }
    }
    body.box(1.048*x,.189,0,.114,.133,2.18,black,'#fb3047','#5a1932')
    body.box(1.118*x,.163,0,.018,.018,2.0,'#54f7eb')
    body.box(1.05*x,.77,-.67,.38,.044,.07,black)
    body.box(1.225*x,.805,-.66,.203,.098,.15,'#31173a','#ff7542','#ef3732')
    body.box(x*.716,.858,1.88,.078,.34,.165,black,'#e8504b','#502349')
    body.box(x*1.125,1.035,1.86,.045,.14,.373,'#ff2a3f','#ff8656','#531935')
  }
  body.box(0,1.02,1.88,2.24,.06,.263,'#2c1936','#1e1e32')
  body.box(0,1.056,1.99,2.21,.018,.044,'#ff5948')
  body.box(0,.43,2.088,2.155,.462,.129,'#d4222d','#ff7644','#f53821')
  body.box(0,.236,2.16,2.08,.174,.116,black,'#3f2546')
  body.box(0,.522,2.17,2.093,.209,.07,black,'#891433')
  body.box(0,.534,2.208,2.051,.043,.012,'#ff1955')
  body.box(0,.525,2.223,.33,.142,.015,'#30203d')
  body.box(0,.34,2.234,.382,.142,.01,'#ffe698')
  for(let j=-3;j<=3;j++)body.box(.041*j,.34,2.243,.018,j%3?.089:.055,.007,'#39182e')
  for(let j=-2;j<=2;j++)body.box(j*.186,.18,2.242,.042,.097,.107,'#3d3359')
  const lights:T.Sprite[]=[],flame:T.Sprite[]=[]
  for(const x of [-1,1]){
    for(let i=0;i<3;i++){
      body.box(x*(.865-i*.164),.55,2.227,.12,.119,.03,'#ff3758','#ff7878')
      body.box(x*(.865-i*.164),.55,2.249,.087,.08,.021,'#ffe8ce')
      body.box(x*(.83-i*.164),.22,2.254,.114,.097,.057,'#6f4971','#957693')
      body.box(x*(.83-i*.164),.22,2.29,.087,.07,.028,'#160d26')
    }
    const a=gleam('#ff133f',1.58,.77);a.position.set(x*.711,.56,2.37);lights.push(a)
    const b=gleam('#4afaff',.65,.65);b.position.set(x*.65,.2,2.41);flame.push(b)
    car.add(a,b)
  }
  car.add(body.finish())
  return {car,lights,flame}
}
