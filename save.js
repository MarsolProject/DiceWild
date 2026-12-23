const key='DiceWild.lantern.v1'
const defaults={Master:65,Music:0,Effects:60,Chirps:45,Motion:85,Reduced:false,Hints:10,Text:100,Bold:false,Speed:100,Symbols:true}
function blank(){return {version:1,coins:0,points:0,games:0,owned:[0,8],die:0,pet:8,settings:{...defaults},cards:[0],cardSkin:0,trail:0}}
function parse(raw){
 let s=JSON.parse(raw),num=n=>Number.isSafeInteger(n)&&n>=0
 if(s.cards===undefined)Object.assign(s,{cards:[0],cardSkin:0,trail:0})
 if(!Array.isArray(s.cards)||!s.cards.every(i=>num(i)&&cardStyles[i])||
 ![0,s.cardSkin,s.trail].every(i=>s.cards.includes(i))||new Set(s.cards).size!==s.cards.length)throw Error()
 if(s.version!==1||![s.points,s.games,s.coins].every(num)||!Array.isArray(s.owned)||!s.owned.every(i=>num(i)&&items[i])||
 ![0,8,s.die,s.pet].every(i=>s.owned.includes(i))||items[s.die].pet||!items[s.pet].pet||
 (s.pending&&(!s.owned.includes(s.pending.id)||![10,25].includes(s.pending.points)||!num(s.pending.face)||s.pending.face<1||s.pending.face>6)))throw Error()
 for(let [k,v] of Object.entries(defaults)){
 let a=s.settings[k]
 if(typeof v!==typeof a||typeof a==='number'&&(!num(a)||a>150||k==='Speed'&&a<60||k==='Text'&&a<90||k==='Hints'&&a>30||!['Text','Speed','Hints'].includes(k)&&a>100))throw Error()
 }
 return s
}
let db=blank(),volatile=false
try{let raw=localStorage.getItem(key);if(raw)db=parse(raw)}catch{volatile=true}
function save(){
 try{localStorage.setItem(key,JSON.stringify(db));volatile=false}catch{volatile=true}
 document.querySelector('#warning').hidden=!volatile
}
function finish(g){
 if(g.phase!=='done'||g.paid)return
 g.paid=true
 if(!db.games++)g.earned+=pay.first
 db.coins+=g.earned;save()
}
