;(()=>{
const root=el('show'), left=el('visual'),right=el('explain')
const topics=['Charge race','Energy balance','First step','Convergence','Heat integral','Verdict']
const titles=['Which phone finishes hotter?','Where does the heat go?','One equation, three predictions','What changes when we halve the step?','How much heat reaches the room?','Twice the current. What changed?']
const prompts=['Both phones start at 20% and 25°C. Make a prediction, then run the two charging cycles on the same clock.','Follow the 2 A phone. Move the temperature slider to see why its warming slows down.','Start at 25°C. Choose a method and follow each slope. Try a 10-minute step to make the differences easier to see.','Compare the largest temperature error across the entire 120-minute charge.','Integrate heat flow over 7,200 seconds. Double the interval count to test the accuracy.','Both phones gained 4 Ah. Each temperature is measured when that phone finishes charging.']
const base={current:2,capacity:5000,soc:20,room:25,start:25,resistance:.07,load:.5,conductance:.14,step:2}
const phones=[2,4].map(current=>phone({...base,current}))
const metrics=['Euler','Heun','RK4'],tone=['#ffc38a','#cbb7ff','#86f0ce']
const num=x=>x<.0001?x.toExponential(2):Number(x.toPrecision(4))
let slide=0,handle,clock=0,prev,running=false
function stop(){if(handle!=null)cancelAnimationFrame(handle);handle=null;running=false}
function race(){
 left.innerHTML=phones.map((d,i)=>`<div class="box" style="color:${i?'#ffc38a':'#94f3ce'}"><div class="row"><b>${2+2*i} A</b><span id="soc${i}"></span></div><div class="big" id="reading${i}"></div><div class="bar"><i id="fill${i}"></i></div></div>`).join('')+'<input type="range" min="0" max="120" step=".1" value="0" id="raceTime" aria-label="Minutes elapsed"><div class="row"><button id="raceStart">Run race ▶</button><small id="raceClock"></small></div>'
 right.innerHTML='<h2>Make your prediction</h2><p>At 4 A, the phone generates heat faster. At 2 A, it has more time to warm up and cool down.</p><div class="call" id="prediction">Which effect will dominate?</div><small>The display freezes each phone at full charge. The model assumes constant current and a 5,000 mAh battery.</small>'
 function paintRace(){
  phones.forEach(({rows,minutes},i)=>{
   const t=Math.min(minutes,clock),k=Math.min(rows.length-2,Math.floor(t/2)),a=rows[k],b=rows[k+1]
   const pct=20+80*t/minutes
   el('reading'+i).textContent=(a[3]+(b[3]-a[3])*(t-a[0])/2).toFixed(2)+' °C'
   el('soc'+i).textContent=t>=minutes?'Full at '+minutes+' min':Math.floor(pct)+'% charged'
   el('fill'+i).style.width=pct+'%'
  })
  el('raceTime').value=clock
  el('raceClock').textContent=Math.floor(clock)+' / 120 min'
  el('raceStart').textContent=running?'Pause':clock>=120?'Replay ↻':clock?'Resume ▶':'Run race ▶'
  el('prediction').textContent=clock>=120?'The 4 A phone finishes about 5.5°C hotter. Why?':clock>=60?'The 4 A phone is full. The 2 A phone keeps charging.':clock?'Watch the difference between the two warming rates.':'Which effect will dominate?'
 }
 function tick(now){clock=Math.min(120,clock+(now-prev)/100);prev=now;running=clock<120;paintRace();if(running)handle=requestAnimationFrame(tick)}
 el('raceStart').onclick=()=>{if(running)stop();else{if(clock>=120)clock=0;prev=performance.now();running=true;handle=requestAnimationFrame(tick)}paintRace()}
 el('raceTime').oninput=e=>{stop();clock=+e.target.value;paintRace()}
 paintRace()
}
function balance(){
 left.innerHTML='<small>Heat in − heat out = rate of energy storage</small><div class="mathline">C dT/dt = 60 [I²R + P<sub>extra</sub> − G(T − Tₐ)]</div><div id="powers"></div><label for="tempDial">Phone temperature <span id="dialText"></span></label><input type="range" id="tempDial" min="25" max="33" step=".1" value="25"><small>Room 25°C · C = 160 J/K · G = 0.14 W/K</small>'
 right.innerHTML='<h2>From chemistry to an ODE</h2><p>During charging, lithium ions enter graphite. Internal resistance converts some electrical energy into heat.</p><div class="mathline">2² × 0.07 + 0.50 = 0.78 W</div><p>Multiply by 60 to use minutes, then divide by thermal capacitance.</p><div class="call">dT/dt = 0.2925 − 0.0525(T − 25)</div><p id="slope"></p>'
 const change=t=>{
 const q=.14*(t-25)
 el('dialText').textContent=t.toFixed(1)+' °C'
 el('powers').innerHTML=[.78,q].map((p,i)=>`<div style="color:${tone[i*2]};margin:12px 0">${i?'Heat to room':'Heat generated'} · ${p.toFixed(3)} W<div class="bar"><i style="width:${p/1.12*100}%"></i></div></div>`).join('')
 el('slope').textContent=(q>.78?'Cooling':'Warming')+' at '+Math.abs(60*(.78-q)/160).toFixed(4)+' °C/min. At 30.57°C the rates balance.'
 }
 el('tempDial').oninput=e=>change(+e.target.value);change(25)
}
function firstStep(){
 graphLesson(left,right,'talk',false,2)
}
function converge(){
 const errors=h=>{const r=phone({...base,step:h}).rows;return metrics.map((_,i)=>Math.max(...r.map(a=>Math.abs(a[i+1]-a[4]))))}
 function update(h){
 const a=errors(h),b=errors(h/2)
 left.innerHTML='<small>Maximum absolute error · °C</small>'+metrics.map((m,i)=>`<div style="color:${tone[i]}"><div class="row"><b>${m}</b><b>${(a[i]/b[i]).toFixed(2)}× smaller</b></div><div class="bar"><i style="width:100%"></i></div><div class="bar"><i style="width:${100*b[i]/a[i]}%"></i></div><small>${h} min · ${num(a[i])} → ${h/2} min · ${num(b[i])}</small></div>`).join('')+'<small>Each pair is scaled to its own starting error.</small>'
 right.innerHTML='<h2>Estimate the order</h2><div class="mathline">p ≈ log₂ [E(h) / E(h/2)]</div><table><tr><th>Solver</th><th>Observed p</th><th>Theory</th></tr>'+metrics.map((m,i)=>'<tr><td>'+m+'</td><td>'+Math.log2(a[i]/b[i]).toFixed(2)+'</td><td>'+[1,2,4][i]+'</td></tr>').join('')+'</table><div class="call">Expected reductions are 2×, 4× and 16×. Each step costs 1, 2 or 4 slope evaluations.</div><button id="refine">'+(h===.5?'Reset to 2 min':'Halve again → '+h/4+' min')+'</button>'
 el('refine').onclick=()=>update(h===.5?2:h/2)
 }
 update(2)
}
function area(){
 function update(n){
 const data=heatArea(base,n),fine=heatArea(base,240)
 const x=i=>44+462*i/n,y=q=>212-224*q
 left.innerHTML='<div class="mathline">Q = ∫<sub>0</sub><sup>7200</sup> 0.14[T(t) − 25] dt</div><svg viewBox="0 0 530 257" role="img" aria-label="Straight trapezoid edges compared with exact heat flow">'+data.power.slice(1).map((q,i)=>`<polygon points="${x(i)},212 ${x(i)},${y(data.power[i])} ${x(i+1)},${y(q)} ${x(i+1)},212" fill="#58dfbb40" stroke="#79e6c6"/>`).join('')+'<polyline fill="none" stroke="#ffbd77" stroke-width="3" points="'+fine.power.map((q,i)=>x(i*n/240)+','+y(q)).join(' ')+'"/><g fill="white" font-size="15"><text x="12" y="20">Heat flow (W)</text><text x="34" y="234">0</text><text x="216" y="241">Seconds</text><text x="472" y="234">7200</text></g></svg><small>Gold curve · analytical heat flow &nbsp; / &nbsp; Green · trapezoids</small><div class="row"><b>'+n+' intervals</b><button id="double">'+(n===24?'Reset to 6':'Double intervals')+'</button></div>'
 right.innerHTML='<h2>Area means energy</h2><p>1 watt × 1 second = 1 joule</p><table><tr><th>Rule</th><th>Heat (J)</th><th>Error (J)</th></tr>'+['Trapezoid','Simpson 1/3','Simpson 3/8'].map((m,i)=>'<tr><td>'+m+'</td><td>'+data.areas[i].toFixed(2)+'</td><td>'+num(Math.abs(data.areas[i]-data.exact))+'</td></tr>').join('')+'</table><div class="call">Energy balance · '+data.exact.toFixed(2)+' J<br>Generated heat − stored heat</div><small>Exact temperature samples isolate integration error. Groups of two and three intervals both fit into six.</small>'
 right.innerHTML+='<button id="panelLesson">Show how each rule fits the curve →</button>'
 el('panelLesson').onclick=()=>graphLesson(left,right,'talk',true,2,()=>update(n))
 el('double').onclick=()=>update(n===24?6:n*2)
 }
 update(6)
}
function verdict(){
 left.innerHTML='<small>RK4 · 2-minute steps · 25°C room</small>'+phones.map((d,i)=>`<div class="box" style="color:${tone[i?0:2]}"><b>${2+2*i} A · ${d.minutes} min</b><div class="big">${d.rows.at(-1)[3].toFixed(2)} °C</div><small>${d.watts.toFixed(2)} W total heating power</small></div>`).join('')
 right.innerHTML='<h2>Why the faster phone runs hotter</h2><p>Doubling the current quadruples resistive heating power. Charging lasts half as long, so resistive heat energy doubles.</p><div class="call">The 4 A phone finishes about 5.5°C hotter under these assumptions.</div><p>RK4 had the smallest temperature error at equal step size. Simpson’s 1/3 had the smallest area error in our trials.</p><small>Verified against an analytical solution. Actual phones may taper current and change resistance. The parameters are illustrative.</small>'
}
function go(n){
 stop();slide=n;root.scrollTop=0
 el('topic').textContent=titles[n];el('prompt').textContent=prompts[n]
 el('counter').textContent=(n+1)+' / 6 · Use ← and → to navigate'
 el('back').disabled=n===0;el('advance').textContent=n===5?'Return to lab':'Next →'
 el('rail').innerHTML=topics.map((m,i)=>'<button id="part'+i+'" class="'+(i===n?'active':'')+'">'+m+'</button>').join('')
 topics.forEach((_,i)=>el('part'+i).onclick=()=>go(i))
 ;[race,balance,firstStep,converge,area,verdict][n]()
}
function leave(){
 stop();root.hidden=true
 if(document.fullscreenElement===root)document.exitFullscreen()
 el('present').focus?.()
}
el('present').onclick=()=>{if(playing)stopAt(progress);showCell(false);clock=0;root.hidden=false;go(0);el('leave').focus?.()}
el('leave').onclick=()=>{leave();showCell(!el('chem').hidden)}
el('wide').hidden=!root.requestFullscreen
el('wide').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}catch{el('wide').textContent='Use F11'}}
el('back').onclick=()=>go(Math.max(0,slide-1))
el('advance').onclick=()=>slide===5?el('leave').onclick():go(slide+1)
root.onkeydown=e=>{if(e.key==='Escape')el('leave').onclick();if(e.target.type==='range')return;if(e.key==='ArrowLeft'&&slide>0)go(slide-1);if(e.key==='ArrowRight'&&slide<5)go(slide+1)}
})()

