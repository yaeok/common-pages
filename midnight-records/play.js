"use strict";
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s)), num=x=>String(x).padStart(2,"0");
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
let audio;
function play(n,len=.26) {
    if(!window.AudioContext)return;
    try{
        audio ||=new AudioContext();
        audio.resume();
        const voice=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime;
        voice.frequency.value=n;
        voice.connect(gain).connect(audio.destination);
        gain.gain.setValueAtTime(.0001,t);
        gain.gain.exponentialRampToValueAtTime(.093,t+.02);
        gain.gain.exponentialRampToValueAtTime(.0001,t+len);
        voice.start(t);voice.stop(t+len+.01);
    }catch{}
}
function demo(el,wind) {
    const canvas=el.querySelector("canvas"), c=canvas.getContext("2d"), [minus,plus,go]=el.querySelectorAll(".tools button");
    c.scale(2,2);
    const tip=el.querySelector(".note"), base=tip.textContent, value=el.querySelector("output"), label=go.textContent;
    const targets=wind?[5,3,7,4,6,2]:[3,5,2,4,6,1];
    let answer=targets[0], a=1, start=null, origin=0, playing=false, won=false, round=0;
    function draw(f=-1) {
        c.clearRect(0,0,450,234);
        const stroke=(points,ink,width=2,dash=[])=>{
            c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.setLineDash(dash);c.strokeStyle=ink;c.lineWidth=width;c.stroke();c.setLineDash([]);
        };
        const circle=(x,y,r,ink,w=0)=>{
            c.beginPath();c.arc(x,y,r,0,Math.PI*2);
            if(w){c.strokeStyle=ink;c.lineWidth=w;c.stroke()}else{c.fillStyle=ink;c.fill()}
        };
        const wave=(fn,col,w=2,dash=[])=>stroke(Array.from({length:401},(_,i)=>[25+i,fn(i/400)]),col,w,dash);
        const text=(x,y,t,col="#fff9df")=>{
            c.font="bold 15px monospace";c.textAlign="center";c.fillStyle=col;
            c.shadowColor="#061824";c.shadowBlur=5;c.fillText(t,x,y);c.shadowBlur=0;
        };
        if(wind){
            const y=val=>220-23*val;
            const curve=x=>y(a)+Math.pow((x-.5)*10,2)*23;
            for(let j=1;j<=8;j++) {
                stroke([[34,y(j)],[47,y(j)]],"#fffee8a6",1.5);
                if(j===a||j===answer)text(20,y(j)+5,j);
            }
            circle(225,y(answer),28,"#ffe0817a",1.5);
            circle(225,y(answer),21,"#f0871a",9);circle(225,y(answer),21,"#ffe082",5);
            circle(225,y(answer),17,"#fff8d9",2);
            circle(225,y(answer),3,"#ffe59d");
            stroke([[225,y(answer)],[225,y(a)]],"#fff1c2",2,[4,4]);
            wave(curve,"#0b2a4277",5);
            wave(curve,won?"#ffdc73":"#fff8df",2.5,[6,5]);
            const u=f>=0?.5+Math.sqrt(a)/10*(2*f-1):.5;
            c.save();c.translate(25+u*400,curve(u));c.rotate(Math.atan(11.5*(u-.5)));
            function part(color,...coords) {
                c.fillStyle=color;c.beginPath();coords.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fill();
            }
            part("#9a2016",[-19,-5],[-5,-26],[19,-4]);
            part("#ed3715",[-42,4],[-11,-4],[22,0],[-7,11],[-32,23],[-18,7]);
            part("#ff6134",[-8,8],[-32,-29],[20,-2]);
            part("#fff6de",[-9,1],[24,-8],[32,-4],[9,7]);
            part("#dc3116",[0,-2],[23,-10],[35,-5],[9,2]);
            c.restore();
            text(359,39,"y = −x² + "+a);
        }else{
            c.fillStyle="#05161cce";c.fillRect(16,12,418,144);
            for(let x=25;x<=425;x+=25)stroke([[x,23],[x,136]],"#a6f4eb30",1);
            for(let y=30;y<=130;y+=25)stroke([[25,y],[425,y]],"#a6f4eb30",1);
            const graph=n=>u=>80-46*Math.sin(2*Math.PI*n*u);
            wave(graph(answer),"#ff784d",4,[7,5]);wave(graph(a),won?"#83f3d9":"#fff9e6",2.8);
            if(f>=0)stroke([[25+400*f,23],[25+400*f,137]],"#85ecdf",2);
            text(29,150,"0");text(225,150,"π");text(414,150,"2π");
            circle(225,195,38,"#03121a");
            for(let r=21;r<38;r+=3)circle(225,195,r,"#36515d",1);
            circle(225,195,16,"#fb7843");
            const rot=a*1.6+Math.max(0,f)*Math.PI*2;
            circle(225+28*Math.cos(rot),195+28*Math.sin(rot),2.5,"#fff2df");
            stroke([[278,167],[268,167],[253,197]],"#fcebd6",4);
            text(113,201,"y = 3 sin("+a+"x)");
            text(347,201,"←     →","#9ae8de");
        }
        value.value=(wind?"高さ ":"波の数 ")+a;
        minus.disabled=a===1;plus.disabled=a===(wind?8:6);
    }
    function adjust(n) {
        if(playing||won)return;
        const old=a;
        a=Math.max(1,Math.min(wind?8:6,n));
        if(a!==old)play(wind?270+45*a:110*a);
        tip.textContent=a===answer?(wind?"頂点が重なった。飛ばしてみよう。":"波が重なった。針を落とそう。"):base;
        draw();
    }
    minus.onclick=()=>adjust(a-1);plus.onclick=()=>adjust(a+1);
    canvas.onkeydown=e=>{
        if(!["ArrowRight","ArrowLeft","ArrowUp","ArrowDown"].includes(e.key))return;
        e.preventDefault();adjust(a+(["ArrowRight","ArrowUp"].includes(e.key)?1:-1));
    };
    const drag=e=>{
        if(start===null)return;
        const rect=canvas.getBoundingClientRect();
        adjust(wind?Math.round((220-(e.clientY-rect.top)/rect.height*234)/23):origin+Math.round((e.clientX-start)/rect.width*9));
    };
    canvas.onpointerdown=e=>{start=e.clientX;origin=a;canvas.setPointerCapture(e.pointerId);drag(e)};
    canvas.onpointermove=drag;
    canvas.onpointercancel=canvas.onpointerup=()=>start=null;
    go.onclick=()=>{
        if(playing)return;
        if(won) {
            won=false;answer=targets[++round%targets.length];
            go.textContent=label;tip.textContent=base;draw();return;
        }
        playing=true;
        const begin=performance.now();
        play(wind?280+45*a:a*110,.8);
        function frame(t){
            const f=reduced?1:Math.max(0,Math.min(1,(t-begin)/780));
            draw(f);
            if(f<1){requestAnimationFrame(frame);return}
            playing=false;won=a===answer;
            if(won){
                go.textContent="もう一度";
                tip.textContent=wind?"届いた！ x＝0 のときにいちばん高い。頂点は (0, "+a+")。":"録音完了。山が "+a+" つ。1周期は 2π ÷ "+a+"。";
            }else tip.textContent=wind?(a<answer?"輪の下を通った。もう少し上げよう。":"輪の上を通った。少し下げよう。"):(a<answer?"白い山が足りない。もう少し右へ。":"白い山が多い。今度は左へ。");
            draw();
        }
        requestAnimationFrame(frame);
    };
    draw();
}
demo($("#sound"),false);
