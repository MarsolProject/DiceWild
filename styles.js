// Cosmetic IDs stay separate from the Vault pool. Append new entries to keep saves stable.
const cardStyles=[
 ['Dice Wild',0,0,'Starfall','#271657','#6741be','#ffe77a','#7aeaff'],
 ['Cherry Fizz',0,40,'Berry Bubbles','#8b114b','#f65479','#ffdf87','#ffaac7'],
 ['Tide Pool',0,40,'Sea Spray','#074079','#00aebb','#7cffff','#fed77e'],
 ['Honey Hop',1,65,'Honey Drops','#743711','#ec8219','#ffeb75','#fffbca'],
 ['Fern Hollow',1,65,'Leaf Dance','#123d39','#299356','#c0fb65','#91f3d4'],
 ['Snow Palace',2,100,'Ice Crystals','#253980','#6b8fea','#a0f8ff','#fffaff'],
 ['Rocket Club',2,100,'Jet Stream','#1b164b','#443fa9','#fa6968','#83f5ff'],
 ['Dragon Fire',3,150,'Embers','#471632','#bc3023','#ffad30','#ffef80'],
 ['Moon Garden',3,150,'Moon Dust','#31175e','#946ad8','#ffe592','#efaeff'],
 ['Sun Crown',4,225,'Golden Rays','#34204c','#8d3765','#ffc637','#fff2aa'],
 ['Prism Vale',5,300,'Prism Ribbon','#192154','#3071af','#69ffdc','#ff93ee']
].map(([name,t,price,trail,ink,light,a,b],id)=>({id,name,t,price,trail,ink,light,a,b}))

function purchaseStyle(s,id){
 const entry=cardStyles[id]
 if(!entry||!Number.isInteger(id)||s.cards.includes(id)||s.coins<entry.price)return false
 s.coins-=entry.price
 s.cards.push(id)
 return true
}
function setStyle(s,type,id){
 if(!['cardSkin','trail'].includes(type)||!s.cards.includes(id))return false
 s[type]=id
 return true
}
function otherStyle(id){
 const pick=random(cardStyles.length-1)
 return pick>=id?pick+1:pick
}

// The medal on each card back is drawn in a 100-unit square.
function medal(id){
 const designs=[
 '',
 '<path d="M23 66Q64 40 55 10Q71 41 77 60" stroke="#84fd90" stroke-width="7" fill="none"/><path fill="#8bef70" d="M57 16Q71 -3 94 19Q72 35 57 16"/><circle cx="28" cy="66" r="24" fill="#ed2451"/><circle cx="74" cy="63" r="22" fill="#ff4867"/><path d="M15 64Q17 55 24 55M64 60Q65 54 72 53" stroke="white" stroke-width="6"/>',
 '<path d="M74 47Q69 9 51 18L46 32Q17 26 5 53Q19 83 50 76L60 88Q78 82 73 63L94 80L90 51L96 29Z" fill="#ff9140"/><path d="M39 34Q52 57 38 76M60 36Q72 53 60 71" stroke="#fff6db" stroke-width="10" fill="none"/><circle cx="23" cy="51" r="6" fill="#143051"/>',
 '<ellipse cx="29" cy="29" rx="19" ry="23" fill="#c0ffff"/><ellipse cx="64" cy="26" rx="18" ry="21" fill="#bdf9ff"/><path d="M5 61L19 53L19 70Z"/><rect x="13" y="35" width="83" height="51" rx="26" fill="#ffdb34"/><path d="M32 37V84M51 36V85" stroke="#492235" stroke-width="11"/><circle cx="76" cy="54" r="5" fill="#29162c"/><path d="M69 67Q77 76 85 66" fill="none"/>',
 '<path d="M38 87Q43 54 35 45H65Q57 65 64 87Q50 96 38 87Z" fill="#ffdda6"/><path d="M7 54C2 36 33 5 50 5S99 34 93 54Q58 66 7 54Z" fill="#fa5b49"/><g fill="#fff8d4"><circle cx="50" cy="24" r="11"/><circle cx="26" cy="40" r="7"/><circle cx="74" cy="40" r="7"/></g><path d="M45 72H46M54 72H55" stroke="#582c28" stroke-width="4"/>',
 Array.from({length:6},(_,i)=>'<path transform="rotate('+60*i+' 50 50)" d="M50 50V6M36 17L50 30L64 17" stroke="#cdffff" stroke-width="7" fill="none"/>').join('')+'<circle cx="50" cy="50" r="12" fill="white"/>',
 '<g transform="rotate(35 50 50)"><path d="M39 69L50 99L62 69" fill="#ffc537"/><path d="M36 39Q12 48 20 85L43 65H60L82 85Q88 48 63 39" fill="#fd5460"/><path d="M34 70Q15 30 50 2Q84 30 66 70Z" fill="white"/><path d="M35 19L50 2L65 19Z" fill="#ff6055"/><circle cx="50" cy="41" r="11" fill="#42cdff"/></g>',
 '<path fill="#ff6521" d="M18 80Q3 54 35 25L34 44Q54 30 46 2Q76 14 70 48L86 31Q104 90 51 96Q28 96 18 80Z"/><path fill="#fff36d" d="M36 87Q22 70 54 44Q53 59 69 72Q70 100 36 87"/>',
 '<path d="M69 7A45 45 0 1 0 93 68Q28 80 69 7" fill="#ffda75"/><path d="M80 8L85 25L99 31L85 36L80 52L74 36L57 31L74 25Z" fill="white"/>',
 '<path d="M13 74L3 23L31 47L50 10L69 47L97 23L87 74Z" fill="#ffd441"/><rect x="13" y="76" width="74" height="13" rx="6" fill="#ffe983"/><path d="M50 39L62 54L50 69L38 54Z" fill="#fc4664"/>',
 '<path d="M5 36L27 11H73L95 36L50 94Z" fill="#52e1ff"/><path d="M5 36H95L73 11H27Z" fill="#f79dff"/><path d="M30 36L50 11L70 36L50 94Z" fill="#9c90ff"/><path d="M5 36H95M30 36L50 94L70 36L50 11Z" fill="none" stroke="#fff"/>'
 ]
 return designs[id]
}
const backs=new Map()
function cardBack(id){
 if(!id)return deckArt.back
 if(backs.has(id))return backs.get(id)
 const {ink,light,a,b}=cardStyles[id]
 const curls=`<path d="M15 99Q47 14 100 54C134 81 167 44 128 33Q157 15 181 62" fill="none" stroke="${a}" stroke-width="8"/>
 <path d="M32 70Q60 8 107 38Q57 26 32 70" fill="${b}"/>
 <path d="M35 22L39 33L50 37L39 42L35 54L30 42L20 37L30 33Z" fill="#fff9ca"/>`
 const rays=Array.from({length:16},(_,i)=>`<path transform="rotate(${22.5*i} 100 143)" d="M100 143L88 33L112 33Z" fill="${b}" opacity=".16"/>`).join('')
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="572" viewBox="0 0 200 286" stroke-linecap="round" stroke-linejoin="round">
 <defs><radialGradient id="glow"><stop stop-color="${light}"/><stop offset="1" stop-color="${ink}"/></radialGradient></defs>
 <rect width="200" height="286" rx="30" fill="#fff3d6"/>
 <rect x="9" y="9" width="182" height="268" rx="22" fill="url(#glow)" stroke="${a}" stroke-width="5"/>
 ${rays}${curls}<g transform="rotate(180 100 143)">${curls}</g>
 <circle cx="100" cy="143" r="78" fill="${ink}" stroke="${a}" stroke-width="6"/>
 <circle cx="100" cy="143" r="69" fill="${light}" stroke="${b}" stroke-dasharray="2 10" stroke-width="4"/>
 <g transform="translate(42 85) scale(1.16)" stroke="${ink}" stroke-width="3">${medal(id)}</g></svg>`
 const url='data:image/svg+xml,'+encodeURIComponent(svg)
 backs.set(id,url)
 return url
}

let viewedStyle=0,viewedTrail=0,styleTab='cardSkin'
function styleRoom(){
 const isSkin=styleTab==='cardSkin'
 const face=cardStyles[viewedStyle],dust=cardStyles[viewedTrail]
 const entry=isSkin?face:dust,owned=db.cards.includes(entry.id),equipped=db[styleTab]===entry.id
 const back=cardBack(face.id),front=deckArt.front(1,7,db.settings.Symbols,face.id)
 const action=owned?btn('wearStyle',equipped?'Equipped':isSkin?'Equip skin':'Equip trail','primary',equipped):
  btn('buyStyle','Buy pair • '+entry.price+' coins','primary',db.coins<entry.price)
 const thumbs=cardStyles.map(x=>{
  const art=isSkin?'<img alt="" src="'+cardBack(x.id)+'">':
   `<svg viewBox="-16 -16 32 32" aria-hidden="true" style="background:${x.ink}"><path d="${dustShapes[x.id]}" fill="${x.a}" stroke="${x.b}" stroke-width="2" stroke-linejoin="round"/></svg>`
  const status=x.id===db[styleTab]?'Equipped':db.cards.includes(x.id)?'Owned':x.price+' coins'
  return btn('look'+x.id,art+'<b>'+(isSkin?x.name:x.trail)+'</b><small>'+status+'</small>',x.id===entry.id?'chosen':'')
 }).join('')
 return head('Card studio')+`<section class="studio">
 <div class="row">${btn('chooseSkin','Card skins',isSkin?'primary':'')}${btn('chooseTrail','Trails',isSkin?'':'primary')}${btn('dice','Collection')}</div>
 <div class="showcase"><img src="${back}" alt="${face.name} back"><div class="sample" aria-hidden="true"></div><img src="${front}" alt="${face.name} face"></div>
 <div><h2>${isSkin?face.name:dust.trail}</h2><p>${tiers[entry.t]} • ${isSkin?'Preview trail: '+dust.trail:'Preview skin: '+face.name}</p></div>
 <div class="row">${action}${btn('replayTrail','Preview trail')}</div>
 <p class="bundle">${owned?'Equip skins and trails separately.':('Includes '+entry.name+' and '+entry.trail+'.'+(db.coins<entry.price?' Earn '+(entry.price-db.coins)+' more coins.':''))}</p>
 <div class="swatches">${thumbs}</div></section>`
}
function showStudio(){
 styleTab='cardSkin';viewedStyle=db.cardSkin;viewedTrail=db.trail;go('studio')
}
function studioAction(a){
 const isSkin=styleTab==='cardSkin',id=isSkin?viewedStyle:viewedTrail
 if(a==='chooseSkin'||a==='chooseTrail')styleTab=a==='chooseSkin'?'cardSkin':'trail'
 else if(a.startsWith('look')){
  if(isSkin)viewedStyle=+a.slice(4)
  else viewedTrail=+a.slice(4)
 }else if(a==='buyStyle'){
  if(purchaseStyle(db,id))save()
 }else if(a==='wearStyle'){
  if(setStyle(db,styleTab,id))save()
 }else if(a!=='replayTrail')return
 go('studio')
 if(a.startsWith('look')&&$('.showcase').getBoundingClientRect().top<0)window.scrollTo(0,0)
}
