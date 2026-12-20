let current=null;
const drafts=games.map(()=>({fields:{},tried:false,solved:false,seen:false})),form=ids('survey');
const priceFor=i=>i===0?"全章無料":"500円・買い切り";
function values(){return Object.fromEntries([...form.elements].filter(x=>x.name).map(x=>[x.name,x.value.trim()]))}
function summary(){const d=drafts[current];return games[current].title+"　／　"+(d.solved?"クリア":d.tried?"挑戦中":"未判定")}
function trialPlayed(i,win){drafts[i].tried=true;drafts[i].solved||=win;ids("summary").textContent=summary()}
function phase(){
  const d=drafts[current],g=games[current];
  ids("before").disabled=d.seen;ids("after").hidden=!d.seen;ids("after").disabled=!d.seen;ids("open").hidden=d.seen;
  ids("price").textContent=d.seen?g.title+"　"+priceFor(current):"";
  ids("summary").textContent=summary();
  ids("features").textContent=g.title+"の本編は"+g.after+" 日本のiPhone・iPad向け。広告・アプリ内課金はありません。";
}
function trialSelect(i){
  if(current!==null)drafts[current].fields=values();
  current=i;
  ids("choice").innerHTML=(i===0?"この条件なら使いたいですか？":"この条件なら購入、または保護者に相談したいですか？")+'<select name="選択" required><option value="">選択してください</option>'+(i===0?'<option>使いたい</option><option>使わない</option>':'<option>購入したい</option><option>保護者に相談したい</option><option>購入しない</option>')+'<option>迷う</option></select>';
  form.reset();ids("notice").textContent="";
  for(const x of form.elements)if(x.name)x.value=drafts[i].fields[x.name]||"";
  phase();
}
ids("open").onclick=()=>{
  if(!form.reportValidity())return;
  drafts[current].seen=true;phase();ids("price").focus({preventScroll:true});ids("after").scrollIntoView({block:"start"})
};
const formText=()=>["数学航路　体験記録",summary(),"設定価格　"+priceFor(current),...Object.entries(values()).map(([k,v])=>k+"　"+(v||"（空欄）"))].join("\n\n");
form.onsubmit=e=>{
  e.preventDefault();if(!drafts[current].seen)return;
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([formText()],{type:"text/plain;charset=utf-8"}));a.download=games[current].slug+"-trial.txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6000);
  ids("notice").textContent="保存用のファイルを作成しました。"
};
ids("copy").onclick=async()=>{
  if(!form.reportValidity())return;
  try{await navigator.clipboard.writeText(formText());ids("notice").textContent="回答をコピーしました。"}catch{ids("notice").textContent="この端末ではコピーできません。テキスト保存をお使いください。"}
};
function blank(){ids("paper").textContent=`氏名・学校名・連絡先は記入不要です。1作品あたり1枚、本人と保護者は別々に回答してください。
作品　　ORBIT CODE　／　風待ち郵便局　／　零時レコード
回答者　中学生　／　高校生　／　保護者　／　その他・無回答
価格の事前知識　あり・なし・不明　　プレイ　クリア・途中・未判定

1　価格を見る前に
最初に何をすればよいかわかりましたか？
すぐに・試すうちに・ヒントで・わからなかった

覚えている場面や迷ったところ



明日も遊びたいですか？　はい・迷う・いいえ・不明

本編を選ぶ上限額　　約　　　　　円 ／ 無料でも選ばない ／ 不明
理由



2　上の回答後に進行役が設定価格を提示　（　　　　　　　）
この条件なら　使いたい・購入したい・相談したい・見送る・迷う

判断の決め手、または見送りの理由



確かめたいこと
`}
ids("blank").onclick=()=>{blank();window.print()};
ids("printed").onclick=()=>{if(form.reportValidity()){ids("paper").textContent=formText();window.print()}};
window.onafterprint=blank;
ids("clear").onclick=()=>{if(confirm("この作品の回答を消去しますか？")){drafts[current]={fields:{},tried:false,solved:false,seen:false};const i=current;current=null;showGame(i,true);ids("play").scrollIntoView()}};
blank();showGame(selectedGame(),true);
