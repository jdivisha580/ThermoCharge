function solve(start, ambient, k, heat, duration, step) {
  // Minutes, degrees Celsius. heat is a constant temperature rise rate.
  const f = y => heat - k*(y-ambient)
  let e=start, h=start, r=start, rows=[]
  for(let t=0;;){
    const exact=start+f(start)*(-Math.expm1(-k*t))/k
    rows.push([t,e,h,r,exact])
    if(t>=duration) return rows
    const dt=Math.min(step,duration-t)
    e+=dt*f(e)
    const slope=f(h)
    h+=dt*(slope+f(h+dt*slope))/2
    const a=f(r), b=f(r+dt*a/2), c=f(r+dt*b/2), d=f(r+dt*c)
    r+=dt*(a+2*b+2*c+d)/6
    t+=dt
  }
}
function phone({room,start,current,resistance,load,conductance,capacity,soc,step}){
  const watts=current**2*resistance+load
  const minutes=60*capacity/1000*(1-soc/100)/current
  return {watts,minutes,rows:solve(start,room,60*conductance/160,60*watts/160,minutes,step)}
}
if(typeof module!=='undefined') module.exports={solve,phone}

function integrate(y,h){
  const n=y.length-1
  if(n<6 || n%6) throw Error('Use a positive multiple of six intervals for all three rules')
  let trap=0,third=0,eighth=0
  for(let i=0;i<n;i++) trap+=h*(y[i]+y[i+1])/2
  for(let i=0;i<n;i+=2) third+=h*(y[i]+4*y[i+1]+y[i+2])/3
  for(let i=0;i<n;i+=3) eighth+=3*h*(y[i]+3*y[i+1]+3*y[i+2]+y[i+3])/8
  return [trap,third,eighth]
}
function heatArea(p,n){
  const {minutes,watts}=phone(p)
  const seconds=minutes*60, tau=160/p.conductance
  const initial=p.conductance*(p.start-p.room)
  const power=Array.from({length:n+1},(_,i)=>watts+(initial-watts)*Math.exp(-seconds*i/n/tau))
  const exact=watts*seconds-(initial-watts)*tau*Math.expm1(-seconds/tau)
  return {power,exact,minutes,areas:integrate(power,seconds/n)}
}
if(typeof module!=='undefined') Object.assign(module.exports,{integrate,heatArea})
