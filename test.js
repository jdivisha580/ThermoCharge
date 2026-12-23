const {phone}=require('./model')
const assert=require('node:assert/strict')
for(const current of [.5,3,3.7,5]){
 const {rows,minutes,watts}=phone({current,capacity:5000,soc:20,room:25,start:25,resistance:.07,load:.5,conductance:.14,step:2})
 const last=rows.at(-1)
 assert.equal(last[0],minutes)
 assert.ok(Math.abs(last[4]-(25+watts/.14*(1-Math.exp(-minutes*60*.14/160))))<1e-10)
 assert.ok(Math.abs(last[3]-last[4])<.0001)
 if(current===3) console.log(last)
}
console.log('Tests passed')
const {integrate,heatArea}=require('./model')
assert.deepEqual(integrate([0,1,8,27,64,125,216],1),[333,324,324])
const p={current:3,capacity:5000,soc:20,room:25,start:25,resistance:.07,load:.5,conductance:.14,step:2}
for(const n of [6,12,120]){
 const {exact,areas}=heatArea(p,n)
 console.log(n,exact,areas)
 assert.ok(Math.abs(exact-(1.13*4800-160*(phone(p).rows.at(-1)[4]-25)))<1e-8)
}
const fs=require('fs')
new Function([...fs.readFileSync('ThermoCharge.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n'))
