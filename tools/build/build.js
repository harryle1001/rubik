// v61l · ĐÓNG GÓI game 2D: nối js/ theo đúng thứ tự FILES trong index.html → 1 bundle rút gọn có hash trong dist/.
// Chạy: cd school/tools/build && npm i && node build.js      (xem README.md cùng thư mục)
// - Giữ đúng ngữ nghĩa loader: mọi file chạy chung MỘT scope "(() => { 'use strict'; ... })()".
// - Rút gọn an toàn: chỉ bỏ khoảng trắng/chú thích + gọn cú pháp, KHÔNG đổi tên biến (các file gán lại hàm của nhau theo tên).
// - Dữ liệu lớn (sách, piano) tách ra dist/*.json, chỉ tải khi mở thư viện / đàn (js/ext/v61l-load.js).
// - Ghi tên bundle + chữ ký FILES vào index.html (giữa <!--v61l-build--> … <!--/v61l-build-->), tạo sw.js mới.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), vm = require('vm');
const esbuild = require('esbuild');
const AC = require('./v74l-acorn'); if(AC.respawn()) return;   // v74l: cần acorn (có sẵn trong Node) để tách hàm lạnh
const ROOT = path.resolve(__dirname, '../..'), DIST = path.join(ROOT, 'dist'), HTML = path.join(ROOT, 'index.html');
const VENDOR = 'js/vendor/chess-0.10.3.min.js';
// File có hàm bị đọc lại mã nguồn bằng toString() rồi sửa + eval (v55s-sea.js đọc mapDraw) → giữ NGUYÊN văn, không rút gọn.
const RAW = new Set(['js/ext/v32-phone-ui.js', 'js/ext/v46/minimap.js']);
const LAZY = {'js/data/books-text.js':{key:'books', name:'TEXT_GZ'}, 'js/data/piano-samples.js':{key:'piano', name:'PIANO_B64', js:true}};
const CHUNK_MARK = '// @v74l-chunk-split';
const CHUNK_START = '// @v74l-chunk-start', CHUNK_END = '// @v74l-chunk-end';
const CHUNK_FILES = {
  'js/ext/v52w-world.js': {chunk:'mainland', split:true},
  'js/ext/v52w-life.js': {chunk:'mainland'},
  'js/ext/v52w-scene.js': {chunk:'mainland'},
  'js/ext/v52w-mall.js': {chunk:'mainland'},
  'js/ext/v52w-laptop.js': {chunk:'mainland'},
  'js/games/library.js': {chunk:'books', split:true},
  'js/games/reader-books.js': {chunk:'books', split:true},
  'js/games/reader-books-2.js': {chunk:'books'},
  'js/ext/v19-royal-library.js': {chunk:'books'},
  'js/games/caro-go.js': {chunk:'board'},
  'js/games/rubik3d.js': {chunk:'board'},
  'js/games/rubik-lab.js': {chunk:'board'},
  'js/games/rubik-formula.js': {chunk:'board'},
  'js/games/fishing.js': {chunk:'board', split:true},
  'js/games/fishing-boat.js': {chunk:'board', split:true},
  'js/games/art-music.js': {chunk:'board', split:true},
  'js/ext/v45-pond.js': {chunk:'board', splitMid:true},
  'js/ext/v45-rubikchess.js': {chunk:'board', splitMid:true},
  'js/ext/v58t-rubik.js': {chunk:'board'},
  'js/ext/v16-world-extras.js': {chunk:'board', splitMid:true},
  'js/shop-mall-market.js': {chunk:'mall', splitMid:true},
  'js/ext/v68m-data.js': {chunk:'mall'},
  'js/ext/v68m-draw.js': {chunk:'mall'},
  'js/ext/v68m-fx.js': {chunk:'mall'},
  'js/ext/v68m-ui.js': {chunk:'mall'},
  'js/ext/v51p-core.js': {chunk:'plane'},
  'js/ext/v51p-fly.js': {chunk:'plane'},
  'js/ext/v51p-games.js': {chunk:'plane'},
  'js/ext/v57p-air.js': {chunk:'plane'},
  'js/ext/v57p-view.js': {chunk:'plane'},
  'js/ext/v65e-air.js': {chunk:'plane'},
  'js/ext/v73a-plane.js': {chunk:'plane'},
  'js/ext/v54q-core.js': {chunk:'qa'},
  'js/ext/v54q-route.js': {chunk:'qa'},
  'js/ext/v54q-ui.js': {chunk:'qa'},
  'js/ext/v62k-ui.js': {chunk:'qa'},
  'js/ext/v62k-qa.js': {chunk:'qa'},
  'js/ext/v66t-ui.js': {chunk:'qa'},
  'js/ext/v67l-ui.js': {chunk:'jobs'},
  'js/ext/v67l-stage.js': {chunk:'jobs'},
  'js/ext/v67l-jobs.js': {chunk:'jobs'},
  'js/ext/v78l-data.js': {chunk:'levels'},
  'js/ext/v78l-core.js': {chunk:'levels'},
  'js/ext/v78l-modes.js': {chunk:'levels'},
  'js/ext/v86k-hang.js': {chunk:'cave', split:true},
  'js/ext/v86k-d-hang.js': {chunk:'cave'},
  'js/ext/v86b-d-noidung.js': {chunk:'v86data'},
  'js/ext/v86c-d-congthuc.js': {chunk:'v86data'},
  'js/ext/v45-sports.js': {chunk:'sports'},
  'js/ext/v50-magic-core.js': {chunk:'magic'},
  'js/ext/v50-magic-world.js': {chunk:'magic'},
  'js/ext/v50-magic-games.js': {chunk:'magic'},
  'js/ext/v50-magic-games2.js': {chunk:'magic'},
  'js/ext/v50-magic-ui.js': {chunk:'magic', splitTop:true},
  'js/ext/v51a-alley-core.js': {chunk:'magic'},
  'js/ext/v51a-alley-world.js': {chunk:'magic'},
  'js/ext/v51a-alley-life.js': {chunk:'magic'},
  'js/ext/v51a-alley-ui.js': {chunk:'magic', splitTop:true},
  'js/ext/v75w-wand.js': {chunk:'magic'},
  'js/ext/v51t-inside.js': {chunk:'tech'},
  'js/ext/v51t-games.js': {chunk:'tech'},
  'js/ext/v51t-games2.js': {chunk:'tech'},
  'js/ext/v51t-ui.js': {chunk:'tech', splitTop:true},
  'js/ext/v53s-sea-pirate.js': {chunk:'sea'},
  'js/games/arcade.js': {chunk:'arcade', splitMid:true},
  'js/games/olympics.js': {chunk:'arcade', split:true},
  'js/ext/v52l-cook.js': {chunk:'cook'},
  'js/ext/v52l-drone.js': {chunk:'cook'},
  'js/ext/v52l-life.js': {chunk:'cook', splitMid:true},
  'js/ext/v45-online.js': {chunk:'online', splitTop:true},
  'js/ext/v84g-games.js': {chunk:'folkgames', splitMid:true},
  'js/ext/v84a-album.js': {chunk:'album', splitMid:true},
  'js/ext/v53c-veh.js': {chunk:'safe'},
  'js/ext/v53c-drive.js': {chunk:'safe'},
  'js/ext/v53c-plane.js': {chunk:'safe'},
  'js/ext/v53c-tower.js': {chunk:'safe'},
  'js/ext/v53c-ui.js': {chunk:'safe', splitTop:true},
  'js/ext/v75u-studio.js': {chunk:'studio', splitMid:true},
  'js/ext/v56p-core.js': {chunk:'planet'},
  'js/ext/v56p-ui.js': {chunk:'planet'},
  'js/ext/v40-coach.js': {chunk:'coach'},
  'js/ext/v44-coach.js': {chunk:'coach'},
  'js/ext/v76o-online.js': {chunk:'coach'},
  'js/ext/v76g-together.js': {chunk:'coach'},
  'js/ext/v77n-net.js': {chunk:'coach'},
  'js/ext/v70s-data.js': {chunk:'story'},
  'js/ext/v70s-core.js': {chunk:'story'},
  'js/ext/v70s-ui.js': {chunk:'story'},
  'js/ext/v70e-ui.js': {chunk:'story', split:true},
  'js/ext/v78s-data.js': {chunk:'story'},
  'js/ext/v78s-core.js': {chunk:'story'},
  'js/ext/v78s-ui.js': {chunk:'story'},
  'js/ext/v78r-data.js': {chunk:'story'},
  'js/ext/v78r-core.js': {chunk:'story'},
  'js/ext/v78r-ui.js': {chunk:'story'},
  'js/ext/v85e-act.js': {chunk:'living'},
  'js/ext/v85b-bag.js': {chunk:'living'},
  'js/ext/v85f-farm.js': {chunk:'living'},
  'js/ext/v85c-chill.js': {chunk:'living'},
  'js/ext/v85e-d-truong.js': {chunk:'living'},
  'js/ext/v85e-d-thethao.js': {chunk:'living'},
  'js/ext/v85e-d-congvien.js': {chunk:'living'},
  'js/ext/v85e-d-thiennhien.js': {chunk:'living'},
  'js/ext/v85u-bag-ui.js': {chunk:'living'},
  'js/ext/v85f-d-noidung.js': {chunk:'living'},
  'js/ext/v85s-fish.js': {chunk:'living'},
  'js/ext/v53s-sea-fish.js': {chunk:'living', splitTop:true},
  'js/ext/v85k-cook.js': {chunk:'living'},
  'js/ext/v85c-d-diem.js': {chunk:'living'},
  'js/ext/v85m-sound.js': {chunk:'living'},
  'js/ext/v86d-ngay.js': {chunk:'living'},
  'js/ext/v86l-lich.js': {chunk:'living'},
  'js/ext/v86b-ban.js': {chunk:'living'},
  'js/ext/v86n-nha.js': {chunk:'living'},
  'js/ext/v86c-che.js': {chunk:'living'},
};
const CHUNK_FORCE = {
  mainland: ['V52W', 'v52wInit', 'v52wMallOpen', 'v52wDevice', 'v52wsOpen', 'v52wBagPanel', 'v52wHasDev', 'v52wRiverD', 'v52wMainWalk', 'v52wOnBridge', 'v52wMoney', 'v52wsClose', 'v52wDevClose', 'v52wP', 'v52wsRoomScene'],
  books: ['openReader', 'openComic', 'renderVnBooks', 'loadTexts', 'readerKey', 'comicKey', 'ext18Init', 'v19Init', 'VN_TALES', 'VN_FABLES', 'VN_WISDOM', 'openLibrary', 'openZen', 'zenStop', 'zenDraw', 'libFilter', 'renderLib', 'ext9Init', 'ZEN', 'BQ', 'COMIC'],
  board: ['CARO', 'GO', 'caroNew', 'caroClick', 'caroDraw', 'caroUndo', 'goNew', 'goPassMove', 'goAI', 'goClick', 'goDraw', 'goUndo', 'R3', 'RMOVES', 'openRubik', 'rubikPause', 'rubikKey', 'notation', 'userTurn', 'rubikSolved', 'rubikStep', 'rubikLoop', 'LAB', 'LF', 'ext11Init', 'openLab', 'openChessSchool', 'labClose', 'labKey', 'applyMove', 'invMove', 'labNew', 'labScramble', 'labSolve', 'labDraw', 'renderFormula', 'labOnUserMove', 'rotV', 'openFishing', 'fishClose', 'fishReel', 'openDeepFish', 'deepClose', 'PAINT', 'PS', 'GT', 'paintInit', 'musicInit', 'openMusic', 'loadPiano', 'pianoOn', 'releaseNote', 'setSustain', 'pgStop', 'gPluck', 'gAutoToggle', 'musicTab', 'musicKey', 'v45Lab', 'v45Rubik', 'v45R3Arrow', 'v58tRubikInit', 'v58tStep', 'v58tSay', 'v58tHint', 'v58tWin', 'v45pOpenPond', 'v45pFlagOpen', 'openMissile', 'openHouse', 'houseKey', 'openGarden', 'gBuySeed', 'gBuyBed', 'openScope', 'openChal', 'v16UiInit'],
  mall: ['MALL', 'ROOM', 'openMall', 'renderMall', 'openRoom', 'openVisit', 'roomStart', 'roomDraw', 'ext14Init', 'ext15Init', 'V68M', 'v68mInit', 'v68mCard', 'v68mMallInit', 'v68mBagInit', 'v68mDb', 'v68mRod', 'v68mTreasGot'],
  plane: ['V51P', 'V51P_AP', 'V57P', 'V57P_M', 'V73A', 'v51pInit', 'v57pInit', 'v65eAirInit', 'v73aInit', 'v73aNearGo', 'v73aSpeedStart', 'v51pMenu', 'v51pPanel', 'v51pBoard', 'v51pMgStart', 'v51pMgTick', 'v51pMgHud', 'v51pMgDraw', 'v51pMgFinish', 'v51pIslLanded', 'v51pSurface', 'v51pDrawGuide', 'v57pM7', 'v57pCam', 'v57pSetView', 'v57pRear', 'v57pPaint'],
  qa: ['V54Q', 'v54qInit', 'v54qOpen', 'v54qStart', 'v62kQaInit', 'v62kQaOpen', 'v62kQaRun', 'v62kUiInit', 'v62kOpen', 'v66tCss', 'v66tOpen'],
  jobs: ['V67S', 'V67J', 'v67lOpen', 'v67lRender', 'v67lStageInit', 'v67lStageGo', 'v67lStageOpen', 'v67lJobsInit', 'v67lAsk', 'v67lFixOpen'],
  levels: ['V78L', 'v78lStart', 'v78lPicker', 'v78lBest', 'v78lLevels', 'v78lChapterStars', 'v78lInit', 'V78L_MODES'],
  cave: ['V86K', 'v86kInit', 'v86kMoChonTang', 'v86kVao', 'v86kDiem', 'v86kDong'],
  v86data: ['V86B_DL', 'V86C_CT'],
  sports: ['v45SportsInit', 'V45SP'],
  magic: ['v50Open', 'v50Close', 'v50GOpen', 'v50Panel', 'v50WandImg', 'v50Robe', 'v50Wardrobe', 'V50_SPOTS', 'v50Spot', 'v50Draw', 'V50_GAMES', 'v51aOpen', 'v51aClose', 'v51aPanel', 'v51aQStart', 'v51aSpot', 'v51aMagicHooks', 'V75W', 'v75wInit', 'v75wDrawWand'],
  tech: ['v51tOpen', 'v51tClose', 'v51tGOpen', 'v51tGClose', 'v51tPanel', 'v51tCertShow', 'v51tBoard', 'v51tTeacher'],
  sea: ['v53sPirOpen', 'v53sPirInit'],
  arcade: ['openOlympics', 'kartEngine'],
  cook: ['V52LC', 'v52lcOpen', 'v52lcClose', 'v52lcFinish', 'v52lcInit', 'V52LD', 'v52ldInit', 'v52ldOpen', 'v52ldClose', 'v52ldAlt', 'v52lModal', 'v52lPanel', 'v52lRender', 'v52lGive'],
  online: ['v45Open', 'v45Beat', 'V45O', 'V45NET'],
  folkgames: ['v84gOpen', 'v84gClose', 'v84gFinish', 'v84gMode'],
  album: ['v84aOpen', 'v84aClose', 'v84aRender', 'v84aRenderDetail'],
  safe: ['v53cOpen', 'v53cPanel', 'v53cMisPanel', 'v53cQuiz', 'v53cMgOpen', 'v53cMgClose', 'v53cVehInit', 'v53cPlaneInit', 'v53cVehDraw', 'v53cFireDraw', 'v53cNightFx', 'v53cVehTick', 'v53cFireTick', 'v53cHud', 'v53cIncTick', 'v53cOverlay', 'v53cCam', 'v53cDeckCam', 'v53cDriveTick', 'v53cKey', 'v53cDrive', 'v53cExit', 'v53cTowerGo', 'v53cTowerDown', 'v53cTowerLeave', 'v53cEmStart', 'V53C_MIS', 'V53C_FOOD', 'V53C_FG'],
  studio: ['v75uOpen', 'v75uClose', 'v75uArr', 'v75uPanelFill', 'v75uChanged', 'v75uReset', 'v75uResetAll', 'v75uPlayReset', 'v75uEditorUi'],
  planet: ['V56P', 'V56P_PHI', 'V56P_AR', 'v56pPow', 'v56pSunA', 'v56pInit', 'v56pActive', 'v56pToggle', 'v56pBack', 'v56pCheck', 'v56pZFit', 'v56pZMin', 'v56pSeaCache', 'v56pCloudRing', 'v56pStarCache', 'v56pSpace', 'v56pSky', 'v56pCv', 'v56pLandEdge', 'v56pAurRing', 'v56pAtmImg'],
  coach: ['V40', 'v40Init', 'v40Open', 'v40Close', 'v40Msg', 'v44CoachInit', 'rsNow', 'v76oInit', 'v76gInit', 'v76gChip', 'v77nInit'],
  story: ['V70S', 'V70S_CH', 'V70S_PEOPLE', 'v70sInit', 'v70sBook', 'v70sPan', 'v70sLines', 'v70sChoice', 'v70sType', 'v70sFree', 'v70sMe', 'v70sPt', 'v70sTick', 'v70sUi', 'v70eCss', 'v70eOpen', 'v70eRender', 'v70eClose', 'v70eAchHtml', 'V78S', 'V78S_CH', 'V78S_PRO', 'V78S_CAST', 'v78sInit', 'v78sSt', 'v78sMap', 'v78sOpenMap', 'v78sMapClose', 'v78sPlay', 'V78R', 'V78R_DEX', 'v78rInit', 'v78rS', 'v78rOpen', 'v78rGrant', 'v78rTp'],
  living: ['V85E', 'v85Act', 'v85ActNguon', 'v85eInit', 'V85B', 'v85bInit', 'v85bMo', 'v85bDong', 'v85bCo', 'v85bThem', 'V85F', 'v85fInit', 'v85fSo', 'V85C', 'v85cInit', 'v85cCoInit', 'v85cMo', 'V85S', 'V85S2', 'v85sInit', 'v85sCau', 'v85sSoMo', 'v53sFishOpen', 'v53sBookOpen', 'v53sAll', 'v53sFishDraw', 'v53sSc', 'v53sLook', 'v53sCaught', 'v53sTxt', 'v53sTod', 'v53sPick', 'v53sCondTxt', 'V53S_EXTRA', 'V85K', 'v85kInit', 'v85kMoCho', 'v85kMoBep', 'v85kDong', 'v85mInit', 'V86D', 'V86D_CHO', 'v86dInit', 'v86dSuc', 'v86dDoiSuc', 'v86dNgu', 'V86L', 'V86L_LE', 'v86lInit', 'v86lHom', 'v86lMoLich', 'V86B', 'v86bInit', 'v86bTim', 'v86bNoiChuyen', 'v86bTangQua', 'v86bMo', 'v86bMoCanh', 'v86bSinhNhat', 'V86N', 'V86N_BAC', 'v86nInit', 'v86nS', 'v86nBac', 'v86nLoadTileset', 'v86nLoadMap', 'v86nProp', 'v86nMoNangCap', 'v86nMoKinh', 'v86nVao', 'v86nDong', 'V86C', 'v86cInit', 'v86cRegisterItems', 'v86cMo', 'v86cChe', 'v86cDatMay', 'v86cTuoiTuDong', 'v86cDaMo'],
};
// v74l: hằng dữ liệu lớn nằm GIỮA file code (danh mục ~4 600 sách của thư viện) → tách ra dist/cat.<hash>.json, trong bản gói còn "let BOOKS = [];".
// js/ext/v74l-load.js nạp lúc rảnh sau khi hiện màn đăng nhập (hoặc ngay khi mở thư viện). Không thấy mẫu → giữ nguyên, chỉ báo.
const LAZY_CONST = {'js/games/library.js':{key:'cat', names:['BOOKS', 'PICBOOKS', 'QBOOKS', 'COMIC_PLOTS']}};
// v74l: bảng băm ảnh/css cho service worker (ảnh không đổi → không bao giờ hỏi lại máy chủ; đổi → tải bản mới)
const MAN_DIRS = ['assets', 'css'], MAN_EXT = /\.(png|gif|jpe?g|webp|svg|css)$/i;
const hash = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 10);
const sig = list => { let h = 5381; const s = list.join('|'); for(let i = 0; i < s.length; i++) h = ((h*33) ^ s.charCodeAt(i)) >>> 0; return h.toString(16); };

(async () => {
  const t0 = Date.now();
  let html = fs.readFileSync(HTML, 'utf8');
  const FILES = [...html.match(/const FILES = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(x => x[1]);
  // 1. kiểm tra trùng tên khai báo cấp trên cùng (const/let trùng = sập game; function trùng = đè lặng lẽ → chỉ báo)
  const seen = new Map(), clash = [];
  for(const f of FILES){ const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
    for(const m of src.matchAll(/^(?:const|let|class)\s+([A-Za-z_$][\w$]*)/gm)){ const n = m[1]; if(seen.has(n) && seen.get(n) !== f) clash.push(n + ': ' + seen.get(n) + ' & ' + f); seen.set(n, f); } }
  if(clash.length){ console.error('LỖI: const/let trùng tên ở cấp trên cùng:\n' + clash.join('\n')); process.exit(1); }
  // 2. nối file, tách dữ liệu lớn + tách chunk nạp theo vùng/tính năng
  const acorn = AC();
  fs.mkdirSync(DIST, {recursive:true});
  const old = fs.readdirSync(DIST); const lazy = {}, parts = [], chunkParts = {};
  for(const f of FILES){ const src = fs.readFileSync(path.join(ROOT, f), 'utf8'), L = LAZY[f];
    if(L){ const val = vm.runInNewContext(src + '\n;' + L.name); const json = JSON.stringify(val);
      if(L.js){ const code = `${L.name}=${json};`; const fn = `chunk-${L.key}.${hash(code)}.js`; fs.writeFileSync(path.join(DIST, fn), code); lazy[L.key] = 'dist/' + fn; }
      else { const fn = `${L.key}.${hash(json)}.json`; fs.writeFileSync(path.join(DIST, fn), json); lazy[L.key] = 'dist/' + fn; }
      parts.push(`let ${L.name} = null; // v61l: tải lười từ ${lazy[L.key]}`); continue; }
    const LC = LAZY_CONST[f]; let s2 = src;
    if(LC){ const data = {};
      if(acorn){
        const ast = acorn.parse(s2, {ecmaVersion:'latest', sourceType:'script', allowReturnOutsideFunction:true});
        const want = new Set(LC.names), reps = [];
        for(const st of ast.body) if(st.type === 'VariableDeclaration'){
          for(const d of st.declarations) if(d.id && want.has(d.id.name) && d.init && st.declarations.length === 1){
            const rawInit = s2.slice(d.init.start, d.init.end);
            data[d.id.name] = vm.runInNewContext('(' + rawInit + ')');
            reps.push({start:st.start, end:st.end, rep:`let ${d.id.name} = ${Array.isArray(data[d.id.name]) ? '[]' : '{}'};`});
          }
        }
        for(const r of reps.sort((a, b) => b.start - a.start)) s2 = s2.slice(0, r.start) + r.rep + s2.slice(r.end);
      }
      if(Object.keys(data).length){ const json = JSON.stringify(data), fn = `${LC.key}.${hash(json)}.json`; fs.writeFileSync(path.join(DIST, fn), json); lazy[LC.key] = 'dist/' + fn; } }
    const CF = CHUNK_FILES[f];
    if(CF){
      if(CF.splitMid){
        const i0 = s2.indexOf(CHUNK_START), i1 = s2.indexOf(CHUNK_END);
        if(i0 < 0 || i1 < i0){ console.error('Không thấy start/end trong ' + f); process.exit(1); }
        parts.push(s2.slice(0, i0) + '\n' + s2.slice(i1 + CHUNK_END.length));
        (chunkParts[CF.chunk] || (chunkParts[CF.chunk] = [])).push('// ' + f + '\n' + s2.slice(i0 + CHUNK_START.length, i1));
      } else if(CF.split || CF.splitTop){
        const idx = s2.indexOf(CHUNK_MARK);
        if(idx < 0){ console.error('Không thấy ' + CHUNK_MARK + ' trong ' + f); process.exit(1); }
        const p0 = s2.slice(0, idx), p1 = s2.slice(idx + CHUNK_MARK.length);
        parts.push(CF.splitTop ? p1 : p0);
        (chunkParts[CF.chunk] || (chunkParts[CF.chunk] = [])).push('// ' + f + '\n' + (CF.splitTop ? p0 : p1));
      } else {
        parts.push('');
        (chunkParts[CF.chunk] || (chunkParts[CF.chunk] = [])).push('// ' + f + '\n' + s2);
      }
      continue;
    }
    parts.push(s2); }
  // rút gọn TỪNG file (song song) rồi mới bọc chung 1 scope; thêm ';' cuối mỗi file để ranh giới y như bản gốc
  const mins = await Promise.all(parts.map((src, i) => !src.trim() || RAW.has(FILES[i]) || LAZY[FILES[i]] ? src :
    esbuild.transform(src, {loader:'js', minifyWhitespace:true, minifySyntax:true, minifyIdentifiers:false, legalComments:'none', charset:'utf8', target:'es2020', logLevel:'error', sourcefile:FILES[i]}).then(r => r.code)));
  // v74l: biên dịch từng chunk (chỉ giữ khai báo ngoài cần chia sẻ ở core; phần nội bộ gói kín trong IIFE của chunk)
  const coreJoined = mins.join('\n'), chunkMeta = [];
  const collectDecls = (ast) => {
    const out = new Set();
    for(const st of ast.body){
      if((st.type === 'FunctionDeclaration' || st.type === 'ClassDeclaration') && st.id) out.add(st.id.name);
      else if(st.type === 'VariableDeclaration') for(const d of st.declarations) if(d.id && d.id.type === 'Identifier') out.add(d.id.name);
    }
    return out;
  };
  const coreDeclared = new Set();
  if(acorn) for(const m of mins){ if(!m || !m.trim()) continue; try { for(const n of collectDecls(acorn.parse(m, {ecmaVersion:'latest', sourceType:'script', allowReturnOutsideFunction:true}))) coreDeclared.add(n); } catch(e){} }
  const allChunkRaw = Object.values(chunkParts).map(a => a.join('\n')).join('\n'), allChunkExports = new Set(), chunkFnOf = new Map(), chunkVarOf = new Map();
  if(acorn) for(const [cname, list] of Object.entries(chunkParts)){
    const rawChunk = list.join('\n;\n');
    const ast = acorn.parse(rawChunk, {ecmaVersion:'latest', sourceType:'script', allowReturnOutsideFunction:true, allowHashBang:true});
    const decls = collectDecls(ast), force = new Set(CHUNK_FORCE[cname] || []), exported = new Set();
    const otherChunks = Object.entries(chunkParts).filter(([k]) => k !== cname).map(([, a]) => a.join('\n')).join('\n');
    const extHaystack = coreJoined + '\n' + otherChunks;
    for(const id of decls) if(force.has(id) || new RegExp('\\b' + id + '\\b').test(extHaystack)){ exported.add(id); allChunkExports.add(id); }
    for(const st of ast.body){
      if(st.type === 'FunctionDeclaration' && st.id && exported.has(st.id.name)) chunkFnOf.set(st.id.name, cname);
      else if(st.type === 'VariableDeclaration') for(const d of st.declarations) if(d.id && exported.has(d.id.name)){
        if(d.init && /Function/.test(d.init.type)) chunkFnOf.set(d.id.name, cname); else chunkVarOf.set(d.id.name, cname);
      }
    }
    const hoisted = [], edits = [];
    for(const st of ast.body){
      if(st.type === 'FunctionDeclaration' && st.id && exported.has(st.id.name)){
        hoisted.push(`${st.id.name}=${st.async ? 'async ' : ''}function${st.generator ? '*' : ''} ${st.id.name}${rawChunk.slice(st.id.end, st.end)};`);
        edits.push({start:st.start, end:st.end, rep:''});
      } else if(st.type === 'ClassDeclaration' && st.id && exported.has(st.id.name)){
        edits.push({start:st.start, end:st.end, rep:`${st.id.name}=class ${st.id.name}${rawChunk.slice(st.id.end, st.end)};`});
      } else if(st.type === 'VariableDeclaration'){
        const hasExp = st.declarations.some(d => d.id && d.id.type === 'Identifier' && exported.has(d.id.name));
        if(!hasExp) continue;
        const rep = st.declarations.map(d => {
          if(d.id && d.id.type === 'Identifier' && exported.has(d.id.name)) return d.init ? `${d.id.name}=(${rawChunk.slice(d.init.start, d.init.end)})` : '';
          return `${st.kind} ${rawChunk.slice(d.start, d.end)}`;
        }).filter(Boolean).join(';') + ';';
        edits.push({start:st.start, end:st.end, rep});
      }
    }
    let body = rawChunk;
    for(const ed of edits.sort((a, b) => b.start - a.start)) body = body.slice(0, ed.start) + ed.rep + body.slice(ed.end);
    const wrapped = `(function(){\n'use strict';\n${hoisted.join('\n')}\n${body}\n})();\n`;
    const minChunk = (await esbuild.transform(wrapped, {loader:'js', minifyWhitespace:true, minifySyntax:true, minifyIdentifiers:false, legalComments:'none', charset:'utf8', target:'es2020', logLevel:'error', sourcefile:`chunk-${cname}.js`})).code;
    new vm.Script(minChunk, {filename:`chunk-${cname}.js`});
    const chFn = `chunk-${cname}.${hash(minChunk)}.js`;
    fs.writeFileSync(path.join(DIST, chFn), minChunk);
    lazy['chunk-' + cname] = 'dist/' + chFn;
    chunkMeta.push(`${cname}:${Math.round(Buffer.byteLength(minChunk)/1024)}KB/${Math.round(require('zlib').brotliCompressSync(minChunk).length/1024)}KB(${exported.size})`);
  }
  const chunkDeclList = [...allChunkExports].filter(n => !coreDeclared.has(n));
  // hàm của chunk ở core = "vỏ": *Init → không làm gì (v74lAfterChunk gọi lại sau khi nạp); hàm khác → nạp chunk rồi gọi thật
  const stubHelper = chunkDeclList.length ? `function __v74lCS(c,n,t,a){if(n==='rsNow'){try{if(window.HQFB&&typeof window.HQFB.now==='function')return window.HQFB.now()}catch(e){}return Date.now()}(window.__v74lCSlog||(window.__v74lCSlog=[])).push(c+':'+n);if(/Init$|^(v45Lab|v45Rubik|v51aMagicHooks|v70eCss|v66tCss|caroNew|goNew|v53cVehDraw|v53cFireDraw|v53cNightFx|v53cVehTick|v53cFireTick|v53cHud|v53cIncTick|v53cOverlay|v53cCam|v53cDeckCam|v53cDriveTick|v53cKey|v52ldAlt|v51pMgTick|v51pMgHud|v51pMgDraw|v51pMgFinish|v51pSurface|v51pDrawGuide|v57pPaint|v68mCard)$/.test(n)||typeof v74lStream!=='function')return;v74lStream(c).then(ok=>{if(!ok)return;const f=eval(n);if(typeof f==='function'&&!f.__v74lStub)f.apply(t,a)})}\n` : '';
  const chunkDecls = chunkDeclList.length ? stubHelper + `let ${chunkDeclList.map(n => chunkFnOf.has(n) ? `${n}=function(){return __v74lCS(${JSON.stringify(chunkFnOf.get(n))},${JSON.stringify(n)},this,arguments)}` : n).join(',')};\n` + chunkDeclList.filter(n => chunkFnOf.has(n)).map(n => `${n}.__v74lStub=1;`).join('') + '\n' : '';
  const varOnly = chunkDeclList.filter(n => chunkVarOf.has(n));
  if(varOnly.length) console.log('v74l: biến chunk (undefined tới khi nạp): ' + varOnly.map(n => chunkVarOf.get(n) + ':' + n).join(' '));
  // v74l: TÁCH HÀM LẠNH — hàm trong tools/build/v74l-cold.json (không được gọi lúc mở game, xem v74l-cover.js) chỉ giữ "vỏ" cùng tên
  // trong bản gói; thân hàm nằm ở dist/lazy.<hash>.json, tải ngay khi bản gói bắt đầu chạy (song song lúc khởi tạo).
  // Lần gọi đầu: dịch thân hàm bằng eval trực tiếp TRONG scope chung → thấy mọi tên như cũ, this/arguments giữ nguyên.
  // Chưa tải xong mà đã gọi (hiếm): tải đồng bộ. Không có acorn / danh sách → bỏ qua, bản gói như trước.
  const acorn2 = acorn, COLD = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'v74l-cold.json'), 'utf8')).files || {}; } catch(e){ return {}; } })();
  const lz = []; let lzFn = '', lzN = 0;
  if(acorn2 && Object.keys(COLD).length) FILES.forEach((f, i) => { const want = COLD[f]; if(!want || RAW.has(f) || LAZY[f] || (CHUNK_FILES[f] && !CHUNK_FILES[f].split && !CHUNK_FILES[f].splitTop && !CHUNK_FILES[f].splitMid)) return;
    let code = mins[i], fns; if(!code || !code.trim()) return;
    try { fns = AC.topFns(acorn2, code); } catch(e){ console.warn('v74l: không phân tích được ' + f + ' → giữ nguyên'); return; }
    const W = new Set(want), cnt = {}; fns.forEach(d => cnt[d.name] = (cnt[d.name] || 0) + 1);
    for(const d of fns.filter(d => W.has(d.name) && cnt[d.name] === 1).sort((a, b) => b.start - a.start)){
      const body = '(function' + code.slice(d.idEnd, d.end) + ')'; try { new vm.Script(body); } catch(e){ continue; }
      const id = lz.length; lz.push(body); lzN++;
      code = code.slice(0, d.start) + `function ${d.name}(){return __v74lZ(${id}).apply(this,arguments)}` + code.slice(d.end); }
    mins[i] = code; });
  let pro = '';
  if(lz.length){ const j = JSON.stringify(lz); lzFn = `lazy.${hash(j)}.json`; fs.writeFileSync(path.join(DIST, lzFn), j);
    pro = `const __v74lZS={src:null,url:${JSON.stringify('dist/' + lzFn)}};function __v74lZ(__v74lI){const __v74lC=__v74lZ.c||(__v74lZ.c=[]);if(__v74lC[__v74lI])return __v74lC[__v74lI];if(!__v74lZS.src){const __v74lX=new XMLHttpRequest();__v74lX.open('GET',__v74lZS.url,false);__v74lX.send();__v74lZS.src=JSON.parse(__v74lX.responseText);__v74lZ.sync=(__v74lZ.sync||0)+1}return __v74lC[__v74lI]=eval(__v74lZS.src[__v74lI])}fetch(__v74lZS.url).then(r=>r.ok?r.json():null).then(j=>{if(j&&!__v74lZS.src)__v74lZS.src=j}).catch(()=>{});\n`;
    lazy.code = 'dist/' + lzFn; }
  const code = "window.__RS_RAN = 1;\n(() => {\n'use strict';\n" + parts.filter(Boolean).join('\n') + "\n})();\n";
  const r = {code:"window.__RS_RAN=1;(()=>{'use strict';\n" + chunkDecls + pro + mins.filter(m => m && m.trim()).map(m => m.trim() + ';').join('\n') + "\n})();\n"};
  const vendor = fs.readFileSync(path.join(ROOT, VENDOR), 'utf8').trim();
  const out = vendor + '\n' + r.code;
  // kiểm tra cú pháp bản gói trước khi ghi
  new vm.Script(out, {filename:'bundle.js'});
  const fn = `game.${hash(out)}.js`; fs.writeFileSync(path.join(DIST, fn), out);
  // 3. xoá bản cũ trong dist/
  // v74l: bảng băm ảnh/css
  const man = {}; const walk = d => { if(!fs.existsSync(path.join(ROOT, d))) return; for(const e of fs.readdirSync(path.join(ROOT, d), {withFileTypes:true})){ const r = d + '/' + e.name;
    if(e.isDirectory()) walk(r); else if(MAN_EXT.test(e.name)) man[r] = hash(fs.readFileSync(path.join(ROOT, r))).slice(0, 8); } };
  MAN_DIRS.forEach(walk); let manFn = '';
  if(Object.keys(man).length){ const j = JSON.stringify(man); manFn = `assets.${hash(j)}.json`; fs.writeFileSync(path.join(DIST, manFn), j); }
  const keep = new Set([fn, manFn, ...Object.values(lazy).map(u => u.slice(5))]);
  for(const o of old) if(!keep.has(o) && /^(game|books|piano|cat|assets|lazy|chunk-[\w-]+)\.[0-9a-f]+\.(js|json)$/.test(o)) fs.unlinkSync(path.join(DIST, o));
  // 4. ghi vào index.html
  const info = {js:'dist/' + fn, sig:sig(FILES), kb:Math.round(require('zlib').brotliCompressSync(out).length/1024), lazy};
  const block = `<!--v61l-build--><script>window.V61L_BUILD=${JSON.stringify(info)};</script><!--/v61l-build-->`;
  if(!/<!--v61l-build-->[\s\S]*?<!--\/v61l-build-->/.test(html)){ console.error('Không thấy <!--v61l-build--> trong index.html'); process.exit(1); }
  html = html.replace(/<!--v61l-build-->[\s\S]*?<!--\/v61l-build-->/, block); fs.writeFileSync(HTML, html);
  // 5. service worker: phiên bản = hash bundle → bản mới tự thay cache cũ
  // v74l: phiên bản đổi khi bản gói, dữ liệu, trang chính hoặc bất kỳ ảnh/css nào đổi
  const pre = ['dist/' + fn].concat(lazy.code ? [lazy.code] : [], lazy.cat ? [lazy.cat] : []);
  const sw = fs.readFileSync(path.join(__dirname, 'sw.template.js'), 'utf8').replace('__V61L_VER__', hash(out + JSON.stringify(lazy) + html + manFn))
    .replace('__V61L_PRE__', JSON.stringify(pre)).replace('__V74L_MAN__', manFn ? 'dist/' + manFn : '').replace('__V74L_DIST__', JSON.stringify(['dist/' + fn].concat(Object.values(lazy))));
  fs.writeFileSync(path.join(ROOT, 'sw.js'), sw);
  const raw = Buffer.byteLength(code), min = Buffer.byteLength(out);
  console.log(`OK ${FILES.length} file → dist/${fn}  ${(raw/1e6).toFixed(2)} MB → ${(min/1e6).toFixed(2)} MB (brotli ~${info.kb} KB)  lười: ${Object.values(lazy).join(', ')}  ảnh/css: ${Object.keys(man).length}  hàm lạnh: ${lzN}${lzFn ? ' → dist/' + lzFn + ' (' + Math.round(fs.statSync(path.join(DIST, lzFn)).size/1024) + ' KB)' : ''}  chunks: ${chunkMeta.join(' ')}  ${Date.now() - t0} ms`);
})().catch(e => { console.error(e); process.exit(1); });
