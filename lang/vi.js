'use strict';
// vi
(window.I18N_DICT = window.I18N_DICT || {}).vi = {
  langName: 'Tiếng Việt',
  title: 'Oktoberfest',
  tagline: 'Còn 3 phút là đóng cửa. Bạn phục vụ được bao nhiêu khách đến lúc tính tiền?',
  start: 'Mở quán',
  howto: 'Cách chơi',
  backToGame: 'Quay lại trò chơi',
  best: 'Kỷ lục: {g} khách / {s} €',
  todayBest: 'Tốt nhất hôm nay: {g} khách / {s} €',
  dayLabel: 'Ca hôm nay: {d}',
  sameDay: 'Hôm nay ai chơi cũng gặp cùng một lượt khách theo cùng thứ tự. Ngày mai sẽ có khách mới.',
  hudTime: 'Thời gian đến lúc đóng cửa',
  hudGuests: 'Khách đã thanh toán',
  hudSales: 'Doanh thu',
  hudQueue: 'Số nhóm đang chờ ở cửa',
  hudPop: 'Độ nổi tiếng: phục vụ tốt thì khách đến đông hơn',
  passBy: 'Hết chỗ rồi… để lần sau',
  hudStaff: 'Nhân viên đang rảnh',
  unitGuests: '',
  queueLabel: 'Hàng chờ',
  unitGroups: '',
  pause: 'Tạm dừng (P)',
  sound: 'Âm thanh',
  language: 'Ngôn ngữ',
  beer: 'Bia', potato: 'Khoai tây Đức', sausage: 'Xúc xích', check: 'Tính tiền & dọn',
  no3d: 'Trình duyệt này không hỗ trợ 3D (WebGL).',
  hint: 'Cử nhân viên đi: bia cho khách đang cầm cốc rỗng, đồ ăn cho bàn còn chỗ, nút hình người để tính tiền và dọn bàn (tối đa 6 người cùng lúc).',
  opened: 'Mở cửa! Còn 3 phút',
  allOut: 'Nhân viên đều đang bận!',
  paused: 'Đã tạm dừng',
  tableNo: 'B{n}',
  enough: 'No rồi!',
  giveUp: '…thôi kệ',
  angry: '😠 Tôi về đây!',
  angryThirst: '🍺 Bia của tôi đâu?!',
  warm: '🍺 Bia nguội rồi -2 €',
  angryQueue: '⏳ Chờ lâu quá!',
  whyThirst: 'Bàn {n}: bỏ về vì chờ mãi không có bia',
  whyQueue: '{n} khách chán chờ ở cửa nên bỏ về',
  whyDine: 'Bàn {n}: không ai tính tiền – khách bỏ trốn',
  resWhy: 'Lý do bực: không có bia {thirst} / chờ ở cửa {queue} / không ai tính tiền {dine}',
  full: '😠 Hết chỗ à?!',
  beerBoost: 'Uống bia càng hăng!',
  checkPlease: 'Tính tiền đi!',
  tip: ' (tiền tip {n})',
  dineDash: '💶 Không ai tính tiền! Khách bỏ trốn -{n} €',
  closed: '🔔 Đóng cửa! Feierabend!',
  resGuests: 'Khách đã thanh toán',
  resSales: 'Doanh thu',
  newBest: '🏆 Kỷ lục mới!',
  resStats: 'Đã phục vụ {served} · Hóa đơn {paid} · Bỏ về vì bực {angry} · Bỏ trốn {dine} · Hao hụt {waste} €',
  waste: 'Hao hụt -{n} €',
  resUnpaid: 'Chưa thanh toán lúc đóng cửa: {n} €',
  // web-only:start
  storeGet: 'TẢI NỘI DUNG TRÊN', storeName: 'Google Play',
  // web-only:end
  toTitle: 'Màn hình chính',
  resume: 'Tiếp tục',
  privacy: 'Chính sách quyền riêng tư',
  privacyUrl: 'https://techgym.jp/privacy-policy-en/',
  adSettings: 'Cài đặt quảng cáo',
  rescueTitle: '💶 Bàn {n} đang bỏ trốn không trả tiền! ({b} €)',
  rescueWatch: '▶ Xem quảng cáo để giữ họ lại',
  rescueNote: 'Họ sẽ quay lại trả tiền (còn {n} lần trong ca này)',
  rescueNext: 'Tiếp ({s})',
  rescueLoading: 'Đang tải quảng cáo…',
  rescueFail: 'Không tải được quảng cáo',
  rescued: '💶 Giữ lại được rồi! +{n} €',
  rescuedToast: 'Bàn {n} đã quay lại trả tiền',
  resRescued: 'Ngăn khách bỏ trốn {n} lần',
  shareRescued: ' (ngăn bỏ trốn {n} lần)',
  retry: 'Mở quán lại',
  preparing: 'Đang chuẩn bị…',
  share: 'Chia sẻ',
  shareX: 'Đăng',
  copied: 'Đã sao chép nội dung chia sẻ',
  shareText: '🍺 Oktoberfest (ca {d}): {g} khách đã thanh toán, doanh thu {s} €! 🥨 Bạn phục vụ được bao nhiêu?',
  closedBig: 'Đóng cửa!',
  // 遊び方ページの本文（HTML）
  howtoBody: `
<h2>🎯 Mục tiêu</h2>
<p>Bạn điều hành một quán bia kiểu Đức. <b>Bạn có 3 phút.</b> Khi đóng cửa, bạn so tài bằng <b>số khách đã thanh toán</b> và <b>doanh thu</b>.</p>
<p>📅 <b>Ca theo ngày</b>: suốt cả ngày, ai chơi cũng gặp cùng một lượt khách theo cùng thứ tự, và các giai đoạn món ăn đổi vào cùng thời điểm. Đây là thử thách kỹ năng, không phải may rủi. Sang ngày mới sẽ có khách mới.</p>

<h2>🏠 Quán</h2>
<ul>
  <li><b>6 bàn lớn</b>, mỗi bàn 4 chỗ.</li>
  <li>Khách liên tục đến theo nhóm <b>2, 3 hoặc 4</b> người. Nếu không còn bàn trống, họ đứng chờ ở cửa — và bỏ về nếu chờ quá lâu.</li>
  <li>Khách <b>không bao giờ gọi món</b>. Bạn mang gì ra thì họ uống và ăn nấy.</li>
</ul>

<h2>🔥 Độ nổi tiếng</h2>
<ul>
  <li>Tính tiền nhanh và được tip nhiều sẽ tăng <b>độ nổi tiếng</b>: khách đến đông hơn và bắt đầu có <b>hàng chờ</b>.</li>
  <li>Khách bực bội, khách bỏ trốn và chờ lâu ở cửa sẽ làm giảm độ nổi tiếng, khách đến ít đi.</li>
  <li>Nếu hàng chờ đã đầy, khách mới sẽ đi thẳng (không tính là khách bực).</li>
</ul>

<h2>🔘 Các nút (tối đa 6 nhân viên cùng lúc)</h2>
<div class="buttons">
  <div><span class="ic">🍺</span><b>Bia ×8</b>Đưa tận tay khách đang có cốc rỗng. Cốc thừa để lại trên bàn, ai uống xong trước thì lấy.</div>
  <div><img class="ic" src="potato.svg" alt=""><b>Khoai tây Đức ×3</b>Mỗi bàn còn chỗ được một chảo.</div>
  <div><img class="ic" src="sausage.svg" alt=""><b>Xúc xích ×3</b>Mỗi bàn còn chỗ được một đĩa.</div>
  <div><span class="ic">🧑‍🍳</span><b>Tính tiền &amp; dọn</b>Ưu tiên tính tiền. Khi rảnh sẽ dọn đĩa rỗng, đĩa chưa đụng đến và cốc rỗng. Quay về sau 4 bàn. Nhận ra nhờ <b>tạp dề xanh đậm</b>.</div>
</div>

<p>💦 Nhân viên mệt dần khi đi lại trong quán và hồi sức khi nghỉ ở quầy bar. Nhân viên mệt sẽ chậm hơn, nên đừng cử đi liên tục (chấm ở trên: xanh lá = khỏe, vàng/đỏ = mệt).</p>

<h2>🍻 Khách của bạn</h2>
<ul>
  <li>Lúc đầu họ uống <b>rất nhiều bia</b>. Mỗi cốc lại uống chậm hơn — lúc đó là lúc mang đồ ăn ra.</li>
  <li>Khi trên bàn có đồ ăn, họ tự lấy ăn và <b>uống nhanh hơn</b> (bàn trống sớm hơn). Bàn nào ăn nhiều món đang được ưa chuộng sẽ <b>tip nhiều hơn</b>.</li>
  <li>Có <b>giai đoạn xúc xích</b> và <b>giai đoạn khoai tây Đức</b>. 😋 nghĩa là họ thích, 🤔 nghĩa là chưa phải lúc.</li>
  <li>Để ai đó không có cốc bia trước mặt quá lâu, họ sẽ bực bội bỏ về. Hãy để mắt đến các bàn.</li>
  <li>😠 Có ba lý do khách bỏ về vì bực: <b>không có bia</b> (tay không khoảng 22 giây, cốc đầu tiên khoảng 30 giây) / <b>chờ ở cửa</b> (60 giây không có bàn) / <b>không ai tính tiền</b> (bỏ trốn sau 22 giây kể từ khi 💶 xuất hiện). Thiếu đồ ăn thì họ không bao giờ bực.</li>
  <li>Khi cả bàn đã đủ, 💶 sẽ xuất hiện. Hãy cử <b>Tính tiền &amp; dọn</b>: họ trả tiền, ra về, và nhóm tiếp theo vào ngồi. Càng nhanh tip càng nhiều. Quá chậm thì họ bỏ trốn.</li>
</ul>

<h2>🧹 Dọn bàn</h2>
<ul>
  <li>Cốc rỗng sẽ chất đống trên bàn.</li>
  <li><b>Mỗi bàn một món.</b> Chưa dọn đĩa rỗng hoặc đĩa chưa đụng đến thì không thể đặt món mới (để ý biểu tượng 🧹).</li>
</ul>

<h2>💸 Hao hụt</h2>
<ul>
  <li>Thứ gì nhân viên mang về quầy mà không dùng đến đều tính là <b>hao hụt</b> và bị trừ vào doanh thu (2 € mỗi cốc bia, 4 € mỗi đĩa).</li>
  <li>Đĩa bị dọn khi vẫn còn đồ ăn cũng là hao hụt (4 € mỗi đĩa) — mang món không ai muốn ra là bị lỗ.</li>
  <li>Bia để trên bàn <b>sẽ nguội sau 20 giây</b>: không ai uống nữa (hao hụt 2 €) và chiếm chỗ cho đến khi được dọn.</li>
</ul>

<div class="tip">💡 Mẹo: đừng bao giờ để thiếu bia · đoán món nào đang được ưa chuộng · tính tiền trước, tiện đường thì dọn.</div>
`,
  // web-only:start
  howtoKeys: 'Phím: <b>1</b> bia / <b>2</b> khoai tây Đức / <b>3</b> xúc xích / <b>4</b> tính tiền &amp; dọn / <b>P</b> tạm dừng',
  // web-only:end
};
