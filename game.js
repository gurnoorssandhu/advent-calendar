const $=id=>document.getElementById(id)
const panel=$('panel'),card=$('card'), letters='ATASI'
const storageKey='atasi-day1-v1'
let state={found:[],done:false},world,audio
try{Object.assign(state,JSON.parse(localStorage.getItem(storageKey)))}catch{}
function save(){
 try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{}
 refresh()
}
function sound(){
 if(!audio){
  audio=new AudioContext()
  const buffer=audio.createBuffer(1,audio.sampleRate*5,audio.sampleRate)
  const samples=buffer.getChannelData(0)
  let last=0
  for(let i=0;i<samples.length;i++){
   last=.97*last+.003*(Math.random()-.5)
   samples[i]=last+(Math.random()<.0004?Math.random()*.09:0)
  }
  const fire=audio.createBufferSource()
  fire.buffer=buffer;fire.loop=true;fire.connect(audio.destination);fire.start()
 }else if(audio.state==='running')audio.suspend()
 else audio.resume()
 audio.onstatechange=()=> $('sound').textContent=audio.state==='running'?'Sound on':'Sound off'
 audio.onstatechange()
}
$('sound').onclick=sound
function chime(){
 if(audio?.state!=='running')return
 ;[523,659,784].forEach((freq,i)=>{
 const osc=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.13
 osc.frequency.value=freq;osc.connect(g);g.connect(audio.destination)
 g.gain.setValueAtTime(.04,t);g.gain.exponentialRampToValueAtTime(.0001,t+1)
 osc.start(t);osc.stop(t+1)
 })
}
function show(html,action,label,paper=false,locked=false){
 card.className=paper?'paper':''
 card.innerHTML=html+(action?'<button id="action"></button>':'')+(locked?'':'<button class="close" aria-label="Close">×</button>')
 if(action){$('action').textContent=label;$('action').onclick=action}
 const close=card.querySelector('.close')
 if(close)close.onclick=()=>panel.close()
 panel.oncancel=e=>{if(locked)e.preventDefault()}
 if(!panel.open)panel.showModal()
 if(action&&!card.querySelector('input'))$('action').focus({preventScroll:true})
 panel.scrollTop=0
}
function refresh(){
 const n=state.found.length
 $('guide').textContent=n===4?'Walk under the mistletoe by the door':n===5?'Five memories found':'WASD to walk　·　Drag to look　·　Move closer to inspect'
 $('progress').textContent=n+' / 5'
 $('tray').replaceChildren()
 for(let i=0;i<5;i++){
  const id=state.found[i],tile=document.createElement(id===undefined?'span':'button')
  tile.className='tile';tile.textContent=letters[id]||''
  if(id!==undefined){tile.title=copy.titles[id];tile.setAttribute('aria-label',copy.titles[id]);tile.onclick=()=>discover(id)}
  $('tray').append(tile)
 }
 if(n===5){
  const b=document.createElement('button')
  b.textContent=state.done?'Read letter':'Arrange';b.onclick=state.done?letter:arrange;$('tray').append(b)
 }
}
$('help').onclick=()=>show('<small>Cabin guide</small><p>Walk with WASD or the arrow keys. Drag to turn around. Walk up to a white dot, then click to inspect it. Click a collected letter to revisit it.</p><p>'+ (copy.hints.find((_,i)=>!state.found.includes(i))||'Arrange the letters to spell your name.')+'</p>',()=>panel.close(),'Back to the cabin')
function discover(id){
 if(panel.open||id===4&&state.found.length<4)return
 const repeat=state.found.includes(id)
 const collect=()=>{
  panel.close()
  if(!repeat){state.found.push(id);save();chime();if(id===4)arrange()}
 }
 const label=repeat?'Back to the cabin':'Collect '+letters[id]
 const title='<h2>'+copy.titles[id]+'</h2>'
 const caption='<p class="reveal">'+copy.subtitles[id]+'</p>'
 const filename=copy.photos[['ring','drinks','book','tickets'][id]]
 function photo(){
  show(title+'<div id="picture"></div>'+caption,collect,label)
  const img=new Image(),holder=$('picture')
  img.className='photo';img.alt=copy.titles[id]
  img.onload=()=>holder.append(img)
  img.onerror=()=>holder.textContent=id===1?'Tea for two ♡':'♡'
  img.src='images/'+filename
 }
 function guess(){
  show(title+'<p>'+copy.response+'</p>',collect,label)
 }
 show(title+'<div id="art"></div>'+caption+(id===4?'<p>'+copy.question+'</p><input id="guess" aria-label="Christmas guess" placeholder="My guess…" maxlength="150">':''),
 id===4?guess:filename?photo:collect,id===4?'Make a guess':filename?'See our photo':label)
 world.exhibit(id,$('art'))
 if(id===4)$('guess').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();guess()}}
 chime()
}
function arrange(){
 const tiles=['S','A','I','T','A']
 show('<small>One last thing</small><p>These letters belong to someone very special to me. Can you put them in order?</p><div class="tiles" id="tiles"></div><p>Drag a letter or select two to swap.</p>')
 let selected=null
 function swap(i){
  if(selected===null){selected=i;$('tiles').children[i].classList.add('selected');return}
  ;[tiles[i],tiles[selected]]=[tiles[selected],tiles[i]]
  selected=null;draw()
  if(tiles.join('')===letters){state.done=true;save();chime()
   panel.oncancel=e=>e.preventDefault()
   card.querySelector('.close').remove()
   $('tiles').className='tiles solved'
   for(const button of $('tiles').children){button.disabled=true;button.draggable=false}
   setTimeout(letter,900)}
 }
 function draw(){
  $('tiles').replaceChildren()
  tiles.forEach((l,i)=>{
   const b=document.createElement('button')
   b.className='tile';b.textContent=l;b.draggable=true;b.onclick=()=>swap(i)
   b.ondragstart=e=>{selected=i;e.dataTransfer.setData('text/plain',l)}
   b.ondragover=e=>e.preventDefault()
   b.ondrop=e=>{e.preventDefault();swap(i)}
   b.ondragend=()=>{if(!state.done){selected=null;draw()}}
   $('tiles').append(b)
  })
 }
 draw()
}
async function letter(){
 show('<h1 class="reveal" id="love">I love you, Atasi.</h1>',null,null,false,true)
 await new Promise(resolve=>setTimeout(resolve,1900))
 show('<small>December 20 · For Atasi</small><h1>I love you, Atasi.</h1><p class="letter" id="message"></p>',()=>panel.close(),'Back to the cabin',true)
 card.classList.add('unfold')
 $('message').textContent=loveLetter
}
document.body.className='intro'
refresh()
show('<small>December 20 &nbsp; / &nbsp; Day one</small><h1>Dear Atasi,</h1><p>'+copy.invitation+'</p>',()=>{
 document.body.className='';panel.close();world.start()
},'Enter the cabin',true,true)
try{world=buildRoom(THREE)}catch(e){
 console.error(e);$('action').disabled=true;$('action').textContent='Please enable WebGL 2 and reload'
}
