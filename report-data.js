const {phone,heatArea}=require('./model')
const p={current:2,capacity:5000,soc:20,room:25,start:25,resistance:.07,load:.5,conductance:.14,step:2}
const results={cases:[2,4].map(current=>phone({...p,current})),error:[2,1,.5].map(step=>{const rows=phone({...p,step}).rows;return [step,...[1,2,3].map(i=>Math.max(...rows.map(r=>Math.abs(r[i]-r[4]))))]}),heat:[6,12,24].map(n=>heatArea(p,n))}
require('fs').writeFileSync('report-data.json',JSON.stringify(results))
console.log(results.error,results.heat.map(a=>a.areas))
