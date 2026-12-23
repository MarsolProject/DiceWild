const tiers=['Common','Uncommon','Rare','Epic','Legendary','Mythical'], odds=[500,270,150,60,18,2]
const items=[
 ['Classic Ivory',0,'#fff1cd'],['Candy Pop',0,'#ff8fab'],['Wildwood',1,'#558859'],['Frostbite',2,'#96eaff'],['Magma',3,'#53273a'],['Royal Gold',4,'#ffbf33'],['Cosmic',4,'#3b2879'],['Aurora',5,'#62ebbb'],
 ['Sprout',0,'#69e5ad'],['Pixel',0,'#ffd86b'],['Blob',1,'#66cffa'],['Ember',2,'#ff8249'],['Boo',3,'#eeeaff'],['Nova',5,'#bc9cff']
].map(([name,t,color],id)=>({id,name,t,color,pet:id>=8,cost:[30,45,60,75,90,120][t]}))
function pick(save,ticket=random(1000)){
 const tier=odds.findIndex(n=>(ticket-=n)<0)
 const pool=items.filter(x=>x.t===tier),fresh=pool.filter(x=>!save.owned.includes(x.id))
 const options=fresh.length?fresh:pool
 return options[random(options.length)]
}
function unlock(s,x){
 if(s.owned.includes(x.id))return false
 s.owned.push(x.id);return true
}
function buy(s){
 if(s.pending||s.coins<pay.price)return
 const x=pick(s),points=unlock(s,x)?10:25
 s.points+=points;s.coins-=pay.price;s.pending={id:x.id,points,face:1+random(6)}
 return s.pending
}
function craft(s,x){
 if(s.points>=x.cost&&unlock(s,x))s.points-=x.cost
}
