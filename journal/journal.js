/* 여행 일기 — 뉴욕 앱(trip-3d)의 "일기" 탭.
   앱 본체의 전역(SB, ME, DAYS, MEM, BKO, sd, tY, CITY, photoUrl, myName, dayTitle, isLeg, sb, loadAll, openSheet, toast, shrink)을 그대로 씀.
   저장: bookings 표에 id "jr:<날짜>:<이메일>" (글), "jn:<날짜>:<받는이>:<쓴이>:<시각>" (포스트잇). 사진은 사진 탭의 memories를 그대로 씀. */
const BASE = new URL("./", import.meta.url).href;
const IMG = n => `${BASE}img/${n}.webp`;
const e2 = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rnd = (s, i) => (hash(s + ":" + i) % 1000) / 1000;
const DOW = "일월화수목금토";
const ymd = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const pdate = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const W = "url(" + IMG("polaroid") + ") 50% 100%/100% 500%";

const CODE = {sel: "ICN", nyc: "NYC", dc: "WAS", tor: "YTO"};
const CNAME = {sel: "SEOUL", nyc: "NEW YORK", dc: "WASHINGTON D.C.", tor: "TORONTO"};
const MAPS = {nyc: "map_nyc", dc: "map_dc", tor: "map_tor"};
const TAPES = [0,1,2,3,4,5,6,7].map(i => "t" + i);
const REAL = {f0:"flower0",f1:"flower1",f2:"flower2",f3:"flower3",f4:"flower4",f5:"flower5",f6:"flower6",f7:"flower7",f8:"flower8",f9:"flower9",
  compass:"compass",plane:"plane",clover:"clover",metro:"metro",ltag:"ltag",postcard:"postcard",envelope:"envelope",passport:"passport",
  ticket:"eph0",tag:"eph1",sleeve:"eph2",bus:"eph3",bow:"eph5",label:"eph6",heart:"",stamp:"stamp",film:"film",clip:"clip"};
const SSIZE = {heart:60,ticket:118,tag:84,sleeve:120,bus:70,bow:90,label:118,stamp:60,film:140,clip:34,f3:70,f7:70,f1:88,f9:84,
  compass:80,plane:110,clover:78,metro:104,ltag:84,postcard:130,envelope:126,passport:84};
const stkImg = (k, seed) => { const f = k === "heart" ? "heart" + hash(seed || k) % 6 : (REAL[k] || "flower" + hash(seed || k) % 10); return `<img src="${IMG(f)}" alt="" style="width:100%">`; };
const SLOTS = [{top:"12px",right:"24px"},{top:"40%",left:"-18px"},{bottom:"20px",right:"40px"},{top:"64%",right:"-14px"}];
const WX = {sun:'<circle cx="20" cy="20" r="7"/><path d="M20 4v5M20 31v5M4 20h5M31 20h5M8.5 8.5l3.5 3.5M28 28l3.5 3.5M8.5 31.5l3.5-3.5M28 12l3.5-3.5"/>',
  cloud:'<path d="M11 29h18a7 7 0 0 0 0-14 9 9 0 0 0-17-1 7.5 7.5 0 0 0-1 15z"/>',
  rain:'<path d="M11 23h18a6 6 0 0 0 0-12 8 8 0 0 0-15-1 6.5 6.5 0 0 0-3 13z"/><path d="M13 28l-2 5M20 28l-2 5M27 28l-2 5"/>',
  snow:'<path d="M20 5v30M7 12.5l26 15M7 27.5l26-15"/><path d="M16 7l4 3 4-3M16 33l4-3 4 3"/>'};
const WXN = {sun:"맑음",cloud:"흐림",rain:"비",snow:"눈"};
const wx = k => WX[k] ? `<svg class="wx" viewBox="0 0 40 40" fill="none" stroke="#45454a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-label="${WXN[k]}">${WX[k]}</svg>` : "";
const LAY = {1:[{s:[[13,3,74,1.05]]},{s:[[17,3,66,.8]]}],2:[{s:[[2,2,56,.8],[45,34,52,1.12]]},{s:[[3,10,58,1.25],[54,1,43,.78]]}],
  3:[{s:[[1,2,60,1.3],[59,6,38,.78],[18,52,48,1.1]]},{s:[[3,3,42,.78],[43,1,54,1.22],[38,47,52,1.05]]}],
  4:[{s:[[1,2,49,1.15],[52,6,45,.85],[5,47,42,.85],[50,62,47,1.25]]},{s:[[4,1,44,.82],[49,3,48,1.2],[2,56,50,1.25],[53,46,43,.82]]}]};

let J = null; // {el, di, members, urls}

function css() {
  if (document.getElementById("jr-css")) return;
  const l = document.createElement("link"); l.rel = "stylesheet";
  l.href = "https://fonts.googleapis.com/css2?family=Hi+Melody&family=Gaegu:wght@400;700&display=swap"; document.head.append(l);
  const s = document.createElement("style"); s.id = "jr-css";
  s.textContent = `
#jr{position:fixed;inset:0;z-index:80;overflow:auto;-webkit-overflow-scrolling:touch;color:#38383d;font-family:'Hi Melody',cursive;--lead:#38383d;
 background:linear-gradient(rgba(0,0,0,.04),rgba(0,0,0,.04)),url(${IMG("desk").replace(".webp",".jpg")}) center/cover fixed #b88a5f;opacity:0;transition:opacity .25s}
#jr.on{opacity:1}
#jr *{box-sizing:border-box;min-width:0}
#jr button{font:inherit;color:inherit;cursor:pointer;border:0;background:none}
#jr .jt{display:flex;align-items:center;gap:10px;flex-wrap:wrap;max-width:1200px;margin:0 auto;padding:calc(env(safe-area-inset-top) + 16px) 16px 6px}
#jr .jx{width:46px;height:46px;background:${W};font-size:26px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.25));transform:rotate(-3deg)}
#jr .jcity{position:relative;font:30px/1 'Hi Melody';padding:13px 22px 9px;background:url(${IMG("scrap0")}) center/100% 100%;color:#2a2018;transform:rotate(-1.5deg);filter:drop-shadow(0 3px 3px rgba(0,0,0,.25))}
#jr .jsp{flex:1}
#jr .jb{position:relative;background:url(${IMG("scrap0")}) 50% 40%/150% 220%;color:#2a2018;min-height:46px;padding:10px 18px 7px;font:22px/1 'Hi Melody';filter:drop-shadow(0 3px 3px rgba(0,0,0,.28));transform:rotate(var(--br,-1deg))}
#jr .jb.go{background-image:url(${IMG("scrap3")});background-size:150% 200%;color:#3a2326;--br:-2deg}
#jr .jb.go::before{content:'';position:absolute;top:-10px;left:50%;width:58px;height:24px;translate:-50% 0;background:url(${IMG("tape2")}) center/100% 100%;transform:rotate(4deg);opacity:.9}
#jr .jnav{display:flex;align-items:center;justify-content:center;gap:8px;margin:8px auto 18px;padding:0 16px}
#jr .jday{position:relative;font:26px/1 'Hi Melody';min-width:8em;text-align:center;background:${W};padding:12px 16px 8px;transform:rotate(-1deg);filter:drop-shadow(0 3px 3px rgba(0,0,0,.28))}
#jr .jday::before{content:'';position:absolute;top:-12px;left:50%;width:74px;height:26px;translate:-50% 0;background:url(${IMG("tape3")}) center/100% 100%;transform:rotate(-3deg);opacity:.9}
#jr .jarw{width:46px;height:46px;background:url(${IMG("scrap0")}) 50% 50%/300%;font:30px/1 'Hi Melody';color:#2a2018;filter:drop-shadow(0 2px 2px rgba(0,0,0,.25));clip-path:polygon(4% 8%,96% 0,100% 90%,6% 100%)}
#jr .jarw:disabled{opacity:.35}
#jr .jw{position:relative;max-width:1290px;margin:0 auto;padding-bottom:calc(env(safe-area-inset-bottom) + 70px)}
#jr .jbook{position:relative;z-index:1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);max-width:1480px;margin:0 auto;padding:0 16px;perspective:2600px;filter:drop-shadow(0 14px 16px rgba(30,15,5,.32));touch-action:pan-y}
#jr .pg{position:relative;min-height:680px;border-style:solid;border-width:0;border-image-repeat:stretch;color:var(--lead)}
#jr .pg{isolation:isolate}
#jr .pg::before{content:'';position:absolute;z-index:-1;pointer-events:none}
#jr .pg.L::before{inset:26px 26px 30px 46px;background:radial-gradient(circle,rgba(110,96,78,.42) 1px,transparent 1.45px) 0 0/20px 20px}
#jr .pg.R::before{inset:52px 102px 34px 36px;background:repeating-linear-gradient(transparent 0 31px,rgba(98,100,112,.34) 31px 32.2px)}
#jr .pg.L{padding:44px 40px 56px 58px;border-image-source:url(${IMG("pageL2")});border-image-slice:70 40 70 50 fill;border-image-width:84px 48px 84px 60px}
#jr .pg.R{padding:44px 128px 56px 44px;border-image-source:url(${IMG("pageR2")});border-image-slice:70 110 70 30 fill;border-image-width:84px 132px 84px 36px}
#jr .ph{display:flex;align-items:center;gap:12px;margin-bottom:6px}
#jr .stamp{display:inline-flex;gap:6px;align-items:baseline;color:#6c665e;filter:url(#jpencil);font:18px 'Hi Melody'}
#jr .stamp b{font:400 26px/1 'Hi Melody';color:#38383d}
#jr .who{font:24px/1 'Hi Melody';color:#6c665e}
#jr .wx{margin-left:auto;width:34px;height:34px}
#jr .who,#jr .ttl,#jr .txt,#jr .torn,#jr .cap,#jr .tag,#jr .note,#jr .emp p,#jr .wx,#jr .pw,#jr .sub{filter:url(#jpencil)}
#jr .tlab{display:inline-block;margin:12px 0 6px -10px;padding:14px 34px 12px;background:var(--tl) center/100% 100%;transform:rotate(var(--r));max-width:100%}
#jr .tlab span{display:block;font:34px/1.1 'Hi Melody';filter:url(#jpencil);overflow-wrap:anywhere}
#jr .R .tlab span{font:700 28px/1.15 'Gaegu'}
#jr .ttl{margin:8px 0 2px;font:400 42px/1.1 'Hi Melody'}
#jr .R .ttl{font:700 34px/1.1 'Gaegu'}
#jr .sub{font:21px/1.3 'Hi Melody';color:#6c665e;margin:2px 0 0}
#jr .txt{font:26px/34px 'Hi Melody';white-space:pre-wrap;overflow-wrap:anywhere}
#jr .R .txt{font:400 22px/32px 'Gaegu';color:#303035}
#jr .bw{position:relative;margin:24px 4px 18px}
#jr .mapbit{position:absolute;z-index:0;inset:-14px -10px auto auto;width:62%;height:70%;opacity:.95;filter:drop-shadow(0 2px 3px rgba(0,0,0,.22));background-repeat:no-repeat;clip-path:polygon(2% 4%,30% 0,62% 3%,98% 0,100% 40%,97% 72%,100% 97%,60% 100%,28% 96%,0 100%,3% 60%,0 30%)}
#jr .blk{position:relative;z-index:1;margin:0;padding:9px;background:#fbfaf5;transform:rotate(var(--r));box-shadow:0 1px 2px rgba(0,0,0,.12),0 6px 14px -8px rgba(0,0,0,.35)}
#jr .blk .bg{display:grid;gap:5px;aspect-ratio:1.35}
#jr .blk.n1 .bg{aspect-ratio:4/3}
#jr .blk.n2 .bg{grid-template-columns:1fr 1fr;aspect-ratio:1.5}
#jr .blk.n3 .bg{grid-template-columns:1.25fr 1fr;grid-template-rows:1fr 1fr}#jr .blk.n3 .bc:first-child{grid-row:span 2}
#jr .blk.n4 .bg{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;aspect-ratio:1.25}
#jr .bc{display:block;padding:0;background:#ddd5c6;cursor:zoom-in;overflow:hidden;min-height:0}
#jr .bc img{display:block;width:100%;height:100%;object-fit:cover;filter:sepia(.14) saturate(.85) contrast(.95) brightness(1.03)}
#jr .bt{position:absolute;z-index:3;width:88px;height:34px;background:center/100% 100%;opacity:.88;mix-blend-mode:multiply}
#jr .bt.a{top:-12px;left:-22px;transform:rotate(-38deg)}#jr .bt.b{bottom:-12px;right:-22px;transform:rotate(-38deg)}
#jr .pics{position:relative;height:0;padding-bottom:var(--h);margin:16px -6px 26px}
#jr .pic{position:absolute;left:var(--x);top:var(--y);width:var(--w);transform:rotate(var(--r));z-index:var(--z);cursor:zoom-in}
#jr .pic img.p{display:block;width:100%;aspect-ratio:var(--ar);object-fit:cover;background:#ddd5c6;filter:sepia(.16) saturate(.86) contrast(.95) brightness(1.03)}
#jr .pola{aspect-ratio:324/391;filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))}
#jr .pola img.p{position:absolute;left:7%;top:5.8%;width:86%;height:73.8%;aspect-ratio:auto}
#jr .pola::after{content:'';position:absolute;inset:0;z-index:2;background:url(${IMG("polaroid")}) 0 0/100% 100%}
#jr .pola .cap{position:absolute;z-index:3;left:8%;right:8%;bottom:6%;font:23px/1.1 'Hi Melody';text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#jr .tape img.p,#jr .clipf img.p{box-shadow:0 3px 6px rgba(0,0,0,.25)}
#jr .clipf img.p{outline:6px solid #fbfaf6}
#jr .wt{position:absolute;z-index:4;width:min(46%,110px);aspect-ratio:2.2;top:-16px;left:50%;translate:-50% 0;transform:rotate(var(--tr));background:var(--tape) center/100% 100%;opacity:.9;mix-blend-mode:multiply}
#jr .clipi{position:absolute;z-index:4;top:-30px;left:16%;width:30px;transform:rotate(-6deg);filter:drop-shadow(1px 2px 1px rgba(0,0,0,.3))}
#jr .stampf{filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))}
#jr .stampf .sf{display:block;background:#fffdf8;padding:9px;-webkit-mask:linear-gradient(#000 0 0) content-box,radial-gradient(circle 3.6px,#0000 96%,#000) -5px -5px/10px 10px;mask:linear-gradient(#000 0 0) content-box,radial-gradient(circle 3.6px,#0000 96%,#000) -5px -5px/10px 10px}
#jr .under{position:absolute;z-index:0;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.18))}
#jr .mapbit{position:absolute;z-index:0;pointer-events:none;opacity:.9;filter:drop-shadow(0 2px 3px rgba(0,0,0,.22));background-repeat:no-repeat}
#jr .stk{position:absolute;z-index:2;width:var(--s);transform:rotate(var(--r));filter:drop-shadow(0 1.5px 1.5px rgba(0,0,0,.28));pointer-events:none}
#jr .pass{position:relative;width:min(100%,430px);aspect-ratio:473/212;background:url(${IMG("pass")}) 0 0/100% 100%;margin:14px 0 6px -6px;transform:rotate(var(--r));filter:drop-shadow(0 3px 4px rgba(0,0,0,.25))}
#jr .pw{position:absolute;font:clamp(15px,4.4cqw,24px)/1 'Hi Melody';color:#2d3550;white-space:nowrap}
#jr .pass{container-type:inline-size}
#jr .pstamp{position:absolute;z-index:3;width:var(--s);transform:rotate(var(--r));pointer-events:none;mix-blend-mode:multiply;opacity:.85}
#jr .pstamp img{width:100%;display:block}
#jr .pstamp b{position:absolute;left:var(--tx);top:var(--ty);translate:-50% -50%;font:700 clamp(11px,2.6cqw,15px)/1 'Gaegu';color:var(--c);filter:url(#jink);white-space:nowrap}
#jr .pstamp{container-type:inline-size}
#jr .torn{position:relative;display:inline-block;max-width:78%;min-width:180px;margin:18px 0 6px 4px;padding:30px 30px 34px;background:var(--tc) center/100% 100%;font:24px/1.3 'Hi Melody';transform:rotate(var(--r));white-space:pre-wrap;overflow-wrap:anywhere}
#jr .R .torn{font:400 20px/1.35 'Gaegu'}
#jr .notes{display:flex;flex-wrap:wrap;gap:14px;justify-content:flex-end;margin-top:22px}
#jr .note{position:relative;background:url(${IMG("postit0")}) center/100% 100%;width:190px;min-height:180px;padding:26px 20px 34px;font:23px/1.25 'Hi Melody';transform:rotate(var(--r));filter:drop-shadow(0 2px 2px rgba(0,0,0,.18))}
#jr .note small{display:block;margin-top:6px;font:15px 'Hi Melody';opacity:.7}
#jr .note button{position:absolute;top:2px;right:4px;width:32px;height:32px;opacity:.5}
#jr .foot{display:flex;gap:6px;flex-wrap:wrap;margin-top:26px}
#jr .lnk{color:#5c574f;text-decoration:underline wavy rgba(70,70,75,.5) 1px;text-underline-offset:5px;min-height:44px;padding:0 8px;font:19px 'Hi Melody'}
#jr .emp{display:grid;place-items:center;text-align:center;min-height:380px}
#jr .emp p{font:28px/1.25 'Hi Melody';margin:0 0 16px}
#jr .dash{padding:38px 22px;width:min(330px,100%);background:${W};transform:rotate(-1.5deg);filter:drop-shadow(0 3px 4px rgba(0,0,0,.22))}
#jr .ovl{position:absolute!important;z-index:4;margin:0}
#jr .flip{position:absolute;z-index:6;transform-style:preserve-3d;transition:transform .95s cubic-bezier(.5,.05,.25,1)}
#jr .flip.next{transform-origin:0 50%}#jr .flip.prev{transform-origin:100% 50%}
#jr .flip .face{position:absolute;inset:0;margin:0;min-height:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden}
#jr .flip .face.back{transform:rotateY(180deg)}
#jr .shd{position:absolute;inset:0;z-index:20;pointer-events:none;opacity:0;animation:jshd .95s ease-in-out}
#jr .next .face:not(.back) .shd,#jr .prev .face.back .shd{background:linear-gradient(to left,rgba(0,0,0,.28),transparent 70%)}
#jr .next .face.back .shd,#jr .prev .face:not(.back) .shd{background:linear-gradient(to right,rgba(0,0,0,.28),transparent 70%)}
@keyframes jshd{50%{opacity:1}}
#jr .jbook.out-next{animation:joN .33s ease-in forwards;transform-origin:0 50%}#jr .jbook.in-next{animation:jiN .42s ease-out}
#jr .jbook.out-prev{animation:joP .33s ease-in forwards;transform-origin:100% 50%}#jr .jbook.in-prev{animation:jiP .42s ease-out}
@keyframes joN{to{transform:perspective(1400px) rotateY(-28deg) translateX(-14%);opacity:0}}@keyframes jiN{from{transform:translateX(16%);opacity:0}}
@keyframes joP{to{transform:perspective(1400px) rotateY(28deg) translateX(14%);opacity:0}}@keyframes jiP{from{transform:translateX(-16%);opacity:0}}
#jr .prop{position:absolute;pointer-events:none;filter:drop-shadow(4px 8px 6px rgba(20,10,0,.35));z-index:0}
#jr .pp{right:-2px;top:70px;width:130px;transform:rotate(12deg)}#jr .pc{left:-26px;bottom:60px;width:110px;transform:rotate(-14deg);z-index:2}
@media(max-width:1300px){#jr .pp{display:none}}
#jr .jtabs{display:none;justify-content:center;gap:4px;margin:-8px 0 8px}
#jr .jtabs button{font:19px 'Hi Melody';color:#2b1d12;opacity:.6;padding:4px 12px;min-height:36px}
#jr .jtabs button[aria-pressed=true]{opacity:1;text-decoration:underline wavy;text-underline-offset:6px}
@media(max-width:760px){
 #jr .jw{padding-bottom:0}
 #jr .jbook{display:block;padding:0;filter:drop-shadow(0 -4px 10px rgba(30,15,5,.25))}
 #jr .jbook>.pg{display:none}#jr .jbook>.pg.on{display:block}
 #jr .pg{min-height:calc(100dvh - 140px)}
 #jr .pg.L{margin:0 -4px 0 -10px;padding:30px 22px calc(40px + env(safe-area-inset-bottom)) 34px;border-image-width:56px 26px 56px 40px}
 #jr .pg.L::before{inset:22px 18px 26px 34px}#jr .pg.R::before{right:64px;left:24px}
 #jr .pstamp{position:relative!important;display:block;right:auto!important;bottom:auto!important;margin:18px 6px 0 auto;--s:120px!important}
 #jr .ph{gap:8px}#jr .stamp,#jr .who{white-space:nowrap}#jr .who{font-size:20px}
 #jr .pg.R{margin:0 -10px 0 -4px;padding:30px 70px calc(40px + env(safe-area-inset-bottom)) 26px;border-image-width:56px 84px 56px 22px}
 #jr .jtabs{display:flex}
 #jr .jt{padding:calc(env(safe-area-inset-top) + 10px) 12px 4px}#jr .jcity{font-size:22px;padding:10px 16px 7px}#jr .jb{font-size:19px;padding:8px 12px 6px}
 #jr .jnav{margin:4px auto 14px}#jr .jday{white-space:nowrap;font-size:19px;padding:10px 12px 7px}#jr .pp,#jr .pc{display:none}
 #jr .emp{min-height:240px}#jr .ttl{font-size:34px}#jr .jday{font-size:22px;min-width:0}#jr .pc{display:none}
}
#jr .ov{position:fixed;inset:0;z-index:90;background:rgba(28,20,14,.6);display:none;place-items:center;padding:16px;overflow:auto}
#jr .ov.on{display:grid}
#jr .sheet{background:url(${IMG("pageL")}) center/100% 100%;width:min(600px,100%);padding:30px 30px 24px;filter:drop-shadow(0 20px 24px rgba(0,0,0,.45));max-height:calc(100dvh - 32px);overflow:auto}
#jr .sheet h2{margin:0 0 10px;font:400 34px/1 'Hi Melody';filter:url(#jpencil)}
#jr .fl{display:block;font:19px 'Hi Melody';color:#6c665e;margin:16px 0 4px}
#jr .in{width:100%;font:18px 'Hi Melody';color:#38383d;background:transparent;border:0;border-bottom:1.5px solid rgba(70,70,75,.35);padding:8px 2px;min-height:44px}
#jr .in.big{font:28px/1.1 'Hi Melody'}
#jr textarea.in{min-height:170px;resize:vertical;font:21px/32px 'Hi Melody';background-image:repeating-linear-gradient(transparent 0 31px,rgba(120,110,95,.35) 31px 32px);background-attachment:local;border:0;padding-top:0}
#jr .row{display:flex;gap:8px;flex-wrap:wrap}
#jr .chip{min-width:48px;min-height:46px;background:${W};display:grid;place-items:center;padding:4px 10px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.2));opacity:.75}
#jr .chip[aria-pressed=true]{opacity:1;background:url(${IMG("scrap0")}) 50% 50%/300%;transform:rotate(-3deg) scale(1.06)}
#jr .chip img{width:42px;height:42px;object-fit:contain}#jr .chip svg{width:32px;height:32px}
#jr .acts{display:flex;justify-content:flex-end;gap:8px;margin-top:22px;align-items:center}
#jr .acts .msg{margin-right:auto;font-size:17px;color:#6c665e}
#jr .hint{font:18px/1.35 'Hi Melody';color:#6c665e;margin:6px 0 0}
#jr .lb{background:rgba(15,10,6,.9)}
#jr .lb img{max-width:100%;max-height:calc(100dvh - 60px);display:block;margin:auto;background:#fff;padding:10px 10px 40px}
@media (prefers-reduced-motion:reduce){#jr *{animation:none!important;transition:none!important}}`;
  document.head.append(s);
}

const FILTERS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="jpencil" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.5 0 0 0 1.45" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="g"/><feDisplacementMap in="g" in2="n" scale="1.3" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="jink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="8" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.6 0 0 0 2.05" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="g"/><feDisplacementMap in="g" in2="n" scale="2" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;

/* ── data ── */
const real = d => sd(d[0]);
const entryOf = (d, who) => { const r = BKO["jr:" + d[0] + ":" + who]; return r && r.codes ? r.codes : null; };
const notesOf = (d, who) => Object.values(BKO).filter(r => r && typeof r.id === "string" && r.id.startsWith(`jn:${d[0]}:${who}:`)).sort((a, b) => (a.codes?.at || 0) - (b.codes?.at || 0));
const photosOf = (d, who) => (MEM || []).filter(m => m.day === d[0] && m.by === who).slice(0, 4);
const nameOf = who => { if (!who) return "짝꿍"; const l = BKO["loc:" + who]; const n = l && l.codes && l.codes.nm; return n || (who === ME ? myName() : who.split("@")[0]); };
function moveOf(i) { // 이 날 도시를 옮기면 [출발, 도착]
  const d = DAYS[i], p = DAYS[i - 1], n = DAYS[i + 1];
  if (i === 0) return ["sel", d[1]];
  if (p && p[1] !== d[1]) return [p[1], d[1]];
  if (!n) return [d[1], "sel"];
  return null;
}
const flightNo = d => { for (const it of d[3] || []) { const m = String(it[1] || "").match(/\b([A-Z]{2}\s?\d{2,4})\b/); if (m) return m[1].replace(" ", ""); } return ""; };

async function save(id, codes) {
  BKO[id] = {id, st: "jr", codes};
  const {error} = await SB.from("bookings").upsert({id, st: "jr", codes});
  if (error) throw error;
}
async function drop(id) { delete BKO[id]; const {error} = await SB.from("bookings").delete().eq("id", id); if (error) throw error; }

/* ── page ── */
function picsHTML(d, who, seed) {
  const ps = photosOf(d, who), n = ps.length; if (!n) return "";
  const mp = MAPS[d[1]], r = ((rnd(seed, "br") - .5) * 3).toFixed(1);
  const map = mp ? `<span class="mapbit" style="background-image:url(${IMG(mp)});background-size:${300 + Math.round(rnd(seed,"ms") * 100)}%;background-position:${Math.round(rnd(seed,"bx") * 100)}% ${Math.round(rnd(seed,"by") * 100)}%;transform:rotate(${(-r * 2.2).toFixed(1)}deg)"></span>` : "";
  return `<div class="bw">${map}<figure class="blk n${n}" style="--r:${r}deg"><span class="bt a" style="background-image:url(${IMG("tape" + hash(seed + "t") % 8)})"></span><span class="bt b" style="background-image:url(${IMG("tape" + (hash(seed + "t") % 8 + 3) % 8)})"></span><div class="bg">${ps.map(p => `<button class="bc" data-zoom="${e2(p.path)}" aria-label="사진 크게 보기"><img class="p" data-path="${e2(p.path)}" alt=""></button>`).join("")}</div></figure></div>`;
}
function passHTML(i, seed) {
  const mv = moveOf(i); if (!mv) return "";
  const d = DAYS[i], dt = pdate(real(d)), fn = flightNo(d);
  const W2 = (x, y, t) => `<span class="pw" style="left:${x}%;top:${y}%">${e2(t)}</span>`;
  return `<div class="pass" style="--r:${((rnd(seed,"ps") - .5) * 4).toFixed(1)}deg">
    ${W2(12, 25.5, nameOf(ME) + " · " + nameOf(J.members.find(m => m !== ME)))}
    ${W2(12, 41.5, fn || "—")}${W2(31, 41.5, `${dt.getMonth() + 1}/${dt.getDate()}`)}
    ${W2(12, 77.5, CODE[mv[0]] || mv[0])}${W2(42, 77.5, CODE[mv[1]] || mv[1])}
    ${W2(75, 23, fn || CODE[mv[1]] || "")}</div>`;
}
const PST = {0:[50,57,"#c0504a"],7:[50,57,"#3d6c9a"],3:[50,64,"#3a3a3a"],6:[50,82,"#2a2a2a"],1:[62,63,"#2d4a7a"],4:[50,58,"#7a4a9a"]};
function pstampHTML(i, seed) {
  const mv = moveOf(i); if (!mv) return "";
  const dt = pdate(real(DAYS[i])), arr = [0, 7, 3, 4], k = arr[hash(seed + "st") % arr.length], [tx, ty, c] = PST[k];
  return `<span class="pstamp" style="right:150px;bottom:40px;--s:150px;--r:${((rnd(seed,"sr") - .5) * 26).toFixed(0)}deg;--tx:${tx}%;--ty:${ty}%;--c:${c}"><img src="${IMG("pstamp" + k)}" alt=""><b>${String(dt.getDate()).padStart(2,"0")}.${String(dt.getMonth() + 1).padStart(2,"0")}.${String(dt.getFullYear()).slice(2)}</b></span>`;
}
function pageHTML(i, who, side) {
  const d = DAYS[i], dt = pdate(real(d)), e = who ? entryOf(d, who) : null, seed = d[0] + (who || side);
  const head = `<header class="ph"><div class="stamp"><b>${dt.getMonth() + 1}.${dt.getDate()}</b>${DOW[dt.getDay()]}요일</div><span class="who">${e2(nameOf(who))}의 페이지</span>${e ? wx(e.weather) : ""}</header>`;
  const pics = who ? picsHTML(d, who, seed) : "";
  const travel = side === "L" ? passHTML(i, seed) : pstampHTML(i, seed);
  if (!e && !pics) {
    const inner = who === ME ? `<div class="dash"><p>이날 내 페이지가 비어 있어</p><button class="jb go" data-j="write">일기 쓰러 가기</button></div>`
      : !who ? `<div class="dash"><p>짝꿍 자리</p></div>` : `<div><p>${e2(nameOf(who))}는 이날 아직 안 썼어</p></div>`;
    return `<article class="pg ${side}">${head}${travel}<div class="emp">${inner}</div></article>`;
  }
  const stk = ((e && e.stickers) || []).slice(0, 1).map((k, j) => {
    const slot = SLOTS[(hash(seed) + j) % SLOTS.length], pos = Object.entries(slot).map(([a, b]) => a + ":" + b).join(";");
    return `<span class="stk" style="${pos};--s:${Math.round((SSIZE[k] || 104) * (.9 + rnd(seed, "s" + j) * .2))}px;--r:${((rnd(seed, "r" + j) - .5) * (k[0] === "f" ? 70 : 24)).toFixed(0)}deg">${stkImg(k, seed + j)}</span>`;
  }).join("");
  const title = e && e.title ? (e.tstyle === "tape" ? `<h2 class="tlab" style="--tl:url(${IMG("tape" + [3,4,5,6,7][hash(seed + "tl") % 5])});--r:${((rnd(seed,"tl") - .5) * 4).toFixed(1)}deg"><span>${e2(e.title)}</span></h2>` : `<h2 class="ttl">${e2(e.title)}</h2>`) : "";
  const sub = typeof dayTitle === "function" && side === "L" ? `<p class="sub">${e2(CITY[d[1]] ? CITY[d[1]][0] : "")} · ${e2(dayTitle(d))}</p>` : "";
  const memo = e && e.memo ? `<div class="torn" style="--tc:url(${IMG("scrap" + [1,3,0][hash(seed + "m") % 3])});--r:${((rnd(seed,"m") - .5) * 5).toFixed(1)}deg">${e2(e.memo)}</div>` : "";
  const ns = notesOf(d, who);
  const notes = ns.length ? `<div class="notes">${ns.map((n, k) => { const by = n.id.split(":").slice(3, -1).join(":"); return `<div class="note" style="background-image:url(${IMG("postit" + k % 4)});--r:${((rnd(n.id, 1) - .5) * 7).toFixed(1)}deg">${e2(n.codes?.text)}<small>${e2(nameOf(by))}</small>${by === ME ? `<button data-j="delnote" data-id="${e2(n.id)}" aria-label="떼기">✕</button>` : ""}</div>`; }).join("")}</div>` : "";
  const foot = `<div class="foot">${who === ME ? `<button class="lnk" data-j="write">${e ? "고쳐 쓰기" : "일기 쓰기"}</button>` : ""}${who && who !== ME ? `<button class="lnk" data-j="note" data-who="${e2(who)}">포스트잇 붙이기</button>` : ""}</div>`;
  return `<article class="pg ${side}">${stk}${head}${title}${sub}${side === "L" ? travel : ""}${pics}${e && e.text ? `<div class="txt">${e2(e.text)}</div>` : ""}${memo}${notes}${foot}${side === "R" ? travel : ""}</article>`;
}

/* ── render ── */
function render() {
  const i = J.di, d = DAYS[i], dt = pdate(real(d));
  J.el.querySelector(".jcity").textContent = CNAME[d[1]] || (CITY[d[1]] ? CITY[d[1]][1] : "");
  J.el.querySelector(".jday").textContent = `${dt.getMonth() + 1}월 ${dt.getDate()}일 ${DOW[dt.getDay()]}요일 · ${i + 1}일째`;
  const m = isM(), mp = J.mp || 0;
  J.el.querySelector("[data-j=prev]").disabled = i <= 0 && (!m || mp === 0); J.el.querySelector("[data-j=next]").disabled = i >= DAYS.length - 1 && (!m || mp === 1);
  const [a, b] = J.members;
  J.el.querySelector(".jbook").innerHTML = pageHTML(i, a, "L") + pageHTML(i, b, "R");
  [...J.el.querySelector(".jbook").children].forEach((el, k) => el.classList.toggle("on", k === mp));
  [...J.el.querySelector(".jtabs").children].forEach((t, k) => { t.textContent = nameOf(J.members[k]) + "의 페이지"; t.setAttribute("aria-pressed", k === mp); });
  fillPhotos(J.el.querySelector(".jbook"));
  requestAnimationFrame(snap);
}
function snap() { if (!J) return; for (const pg of J.el.querySelectorAll(".jbook .pg.R")) { const st = parseFloat(getComputedStyle(pg, "::before").top) || 52; for (const t of pg.querySelectorAll(".txt")) { t.style.marginTop = "0px"; const off = (t.offsetTop - st) % 32; t.style.marginTop = ((32 - off) % 32) + "px"; } } }
async function fillPhotos(root) {
  for (const im of root.querySelectorAll("img[data-path]")) {
    const p = im.dataset.path;
    if (!J.urls[p]) J.urls[p] = photoUrl(p).catch(() => "");
    J.urls[p].then(u => { if (u) im.src = u; });
  }
}
let flipping = false;
const isM = () => matchMedia("(max-width:760px)").matches;
function turn(dir) {
  if (flipping) return;
  if (isM() && ((dir === "next" && (J.mp || 0) === 0) || (dir === "prev" && J.mp === 1))) {
    J.mp = dir === "next" ? 1 : 0; const bk = J.el.querySelector(".jbook"); render(); bk.className = "jbook in-" + dir; J.el.scrollTo({top: 0}); setTimeout(() => bk.className = "jbook", 420); return;
  }
  const i = J.di + (dir === "prev" ? -1 : 1); if (!DAYS[i]) return;
  if (isM()) J.mp = dir === "next" ? 0 : 1;
  const book = J.el.querySelector(".jbook");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { J.di = i; render(); return; }
  flipping = true;
  if (matchMedia("(max-width:760px)").matches) {
    book.className = "jbook out-" + dir;
    setTimeout(() => { J.di = i; render(); book.className = "jbook in-" + dir; J.el.scrollTo({top: 0}); setTimeout(() => { book.className = "jbook"; flipping = false; }, 420); }, 330);
    return;
  }
  const br = book.getBoundingClientRect(), [oL, oR] = book.children;
  const r = el => { const q = el.getBoundingClientRect(); return {l: q.left - br.left, t: q.top - br.top, w: q.width, h: q.height}; };
  const rl = r(oL), rr = r(oR);
  const stay = (dir === "next" ? oL : oR).cloneNode(true), front = (dir === "next" ? oR : oL).cloneNode(true);
  J.di = i; render();
  const [nL, nR] = book.children, back = (dir === "next" ? nL : nR).cloneNode(true);
  const sr = dir === "next" ? rl : rr, fr = dir === "next" ? rr : rl, nh = (dir === "next" ? nL : nR).getBoundingClientRect().height;
  stay.classList.add("ovl"); Object.assign(stay.style, {left: sr.l + "px", top: sr.t + "px", width: sr.w + "px", height: sr.h + "px"});
  const fl = document.createElement("div"); fl.className = "flip " + dir;
  Object.assign(fl.style, {left: fr.l + "px", top: fr.t + "px", width: fr.w + "px", height: Math.max(fr.h, nh) + "px"});
  front.classList.add("face"); back.classList.add("face", "back");
  front.insertAdjacentHTML("beforeend", '<i class="shd"></i>'); back.insertAdjacentHTML("beforeend", '<i class="shd"></i>');
  fl.append(front, back); book.append(stay, fl); fillPhotos(back);
  fl.getBoundingClientRect(); fl.style.transform = dir === "next" ? "rotateY(-180deg)" : "rotateY(180deg)";
  setTimeout(() => { stay.remove(); fl.remove(); flipping = false; }, 1000);
}

/* ── editor ── */
let ed = null;
function chips(el, items, multi, max, key) {
  el.innerHTML = items.map(([k, html, lab]) => `<button type="button" class="chip" data-k="${k}" aria-label="${lab}" aria-pressed="${multi ? ed.stickers.includes(k) : ed[key] === k}">${html}</button>`).join("");
  el.onclick = ev => { const b = ev.target.closest("button"); if (!b) return; const k = b.dataset.k;
    if (multi) { const a = ed.stickers, j = a.indexOf(k); if (j >= 0) a.splice(j, 1); else { if (a.length >= max) return toast(`스티커는 ${max}개까지`); a.push(k); } } else ed[key] = k;
    for (const x of el.children) x.setAttribute("aria-pressed", multi ? ed.stickers.includes(x.dataset.k) : ed[key] === x.dataset.k); };
}
function openEditor() {
  const d = DAYS[J.di], e = entryOf(d, ME);
  ed = e ? JSON.parse(JSON.stringify(e)) : {title: "", text: "", memo: "", weather: "sun", tstyle: "pen", stickers: []};
  ed.stickers = ed.stickers || [];
  const ov = J.el.querySelector("#jed"), q = s => ov.querySelector(s), dt = pdate(real(d));
  q("h2").textContent = `${dt.getMonth() + 1}월 ${dt.getDate()}일 일기`;
  q("#jti").value = ed.title || ""; q("#jtx").value = ed.text || ""; q("#jme").value = ed.memo || "";
  chips(q("#jwx"), Object.keys(WX).map(k => [k, `<svg viewBox="0 0 40 40" fill="none" stroke="#45454a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${WX[k]}</svg>`, WXN[k]]), false, 0, "weather");
  chips(q("#jts"), [["pen", '<span style="font:22px Hi Melody">연필 글씨</span>', "연필 글씨"], ["tape", `<span style="display:block;background:url(${IMG("tape5")}) center/100% 100%;padding:6px 16px;font:21px Hi Melody">테이프 라벨</span>`, "테이프 라벨"]], false, 0, "tstyle");
  chips(q("#jst"), Object.keys(REAL).map(k => [k, stkImg(k, k), k]), true, 1);
  const n = photosOf(d, ME).length;
  q("#jph").textContent = n ? `이날 내가 사진 탭에 올린 사진 ${n}장이 자동으로 붙어 있어요.` : "사진 탭에 이날 사진을 올리면 자동으로 붙어요. 여기서 바로 올려도 돼요.";
  q(".msg").textContent = ""; ov.classList.add("on");
}
async function saveEditor() {
  const ov = J.el.querySelector("#jed"), q = s => ov.querySelector(s), d = DAYS[J.di];
  const codes = {title: q("#jti").value.trim(), text: q("#jtx").value.replace(/\s+$/, ""), memo: q("#jme").value.trim(), weather: ed.weather, tstyle: ed.tstyle, stickers: ed.stickers.slice(0, 3), at: Date.now()};
  q(".msg").textContent = "붙이는 중…";
  try { await save("jr:" + d[0] + ":" + ME, codes); ov.classList.remove("on"); render(); toast("일기를 붙였어요"); }
  catch (err) { q(".msg").textContent = ""; toast("저장 못 했어요. 인터넷을 확인해 주세요"); }
}
async function upload(files) {
  const d = DAYS[J.di], ov = J.el.querySelector("#jed"); let k = 0;
  for (const f of files) {
    k++; ov.querySelector(".msg").textContent = `사진 올리는 중 ${k}/${files.length}`;
    try {
      const blob = await shrink(f), path = `${d[0]}/${crypto.randomUUID()}.jpg`;
      const up = await SB.storage.from("photos").upload(path, blob, {contentType: "image/jpeg"}); if (up.error) throw up.error;
      const {data, error} = await SB.from("memories").insert({day: d[0], item: null, path, by: ME}).select().single(); if (error) throw error;
      MEM.push(data);
    } catch (err) { toast("올리지 못한 사진이 있어요"); }
  }
  ov.querySelector(".msg").textContent = ""; const n = photosOf(d, ME).length;
  ov.querySelector("#jph").textContent = `이날 내 사진 ${n}장이 붙어 있어요.`; render();
}

/* ── open / close ── */
function shell() {
  const el = document.createElement("div"); el.id = "jr";
  el.innerHTML = `${FILTERS}
  <header class="jt"><button class="jx" data-j="close" aria-label="닫기">×</button><span class="jcity"></span><span class="jsp"></span><button class="jb go" data-j="write">일기 쓰기</button></header>
  <nav class="jnav"><button class="jarw" data-j="prev" aria-label="이전 날">‹</button><div class="jday"></div><button class="jarw" data-j="next" aria-label="다음 날">›</button></nav>
  <div class="jtabs"><button data-j="mp" data-i="0"></button><button data-j="mp" data-i="1"></button></div>
  <div class="jw"><img class="prop pp" src="${IMG("compass")}" alt=""><main class="jbook"></main></div>
  <div class="ov" id="jed" role="dialog" aria-modal="true"><div class="sheet">
    <h2></h2>
    <label class="fl" for="jti">한 줄 제목</label><input class="in big" id="jti" maxlength="40" placeholder="오늘은 어떤 날이었어?">
    <span class="fl">제목 스타일</span><div class="row" id="jts"></div>
    <span class="fl">날씨</span><div class="row" id="jwx"></div>
    <span class="fl">사진</span><p class="hint" id="jph"></p>
    <label class="jb" style="display:inline-block;margin-top:8px">＋ 사진 올리기<input type="file" accept="image/*" multiple id="jup" style="position:absolute;width:1px;height:1px;opacity:0"></label>
    <label class="fl" for="jtx">오늘 있었던 일</label><textarea class="in" id="jtx" maxlength="3000" placeholder="생각나는 대로 적어줘"></textarea>
    <label class="fl" for="jme">찢은 메모지 (먹은 것, 들은 노래, 하고 싶은 말…)</label><textarea class="in" id="jme" maxlength="300" style="min-height:96px"></textarea>
    <span class="fl">스티커 (하나만)</span><div class="row" id="jst"></div>
    <div class="acts"><span class="msg"></span><button class="jb" data-j="edclose">닫기</button><button class="jb go" data-j="edsave">붙이기</button></div>
  </div></div>
  <div class="ov" id="jno" role="dialog" aria-modal="true"><div class="sheet" style="width:min(380px,100%);background:url(${IMG("postit0")}) center/100% 100%">
    <h2>포스트잇 답장</h2><textarea class="in" id="jnt" maxlength="140" style="min-height:120px;background-image:none"></textarea>
    <div class="acts"><button class="jb" data-j="noclose">닫기</button><button class="jb go" data-j="nosave">붙이기</button></div></div></div>
  <div class="ov lb" id="jlb" data-j="lbclose"><img alt=""></div>`;
  el.addEventListener("click", async ev => {
    const b = ev.target.closest("[data-j],[data-zoom]"); if (!b) return;
    if (b.dataset.zoom) { const u = await (J.urls[b.dataset.zoom] || photoUrl(b.dataset.zoom)); el.querySelector("#jlb img").src = u; el.querySelector("#jlb").classList.add("on"); return; }
    const a = b.dataset.j;
    if (a === "close") return close();
    if (a === "prev" || a === "next") return turn(a);
    if (a === "mp") { const k = +b.dataset.i; if (k !== (J.mp || 0)) turn(k > (J.mp || 0) ? "next" : "prev"); return; }
    if (a === "write") { if (b.closest(".jt")) { const t = DAYS.findIndex(d => real(d) === tY()); if (t >= 0 && t !== J.di) { J.di = t; render(); } } return openEditor(); }
    if (a === "edclose") return el.querySelector("#jed").classList.remove("on");
    if (a === "edsave") return saveEditor();
    if (a === "note") { J.noteTo = b.dataset.who; el.querySelector("#jnt").value = ""; return el.querySelector("#jno").classList.add("on"); }
    if (a === "noclose") return el.querySelector("#jno").classList.remove("on");
    if (a === "nosave") { const t = el.querySelector("#jnt").value.trim(); if (!t) return; const d = DAYS[J.di];
      try { await save(`jn:${d[0]}:${J.noteTo}:${ME}:${Date.now()}`, {text: t, at: Date.now()}); el.querySelector("#jno").classList.remove("on"); render(); } catch (e) { toast("붙이지 못했어요"); } return; }
    if (a === "delnote") { try { await drop(b.dataset.id); render(); } catch (e) { toast("떼지 못했어요"); } return; }
    if (a === "lbclose" && !ev.target.closest("img")) el.querySelector("#jlb").classList.remove("on");
  });
  el.querySelector("#jup").onchange = e => { const f = [...e.target.files]; e.target.value = ""; if (f.length) upload(f); };
  let sx = null, sy = 0;
  el.addEventListener("pointerdown", e => { if (e.pointerType === "mouse" || !e.target.closest(".jbook")) return; sx = e.clientX; sy = e.clientY; });
  el.addEventListener("pointerup", e => { if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) turn(dx < 0 ? "next" : "prev"); });
  return el;
}
function onKey(e) {
  if (!J) return;
  if (e.key === "Escape") { const o = J.el.querySelector(".ov.on"); if (o) o.classList.remove("on"); else close(); return; }
  if (J.el.querySelector(".ov.on") || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  if (e.key === "ArrowLeft") turn("prev"); if (e.key === "ArrowRight") turn("next");
}
export async function open() {
  css();
  try { await sb(); } catch (e) {}
  if (!SB || !ME) { openSheet("login"); return; }
  try { await loadAll(); } catch (e) {}
  let members = [];
  try { const {data} = await SB.from("members").select("email"); members = (data || []).map(r => r.email).filter(Boolean).sort(); } catch (e) {}
  if (!members.includes(ME)) members.push(ME);
  members = members.slice(0, 2);
  const t = DAYS.findIndex(d => real(d) === tY());
  let di = t >= 0 ? t : 0;
  if (t < 0 && real(DAYS[DAYS.length - 1]) < tY()) di = DAYS.length - 1;
  if (J && J.el.isConnected) J.el.remove();
  J = {el: shell(), di, members, urls: {}, mp: Math.max(0, members.indexOf(ME))};
  document.body.append(J.el); render();
  requestAnimationFrame(() => J.el.classList.add("on"));
  document.addEventListener("keydown", onKey);
}
export function close() {
  if (!J) return; const el = J.el; el.classList.remove("on");
  document.removeEventListener("keydown", onKey);
  setTimeout(() => el.remove(), 250); J = null;
  if (typeof window.journalClosed === "function") window.journalClosed();
}
