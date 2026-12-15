const symbols = ["🀄","🀅","🀆","🀇","🀈","🀉","🀙","🀚","🀛","🀐","🀑","🀒","🌸","🐉","🪙"];
const weights = [7,7,7,8,8,8,8,8,8,8,8,8,6,3,4];
let balance=10000, bet=100, busy=false, mode="2", autoLeft=0;
const $=id=>document.getElementById(id);
const reels=$("reels"), result=$("result");
function fmt(n){return n.toLocaleString("id-ID")}
function update(){ $("balance").textContent=fmt(balance); $("bet").textContent=fmt(bet); }
function pick(){let total=weights.reduce((a,b)=>a+b,0),r=Math.random()*total;for(let i=0;i<weights.length;i++){r-=weights[i];if(r<=0)return symbols[i]}return symbols[0]}
function render(grid,winning=[]){reels.innerHTML="";for(let c=0;c<5;c++){const col=document.createElement("div");col.className="reel";for(let r=0;r<3;r++){const tile=document.createElement("div");tile.className="tile"+(winning.includes(`${c}-${r}`)?" win":"");tile.textContent=grid[c][r];col.appendChild(tile)}reels.appendChild(col)}}
function evaluate(grid){let wins=[];let payout=0;for(let r=0;r<3;r++){let first=grid[0][r],count=1;for(let c=1;c<5;c++){if(grid[c][r]===first||grid[c][r]==="🐉")count++;else break}if(count>=3){let cells=[];for(let c=0;c<count;c++)cells.push(`${c}-${r}`);wins.push(...cells);payout+=bet*(count===3?2:count===4?5:12)}}return {wins,payout}}
function spin(){if(busy)return;if(balance<bet){result.textContent="KREDIT VIRTUAL TIDAK CUKUP";autoLeft=0;return}busy=true;$("spin").disabled=true;$("auto").disabled=true;balance-=bet;update();result.textContent="MEMUTAR…";let ticks=0;const interval=setInterval(()=>{let grid=Array.from({length:5},()=>Array.from({length:3},pick));render(grid);ticks++;if(ticks>=9){clearInterval(interval);let outcome=evaluate(grid);if(outcome.payout>0){balance+=outcome.payout;result.textContent=`MENANG +${fmt(outcome.payout)} KREDIT VIRTUAL`;render(grid,outcome.wins)}else{result.textContent="BELUM BERUNTUNG — COBA LAGI";render(grid)}update();busy=false;$("spin").disabled=false;$("auto").disabled=false;if(autoLeft>0){autoLeft--;if(autoLeft>0&&balance>=bet)setTimeout(spin,550);else{autoLeft=0;$("auto").textContent="AUTO ×10"}}}},95)}
$("spin").addEventListener("click",spin);
$("bet-down").addEventListener("click",()=>{if(!busy){bet=Math.max(10,bet-10);update()}});
$("bet-up").addEventListener("click",()=>{if(!busy){bet=Math.min(1000,bet+10);update()}});
$("auto").addEventListener("click",()=>{if(busy)return;if(autoLeft){autoLeft=0;$("auto").textContent="AUTO ×10";return}autoLeft=10;$("auto").textContent="STOP AUTO";spin()});
document.querySelectorAll(".mode").forEach(btn=>btn.addEventListener("click",()=>{if(busy)return;mode=btn.dataset.mode;document.querySelectorAll(".mode").forEach(b=>b.classList.toggle("active",b===btn));$("mode-title").textContent=mode==="2"?"GOLDEN DRAGON":"JADE PHOENIX";result.textContent=mode==="2"?"MODE WAYS 2 STYLE DIPILIH":"MODE WAYS 3 STYLE DIPILIH"}));
update();