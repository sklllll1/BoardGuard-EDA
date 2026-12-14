const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync(__dirname+'/BoardGuard.html','utf8')
const [engine,ui]=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1])
const review=Function(engine+';return review')()
new Function(ui)
const raw='(\n3V3\nU1-1\nR1-2\nC1-1\n)\n(\nEN\nU1-2\nR1-1\n)\n(\nGND\nC1-2\nJ1-1\n)'
const cfg={rails:{'3V3':3.3},power:{'U1-1':[3,3.6]},bypass:['U1-1'],high:['U1-2']}
assert.equal(review(raw,cfg).issues.length,0)
assert.equal(review(raw,{...cfg,rails:{'3V3':5}}).issues.length,1)
assert.equal(review(raw,{...cfg,rails:{}}).issues.length,2)
assert.equal(review(raw,{high:['U2-1']}).issues[0].start,-1)
assert.equal(review(raw.replaceAll('\n','\r\n'),cfg).count,3)
for(const bad of ['',raw.slice(0,-1),raw+raw,'(\nA\nfoo\n)'])assert.throws(()=>review(bad))
assert.throws(()=>review(raw,{power:{'U1-1':[5,3]}}))
const cc='(\nCC1\nJ1-A5\nR1-1\n)\n(\nCC2\nJ1-B5\nR2-1\n)\n(\nGND\nR1-2\nR2-2\n)'
assert.equal(review(cc,{cc:['J1-A5','J1-B5']}).issues.length,0)
console.log('11 assertions passed')
if(process.argv[2]==='--eda-test')process.stdout.write(engine+';return [3.3,5].map(v=>review('+JSON.stringify(raw)+',{...'+JSON.stringify(cfg)+',rails:{"3V3":v}}).issues.length)')
