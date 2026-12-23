const $=q=>document.querySelector(q),root=$('main'),modal=$('dialog')
let page='home',paused=false,g,busy=false,elapsed=0,job,sel=0,filter=-1,preview=1,highlight,clockTime=performance.now()
function btn(a,label,cls='',disabled=false){return `<button data-a="${a}" class="${cls}" ${disabled?'disabled':''}>${label}</button>`}
const die=(action='spin')=>btn(action,'','dice').replace('<button','<button id="die" aria-label="Roll dice"')
function go(p){page=p;elapsed=0;job=null;busy=false;render()}
function head(title){
 const live=page==='match'&&!g.paid
 const bank=live?`<b class="retries" title="Your saved rerolls" aria-live="polite"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10A8 8 0 0 1 18 6L21 9M21 3V9H15M20 14A8 8 0 0 1 6 18L3 15M3 21V15H9"/></svg>Rerolls <span>${g.rerolls[0]}</span></b>`:''
 return `<header><div>${live?btn('pause','Ⅱ Pause')+btn('guide','Dice guide','guideButton'):btn('home','‹ Home')}</div><strong>${title}</strong><div class="balances">${bank}<b class="gold">${db.coins+(live?g.earned:0)}</b></div></header>`
}
function guide(){
 const pips=['4','08','048','0268','02468','023568']
 return '<div class="guide"><h3>Roll card rewards</h3>'+pips.map((dots,i)=>
  `<div><svg viewBox="0 0 30 30" role="img" aria-label="Roll ${i+1}">${[...dots].map(n=>`<circle cx="${7+n%3*8}" cy="${7+Math.floor(n/3)*8}" r="3"/>`).join('')}</svg>${powers[i+1]}</div>`
 ).join('')+'</div>'
}
function prizeCards(){
 return g.rewards.map(v=>{
  const src=deckArt.front(v==='Wild'?4:g.top.c,v,db.settings.Symbols,g.p?g.pipSkin:db.cardSkin)
  const note={Lucky:'+5 coins',Double:'2× coins',Wild:'Pick color',Reroll:'Save retry',Star:'+10 coins'}
  return btn('take'+v,`<img src="${src}" alt="Take ${v}. ${effects[v]}" draggable="false">${g.face===6?'<span>'+note[v]+'</span>':''}`,'card prize',!!g.p)
 }).join('')
}
function card(x,i){
 let active=i!=null,wild=x.v==='Wild'&&active
 const name=(wild?'Wild':colors[x.c]+' '+x.v)+(active&&specials.includes(x.v)?', plays on any color':'')
 const src=deckArt.front(wild?4:x.c,x.v,db.settings.Symbols,active?db.cardSkin:g.topSkin)
 return btn('play'+i,`<img src="${src}" alt="${name}" draggable="false">`,'card',!active||busy||g.p||g.phase!=='play'||!g.moves.includes(x))
}
function render(){
 elapsed=0;highlight=null
 const s=db.settings,f=items[sel]
 document.body.className=page+(s.Reduced||!s.Motion?' still':'')+(s.Bold?' bold':'')
 document.body.style.setProperty('--font',s.Text/100+'rem')
 document.body.style.setProperty('--lift',-s.Motion*.08+'px')
 let id=db.die,n=preview,html=''
 if(page==='home')html=`<header><b class="gold">${db.coins}</b>${btn('settings','Settings')}</header>
 <section><h1>Dice <em>Wild!</em></h1><p class="tag">Roll. Match. Discover.</p>
 <div class="duo">${die()}${pet()}</div><b>${items[db.pet].name}</b>
 ${btn('start','Play','primary wide')}<div class="row">${btn('vault','Dice Vault')}${btn('dice','Collection')}${btn('studio','Card studio')}${btn('pets','My Companion')}</div></section>`
 if(page==='studio')html=styleRoom()
 if(page==='start')html=head('Play')+`<section><h2>Pick your pace</h2>${levels.map((l,i)=>btn('level'+i,l,'wide '+(!i?'primary':''))).join('')}<p>Match the color or number. Play all your cards first!</p>${btn('help','How to play')}</section>`
 if(page==='match'){
 if(g.pipSkin==null){g.pipSkin=otherStyle(db.cardSkin);g.pipTrail=otherStyle(db.trail)}
 n=g.face
 if(g.paid)html=head('Match complete')+`<section>${pet()}<h2>${g.p?'Good game, Dante!':'You won, Dante!'}</h2><p>+ ${g.earned} coins ${db.games===1?'• includes 100 first game bonus':''}</p>${btn('start','Play again','primary')}${btn('vault','Dice Vault')}</section>`
 else{
 let wait=busy||g.p,play=g.phase==='play',roll=g.phase==='roll',prize=g.phase==='prize'
 const rolling=roll||prize,show=prize&&!busy,choice=show&&n===6
 const reverse=id=>`<img src="${cardBack(id)}" alt="" draggable="false">`
 const count=g.h[1].length
 const rival=`<div class="rival"><b>Pip • ${count} ${count===1?'card':'cards'}</b><i aria-hidden="true" style="--columns:${Math.min(count,12)}">${reverse(g.pipSkin).repeat(count)}</i></div>`
 const keep=n===4?'Save reroll':'Keep '+powers[n]
 const retry=!wait&&g.canReroll?btn('reroll',n===4?'Free reroll':'Reroll','retry'):''
 const actions=roll?btn('roll','Roll','primary'):prize?(choice?prizeCards():btn('take'+powers[n],keep,'primary')):play?
  (g.canPass?btn('draw',g.draws?'Draw again':'Draw one','primary')+btn('pass','Pass'):g.draws?btn('end','End turn'):''):
  colors.map((c,i)=>btn('color'+i,c,'c'+i)).join('')
 const status=show?(choice?(g.p?'Pip is choosing…':'Choose a special card'):n+' • '+effects[powers[n]]):!busy&&g.phase==='color'?'Choose a color':''
 html=head(levels[g.level])+(rolling&&!choice?guide():'')+`<section class="board${choice?' six':''}">${rival}
 <div class="row center">${choice?'':show?prizeCards():card(g.top)}${rolling?die('roll')+retry:btn('draw',reverse(db.cardSkin)+'<span>Draw</span>','back',wait||!g.canPass)}</div>
 <div class="row coach">${pet()}<div class="speech" aria-live="polite" hidden><b id="hint"></b></div>${status?'<span class="rollStatus">'+status+'</span>':''}</div>
 <div class="row choices${choice?' selection':''}">${wait&&!choice?'':actions}
 ${!wait&&play&&g.hand.length===1&&!g.voice?btn('wild','DANTE WILD!','primary'):''}</div>
 <div class="hand">${g.h[0].map(card).join('')}</div></section>`
 }
 }
 if(page==='vault'){
 id=6;n=db.pending?.face||1
 html=head('Dice Vault')+`<section><h2>Mystery roll</h2><div class="plinth">${die('buy')}</div>
 ${busy?btn('skip','Skip reveal'):btn('buy','Open • '+pay.price+' coins','primary',db.coins<pay.price)}
 <p>Each roll gives 10 points or 25 for a repeat.<br>New finds first within each rarity.</p>
 <div class="rates">${tiers.map((t,i)=>'<span>'+t+' <b>'+odds[i]/10+'%</b></span>').join('')}</div></section>`
 }
 if(page==='album'||page==='reward'){
 let reward=page==='reward',owned=db.owned.includes(sel),list=items.filter(x=>x.pet===f.pet),shown=list.filter(x=>filter<0||x.t===filter)
 id=sel
 html=head(reward?'Your find':'Collection')+`<section>
 ${reward?'':`<div>${btn('dice','Dice skins',!f.pet?'primary':'')}${btn('pets','Companions',f.pet?'primary':'')}${btn('studio','Card studio')}</div>
 <label>${list.filter(x=>db.owned.includes(x.id)).length} / ${list.length} found <select id="filter">${['All rarities',...tiers].map((t,i)=>'<option '+(filter===i-1?'selected':'')+'>'+t+'</option>').join('')}</select></label>`}
 ${f.pet?pet(sel):die()}<h2>${f.name}</h2><b>${tiers[f.t]} • ${f.pet?'Companion':'Dice skin'}</b>
 <p>${reward?'+'+db.pending.points+' points • ':''}${db.points} crafting points</p>
 <div>${btn(f.pet?'pat':'spin',f.pet?'Wave':'Roll')}${owned?btn('equip',db[f.pet?'pet':'die']===sel?'Equipped':'Equip','primary',db[f.pet?'pet':'die']===sel):btn('craft','Craft • '+f.cost,'primary',db.points<f.cost)}${reward?btn('vault','Collect'):''}</div>
 ${reward?'':'<div class="shelf">'+shown.map(x=>btn('item'+x.id,(db.owned.includes(x.id)?'✓ ':'')+x.name,x.id===sel?'chosen':'')).join('')+'</div>'}</section>`
 }
 if(page==='settings'){
 let names={Master:'Master volume',Music:'Music',Effects:'Sound effects',Chirps:'Companion sounds',Motion:'Animation intensity',Reduced:'Reduced motion',Hints:'Hint delay',Text:'Text size',Bold:'High contrast cards',Speed:'Game speed',Symbols:'Stronger card patterns'}
 html=head('Settings')+'<section>'+Object.keys(defaults).map(k=>`<label>${names[k]} ${typeof s[k]==='boolean'?`<input id="${k}" type="checkbox" ${s[k]?'checked':''}>`:`<select id="${k}">${(k==='Hints'?[0,5,10,15,30]:k==='Speed'?[60,100,150]:k==='Text'?[90,100,115,130]:[0,20,40,60,80,100,s[k]].filter((x,i,a)=>a.indexOf(x)===i).sort((a,b)=>a-b)).map(v=>`<option value="${v}" ${s[k]===v?'selected':''}>${v?v+(k==='Hints'?' s':'%'):'Off'}</option>`).join('')}</select>`}</label>`).join('')+`<div>${btn('export','Export save')}${btn('import','Import save')}<input type="file" hidden id="file" accept=".json"></div></section>`
 }
 root.innerHTML=html
 if(page==='studio')previewTrail(viewedTrail)
 if($('.coach')){
  $('.coach').classList.add(g.phase==='roll'||busy?'watch':'look')
  if(!busy&&g.phase==='play'&&g.greeted!==g.turn){
   g.greeted=g.turn
   speak(g.p?'Pip’s turn!':g.chain?'Your turn again!':g.canPass?'Your turn! Draw or pass?':'Your turn, Dante!')
  }
 }
 if(page==='match'&&g.paid&&!g.p)wave(true)
 if(page==='reward'||page==='match'&&g.paid)stars($('section'))
 if($('.hand')&&!g.p&&!busy){
 const hand=$('.hand'),valid=$('.hand button:enabled')
 if(g.draws)hand.scrollLeft=hand.scrollWidth
 else if(valid&&valid.getBoundingClientRect().right>hand.getBoundingClientRect().right)hand.scrollLeft=valid.offsetLeft-hand.clientWidth/2
 }
 if($('#die')){
 mount(id,n)
 $('#die').classList.toggle('shimmer',id===7||id===6)
 if(page==='match')$('#die').disabled=!!(busy||g.p||g.phase!=='roll')
 if(page==='vault')$('#die').disabled=busy||db.coins<pay.price
 }
 if(page==='match'&&g.p&&!g.paid&&!busy)schedule(850,()=>act(...decide(g)))
}
function schedule(duration,done,animate){job={duration,done,animate,time:0}}
function tumble(n,done,vault=false){
 busy=true;render();fx(0,skin);if(skin>=4)stars($('#die'))
 const strength=cardMotion()
 schedule(strength?(vault?2500:1050):220,done,t=>{
 let u=Math.min(1,t*(vault?1.9:1)),split=vault?Math.max(0,t-.71)/.29:0
 pose(n,1-(1-u)*Math.sqrt(strength),split*strength,vault?Math.max(0,Math.min(1,(t-.51)*6,1-split))*strength:0)
 if(vault&&t>.54&&strength)$('#die').style.filter='drop-shadow(0 0 '+(t-.54)*62+'px #ffe797)'
 })
}
function reveal(){busy=false;sel=db.pending.id;fx(3);go('reward')}
function act(a,x){
 if(busy||g.paid)return
 if(a==='roll'||a==='reroll'){
 if(a==='roll'?g.phase!=='roll':!g.canReroll)return
 g[a]();tumble(g.face,revealSpecial);return
 }
 if(a==='take'&&x==='Reroll'&&g.rewards.includes(x)){
 const owner=g.p
 g.take(x);render()
 if(!owner)fx(3)
 return
 }
 if(a==='play'||a==='draw'||a==='take')return moveCard(a,x)
 g[a](x)
 render()
}
function stars(target){
 if(db.settings.Reduced||!db.settings.Motion)return
 for(let i=0;i<12;i++){
 let star=document.createElement('i'),angle=i*Math.PI/6
 star.className='spark'
 star.style.setProperty('--x',Math.cos(angle)*24+'vmin')
 star.style.setProperty('--y',Math.sin(angle)*24+'vmin')
 star.style.animationDelay=(i%3)*.13+'s'
 target.append(star);star.onanimationend=()=>star.remove()
 }
}
function wave(twirl=false){
 let p=$('.pet');if(!p)return
 p.classList.remove('wave','twirl');void p.offsetWidth
 p.classList.add('wave')
 if(twirl&&cardMotion()>.4)p.classList.add('twirl')
}
function popup(html){
 document.body.classList.add('paused');paused=true;sound?.pause();music();modal.innerHTML=html;modal.showModal()
}
function resume(){document.body.classList.remove('paused');paused=false;modal.close();music()}
modal.oncancel=e=>{e.preventDefault();resume()}
document.onclick=e=>{
 const a=e.target.closest('button')?.dataset.a
 if(!a)return
 if(a==='resume'||a==='quit'){resume();if(a==='quit')go('home');return}
 if(paused)return
 music()
 if(a==='pause'){popup(btn('resume','Resume','primary')+btn('quit','Leave match'));return}
 if(a==='guide')return popup(guide()+btn('resume','Back to game','primary'))
 if(a==='skip'&&page==='vault'&&busy)return reveal()
 if(busy&&page!=='home'&&page!=='album'&&page!=='reward')return
 if(a==='pat'){if(page==='match'&&!g.p&&!g.paid)render();wave(true);fx(2);return}
 if(a==='spin'){if(!busy){preview=random(6)+1;tumble(preview,()=>{busy=false;pose(preview)})}return}
 if(page==='reward'){delete db.pending;save()}
 if(['home','start','settings','vault'].includes(a))return go(a)
 if(a==='help')return popup('<h2>How to play</h2><p>Match a color, number or card name. Play one card per turn. No match? Keep drawing one at a time or pass. Empty your hand to win.</p><p>Skip gives a fresh turn. Play Roll to win a special card for later. Reroll stays outside your hand. Use it after seeing a roll to replace that prize once. Other specials play on any color. Wild lets you pick the next color.</p>'+guide()+specials.map(v=>'<div>'+v+' • '+effects[v]+'</div>').join('')+btn('resume','Got it'))
 if(a.startsWith('level')){g=new Match(+a.at(-1));go('match');return dealCards()}
 if(page==='match'&&!g.p&&!g.paid){
 if(a==='wild'){g.voice=true;render();wave();stars($('.pet'));fx(3);return}
 if(a.startsWith('play'))return act('play',g.hand[+a.slice(4)])
 if(a.startsWith('color'))return act('choose',+a.at(-1))
 if(a.startsWith('take'))return act('take',a.slice(4))
 if(['draw','roll','reroll','pass','end'].includes(a))return act(a)
 }
 if(a==='buy'&&buy(db)){save();return tumble(db.pending.face,reveal,true)}
 if(a==='studio')return showStudio()
 if(page==='studio'&&a!=='dice')return studioAction(a)
 if(a==='pets'||a==='dice'){sel=a==='pets'?db.pet:db.die;filter=-1;return go('album')}
 if(a.startsWith('item')){sel=+a.slice(4);return go('album')}
 if(a==='craft'){craft(db,items[sel]);save();fx(3);render()}
 if(a==='equip'){db[items[sel].pet?'pet':'die']=sel;save();go(page==='reward'?'home':'album')}
 if(a==='export'){let link=document.createElement('a');link.download='DiceWild.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(db)]));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)}
 if(a==='import')$('#file').click()
}
document.onchange=async e=>{
 let el=e.target,k=el.id
 if(k==='file'){
 try{let incoming=parse(await el.files[0].text());if(confirm('Replace your Dice Wild progress?')){db=incoming;save();music();db.pending?reveal():go('home')}}catch{alert('Could not read this Dice Wild save.')}
 el.value='';return
 }
 if(k==='filter'){job=null;busy=false;filter=el.selectedIndex-1;sel=items.find(x=>x.pet===items[sel].pet&&(filter<0||filter===x.t)).id;render();return}
 if(Object.hasOwn(defaults,k)){db.settings[k]=el.type==='checkbox'?el.checked:+el.value;save();music();render()}
}
function speak(message){
 $('#hint').textContent=message
 $('.speech').hidden=false
}
function hush(){
 if($('.speech'))$('.speech').hidden=true
 $('.pet')?.classList.remove('point')
 highlight?.classList.remove('glow')
 highlight=null
}
function hint(){
 if(!highlight&&elapsed>=2300&&!$('.speech').hidden)hush()
 let delay=db.settings.Hints*1000
 if(!delay||elapsed<delay)return; if(highlight){if(elapsed>=delay*2)highlight.classList.add('glow');return}
 let [a,x]=decide(g),key=a==='play'?'play'+g.hand.indexOf(x):a==='choose'?'color'+x:a==='take'?'take'+x:a
 if(!highlight){
 highlight=$('[data-a="'+key+'"]')
 speak({roll:'Let’s roll!',draw:'Draw one or pass',take:g.canReroll?'Keep it or reroll?':x==='Reroll'?'Tap Reroll to save it!':'Tap '+x+' to keep it!',choose:'Pick a color',play:'Try '+(x?.v==='Wild'?'Wild':colors[x?.c]+' '+x?.v)}[a])
 $('.pet').classList.add('point')
 let box=highlight.getBoundingClientRect(),petBox=$('.pet').getBoundingClientRect()
 let angle=Math.atan2(box.y+box.height/2-petBox.y-petBox.height/2,box.x+box.width/2-petBox.x-petBox.width/2)
 $('.pet').style.setProperty('--aim',angle+'rad')
 }
 if(elapsed>=delay*2)highlight?.classList.add('glow')
}
let quietTime=0
function tick(now){
 let dt=Math.min(80,now-clockTime);clockTime=now
 if(!paused&&!document.hidden){
 // Only celebrate during downtime, never during a hint, a roll or a play.
 if(!job&&(page==='home'||page==='match'&&!g.p&&!g.paid&&!highlight)){
  quietTime+=dt
  if(quietTime>=14500){
   quietTime=0
   if(cardMotion()>.4)wave(true)
  }
 }else quietTime=0
 if(job){
 let j=job;j.time+=dt*db.settings.Speed/100;let t=Math.min(1,j.time/j.duration)
 j.animate?.(t);if(t===1){job=null;j.done()}
 }else if(page==='match'&&!g.p&&!g.paid){elapsed+=dt;hint()}
 }
 requestAnimationFrame(tick)
}
document.onvisibilitychange=()=>{music();if(document.hidden)sound?.pause()}
$('#warning').hidden=!volatile
db.pending?reveal():render()
requestAnimationFrame(tick)

