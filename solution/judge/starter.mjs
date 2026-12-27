// Test a separate, already built starter. No imports from the reference app.
import {chromium} from 'playwright'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync,writeFileSync,mkdtempSync} from 'node:fs'
import assert from 'node:assert/strict'

mkdirSync('reports',{recursive:true})
const dir=mkdtempSync('reports/starter-')
const {start}=await import(pathToFileURL(resolve(process.argv[2]??'../starter','serve.mjs')))
const {server,url}=await start()
const records=[],errors=[]
let browser
try{
  browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto(url)
  await page.waitForFunction(()=>document.getElementById('clock')?.textContent.includes('50.00'))
  const check=async (input,lane,running)=>{
    if(input)await page.keyboard.press(input)
    const actual=await page.evaluate(()=>({
      lane:document.getElementById('status').textContent[0],
      running:document.getElementById('status').textContent.includes('试钟中'),
      key:document.getElementById('key').textContent,
      webgl:!!document.querySelector('canvas').getContext('webgl2')
    }))
    const expected={lane,running,webgl:true}
    records.push({input,expected,actual})
    for(const key in expected)assert.equal(actual[key],expected[key])
  }
  await check(null,'左',false)
  await page.screenshot({path:join(dir,'starter.png')})
  await check('Enter','左',true)
  await check('d','右',true)
  await page.waitForTimeout(480)
  await check('Escape','右',false)
  const read=()=>page.locator('#clock').textContent()
  const frozen=await read()
  await page.waitForTimeout(300)
  const clock=await read()
  records.push({input:'300 ms pause',expected:frozen,actual:clock})
  assert.equal(frozen,clock);assert.ok(parseFloat(clock)<50)
  await check('a','左',false)
  await check('r','左',false)
  assert.equal(await read(),'50.00 s')
  assert.deepEqual(errors,[])
  console.log('S01 PASS · starter WebGL2, timer, controls, reset · '+dir)
  records.push({status:'PASS'})
}finally{
  writeFileSync(join(dir,'events.json'),JSON.stringify({records,errors},null,2)+'\n')
  await browser?.close()
  server.close()
}
