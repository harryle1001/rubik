(function(){"use strict";v84aRenderDetail=function v84aRenderDetail2(){const box=V84A.modal&&V84A.modal.querySelector("#v84aDetail");if(!box)return;const id=V84A.detailId;if(!id){box.classList.remove("on"),box.setAttribute("aria-hidden","true"),box.innerHTML="";return}const ids=v84aZoneIds(),s=v84aState(),got=!!s.cards[id],nm=v84aZoneName(id),idx=ids.indexOf(id)+1,desc=got?v84aZoneDesc(id):"Bạn chưa đặt chân tới khu vực này. Hãy khám phá trên đảo để mở khóa bưu thiếp!",dt=got?"Đã sưu tầm: "+new Date(s.cards[id]).toLocaleString("vi-VN"):"Chưa sưu tầm · Bưu thiếp #"+idx+"/"+ids.length,pic=got?`<img src="assets/art-v83/canh/${v84aEsc(id)}.jpg" alt="${v84aEsc(nm)}">`:v84aSilSvg();box.innerHTML=`
    <div class="v84aSheet">
      <div class="v84aBigPic">${pic}</div>
      <div class="v84aSheetInfo">
        <div>
          <h3>${v84aEsc(nm)}</h3>
          <p>${v84aEsc(desc)}</p>
          <div class="v84aMeta">${v84aEsc(dt)}</div>
        </div>
        <div class="v84aNav">
          <button type="button" class="v84aBtn" id="v84aPrev">◀ Trước</button>
          <button type="button" class="v84aBtn" id="v84aNext">Sau ▶</button>
          <button type="button" class="v84aBtn" id="v84aDetClose">Đóng</button>
        </div>
      </div>
    </div>`,box.querySelector("#v84aDetClose").onclick=()=>{V84A.detailId="",v84aRenderDetail2()},box.onclick=e=>{e.target===box&&(V84A.detailId="",v84aRenderDetail2())};const step=d=>{const list=v84aFilteredIds(),cur=list.indexOf(id);list.length&&(V84A.detailId=list[(cur+d+list.length)%list.length],v84aRenderDetail2())};box.querySelector("#v84aPrev").onclick=()=>step(-1),box.querySelector("#v84aNext").onclick=()=>step(1),box.setAttribute("aria-hidden","false"),requestAnimationFrame(()=>box.classList.add("on"))},v84aRender=function v84aRender2(){const m=v84aEnsureModal(),ids=v84aZoneIds(),s=v84aState(),count=v84aCount(s),total=ids.length||32;m.querySelector("#v84aCount").textContent=`${count} / ${total} khu`,m.querySelector("#v84aBar").style.width=Math.min(100,Math.round(count*100/total))+"%";const wb=m.querySelector("#v84aWearBtn");s.title?(wb.textContent=s.wearTitle?"🧭 Đang đeo: Nhà thám hiểm":"🧭 Đeo: Nhà thám hiểm",wb.classList.toggle("on",!!s.wearTitle)):(wb.textContent="🧭 Mốc 32: Nhà thám hiểm",wb.classList.remove("on"));const miles=m.querySelector("#v84aMiles");let nextFound=!1;miles.innerHTML=V84A_MILES.map(([n,coin])=>{const done=count>=n,isNext=!done&&!nextFound;return isNext&&(nextFound=!0),`<span class="v84aMile${done?" done":isNext?" next":""}">${done?"✓ ":""}${n} thẻ → $${coin}${n===32?" + Nhà thám hiểm":""}</span>`}).join("");const tabs=m.querySelector("#v84aTabs");tabs.innerHTML="",V84A_GROUPS.forEach(([k,label])=>{const b=document.createElement("button");b.type="button",b.className="v84aTab"+(V84A.filter===k?" on":""),b.textContent=k==="got"?`${label} (${count})`:label,b.onclick=()=>{V84A.filter=k;try{typeof v39Sfx=="function"&&v39Sfx("select")}catch{}v84aRender2()},tabs.appendChild(b)});const grid=m.querySelector("#v84aGrid"),list=v84aFilteredIds();grid.innerHTML="",list.length?list.forEach(id=>{const got=!!s.cards[id],nm=v84aZoneName(id),b=document.createElement("button");b.type="button",b.className="v84aCard"+(got?" got":""),b.innerHTML=`<div class="v84aThumb">${got?`<img src="assets/art-v83/canh/${v84aEsc(id)}.jpg" loading="lazy" alt="${v84aEsc(nm)}"><span class="v84aTag">✓</span>`:v84aSilSvg()}</div><div class="v84aCap"><span>${v84aEsc(nm)}</span></div>`,b.onclick=()=>{try{typeof v39Sfx=="function"&&v39Sfx("press")}catch{}V84A.detailId=id,v84aRenderDetail()},grid.appendChild(b)}):grid.innerHTML='<div class="v84aEmpty">Chưa có bưu thiếp nào trong mục này. Hãy đi khám phá các khu trên đảo nhé!</div>',v84aRenderDetail()},v84aOpen=function(){const m=v84aEnsureModal();V84A.detailId="",m.hidden=!1,v84aRender(),requestAnimationFrame(()=>m.classList.add("on"));try{typeof v39Sfx=="function"&&v39Sfx("open",.45)}catch{}},v84aClose=function(){if(!(!V84A.modal||V84A.modal.hidden)){V84A.detailId="",V84A.modal.classList.remove("on"),setTimeout(()=>{V84A.modal&&(V84A.modal.hidden=!0)},262);try{typeof v39Sfx=="function"&&v39Sfx("close",.4)}catch{}}},v84aDrawTitlePill=function(text,sx,sy){ctx.font='800 16px Nunito, "Be Vietnam Pro", sans-serif';const w=Math.min(240,Math.ceil(ctx.measureText(text).width)+14),h=20,x=Math.round(sx-w/2),yy=Math.round(sy-14+12+1);ctx.fillStyle="rgba(122,74,10,.9)",ctx.beginPath(),ctx.roundRect?ctx.roundRect(x,yy,w,h,10):ctx.rect(x,yy,w,h),ctx.fill(),ctx.strokeStyle="#ffd23f",ctx.lineWidth=1.5,ctx.stroke(),ctx.fillStyle="#ffe9a8",ctx.fillText(text,Math.round(sx),yy+h/2+1,w-10),ctx.font='700 16px Nunito, "Be Vietnam Pro", sans-serif'};function v84aInjectCss(){if(document.getElementById("v84aCss"))return;const st=document.createElement("style");st.id="v84aCss",st.textContent=`
    #v83fCard[data-v84a]:not([data-v84a=""])::after{
      content:attr(data-v84a);display:block;padding:0 10px 10px;
      font:700 14px/1.38 Nunito,"Be Vietnam Pro",sans-serif;color:#2b6b45;text-align:center;
    }
    #v84aModal{
      position:fixed;inset:0;z-index:82;display:flex;align-items:center;justify-content:center;
      padding:16px;background:rgba(10,15,32,.84);backdrop-filter:blur(10px);
      opacity:0;transition:opacity 262ms ease;font-family:Nunito,"Be Vietnam Pro",sans-serif;color:#f6f2e8;
    }
    #v84aModal.on{opacity:1}
    #v84aModal[hidden]{display:none}
    #v84aBox{
      position:relative;width:min(980px,100%);max-height:min(92vh,820px);display:flex;flex-direction:column;
      background:linear-gradient(160deg,#1b2442 0%,#121930 100%);border:1.5px solid rgba(255,210,63,.28);
      border-radius:16px;box-shadow:0 26px 68px rgba(0,0,0,.55);overflow:hidden;
      transform:translateY(16px);transition:transform 424ms cubic-bezier(.2,.8,.2,1);
    }
    #v84aModal.on #v84aBox{transform:translateY(0)}
    .v84aHead{
      flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;
      padding:16px 26px;background:rgba(255,255,255,.04);border-bottom:1px solid rgba(255,255,255,.1);
    }
    .v84aTitleWrap{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    .v84aTitleWrap h2{margin:0;font-size:26px;line-height:1.2;font-weight:800;color:#ffe69b}
    .v84aCount{
      padding:6px 10px;border-radius:10px;background:rgba(63,212,160,.18);
      border:1px solid rgba(63,212,160,.45);font-size:14px;font-weight:800;color:#8ff3ce;
    }
    .v84aHeadAct{display:flex;align-items:center;gap:10px}
    .v84aBtn{
      min-height:44px;min-width:44px;padding:10px 16px;border-radius:10px;border:1px solid rgba(255,255,255,.22);
      background:rgba(255,255,255,.08);color:#f6f2e8;font:700 14px/1.2 Nunito,"Be Vietnam Pro",sans-serif;
      cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;
      transition:transform 262ms ease,background 262ms ease,border-color 262ms ease;
    }
    .v84aBtn:hover{background:rgba(255,255,255,.16);border-color:rgba(255,210,63,.5)}
    .v84aBtn:active{transform:scale(.97)}
    .v84aBtn.on{background:rgba(255,210,63,.22);border-color:#ffd23f;color:#ffe69b}
    .v84aBtn.close{padding:0;width:44px;font-size:20px}
    .v84aBody{padding:16px 26px 26px;overflow-y:auto;display:flex;flex-direction:column;gap:16px}
    .v84aProg{flex:0 0 auto;display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:16px;background:rgba(0,0,0,.24);border:1px solid rgba(255,255,255,.08)}
    .v84aBarTrack{height:10px;border-radius:10px;background:rgba(255,255,255,.1);overflow:hidden}
    .v84aBarFill{height:100%;width:0;border-radius:10px;background:linear-gradient(90deg,#3fd4a0,#ffd23f);transition:width 424ms ease}
    .v84aMiles{display:flex;flex-wrap:wrap;gap:10px}
    .v84aMile{
      padding:6px 10px;border-radius:10px;font-size:14px;font-weight:700;
      background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);color:#c2cce3;
    }
    .v84aMile.done{background:rgba(63,212,160,.18);border-color:#3fd4a0;color:#9ff7d6}
    .v84aMile.next{border-color:rgba(255,210,63,.65);color:#ffe69b}
    .v84aTabs{flex:0 0 auto;display:flex;flex-wrap:wrap;gap:10px}
    .v84aTab{
      min-height:44px;padding:10px 16px;border-radius:10px;border:1px solid rgba(255,255,255,.16);
      background:rgba(255,255,255,.06);color:#d7dff2;font:700 14px/1.2 Nunito,"Be Vietnam Pro",sans-serif;
      cursor:pointer;transition:background 262ms ease,border-color 262ms ease;
    }
    .v84aTab.on{background:#ffd23f;border-color:#ffd23f;color:#1b2442}
    .v84aGrid{flex:0 0 auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(204px,1fr));gap:16px}
    .v84aCard{
      position:relative;display:flex;flex-direction:column;padding:0;margin:0;text-align:left;
      border-radius:16px;overflow:hidden;border:2px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);
      color:#f6f2e8;cursor:pointer;transition:transform 262ms ease,border-color 262ms ease,box-shadow 262ms ease;
    }
    .v84aCard.got{border-color:rgba(255,210,63,.45);background:rgba(255,248,230,.08)}
    .v84aCard:hover{transform:translateY(-2px);border-color:#ffd23f;box-shadow:0 10px 26px rgba(0,0,0,.35)}
    .v84aThumb{position:relative;width:100%;aspect-ratio:16/9;background:#262f45;overflow:hidden;display:flex;align-items:center;justify-content:center}
    .v84aThumb img{width:100%;height:100%;object-fit:cover;display:block;transition:transform 262ms ease}
    .v84aCard:hover .v84aThumb img{transform:scale(1.03)}
    .v84aSil{
      width:100%;height:100%;display:flex;align-items:center;justify-content:center;
      background:linear-gradient(180deg,#394259 0%,#262d3f 61.8%,#1c2231 100%);
      color:rgba(220,230,250,.72);font-size:32px;font-weight:800;position:relative;
    }
    .v84aSil svg{position:absolute;inset:0;width:100%;height:100%;opacity:.28}
    .v84aSil span{position:relative;z-index:1;text-shadow:0 2px 8px rgba(0,0,0,.5)}
    .v84aTag{
      position:absolute;top:10px;right:10px;padding:6px 10px;border-radius:10px;
      background:rgba(16,24,48,.78);border:1px solid rgba(63,212,160,.7);color:#8ff3ce;font-size:14px;font-weight:800;
    }
    .v84aCap{
      padding:10px 16px;min-height:44px;display:flex;align-items:center;justify-content:space-between;gap:10px;
      font-size:15px;font-weight:700;line-height:1.35;
    }
    .v84aCard:not(.got) .v84aCap{color:#9ca8c6}
    .v84aEmpty{padding:26px;text-align:center;font-size:16px;color:#b8c3de}
    #v84aDetail{
      position:absolute;inset:0;z-index:5;background:rgba(12,17,34,.94);backdrop-filter:blur(10px);
      display:flex;align-items:center;justify-content:center;padding:26px;
      opacity:0;pointer-events:none;transition:opacity 262ms ease;
    }
    #v84aDetail.on{opacity:1;pointer-events:auto}
    .v84aSheet{
      width:min(680px,100%);max-height:100%;overflow-y:auto;border-radius:16px;
      background:#fff8e6;color:#3d2612;border:3px solid #7a542e;box-shadow:0 26px 68px rgba(0,0,0,.55);
      padding:16px;display:flex;flex-direction:column;gap:16px;
    }
    .v84aBigPic{width:100%;aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:#262f45;display:flex;align-items:center;justify-content:center}
    .v84aBigPic img{width:100%;height:100%;object-fit:cover;display:block}
    .v84aSheet h3{margin:0;font-size:26px;line-height:1.25;font-weight:800;color:#4a2f14}
    .v84aSheet p{margin:0;font-size:16px;line-height:1.618;color:#5a3c1f}
    .v84aMeta{font-size:14px;font-weight:700;color:#7d5b36}
    .v84aNav{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
    .v84aNav .v84aBtn{background:#efe2c2;border-color:#b89262;color:#4a2f14}
    .v84aNav .v84aBtn:hover{background:#e4d1a3}
    @media (max-width:520px){
      #v84aModal{padding:10px}
      .v84aHead{padding:10px 16px}
      .v84aTitleWrap h2{font-size:20px}
      .v84aBody{padding:10px 16px 16px;gap:10px}
      .v84aGrid{grid-template-columns:repeat(2,1fr);gap:10px}
      .v84aCap{padding:10px;font-size:14px}
      #v84aDetail{padding:10px}
      .v84aSheet h3{font-size:20px}
    }
    @media (orientation:landscape) and (max-height:480px){
      #v84aModal{padding:10px}
      #v84aBox{max-height:96vh}
      .v84aHead{padding:6px 16px}
      .v84aTitleWrap h2{font-size:18px}
      .v84aBody{padding:10px 16px 16px;gap:10px}
      .v84aProg{padding:10px;gap:10px}
      .v84aMiles{flex-wrap:wrap;gap:6px}
      .v84aMile{padding:4px 8px;white-space:nowrap}
      .v84aTabs{flex-wrap:nowrap;overflow-x:auto;padding-bottom:2px}
      .v84aTab{white-space:nowrap;flex:0 0 auto}
      .v84aGrid{grid-template-columns:repeat(4,1fr);gap:10px}
      .v84aCap{padding:6px 10px;font-size:14px}
      #v84aDetail{padding:10px}
      .v84aSheet{flex-direction:row;align-items:stretch;gap:16px;width:min(760px,100%)}
      .v84aBigPic{width:46%;flex:0 0 46%;aspect-ratio:16/9;align-self:center}
      .v84aSheetInfo{flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:10px}
      .v84aSheet h3{font-size:18px}
      .v84aSheet p{font-size:14px}
    }
  `,document.head.appendChild(st)}function v84aEnsureModal(){if(V84A.modal)return V84A.modal;v84aInjectCss();const m=document.createElement("div");return m.id="v84aModal",m.hidden=!0,m.setAttribute("role","dialog"),m.setAttribute("aria-modal","true"),m.setAttribute("aria-labelledby","v84aH2"),m.innerHTML=`
    <div id="v84aBox">
      <div class="v84aHead">
        <div class="v84aTitleWrap">
          <h2 id="v84aH2">📮 Album bưu thiếp</h2>
          <span class="v84aCount" id="v84aCount"></span>
        </div>
        <div class="v84aHeadAct">
          <button type="button" class="v84aBtn" id="v84aWearBtn"></button>
          <button type="button" class="v84aBtn close" id="v84aClose" aria-label="Đóng album">✕</button>
        </div>
      </div>
      <div class="v84aBody">
        <div class="v84aProg">
          <div class="v84aBarTrack"><div class="v84aBarFill" id="v84aBar"></div></div>
          <div class="v84aMiles" id="v84aMiles"></div>
        </div>
        <div class="v84aTabs" id="v84aTabs"></div>
        <div class="v84aGrid" id="v84aGrid"></div>
      </div>
      <div id="v84aDetail" aria-hidden="true"></div>
    </div>`,document.body.appendChild(m),m.querySelector("#v84aClose").onclick=()=>v84aClose(),m.addEventListener("click",e=>{e.target===m&&v84aClose()}),m.querySelector("#v84aWearBtn").onclick=()=>v84aToggleWear(),V84A.modal=m,m}function v84aToggleWear(){const s=v84aState();if(!s.title){try{typeof toast=="function"&&toast('Sưu tầm đủ 32 bưu thiếp để nhận danh hiệu "Nhà thám hiểm".')}catch{}return}if(s.wearTitle=!s.wearTitle,s.wearTitle)try{if(typeof v70eState=="function"&&typeof v70eSave=="function"){const s70=v70eState();s70&&s70.title&&(s70.title="",v70eSave())}}catch{}v84aSave(),v84aRender();try{typeof toast=="function"&&toast(s.wearTitle?"🧭 Đã đeo danh hiệu: Nhà thám hiểm":"Đã bỏ đeo danh hiệu Nhà thám hiểm.")}catch{}}function v84aSilSvg(){return'<div class="v84aSil"><svg viewBox="0 0 160 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90L0 62Q26 42 52 58T110 46L160 60L160 90Z" fill="#0f1526"/><circle cx="126" cy="24" r="10" fill="#0f1526"/></svg><span>?</span></div>'}function v84aFilteredIds(){const ids=v84aZoneIds(),s=v84aState();return V84A.filter==="all"?ids:V84A.filter==="got"?ids.filter(id=>!!s.cards[id]):ids.filter(id=>v84aZoneGrp(id)===V84A.filter)}})();
