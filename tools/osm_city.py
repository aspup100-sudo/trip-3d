import json, math, sys, numpy as np, trimesh, mapbox_earcut as ec
from shapely.geometry import shape, Point, Polygon, MultiPolygon
from shapely.ops import unary_union
src, out, lat0, lon0, Rm = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
tol = float(sys.argv[6]) if len(sys.argv) > 6 else 1.5
EXTRA = sys.argv[8] if len(sys.argv) > 8 else None
minA = float(sys.argv[7]) if len(sys.argv) > 7 else 40
kx = math.cos(math.radians(lat0)) * 111320; ky = 110540
circ = Point(0, 0).buffer(Rm, 128)
def num(v):
    try: return float(str(v).replace('m','').replace(',','.').split(';')[0].strip())
    except: return None
V, F, C, UV = [], [], [], []
SOLID = (0.5, 0.06)
def add(verts, faces, col, uv=None):
    o = sum(len(v) for v in V); V.append(np.asarray(verts, float)); F.append(np.asarray(faces) + o); C.append(np.tile(col, (len(verts), 1)))
    UV.append(np.asarray(uv, float) if uv is not None else np.tile(SOLID, (len(verts), 1)))
BAY, FLR = 4.2, 3.8
def wallquads(r, y0, y1):
    vv, ff, uu = [], [], []; n = len(r); acc = 0.
    for i in range(n):
        a, b = r[i], r[(i + 1) % n]; L = math.hypot(b[0] - a[0], b[1] - a[1]); u0, u1 = round(acc / BAY), round(acc / BAY) + max(1, round(L / BAY)); acc += L; k = len(vv)
        vv += [[a[0], y0, -a[1]], [b[0], y0, -b[1]], [b[0], y1, -b[1]], [a[0], y1, -a[1]]]; ff += [[k, k + 2, k + 1], [k, k + 3, k + 2]]
        uu += [[u0, y0 / FLR], [u1, y0 / FLR], [u1, y1 / FLR], [u0, y1 / FLR]]
    return vv, ff, uu
rng = np.random.default_rng(3)
PAL = np.array([[252,250,244],[248,244,235],[250,247,240],[244,238,226],[253,251,247],[240,232,218]], float)
nb = 0; hs = []; ITEMS = []
for f in json.load(open(src))['features']:
    g = f['geometry']
    if g['type'] not in ('Polygon', 'MultiPolygon'): continue
    p = f['properties']
    h = num(p.get('height')); 
    if h is None and p.get('building:levels'): h = (num(p['building:levels']) or 3) * 3.3
    if h is None: h = 12
    mh = num(p.get('min_height')) or 0
    if h <= mh: continue
    def prj(ring): return [((x - lon0) * kx, (y - lat0) * ky) for x, y in ring]
    polys = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
    for pc in polys:
        try: P = Polygon(prj(pc[0]), [prj(r) for r in pc[1:]])
        except Exception: continue
        if not P.is_valid: P = P.buffer(0)
        P = P.intersection(circ)
        if P.is_empty: continue
        P = P.simplify(tol, preserve_topology=True)
        for Q in (P.geoms if hasattr(P, 'geoms') else [P]):
            if Q.geom_type != 'Polygon' or Q.area < minA: continue
            ITEMS.append((Q, h, mh))
# 랜드마크는 지도 데이터 대신 손으로 단 모양 (계단처럼 좁아지는 층 + 첨탑)
LM = {'esb': (40.74844, -73.98566, 29), 'chrysler': (40.75162, -73.97545, 29)}
def lmxy(k): la, lo, _ = LM[k]; return ((lo - lon0) * kx, (la - lat0) * ky)
LMS = [k for k in LM if math.hypot(*lmxy(k)) < Rm - 60]
ITEMS = [(Q, h, mh) for Q, h, mh in ITEMS if not any(Q.distance(Point(*lmxy(k))) < 25 and h > 120 for k in LMS)]
from collections import defaultdict
B = defaultdict(list); OUT = []
for Q, h, mh in ITEMS:
    if h < 90 and mh == 0: B[round(h / 9)].append(Q)   # 낮은 건물은 같은 높이끼리 붙여서 블록으로
    else: OUT.append((Q, h, mh))
for k, qs in B.items():
    U = unary_union([q.buffer(.6) for q in qs]).buffer(-.6).simplify(tol * 1.8)
    for Q in (U.geoms if hasattr(U, 'geoms') else [U]):
        if Q.geom_type == 'Polygon' and Q.area >= minA: OUT.append((Q, max(k * 9, 6), 0))
for Q, h, mh in OUT:
        if True:
            rings = [np.array(Q.exterior.coords)[:-1]] + [np.array(r.coords)[:-1] for r in Q.interiors]
            pts = np.vstack(rings); ends = np.cumsum([len(r) for r in rings])
            tri = ec.triangulate_float64(pts, ends.astype(np.uint32)).reshape(-1, 3)
            rr = (nb * 2654435761 % 1000) / 1000
            PAST = np.array([[214,150,118],[178,198,166],[160,190,212],[232,198,138],[210,168,176],[196,178,150]], float)
            col = PAST[nb % len(PAST)] if rr < .38 else PAL[nb % len(PAL)]   # 3분의 1은 파스텔: 장난감 도시처럼
            if h > 250: col = np.array([236, 222, 190.])   # 초고층(엠파이어 스테이트 등)은 따뜻한 상아색
            roof = np.c_[pts[:, 0], np.full(len(pts), h), -pts[:, 1]]
            add(roof, tri, col * 1.02)
            for r in rings:
                vv, ff, uu = wallquads(r, mh, h)
                o = sum(len(v) for v in V); vv = np.asarray(vv, float); V.append(vv); F.append(np.asarray(ff) + o); UV.append(np.asarray(uu, float))
                # 벽 아래쪽은 어둡게(골목 그늘), 위로 갈수록 밝게 → 깊이감
                t = np.clip(vv[:, 1] / 60.0, 0, 1) ** .6; sh = .52 + .48 * t
                C.append(col[None, :] * sh[:, None])
            nb += 1; hs.append(h)
def box(cx, cy, w, d, y0, y1, rot, col):
    c, s_ = math.cos(math.radians(rot)), math.sin(math.radians(rot)); pts = []
    for (u, v) in [(-w/2, -d/2), (w/2, -d/2), (w/2, d/2), (-w/2, d/2)]: pts.append((cx + u * c - v * s_, cy + u * s_ + v * c))
    vv, ff, uu = wallquads(pts, y0, y1)
    add(vv, ff, col, uu)
    add([[p[0], y1, -p[1]] for p in pts], [[0, 1, 2], [0, 2, 3]], col * 1.03)
    add([[p[0], y1, -p[1]] for p in pts], [[0, 2, 1], [0, 3, 2]], col * 1.03)
def spire(cx, cy, r, y0, y1, col, n=10):
    vv = [[cx, y1, -cy]]; ff = []
    for i in range(n): a = 2 * math.pi * i / n; vv.append([cx + math.cos(a) * r, y0, -(cy + math.sin(a) * r)])
    for i in range(n): ff.append([0, 1 + i, 1 + (i + 1) % n]); ff.append([0, 1 + (i + 1) % n, 1 + i])
    add(vv, ff, col)
IV = np.array([240, 228, 200.]); SL = np.array([226, 228, 232.])
if 'esb' in LMS:
    x, y = lmxy('esb'); r = LM['esb'][2]
    for w, d, y0, y1 in [(125, 57, 0, 25), (98, 52, 25, 85), (78, 42, 85, 260), (60, 34, 260, 320), (44, 28, 320, 352), (28, 24, 352, 373), (14, 14, 373, 390)]: box(x, y, w, d, y0, y1, r, IV)
    spire(x, y, 5, 390, 443, IV * .96)
if 'chrysler' in LMS:
    x, y = lmxy('chrysler'); r = LM['chrysler'][2]
    for w, d, y0, y1, c in [(62, 62, 0, 60, IV), (46, 46, 60, 225, IV), (38, 38, 225, 245, SL), (30, 30, 245, 257, SL), (23, 23, 257, 268, SL), (16, 16, 268, 278, SL), (10, 10, 278, 286, SL)]: box(x, y, w, d, y0, y1, r, c)
    spire(x, y, 3.5, 286, 319, SL)
# 땅/물: 건물들을 넓게 부풀려 합친 모양 = 땅, 나머지 = 물
from shapely.geometry import Polygon as SP
PARKS = []; WAT = []
if EXTRA:
    for f in json.load(open(EXTRA))['features']:
        g = f['geometry']; p = f['properties']
        if g['type'] not in ('Polygon', 'MultiPolygon'): continue
        for pc in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']):
            try: P = Polygon([((x - lon0) * kx, (y - lat0) * ky) for x, y in pc[0]], [[((x - lon0) * kx, (y - lat0) * ky) for x, y in r] for r in pc[1:]]).buffer(0)
            except Exception: continue
            (PARKS if p.get('leisure') == 'park' else WAT).append(P)
if WAT:
    water = unary_union(WAT).intersection(circ).simplify(3); land = circ.difference(water).simplify(3)
else:
    land = unary_union([q.buffer(140) for q, h, mh in OUT]).buffer(-90).intersection(circ).simplify(8)
    water = circ.difference(land).simplify(8)
parks = unary_union(PARKS).intersection(land).simplify(2) if PARKS else None
def flat(poly, y, col):
    for Q in (poly.geoms if hasattr(poly, 'geoms') else [poly]):
        if Q.geom_type != 'Polygon' or Q.area < 50: continue
        rings = [np.array(Q.exterior.coords)[:-1]] + [np.array(r.coords)[:-1] for r in Q.interiors]
        pts = np.vstack(rings); ends = np.cumsum([len(r) for r in rings]).astype(np.uint32)
        tri = ec.triangulate_float64(pts, ends).reshape(-1, 3)
        add(np.c_[pts[:, 0], np.full(len(pts), y), -pts[:, 1]], tri, col)
flat(land, .6, np.array([196, 186, 168.])); flat(water, .4, np.array([140, 176, 190.]))
if parks is not None and not parks.is_empty:
    flat(parks, 1.0, np.array([150, 184, 120.]))
    # 공원엔 동글동글한 나무
    ico = trimesh.creation.icosphere(subdivisions=0, radius=1.0)
    rng2 = np.random.default_rng(7); GR = np.array([[104, 150, 88], [124, 166, 96], [92, 136, 84], [140, 176, 104.]])
    for Q in (parks.geoms if hasattr(parks, 'geoms') else [parks]):
        if Q.area < 900: continue
        x0, y0, x1, y1 = Q.bounds
        for gx in np.arange(x0, x1, 17):
            for gy in np.arange(y0, y1, 17):
                px, py = gx + rng2.uniform(-5, 5), gy + rng2.uniform(-5, 5)
                if not Q.contains(Point(px, py)) or rng2.random() < .25: continue
                r = rng2.uniform(3.2, 5.2); v = ico.vertices * [r, r * 1.1, r] + [px, r + 1.5, -py]
                add(v, ico.faces, GR[rng2.integers(4)])
# ground disk + wood plinth (plinth height = 7.2% of diameter, as the app expects)
D = 2 * Rm; ph = D * .072; N = 160
ang = np.linspace(0, 2 * np.pi, N, endpoint=False); ring = np.c_[np.cos(ang) * Rm, np.sin(ang) * Rm]
gv = np.vstack([[[0, 0.2, 0]], np.c_[ring[:, 0], np.full(N, .2), ring[:, 1]]]); gf = [[0, 1 + (i + 1) % N, 1 + i] for i in range(N)]
add(gv, gf, np.array([229, 222, 205.]))
wood = np.array([150, 104, 66.])
sv = []; sf = []
for i in range(N):
    a, b = ring[i], ring[(i + 1) % N]; k = len(sv)
    sv += [[a[0], -ph, a[1]], [b[0], -ph, b[1]], [b[0], .2, b[1]], [a[0], .2, a[1]]]; sf += [[k, k + 2, k + 1], [k, k + 3, k + 2]]
add(sv, sf, wood)
Vs = np.vstack(V) / Rm; Fs = np.vstack(F).astype(np.uint32); Cs = np.clip(np.vstack(C), 0, 255) / 255.; Us = np.vstack(UV).astype(np.float32)
# 창문 무늬 텍스처 (한 칸 = 창 하나, 층 하나). 흰 부분은 건물 색 그대로, 창은 어둡게
from PIL import Image, ImageDraw
T = Image.new("RGB", (64, 64), (255, 255, 255)); d = ImageDraw.Draw(T)
d.rectangle([13, 12, 50, 50], fill=(112, 122, 134)); d.rectangle([13, 12, 50, 15], fill=(150, 158, 168)); d.rectangle([12, 51, 51, 53], fill=(232, 230, 226)); d.line([31, 12, 31, 50], fill=(150, 156, 164), width=2)
import io, struct, json
pb = io.BytesIO(); T.save(pb, "PNG"); png = pb.getvalue()
srgb2lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
Cl = (Cs ** 1.45).astype(np.float32)  # 너무 바래지도, 너무 탁하지도 않게
parts = [Vs.astype(np.float32).tobytes(), Cl.tobytes(), Us.tobytes(), Fs.tobytes(), png]
offs = []; blob = b""
for p_ in parts:
    while len(blob) % 4: blob += b"\0"
    offs.append(len(blob)); blob += p_
while len(blob) % 4: blob += b"\0"
nv = len(Vs)
G = {"asset": {"version": "2.0"}, "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"mesh": 0}],
 "meshes": [{"primitives": [{"attributes": {"POSITION": 0, "COLOR_0": 1, "TEXCOORD_0": 2}, "indices": 3, "material": 0}]}],
 "materials": [{"pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, "metallicFactor": 0, "roughnessFactor": .85}}],
 "textures": [{"source": 0, "sampler": 0}], "images": [{"bufferView": 4, "mimeType": "image/png"}], "samplers": [{"wrapS": 10497, "wrapT": 10497, "minFilter": 9987, "magFilter": 9729}],
 "buffers": [{"byteLength": len(blob)}],
 "bufferViews": [{"buffer": 0, "byteOffset": offs[0], "byteLength": len(parts[0]), "target": 34962}, {"buffer": 0, "byteOffset": offs[1], "byteLength": len(parts[1]), "target": 34962},
   {"buffer": 0, "byteOffset": offs[2], "byteLength": len(parts[2]), "target": 34962}, {"buffer": 0, "byteOffset": offs[3], "byteLength": len(parts[3]), "target": 34963}, {"buffer": 0, "byteOffset": offs[4], "byteLength": len(parts[4])}],
 "accessors": [{"bufferView": 0, "componentType": 5126, "count": nv, "type": "VEC3", "min": Vs.min(0).tolist(), "max": Vs.max(0).tolist()},
   {"bufferView": 1, "componentType": 5126, "count": nv, "type": "VEC3"}, {"bufferView": 2, "componentType": 5126, "count": nv, "type": "VEC2"},
   {"bufferView": 3, "componentType": 5125, "count": Fs.size, "type": "SCALAR"}]}
js = json.dumps(G).encode();
while len(js) % 4: js += b" "
glb = struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(blob)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(blob), 0x004E4942) + blob
open(out, "wb").write(glb)
print('buildings', nb, 'tris', len(Fs), 'maxh', max(hs), 'MB', round(len(glb) / 1e6, 2))
