// A fixed 2 A example keeps comparisons independent of the lab controls.
function graphLesson(left,right,prefix,areaMode=false,initialStep=10,exitLesson=null){
 const id=s=>prefix+s, get=s=>document.getElementById(id(s))
 const params={current:2,capacity:5000,soc:20,room:25,start:25,resistance:.07,load:.5,conductance:.14,step:2}
 const mint='#8cface',orange='#ffbf78',purple='#d4baff',light='#c1d8e3'
 let method=0,stage=0,h=initialStep
 const btn=(s,text,active=false)=>`<button id="${id(s)}" aria-pressed="${active}">${text}</button>`
 const dot=(x,y,c,r=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#092637" stroke-width="1.6"/>`
 const path=(pts,c,w=2,dash='',fill='none')=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}" fill="${fill}" stroke-linejoin="round"/>`
 const label=(x,y,t,c=light,anchor='middle')=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="${anchor}" font-size="15">${t}</text>`
 const x=f=>73+494*f
 function axes(min,max,unit,end){
  let g=label(10,18,unit,light,'start')
  for(let i=0;i<=4;i++){
   const y=246-i*51
   g+=path([[73,y],[567,y]],'#41606e',1)+label(63,y+5,(min+(max-min)*i/4).toFixed(2),light,'end')
  }
  for(let i=0;i<=2;i++)g+=label(x(i/2),269,end*i/2+' min')
  return g
 }
 function render(){
  const methods=areaMode?['Trapezoid','Simpson 1/3','Simpson 3/8']:['Euler','Heun','RK4']
  const switches=methods.map((m,i)=>btn('m'+i,m,i===method)).join('')
  let g,legend,body,steps,answer,caption
  if(!areaMode){
   const f=T=>.2925-.0525*(T-25),a=f(25),b=f(25+h*a/2),c=f(25+h*b/2)
   const mid1=25+h*a/2,mid2=25+h*b/2
   const points=[[[0,25]],[[0,25],[1,25+h*a]],[[0,25],[.5,mid1],[.5,mid2],[1,25+h*c]]][method]
   steps=points.length
   const final=stage===steps
   const end=solve(25,25,.0525,.2925,h,h)[1]
   const value=end[method+1]
   const ymax=25+Math.ceil(h*a*1.16*10)/10
   const y=T=>246-204*(T-25)/(ymax-25)
   const exact=t=>25+.78/.14*(1-Math.exp(-.0525*t))
   g=axes(25,ymax,'Temperature (°C)',h)
   g+=path(Array.from({length:101},(_,i)=>[x(i/100),y(exact(h*i/100))]),mint,3)
   const tags=['k₁','k₂','k₃','k₄']
   for(let j=0;j<Math.min(stage+1,steps);j++){
    const [u,T]=points[j],slope=f(T),active=j===stage
    if(j>0&&active)g+=path([[x(0),y(25)],[x(u),y(T)]],purple,2,'5 5')+path([[x(u),y(T)],[x(u),246]],light,1,'3 5')
    const l=Math.max(0,u-.18),r=method===0?1:Math.min(1,u+.24)
    const col=active?orange:'#93a7b4'
    if(!final)g+=path([[x(l),y(T+h*(l-u)*slope)],[x(r),y(T+h*(r-u)*slope)]],col,active?4:1.6)
    if(!final)g+=dot(x(u),y(T),col,active?6:4)
   }
   if(final){
    g+=path([[x(0),y(25)],[x(1),y(value)]],orange,3,'9 5')+dot(x(0),y(25),orange)+dot(x(1),y(end[4]),mint,8)+dot(x(1),y(value),orange)
    g+=label(553,y(value)-17,methods[method],orange,'end')
   }else{
    const [u,T]=points[stage]
    g+=label(x(u)+(u===1?-12:12),y(T)-17,tags[stage],orange,u===1?'end':'start')
   }
   legend=final?'Orange dashed · numerical step':'Orange · slope at the highlighted point'
   if(!final&&stage>0)legend+='   /   Purple · trial step'
   const [u,T]=points[Math.min(stage,steps-1)]
   caption='2 A example · f(T) = 0.2925 − 0.0525(T − 25)'
   const hints=[
    ['Start at 25°C. The slope tells us how fast the phone warms right now. Euler uses this one rate for the entire step.'],
    ['Measure the starting rate. Use it to predict a temperature at the end of the step.','Measure the slope at Euler’s predicted endpoint. The phone is warmer there, so cooling has increased.'],
    ['Measure the starting slope. Follow it for half a step to get a trial midpoint.','At the trial midpoint, measure a new slope. Use it from the original start to estimate the midpoint again.','Same time, different temperature. Measure this corrected midpoint slope and use it from the start for a full trial step.','Measure the slope at the trial endpoint. Now all four slopes are available.']
   ]
   const eq=method===0?'k₁':method===1?'(k₁ + k₂) / 2':'(k₁ + 2k₂ + 2k₃ + k₄) / 6'
   const where=['25',method===1?'25 + h k₁':'25 + h k₁ / 2','25 + h k₂ / 2','25 + h k₃']
   body=final?`<h2>Combine the slopes</h2><p>Use ${eq} as the average rate. Multiply by ${h} minutes and add the starting temperature.</p><div class="call">25 + ${h} × ${((value-25)/h).toFixed(8)}<br>≈ ${value.toFixed(7)} °C</div><small>Exact · ${end[4].toFixed(7)} °C<br>Absolute error · ${Math.abs(end[4]-value).toPrecision(3)} °C</small>`:
    `<h2>${tags[stage]} · ${u===0?'Starting point':u===1?'Trial endpoint':'Trial midpoint'}</h2><p>${hints[method][stage]}</p><div class="call">At ${u*h} min, T = ${T.toFixed(5)} °C<br>${tags[stage]} = f(${where[stage]}) = ${f(T).toFixed(6)} °C/min</div><small>${stage?'The trial point can lie off the exact curve. Its slope comes from the equation.':'Steeper means faster warming. The green curve shows the exact solution for comparison.'}</small>`
   answer=stage===steps?'Start over':stage===steps-1?'Show result →':'Next slope →'
  }else{
   const n=6,d=method+1,ref=heatArea(params,n),samples=ref.power,exact=heatArea(params,240).power
   steps=n/d
   const all=stage===steps
   const y=v=>246-255*v
   g=axes(0,.8,'Heat flow (W)',120)
   let sum=0
   for(let start=0;start<n;start+=d){
    if(!all&&start!==stage*d)continue
    const pts=[]
    for(let j=0;j<=60;j++){
     const u=j*d/60
     let val=0
     for(let k=0;k<=d;k++){
      let term=samples[start+k]
      for(let l=0;l<=d;l++)if(l!==k)term*=(u-l)/(k-l)
      val+=term
     }
     pts.push([x((start+u)/n),y(val)])
    }
    g+=path([[x(start/n),246],...pts,[x((start+d)/n),246]],orange,2,'','#ffbd782b')
    const weights=[[1,1],[1,4,1],[1,3,3,1]][method]
    sum+=weights.reduce((v,w,i)=>v+w*samples[start+i],0)*1200*[.5,1/3,3/8][method]
    if(!all)weights.forEach((w,i)=>g+=label(x((start+i)/n),y(samples[start+i])-13,'×'+w,orange))
   }
   g+=path(exact.map((v,i)=>[x(i/240),y(v)]),mint,2.5,'6 4')
   samples.forEach((v,i)=>g+=dot(x(i/n),y(v),all||i>=stage*d&&i<=stage*d+d?orange:light))
   legend='Orange · fitted area and sample weights'
   caption='2 A example · 6 intervals × 1,200 seconds'
   body=all?`<h2>Add all ${steps} panels</h2><p>Power in watts multiplied by time in seconds gives heat in joules.</p><div class="call">${methods[method]} · ${sum.toFixed(3)} J<br>Exact · ${ref.exact.toFixed(3)} J</div><small>Absolute error · ${Math.abs(sum-ref.exact).toFixed(3)} J</small>`:
   `<h2>Panel ${stage+1} of ${steps} · ${stage*d*20}–${(stage+1)*d*20} min</h2><p>${['Join two points with a straight line. The average height times the width gives the trapezoid area.','Fit a parabola through three samples. The midpoint gets four times the weight of either endpoint.','Fit a cubic through four samples. Each interior sample gets three times the weight of an endpoint.'][method]}</p><div class="call">${['Δ(q₀ + q₁) / 2','Δ(q₀ + 4q₁ + q₂) / 3','3Δ(q₀ + 3q₁ + 3q₂ + q₃) / 8'][method]}<br>Panel area ≈ ${sum.toFixed(3)} J</div><small>Read q from left to right within the highlighted group. Δ is 1,200 seconds. Adjacent groups share an endpoint.</small>`
   answer=all?'Start over':stage===steps-1?'Add areas →':'Next panel →'
  }
  left.innerHTML=`<div class="lessonBtns">${switches}</div><small>${caption}</small><svg viewBox="0 0 600 283" role="img" aria-label="${methods[method]} graphical walkthrough">${g}</svg><small><span style="color:${mint}">Green · exact</span> &nbsp; ${legend}</small>`+(areaMode?'':`<div class="lessonBtns"><small>Step size</small>${[2,5,10].map(v=>btn('h'+v,v+' min',v===h)).join('')}</div>`)
  right.innerHTML=body+`<div class="lessonBtns"><button id="${id('prev')}" ${!stage?'disabled':''}>Back</button><button class="forward" id="${id('forward')}">${answer}</button></div>`+(exitLesson?btn('exit','Return to error comparison'):'')
  const redraw=fn=>()=>{fn();render()}
  methods.forEach((_,i)=>get('m'+i).onclick=redraw(()=>{method=i;stage=0}))
  if(!areaMode)[2,5,10].forEach(v=>get('h'+v).onclick=redraw(()=>{h=v;stage=0}))
  get('prev').onclick=redraw(()=>stage=Math.max(0,stage-1))
  get('forward').onclick=redraw(()=>stage=(stage+1)%(steps+1))
  if(exitLesson)get('exit').onclick=exitLesson
 }
 render()
}

function openLesson(area){
 el('learnSlopes').setAttribute('aria-pressed',String(!area))
 el('learnAreas').setAttribute('aria-pressed',String(area))
 graphLesson(el('learnGraph'),el('learnText'),'learn',area)
}
el('learnSlopes').onclick=()=>openLesson(false)
el('learnAreas').onclick=()=>openLesson(true)
openLesson(false)
