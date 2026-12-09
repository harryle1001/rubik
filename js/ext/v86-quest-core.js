// ================= v86 · QUEST MANAGER: Lõi quản lý nhiệm vụ thống nhất (Chính / Phụ / Hằng ngày) =================
// Lưu thống nhất vào PROF.quests (khách: localStorage 'truong-quests-v1'), tự migrate từ PROF.v70s, PROF.v78s, PROF.v78r, PROF.v67l, truong-missions-v1.
// Chỉ chạy một mạch cốt truyện chính từ v78s (ẩn nút trùng Hành trình của v70s); liên kết danh mục 53 nhiệm vụ từ js/data/nhiem-vu.json.
var QuestManager = (() => {
  const V86Q_PHI = 1.618033988749895;
  const V86Q_LS_GUEST = 'truong-quests-v1';

  // Nhiệm vụ phụ chuẩn: 4 muông thú & 2 khu bí mật (v78r) + 2 việc thầy cô/tin học (v67l) + 2 giao tiếp NPC (v78r / v38)
  const V86Q_SIDE_DEF = [
    {id:'side:teach', jsonId:'nv-c1-phu-2', ic:'🧑‍🏫', t:'Giúp thầy cô mang đồ', d:'Tìm thầy cô có bong bóng 📦 và mang đồ tới phòng đích.', goal:1, kind:'v67l', act:'teach'},
    {id:'side:it',    jsonId:'nv-c1-phu-4', ic:'💻', t:'Sửa máy phòng Tin học', d:'Tới Trường Tin học sửa máy hỏng giúp Cô Lam & Thầy Bit.', goal:1, kind:'v67l', act:'it'},
    {id:'side:soc',   jsonId:'nv-c2-phu-1', ic:'🐿️', t:'Ba hạt dẻ của Bạn Sóc', d:'Tìm đủ 3 hạt dẻ quanh bãi cỏ phía Tây cổng trường.', goal:3, kind:'v78r', sec:'wild'},
    {id:'side:tho',   jsonId:'nv-c2-phu-5', ic:'🐇', t:'Đường chuông gió Bạn Thỏ', d:'Chạm chuông gió 1 và chạy kịp tới chuông gió 2 phía Nam.', goal:1, kind:'v78r', sec:'wind'},
    {id:'side:cu',    jsonId:'nv-c3-phu-5', ic:'🦉', t:'Vườn cửa đỏ Bác Cú Mèo', d:'Dùng Chìa Khóa Đỏ mở Vườn Cửa Đỏ phía Đông đảo.', goal:1, kind:'v78r', sec:'red'},
    {id:'side:rua',   jsonId:'nv-c5-phu-1', ic:'🐢', t:'Cồn cát giữa hồ Cụ Rùa', d:'Dùng Bước Trên Sóng ra cồn cát giữa hồ phía Đông Bắc.', goal:1, kind:'v78r', sec:'lagoon'},
    {id:'side:mist',  jsonId:'',            ic:'🌫️', t:'Thung lũng sương', d:'Dùng Đèn Ánh Sáng soi đường vào Thung lũng sương.', goal:1, kind:'v78r', sec:'mist'},
    {id:'side:fence', jsonId:'',            ic:'🌼', t:'Vườn rào thấp', d:'Dùng Nhảy Cam nhảy qua hàng rào thấp phía Đông.', goal:1, kind:'v78r', sec:'fence'},
    {id:'side:npc',   jsonId:'',            ic:'💞', t:'Trò chuyện bạn đồng hành', d:'Gặp gỡ và trò chuyện cùng một người bạn cốt truyện.', goal:1, kind:'fr'},
    {id:'side:host',  jsonId:'nv-c1-phu-1', ic:'🏠', t:'Thăm chủ nhà khu phố', d:'Bước vào một ngôi nhà trên phố và chào hỏi chủ nhà.', goal:1, kind:'host'}
  ];

  const V86Q_CSS = `
.v86qTabs{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px 6px 5px;border-bottom:1px solid rgba(255,210,63,.24);background:rgba(8,12,28,.45)}
.v86qTabs button{min-height:34px;min-width:44px;padding:4px 6px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#cfd8ff;font:800 14px/1.15 Nunito,system-ui,sans-serif;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:background .162s,color .162s,border-color .162s}
.v86qTabs button[aria-selected="true"]{background:#ffd23f;color:#1a1400;border-color:#ffd23f;font-weight:900}
body.v32phone .v86qTabs button,body.touchdev .v86qTabs button{min-height:44px;font-size:15px}
#mtrack.v86qOn,#mtrack.v86qOn li,#mtrack.v86qOn li span,#mtrack.v86qOn li small{font-size:14px}
#mtrack.v86qOn ol{max-height:min(28vh,184px)!important;overflow-y:auto!important;padding:6px 8px 8px 10px;list-style:none}
body.v32phone #stage .mtrack.v32sheet.v86qOn ol{max-height:min(54dvh,310px)!important}
html:not(.v75uArr) body.v32phone #stage .mtrack.v32sheet.v86qOn,html:not(.v75uArr) body.v32phone #stage .mlog.v32sheet,body.v32phone #stage .mtrack.v32sheet.v86qOn,body.v32phone #stage .mlog.v32sheet{z-index:95!important;background:#0e142e!important;filter:none!important;opacity:1!important;box-shadow:0 12px 32px rgba(0,0,0,.75)}
body.v32phone #stage .mtrack.v32sheet.v86qOn .mthead{background:#162047}
body.v32phone #stage .mtrack.v32sheet.v86qOn .v86qTabs{background:#121a3b}
body.v32phone.v86qSheetOpen #v86lChip,body.v32phone.v86qSheetOpen #mentor.mentor,body.v32phone:has(.mtrack.v32sheet) #v86lChip,body.v32phone:has(.mtrack.v32sheet) #mentor.mentor{display:none!important}
@media (orientation:landscape) and (max-height:500px){body.v32phone #stage .mtrack.v32sheet.v86qOn{top:calc(var(--v32t) + 48px)!important;width:min(360px,calc(100% - 140px))!important}body.v32phone #stage .mtrack.v32sheet.v86qOn ol{max-height:calc(100dvh - 172px)!important}}
#mtrackList li.v86qRow{list-style:none;margin:0 0 5px;padding:6px 8px;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);font-size:14px;line-height:1.3;display:flex;flex-direction:column;gap:2px}
#mtrackList li.v86qRow.v86qAct{cursor:pointer}
#mtrackList li.v86qRow.v86qAct:hover{background:rgba(255,210,63,.14);border-color:rgba(255,210,63,.45)}
#mtrackList li.v86qRow.v86qNow{background:rgba(255,210,63,.16);border-color:rgba(255,210,63,.55);box-shadow:inset 3px 0 0 #ffd23f}
#mtrackList li.v86qRow.v86qDone{opacity:.62}
#mtrackList li.v86qRow .v86qTop{display:flex;align-items:flex-start;gap:5px;color:#fff;font-weight:800}
#mtrackList li.v86qRow .v86qSub{font-size:14px;color:#cfd8ff;opacity:.88;display:block}
#mtrackList li.v86qRow.v86qBtn{cursor:pointer;text-align:center;align-items:center;justify-content:center;min-height:44px;background:rgba(255,210,63,.18);border-color:rgba(255,210,63,.65);color:#ffd23f;font-weight:900}
#mtrackList li.v38h{margin:6px 0 4px 0!important;padding:2px 2px 3px;font-size:14px!important}
.v86qMtabs{margin-bottom:10px;flex-wrap:wrap}
.v86qMtabs button{min-height:44px;min-width:44px;font-size:16px}
#mlist li.v86qMrow{cursor:pointer}
#mlist li .v86qTag{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:999px;font-size:14px;font-weight:800;background:rgba(255,210,63,.2);color:#ffd23f}
`;

  const Q = {
    ready: false,
    guest: null,
    lastProf: '',
    catalog: null,
    byId: Object.create(null),
    mTab: 'main', // modal #mMissions tab: 'main' | 'side' | 'daily' | 'all'
    loadingCat: false
  };

  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  }

  function defState(){
    return {
      v: 1,
      tab: 'main',
      main: { on: 0, intro: 0, ch: [], lv: {}, seen: [], last: '', done: {}, legacyV70s: null },
      side: { done: {}, prog: {}, talked: {} },
      daily: { prog: {}, done: {}, migratedMstate: 0 },
      migratedAt: 0
    };
  }

  function readGuest(){
    if(Q.guest) return Q.guest;
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(V86Q_LS_GUEST) || 'null'); } catch(e){}
    Q.guest = normalizeState(raw);
    return Q.guest;
  }

  function normalizeState(raw){
    const d = defState();
    if(!raw || typeof raw !== 'object') return d;
    if(raw.tab === 'main' || raw.tab === 'side' || raw.tab === 'daily') d.tab = raw.tab;
    if(raw.main && typeof raw.main === 'object'){
      d.main.on = raw.main.on ? 1 : 0;
      d.main.intro = raw.main.intro ? 1 : 0;
      if(Array.isArray(raw.main.ch)) d.main.ch = raw.main.ch.slice();
      if(raw.main.lv && typeof raw.main.lv === 'object') d.main.lv = Object.assign({}, raw.main.lv);
      if(Array.isArray(raw.main.seen)) d.main.seen = raw.main.seen.slice();
      if(typeof raw.main.last === 'string') d.main.last = raw.main.last;
      if(raw.main.done && typeof raw.main.done === 'object') d.main.done = Object.assign({}, raw.main.done);
      if(raw.main.legacyV70s) d.main.legacyV70s = raw.main.legacyV70s;
    }
    if(raw.side && typeof raw.side === 'object'){
      if(raw.side.done && typeof raw.side.done === 'object') d.side.done = Object.assign({}, raw.side.done);
      if(raw.side.prog && typeof raw.side.prog === 'object') d.side.prog = Object.assign({}, raw.side.prog);
      if(raw.side.talked && typeof raw.side.talked === 'object') d.side.talked = Object.assign({}, raw.side.talked);
    }
    if(raw.daily && typeof raw.daily === 'object'){
      if(raw.daily.prog && typeof raw.daily.prog === 'object') d.daily.prog = Object.assign({}, raw.daily.prog);
      if(raw.daily.done && typeof raw.daily.done === 'object') d.daily.done = Object.assign({}, raw.daily.done);
      if(raw.daily.migratedMstate) d.daily.migratedMstate = +raw.daily.migratedMstate || 0;
    }
    d.migratedAt = raw.migratedAt || 0;
    return d;
  }

  function hasProf(){ return typeof PROF !== 'undefined' && !!PROF; }

  function saveState(){
    try {
      if(hasProf()){
        if(typeof saveProfile === 'function') saveProfile();
      } else {
        localStorage.setItem(V86Q_LS_GUEST, JSON.stringify(readGuest()));
      }
    } catch(e){}
  }

  function mirrorDailyToMstate(st){
    try {
      if(typeof mstate !== 'object' || !mstate) return;
      for(const k in mstate){
        if(Object.prototype.hasOwnProperty.call(mstate, k)) delete mstate[k];
      }
      for(const k in st.daily.prog) mstate[k] = st.daily.prog[k];
      for(const k in st.daily.done){
        if(st.daily.done[k]) mstate[k + '_done'] = true;
      }
    } catch(e){}
  }

  function migrateDailyMstateOnce(st){
    if(st.daily.migratedMstate){
      // Older guest saves may already contain the unclaimed shared progress.
      if(!hasProf()) { try { if(localStorage.getItem('truong-missions-v1')) localStorage.setItem('truong-missions-v1-claimed', '1'); } catch(e){} }
      return;
    }
    try {
      const rawStr = localStorage.getItem('truong-missions-v1');
      if(localStorage.getItem('truong-missions-v1-claimed')) { st.daily.migratedMstate = Date.now(); return; }
      if(rawStr){
        const ms = JSON.parse(rawStr || '{}') || {};
        if(typeof MISSIONS !== 'undefined' && Array.isArray(MISSIONS)){
          for(const m of MISSIONS){
            const p = +ms[m.id] || 0;
            const dn = !!ms[m.id + '_done'];
            if(p > (st.daily.prog[m.id] || 0)) st.daily.prog[m.id] = p;
            if(dn && !st.daily.done[m.id]) st.daily.done[m.id] = true;
          }
        }
        // Persist the recipient before marking the shared legacy data claimed.
        st.daily.migratedMstate = Date.now();
        st.migratedAt = st.migratedAt || Date.now();
        if(hasProf()){
          if(typeof saveProfile !== 'function' || typeof ACC_NAME === 'undefined' || !ACC_NAME) { st.daily.migratedMstate = 0; return; }
          saveProfile();
          const saved = typeof accLoad === 'function' && accLoad().users?.[ACC_NAME]?.profile?.quests;
          if(!saved || saved.daily?.migratedMstate !== st.daily.migratedMstate) { st.daily.migratedMstate = 0; return; }
        } else localStorage.setItem(V86Q_LS_GUEST, JSON.stringify(st));
        localStorage.setItem('truong-missions-v1-claimed', '1');
      }
    } catch(e){}
    st.daily.migratedMstate = Date.now();
  }

  function syncMainWithV78s(st){
    const s78 = hasProf()
      ? (PROF.v78s && typeof PROF.v78s === 'object' ? PROF.v78s : (PROF.v78s = {v:1, on:0, intro:0, lv:{}, ch:[], seen:[], last:''}))
      : (() => { try { return typeof v78sSt === 'function' ? v78sSt() : null; } catch(e){ return null; } })();
    if(!s78) return;
    if(!s78.lv || typeof s78.lv !== 'object') s78.lv = {};
    // Merge levels (keep max stars)
    for(const k in s78.lv){
      const v = +s78.lv[k] || 0;
      if(v > (st.main.lv[k] || 0)) st.main.lv[k] = v;
      if(v > 0 && !st.main.done[k]) st.main.done[k] = Date.now();
    }
    for(const k in st.main.lv){
      const v = +st.main.lv[k] || 0;
      if(v > (s78.lv[k] || 0)) s78.lv[k] = v;
    }
    // Merge completed chapters
    const chSet = new Set([...(s78.ch || []), ...(st.main.ch || [])]);
    st.main.ch = [...chSet];
    s78.ch = [...chSet];
    // Merge seen intros
    const seenSet = new Set([...(s78.seen || []), ...(st.main.seen || [])]);
    st.main.seen = [...seenSet];
    s78.seen = [...seenSet];
    if(s78.on) st.main.on = 1; else if(st.main.on) s78.on = 1;
    if(s78.intro) st.main.intro = 1; else if(st.main.intro) s78.intro = 1;
    if(s78.last) st.main.last = s78.last; else if(st.main.last) s78.last = st.main.last;
  }

  function syncSideFromLegacy(st){
    let changed = false;
    // Sync from PROF.v78r (secrets, nuts, friends)
    try {
      const r78 = hasProf() ? PROF.v78r : (typeof V78R !== 'undefined' && V78R.Gs ? V78R.Gs : null);
      if(r78){
        if(r78.sec){
          const mapSec = {wild:'side:soc', wind:'side:tho', red:'side:cu', lagoon:'side:rua', mist:'side:mist', fence:'side:fence'};
          for(const k in mapSec){
            const qid = mapSec[k];
            if(r78.sec[k]){
              if(!st.side.done[qid]){ st.side.done[qid] = Date.now(); changed = true; }
              const def = V86Q_SIDE_DEF.find(x => x.id === qid);
              const g = (def && def.goal) || 1;
              if((st.side.prog[qid] || 0) < g){ st.side.prog[qid] = g; changed = true; }
            }
          }
        }
        if(r78.nut && r78.nut.got){
          const n = Object.keys(r78.nut.got).length;
          if(n > (st.side.prog['side:soc'] || 0)){ st.side.prog['side:soc'] = n; changed = true; }
        }
        if(r78.fr && Object.values(r78.fr).some(f => f && (f.h > 0 || f.t))){
          if(!st.side.done['side:npc']){ st.side.done['side:npc'] = Date.now(); changed = true; }
          if((st.side.prog['side:npc'] || 0) < 1){ st.side.prog['side:npc'] = 1; changed = true; }
        }
      }
    } catch(e){}
    // Sync from PROF.v67l (carry / fix)
    try {
      const s67 = hasProf() ? PROF.v67l : null;
      if(s67 && s67.cnt){
        if(s67.cnt.carry > 0){
          if(s67.cnt.carry > (st.side.prog['side:teach'] || 0)){ st.side.prog['side:teach'] = s67.cnt.carry; changed = true; }
          if(!st.side.done['side:teach']){ st.side.done['side:teach'] = Date.now(); changed = true; }
        }
        if(s67.cnt.fix > 0){
          if(s67.cnt.fix > (st.side.prog['side:it'] || 0)){ st.side.prog['side:it'] = s67.cnt.fix; changed = true; }
          if(!st.side.done['side:it']){ st.side.done['side:it'] = Date.now(); changed = true; }
        }
      }
    } catch(e){}
    return changed;
  }

  function migrate(force){
    const logged = hasProf();
    const profName = logged ? String(PROF.name || '') : '__guest__';
    let st = logged ? PROF.quests : Q.guest;
    const profChanged = Q.lastProf !== profName;
    const need = !!force || profChanged || !st || typeof st !== 'object' || !st.migratedAt || !st.daily || !st.daily.migratedMstate;
    if(!need) return st;

    if(logged){
      if(!PROF.quests || typeof PROF.quests !== 'object') PROF.quests = defState();
      else PROF.quests = normalizeState(PROF.quests);
      st = PROF.quests;
    } else {
      st = readGuest();
    }
    Q.lastProf = profName;

    // Migrate old PROF.v70s once (retire competing story loop while keeping legacy titles)
    if(logged && PROF.v70s && typeof PROF.v70s === 'object'){
      const o70 = PROF.v70s;
      if(!st.main.legacyV70s && ((o70.done && o70.done.length) || (o70.qd && o70.qd.length) || (o70.titles && o70.titles.length))){
        st.main.legacyV70s = {
          done: Array.isArray(o70.done) ? o70.done.slice() : [],
          qd: Array.isArray(o70.qd) ? o70.qd.slice() : [],
          titles: Array.isArray(o70.titles) ? o70.titles.slice() : [],
          title: o70.title || ''
        };
      }
      if(o70.on) o70.on = 0; // unified main storyline runs via v78s only
    }

    syncMainWithV78s(st);
    syncSideFromLegacy(st);
    migrateDailyMstateOnce(st);
    mirrorDailyToMstate(st);
    if(profChanged && typeof V38 === 'object' && V38) V38.mDay = -1;

    st.migratedAt = st.migratedAt || Date.now();
    return st;
  }

  function state(){
    const logged = hasProf();
    const profName = logged ? String(PROF.name || '') : '__guest__';
    const st = logged ? PROF.quests : Q.guest;
    if(st && typeof st === 'object' && Q.lastProf === profName && st.migratedAt && st.daily && st.daily.migratedMstate) return st;
    return migrate(false);
  }

  function emit(detail){
    try { window.dispatchEvent(new CustomEvent('v86:quest', { detail })); } catch(e){}
  }

  function getCatalogByGroup(loai){
    if(!Q.catalog || !Array.isArray(Q.catalog.nhiem_vu)) return [];
    return Q.catalog.nhiem_vu.filter(q => q.loai === loai);
  }

  // ---------- Unified mutations (single source of truth: PROF.quests) ----------
  function onMainLevel(id, stars, first){
    const st = state();
    const s = Math.max(1, Math.min(3, Math.round(+stars || 1)));
    const prev = st.main.lv[id] || 0;
    if(s > prev) st.main.lv[id] = s;
    st.main.done[id] = st.main.done[id] || Date.now();
    syncMainWithV78s(st);
    saveState();
    emit({ group: 'main', id, stars: s, first: !!first });
    refreshUi();
    return st;
  }

  function onMainChapter(chId){
    const st = state();
    if(!st.main.ch.includes(chId)) st.main.ch.push(chId);
    st.main.done['ch:' + chId] = st.main.done['ch:' + chId] || Date.now();
    syncMainWithV78s(st);
    saveState();
    emit({ group: 'main', id: 'ch:' + chId, chapter: chId });
    refreshUi();
    return st;
  }

  function progress(group, id, delta, meta){
    const st = state();
    const n = delta == null ? 1 : +delta;
    if(group === 'main'){
      const stars = (meta && meta.stars) || 3;
      if(typeof V78S_CH !== 'undefined' && Array.isArray(V78S_CH)){
        const lv = V78S_CH.some(C => C.L.some(L => L.id === id));
        if(lv) return onMainLevel(id, stars, !st.main.lv[id]);
      }
      st.main.done[id] = Date.now();
      saveState();
      emit({ group: 'main', id, meta });
      refreshUi();
      return st;
    }
    if(group === 'side'){
      const def = V86Q_SIDE_DEF.find(x => x.id === id || x.jsonId === id);
      const qid = def ? def.id : id;
      const goal = def ? (def.goal || 1) : ((meta && meta.goal) || 1);
      const cur = (st.side.prog[qid] || 0) + n;
      st.side.prog[qid] = cur;
      if(cur >= goal && !st.side.done[qid]) st.side.done[qid] = Date.now();
      if(def && def.jsonId && st.side.done[qid]) st.side.done[def.jsonId] = st.side.done[qid];
      saveState();
      emit({ group: 'side', id: qid, prog: cur, done: !!st.side.done[qid], meta });
      refreshUi();
      return st;
    }
    if(group === 'daily'){
      const m = typeof MISSIONS !== 'undefined' ? MISSIONS.find(x => x.id === id) : null;
      const goal = m ? (m.goal || 1) : ((meta && meta.goal) || 1);
      const cur = (st.daily.prog[id] || 0) + n;
      st.daily.prog[id] = cur;
      if(cur >= goal) st.daily.done[id] = true;
      mirrorDailyToMstate(st);
      saveState();
      emit({ group: 'daily', id, prog: cur, done: !!st.daily.done[id] });
      refreshUi();
      return st;
    }
    return st;
  }

  function complete(group, id, meta){
    const st = state();
    if(group === 'main'){
      return progress('main', id, 1, meta);
    }
    if(group === 'side'){
      const def = V86Q_SIDE_DEF.find(x => x.id === id || x.jsonId === id);
      const qid = def ? def.id : id;
      const goal = def ? (def.goal || 1) : ((meta && meta.goal) || 1);
      st.side.prog[qid] = Math.max(st.side.prog[qid] || 0, goal);
      if(!st.side.done[qid]) st.side.done[qid] = Date.now();
      if(def && def.jsonId) st.side.done[def.jsonId] = st.side.done[qid];
      saveState();
      emit({ group: 'side', id: qid, prog: st.side.prog[qid], done: true, meta });
      refreshUi();
      return st;
    }
    if(group === 'daily'){
      const m = typeof MISSIONS !== 'undefined' ? MISSIONS.find(x => x.id === id) : null;
      const goal = m ? (m.goal || 1) : ((meta && meta.goal) || 1);
      st.daily.prog[id] = Math.max(st.daily.prog[id] || 0, goal);
      st.daily.done[id] = true;
      mirrorDailyToMstate(st);
      saveState();
      emit({ group: 'daily', id, prog: st.daily.prog[id], done: true });
      refreshUi();
      return st;
    }
    return st;
  }

  function isDailyDone(id){
    return !!state().daily.done[id];
  }

  function syncDailyFromMstate(id){
    const st = state();
    if(typeof mstate === 'object' && mstate){
      if(id){
        if(mstate[id] != null) st.daily.prog[id] = mstate[id];
        if(mstate[id + '_done']) st.daily.done[id] = true;
      } else {
        migrateDailyMstateOnce(st);
      }
    }
    mirrorDailyToMstate(st);
    saveState();
    refreshUi();
    return st;
  }

  // ---------- Query normalized lists & counts ----------
  function listMain(){
    const st = state();
    const out = [];
    if(typeof V78S_CH !== 'undefined' && Array.isArray(V78S_CH)){
      const nx = typeof v78sNext === 'function' ? v78sNext() : null;
      V78S_CH.forEach((C, ci) => {
        const chOpen = typeof v78sChOpen === 'function' ? v78sChOpen(ci) : ci === 0;
        C.L.forEach((L, k) => {
          const stars = st.main.lv[L.id] || 0;
          const done = stars > 0 || !!st.main.done[L.id];
          const open = typeof v78sLvOpen === 'function' ? v78sLvOpen(L.id) : (ci === 0 && k === 0);
          const isNext = !!(nx && nx.L.id === L.id);
          const place = typeof v78sPlaceName === 'function' ? v78sPlaceName(L.at) : L.at;
          out.push({
            id: L.id,
            group: 'main',
            ci,
            k,
            ic: C.ic,
            chName: C.name,
            title: `${L.boss ? 'Thử thách' : 'Màn ' + (k + 1)}: ${L.n.replace(/^Thử thách trí tuệ:\s*/, '')}`,
            sub: `Chương ${ci + 1} · 📍 ${place}${stars ? ' · ' + '★'.repeat(stars) : ''}`,
            done,
            open: chOpen && open,
            isNext,
            at: L.at
          });
        });
      });
    }
    return out;
  }

  function listSide(){
    const st = state();
    return V86Q_SIDE_DEF.map(def => {
      const done = !!st.side.done[def.id];
      const prog = Math.min(def.goal || 1, st.side.prog[def.id] || (done ? (def.goal || 1) : 0));
      const j = def.jsonId && Q.byId[def.jsonId];
      return {
        id: def.id,
        jsonId: def.jsonId || '',
        group: 'side',
        ic: def.ic,
        title: def.t,
        sub: j ? j.mo_ta : def.d,
        prog,
        goal: def.goal || 1,
        done,
        kind: def.kind,
        sec: def.sec || '',
        act: def.act || ''
      };
    });
  }

  function listDaily(){
    const st = state();
    if(typeof MISSIONS === 'undefined' || !Array.isArray(MISSIONS)) return [];
    const todaySet = typeof v38Today === 'function' ? v38Today() : new Set(MISSIONS.slice(0, 10).map(m => m.id));
    const order = (typeof V38 !== 'undefined' && Array.isArray(V38.mOrder) && V38.mOrder.length)
      ? V38.mOrder.map(id => MISSIONS.find(m => m.id === id)).filter(Boolean)
      : MISSIONS;
    return order.map(m => {
      const done = !!st.daily.done[m.id];
      const prog = st.daily.prog[m.id] || 0;
      return {
        id: m.id,
        group: 'daily',
        title: m.t,
        prog,
        goal: m.goal || 1,
        hasGoal: !!m.goal,
        done,
        today: todaySet.has(m.id)
      };
    });
  }

  function list(group){
    if(group === 'main') return listMain();
    if(group === 'side') return listSide();
    if(group === 'daily') return listDaily();
    return [...listMain(), ...listSide(), ...listDaily()];
  }

  function counts(){
    const m = listMain(), s = listSide(), d = listDaily();
    const dToday = d.filter(x => x.today);
    const mDone = m.filter(x => x.done).length;
    const sDone = s.filter(x => x.done).length;
    const dDone = d.filter(x => x.done).length;
    const dtDone = dToday.filter(x => x.done).length;
    return {
      main: { done: mDone, total: m.length },
      side: { done: sDone, total: s.length },
      daily: { done: dDone, total: d.length, todayDone: dtDone, todayTotal: dToday.length },
      all: { done: mDone + sDone + dDone, total: m.length + s.length + d.length }
    };
  }

  // ---------- UI: #mtrack 3 tabs (Chính · Phụ · Ngày) ----------
  function ensureCss(){
    if(document.getElementById('v86qCss')) return;
    const st = document.createElement('style');
    st.id = 'v86qCss';
    st.textContent = V86Q_CSS;
    document.head.appendChild(st);
  }

  function ensureTrackerDom(){
    const trk = document.getElementById('mtrack');
    if(!trk) return null;
    trk.classList.add('v86qOn');
    let tabs = document.getElementById('mtrackTabs');
    if(!tabs){
      tabs = document.createElement('div');
      tabs.id = 'mtrackTabs';
      tabs.className = 'v86qTabs';
      tabs.setAttribute('role', 'tablist');
      tabs.setAttribute('aria-label', 'Nhóm nhiệm vụ');
      tabs.innerHTML = '<button type="button" role="tab" data-qtab="main" aria-selected="true">Chính</button><button type="button" role="tab" data-qtab="side" aria-selected="false">Phụ</button><button type="button" role="tab" data-qtab="daily" aria-selected="false">Ngày</button>';
      const listEl = document.getElementById('mtrackList');
      if(listEl) trk.insertBefore(tabs, listEl);
      else trk.appendChild(tabs);
    }
    if(!tabs._v86qBound){
      tabs._v86qBound = true;
      tabs.addEventListener('click', e => {
        const b = e.target.closest('button[data-qtab]');
        if(!b) return;
        e.stopPropagation();
        setTab(b.dataset.qtab);
      });
    }
    const foldBtn = document.getElementById('mtrackFold');
    const listEl = document.getElementById('mtrackList');
    if(tabs && listEl) tabs.hidden = !!listEl.hidden;
    if(foldBtn && !foldBtn._v86qBound){
      foldBtn._v86qBound = true;
      foldBtn.addEventListener('click', () => {
        setTimeout(() => {
          const l = document.getElementById('mtrackList');
          const t = document.getElementById('mtrackTabs');
          if(l && t) t.hidden = !!l.hidden;
        }, 0);
      });
    }
    if(listEl && !listEl._v86qBound){
      listEl._v86qBound = true;
      listEl.addEventListener('click', onTrackerRowClick);
    }
    return trk;
  }

  function onTrackerRowClick(e){
    const li = e.target.closest('li[data-qact]');
    if(!li) return;
    e.stopPropagation();
    const act = li.dataset.qact, id = li.dataset.qid || '';
    if(act === 'map'){ try { if(typeof v78sMap === 'function') v78sMap(); } catch(err){} return; }
    if(act === 'main'){
      try {
        if(typeof v78sNext === 'function'){
          const nx = v78sNext();
          if(nx && nx.L.id === id && typeof v78sGuide === 'function'){ v78sGuide(false); return; }
        }
        if(typeof v78sMap === 'function') v78sMap();
      } catch(err){}
      return;
    }
    if(act === 'side'){
      const def = V86Q_SIDE_DEF.find(x => x.id === id);
      if(!def) return;
      try {
        if(def.kind === 'v78r' && def.sec && typeof v78rNav === 'function') v78rNav(def.sec);
        else if(def.act === 'teach' && typeof v67lTeachGo === 'function') v67lTeachGo();
        else if(def.act === 'it' && typeof v67lItGo === 'function') v67lItGo();
        else if(def.kind === 'fr' && typeof v78rOpen === 'function') v78rOpen('fr');
        else if(typeof toast === 'function') toast(def.d);
      } catch(err){}
    }
  }

  function setTab(tab){
    if(tab !== 'main' && tab !== 'side' && tab !== 'daily') tab = 'main';
    const st = state();
    st.tab = tab;
    saveState();
    renderTracker();
  }

  function renderTracker(){
    const trk = ensureTrackerDom();
    if(!trk) return;
    const box = document.getElementById('mtrackList');
    if(!box) return;
    const st = state();
    const tab = st.tab || 'main';
    const C = counts();
    const tabs = document.getElementById('mtrackTabs');
    if(tabs){
      tabs.hidden = !!box.hidden;
      tabs.querySelectorAll('button[data-qtab]').forEach(b => {
        const k = b.dataset.qtab;
        const on = k === tab;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        const label = k === 'main' ? 'Chính' : k === 'side' ? 'Phụ' : 'Ngày';
        const txt = `${label}`;
        if(b.textContent !== txt) b.textContent = txt;
      });
    }

    const nEl = document.getElementById('mtrackN');
    if(nEl){
      const nTxt = tab === 'main' ? `${C.main.done}/${C.main.total}`
        : tab === 'side' ? `${C.side.done}/${C.side.total}`
        : `${C.daily.todayDone}/${C.daily.todayTotal || 10}`;
      if(nEl.textContent !== nTxt) nEl.textContent = nTxt;
    }

    let html = '';
    if(tab === 'main'){
      const items = listMain();
      const nx = items.find(x => x.isNext) || items.find(x => !x.done && x.open) || items[0];
      const activeCi = nx ? nx.ci : Math.max(0, (typeof V78S_CH !== 'undefined' ? V78S_CH.length - 1 : 0));
      const chItems = items.filter(x => x.ci === activeCi);
      const chMeta = typeof V78S_CH !== 'undefined' && V78S_CH[activeCi];
      const nvMain = getCatalogByGroup('chinh').find(q => q.chuong === activeCi + 1 && !st.main.done[q.id]);
      if(chMeta){
        html += `<li class="v38h">${chMeta.ic} Chương ${activeCi + 1} · ${esc(chMeta.name)}</li>`;
      }
      html += `<li class="v86qRow v86qBtn" role="button" tabindex="0" data-qact="map">🗺️ Mở Bản đồ chương</li>`;
      html += chItems.map(x => {
        const cls = x.done ? 'v86qRow v86qDone' : x.isNext ? 'v86qRow v86qNow v86qAct' : x.open ? 'v86qRow v86qAct' : 'v86qRow';
        const ic = x.done ? '✅' : x.isNext ? '▶️' : x.open ? '▫️' : '🔒';
        const actAttr = (x.isNext || x.open) ? ` data-qact="main" data-qid="${esc(x.id)}"` : '';
        return `<li class="${cls}"${actAttr}><span class="v86qTop">${ic} ${esc(x.title)}</span><small class="v86qSub">${esc(x.isNext ? '👣 Chạm để dẫn đường · ' + x.sub : x.sub)}</small></li>`;
      }).join('');
      if(nvMain){
        html += `<li class="v86qRow"><span class="v86qTop">📖 ${esc(nvMain.tieu_de)}</span><small class="v86qSub">${esc(nvMain.mo_ta)}</small></li>`;
      }
    } else if(tab === 'side'){
      const items = listSide();
      const phone = document.body.classList.contains('v32phone');
      const openList = items.filter(x => !x.done);
      const doneList = items.filter(x => x.done);
      const show = (phone ? items : openList.slice(0, 5).concat(doneList.slice(0, 2)));
      html += `<li class="v38h">Nhiệm vụ phụ · NPC & thầy cô</li>`;
      html += show.map(x => {
        const cls = x.done ? 'v86qRow v86qDone' : 'v86qRow v86qAct';
        const ic = x.done ? '✅' : x.ic;
        const pct = Math.round(Math.min(1, x.prog / Math.max(1, x.goal)) * 100);
        return `<li class="${cls}" data-qact="side" data-qid="${esc(x.id)}"><span class="v86qTop">${ic} ${esc(x.title)}${x.goal > 1 && !x.done ? ` (${x.prog}/${x.goal})` : ''}</span>${x.goal > 1 && !x.done ? `<i><b style="width:${pct}%"></b></i>` : ''}<small class="v86qSub">${esc(x.done ? 'Đã hoàn thành' : '🧭 ' + x.sub)}</small></li>`;
      }).join('');
    } else {
      const items = listDaily();
      const phone = document.body.classList.contains('v32phone');
      const todayItems = items.filter(x => x.today).slice(0, phone ? 10 : 6);
      const restItems = items.filter(x => !x.today && !x.done);
      const doneRest = items.filter(x => !x.today && x.done);
      html += `<li class="v38h">Hôm nay · thưởng thêm $15</li>`;
      html += todayItems.map(m => {
        const p = m.goal ? Math.min(1, m.prog / m.goal) : 0;
        return `<li class="${m.done ? 'v38ok' : 'v38today'}"><span>${!m.done ? '⭐ ' : '✓ '}${esc(m.title)}</span>${m.hasGoal && !m.done ? `<i><b style="width:${Math.round(p * 100)}%"></b></i><small>${Math.floor(m.prog)}/${m.goal}</small>` : ''}</li>`;
      }).join('');
      if(phone){
        html += `<li class="v38h">Nhiệm vụ khác</li>` + restItems.map(m => `<li><span>${esc(m.title)}</span></li>`).join('');
        if(doneRest.length) html += `<li class="v38h">Đã xong</li>` + doneRest.map(m => `<li class="v38ok"><span>✓ ${esc(m.title)}</span></li>`).join('');
      }
    }

    if(box._v86qH !== html){
      box._v86qH = html;
      box.innerHTML = html;
    }
    const misN = document.getElementById('v32MisN');
    if(misN){
      const left = tab === 'main' ? (C.main.total - C.main.done)
        : tab === 'side' ? (C.side.total - C.side.done)
        : Math.max(0, (C.daily.todayTotal || 0) - (C.daily.todayDone || 0));
      misN.textContent = left > 99 ? '99+' : String(Math.max(0, left));
    }
  }

  // ---------- UI: #mMissions modal with 3 tabs + All ----------
  function ensureModalDom(){
    const m = document.getElementById('mMissions');
    if(!m) return null;
    const tabs = document.getElementById('mMissionsTabs');
    if(tabs && !tabs._v86qBound){
      tabs._v86qBound = true;
      tabs.addEventListener('click', e => {
        const b = e.target.closest('button[data-mtab]');
        if(!b) return;
        Q.mTab = b.dataset.mtab;
        renderModal();
      });
    }
    const ul = document.getElementById('mlist');
    if(ul && !ul._v86qBound){
      ul._v86qBound = true;
      ul.addEventListener('click', e => {
        const li = e.target.closest('li[data-qgroup]');
        if(!li) return;
        const grp = li.dataset.qgroup, id = li.dataset.qid || '';
        if(grp === 'main'){
          try { if(typeof hideModal === 'function') hideModal(); } catch(err){}
          try { if(typeof v78sMap === 'function') v78sMap(); } catch(err){}
        } else if(grp === 'side'){
          const def = V86Q_SIDE_DEF.find(x => x.id === id);
          if(!def) return;
          try { if(typeof hideModal === 'function') hideModal(); } catch(err){}
          try {
            if(def.kind === 'v78r' && def.sec && typeof v78rNav === 'function') v78rNav(def.sec);
            else if(def.act === 'teach' && typeof v67lTeachGo === 'function') v67lTeachGo();
            else if(def.act === 'it' && typeof v67lItGo === 'function') v67lItGo();
            else if(def.kind === 'fr' && typeof v78rOpen === 'function') v78rOpen('fr');
            else if(typeof toast === 'function') toast(def.d);
          } catch(err){}
        } else if(grp === 'daily'){
          const m = typeof MISSIONS !== 'undefined' ? MISSIONS.find(x => x.id === id) : null;
          if(m && typeof toast === 'function') toast('⭐ ' + m.t);
        }
      });
    }
    return m;
  }

  function renderModal(){
    ensureModalDom();
    const ul = document.getElementById('mlist');
    if(!ul) return;
    const C = counts();
    const sc = document.getElementById('starCount');
    if(sc) sc.textContent = `${C.all.done}/${C.all.total}`;
    const tabs = document.getElementById('mMissionsTabs');
    if(tabs){
      tabs.querySelectorAll('button[data-mtab]').forEach(b => {
        const k = b.dataset.mtab;
        b.setAttribute('aria-selected', k === Q.mTab ? 'true' : 'false');
        if(k === 'main') b.textContent = `Chính (${C.main.done}/${C.main.total})`;
        else if(k === 'side') b.textContent = `Phụ (${C.side.done}/${C.side.total})`;
        else if(k === 'daily') b.textContent = `Ngày (${C.daily.todayDone}/${C.daily.todayTotal || 10})`;
        else b.textContent = `Tất cả (${C.all.done}/${C.all.total})`;
      });
    }
    const sub = document.getElementById('mMissionsSub');
    if(sub){
      sub.textContent = `Chính: ${C.main.done}/${C.main.total} · Phụ: ${C.side.done}/${C.side.total} · Hằng ngày: ${C.daily.done}/${C.daily.total}`;
    }
    const rows = Q.mTab === 'all' ? list() : Q.mTab === 'daily' ? listDaily() : list(Q.mTab);
    ul.innerHTML = '';
    for(const r of rows){
      const li = document.createElement('li');
      li.className = (r.done ? 'done ' : '') + 'v86qMrow';
      li.dataset.qgroup = r.group;
      li.dataset.qid = r.id;
      const tag = r.group === 'main' ? 'Chính' : r.group === 'side' ? 'Phụ' : (r.today ? 'Hôm nay' : 'Ngày');
      const legend = r.done ? 'Đã hoàn thành'
        : r.group === 'main' ? r.sub
        : r.group === 'side' ? `${r.sub}${r.goal > 1 ? ` (${r.prog}/${r.goal})` : ''}`
        : (r.hasGoal ? `Tiến độ: ${Math.floor(r.prog)}/${r.goal}` : 'Chưa xong');
      li.innerHTML = `<span class="ck" aria-hidden="true"></span><span><span class="mt"></span><span class="v86qTag">${tag}</span><br><span class="legend"></span></span>`;
      li.querySelector('.ck').textContent = r.done ? '✓' : '';
      li.querySelector('.mt').textContent = (r.ic ? r.ic + ' ' : '') + r.title;
      li.querySelector('.legend').textContent = legend;
      ul.appendChild(li);
    }
  }

  function refreshUi(){
    try { renderTracker(); } catch(e){}
    try {
      const m = document.getElementById('mMissions');
      if(m && !m.hidden) renderModal();
    } catch(e){}
    try {
      const C = counts();
      const sc = document.getElementById('starCount');
      if(sc) sc.textContent = `${C.all.done}/${C.all.total}`;
    } catch(e){}
  }

  function loadCatalog(){
    if(Q.catalog || Q.loadingCat) return Promise.resolve(Q.catalog);
    Q.loadingCat = true;
    return fetch('js/data/nhiem-vu.json', { cache: 'no-cache' })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        Q.loadingCat = false;
        if(data && Array.isArray(data.nhiem_vu)){
          Q.catalog = data;
          for(const q of data.nhiem_vu) Q.byId[q.id] = q;
          refreshUi();
        }
        return Q.catalog;
      })
      .catch(() => { Q.loadingCat = false; return null; });
  }

  function hookLegacy(){
    // Sync v78rSecret / v78rTalk / chestnut pickup directly into PROF.quests.side
    if(typeof v78rSecret === 'function' && !v78rSecret._v86q){
      const sec0 = v78rSecret;
      const mapSec = {wild:'side:soc', wind:'side:tho', red:'side:cu', lagoon:'side:rua', mist:'side:mist', fence:'side:fence'};
      v78rSecret = function(k, extra){
        const r = sec0.apply(this, arguments);
        try { if(mapSec[k]) complete('side', mapSec[k]); } catch(e){}
        return r;
      };
      v78rSecret._v86q = true;
    }
    if(typeof v78rTalk === 'function' && !v78rTalk._v86q){
      const tk0 = v78rTalk;
      v78rTalk = function(id){
        const r = tk0.apply(this, arguments);
        try { complete('side', 'side:npc', { friend: id }); } catch(e){}
        return r;
      };
      v78rTalk._v86q = true;
    }
    if(typeof v78rSave === 'function' && !v78rSave._v86q){
      const sv0 = v78rSave;
      v78rSave = function(){
        try {
          const st = state();
          if(syncSideFromLegacy(st) && !hasProf()){
            localStorage.setItem(V86Q_LS_GUEST, JSON.stringify(st));
          }
        } catch(e){}
        const r = sv0.apply(this, arguments);
        try { refreshUi(); } catch(e){}
        return r;
      };
      v78rSave._v86q = true;
    }
    if(typeof v78sTrack === 'function' && !v78sTrack._v86q){
      v78sTrack = function(){ renderTracker(); };
      v78sTrack._v86q = true;
    }
    if(typeof v32Sheet === 'function' && !v32Sheet._v86q){
      const sh0 = v32Sheet;
      v32Sheet = function(which){
        const r = sh0.apply(this, arguments);
        try {
          const trk = document.getElementById('mtrack');
          const tabs = document.getElementById('mtrackTabs');
          const openSheet = !!(document.querySelector('#stage .mtrack.v32sheet'));
          document.body.classList.toggle('v86qSheetOpen', openSheet);
          if(which === 'm'){
            if(trk && tabs && trk.classList.contains('v32sheet')) tabs.hidden = false;
            renderTracker();
          }
        } catch(e){}
        return r;
      };
      v32Sheet._v86q = true;
    }
  }

  function init(){
    if(Q.ready) return;
    Q.ready = true;
    ensureCss();
    ensureTrackerDom();
    ensureModalDom();
    hookLegacy();
    migrate(true);
    loadCatalog();
    refreshUi();
    // Keep synced when profile changes (login / logout / newProfile)
    setInterval(() => {
      try {
        const curName = hasProf() ? String(PROF.name || '') : '__guest__';
        if(curName !== Q.lastProf){ migrate(true); refreshUi(); }
      } catch(e){}
    }, 600);
    window.QuestManager = api;
    if(location.hostname === 'localhost' || location.hostname === '127.0.0.1') window.__v86q = api;
  }

  const api = {
    get ready(){ return Q.ready; },
    get catalog(){ return Q.catalog; },
    init,
    state,
    migrate,
    list,
    counts,
    setTab,
    progress,
    complete,
    onMainLevel,
    onMainChapter,
    isDailyDone,
    syncDailyFromMstate,
    renderTracker,
    renderModal,
    loadCatalog
  };
  window.QuestManager = api;
  return api;
})();
