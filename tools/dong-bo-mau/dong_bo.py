import sys; sys.stdout.reconfigure(encoding="utf-8")
# Đồng bộ màu cả bộ hình Rubik School 2D bằng script (không vẽ lại, không tốn Flow).
# 1) Kéo thống kê màu Lab (trung bình, độ lệch) của từng hình về mức chung của cả bộ (Reinhard), độ mạnh --manh.
# 2) Ép về một bảng màu chung (--bang N màu, lấy từ cả bộ), không pha trộn điểm, để hình nào cũng cùng họ màu pixel.
# Không ghi đè: xuất ra --ra; xem ảnh ghép rồi mới chép vào assets.
#   python tools/dong-bo-mau/dong_bo.py --vao assets/art-v83/canh --ra assets/_dong-bo/canh [--manh 0.618] [--bang 96]
import argparse, pathlib
import numpy as np
from PIL import Image

PHI = 1.61803

def rgb2lab(a):
    a = a / 255.0
    a = np.where(a > 0.04045, ((a + 0.055) / 1.055) ** 2.4, a / 12.92)
    m = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = a @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)

def lab2rgb(l):
    fy = (l[..., 0] + 16) / 116; fx = fy + l[..., 1] / 500; fz = fy - l[..., 2] / 200
    f = np.stack([fx, fy, fz], -1)
    xyz = np.where(f ** 3 > 0.008856, f ** 3, (f - 16 / 116) / 7.787) * np.array([0.95047, 1.0, 1.08883])
    m = np.array([[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415], [0.0557, -0.2040, 1.0570]])
    a = np.clip(xyz @ m.T, 0, 1)
    a = np.where(a > 0.0031308, 1.055 * a ** (1 / 2.4) - 0.055, 12.92 * a)
    return np.clip(a * 255 + 0.5, 0, 255).astype(np.uint8)

ap = argparse.ArgumentParser()
ap.add_argument("--vao", required=True); ap.add_argument("--ra", required=True)
ap.add_argument("--manh", type=float, default=1 / PHI)  # 0.618: kéo 61,8% về mức chung, giữ 38,2% nét riêng
ap.add_argument("--bang", type=int, default=96)
o = ap.parse_args()
vao, ra = pathlib.Path(o.vao), pathlib.Path(o.ra); ra.mkdir(parents=True, exist_ok=True)
tep = sorted(p for p in vao.iterdir() if p.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp"))
anh = {p: Image.open(p) for p in tep}
labs, tk = {}, []
for p, im in anh.items():
    rgba = np.asarray(im.convert("RGBA")).astype(np.float64)
    mask = rgba[..., 3] > 8
    lab = rgb2lab(rgba[..., :3]); labs[p] = (lab, rgba[..., 3], mask)
    px = lab[mask]; tk.append((px.mean(0), px.std(0) + 1e-6))
mu = np.median([t[0] for t in tk], 0); sd = np.median([t[1] for t in tk], 0)
ket = {}
for (p, (lab, alpha, mask)), (m, s) in zip(labs.items(), tk):
    dich = (lab - m) / s * sd + mu
    lab2 = lab + (dich - lab) * o.manh
    ket[p] = (lab2rgb(lab2), alpha)
bang = None
if o.bang > 0:  # bảng màu chung lấy từ cả bộ đã kéo về mức chung
    mau = np.concatenate([rgb[alpha > 8][:: max(1, (alpha > 8).sum() // 20000)] for rgb, alpha in ket.values()])
    side = int(np.ceil(np.sqrt(len(mau)))); buf = np.zeros((side * side, 3), np.uint8); buf[: len(mau)] = mau
    bang = Image.fromarray(buf.reshape(side, side, 3)).quantize(o.bang, method=Image.Quantize.MEDIANCUT)
for p, (rgb, alpha) in ket.items():
    im = Image.fromarray(rgb)
    if bang is not None: im = im.quantize(palette=bang, dither=Image.Dither.NONE).convert("RGB")
    if p.suffix.lower() == ".png" and anh[p].mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA"); im.putalpha(Image.fromarray(alpha.astype(np.uint8)))
        im.save(ra / p.name, optimize=True)
    else:
        im.save(ra / p.name, quality=92)
print(f"xong {len(ket)} hình → {ra} (mạnh {o.manh:.3f}, bảng {o.bang} màu)")
