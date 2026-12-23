// Visuals share the game's clock so speed, pause and backgrounding apply
// to every card in a deal. Only the match engine changes either hand.
function cardMotion(){
 return db.settings.Reduced||matchMedia('(prefers-reduced-motion: reduce)').matches?0:db.settings.Motion/100
}
function travelCards(){
 const strength=cardMotion(),steps=[]
 let total=0
 function add(delay,duration,update){
  total=Math.max(total,delay+duration)
  steps.push(ms=>update(Math.max(0,Math.min(1,(ms-delay)/duration))))
 }
 function fly(from,to,src,flip,delay,duration,angle,trail=null){
  const layer=document.createElement('div')
  layer.className='traveler'
  layer.setAttribute('aria-hidden','true')
  const face=new Image()
  face.src=src
  layer.append(face)
  if(flip){
   const back=new Image()
   back.src=cardBack(trail===null?db.cardSkin:g.pipSkin)
   layer.append(back)
  }
  const target=to.getBoundingClientRect()
  const width=to.offsetWidth,height=to.offsetHeight
  const x=target.left+target.width/2-width/2,y=target.top+target.height/2-height/2
  const dx=from.left+from.width/2-width/2-x,dy=from.top+from.height/2-height/2-y
  Object.assign(layer.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px'})
  root.append(layer)
  const paint=trail===null?null:trailLayer(root,trail)
  const path=u=>[x+width/2+(1-u)**2.6*dx,
   y+height/2+(1-u)**2.6*dy-Math.min(42,innerHeight*.052)*Math.sin(Math.PI*u)*strength]
  add(delay,duration,t=>{
   if(paint)paint(t,path,strength)
   const u=1-(1-t)**2.6,arc=Math.sin(Math.PI*t)*strength
   const turn=Math.min(1,Math.max(0,(t-.08)/.72))
   const yaw=flip?180*(1-turn*turn*(3-2*turn)):0
   const scale=1+(from.width/width-1)*(1-u)+arc*.09
   const lift=Math.min(42,innerHeight*.052)*arc
   const drop=Math.sin(Math.PI*Math.max(0,t-.8)*5)*2*strength
   layer.style.visibility=t===0?'hidden':'visible'
   layer.style.transform='perspective(850px) translate3d('+((1-u)*dx)+'px,'+((1-u)*dy-lift+drop)+'px,0) rotateZ('+(arc*angle)+'deg) rotateY('+yaw+'deg) scale('+scale+')'
   layer.style.boxShadow='0 '+(3+arc*12)+'px '+(5+arc*14)+'px #10102c55'
  })
 }
 function settle(node,dx,dy,scale,delay){
  node.style.transition='none'
  add(delay,330,t=>{
   const k=(1-t)**3
   node.style.transform='translate('+dx*k+'px,'+dy*k+'px) scale('+(1+(scale-1)*k)+')'
  })
 }
 function run(done){
  busy=true
  const frame=t=>steps.forEach(fn=>fn(t*total))
  frame(0)
  schedule(total*(.72+.28*strength),()=>{busy=false;done()},frame)
 }
 return {fly,settle,run}
}
function dealCards(){
 if(!cardMotion())return
 const animation=travelCards(),pile=$('.back').getBoundingClientRect(),rival=$('.rival i')
 hush()
 g.greeted=null
 $('.choices').style.visibility='hidden'
 const backs=[...rival.children]
 const hand=[...document.querySelectorAll('.hand .card')]
 for(const [i,slot] of hand.entries()){
  const target=backs[i]
  target.style.visibility='hidden'
  animation.fly(pile,target,cardBack(g.pipSkin),false,i*165,410,-8)
  slot.style.visibility='hidden'
  animation.fly(pile,slot,slot.firstChild.src,true,i*165+75,510,8)
 }
 const top=$('.center .card')
 top.style.visibility='hidden'
 animation.fly(pile,top,top.firstChild.src,true,hand.length*165,460,-8)
 animation.run(render)
}
function moveCard(action,x){
 const player=!g.p,playing=action==='play',taking=action==='take'
 if(taking?!g.rewards.includes(x):playing?g.phase!=='play'||!g.moves.includes(x):!g.canPass)return
 const hand=$('.hand'),top=$('.center .card'),pile=$('.back')
 const cards=[...hand.children],index=g.hand.indexOf(x)
 const origin=taking?$('.prize[data-a=take'+x+']'):playing?(player?cards[index]:$('.rival img:last-child')):pile
 const from=(origin.offsetWidth?origin:top).getBoundingClientRect()
 const positions=cards.map(el=>el.getBoundingClientRect())
 const scroll=hand.scrollLeft
 if(playing)g.topSkin=player?db.cardSkin:g.pipSkin
 fx(1)
 g[action](x)
 if(g.phase==='done')finish(g)
 function complete(){
  render()
  if(g.paid)fx(3)
 }
 if(!cardMotion())return complete()
 const animation=travelCards()
 if(playing){
  // Keep the previous discard in place under the incoming card.
  hush()
  $('.choices').style.visibility='hidden'
  if(player){
   origin.style.visibility='hidden'
   if(hand.scrollWidth<=hand.clientWidth&&cards.length>1){
    const gap=positions[1].left-positions[0].left
    cards.forEach((el,i)=>{
     if(i===index)return
     const offset=(i<index?1:-1)*gap/2
     el.style.left=offset+'px'
     animation.settle(el,-offset,0,1,170)
    })
   }
  }
  if(!player)origin.style.visibility='hidden'
  animation.fly(from,top,deckArt.front(x.c,x.v,db.settings.Symbols,g.topSkin),!player,0,player?560:640,player?-7:9,player?db.trail:g.pipTrail)
 }else{
  busy=true;render()
  const row=$('.hand')
  row.scrollLeft=player?row.scrollWidth:scroll
  const target=player?row.lastElementChild:$('.rival img:last-child')
  if(player){
   if(!taking||positions[0]?.width){
   const next=[...row.children].map(el=>el.getBoundingClientRect())
   positions.forEach((r,i)=>{
    const b=next[i]
    animation.settle(row.children[i],r.left-b.left+(r.width-b.width)/2,r.top-b.top+(r.height-b.height)/2,r.width/b.width,0)
   })
   }
   target.style.visibility='hidden'
  }
  if(!target.offsetWidth){busy=false;complete();return}
  target.style.visibility='hidden'
  animation.fly(from,target,player?target.firstChild.src:cardBack(g.pipSkin),player&&!taking,0,530,7)
 }
 animation.run(complete)
}

// A six deals five candidates. Only take() commits the selected reward.
function revealSpecial(){
 busy=false
 render()
 if(!g.p)fx(3)
 const cards=[...document.querySelectorAll('.prize')]
 if(!cardMotion())return
 const animation=travelCards(),source=$('#die').getBoundingClientRect()
 const size=source.width*.55
 const start={left:source.left+(source.width-size)/2,top:source.top+(source.height-size)/2,width:size,height:size}
 if(g.face===6)stars($('#die'))
 cards.forEach((card,i)=>{
  card.style.visibility='hidden'
  animation.fly(start,card,card.firstChild.src,true,i*105,540,(i-(cards.length-1)/2)*8)
 })
 animation.run(()=>{
  render()
 })
}
