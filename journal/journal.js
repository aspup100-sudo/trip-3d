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
const CNAME = {sel: "SEOUL", nyc: "NEW YORK", dc: "WASHINGTON DC", tor: "TORONTO"};
const MAPS = {nyc: "map_nyc2", dc: "map_dc2", tor: "map_tor2"};
const COVER = {nyc: "cover_nyc"}, SHOW_COVER = false;
const BURST = {};
const MODELS = {};
const CITYGLB = {nyc: "nyc2.glb", tor: "tor.glb?v=3", dc: "dc2.glb"}; // 예: {nyc: "nyc.glb"} → journal/models/nyc.glb // 예: {nyc: [{file: "liberty.glb", x: -1, z: .9, h: .6}]}
const C3D = {nyc: [40.7527, -73.9772, 30], dc: [38.8893, -77.0198, 80], tor: [43.6426, -79.3871, 330]};
const CLL = {sel: [37.56, 126.98], nyc: [40.71, -74.0], dc: [38.9, -77.04], tor: [43.65, -79.38]};
const MOFF = {}; // 자석은 실제 위치에 바로
const OSMC = new Set([]); // 오픈스트리트맵 데이터로 만든 도시 (출처 표시 필요)
const NYFILL = [[0.073,-0.323,0.055,0.054,-0.178,0.102,0],[-0.078,-0.359,0.043,0.04,-0.188,0.124,1],[0.13,0.172,0.042,0.04,-0.154,0.047,1],[-0.115,-0.073,0.035,0.037,-0.157,0.055,2],[0.062,0.229,0.034,0.034,-0.184,0.065,0],[0.271,0.094,0.032,0.036,-0.17,0.094,2],[0.292,-0.115,0.032,0.034,-0.152,0.128,1],[-0.062,-0.073,0.036,0.033,-0.155,0.076,0],[0.25,-0.26,0.036,0.036,-0.123,0.059,0],[0.109,-0.161,0.025,0.025,-0.186,0.049,2],[-0.297,-0.016,0.026,0.028,-0.151,0.046,0],[0.047,-0.38,0.026,0.027,-0.186,0.059,0],[-0.193,-0.078,0.026,0.028,-0.173,0.089,1],[0.026,-0.234,0.028,0.027,-0.186,0.065,1],[-0.391,0.047,0.024,0.026,-0.115,0.103,2],[0.245,-0.307,0.024,0.026,-0.15,0.05,1]];
const LABELS = {}; // 모형 위 이름표 (도시 만드는 스크립트가 뽑아 줌)
const PROPS = {};
const MPROPS = {}; /* 도시 모형 위 종이 입간판: always는 늘 서 있고, 나머지는 일정에 있으면 점선 그림자, 일기를 쓰면 진짜로 섬 */
const SPOTS = {
 nyc: [
  {img: "mg_liberty", mx: -0.27, mz: 0.33, my: -0.193, h: 0.6, ry: 0.5, always: 1},
  {img: "sg_ilny", mx: 0.07, mz: 0.44, my: -0.2, h: 0.44, ry: 0.15, always: 1},
  {img: "mg_taxi", mx: -0.17, mz: 0.4, my: -0.185, h: 0.16, ry: 0.4, always: 1},
  {img: "sg_times", mx: 0.29, mz: 0.32, my: -0.183, h: 0.62, ry: 0.2, kw: ["타임스", "타임즈", "브로드웨이", "broadway", "times sq", "times square", "뮤지컬", "볼드롭", "ball drop", "나스닥", "미드나잇 모먼트"]},
  {img: "sg_tree", mx: 0.18, mz: 0.11, my: -0.174, h: 0.6, ry: 0, kw: ["록펠러", "락펠러", "rockefeller", "탑 오브 더 락", "탑오브더락", "top of the rock"]},
  {img: "sg_fifth", mx: 0.04, mz: 0.15, my: -0.183, h: 0.62, ry: -0.2, kw: ["5번가", "5th av", "fifth", "티파니", "tiffany", "세인트 패트릭", "트럼프 타워", "트럼프타워", "블루밍데일", "삭스"]},
  {img: "sg_cpark", mx: 0.15, mz: 0.4, my: -0.191, h: 0.66, ry: 0, kw: ["센트럴", "central park", "울먼", "갭스토", "콜럼버스"]},
  {img: "sg_wall", mx: -0.33, mz: 0.05, my: -0.121, h: 0.6, ry: 0.1, kw: ["월스트리트", "월 스트리트", "월가", "wall st", "황소", "charging bull", "9/11", "911", "원월드", "one world", "증권거래소", "오큘러스", "머서"]},
  {img: "sg_bbridge", mx: -0.38, mz: -0.17, my: -0.209, h: 0.6, ry: -0.3, kw: ["브루클린 브리지", "브루클린브리지", "브루클린 브릿지", "브루클린브릿지", "brooklyn bridge"]},
  {img: "sg_dumbo", mx: -0.15, mz: -0.36, my: -0.187, h: 0.6, ry: -0.4, kw: ["덤보", "dumbo", "맨해튼 브리지", "워싱턴 스트리트"]},
  {img: "sg_highline", mx: 0.41, mz: 0.0, my: -0.131, h: 0.6, ry: 0.35, kw: ["하이라인", "high line", "highline", "첼시", "chelsea", "베슬", "vessel", "허드슨 야드", "리틀 아일랜드"]},
  {img: "sg_herald", mx: 0.02, mz: -0.17, my: -0.186, h: 0.62, ry: 0.2, kw: ["메이시스", "macy", "헤럴드"]},
  {img: "sg_village", mx: -0.04, mz: 0.36, my: -0.202, h: 0.62, ry: 0.3, kw: ["웨스트 빌리지", "빌리지", "스몰스", "재즈", "커머스 인"]},
  {img: "sg_soho", mx: 0.28, mz: 0.16, my: -0.17, h: 0.62, ry: 0.15, kw: ["소호", "soho", "스투시", "슈프림", "칼하트", "베이프", "팔라스", "노아", "에메 레온", "르라보", "스태디움"]},
  {img: "sg_lion", mx: 0.18, mz: -0.16, my: -0.186, h: 0.34, ry: 0.3, kw: ["공립도서관", "도서관", "브라이언트"]},
  {img: "sg_gct", mx: -0.18, mz: -0.02, my: -0.155, h: 0.4, ry: 0, kw: ["그랜드 센트럴", "서밋", "밴더빌트"]},
  {img: "sg_flatiron", mx: 0.28, mz: -0.2, my: -0.135, h: 0.6, ry: 0.4, kw: ["플랫아이언", "flatiron"]},
  {img: "sg_museum", mx: 0.07, mz: -0.44, my: -0.185, h: 0.62, ry: -0.15, kw: ["메트로폴리탄", "미술관", "구겐하임", "모마", "moma", "자연사", "박물관"]},
  {img: "sg_tram", mx: -0.01, mz: -0.32, my: -0.188, h: 0.5, ry: -0.4, kw: ["트램", "루즈벨트"]},
  {img: "sg_gantry", mx: -0.34, mz: -0.06, my: -0.12, h: 0.42, ry: -0.3, kw: ["갠트리", "롱아일랜드 시티"]},
  {img: "sg_wburg", mx: 0.15, mz: -0.36, my: -0.177, h: 0.62, ry: -0.45, kw: ["윌리엄스버그", "도미노", "그린포인트", "베드포드", "라디오 베이커리"]}
 ],
 dc: [
  {img: "sg_lincoln", mx: 0.25, mz: -0.17, my: -0.2, h: 0.3, ry: 0.35, always: 1},
  {img: "sg_whitehouse", mx: -0.19, mz: -0.19, my: -0.2, h: 0.3, ry: -0.35, always: 1},
  {img: "sg_dcpenn", mx: -0.2, mz: 0.2, my: -0.2, h: 0.6, ry: 0.25, always: 1},
  {img: "sg_dcconst", mx: 0.125, mz: 0.28, my: -0.2, h: 0.6, ry: -0.2, always: 1}
 ],
 tor: [
  {img: "sg_torsign", mx: -0.006, mz: 0.43, my: -.313, h: 0.3, ry: 0.2, always: 1},
  {img: "sg_niagara", mx: 0.376, mz: -0.018, my: -.313, h: 0.34, ry: -0.3, kw: ["나이아가라", "niagara"]},
  {img: "sg_hockey", mx: -0.303, mz: 0.089, my: -.313, h: 0.32, ry: 0.3, kw: ["nhl", "하키", "메이플리프스", "플라이어스", "hockey"]}
 ]
};
function cityPhotos(c) { /* 그날 사진 → 찍은 장소의 입간판 위에 폴라로이드 (장소마다 한 장) */
  const low = x => String(x || "").toLowerCase(), out = [], used = new Set(), S = SPOTS[c] || [], hitK = (t, p) => p.kw && t && p.kw.some(k => t.includes(k));
  DD().forEach(d => { if (d[1] !== c) return; const dayT = low((d[3] || []).map(it => it && it[1]).join(" "));
    (MEM || []).filter(m => m.day === d[0] && m.path).forEach(m => { const nm = low(m.item != null && d[3] && d[3][m.item] ? d[3][m.item][1] : "");
      const sp = S.find(p => hitK(nm, p)) || S.find(p => hitK(dayT, p)); if (!sp || used.has(sp.img)) return; used.add(sp.img);
      out.push({mx: sp.mx, mz: sp.mz, my: sp.my || 0, h: sp.h || .6, path: m.path, day: d[0]}); }); });
  return out.slice(0, 12);
}
function cityProps(c) { /* 일기에 나온 곳·일기 쓴 날의 일정 → 진짜 입간판, 다음 1~2일 일정 → 흐린 그림자 */
  const idx = DD().map((d, i) => d[1] === c ? i : -1).filter(i => i >= 0), low = x => String(x || "").toLowerCase();
  const z = n => String(n).padStart(2, "0"), dk = t => `${t.getFullYear()}-${z(t.getMonth() + 1)}-${z(t.getDate())}`;
  const first = idx.length ? DD()[idx[0]][0] : "", now = dk(new Date()), ref = now > first ? now : first;
  const r = new Date(ref + "T12:00:00"); r.setDate(r.getDate() + 1); const until = dk(r);
  const diary = [], plan = [];
  idx.forEach(i => { const d = DD()[i], es = J.members.map(m => entryOf(d, m)).filter(Boolean), names = (d[3] || []).map(it => low(it && it[1])).join(" ");
    es.forEach(e => diary.push(low(e.title) + " " + low(e.text)));
    if (es.length) diary.push(names); else if (d[0] >= ref && d[0] <= until) plan.push(names); });
  const D = diary.join(" "), P = plan.join(" "), hit = (t, kw) => kw.some(k => t.includes(k));
  return (SPOTS[c] || []).map(p => p.always || hit(D, p.kw) ? {...p} : hit(P, p.kw) ? {...p, ghost: 1} : null).filter(Boolean);
}
const MAG = {nyc: ["mg_liberty", "mg_taxi", "mg_empire"], dc: ["mg_capitol"], tor: ["mg_cntower", "mg_maple"]};
const CLAB = {sel: "SEOUL", nyc: "NEW YORK, NY", dc: "WASHINGTON, DC", tor: "TORONTO, ON"};
const CC = {nyc: "#b8483d", dc: "#3d6c9a", tor: "#4f7a4a", sel: "#555"};
const MON = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"], DOWE = ["SUN","MON","TUE","WED","THU","FRI","SAT"];
const TAPES = [0,1,2,3,4,5,6,7].map(i => "t" + i);
const REAL = {f0:"flower0",f1:"flower1",f2:"flower2",f3:"flower3",f4:"flower4",f5:"flower5",f6:"flower6",f7:"flower7",f8:"flower8",f9:"flower9",
  compass:"compass",plane:"plane",clover:"clover",metro:"metro",ltag:"ltag",postcard:"postcard",envelope:"envelope",passport:"passport",
  ticket:"eph0",tag:"eph1",sleeve:"eph2",bus:"eph3",bow:"eph5",label:"eph6",heart:"",stamp:"stamp",film:"film",clip:"clip",liberty:"mg_liberty",taxi:"mg_taxi",empire:"mg_empire",capitol:"mg_capitol",cntower:"mg_cntower",maple:"mg_maple"};
const SSIZE = {heart:60,ticket:118,tag:84,sleeve:120,bus:70,bow:90,label:118,stamp:60,film:140,clip:34,f3:70,f7:70,f1:88,f9:84,
  compass:80,plane:110,clover:78,metro:104,ltag:84,postcard:130,envelope:126,passport:84,liberty:62,taxi:96,empire:56,capitol:100,cntower:62,maple:80};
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
  l.href = "https://fonts.googleapis.com/css2?family=Hi+Melody&family=Gaegu:wght@300;400;700&family=Special+Elite&family=Gowun+Batang&display=swap"; document.head.append(l);
  const s = document.createElement("style"); s.id = "jr-css";
  s.textContent = `
#jr{position:fixed;inset:0;bottom:calc(-120px - var(--gap, 0px));padding-bottom:120px;z-index:80;overflow:auto;-webkit-overflow-scrolling:touch;color:#222226;font-family:'Hi Melody',cursive;--lead:#222226;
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
#jr .stamp{display:inline-flex;gap:6px;align-items:baseline;color:#4a453e;filter:url(#jpencil);font:18px 'Hi Melody'}
#jr .stamp b{font:400 26px/1 'Hi Melody';color:#222226}
#jr .who{font:24px/1 'Hi Melody';color:#4a453e}
#jr .wx{margin-left:auto;width:34px;height:34px}
#jr .who,#jr .ttl,#jr .txt,#jr .torn,#jr .cap,#jr .tag,#jr .note,#jr .emp p,#jr .wx,#jr .pw,#jr .sub{filter:url(#jpencil)}
#jr .tlab{display:inline-block;margin:12px 0 6px -10px;padding:14px 34px 12px;background:var(--tl) center/100% 100%;transform:rotate(var(--r));max-width:100%}
#jr .tlab span{display:block;font:34px/1.1 'Hi Melody';filter:url(#jpencil);overflow-wrap:anywhere}
#jr .R .tlab span{font:700 28px/1.15 'Hi Melody'}
#jr .ttl{margin:8px 0 2px;font:400 42px/1.1 'Hi Melody'}
#jr .R .ttl{font:700 34px/1.1 'Hi Melody'}
#jr .sub{font:21px/1.3 'Hi Melody';color:#4a453e;margin:2px 0 0}
#jr .txt{font:26px/34px 'Hi Melody';white-space:pre-wrap;overflow-wrap:anywhere}
#jr .R .txt{font:400 22px/32px 'Hi Melody';color:#1c1c20}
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
#jr .pstamp b{position:absolute;left:var(--tx);top:var(--ty);translate:-50% -50%;font:700 clamp(11px,2.6cqw,15px)/1 'Hi Melody';color:var(--c);filter:url(#jink);white-space:nowrap}
#jr .pstamp{container-type:inline-size}
#jr .torn{position:relative;display:inline-block;max-width:78%;min-width:180px;margin:18px 0 6px 4px;padding:30px 30px 34px;background:var(--tc) center/100% 100%;font:24px/1.3 'Hi Melody';transform:rotate(var(--r));white-space:pre-wrap;overflow-wrap:anywhere}
#jr .R .torn{font:400 20px/1.35 'Hi Melody'}
#jr .notes{display:flex;flex-wrap:wrap;gap:14px;justify-content:flex-end;margin-top:22px}
#jr .note{position:relative;background:url(${IMG("postit0")}) center/100% 100%;width:190px;min-height:180px;padding:26px 20px 34px;font:23px/1.25 'Hi Melody';transform:rotate(var(--r));filter:drop-shadow(0 2px 2px rgba(0,0,0,.18))}
#jr .note small{display:block;margin-top:6px;font:15px 'Hi Melody';opacity:.7}
#jr .note button{position:absolute;top:2px;right:4px;width:32px;height:32px;opacity:.5}
#jr .foot{display:flex;gap:6px;flex-wrap:wrap;margin-top:26px}
#jr .lnk{color:#3d3832;text-decoration:underline wavy rgba(70,70,75,.5) 1px;text-underline-offset:5px;min-height:44px;padding:0 8px;font:19px 'Hi Melody'}
#jr .emp{display:grid;place-items:center;text-align:center;min-height:380px;gap:18px;padding:6px 0 14px}
#jr .plan{justify-self:start;margin-left:6%;text-align:left;background:#fbf8f1 repeating-linear-gradient(transparent 0 27px,rgba(80,110,150,.18) 27px 28px);padding:14px 22px 10px 20px;box-shadow:0 2px 5px rgba(0,0,0,.12);transform:rotate(var(--r));clip-path:polygon(0 3%,8% 0,20% 2%,35% 0,52% 2.5%,70% 0,86% 2%,100% 0,100% 100%,0 100%);min-width:56%}
#jr .plan b{display:block;font:12px 'Special Elite',monospace;letter-spacing:2px;color:#9a4a3a;margin-bottom:4px}
#jr .plan span{display:flex;align-items:center;gap:10px;font:300 21px/28px 'Hi Melody';color:#2a2622;filter:url(#jpencil);animation:jin .5s var(--d) both}
#jr .plan i{width:13px;height:13px;border:1.6px solid #5a5148;border-radius:2px;flex:none;transform:rotate(-4deg)}
#jr .none{margin:6vh 0 10px;font:26px 'Hi Melody';color:rgba(90,80,70,.55);text-align:center}#jr .frame0{border:0;cursor:pointer;width:min(300px,74%);aspect-ratio:1/1.12;background:#fbfaf6;padding:14px 14px 56px;box-shadow:0 3px 8px rgba(0,0,0,.16);transform:rotate(var(--r));display:grid;place-items:center;position:relative}
#jr .frame0::before{content:'';position:absolute;inset:14px 14px 56px;border:2px dashed rgba(90,80,70,.28);border-radius:2px}
#jr .frame0 span{font:300 54px/1 'Hi Melody';color:rgba(90,80,70,.4);margin-bottom:-30px}
#jr .frame0 em{position:absolute;left:0;right:0;bottom:16px;font:300 22px 'Hi Melody';font-style:normal;color:#5a5148;filter:url(#jpencil)}
#jr .wait{width:min(230px,64%);aspect-ratio:1;background-size:100% 100%;display:grid;place-content:center;gap:10px;transform:rotate(var(--r));filter:drop-shadow(0 3px 4px rgba(0,0,0,.18))}
#jr .wait p{font:300 25px/1.25 'Hi Melody';margin:0;color:#3a332c}
#jr .wait .dots{display:flex;gap:7px;justify-content:center}#jr .wait .dots i{width:7px;height:7px;border-radius:50%;background:#6a5d50;animation:jdot 1.2s ease-in-out infinite}
#jr .wait .dots i:nth-child(2){animation-delay:.18s}#jr .wait .dots i:nth-child(3){animation-delay:.36s}
@keyframes jdot{0%,60%,100%{transform:translateY(0);opacity:.35}30%{transform:translateY(-6px);opacity:1}}
@keyframes jin{from{opacity:0;transform:translateY(4px)}}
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
#jr .ov{position:fixed;inset:0;bottom:calc(0px - var(--gap, 0px));z-index:90;background:rgba(28,20,14,.6);display:none;place-items:center;padding:16px;overflow:auto}#jr .ov{overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y}#jr #jed{place-items:start center;padding-top:calc(env(safe-area-inset-top) + 16px);padding-bottom:calc(env(safe-area-inset-bottom) + 40px)}#jr:has(.ov.on),#jr:has(#jtoc.full){overflow:hidden}
#jr .ov.on{display:grid}
#jr .sheet{background:url(${IMG("pageL")}) center/100% 100%;width:min(600px,100%);padding:30px 30px 24px;filter:drop-shadow(0 20px 24px rgba(0,0,0,.45));max-height:calc(100dvh - 32px);overflow:auto}
#jr .sheet h2{margin:0 0 10px;font:400 34px/1 'Hi Melody';filter:url(#jpencil)}
#jr .fl{display:block;font:19px 'Hi Melody';color:#4a453e;margin:16px 0 4px}
#jr .in{width:100%;font:18px 'Hi Melody';color:#222226;background:transparent;border:0;border-bottom:1.5px solid rgba(70,70,75,.35);padding:8px 2px;min-height:44px}
#jr .in.big{font:28px/1.1 'Hi Melody'}
#jr textarea.in{min-height:170px;resize:vertical;font:21px/32px 'Hi Melody';background-image:repeating-linear-gradient(transparent 0 31px,rgba(120,110,95,.35) 31px 32px);background-attachment:local;border:0;padding-top:0}
#jr .row{display:flex;gap:8px;flex-wrap:wrap}
#jr .chip{min-width:48px;min-height:46px;background:${W};display:grid;place-items:center;padding:4px 10px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.2));opacity:.75}
#jr .chip[aria-pressed=true]{opacity:1;background:url(${IMG("scrap0")}) 50% 50%/300%;transform:rotate(-3deg) scale(1.06)}
#jr .chip img{width:42px;height:42px;object-fit:contain}#jr .chip svg{width:32px;height:32px}
#jr .acts{display:flex;justify-content:flex-end;gap:8px;margin-top:22px;align-items:center}
#jr .acts .msg{margin-right:auto;font-size:17px;color:#4a453e}
#jr .hint{font:18px/1.35 'Hi Melody';color:#4a453e;margin:6px 0 0}
#jr .pg.L::before,#jr .pg.R::before{background:none!important}
#jr .stamp b{font-size:19px}#jr .stamp{font-size:15px}#jr .who{font-size:17px;color:#5a554d}
#jr .ttl{font-size:30px;margin:10px 0 0}#jr .tlab span{font-size:26px}
#jr .txt{font-size:22px;line-height:1.6;margin-top:6px}#jr .R .txt{font:300 20px/1.6 'Hi Melody'}
#jr .tz{display:block;margin:0 0 2px;font:300 15px 'Hi Melody';color:#6a645b;filter:url(#jpencil)}
#jr .tmap{position:relative;aspect-ratio:100/62;margin:14px -10px 0;transform:rotate(var(--r));filter:drop-shadow(0 3px 5px rgba(50,30,10,.22))}
#jr .tmap.sm{margin:22px 0 6px;width:94%}
#jr .tmap .mi{position:absolute;inset:0;background-size:165%;filter:sepia(.15) contrast(.92) brightness(1.04)}
#jr .tmap svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;filter:url(#jpencil)}
#jr .tmap .rt{fill:none;stroke:#26221e;stroke-width:2.6;stroke-dasharray:1 6;stroke-linecap:round;vector-effect:non-scaling-stroke}
#jr .tmap .rv{fill:none;stroke:#fff;stroke-width:9;stroke-dasharray:1 1;stroke-dashoffset:1;animation:jdraw 1.8s .25s ease-in-out forwards}
@keyframes jdraw{to{stroke-dashoffset:0}}
@keyframes jpop{from{opacity:0;scale:.3}to{opacity:1;scale:1}}
#jr .tmap .hm,#jr .tmap .pin,#jr .tmap .mlab{position:absolute;opacity:0;animation:jpop .4s var(--d) forwards}
#jr .tmap .hm{width:24px;translate:-50% -50%;filter:url(#jpencil)}#jr .tmap .hm svg{display:block;width:100%;height:auto}
#jr .tmap .pin{width:17px;height:17px;translate:-50% -50%;border:0;padding:0;border-radius:50%;cursor:zoom-in;background:radial-gradient(circle at 35% 30%,#ff9a8a,#c0392b 55%,#7d1f16);box-shadow:1px 3px 3px rgba(0,0,0,.35)}
#jr .tmap .pin::after{content:'';position:absolute;inset:-14px}
#jr .tmap .mlab{translate:14px -50%;font:400 15px/1.2 'Hi Melody';color:#24211d;white-space:nowrap;background:#f6efdf;padding:2px 7px 1px;box-shadow:0 1px 2px rgba(0,0,0,.18);rotate:-2deg}
#jr .tmap .mlab.lf{translate:calc(-100% - 12px) -50%}
#jr .tmap .mtag{position:absolute;left:10px;top:-12px;padding:7px 18px 5px;background:center/100% 100%;font:20px 'Hi Melody';color:#222226}
#jr .col{position:relative;margin:20px -2px 12px}
#jr .col.over{margin-top:-34px}
#jr .it{position:absolute;display:block;border:0;padding:0;background:none;cursor:zoom-in;transform:rotate(var(--r))}
#jr .it .m{display:block;overflow:hidden;background:#e6dfd2 linear-gradient(105deg,rgba(255,255,255,0) 35%,rgba(255,252,244,.75) 50%,rgba(255,255,255,0) 65%) 0 0/250% 100% no-repeat;animation:jsh 1.6s ease-in-out infinite}
#jr .it .m.ld{animation:none;background:#e6dfd2}
#jr .it .m img,#jr .grow .th img{opacity:0;transition:opacity .45s}#jr .it .m.ld img,#jr .grow .th.ld img{opacity:1}
@keyframes jsh{0%{background-position:120% 0}100%{background-position:-120% 0}}
#jr .it img{display:block;width:100%;height:100%;object-fit:cover;filter:sepia(.16) saturate(.86) contrast(1.04) brightness(1.03)}
#jr .it.pr{background:#fbf9f3;padding:7px;box-shadow:0 1px 1px rgba(0,0,0,.14),0 8px 18px rgba(50,30,10,.22)}
#jr .it.pr .m{aspect-ratio:var(--ar)}
#jr .it.po{aspect-ratio:324/391;filter:drop-shadow(0 6px 8px rgba(50,30,10,.24))}
#jr .it.po .m{position:absolute;left:7.1%;top:5.9%;width:85.5%;height:73.5%}
#jr .it.po::after{content:'';position:absolute;inset:0;z-index:2;background:url(${IMG("polaroid")}) 0 0/100% 100%;pointer-events:none}
#jr .it .tp{position:absolute;z-index:4;width:30%;max-width:96px;aspect-ratio:2.3;background:center/100% 100%;opacity:.92;filter:drop-shadow(0 1px 1px rgba(0,0,0,.16))}
#jr .it .tp.c{top:-14px;left:50%;translate:-50% 0;transform:rotate(-4deg)}#jr .it .tp.s{top:-10px;right:8%;transform:rotate(9deg)}
#jr .pst{position:absolute;right:-1%;top:-5%;width:28%;max-width:118px;z-index:1;transform:rotate(var(--r));mix-blend-mode:multiply;opacity:.86;pointer-events:none}
#jr .pst img{display:block;width:100%}#jr .pst b{position:absolute;left:0;right:0;top:var(--ty);translate:0 -50%;text-align:center;font:400 clamp(13px,3.6vw,17px) 'Hi Melody';color:var(--c)}
#jr .tuck{position:absolute;left:-5%;bottom:-3%;width:30%;max-width:130px;transform:rotate(-16deg);z-index:1;filter:drop-shadow(0 2px 3px rgba(0,0,0,.22))}
#jr .pass{margin:6px 0 10px auto;width:min(78%,360px);transform:rotate(var(--r))}
#jr .env{display:grid;justify-items:center;text-align:center;gap:4px;padding:50px 0 30px}
#jr .env img{width:min(270px,82%);transform:rotate(-4deg);filter:drop-shadow(0 8px 12px rgba(50,30,10,.25));margin-bottom:12px}
#jr .env p{margin:0;font:25px 'Hi Melody';filter:url(#jpencil)}#jr .env span{font:300 17px 'Hi Melody';color:#6a645b;margin-bottom:12px}
#jr .jday,#jr .jdt{cursor:pointer}#jr .jday::after,#jr .jdt::after{content:" ▾";font-size:.6em;opacity:.55}#jr #jtoc{position:fixed;inset:0;z-index:60;background:rgba(40,32,24,.38);display:flex;align-items:flex-start;justify-content:center;padding:70px 14px 20px}#jr #jtoc .tc{background:#fbf6ec;width:min(460px,100%);max-height:100%;overflow:auto;box-shadow:0 10px 30px rgba(0,0,0,.3);padding:14px 0 8px;transform:rotate(-.6deg);border-radius:2px}#jr #jtoc h4 .shb{float:right;display:inline-block;width:auto;border:1px solid #6b4a2b;background:#5b3f2a;color:#f1e3c8;font:12px 'Hi Melody';letter-spacing:0;padding:3px 9px;border-radius:2px;cursor:pointer;margin-top:-3px}#jr #jtoc h4{margin:0 18px 8px;font:13px "Special Elite",monospace;letter-spacing:3px;color:#b8483d}#jr #jtoc .ct{margin:12px 18px 4px;font:11px "Special Elite",monospace;letter-spacing:2px;color:#8a7d6b}#jr #jtoc button{display:flex;gap:12px;align-items:baseline;width:100%;border:0;background:none;padding:9px 18px;text-align:left;cursor:pointer;border-bottom:1px dashed #e2d8c6}#jr #jtoc button:not(.shb):hover,#jr #jtoc button.cur{background:#f3ead9}#jr #jtoc h4 .shb:hover{background:#6d4b33}#jr #jtoc .d{font:12px "Special Elite",monospace;letter-spacing:1px;color:#3a3530;min-width:62px}#jr #jtoc .t{font:17px/1.2 "Hi Melody",cursive;color:#3a3530;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#jr #jtoc .t.p{color:#a39684}#jr #jtoc .h{color:#b8483d;font-size:12px}#jr #jtoc .end .t{color:#b8483d}#jr #jtoc .tq{margin:4px 18px 6px;font:15px "Gowun Batang",serif;color:#6f6253}#jr #jtoc.full{display:block;overflow:auto;z-index:65;bottom:-160px;padding-bottom:190px!important;background:radial-gradient(ellipse at 50% 0,#fbf6ec,#efe6d4 80%);padding:calc(env(safe-area-inset-top) + 8px) 10px 28px;animation:jtin .5s ease}@keyframes jtin{from{opacity:0}}#jr #jtoc.full .tc{transform:none;box-shadow:none;background:none;max-height:none;overflow:visible;margin:0 auto;width:min(560px,100%)}#jr #jtoc .cx{display:flex;justify-content:space-between;align-items:flex-start;margin:0 8px 6px}#jr #jtoc .cal{margin:4px auto 10px;padding:0 10px;max-width:560px}#jr #jtoc .wk{display:grid;grid-template-columns:repeat(7,1fr);gap:7px 6px}#jr #jtoc .dw{text-align:center;font:9px "Special Elite",monospace;letter-spacing:1px;color:#a39684;padding-bottom:2px}#jr #jtoc .cd{position:relative;aspect-ratio:.82;display:block;width:auto;border:0;border-bottom:3px solid var(--cc);background:#fbf6ec;box-shadow:0 1px 3px rgba(60,40,20,.2);padding:0;cursor:pointer;border-radius:2px;transform:rotate(var(--r,0deg));text-align:left;overflow:hidden}#jr #jtoc .cd.x{background:none;box-shadow:none;border:0;transform:none;cursor:default}#jr #jtoc .cd.x .n{color:#d3c9b8}#jr #jtoc .cd .n{position:absolute;left:5px;top:3px;font:14px "Special Elite",monospace;color:#3a3530;z-index:2}#jr #jtoc .cd b{position:absolute;right:4px;top:4px;font:8px "Special Elite",monospace;letter-spacing:1px;color:#b8483d;font-weight:400;z-index:2}#jr #jtoc .cd .tt{white-space:normal;position:absolute;left:4px;right:3px;top:22px;font:11px/1.2 "Hi Melody";color:#5a4f43;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;word-break:normal;overflow-wrap:anywhere}#jr #jtoc .cd.ph .n,#jr #jtoc .cd.ph b{background:rgba(251,246,236,.92);padding:0 3px;border-radius:1px}#jr #jtoc .cd.ph .tt{top:auto;bottom:3px;background:rgba(251,246,236,.92);padding:2px 3px;left:3px;right:3px;-webkit-line-clamp:2}#jr #jtoc .cd img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#jr #jtoc .cd.ph i{top:3px;bottom:auto}#jr #jtoc .cd i{position:absolute;left:5px;bottom:3px;font-style:normal;color:#b8483d;font-size:12px;z-index:2;text-shadow:0 0 3px #fbf6ec}#jr #jtoc .cd.td{overflow:visible}#jr #jtoc .cd.td::after{content:"";position:absolute;inset:-5px;border:2px solid #b8483d;border-radius:50% 46% 52% 44%;transform:rotate(-8deg);pointer-events:none;z-index:3}#jr #jtoc button.cd:hover{background:#f3ead9;transform:rotate(var(--r,0deg)) translateY(-2px)}@media(min-width:700px){#jr #jtoc .cd .tt{font-size:14px;top:26px;left:6px;right:5px}#jr #jtoc .cd .n{font-size:16px;left:6px;top:4px}#jr #jtoc .cd b{font-size:10px}#jr #jtoc .cal{max-width:640px}}@media(max-width:520px){#jr #jtoc .cal{padding:0 4px}#jr #jtoc .wk{gap:6px 4px}#jr #jtoc .cd .n{font-size:12px;left:3px;top:2px}#jr #jtoc .cd .tt{font-size:10px;left:3px;right:2px;top:18px}#jr #jtoc .cd b{font-size:7px;right:2px}}#jr #jtoc .cd.ph{overflow:visible}#jr #jtoc .cd.ph img{clip-path:inset(0)}#jr #jtoc .cd .tp{position:absolute;left:50%;top:-7px;width:58%;height:14px;transform:translateX(-50%) rotate(-4deg);background:center/100% 100%;opacity:.85;z-index:4;pointer-events:none}#jr #jtoc .cd em{position:absolute;right:3px;bottom:5px;top:auto;font:700 8px/1 "Special Elite",monospace;letter-spacing:.5px;font-style:normal;color:var(--cc);border:1.5px solid var(--cc);padding:2px 3px;border-radius:2px;transform:rotate(6deg);background:rgba(251,246,236,.9);z-index:3}#jr #jtoc .cd img.ic{position:absolute;inset:auto;left:50%;bottom:7px;width:auto;height:46%;max-width:80%;object-fit:contain;transform:translateX(-50%) rotate(-3deg);filter:drop-shadow(0 2px 2px rgba(40,25,10,.28));z-index:1;pointer-events:none}#jr #jtoc .cd .tt{-webkit-line-clamp:2!important}#jr #jtoc .cd.hi .tt{-webkit-line-clamp:1!important}#jr #jtoc .cd .tt{z-index:2;text-shadow:0 0 3px #fbf6ec,0 0 2px #fbf6ec}#jr #jtoc .cd img.ic{height:42%}#jr #jtoc .cxb .shb{box-shadow:0 1px 2px rgba(60,40,20,.2)}#jr #jtoc .cxb .shb:hover{background:#6d4b33}#jr #jtoc.full .ttl{position:relative;padding:8px 0 18px}#jr #jtoc.full .ttl h2{font:700 46px/1 "Gowun Batang",serif!important;letter-spacing:3px!important;color:#8e2a22!important;margin:8px 0 10px!important}#jr #jtoc.full .ttl small{color:#3f5a3a!important;font:15px "Gowun Batang",serif!important;letter-spacing:4px!important}#jr #jtoc .hk{position:absolute;pointer-events:none;filter:drop-shadow(0 3px 3px rgba(40,25,10,.25))}#jr #jtoc .hk.h1{left:-6px;bottom:4px;height:120px;transform:rotate(-4deg)}#jr #jtoc .hk.h2{right:34px;bottom:10px;height:96px;transform:rotate(3deg)}#jr #jtoc .hk.h3{right:-8px;bottom:2px;height:40px;transform:rotate(-6deg)}
#jr #jtoc .cal{position:relative}#jr #jtoc .dk{position:absolute;pointer-events:none;z-index:3;filter:drop-shadow(0 3px 3px rgba(40,25,10,.28))}#jr #jtoc .dk.d1{left:-14px;bottom:30px;height:96px;transform:rotate(-6deg)}#jr #jtoc .dk.d2{right:-12px;bottom:26px;height:58px;transform:rotate(4deg)}
#jr #jtoc .wk{gap:0!important;border-top:1px solid #d6c4a8;border-left:1px solid #d6c4a8;background:#fbf6ec}#jr #jtoc .dw{background:#efe2cc;border-right:1px solid #d6c4a8;border-bottom:1px solid #d6c4a8;padding:6px 0 5px!important;color:#6b4a2b!important;font-size:9px!important}
#jr #jtoc .cd,#jr #jtoc .cd.x{margin:0!important;transform:none!important;box-shadow:none!important;border:0!important;border-right:1px solid #d6c4a8!important;border-bottom:1px solid #d6c4a8!important;border-radius:0!important;background:transparent!important;aspect-ratio:.86}#jr #jtoc .cd.x{background:rgba(214,196,168,.12)!important}#jr #jtoc .cd.x .n{color:#cdbfa8}#jr #jtoc button.cd:hover{background:#f4ead8!important;transform:none!important}
#jr #jtoc .cd .n{font:13px "Gowun Batang",serif!important;color:#3a3530}#jr #jtoc .cd .n::after{content:"";display:inline-block;width:5px;height:5px;border-radius:50%;background:var(--cc);margin-left:4px;vertical-align:middle}#jr #jtoc .cd.x .n::after{display:none}
#jr #jtoc .cd.ph img:not(.ic){inset:2px!important;width:calc(100% - 4px)!important;height:calc(100% - 4px)!important}#jr #jtoc .cd .tp{display:none}#jr #jtoc .cd em{border-width:1px;font-size:7px}
@media(max-width:520px){#jr #jtoc.full .ttl h2{font-size:34px!important}#jr #jtoc .hk.h1{height:84px;left:-10px}#jr #jtoc .hk.h2{height:66px;right:22px}#jr #jtoc .hk.h3{height:28px;right:-10px}#jr #jtoc .dk.d1{height:70px;left:-10px}#jr #jtoc .dk.d2{height:42px;right:-8px}#jr #jtoc .cd .n{font-size:11px!important}}
#jr #jtoc .cd .tt{-webkit-line-clamp:1!important;font-size:10px!important;color:#5a4f43}#jr #jtoc .cd.ph .tt{background:rgba(251,246,236,.9);font-size:9px!important}@media(min-width:700px){#jr #jtoc .cd .tt{font-size:13px!important;-webkit-line-clamp:2!important}#jr #jtoc .cd.hi .tt{-webkit-line-clamp:1!important}}#jr #jtoc .lg{display:flex;flex-wrap:wrap;gap:12px;margin:14px 2px 0;font:10px "Special Elite",monospace;letter-spacing:1.5px;color:#6f6253}#jr #jtoc .lg span::before{content:"";display:inline-block;width:14px;height:3px;background:var(--cc);margin-right:5px;vertical-align:middle}#jr #jtoc.full .end{margin-top:6px}#jr #jtoc .cxb{display:flex;flex-direction:column;gap:6px;align-items:stretch}#jr #jtoc .cxb .shb{text-align:center}#jr #jtoc .cx .tx{width:auto;border:0;background:none;font-size:28px;line-height:1;color:#3a3530;padding:4px 8px}#jr #jtoc .cx .shb{width:auto;border:1px solid #6b4a2b;background:#5b3f2a;color:#f1e3c8;font:13px "Hi Melody";padding:5px 11px;border-radius:2px}#jr #jtoc .ttl{text-align:center;margin:14px 18px 18px;padding-bottom:16px;border-bottom:1.5px solid #3a3530}#jr #jtoc .ttl small{font:12px "Special Elite",monospace;letter-spacing:4px;color:#b8483d}#jr #jtoc .ttl h2{margin:6px 0 8px;font:32px "Special Elite",monospace;letter-spacing:5px;color:#3a3530}#jr #jtoc .ttl p{margin:0;font:13px "Gowun Batang",serif;color:#6f6253}#jr #jtoc .ttl{position:relative}#jr #jtoc .tmg{position:absolute;right:-4px;top:-4px;width:auto;border:0;background:none;padding:0;cursor:pointer;display:flex;flex-direction:column;align-items:center;transform:rotate(8deg);animation:tmgw 2.6s ease-in-out 1.2s 3}#jr #jtoc .tmg img{height:78px;width:auto;filter:drop-shadow(0 4px 4px rgba(0,0,0,.3))}#jr #jtoc .tmg small{font:13px "Hi Melody";letter-spacing:0;color:#b8483d;margin-top:2px}@keyframes tmgw{0%,100%{transform:rotate(8deg)}20%{transform:rotate(-6deg)}40%{transform:rotate(10deg)}60%{transform:rotate(4deg)}}#jr #jtoc button.tmg:hover{background:none}border:1px solid #b8483d;color:#b8483d;background:#fbf6ec;font:700 8.5px/1.05 "Special Elite",monospace;letter-spacing:.08em;padding:4px 5px;margin-right:8px;transform:rotate(-6deg);cursor:pointer;box-shadow:0 1px 2px rgba(0,0,0,.18)}#jr .jpp{border:0;background:none;padding:0;width:42px;cursor:pointer;transform:rotate(-8deg);filter:drop-shadow(0 3px 3px rgba(0,0,0,.3))}#jr .jpp img{display:block;width:100%}
#jr .ppt h2{margin:0}#jr .ppt .hint{font:300 16px 'Hi Melody';color:#5a554d;margin:4px 0 14px}
#jr .pgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px 8px}
#jr .pgrid .pcell{position:relative;aspect-ratio:1;border:1.5px dashed rgba(90,80,70,.28);border-radius:50%;display:grid;place-items:center}
#jr .pgrid .pcell:not(.no){border-color:transparent}
#jr .pgrid .pcell img{position:absolute;inset:0;width:100%;opacity:var(--o);transform:rotate(var(--r));mix-blend-mode:multiply}
#jr .pgrid .pcell b{position:relative;font:400 15px 'Hi Melody';color:var(--c);background:rgba(239,231,214,.7);padding:0 4px;border-radius:4px}
#jr .pgrid .pcell.no b{color:#a59c8e;background:none}
#jr .end .sub{margin-bottom:6px}
#jr .credits{position:relative;height:600px;overflow:hidden;-webkit-mask-image:linear-gradient(transparent,#000 10%,#000 90%,transparent);mask-image:linear-gradient(transparent,#000 10%,#000 90%,transparent)}
#jr .roll{animation:jroll calc(var(--n) * 2.6s) linear infinite}
@keyframes jroll{from{transform:translateY(600px)}to{transform:translateY(-100%)}}
#jr .cr{width:62%;background:#fbf9f3;padding:7px 7px 26px;margin-bottom:24px;transform:rotate(var(--r));box-shadow:0 6px 14px rgba(50,30,10,.2)}
#jr .cr img{display:block;width:100%;aspect-ratio:1;object-fit:cover;filter:sepia(.16) saturate(.86)}
#jr .fin{text-align:center;font:25px/1.5 'Hi Melody';padding:40px 0;filter:url(#jpencil)}
#jr.op .jbook{animation:jopen .75s cubic-bezier(.2,.7,.2,1)}
@keyframes jopen{from{transform:perspective(1400px) rotateY(-60deg) scale(.92);transform-origin:left center;opacity:0}}
@media(max-width:760px){#jr .tmap{margin:12px -6px 0}#jr .credits{height:calc(100dvh - 220px)}}
#jr .jt{flex-wrap:nowrap}@media(max-width:760px){#jr .jcity{font-size:18px!important}#jr .jpp{width:34px}}#jr .jcity{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#jr .jt .jb{flex:none}
#jr .clab{font:12px 'Special Elite',monospace;letter-spacing:3px;color:var(--cc,#7a5a3a);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#jr .tz{font:12px 'Gowun Batang';color:#6a645b;margin-top:2px;filter:none}
#jr .ttl{font:32px/1.15 'Hi Melody';margin:8px 0 0;color:#1f1d1a}
#jr .tmap .mlab{font:12.5px/1.3 'Gowun Batang';padding:2px 7px 1px}
#jr .tmap .pin{background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.55),transparent 40%),var(--cc,#c0392b)}
#jr .pfoot{display:flex;justify-content:space-between;align-items:center;margin-top:30px;font:12px 'Gowun Batang';color:#6a645b}
#jr .pfoot .pn.nx{color:var(--cc,#7a5a3a)}#jr .pfoot .pn{font:11px 'Special Elite';letter-spacing:2px;color:#6a645b;min-height:40px;padding:0 4px;display:none}
#jr .jdt,#jr .jpen,#jr .jdn{display:none}
@media(max-width:760px){
 #jr{background:#ebe5d8!important}@media(max-width:760px){#jr .jt .jdn{display:none!important}#jr .jpp small{display:none!important}#jr .jt{justify-content:space-between}}#jr .jend{border:1px solid #b8483d;color:#b8483d;background:#fbf6ec;font:700 8.5px/1.05 "Special Elite",monospace;letter-spacing:.08em;padding:4px 5px;margin-right:8px;transform:rotate(-6deg);cursor:pointer;box-shadow:0 1px 2px rgba(0,0,0,.18)}@media(max-width:760px){#jr .jend{display:none!important}}
 #jr .jt{padding:calc(env(safe-area-inset-top) + 8px) 14px 0;gap:6px;align-items:center}
 #jr .jx{width:40px;height:40px;background:none!important;box-shadow:none!important;font:300 26px/1 'Special Elite',monospace;color:#3a3530;filter:none}
 #jr .jcity,#jr .jt .jb.go,#jr .jnav,#jr .jtabs{display:none!important}
 #jr .jdt{display:block;position:absolute;left:50%;translate:-50% 0;text-align:center;cursor:pointer;padding:6px 10px;font:13px 'Special Elite',monospace;letter-spacing:2px;color:#3a3530}
 #jr .jt{position:relative}
 #jr .jdn{display:grid;place-items:center;position:absolute;width:34px;height:34px;margin-top:-3px;border:0;background:none;font:300 28px/1 'Hi Melody';color:#6a5d50;z-index:2}#jr .jdn.l{left:calc(50% - 116px)}#jr .jdn.r{left:calc(50% + 82px);z-index:3}
 #jr .jbook{touch-action:pan-y}
 #jr .jpp{width:26px!important}
 #jr .jpen{display:grid;place-items:center;width:40px;height:40px}
 #jr .jbook{filter:none!important}
 #jr .pg.L,#jr .pg.R{margin:0 -4px!important;border-image-width:0 18px 40px 18px!important;padding-top:14px!important;min-height:calc(100dvh - 56px)}
 #jr .pg.L{padding-left:26px!important;padding-right:22px!important}#jr .pg.R{padding-left:22px!important;padding-right:26px!important}
 #jr .pfoot .pn{display:block}
 #jr .prop{display:none}
}
#jr .cov{position:relative;margin:-24px -20px 16px}
#jr .cov.strip{height:130px;background-size:cover;-webkit-mask-image:linear-gradient(#000 55%,transparent);mask-image:linear-gradient(#000 55%,transparent);opacity:.95}
#jr .cov.big{margin:-10px -6px 22px;perspective:900px}
#jr .cov .cw{animation:jsway 8s ease-in-out infinite;transform-style:preserve-3d}
@keyframes jsway{0%,100%{transform:rotateY(-3deg) rotateX(2deg)}50%{transform:rotateY(3deg) rotateX(-1deg)}}
#jr .cov .ci{position:relative;aspect-ratio:4/3.6;background:50% 42%/cover;border-radius:3px;transform:rotateX(var(--rx,6deg)) rotateY(var(--ry,0deg));transition:transform .25s ease-out;box-shadow:0 2px 3px rgba(0,0,0,.2),0 22px 34px -8px rgba(40,25,10,.45)}
#jr .cov .gl{position:absolute;inset:0;border-radius:inherit;background:radial-gradient(circle at var(--gx,30%) var(--gy,20%),rgba(255,250,235,.35),transparent 55%);mix-blend-mode:soft-light;pointer-events:none}
#jr .cov .cl{position:absolute;left:50%;bottom:-14px;translate:-50% 0;rotate:-1.5deg;background:#f5eedf;padding:9px 20px 7px;text-align:center;box-shadow:0 3px 8px rgba(0,0,0,.2);white-space:nowrap}
#jr .cov .cl b{display:block;font:400 21px/1.1 'Special Elite',monospace;letter-spacing:6px;color:#1f1d1a}
#jr .cov .cl span{display:block;margin-top:3px;font:10.5px 'Special Elite',monospace;letter-spacing:2.5px;color:var(--cc,#7a5a3a)}
@media(max-width:760px){#jr .cov{margin:-14px -22px 14px}#jr .cov.big{margin:-4px -6px 26px}}
#jr .jpp{width:30px!important;transform:rotate(-6deg)}
#jr .ppt{width:min(420px,100%)}
#jr .board{position:relative;height:150px;margin:8px 0 18px}
#jr .board .bm{position:absolute;inset:14px 0 0;background:50% 50%/150%;filter:sepia(.18) contrast(.9) brightness(1.05) drop-shadow(0 2px 3px rgba(0,0,0,.2))}
#jr .board .bl{position:absolute;left:6px;top:0;z-index:2;background:#f5eedf;padding:4px 10px 2px;font:11px 'Special Elite',monospace;letter-spacing:2px;box-shadow:0 1px 3px rgba(0,0,0,.18)}
#jr .mag{position:absolute;bottom:6px;height:120px;width:auto;padding:0;transform:rotate(var(--r));filter:grayscale(1) brightness(1.15) opacity(.28);transition:filter .3s,transform .3s}
#jr .mag img{height:100%;width:auto;display:block}
#jr .mag.on{filter:drop-shadow(0 4px 4px rgba(0,0,0,.35))}
#jr .mag.on:active{transform:rotate(var(--r)) scale(1.06)}
#jr .ci.glb{aspect-ratio:3/3.6;background-position:50% 40%}
#jr .t3d{position:absolute;right:8px;top:8px;font:9.5px 'Special Elite',monospace;letter-spacing:2px;color:#fff;background:rgba(30,22,14,.45);padding:4px 7px 3px;border-radius:2px;pointer-events:none}
#jr.gy .t3d,#jr.gy .cov .cw{animation:none}#jr.gy .t3d{display:none}
@media(pointer:fine){#jr .t3d{display:none}}
#jr.gy .cov .ci{transition:transform .12s linear}
@media(min-width:761px){#jr .jcity{font:16px/1 'Special Elite',monospace!important;letter-spacing:4px;padding:14px 22px 11px}#jr .jday{font:15px/1 'Special Elite',monospace!important;letter-spacing:2.5px;padding:14px 22px 11px}#jr .jt .jb{font:14px 'Gowun Batang',serif}}
#jr .jg{position:fixed;inset:0;bottom:calc(0px - var(--gap, 0px));box-shadow:0 300px 0 0 #1b1712;z-index:60;display:none;flex-direction:column;align-items:center;background:radial-gradient(ellipse at 50% 45%,#f4efe4,#e6dfd0 70%,#dcd3c1);padding:calc(env(safe-area-inset-top) + 10px) 16px calc(env(safe-area-inset-bottom) + 18px)}
#jr .jg.on{display:flex;animation:jfade .35s}
@keyframes jfade{from{opacity:0}}
#jr .gtop{position:relative;width:100%;text-align:center;padding-top:8px}
#jr .gtop b{display:block;font:400 26px/1 'Special Elite',monospace;letter-spacing:8px;color:#1f1d1a}
#jr .gtop .gd{display:block;margin-top:8px;font:11px 'Special Elite',monospace;letter-spacing:3px;color:#8a6a4a}
#jr .gx{position:absolute;left:0;top:0;width:40px;height:40px;border:0;background:none;font:300 26px/1 'Special Elite',monospace;color:#3a3530;cursor:pointer}
#jr .gcv{position:relative;flex:1;width:100%;max-width:760px;min-height:300px}
#jr .gcv::after{content:'';position:absolute;left:22%;right:22%;bottom:4%;height:24px;border-radius:50%;background:radial-gradient(rgba(60,40,20,.28),transparent 70%);pointer-events:none;z-index:-1}
#jr .gload{position:absolute;left:0;right:0;top:46%;text-align:center;font:14px 'Gowun Batang',serif;color:#8a7a66;letter-spacing:.02em}
#jr .gcv canvas{position:absolute;inset:0;width:100%!important;height:100%!important;cursor:grab}
#jr .ghint{margin:0 0 10px;font:12px 'Gowun Batang',serif;color:#6a645b}
#jr .gerr{position:absolute;inset:0;display:grid;place-items:center;font:14px 'Gowun Batang';color:#6a645b}
#jr .gpop{display:none;width:min(420px,100%);background:#f7f1e3;box-shadow:0 6px 18px rgba(50,30,10,.2);padding:12px 14px 6px;margin-bottom:12px;rotate:-.6deg}
#jr .gpop.on{display:block;animation:jfade .25s}
#jr .gph{font:12px 'Special Elite',monospace;letter-spacing:3px;margin-bottom:6px}
#jr .gl2{display:grid;max-height:30vh;overflow:auto}
#jr .jpp{position:relative}#jr .jcity{display:none!important}#jr .jgb{position:relative;border:0;background:#fbf6ec;color:#3a3530;font:17px "Hi Melody";padding:8px 14px 6px;box-shadow:0 2px 5px rgba(40,25,10,.28);transform:rotate(2.5deg);cursor:pointer;margin-right:12px;flex:none}#jr .jgb::before{content:"";position:absolute;top:-8px;left:50%;width:44px;height:16px;translate:-50% 0;background:url(${IMG("tape5")}) center/100% 100%;opacity:.85}@media(max-width:760px){#jr .jgb{font-size:14px;padding:6px 9px 4px;margin-right:6px}#jr .jgb::before{width:32px;height:12px;top:-6px}}#jr .jpp small{position:absolute;right:88%;bottom:14px;transform:rotate(-6deg);font:300 13px 'Hi Melody';color:#6a5a48;white-space:nowrap;pointer-events:none}
#jr .jpp.hint img{animation:jwig 2.6s ease-in-out .8s 3}
@keyframes jwig{0%,70%,100%{transform:rotate(0)}76%{transform:rotate(-9deg) translateY(-3px)}84%{transform:rotate(7deg)}92%{transform:rotate(-3deg)}}
#jr .grow .th{width:38px;height:38px;flex:none;background:#fbfaf6;padding:3px 3px 7px;box-shadow:0 1px 3px rgba(0,0,0,.2);transform:rotate(var(--r))}
#jr .grow .th img{width:100%;height:100%;object-fit:cover;display:block;background:#e6e0d4}
#jr .osm{margin:6px 0 0;font:10px 'Special Elite',monospace;color:#9a8f80;text-align:right}
#jr .grow{display:flex;align-items:center;gap:12px;border:0;border-top:1px dashed rgba(90,80,70,.25);background:none;padding:10px 2px;text-align:left;cursor:pointer;min-height:44px}
#jr .grow b{font:12px 'Special Elite',monospace;letter-spacing:1.5px;color:#3a3530;width:56px;flex:none}
#jr .grow span{flex:1;font:300 18px 'Hi Melody';color:#24211d}
#jr .grow.no span{color:#a59c8e;font-size:15px}
#jr .grow i{font-style:normal;color:#b8483d}
#jr .gopen{min-width:220px}
#jr .gbur{width:100%;aspect-ratio:16/10;background:50% 45%/cover;margin:-2px 0 10px;animation:jburst .75s cubic-bezier(.2,1.35,.45,1) both;filter:drop-shadow(0 6px 10px rgba(50,30,10,.3))}
@keyframes jburst{from{transform:scale(.12) rotate(-10deg);opacity:0}60%{opacity:1}}
#jr .jg.pop .ghint{display:none}
#jr .g3d{position:relative;width:100%;aspect-ratio:16/11;margin:-2px 0 10px;background:#cfc6b3;animation:jburst .75s cubic-bezier(.2,1.35,.45,1) both;overflow:hidden}
#jr .g3d gmp-map-3d{position:absolute;inset:0;width:100%;height:100%;filter:sepia(.32) saturate(.82) contrast(.96) brightness(1.04)}
#jr .g3d::after{content:'';position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 40px rgba(60,40,20,.35)}
@media(min-width:900px){#jr .jg .gpop{position:absolute;right:max(3vw,calc(50% - 600px));top:120px;width:380px;margin:0;z-index:2}#jr .jg .gcv{max-width:none}}
@media(max-width:760px){#jr .gcv{margin:0 -16px;width:calc(100% + 32px)}}
#jr .g3d.bur{aspect-ratio:1/.92;background:radial-gradient(ellipse at 50% 60%,#efe7d6,#e2d8c4);clip-path:none;animation:jfade .3s;margin:-6px -8px 8px;width:calc(100% + 16px)}
#jr .g3d.bur canvas{position:absolute;inset:0;width:100%!important;height:100%!important;cursor:grab}
#jr .g3d.bur::after{display:none}
@media(min-width:900px){#jr .jg .gpop{width:440px;top:90px}}
#jr .jg.pop .gopen{display:none}
#jr .jg .gpop{position:absolute;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 14px);width:auto;margin:0;z-index:3}
#jr .gph{display:flex;justify-content:space-between;align-items:center}
#jr .gsum{font:16px "Hi Melody";color:#3a3530;padding:2px 0 8px;display:flex;justify-content:space-between;align-items:baseline;gap:10px}#jr .gsum small{font:11px "Gowun Batang",serif;color:#8a7d6b}#jr .ov.lb{flex-direction:column;align-items:center;justify-content:center}#jr .ov.lb.on{display:flex}#jr .ov.lb img{max-height:calc(100dvh - 150px);margin:0 auto}#jr .lb .lbgo{margin-top:14px;border:0;background:#fbf6ec;color:#3a3530;font:17px "Hi Melody";padding:9px 18px;border-radius:2px;box-shadow:0 3px 8px rgba(0,0,0,.35);cursor:pointer;transform:rotate(-1deg)}#jr .lb .lbgo[hidden]{display:none}
#jr .popb{display:block;margin:18px auto 0;border:0;background:#2b2621;color:#f3e6c8;font:13px 'Gowun Batang',serif;padding:10px 16px;border-radius:20px;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.2)}
#jr .gback{border:0;background:none;font:12px 'Gowun Batang',serif;color:#6a645b;min-height:36px;padding:0 4px;cursor:pointer;letter-spacing:0}
#jr .gl2{max-height:24vh}
@media(min-width:900px){#jr .jg .gpop{left:auto;bottom:auto}}
#jr .lb{background:rgba(15,10,6,.9)}
#jr .lb img{max-width:100%;max-height:calc(100dvh - 60px);display:block;margin:auto;background:#fff;padding:10px 10px 40px}
@media (prefers-reduced-motion:reduce){#jr *{animation:none!important;transition:none!important}}`;
  document.head.append(s);
}

const FILTERS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="jpencil" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.5 0 0 0 1.75" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="g"/><feDisplacementMap in="g" in2="n" scale="1.3" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="jink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="8" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.6 0 0 0 2.05" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="g"/><feDisplacementMap in="g" in2="n" scale="2" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;

/* ── data ── */
let ARCH = null; /* 지난 여행 책장: 다른 여행을 펼쳐 볼 때 그 여행의 날들 */
const DD = () => ARCH ? ARCH.days : DAYS;
const real = d => ARCH ? (ARCH.r[d[0]] || d[0]) : sd(d[0]);
const tripKey = () => DAYS.length ? `jt:${sd(DAYS[0][0])}_${sd(DAYS[DAYS.length - 1][0])}` : "";
const trips = () => Object.values(BKO).filter(r => r && typeof r.id === "string" && r.id.startsWith("jt:") && r.codes && r.codes.days).sort((a, b) => a.id < b.id ? 1 : -1);
async function snapTrip() { /* 지금 여행을 책장에 꽂아 두기 (일정이 바뀌면 갱신) */
  const k = tripKey(); if (!k) return; const r = {}; DAYS.forEach(d => r[d[0]] = sd(d[0]));
  const cs = [...new Set(DAYS.map(d => d[1]))].filter(c => c !== "sel"), t = (BKO["trip:meta"] && BKO["trip:meta"].codes && BKO["trip:meta"].codes.t) || cs.map(c => CNAME[c] || c).join(" · ");
  const codes = {t, days: DAYS.map(d => [d[0], d[1], d[2], (d[3] || []).map(it => it && [it[0], it[1], it[2], it[3]])]), r};
  const old = BKO[k] && BKO[k].codes; if (old && JSON.stringify(old) === JSON.stringify(codes)) return;
  try { await save(k, codes); } catch (e) {}
}
function useTrip(k) { /* k가 지금 여행이면 원래대로, 아니면 책장의 그 여행으로 */
  if (!k || k === tripKey()) ARCH = null; else { const t = BKO[k] && BKO[k].codes; if (!t) return; ARCH = {k, days: t.days, r: t.r || {}, t: t.t}; }
  if (J.el.querySelector("#jg.on")) closeGlobe(); J.di = 0; J.mp = Math.max(0, J.members.indexOf(ME)); render(); J.el.scrollTo({top: 0});
}
const entryOf = (d, who) => { const r = BKO["jr:" + d[0] + ":" + who]; return r && r.codes ? r.codes : null; };
const notesOf = (d, who) => Object.values(BKO).filter(r => r && typeof r.id === "string" && r.id.startsWith(`jn:${d[0]}:${who}:`)).sort((a, b) => (a.codes?.at || 0) - (b.codes?.at || 0));
const photosOf = (d, who) => (MEM || []).filter(m => m.day === d[0] && m.by === who).slice(0, 5); // 한 페이지에 5장까지
const nameOf = who => { if (!who) return "짝꿍"; const l = BKO["loc:" + who]; const n = l && l.codes && l.codes.nm; if (n) return n; if (who === ME) return myName();
  try { const me = myName(), tn = String(typeof TRIPN === "string" ? TRIPN : "").split(/[·&,]| 와 | 과 /).map(x => x.trim()).filter(Boolean), o = tn.filter(x => x !== me && !me.includes(x) && !x.includes(me)); if (tn.length === 2 && o.length === 1) return o[0]; } catch (e) {} /* 여행 이름 "혁진·수민"에서 짝꿍 이름 */
  return who.split("@")[0]; };
function moveOf(i) { // 이 날 도시를 옮기면 [출발, 도착]
  const d = DD()[i], p = DD()[i - 1], n = DD()[i + 1];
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
const fly = it => typeof isFly === "function" ? isFly(it) : it[5] === "f";
const placesOf = d => (d[3] || []).map((it, k) => ({it, k})).filter(({it}) => typeof it[2] === "number" && typeof it[3] === "number" && !isLeg(it) && !fly(it));
const PSTC = {nyc: 0, dc: 7, tor: 4, sel: 3};
function tornCP(seed) {
  const p = [], N = 16, j = (k, m) => (rnd(seed, k) * m).toFixed(1);
  for (let i = 0; i <= N; i++) p.push(`${(i / N * 100).toFixed(1)}% ${j("t" + i, 2.4)}%`);
  for (let i = 1; i < 8; i++) p.push(`${(100 - rnd(seed, "r" + i) * 1.6).toFixed(1)}% ${(i / 8 * 100).toFixed(1)}%`);
  for (let i = N; i >= 0; i--) p.push(`${(i / N * 100).toFixed(1)}% ${(100 - rnd(seed, "b" + i) * 2.6).toFixed(1)}%`);
  for (let i = 7; i > 0; i--) p.push(`${j("l" + i, 1.6)}% ${(i / 8 * 100).toFixed(1)}%`);
  return `polygon(${p.join(",")})`;
}
function project(pts) { // [lat,lng] → [x 0..100, y 0..62]
  if (!pts.length) return [];
  const c = Math.cos(pts[0][0] * Math.PI / 180), la = pts.map(p => p[0]), lo = pts.map(p => p[1]);
  const x0 = Math.min(...lo), x1 = Math.max(...lo), y0 = Math.min(...la), y1 = Math.max(...la);
  const w = (x1 - x0) * c, h = y1 - y0, s = Math.min(w ? 70 / w : 1e9, h ? 30 / h : 1e9);
  return pts.map(([a, o]) => s > 1e8 ? [50, 26] : [50 + (o - (x0 + x1) / 2) * c * s, 27 - (a - (y0 + y1) / 2) * s]);
}
function curve(xy) {
  if (xy.length < 2) return "";
  let d = `M${xy[0][0].toFixed(1)},${xy[0][1].toFixed(1)}`;
  for (let i = 0; i < xy.length - 1; i++) {
    const p0 = xy[i - 1] || xy[i], p1 = xy[i], p2 = xy[i + 1], p3 = xy[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1.map(v => v.toFixed(1))} ${c2.map(v => v.toFixed(1))} ${p2.map(v => v.toFixed(1))}`;
  }
  return d;
}
const HEART = '<svg viewBox="-6 -6 12 11"><path d="M0 3C-4 0-5-3-3-4.6c1.4-1 2.6-.3 3 .8.4-1.1 1.6-1.8 3-.8C5-3 4 0 0 3z" fill="none" stroke="#3a3530" stroke-width="1.2"/></svg>';
const GEO = { // 옛날 지도 그림의 좌표 맞춤: 픽셀 x = a·위도 + b·경도 + c (기준점으로 맞춤, 오차 5px 안팎)
  nyc: {hd: 2.24, s: [766, 1056], m: [[219.5382, 5335.3929, 386131.5824], [-7377.5043, -540.6118, 261251.2047]], min: 300},
  dc: {hd: 2.24, s: [1011, 798], m: [[757.7734, 9011.8566, 665144.3205], [-10890.4891, -184.4947, 409727.9964]], min: 360},
  tor: {hd: 2.2, s: [1038, 803], m: [[2997.9115, 4524.2196, 228790.8901], [-5755.6267, 1234.8018, 349737.7191]], min: 360}};
function geoView(city, lls, seed) { // 장소가 다 들어오게 지도를 자르고, 각 장소의 진짜 자리를 0..100 × 0..62 로
  const G = GEO[city]; if (!G) return null; const [W, H] = G.s, [A, B] = G.m;
  const px = lls.map(([la, lo]) => [A[0] * la + A[1] * lo + A[2], B[0] * la + B[1] * lo + B[2]]).filter(([x, y]) => x > -40 && y > -40 && x < W + 40 && y < H + 40);
  let cx, cy, w;
  if (px.length) { const xs = px.map(p => p[0]), ys = px.map(p => p[1]), bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...ys) - Math.min(...ys);
    w = Math.max(G.min, Math.min(innerWidth - 32, 1100) * .75 / (G.hd || 1), bw * 1.4, bh * 1.4 / .62); /* 넓은 화면에서 너무 확대해 흐려지지 않게 */ cx = (Math.max(...xs) + Math.min(...xs)) / 2; cy = (Math.max(...ys) + Math.min(...ys)) / 2; }
  else { w = G.min * 1.3; cx = W * (.3 + rnd(seed, "bx") * .4); cy = H * (.3 + rnd(seed, "by") * .4); }
  w = Math.min(w, W, H / .62); const h = w * .62, x0 = Math.max(0, Math.min(W - w, cx - w / 2)), y0 = Math.max(0, Math.min(H - h, cy - h / 2));
  const all = lls.map(([la, lo]) => [(A[0] * la + A[1] * lo + A[2] - x0) / w * 100, (B[0] * la + B[1] * lo + B[2] - y0) / w * 100]);
  return {xy: all, bg: `background-size:${(W / w * 100).toFixed(2)}% auto;background-position:${W > w ? (x0 / (W - w) * 100).toFixed(2) : 0}% ${H > h ? (y0 / (H - h) * 100).toFixed(2) : 0}%`};
}
function mapHTML(city, list, seed, opt = {}) { // list: [{ll:[lat,lng], name, zoom}]
  const mp = MAPS[city]; if (!mp) return "";
  const gv = geoView(city, list.map(p => p.ll), seed);
  if (gv) { const ok = gv.xy.map(([x, y]) => x > -2 && x < 102 && y > -2 && y < 64); list = list.filter((_, k) => ok[k]); gv.xy = gv.xy.filter((_, k) => ok[k]); } /* 지도 밖(공항 등)은 빼기 */
  const xy = gv ? gv.xy : project(list.map(p => p.ll)), d = curve(xy), id = "jm" + hash(seed);
  /* 이름표 자리 정하기: 실제 글자 길이로 상자를 잡고, 다른 이름표·핀과 겹치면 반대쪽, 그래도 겹치면 빼기 */
  const boxes = xy.map(([x, y]) => [x - 2.6, x + 2.6, y - 2.6, y + 2.6]), hit = (b, skip) => b[0] < 0 || b[1] > 100 || boxes.some((o, j) => j !== skip && b[0] < o[1] && b[1] > o[0] && b[2] < o[3] && b[3] > o[2]);
  const side = list.map((p, k) => {
    if (opt.nolabel || k > 5) return null; const [x, y] = xy[k], w = String(p.name).slice(0, 10).length * 3.6 + 4.5;
    const R = [x + 3.6, x + 3.6 + w, y - 3.2, y + 3.2], L = [x - 3.6 - w, x - 3.6, y - 3.2, y + 3.2];
    for (const [b, lf] of (x > 62 ? [[L, 1], [R, 0]] : [[R, 0], [L, 1]])) if (!hit(b, k)) { boxes.push(b); return lf; }
    return null; });
  const marks = list.map((p, k) => {
    const [x, y] = xy[k], l = x.toFixed(1) + "%", t = (y / 62 * 100).toFixed(1) + "%", dl = (0.25 + (xy.length > 1 ? k / (xy.length - 1) : 0) * 1.5).toFixed(2) + "s";
    const lab = side[k] == null ? "" : `<span class="mlab${side[k] ? " lf" : ""}" style="left:${l};top:${t};--d:${dl}">${e2(String(p.name).slice(0, 10))}</span>`;
    return (p.zoom ? `<button class="pin" data-zoom="${e2(p.zoom)}" style="left:${l};top:${t};--d:${dl}" aria-label="${e2(p.name)} 사진 보기"></button>` : `<span class="hm" style="left:${l};top:${t};--d:${dl}">${HEART}</span>`) + lab;
  }).join("");
  return `<div class="tmap${opt.small ? " sm" : ""}" style="--r:${((rnd(seed, "mr") - .5) * 3).toFixed(1)}deg">
    <div class="mi" style="clip-path:${tornCP(seed)};background-image:url(${IMG(mp)});${gv ? gv.bg : `background-position:${Math.round(rnd(seed, "bx") * 100)}% ${Math.round(rnd(seed, "by") * 100)}%`}"></div>
    ${d ? `<svg viewBox="0 0 100 62" preserveAspectRatio="none" aria-hidden="true"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="62"><path class="rv" d="${d}" pathLength="1"/></mask></defs><path class="rt" d="${d}" mask="url(#${id})"/></svg>` : ""}
    ${marks}${opt.tag ? `<span class="mtag" style="background-image:url(${IMG("tape" + hash(seed) % 8)})">${e2(opt.tag)}</span>` : ""}</div>`;
}
function dayMap(i, seed) {
  const d = DD()[i], mem = MEM || [];
  const list = placesOf(d).map(({it, k}) => { const m = mem.find(x => x.day === d[0] && x.item === k); return {ll: [it[2], it[3]], name: it[1], zoom: m ? m.path : ""}; });
  return mapHTML(d[1], list, seed);
}
function layFor(n, seed) {
  const a = hash(seed + "L") % 2;
  if (n === 1) return {H: 80, s: [["pr", 6, 4, 88, 1.3]]};
  if (n === 2) return a ? {H: 84, s: [["po", 1, 4, 53], ["po", 45, 14, 53]]} : {H: 118, s: [["pr", 10, 3, 88, 1.32], ["po", 0, 52, 52]]};
  if (n === 3) return a ? {H: 142, s: [["po", 0, 4, 50], ["po", 48, 14, 49], ["po", 21, 70, 57]]} : {H: 134, s: [["pr", 10, 3, 86, 1.3], ["po", 0, 60, 53], ["pr", 55, 76, 42, .76]]};
  if (n === 4) return {H: 136, s: [["po", 0, 3, 50], ["po", 48, 10, 49], ["po", 3, 67, 48], ["po", 50, 73, 48]]};
  return a ? {H: 196, s: [["po", 0, 3, 48], ["po", 50, 10, 47], ["pr", 6, 66, 88, 1.35], ["po", 2, 130, 47], ["po", 50, 137, 47]]}
           : {H: 192, s: [["pr", 8, 3, 84, 1.32], ["po", 0, 62, 48], ["po", 50, 69, 47], ["po", 3, 126, 46], ["po", 49, 132, 48]]};
}
function picsHTML(i, who, seed, over) {
  const d = DD()[i], ps = photosOf(d, who), n = ps.length; if (!n) return "";
  const L = layFor(n, seed), mv = moveOf(i), dt = pdate(real(d));
  const items = L.s.map(([k, x, y, w, ar], j) => {
    const p = ps[j], r = ((rnd(seed, "r" + j) - .5) * (k === "po" ? 11 : 4)).toFixed(1);
    const tp = k === "pr" || j % 2 ? `<span class="tp ${k === "pr" && j === 0 ? "c" : "s"}" style="background-image:url(${IMG("tape" + hash(seed + j) % 8)})"></span>` : "";
    return `<button class="it ${k}" data-zoom="${e2(p.path)}" aria-label="사진 크게 보기" style="left:${x}%;top:${(y / L.H * 100).toFixed(2)}%;width:${w}%;--r:${r}deg;z-index:${j + 2}${ar ? ";--ar:" + ar : ""}"><span class="m"><img data-path="${e2(p.path)}" alt=""></span>${tp}</button>`;
  }).join("");
  const k = PSTC[d[1]] ?? 3, [tx, ty, c] = PST[k] || [50, 57, "#444"];
  const stamp = mv ? `<span class="pst" style="--r:${((rnd(seed, "sr") - .5) * 30).toFixed(0)}deg;--tx:${tx}%;--ty:${ty}%;--c:${c}"><img src="${IMG("pstamp" + k)}" alt=""><b>${dt.getMonth() + 1} · ${dt.getDate()}</b></span>` : "";
  const tuck = !mv && hash(seed + "tk") % 2 ? `<img class="tuck" src="${IMG(["metro", "eph0", "eph3"][hash(seed) % 3])}" alt="">` : "";
  return `<figure class="col${over ? " over" : ""}" style="aspect-ratio:100/${L.H}">${tuck}${items}${stamp}</figure>`;
}
function passHTML(i, seed) {
  const mv = moveOf(i); if (!mv) return "";
  const dt = pdate(real(DD()[i]));
  const W2 = (x, y, t) => `<span class="pw" style="left:${x}%;top:${y}%">${e2(t)}</span>`;
  return `<div class="pass" style="--r:${((rnd(seed, "ps") - .5) * 8).toFixed(1)}deg">${W2(31, 41.5, `${dt.getMonth() + 1}/${dt.getDate()}`)}${W2(12, 77.5, CODE[mv[0]] || mv[0])}${W2(42, 77.5, CODE[mv[1]] || mv[1])}</div>`;
}
const PST = {0:[50,57,"#c0504a"],7:[50,57,"#3d6c9a"],3:[50,64,"#3a3a3a"],6:[50,82,"#2a2a2a"],1:[62,63,"#2d4a7a"],4:[50,58,"#7a4a9a"]};
function seoulNow() {
  const h = +new Intl.DateTimeFormat("en-US", {timeZone: "Asia/Seoul", hour: "numeric", hourCycle: "h23"}).format(new Date());
  const w = h < 6 ? "새벽" : h < 12 ? "오전" : h < 18 ? "오후" : h < 22 ? "저녁" : "밤";
  return `서울은 지금 ${w} ${h % 12 || 12}시`;
}
function coverHTML(i) {
  const d = DD()[i], c = COVER[d[1]]; if (!c || !SHOW_COVER) return "";
  const firstDay = i === 0 || DD()[i - 1][1] !== d[1];
  if (true) return `<div class="cov strip" style="background-image:url(${IMG(c)});background-position:50% ${20 + Math.round(rnd(d[0], "cv") * 50)}%" aria-hidden="true"></div>`;
  let j = i; while (DD()[j + 1] && DD()[j + 1][1] === d[1]) j++;
  const a = pdate(real(d)), b = pdate(real(DD()[j])), f = x => `${MON[x.getMonth()]} ${x.getDate()}`;
  return `<div class="cov big"><div class="cw"><div class="ci" style="background-image:url(${IMG(c)})"><span class="gl"></span><span class="t3d">TAP · 3D</span></div></div><div class="cl"><b>${e2(CNAME[d[1]] || "")}</b><span>${f(a)} — ${f(b)}</span></div></div>`;
}
function pageHTML(i, who, side) {
  const d = DD()[i], dt = pdate(real(d)), e = who ? entryOf(d, who) : null, seed = d[0] + (who || side), first = side === "L";
  const tz = real(d) === tY() && d[1] !== "sel" ? `<span class="tz">${seoulNow()}</span>` : "";
  const head = `<header class="ph"><div class="clab">${CLAB[d[1]] || CNAME[d[1]] || ""} &nbsp;—&nbsp; DAY ${String(i + 1).padStart(2, "0")}</div>${e ? wx(e.weather) : ""}</header>${tz}`;
  const last = i === DD().length - 1;
  const pf = first ? `<div class="pfoot"><span>${e2(nameOf(who))}의 페이지</span><button class="pn" data-j="next">1 / 2 &nbsp;→</button></div>` : `<div class="pfoot"><button class="pn" data-j="prev">← &nbsp;2 / 2</button><button class="pn nx" data-j="next">${last ? "엔딩 보기" : "다음 날"} &nbsp;→</button></div>`;
  const n = who ? photosOf(d, who).length : 0;
  if (who && who !== ME && J.members.includes(ME) && !entryOf(d, ME) && (e || n))
    return `<article class="pg ${side}" style="--cc:${CC[d[1]] || "#7a5a3a"}">${head}<div class="env"><img src="${IMG("envelope")}" alt=""><p>${e2(nameOf(who))}의 편지가 와 있어</p><span>내 일기를 쓰면 열려요</span><button class="jb go" data-j="write">일기 쓰러 가기</button></div>${pf}</article>`;
  const map = first ? dayMap(i, d[0]) : "", cov = first ? coverHTML(i) : "";
  const pics = who ? picsHTML(i, who, seed, !!map) : "";
  const pass = first ? passHTML(i, seed) : "";
  const title = e && e.title ? (e.tstyle === "tape" ? `<h2 class="tlab" style="--tl:url(${IMG("tape" + [3,4,5,6,7][hash(seed + "tl") % 5])});--r:${((rnd(seed,"tl") - .5) * 4).toFixed(1)}deg"><span>${e2(e.title)}</span></h2>` : `<h2 class="ttl">${e2(e.title)}</h2>`) : "";
  if (!e && !pics) {
    const pl = placesOf(d).map(({it}) => String(it[1] || "").trim()).filter(Boolean).slice(0, 4), future = real(d) > tY();
    const plan = pl.length ? `<div class="plan" style="--r:${((rnd(seed, "pl") - .5) * 4).toFixed(1)}deg"><b>${future ? "이날 갈 곳" : "이날 간 곳"}</b>${pl.map((t, k) => `<span style="--d:${k * .12}s"><i></i>${e2(t)}</span>`).join("")}</div>` : "";
    const inner = who === ME ? `<p class="none">아직 아무것도 없어요</p><button class="lnk" data-j="write">일기 쓰기</button>` /* 빈 날은 비워 두기 */
      : !who ? `<div class="dash"><p>짝꿍 자리</p></div>` : `<div class="wait" style="--r:${((rnd(seed, "wt") - .5) * 6).toFixed(1)}deg;background-image:url(${IMG("postit" + hash(seed) % 4)})"><p>${e2(nameOf(who))}는<br>아직 쓰는 중…</p><span class="dots"><i></i><i></i><i></i></span></div><button class="lnk" data-j="note" data-who="${e2(who)}">먼저 한마디 붙여 두기</button>`;
    const ns0 = who ? notesOf(d, who) : [], nt0 = ns0.length ? `<div class="notes">${ns0.map((nt, k) => { const by = nt.id.split(":").slice(3, -1).join(":"); return `<div class="note" style="background-image:url(${IMG("postit" + k % 4)});--r:${((rnd(nt.id, 1) - .5) * 7).toFixed(1)}deg">${e2(nt.codes?.text)}<small>${e2(nameOf(by))}</small>${by === ME ? `<button data-j="delnote" data-id="${e2(nt.id)}" aria-label="떼기">✕</button>` : ""}</div>`; }).join("")}</div>` : "";
    return `<article class="pg ${side}" style="--cc:${CC[d[1]] || "#7a5a3a"}">${cov}${head}${map}<div class="emp">${inner}</div>${nt0}${pf}</article>`;
  }
  const stk = ((e && e.stickers) || []).slice(0, 1).map((k, j) => {
    const slot = SLOTS[(hash(seed) + j) % SLOTS.length], pos = Object.entries(slot).map(([a, b]) => a + ":" + b).join(";");
    return `<span class="stk" style="${pos};--s:${Math.round((SSIZE[k] || 104) * (.9 + rnd(seed, "s" + j) * .2))}px;--r:${((rnd(seed, "r" + j) - .5) * (k[0] === "f" ? 70 : 24)).toFixed(0)}deg">${stkImg(k, seed + j)}</span>`;
  }).join("");
  const memo = e && e.memo ? `<div class="torn" style="--tc:url(${IMG("scrap" + [1,3,0][hash(seed + "m") % 3])});--r:${((rnd(seed,"m") - .5) * 5).toFixed(1)}deg">${e2(e.memo)}</div>` : "";
  const ns = notesOf(d, who);
  const notes = ns.length ? `<div class="notes">${ns.map((nt, k) => { const by = nt.id.split(":").slice(3, -1).join(":"); return `<div class="note" style="background-image:url(${IMG("postit" + k % 4)});--r:${((rnd(nt.id, 1) - .5) * 7).toFixed(1)}deg">${e2(nt.codes?.text)}<small>${e2(nameOf(by))}</small>${by === ME ? `<button data-j="delnote" data-id="${e2(nt.id)}" aria-label="떼기">✕</button>` : ""}</div>`; }).join("")}</div>` : "";
  const foot = `<div class="foot">${who === ME ? `<button class="lnk" data-j="write">${e ? "고쳐 쓰기" : "일기 쓰기"}</button>` : ""}${who && who !== ME ? `<button class="lnk" data-j="note" data-who="${e2(who)}">포스트잇 붙이기</button>` : ""}</div>`;
  return `<article class="pg ${side}" style="--cc:${CC[d[1]] || "#7a5a3a"}">${cov}${stk}${head}${title}${map}${pics}${pass}${e && e.text ? `<div class="txt">${e2(e.text)}</div>` : ""}${memo}${notes}${foot}${pf}</article>`;
}
/* ── 엔딩 ── */
function endingHTML(side) {
  const a = pdate(real(DD()[0])), b = pdate(real(DD()[DD().length - 1])), md = x => `${x.getMonth() + 1}.${x.getDate()}`;
  if (side === "L") {
    const cities = [...new Set(DD().map(d => d[1]))].filter(c => MAPS[c]);
    const maps = cities.map(c => { const list = []; DD().filter(d => d[1] === c).forEach(d => placesOf(d).forEach(({it}) => list.push({ll: [it[2], it[3]], name: it[1]}))); return mapHTML(c, list, "end" + c, {small: 1, nolabel: 1, tag: CITY[c] ? CITY[c][0] : c}); }).join("");
    const f = x => `${MON[x.getMonth()]} ${x.getDate()}`;
    return `<article class="pg L end"><div class="cov big"><div class="cw"><div class="ci glb" style="background-image:url(${IMG("cover_end")})"><span class="gl"></span><span class="t3d">TAP · 3D</span></div></div><div class="cl"><b>OUR TRIP</b><span>${f(a)} — ${f(b)} · ${DD().length} DD()</span></div></div>${maps}<div class="pfoot"><span>THE END</span><button class="pn" data-j="next">크레딧 &nbsp;→</button></div></article>`;
  }
  const ph = (MEM || []).slice(0, 30), nP = new Set(DD().flatMap(d => placesOf(d).map(p => p.it[1]))).size;
  const nE = Object.keys(BKO).filter(k => k.startsWith("jr:")).length;
  const roll = ph.map((p, k) => `<div class="cr" style="--r:${((rnd(p.path, "c") - .5) * 8).toFixed(1)}deg;margin-left:${Math.round(rnd(p.path, "x") * 30)}%"><img data-path="${e2(p.path)}" alt=""></div>`).join("");
  return `<article class="pg R end"><div class="credits"><div class="roll" style="--n:${Math.max(ph.length, 4)}">${roll}<p class="fin">${DD().length}일 · 장소 ${nP}곳<br>사진 ${(MEM || []).length}장 · 일기 ${nE}장<br><br>the end ♡</p><button class="popb" data-j="popbook">팝업북으로 다시 보기 ✦</button></div></div><div class="pfoot"><button class="pn" data-j="prev">← &nbsp;지도</button><button class="pn nx" data-j="goday" data-i="0">처음으로 &nbsp;↺</button></div></article>`;
}
/* ── 자석 모으기 ── */
function passportHTML() {
  const need = Math.max(1, J.members.length), cities = [...new Set(DD().map(d => d[1]))].filter(c => MAG[c]);
  let got = 0, all = 0;
  const boards = cities.map(c => {
    const idx = DD().map((d, i) => d[1] === c ? i : -1).filter(i => i >= 0), done = idx.filter(i => J.members.filter(m => entryOf(DD()[i], m)).length >= need).length;
    const ms = MAG[c], on = done ? Math.max(1, Math.ceil(done / idx.length * ms.length)) : 0; got += on; all += ms.length;
    const mags = ms.map((m, k) => `<button class="mag${k < on ? " on" : ""}" data-j="goday" data-i="${idx[0]}" style="--r:${((rnd(c + m, "r") - .5) * 18).toFixed(0)}deg;left:${12 + k * (76 / Math.max(1, ms.length))}%" aria-label="${e2(CITY[c] ? CITY[c][0] : c)} 페이지로"><img src="${IMG(m)}" alt=""></button>`).join("");
    return `<div class="board"><div class="bm" style="background-image:url(${IMG(MAPS[c])});clip-path:${tornCP("bd" + c)}"></div><span class="bl" style="color:${CC[c]}">${e2(CLAB[c] || c)} · ${done}/${idx.length}</span>${mags}</div>`;
  }).join("");
  return `<h2>우리 자석</h2><p class="hint">그 도시에서 둘 다 일기를 쓰면 자석이 붙어요 · ${got} / ${all}</p>${boards}<div class="acts"><button class="jb" data-j="ppclose">닫기</button></div>`;
}

/* ── 팝업북 엔딩 ── */
async function openPop() {
  try { const m = await import("./popbook.js?v=2"); await m.openPopbook({DAYS: DD(), MEM, BKO, ME, members: J.members, nameOf, photoUrl, save, toast, real, onClose: () => render()}); }
  catch (e) { toast("팝업북을 못 열었어요"); }
}
const COVCSS = () => `#jr #jshelf{position:fixed;inset:0;bottom:calc(-200px - var(--gap, 0px));padding-bottom:200px;z-index:70;background:rgba(30,22,16,.55);display:flex;align-items:center;justify-content:center;padding:20px}#jr #jshelf .xsh{position:relative;width:min(520px,100%);background:linear-gradient(#5b3f2a,#4a3322);border-radius:4px;padding:18px 18px 14px;box-shadow:0 16px 40px rgba(0,0,0,.45),inset 0 0 0 6px #6d4b33}#jr #jshelf h3{margin:0 0 12px;text-align:center;font:14px 'Special Elite',monospace;letter-spacing:4px;color:#f1e3c8}#jr #jshelf .xshx{position:absolute;right:10px;top:6px;border:0;background:none;color:#f1e3c8;font-size:24px;cursor:pointer}#jr #jshelf .xrow{height:230px;display:flex;align-items:flex-end;gap:3px;padding:0 10px;background:linear-gradient(#2a1d14,#3a2819);box-shadow:inset 0 10px 18px rgba(0,0,0,.55)}#jr #jshelf .xboard{height:12px;background:linear-gradient(#8a6243,#5e4029);box-shadow:0 4px 6px rgba(0,0,0,.4)}#jr #jshelf p{margin:10px 0 0;text-align:center;font:12px 'Gowun Batang',serif;color:#e8d8bc}#jr #jshelf .xbk{position:relative;height:var(--h);width:var(--w);border:0;padding:8px 0;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:space-between;color:#f3dfae;background:linear-gradient(90deg,rgba(0,0,0,.35),rgba(255,255,255,.12) 18%,rgba(0,0,0,0) 40%,rgba(0,0,0,.25)),var(--bc);border-radius:2px 3px 3px 2px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25),2px 0 3px rgba(0,0,0,.35);transition:transform .45s cubic-bezier(.3,.7,.3,1)}#jr #jshelf .xbk::before,#jr #jshelf .xbk::after{content:'';position:absolute;left:4px;right:4px;height:2px;background:#c9a55a;opacity:.85}#jr #jshelf .xbk::before{top:22px}#jr #jshelf .xbk::after{bottom:24px}#jr #jshelf .xbk .yr{font:10px 'Special Elite',monospace;letter-spacing:1px}#jr #jshelf .xbk .tt{writing-mode:vertical-rl;font:15px 'Hi Melody';letter-spacing:2px;max-height:62%;overflow:hidden;text-shadow:0 1px 0 rgba(0,0,0,.4)}#jr #jshelf .xbk .dt{font:10px 'Hi Melody'}#jr #jshelf .xbk:hover{transform:translateY(-8px)}#jr #jshelf .xbk.cur{outline:2px solid #e9c46a;outline-offset:2px}#jr #jshelf .xbk.pull{transform:translateY(-40px) scale(1.06);z-index:2}#jr #jshelf .xbend{width:18px;height:72%;margin-left:6px;background:linear-gradient(90deg,#7b6a55,#a08b70);transform:rotate(-8deg);transform-origin:bottom left;border-radius:2px;opacity:.85}#jr #jshelf .xnx{height:70%;width:36px;margin-left:4px;border:1.5px dashed rgba(241,227,200,.45);border-radius:2px;display:flex;align-items:center;justify-content:center;text-align:center;font:11px/1.3 "Hi Melody";color:rgba(241,227,200,.6)}#jr .jcov::after{content:"";position:absolute;left:0;right:0;top:100%;height:400px;background:inherit;background-position:center bottom}#jr .jcov{position:fixed;inset:0;bottom:calc(0px - var(--gap, 0px));z-index:200;display:flex;align-items:center;justify-content:center;background:#2b2119 url(${BASE}img/desk.jpg) center/cover;perspective:1800px;animation:jcbg 3.9s ease forwards;cursor:pointer}@keyframes jcbg{0%,84%{opacity:1}100%{opacity:0}}#jr .jcov .bk{position:relative;width:min(290px,60vw);aspect-ratio:3/4.1;transform-style:preserve-3d;animation:jcbk 3.9s cubic-bezier(.5,0,.3,1) forwards}@keyframes jcbk{0%{transform:translateY(40px) scale(.9);opacity:0}11%{transform:none;opacity:1}27%{transform:none}63%{transform:translateX(22%)}70%{transform:translateX(22%)}100%{transform:translateX(22%) scale(2.6)}}#jr .jcov .pg0{position:absolute;inset:0;background:#fbf6ec;border-radius:2px 4px 4px 2px;box-shadow:2px 2px 0 #ece3d1,4px 4px 0 #e2d7c2,6px 6px 0 #d8ccb5,0 24px 40px rgba(0,0,0,.5),inset 10px 0 16px rgba(0,0,0,.1);display:flex;flex-direction:column;align-items:center;padding-top:24%;gap:6px}#jr .jcov .pg0 small{font:9px "Special Elite",monospace;letter-spacing:3px;color:#b8483d}#jr .jcov .pg0 b{font:21px "Special Elite",monospace;letter-spacing:3px;color:#3a3530;font-weight:400}#jr .jcov .pg0 i{width:76%;border-bottom:1px solid #3a3530;margin-top:8px}#jr .jcov .cvf{position:absolute;inset:0;transform-origin:0 50%;transform-style:preserve-3d;animation:jcvo 1.6s cubic-bezier(.55,.02,.3,1) 1.05s forwards}#jr .jcov.wt,#jr .jcov.wt *{animation-play-state:paused!important}#jr .jcov.q{animation-duration:1.6s}#jr .jcov.q .bk{animation-duration:1.6s}#jr .jcov.q .cvf{animation-duration:.66s;animation-delay:.43s}@keyframes jcvo{to{transform:rotateY(-168deg)}}#jr .jcov .cvi,#jr .jcov .cvb{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}#jr .jcov .cvi{background:linear-gradient(90deg,rgba(0,0,0,.4),rgba(255,255,255,.1) 4%,rgba(0,0,0,0) 10%,rgba(0,0,0,.12)),var(--bc);border-radius:2px 5px 5px 2px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.3),inset 0 0 34px rgba(0,0,0,.35);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;color:#e9cf8f;text-shadow:0 1px 0 rgba(0,0,0,.4)}#jr .jcov .lb{width:70%;aspect-ratio:1.1;background:center/cover;border:3px solid #e9cf8f;box-shadow:0 2px 6px rgba(0,0,0,.45);margin-bottom:12px}#jr .jcov .cvi small{font:10px "Special Elite",monospace;letter-spacing:4px}#jr .jcov .cvi b{font:22px "Special Elite",monospace;letter-spacing:4px;font-weight:400}#jr .jcov .cvi span{font:12px "Gowun Batang",serif;opacity:.9}#jr .jcov .cvb{transform:rotateY(180deg);background:#e9dfca;border-radius:5px 2px 2px 5px;box-shadow:inset 0 0 0 6px var(--bc)}`;
let COVERED = false;
function bookCover(col, quick) { /* 책상 위 일기장: 표지가 넘어가고 첫 장(목차)으로 들어감 */
  if (!document.getElementById("jcovcss")) { const st = document.createElement("style"); st.id = "jcovcss"; st.textContent = COVCSS(); document.head.appendChild(st); }
  const d0 = pdate(real(DD()[0])), city = mainCity(DD()), cv = document.createElement("div"); cv.className = "jcov";
  cv.innerHTML = `<div class="bk"><div class="pg0"><small>${d0.getFullYear()}</small><b>${e2(city)}</b><i></i></div><div class="cvf" style="--bc:${col || "#6b2f28"}"><div class="cvi">${city === "NEW YORK" ? `<div class="lb" style="background-image:url(${IMG("cover_nyc")})"></div>` : ""}<small>${d0.getFullYear()}</small><b>${e2(city)}</b><span>우리 여행 일기</span></div><div class="cvb"></div></div></div>`;
  cv.addEventListener("click", () => cv.remove()); cv.classList.add("wt"); if (quick) cv.classList.add("q"); J.el.appendChild(cv);
  const k = quick ? .41 : 1, go = () => { if (!cv.classList.contains("wt")) return; cv.classList.remove("wt"); setTimeout(() => sfx("open"), 1050 * k); setTimeout(() => cv.remove(), 3950 * k); }; /* 다시 열 때는 같은 연출을 빠르게 */ /* 표지·책상 그림이 뜬 다음에 시작 */
  Promise.all([IMG("cover_nyc"), BASE + "img/desk.jpg"].map(u => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = u; }))).then(go); setTimeout(go, 1500); 
}
function dayHL(d) { /* 그날의 하이라이트 한 줄: 상징물 > 숙소·이동·체크인 아닌 첫 일정 */
  const LOG = /→|->|체크\s?인|체크\s?아웃|check|출발|공항|airport|호텔|숙소|hotel|\binn\b|suites?\b|hostel|lodge|pacific|row nyc|morrison|royalton|plaza hotel|이동|짐|쉬기|휴식|\(미정|미정\)|UA\d|KE\d|OZ\d|\b[A-Z]{2}\d{2,4}\b|station|역 도착/i;
  const items = (d[3] || []).map(it => it && String(it[1] || "")).filter(Boolean), low = x => x.toLowerCase();
  const sp = (SPOTS[d[1]] || []).filter(p => p.kw), hit = items.find(x => sp.some(p => p.kw.some(k => low(x).includes(k))) && !LOG.test(x));
  return hit || items.find(x => !LOG.test(x)) || ""; /* 이동·숙소뿐인 날은 비워 두고 도시 도장만 */
}
const ICONS = [ /* 달력 칸 그림: 생김새가 뚜렷한 입간판·자석만 (표지판 모양은 다 비슷해서 뺌) */
  [["자유의 여신상", "여신상", "liberty", "엘리스"], "mg_liberty"], [["엠파이어", "empire"], "mg_empire"], [["플랫아이언", "flatiron"], "sg_flatiron"],
  [["그랜드 센트럴", "서밋", "밴더빌트"], "sg_gct"], [["공립도서관", "도서관", "브라이언트"], "sg_lion"], [["록펠러", "탑 오브 더 락", "top of the rock"], "sg_tree"],
  [["트램", "루즈벨트"], "sg_tram"], [["갠트리", "롱아일랜드 시티"], "sg_gantry"], [["나이아가라", "niagara"], "sg_niagara"], [["nhl", "하키", "메이플리프스"], "sg_hockey"],
  [["링컨", "lincoln"], "sg_lincoln"], [["워싱턴 기념탑", "모뉴먼트", "monument"], "sg_monument"], [["백악관", "white house"], "sg_whitehouse"], [["국회의사당", "capitol"], "mg_capitol"],
  [["cn 타워", "cn tower", "씨엔"], "mg_cntower"], [["토론토", "toronto"], "sg_torsign"], [["황소", "charging bull", "월스트리트", "월가", "nyse"], "mg_taxi"]];
function daySpot(d, ttl) {
  const low = x => String(x || "").toLowerCase(), ts = [ttl, ...(d[3] || []).map(it => it && it[1])].map(low);
  for (const t of ts) for (const [kw, img] of ICONS) if (t && kw.some(k => t.includes(k))) return {img};
  return null;
}
function calHTML() { /* 목차 달력: 여행 기간을 한 장에 이어서, 칸마다 그날 할 일 한 줄 · 사진 · 하트 */
  const days = DD(), byK = {}; days.forEach((d, i) => { byK[real(d)] = i; });
  const z = n => String(n).padStart(2, "0"), key = t => `${t.getFullYear()}-${z(t.getMonth() + 1)}-${z(t.getDate())}`;
  const a = pdate(real(days[0])), b = pdate(real(days[days.length - 1])), today = tY();
  let c = new Date(a); c.setDate(c.getDate() - c.getDay()); const end = new Date(b); end.setDate(end.getDate() + (6 - end.getDay()));
  let cells = "";
  for (; c <= end; c.setDate(c.getDate() + 1)) { const k = key(c), i = byK[k], mo = c.getDate() === 1 ? `<b>${MON[c.getMonth()]}</b>` : "";
    if (i == null) { cells += `<span class="cd x">${mo}<span class="n">${c.getDate()}</span></span>`; continue; }
    const d = days[i], es = J.members.map(m => entryOf(d, m)).filter(Boolean), ph = (MEM || []).find(x => x.day === d[0] && x.path);
    const ttl = es.map(e => e.title).find(Boolean) || dayHL(d);
    let sp; const prev = i > 0 ? days[i - 1][1] : null, cityTag = prev && prev !== d[1] && CNAME[d[1]] ? `<em>${e2(d[1] === "sel" ? "HOME" : d[1].toUpperCase())}</em>` : "";
    sp = null; /* 칸 안 그림은 빼기 (깔끔하게) */
    cells += `<button class="cd${ph ? " ph" : ""}${sp ? " hi" : ""}${k === today ? " td" : ""}" data-j="goday" data-i="${i}" style="--cc:${CC[d[1]] || "#888"};--r:${((rnd(d[0], "cal") - .5) * 2.4).toFixed(1)}deg">${ph ? `<img data-path="${e2(ph.path)}" alt="">` : ""}${ph ? `<span class="tp" style="background-image:url(${IMG("tape" + (hash(d[0]) % 8))})"></span>` : ""}${mo}<span class="n">${c.getDate()}</span>${sp ? `<img class="ic" src="${IMG(sp.img)}" alt="" loading="lazy">` : ""}${ttl ? `<span class="tt">${e2(ttl)}</span>` : ""}${es.length ? `<i>♥</i>` : ""}</button>`; }
  const cs = [...new Set(days.map(d => d[1]))].filter(x => CNAME[x]);
  const dec = days.some(d => d[1] === "nyc") ? `<img class="dk d1" src="${IMG("mg_liberty")}" alt=""><img class="dk d2" src="${IMG("sg_lion")}" alt="">` : "";
  return `<div class="cal">${dec}<div class="wk">${["SUN","MON","TUE","WED","THU","FRI","SAT"].map(x => `<span class="dw">${x}</span>`).join("")}${cells}</div><div class="lg">${cs.map(x => `<span style="--cc:${CC[x] || "#888"}">${e2(CNAME[x])}</span>`).join("")}</div></div>`;
}
function openToc(full) { /* 날짜 목록: 눌러서 그날로 바로 가기. full이면 책을 열자마자 나오는 목차 페이지 */
  J.el.querySelector("#jtoc")?.remove(); let last = "", rows = "";
  DD().forEach((d, i) => { const dt = pdate(real(d)), es = J.members.map(m => entryOf(d, m)).filter(Boolean), ttl = es.map(e => e.title).find(Boolean);
    const pl = (d[3] || []).map(it => it[1]).filter(x => x && !/→|\(미정/.test(x))[0] || "";
    const cn = CNAME[d[1]] || (CITY[d[1]] ? CITY[d[1]][1] : "");
    if (cn !== last) { rows += `<div class="ct">${e2(cn)}</div>`; last = cn; }
    rows += `<button data-j="goday" data-i="${i}" class="${i === J.di ? "cur" : ""}"><span class="d">${MON[dt.getMonth()]} ${dt.getDate()}</span><span class="t ${ttl ? "" : "p"}">${e2(ttl || pl || "·")}</span>${es.length ? `<span class="h">♥${es.length > 1 ? "♥" : ""}</span>` : ""}</button>`; });
  rows += `<button data-j="popbook" class="end"><span class="d">THE END</span><span class="t">엔딩 팝업북 보기</span></button>`;

  const ov = document.createElement("div"); ov.id = "jtoc";
  if (full) { const d0 = pdate(real(DD()[0])), d1 = pdate(real(DD()[DD().length - 1])); ov.className = "full";
    ov.innerHTML = `<div class="tc"><div class="cx"><button class="tx" data-j="close" aria-label="닫기">×</button><span class="cxb"><button class="shb" data-j="shelf">우리 여행 책장 ›</button><button class="shb" data-j="pp">우리 여행 지구본 ›</button></span></div><div class="ttl">${DD().some(d => d[1] === "nyc") ? `<img class="hk h1" src="${IMG("sg_tree")}" alt=""><img class="hk h2" src="${IMG("mg_empire")}" alt=""><img class="hk h3" src="${IMG("mg_taxi")}" alt="">` : ""}<small>${d0.getFullYear()}</small><h2>${e2(mainCity(DD()))}</h2><p>우리 여행 일기 · ${MON[d0.getMonth()]} ${d0.getDate()} — ${MON[d1.getMonth()]} ${d1.getDate()}</p></div><div class="tq">어느 날을 기록할까요?</div>${calHTML()}<button data-j="popbook" class="end"><span class="d">THE END</span><span class="t">엔딩 팝업북 보기</span></button></div>`; }
  else ov.innerHTML = `<div class="tc"><h4>DAYS<button class="shb" data-j="shelf">우리 여행 책장 ›</button></h4>${rows}</div>`;
  ov.addEventListener("click", e => { if (e.target === ov && !full) ov.remove(); }); J.el.appendChild(ov); if (full) fillPhotos(ov); else ov.querySelector(".cur")?.scrollIntoView({block: "center"});
}
let ACX = null; /* 작은 효과음: 책장 넘김, 표지 열림, 자석 탁 */
function sfx(kind) { try {
  ACX = ACX || new (window.AudioContext || window.webkitAudioContext)(); if (ACX.state !== "running") ACX.resume();
  const ac = ACX, t0 = ac.currentTime + .01, len = kind === "tap" ? .07 : kind === "open" ? .7 : .32, sr = ac.sampleRate, buf = ac.createBuffer(1, Math.floor(sr * len), sr), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) { const t = i / sr, e = kind === "tap" ? Math.exp(-t * 90) : Math.sin(Math.PI * Math.min(1, t / len)) ** (kind === "open" ? 1.5 : 2.2); d[i] = (Math.random() * 2 - 1) * e * (kind === "tap" ? 1 : .55); }
  const src = ac.createBufferSource(); src.buffer = buf; const fl = ac.createBiquadFilter(); fl.type = kind === "tap" ? "bandpass" : "lowpass";
  fl.frequency.setValueAtTime(kind === "tap" ? 1400 : 900, t0); if (kind !== "tap") fl.frequency.linearRampToValueAtTime(kind === "open" ? 2600 : 3800, t0 + len * .6); fl.Q.value = kind === "tap" ? 3 : .6;
  const g = ac.createGain(); g.gain.value = kind === "tap" ? .5 : .32; src.connect(fl).connect(g).connect(ac.destination); src.start(t0);
} catch (e) {} }
function mainCity(days) { const n = {}; days.forEach(d => { if (d[1] !== "sel") n[d[1]] = (n[d[1]] || 0) + 1; }); const c = Object.keys(n).sort((x, y) => n[y] - n[x])[0]; return CNAME[c] || (c || "TRIP").toUpperCase(); }
function openShelf() { /* 진짜 책장: 여행마다 책 한 권, 눌러서 꺼내 펼치기 */
  if (!document.getElementById("jcovcss")) { const st = document.createElement("style"); st.id = "jcovcss"; st.textContent = COVCSS(); document.head.appendChild(st); }
  J.el.querySelector("#jshelf")?.remove(); const ts = trips(); if (!ts.length) { snapTrip(); }
  const list = ts.length ? ts.slice().reverse() : [{id: tripKey(), codes: {t: "지금 여행", days: DAYS}}];
  const COLS2 = ["#7a2e2a", "#2f4b3a", "#2b3d5c", "#6b4a2b", "#4b3557", "#7a5a22", "#355a5a"];
  const books = list.map((t, i) => { const [a, z] = t.id.slice(3).split("_"), cs = [...new Set(t.codes.days.map(d => d[1]))].filter(c => c !== "sel"), cur = ARCH ? ARCH.k === t.id : t.id === tripKey();
    const col = CC[cs[0]] ? COLS2[hash(t.id) % COLS2.length] : COLS2[i % COLS2.length], h = 78 + hash(t.id + "h") % 18, w = 34 + Math.min(26, t.codes.days.length);
    return `<button class="xbk${cur ? " cur" : ""}" data-j="trip" data-k="${e2(t.id)}" style="--bc:${col};--h:${h}%;--w:${w}px" aria-label="${e2(t.codes.t || "여행")} 펼치기"><span class="yr">${e2((a || "").slice(0, 4))}</span><span class="tt">${e2(mainCity(t.codes.days))}</span><span class="dt">${e2((a || "").slice(5, 7))}월</span></button>`; }).join("");
  const ov = document.createElement("div"); ov.id = "jshelf";
  ov.innerHTML = `<div class="xsh"><button class="xshx" data-j="shelfx" aria-label="닫기">×</button><h3>우리 여행 책장</h3><div class="xrow">${books}<span class="xnx">다음<br>여행</span><span class="xbend"></span></div><div class="xboard"></div><p>책을 누르면 그 여행 일기장이 펼쳐져요</p></div>`;
  ov.addEventListener("click", e => { if (e.target === ov) ov.remove(); }); J.el.appendChild(ov);
}
/* ── render ── */
function render() {
  const i = J.di, m = isM(), mp = J.mp || 0, end = i >= DD().length;
  if (end) {
    if (!J.popShown) { J.popShown = 1; setTimeout(openPop, 350); }
    J.el.querySelector(".jcity").textContent = "THE END";
    J.el.querySelector(".jday").textContent = "THE END"; J.el.querySelector(".jdt").textContent = "THE END";
    J.el.querySelector("[data-j=prev]").disabled = false; J.el.querySelector("[data-j=next]").disabled = !m || mp === 1;
    J.el.querySelector(".jbook").innerHTML = endingHTML("L") + endingHTML("R");
    [...J.el.querySelector(".jbook").children].forEach((el, k) => el.classList.toggle("on", k === mp));
    [...J.el.querySelector(".jtabs").children].forEach((t, k) => { t.textContent = ["지도", "크레딧"][k]; t.setAttribute("aria-pressed", k === mp); });
    fillPhotos(J.el.querySelector(".jbook")); return;
  }
  const d = DD()[i], dt = pdate(real(d));
  J.el.querySelector(".jcity").textContent = CNAME[d[1]] || (CITY[d[1]] ? CITY[d[1]][1] : "");
  J.el.querySelector(".jday").textContent = `${MON[dt.getMonth()]} ${dt.getDate()} · ${DOWE[dt.getDay()]} · DAY ${String(i + 1).padStart(2, "0")}`;
  J.el.querySelector(".jdt").textContent = `${MON[dt.getMonth()]} ${dt.getDate()} · ${DOWE[dt.getDay()]}`;
  J.el.querySelector("[data-j=prev]").disabled = i <= 0 && (!m || mp === 0); J.el.querySelector("[data-j=next]").disabled = false;
  const [a, b] = J.members;
  J.el.querySelector(".jbook").innerHTML = pageHTML(i, a, "L") + pageHTML(i, b, "R");
  [...J.el.querySelector(".jbook").children].forEach((el, k) => el.classList.toggle("on", k === mp));
  [...J.el.querySelector(".jtabs").children].forEach((t, k) => { t.textContent = nameOf(J.members[k]) + "의 페이지"; t.setAttribute("aria-pressed", k === mp); });
  fillPhotos(J.el.querySelector(".jbook"));
  requestAnimationFrame(snap);
}
function snap() { return; if (!J) return; for (const pg of J.el.querySelectorAll(".jbook .pg.R")) { const st = parseFloat(getComputedStyle(pg, "::before").top) || 52; for (const t of pg.querySelectorAll(".txt")) { t.style.marginTop = "0px"; const off = (t.offsetTop - st) % 32; t.style.marginTop = ((32 - off) % 32) + "px"; } } }
async function fillPhotos(root) {
  for (const im of root.querySelectorAll("img[data-path]")) {
    const p = im.dataset.path;
    if (!J.urls[p]) J.urls[p] = photoUrl(p).catch(() => "");
    im.onload = () => im.parentNode && im.parentNode.classList.add("ld"); // 다 불러오면 반짝임 멈추고 사진이 스르륵
    J.urls[p].then(u => { if (u) im.src = u; });
  }
}
let flipping = false;
const isM = () => matchMedia("(max-width:760px)").matches;
function turn(dir) {
  if (flipping) return; sfx("flip");
  if (isM() && ((dir === "next" && (J.mp || 0) === 0) || (dir === "prev" && J.mp === 1))) {
    J.mp = dir === "next" ? 1 : 0; const bk = J.el.querySelector(".jbook"); render(); bk.className = "jbook in-" + dir; J.el.scrollTo({top: 0}); setTimeout(() => bk.className = "jbook", 420); return;
  }
  const i = J.di + (dir === "prev" ? -1 : 1); if (i < 0 || i > DD().length) return;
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
  const d = DD()[J.di], e = entryOf(d, ME);
  ed = e ? JSON.parse(JSON.stringify(e)) : {title: "", text: "", memo: "", weather: "sun", tstyle: "pen", stickers: []};
  ed.stickers = ed.stickers || [];
  const ov = J.el.querySelector("#jed"), q = s => ov.querySelector(s), dt = pdate(real(d));
  q("h2").textContent = `${dt.getMonth() + 1}월 ${dt.getDate()}일 일기`;
  q("#jti").value = ed.title || ""; q("#jtx").value = ed.text || ""; q("#jme").value = ed.memo || "";
  chips(q("#jwx"), Object.keys(WX).map(k => [k, `<svg viewBox="0 0 40 40" fill="none" stroke="#45454a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${WX[k]}</svg>`, WXN[k]]), false, 0, "weather");
  chips(q("#jts"), [["pen", '<span style="font:22px Hi Melody">연필 글씨</span>', "연필 글씨"], ["tape", `<span style="display:block;background:url(${IMG("tape5")}) center/100% 100%;padding:6px 16px;font:21px Hi Melody">테이프 라벨</span>`, "테이프 라벨"]], false, 0, "tstyle");
  chips(q("#jst"), Object.keys(REAL).map(k => [k, stkImg(k, k), k]), true, 1);
  const n = photosOf(d, ME).length;
  q("#jph").textContent = n ? `이날 내가 사진 탭에 올린 사진 ${n}장이 자동으로 붙어 있어요.` : "여러 날 사진을 한 번에 골라도 찍은 날 페이지에 알아서 들어가요.";
  q(".msg").textContent = ""; ov.classList.add("on");
}
async function saveEditor() {
  const ov = J.el.querySelector("#jed"), q = s => ov.querySelector(s), d = DD()[J.di];
  const codes = {title: q("#jti").value.trim(), text: q("#jtx").value.replace(/\s+$/, ""), memo: q("#jme").value.trim(), weather: ed.weather, tstyle: ed.tstyle, stickers: ed.stickers.slice(0, 3), at: Date.now()};
  q(".msg").textContent = "붙이는 중…";
  const sealed = !entryOf(d, ME) && J.members.some(m => m !== ME && (entryOf(d, m) || photosOf(d, m).length));
  try { await save("jr:" + d[0] + ":" + ME, codes); ov.classList.remove("on"); render(); toast(sealed ? "일기를 붙였어요 · 짝꿍 편지가 열렸어요" : "일기를 붙였어요"); }
  catch (err) { q(".msg").textContent = ""; toast("저장 못 했어요. 인터넷을 확인해 주세요"); }
}
async function exifOf(file) {
  try {
    const v = new DataView(await file.slice(0, 262144).arrayBuffer());
    if (v.getUint16(0) !== 0xFFD8) return {};
    for (let o = 2; o < v.byteLength - 10;) {
      const mk = v.getUint16(o), len = v.getUint16(o + 2);
      if (mk === 0xFFE1 && v.getUint32(o + 4) === 0x45786966) {
        const t = o + 10, le = v.getUint16(t) === 0x4949, u16 = p => v.getUint16(p, le), u32 = p => v.getUint32(p, le);
        const ifd = p => { const r = {}, n = u16(p); for (let i = 0; i < n; i++) { const e = p + 2 + i * 12; r[u16(e)] = {n: u32(e + 4), at: e + 8}; } return r; };
        const str = en => { const p = en.n > 4 ? t + u32(en.at) : en.at; let x = ""; for (let i = 0; i < en.n - 1; i++) x += String.fromCharCode(v.getUint8(p + i)); return x; };
        const rat = p => u32(p) / (u32(p + 4) || 1), out = {}, i0 = ifd(t + u32(t + 4));
        if (i0[0x8769]) { const ex = ifd(t + u32(i0[0x8769].at)), en = ex[0x9003] || ex[0x9004]; if (en) out.dt = str(en); }
        if (!out.dt && i0[0x0132]) out.dt = str(i0[0x0132]);
        if (i0[0x8825]) { const g = ifd(t + u32(i0[0x8825].at)); if (g[2] && g[4]) { const dms = en => { const p = t + u32(en.at); return rat(p) + rat(p + 8) / 60 + rat(p + 16) / 3600; };
          let la = dms(g[2]), lo = dms(g[4]); if (g[1] && v.getUint8(g[1].at) === 83) la = -la; if (g[3] && v.getUint8(g[3].at) === 87) lo = -lo; if (la || lo) out.ll = [la, lo]; } }
        return out;
      }
      if ((mk & 0xFF00) !== 0xFF00) break; o += 2 + len;
    }
  } catch (e) {}
  return {};
}
const distKm = (a, b) => { const r = Math.PI / 180, x = (b[1] - a[1]) * r * Math.cos((a[0] + b[0]) / 2 * r), y = (b[0] - a[0]) * r; return Math.hypot(x, y) * 6371; };
async function sortPhoto(f) { // → {day, item}
  const ex = await exifOf(f);
  let date = ex.dt && /^\d{4}:\d\d:\d\d/.test(ex.dt) ? ex.dt.slice(0, 10).replace(/:/g, "-") : "";
  if (!date && f.lastModified) date = new Intl.DateTimeFormat("en-CA", {timeZone: "America/New_York"}).format(new Date(f.lastModified));
  const d = DD().find(x => real(x) === date); if (!d) return null;
  let item = null;
  if (ex.ll) { let best = 0.8; placesOf(d).forEach(({it, k}) => { const km = distKm(ex.ll, [it[2], it[3]]); if (km < best) { best = km; item = k; } }); }
  return {day: d[0], item};
}
async function upload(files) {
  const cur = DD()[J.di], ov = J.el.querySelector("#jed"); let k = 0, moved = 0, nodate = 0;
  for (const f of files) {
    k++; ov.querySelector(".msg").textContent = `사진 정리하는 중 ${k}/${files.length}`;
    try {
      const where = await sortPhoto(f), day = where ? where.day : cur[0];
      if (!where) nodate++; else if (day !== cur[0]) moved++;
      const blob = await shrink(f), path = `${day}/${crypto.randomUUID()}.jpg`;
      const up = await SB.storage.from("photos").upload(path, blob, {contentType: "image/jpeg"}); if (up.error) throw up.error;
      const {data, error} = await SB.from("memories").insert({day, item: where ? where.item : null, path, by: ME}).select().single(); if (error) throw error;
      MEM.push(data);
    } catch (err) { toast("올리지 못한 사진이 있어요"); }
  }
  ov.querySelector(".msg").textContent = ""; const n = photosOf(cur, ME).length;
  ov.querySelector("#jph").textContent = `이날 내 사진 ${n}장이 붙어 있어요.`; render();
  if (moved || nodate) toast([moved ? `${moved}장은 찍은 날 페이지로 갔어요` : "", nodate ? `날짜 없는 ${nodate}장은 이 페이지에 붙였어요` : ""].filter(Boolean).join(" · "));
}

/* ── 3D 지구본 ── */
let GB = null;
function globeCities() { /* 지구본은 지금 펼친 여행의 도시만 (다른 여행은 책장에서) */
  const cs = [...new Set(DD().map(d => d[1]))].filter(c => CLL[c] && c !== "sel");
  return cs.map(c => { const idx = DD().map((d, i) => d[1] === c ? i : -1).filter(i => i >= 0), on = idx.some(i => J.members.some(m => entryOf(DD()[i], m)));
    return {key: c, lat: CLL[c][0], lng: CLL[c][1], mlat: (MOFF[c] || CLL[c])[0], mlng: (MOFF[c] || CLL[c])[1], img: MAG[c] ? IMG(MAG[c][0]) : "", on, color: CC[c], h: .14}; });
}
function globeRoute() {
  const seq = []; DD().forEach(d => { if (CLL[d[1]] && seq[seq.length - 1] !== d[1]) seq.push(d[1]); });
  if (seq[0] !== "sel") seq.unshift("sel"); if (seq[seq.length - 1] !== "sel") seq.push("sel");
  return seq.map(c => CLL[c]);
}
function globePop(c) {
  if (!DD().some(d => d[1] === c)) { const t = trips().find(t => t.codes.days.some(d => d[1] === c)); if (t) { ARCH = t.id === tripKey() ? null : {k: t.id, days: t.codes.days, r: t.codes.r || {}, t: t.codes.t}; render(); } } /* 다른 여행의 도시를 누르면 그 여행으로 */
  const idx = DD().map((d, i) => d[1] === c ? i : -1).filter(i => i >= 0);
  const rows = idx.map(i => { const d = DD()[i], dt = pdate(real(d)), es = J.members.map(m => entryOf(d, m)).filter(Boolean), t = (es.find(e => e.title) || {}).title || "";
    const ph = J.members.map(m => photosOf(d, m)[0]).find(Boolean), pl = placesOf(d).map(({it}) => it[1]).filter(Boolean)[0];
    const th = ph ? `<span class="th" style="--r:${((rnd(d[0], "th") - .5) * 10).toFixed(0)}deg"><img data-path="${e2(ph.path)}" alt=""></span>` : "";
    return `<button class="grow${es.length || ph ? "" : " no"}" data-j="goday" data-i="${i}"><b>${MON[dt.getMonth()]} ${dt.getDate()}</b>${th}<span>${es.length ? e2(t || "일기 있음") : ph ? "사진만 붙어 있어" : pl ? e2(pl) + " 예정" : "아직 비어 있어"}</span>${es.length ? "<i>♡</i>" : ""}</button>`; }).join("");
  const img = BURST[c] || COVER[c], p = J.el.querySelector("#jg .gpop");
  const g3 = !!(MAPS[c] && GB && GB.burst);
  p.innerHTML = `${!g3 && img ? `<div class="gbur" style="background-image:url(${IMG(img)});clip-path:${tornCP("gb" + c)}"></div>` : ""}<div class="gph" style="color:${CC[c]}"><span>${e2(CLAB[c] || c)}</span><button class="gback" data-j="doll">${DOLLURL ? "인형 바꾸기" : "우리 인형 붙이기"}</button><button class="gback" data-j="gback">← 지구본</button></div>${g3 ? `<div class="gsum">일기 ${idx.filter(i => J.members.some(m => entryOf(DD()[i], m))).length}일 · 사진 ${(MEM || []).filter(m => idx.some(i => DD()[i][0] === m.day)).length}장<small>사진을 누르면 크게 볼 수 있어요</small></div>` : `<div class="gl2">${rows}</div>`}${OSMC.has(c) ? `<p class="osm">건물 지도 © OpenStreetMap contributors</p>` : ""}`; fillPhotos(p); p.classList.remove("on"); void p.offsetWidth; const showP = () => { p.classList.add("on"); J.el.querySelector("#jg").classList.add("pop"); }; if (g3) { const t0 = Date.now(), w = () => { if (!J || !GB) return; if (GB.bursting || Date.now() - t0 > 6000) setTimeout(showP, 900); else setTimeout(w, 120); }; w(); } else showP(); // 도시로 다 날아간 뒤에 목록 띄우기
  if (g3) (async () => { let pols = []; try { pols = (await Promise.all(cityPhotos(c).map(async q => ({...q, url: await (J.urls[q.path] || (J.urls[q.path] = photoUrl(q.path).catch(() => "")))})))).filter(q => q.url); } catch (e) {}
    const onPhoto = q => { const lb = J.el.querySelector("#jlb"); lb.querySelector("img").src = q.url; lb.dataset.t = Date.now(); { const bt = lb.querySelector(".lbgo"), i = DD().findIndex(d => d[0] === q.day), dt = i >= 0 ? pdate(real(DD()[i])) : null; bt.hidden = i < 0; if (dt) { bt.dataset.i = i; bt.textContent = `${dt.getMonth() + 1}월 ${dt.getDate()}일 일기 보기 →`; } } lb.classList.add("on"); sfx("tap"); };
    GB && GB.burst(CLL[c][0], CLL[c][1], {city: c, map: IMG(MAPS[c]), img: IMG, seed: hash(c) % 9999 + 7, cityModel: CITYGLB[c] ? BASE + "models/" + CITYGLB[c] : "", models: (MODELS[c] || []).map(m => ({...m, url: BASE + "models/" + m.file})), doll: DOLLURL || "", vex: {nyc: 1.0, dc: 1.0, tor: 1.0}[c] || 2, deck: 0, fill: c === "nyc" ? NYFILL : null, water: c === "nyc", props: (PROPS[c] || []).map(p => ({...p, src: IMG(p.img)})), labels: LABELS[c] || null, mprops: (SPOTS[c] ? cityProps(c) : MPROPS[c] || []).map(p => ({...p, src: IMG(p.img)})), pols, onPhoto}); })();
}
/* ── 우리 둘 종이 인형 (사진은 우리 저장소에만, 깃허브엔 안 올림) ── */
let WARMED = false;
async function warm() { /* 인터넷 될 때 미리 받아 두기: 3D 도시·지도·입간판·우리 사진 → 현지에서 인터넷 없어도 열림 */
  if (WARMED || !navigator.onLine || !navigator.serviceWorker || !navigator.serviceWorker.controller) return; WARMED = true;
  const cs = [...new Set(DD().map(d => d[1]))], urls = [BASE + "img/desk.jpg", BASE + "img/globe_tex.jpg", IMG("cover_nyc"), IMG("mg_liberty")];
  cs.forEach(c => { if (CITYGLB[c]) urls.push(BASE + "models/" + CITYGLB[c]); if (MAPS[c]) urls.push(IMG(MAPS[c])); (SPOTS[c] || []).forEach(p => urls.push(IMG(p.img))); });
  for (const u of [...new Set(urls)]) { try { await fetch(u); } catch (e) {} await new Promise(r => setTimeout(r, 80)); }
  const paths = [...new Set((MEM || []).map(m => m.path).filter(Boolean))];
  for (const p of paths) { try { const u = await (J.urls[p] || (J.urls[p] = photoUrl(p).catch(() => ""))); if (u && !u.startsWith("__ph/")) await fetch(u, {mode: "cors"}); } catch (e) {} }
  if (DOLLURL && !DOLLURL.startsWith("__ph/")) { try { await fetch(DOLLURL, {mode: "cors"}); } catch (e) {} }
}
let DOLLURL = "";
async function loadDoll() { const d = BKO["doll"]; DOLLURL = ""; if (d && d.codes && d.codes.path) { try { DOLLURL = await photoUrl(d.codes.path); } catch (e) {} } }
async function cutWhite(file) { // 흰 배경을 가장자리부터 지워서 투명하게
  const img = await createImageBitmap(file), s = Math.min(1, 1000 / Math.max(img.width, img.height)), w = Math.round(img.width * s), h = Math.round(img.height * s);
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.drawImage(img, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h), p = d.data, seen = new Uint8Array(w * h), st = [];
  const bg = i => p[i * 4] > 232 && p[i * 4 + 1] > 232 && p[i * 4 + 2] > 228;
  for (let i = 0; i < w; i++) st.push(i, (h - 1) * w + i); for (let j = 0; j < h; j++) st.push(j * w, j * w + w - 1);
  while (st.length) { const i = st.pop(); if (seen[i] || !bg(i)) continue; seen[i] = 1; p[i * 4 + 3] = 0; const xx = i % w, yy = (i / w) | 0; if (xx > 0) st.push(i - 1); if (xx < w - 1) st.push(i + 1); if (yy > 0) st.push(i - w); if (yy < h - 1) st.push(i + w); }
  x.putImageData(d, 0, 0); return await new Promise(r => c.toBlob(r, "image/png"));
}
async function pickDoll() {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*";
  inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f) return; toast("인형 오리는 중…");
    try { const blob = await cutWhite(f), path = `doll/${crypto.randomUUID()}.png`;
      const up = await SB.storage.from("photos").upload(path, blob, {contentType: "image/png"}); if (up.error) throw up.error;
      await save("doll", {path, by: ME, at: Date.now()}); await loadDoll(); toast("도시를 누르면 둘이 서 있어요"); } catch (e) { toast("인형을 붙이지 못했어요"); } };
  inp.click();
}
async function openGlobe() {
  loadDoll();
  const ov = J.el.querySelector("#jg"); ov.classList.add("on"); ov.classList.remove("pop"); ov.querySelector(".gpop").classList.remove("on");
  const a = pdate(real(DD()[0])), b = pdate(real(DD()[DD().length - 1]));
  ov.querySelector(".gd").textContent = `${MON[a.getMonth()]} ${a.getDate()} — ${MON[b.getMonth()]} ${b.getDate()}`;
  if (GB) { GB.dispose(); GB = null; }
  try {
    const cv = ov.querySelector(".gcv"); cv.innerHTML = `<p class="gload">지구본 펼치는 중…</p>`; const gl = cv.querySelector(".gload"); let stage = "파일 받는 중";
    const slow = setTimeout(() => { if (gl.isConnected) gl.textContent = `아직 ${stage}… 인터넷이 느리면 조금 걸려요`; }, 12000);
    const {mountGlobe} = await import("./globe.js?v=27");
    GB = await mountGlobe(cv, {onStage: s => { stage = s; if (gl.isConnected) gl.textContent = s + "…"; },texture: IMG("globe_tex").replace(".webp", ".jpg"), cities: globeCities(), route: globeRoute(), focus: (() => { const g = globeCities(); return g.length ? [g.reduce((t, c) => t + c.lat, 0) / g.length, g.reduce((t, c) => t + c.lng, 0) / g.length] : [40, -78]; })(), zoom: isM() ? .9 : .7,
      burstUrl: BASE + "burst.js?v=27", preload: Object.keys(CITYGLB).filter(k => globeCities().some(c => c.key === k)).map(k => ({key: k, src: BASE + "models/" + CITYGLB[k]})), onPick: c => globePop(c)});
    clearTimeout(slow); gl.remove();
    { const g = globeCities(); if (g.length === 1) setTimeout(() => { if (GB && ov.classList.contains("on")) globePop(g[0].key); }, 700); } /* 도시가 하나뿐인 여행은 바로 그 도시로 내려가기 */
  } catch (e) { ov.querySelector(".gcv").innerHTML = `<p class="gerr">지구본을 불러오지 못했어요<br><small>${e2(String(e && e.message || e)).slice(0, 160)}</small></p>`; }
  try { localStorage.setItem("jr-globe", tY()); } catch (e) {}
}
let BU = null;
async function cityBurst(box, c) {
  if (BU) { BU.dispose(); BU = null; }
  try { const {mountBurst} = await import("./burst.js?v=1");
    const b = await mountBurst(box, {city: c, map: IMG(MAPS[c]), img: IMG, seed: hash(c) % 9999 + 7, models: (MODELS[c] || []).map(m => ({...m, url: BASE + "models/" + m.file}))});
    if (box.isConnected) BU = b; else b.dispose();
  } catch (e) { box.classList.add("err"); }
}
let M3D = null;
async function city3D(box, [lat, lng, hd]) { // 진짜 3D 건물이 솟아오르기 (앱의 Google 3D 지도)
  try {
    const M3 = await google.maps.importLibrary("maps3d");
    if (M3D) { M3D.remove(); M3D = null; }
    const m = new M3.Map3DElement({center: {lat, lng, altitude: 0}, range: 5200, tilt: 0, heading: hd, mode: "SATELLITE", defaultUIHidden: true});
    box.appendChild(m); M3D = m;
    const cam = {center: {lat, lng, altitude: 0}, range: 1500, tilt: 67, heading: hd + 25};
    setTimeout(() => { if (M3D !== m) return; m.flyCameraTo({endCamera: cam, durationMillis: 3600});
      m.addEventListener("gmp-animationend", () => { if (M3D === m) m.flyCameraAround?.({camera: cam, durationMillis: 40000, repeatCount: 1}); }, {once: true}); }, 500);
  } catch (e) { box.classList.add("err"); }
}
function closeGlobe() { if (M3D) { M3D.remove(); M3D = null; } if (BU) { BU.dispose(); BU = null; } const ov = J.el.querySelector("#jg"); ov.classList.remove("on"); setTimeout(() => { if (GB && !ov.classList.contains("on")) { GB.dispose(); GB = null; } }, 400); }

/* ── 폰 기울이면 표지가 같이 기울기 ── */
let G = null;
function onTilt(e) {
  if (!J || e.beta == null) return;
  if (!G.b) G.b = [e.beta, e.gamma];
  const cl = (v, m) => Math.max(-m, Math.min(m, v)), ry = cl((e.gamma - G.b[1]) * .7, 16), rx = 6 - cl((e.beta - G.b[0]) * .5, 12);
  if (G.raf) return;
  G.raf = requestAnimationFrame(() => { G.raf = 0; for (const ci of J.el.querySelectorAll(".cov.big .ci")) { ci.style.setProperty("--ry", ry.toFixed(1) + "deg"); ci.style.setProperty("--rx", rx.toFixed(1) + "deg"); ci.style.setProperty("--gx", (50 + ry * 3).toFixed(0) + "%"); ci.style.setProperty("--gy", (30 - (rx - 6) * 3).toFixed(0) + "%"); } });
}
function startTilt() {
  if (G) return; G = {b: null, raf: 0};
  addEventListener("deviceorientation", onTilt); J && J.el.classList.add("gy");
}
function stopTilt() { if (!G) return; removeEventListener("deviceorientation", onTilt); G = null; }
async function askTilt() {
  const D = window.DeviceOrientationEvent;
  if (!D) return;
  if (typeof D.requestPermission === "function") { try { if (await D.requestPermission() !== "denied") startTilt(); } catch (e) {} }
  else startTilt();
}

/* ── open / close ── */
function shell() {
  const el = document.createElement("div"); el.id = "jr";
  el.innerHTML = `${FILTERS}
  <header class="jt"><button class="jx" data-j="close" aria-label="닫기">×</button><span class="jcity"></span><button class="jdn l" data-j="prev" aria-label="이전">‹</button><span class="jdt" data-j="toc"></span><button class="jdn r" data-j="next" aria-label="다음">›</button><span class="jsp"></span><button class="jgb" data-j="pp" aria-label="여행 지구본">지구본</button><button class="jb go" data-j="write">일기 쓰기</button><button class="jpen" data-j="write" aria-label="일기 쓰기"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#3a3530" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/></svg></button></header>
  <nav class="jnav"><button class="jarw" data-j="prev" aria-label="이전 날">‹</button><div class="jday" data-j="toc" title="날짜 목록"></div><button class="jarw" data-j="next" aria-label="다음 날">›</button></nav>
  <div class="jtabs"><button data-j="mp" data-i="0"></button><button data-j="mp" data-i="1"></button></div>
  <div class="jw"><img class="prop pp" src="${IMG("compass")}" alt=""><main class="jbook"></main></div>
  <div class="ov" id="jed" role="dialog" aria-modal="true"><div class="sheet">
    <h2></h2>
    <label class="fl" for="jti">한 줄 제목</label><input class="in big" id="jti" maxlength="40" placeholder="오늘은 어떤 날이었어?">
    <span class="fl">제목 스타일</span><div class="row" id="jts"></div>
    <span class="fl">날씨</span><div class="row" id="jwx"></div>
    <span class="fl">사진</span><p class="hint" id="jph"></p>
    <label class="jb" style="display:inline-block;margin-top:8px">＋ 사진 올리기 (날짜 자동)<input type="file" accept="image/*" multiple id="jup" style="position:absolute;width:1px;height:1px;opacity:0"></label>
    <label class="fl" for="jtx">오늘 있었던 일</label><textarea class="in" id="jtx" maxlength="3000" placeholder="생각나는 대로 적어줘"></textarea>
    <label class="fl" for="jme">찢은 메모지 (먹은 것, 들은 노래, 하고 싶은 말…)</label><textarea class="in" id="jme" maxlength="300" style="min-height:96px"></textarea>
    <span class="fl">스티커 (하나만)</span><div class="row" id="jst"></div>
    <div class="acts"><span class="msg"></span><button class="jb" data-j="edclose">닫기</button><button class="jb go" data-j="edsave">붙이기</button></div>
  </div></div>
  <div class="ov" id="jno" role="dialog" aria-modal="true"><div class="sheet" style="width:min(380px,100%);background:url(${IMG("postit0")}) center/100% 100%">
    <h2>포스트잇 답장</h2><textarea class="in" id="jnt" maxlength="140" style="min-height:120px;background-image:none"></textarea>
    <div class="acts"><button class="jb" data-j="noclose">닫기</button><button class="jb go" data-j="nosave">붙이기</button></div></div></div>
  <div class="jg" id="jg" role="dialog" aria-modal="true" aria-label="여행 지구본"><div class="gtop"><button class="gx" data-j="gclose" aria-label="닫기">×</button><b>OUR TRIP</b><span class="gd"></span></div><div class="gcv"></div><p class="ghint">손가락으로 돌려보세요 · 자석을 누르면 그 도시 일기로</p><div class="gpop"></div><button class="jb go gopen" data-j="gclose">오늘 페이지 펼치기</button></div>
  <div class="ov" id="jpo" role="dialog" aria-modal="true"><div class="sheet ppt"></div></div>
  <div class="ov lb" id="jlb" data-j="lbclose"><img alt=""><button class="lbgo" data-j="goday" hidden></button></div>`;
  el.addEventListener("click", async ev => {
    if (ev.target.closest(".cov.big")) { if (G) G.b = null; else askTilt(); return; }
    const b = ev.target.closest("[data-j],[data-zoom]"); if (!b) return;
    if (b.dataset.zoom) { el.querySelector("#jlb .lbgo").hidden = true; const u = await (J.urls[b.dataset.zoom] || photoUrl(b.dataset.zoom)); el.querySelector("#jlb img").src = u; el.querySelector("#jlb").classList.add("on"); return; }
    const a = b.dataset.j;
    if (a === "close") return close();
    if (a === "prev" || a === "next") return turn(a);
    if (a === "mp") { const k = +b.dataset.i; if (k !== (J.mp || 0)) turn(k > (J.mp || 0) ? "next" : "prev"); return; }
    if (a === "write") { if (b.closest(".jt")) { const t = DD().findIndex(d => real(d) === tY()); if (t >= 0 && t !== J.di) { J.di = t; render(); } } return openEditor(); }
    if (a === "pp") { el.querySelector("#jtoc")?.remove(); sfx("tap"); return openGlobe(); }
    if (a === "toc") return openToc(true);
    if (a === "shelf") { el.querySelector("#jtoc:not(.full)")?.remove(); sfx("tap"); return openShelf(); }
    if (a === "shelfx") return el.querySelector("#jshelf")?.remove();
    if (a === "trip") { el.querySelector("#jtoc")?.remove(); const sh = el.querySelector("#jshelf"); b.classList.add("pull"); sfx("open");
      setTimeout(() => { sh?.remove(); useTrip(b.dataset.k); openToc(true); bookCover(b.style.getPropertyValue("--bc")); }, sh ? 520 : 0); return; }
    if (a === "tocclose") return el.querySelector("#jtoc")?.remove();
    if (a === "popbook") { el.querySelector("#jtoc")?.remove(); sfx("open"); return openPop(); }
    if (a === "gclose") return closeGlobe();
    if (a === "doll") return pickDoll();
    if (a === "gback") { GB && GB.unburst(); el.querySelector("#jg .gpop").classList.remove("on"); el.querySelector("#jg").classList.remove("pop"); return; }
    if (a === "goday") { if (el.querySelector("#jtoc.full")) sfx("flip"); el.querySelector("#jlb").classList.remove("on"); el.querySelector("#jtoc")?.remove(); el.querySelector("#jpo").classList.remove("on"); closeGlobe(); J.di = +b.dataset.i; J.mp = 0; render(); J.el.scrollTo({top: 0}); return; }
    if (a === "ppclose") return el.querySelector("#jpo").classList.remove("on");
    if (a === "edclose") return el.querySelector("#jed").classList.remove("on");
    if (a === "edsave") return saveEditor();
    if (a === "note") { J.noteTo = b.dataset.who; el.querySelector("#jnt").value = ""; return el.querySelector("#jno").classList.add("on"); }
    if (a === "noclose") return el.querySelector("#jno").classList.remove("on");
    if (a === "nosave") { const t = el.querySelector("#jnt").value.trim(); if (!t) return; const d = DD()[J.di];
      try { await save(`jn:${d[0]}:${J.noteTo}:${ME}:${Date.now()}`, {text: t, at: Date.now()}); el.querySelector("#jno").classList.remove("on"); render(); } catch (e) { toast("붙이지 못했어요"); } return; }
    if (a === "delnote") { try { await drop(b.dataset.id); render(); } catch (e) { toast("떼지 못했어요"); } return; }
    if (a === "lbclose" && !ev.target.closest("img") && Date.now() - (+el.querySelector("#jlb").dataset.t || 0) > 450) el.querySelector("#jlb").classList.remove("on");
  });
  el.querySelector("#jup").onchange = e => { const f = [...e.target.files]; e.target.value = ""; if (f.length) upload(f); };
  el.addEventListener("pointermove", e => { const ci = e.target.closest(".cov.big .ci"); if (!ci) return; const r = ci.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    ci.style.setProperty("--ry", ((x - .5) * 16).toFixed(1) + "deg"); ci.style.setProperty("--rx", (6 - (y - .5) * 14).toFixed(1) + "deg"); ci.style.setProperty("--gx", (x * 100).toFixed(0) + "%"); ci.style.setProperty("--gy", (y * 100).toFixed(0) + "%"); });
  el.addEventListener("pointerout", e => { const ci = e.target.closest && e.target.closest(".cov.big .ci"); if (ci && !ci.contains(e.relatedTarget)) ["--rx", "--ry", "--gx", "--gy"].forEach(p => ci.style.removeProperty(p)); });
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
let BGOBS = null;
function syncBg() { /* 아이폰 홈화면 앱은 화면 맨 아래 띠에 바깥 바탕색만 칠함 → 지금 보이는 화면 색으로 맞추기 */
  if (!J) return; const el = J.el, vis = q => { const x = el.querySelector(q); return x && getComputedStyle(x).display !== "none"; };
  const c = el.querySelector(".jcov") ? "#b4834e" : vis(".jg.on") || vis("#jg.on") ? "#15110d" : el.querySelector("#jshelf") ? "#6f645a" : el.querySelector("#jtoc.full") ? "#efe6d4" : "#e7e1d4";
  if (document.documentElement.style.background !== c) document.documentElement.style.background = document.body.style.background = c;
}
export async function open() {
  css();
  { const tm = document.querySelector('meta[name="theme-color"]'); if (tm && !tm.dataset.prev) tm.dataset.prev = tm.getAttribute("content") || ""; tm && tm.setAttribute("content", "#e9e3d6"); { const de = document.documentElement; de.dataset.bg = de.dataset.prebg != null ? de.dataset.prebg : de.style.background; de.dataset.bbg = de.dataset.prebg != null ? de.dataset.prebg : document.body.style.background; delete de.dataset.prebg; } document.documentElement.style.background = document.body.style.background = "#ebe5d8"; } /* 사파리 아래 막대까지 종이색으로 */
  try { await sb(); } catch (e) {}
  if (!SB || !ME) { openSheet("login"); return; }
  try { await loadAll(); } catch (e) {}
  let members = [];
  try { const {data} = await SB.from("members").select("email"); members = (data || []).map(r => r.email).filter(Boolean).sort(); } catch (e) {}
  if (!members.includes(ME)) members.push(ME);
  ARCH = null; snapTrip();
  members = members.slice(0, 2);
  const t = DD().findIndex(d => real(d) === tY());
  let di = t >= 0 ? t : 0;
  if (t < 0 && real(DD()[DD().length - 1]) < tY()) di = DD().length - 1;
  if (J && J.el.isConnected) J.el.remove();
  J = {el: shell(), di, members, urls: {}, mp: Math.max(0, members.indexOf(ME))};
  document.body.append(J.el); render(); if (matchMedia("(pointer:coarse)").matches && window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== "function") startTilt(); if (G) J.el.classList.add("gy"); J.el.classList.add("op"); setTimeout(() => J && J.el.classList.remove("op"), 800);
  openToc(true); /* 열면 항상 목차 페이지부터: 기록할 날을 고르게 */
  requestAnimationFrame(() => J.el.classList.add("on"));
  bookCover(undefined, COVERED); COVERED = true; if (!BGOBS) { BGOBS = new MutationObserver(() => syncBg()); BGOBS.observe(J.el, {childList: true, subtree: true, attributes: true, attributeFilter: ["class"]}); } syncBg(); setTimeout(() => warm(), 8000); /* 책 표지가 펼쳐지며 열림 */
  document.addEventListener("keydown", onKey);
}
export function close() {
  if (!J) return; if (BGOBS) { BGOBS.disconnect(); BGOBS = null; } stopTilt(); { const tm = document.querySelector('meta[name="theme-color"]'); if (tm && tm.dataset.prev != null) { tm.setAttribute("content", tm.dataset.prev); delete tm.dataset.prev; } document.documentElement.style.background = document.documentElement.dataset.bg || ""; document.body.style.background = document.documentElement.dataset.bbg || ""; } if (GB) { GB.dispose(); GB = null; } const el = J.el; el.classList.remove("on");
  document.removeEventListener("keydown", onKey);
  setTimeout(() => el.remove(), 250); J = null;
  if (typeof window.journalClosed === "function") window.journalClosed();
}
