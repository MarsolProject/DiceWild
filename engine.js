function deal(){
 const v=random(13)
 return {c:random(4),v:v<10?v:v===10?'Skip':'Roll'}
}
function matches(card,top){
 return card.v!=='Reroll'&&(handSpecials.includes(card.v)||card.c===top.c||card.v===top.v)
}
class Match{
 constructor(level){
  this.level=level;this.h=[0,1].map(()=>Array.from({length:5},deal))
  this.top={v:random(10),c:random(4)}
  this.p=0;this.phase='play';this.chain=0;this.earned=0;this.voice=false
  this.face=1;this.draws=0;this.turn=0
  this.rerolls=[0,0];this.retried=false
 }
 get hand(){return this.h[this.p]}
 get moves(){return this.hand.filter(x=>matches(x,this.top))}
 get canPass(){return this.phase==='play'&&!this.moves.length}
 get canReroll(){
  return this.phase==='prize'&&!this.retried&&this.face!==6&&
   (this.face===4||this.rerolls[this.p]>0)
 }
 get rewards(){
  if(this.phase!=='prize')return []
  return this.face===6?specials:[specials[this.face-1]]
 }
 earn(n){if(!this.p)this.earned+=n}
 roll(){
  if(this.phase!=='roll')return
  this.face=random(6)+1
  this.phase='prize'
 }
 reroll(){
  if(!this.canReroll)return
  // A four can pay for its own retry instead of using a saved one.
  if(this.face!==4)this.rerolls[this.p]--
  this.retried=true
  this.phase='roll'
  this.roll()
 }
 take(v){
  if(!this.rewards.includes(v))return
  if(v==='Reroll')this.rerolls[this.p]++
  else this.hand.push({c:this.top.c,v})
  this.endTurn()
 }
 choose(c){
  if(this.phase!=='color'||!colors[c])return
  this.top.c=c;this.endTurn()
 }
 pass(){
  if(this.canPass)this.endTurn()
 }
 draw(){
  if(!this.canPass)return
  this.hand.push(deal());this.draws++
 }
 play(x){
  if(this.phase!=='play'||!this.moves.includes(x))return
  this.hand.splice(this.hand.indexOf(x),1);this.top=x
  this.earn(pay.play+({Lucky:pay.Lucky,Double:pay.bonus,Star:pay.Star}[x.v]||0))
  if(!this.hand.length){this.phase='done';this.earned+=pay.finish+(this.p?0:pay.win);return}
  if(x.v==='Wild'){this.phase='color';return}
  if(x.v==='Roll'){this.phase='roll';return}
  this.endTurn(x.v==='Skip')
 }
 end(){
  if(this.phase==='play'&&this.draws&&this.moves.length)this.endTurn()
 }
 endTurn(skip=false){
  this.turn++
  if(skip&&!this.chain)this.chain=1
  else{this.p=1-this.p;this.chain=0}
  this.draws=0;this.retried=false;this.phase='play'
 }
}
