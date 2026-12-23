// Each trail follows the actual card path on the match clock.
const dustShapes=[
 'M0 -10L3 -3L10 0L3 3L0 10L-3 3L-10 0L-3 -3Z',
 'M-8 0A8 8 0 1 0 8 0A8 8 0 1 0 -8 0M-4 -3L-2 -5',
 'M0 -11Q-15 6 0 9Q15 6 0 -11',
 'M-9 -5L0 -10L9 -5V5L0 10L-9 5Z',
 'M-8 8Q-12 -8 10 -10Q9 12 -8 8M-8 8L3 -3',
 'M0 -10V10M-9 -5L9 5M-9 5L9 -5',
 'M-10 5L-1 -7L10 -3L1 1L5 5Z',
 'M0 10Q-11 3 -2 -5L0 0L4 -12Q12 5 0 10',
 'M4 -10A10 10 0 1 0 10 4Q-5 5 4 -10',
 'M-10 -5L-4 -1L0 -9L4 -1L10 -5L7 6H-7Z',
 'M-10 -3L-5 -9H5L10 -3L0 10Z'
]
function trailLayer(host,id){
 const {a,b}=cardStyles[id]
 const sample=host.classList.contains('sample')
 const group=document.createElementNS('http://www.w3.org/2000/svg','svg')
 group.setAttribute('class','ribbon')
 group.setAttribute('aria-hidden','true')
 const strands=id===10?['#ff93e4','#ffc849','#70ffda','#82cfff']:[a,b]
 group.innerHTML=strands.map((c,i)=>`<polyline fill="none" stroke="${c}" stroke-width="${id===10?3:i?3:6}" stroke-linecap="round"/>`).join('')+
  Array.from({length:13},(_,i)=>`<path d="${dustShapes[id]}" fill="${[1,5].includes(id)?'none':i%2?a:b}" stroke="${i%2?b:'#fff5d0'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`).join('')
 host.append(group)
 const lines=group.querySelectorAll('polyline'),particles=group.querySelectorAll('path')
 return function paint(t,point,intensity=1){
  const fade=Math.min(1,(1-t)*4,t*12)
  group.style.opacity=fade*intensity
  lines.forEach((line,i)=>{
   const points=[]
   for(let k=0;k<=20;k++){
    const s=sample?t*k/20:Math.max(0,t-.4+.02*k),[x,y]=point(s)
    const sway=id===10?5*i-8:Math.sin(s*(12+id)+i*Math.PI)*5
    points.push((x+sway)+','+(y+sway*.6))
   }
   line.setAttribute('points',points.join(' '))
   line.style.opacity=.68
  })
  particles.forEach((p,i)=>{
   const born=i*.054,age=(t-born)/(sample ? .95 : .45)
   if(age<=0||age>=1){p.style.opacity=0;return}
   const [x,y]=point(born),side=(i%2?1:-1)*(10+i%4*6)
   const radius=(.48+.22*(i%3))*Math.sin(age*Math.PI)
   p.style.opacity=1-age*.6
   p.setAttribute('transform',`translate(${x+side*age} ${y-25*age+Math.sin(i*4)*12}) rotate(${side*age*3}) scale(${radius})`)
  })
 }
}
function previewTrail(id){
 const host=$('.sample'),paint=trailLayer(host,id)
 const show=t=>{
  const w=host.clientWidth,h=host.clientHeight
  paint(t,u=>[w*(.04+.92*u/.72),h*(.54+.18*Math.cos(u*Math.PI*2/.72))])
 }
 const still=()=>show(.72)
 still()
 if(cardMotion())schedule(1450,still,t=>show(t*.72))
}
