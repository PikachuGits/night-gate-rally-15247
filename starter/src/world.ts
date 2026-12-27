import * as T from 'three'
import {skyline} from './sky.js'
import {Form,gleam,type Point} from './form.js'
import {coupe} from './coupe.js'
import {finish,gates,ink,hazards,required,type Race,type Lane} from './course.js'

export function makeWorld(canvas:HTMLCanvasElement){
  if(!canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance'})){
    document.body.textContent='夜航灯门需要 WebGL2。请使用支持硬件加速的桌面 Chromium 或启用软件渲染后重载。'
    throw Error('WebGL2 unavailable')
  }
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-8,8,5,-5,.1,120)
  const offset=9.375
  camera.position.set(0,16,50*Math.sqrt(1-.32**2)-offset)
  camera.lookAt(0,0,-offset)
  const caster=new T.Raycaster()
  const track=new Form(85000)
  // The two ray targets use the same vertices as the two carriageways.
  const picks=[new Form(),new Form()]
  const {car,lights,flame}=coupe()
  const shadows=new Form()
  scene.add(car,track.mesh,shadows.mesh)
  const lamps=[gleam('#40aaff'),gleam('#ff244c'),gleam('#ffbd12'),gleam('#25ffdf')]
  scene.add(...lamps)
  let w=0,h=0,title=false,carX=-1.99,camX=-1.99,van=0,travel=0,last=-1
  function fit(t:boolean){
    if(w===canvas.clientWidth&&h===canvas.clientHeight&&title===t)return
    w=canvas.clientWidth;h=canvas.clientHeight;title=t
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,1900/w))
    renderer.setSize(w,h,false)
    camera.right=5*w/h;camera.left=-camera.right
    camera.updateProjectionMatrix()
    if(scene.background instanceof T.Texture)scene.background.dispose()
    const bg=new T.CanvasTexture(skyline(w/h,t))
    bg.colorSpace=T.SRGBColorSpace
    scene.background=bg
  }
  // Compress distant scenery on a tapered diorama. Camera projection stays orthographic.
  const k=(d:number)=>1/(1+d/15.625)
  function at(x:number,y:number,d:number):Point{
    const a=k(d),bend=(Math.sin((travel+d)*.041)-Math.sin(travel*.041))*Math.min(1,Math.max(0,(d-3)/30))
    return [van+(x-camX+1.8*bend)*a,y*a,-d*a]
  }
  function strip(c:string,x:number,u:number,d:number,e:number,y=0,f=track){
    f.quad(c,at(x,y,d),at(u,y,d),at(u,y,e),at(x,y,e))
  }
  function face(c:string,x:number,u:number,y:number,v:number,d:number){
    track.quad(c,at(x,y,d),at(u,y,d),at(u,v,d),at(x,v,d))
  }
  function side(c:string,x:number,y:number,v:number,d:number,e:number){
    track.quad(c,at(x,y,d),at(x,y,e),at(x,v,e),at(x,v,d))
  }
  function arrow(x:number,d:number,c:string){
    const p=(u:number,b:number)=>at(x+u,.026,d+b)
    for(const s of [-1,1])track.quad(c,p(0,.51),p(s*.63,-.17),p(s*.63,-.57),p(0,.11))
  }
  function road(){
    for(let d=-6;d<175;d+=2){
      const e=d+2
      strip('#181936',-4.55,4.55,d,e)
      for(const [i,s] of [[0,-1],[1,1]]){
        strip('#181936',0,s*4.2,d,e,0,picks[i])
        for(let m=0;m<3;m++)strip(m===0?'#201d3f':m===1?'#242047':'#2e2453',s*(2.77+.4*m),s*(3.17+.4*m),d,e,.001)
        strip('#242143',s*.14,s*.62,d,e,.001)
        strip('#75558f',s*3.78,s*3.88,d,e,.006)
        strip('#272754',s*4.13,s*4.54,d,e,.012)
        strip('#161231',s*4.43,s*4.64,d,e,.609)
        side('#332158',s*4.47,.032,.61,d,e)
        side('#100e26',s*4.456,.21,.5,d,e)
        side(s<0?'#42cdfb':'#ff447f',s*4.446,.483,.566,d,e)
        strip(s<0?'#1583c0':'#c12071',s*4.327,s*4.415,d,e,.027)
      }
    }
    for(let i=Math.floor(travel)-5;i<travel+120;i++){
      const d=i-travel
      if(i%4===0){
        strip('#a994be',-.07,.07,d,d+2.22,.013)
        strip('#3e3060',-4,4,d,d+.024,.011)
      }
      for(const s of [-1,1]){
        const tint=s>0?'#ff3274':'#20ddff'
        const edge=s>0?'#6b2153':'#244379'
        strip(i%2?'#a491ac':edge,3.93*s,4.175*s,d,d+.963,.021)
        if(i%3===0){
          face('#312058',s*4.34,s*4.65,0,.76,d)
          face(tint,s*4.34,s*4.403,.29,.74,d-.014)
          side(edge,s*4.442,.22,.37,d,d+1.34)
        }
        if(i%12===0){
          const y=i%24===0?5.6:4.6
          face('#151231',s*4.54,s*4.66,.59,y,d)
          face(edge,s*4.53,s*4.56,.69,y,d-.012)
          face('#151231',s*3.3,s*4.68,y-.133,y+.1,d)
          face(tint,s*3.39,s*4.62,y-.143,y-.025,d-.02)
          face('#fff0fe',s*3.44,s*4.55,y-.099,y-.056,d-.04)
          side(edge,s*4.84,.86,1.69,d,d+3.15)
          for(let b=0;b<3;b++){
            const pt=(a:number,z:number)=>at(s*4.81,a,d+b+z)
            track.quad(tint,pt(1.59,.02),pt(1.59,.36),pt(1.25,.87),pt(1.25,.54))
            track.quad(tint,pt(.95,.02),pt(.95,.36),pt(1.25,.87),pt(1.25,.54))
          }
        }
        if(i%17===0){
          // Towers rise from either side of the expressway.
          const x=9+Math.abs(7*i%5),y=4+Math.abs(11*i%7)
          face('#171336',s*x,s*(x+5),-5,y,d)
          face('#25174a',s*x,s*(x+.66),-5,y,d-.025)
          face(tint,s*x,s*(x+.06),0,y,d-.041)
          side('#121533',s*x,-5,y,d,d+7)
          for(let j=0;j<12;j++){
            side(j%4?edge:tint,s*(x-.02),y-j*.66,y-j*.66-.09,d+.23,d+6.2)
            face(j%3?'#432267':edge,s*(x+.96),s*(x+4.72),y-j*.66-.23,y-j*.66-.33,d-.011)
          }
        }
        if(i%4===0){
          const u=s*(2.5+.6*Math.sin(i*11.72))
          strip(s>0?'#462043':'#1f2a52',u,u+s*.03,d,d+1.43,.015)
          strip('#302246',u+s*.11,u+s*.153,d+.5,d+1.31,.015)
        }
        const t=((i*i+11*i+63)%43)/43
        strip(edge,s*(3.14+t),s*(3.15+t),d,d+.3+t,.019)
      }
    }
    if(travel<9)for(let i=-4;i<4;i+=2)strip('#9484b1',i+.23,i+1.9,3-travel,3.12-travel,.028)
  }
  function portal(d:number,pair:readonly (keyof typeof ink)[],num:number){
    if(d<-.08||d>168)return
    const a=k(d)
    for(const [i,s] of [[0,-1],[1,1]]){
      const name=pair[i],col=ink[name]
      const mid=s*2.045,top=3.21
      face('#10122c',0,4.26*s,top,4.04,d)
      face('#443056',.22*s,4.22*s,3.8,3.99,d-.05)
      face(col,.096*s,4.23*s,top,top+.166,d-.07)
      face('#fffada',.14*s,4.177*s,top,top+.066,d-.09)
      for(const x of [s*.09,s*4.12]){
        face('#15122c',x-.114,x+.114,0,3.87,d)
        face(col,x-.073,x+.073,0,3.39,d-.105)
        face('#fff7de',x-.018,x+.018,.04,3.322,d-.119)
        strip(col,x-.045,x+.045,d-1.4,d,.023)
      }
      if(num===4){
        for(let j=0;j<10;j++)for(let b=0;b<2;b++)
          face((j+b)%2?'#161227':'#fef6ea',s*j*.392,s*(j+1)*.392,3.478+.237*b,3.715+.237*b,d-.112)
      }else{
        for(let j=0;j<num;j++){
          const x=mid+(j-(num-1)/2)*.436
          track.quad(col,at(x-.25,3.483,d-.13),at(x+.016,3.483,d-.13),at(x+.25,3.9,d-.13),at(x-.016,3.9,d-.13))
        }
        face(col,.193*s,1.12*s,3.54,3.68,d-.1)
        face(col,2.98*s,3.96*s,3.54,3.68,d-.1)
      }
      strip(col,s*.18,s*4,d-.17,d+.03,.03)
      for(let j=0;j<3;j++)arrow(mid,d-j*1.72-1.32,col)
      const light=lamps[['蓝','红','黄','终'].indexOf(name)]
      if(!light.visible){
        light.visible=true;light.position.set(...at(mid,3.25,d-.19));light.scale.set(a*7.5,a*1.8,1)
      }
    }
  }
  function drive(s:Race){
    for(const l of lamps)l.visible=false
    if(title){portal(17,gates[0].ports,1);return}
    for(let i=s.next;i<gates.length;i++)portal(gates[i].at-travel,gates[i].ports,i+1)
    if(s.next===3||travel>265){
      portal(finish-travel,['终','终'],4)

    }
    if(s.next>0){
      const end=s.next===3?420:gates[s.next-1].at+60
      for(let d=6-travel%6;d<Math.min(65,end-travel);d+=6){
        if(s.mode==='标准'||travel+d>406)arrow(s.route?2:-2,d,ink.终)
      }
    }
    if(s.mode==='极限')for(const h of hazards.slice(s.checks,s.checks+3)){
      if(h.rule==='线'&&s.next<(h.at===136?1:2))continue
      const d=h.at-travel
      if(h.rule==='慢'){
        for(let i=0;i<4;i++)strip(i===0?'#ff394c':'#ff9056',-3.8,3.8,d-i*.57,d-i*.57+.21,.036)
        for(const x of [-4,4]){
          face('#ed2848',x-.34,x+.34,0,1.42,d)
          face('#ffffff',x-.175,x+.175,.84,1.26,d-.08)
          face('#ffffff',x-.175,x+.175,.45,.67,d-.08)
        }
      }else{
        const x=required(h,s.route)?-2:2
        face('#161228',x-1.76,x+1.76,0,1.06,d)
        face('#ff2451',x-1.76,x+1.76,.88,1.06,d-.018)
        for(let j=-3;j<4;j++){
          const l=x+j*.463
          track.quad('#ff693a',at(l-.29,.11,d-.03),at(l-.063,.11,d-.03),at(l+.29,.78,d-.03),at(l+.08,.78,d-.03))
        }
        arrow(-x,d,'#5afdda')
      }
    }
  }
  function paint(s:Race){
    fit(s.phase==='ready')
    const delta=s.frame-last
    travel=s.units/60
    van=title?w/h*2.08:0
    const target=s.lane?1.99:-1.99
    if(title||last<0||delta<0)carX=camX=title?-1.99:target
    const drift=target-camX
    carX+=(target-carX)*(1-Math.exp(-Math.max(0,delta)/3.1))
    camX+=drift*(1-Math.exp(-Math.max(0,delta)/6))
    last=s.frame
    track.count=0
    for(const t of picks)t.count=0
    road();drive(s)
    track.finish()
    for(const t of picks)t.finish()
    const x=title?van+.41:carX-camX
    const scale=title?1.31:1
    const z=title?-1.18:0
    car.position.set(x,.053,z)
    car.rotation.y=title?-.492:-(target-camX)*.045
    car.scale.setScalar(scale)
    const turbo=s.speed===20&&s.phase==='run'
    lights.forEach(l=>l.material.opacity=s.speed===5?1:.63)
    flame.forEach(l=>{l.visible=turbo;l.material.opacity=.75+.24*Math.sin(s.frame)})
    shadows.count=0
    const shade=(y:number,r:number,l:number,c:string,z0=0)=>{
      const pt=(a:number,b:number):Point=>[x+scale*(a*Math.cos(car.rotation.y)+b*Math.sin(car.rotation.y)),y,z+scale*(b*Math.cos(car.rotation.y)-a*Math.sin(car.rotation.y))]
      shadows.quad(c,pt(-r,-l+z0),pt(r,-l+z0),pt(r,l+z0),pt(-r,l+z0))
    }
    shade(.032,1.174,2.332,'#301438')
    shade(.037,1.138,2.224,'#110e22')
    if(turbo)for(const side of [-1,1]){
      const k=side*.671,len=1.38+.73*Math.sin(s.frame*.6)
      shadows.quad('#70feff',[x+k-.1,.242,2.3],[x+k+.1,.242,2.3],[x+k+.023,.21,2.4+len],[x+k-.023,.21,2.4+len])
    }
    shadows.finish()
    renderer.render(scene,camera)
  }
  function pick(clientX:number,clientY:number):Lane|null{
    const b=canvas.getBoundingClientRect()
    caster.setFromCamera(new T.Vector2(2*(clientX-b.left)/b.width-1,1-2*(clientY-b.top)/b.height),camera)
    const hit=caster.intersectObjects(picks.map(f=>f.mesh),false)[0]
    if(!hit)return null
    return hit.object===picks[0].mesh?0:1
  }
  return {paint,pick}
}
