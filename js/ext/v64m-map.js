// ================= v64m · BẢN ĐỒ THẾ GIỚI & MINIMAP PHONG CÁCH GIẤY PIXEL ẤM FLOW =================
// 1. Nướng nền bản đồ 1 lần ra canvas (V64M.bgCv + V64M.nightCv) từ dữ liệu thật (V46L, V46R, V52W, V55S, V83F):
//    đảo r 5200, cỏ 4700, vòng đường φ, 8 đường hướng tâm, hồ, biển, cầu V52W, viền nâu 1 px, đổi màu theo season, đêm dịu + cửa sổ sáng.
//    Khi đợt Flow vẽ xong tấm bản đồ minh hoạ: khai "_nen":{"ban-do":1} trong atlas.json hoặc gọi V64M.setBg(src) — chỉ thay lớp nền.
// 2. Mỗi khu (~51+): icon riêng thu nhỏ nearest từ atlas Flow, 5 nhóm màu vùng, nhãn tiếng Việt đẩy nhau không chồng.
// 3. Lớp thông tin: vị trí + hướng người chơi, NPC đang có việc (V67J/V78S/V78R), lễ hội hôm nay (V86L_LE/v86lTu) nhấp nháy,
//    cây chín nông trại (V85F), thùng bán (V86D); bộ lọc ≥ 44 px, không tràn khổ 390 px.
// 4. Phóng to/thu nhỏ 2 ngón + cuộn chuột, kéo; chạm khu → thẻ khu (tên, việc làm được, nút Đi tới nếu có dịch chuyển); mở/đóng mờ 262 ms.
// 5. Minimap góc: tròn, cùng phong cách giấy pixel ấm, xoay tuỳ chọn, chấm khu + lễ hội.

const V64M_PHI = 1.618033988749895;
const V64M = {
  on: false,
  bgCv: null,
  nightCv: null,
  key: '',
  bg0: null,
  md0: null,
  rm0: null,
  mc0: null,
  op0: null,
  cl0: null,
  hd: 0,
  hp: null,
  filter: 'all',
  lab: [],
  labP: null,
  labS: null,
  ui: null,
  uiT: 0,
  sheets: {},
  icons: {},
  actsCache: null,
  actsT: 0,
  illus: { src: '', img: null, night: null, ready: false },
  dbg: { bakeMs: 0, drawMs: 0, maxDrawMs: 0, count: 0 },
  _ct: 0,
  _pinch: 0,
  _drag: null
};

// Giữ V64M_K tương thích với v66t-core.js
const V64M_K = {
  gate: 'cong-truong', rubik: 'rubik-3x3', chess: 'ban-co-go-2-ghe', music: 'dan-piano',
  hall: 'san-khau-man-do', office: 'ban-may-tinh', attend: 'ban-diem-danh', elec: 'robot',
  rubikyard: 'rubik-khong-lo', field: 'khung-thanh', giantchess: 'vua-trang',
  rubikpark: 'rubik-khong-lo-tren-be', pond: 'nha-san-cau-ca', flowerfield: 'coi-xay-gio',
  bpad: 'khinh-khi-cau-do-vang', skate: 'van-truot-do', patin: 'giay-patin-do',
  basket: 'cot-ro', ski: 'nha-go-tuyet', art: 'gia-ve-tranh', farm: 'chuong-do',
  garden: 'nha-kinh', picnic: 'leu-tam-giac', lotus: 'hoa-sen', lake: 'leu-do',
  forest: 'cay-thong', library: 'ke-sach-cao', zen: 'den-da', stadium: 'khan-dai-go',
  pool: 'phao-tron-hong', archery: 'bien-dich-tron', gym: 'xa-kep', arena: 'buc-trao-giai',
  kart: 'xe-buyt-cheo', academy: 'tu-cup-kinh', shopst: 'cua-hang', hall2p: 'ban-picnic',
  plaza: 'trong-dai', botanic: 'cay-anh-dao', pstreet: 'nha-xanh-duong', houses: 'nha-do',
  dalat: 'quan-ca-phe', beach: 'ghe-nam-du-do', navy: 'ca-no', gardenbuy: 'luong-ca-rot',
  v51t: 'may-in-3d', v52mall: 'cua-hang', v52street: 'day-den-long', v52village: 'nha-vang',
  v52rice: 'dong-rom', v52river: 'thac-nuoc-nho', v52camp: 'lua-trai', v52hill: 'hang-da',
  v52beach: 'cay-dua', v52flowers: 'luong-huong-duong', v52br0: 'cau-van', v52br1: 'cau-go-cong',
  v57pAp: 'be-phong-go', v73aBig: 'may-bay-xanh', v66t: 'cay-da',
  'v83f-market': 'nha-cho', 'v83f-busstop': 'nha-cho-xe-buyt', 'v83f-culture': 'nha-ngoi',
  'v83f-playground': 'cau-tuot', 'v83f-thu-vien': 'cong-go-thu-vien', 'v83f-be-boi': 'be-boi-chinh',
  'v83f-vuon-thu': 'huou-sao-dung', 'v83f-cho-dem': 'gian-hang-do-vang',
  'v83f-san-bay-giay': 'may-bay-trang', 'v83f-nha-cay': 'nha-go-tren-cay',
  'v83f-nong-trai-dao': 'coi-xay-nuoc'
};

// 5 nhóm màu vùng chuẩn
const V64M_GRP = {
  'hoc-tap':    { id: 'hoc-tap',    ten: 'Học tập',    ic: '🏫', dot: '#f0a830', bg: '#fff3d6', bd: '#9a5614', lot: 'rgba(240,168,48,.16)' },
  'the-thao':   { id: 'the-thao',   ten: 'Thể thao',   ic: '⚽', dot: '#ef5350', bg: '#ffe8e3', bd: '#9e2b22', lot: 'rgba(239,83,80,.15)' },
  'pho':        { id: 'pho',        ten: 'Phố',        ic: '🛍️', dot: '#8c68e0', bg: '#efeaff', bd: '#523494', lot: 'rgba(140,104,224,.15)' },
  'thien-nhien':{ id: 'thien-nhien',ten: 'Thiên nhiên',ic: '🌿', dot: '#4eb864', bg: '#e6f7e8', bd: '#266832', lot: 'rgba(78,184,100,.15)' },
  'nong-trai':  { id: 'nong-trai',  ten: 'Nông trại',  ic: '🌾', dot: '#c47b3b', bg: '#f7ebd9', bd: '#6e3d16', lot: 'rgba(196,123,59,.17)' }
};

// Ánh xạ khu → nhóm 5 vùng
const V64M_ZONE_GRP = {
  gate: 'hoc-tap', attend: 'hoc-tap', rubik: 'hoc-tap', rubikyard: 'hoc-tap', chess: 'hoc-tap',
  music: 'hoc-tap', elec: 'hoc-tap', office: 'hoc-tap', hall: 'hoc-tap', library: 'hoc-tap',
  academy: 'hoc-tap', v51t: 'hoc-tap', 'v83f-thu-vien': 'hoc-tap',
  field: 'the-thao', basket: 'the-thao', patin: 'the-thao', skate: 'the-thao', ski: 'the-thao',
  bpad: 'the-thao', stadium: 'the-thao', pool: 'the-thao', archery: 'the-thao', gym: 'the-thao',
  arena: 'the-thao', kart: 'the-thao', 'v83f-be-boi': 'the-thao', 'v83f-playground': 'the-thao',
  shopst: 'pho', pstreet: 'pho', houses: 'pho', dalat: 'pho', hall2p: 'pho', plaza: 'pho',
  'v83f-market': 'pho', 'v83f-busstop': 'pho', 'v83f-culture': 'pho', 'v83f-cho-dem': 'pho',
  'v83f-san-bay-giay': 'pho', v52mall: 'pho', v52street: 'pho', v52village: 'pho',
  v52br0: 'pho', v52br1: 'pho', v57pAp: 'pho', v73aBig: 'pho', navy: 'pho', v53c: 'pho',
  rubikpark: 'thien-nhien', giantchess: 'thien-nhien', pond: 'thien-nhien', flowerfield: 'thien-nhien',
  garden: 'thien-nhien', picnic: 'thien-nhien', lotus: 'thien-nhien', lake: 'thien-nhien',
  forest: 'thien-nhien', zen: 'thien-nhien', botanic: 'thien-nhien', art: 'thien-nhien',
  beach: 'thien-nhien', 'v83f-vuon-thu': 'thien-nhien', 'v83f-nha-cay': 'thien-nhien',
  v66t: 'thien-nhien', v52river: 'thien-nhien', v52camp: 'thien-nhien', v52hill: 'thien-nhien',
  v52beach: 'thien-nhien', v52flowers: 'thien-nhien',
  farm: 'nong-trai', gardenbuy: 'nong-trai', 'v83f-nong-trai-dao': 'nong-trai', v52rice: 'nong-trai'
};

// Ánh xạ khu → [tờ atlas Flow, tên sprite] (mỗi khu 1 sprite tiêu biểu)
const V64M_SPR_MAP = {
  gate: ['attend', 'cong-truong'],
  attend: ['attend', 'ban-diem-danh'],
  rubik: ['rubik', 'rubik-3x3'],
  rubikyard: ['rubikyard', 'rubik-khong-lo'],
  chess: ['chess', 'ban-co-go-2-ghe'],
  music: ['music', 'dan-piano'],
  elec: ['elec', 'robot'],
  office: ['office', 'ban-may-tinh'],
  hall: ['hall', 'san-khau-man-do'],
  library: ['thu-vien', 'ke-sach-cao'],
  academy: ['rubik', 'tu-cup-kinh'],
  v51t: ['elec', 'may-in-3d'],
  'v83f-thu-vien': ['thu-vien', 'cong-go-thu-vien'],
  field: ['field', 'khung-thanh'],
  basket: ['basket', 'cot-ro'],
  patin: ['patin', 'giay-patin-do'],
  skate: ['skate', 'van-truot-do'],
  ski: ['ski', 'nha-go-tuyet'],
  bpad: ['bpad', 'khinh-khi-cau-do-vang'],
  stadium: ['field', 'khan-dai-go'],
  pool: ['be-boi', 'phao-tron-hong'],
  archery: ['san-bay-giay', 'bien-dich-tron'],
  gym: ['v85-choi', 'xa-kep'],
  arena: ['rubikyard', 'buc-trao-giai'],
  kart: ['busstop', 'xe-buyt-cheo'],
  'v83f-be-boi': ['be-boi', 'be-boi-chinh'],
  'v83f-playground': ['v85-choi', 'cau-tuot'],
  shopst: ['houses', 'cua-hang'],
  pstreet: ['houses', 'nha-xanh-duong'],
  houses: ['houses', 'nha-do'],
  dalat: ['dalat', 'quan-ca-phe'],
  hall2p: ['picnic', 'ban-picnic'],
  plaza: ['culture', 'trong-dai'],
  'v83f-market': ['market', 'nha-cho'],
  'v83f-busstop': ['busstop', 'nha-cho-xe-buyt'],
  'v83f-culture': ['culture', 'nha-ngoi'],
  'v83f-cho-dem': ['cho-dem', 'gian-hang-do-vang'],
  'v83f-san-bay-giay': ['san-bay-giay', 'may-bay-trang'],
  v52mall: ['houses', 'cua-hang'],
  v52street: ['cho-dem', 'day-den-long'],
  v52village: ['dalat', 'nha-vang'],
  v52br0: ['lotus', 'cau-van'],
  v52br1: ['pond', 'cau-go-cong'],
  v57pAp: ['san-bay-giay', 'be-phong-go'],
  v73aBig: ['san-bay-giay', 'may-bay-xanh'],
  navy: ['lake', 'ca-no'],
  rubikpark: ['rubikpark', 'rubik-khong-lo-tren-be'],
  giantchess: ['giantchess', 'vua-trang'],
  pond: ['pond', 'nha-san-cau-ca'],
  flowerfield: ['flowerfield', 'coi-xay-gio'],
  garden: ['garden', 'nha-kinh'],
  picnic: ['picnic', 'leu-tam-giac'],
  lotus: ['lotus', 'hoa-sen'],
  lake: ['lake', 'leu-do'],
  forest: ['nature', 'cay-thong'],
  zen: ['nature', 'den-da'],
  botanic: ['nature', 'cay-anh-dao'],
  art: ['art', 'gia-ve-tranh'],
  beach: ['be-boi', 'ghe-nam-du-do'],
  'v83f-vuon-thu': ['vuon-thu', 'huou-sao-dung'],
  'v83f-nha-cay': ['nha-cay', 'nha-go-tren-cay'],
  v66t: ['nature', 'cay-da'],
  v52river: ['nature', 'thac-nuoc-nho'],
  v52camp: ['lake', 'lua-trai'],
  v52hill: ['nature', 'hang-da'],
  v52beach: ['nature', 'cay-dua'],
  v52flowers: ['flowerfield', 'luong-huong-duong'],
  farm: ['farm', 'chuong-do'],
  gardenbuy: ['farm', 'luong-ca-rot'],
  'v83f-nong-trai-dao': ['farm', 'coi-xay-nuoc'],
  v52rice: ['farm', 'dong-rom']
};

// ---------- 1. Bảng màu giấy pixel ấm theo mùa ----------
function v64mPalette(){
  const se = typeof season === 'string' ? season : 'ha';
  const P = {
    xuan: {
      seaDeep: '#3b8792', sea: '#5ab8b4', seaShore: '#8ad6cc',
      sand: '#f6ebd0', grass: '#81c766', grass2: '#6fb656',
      road: '#f2e1ba', path: '#e5d1a3', water: '#4bb6d6',
      ink: '#5a3a1e', inkSoft: '#7b5530', rice: '#a6cc5c', hill: '#68a852', accent: '#ff9fc0'
    },
    ha: {
      seaDeep: '#2e8094', sea: '#4ab6bc', seaShore: '#83dcd8',
      sand: '#faf0d6', grass: '#6dbc50', grass2: '#5cab42',
      road: '#f4e3bc', path: '#e6d3a6', water: '#39b2db',
      ink: '#5a3a1e', inkSoft: '#7b5530', rice: '#88be4b', hill: '#549b44', accent: '#ffd23f'
    },
    thu: {
      seaDeep: '#366d7e', sea: '#569ea0', seaShore: '#8bc1bd',
      sand: '#eee0c0', grass: '#bfb45a', grass2: '#aa9e4b',
      road: '#ebd6ad', path: '#ddc597', water: '#4798b4',
      ink: '#5a3a1e', inkSoft: '#7b5530', rice: '#dfaa3f', hill: '#9b7c3b', accent: '#e07a32'
    },
    dong: {
      seaDeep: '#406277', sea: '#6c97a5', seaShore: '#9ec0c8',
      sand: '#ebe7dc', grass: '#d6e2e6', grass2: '#c2d2d9',
      road: '#e7decb', path: '#d8ceb8', water: '#78b3cc',
      ink: '#5a3a1e', inkSoft: '#7a6450', rice: '#b4c2c8', hill: '#b3c5ce', accent: '#90caf9'
    }
  };
  return P[se] || P.ha;
}

function v64mHash(i, j){
  let h = (i*374761393 + j*668265263) | 0;
  h = (h ^ (h >>> 13))*1274126177 | 0;
  return ((h ^ (h >>> 16)) >>> 0)/4294967296;
}

function v64mXY(p){
  if(!p || p.x == null) return [0, 0];
  const x = (typeof v46Raw === 'function' && v46Raw(p.x)) ? p.x - V46E : p.x;
  return [x, p.y];
}

function v64mPlaceId(p){
  if(!p) return '';
  if(p.k === 'v53c'){
    if(/cứu hỏa/i.test(p.name)) return 'v53c:fire';
    if(/cảnh sát/i.test(p.name)) return 'v53c:police';
    return 'v53c:tower81';
  }
  return p.k || '';
}

function v64mGroupOf(p){
  const id = v64mPlaceId(p);
  if(V64M_ZONE_GRP[id]) return V64M_GRP[V64M_ZONE_GRP[id]];
  if(id.startsWith('v53c')) return V64M_GRP.pho;
  if(p.cat === 'school') return V64M_GRP['hoc-tap'];
  if(p.cat === 'sport') return V64M_GRP['the-thao'];
  if(p.cat === 'shop' || p.cat === 'home') return V64M_GRP.pho;
  return V64M_GRP['thien-nhien'];
}

function v64mKey(){
  const se = typeof season === 'string' ? season : 'ha';
  let s = se + '|' + (typeof V52W === 'object' && V52W.on ? 1 : 0) + '|' + (typeof V55S === 'object' && V55S.isl ? V55S.isl.length : 0);
  if(typeof V46 === 'object' && V46.Z){
    for(let i = 0; i < V46.Z.length; i++){
      const n = V46.Z[i].n;
      if(n) s += ',' + (n.x0 | 0) + ':' + (n.y0 | 0);
    }
  }
  return s;
}

// Cho phép đợt Flow sau này chỉ thay lớp nền minh hoạ
V64M.setBg = function(srcOrImg){
  if(!srcOrImg){ V64M.illus.ready = false; V64M.illus.img = null; return; }
  if(typeof srcOrImg === 'string'){
    V64M.illus.src = srcOrImg;
    const im = new Image();
    im.onload = () => { V64M.illus.img = im; V64M.illus.ready = true; };
    im.src = srcOrImg;
  } else {
    V64M.illus.img = srcOrImg;
    V64M.illus.ready = true;
  }
};

// ---------- 2. Nướng nền bản đồ giấy pixel ấm 1 lần ----------
function v64mBuild(){
  if(!V64M.on || typeof V46L === 'undefined') return;
  const key = v64mKey();
  if(key === V64M.key && V64M.bgCv) return;
  const t0 = performance.now();

  const X = typeof V55S === 'object' ? V55S : { on: false };
  const on = !!X.on;
  const BX0 = on ? X.X0 : 0, BY0 = on ? X.Y0 : 0;
  const BX1 = on ? X.X1 : V46L.W, BY1 = on ? X.Y1 : V46L.H;
  const SPAN = Math.max(BX1 - BX0, BY1 - BY0);
  const SZ = 2240;
  const S = SZ / SPAN;

  const cv = V64M.bgCv || document.createElement('canvas');
  cv.width = SZ; cv.height = SZ;
  const g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;

  const ncv = V64M.nightCv || document.createElement('canvas');
  ncv.width = SZ; ncv.height = SZ;
  const ng = ncv.getContext('2d');
  ng.imageSmoothingEnabled = false;
  ng.clearRect(0, 0, SZ, SZ);

  const pal = v64mPalette();
  const px = x => (x - BX0)*S;
  const py = y => (y - BY0)*S;
  const pr = r => r*S;
  const winLit = (wx, wy, ww, wh) => {
    const x = Math.round(px(wx)), y = Math.round(py(wy));
    const w = Math.max(4, Math.round(ww*S)), h = Math.max(3, Math.round(wh*S));
    ng.fillStyle = 'rgba(255,196,64,.36)';
    ng.fillRect(x - 3, y - 3, w + 6, h + 6);
    ng.fillStyle = 'rgba(255,220,108,.65)';
    ng.fillRect(x - 1, y - 1, w + 2, h + 2);
    ng.fillStyle = '#fff0a8';
    ng.fillRect(x, y, w, h);
  };

  // 2.1 Biển nền + lưới giấy cổ + sóng pixel
  g.fillStyle = pal.seaDeep;
  g.fillRect(0, 0, SZ, SZ);
  // vòng nước chuyển dần quanh thế giới
  const L = V46L, cx = px(L.CX), cy = py(L.CY);
  g.fillStyle = pal.sea;
  g.beginPath(); g.arc(cx, cy, pr(on ? 13600 : L.ISLAND + 1800), 0, Math.PI*2); g.fill();
  g.fillStyle = pal.seaShore;
  g.beginPath(); g.arc(cx, cy, pr(L.ISLAND + 420), 0, Math.PI*2); g.fill();

  // lưới toạ độ bản đồ giấy dịu nhẹ
  g.strokeStyle = 'rgba(90,58,30,.08)';
  g.lineWidth = 1;
  g.beginPath();
  for(let k = 110; k < SZ; k += 178){
    g.moveTo(k + .5, 0); g.lineTo(k + .5, SZ);
    g.moveTo(0, k + .5); g.lineTo(SZ, k + .5);
  }
  g.stroke();

  // sóng nhỏ pixel trên mặt biển
  g.fillStyle = 'rgba(255,248,230,.28)';
  for(let j = 16; j < SZ - 16; j += 28){
    for(let i = 16; i < SZ - 16; i += 28){
      const h = v64mHash(i, j);
      if(h < 0.14){
        g.fillRect(i, j, 3, 1);
        g.fillRect(i + 3, j - 1, 3, 1);
        g.fillRect(i + 6, j, 2, 1);
      }
    }
  }

  // 2.2 Đất liền vành đai V52W (nếu bật)
  const main = typeof v55sMain === 'function' && v55sMain();
  if(main){
    const traceMain = (offIn, offOut) => {
      g.beginPath();
      for(let i = 0; i <= 360; i++){
        const a = i/360*Math.PI*2, r = v52wRout(a) + offOut;
        const x = cx + Math.cos(a)*pr(r), y = cy + Math.sin(a)*pr(r);
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.closePath();
      for(let i = 360; i >= 0; i--){
        const a = i/360*Math.PI*2, r = v52wRin(a) + offIn;
        const x = cx + Math.cos(a)*pr(r), y = cy + Math.sin(a)*pr(r);
        i === 360 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.closePath();
    };
    // nước nông quanh đất liền
    g.fillStyle = pal.seaShore;
    traceMain(-320, 320);
    g.fill('evenodd');
    // bờ cát đất liền + viền nâu 1 px
    g.fillStyle = pal.sand;
    traceMain(0, 0);
    g.fill('evenodd');
    g.strokeStyle = pal.ink;
    g.lineWidth = 1;
    g.stroke();
    // cỏ đất liền + viền nâu mềm
    g.fillStyle = pal.grass;
    traceMain(170, -170);
    g.fill('evenodd');
    g.strokeStyle = pal.inkSoft;
    g.lineWidth = 1;
    g.stroke();

    // sông Bạc
    if(V52W.river && V52W.river.length > 1){
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath();
      V52W.river.forEach(([x, y], i) => i ? g.lineTo(px(x), py(y)) : g.moveTo(px(x), py(y)));
      g.strokeStyle = pal.ink; g.lineWidth = Math.max(4, pr(130)); g.stroke();
      g.strokeStyle = pal.water; g.lineWidth = Math.max(2, pr(104)); g.stroke();
    }

    // đồng lúa V52W
    (V52W.fields || []).forEach(f => {
      const x = Math.round(px(f.x0)), y = Math.round(py(f.y0));
      const w = Math.max(4, Math.round((f.x1 - f.x0)*S)), h = Math.max(3, Math.round((f.y1 - f.y0)*S));
      g.fillStyle = pal.rice; g.fillRect(x, y, w, h);
      g.strokeStyle = pal.inkSoft; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1);
    });

    // đồi Mây đồng mức
    (V52W.hills || []).forEach(hl => {
      const n = hl.n || 3;
      for(let k = 0; k < n; k++){
        const sc = 1 - k*(0.7/n);
        g.fillStyle = k % 2 ? pal.hill : pal.grass2;
        g.beginPath(); g.ellipse(px(hl.x), py(hl.y), pr(hl.rx*sc), pr(hl.ry*sc), 0, 0, Math.PI*2); g.fill();
        g.strokeStyle = pal.inkSoft; g.lineWidth = 1; g.stroke();
      }
    });

    // cánh đồng hoa Gió (ô vườn pastel có viền nâu 1 px)
    (V52W.flowers || []).forEach((fl, idx) => {
      const fx = Math.round(px(fl.x)), fy = Math.round(py(fl.y));
      const fw = Math.max(4, Math.round(fl.w*S)), fh = Math.max(3, Math.round(fl.h*S));
      g.fillStyle = ['#f3b5c8', '#f5dd86', '#cbb6ef', '#f2b896', '#eb9ec0'][idx % 5];
      g.fillRect(fx, fy, fw, fh);
      g.strokeStyle = pal.inkSoft; g.lineWidth = 1; g.strokeRect(fx + .5, fy + .5, fw - 1, fh - 1);
    });

    // đường đất liền
    g.lineCap = 'round'; g.lineJoin = 'round';
    (V52W.lines || []).forEach(l => {
      if(l.k === 'walk' || l.k === 'bridge' || !l.P || l.P.length < 2) return;
      g.beginPath();
      l.P.forEach(([x, y], i) => i ? g.lineTo(px(x), py(y)) : g.moveTo(px(x), py(y)));
      if(l.closed) g.closePath();
      const lw = Math.max(2, pr(l.w || 44));
      g.strokeStyle = pal.ink; g.lineWidth = lw + 2; g.stroke();
      g.strokeStyle = pal.road; g.lineWidth = lw; g.stroke();
    });

    // làng, TTTM, nhà đất liền + cửa sổ sáng ban đêm
    if(V52W.A && V52W.A.mall){
      const M = V52W.A.mall;
      const mx = Math.round(px(M.x0)), my = Math.round(py(M.y0)), mw = Math.round((M.x1 - M.x0)*S), mh = Math.round((M.y1 - M.y0)*S);
      g.fillStyle = '#e79e54'; g.fillRect(mx, my, mw, mh);
      g.strokeStyle = pal.ink; g.lineWidth = 1; g.strokeRect(mx + .5, my + .5, mw - 1, mh - 1);
      for(let xx = M.x0 + 120; xx < M.x1 - 80; xx += 200) winLit(xx, (M.y0 + M.y1)/2, 60, 60);
    }
    (V52W.houses || []).forEach(h => {
      const hx = Math.round(px(h.x - 66)), hy = Math.round(py(h.y - 90));
      g.fillStyle = '#d46b4b'; g.fillRect(hx, hy, 8, 6);
      g.strokeStyle = pal.ink; g.lineWidth = 1; g.strokeRect(hx + .5, hy + .5, 7, 5);
      winLit(h.x - 20, h.y - 45, 40, 40);
    });
  }

  // 2.3 Các đảo nhỏ ngoài khơi V55S
  (X.isl || []).forEach(s => {
    const sx = px(s.x), sy = py(s.y), sr = Math.max(5, pr(s.r));
    if(s.k === 'isle' || s.k === 'plane'){
      g.fillStyle = pal.seaShore; g.beginPath(); g.arc(sx, sy, sr + 3, 0, Math.PI*2); g.fill();
      g.fillStyle = pal.sand; g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI*2); g.fill();
      g.strokeStyle = pal.ink; g.lineWidth = 1; g.stroke();
      g.fillStyle = pal.grass; g.beginPath(); g.arc(sx, sy, Math.max(2, sr*0.72), 0, Math.PI*2); g.fill();
      if(s.k === 'plane'){
        g.fillStyle = '#d9d3c3'; g.fillRect(Math.round(sx - sr*0.5), Math.round(sy - 2), Math.round(sr), 4);
      }
      if(s.light) winLit(s.x - 25, s.y - 25, 50, 50);
    } else if(s.k === 'rock'){
      g.fillStyle = '#8b7b6b'; g.fillRect(Math.round(sx - 2), Math.round(sy - 2), 4, 4);
      g.strokeStyle = pal.ink; g.lineWidth = 1; g.strokeRect(Math.round(sx - 2) + .5, Math.round(sy - 2) + .5, 3, 3);
    } else {
      g.fillStyle = 'rgba(130,224,210,.55)'; g.fillRect(Math.round(sx - 2), Math.round(sy - 2), 4, 3);
    }
  });

  // 2.4 ĐẢO CHÍNH V46L (đảo r 5200, cỏ 4700, viền nâu 1 px)
  // Cát bờ đảo
  g.fillStyle = pal.sand;
  g.beginPath(); g.arc(cx, cy, pr(L.ISLAND), 0, Math.PI*2); g.fill();
  g.strokeStyle = pal.ink; g.lineWidth = 1; g.stroke();
  // Bãi cỏ đảo
  g.fillStyle = pal.grass;
  g.beginPath(); g.arc(cx, cy, pr(L.GRASS), 0, Math.PI*2); g.fill();
  g.strokeStyle = pal.inkSoft; g.lineWidth = 1; g.stroke();

  // Vân cỏ pixel dịu (kẹp trong vòng cỏ)
  g.save();
  g.beginPath(); g.arc(cx, cy, pr(L.GRASS - 40), 0, Math.PI*2); g.clip();
  for(let y = L.CY - L.GRASS; y <= L.CY + L.GRASS; y += 260){
    for(let x = L.CX - L.GRASS; x <= L.CX + L.GRASS; x += 260){
      const h = v64mHash(x | 0, y | 0);
      if(h < 0.22){
        g.fillStyle = pal.grass2;
        g.fillRect(Math.round(px(x)), Math.round(py(y)), 3, 2);
      } else if(h > 0.94){
        g.fillStyle = pal.accent;
        g.fillRect(Math.round(px(x)), Math.round(py(y)), 2, 2);
      }
    }
  }
  g.restore();

  // Vịnh bến tàu phía Bắc (V46.ZI.harbor)
  if(typeof V46 === 'object' && V46.ZI && V46.ZI.harbor){
    const hb = V46.ZI.harbor.n;
    const hx = Math.round(px(hb.x0)), hy = Math.round(py(hb.y0));
    const hw = Math.round((hb.x1 - hb.x0)*S), hh = Math.round((hb.y1 - hb.y0)*S);
    g.fillStyle = pal.sea; g.fillRect(hx, hy, hw, hh);
    g.strokeStyle = pal.ink; g.lineWidth = 1; g.strokeRect(hx + .5, hy + .5, hw - 1, hh - 1);
    // cầu tàu gỗ
    g.fillStyle = '#c4864b'; g.fillRect(Math.round(hx + hw*0.36), hy + 2, 4, Math.max(6, Math.round(hh*0.55)));
    winLit(hb.x0 + 180, hb.y1 - 80, 40, 40);
  }

  // Hồ / Đầm sen / Hồ câu / Hồ bơi trên đảo
  const drawWaterEll = (x, y, rx, ry) => {
    g.fillStyle = pal.water;
    g.beginPath(); g.ellipse(px(x), py(y), Math.max(3, pr(rx)), Math.max(2, pr(ry)), 0, 0, Math.PI*2); g.fill();
    g.strokeStyle = pal.ink; g.lineWidth = 1; g.stroke();
  };
  if(typeof V46 === 'object' && V46.ZI){
    if(V46.ZI.lake && typeof LAKE === 'object'){
      const c = v46N(V46.ZI.lake, LAKE.cx, LAKE.cy);
      drawWaterEll(c[0], c[1], LAKE.rx, LAKE.ry);
    }
    if(V46.ZI.lotus && typeof LOTUS === 'object'){
      const c = v46N(V46.ZI.lotus, LOTUS.cx, LOTUS.cy);
      drawWaterEll(c[0], c[1], LOTUS.rx, LOTUS.ry);
    }
    if(V46.ZI.pond){
      const n = V46.ZI.pond.nr;
      drawWaterEll((n.x0 + n.x1)/2, (n.y0 + n.y1)/2, (n.x1 - n.x0)*0.36, (n.y1 - n.y0)*0.34);
    }
    if(V46.ZI.pool){
      const n = V46.ZI.pool.nr;
      const x = Math.round(px(n.x0 + 30)), y = Math.round(py(n.y0 + 30));
      const w = Math.max(6, Math.round((n.x1 - n.x0 - 60)*S)), h = Math.max(4, Math.round((n.y1 - n.y0 - 60)*S));
      g.fillStyle = pal.water; g.fillRect(x, y, w, h);
      g.strokeStyle = pal.ink; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1);
    }
  }
  if(typeof v83fRect === 'function'){
    const bb = v83fRect('be-boi');
    if(bb){
      const x = Math.round(px(bb.x0 + 40)), y = Math.round(py(bb.y0 + 40));
      const w = Math.max(6, Math.round((bb.x1 - bb.x0 - 80)*S)), h = Math.max(4, Math.round((bb.y1 - bb.y0 - 80)*S));
      g.fillStyle = pal.water; g.fillRect(x, y, w, h);
      g.strokeStyle = pal.ink; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1);
    }
  }

  // 2.5 Vòng đường φ + 8 đường hướng tâm + lối rẽ vào khu (viền nâu 1 px)
  const islandLines = (typeof V52W === 'object' && V52W.isle) ? V52W.isle : (typeof V46R === 'object' && V46R.lines) || [];
  g.lineCap = 'round'; g.lineJoin = 'round';
  // Vòng chuẩn V46L + 8 đường hướng tâm nếu V46R chưa có đủ
  if(L.roads && L.roads.rings){
    const R1 = L.roads.rings[L.roads.rings.length - 1];
    g.strokeStyle = pal.inkSoft; g.lineWidth = Math.max(2, pr(L.roads.width*0.62) + 2);
    for(let k = 0; k < L.roads.radials; k++){
      const a = -Math.PI/2 + k*2.39996;
      g.beginPath(); g.moveTo(cx + Math.cos(a)*pr(280), cy + Math.sin(a)*pr(280)); g.lineTo(cx + Math.cos(a)*pr(R1), cy + Math.sin(a)*pr(R1)); g.stroke();
    }
    g.strokeStyle = pal.path; g.lineWidth = Math.max(1.5, pr(L.roads.width*0.62));
    for(let k = 0; k < L.roads.radials; k++){
      const a = -Math.PI/2 + k*2.39996;
      g.beginPath(); g.moveTo(cx + Math.cos(a)*pr(280), cy + Math.sin(a)*pr(280)); g.lineTo(cx + Math.cos(a)*pr(R1), cy + Math.sin(a)*pr(R1)); g.stroke();
    }
  }
  // Đường thật từ V46R.lines (vòng φ, hướng tâm uốn né khu, nhánh vào từng khu)
  islandLines.forEach(l => {
    if(!l.P || l.P.length < 2) return;
    g.beginPath();
    l.P.forEach(([x, y], i) => i ? g.lineTo(px(x), py(y)) : g.moveTo(px(x), py(y)));
    if(l.closed) g.closePath();
    const lw = Math.max(1.8, pr(l.w || L.roads.width));
    g.strokeStyle = pal.ink; g.lineWidth = lw + 2; g.stroke();
    g.strokeStyle = l.k === 'spoke' ? pal.path : pal.road; g.lineWidth = lw; g.stroke();
  });

  // Quảng trường Cổng trường trung tâm
  const gx = px(L.CX + L.GATE[0]), gy = py(L.CY + L.GATE[1]);
  g.fillStyle = pal.road; g.beginPath(); g.arc(gx, gy, Math.max(6, pr(300)), 0, Math.PI*2); g.fill();
  g.strokeStyle = pal.ink; g.lineWidth = 1; g.stroke();
  g.fillStyle = pal.path; g.beginPath(); g.arc(gx, gy, Math.max(3, pr(300/V64M_PHI)), 0, Math.PI*2); g.fill();

  // 2.6 Cầu V52W nối đảo <-> đất liền (viền nâu 1 px)
  if(main && V52W.bridges){
    V52W.bridges.forEach(b => {
      if(!b.P || b.P.length < 2) return;
      g.beginPath();
      b.P.forEach(([x, y], i) => i ? g.lineTo(px(x), py(y)) : g.moveTo(px(x), py(y)));
      const bw = Math.max(4, pr(b.w || 52));
      g.lineCap = 'butt';
      g.strokeStyle = '#4a2f14'; g.lineWidth = bw + 2; g.stroke();
      g.strokeStyle = '#c88d52'; g.lineWidth = bw; g.stroke();
      g.strokeStyle = 'rgba(255,235,190,.55)'; g.lineWidth = Math.max(1, bw*0.26);
      g.setLineDash([2, 3]); g.stroke(); g.setLineDash([]);
    });
  }

  // 2.7 Ô khu + khối nhà pixel thu nhỏ + cửa sổ sáng ban đêm
  const drawParcel = (id, x0, y0, x1, y1, grp) => {
    const x = Math.round(px(x0)), y = Math.round(py(y0));
    const w = Math.max(6, Math.round((x1 - x0)*S)), h = Math.max(5, Math.round((y1 - y0)*S));
    g.fillStyle = grp.lot; g.fillRect(x, y, w, h);
    g.strokeStyle = pal.inkSoft; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1);
    // mái nhà nhỏ tượng trưng ở giữa lô + cửa sổ sáng ban đêm
    if(w >= 10 && h >= 8){
      const rw = Math.max(5, Math.round(w*0.52)), rh = Math.max(4, Math.round(h*0.42));
      const rx = Math.round(x + (w - rw)/2), ry = Math.round(y + (h - rh)/2);
      g.fillStyle = grp.bg; g.fillRect(rx, ry, rw, rh);
      g.strokeStyle = pal.ink; g.lineWidth = 1; g.strokeRect(rx + .5, ry + .5, rw - 1, rh - 1);
      g.fillStyle = grp.dot; g.fillRect(rx + 1, ry + 1, Math.max(2, rw - 2), Math.max(1, Math.round(rh*0.35)));
      const cx0 = (x0 + x1)/2, cy0 = (y0 + y1)/2;
      winLit(x0 + (x1 - x0)*0.24, cy0 + (y1 - y0)*0.16, 56, 46);
      if(w > 14) winLit(x1 - (x1 - x0)*0.28, cy0 - (y1 - y0)*0.16, 56, 46);
    }
  };
  if(typeof V46 === 'object' && V46.Z){
    V46.Z.forEach(z => {
      if(z.flip || !z.nr) return;
      const grp = V64M_GRP[V64M_ZONE_GRP[z.id] || 'thien-nhien'] || V64M_GRP['thien-nhien'];
      drawParcel(z.id, z.nr.x0, z.nr.y0, z.nr.x1, z.nr.y1, grp);
    });
  }
  if(typeof V83F === 'object' && V83F.khu && typeof v83fRect === 'function'){
    for(const id in V83F.khu){
      if(typeof v83fZone === 'function' && v83fZone(id)) continue;
      const r = v83fRect(id); if(!r) continue;
      const grp = V64M_GRP[V64M_ZONE_GRP['v83f-' + id] || 'pho'] || V64M_GRP.pho;
      drawParcel(id, r.x0, r.y0, r.x1, r.y1, grp);
    }
  }
  if(typeof v51tGeo === 'function'){
    try { const G = v51tGeo(); drawParcel('v51t', G.x0, G.y0, G.x1, G.y1, V64M_GRP['hoc-tap']); } catch(e){}
  }
  if(typeof v53cIds === 'function' && typeof v53cGeo === 'function'){
    try { v53cIds().forEach(id => { const G = v53cGeo(id); drawParcel('v53c', G.x0, G.y0, G.x1, G.y1, V64M_GRP.pho); }); } catch(e){}
  }
  if(typeof V57P === 'object' && V57P.A && V57P.A.term){
    const t = V57P.A.term;
    drawParcel('v57pAp', t[0], t[1], t[2], t[3], V64M_GRP.pho);
  }
  if(typeof v66tGeo === 'function'){
    try { const G = v66tGeo(); drawParcel('v66t', G.bx - 220, G.by - 260, G.bx + 220, G.by + 160, V64M_GRP['thien-nhien']); } catch(e){}
  }

  // Nạp ảnh bản đồ minh hoạ Flow nếu atlas đã khai "_nen":{"ban-do":1}
  if(!V64M.illus.ready && !V64M.illus.src && typeof V83F === 'object' && V83F.nen && V83F.nen['ban-do']){
    V64M.setBg('assets/art-v84/nen/ban-do.png');
  }

  V64M.bgCv = cv;
  V64M.nightCv = ncv;
  V64M.key = key;
  V64M.dbg.bakeMs = Math.round((performance.now() - t0)*10)/10;
  V64M.dbg.size = SZ;
}

function v64mReady(){
  return V64M.on && (!!V64M.bgCv || V64M.illus.ready);
}

// ---------- 3. Nền bản đồ lớn + đêm dịu + cửa sổ sáng ----------
function v64mBg(g, x0, y0, x1, y1){
  if(!v64mReady()) return V64M.bg0(g, x0, y0, x1, y1);
  const X = typeof V55S === 'object' ? V55S : { on: false };
  const on = !!X.on;
  const BX0 = on ? X.X0 : 0, BY0 = on ? X.Y0 : 0;
  const BX1 = on ? X.X1 : V46L.W, BY1 = on ? X.Y1 : V46L.H;
  const SPAN = Math.max(BX1 - BX0, BY1 - BY0);
  const pal = v64mPalette();

  g.fillStyle = pal.seaDeep;
  g.fillRect(x0, y0, x1 - x0, y1 - y0);

  const im = V64M.illus.ready && V64M.illus.img ? V64M.illus.img : V64M.bgCv;
  if(im){
    const kx = im.width / SPAN, ky = im.height / SPAN;
    const ax = Math.max(BX0, x0), ay = Math.max(BY0, y0);
    const bx = Math.min(BX0 + SPAN, x1), by = Math.min(BY0 + SPAN, y1);
    g.imageSmoothingEnabled = false;
    if(bx > ax && by > ay){
      g.drawImage(im, (ax - BX0)*kx, (ay - BY0)*ky, (bx - ax)*kx, (by - ay)*ky, ax, ay, bx - ax, by - ay);
    }
  }

  // Đêm tối dịu + cửa sổ sáng ấm (nướng sẵn trong nightCv → 1 lần drawImage)
  let dl = 0;
  try { dl = typeof lightLevel === 'function' ? lightLevel() : 0; } catch(e){}
  if(dl > 0.05){
    g.fillStyle = `rgba(14,18,46,${Math.min(0.56, dl*0.64).toFixed(3)})`;
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
    if(V64M.nightCv){
      const nim = V64M.nightCv;
      const kx = nim.width / SPAN, ky = nim.height / SPAN;
      const ax = Math.max(BX0, x0), ay = Math.max(BY0, y0);
      const bx = Math.min(BX0 + SPAN, x1), by = Math.min(BY0 + SPAN, y1);
      if(bx > ax && by > ay){
        const ga = g.globalAlpha;
        g.globalAlpha = Math.min(1, dl*1.45);
        g.drawImage(nim, (ax - BX0)*kx, (ay - BY0)*ky, (bx - ax)*kx, (by - ay)*ky, ax, ay, bx - ax, by - ay);
        g.globalAlpha = ga;
      }
    }
  }

  if(on) try { v55sMapShips(g); } catch(e){}
}

// ---------- 4. Icon Flow thu nhỏ nearest cho từng khu ----------
function v64mGetSheet(name){
  if(typeof V83F === 'object' && V83F.img && V83F.img[name]) return V83F.img[name];
  const st = V64M.sheets[name];
  if(st) return st.img || null;
  if(typeof V83F !== 'object' || !V83F.at || !V83F.at[name]) return null;
  const rec = V64M.sheets[name] = { img: null, loading: true };
  const im = new Image();
  im.onload = () => {
    rec.img = im; rec.loading = false;
    if(V83F.img && !V83F.img[name]) V83F.img[name] = im;
    for(const k in V64M.icons) if(V64M.icons[k] && V64M.icons[k].sheet === name) delete V64M.icons[k];
  };
  im.onerror = () => { rec.loading = false; };
  im.src = (V83F.dir || 'assets/art-v83/') + name + '.png';
  return null;
}

function v64mIcon(p){
  const id = v64mPlaceId(p);
  if(V64M.icons[id] && V64M.icons[id].cv) return V64M.icons[id].cv;
  if(typeof V83F !== 'object' || !V83F.at || !V83F.on) return null;

  let pair = V64M_SPR_MAP[id];
  if(!pair && id.startsWith('v83f-')){
    const raw = id.slice(5);
    if(V83F.at[raw]){
      const ks = Object.keys(V83F.at[raw].spr || {});
      if(ks.length) pair = [raw, ks[0]];
    }
  }
  if(!pair && V83F.at[id]){
    const ks = Object.keys(V83F.at[id].spr || {});
    if(ks.length) pair = [id, ks[0]];
  }
  if(!pair) return null;

  const [sheet, sprKey] = pair;
  const A = V83F.at[sheet];
  const q = A && A.spr && A.spr[sprKey];
  if(!q) return null;
  const im = v64mGetSheet(sheet);
  if(!im){
    V64M.icons[id] = { sheet, cv: null };
    return null;
  }

  // Thu nhỏ nearest vào ô 22×22 + viền nâu 1 px
  const BOX = 24, PAD = 2, maxS = BOX - PAD*2;
  const scale = Math.min(1, maxS / Math.max(q[2], q[3]));
  const dw = Math.max(6, Math.round(q[2]*scale)), dh = Math.max(6, Math.round(q[3]*scale));
  const c = document.createElement('canvas');
  c.width = BOX; c.height = BOX;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  const dx = Math.round((BOX - dw)/2), dy = Math.round((BOX - dh)/2);
  g.drawImage(im, q[0], q[1], q[2], q[3], dx, dy, dw, dh);
  V64M.icons[id] = { sheet, cv: c };
  return c;
}

// ---------- 5. Lớp thông tin sống: Lễ hội hôm nay, NPC có việc, Cây chín, Thùng bán ----------
function v64mZoneCenter(khu){
  if(!khu) return null;
  if(typeof V46 === 'object' && V46.ZI && V46.ZI[khu]){
    const n = V46.ZI[khu].nr || V46.ZI[khu].n;
    if(n) return [(n.x0 + n.x1)/2, (n.y0 + n.y1)/2];
  }
  if(typeof v83fRect === 'function'){
    const r = v83fRect(khu);
    if(r) return [(r.x0 + r.x1)/2, (r.y0 + r.y1)/2];
  }
  if(typeof mapPlaces === 'function'){
    const f = mapPlaces().find(p => p.k === khu || p.k === 'v83f-' + khu);
    if(f) return v64mXY(f);
  }
  return null;
}

function v64mTodayFestival(){
  try {
    let h = null;
    if(typeof v86lHom === 'function') h = v86lHom();
    else if(typeof v86lTu === 'function'){
      const i = (typeof PROF === 'object' && PROF && PROF.v86 && PROF.v86.lich) || 0;
      h = v86lTu(i);
    }
    if(h && typeof V86L_LE !== 'undefined' && Array.isArray(V86L_LE)){
      const le = V86L_LE.find(l => l.mua === h.mua && h.ngay >= l.ngay && h.ngay < l.ngay + (l.so || 1));
      if(le){
        const pt = v64mZoneCenter(le.khu);
        if(pt) return { x: pt[0], y: pt[1], ic: le.ic || '🎉', ten: le.ten, khu: le.khu, le };
      }
    }
    if(typeof festival !== 'undefined' && festival && festival.kind){
      const pt = v64mZoneCenter('hall') || (typeof V46L === 'object' ? [V46L.CX, V46L.CY] : [0, 0]);
      return { x: pt[0], y: pt[1], ic: '🏮', ten: (typeof FEST_NAME === 'object' && FEST_NAME[festival.kind]) || 'Lễ hội trường', khu: 'hall' };
    }
  } catch(e){}
  return null;
}

function v64mNpcJobs(){
  const out = [];
  try {
    if(typeof V67J === 'object' && V67J){
      if(V67J.req && typeof V62K === 'object' && Array.isArray(V62K.T)){
        const t = V62K.T.find(x => x.id === V67J.req.tid);
        if(t && t.p) out.push({ x: t.p[0], y: t.p[1], ic: V67J.req.ic || '📦', ten: 'Giúp ' + t.def.n, desc: 'Thầy cô đang cần giúp mang đồ' });
      }
      if(V67J.job && V67J.job.pt){
        out.push({ x: V67J.job.pt[0], y: V67J.job.pt[1], ic: V67J.job.ic || '📦', ten: 'Giao tới ' + (typeof v67lZName === 'function' ? v67lZName(V67J.job.dest) : V67J.job.dest), desc: 'Đích giao đồ cho thầy cô' });
      }
    }
    if(typeof v67lIt === 'function'){
      const I = v67lIt();
      if(I && Array.isArray(I.pcs) && I.pcs.some(pc => !pc.ok) && typeof v51tGeo === 'function'){
        const G = v51tGeo();
        out.push({ x: G.cx, y: G.cy - 40, ic: '💻', ten: 'Sửa máy tin học', desc: 'Có máy tính cần sửa trong Trường Tin học' });
      }
    }
    if(typeof v78rS === 'function' && typeof v78rGeo === 'function'){
      const rs = v78rS();
      if(rs && rs.nut && rs.nut.on && !rs.sec.wild){
        const G = v78rGeo();
        if(G && G.ani && G.ani[0]) out.push({ x: G.ani[0].p[0], y: G.ani[0].p[1], ic: '🌰', ten: 'Việc Bạn Sóc', desc: 'Tìm hạt dẻ cho Bạn Sóc' });
      }
    }
    if(typeof v78sNext === 'function'){
      const nx = v78sNext();
      if(nx && nx.L && nx.L.at){
        const pt = v64mZoneCenter(nx.L.at);
        if(pt) out.push({ x: pt[0], y: pt[1] - 30, ic: '⭐', ten: 'Nhiệm vụ: ' + nx.L.n, desc: 'Nhiệm vụ cốt truyện hiện tại' });
      }
    }
  } catch(e){}
  return out;
}

function v64mFarmInfo(){
  const ripe = [];
  let bin = null;
  try {
    if(typeof v85fS === 'function' && typeof v85fNow === 'function' && typeof V85F === 'object'){
      const S = v85fS(), t = v85fNow();
      if(S && S.o){
        for(const key in S.o){
          const o = S.o[key];
          if(!o || !o.c || typeof v85fTien !== 'function') continue;
          if(v85fTien(o, t) >= 1){
            const sp = key.split(','), gx = +sp[0], gy = +sp[1];
            const c = (typeof V85F_CAY === 'object' && V85F_CAY[o.c]) || {};
            ripe.push({ x: gx*V85F_O + V85F_O/2, y: gy*V85F_O + V85F_O/2, ic: c.ic || '🌾', ten: (c.ten || 'Cây') + ' chín' });
          }
        }
      }
      if(S && S.g && Array.isArray(V85F.goc) && typeof v85fQuaChin === 'function'){
        for(const gc of V85F.goc){
          const st = S.g[gc.id];
          if(st && st.c && v85fQuaChin(gc, st, t)){
            const [x, y] = v85fGocXY(gc);
            const q = (typeof V85F_QUA === 'object' && V85F_QUA[st.c]) || {};
            ripe.push({ x, y, ic: q.ic || '🍎', ten: 'Quả ' + (q.ten || '') + ' chín' });
          }
        }
      }
    }
    if(typeof V86D_CHO === 'object' && V86D_CHO.thung && typeof V46L === 'object'){
      const val = typeof v86dTongThung === 'function' ? v86dTongThung() : 0;
      bin = { x: V46L.CX + V86D_CHO.thung[0], y: V46L.CY + V86D_CHO.thung[1], val };
    }
  } catch(e){}
  return { ripe, bin };
}

// ---------- 6. Mũi tên người chơi + nhãn không chồng (đẩy nhãn) ----------
function v64mHead(){
  if(!PLAYER) return V64M.hd;
  const p = v46Pos(PLAYER);
  if(Math.abs(PLAYER._gx || 0) + Math.abs(PLAYER._gy || 0) > 4){
    V64M.hd = Math.atan2(PLAYER._gy, PLAYER._gx);
    V64M.hp = p;
    return V64M.hd;
  }
  if(V64M.hp){
    const dx = p[0] - V64M.hp[0], dy = p[1] - V64M.hp[1];
    if(dx*dx + dy*dy > 9){ V64M.hd = Math.atan2(dy, dx); V64M.hp = p; return V64M.hd; }
  } else {
    V64M.hp = p;
  }
  if(PLAYER._v81f){
    const m = { u: -Math.PI/2, d: Math.PI/2, l: Math.PI, r: 0 };
    if(m[PLAYER._v81f] != null) return (V64M.hd = m[PLAYER._v81f]);
  }
  return V64M.hd;
}

function v64mArrow(g, x, y, a, s){
  g.save(); g.translate(x, y); g.rotate(a);
  g.beginPath(); g.moveTo(11*s, 0); g.lineTo(-7*s, -8*s); g.lineTo(-3*s, 0); g.lineTo(-7*s, 8*s); g.closePath();
  g.lineJoin = 'round'; g.lineWidth = 4*s; g.strokeStyle = '#4a2f14'; g.stroke();
  g.fillStyle = '#ffd23f'; g.fill();
  g.lineWidth = 1.5*s; g.strokeStyle = '#fff8e6'; g.stroke();
  g.restore();
}

function v64mPri(p){
  const id = v64mPlaceId(p);
  return (id === 'gate' ? 1000 : 0) +
    (p.small ? -500 : 0) +
    (id.startsWith('v53c') ? 260 : 0) +
    (id.startsWith('v83f-') ? 220 : 0) +
    (typeof V46 === 'object' && V46.Z && V46.Z.some(z => z.id === id) ? 180 : 100) +
    (p.cat === 'school' ? 30 : 0);
}

function v64mUiBoxes(cv){
  if(!V64M.ui || realT - V64M.uiT > 0.8){
    V64M.uiT = realT;
    const cr = cv.getBoundingClientRect();
    const qs = ['#v32Map .v32mtop', '#v64mFilters', '#v32MapMe', '#v32MapCard', '#v32MapList'];
    const out = [];
    for(const q of qs){
      const e = document.querySelector(q);
      if(!e || e.hidden) continue;
      const r = e.getBoundingClientRect();
      if(r.width > 0 && r.height > 0) out.push([r.left - cr.left - 4, r.top - cr.top - 4, r.right - cr.left + 4, r.bottom - cr.top + 4]);
    }
    V64M.ui = out;
  }
  return V64M.ui;
}

function v64mPlacePill(g, box, x, y, txt, bg, bd, fg, Wc, Hc, allowPush){
  g.font = "800 14px 'Be Vietnam Pro', Nunito, sans-serif";
  const w = Math.ceil(g.measureText(txt).width) + 14, h = 22;
  const hit = (x0, y0, x1, y1) => {
    for(let n = 0; n < box.length; n += 4){
      if(x0 < box[n + 2] && x1 > box[n] && y0 < box[n + 3] && y1 > box[n + 1]) return n;
    }
    return -1;
  };
  const inside = (x0, y0) => x0 >= 4 && y0 >= 4 && x0 + w <= Wc - 4 && y0 + h <= Hc - 4;
  let lx = Math.max(4, Math.min(Wc - w - 4, Math.round(x - w/2)));
  let ly = Math.max(4, Math.min(Hc - h - 4, Math.round(y)));
  if(allowPush){
    const cands = [
      [lx, ly],
      [lx, Math.round(y + 18)],
      [lx, Math.round(y - 36)],
      [Math.round(x + 20), Math.round(y - h/2)],
      [Math.round(x - w - 20), Math.round(y - h/2)],
      [Math.round(x + 16), Math.round(y - 26)],
      [Math.round(x - w - 16), Math.round(y - 26)],
      [Math.round(x + 16), Math.round(y + 16)],
      [Math.round(x - w - 16), Math.round(y + 16)]
    ];
    let ok = false;
    for(const c of cands){
      if(inside(c[0], c[1]) && hit(c[0], c[1], c[0] + w, c[1] + h) < 0){ lx = c[0]; ly = c[1]; ok = true; break; }
    }
    if(!ok){
      for(let it = 0; it < 6; it++){
        const hi = hit(lx, ly, lx + w, ly + h);
        if(hi < 0) break;
        const oy0 = box[hi + 1], oy1 = box[hi + 3];
        const dyD = oy1 - ly + 3, dyU = ly + h - oy0 + 3;
        ly += dyD <= dyU ? dyD : -dyU;
        ly = Math.max(4, Math.min(Hc - h - 4, ly));
      }
    }
  }
  box.push(lx - 2, ly - 2, lx + w + 2, ly + h + 2);
  g.fillStyle = bg;
  g.beginPath(); g.roundRect ? g.roundRect(lx, ly, w, h, 7) : g.rect(lx, ly, w, h); g.fill();
  g.strokeStyle = bd; g.lineWidth = 1; g.stroke();
  g.fillStyle = fg || '#3b2410';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(txt, lx + w/2, ly + h/2 + 0.5);
}

function v64mLabels(g, P, ox, oy, z, Wc, Hc, liveItems){
  if(V64M.labP !== P){
    V64M.labP = P;
    V64M.labS = P.slice().sort((a, b) => v64mPri(b) - v64mPri(a));
  }
  const box = V64M.lab; box.length = 0;
  const ui = v64mUiBoxes(g.canvas);
  for(let i = 0; i < ui.length; i++){ const r = ui[i]; box.push(r[0], r[1], r[2], r[3]); }

  const me = PLAYER && PLAYER.visible ? v46Pos(PLAYER) : null;
  if(me){ const x = ox + me[0]*z, y = oy + me[1]*z; box.push(x - 16, y - 16, x + 16, y + 16); }

  const hit = (x0, y0, x1, y1) => {
    for(let n = 0; n < box.length; n += 4){
      if(x0 < box[n + 2] && x1 > box[n] && y0 < box[n + 3] && y1 > box[n + 1]) return n;
    }
    return -1;
  };
  const inside = (x0, y0, w, h) => x0 >= 4 && y0 >= 4 && x0 + w <= Wc - 4 && y0 + h <= Hc - 4;

  const filt = V64M.filter;
  const compact = z < 0.055;
  const iconSz = compact ? 16 : z < 0.085 ? 18 : 22;
  const badgeR = compact ? 10 : z < 0.085 ? 11 : 13;
  const visList = [];

  // Lượt 1: Vẽ icon Flow từng khu và giữ chỗ hộp icon để nhãn sống & nhãn khu KHÔNG đè lên icon
  for(const p of V64M.labS){
    if(p.small && z < 0.22) continue;
    const grp = p._v64g || (p._v64g = v64mGroupOf(p));
    if(filt !== 'all' && grp.id !== filt) continue;

    const [px, py] = v64mXY(p);
    const x = ox + px*z, y = oy + py*z;
    if(x < -60 || x > Wc + 60 || y < -40 || y > Hc + 40) continue;

    const sel = MAP.sel === p;
    const icCv = p.small ? null : v64mIcon(p);
    const drawFullIcon = icCv && (!compact || sel || hit(x - badgeR, y - badgeR, x + badgeR, y + badgeR) < 0);

    if(drawFullIcon){
      const rB = sel ? badgeR + 2 : badgeR;
      g.fillStyle = sel ? '#ffd23f' : grp.bg;
      g.beginPath(); g.arc(x, y, rB, 0, Math.PI*2); g.fill();
      g.strokeStyle = sel ? '#4a2f14' : grp.bd;
      g.lineWidth = sel ? 2 : 1;
      g.stroke();
      g.imageSmoothingEnabled = false;
      const half = Math.round(iconSz/2);
      g.drawImage(icCv, Math.round(x - half), Math.round(y - half), iconSz, iconSz);
      box.push(x - rB - 2, y - rB - 2, x + rB + 2, y + rB + 2);
    } else {
      g.fillStyle = grp.bd;
      g.beginPath(); g.arc(x, y, sel ? 7 : 5, 0, Math.PI*2); g.fill();
      g.fillStyle = sel ? '#ffd23f' : grp.dot;
      g.beginPath(); g.arc(x, y, sel ? 5 : 3.5, 0, Math.PI*2); g.fill();
      box.push(x - 7, y - 7, x + 7, y + 7);
    }
    visList.push([p, grp, x, y, drawFullIcon, sel]);
  }

  // Lượt 2: Vẽ & đặt nhãn thông tin sống (né các icon & UI đã giữ chỗ)
  if(liveItems){
    if(liveItems.fest){
      const f = liveItems.fest, fx = ox + f.x*z, fy = oy + f.y*z;
      const pulse = 0.5 + 0.5*Math.sin(realT*6.5);
      g.strokeStyle = `rgba(217,72,59,${(0.45 + pulse*0.55).toFixed(2)})`;
      g.lineWidth = 3;
      g.beginPath(); g.arc(fx, fy, 15 + pulse*9, 0, Math.PI*2); g.stroke();
      g.fillStyle = pulse > 0.5 ? '#ffd23f' : '#ff8a65';
      g.beginPath(); g.arc(fx, fy, 11, 0, Math.PI*2); g.fill();
      g.strokeStyle = '#5a3a1e'; g.lineWidth = 1.5; g.stroke();
      g.font = '13px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(f.ic, fx, fy + 1);
      box.push(fx - 13, fy - 13, fx + 13, fy + 13);
      v64mPlacePill(g, box, fx, fy - 35, `🎉 ${f.ten}`, pulse > 0.5 ? '#ffd23f' : '#fff3d6', '#9e2b22', '#4a2f14', Wc, Hc, true);
    }
    for(const jb of liveItems.jobs){
      const jx = ox + jb.x*z, jy = oy + jb.y*z;
      if(jx < -60 || jx > Wc + 60 || jy < -40 || jy > Hc + 40) continue;
      const pulse = 0.5 + 0.5*Math.sin(realT*5);
      g.strokeStyle = `rgba(217,130,43,${(0.5 + pulse*0.5).toFixed(2)})`;
      g.lineWidth = 2.5;
      g.beginPath(); g.arc(jx, jy, 12 + pulse*4, 0, Math.PI*2); g.stroke();
      box.push(jx - 11, jy - 11, jx + 11, jy + 11);
      v64mPlacePill(g, box, jx, jy - 30, `${jb.ic} ${jb.ten}`, '#ffe8b3', '#8c4b10', '#4a2f14', Wc, Hc, true);
    }
    if(liveItems.bin){
      const b = liveItems.bin, bx = ox + b.x*z, by = oy + b.y*z;
      if(bx > -60 && bx < Wc + 60 && by > -40 && by < Hc + 40){
        v64mPlacePill(g, box, bx, by + 18, '📦 Thùng bán' + (b.val > 0 ? ' $' + b.val : ''), '#f7ebd9', '#6e3d16', '#4a2f14', Wc, Hc, true);
      }
    }
    if(liveItems.ripe && liveItems.ripe.length){
      const ripe = liveItems.ripe;
      if(z < 0.25){
        let sx = 0, sy = 0;
        for(const r of ripe){ sx += r.x; sy += r.y; }
        const rx = ox + (sx/ripe.length)*z, ry = oy + (sy/ripe.length)*z;
        v64mPlacePill(g, box, rx, ry - 26 + Math.sin(realT*4)*2, `🌾 ${ripe.length} cây chín`, '#fff3c4', '#6e3d16', '#4a2f14', Wc, Hc, true);
      } else {
        for(let i = 0; i < Math.min(20, ripe.length); i++){
          const r = ripe[i], rx = ox + r.x*z, ry = oy + r.y*z;
          g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(rx, ry, 9, 0, Math.PI*2); g.fill();
          g.strokeStyle = '#6e3d16'; g.lineWidth = 1; g.stroke();
          g.font = '12px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText(r.ic, rx, ry + 1);
          box.push(rx - 9, ry - 9, rx + 9, ry + 9);
        }
      }
    }
  }

  // Lượt 3: Đặt nhãn tiếng Việt đẩy nhau quanh icon & nhãn khác
  g.font = "700 14px 'Be Vietnam Pro', Nunito, sans-serif";
  g.textAlign = 'center'; g.textBaseline = 'middle';
  let placedLabels = 0;
  const maxLabels = compact ? 16 : 64;

  for(let i = 0; i < visList.length; i++){
    if(placedLabels >= maxLabels && !visList[i][5]) continue;
    const [p, grp, x, y, hasIcon, sel] = visList[i];
    if(p.small && z < 0.32) continue;
    const name = String(p.name || '').trim();
    if(!name || /undefined/.test(name)) continue;
    if(p._v64t !== name){ p._v64t = name; p._v64w = Math.ceil(g.measureText(name).width) + 14; }
    const w = p._v64w, h = 21;

    const offY = (hasIcon ? badgeR + 3 : 8), offX = (hasIcon ? badgeR + 3 : 9);
    const cand = [
      [x - w/2, y + offY],
      [x - w/2, y - offY - h],
      [x + offX, y - h/2],
      [x - offX - w, y - h/2],
      [x + 6, y + offY],
      [x - w - 6, y + offY],
      [x + 6, y - offY - h],
      [x - w - 6, y - offY - h]
    ];
    let lx = 0, ly = 0, placed = false;
    for(const c of cand){
      if(inside(c[0], c[1], w, h) && hit(c[0], c[1], c[0] + w, c[1] + h) < 0){
        lx = c[0]; ly = c[1]; placed = true; break;
      }
    }
    if(!placed && !compact){
      lx = Math.max(4, Math.min(Wc - w - 4, x - w/2));
      ly = Math.max(4, Math.min(Hc - h - 4, y + offY));
      for(let it = 0; it < 3; it++){
        const hi = hit(lx, ly, lx + w, ly + h);
        if(hi < 0){ placed = true; break; }
        const ox0 = box[hi], oy0 = box[hi + 1], ox1 = box[hi + 2], oy1 = box[hi + 3];
        const dxR = ox1 - lx + 3, dxL = lx + w - ox0 + 3;
        const dyD = oy1 - ly + 3, dyU = ly + h - oy0 + 3;
        const m = Math.min(dxR, dxL, dyD, dyU);
        if(m > 42) break;
        if(m === dyD) ly += dyD;
        else if(m === dyU) ly -= dyU;
        else if(m === dxR) lx += dxR;
        else lx -= dxL;
        if(!inside(lx, ly, w, h)){ lx = Math.max(4, Math.min(Wc - w - 4, lx)); ly = Math.max(4, Math.min(Hc - h - 4, ly)); }
      }
      if(!placed && inside(lx, ly, w, h) && hit(lx, ly, lx + w, ly + h) < 0) placed = true;
    }
    if(!placed && !sel) continue;

    placedLabels++;
    box.push(lx - 2, ly - 2, lx + w + 2, ly + h + 2);
    g.fillStyle = sel ? '#ffd23f' : 'rgba(255,248,230,.94)';
    g.beginPath(); g.roundRect ? g.roundRect(lx, ly, w, h, 6) : g.rect(lx, ly, w, h); g.fill();
    g.strokeStyle = sel ? '#4a2f14' : grp.bd;
    g.lineWidth = 1;
    g.stroke();
    g.fillStyle = grp.dot;
    g.beginPath(); g.arc(lx + 6, ly + h/2, 2.5, 0, Math.PI*2); g.fill();
    g.fillStyle = '#3b2410';
    g.fillText(name, lx + w/2 + 2, ly + h/2 + 0.5);
  }
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
}

// ---------- 7. Vẽ toàn bộ bản đồ lớn ----------
function v64mMapDraw(){
  if(!V32.mapOpen) return;
  if(!v64mReady()) return V64M.md0();
  const tDraw0 = performance.now();
  const cv = $('#v32MapCv'), g = cv.getContext('2d');
  const Wc = cv.clientWidth, Hc = cv.clientHeight;
  const dpr = Wc <= 480 ? 1 : Math.min(1.5, window.devicePixelRatio || 1);
  const X = typeof V55S === 'object' ? V55S : { on: false }, on = !!X.on;
  const BX0 = on ? X.X0 : 0, BY0 = on ? X.Y0 : 0, BX1 = on ? X.X1 : V46L.W, BY1 = on ? X.Y1 : V46L.H;
  if(cv.width !== Math.round(Wc*dpr) || cv.height !== Math.round(Hc*dpr)){
    cv.width = Math.round(Wc*dpr); cv.height = Math.round(Hc*dpr);
  }
  if(!MAP.drag && MAP.pins.size === 0 && (Math.abs(MAP.vx) > .01 || Math.abs(MAP.vy) > .01)){
    MAP.cx -= MAP.vx/MAP.z; MAP.cy -= MAP.vy/MAP.z; MAP.vx *= .92; MAP.vy *= .92;
  }
  const minZ = Math.min(Wc, Hc)/(BX1 - BX0)*0.9;
  MAP.z = Math.max(minZ, Math.min(2, MAP.z));
  MAP.cx = Math.max(BX0, Math.min(BX1, MAP.cx));
  MAP.cy = Math.max(BY0, Math.min(BY1, MAP.cy));

  const z = MAP.z;
  g.setTransform(dpr*z, 0, 0, dpr*z, dpr*(Wc/2 - MAP.cx*z), dpr*(Hc/2 - MAP.cy*z));
  v64mBg(g, MAP.cx - Wc/2/z, MAP.cy - Hc/2/z, MAP.cx + Wc/2/z, MAP.cy + Hc/2/z);

  const pts = typeof v46GuideRoute === 'function' ? v46GuideRoute() : null;
  if(pts){
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = 'rgba(74,47,20,.72)'; g.lineWidth = 8/z;
    g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    g.strokeStyle = '#ffd23f'; g.lineWidth = 5/z; g.setLineDash([10/z, 7/z]); g.lineDashOffset = -(realT*30) % 17/z; g.stroke(); g.setLineDash([]);
  }

  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const ox = Wc/2 - MAP.cx*z, oy = Hc/2 - MAP.cy*z;

  const farm = (V64M.filter === 'all' || V64M.filter === 'nong-trai') ? v64mFarmInfo() : { ripe: [], bin: null };
  v64mLabels(g, mapPlaces(), ox, oy, z, Wc, Hc, {
    fest: v64mTodayFestival(),
    jobs: v64mNpcJobs(),
    ripe: farm.ripe,
    bin: farm.bin
  });

  // Bạn online
  (ONLINE.peers || []).forEach(q => {
    const pr = q.presence || {}; if(pr.x == null) return;
    const n = v46ToNew(+pr.x, +pr.y), x = ox + n[0]*z, y = oy + n[1]*z;
    g.fillStyle = '#4a2f14'; g.beginPath(); g.arc(x, y, 7, 0, Math.PI*2); g.fill();
    g.fillStyle = '#26c6da'; g.beginPath(); g.arc(x, y, 5, 0, Math.PI*2); g.fill();
  });

  // Vị trí + hướng người chơi
  if(PLAYER && PLAYER.visible){
    const n = v46Pos(PLAYER), x = ox + n[0]*z, y = oy + n[1]*z, pr = (realT*1.2) % 1;
    g.strokeStyle = `rgba(255,210,63,${1 - pr})`; g.lineWidth = 3;
    g.beginPath(); g.arc(x, y, 10 + pr*20, 0, Math.PI*2); g.stroke();
    v64mArrow(g, x, y, v64mHead(), 1.25);
  }

  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  const dtDraw = performance.now() - tDraw0;
  V64M.dbg.drawMs = V64M.dbg.count ? V64M.dbg.drawMs*0.8 + dtDraw*0.2 : dtDraw;
  V64M.dbg.maxDrawMs = Math.max(V64M.dbg.maxDrawMs, dtDraw);
  V64M.dbg.count++;

  MAP.raf = requestAnimationFrame(mapDraw);
}

// ---------- 8. Minimap góc đồng bộ ----------
function v64mMini(){
  if(!v64mReady() || !V46.on || V46.sky) return V64M.rm0();
  if(typeof v18MiniDraw !== 'function') return V64M.rm0();

  const me = PLAYER && PLAYER.visible ? v46Pos(PLAYER) : [cam.x, cam.y];
  const P = typeof mapPlaces === 'function' ? mapPlaces() : [];
  const dots = [];
  for(let i = 0; i < P.length; i++){
    const p = P[i]; if(p.small) continue;
    const [x, y] = v64mXY(p);
    const grp = p._v64g || (p._v64g = v64mGroupOf(p));
    dots.push({ x, y, dot: grp.dot, small: false });
  }
  const fest = v64mTodayFestival();
  const farm = v64mFarmInfo();
  const pal = v64mPalette();

  return v18MiniDraw({
    cx: me[0], cy: me[1], span: 3000, head: v64mHead(),
    seaCol: pal.seaDeep,
    drawBg: (g, x0, y0, x1, y1) => v64mBg(g, x0, y0, x1, y1),
    places: dots,
    fest,
    extras: (g, k) => {
      if(farm.bin){
        g.fillStyle = '#4a2f14'; g.fillRect(farm.bin.x - 4/k, farm.bin.y - 4/k, 8/k, 8/k);
        g.fillStyle = '#e8a33d'; g.fillRect(farm.bin.x - 2.6/k, farm.bin.y - 2.6/k, 5.2/k, 5.2/k);
      }
      if(farm.ripe.length){
        const r0 = farm.ripe[0];
        g.fillStyle = '#4a2f14'; g.beginPath(); g.arc(r0.x, r0.y, 4/k, 0, Math.PI*2); g.fill();
        g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(r0.x, r0.y, 2.8/k, 0, Math.PI*2); g.fill();
      }
    },
    drawGuide: (g, k) => {
      const pts = typeof v46GuideRoute === 'function' ? v46GuideRoute() : null;
      if(!pts) return;
      g.strokeStyle = 'rgba(74,47,20,.8)'; g.lineWidth = 5/k; g.lineJoin = 'round';
      g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
      g.strokeStyle = '#ffd23f'; g.lineWidth = 3/k; g.stroke();
      const t = pts[pts.length - 1];
      g.fillStyle = '#d9483b'; g.beginPath(); g.arc(t[0], t[1], 7/k, 0, Math.PI*2); g.fill();
    },
    drawPeers: (g, k) => {
      agents.forEach(a => {
        if(!a.visible || a === PLAYER) return;
        const p = v46Pos(a);
        g.fillStyle = a.student ? a.bag : '#fff8e6';
        g.fillRect(p[0] - 20, p[1] - 20, 40, 40);
      });
    },
    guideTarget: GUIDE && typeof v46ToNew === 'function' ? v46ToNew(GUIDE.x, GUIDE.y) : null
  });
}

// ---------- 9. Chạm khu → thẻ khu (tên, việc làm được, nút Đi tới nếu có dịch chuyển) ----------
function v64mZoneActivities(p){
  const acts = [];
  const id = v64mPlaceId(p);
  const rawId = id.startsWith('v83f-') ? id.slice(5) : id;
  try {
    if(typeof V85E === 'object' && Array.isArray(V85E.list)){
      for(const a of V85E.list){
        if((a.khu === rawId || a.khu === id) && a.nhan && !acts.includes(a.nhan)){
          acts.push((a.ic ? a.ic + ' ' : '') + a.nhan);
          if(acts.length >= 4) break;
        }
      }
    }
  } catch(e){}
  const fest = v64mTodayFestival();
  if(fest && (fest.khu === rawId || fest.khu === id)) acts.unshift(`${fest.ic} Lễ hội hôm nay: ${fest.ten}`);
  if(rawId === 'farm' || rawId === 'nong-trai-dao' || rawId === 'gardenbuy'){
    const farm = v64mFarmInfo();
    if(farm.ripe.length) acts.push(`🌾 Có ${farm.ripe.length} cây/quả đang chín`);
    if(farm.bin) acts.push(`📦 Thùng bán nông sản${farm.bin.val ? ' ($' + farm.bin.val + ')' : ''}`);
  }
  return acts;
}

function v64mCanTravel(p){
  if(typeof PLAYER === 'undefined' || !PLAYER || !PLAYER.visible || (typeof V46 === 'object' && V46.sky)) return { ok: false, why: 'Vào đảo để đi tới' };
  const [px, py] = v64mXY(p);
  if(typeof LOCKS !== 'undefined' && typeof PROF === 'object' && PROF){
    const tx = p.ox != null ? p.ox : px, ty = p.oy != null ? p.oy : py;
    const lk = LOCKS.find(q => inside(q.r, tx, ty) && PROF.level < q.lvl);
    if(lk) return { ok: false, why: `🔒 Mở khoá ở Level ${lk.lvl}` };
  }
  const onIslandOrMain = typeof v55sLandAt === 'function' ? v55sLandAt(px, py, false) : true;
  if(!onIslandOrMain && !p.door && !p.r && p.k !== 'navy' && p.k !== 'beach') return { ok: false, why: '⛵ Điểm trên biển · chọn trên bờ để đi tới' };
  return { ok: true, why: '' };
}

function v64mPick(wx, wy){
  const bd = 34/MAP.z;
  let best = null, bestD = bd;
  const P = typeof mapPlaces === 'function' ? mapPlaces() : [];
  for(const p of P){
    if(p.small && MAP.z < 0.22) continue;
    const grp = p._v64g || (p._v64g = v64mGroupOf(p));
    if(V64M.filter !== 'all' && grp.id !== V64M.filter) continue;
    const [px, py] = v64mXY(p);
    const d = Math.hypot(px - wx, py - wy);
    if(d < bestD){ bestD = d; best = p; }
  }
  if(best) return best;

  // Kiểm tra chạm vào lễ hội, việc NPC, hoặc thùng bán
  const fest = v64mTodayFestival();
  if(fest && Math.hypot(fest.x - wx, fest.y - wy) < bd*1.4){
    return { k: fest.khu, name: fest.ten, x: fest.x + V46E, y: fest.y, ic: fest.ic, desc: 'Lễ hội hôm nay tại ' + (typeof v86lTenKhu === 'function' ? v86lTenKhu(fest.khu) : fest.khu), cat: 'world' };
  }
  for(const jb of v64mNpcJobs()){
    if(Math.hypot(jb.x - wx, jb.y - wy) < bd*1.4){
      return { k: 'npc-job', name: jb.ten, x: jb.x + V46E, y: jb.y, ic: jb.ic, desc: jb.desc, cat: 'school' };
    }
  }
  const farm = v64mFarmInfo();
  if(farm.bin && Math.hypot(farm.bin.x - wx, farm.bin.y - wy) < bd*1.3){
    return { k: 'nong-trai-dao', name: 'Thùng bán nông sản', x: farm.bin.x + V46E, y: farm.bin.y, ic: '📦', desc: 'Bỏ nông sản vào thùng để bán lấy tiền vào sáng hôm sau', cat: 'nature' };
  }
  return null;
}

function v64mCard(p){
  // Nếu tap trước đó bị v32 fallback sang "Điểm bạn chọn", thử bắt lại đúng khu (fix toạ độ V46E của v83f)
  if(p && p.desc === 'Điểm bạn chọn' && !p.k){
    const hit = v64mPick(p.x, p.y);
    if(hit) p = hit;
  }
  MAP.sel = p;
  const c = $('#v32MapCard');
  if(!c) return;
  c.hidden = false;

  const [px, py] = v64mXY(p);
  const me = typeof PLAYER === 'object' && PLAYER ? v46Pos(PLAYER) : null;
  const distM = me ? Math.round(Math.hypot(px - me[0], py - me[1])/8) : 0;
  const grp = v64mGroupOf(p);
  const acts = v64mZoneActivities(p);
  const travel = v64mCanTravel(p);

  const bEl = c.querySelector('b');
  const sEl = c.querySelector(':scope > span') || (bEl && bEl.nextElementSibling);
  if(bEl) bEl.innerHTML = `<span class="v64m-tag" style="background:${grp.bg};border-color:${grp.bd};color:#3b2410">${grp.ic} ${grp.ten}</span> ${p.ic || '📍'} ${p.name}`;
  if(sEl){
    const lines = [];
    if(p.desc) lines.push(`${p.desc} · cách ${distM}m`);
    if(acts.length) lines.push('Việc làm được: ' + acts.join(' · '));
    if(!travel.ok && travel.why) lines.push(travel.why);
    sEl.textContent = lines.join('\n');
  }

  const walkBtn = $('#v32MapWalk');
  if(walkBtn){
    walkBtn.hidden = !travel.ok;
    walkBtn.disabled = !travel.ok;
    walkBtn.textContent = '🚶 Đi tới';
  }
  V64M.ui = null;
}

// ---------- 10. Giao diện ấm phong cách Flow + bộ lọc ≥ 44 px + mở/đóng mờ 262 ms ----------
function v64mCss(){
  if(document.getElementById('v64mCss')) return;
  const st = document.createElement('style');
  st.id = 'v64mCss';
  st.textContent =
    '#v32Map{background:#468f94!important;opacity:0;transform:scale(.988);transition:opacity 262ms ease,transform 262ms ease!important;max-width:100vw;overflow:hidden;z-index:92}' +
    'body:has(#v32Map.v64m-open) #v70sDlg{display:none!important}' +
    '#v32Map.v64m-open{opacity:1;transform:scale(1)}' +
    '#v32Map .v32mtop{flex-wrap:nowrap;align-items:center;box-sizing:border-box;max-width:100%;padding:max(8px,var(--v32t)) max(8px,env(safe-area-inset-right)) 0 max(8px,env(safe-area-inset-left));gap:6px}' +
    'body:not(.v32phone) #v32Map .v32mtop{padding-top:10px}' +
    '#v32Map .v32mtop input{background:#fff8e6!important;color:#3b2410!important;border:2px solid #6b4a2a!important;font-size:15px!important;min-height:44px;box-shadow:0 2px 0 rgba(74,47,20,.28)}' +
    '#v32Map .v32mtop input::placeholder{color:#8a6b48}' +
    '#v32Map .v32mtop button{background:#fff8e6!important;color:#3b2410!important;border:2px solid #6b4a2a!important;min-height:44px!important;min-width:44px!important;font-size:14px!important;font-weight:800;white-space:nowrap;flex-shrink:0;box-shadow:0 2px 0 rgba(74,47,20,.28)}' +
    '#v32Map .v32mtop button:hover{background:#ffeec2!important}' +
    '#v64mFilters{position:absolute;left:0;right:0;top:calc(max(8px,var(--v32t)) + 50px);display:flex;gap:6px;padding:4px max(8px,env(safe-area-inset-right)) 4px max(8px,env(safe-area-inset-left));overflow-x:auto;overflow-y:hidden;max-width:100%;box-sizing:border-box;scrollbar-width:none;z-index:2}' +
    '#v64mFilters::-webkit-scrollbar{display:none}' +
    'body:not(.v32phone) #v64mFilters{top:60px}' +
    '.v64m-chip{flex:0 0 auto;min-height:44px;min-width:44px;padding:6px 12px;border-radius:999px;border:2px solid #6b4a2a;background:rgba(255,248,230,.94);color:#3b2410;font:800 14px/1.2 Nunito,"Be Vietnam Pro",sans-serif;cursor:pointer;white-space:nowrap;box-shadow:0 2px 0 rgba(74,47,20,.28)}' +
    '.v64m-chip[aria-pressed="true"]{background:#ffd23f;color:#3b2410;border-color:#4a2f14}' +
    '#v32MapMe{background:#fff8e6!important;color:#3b2410!important;border:2px solid #6b4a2a!important;min-height:44px!important;min-width:44px!important;font-size:14px!important;font-weight:800;box-shadow:0 3px 0 rgba(74,47,20,.3)}' +
    '#v32MapCard{background:#fff8e6!important;color:#3b2410!important;border:2px solid #6b4a2a!important;box-shadow:0 4px 0 rgba(74,47,20,.35)!important;border-radius:16px!important}' +
    '#v32MapCard b{color:#3b2410!important;font-family:Nunito,"Be Vietnam Pro",sans-serif!important;font-weight:800!important;font-size:16px!important;display:flex;flex-wrap:wrap;align-items:center;gap:6px}' +
    '#v32MapCard span{color:#6e4e2e!important;font-size:14px!important;white-space:pre-line;line-height:1.45}' +
    '#v32MapCard button{min-height:44px!important;min-width:44px!important;font-size:14px!important;font-weight:800;border:2px solid #6b4a2a!important;background:#f6ecd2!important;color:#3b2410!important}' +
    '#v32MapCard button.primary{background:#ffd23f!important;color:#3b2410!important}' +
    '.v64m-tag{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;border:1px solid #6b4a2a;font-size:14px;font-weight:800}' +
    '#v32MapList{background:#fff8e6!important;color:#3b2410!important;border:2px solid #6b4a2a!important;box-shadow:0 4px 0 rgba(74,47,20,.32)}' +
    '#v32MapList h4{color:#8c4b10!important;font-size:14px!important;font-weight:800!important}' +
    '#v32MapList button{color:#3b2410!important;background:rgba(246,236,210,.7)!important;border:1px solid #c9b088!important;min-height:44px!important;font-size:15px!important}' +
    '@media (max-width:480px){#v32Map .v32mtop button{padding:0 10px!important}#v32MapListBtn{font-size:14px!important}#v48mBtn span{display:none}}';
  document.head.appendChild(st);
}

function v64mFilterUi(){
  const m = document.getElementById('v32Map');
  if(!m || document.getElementById('v64mFilters')) return;
  const bar = document.createElement('div');
  bar.id = 'v64mFilters';
  bar.setAttribute('role', 'toolbar');
  bar.setAttribute('aria-label', 'Lọc khu trên bản đồ');

  const items = [
    ['all', '🗺️ Tất cả'],
    ['hoc-tap', '🏫 Học tập'],
    ['the-thao', '⚽ Thể thao'],
    ['pho', '🛍️ Phố'],
    ['thien-nhien', '🌿 Thiên nhiên'],
    ['nong-trai', '🌾 Nông trại']
  ];
  items.forEach(([id, label]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'v64m-chip';
    b.textContent = label;
    b.setAttribute('aria-pressed', V64M.filter === id ? 'true' : 'false');
    b.onclick = () => {
      V64M.filter = id;
      bar.querySelectorAll('.v64m-chip[data-f]').forEach(x => x.setAttribute('aria-pressed', x.dataset.f === id ? 'true' : 'false'));
      V64M.ui = null;
    };
    b.dataset.f = id;
    bar.appendChild(b);
  });

  const rotB = document.createElement('button');
  rotB.type = 'button';
  rotB.id = 'v64mMiniRot';
  rotB.className = 'v64m-chip';
  const rotOn = typeof V18M === 'object' ? !!V18M.rot : false;
  rotB.setAttribute('aria-pressed', rotOn ? 'true' : 'false');
  rotB.textContent = rotOn ? '🧭 Xoay minimap: Bật' : '🧭 Xoay minimap: Tắt';
  rotB.onclick = () => { if(typeof v18MiniRot === 'function') v18MiniRot(); };
  bar.appendChild(rotB);

  m.appendChild(bar);
}

// ---------- 11. Khởi động ----------
function v64mInit(){
  if(typeof V46 === 'undefined' || !V46.on || typeof V55S === 'undefined') return;
  V64M.on = true;
  V64M.bg0 = v46MapBg;
  V64M.md0 = mapDraw;
  V64M.rm0 = rmRender;
  V64M.mc0 = typeof mapCard === 'function' ? mapCard : null;
  V64M.op0 = v32MapOpen;
  V64M.cl0 = typeof v32MapClose === 'function' ? v32MapClose : null;

  v64mCss();
  v64mFilterUi();

  v46MapBg = v64mBg;
  mapDraw = v64mMapDraw;
  rmRender = v64mMini;
  mapCard = v64mCard;

  v32MapOpen = function(){
    clearTimeout(V64M._ct);
    v64mBuild();
    v64mFilterUi();
    V64M.ui = null;
    const r = V64M.op0.apply(this, arguments);
    const m = $('#v32Map');
    if(m){
      m.hidden = false;
      requestAnimationFrame(() => m.classList.add('v64m-open'));
    }
    return r;
  };
  openBigMap = v32MapOpen;

  if(V64M.cl0){
    v32MapClose = function(){
      V32.mapOpen = false;
      cancelAnimationFrame(MAP.raf);
      const m = $('#v32Map');
      if(m){
        m.classList.remove('v64m-open');
        clearTimeout(V64M._ct);
        V64M._ct = setTimeout(() => { if(!V32.mapOpen) m.hidden = true; }, 262);
      }
    };
    const clBtn = $('#v32MapClose');
    if(clBtn) clBtn.onclick = v32MapClose;
  }

  // Kiểm tra danh sách #v32MapList: nếu chọn khu v83f-* (x + V46E) thì chuẩn hoá tâm bản đồ về toạ độ đảo
  const listBox = $('#v32MapList');
  if(listBox){
    listBox.addEventListener('click', () => {
      if(typeof v46Raw === 'function' && v46Raw(MAP.cx)) MAP.cx -= V46E;
      V64M.ui = null;
    });
  }

  // Nút "Vị trí của tôi" cập nhật sạch
  const meBtn = $('#v32MapMe');
  if(meBtn){
    meBtn.onclick = () => {
      if(PLAYER){
        const p = v46Pos(PLAYER);
        MAP.cx = p[0]; MAP.cy = p[1];
        MAP.z = Math.max(MAP.z, 0.22);
      }
    };
  }

  // Kiểm tra định kỳ nếu thế giới/mùa đổi thì nướng lại 1 lần
  setTimeout(v64mBuild, 800);
  setInterval(() => {
    if(V64M.on && v64mKey() !== V64M.key) v64mBuild();
  }, 2000);

  if(location.hostname === 'localhost' || location.hostname === '127.0.0.1') window.__v64m = V64M;
}
