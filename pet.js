function pet(id=db.pet){
 let {name,color}=items[id],k=id-8
 let crest=[
 'M43 60Q3 58 13 18L48 37Q38 12 54 9L70 37Q95 14 108 19Q114 54 87 62',
 'M54 40V18H44V5H76V18H66V40',
 'M39 48Q59 32 50 8Q91 22 84 56',
 'M28 61Q0 31 44 12L42 32L69 2L69 25L91 10L91 65',
 'M23 65Q10 1 85 16Q67 22 97 59',
 'M15 69Q-7 45 17 43L10 13L40 24Q60 0 77 24L110 12L104 43Q128 46 105 70'
 ][k]
 return `<button class="pet p${k}" data-a="pat" aria-label="Wave to ${name}" style="--fur:${color};--beat:${[3,2,4,1.8,5,3.6][k]}s">
 <span class="drift"><span class="dancer"><svg viewBox="0 0 120 124"><defs><radialGradient id="fur" cx=".4" cy=".28" r=".77"><stop stop-color="#fff"/><stop offset=".38" stop-color="${color}"/><stop offset="1" stop-color="#302445"/></radialGradient></defs>
 <g fill="url(#fur)" stroke="#34263e" stroke-width="3"> ${k===0?'<g class="wings" fill="#5dcda2"><path d="M35 90Q13 64 -9 69Q-1 78 -6 88Q8 84 7 98Q20 90 32 104ZM85 90Q107 64 129 69Q121 78 126 88Q112 84 113 98Q100 90 88 104Z"/></g>':''}<path d="${crest}"/>
 <ellipse cx="60" cy="90" rx="37" ry="29"/>
 ${k===1?'<rect x="12" y="28" width="96" height="62" rx="20"/>':k===4?'<path d="M16 109V61A44 44 0 0 1 104 61V109Q91 92 81 109T54 109T16 109"/>':'<ellipse cx="60" cy="60" rx="46" ry="37"/>'}
 <ellipse cx="26" cy="98" rx="14" ry="10"/><ellipse class="arm" cx="98" cy="97" rx="14" ry="10"/></g>
 ${k===0?'<path fill="#ffc86d" stroke="#34263e" stroke-width="2" d="M29 32Q20 24 28 8L44 27ZM91 32Q100 24 92 8L76 27Z"/><ellipse fill="#a3f7bf" cx="60" cy="75" rx="21" ry="13"/><path stroke="#236561" stroke-width="3" d="M52 67v3m16-3v3"/>':''}
 <g fill="#fc828a" opacity=".65"><ellipse cx="30" cy="72" rx="10" ry="5"/><ellipse cx="90" cy="72" rx="10" ry="5"/></g>
 <g class="eyes">${[39,81].map(x=>`<ellipse fill="#251831" cx="${x}" cy="58" rx="7" ry="10"/><circle fill="white" cx="${x+2}" cy="54" r="3"/>`).join('')}</g>
 <path d="M52 71Q60 80 68 71" stroke="#32213d" fill="none" stroke-width="3" stroke-linecap="round"/>
 ${k===3?'<path fill="#ffdc54" d="M48 67H72L60 81Z"/>':''}
 <path fill="#fff3a3" d="M60 32L64 40L60 45L56 40Z"/></svg></span></span></button>`
}
