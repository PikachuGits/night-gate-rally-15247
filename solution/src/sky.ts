import {seed} from './course.js'
// Drawn once per viewport / lighting change. No images or remote fonts.
export function skyline(aspect:number,title:boolean){
  const c=document.createElement('canvas')
  c.width=Math.round(1200*aspect)
  c.height=1200
  const p=c.getContext('2d')!
  const w=c.width,h=c.height,v=w*(title?.708:.5)
  let n=seed
  function random(){n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
  function rect(x:number,y:number,a:number,b:number,color:string|CanvasGradient){
    p.fillStyle=color;p.fillRect(x,y,a,b)
  }
  function glow(x:number,y:number,r:number,l:string){
    const g=p.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,l);g.addColorStop(1,l.slice(0,7)+'00')
    rect(x-r,y-r,2*r,2*r,g)
  }
  const sky=p.createLinearGradient(0,0,0,h)
  ;['#0b0a31','#352170','#974092','#ff736d','#ffb676','#442062','#140f39','#090e23'].forEach((a,i)=>sky.addColorStop([0,.085,.163,.245,.30,.36,.48,1][i],a))
  rect(0,0,w,h,sky)
  glow(v,221,504,'#ff6655cf')
  glow(v,225,280,'#ff914cdd')
  for(let i=0;i<610;i++){
    const x=random()*w,y=random()*280,r=.5+random()**6*2.4
    rect(x,y,r,r,'#ffe1ef9a')
    if(r>2.7){glow(x,y,12,'#b0defc97');rect(x-5,y+1,12,.7,'#ffffff')}
  }
  const sun=p.createLinearGradient(0,99,0,354)
  sun.addColorStop(0,'#fffad5');sun.addColorStop(.4,'#ffdc75');sun.addColorStop(1,'#ff5266')
  p.save();p.beginPath();p.arc(v,242,129,0,Math.PI*2);p.clip()
  rect(v-130,100,260,107,sun)
  for(let i=0;i<10;i++)rect(v-130,209+i*16,260,14-i,sun)
  p.restore()
  for(let i=0;i<76;i++){
    const x=random()*w,y=95+random()*200
    rect(x,y,random()*184,random()*2.9,random()>.5?'#ffcda334':'#632b622f')
  }
  // Ridge, three depth bands of lit offices, roof antennae and navigation lights.
  p.fillStyle='#8d3566';p.beginPath();p.moveTo(0,460)
  for(let x=0;x<w+24;x+=21)p.lineTo(x,332-35*Math.sin(x*.013)-random()*24)
  p.lineTo(w,460);p.fill()
  for(let z=0;z<3;z++){
    for(let x=-10;x<w;){
      const width=12+z*8+random()*(25+z*28)
      const dist=Math.min(1,Math.abs(x+width*.5-v)/615)
      const y=Math.max(-50,350+z*22-(.18+dist)*(38+random()**2*(120+74*z)))
      const color=['#65316d','#331e56','#111437'][z]
      const side=['#ac477b','#71285f','#302063'][z]
      const neons=['#ff368c','#736cff','#16faff','#ff7968']
      const line=neons[Math.floor(random()*4)]
      rect(x,y,width,612-y,color)
      if(random()>.43){
        rect(x+width*.2,y-13,width*.57,14,color)
        rect(x+width*.32,y-40,2,37,color);rect(x+width*.32,y-42,3,3,'#ffccd7')
        glow(x+width*.32,y-42,11,'#ff1644bf')
      }
      rect(x+(x>v?0:width*.8),y,width*.2,612-y,side)
      for(let j=y+7;j<530;j+=7+z*2){
        if(random()>.94)rect(x+3,j,width-7,1,line+'b9')
        else for(let k=x+4;k<x+width-3;k+=5+z){
          if(random()<.39)rect(k,j,2+z,2+z,random()>.81?'#ffd498be':line+'78')
        }
      }
      if(z&&random()>.48){
        const x0=x+(x>v?width*.19:width*.8)
        rect(x0,y,1+z,(520-y)*random(),line)
        rect(x+1,y,width-2,2,line)
        glow(x0,y,49,line+'88')
      }
      x+=width+random()*11
    }
  }
  const haze=p.createLinearGradient(0,310,0,625)
  haze.addColorStop(0,'#89218d00');haze.addColorStop(.44,'#74288177');haze.addColorStop(1,'#100e2d')
  rect(0,310,w,320,haze)
  // Suspended commuter link.
  for(const s of [-1,1]){
    p.save();p.translate(v,356);p.scale(s,1);p.rotate(-.113)
    rect(181,-16,w,19,'#191437');rect(181,-16,w,2,'#ff5088')
    for(let x=206;x<w;x+=130)rect(x,2,9,400,'#1c1342')
    for(let x=371;x<820;x+=75){
      rect(x,-34,73,18,'#403668')
      rect(x+2,-31,68,6,'#ffbc72');rect(x+5,-21,66,1,'#ff48aa')
      for(let i=9;i<70;i+=10)rect(x+i,-31,3,6,'#302251')
    }
    p.restore()
  }
  for(let i=0;i<720;i++){
    const x=random()*w,y=410+random()*400
    rect(x,y,1+random()*128,random()*3,random()>.55?'#ad378843':'#4d59d448')
  }
  return c
}
