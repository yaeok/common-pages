const result=document.getElementById('response'), confirmButton=document.getElementById('verify'), reset=document.getElementById('again')
function say(ok,words){result.dataset.ok=ok?'yes':'no';result.textContent=words}
const pieces=[...document.querySelectorAll('.slice')],counter=document.getElementById('total')
if(pieces.length){
 const count=()=>pieces.filter(p=>p.getAttribute('aria-pressed')==='true').length
 const update=()=>{counter.textContent='えらんだ かず　'+count()+'きれ';say(false,'')}
 for(const piece of pieces){
   piece.addEventListener('click',()=>{piece.setAttribute('aria-pressed',String(piece.getAttribute('aria-pressed')!=='true'));update()})
   piece.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();piece.dispatchEvent(new Event('click'))}})
 }
 confirmButton.onclick=()=>{
   const n=count()
   say(n===2,n===2?'ぴったり！ 2きれずつ 4人に わけると 8きれ。ひとりぶんは ピザの 4ぶんの1 だね。':n===0?'ピザを おして、ひとりぶんを えらぼう。':n===1?'1きれずつだと 4きれ のこるね。もう いちど くばれるかな？':'その かずを 4人に くばると、8きれでは たりないよ。すこし へらしてみよう。')
 }
 reset.onclick=()=>{pieces.forEach(p=>p.setAttribute('aria-pressed','false'));update();pieces[0].focus()}
}else{
 const slider=document.getElementById('minutes'),point=document.getElementById('dot'),line=document.getElementById('cursor')
 const update=()=>{
   const n=Number(slider.value),litres=3+2*n
   counter.textContent=n+' 分後　／　水量 '+litres+' L'
   slider.setAttribute('aria-valuetext',n+'分後に'+litres+'リットル')
   point.setAttribute('cx',41+34*n);point.setAttribute('cy',209-8*litres)
   line.setAttribute('d','M'+(41+34*n)+' 209 V'+(209-8*litres)+' H41')
   say(false,'')
 }
 slider.oninput=update
 confirmButton.onclick=()=>{
   const n=Number(slider.value)
   say(n===5,n===5?'5分後でぴったり。最初の3 Lに、毎分2 Lずつ5分間で10 Lを足すと13 L。グラフの切片は3、傾きは2です。':n<5?'あと'+(10-2*n)+' L。1分で2 Lずつ増えると、あと何分でしょう？':'目標より'+(2*n-10)+' L多くなっています。点を左へ戻してみましょう。')
 }
 reset.onclick=()=>{slider.value=0;update();slider.focus()}
 update()
}
