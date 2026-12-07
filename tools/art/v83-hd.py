# v83-hd · Cắt atlas Flow độ nét gốc (@4x / @2x) giữ nguyên toạ độ logic spr
# Chạy độc lập hoặc được gọi từ tools/art/v83-atlas.js:
#   python tools/art/v83-hd.py [thư-mục-ket-qua] [mã-khu-1,mã-khu-2,...]
import os, sys, json, math
from collections import Counter, deque
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'assets', 'art-v83')
SRC = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] else r'E:\CLAUDE CODE\antigravity-viec\ket-qua'
ONLY = [x for x in (sys.argv[2] if len(sys.argv) > 2 else '').split(',') if x]
CHAR_H = 29.0

# Ưu tiên bản làm lại Nano Banana Pro (20261206-225127) thay cho bản cũ (20261206-162032/3)
PREF_PREFIX = (
    '20261206-225127-',
    '20261206-195826-',
    '20261206-190904-',
    '20261206-184335-',
)

def find_sources(src_root):
    found = {}
    for root, _, files in os.walk(src_root):
        if '_cu-nb21' in root or 'vat.json' not in files:
            continue
        code = os.path.basename(root)
        rel = os.path.relpath(root, src_root)
        prio = 1 if any(rel.startswith(p) for p in PREF_PREFIX) else 0
        prev = found.get(code)
        if not prev or prio > prev[0] or (prio == prev[0] and rel > prev[1]):
            found[code] = (prio, rel, root)
    return {k: v[2] for k, v in found.items()}

def detect_bg(im):
    w, h = im.size
    px = im.load()
    cnt = Counter()
    for x in range(w):
        for y in (0, 1, h - 2, h - 1):
            r, g, b = px[x, y][:3]
            cnt[(r >> 3, g >> 3, b >> 3)] += 1
    for y in range(h):
        for x in (0, 1, w - 2, w - 1):
            r, g, b = px[x, y][:3]
            cnt[(r >> 3, g >> 3, b >> 3)] += 1
    top = cnt.most_common(1)[0][0]
    return (top[0] * 8 + 4, top[1] * 8 + 4, top[2] * 8 + 4)

def extract_sprite(im, bg, hop, P):
    """Tách vật từ ảnh gốc không thu nhỏ: bỏ nền, bóng đổ, lỗ kín và viền kem chống lem."""
    W, H = im.size
    x0, y0, x1, y1 = hop
    mx0, my0 = max(0, x0 - 4), max(0, y0 - 4)
    mx1, my1 = min(W, x1 + 4), min(H, y1 + 4)
    crop = im.crop((mx0, my0, mx1, my1)).convert('RGBA')
    cw, ch = crop.size
    px = list(crop.get_flattened_data()) if hasattr(crop, 'get_flattened_data') else list(crop.getdata())
    br, bg_g, bb = bg

    def dist(c):
        return math.sqrt((c[0] - br) ** 2 + (c[1] - bg_g) ** 2 + (c[2] - bb) ** 2)

    def is_shade(c):
        r, g, b = c[0] / max(1, br), c[1] / max(1, bg_g), c[2] / max(1, bb)
        return 0.45 < r < 0.98 and abs(r - g) < 0.075 and (g - 0.30) < b < (g + 0.05)

    bg_mask = bytearray(cw * ch)
    q = deque()
    for x in range(cw):
        for y in (0, ch - 1):
            idx = y * cw + x
            if dist(px[idx]) < 26.0:
                bg_mask[idx] = 1
                q.append(idx)
    for y in range(ch):
        for x in (0, cw - 1):
            idx = y * cw + x
            if not bg_mask[idx] and dist(px[idx]) < 26.0:
                bg_mask[idx] = 1
                q.append(idx)
    while q:
        idx = q.popleft()
        x, y = idx % cw, idx // cw
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < cw and 0 <= ny < ch:
                nidx = ny * cw + nx
                if not bg_mask[nidx] and dist(px[nidx]) < 26.0:
                    bg_mask[nidx] = 1
                    q.append(nidx)

    sq = deque(i for i, m in enumerate(bg_mask) if m)
    while sq:
        idx = sq.popleft()
        x, y = idx % cw, idx // cw
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < cw and 0 <= ny < ch:
                nidx = ny * cw + nx
                if not bg_mask[nidx] and is_shade(px[nidx]):
                    bg_mask[nidx] = 1
                    sq.append(nidx)

    hole_min = max(24, int(round(3.5 * P * P)))
    vis = bytearray(cw * ch)
    hole_seeds = deque()
    for i0 in range(cw * ch):
        if bg_mask[i0] or vis[i0] or dist(px[i0]) >= 12.0:
            continue
        comp = [i0]
        hq = deque([i0])
        vis[i0] = 1
        while hq:
            idx = hq.popleft()
            x, y = idx % cw, idx // cw
            for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= nx < cw and 0 <= ny < ch:
                    nidx = ny * cw + nx
                    if not bg_mask[nidx] and not vis[nidx] and dist(px[nidx]) < 12.0:
                        vis[nidx] = 1
                        hq.append(nidx)
                        comp.append(nidx)
        if len(comp) >= hole_min:
            for ci in comp:
                bg_mask[ci] = 1
                hole_seeds.append(ci)
    while hole_seeds:
        idx = hole_seeds.popleft()
        x, y = idx % cw, idx // cw
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < cw and 0 <= ny < ch:
                nidx = ny * cw + nx
                if not bg_mask[nidx] and is_shade(px[nidx]):
                    bg_mask[nidx] = 1
                    hole_seeds.append(nidx)

    hx0, hy0, hx1, hy1 = x0 - mx0, y0 - my0, x1 - mx0, y1 - my0
    lab = [0] * (cw * ch)
    comps = []
    for y in range(max(0, hy0), min(ch, hy1 + 1)):
        for x in range(max(0, hx0), min(cw, hx1 + 1)):
            i0 = y * cw + x
            if bg_mask[i0] or lab[i0]:
                continue
            cid = len(comps) + 1
            lab[i0] = cid
            cq = deque([i0])
            cnt_c = 0
            while cq:
                idx = cq.popleft()
                cnt_c += 1
                cx, cy = idx % cw, idx // cw
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        if dx == 0 and dy == 0:
                            continue
                        nx, ny = cx + dx, cy + dy
                        if hx0 <= nx <= hx1 and hy0 <= ny <= hy1 and 0 <= nx < cw and 0 <= ny < ch:
                            nidx = ny * cw + nx
                            if not bg_mask[nidx] and not lab[nidx]:
                                lab[nidx] = cid
                                cq.append(nidx)
            comps.append(cnt_c)
    if not comps:
        return None
    big = max(comps)
    keep = {i + 1 for i, n in enumerate(comps) if n >= big * 0.05}
    ax, ay, bx, by = cw, ch, -1, -1
    for i, cid in enumerate(lab):
        if cid in keep:
            x, y = i % cw, i // cw
            ax, ay = min(ax, x), min(ay, y)
            bx, by = max(bx, x), max(by, y)
    if bx < ax or by < ay:
        return None

    out = Image.new('RGBA', (bx - ax + 1, by - ay + 1), (0, 0, 0, 0))
    opx = out.load()
    for y in range(ay, by + 1):
        for x in range(ax, bx + 1):
            idx = y * cw + x
            if lab[idx] in keep:
                r, g, b, _ = px[idx]
                adj_bg = any(
                    not (0 <= nx < cw and 0 <= ny < ch) or bg_mask[ny * cw + nx]
                    for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))
                )
                if adj_bg and dist((r, g, b)) < 36.0:
                    continue
                opx[x - ax, y - ay] = (r, g, b, 255)
    return out

def build_zone(code, src_dir, zone_meta):
    vj = json.load(open(os.path.join(src_dir, 'vat.json'), encoding='utf8'))['vat']
    W, H = zone_meta['w'], zone_meta['h']
    min_P = 999.0
    for sh, arr in vj.items():
        sp_path = os.path.join(src_dir, sh)
        if not os.path.exists(sp_path):
            continue
        with Image.open(sp_path) as tmp:
            sw = tmp.width
        man = next((v for v in arr if v.get('ten') == 'nguoi-mau' and isinstance(v.get('hop'), list)), None)
        P = max(2.5, (man['hop'][3] - man['hop'][1]) / CHAR_H) if man else sw / 240.0
        min_P = min(min_P, P)
    has_4x = min_P >= 3.8

    atlas4 = Image.new('RGBA', (W * 4, H * 4), (0, 0, 0, 0)) if has_4x else None
    atlas2 = Image.new('RGBA', (W * 2, H * 2), (0, 0, 0, 0))
    seen, items = {}, []
    for sh, arr in vj.items():
        sp_path = os.path.join(src_dir, sh)
        if not os.path.exists(sp_path):
            continue
        im = Image.open(sp_path).convert('RGB')
        bg = detect_bg(im)
        man = next((v for v in arr if v.get('ten') == 'nguoi-mau' and isinstance(v.get('hop'), list)), None)
        P = max(2.5, (man['hop'][3] - man['hop'][1]) / CHAR_H) if man else im.width / 240.0
        for v in arr:
            if v.get('ten') == 'nguoi-mau' or not isinstance(v.get('hop'), list):
                continue
            nm = v['ten']
            seen[nm] = seen.get(nm, 0) + 1
            if seen[nm] > 1 or nm in items:
                base = v['ten']
                cnt = sum(1 for x in items if (x.rsplit('_', 1)[0] if x.rsplit('_', 1)[-1].isdigit() else x) == base)
                nm = f'{base}_{cnt + 1}'
            items.append(nm)
            if nm not in zone_meta['spr']:
                continue
            lx, ly, lw, lh = zone_meta['spr'][nm]
            sp = extract_sprite(im, bg, v['hop'], P)
            if sp is None:
                continue
            if has_4x:
                tw4, th4 = lw * 4, lh * 4
                sc4 = min(tw4 / sp.width, th4 / sp.height)
                nw4, nh4 = max(1, int(round(sp.width * sc4))), max(1, int(round(sp.height * sc4)))
                sp4 = sp.resize((nw4, nh4), Image.Resampling.LANCZOS)
                atlas4.paste(sp4, (lx * 4 + (tw4 - nw4) // 2, ly * 4 + (th4 - nh4)))
                nw2, nh2 = max(1, int(round(nw4 / 2.0))), max(1, int(round(nh4 / 2.0)))
                sp2 = sp4.resize((nw2, nh2), Image.Resampling.LANCZOS)
                atlas2.paste(sp2, (lx * 2 + (lw * 2 - nw2) // 2, ly * 2 + (lh * 2 - nh2)))
            else:
                tw2, th2 = lw * 2, lh * 2
                sc2 = min(tw2 / sp.width, th2 / sp.height)
                nw2, nh2 = max(1, int(round(sp.width * sc2))), max(1, int(round(sp.height * sc2)))
                sp2 = sp.resize((nw2, nh2), Image.Resampling.LANCZOS)
                atlas2.paste(sp2, (lx * 2 + (tw2 - nw2) // 2, ly * 2 + (lh * 2 - nh2)))

    atlas2.save(os.path.join(OUT, f'{code}@2x.png'), optimize=True)
    if has_4x:
        atlas4.save(os.path.join(OUT, f'{code}@4x.png'), optimize=True)
        zone_meta['hd'] = [2, 4]
    else:
        p4 = os.path.join(OUT, f'{code}@4x.png')
        if os.path.exists(p4):
            os.remove(p4)
        zone_meta['hd'] = [2]
    return zone_meta['hd']

def main():
    atlas_file = os.path.join(OUT, 'atlas.json')
    atlas = json.load(open(atlas_file, encoding='utf8'))
    sources = find_sources(SRC)
    for code in sorted(atlas):
        if code.startswith('_') or (ONLY and code not in ONLY) or code not in sources:
            continue
        hd = build_zone(code, sources[code], atlas[code])
        print(f'{code}: hd={hd}', flush=True)
    open(atlas_file, 'w', encoding='utf8').write(json.dumps(atlas, ensure_ascii=False))

if __name__ == '__main__':
    main()
