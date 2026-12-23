// Dice Wild miniature print shop. Each design has its own SVG document,
// so gradients stay local and identical prints share the browser image cache.
const deckArt=(()=>{
 const cache=new Map()
 // edge, light, ink, pattern
 const palettes=[
  ['#c40c38','#ff6041','#760e2e','#ffb68b'],
  ['#1240c6','#12bbff','#10236d','#9bfaff'],
  ['#00834f','#61df68','#044e44','#ceff91'],
  ['#f58b09','#ffeb40','#773614','#fff9a0'],
  ['#5325b8','#cd79ff','#331768','#f7caff'],
  ['#21134d','#4c339a','#160e43','#bcb0ff']
 ]
 // Custom centerlines for the ten bubble numerals.
 const digits=[
  'M100 82C44 82 44 196 100 196S156 82 100 82Z',
  'M71 105L105 82V194M77 194H134',
  'M61 107C70 72 138 69 138 109C138 139 88 145 60 193H141',
  'M63 96C92 70 138 81 134 109Q132 129 95 136C156 131 153 196 103 196Q75 196 60 176',
  'M88 81L49 155H151M122 111V196',
  'M135 84H71L64 134C94 116 140 123 140 158C140 199 90 207 61 182',
  'M120 81Q60 105 60 160C60 207 140 209 140 159C140 116 69 112 60 160',
  'M57 85H145Q105 130 87 195',
  'M100 136C52 136 52 77 100 77S148 136 100 136C45 136 45 199 100 199S155 136 100 136Z',
  'M80 197Q140 173 140 118C140 71 60 69 60 119C60 162 131 166 140 118'
 ]
 const gradient=(name,stops,attrs='x2="0" y2="1"')=>
  '<linearGradient id="'+name+'" '+attrs+'>'+stops.map((c,i)=>'<stop offset="'+i/(stops.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
 function defs([edge,light]){
  return `<defs>
   <radialGradient id="field" cy=".44" r=".64"><stop stop-color="${light}"/><stop offset="1" stop-color="${edge}"/></radialGradient>
   ${gradient('sugar',['#fff','#fffbe7','#ffdfad'],'gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="82" y2="221"')}
   ${gradient('gold',['#fff9a6','#ffce27','#ff9400'])}
   ${gradient('ice',['#a9fff9','#19cef3','#2465d9'])}
   ${gradient('berry',['#ffad87','#ff5061','#dc1451'])}
   ${gradient('rain',['#ff3160','#ff9136','#ffe540','#39ed98','#20bcff','#9043fc'],'x2=".9" y2=".4"')}
   ${gradient('shell',['#ffffff','#fff9df','#ffe3af'])}
   <clipPath id="trim"><rect x="9" y="9" width="182" height="268" rx="22"/></clipPath>
  </defs>`
 }
 function star(x,y,r,angle=0){
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${r/20})">
   <path d="M0 -19L6 -7L20 -5L10 5L12 19L0 12L-12 19L-10 5L-20 -5L-6 -7Z" fill="url(#gold)" stroke="#fff7ae" stroke-width="3"/>
   <path fill="#fffcc5" d="M-15 -4L-4 -5L0 -14L0 0Z"/></g>`
 }
 function twinkle(x,y,r){
  return `<path transform="translate(${x} ${y}) scale(${r/10})" fill="#fffac1" d="M0 -13Q2 -2 10 0Q2 2 0 13Q-2 2 -10 0Q-2 -2 0 -13"/>`
 }
 function cube(x,y,size,angle,face='shell',shade='#ea9944',pip='#5a2350'){
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size/100})">
   <path fill="#24103d" stroke="#24103d" stroke-width="10" opacity=".48" d="M-46 -17L-19 -43H42L49 -35V22L20 50H-38L-46 43Z"/>
   <path fill="${shade}" stroke="#fffad8" stroke-width="4" d="M-46 -21L-23 -43Q-20 -46 -12 -46H37Q47 -46 47 -36V14Q47 20 42 25L21 45H-36Q-46 45 -46 35Z"/>
   <path fill="url(#${face})" d="M-44 -19L-21 -42Q-19 -44 -10 -44H36Q41 -44 43 -41L18 -17Z"/>
   <path fill="white" opacity=".34" d="M-44 -19L-21 -42Q-19 -44 -10 -44H36Q41 -44 43 -41L18 -17Z"/>
   <rect x="-46" y="-24" width="69" height="69" rx="13" fill="url(#${face})" stroke="#fff9d5" stroke-width="3"/>
   <path d="M-39 -11Q-38 -18 -29 -18H3" stroke="#fff" opacity=".66" stroke-width="4" fill="none"/>
   <g fill="${pip}"><circle cx="-29" cy="28" r="7.5"/><circle cx="-12" cy="11" r="7.5"/><circle cx="5" cy="-6" r="7.5"/>
    <ellipse cx="-11" cy="-35" rx="8" ry="4"/><ellipse cx="19" cy="-35" rx="8" ry="4"/>
    <ellipse cx="35" cy="0" rx="5" ry="9" transform="rotate(13 35 0)"/></g></g>`
 }
 function pattern(c){
  switch(c){
   case 0:return '<path d="M-12 161C-15 8 185 -10 171 94C158 2 12 68 -12 161M-9 97Q35 2 131 32Q33 18 -9 97M211 98C215 260 12 293 27 181C52 282 204 179 211 98M206 177Q178 260 61 260Q172 284 206 177"/>'
   case 1:return [40,93,146,199,252].map(y=>`<path transform="translate(0 ${y})" d="M-25 3Q9 -36 74 -6T218 -14V6Q145 52 74 12T-25 24Z"/>`).join('')
   case 2:return [[45,53],[168,123],[31,191],[155,244]].map(([x,y],i)=>`<path transform="translate(${x} ${y}) rotate(${i*100})" fill="none" stroke="currentColor" stroke-width="10" d="M0 0C-2 -19 -31 -8 -16 13C5 39 46 5 21 -26C-13 -67 -77 -10 -36 40"/>`).join('')
   default:return Array.from({length:c===3?15:10},(_,i)=>`<path transform="rotate(${i*360/(c===3?15:10)} 100 140)" d="M100 140L76 -55H123Z"/>`).join('')
  }
 }
 function number(n,ink){
  const layer=(color,w,y)=>`<path transform="translate(0 ${y})" stroke="${color}" stroke-width="${w}" d="${digits[n]}"/>`
  const weight=n===8||n===4?27:32
  return `<g fill="none">${layer(ink,weight+21,7)}${layer('#ffdc64',weight+19,2)}${layer(ink,weight+13,2)}${layer('#e5a65b',weight+1,4)}${layer('url(#sugar)',weight,0)}</g>`
 }
 function label(value,y,size,ink){
  return `<text x="100" y="${y}" text-anchor="middle" font-family="Trebuchet MS,Arial,sans-serif" font-size="${size}" font-weight="900" stroke="${ink}" fill="#fffcef" stroke-width="9" paint-order="stroke">${value}</text>`
 }
 function special(v,ink){
  let icon=''
  switch(v){
   case 'Wild':
    icon=cube(100,113,112,-13,'rain','#693cd8','#341761')+twinkle(36,115,14)+twinkle(151,52,12)
    break
   case 'Double':
    icon=[-1,1].map(i=>`<g transform="translate(${100+i*25} ${109+i*6}) rotate(${i*17})">
     <rect x="-39" y="-51" width="78" height="109" rx="12" fill="#302460"/>
     <rect x="-34" y="-49" width="68" height="99" rx="10" fill="url(#${i<0?'berry':'ice'})" stroke="#fff9d9" stroke-width="8"/>${star(0,0,22)}</g>`).join('')
    break
   case 'Lucky':
    icon=`<circle cx="100" cy="115" r="56" fill="#ae4811" stroke="#833011" stroke-width="6"/>
    <circle cx="100" cy="106" r="55" fill="url(#gold)" stroke="#fff7a2" stroke-width="6"/>
    <circle cx="100" cy="106" r="40" fill="#ec8407" stroke="#b74f0a" stroke-width="4"/>
    ${star(100,103,31,-10)}${twinkle(146,65,19)}${twinkle(43,131,14)}${twinkle(168,102,8)}`
    break
   case 'Star':
    icon='<circle cx="100" cy="108" r="61" fill="#553396" stroke="#fff3ca" stroke-width="6"/>'+star(100,104,48,-9)+twinkle(153,68,17)+twinkle(42,134,13)
    break
   case 'Roll':
    icon='<path d="M29 101Q76 19 159 67M35 139Q77 190 163 129" fill="none" stroke="#fff9bb" stroke-width="9"/>'+
     cube(102,106,105,18,'shell','#f29a35','#462265')+star(156,63,18,12)+twinkle(39,119,14)+twinkle(150,159,11)
    break
   case 'Reroll':
    icon=cube(100,105,70,-19,'berry','#962059','white')+[0,180].map(a=>`<path transform="rotate(${a} 100 105)" d="M27 105C28 39 100 8 150 49L166 34L168 87L115 83L132 67Q77 29 48 106Z" fill="url(#shell)" stroke="#2c1754" stroke-width="7"/>`).join('')
    break
   case 'Skip':
    icon=`<path d="M36 88H54M22 109H49M36 130H54" stroke="#fffbce" stroke-width="9"/>
     <path d="M62 83Q57 83 59 90L67 111L59 134Q57 140 66 140L103 138V166Q103 173 110 168L171 117Q178 111 171 105L111 50Q103 45 103 54V83Z" stroke="${ink}" stroke-width="10" fill="url(#gold)"/>
     <path d="M70 93H112V66L149 101" fill="none" stroke="#fff8bb" stroke-width="7"/>`
  }
  return icon+label(v,219,v.length>=6?44:49,ink)
 }
 function back(){
  // A pair of comets crossing a midnight sky, with a curled tail at each end.
  const half=`<path fill="#9175ff" d="M10 150C14 9 172 9 156 88C141 34 51 57 10 150"/>
   <path fill="url(#ice)" d="M10 108C7 -1 115 1 97 52C85 80 48 61 65 40Q65 61 79 50C95 21 21 17 10 108"/>
   <path fill="url(#gold)" d="M188 140Q194 44 109 24Q213 21 188 140"/>
   <path d="M24 162Q26 98 87 68" fill="none" stroke="#ffe87a" stroke-width="4" stroke-dasharray="4 11"/>
   ${star(148,64,17,14)}${twinkle(115,43,7)}${twinkle(31,64,9)}${twinkle(171,104,8)}`
  return half+'<g transform="rotate(180 100 143)">'+half+'</g>'+
   cube(74,108,78,-15,'berry','#a92052','white')+cube(128,179,80,16,'ice','#2444af','white')+
   star(101,143,19,-8)+twinkle(45,147,8)+twinkle(159,139,8)
 }
 function print(c,v,strong=true,style=0){
  const key=[c,v,strong,style].join('/')
  if(!cache.has(key)){
   const palette=palettes[c],ink=palette[2],numeric=typeof v==='number'
   let art
   if(c===5)art=back()
   else{
    art=`<g fill="${palette[3]}" color="${palette[3]}" opacity="${strong ? .56 : .18}">${pattern(c)}</g>
     <path d="M13 92Q46 20 159 38Q51 35 13 92M187 187Q178 244 62 246Q169 235 187 187" fill="#fff6a7" opacity=".83"/>
     ${star(36,44,13,-17)}${twinkle(60,30,6)}${twinkle(173,numeric?190:146,9)}${twinkle(25,154,7)}`
    art+=numeric?(style?'':cube(152,46,46,14))+star(37,229,12,16)+number(v,ink):special(v,ink)
    if(c!==4)art+=label(colors[c],261,32,ink)
    else art+=`<rect x="47" y="238" width="106" height="15" rx="7" fill="url(#rain)"/>${twinkle(164,240,10)}`
   }
   const trim=style?cardStyles[style]:null
   const border=trim?`<rect x="5" y="5" width="190" height="276" rx="26" fill="none" stroke="${trim.a}" stroke-width="6"/>
    <rect x="5" y="5" width="190" height="276" rx="26" fill="none" stroke="${trim.ink}" stroke-width="3" stroke-dasharray="12 15"/>
    <g transform="translate(135 20) scale(.35)" stroke="${trim.ink}" stroke-width="3">${medal(style)}</g>`:''
   const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 286" width="400" height="572" stroke-linecap="round" stroke-linejoin="round">
    ${defs(palette)}<rect width="200" height="286" rx="30" fill="url(#shell)"/>
    <g clip-path="url(#trim)"><rect width="200" height="286" fill="url(#field)"/>${art}</g>
    <rect x="10" y="10" width="180" height="266" rx="21" fill="none" stroke="#fff8c7" opacity=".46" stroke-width="3"/>${border}</svg>`
   cache.set(key,'data:image/svg+xml,'+encodeURIComponent(svg))
  }
  return cache.get(key)
 }
 return {front:print,back:print(5,'back')}
})()
