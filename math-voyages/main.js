showGame(selectedGame());
const buttons=ids("routes");
catalog.routes.forEach((route,k)=>{
  const b=document.createElement("button");buttons.append(b);
  b.textContent=route.name;
  b.onclick=()=>{
    [...buttons.children].forEach(el=>el.setAttribute("aria-pressed",el===b));
    ids("chart").innerHTML='<h3>'+route.question+'</h3><div class="chart-grid">'+games.map((g,i)=>'<section><b>'+g.tag+'　'+g.title+'</b><p>'+route.summaries[i]+'</p><ul>'+route.ids[i].map(n=>'<li>第'+n+'章　'+catalog.chapters[i][n-1][0]+'<small>'+catalog.chapters[i][n-1][1]+'</small></li>').join("")+'</ul><a href="../'+g.slug+'/marketing.html">作品紹介へ ↗</a></section>').join("")+'</div>';
  }
});
buttons.firstElementChild.click();
if(location.hash==="#play")requestAnimationFrame(()=>ids("play").scrollIntoView({behavior:"instant"}));
