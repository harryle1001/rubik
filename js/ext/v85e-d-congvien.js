// v85e · điểm E nhóm công viên + sân chơi (Anti)
// --- playground (Sân chơi ngoài trời · 24 đồ chơi/thiết bị v85-choi) ---
v85Act({khu:'playground', vat:'cau-tuot', kieu:'cau-tuot', ray:[[.88,.72],[.78,.25],[.65,.16]], ray2:[[.65,.16],[.40,.50],[.16,.85]], nhan:'Chơi cầu tuột', ic:'🛝', loi:'Leo thang rồi trượt vù xuống nào!'});
v85Act({khu:'playground', vat:'cau-tuot-xoan', kieu:'cau-tuot', ray:[[.85,.76],[.76,.20],[.58,.14]], ray2:[[.58,.14],[.28,.42],[.66,.62],[.22,.84]], nhan:'Trượt cầu tuột xoắn', ic:'🌀', loi:'Xoắn tít mù trong ống trượt!'});
v85Act({khu:'playground', vat:'xich-du', kieu:'du', ray:[[.35,.66]], nhan:'Chơi xích đu', ic:'🪢', loi:'Đu cao lên chạm mây nào!'});
v85Act({khu:'playground', vat:'xich-du-lop', kieu:'du', ray:[[.46,.65]], nhan:'Đu xích đu lốp', ic:'🛞', loi:'Ngồi lốp xe đung đưa thích quá!'});
v85Act({khu:'playground', vat:'bap-benh', kieu:'bap-benh', ray:[[.16,.22]], nhan:'Chơi bập bênh', ic:'⚖️', loi:'Lên… xuống… bập bênh vui quá!'});
v85Act({khu:'playground', vat:'du-quay', kieu:'quay', ray:[[.50,.52]], nhan:'Chơi đu quay', ic:'🎠', loi:'Quay vòng vòng 4 sắc màu!'});
v85Act({khu:'playground', vat:'nha-leo', kieu:'cau-tuot', ray:[[.18,.82],[.40,.56]], ray2:[[.62,.62],[.88,.92]], nhan:'Leo nhà gỗ & trượt', ic:'🏠', loi:'Lên nhà gỗ ngắm sân chơi rồi trượt xuống!'});
v85Act({khu:'playground', vat:'ngua-lo-xo', kieu:'bap-benh', ray:[[.62,.34]], nhan:'Cưỡi ngựa lò xo', ic:'🐴', loi:'Nhong nhong ngựa đỏ phi nước đại!'});
v85Act({khu:'playground', vat:'xa-don', kieu:'treo', ray:[[.50,.21]], nhan:'Kéo xà đơn', ic:'🤸', loi:'Bấm Space để kéo xà đơn!'});
v85Act({khu:'playground', vat:'xa-kep', kieu:'treo', ray:[[.50,.28]], nhan:'Tập xà kép', ic:'💪', loi:'Bấm Space để chống đẩy trên xà kép!'});
v85Act({khu:'playground', vat:'thang-ngang', kieu:'leo', ray:[[.12,.66],[.18,.14],[.50,.26],[.82,.38]], tuDinh:'treo', nhan:'Đu thang ngang', ic:'🪜', loi:'Đu tay từng bậc qua thang ngang!'});
v85Act({khu:'playground', vat:'luoi-leo', kieu:'leo', ray:[[.50,.92],[.38,.52],[.50,.08]], tuDinh:'ngoi', nhan:'Leo lưới chóp', ic:'🕸️', loi:'Leo lên tận đỉnh lưới nhìn toàn đảo!'});
v85Act({khu:'playground', vat:'cot-leo', kieu:'leo', ray:[[.50,.90],[.50,.08]], tuDinh:'leo', nhan:'Leo cột trơn', ic:'🚩', loi:'Bám chặt leo tót lên đỉnh cột!'});
v85Act({khu:'playground', vat:'thang-day', kieu:'leo', ray:[[.54,.82],[.54,.52],[.54,.14]], tuDinh:'ngoi', nhan:'Leo thang dây', ic:'🪢', loi:'Thang dây đung đưa mà vẫn leo băng băng!'});
v85Act({khu:'playground', vat:'vach-leo', kieu:'leo', ray:[[.48,.88],[.42,.64],[.58,.48],[.45,.30],[.54,.12]], tuDinh:'ngoi', nhan:'Leo vách đá màu', ic:'🧗', loi:'Bám từng mấu màu leo lên đỉnh vách!'});
v85Act({khu:'playground', vat:'bat-nhun', kieu:'nhun', ray:[[.50,.36]], nhan:'Nhảy bạt nhún', ic:'🦘', loi:'Nhún cao ơi là cao!'});
v85Act({khu:'playground', vat:'cay-leo', kieu:'leo', ray:[[.38,.92],[.46,.62],[.56,.56]], tuDinh:'ngoi', nhan:'Leo nhà trên cây', ic:'🌳', loi:'Ngồi trên chòi cây hóng gió mát rượi!'});
v85Act({khu:'playground', vat:'doc-leo-nui', kieu:'leo', ray:[[.68,.74],[.60,.42],[.50,.14]], tuDinh:'ngoi', nhan:'Leo dốc núi đá', ic:'⛰️', loi:'Bám dây thừng chinh phục đỉnh núi đá!'});
v85Act({khu:'playground', vat:'cau-day', kieu:'leo', ray:[[.18,.72],[.52,.58],[.84,.44]], tuDinh:'ngoi', nhan:'Đi qua cầu dây', ic:'🌉', loi:'Giữ thăng bằng đi qua cầu treo gỗ!'});
v85Act({khu:'playground', vat:'ho-cat', kieu:'ngoi', ray:[[.50,.48]], nhan:'Chơi hố cát', ic:'🏖️', loi:'Cầm xẻng với xô đắp lâu đài cát thôi!'});
v85Act({khu:'playground', vat:'duong-ong-chui', kieu:'cau-tuot', ray:[[.22,.68],[.54,.48]], ray2:[[.54,.48],[.82,.28]], nhan:'Chui đường ống', ic:'🌈', loi:'Bò chui xuyên ống 3 màu đỏ-vàng-xanh!'});
v85Act({khu:'playground', vat:'bang-ve-phan', kieu:'lam', nhan:'Vẽ bảng phấn', ic:'🖍️', chay:() => { try { toast('🖍️ Vẽ hình khối Rubik rực rỡ lên bảng phấn ngoài trời!'); } catch(e){} }});
v85Act({khu:'playground', vat:'ghe-da', kieu:'ngoi', ray:[[.54,.56]], nhan:'Ngồi ghế đá', ic:'🪑', loi:'Ngồi ghế đá nghỉ mệt, ngắm các bạn chơi.'});
v85Act({khu:'playground', vat:'voi-nuoc-uong', kieu:'lam', nhan:'Uống nước vòi', ic:'💧', chay:() => { try { toast('💧 Uống ngụm nước mát rượi, nạp lại năng lượng!'); } catch(e){} }});
