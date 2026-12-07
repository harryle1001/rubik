// v85e · Đồng bộ điểm tương tác E (v85Act >= 3), bổ sung Nông trại Đảo sau v86d, và NPC chào khách tại các khu
(function(){
  // 1. Bổ sung 18 vật Flow hợp lệ cho nong-trai-dao (chạy SAU v86d-ngay.js để không bị ghi đè)
  if(typeof V83F === 'object' && V83F.dat){
    const extraFarm = [
      ['chuong-do',         .075, .065, {tu:'farm', s:1.0}],
      ['coi-xay-nuoc',      .340, .055, {tu:'farm', s:1.0}],
      ['gieng-nuoc',        .385, .465, {tu:'farm', s:1.0}],
      ['may-keo',           .510, .465, {tu:'farm', s:1.0}],
      ['dong-rom',          .035, .510, {tu:'farm', s:1.0}],
      ['dong-rom',          .955, .520, {tu:'farm', s:1.0}],
      ['hang-rao',          .040, .295, {tu:'farm', s:1.0}],
      ['hang-rao',          .040, .710, {tu:'farm', s:1.0}],
      ['chuong-ga',         .065, .930, {tu:'farm', s:1.0}],
      ['thung-sua',         .360, .965, {tu:'farm', s:1.0}],
      ['gio-trung',         .195, .965, {tu:'farm', s:1.0}],
      ['bao-thoc',          .650, .965, {tu:'farm', s:1.0}],
      ['bo-sua',            .490, .965, {tu:'farm', s:1.0}],
      ['xe-cut-kit',        .575, .465, {tu:'vuon-thu', s:1.0}],
      ['nha-kinh',          .930, .075, {tu:'garden', s:0.618}],
      ['bu-nhin',           .055, .200, {tu:'flowerfield', s:1.0}],
      ['cay-bang',        .035, .975, {tu:'nature', s:1.0}],
      ['cay-bang',        .965, .975, {tu:'nature', s:1.0, lat:1}]
    ];
    V83F.dat['nong-trai-dao'] = (V83F.dat['nong-trai-dao'] || []).concat(extraFarm);
  }

  if(typeof v85Act !== 'function') return;

  // ---------- 2. Bổ sung điểm E (v85Act) cho mọi khu đang < 3 điểm ----------
  // library (0 -> 5)
  v85Act({khu:'library', u:.155, v:.565, kieu:'ngoi', nhan:'Ngồi đệm đỏ đọc truyện', loi:'Góc truyện tranh ngoài trời thật ấm cúng!'});
  v85Act({khu:'library', u:.255, v:.565, kieu:'ngoi', nhan:'Ngồi đệm xanh đọc sách', loi:'Đọc một chương sách giữa vườn cây thật thích!'});
  v85Act({khu:'library', u:.710, v:.545, kieu:'ngoi', nhan:'Ngồi bàn đọc ngoài trời', loi:'Gió thổi mát rượi dưới dù che thư viện!'});
  v85Act({khu:'library', u:.415, v:.835, kieu:'ngoi', nhan:'Ngồi ghế gỗ sân thư viện', loi:'Ngồi nghỉ ngắm đài phun nước trước thư viện.'});
  v85Act({khu:'library', u:.500, v:.930, kieu:'lam', ic:'📖', nhan:'Mở tủ sách Thư viện Tri Thức', chay:() => typeof openLibrary === 'function' && openLibrary('vn')});

  // zen (1 -> 4)
  v85Act({khu:'zen', u:.510, v:.605, kieu:'ngoi', nhan:'Ngồi thưởng trà vườn thiền', loi:'Nhấp chén trà sen thơm dịu giữa vườn trúc…'});
  v85Act({khu:'zen', u:.260, v:.480, kieu:'ngam', tu:'ngoi', nhan:'Ngồi chòi lục giác tĩnh tâm', loi:'Nghe tiếng thác nước chảy róc rách thật bình yên.'});
  v85Act({khu:'zen', u:.760, v:.775, kieu:'ngam', tu:'ngoi', nhan:'Ngồi cầu ván ngắm cá Koi', loi:'Đàn cá Koi bơi lượn quanh những bông sen hồng.'});

  // arena (0 -> 4)
  v85Act({khu:'arena', u:.195, v:.365, kieu:'ngoi', nhan:'Ngồi máy thi đấu 1', loi:'Khởi động tay đua Rubik cùng bạn bè online!'});
  v85Act({khu:'arena', u:.480, v:.365, kieu:'ngoi', nhan:'Ngồi máy thi đấu 2', loi:'Kết nối phòng đấu trực tuyến ngay nào!'});
  v85Act({khu:'arena', u:.765, v:.715, kieu:'ngoi', nhan:'Ngồi máy thi đấu 3', loi:'Bảng xếp hạng đang cập nhật kỷ lục mới!'});
  v85Act({khu:'arena', u:.500, v:.860, kieu:'lam', ic:'🎮', nhan:'Mở sảnh Đấu trường online', chay:() => typeof openLobby === 'function' && openLobby()});

  // kart (0 -> 4)
  v85Act({khu:'kart', u:.380, v:.065, kieu:'ngoi', nhan:'Ngồi khán đài xem đua Kart', loi:'Các tay đua đang tăng tốc qua khúc cua gắt!'});
  v85Act({khu:'kart', u:.620, v:.065, kieu:'ngam', tu:'ngoi', nhan:'Ngắm toàn cảnh trường đua', loi:'Góc nhìn bao quát cả vòng đua Rubik Kart!'});
  v85Act({khu:'kart', u:.365, v:.945, kieu:'ngoi', nhan:'Nghỉ khu kỹ thuật đội đua', loi:'Kiểm tra lốp xe và nạp năng lượng cho chặng mới.'});
  v85Act({khu:'kart', u:.500, v:.210, kieu:'lam', ic:'🏎️', nhan:'Đua Rubik Kart', chay:() => typeof openArcade === 'function' && openArcade('kart')});

  // academy (0 -> 4)
  v85Act({khu:'academy', u:.230, v:.465, kieu:'ngoi', nhan:'Ngồi bàn giải Rubik', loi:'Thử luyện công thức giải nhanh CFOP nào!'});
  v85Act({khu:'academy', u:.710, v:.465, kieu:'ngoi', nhan:'Ngồi bàn đánh cờ vua', loi:'Một thế cờ hóc búa đang chờ lời giải!'});
  v85Act({khu:'academy', u:.900, v:.650, kieu:'lam', ic:'🤖', nhan:'Thực hành lắp mạch & robot', chay:() => typeof openAcademy === 'function' && openAcademy()});
  v85Act({khu:'academy', u:.500, v:.890, kieu:'lam', ic:'🎓', nhan:'Vào Học viện trí tuệ', chay:() => typeof openAcademy === 'function' && openAcademy()});

  // shopst (0 -> 4)
  v85Act({khu:'shopst', u:.175, v:.880, kieu:'ngoi', nhan:'Ngồi bàn trà sữa Phố mua sắm', loi:'Ngồi nhâm nhi ly trà sữa ngắm phố chợ tấp nập!'});
  v85Act({khu:'shopst', u:.595, v:.865, kieu:'ngoi', nhan:'Ngồi ghế công viên phố chợ', loi:'Nghỉ chân một lát rồi dạo tiếp các gian hàng.'});
  v85Act({khu:'shopst', u:.795, v:.865, kieu:'ngoi', nhan:'Ngắm dãy cửa hàng rực rỡ', loi:'Áo quần, đồ chơi, thú cưng… cái gì cũng có!'});
  v85Act({khu:'shopst', u:.500, v:.640, kieu:'lam', ic:'🛍️', nhan:'Vào Trung tâm thương mại', chay:() => typeof openMall === 'function' && openMall()});

  // hall2p (0 -> 5)
  v85Act({khu:'hall2p', u:.170, v:.420, kieu:'ngoi', nhan:'Ngồi bàn cờ 2 người', loi:'Mời bạn ngồi xuống cùng so tài một ván!'});
  v85Act({khu:'hall2p', u:.500, v:.420, kieu:'ngoi', nhan:'Đấu Rubik tốc độ 2 người', loi:'Ai xoay xong khối 3×3 trước sẽ thắng!'});
  v85Act({khu:'hall2p', u:.830, v:.420, kieu:'ngoi', nhan:'Ngồi bàn đá đánh cờ vây', loi:'Bàn cờ đá mát lạnh giữa nhà game 2 người.'});
  v85Act({khu:'hall2p', u:.125, v:.885, kieu:'ngoi', nhan:'Ngồi sofa chờ bạn đấu', loi:'Ngồi thư giãn chờ đối thủ tới thử sức!'});
  v85Act({khu:'hall2p', u:.500, v:.860, kieu:'lam', ic:'🕹️', nhan:'Mở Nhà game 2 người', chay:() => typeof openHall2p === 'function' && openHall2p()});

  // plaza (0 -> 4)
  v85Act({khu:'plaza', u:.735, v:.665, kieu:'ngam', tu:'ngoi', nhan:'Ngắm vòng đu quay Quảng trường', loi:'Đèn lễ hội lung linh quanh quảng trường rộng lớn!'});
  v85Act({khu:'plaza', u:.360, v:.860, kieu:'ngoi', nhan:'Ngồi ghế ngắm đài phun nước', loi:'Tia nước mát rượi nhảy múa giữa nắng mai!'});
  v85Act({khu:'plaza', u:.640, v:.860, kieu:'ngoi', nhan:'Nghỉ chân giữa lễ hội', loi:'Nghe tiếng trống lân rộn ràng khắp quảng trường!'});
  v85Act({khu:'plaza', u:.240, v:.305, kieu:'ngam', tu:'ngoi', nhan:'Xem múa lân trên sân khấu', loi:'Chú lân nhảy múa theo nhịp trống thật vui nhộn!'});

  // pstreet (0 -> 3, dọc vỉa hè tránh 8 cửa nhà PLOTS)
  v85Act({khu:'pstreet', u:.430, v:.930, kieu:'ngoi', nhan:'Ngồi ghế nghỉ Phố nhà', loi:'Ngắm những ngôi nhà xinh xắn do các bạn tự trang trí!'});
  v85Act({khu:'pstreet', u:.620, v:.465, kieu:'ngam', tu:'ngoi', nhan:'Dạo vỉa hè phố bạn bè', loi:'Hàng cây xanh mát nối liền từng mái nhà nhỏ.'});
  v85Act({khu:'pstreet', u:.065, v:.930, kieu:'lam', ic:'📬', nhan:'Kiểm tra hòm thư khu phố', chay:() => typeof toast === 'function' && toast('📬 Hòm thư khu phố sạch đẹp — các nhà đều đang mở cửa đón bạn!')});

  // botanic (1 -> 4)
  v85Act({khu:'botanic', u:.385, v:.890, kieu:'ngoi', nhan:'Ngồi ghế ngắm vườn bách thảo', loi:'Hương hoa oải hương và hoa hồng thoang thoảng khắp vườn.'});
  v85Act({khu:'botanic', u:.615, v:.890, kieu:'ngoi', nhan:'Ngắm cối xay gió & đồng hoa', loi:'Cánh quạt gió quay đều bên nhà kính xanh mướt!'});
  v85Act({khu:'botanic', u:.765, v:.785, kieu:'lam', ic:'🔭', nhan:'Ngắm bầu trời qua ống nhòm', chay:() => typeof openObs === 'function' ? openObs('sky', 'Đài thiên văn Vườn bách thảo') : (typeof toast === 'function' && toast('🔭 Bầu trời hôm nay thật quang đãng!'))});

  // thu-vien (0 -> 4)
  v85Act({khu:'thu-vien', u:.260, v:.620, kieu:'ngoi', nhan:'Ngồi đệm đọc sách', loi:'Góc đọc sách yên tĩnh giữa bãi cỏ xanh!'});
  v85Act({khu:'thu-vien', u:.500, v:.640, kieu:'ngoi', nhan:'Ngồi bàn gỗ ghi chép', loi:'Có đầy đủ đèn bàn và sách mới vừa về kệ!'});
  v85Act({khu:'thu-vien', u:.740, v:.620, kieu:'ngoi', nhan:'Ngồi ghế thư viện ngoài trời', loi:'Gió thổi nhẹ qua từng trang sách mở.'});
  v85Act({khu:'thu-vien', u:.500, v:.320, kieu:'lam', ic:'📚', nhan:'Mở tủ sách đọc ngay', chay:() => typeof openLibrary === 'function' && openLibrary('vn')});

  // be-boi (0 -> 4)
  v85Act({khu:'be-boi', u:.220, v:.820, kieu:'ngam', tu:'ngoi', nhan:'Nằm ghế dù đỏ phơi nắng', loi:'Ánh nắng chan hoà bên hồ bơi mùa hè mát lạnh!'});
  v85Act({khu:'be-boi', u:.500, v:.820, kieu:'ngam', tu:'ngoi', nhan:'Nằm ghế dù xanh bên hồ', loi:'Nghe tiếng sóng nước vỗ nhè nhẹ thật sảng khoái!'});
  v85Act({khu:'be-boi', u:.780, v:.820, kieu:'ngoi', nhan:'Ngồi ghế nghỉ cạnh bể bơi', loi:'Uống một ngụm nước mát sau khi bơi vài vòng!'});
  v85Act({khu:'be-boi', u:.160, v:.480, kieu:'lam', ic:'🏊', nhan:'Nhảy cầu bơi tự do', chay:() => typeof openArcade === 'function' ? openArcade('swim') : (typeof toast === 'function' && toast('🏊 Tùm! Làn nước hồ bơi mát rượi quá!'))});

  // vuon-thu (0 -> 4)
  v85Act({khu:'vuon-thu', u:.240, v:.740, kieu:'ngam', tu:'ngoi', nhan:'Ngắm đàn hươu sao ăn lá', loi:'Mấy chú hươu sao hiền lành đang gặm cỏ non.'});
  v85Act({khu:'vuon-thu', u:.500, v:.800, kieu:'ngam', nhan:'Xem đàn thỏ đáng yêu', loi:'Thỏ trắng, thỏ nâu đang nhấm nháp cà rốt tươi!'});
  v85Act({khu:'vuon-thu', u:.760, v:.740, kieu:'ngoi', nhan:'Ngồi xem chim công xòe đuôi', loi:'Bộ lông công óng ánh sắc màu rực rỡ!'});
  v85Act({khu:'vuon-thu', u:.500, v:.340, kieu:'lam', ic:'🥕', nhan:'Cho thỏ ăn cà rốt', chay:() => typeof toast === 'function' && toast('🐰 Các bé thỏ vẫy tai cảm ơn bạn vì giỏ cà rốt ngọt lịm!')});

  // san-bay-giay (0 -> 4)
  v85Act({khu:'san-bay-giay', u:.260, v:.760, kieu:'ngoi', nhan:'Ngồi thảm đỏ gấp máy bay', loi:'Gấp đôi cánh thật cân để máy bay bay xa tít!'});
  v85Act({khu:'san-bay-giay', u:.500, v:.400, kieu:'lam', ic:'✈️', nhan:'Phóng máy bay giấy', chay:() => typeof toast === 'function' && toast('✈️ Vút! Máy bay giấy lượn một vòng tròn cực đẹp rồi đáp trúng đích!')});
  v85Act({khu:'san-bay-giay', u:.760, v:.760, kieu:'ngam', nhan:'Ngắm cờ gió sân bay', loi:'Xem hướng gió để canh lực phóng máy bay!'});
  v85Act({khu:'san-bay-giay', u:.800, v:.460, kieu:'ngoi', nhan:'Nghỉ bên bàn gấp giấy', loi:'Cùng thi xem máy bay của ai bay xa hơn nào!'});

  // nha-cay (1 -> 4)
  v85Act({khu:'nha-cay', u:.300, v:.780, kieu:'ngoi', nhan:'Ngồi gốc cây nghe chim hót', loi:'Tiếng chim rừng hót véo von trên tán lá cao!'});
  v85Act({khu:'nha-cay', u:.500, v:.480, kieu:'leo', ray:[[.5,.98],[.5,.05]], tuDinh:'ngoi', nhan:'Leo thang gỗ lên nhà trên cây', loi:'Từ nhà gỗ trên cây nhìn xuống rừng xanh thật kỳ vĩ!'});
  v85Act({khu:'nha-cay', u:.760, v:.620, kieu:'ngam', tu:'ngoi', nhan:'Ngắm rừng bằng ống nhòm gỗ', loi:'Thấy từng đàn sóc chuyền cành qua tán cây!'});

  // nong-trai-dao (1 static -> 4 static + nhiều điểm động)
  v85Act({khu:'nong-trai-dao', u:.435, v:.490, kieu:'lam', ic:'💧', nhan:'Kéo nước giếng mát tưới cây', chay:() => typeof toast === 'function' && toast('💧 Nước giếng đồng quê mát rượi — cây trái thêm xanh tốt!')});
  v85Act({khu:'nong-trai-dao', u:.065, v:.520, kieu:'ngoi', nhan:'Nghỉ trên đống rơm nông trại', loi:'Mùi rơm khô thơm nắng gió đồng quê.'});
  v85Act({khu:'nong-trai-dao', u:.535, v:.920, kieu:'ngam', tu:'ngoi', nhan:'Ngắm đàn bò, cừu & vườn quả', loi:'Nông trại Đảo hôm nay bội thu mùa màng!'});

  // ---------- 3. Bổ sung NPC chào khách cho mọi khu còn trống NPC ----------
  // 3a. Thêm vào V36_DEF (cho các khu thuộc V46.Z chưa có host cố định)
  if(typeof V36_DEF !== 'undefined' && Array.isArray(V36_DEF) && typeof mkAgent === 'function'){
    const extraHosts = [
      [8240, 210,  'HLV Minh Hải',  'Hồ bơi Olympic',  'Xuống bơi một vòng cho mát nào em!', () => typeof openArcade === 'function' ? openArcade('swim') : (typeof toast === 'function' && toast('🏊 Khởi động kỹ trước khi xuống bể bơi nhé!'))],
      [8180, 520,  'Thầy Bách',     'Trường bắn cung',  'Ngắm chuẩn hồng tâm 10 điểm nhé!', () => typeof toast === 'function' && toast('🎯 Giữ nhịp thở đều và nhắm thật chuẩn!')],
      [8810, 210,  'HLV Thảo',      'Thể dục dụng cụ',  'Tập xà kép và bật nhún cùng cô nào!', () => typeof toast === 'function' && toast('🤸 Hôm nay chúng ta luyện bài thể dục nhịp điệu!')],
      [8180, -135, 'Chị Linh Hội',  'Quảng trường',     'Chào mừng em tới Quảng trường lễ hội!', () => typeof toast === 'function' && toast('🎡 Lễ hội lúc nào cũng rộn ràng tiếng trống!')],
      [10000,-120, 'TS. Sao Mai',   'Vườn bách thảo',   'Cùng ngắm hoa và quan sát bầu trời nhé!', () => typeof openObs === 'function' && openObs('sky', 'Vườn bách thảo & kính thiên văn')],
      [9180, -48,  'Chú Bình An',   'Phố nhà bạn bè',  'Ghé thăm nhà và cửa hàng các bạn nào!', () => typeof toast === 'function' && toast('🏘️ Bấm E trước cửa mỗi nhà để vào tham quan!')],
      [2440, 560,  'Bác Tổ Trưởng', 'Khu nhà học sinh', 'Xóm nhà học sinh luôn gọn gàng, sạch đẹp!', () => typeof toast === 'function' && toast('🏡 Nhớ giữ vệ sinh sân chơi chung nhé các em!')],
      [1160, 440,  'MC Hoàng',      'Hội trường lớn',   'Chuẩn bị tiết mục biểu diễn sân khấu nào!', () => typeof toast === 'function' && toast('🎤 Hội trường lớn đón chờ mọi tiết mục hay!')],
      [260,  450,  'Trọng tài Tú',  'Khu chơi Rubik',   'Sẵn sàng bấm giờ phá kỷ lục Rubik chưa?', () => typeof openRubik === 'function' && openRubik()],
      [605,  450,  'Cô Thư Ký',     'Văn phòng trường', 'Cần hướng dẫn về trường cứ hỏi cô nhé!', () => typeof toast === 'function' && toast('📋 Mọi hồ sơ trường học đều ngăn nắp!')],
      [990,  450,  'Bạn Trực Nhật', 'Khu điểm danh',    'Điểm danh đầy đủ mỗi ngày nhận quà nhé!', () => typeof toast === 'function' && toast('✅ Hôm nay lớp ta đi học thật đông đủ!')],
      [2100, -120, 'Cô Hương Hoa',  'Cánh đồng hoa',    'Đồng hoa hướng dương & tulip nở rộ rồi!', () => typeof toast === 'function' && toast('🌻 Hãy tận hưởng hương hoa dịu dàng nhé!')],
      [2965, 340,  'Bác Làm Vườn',  'Vườn hoa Đà Lạt',  'Tưới hoa mỗi sáng giúp hoa nở thật tươi!', () => typeof toast === 'function' && toast('🌹 Cẩm tú cầu nở đẹp nhất vào buổi sớm!')],
      [4540, 450,  'Bà Hai Sen',    'Đầm sen',          'Ghé chòi lục giác thưởng trà sen nhé cháu!', () => typeof toast === 'function' && toast('🪷 Mùa sen nở thơm ngát cả mặt hồ!')],
      [3930, 540,  'Chú Lửa Trại',  'Hồ cá Koi',        'Tối nay tụ họp quanh lửa trại bên hồ nhé!', () => typeof toast === 'function' && toast('🏕️ Đàn cá Koi thích tụ lại dưới cầu gỗ lắm!')],
      [1850, 326,  'Kỹ sư Nam',     'Lớp lắp ráp điện', 'Cùng thử mạch LED và robot thông minh nhé!', () => typeof openAcademy === 'function' && openAcademy()],
      [3236, 636,  'Cô Mây Đà Lạt', 'Phố nhà Đà Lạt',   'Ngắm hoa dã quỳ và uống ca cao nóng nhé em!', () => typeof toast === 'function' && toast('🏡 Không khí phố Đà Lạt se lạnh dễ chịu quá!')],
    ];
    if(typeof V36 === 'object' && Array.isArray(V36.hosts) && typeof STAFF_DEF !== 'undefined'){
      const baseIdx = V36_DEF.length;
      extraHosts.forEach((def, i) => {
        V36_DEF.push(def);
        const [x, y, name, game, line, open] = def;
        const base = STAFF_DEF[(baseIdx + i) % STAFF_DEF.length];
        const h = mkAgent(Object.assign({}, base, {id:'host' + (baseIdx + i), name, role:'Người hướng dẫn'}), baseIdx + i + 3, false);
        V36.hosts.push(Object.assign(h, {x, y, task:'', shirt:'#26c6da', game, line, open, host:true, path:[], queue:[]}));
      });
    }
  }

  // 3b. 11 NPC đứng tại chỗ cho 11 khu v83fKhu (toạ độ đảo mới, vẽ qua drawPerson/v84n khi trong khung nhìn)
  const KHU_NPCS_DEF = [
    ['market',        'Bà Tư Rau Sạch', 'Chợ quê',         'Rau củ tươi mới hái sáng nay đây!',    '#2fbf71',  90,  40],
    ['busstop',       'Bác Tài Xế',     'Trạm xe buýt',    'Chuyến xe quanh đảo chuẩn bị khởi hành!', '#3d7bff', -80,  45],
    ['culture',       'Ông Đồ Văn',     'Nhà văn hoá',     'Ghé sân đình nghe trống hội nhé cháu!',   '#c62828',  80,  45],
    ['playground',    'Chú Bảo Vệ',     'Sân chơi',        'Chơi xích đu và cầu trượt an toàn nhé!',  '#fb8c00', -120, 75],
    ['thu-vien',      'Cô Thủ Thư',     'Thư viện ngoài',  'Cùng đọc sách giữa thiên nhiên xanh mát!', '#8e24aa',  90,  40],
    ['be-boi',        'Anh Cứu Hộ',     'Bể bơi mùa hè',   'Bơi an toàn và nhớ khởi động kỹ nhé!',  '#ef4b4b',  95,  45],
    ['vuon-thu',      'Chị Chăm Thú',   'Vườn thú',        'Thỏ và hươu sao rất thích làm quen đấy!', '#43a047', -90,  45],
    ['cho-dem',       'Anh Bếp Đêm',    'Chợ đêm',         'Xiên nướng nóng hổi và trà sữa thơm ngon!', '#ff7043',  85,  45],
    ['san-bay-giay',  'Bạn Phi Công',   'Sân bay giấy',    'Thi phóng máy bay giấy qua bệ gỗ nào!',  '#1e88e5', -85,  45],
    ['nha-cay',       'Bạn Sóc Rừng',   'Nhà trên cây',    'Leo cầu thang lên nhà cây ngắm rừng nào!', '#6d4c41', -80,  45],
    ['nong-trai-dao', 'Cô Thu Hoạch',   'Nông trại Đảo',   'Tưới cây và chăm thú mỗi ngày nhận quà!', '#00897b', -60,  65]
  ];
  const KHU_NPCS = [];
  function buildKhuNpcs(){
    if(KHU_NPCS.length || typeof V83F !== 'object' || !V83F.khu || typeof v83fRect !== 'function' || typeof mkAgent !== 'function') return;
    KHU_NPCS_DEF.forEach(([khuId, name, game, line, shirt, ox, oy], i) => {
      const r = v83fRect(khuId); if(!r) return;
      const base = (typeof STAFF_DEF !== 'undefined' && STAFF_DEF[i % STAFF_DEF.length]) || {id:'khu'+i, shirt, pants:'#263238', hair:'#2a1a12'};
      const h = mkAgent(Object.assign({}, base, {id:'khunpc_' + khuId, name, role:'Hướng dẫn khu'}), 80 + i, false);
      KHU_NPCS.push(Object.assign(h, {
        x: r.x + r.w/2 + ox, y: r.y + r.h/2 + oy,
        khuId, shirt, game, line, task:'', path:[], queue:[]
      }));
    });
  }
  if(typeof v47wWorld === 'function' && typeof drawPerson === 'function'){
    const wPrev = v47wWorld;
    v47wWorld = function(VBn){
      wPrev.apply(this, arguments);
      if(!KHU_NPCS.length) buildKhuNpcs();
      if(!VBn) return;
      const P = typeof PLAYER !== 'undefined' ? PLAYER : null;
      const px = P && P.visible ? (typeof v46Pos === 'function' ? v46Pos(P)[0] : P.x) : -1e9;
      const py = P && P.visible ? (typeof v46Pos === 'function' ? v46Pos(P)[1] : P.y) : -1e9;
      for(const h of KHU_NPCS){
        if(h.x < VBn.x0 - 80 || h.x > VBn.x1 + 80 || h.y < VBn.y0 - 80 || h.y > VBn.y1 + 80) continue;
        if(px > -1e8) h.dir = px < h.x ? -1 : 1;
        drawPerson(h);
        const d = Math.hypot(px - h.x, py - h.y), bob = Math.sin(realT*3 + h.idx)*2;
        ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        if(d > 140){
          ctx.font = 'bold 18px VT323, monospace'; ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
          ctx.strokeText('!', h.x, h.y - 58 + bob); ctx.fillText('!', h.x, h.y - 58 + bob);
        } else {
          ctx.font = "700 13px 'Be Vietnam Pro', sans-serif";
          const tw = ctx.measureText(h.name).width + 12;
          ctx.fillStyle = 'rgba(10,15,34,.82)'; ctx.fillRect(h.x - tw/2, h.y - 68 + bob, tw, 17);
          ctx.fillStyle = '#ffd23f'; ctx.fillText(h.name, h.x, h.y - 59 + bob);
          if(d < 95){
            const lw = Math.min(250, ctx.measureText(h.line).width + 14);
            ctx.fillStyle = 'rgba(255,253,240,.94)'; ctx.fillRect(h.x - lw/2, h.y - 90 + bob, lw, 19);
            ctx.fillStyle = '#1a1206'; ctx.fillText(h.line, h.x, h.y - 80 + bob);
          }
        }
        ctx.restore();
      }
    };
  }
})();
