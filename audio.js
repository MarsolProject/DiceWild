const tune=new Audio('music.wav')
tune.loop=true
function music(){
 let s=db.settings;tune.volume=s.Master*s.Music/50000
 if(tune.volume&&!paused&&!document.hidden)tune.play().catch(()=>{})
 else tune.pause()
}
let sound
function fx(i,skin=0){
 let s=db.settings,v=s.Master*(i===2?s.Chirps:s.Effects)/22000
 if(!v)return
 sound?.pause()
 let a=sound=new Audio(i===0?'roll.wav':i===3?'coin.wav':'s.wav')
 a.volume=Math.min(1,v);a.playbackRate=i===0?.88+skin*.045:1
 a.preservesPitch=false;a.currentTime=i===1?3.61:i===2?.81:0
 a.ontimeupdate=()=>{if(i===1&&a.currentTime>=4.15||i===2&&a.currentTime>=1.41)a.pause()}
 a.play().catch(()=>{})
}
