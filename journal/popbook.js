/* 팝업북 엔딩: 여행 일기 데이터(DAYS·MEM·BKO)로 pop/book.html을 채워서 전체 화면으로 띄움 */
const POP = new URL("./pop/", import.meta.url).href;
const LIB = { // 장면 세트 (pop/ 폴더의 종이 레이어)
  arrive: {back: "nyc_back", mid: "arrive_mid", front: "arrive_front", snow: 1}, // 장면 그림에 택시가 이미 있음
  park: {back: "nyc_back", mid: "park_mid", front: "park_front", fx: "lamp", snow: 1},
  bridge: {back: "nyc_back", mid: "bridge_mid", front: "bridge_front", fx: "wave"},
  times: {back: "times_back", mid: "times_mid", front: "times_front", fx: "fire", night: 1},
  nyc: {back: "nyc_back", mid: "street_mid", front: "arrive_front", snow: 1},
  cafe: {mid: "cafe_mid", front: "cafe_front", fx: "steam"},
  hotel: {mid: "hotel_mid", front: "hotel_front", fx: "light"},
  rest: {mid: "rest_mid", front: "cafe_front", fx: "steam"},
  airport: {mid: "airport_mid", front: "airport_front", fx: "plane"},
  dc: {back: "dc_back", mid: "dc_mid", front: "dc_front", snow: 1},
  tor: {back: "tor_back", mid: "tor_mid", front: "tor_front", snow: 1},
  paris: {back: "paris_back", mid: "street_mid", front: "paris_front"},
  beach: {mid: "beach_mid", front: "beach_front"},
  street: {mid: "street_mid", front: "street_front"},
  view: {mid: "view_mid", front: "street_front", fx: "light"}, // 전망대 야경
  museum: {mid: "museum_mid", front: "park_front", snow: 1},
  show: {mid: "show_mid", front: "street_front", fx: "light", night: 1}, // 공연·재즈바
  shop: {mid: "soho_mid", front: "street_front", snow: 1}, // 소호·5번가 쇼핑
  niagara: {mid: "niagara_mid", front: "tor_front", fx: "wave"},
  hockey: {mid: "hockey_mid", front: "tor_front", fx: "light"}
};
const RULES = [
  [/타임스\s*스?퀘어|times\s*sq/i, "times"], [/탑\s*오브\s*더\s*락|top of the rock|서밋|summit|전망대|엠파이어/i, "view"],
  [/미술관|박물관|museum|moma|모마|메트로폴리탄|구겐하임/i, "museum"], [/라이브|뮤지컬|재즈|공연|극장/i, "show"],
  [/소호|soho|쇼윈도|메이시스|블루밍데일|슈프림|스투시|나이키|쇼핑/i, "shop"], [/센트럴\s*파크|central\s*park|공원|park/i, "park"],
  [/브루클린|brooklyn|덤보|dumbo|다리|bridge/i, "bridge"], [/카페|cafe|café|coffee|커피|베이커리|bakery/i, "cafe"],
  [/호텔|숙소|hotel|airbnb|에어비앤비|체크인/i, "hotel"], [/식당|레스토랑|restaurant|다이너|diner|피자|버거|스테이크|마켓|market/i, "rest"],
  [/공항|airport|JFK|EWR|LGA|뉴어크|인천|→/i, "airport"], [/해변|beach|바다/i, "beach"]
];
const CITYSET = {nyc: "nyc", dc: "dc", tor: "tor", par: "paris", paris: "paris"};
const CTITLE = {nyc: "NEW YORK", dc: "WASHINGTON", tor: "TORONTO", par: "PARIS"};
const COLS = ["#c9813f", "#5f8a57", "#3d6c9a", "#b8483d", "#a0714f", "#8a6d8f", "#4b5f8f", "#4f7a4a", "#5d7f99"];

function sceneFor(d, i, n) {
  const names = (d[3] || []).map(it => String(it[1] || "")).join(" ");
  const c = d[1];
  if (i === n - 1 && /공항|airport|→|귀국|집/i.test(names)) return "airport";
  if (i === 0 && (c === "nyc")) return /타임스|times/i.test(names) && !/공항|airport|→/.test(names) ? "times" : "arrive";
  if (/12-31$/.test(d[0]) && c === "nyc") return "times";
  if (CITYSET[c] === "tor") return /나이아가라|niagara/i.test(names) ? "niagara" : /NHL|하키|메이플리프스|hockey/i.test(names) ? "hockey" : "tor";
  if (CITYSET[c] === "dc") return "dc";
  for (const [re, k] of RULES) if (re.test(names)) return k === "airport" && i > 0 && i < n - 1 ? (CITYSET[c] || "street") : k;
  return CITYSET[c] || "street";
}
const first = t => String(t || "").split("\n").map(x => x.trim()).filter(Boolean).slice(0, 2).join(" ");

export async function openPopbook(env) {
  const {DAYS, MEM, BKO, ME, members, nameOf, photoUrl, save, toast, real} = env;
  const n = DAYS.length, other = (members || []).find(m => m !== ME);
  const abs = u => { try { return new URL(u, location.href).href; } catch (e) { return u; } };
  const stops = [];
  for (let i = 0; i < n; i++) {
    const d = DAYS[i], key = sceneFor(d, i, n), L = LIB[key] || LIB.street, dt = real(d).split("-");
    const mine = BKO["jr:" + d[0] + ":" + ME], theirs = other ? BKO["jr:" + d[0] + ":" + other] : null;
    const e = (mine && mine.codes) || (theirs && theirs.codes) || {};
    const pl = (d[3] || []).map(it => it[1]).filter(x => x && !/→/.test(x));
    const photos = await Promise.all((MEM || []).filter(m => m.day === d[0]).slice(0, 6).map(m => Promise.resolve(photoUrl(m.path)).then(abs).catch(() => "")));
    const ph = photos.filter(Boolean);
    stops.push({d: `${+dt[1]}.${String(+dt[2]).padStart(2, "0")}`, place: e.title || pl[0] || (CTITLE[d[1]] || ""), col: COLS[i % COLS.length],
      txt: first(e.text) || pl.slice(0, 3).join(" · "), photos: ph, phUrl: ph[0] || "",
      back: L.back && POP + L.back + ".webp", mid: POP + L.mid + ".webp", front: POP + L.front + ".webp", fx: L.fx, snow: L.snow, night: L.night || (/12-31$/.test(d[0]) ? 1 : 0)});
  }
  const a = real(DAYS[0]).split("-"), b = real(DAYS[n - 1]).split("-"), cities = [...new Set(DAYS.map(d => d[1]))].filter(c => c !== "sel");
  const nE = Object.keys(BKO).filter(k => k.startsWith("jr:")).length, main = cities.sort((x, y) => DAYS.filter(d => d[1] === y).length - DAYS.filter(d => d[1] === x).length)[0];
  const lt = other && BKO["jl:end:" + other], my = BKO["jl:end:" + ME];
  const PB = {title: "OUR " + (CTITLE[main] || "TRIP"), dates: `${+a[1]}.${+a[2]} — ${+b[1]}.${+b[2]}`, names: [ME, other].filter(Boolean).map(nameOf).join(" & "),
    stat1: `${n}일 · ${cities.length}개 도시`, stat2: `사진 ${(MEM || []).length}장 · 일기 ${nE}편`, stops,
    letter: lt && lt.codes && lt.codes.text ? {from: nameOf(other), to: nameOf(ME), text: lt.codes.text} : null, canWrite: !(my && my.codes && my.codes.text)};
  let html = await (await fetch(POP + "book.html?v=1")).text();
  html = html.replace("<head>", `<head><base href="${POP}"><script>window.PB=${JSON.stringify(PB).replace(/</g, "\\u003c")}<\/script>`);
  const ov = document.createElement("div");
  ov.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:#e9e2d3";
  const fr = document.createElement("iframe");
  fr.style.cssText = "border:0;width:100%;height:100%;display:block";
  fr.setAttribute("allow", "autoplay");
  fr.srcdoc = html; ov.appendChild(fr); document.body.appendChild(ov);
  const onMsg = async ev => {
    if (ev.source !== fr.contentWindow || !ev.data || !ev.data.pb) return;
    if (ev.data.pb === "close") { removeEventListener("message", onMsg); ov.remove(); env.onClose && env.onClose(); }
    if (ev.data.pb === "letter") { try { await save("jl:end:" + ME, {text: String(ev.data.text).slice(0, 2000), at: Date.now()}); toast && toast("편지를 붙였어요 · 짝꿍이 엔딩에서 열어볼 수 있어요"); } catch (e) { toast && toast("편지를 못 붙였어요"); } }
  };
  addEventListener("message", onMsg);
}
