// From the repository root, after npm ci in both projects. Read-only.
import {readFileSync,existsSync,readdirSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {join} from 'node:path'
import {gunzipSync} from 'node:zlib'
const read=p=>readFileSync(p,'utf8')
const entries=d=>readdirSync(d,{withFileTypes:true}).flatMap(x=>{
  assert(!x.isSymbolicLink())
  const path=join(d,x.name)
  return x.isDirectory()?entries(path):[path]
})
const sources=read('SOURCES.md')
const seen=new Set()
for(const dir of ['starter','solution']){
  const lock=JSON.parse(read(dir+'/package-lock.json')).packages
  let count=0,checked=0
  for(const [key,p] of Object.entries(lock)){
    if(!key)continue
    const name=key.slice(13)
    const prefix='licenses/'+name
    assert.equal(p.resolved.split('/')[2],'registry.npmjs.org')
    assert(p.integrity.startsWith('sha512-'))
    assert(['BSD-3-Clause','MIT','Apache-2.0'].includes(p.license))
    assert(sources.includes(name+'@'+p.version))
    const installed=dir+'/'+key
    const pkg=JSON.parse(read(installed+'/package.json'))
    assert.equal(pkg.version,p.version)
    assert.equal(pkg.license,p.license)
    const files=entries(prefix)
    assert(files.some(f=>/\/LICENSE(\.txt|\.md)?$/.test(f)))
    for(const f of files){
      assert.deepEqual(readFileSync(f),readFileSync(f.replace(prefix,installed)))
      checked++
    }
    seen.add(name+'@'+p.version);count++
  }
  console.log(dir+' lock entries='+count+' license/notice comparisons='+checked)
}
assert.equal(seen.size,11)
for(const path of ['brief/README.md','README.md','ACCEPTANCE.md','AGENT.md','DESIGN.md','LICENSE.md','starter/src/main.ts','solution/src/rules.ts'])assert(existsSync(path))
const events=d=>JSON.parse(read('evidence/'+d+'/events.json'))
const summary=events('replay').at(-1)
assert.equal(summary.type,'PASS')
assert.equal(events('live').at(-1).type,'PASS')
assert.equal(events('starter').records.at(-1).status,'PASS')
const diff=events('fault').find(e=>e.type==='FIRST_DIFFERENCE')
assert.equal(diff.frame,1500)
assert.equal(diff.expected.route,0);assert.equal(diff.actual.route,1)
const rows=gunzipSync(readFileSync('evidence/replay/frames.ndjson.gz')).toString().trim().split('\n')
assert.equal(rows.length,summary.frames)
const byId=new Map()
for(const line of rows){
  const row=JSON.parse(line)
  assert(row.ok)
  assert.deepEqual(row.actual,row.expected)
  assert.equal(row.frame,(byId.get(row.label)??0)+1)
  byId.set(row.label,row.frame)
}
assert.equal(byId.size,18)
assert.equal(byId.get('T01'),2520)
assert.equal(byId.get('T15'),2592)
console.log('PASS · unique packages='+seen.size+' · license files='+entries('licenses').length+' · checked evidence frames='+rows.length)
