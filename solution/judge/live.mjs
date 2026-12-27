// No clock installation, render hooks, routing or state changes. Normal browser time.
export async function live({page,url,snap,verify,log}){
  await page.addInitScript(()=>{
    window.seen=[]
    window.addEventListener('nightgate:frame',e=>window.seen.push(e.detail))
  })
  await page.goto(url)
  const read=()=>page.evaluate(()=>window.seen.at(-1))
  const press=async k=>{
    await page.keyboard.press(k)
    const s=await read()
    log('key',{key:k,frame:s?.frame,lane:s?.lane})
  }
  const click=async (x,y)=>{
    await page.mouse.click(x,y)
    const s=await read()
    log('mouse',{x,y,frame:s?.frame,lane:s?.lane})
  }
  const wait=async f=>page.waitForFunction(n=>window.seen.at(-1)?.frame>=n,f,{timeout:55000})
  const at=async (label,expect)=>{
    const s=await read()
    verify('L01 '+label,s.frame,expect,s)
  }
  await snap('live-ready')
  await page.locator('#go').click()
  log('mouse',{target:'发车'})
  await wait(42)
  await click(1210,115)
  await at('miss sky',{lane:0,phase:'run'})
  await click(886,464)
  await at('pick right',{lane:1})
  await wait(90)
  await click(421,464)
  await at('pick left',{lane:0})
  await press('d')
  await at('steer right',{lane:1})
  await press('a')
  await at('steer left',{lane:0})
  await press('Escape')
  const before=await read()
  await page.waitForTimeout(550)
  await press('d')
  await at('pause',{phase:'pause',units:before.units,remaining:before.remaining,lane:0,frame:before.frame})
  await snap('live-pause')
  await press('Escape')
  for(const f of [600,1320,2040]){
    await wait(f+3)
    const i=[600,1320,2040].indexOf(f)
    await at('gate '+(i+1),{next:i+1,route:i===2?1:0})
    await snap('live-gate'+(i+1))
  }
  await click(886,464)
  await at('pick finish lane',{lane:1})
  await wait(2520)
  await at('finish',{phase:'win',score:480,remaining:480,splits:[600,1320,2040],frame:2520})
  await snap('live-win')
  const count=await page.evaluate(()=>new Set(window.seen.map(a=>a.frame)).size)
  verify('L01 logical frames',2520,{count:2521},{count})
  await press('r')
  await at('restart',{frame:0,lane:0,next:0,phase:'ready',remaining:3000,score:null})
  await press('Enter')
  await press('d')
  await wait(600)
  await at('wrong color',{frame:600,phase:'loss',reason:'错色',score:null})
  await snap('live-loss')
}
