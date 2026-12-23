const pay={play:2,bonus:2,Lucky:5,Star:10,finish:25,win:25,first:100,price:100}
const colors=['Red','Blue','Green','Yellow'],levels=['Relaxed','Classic','Challenge']
const specials=['Lucky','Double','Wild','Reroll','Star']
const handSpecials=specials.filter(v=>v!=='Reroll')
const powers=['',...specials,'Choose a special']
const effects={Lucky:'+5 coins when played',Double:'Double the play coins',Wild:'Choose a color',Reroll:'Save a second chance',Star:'+10 coins when played',Skip:'Skip the next turn',Roll:'Roll for a special card'}
function random(n){
 let a=new Uint32Array(1)
 do crypto.getRandomValues(a);while(a[0]>=4294967296-4294967296%n)
 return a[0]%n
}
