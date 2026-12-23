function decide(g){
 const {hand,level,moves}=g
 const count=c=>hand.filter(x=>x.c===c&&!specials.includes(x.v)).length
 if(g.phase==='color')return ['choose',level?[0,1,2,3].sort((a,b)=>count(b)-count(a))[0]:random(4)]
 if(g.phase==='roll')return ['roll']
 if(g.phase==='prize'){
  if(g.p&&g.canReroll&&(g.face===4||g.face===2))return ['reroll']
  const options=g.rewards
  return ['take',options.length===1?options[0]:level?'Wild':options[random(options.length)]]
 }
 // Pip yields after two misses. The player's draw choice stays open.
 if(!moves.length)return [g.p&&g.draws>=2?'pass':'draw']
 function score(x){
 let base=({Skip:g.chain?0:5,Double:1,Roll:0,Wild:-2})[x.v]??1
 if(level===2){
 let next=hand.filter(y=>y!==x&&matches(y,x)).length
 base+=next+count(x.c)
 }
 return base
 }
 return ['play',level?moves.sort((a,b)=>score(b)-score(a))[0]:moves[random(moves.length)]]
}
