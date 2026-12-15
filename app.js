const names=["fa","zhong","bai","wan8","tong2","tong3","tong5","bamboo1","bamboo5"];
const balanceEl=document.getElementById("balance"),bottomBalance=document.getElementById("balance-bottom"),betEl=document.getElementById("bet"),winEl=document.getElementById("win"),lastWin=document.getElementById("last-win"),reels=document.getElementById("reels"),statusEl=document.getElementById("status"),spinBtn=document.getElementById("spin"),autoBtn=document.getElementById("auto"),turboBtn=document.getElementById("turbo"),toastEl=document.getElementById("toast");
let balance=10000,bet=100,busy=false,autoCount=0,mode=2,history=[],turbo=false,skip=false,currentGrid=null,audioCtx=null;const tilePools=[[],[],[],[],[]];
const activeAnimations=new Set();
const fmt=n=>Math.floor(n).toLocaleString("id-ID");
const sleep=ms=>new Promise(resolve=>{const end=performance.now()+(skip?Math.min(ms,35):ms);const tick=()=>{if(skip||performance.now()>=end)resolve();else setTimeout(tick,Math.min(30,end-performance.now()))};tick()});
function update(){balanceEl.textContent=fmt(balance);bottomBalance.textContent=fmt(balance);betEl.textContent=fmt(bet)}
function toast(t){toastEl.textContent=t;toastEl.classList.add("show");setTimeout(()=>toastEl.classList.remove("show"),1700)}
function symbol(col=0){let r=Math.random();if(r<.025)return "WILD";if(r<.05)return "SCATTER";let n=names[Math.floor(Math.random()*names.length)];return col>0&&col<4&&Math.random()<.22?n+"_gold":n}
function updateTile(d,value){d.className="tile";d.dataset.value=value;d.removeAttribute("style");let im=d.firstElementChild;if(value==="WILD"||value==="SCATTER"){d.classList.add("special",value.toLowerCase());im.src="/assets/tiles/"+value.toLowerCase()+".png";im.alt=value==="WILD"?"Wild ingot emas":"Scatter Sheng merah medali emas"}else{im.src="/assets/tiles/"+value+".png";im.alt="Simbol mahjong "+value.replace("_gold"," emas")}return d}
function tileNode(value){let d=document.createElement("div");let im=document.createElement("img");im.loading="eager";im.draggable=false;d.appendChild(im);return updateTile(d,value)}
function pooledTiles(c,count){let pool=tilePools[c];while(pool.length<count)pool.push(tileNode(names[pool.length%names.length]));return pool.slice(0,count)}
function makeGrid(){return Array.from({length:5},()=>Array.from({length:5},(_,c)=>symbol(c)))}
function columnValues(grid,c){return grid.map(row=>row[c])}
function buildColumns(){reels.innerHTML="";for(let c=0;c<5;c++){let col=document.createElement("div");col.className="reel";let strip=document.createElement("div");strip.className="reel-strip";col.appendChild(strip);reels.appendChild(col)}}
function stripEl(c){return reels.children[c].querySelector(".reel-strip")}
function setColumn(c,values){let strip=stripEl(c),nodes=pooledTiles(c,values.length);values.forEach((v,i)=>updateTile(nodes[i],v));strip.replaceChildren(...nodes);strip.style.transform="translate3d(0,0,0)";strip.classList.remove("spinning")}
function render(grid){currentGrid=grid;for(let c=0;c<5;c++)setColumn(c,columnValues(grid,c));markScatterAnticipation(grid)}
function tileStep(c){let strip=stripEl(c),tile=strip.querySelector(".tile");if(!tile)return 88;let gap=parseFloat(getComputedStyle(strip).rowGap||getComputedStyle(strip).gap)||4;return tile.getBoundingClientRect().height+gap}
function markScatterAnticipation(grid){let count=grid.flat().filter(v=>v==="SCATTER").length;reels.querySelectorAll(".tile.scatter").forEach(n=>n.classList.toggle("anticipation",count>=2));reels.classList.remove("scatter-anticipation")}
function score(grid){let payout=0,winners=[];for(let r=0;r<5;r++){let first=grid[r][0].replace("_gold",""),count=1;if(first==="WILD"||first==="SCATTER")continue;for(let c=1;c<5;c++){if(grid[r][c].replace("_gold","")===first||grid[r][c]==="WILD")count++;else break}if(count>=3){for(let c=0;c<count;c++)winners.push(r+"-"+c);payout+=bet*(count===3?2:count===4?5:12)}}return {payout,winners}}
function setMultiplier(step){document.querySelectorAll(".multiplier span").forEach((el,i)=>{let on=i===Math.min(step,3);el.classList.toggle("active",on);if(on){el.classList.remove("multiplier-pop");void el.offsetWidth;el.classList.add("multiplier-pop")}})}
function beep(freq=180,dur=.045,gain=.018){try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==="suspended")audioCtx.resume();let o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type="sine";o.frequency.value=freq;g.gain.setValueAtTime(gain,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+dur);o.connect(g).connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+dur)}catch(e){}}
function track(anim){activeAnimations.add(anim);anim.finished.catch(()=>{}).finally(()=>activeAnimations.delete(anim));return anim}
function animateCounter(from,to,duration){return new Promise(resolve=>{if(skip||duration<=0){winEl.textContent=fmt(to);lastWin.textContent=fmt(to);resolve();return}let start=performance.now();let frame=now=>{let t=Math.min(1,(now-start)/duration),e=1-Math.pow(1-t,3),v=from+(to-from)*e;winEl.textContent=fmt(v);lastWin.textContent=fmt(v);if(t<1&&!skip)requestAnimationFrame(frame);else{winEl.textContent=fmt(to);lastWin.textContent=fmt(to);resolve()}};requestAnimationFrame(frame)})}
async function spinReels(finalGrid){
  let scatterBefore=[];
  for(let c=0;c<5;c++)scatterBefore[c]=finalGrid.flatMap(row=>row.slice(0,c)).filter(v=>v==="SCATTER").length;
  reels.classList.remove("win-dim");
  let jobs=[];
  for(let c=0;c<5;c++){
    let strip=stripEl(c),finalValues=columnValues(finalGrid,c);
    let extra=(turbo?9:15)+c*2;
    let values=[];
    for(let i=0;i<extra;i++)values.push(symbol(c));
    values.push(...finalValues);
    let nodes=pooledTiles(c,values.length);values.forEach((v,i)=>updateTile(nodes[i],v));strip.replaceChildren(...nodes);
    let step=tileStep(c),distance=extra*step;
    strip.classList.add("spinning");
    strip.style.transform=`translate3d(0,${-distance}px,0)`;
    let anticipation=scatterBefore[c]>=2;
    let duration=(turbo?560+c*75:1080+c*165)+(anticipation?(turbo?360:720):0);
    if(anticipation)reels.children[c].classList.add("anticipation-column")
    let anim=track(strip.animate([
      {transform:`translate3d(0,${-distance}px,0)`,opacity:1,offset:0},
      {transform:`translate3d(0,${-distance*.72}px,0) scaleY(1.045)`,opacity:.96,offset:.22},
      {transform:`translate3d(0,${-distance*.28}px,0) scaleY(1.03)`,opacity:.97,offset:.62},
      {transform:"translate3d(0,7px,0)",opacity:1,offset:.9},
      {transform:"translate3d(0,-3px,0)",opacity:1,offset:.96},
      {transform:"translate3d(0,0,0)",opacity:1,offset:1}
    ],{duration,easing:"cubic-bezier(.14,.72,.16,1)",fill:"forwards"}));
    jobs.push(anim.finished.catch(()=>{}).then(()=>{
      strip.classList.remove("spinning");
      reels.children[c].classList.remove("anticipation-column");
      setColumn(c,finalValues);
      beep(150+c*22,.04,.014);
      let landedScatters=finalGrid.flatMap(row=>row.slice(0,c+1)).filter(v=>v==="SCATTER").length;
      reels.classList.toggle("scatter-anticipation",landedScatters>=2&&c<4);if(landedScatters>=2&&c<4)statusEl.textContent="2 SCATTER… REEL PENENTU MELAMBAT";
      reels.querySelectorAll(".tile.scatter").forEach(n=>n.classList.toggle("anticipation",landedScatters>=2));
    }));
  }
  await Promise.all(jobs);
  reels.classList.remove("scatter-anticipation");
  markScatterAnticipation(finalGrid);
}
function spawnParticles(node){
  let frame=reels.getBoundingClientRect(),rect=node.getBoundingClientRect();
  for(let i=0;i<6;i++){
    let p=document.createElement("i");p.className="particle";p.textContent=i%3?"✦":"●";
    p.style.left=(rect.left-frame.left+rect.width/2)+"px";p.style.top=(rect.top-frame.top+rect.height/2)+"px";
    reels.appendChild(p);
    let angle=(Math.PI*2*i)/6+Math.random()*.5,dist=24+Math.random()*28;
    track(p.animate([
      {transform:"translate(-50%,-50%) scale(.5)",opacity:1},
      {transform:`translate(${Math.cos(angle)*dist-8}px,${Math.sin(angle)*dist-18}px) scale(1.15) rotate(120deg)`,opacity:0}
    ],{duration:skip?80:520,easing:"cubic-bezier(.16,.84,.3,1)"})).finished.catch(()=>{}).finally(()=>p.remove());
  }
}
async function cascade(grid,step=0,total=0){
  let out=score(grid);
  if(!out.payout){setMultiplier(0);reels.classList.remove("win-dim");finishSpin(total);return}
  let mult=[1,2,3,5][Math.min(step,3)],previous=total;
  total+=out.payout*mult;
  setMultiplier(step);
  statusEl.textContent=step?`CASCADE ×${mult} • SIMBOL MENANG RUNTUH`:"KOMBINASI MENANG!";
  document.querySelector(".win-banner").classList.remove("banner-pop");void document.querySelector(".win-banner").offsetWidth;document.querySelector(".win-banner").classList.add("banner-pop");
  reels.classList.add("win-dim");
  let winnerNodes=[];
  out.winners.forEach(key=>{let [r,c]=key.split("-").map(Number);let node=stripEl(c).children[r];node.classList.add("win");winnerNodes.push({r,c,node,value:grid[r][c]})});
  beep(520+step*90,.09,.02);
  await Promise.all([animateCounter(previous,total,turbo?260:560),sleep(turbo?330:680)]);
  winnerNodes.forEach(x=>spawnParticles(x.node));
  let vanishJobs=winnerNodes.filter(x=>!x.value.endsWith("_gold")).map(x=>track(x.node.animate([
    {transform:"scale(1.06)",opacity:1,filter:"brightness(1.55)"},
    {transform:"scale(.72) rotate(-4deg)",opacity:0,filter:"brightness(2)"}
  ],{duration:skip?60:(turbo?150:270),easing:"cubic-bezier(.3,.7,.3,1)",fill:"forwards"})).finished.catch(()=>{}));
  let goldJobs=winnerNodes.filter(x=>x.value.endsWith("_gold")).map(async x=>{
    x.node.classList.add("gold-flip");
    await sleep(turbo?90:160);
    let wild=tileNode("WILD");wild.classList.add("win","wild-born");x.node.replaceWith(wild);x.node=wild;
    await sleep(turbo?90:170);
  });
  await Promise.all([...vanishJobs,...goldJobs]);
  let winSet=new Set(out.winners),fallJobs=[];
  for(let c=0;c<5;c++){
    let oldNodes=[...stripEl(c).children],oldTops=oldNodes.map(n=>n.getBoundingClientRect().top);
    let finalValues=Array(5).fill(null),finalNodes=Array(5).fill(null);
    for(let r=0;r<5;r++)if(winSet.has(r+"-"+c)&&grid[r][c].endsWith("_gold")){finalValues[r]="WILD";finalNodes[r]=oldNodes[r]}
    let survivors=[];
    for(let r=4;r>=0;r--)if(!winSet.has(r+"-"+c))survivors.push({value:grid[r][c],node:oldNodes[r],oldTop:oldTops[r]});
    for(let r=4;r>=0;r--){
      if(finalValues[r])continue;
      let s=survivors.shift();
      if(s){finalValues[r]=s.value;finalNodes[r]=s.node;finalNodes[r].dataset.oldTop=s.oldTop}
      else{finalValues[r]=symbol(c);let spare=tilePools[c].find(n=>!oldNodes.includes(n)&&!finalNodes.includes(n));finalNodes[r]=updateTile(spare||tileNode(finalValues[r]),finalValues[r]);finalNodes[r].dataset.isNew="1"}
    }
    for(let r=0;r<5;r++)grid[r][c]=finalValues[r];
    let strip=stripEl(c);strip.replaceChildren(...finalNodes);
    let stepPx=tileStep(c);
    finalNodes.forEach((node,r)=>{
      node.classList.remove("win","gold-flip");
      let finalTop=node.getBoundingClientRect().top;
      let delta=node.dataset.isNew?-(stepPx*(r+2)):((Number(node.dataset.oldTop)||finalTop)-finalTop);
      delete node.dataset.oldTop;delete node.dataset.isNew;
      if(Math.abs(delta)<1)return;
      let anim=track(node.animate([
        {transform:`translate3d(0,${delta}px,0) scaleY(1.025)`,opacity:.97},
        {transform:"translate3d(0,5px,0)",opacity:1,offset:.86},
        {transform:"translate3d(0,-2px,0)",offset:.95},
        {transform:"translate3d(0,0,0)",offset:1}
      ],{duration:skip?60:(turbo?300:500)+c*24,easing:"cubic-bezier(.22,.78,.28,1)",fill:"both"}));
      fallJobs.push(anim.finished.catch(()=>{}));
    });
  }
  reels.classList.remove("win-dim");
  markScatterAnticipation(grid);
  await Promise.all(fallJobs);
  await sleep(turbo?70:140);
  return cascade(grid,step+1,total);
}
function finishSpin(total){
  balance+=total;winEl.textContent=fmt(total);lastWin.textContent=fmt(total);
  statusEl.textContent=total?"KOMBINASI MENANG!":"SIMULASI • KREDIT VIRTUAL";
  history.unshift({mode,bet,win:total});history=history.slice(0,20);
  if(total)toast("Menang "+fmt(total)+" kredit virtual");
  update();busy=false;skip=false;spinBtn.classList.remove("spinning");spinBtn.textContent="↻";
  if(autoCount>0){autoCount--;if(autoCount>0&&balance>=bet)setTimeout(spin,turbo?260:520);else{autoCount=0;autoBtn.querySelector("small").textContent="AUTO";autoBtn.classList.remove("active-control")}}
}
async function spin(){
  if(busy){skip=true;statusEl.textContent="MENGHENTIKAN REEL…";activeAnimations.forEach(a=>{try{a.finish()}catch(e){}});return}
  if(balance<bet){autoCount=0;toast("Kredit virtual tidak cukup");return}
  busy=true;skip=false;spinBtn.classList.add("spinning");spinBtn.textContent="■";
  balance-=bet;update();setMultiplier(0);statusEl.textContent=turbo?"TURBO • KETUK UNTUK HENTIKAN REEL":"MEMUTAR SIMBOL…";winEl.textContent="0";lastWin.textContent="0";
  beep(240,.05,.016);
  let finalGrid=makeGrid();
  await spinReels(finalGrid);
  currentGrid=finalGrid;
  await cascade(finalGrid);
}
spinBtn.addEventListener("pointerdown",e=>{e.preventDefault();spin()});
document.getElementById("bet-down").addEventListener("click",()=>{if(!busy){bet=Math.max(10,bet-10);update()}});
document.getElementById("bet-up").addEventListener("click",()=>{if(!busy){bet=Math.min(1000,bet+10);update()}});
autoBtn.addEventListener("click",()=>{if(autoCount){autoCount=0;autoBtn.querySelector("small").textContent="AUTO";autoBtn.classList.remove("active-control");toast("Auto dihentikan");return}if(busy)return;autoCount=10;autoBtn.querySelector("small").textContent="STOP";autoBtn.classList.add("active-control");spin()});
turboBtn.addEventListener("click",()=>{turbo=!turbo;turboBtn.classList.toggle("active-control",turbo);turboBtn.querySelector("small").textContent=turbo?"TURBO ON":"TURBO";toast(turbo?"Turbo aktif":"Turbo mati")});
document.getElementById("max-bet").addEventListener("click",()=>{if(!busy){bet=1000;update();toast("Taruhan virtual maksimum")}});
document.getElementById("add-credit").addEventListener("click",()=>{if(!busy){balance+=10000;update();toast("+10.000 kredit demo")}});
document.getElementById("home").addEventListener("click",()=>{if(busy)return;autoCount=0;balance=10000;bet=100;winEl.textContent="0";lastWin.textContent="0";setMultiplier(0);render(makeGrid());update();toast("Demo direset")});
document.getElementById("menu").addEventListener("click",()=>{let text=history.length?history.slice(0,5).map(x=>`Bet ${fmt(x.bet)} • Menang ${fmt(x.win)}`).join(" | "):"Belum ada putaran";toast(text)});
document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>{if(busy)return;mode=Number(b.dataset.mode);document.querySelectorAll("[data-mode]").forEach(x=>x.classList.toggle("selected",x===b));document.getElementById("game-name").textContent="WAYS "+mode;statusEl.textContent="MODE WAYS "+mode+" STYLE";toast("Mode demo "+mode+" dipilih")}));
buildColumns();for(let c=0;c<5;c++)pooledTiles(c,32);render(makeGrid());update();[...names,...names.map(n=>n+"_gold"),"wild","scatter"].forEach(n=>{let im=new Image();im.src="/assets/tiles/"+n+".png";if(im.decode)im.decode().catch(()=>{})});
