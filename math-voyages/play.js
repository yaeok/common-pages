const games=[
 {slug:"orbitcode",title:"ORBIT CODE",tag:"中学数学",name:"一次関数",head:"二つの星を結べ。",task:"右下の星Bを指でなぞり、光線が星Aと星Bを通ったら「送信」。",hint:"原点から右に2、下に4。右に1進むと高さはいくつ変わる？",proof:"傾きは −4 ÷ 2 = −2。反対側の星も同じ直線上にある。",send:"送信",win:"通信復旧。こちら、A-07。",lo:-4,hi:4,start:0,goal:-2,after:"18章・43課題と、星座を描く天文台。"},
 {slug:"kazemachi",title:"風待ち郵便局",tag:"数学Ⅰ・A",name:"二次関数",head:"金の輪に、届け。",task:"赤いツバメを上下に動かそう。山のてっぺんが輪に重なったら「飛ばす」。",hint:"山の一番高いところが頂点。輪は下から何目盛り？",proof:"y = −x² + 5 は x が 0 のとき一番高くなる。頂点は (0, 5)。",send:"飛ばす",win:"一通目が、海を渡った。",lo:1,hi:8,start:1,goal:5,after:"18章・54課題と、三軒に配達して返事を受け取る港町。"},
 {slug:"midnight-records",title:"零時レコード",tag:"数学Ⅱ・B",name:"三角関数",head:"消えた音を戻せ。",task:"盤を左右にこすって、白い波を橙に重ねよう。音を出さずに、山の数だけでも遊べます。",hint:"橙の山を左から数えて、同じ数の白い山を作ろう。",proof:"0 から 2π の間に波が3つ。1つの波の長さは 2π ÷ 3。",send:"針を落とす",win:"午前零時。音が戻った。",lo:1,hi:6,start:1,goal:3,after:"18章・54課題と、8拍の曲をつくり保存できる録音室。"}
];
const $=s=>document.querySelector(s), ids=t=>document.getElementById(t);
const selectedGame=()=>Math.max(0,games.findIndex(g=>g.slug===new URLSearchParams(location.search).get("game")));
let ac;
function note(hz,length=.48) {
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  ac??=new Audio();if(ac.state==="suspended")ac.resume().catch(()=>{});
  const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime;
  o.frequency.value=hz;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.13,t+.02);v.gain.exponentialRampToValueAtTime(.0001,t+length);
  o.connect(v).connect(ac.destination);o.start();o.stop(t+length+.02)
}
function showGame(i,trial=false){
  const g=games[i],root=ids("player");let n=g.start,won=false,tried=false;
  root.innerHTML=`<div class="panel"><div><div class="eyebrow">${trial?"PLAY TEST":"FREE PLAY"}　 /　ブラウザ体験版</div>
  <div class="tabs">${games.map((a,k)=>`<button data-index="${k}" aria-label="${a.title} ${a.tag}" aria-pressed="${i===k}">${a.title}</button>`).join("")}</div>
  <div class="label">${g.tag}　／　${g.name}</div><h2>${g.head}</h2><p>${g.task}</p>
  <p class="mini">＋と−、キーボードの矢印でも調整できます。</p>
  <button class="under" id="hint">ヒントを見る</button>　<button class="under" id="reset">やり直す</button>
  <p id="reply" class="reply" aria-live="polite"></p>
  ${trial?"":`<a class="under" href="../${g.slug}/marketing.html">本編を見る ↗</a><button class="switch" id="other">次の作品へ →</button>`}</div>
  <div class="bay"><div class="scene ${g.slug}"><svg viewBox="0 0 520 370" role="slider" tabindex="0" id="board" aria-label="${["光線の傾き","ツバメの高さ","白い波の数"][i]}" aria-valuemin="${g.lo}" aria-valuemax="${g.hi}"></svg></div>
  <div class="step"><button id="minus" aria-label="減らす">−</button><output id="formula"></output><button id="plus" aria-label="増やす">＋</button><button id="send" class="gold">${g.send}</button></div>
  ${i===2?'<div class="listen"><button id="a">▷ お手本の音</button><button id="b">▷ 自分の音</button></div>':""}</div></div>`;
  const board=ids("board"),reply=ids("reply");
  function select(k){
    const u=new URL(location);u.searchParams.set("game",games[k].slug);
    history.replaceState(null,"",u);showGame(k,trial);root.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  }
  root.querySelectorAll("[data-index]").forEach(b=>b.onclick=()=>select(+b.dataset.index));
  if(!trial)ids("other").onclick=()=>select((i+1)%3);
  if(trial)trialSelect(i);
  if(i===2){ids("a").onclick=()=>note(330);ids("b").onclick=()=>note(n*110)}
  function draw(){
    const ready=n===g.goal,ice="#85fbdf",gold="#ffd48a",white="#fff9e9",accent=ready?ice:white;
    let s="";
    const line=(x,y,u,v,c,w=1,d=0)=>s+=`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${d}"/>`;
    const dot=(x,y,r,c,stroke="none",w=2)=>s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
    const text=(x,y,t,c=white,size=16)=>s+=`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-size="${size}">${t}</text>`;
    const curve=(calc,c,w,d=0)=>s+=`<polyline fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${d}" points="${Array.from({length:241},(_,j)=>calc(j/240).join(",")).join(" ")}"/>`;
    let f="";
    if(i===0){
      f="y = "+(n===0?"0":(n===1?"":n===-1?"−":n)+"x");
      for(let k=-6;k<=6;k++){line(260+k*38,10,260+k*38,360,k?"#ffffff38":white);line(15,185+k*38,505,185+k*38,k?"#ffffff38":white)}
      for(let k of [-4,-2,2,4]){text(260+k*38,206,k);text(242,191-k*38,k)}
      line(260,185,336,185,gold,2,6);line(336,185,336,185-76*n,gold,2,6);
      line(0,185+260*n,520,185-260*n,ice,4);
      for(let k of [-1,1]){
        let x=260+k*76,y=185+k*152;
        dot(x,y,23,"#151f24ad",ready?ice:gold);text(x,y+8,"✦",ready?ice:gold,29);text(x+83*k,y+6,k<0?"A(−2,4)":"B(2,−4)",gold)
      }
      if(won)s+='<circle r="9" fill="#fff"><animateMotion path="M184 33L336 337" dur="1s" fill="freeze"/></circle>'
    }else if(i===1){
      f="y = −x² + "+n;
      const y=335-n*36;
      for(let k=0;k<=8;k++){line(42,335-k*36,480,335-k*36,"#ffffff6e",1,6);text(22,341-k*36,k)}
      dot(260,155,29,"#ffc02c32","#ffbf37",8);dot(260,155,35,"none",white);
      const path=t=>[260+(t-.5)*440,y+36*((t-.5)*7)**2];
      curve(path,"#00538366",8);curve(path,white,3,7);
      const move=won?'<animateMotion path="M130 313 Q260 -3 390 313" dur="1s" fill="freeze"/>':"";
      s+=`<g transform="translate(${won?0:260} ${won?0:y})">${move}<path fill="#be311b" d="M-57-38 48 0 -32 24 -15 -2Z"/><path d="M-57-38 48 0 -15 -2Z" fill="#ff6536"/><path d="M-10 24 48 0 -15 -2Z" fill="#ffe0ac"/></g>`
    }else{
      f="波の数  "+n;
      for(let k=0;k<=12;k++)line(26+39*k,28,26+39*k,206,"#8dfbe34a");
      for(let k=0;k<=6;k++)line(26,28+k*29.5,494,28+k*29.5,"#8dfbe34a");
      const wave=a=>t=>[26+t*468,116-70*Math.sin(t*2*Math.PI*a)];
      curve(wave(3),"#ff8549",5,8);curve(wave(n),accent,3);
      text(30,225,"0");text(260,225,"π");text(483,225,"2π");
      dot(260,292,70,"#041c26","#91cdc7");for(let j=0;j<7;j++)dot(260,292,34+4*j,"none","#58767685",1);
      dot(260,292,29,"#fd8442");text(260,299,n,"#031b28",23);
      if(won)s+='<g><animateTransform attributeName="transform" type="rotate" from="0 260 292" to="360 260 292" dur="1.2s" repeatCount="2"/><circle cx="260" cy="238" r="4" fill="#fff"/></g>';
      for(let k=0;k<8;k++){let v=15+Math.abs(Math.sin(1.6*k+n))*60;line(54+13*k,325,54+13*k,325-v,ice,8);line(465-13*k,325,465-13*k,325-v,"#ff884e",8)}
    }
    board.innerHTML=s;if(matchMedia("(prefers-reduced-motion: reduce)").matches)board.querySelectorAll("animateMotion,animateTransform").forEach(a=>a.remove());
    ids("formula").textContent=f;board.setAttribute("aria-valuenow",n);board.setAttribute("aria-valuetext",f);
    ids("minus").disabled=n===g.lo;ids("plus").disabled=n===g.hi;
  }
  function adjust(k){n=Math.min(g.hi,Math.max(g.lo,Math.round(k)));won=false;reply.textContent=n===g.goal?"ぴったり！「"+g.send+"」を押そう。":"";draw()}
  ids("minus").onclick=()=>adjust(n-1);ids("plus").onclick=()=>adjust(n+1);
  ids("hint").onclick=()=>reply.textContent=g.hint;
  ids("reset").onclick=()=>{tried=false;adjust(g.start)};
  ids("send").onclick=()=>{
    won=n===g.goal;draw();
    reply.textContent=won?g.win+" "+g.proof:tried?g.hint:[n>g.goal?"右の光を下へ。":"右の光を上へ。",n>g.goal?"もう少し低く。":"もう少し高く。",n>g.goal?"白い山を減らそう。":"白い山を増やそう。"][i]+"もう一度試そう。";
    tried=true;if(trial)trialPlayed(i,won);
  };
  board.onkeydown=e=>{if(e.key.startsWith("Arrow")){e.preventDefault();adjust(n+(["ArrowUp","ArrowRight"].includes(e.key)?1:-1))}else if(e.key==="Enter")ids("send").click()};
  let touch=null;
  function point(e){
    if(!touch||e.pointerId!==touch.id)return;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(board.getScreenCTM().inverse());
    if(i===0){if(Math.abs(p.x-260)>20)adjust((185-p.y)/(p.x-260))}
    else if(i===1)adjust((335-p.y)/36);
    else adjust(touch.n+(p.x-touch.x)/57)
  }
  board.onpointerdown=e=>{if(touch)return;board.setPointerCapture(e.pointerId);touch={id:e.pointerId,n,x:new DOMPoint(e.clientX,e.clientY).matrixTransform(board.getScreenCTM().inverse()).x};point(e)};
  board.onpointermove=point;board.onlostpointercapture=()=>touch=null;
  draw()
}
