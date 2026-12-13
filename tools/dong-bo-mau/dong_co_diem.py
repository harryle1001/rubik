import sys; sys.stdout.reconfigure(encoding="utf-8")
# Đồng bộ cỡ điểm ảnh: hình nào lúc vẽ trong game có điểm ảnh nhỏ hơn mức chung P (px màn hình) thì gộp điểm
# (thu nhỏ rồi phóng lại bằng nearest, GIỮ NGUYÊN kích thước file) để trên màn hình mỗi điểm ảnh to đúng P px.
# Không sửa code game. Đầu vào: co-diem.json do do-co-diem.js đo. Hình to hơn P giữ nguyên (không làm mịn được).
#   python tools/dong-bo-mau/dong_co_diem.py --do tools/dong-bo-mau/co-diem.json --p 2 [--thu]
import argparse, json, pathlib
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument("--do", required=True); ap.add_argument("--p", type=float, default=2)
ap.add_argument("--min", type=float, default=0.3)  # tỉ lệ dưới mức này là bản đồ nhỏ/biểu tượng → bỏ qua
ap.add_argument("--thu", action="store_true", help="chỉ in, không ghi")
o = ap.parse_args()
goc = pathlib.Path(o.do).resolve().parents[2]
for h in json.load(open(o.do, encoding="utf-8"))["hinh"]:
    src, r = h["src"], h["ti_le"]
    if not src.startswith("/assets/") or r < o.min or r >= o.p * 0.95: continue
    p = goc / src.lstrip("/")
    if not p.exists(): continue
    im = Image.open(p); w, hh = im.size; k = r / o.p
    nho = im.resize((max(1, round(w * k)), max(1, round(hh * k))), Image.Resampling.BOX)
    ra = nho.resize((w, hh), Image.Resampling.NEAREST)
    print(f"{r:5.2f} → {o.p}  gộp ×{1/k:4.2f}  {src}")
    if not o.thu: ra.save(p, optimize=True)
