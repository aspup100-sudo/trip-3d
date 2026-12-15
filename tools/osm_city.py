import json, math, sys, numpy as np, trimesh, mapbox_earcut as ec
from shapely.geometry import shape, Point, Polygon, MultiPolygon
from shapely.ops import unary_union
src, out, lat0, lon0, Rm = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
tol = float(sys.argv[6]) if len(sys.argv) > 6 else 1.5
EXTRA = sys.argv[8] if len(sys.argv) > 8 else None
ROT180 = len(sys.argv) > 9 and sys.argv[9] == 'rot'  # 북쪽(센트럴파크)이 카메라 앞에 오게
minA = float(sys.argv[7]) if len(sys.argv) > 7 else 40
kx = math.cos(math.radians(lat0)) * 111320; ky = 110540
circ = Point(0, 0).buffer(Rm, 128)
def num(v):
    try: return float(str(v).replace('m','').replace(',','.').split(';')[0].strip())
    except: return None
V, F, C, UV, M = [], [], [], [], []
SOLID = (0.5, 0.06)
def add(verts, faces, col, uv=None, mat=0):
    o = sum(len(v) for v in V); V.append(np.asarray(verts, float)); F.append(np.asarray(faces) + o); C.append(np.tile(col, (len(verts), 1))); M.append(np.full(len(faces), mat))
    UV.append(np.asarray(uv, float) if uv is not None else np.tile(SOLID, (len(verts), 1)))
BAY, FLR = 4.2, 3.8
# 재료: 0 단색(지붕·땅), 1 유리 커튼월, 2 벽돌, 3 석재(라임스톤), 4 콘크리트
NAMED = {'black': (60, 60, 64), 'white': (236, 234, 228), 'grey': (150, 150, 150), 'gray': (150, 150, 150), 'brown': (130, 90, 60), 'red': (160, 70, 55), 'beige': (214, 198, 170), 'yellow': (220, 196, 120), 'tan': (200, 170, 130), 'silver': (190, 194, 200), 'blue': (90, 120, 160)}
def colour(v):
    if not v: return None
    v = str(v).strip().lower()
    if v.startswith('#') and len(v) == 7: return np.array([int(v[i:i + 2], 16) for i in (1, 3, 5)], float)
    return np.array(NAMED[v], float) if v in NAMED else None
GLASS = np.array([[120, 162, 192], [104, 146, 160], [146, 168, 180], [96, 128, 160], [160, 176, 168], [132, 152, 176]], float)
BRICK = np.array([[164, 88, 66], [140, 80, 62], [178, 112, 80], [120, 72, 58], [190, 140, 104], [150, 100, 76]], float)
STONE = np.array([[226, 212, 186], [212, 196, 168], [232, 224, 206], [200, 188, 166]], float)
CONC = np.array([[200, 198, 192], [182, 180, 176], [214, 210, 200]], float)
ROOF = np.array([[132, 130, 124], [150, 146, 136], [112, 112, 108], [168, 162, 150]], float)
def pickmat(h, info, n):
    r = (n * 2654435761 % 1000) / 1000; m = (info.get('m') or '').lower(); y = info.get('y') or 0
    if m == 'glass' or m == 'metal': mat = 1
    elif m == 'brick': mat = 2
    elif m in ('stone', 'marble', 'limestone'): mat = 3
    elif m in ('concrete', 'plaster'): mat = 4
    elif h > 120: mat = 1 if (y == 0 and r < .6) or y >= 1965 else 3
    elif h > 35: mat = [2, 3, 4, 1][int(r * 4)] if y == 0 else (2 if y < 1940 and r < .5 else 3 if y < 1960 else 4 if r < .5 else 1)
    else: mat = 2 if r < .68 else 3 if r < .88 else 4
    pal = {1: GLASS, 2: BRICK, 3: STONE, 4: CONC}[mat]
    col = colour(info.get('c'))
    if col is None: col = pal[int(r * 997) % len(pal)]
    rc = colour(info.get('rc')); rcol = rc if rc is not None else ROOF[int(r * 613) % len(ROOF)]
    return mat, col, rcol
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
    if 'building' not in p: continue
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
            ITEMS.append((Q, h, mh, {'c': p.get('building:colour'), 'm': p.get('building:material'), 'rc': p.get('roof:colour'), 'y': num(p.get('start_date')), 't': p.get('building')}))
# 랜드마크는 지도 데이터 대신 손으로 단 모양 (계단처럼 좁아지는 층 + 첨탑)
LM = {'esb': (40.74844, -73.98566, 29), 'chrysler': (40.75162, -73.97545, 29)}
def lmxy(k): la, lo, _ = LM[k]; return ((lo - lon0) * kx, (la - lat0) * ky)
LMS = [k for k in LM if math.hypot(*lmxy(k)) < Rm - 60]
ITEMS = [it for it in ITEMS if not any(it[0].distance(Point(*lmxy(k))) < 25 and it[1] > 120 for k in LMS)]
OUT = ITEMS  # 건물 하나하나 따로 (재료·색 정보 살리려고)
for Q, h, mh, info in OUT:
        if True:
            rings = [np.array(Q.exterior.coords)[:-1]] + [np.array(r.coords)[:-1] for r in Q.interiors]
            pts = np.vstack(rings); ends = np.cumsum([len(r) for r in rings])
            tri = ec.triangulate_float64(pts, ends.astype(np.uint32)).reshape(-1, 3)
            mat, col, rcol = pickmat(h, info, nb)
            roof = np.c_[pts[:, 0], np.full(len(pts), h), -pts[:, 1]]
            add(roof, tri, rcol, mat=0)
            for r in rings:
                vv, ff, uu = wallquads(r, mh, h)
                o = sum(len(v) for v in V); vv = np.asarray(vv, float); V.append(vv); F.append(np.asarray(ff) + o); UV.append(np.asarray(uu, float)); M.append(np.full(len(ff), mat))
                # 벽 아래쪽은 어둡게(골목 그늘), 위로 갈수록 밝게 → 깊이감
                t = np.clip(vv[:, 1] / 60.0, 0, 1) ** .6; sh = (.72 if mat == 1 else .64) + (.28 if mat == 1 else .36) * t
                C.append(col[None, :] * sh[:, None])
            nb += 1; hs.append(h)
def box(cx, cy, w, d, y0, y1, rot, col):
    c, s_ = math.cos(math.radians(rot)), math.sin(math.radians(rot)); pts = []
    for (u, v) in [(-w/2, -d/2), (w/2, -d/2), (w/2, d/2), (-w/2, d/2)]: pts.append((cx + u * c - v * s_, cy + u * s_ + v * c))
    vv, ff, uu = wallquads(pts, y0, y1)
    add(vv, ff, col, uu, mat=3)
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
    land = unary_union([it[0].buffer(140) for it in OUT]).buffer(-90).intersection(circ).simplify(8)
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
        for gx in np.arange(x0, x1, 24):
            for gy in np.arange(y0, y1, 24):
                px, py = gx + rng2.uniform(-5, 5), gy + rng2.uniform(-5, 5)
                if not Q.contains(Point(px, py)) or rng2.random() < .25: continue
                r = rng2.uniform(4.5, 7.5); v = ico.vertices * [r, r * 1.1, r] + [px, r + 1.5, -py]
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
Vs = (np.vstack(V) / Rm) * ([-1, 1, -1] if ROT180 else 1); Vs = Vs.astype(np.float32); Fs = np.vstack(F).astype(np.uint32); Ms = np.concatenate(M); Cs = np.clip(np.vstack(C), 0, 255) / 255.; Us = np.vstack(UV).astype(np.float32)
Cl = (Cs ** 1.25).astype(np.float32)
from PIL import Image, ImageDraw
import io, struct, json
def tex(kind):
    T = Image.new("RGB", (64, 64), (255, 255, 255)); d = ImageDraw.Draw(T)
    if kind == 1:   # 유리 커튼월: 유리 + 층마다 띠 + 세로 멀리언
        d.rectangle([0, 0, 63, 63], fill=(214, 218, 222)); d.rectangle([0, 54, 63, 63], fill=(150, 154, 160))
        for x in (0, 31): d.rectangle([x, 0, x + 1, 63], fill=(250, 250, 250))
        d.rectangle([4, 4, 26, 30], fill=(232, 236, 240))
    elif kind == 2: # 벽돌: 흰 창틀 + 어두운 창
        d.rectangle([16, 14, 47, 49], fill=(244, 242, 236)); d.rectangle([19, 17, 44, 46], fill=(64, 70, 80)); d.rectangle([19, 31, 44, 32], fill=(230, 228, 222)); d.rectangle([14, 50, 49, 52], fill=(236, 232, 224))
        for y in (6, 58): d.line([0, y, 63, y], fill=(226, 220, 214))
    elif kind == 3: # 석재: 작은 창 + 창턱
        d.rectangle([21, 15, 42, 47], fill=(74, 80, 92)); d.rectangle([19, 48, 44, 51], fill=(250, 248, 242)); d.rectangle([0, 60, 63, 63], fill=(236, 230, 220))
    elif kind == 4: # 콘크리트: 가로 띠 창
        d.rectangle([0, 18, 63, 44], fill=(86, 96, 108))
        for x in (0, 21, 42): d.rectangle([x, 18, x + 1, 44], fill=(210, 212, 214))
    b = io.BytesIO(); T.save(b, "PNG"); return b.getvalue()
blob = b""; views = []
def put(data, target=None):
    global blob
    while len(blob) % 4: blob += b"\0"
    v = {"buffer": 0, "byteOffset": len(blob), "byteLength": len(data)}
    if target: v["target"] = target
    views.append(v); blob += data; return len(views) - 1
acc = []
def accessor(view, ctype, count, typ, **kw): acc.append({"bufferView": view, "componentType": ctype, "count": count, "type": typ, **kw}); return len(acc) - 1
nv = len(Vs)
aP = accessor(put(Vs.tobytes(), 34962), 5126, nv, "VEC3", min=Vs.min(0).tolist(), max=Vs.max(0).tolist())
aC = accessor(put(Cl.tobytes(), 34962), 5126, nv, "VEC3"); aU = accessor(put(Us.tobytes(), 34962), 5126, nv, "VEC2")
prims = []; mats = []; texs = []; imgs = []
for k in range(5):
    fk = Fs[Ms == k]
    if not len(fk): continue
    ai = accessor(put(fk.astype(np.uint32).tobytes(), 34963), 5125, fk.size, "SCALAR")
    mat = {"pbrMetallicRoughness": {"metallicFactor": .12 if k == 1 else 0, "roughnessFactor": .32 if k == 1 else .88}}
    if k:
        imgs.append({"bufferView": put(tex(k)), "mimeType": "image/png"}); texs.append({"source": len(imgs) - 1, "sampler": 0}); mat["pbrMetallicRoughness"]["baseColorTexture"] = {"index": len(texs) - 1}
    mats.append(mat)
    prims.append({"attributes": {"POSITION": aP, "COLOR_0": aC, "TEXCOORD_0": aU}, "indices": ai, "material": len(mats) - 1})
while len(blob) % 4: blob += b"\0"
G = {"asset": {"version": "2.0"}, "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"mesh": 0}], "meshes": [{"primitives": prims}], "materials": mats,
     "textures": texs, "images": imgs, "samplers": [{"wrapS": 10497, "wrapT": 10497, "minFilter": 9987, "magFilter": 9729}], "buffers": [{"byteLength": len(blob)}], "bufferViews": views, "accessors": acc}
js = json.dumps(G).encode()
while len(js) % 4: js += b" "
glb = struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(blob)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(blob), 0x004E4942) + blob
open(out, "wb").write(glb)
print('buildings', nb, 'tris', len(Fs), 'maxh', max(hs), 'MB', round(len(glb) / 1e6, 2), 'mats', np.bincount(Ms))
