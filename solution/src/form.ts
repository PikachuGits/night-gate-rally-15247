import * as T from 'three'
export type Point=[number,number,number]
const palette=new Map<string,T.Color>()
// One vertex-coloured mesh per batch. The road rewrites only the active range.
export class Form {
  private g=new T.BufferGeometry()
  private points:T.BufferAttribute
  private colors:T.BufferAttribute
  mesh:T.Mesh
  count=0
  constructor(max=12000){
    this.points=new T.BufferAttribute(new Float32Array(max*3),3)
    this.colors=new T.BufferAttribute(new Float32Array(max*3),3)
    this.g.setAttribute('position',this.points)
    this.g.setAttribute('color',this.colors)
    this.mesh=new T.Mesh(this.g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
    this.mesh.frustumCulled=false
  }
  quad(col:string,a:Point,b:Point,c:Point,d:Point){
    let q=palette.get(col)
    if(!q){q=new T.Color(col);palette.set(col,q)}
    const v=(p:Point)=>{
      this.points.setXYZ(this.count,...p)
      this.colors.setXYZ(this.count++,q.r,q.g,q.b)
    }
    v(a);v(b);v(c);v(a);v(c);v(d)
  }
  box(x:number,y:number,z:number,w:number,h:number,l:number,back:string,top=back,side=back){
    const f=x-w/2,r=x+w/2,u=y+h/2,t=y-h/2,a=z+l/2,b=z-l/2
    this.quad(back,[f,t,a],[r,t,a],[r,u,a],[f,u,a])
    this.quad(top,[f,u,b],[r,u,b],[r,u,a],[f,u,a])
    this.quad(side,[f,t,a],[f,t,b],[f,u,b],[f,u,a])
    this.quad(side,[r,t,a],[r,t,b],[r,u,b],[r,u,a])
    this.quad(side,[f,t,b],[r,t,b],[r,u,b],[f,u,b])
  }
  finish(){
    if(this.count>this.points.count)throw Error('Geometry capacity exceeded')
    this.g.setDrawRange(0,this.count)
    for(const b of [this.points,this.colors]){
      b.clearUpdateRanges()
      b.addUpdateRange(0,this.count*3)
      b.needsUpdate=true
    }
    return this.mesh
  }
}
export function gleam(color:string,wide=1,tall=1){
  const c=document.createElement('canvas')
  c.width=c.height=96
  const p=c.getContext('2d')!
  const g=p.createRadialGradient(48,48,0,48,48,48)
  const rgb=new T.Color(color).getHexString()
  for(const [stop,a] of [[0,'ee'],[.15,'88'],[.42,'36'],[1,'00']] as const)g.addColorStop(stop,'#'+rgb+a)
  p.fillStyle=g;p.fillRect(0,0,96,96)
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace
  const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,depthWrite:false,blending:T.AdditiveBlending}))
  sprite.scale.set(wide,tall,1)
  return sprite
}
