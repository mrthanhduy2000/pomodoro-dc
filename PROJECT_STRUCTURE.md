# Cấu trúc dự án — Pomodoro DC

> Mục tiêu file này: giúp người mới (hoặc phiên AI mới) tìm đúng file trong vài giây, không phải
> đoán mò. Chi tiết quy tắc/lịch sử: xem `CLAUDE.md` + `BAN_GIAO.md`. Bức tranh lớn về kiến trúc
> (luồng dữ liệu, vì sao chia lớp thế này): xem `ARCHITECTURE.md`.
>
> ⚠️ **Cập nhật file này mỗi khi thêm/xoá/đổi tên thư mục** — cấu trúc lệch tài liệu = tài liệu vô dụng.

```
├── src/                      # App React (Vite + PWA) — chạy trên web, dùng chung với Electron
│   ├── components/           # Component React, mỗi file = 1 màn hình hoặc 1 mảnh UI lớn
│   │   │                     # ⚠️ THỨ TỰ LỚP (z-index): đồ trang trí thường trực (chuông thông
│   │   │                     #   báo) < z-50 · MỌI hộp thoại ≥ z-50. Khoá bằng
│   │   │                     #   `notificationLayer.test.js` — thêm hộp thoại mới thì đừng dùng
│   │   │                     #   z dưới 50, kẻo chuông nổi lên trên lớp mờ và bấm được
│   │   ├── shared/           # Component/style dùng chung GIỮA NHIỀU file components khác
│   │   │   ├── BadgeKit.jsx      # TypeBadge/RarityBadge/PerkSummary (BuildScreen dùng PerkSummary; hai màn cũ đã gỡ)
│   │   │   ├── RewardBurst.jsx   # Burst behind a reward, THREE sizes = three tiers of the ending (ADR-080): brick · building · rare
│   │   │   └── RewardCard.jsx    # THẺ PHẦN THƯỞNG DUY NHẤT của app (ADR-060). Chỉ VẼ, không đọc
│   │   │                         #   store, không biết luật chơi ⇒ dùng được cả trong hộp thoại
│   │   │                         #   lẫn trong toast. Độ hiếm lấy từ `engine/rewardTiers.js` và
│   │   │                         #   phải đọc được KHI KHÔNG NHÌN MÀU (nhãn chữ + dải chấm)
│   │   │   ├── EraStageBar.jsx    # Era STAGE bar (label · EP · 3px bar · dots), one component for the top rail AND the postcard caption (ADR-078)
│   │   │   └── ActionButton.jsx   # THE button (ADR-077, TECH_DEBT #86 door): token colours only, one `sizeMap`
│   │   │   │                     #   ⚠️ #86 GATE (ADR-078): eslint `no-restricted-syntax` rejects palette classes / hex-rgb literals on any button
│   │   │                         #   (`default`·`compactMobile`·`compactPrimary`·`sm`·`md`), press depth = shadow depth.
│   ├── lib/shortcuts.js   # ⭐ ADR-100 — THE ONE LIST OF KEYS. Rendered by
│   │                     #   `focus/ShortcutSheet.jsx` (hold `?`); implemented in PomodoroEngine
│   │                     #   (Space) and App (1–5). ⚠️ Nothing static may advertise these — round
│   │                     #   40's law, which round 63 broke and round 64 restored.
│   ├── lib/viewports.js   # ⭐ ADR-099 — THE FRAMES, IN ORDER. `LAPTOP` (chrome 1440×790, the
│   │                     #   BROWSER window, not the 1470×956 display) is the reference; `PHONE`
│   │                     #   is second, never dropped. `TWO_COLUMN_MIN` (1280) is where a laptop
│   │                     #   has width to spare after the sidebar. ⚠️ The scarce axis FLIPS with
│   │                     #   the frame — phone lacks width, laptop lacks height — which is why
│   │                     #   fourteen rounds of vertical-stacking habits were aimed wrong.
│   │   ├── shared/surface.js # ⭐ ADR-086 — THE ONE VISUAL VOCABULARY. `CARD` · `CARD_INSET` ·
│   │   │                     #   `EYEBROW` · `ratio()` · `remaining()`. Before it: the small
│   │   │                     #   uppercase label had 22 size+tracking shapes over 111 uses and the
│   │   │                     #   card surface had 7 local copies, one of which hardcoded `1px`
│   │   │                     #   where the rest read the skin variable (Thống kê had a different
│   │   │                     #   border width from the whole app for ten rounds). A number with a
│   │   │                     #   denominator is `n/N`, never spaced, never beside its own
│   │   │                     #   remainder. `shared/surface.test.js` is the gate — it caught three
│   │   │                     #   card copies the opening grep missed. PURE: no React, no store.
│   │   ├── focus/            # Leaf controls of the Focus screen, extracted from PomodoroEngine.jsx (ADR-077)
│   │   │   ├── CityPostcard.jsx   # THE CITY ON THE FOCUS SCREEN (ADR-078): framed CityStage tenant, still in a session,
│   │   │   │                     #   alive when idle, camera on this session's brick; caption = greeting + EraStageBar
│   │   │   ├── cityPostcard.js    # PURE: layout input (phantom scaffold for the auto-pick) · focus target · selection resolve
│   │   │   ├── ringMetrics.js      # ⭐ ADR-083: the ONE owner of the clock ring's geometry — `ringSizeCss()`
│   │   │   │                       #   (px ceiling · 94% of the column · 100svh − reserve), the `cqw` type ratios,
│   │   │   │                       #   and `clockFitsRing()`. PURE. Its test is the anti-overlap gate.
│   │   │   ├── ringText.test.js    # The Việc-3 gate: 25% clearance for every clock string at every ring size
│   │   │   ├── SessionBrickStrip.jsx # "This session's brick" above the ring — reads craftingQueue/buildings, engine/sessionBrick.js
│   │   │   ├── BrickRow.jsx          # Brick cells (laid · laying · new · empty), shared with the ending's project card; new bricks DROP (ADR-080)
│   │   │   ├── BeatRipple.jsx        # The visible half of a session/break beat: two rings out of the clock, ~2 s (ADR-080)
│   │   │   ├── DayMoment.jsx         # The LONG rhythms on screen (ADR-081): day/week open+close as a 7-second banner; stamps in localStorage
│   │   │   ├── SkillMoment.jsx       # ADR-085: opening a skill is a 4,2-second banner saying what changed,
│   │   │   │                         #   in measured XP ("Phiên 48 phút, khi đủ điều kiện: +5 XP").
│   │   │   │                         #   Owns the same 96px slot as DayMoment and WINS it — a direct
│   │   │   │                         #   answer to a tap outranks an ambient greeting (App passes it
│   │   │   │                         #   into DayMoment's `quiet`). Mounted outside GlobalOverlays.
│   │   │   ├── QuickPresets.jsx      # 25/5 · 50/10 … presets (+ `CHU_KY_NGHI_CO_KHAC_NHAU`)
│   │   │   ├── ModeSwitch.jsx        # Pomodoro ↔ Stopwatch
│   │   │   ├── StrictModeToggle.jsx  # strict mode switch
│   │   │   ├── CategoryChip.jsx · CategoryManager.jsx # task-type pills + add/delete
│   │   │   ├── SessionReviewCard.jsx # post-session Đạt / Chưa đạt (feeds `goalAchieved`)
│   │   │   └── CancelConfirmDialog.jsx
│   │   ├── RewardToastHost.jsx   # Chồng toast phần thưởng ở góc màn hình (thay `AchievementToast.jsx`,
│   │   │                         #   đã xoá). Tối đa 3 thẻ + dòng "và N phần thưởng khác"; mỗi thẻ
│   │   │                         #   MỘT đồng hồ riêng 4 giây, và đồng hồ DỪNG khi có hộp thoại
│   │   │                         #   chặn màn hình. Nằm ở z-[48]: trên chuông (z-[45]), dưới sàn
│   │   │                         #   hộp thoại (z-50) — đúng thứ bậc "phải quyết" vs "chỉ cần biết"
│   │   ├── FocusMoment.jsx       # MỘT DÒNG "khoảnh khắc" ở màn Tập trung, chọn từ NĂM nguồn (luật
│   │   │                         #   ở `focusMomentPick.js`): ăn mừng vượt mốc chặng · mốc chuỗi ·
│   │   │                         #   đếm ngược chặng · tổng kết tuần · việc tiếp theo. Cột GIỮA.
│   │   ├── TodayHero.jsx         # KHỐI MỞ ĐẦU màn Tập trung (ADR-068): chuỗi 🔥 N · "+N% XP/phiên"
│   │   │                         #   · dải bảy ngày · mốc kế tiếp; chuỗi treo ⇒ câu kéo về nút Bắt
│   │   │                         #   đầu. Thay ô Chuỗi ở thanh tiêu đề (tab này) + 2 thẻ cột phải
│   │   ├── todayHero.js          # LUẬT thuần của khối trên: `buildWeekStrip` (ngày trước đọc
│   │   │                         #   lịch sử, HÔM NAY đọc dailyTracking) · `describeStreakTarget`
│   │   │                         #   · `streakBonusPercent`. Test: `todayHero.test.js`
│   │   ├── WeekStrip.jsx         # Bảy ô T2→CN, CHỈ VẼ. Dùng ở CẢ khối Hôm nay lẫn thẻ Chuỗi trong
│   │   │                         #   chuỗi thẻ thưởng — cùng một vật, hai khoảnh khắc
│   │   ├── SessionRewardStory.jsx # CHUỖI THẺ THƯỞNG toàn màn hình sau MỌI phiên (ADR-068): xp →
│   │   │                         #   chuỗi → hôm nay → nhiệm vụ → cấp → kỷ. Chạm lật · tự lật ·
│   │   │                         #   "Bỏ qua" một chạm. Đóng qua `onDone` — điều phối ở OverlayStack
│   │   ├── sessionRewardStory.js # LUẬT thuần dựng thẻ (`buildRewardStoryCards`) + nhịp lật. Đọc
│   │   │                         #   `reward.*` ⇒ `previewStage.test.js` soi cả file này
│   │   ├── icons/            # Bộ icon SVG tự vẽ (thay emoji), 1 component Glyph + data tách riêng
│   │   ├── CityView.jsx      # Tab Thành Phố — CHỈ lấy dữ liệu + chọn bộ vẽ, giữ mỏng có chủ ý
│   │   ├── city/             # Màn hình Thành Phố. Luật: KHUNG tách khỏi BỘ VẼ (ADR-008)
│   │   │   ├── CityViewShell.jsx # KHUNG: chuyển kỷ, số liệu, trạng thái rỗng. KHÔNG biết bộ vẽ
│   │   │   │                     #   nào đang chạy — bộ vẽ vào qua `children` và TỰ định kích thước
│   │   │   ├── EraSwitcher.jsx   # The museum's shelf: two-line era TILES («Kỷ 12» over «★ | 4/5 | —») in an
│   │   │   │                     #   `auto-fill` grid — wraps, never scrolls (ADR-080/086); 15 eras = 2 rows @390, 1 @1280
│   │   │   ├── cityCopy.js       # ADR-086: the tab's SENTENCES as pure functions — `slotNote` («chưa xây · +1 SP» /
│   │   │   │                     #   «trùng tu được · +1 SP»), `eraStatusLine` (the plaque), `eraTile`, `SP_TAG` from the economy
│   │   │   ├── stageMetrics.js   # ⭐ ADR-086: the ONE owner of the city picture's height — `stageFrameStyle()` =
│   │   │   │                     #   aspect floor 1,3 (`FRAME_FIT_ASPECT`) · `100svh − reserve` · ceiling. No second height anywhere
│   │   │   ├── CityMoment.jsx    # ADR-086: «Vừa xây xong · +1 SP» banner in the frame (bottom-left slot), 4,2 s, tap to close;
│   │   │   │                     #   words from `engine/cityArrival.js`, wired in `CityView.jsx`
│   │   │   ├── BuildingCard.jsx  # Thẻ hiện ra khi CHẠM vào một công trình trong cảnh 3D.
│   │   │   │                     #   Thuần trình bày — nhận sẵn phần tử của layout, không tra cứu
│   │   │   ├── cityTokens.js     # Token DÙNG CHUNG mọi bộ vẽ: eraTint/eraSolid/cardStyle
│   │   │   ├── render2d/         # Bộ vẽ SVG isometric — nền VĨNH VIỄN, không phải bản nháp:
│   │   │   │                     #   đường lui khi máy không có WebGL / mất context / Đàm chọn 2D
│   │   │   │   ├── CityCanvas2D.jsx # Gộp 144 ô nền thành 4 <path> (ngân sách ≤200 phần tử DOM)
│   │   │   │   ├── CityTile.jsx     # MỘT vật thể nổi (nhà/cảnh vật). Ô nền KHÔNG đi qua đây
│   │   │   │   └── tokens2d.js      # Kích thước ô + bảng màu rgba() + phép chiếu — CHỈ hợp SVG/CSS
│   │   │   ├── CityStage.jsx     # CHỌN bộ vẽ + tự lùi về 2D khi 3D hỏng. Nạp LƯỜI render3d. ADR-086: draws the
│   │   │   │                     #   metric-owned FRAME (scene in `fill` mode), the hint pill, escape button, card / moment slot
│   │   │   │                     #   Có CHẾ ĐỘ LỚP NỀN (chrome/still/fill/interactive) — cùng một
│   │   │   │                     #   bộ vẽ, hai vai trò: màn hình để ngắm vs khung cảnh phía sau
│   │   │   ├── CityPerfHud.jsx   # Bảng FPS/lệnh vẽ/tam giác — để đo cổng hiệu năng Phase 3A
│   │   │   └── render3d/         # Bộ vẽ three.js — ⚠️ NƠI DUY NHẤT được import 'three'
│   │   │       ├── CityScene3D.jsx # Vỏ React: vòng đời, resize, mất context. KHÔNG chứa logic 3D
│   │   │       ├── terrainMesh.js  # MẶT ĐẤT + MẶT ĐƯỜNG: mỗi thứ MỘT tấm lưới liền có cao độ ở
│   │   │       │                   #   từng đỉnh, pháp tuyến MƯỢT (ngược hẳn công trình — xem
│   │   │       │                   #   ADR-019). Thay 144 khối hộp của thời trước Phase 8C.
│   │   │       │                   #   ⚠️ Đường là tấm RIÊNG vì ràng buộc chẵn-lẻ: nhét chung lưới
│   │   │       │                   #   thì ngõ phố không thể vừa đúng bề rộng vừa cân giữa ô
│   │   │       ├── terrainMesh.test.js # Hình học THẬT (không đọc mã nguồn): có đỉnh đúng tâm mỗi ô
│   │   │       │                   #   không · mặt đất có lén quay về bậc thang không · đường có bám
│   │   │       │                   #   sườn dốc không · ngõ có cân giữa không · ngân sách tam giác
│   │   │       ├── skyLayer.js     # ROUND 51 (ADR-091): what `sky.js` decides, DRAWN — clouds as clusters of
│   │   │       │                   #   puffs on a shallow DOME that turns (a flat plane puts half of them between
│   │   │       │                   #   camera and city), stars + Milky Way band, a moon with its dark disc, and
│   │   │       │                   #   CLOUD SHADOWS laid on the real ground the walker stands on
│   │   │       ├── postFx.js       # ROUND 52 (ADR-092): the post pass — AO → god rays → bloom → lens
│   │   │       │                   #   → output, in THAT order because it is physics. One profile per
│   │   │       │                   #   daylight phase; tone mapping lives HERE (`OutputPass`), not on the
│   │   │       │                   #   renderer, or it applies twice. ⚠️ AO is OFF in walk mode —
│   │   │       │                   #   `TECH_DEBT.md` #52 has the measurement and everything ruled out
│   │   │       ├── postFx.test.js  # The profile table's shape · phase → profile · the night bloom
│   │   │       │                   #   threshold floor (0,5) · the walk-mode AO law
│   │   │       ├── surfaceTexture.js # ROUND 52 (ADR-092): colour + normal maps for all 16 material
│   │   │       │                   #   families, GENERATED at build time from one height field (the
│   │   │       │                   #   normal is its gradient, so they can never disagree). Torus-wrapped
│   │   │       │                   #   noise ⇒ tiles seamlessly. No files, no network, deterministic
│   │   │       ├── surfaceTexture.test.js # Every family has a recipe · determinism · the tiling SEAM is
│   │   │       │                   #   measured (< 120/255) · normals unit-length · pattern amplitude
│   │   │       ├── sceneGraph.js   # Dựng cảnh: trời/đất + ánh sáng 3 nguồn + công trình + cư dân
│   │   │       │                   #   + NƯỚNG BẢN ĐỒ MÔI TRƯỜNG từ chính bầu trời đang nhìn thấy
│   │   │       │                   #   (`paintSkyGradient` dùng chung cho vòm trời và quả cầu dò —
│   │   │       │                   #   một luật một công thức). ⚠️ Kim loại KHÔNG có bản đồ này thì
│   │   │       │                   #   render ra ĐEN, không phải "kém đẹp đi" — xem ADR-013
│   │   │       ├── sceneGraphWiring.test.js # Test ĐỌC MÃ NGUỒN: canh đường dây không thể quan sát
│   │   │       │                   #   lúc chạy nếu không dựng cả WebGL (mảng vật liệu có lấy từ
│   │   │       │                   #   `merged.families` không · có còn là PBR không · kim loại có
│   │   │       │                   #   `envMap` không). Cùng khuôn `cityViewShellWiring.test.js`
│   │   │       ├── humanGeometry.js # Hồ sơ khuôn THUẦN (`humanShape.js`) → BufferGeometry KHÔNG
│   │   │       │                   #   chỉ mục, pháp tuyến PHẲNG theo mặt (2026-08-23, ADR-055).
│   │   │       │                   #   ⚠️ Phẳng là CÓ CHỦ Ý: normal mượt kiểu SphereGeometry sẽ
│   │   │       │                   #   cho ra một cư dân bóng loáng giữa một thành phố lập thể —
│   │   │       │                   #   một dị vật, không phải một cải tiến. Đúng lý do `parts.js`
│   │   │       │                   #   cũng phẳng (ADR-019 nói về mặt ĐẤT thì ngược lại: mượt)
│   │   │       ├── geometryFactory.js # Mô tả hình học THUẦN → MỘT BufferGeometry đã gộp, chia
│   │   │       ├── motion.js       # ROUND 48 (ADR-088) + 49 (ADR-089): the scenery moves — aMotion vertex sway/bob/flap GLSL, water waves, InstancedMesh particles (smoke · snow · sand · dust · birds · fire · rain · drizzle); one uTime clock
│   │   │       │                   #   NHÓM theo họ vật liệu (`addGroup`). Mọi công trình = 1 khối
│   │   │       │                   #   hình học nhưng 5–7 lệnh vẽ (một lệnh mỗi họ), KHÔNG phải 750
│   │   │       │                   #   ⚠️ Thứ tự nhóm PHẢI theo `MATERIAL_ORDER`, không theo thứ tự
│   │   │       │                   #   khối được dựng — thứ tự ấy đổi khi Đàm xây thêm một công trình
│   │   │       │                   #   Cũng là nơi NƯỚNG SẴN bóng tiếp xúc vào màu đỉnh (0đ lúc chạy)
│   │   │       │                   #   ⚠️ ROUND 54: gọi `engine/city3d/creaseNormals.js` trên ĐÚNG
│   │   │       │                   #   khoảng tam giác của mỗi khối vừa phát ra (không phải trên cả
│   │   │       │                   #   bộ đệm — xem chú thích của file ấy)
│   │   │       ├── themeBridge.js  # Đọc CSS var từ đúng div [data-theme] (KHÔNG documentElement)
│   │   │       └── capability.js   # Dò WebGL2 bằng cách TẠO THỬ context rồi huỷ ngay
│   │   ├── Coach*.jsx         # 3 lối vào AI Coach: CoachChat (hỏi-đáp), CoachOffline (phân tích
│   │   │                     #   tổng thể), CoachNudge (tự nhắc sau phiên) — logic AI thật nằm ở
│   │   │                     #   src/engine/coach/, các file này chỉ là UI + gọi engine.
│   │   ├── StatsDashboard.jsx # Màn Thống kê TRẢ LỜI (ADR-071, 294 dòng — từng là 3.792): ba thẻ
│   │   │                     #   «khá lên không · mạnh nhất khi nào · làm gì tiếp» (số từ
│   │   │                     #   engine/statsAnswers.js) + dải «Điều đáng chú ý» + sổ tra cứu GẤP.
│   │   │                     #   ⚠️ Nút «Bắt đầu N phút» đặt timerConfig + pendingCategory rồi
│   │   │                     #   onNavigate({tab:'focus'}) — App.jsx PHẢI truyền prop ấy
│   │   │                     #   (`statsNavClarity.test.js` đọc mã nguồn và sẽ ĐỎ nếu thiếu).
│   │   ├── StatsJournal.jsx   # Sổ tra cứu 1: nhật ký từng phiên (mục tiêu · ghi chú · sửa loại ·
│   │   │                     #   xoá · hoàn tác). Tách nguyên văn từ StatsDashboard 2026-09-06.
│   │   ├── StatsNotes.jsx     # Sổ tra cứu 2: ghi chú đã lưu. Cùng lý do tách.
│   │   ├── statsTheme.js      # Biến màu/chữ dùng chung ba file Thống kê (CSS var có mặc định).
│   │   │                     #   Hàm định dạng thuần của sổ tra cứu ở statsFormatters.js cạnh nó.
│   │   ├── PomodoroEngine.jsx # ~1,900 dòng (ADR-077; `belowTimer` slot ADR-078) — khung đồng hồ Pomodoro/Stopwatch (UI, logic timer
│   │   │                     #   thật nằm ở src/hooks/useTimer.js)
│   │   ├── BuildScreen.jsx    # Màn CÔNG TRÌNH một nút (ADR-069): Đang xây · Xây tiếp (≤3 lựa chọn,
│   │   │                     #   "Khởi công") · Đã xây · Trùng tu. Luật ở engine/buildChoices.js; gọi
│   │   │                     #   đúng MỘT action `startProject`. Thay BuildingWorkshop + BlueprintInventory.
│   │   │                     #   ⚠️ Không RP, không bảng giá — cổng cũ mọc lại là motSuThatMotCho.test đỏ.
│   │   ├── RankDisplay.jsx    # Thẻ BẬC kỷ này (kể hai điều kiện, KHÔNG nút — bậc tự thăng, ADR-069)
│   │   │                     #   + thẻ thử thách kỷ (nhiệm vụ mềm). Luật ở engine/rankLadder.js.
│   │   │                     #   ⚠️ ResourceDisplay.jsx + resourceDisplayFormat.js ĐÃ GỠ 2026-09-06:
│   │   │                     #   thẻ EP của nó trùng thanh chặng ở thanh tiêu đề, Kho thì hết cổng tiêu.
│   │   ├── sessionGoalState.js # BA trạng thái ô "Mục tiêu phiên" (empty/partial/ready) — thuần.
│   │   │                     #   Tách ra vì hai trạng thái là KHÔNG đủ: ô chưa gõ gì mà bị dán
│   │   │                     #   màu cảnh báo thì app thành ra mắng người dùng ngay lúc mở lên.
│   │   │                     #   Cả 2 khối giao diện mục tiêu đều đọc file này ⇒ không lệch nhau.
│   │   └── ...                # Các màn hình còn lại: Achievements, SkillTree, RelicInventory,
│   │                          #   Settings, DailyMissions... (StakePanel · EraCrisisModal ĐÃ GỠ 2026-09-06)
│   │                          #   ⚠️ Từ 2026-08-27 ba màn Kỹ năng/Kho báu/Thành tích KHÔNG còn là
│   │                          #   mục điều hướng riêng — chúng là ba TAB CON của "Hành trang"
│   │                          #   (`INVENTORY_TABS` trong App.jsx). Bản thân component không đổi.
│   ├── engine/                # Logic THUẦN (không JSX, không Zustand) — công thức game, dễ test
│   │   ├── coach/             # TOÀN BỘ "bộ não" AI Coach (model-agnostic, hiện chạy Gemini)
│   │   │   ├── prompt.js          # 2 prompt hệ thống (chat/phân tích) + dựng prompt + sanitize
│   │   │   ├── guard.js           # LƯỚI CHỐNG-BỊA tất định — "tài sản quý nhất", xem ARCHITECTURE.md
│   │   │   ├── guardedGenerate.js # pipeline gọi Gemini → sanitize → guard, dùng chung 3 Coach*.jsx
│   │   │   ├── cloudEngine.js     # gọi /api/coach (Gemini qua server), xử lý timeout/lỗi
│   │   │   ├── coachContext.js    # gói số liệu thật thành "bảng dữ liệu" cho prompt đọc
│   │   │   ├── coachIntel.js      # hồ sơ tập trung + dự đoán (Wilson lower bound, "giờ vàng"...)
│   │   │   ├── coachSuggest.js    # chọn câu hỏi gợi ý theo ngữ cảnh (thuần luật, không AI)
│   │   │   ├── coachAdviceMemory.js # nhớ lời khuyên đã đưa để đối chiếu theo thời gian
│   │   │   ├── coachEvalFixtures.js  # ~30 câu mẫu (sạch/bịa) cho eval.test.js
│   │   │   └── *.test.js          # test đi kèm từng file cùng tên
│   │   ├── gameMath.js        # Công thức tính điểm/XP/streak/thống kê — file LỚN, sửa cẩn thận
│   │   ├── statsAnswers.js    # BA CÂU TRẢ LỜI của màn Thống kê (ADR-071) — THUẦN, không Date.
│   │   │                     #   Chỉ GHÉP phép phân tích ĐÃ CÓ (coach/coachIntel.js · gameMath.js):
│   │   │                     #   so tuần CÙNG QUÃNG (thứ Hai→giờ này, 7 cặp cột) · giờ/độ dài/loại
│   │   │                     #   việc mạnh nhất (kèm cỡ mẫu) · một gợi ý phút+loại bấm được.
│   │   │                     #   ⚠️ Không chế công thức mới ở đây (một luật hai công thức). Bộ
│   │   │                     #   getter giờ VN: time.vietnamHistoryTimeOpts (dùng chung với Coach).
│   │   │                     #   ⚠️ statsPeriod.js · statsFocus.js ĐÃ XOÁ 2026-09-06 cùng 3 tab cũ.
│   │   ├── sessionRewards.js  # EVERYTHING a finished session changes, PURE (ADR-078): assembleSessionReward({state, …, now,
│   │   │                     #   today, weekKey, dailyGoal, random}) → {patch, sessionResult}; the store only applies `patch`
│   │   ├── feedNotifications.js · streak.js · overclock.js · trackingDefaults.js · eraScope.js
│   │   ├── buildingPerks.js · historyStats.js · longBreakCycle.js · savedNotes.js   # ten helper clusters moved verbatim
│   │   │                     #   out of gameStore.js (ADR-078); each header says what it owns. Pure, no store.
│   │   ├── sessionBrick.js    # "This session's brick" (ADR-077): pickSessionProject · autoQueueSessionProject · chooseSessionProject · describeSessionBrick · rollLuckyBrick (ADR-080)
│   │   ├── sessionBeats.js    # Session + break BEATS, PURE (ADR-080/081): planSessionBeats · planBreakBeats · resolveBeat · sessionPhaseGlyph · rollGoldenBeat
│   │   ├── dayArc.js          # The LONG rhythms, PURE (ADR-081): describeDayOpen/Close · describeWeekOpen/Close · pickArcMoment. No failure branch.
│   │   │                     #   ADR-082: the two CLOSE moments take a `journeyLine`; the opens never do.
│   │   ├── cityArrival.js     # ADR-086 — «a building finished since you last looked», PURE: `describeCityArrival` is a
│   │   │                     #   DIFFERENCE of counts (now vs the per-device stamp), priced by `cityEarnedSP`; silent on a
│   │   │                     #   first visit, never negative. `nextCitySeenTotal` never goes down. `ARRIVAL_VISIBLE_MS`.
│   │   ├── skillPointEconomy.js # ADR-084 — THE CITY FUNDS THE TREE, PURE. SP_PER_BUILDING = 1
│   │   │                     #   (derived: 75 buildings + ~50 weekly-chain + ~14 level = ~139 SP
│   │   │                     #   against a tree costing 138 — do NOT round it to 2). `settleCitySP`
│   │   │                     #   is a LEDGER (earned vs `player.spFromCity`), which is what makes
│   │   │                     #   the credit retroactive with no migration, impossible to
│   │   │                     #   double-pay, and self-healing after a rejected CAS write. Never
│   │   │                     #   subtracts. Settled in `normalizePersistedGameState` (the one door
│   │   │                     #   external data passes) AND in `sessionRewards.js`.
│   │                     #   ADR-085: `nextSkillPointETA` answers "when do I get to open another
│   │                     #   one?" with the NEARER of the two taps countable in sessions (the
│   │                     #   queue head, or the next level). The week is excluded on purpose —
│   │                     #   a chain closes on a calendar, so "~N phiên" would be invented.
│   ├── sessionCredits.js  # ADR-085 — THE LEDGER THAT NAMES WHO PAID, PURE. `makeCreditLedger`
│   │                     #   collects one line per bonus as `gameMath` adds it; `settleCredits`
│   │                     #   turns percentages into XP and RESCALES them at XP_FACTOR_HARD_CAP so
│   │                     #   the chips can never claim more than the headline; `topCredits` shows
│   │                     #   3 and counts the rest. ⚠️ A PASSENGER: it reads the formula's locals
│   │                     #   and never feeds one back, so a bug here can make the CARD wrong and
│   │                     #   never the PAYOUT.
│   ├── skillPreview.js    # ADR-085 — WHAT ONE SKILL IS WORTH, MEASURED NOT LOOKED UP, PURE.
│   │                     #   `previewSkillGain` runs the real `calculateRewards` twice (with and
│   │                     #   without the skill) at the player's median session length and returns
│   │                     #   the difference. Chance skills (VAN_MAY) are REFUSED, not averaged.
│   │                     #   Feeds both the unlock moment and the three-choice card.
│   │   ├── journey.js         # ADR-082 — THE DESTINATION, PURE. 15 eras x 5 blueprints = 75
│   │   │                     #   buildings, SUMMED from BLUEPRINT_CATALOG (never a literal, so a
│   │   │                     #   16th era moves the destination by itself). describeJourney →
│   │   │                     #   { built, total, remaining, line, short, sentence };
│   │   │                     #   describeRailProgress → sessions, else the destination. ⚠️ It must
│   │   │                     #   NEVER fall back to EP: describeStageCountdown has an EP-phrased
│   │   │                     #   branch for the no-sample case and this file drops it on purpose.
│   │   │                     #   ADR-084: `countBuiltBuildings` here is also what the SKILL-POINT
│   │   │                     #   LEDGER counts, so a second way of counting pays wrong money.
│   │   ├── missions.js        # Daily missions, PURE (ADR-077): roll · normalize · snapshot progress · tickDailyMissions (live = reload)
│   │   ├── weeklyChain.js     # Weekly step chain, PURE (`now` param): refreshWeeklyChain · autoClaimWeeklySteps · rebuild
│   │   ├── seededRng.js       # String-seeded PRNG shared by missions.js + weeklyChain.js
│   │   ├── statsInsights.js   # "Điều đáng chú ý" — dải insight dưới ba thẻ trả lời của màn Thống kê.
│   │   │                     #   ⚠️ CHỈ GỌI hàm tín hiệu đã có ở gameMath.js rồi diễn đạt lại;
│   │   │                     #   TUYỆT ĐỐI không chế công thức mới ở đây (chế thêm = "một luật
│   │   │                     #   hai công thức"). Hai luật nội dung có test canh: mọi % kèm CỠ
│   │   │                     #   MẪU · nói TƯƠNG QUAN, không dùng "vì/nên/do".
│   │   ├── constants.js       # Toàn bộ dữ liệu tĩnh của game (kỹ năng, công trình, thành tích...)
│   │   │                     #   ⚠️ ADR-069: ba bảng phần thưởng (RANK_SYSTEM · ERA_CRISES/RELIC_EVOLUTION ·
│   │   │                     #   SKILL_TREE) CHỈ được thưởng trên trục sống EP/XP/combo — `rewardAxes.test.js`
│   │   │                     #   từ chối bảng nào nhắc lại tài nguyên/RP/thảm hoạ (ba đồng tiền đã ngủ, #99).
│   │   ├── hashId.js          # FILE LÁ: băm tất định FNV-1a. KHÔNG import gì — đó là điểm chính.
│   │   │                     #   Tách khỏi cityLayout.js ở Phase 7C để cắt vòng import
│   │   │                     #   cityLayout ↔ city3d/dwellings. cityLayout TÁI XUẤT, không chép.
│   │   ├── cityGrid.js        # FILE LÁ: nay CHỈ còn ĐÚNG MỘT câu — `CITY_GRID_SIZE = 12`.
│   │   │                     #   ⚠️ Phase 20 GỠ `BUILDING_ZONES` · `ROAD_MAIN/CROSS_AXIS` ·
│   │   │                     #   `RING_LOW/HIGH` · `ROAD_LINES`: bốn hằng số ấy KHÔNG phụ thuộc kỷ
│   │   │                     #   nên cả 15 kỷ dùng chung một bộ xương (4 khu kỳ quan ở góc đo ra
│   │   │                     #   ĐÚNG 100% đối xứng bốn chiều). Bộ xương nay SINH THEO KỶ ở
│   │   │                     #   city3d/cityPlan.js. Con số 12 ở lại đây vì cả cityPlan lẫn
│   │   │                     #   cityLayout/dwellings đều cần, và file lá thì không tạo vòng import.
│   │   ├── roadPlan.js        # HỘP ĐỒ NGHỀ CUNG CONG (ADR-059, thu gọn ở Phase 21). Nay KHÔNG còn
│   │   │                     #   sinh bố cục — nó chỉ trả lời MỘT câu: *"nối A với B thì con đường
│   │   │                     #   ấy đi qua những ô nào, và nó cắt qua mỗi ranh giới ở chỗ nào?"*
│   │   │                     #   `arcTrace` · `gom` · `vaLienThong` · `tiaMangDuong` · `gates`.
│   │   │                     #   ⚠️ Phase 21 XOÁ `buildRoadPlan` + 5 bộ dựng khung + `wonderAnchor`:
│   │   │                     #   chúng kẻ đường từ 5 khu kỳ quan CỐ ĐỊNH, tức chính "vẻ quy hoạch"
│   │   │                     #   mà Đàm bác. Câu *"đất chia thế nào"* nay ở city3d/cityPlan.js.
│   │   ├── cityLayout.js      # THÀNH PHỐ PIXEL: suy ra bố cục từ danh sách công trình (băm tất
│   │   │                     #   ⚠️ `roadCellCandidates(era)` = tập ỨNG VIÊN đường CỦA MỘT KỶ (từ
│   │   │                     #   ADR-059 nó KHÔNG còn là hằng số cấp module), ĐỪNG nhầm với mạng
│   │   │                     #   đã hiện trong `layout.props` — cái sau còn đổi theo tiến độ.
│   │   │                     #   `roadCellCount(era)` là MẪU SỐ; `ROAD_CELL_COUNT` chỉ còn dùng
│   │   │                     #   để cấp phát bộ đệm. 3 bài test ở cityLayout.test.js khoá cả hai
│   │   │                     #   chiều
│   │   │                     #   định, KHÔNG lưu toạ độ). Bất biến: cùng đầu vào → cùng bố cục
│   │   │                     #   vĩnh viễn + xây thêm nhà không làm xê dịch nhà cũ.
│   │   ├── cityArchive.js     # THÀNH PHỐ PIXEL: "bảo tàng" các kỷ đã niêm phong (ghi lại công
│   │   │                     #   trình bị cắt khi lên kỷ, thay vì để mất hẳn)
│   │   ├── cityCompletion.js  # THÀNH PHỐ PIXEL: "trọn vẹn kỷ" — mỗi kỷ có đúng 5 bản vẽ; file này
│   │   │                     #   trả lời "đã xây mấy trên mấy, còn thiếu cái nào". Suy ra từ
│   │   │                     #   BLUEPRINT_CATALOG, KHÔNG lưu. ⚠️ mẫu số PHẢI tự đếm, cấm viết
│   │   │                     #   cứng số 5 (có test khoá).
│   │   ├── eraLegacy.js       # THÀNH PHỐ PIXEL: "di sản dang dở" — công trình đã khởi công trước
│   │   │                     #   khi lên kỷ thì xây tiếp được, nhưng xong thì chỉ vào cityArchive
│   │   │                     #   (KHÔNG vào buildings ⇒ không perk, 0 thay đổi cân bằng). Xem
│   │   │                     #   ADR-011. ⚠️ chấm theo kỷ SAU phiên, không phải kỷ trước.
│   │   ├── craftProgress.js   # MỘT công thức duy nhất cho "đã xong mấy / còn mấy phiên" của công
│   │   │                     #   trình đang chế tạo. ⚠️ Trước đây cityLayout.js và
│   │   │                     #   Xưởng (nay BuildScreen) mỗi nơi tự tính, lại tra hai bảng KHÁC nhau
│   │   │                     #   (BUILDING_EFFECTS vs BLUEPRINT_META) và không kẹp biên ⇒ Xưởng in
│   │   │                     #   ra "-4/2 phiên". Mọi nơi cần con số này PHẢI gọi
│   │   │                     #   describeCraftProgress, đừng tự chia lại.
│   │   ├── rewardTiers.js     # THANG ĐỘ HIẾM DUY NHẤT — đúng BỐN bậc, không thêm bậc thứ năm
│   │   │                     #   (thường/tốt/hiếm/huyền thoại → --muted/--good/--warn/--accent).
│   │   │                     #   Kèm ánh xạ từ cả bốn từ vựng cũ của app: độ hiếm bản vẽ · hạng
│   │   │                     #   thành tích · hệ số nhân phiên · bucket nhiệm vụ.
│   │   │                     #   ⚠️ Ở `engine/` chứ không ở `components/shared/` (nơi
│   │   │                     #   badgeStyles.js ở) vì rewardFeed.js cần nó, mà CHƯA TỪNG có file
│   │   │                     #   nào trong engine/ import từ components/ — đừng mở chiều đó ra
│   │   ├── rewardFeed.js      # Gom SÁU kênh thưởng nhẹ thành MỘT hàng đợi toast (THUẦN). Cắt còn
│   │   │                     #   3 thẻ + dòng gộp phần dư. Xếp theo NGUỒN chứ không theo bậc, để
│   │   │                     #   vị trí thẻ không nhảy giữa các phiên.
│   │   │                     #   ⚠️ Nó chỉ ĐỌC `ui.*` mà store đã ghi sẵn — không đổi một luật
│   │   │                     #   tính thưởng nào, và không đụng `completeFocusSession`
│   │   ├── city3d/            # Logic THUẦN của bộ vẽ 3D — cấm import three, cấm DOM
│   │   │   ├── networkStyle.js    # BẢNG BỘ XƯƠNG THÀNH PHỐ, 15 kỷ — khuôn ba lớp lần thứ TÁM,
│   │   │   │                      #   HỢP NHẤT hai nhánh ở Phase 21 (ADR-064). Tám trục:
│   │   │   │                      #   · `plan` grid/axial/organic/terrace/radial — tính cách bố cục
│   │   │   │                      #   · `bend` độ cong từng con đường · `tangle` độ rối (ADR-059)
│   │   │   │                      #   · `arms` số đường chính · `loops` số vòng khép kín
│   │   │   │                      #   · `diagonal` Broadway (CHỈ kỷ 11, có test đếm)
│   │   │   │                      #   · `parcels` số thửa · `sizeVary` độ chênh cỡ thửa
│   │   │   │                      #   · `minSide` khu phố sâu bao nhiêu (ADR-066)
│   │   │   │                      #   ⚠️ ĐÃ BỎ `coil`/`ragged` ở ADR-059 — cả hai chỉ đổi được MÉP
│   │   │   │                      #   một đoạn đường, và `ragged` chính là thứ Đàm gọi là "lồi lõm".
│   │   │   │                      #   `country` khoá cứng vào eraStyle.js BẰNG TEST. Validator TỪ
│   │   │   │                      #   CHỐI THẲNG dòng khai `parcels` vượt `parcelCapacity` — không
│   │   │   │                      #   tự làm tròn (bẫy `MIN_STONE`). Hình dựng ở city3d/cityPlan.js.
│   │   │   ├── parcelRoles.js    # FILE LÁ (0 lời `import`): chia vai một danh sách thửa thành
│   │   │   │                      #   `wonder` (5, luôn ăn trước) / `plaza` (1–2 thửa để trống làm
│   │   │   │                      #   sân-chợ-bãi chăn) / `dwelling` (phần còn lại). Phase 21 §5.
│   │   │   │                      #   ⚠️ CHỦ SỞ HỮU DUY NHẤT của phép chia ấy — `cityPlan.js` và
│   │   │   │                      #   `networkStyle.js` CÙNG gọi nó. Trước đó mỗi bên tự tính một
│   │   │   │                      #   nửa, và hai nửa trôi khỏi nhau: 6/15 kỷ có ĐÚNG 0 thửa nhà
│   │   │   │                      #   dân mà không cổng nào kêu. `MIN_DWELLING_PARCELS = 2` được
│   │   │   │                      #   validator TỪ CHỐI THẲNG, không tự chữa (bẫy `MIN_STONE`).
│   │   │   ├── parcelCapacity.js  # FILE LÁ: trần số thửa `(minSide+1)·k − 1 ≤ L` + `canSplitRegion`.
│   │   │   │                      #   ⚠️ CHỦ SỞ HỮU DUY NHẤT của câu "vùng này còn cắt được không" —
│   │   │   │                      #   đừng viết lại luật ấy bằng công thức thứ hai ở cityPlan.js.
│   │   │   ├── cityPlan.js        # HÌNH của bộ xương: chia đôi đệ quy LỆCH TÂM (BSP) → thửa đất.
│   │   │   │                      #   ⚠️ ĐẦU VÀO CHỈ CÓ `era` — không built/sessionCount/buildings.
│   │   │   │                      #   Đó là điều kiện sống còn của ADR-007, khoá bằng test gọi kèm
│   │   │   │                      #   DỮ LIỆU RÁC + quét 1…120 phiên × 15 kỷ.
│   │   │   │                      #   ⚠️ ĐƯỜNG LÀ RANH GIỚI THỬA: số ô đường là HỆ QUẢ của số thửa,
│   │   │   │                      #   KHÔNG có bảng "kỷ này bao nhiêu ô đường" (một hệ quả không
│   │   │   │                      #   trôi được khỏi thứ sinh ra nó; một bảng thứ hai thì có).
│   │   │   │                      #   Chọn BSP chứ không Voronoi vì Voronoi cho ranh giới XIÊN mà
│   │   │   │                      #   cả tầng dựng đường chỉ biết ô vuông — xem ADR-066.
│   │   │   ├── renderMode.js      # Luật chọn 3D/2D (FAIL-CLOSED: không chắc → 2D)
│   │   │   ├── renderLoop.js      # Nhịp khung hình: đứng yên = 0 nhịp rAF + trần FPS khi có hoạt hoạ
│   │   │   ├── orbit.js           # Toán camera xoay (tự viết, KHÔNG dùng OrbitControls). Từ VIỆC 2
│   │   │   │                      #   nhận thêm ĐIỂM NGẮM di động + `setLimits`/`getHome` để chế độ
│   │   │   │                      #   cận cảnh hạ sàn khoảng cách xuống mà không phá giới hạn toàn cảnh
│   │   │   ├── cityFocus.js      # CHẾ ĐỘ CẬN CẢNH (ADR-034): tính ra chỗ đứng an toàn khi chạm vào
│   │   │   │                      #   một khu phố. Khoá KHOẢNG CÁCH THẬT (7,5) để mức thu phóng tự
│   │   │   │                      #   khác nhau theo kỷ; canh CẢ ĐƯỜNG BAY chứ không chỉ điểm đến.
│   │   │   │                      #   ⚠️ KHÔNG phải hệ camera thứ hai — vẫn trả tham số cho `orbit.js`
│   │   │   ├── palette3d.js       # Token màu CSS → số cho WebGL, + vai màu cho ngôn ngữ hình khối
│   │   │   │                      #   ⚠️ NGOẠI LỆ DUY NHẤT của luật "cấm hex, chỉ CSS var":
│   │   │   │                      #   WebGL không đọc được biến CSS (xem ARCHITECTURE.md)
│   │   │   ├── parts.js           # TỪ VỰNG hình khối: prism (đa giác + thóp) và gable. CHỈ 2 hình
│   │   │   │                      #   nguyên thuỷ — hộp/chóp/trụ/nón/vòm đều là prism đổi tham số
│   │   │   ├── materials.js       # BỀ MẶT: bảng 15 HỌ vật liệu (nhám/kim loại) + tra vai→họ +
│   │   │   │                      #   đường cong bóng tiếp xúc. ⚠️ `MATERIAL_ORDER` là HỢP ĐỒNG
│   │   │   │                      #   giữa `geometryFactory` (đánh số nhóm) và `sceneGraph` (dựng
│   │   │   │                      #   mảng vật liệu) — hai bên tự sắp riêng thì mái mang độ bóng
│   │   │   │                      #   của mặt nước, mắt thấy ngay mà đọc code thì không
│   │   │   ├── occlusion.js       # CHE KHUẤT MÔI TRƯỜNG (AO) — NỬA CÒN LẠI của `contactShade` ở
│   │   │   │                      #   `materials.js`: cái kia chỉ hỏi "đỉnh này cao bao nhiêu", cái
│   │   │   │                      #   này hỏi "quanh đỉnh này có bao nhiêu vật chắn" (đủ BA chiều).
│   │   │   │                      #   Nướng vào MÀU ĐỈNH lúc gộp hình học ⇒ 0đ lúc chạy (ADR-063)
│   │   │   │                      #   ⚠️ Nó KHÔNG đổi một lệnh vẽ nào, KHÔNG đổi một tam giác nào —
│   │   │   │                      #   nên `renderer.info` MÙ HOÀN TOÀN với nó, và **chỉ ẢNH mới
│   │   │   │                      #   chứng minh được nó chạy**. Vì thế `city-preview.mjs --no-ao`
│   │   │   │                      #   là ĐỐI CHỨNG BẮT BUỘC, không phải một tuỳ chọn tiện tay; ảnh
│   │   │   │                      #   mang hậu tố `-noao` để hai vế không bao giờ ghi đè nhau
│   │   │   ├── eraStyle.js        # NGỮ PHÁP theo 15 kỷ: vật liệu, kiểu mái, cửa sổ, mô-típ
│   │   │   │                      #   ⚠️ `wallMaterial`/`roofMaterial` là BỀ MẶT (nhám/bóng), tách
│   │   │   │                      #   hẳn khỏi `wallColor`/`roofColor` (sắc). Cùng bài học "một
│   │   │   │                      #   trường gánh hai việc" của `storyHeight` ở Phase 5B
│   │   │   │                      #   ⚠️ KHÔNG chứa bảng tầng trệt nữa (dọn sang `groundFloorStyle
│   │   │   │                      #   .js` ngày 2026-08-18, ADR-029) — quy ước "bảng ↔ hình" áp cho
│   │   │   │                      #   MỌI bảng 15 kỷ, kể cả bảng ra đời sau
│   │   │   │                      #   ⚠️ `normalizeEraKey` XUẤT RA để mọi bảng 15 kỷ tra kỷ bằng
│   │   │   │                      #   CÙNG một phép chuẩn hoá — chép lại `Math.round` + mặc định là
│   │   │   │                      #   "một luật hai công thức", và hai công thức tương đương trên
│   │   │   │                      #   giấy gần như luôn lệch nhau ở BIÊN (Phase 3Y)
│   │   │   ├── blockStyle.js      # BẢNG HÌNH THÁI KHU PHỐ 15 KỶ (Phase 14 §1(3), ADR-052): trục
│   │   │   │                      #   `layout` · số cột × số hàng (chỉ kỷ lưới) · số suất `units`
│   │   │   │                      #   (chỉ kỷ hữu cơ) · kiểu dính (`party`/`loose`/`court`) · ngõ
│   │   │   │                      #   ⚠️ TRỤC `layout` LÀ MỘT MỐC LỊCH SỬ (Phase 21 §3, ADR-065):
│   │   │   │                      #   bàn cờ chỉ thành chuẩn mực từ THẾ KỶ 19, nên kỷ 1–9 khai
│   │   │   │                      #   `organic` (chia thửa đệ quy `xepHuuCo`, không hàng không cột)
│   │   │   │                      #   còn kỷ 10–15 khai `grid` (`xepLuoi`, `cols × rows` như cũ).
│   │   │   │                      #   Khoá bằng test HAI CHIỀU — kỷ 1–9 PHẢI trượt phép kiểm "là
│   │   │   │                      #   lưới đều", kỷ 11–15 PHẢI đạt; một chiều thôi thì cách rẻ
│   │   │   │                      #   nhất để hết đỏ là làm mọi kỷ hữu cơ, tức xoá mất nửa kia
│   │   │   │                      #   · hệ số `storey` · biên độ `vary` · `gableToStreet`. Mỗi dòng
│   │   │   │                      #   buộc vào `country` của eraStyle — CÓ TEST BẮT. Khuôn ba lớp
│   │   │   │                      #   lần thứ CHÍN, giống hệt streetStyle/flora/groundFloor
│   │   │   │                      #   ⚠️ `isValidBlockStyle` TỪ CHỐI THẲNG dòng sai, không tự chữa —
│   │   │   │                      #   tự chữa là cách một bảng 15 dòng lặng lẽ thoái hoá về 1 dòng
│   │   │   │                      #   ⚠️ `deriveBlockUnits` kẹp theo TRẦN THẮNG SÀN: ô chật thì BỚT
│   │   │   │                      #   cột/hàng, KHÔNG đẻ ra nhà tí hon (bệnh `eaves`/cây nấm đã cắn
│   │   │   │                      #   ba lần). Sàn là `MIN_UNIT_CELLS`, suy từ `CELL_PIXELS`/
│   │   │   │                      #   `EYE_PIXELS` của streetStyle + `ROOFTOP_MIN_SPAN` — KHÔNG có
│   │   │   │                      #   hằng số thứ ba chọn tay
│   │   │   ├── block.js           # HÌNH của khu phố: đo `specFootprint` của bản THAM CHIẾU (không
│   │   │   │                      #   bám ô — công trình vốn thò ra ngoài ô neo), chia thành 4–10
│   │   │   │                      #   đơn vị, rồi GỘP tất cả vào ĐÚNG MỘT mô tả ⇒ `cityParts.js` vẫn
│   │   │   │                      #   trả về đúng số ô nhà dân như cũ, không đổi giao diện
│   │   │   │                      #   ⚠️ Đo hình chiếu đáy HAI LƯỢT rồi GIẢI (Phase 21 §4): dựng
│   │   │   │                      #   thử `fx=1` → đo → dựng thử lần hai → đo → hai điểm ấy xác
│   │   │   │                      #   định một đường thẳng nên giải THẲNG ra hệ số cuối.
│   │   │   │                      #   ⚠️ TUYỆT ĐỐI KHÔNG lặp tới hội tụ: `footprint` là hàm BẬC
│   │   │   │                      #   THANG của `fx` (số cửa sổ/cột/bậc đều là số nguyên) nên phép
│   │   │   │                      #   lặp PHÂN KỲ — đo được lượt ba đi XA hơn lượt hai (0,186 →
│   │   │   │                      #   0,234 ô). Đây là sự thật về hàm, không phải việc còn dở
│   │   │   │                      #   ⚠️ Cùng §4: `BLOCK_MAX_CELLS = 1` + `EAVE_LAND_FACTOR = 1,05`
│   │   │   │                      #   đưa cặp khối nhà dân ĐÈ LÊN NHAU từ 290 xuống 15, chỗ sâu
│   │   │   │                      #   nhất −0,441 → −0,015 ô (≈1 điểm ảnh, dưới sàn mắt 4). Cái
│   │   │   │                      #   trần một-ô đang khoá số suất đất ở 4 — xem `TECH_DEBT #88`
│   │   │   ├── groundFloorStyle.js # BẢNG TẦNG TRỆT 15 KỶ (ADR-026/027, dọn ra riêng ADR-029): cửa
│   │   │   │                      #   ra vào (kiểu · bề rộng · chiều cao · khuôn · độ hõm · bậc) +
│   │   │   │                      #   MỘT đặc trưng mặt phố, tách riêng cho kỳ quan và nhà dân.
│   │   │   │                      #   Mỗi dòng buộc vào `country` của eraStyle — CÓ TEST BẮT, và
│   │   │   │                      #   test ấy hỏi TỪ KHOÁ trong `note` chứ không chỉ so tên nước
│   │   │   │                      #   ⚠️ Khoá bảng này PHẢI khớp khoá `ERA_STYLES` (có test): thiếu
│   │   │   │                      #   một dòng thì kỷ ấy MẤT CỬA trong im lặng — `emitGroundFloor`
│   │   │   │                      #   trả `false` đúng luật, và không gì đỏ lên
│   │   │   │                      #   Hình dựng ở `city3d/groundFloor.js`
│   │   │   ├── roofStyle.js       # BẢNG MÁI 15 KỶ (Phase 11, ADR-030): HAI TRỤC vuông góc —
│   │   │   │                      #   `stack` (thứ NHÔ LÊN phá mặt phẳng: ống khói · bồn nước ·
│   │   │   │                      #   buồng thang · cột ăng-ten · giàn phơi · chậu cây · cửa sổ
│   │   │   │                      #   mái · cửa sập · bó cọc) và `crown` (thứ VẼ ĐƯỜNG NÉT: đầu
│   │   │   │                      #   dầm · ngói ống · thanh nóc · đầu đao · lan can) + `crownWeight`
│   │   │   │                      #   (đường nét ấy đậm tới đâu) + `stackCount` (mấy cái).
│   │   │   │                      #   TÁCH ĐÔI kỳ quan ↔ nhà dân ở 4 trường, nhưng `stackCount`
│   │   │   │                      #   CỐ Ý dùng chung — nó là sự thật văn hoá của cả thành phố,
│   │   │   │                      #   không phải một mức chi tiết (ADR-030 Quyết định 3)
│   │   │   │                      #   Mỗi dòng buộc vào `country` của eraStyle — CÓ TEST BẮT
│   │   │   │                      #   ⚠️ Hai họ ràng buộc là ĐIỀU KIỆN CẤU TRÚC, không phải trí nhớ:
│   │   │   │                      #   `CROWN_NEEDS_ROOF`/`STACK_NEEDS_ROOF` hỏi thẳng `style.roof`
│   │   │   │                      #   (bồn nước cần mặt bằng, ngói ống cần mái dốc), `EARLIEST_ERA`
│   │   │   │                      #   là mốc lịch sử kiểm CẢ HAI CHIỀU
│   │   │   │                      #   ⚠️ `crownWeight` là trục MỎNG: chỉ tách 6/105 cặp, và với
│   │   │   │                      #   `barrel` thì bước lượng hoá còn rộng hơn cả dải hợp lệ ⇒ hai
│   │   │   │                      #   kỷ cùng ngói ống KHÔNG BAO GIỜ tách được bằng trọng số
│   │   │   │                      #   Hình dựng ở `city3d/rooftop.js`
│   │   │   ├── rooftop.js         # HÌNH của bảng mái: 5 kiểu đường nét + 10 kiểu nhô lên.
│   │   │   │                      #   ⚠️ TUYỆT ĐỐI không tự tính lại hình mái — nhận `RoofAnchors`
│   │   │   │                      #   do `emitRoof` TRẢ VỀ (`eaveY`/`apexY`/`deck`/`ridges`). Tự
│   │   │   │                      #   tính lại là "một luật hai công thức", đúng thứ đã làm
│   │   │   │                      #   `sweep-score.mjs` bịa ra một bộ số hoàn chỉnh ở Phase 4G
│   │   │   │                      #   ⚠️ `parts.js` CHỈ có `ry` (không `rx`/`rz`) ⇒ ngói ống dựng
│   │   │   │                      #   bằng ĐẦU NGÓI ở diềm + CUỘN NÓC, không xấp xỉ cuộn nằm nghiêng
│   │   │   │                      #   ⚠️ BA NÚT BỊT ĐỐI XỨNG đặt Ở `emitRooftop`, không đặt trong
│   │   │   │                      #   từng hàm dựng: `at(k, off)` (hạt giống theo |vị trí|) ·
│   │   │   │                      #   `lateral()` (lệch ngang = 0) · `spin()` (góc xoay = 0). Nhét
│   │   │   │                      #   `off` vào CHUỖI KHOÁ là vô hiệu hoá nút bịt — đã cắn một lần
│   │   │   │                      #   ở `emitPlanter`, xem chú thích tại chỗ
│   │   │   ├── dwellings.js       # NHÀ DÂN (ADR-015): 30 ô đất trống chia 3 khu theo khoảng cách
│   │   │   │                      #   tới tâm (ngoại vi/dân cư/trung tâm); mỗi 2 phiên mọc thêm 1
│   │   │   │                      #   căn, mọc từ trong ra. Nhà dân đi qua ĐÚNG buildingSpec.js —
│   │   │   │                      #   không có bộ sinh riêng — nên tự thừa hưởng mái/vật liệu kỷ.
│   │   │   ├── horizon.js         # CHÂN TRỜI 15 KỶ (Phase 9A, ADR-022): vùng đất NGOÀI thành phố
│   │   │   │                      #   — núi/đồi/thảo nguyên/đụn cát. Bảng 5 trường mỗi kỷ:
│   │   │   │                      #   `rise` (đỉnh cao nhất) · `grain` (cỡ khối núi) · `rough`
│   │   │   │                      #   (độ gồ ghề bề mặt) · `ridged` (sống núi sắc hay đồi tròn) ·
│   │   │   │                      #   `near` (núi áp sát hay lùi xa) + `note` bắt buộc nhắc tên
│   │   │   │                      #   nước mà `eraStyle.js` khai (CÓ TEST BẮT — chống trôi hai bảng)
│   │   │   │                      #   ⚠️ ĐỘC LẬP với `relief` của `terrain.js`: đất thành phố và núi
│   │   │   │                      #   VÂY QUANH là hai đại lượng khác nhau (Kyoto phẳng ↔ núi cao;
│   │   │   │                      #   Manhattan phẳng ↔ không núi) — xem ADR-022
│   │   │   │                      #   ⚠️ fBm NHIỀU TẦNG, không phải một tầng nhiễu: một tầng chỉ có
│   │   │   │                      #   một cỡ hình ⇒ ra "bong bóng tròn xoe", không ra dãy núi.
│   │   │   │                      #   Số tầng thật đọc ở `buildHorizon(...).octaves` (3–4), bị SÀN
│   │   │   │                      #   Nyquist cắt chứ không phải `MAX_OCTAVES` cắt
│   │   │   │                      #   ⚠️ Cùng bất biến "không phụ thuộc tiến độ" như `terrain.js`
│   │   │   ├── terrain.js         # ĐỊA HÌNH: 15 kỷ = 15 trường cao độ THỀM BẬC (ADR-014)
│   │   │   │                      #   ⚠️ 2026-08-20 (ADR-045): nhiễu BẺ CONG toạ độ LẤY MẪU
│   │   │   │                      #   (`WARP_CELLS`), KHÔNG cộng vào cao độ — cộng thì CẮT VỤN
│   │   │   │                      #   đường đồng mức (36,7 lần đổi chiều), bẻ cong thì chỉ UỐN
│   │   │   │                      #   LƯỢN (15,8). Bảng ERA_TERRAIN có thêm `drain` (HƯỚNG THẤP
│   │   │   │                      #   bắc/nam/đông/tây, qua HUONG_THAP) + `tilt` — buộc vào
│   │   │   │                      #   `country` của eraStyle.js, khuôn ba lớp lần thứ BẢY.
│   │   │   │                      #   Trong lưới THOẢI, ngoài lưới mới gồ ghề và gồ ghề CÓ HƯỚNG
│   │   │   │                      #   (`surfaceHeightAt` dùng hypot + OUTER_TILT)
│   │   │   │                      #   ⚠️ Cao độ là hàm của DUY NHẤT (era, gridSize) — cố tình KHÔNG
│   │   │   │                      #   nhận danh sách công trình, nếu không thì mỗi lần Đàm xây xong
│   │   │   │                      #   một căn nhà cả quả đồi sẽ nhích và nhà cũ lún mà không có gì
│   │   │   │                      #   báo (cùng bất biến "không xê dịch" với ADR-007)
│   │   │   │                      #   ⚠️ NGOẠI LỆ DUY NHẤT (2026-08-18, ADR-032): nó ĐỌC thêm
│   │   │   │                      #   `roadCellCandidates()` của cityLayout.js — danh sách ỨNG VIÊN
│   │   │   │                      #   (80 ô, hằng số suy từ CITY_GRID_SIZE), KHÔNG phải mạng đường
│   │   │   │                      #   ĐANG HIỆN (cái đó CÓ đổi theo kỷ + số phiên). Ứng viên là tập
│   │   │   │                      #   CHA của mọi mạng đã hiện ⇒ lời hứa CHẶT HƠN ADR-007, không
│   │   │   │                      #   lỏng hơn. 64 ô ĐẤT giữ nguyên bậc thềm; 80 ô ĐƯỜNG được san
│   │   │   │                      #   thành dốc thoải (trần 34,8% = Baldwin Street) nên KHÔNG còn
│   │   │   │                      #   là bội số của bậc thềm — đây là chỗ duy nhất phá tính lượng
│   │   │   │                      #   tử hoá, và phá có chủ đích
│   │   │   │                      #   ⚠️ THỀM chứ không phải DỐC: nền là 144 ô HỘP và công trình là
│   │   │   │                      #   khối ĐÁY PHẲNG — dốc liên tục sẽ hở khe / cắm chìm góc
│   │   │   │                      #   ⚠️ Mỗi kỷ phải có `note` giải thích bằng một nơi CÓ THẬT, y
│   │   │   │                      #   như `country`/`landmark`: số không có lời giải thích là số
│   │   │   │                      #   tuỳ hứng — thứ đã sinh ra "15 kỷ cao bằng nhau" ở Phase 5B
│   │   │   ├── archetypes.js      # Bóng dáng theo 4 LOẠI (hạ tầng/kinh tế/phòng thủ/kỳ quan)
│   │   │   │                      # ⚠️ NAY CÓ 8 NGUYÊN MẪU: 7 cái đầu đều là THÂN + MÁI, cái thứ 8
│   │   │   │                      #   `monolith` thì KHÔNG — công trình LÀ khối, dựng thẳng từ mặt
│   │   │   │                      #   đất: không thân tường, không `groundFloor`, không `eaves`,
│   │   │   │                      #   không `rooftop` (ADR-062). Dùng cho kim tự tháp kỷ 2 và
│   │   │   │                      #   ziggurat kỷ 3. Cần khối đặc nữa thì KHAI THÊM DÒNG vào bảng,
│   │   │   │                      #   đừng thêm nhánh `if` theo số kỷ
│   │   │   │                      #   + quy mô theo 3 ĐỘ HIẾM
│   │   │   ├── signature.js       # CHỮ KÝ KIẾN TRÚC: mỗi kỷ MỘT bộ phận lấy từ công trình CÓ THẬT
│   │   │   │                      #   của nước biểu tượng (cột chữ T Göbekli Tepe · cầu thang
│   │   │   │                      #   ziggurat · đấu củng · đầu đao đình Việt · tháp chuông Giotto
│   │   │   │                      #   · bồn nước mái NY · viên nang Nakagin · vòng xuyến Dubai…)
│   │   │   │                      #   ⚠️ TRỤC DUY NHẤT có đủ 15 giá trị cho 15 kỷ: `roof` chỉ có 9
│   │   │   │                      #   và `windows` có 7 nên hai trục ấy BUỘC phải dùng lại
│   │   │   │                      #   ⚠️ Dựng ở MỌI hạng kể cả `common` — khác `motifs` (chỉ
│   │   │   │                      #   rare/epic, tức 30/75 căn trước đây là hộp trơn)
│   │   │   ├── groundFloor.js     # BẢNG TẦNG TRỆT 15 KỶ (Phase 10, ADR-026): cửa ra vào · bậc
│   │   │   │                      #   thềm · MỘT đặc trưng tầng trệt theo kỷ (hiên cột · ô văng ·
│   │   │   │                      #   ban công · cửa chớp · biển hiệu · hàng vòm). Nguồn DUY NHẤT trả lời
│   │   │   │                      #   "đứng trước cửa một công trình ở kỷ này thì thấy gì".
│   │   │   │                      #   BẢNG nằm ở `eraStyle.js` (trường `groundFloor`), HÌNH nằm ở
│   │   │   │                      #   đây, `buildingSpec.js` chỉ ĐỌC — giống hệt streetStyle/flora
│   │   │   │                      #   ⚠️ KỲ QUAN ≠ NHÀ DÂN: `feature` cho công trình biểu tượng,
│   │   │   │                      #   `vernacularFeature` cho nhà dân — cùng bài học Phase 7C
│   │   │   │                      #   (25 nhà nhỏ đội mái vòm Duomo). Nhà dân còn bị LOD cắn:
│   │   │   │                      #   `VERNACULAR_DOOR_SHRINK` + tối đa 1 bậc + không hõm sâu
│   │   │   │                      #   ⚠️ MỌI kích thước là TỈ LỆ bề ngang khối, có TRẦN kẹp
│   │   │   │                      #   (`DOOR_MAX_WIDTH_RATIO`) — số tuyệt đối áp lên khối chênh
│   │   │   │                      #   nhau vài lần thì sớm muộn cũng sai (bài học `eaves` Phase 7C)
│   │   │   │                      #   ⚠️ Bước 2 (ADR-027) ĐÃ XOÁ `door: 'legacy'`: cả 15 kỷ khai
│   │   │   │                      #   đủ số đo, `isValidGroundFloor` TỪ CHỐI THẲNG dòng thiếu.
│   │   │   │                      #   5 kiểu cửa (`flap` tấm mềm · `panel` · `double` · `sliding`
│   │   │   │                      #   · `glazed` mặt kính) — thêm kiểu thứ 6 phải trả lời được
│   │   │   │                      #   "phục vụ ≥2 kỷ, và diễn đạt hình học mà 5 kiểu kia không có"
│   │   │   │                      #   ⚠️ BẢN SẮC ĐO BẰNG 8 TRỤC CẤU TRÚC (`groundFloor.test.js`,
│   │   │   │                      #   cùng khuôn streetStyle): 105/105 cặp ≥3/8 · trung vị 6/8 ·
│   │   │   │                      #   mọi trục còn sống. Kỷ nào trông giống kỷ khác thì sửa BẢNG,
│   │   │   │                      #   KHÔNG hạ sàn — kỷ 4 đã phải lùi cửa sâu hơn vì lý do đó
│   │   │   │                      #   ⚠️ LỊCH SỬ LÀ MỘT RÀNG BUỘC CÓ TEST: kỷ cổ không được có
│   │   │   │                      #   ban công/biển hiệu/hàng vòm, kỷ hiện đại không được giữ tấm
│   │   │   │                      #   da thời đồ đá — khoá CẢ HAI CHIỀU
│   │   │   ├── buildingSpec.js    # NƠI 3 TRỤC GẶP NHAU: (kỷ × loại × độ hiếm) → mô tả hình học
│   │   │   ├── cityParts.js       # DANH SÁCH MỌI KHỐI CỦA MỘT THÀNH PHỐ (2026-08-18), thuần:
│   │   │   │                      #   layout → [{kind, source, spec}] cho công trình · giàn giáo ·
│   │   │   │                      #   nhà dân · cảnh vật. Nguồn DUY NHẤT trả lời "thành phố kỷ N
│   │   │   │                      #   gồm những khối nào" — `sceneGraph.js` gọi để DỰNG, bài test
│   │   │   │                      #   gọi để ĐO, nên hai bên không thể trôi khỏi nhau
│   │   │   │                      #   ⚠️ RA ĐỜI VÌ CÂU HỎI ẤY TỪNG NẰM GIỮA THÂN `sceneGraph.js`:
│   │   │   │                      #   mọi thứ muốn hỏi đều phải CHÉP LẠI vòng lặp, và một bài test
│   │   │   │                      #   đã chép rồi chép sai (21 công trình giả định thay vì 5 bản vẽ
│   │   │   │                      #   + 6–30 nhà dân). Đàm: "hãy làm cho chỉ còn một bản"
│   │   │   │                      #   ⚠️ THỨ TỰ TRẢ VỀ LÀ HỢP ĐỒNG (công trình → giàn giáo → nhà dân
│   │   │   │                      #   → cảnh vật): `addPickTarget` gắn theo CHỈ SỐ của nhóm công
│   │   │   │                      #   trình, đảo thứ tự = chạm nhà này mà app kể tên nhà kia
│   │   │   │                      #   ⚠️ KHÔNG trả lời "khối ấy đứng ở đâu / cao độ bao nhiêu" —
│   │   │   │                      #   phần ấy cần `terrain` nên thuộc tầng dựng cảnh
│   │   │   ├── drawCallBudget.test.js  # ⚠️ NGOẠI LỆ CÓ CHỦ ĐÍCH của luật "test cùng tên file
│   │   │   │                      #   nguồn": đây là một CỔNG cắt ngang, không canh một file nào
│   │   │   │                      #   cả. Bảng 15 MỐC LỆNH VẼ riêng từng kỷ (ADR-028) + đối chứng.
│   │   │   │                      #   Chạy được trong `npm test` nhờ quan hệ ĐO ĐƯỢC
│   │   │   │                      #   `lệnh vẽ thành phố = (số họ vật liệu) + 4`, đúng 15/15 kỷ
│   │   │   ├── roadPath.js       # HÌNH của bảng trên: `boundaryBend` (độ lệch tim đường TẠI MỘT
│   │   │   │                     # RANH GIỚI — nay TRA THẲNG bảng `crossings` mà `arcTrace` ghi
│   │   │   │                     # ra, không sinh nhiễu; đối xứng theo cấu tạo) · `buildRoadPaths`
│   │   │   │                     # (nguồn DUY NHẤT cho cả terrainMesh lẫn residents) ·
│   │   │   │                     # `roadHalfWidth` (nay ĐỀU TUYỆT ĐỐI dọc một hạng đường).
│   │   │   ├── streetStyle.js     # BẢNG ĐƯỜNG PHỐ 15 KỶ (Phase 9D, ADR-025): bề rộng đại lộ · bề
│   │   │   │                      #   rộng ngõ · vật liệu lát · cỡ viên · độ mòn · bó vỉa · vỉa hè
│   │   │   │                      #   · vạch kẻ · kiểu mép. Nguồn DUY NHẤT trả lời "ở kỷ này con
│   │   │   │                      #   đường trông như thế nào". Mỗi dòng buộc vào `country` của
│   │   │   │                      #   eraStyle — CÓ TEST BẮT, chống trôi hai bảng
│   │   │   │                      #   ⚠️ RA ĐỜI VÌ BẢN SẮC ĐƯỜNG TỪNG NẰM GỌN TRONG MỘT MÃ MÀU: một
│   │   │   │                      #   trục thì không đủ chỗ cho 15 giá trị vừa cách nhau vừa nằm
│   │   │   │                      #   trong vùng mắt đọc được (TECH_DEBT #30 + #27)
│   │   │   │                      #   ⚠️ `carriagewayShape` — một ô đường là MỘT LÕI + tối đa BỐN
│   │   │   │                      #   CÁNH TAY loe, KHÔNG phải một hình chữ nhật (ADR-031). Bề rộng
│   │   │   │                      #   là đại lượng của MẶT CẮT NGANG; áp lên chiều DỌC thì đường vỡ
│   │   │   │                      #   thành mảng rời rạc, còn ép về chữ nhật thì ngã ba phình trọn
│   │   │   │                      #   ô ⇒ 45% số mép có bậc. Chỗ nối = min(nửa tôi, nửa hàng xóm)
│   │   │   │                      #   ⚠️ `avenue`/`lane` ≤ `MAX_AVENUE = 0,96` — rộng trọn ô thì cánh
│   │   │   │                      #   tay dài bằng 0 VÀ vỉa hè bị nuốt sạch. `isValidStreetStyle`
│   │   │   │                      #   TỪ CHỐI THẲNG, không tự kẹp (bẫy `MIN_STONE`)
│   │   │   │                      #   ⚠️ `stone` không được nhỏ hơn `MIN_STONE = 1/7` (viên 8 điểm
│   │   │   │                      #   ảnh, ĐO ĐƯỢC) — nhỏ hơn thì cái kẹp nuốt mất phần chênh trong
│   │   │   │                      #   im lặng, đúng bẫy Phase 7B. `isValidStreetStyle` chặn thẳng
│   │   │   │                      #   ⚠️ Bó vỉa = La Mã (kỷ 1–6 không có) · vạch kẻ = thế kỷ 20 (kỷ
│   │   │   │                      #   1–10 không có). Test khoá CẢ HAI CHIỀU — không có nó thì cách
│   │   │   │                      #   dễ nhất để "15 kỷ khác nhau" là nói dối lịch sử
│   │   │   ├── floraStyle.js      # BẢNG THẢM THỰC VẬT 15 KỶ (Phase 8D): loài + trọng số · cỡ ·
│   │   │   │                      #   mật độ · tầng cây bụi · màu lá. Nguồn DUY NHẤT trả lời "kỷ
│   │   │   │                      #   này mọc cây gì". Mỗi dòng buộc vào `country` của eraStyle —
│   │   │   │                      #   có test bắt, để hai bảng không trôi khỏi nhau
│   │   │   │                      #   ⚠️ `bush` KHÔNG BAO GIỜ nằm trong bảng loài: nó là TẦNG CÂY
│   │   │   │                      #   BỤI (trường `undergrowth` riêng), không phải một loài để bốc
│   │   │   ├── flora.js           # 7 LOÀI CÂY (Phase 8D): tán rộng · thông · cọ · trắc bách diệp
│   │   │   ├── landGrowth.js      # ROUND 48 (ADR-088): land grows with sessions — milestones 0·25·50·90·140, outskirt reach 8→11, hamlet bonus, camera pull-back; only add, never move
│   │   │   ├── motion.js          # ROUND 48 (ADR-088): what moves per era (wind · smoke · particles), phaseAt(x,z), motionTime — pure, no three
│   │   │   ├── weather.js         # ROUND 49 (ADR-089): weatherAt(era, hour, season) per day phase — rain · drizzle · fog · snow · sand; wet ≥ rain by construction; wetSurface; museumWeather
│   │   │   ├── sky.js             # ROUND 51 (ADR-091): what hangs above — cloud kind/cover per era·season·weather, drift, dawn/dusk underlighting, stars behind the era's light pollution, Milky Way, a real 29,53-day moon (PURE)
│   │   │   ├── streetFurniture.js # ROUND 51 (ADR-091): the kit each century furnishes a street with, placed on the KERB LINE of a road cell; lives in layout.street, never layout.props
│   │   │   ├── streetFurnitureSpec.js # ROUND 51: the 19 shapes — post · marker · weeds · bollard · torchpost · lamppost · milestone · gutter · trough · step · bin · gaslamp · signpost · manhole · hydrant · rail · streetlight · streetbench · utilitypole
│   │   │   ├── wonderEntrance.js  # ROUND 51 (ADR-091): the landmark opens — portal cut INTO the front, colonnade in equal pairs, lintel, pediment, threshold; and the ziggurat's processional stair
│   │   │   ├── season.js          # ROUND 50 (ADR-090): the second axis — 15 eras × 4 seasons; leaves · blossom · snow · wind · fog · what falls; museumSeason freezes a sealed era
│   │   │   ├── walk.js            # ROUND 50 (ADR-090): the walker — eye height, road-network positions, orbit states; walk mode is a MODE of orbit.js, not a second camera
│   │   │   ├── interiors.js       # ROUND 50 (ADR-090): what an open door reveals — forge (a real fire source) · shelves · table · loom · books · altar · bar · bed · grain · desk
│   │   │   ├── facadeDetail.js    # ROUND 50 (ADR-090): 18 kinds of facade ornament, a vocabulary per era, all flush with the wall
│   │   │   ├── waterProps.js      # ROUND 49 (ADR-089): boats on the water — cells with insetAt above a per-water threshold, 1,7 apart, yaw along the open axis; item kind `water` (landscape)
│   │   │   ├── lifeProps.js       # ROUND 49 (ADR-089): ERA_LIFE — stalls, laundry, tents, campfires, braziers, forges, wells, carts, animals… on free cells by roads/homes; only-add
│   │   │   │                      #   · đa · cây phố · bụi. Luật chống-primitive: tán là NHIỀU
│   │   │   │                      #   THUỲ chồng lấn lệch tâm, KHÔNG phải một khối lồi (xem ADR-020)
│   │   │   │                      #   ⚠️ `sides`/`taper` phải theo HẠT, không viết cứng — lỗi này
│   │   │   │                      #   đã cắn 4 lần trong chính file này (cypress/streetTree/banyan/
│   │   │   │                      #   bush), mỗi lần đều ra "40 hạt chỉ 2–4 dáng"
│   │   │   ├── outskirts.js       # VÙNG QUÊ NGOÀI LƯỚI (ADR-038): cây/bụi/đá rải RA NGOÀI lưới
│   │   │   │                      #   12×12, mật độ tắt dần ra xa + trường nhiễu tạo lùm. Đây là
│   │   │   │                      #   thứ xoá "cái khay" — cái khay chưa bao giờ là một cái MÉP,
│   │   │   │                      #   nó là hình chữ nhật phố dừng đột ngột giữa mặt phẳng trống
│   │   │   │                      #   ⚠️ TẦNG ĐỊA LÝ, KHÔNG PHẢI TẦNG TIẾN ĐỘ: không nhận `built`/
│   │   │   │                      #   `levels`/`sessionCount`. Cây ngoại ô KHÔNG mọc thêm khi Đàm
│   │   │   │                      #   xây nhà — có test gọi kèm DỮ LIỆU RÁC khoá điều đó
│   │   │   │                      #   ⚠️ KHÔNG có bảng 15 kỷ riêng — ĐỌC `floraStyle.js`, có test
│   │   │   │                      #   khoá tương quan hạng. Bảng 15 kỷ thuộc về `settingStyle.js`
│   │   │   │                      #   (VIỆC 2: biển/sông/không nước), là câu hỏi KHÁC
│   │   │   ├── hinterlandStyle.js # BẢNG VÙNG PHỤ CẬN 15 KỶ (Phase 13 VIỆC B, ADR-049): quanh
│   │   │   │                      #   đô thị ấy, ở nước ấy, kỷ ấy, CON NGƯỜI đã làm gì với đất?
│   │   │   │                      #   9 trục: `fields` (hình thái ruộng) · `fieldDensity` ·
│   │   │   │                      #   `waterworks` · `wall` + `gate` · `outboundRoad` (đường rời
│   │   │   │                      #   khung) · `hamletCount` × `hamletSize` (xóm vệ tinh) ·
│   │   │   │                      #   `dock` · `infra` (hạ tầng riêng kỷ). Khuôn ba lớp lần thứ
│   │   │   │                      #   TÁM. Buộc vào `country` của eraStyle — có test khoá
│   │   │   │                      #   ⚠️ `isValidHinterland` TỪ CHỐI THẲNG, KHÔNG tự chữa (bẫy
│   │   │   │                      #   `MIN_STONE` Phase 9D). Kèm phép ĐẾM ở đầu bên kia: kỷ nào
│   │   │   │                      #   khai hợp lệ mà KHÔNG dựng ra khối nào thì test đỏ
│   │   │   │                      #   ⚠️ KHOÁ HAI CHIỀU BẰNG TEST: kỷ cổ KHÔNG được có ruộng ô
│   │   │   │                      #   vuông / đường sắt / ống khói; kỷ hiện đại KHÔNG được thiếu
│   │   │   │                      #   hạ tầng của mình. Thiếu một chiều thì cách rẻ nhất để nâng
│   │   │   │                      #   điểm quy mô là rắc ruộng khắp 15 kỷ = mua điểm bằng cách
│   │   │   │                      #   nói dối lịch sử
│   │   │   │                      #   ⚠️ `dock` CHỈ được khai ở kỷ mà `settingStyle` có nước —
│   │   │   │                      #   test khoá liên bảng, giống ràng buộc `drain` ↔ `side`
│   │   │   ├── hinterland.js      # HÌNH HỌC vùng phụ cận: `planHinterland` (đặt vật) +
│   │   │   │                      #   `buildHinterlandSpec` (dựng khối). 12 loại: parcel ·
│   │   │   │                      #   hamlet · roadway · waterwork · rampart · gatehouse · dock
│   │   │   │                      #   + 5 hạ tầng riêng kỷ. `HINTERLAND_REACH = 8` (BẰNG
│   │   │   │                      #   `OUTSKIRT_REACH`, không phải một con số mới) ·
│   │   │   │                      #   `HINTERLAND_CLEAR = 1.4` chừa một vành trống sát mép lưới
│   │   │   │                      #   ⚠️ `kind` lạ → MẢNG RỖNG, KHÔNG rơi về hình mặc định —
│   │   │   │                      #   khác `buildPropSpec` (rơi về `tree`), và khác có lý do:
│   │   │   │                      #   một `kind` lạ ở đây nghĩa là bảng khai thứ chưa ai dựng
│   │   │   │                      #   ⚠️ TẦNG ĐỊA LÝ như `outskirts`: không nhận `built`/
│   │   │   │                      #   `levels`/`sessionCount`, có test gọi kèm DỮ LIỆU RÁC
│   │   │   ├── settingStyle.js    # BẢNG ĐỊA THẾ 15 KỶ (VIỆC 2 Bước A, ADR-039): thành phố NẰM Ở
│   │   │   │                      #   ĐÂU và VÌ SAO. `water` (none/river/meander/canal/estuary/
│   │   │   │                      #   sea — `meander` = khúc uốn ÔM BA MẶT, kỷ 5 Burg Eltz) ·
│   │   │   │                      #   `side` (hướng mặt nước) · `ground` (ngồi thế nào so với
│   │   │   │                      #   nước: ridge/flat/bank/bluff/reclaimed) · `reach` · `width`.
│   │   │   │                      #   Buộc vào `country` của eraStyle — có test hỏi TỪ KHOÁ trong
│   │   │   │                      #   `note`, khuôn thứ BẢY sau streetStyle/flora/groundFloor/
│   │   │   │                      #   roof/groundCover
│   │   │   │                      #   ⚠️ QUAN HỆ MỘT CHIỀU `settingStyle` → `outskirts`: vùng quê
│   │   │   │                      #   ĐỌC `hasWater(era)` để không trồng cây dưới nước; TUYỆT ĐỐI
│   │   │   │                      #   không để outskirts khai hướng rồi bảng này đọc ngược lại
│   │   │   │                      #   ⚠️ `water: 'none'` là câu trả lời ĐÚNG (ĐÚNG kỷ 1), khai
│   │   │   │                      #   tường minh + có test ĐẾM. `MAX_SEA_ERAS = 7` là trần "dưới
│   │   │   │                      #   một nửa"; `MAX_SIDE_SPREAD = 2` là một QUAN HỆ (hiệu giữa
│   │   │   │                      #   hướng đông nhất và thưa nhất) — KHÔNG phải mức tuyệt đối,
│   │   │   │                      #   xem bẫy Phase 7D. Mỗi trần có ĐỐI CHỨNG bơm bảng hỏng
│   │   │   │                      #   ⚠️ Nước phải NẰM GỌN trong địa hình: bài test import thẳng
│   │   │   │                      #   `OUTSKIRT_REACH` và đòi `reach + width ≤` nó — khoá QUAN HỆ,
│   │   │   │                      #   không khoá con số 8
│   │   │   │                      #   ⚠️ `worldYaw(era)` (2026-08-20, ADR-041) — CHỦ SỞ HỮU của
│   │   │   │                      #   QUAN HỆ giữa `side` (sự thật lịch sử) và `DEFAULT_YAW` (hằng
│   │   │   │                      #   số mỹ thuật). SUY RA bằng MỘT công thức, không khai tay 15
│   │   │   │                      #   số; luôn là bội của 90° (xoay lệch góc thì nửa mặt phẳng
│   │   │   │                      #   nước cắt vào GÓC lưới vuông tới 2,49 ô). Xoay ĐỊA THẾ, KHÔNG
│   │   │   │                      #   xoay camera và KHÔNG xoay lưới 12×12 — xoay lưới là gãy
│   │   │   │                      #   ADR-007. Test: `settingWorldYaw.test.js`
│   │   │   ├── setting.js        # HÌNH CỦA ĐỊA THẾ (VIỆC 2 Bước B, ADR-040): dấu chân mặt nước.
│   │   │   │                      #   `insetAt` (lùi vào nước bao xa) · `blendAt` (hệ số kéo đất
│   │   │   │                      #   xuống) · `depthAt` · `bounds` (hộp bao tấm nước). THUẦN.
│   │   │   │                      #   ⚠️ BỜ NƯỚC KHÔNG ĐƯỢC VẼ — nó LÀ chỗ mặt đất cắt mực nước,
│   │   │   │                      #   nên tự lượn theo mọi gợn địa hình và tấm nước chỉ cần một
│   │   │   │                      #   hình chữ nhật phẳng (đúng +1 lệnh vẽ, ràng buộc của Đàm)
│   │   │   │                      #   ⚠️ Mọi hằng số ở đây là ĐỘ LỆCH, không phải cao độ tuyệt
│   │   │   │                      #   đối: `terrain.js` (nơi giữ `APRON_DROP`) là chỗ DUY NHẤT
│   │   │   │                      #   tính ra `WATER_SURFACE_Y`. Không có vòng import
│   │   │   │                      #   ⚠️ `hazXuongDay` là phép khoét DÙNG CHUNG cho cả `terrain`
│   │   │   │                      #   lẫn `horizon` — hai tấm gặp nhau khít ở `innerEdge`, chép
│   │   │   │                      #   công thức sang hai bên là mở lại khe hở Phase 9A đã vá
│   │   │   │                      #   ⚠️ Mép bờ CHỈ được lượn RA XA thành phố (nhiễu 0..1, luôn
│   │   │   │                      #   CỘNG) — đó là thứ giữ ADR-007 theo CẤU TRÚC
│   │   │   │                      #   ⚠️ `insetAt` là VỎ BỌC: nó xoay NGƯỢC toạ độ hỏi vào theo
│   │   │   │                      #   `worldYaw` rồi mới gọi `insetGoc`. Nhờ vậy mọi thứ đọc dấu
│   │   │   │                      #   chân (địa hình, vùng quê, rặng núi) xoay theo CÙNG một góc
│   │   │   │                      #   mà không nơi nào phải biết tới phép xoay
│   │   │   │                      #   ⚠️ `hasWater` (BẢNG khai) ≠ `waterIsBuilt` (HÌNH đã dựng) —
│   │   │   │                      #   GIỮ HAI TÊN kể cả khi hai tập đã trùng nhau (Bước C,
│   │   │   │                      #   2026-08-20): `ERAS_WITH_WATER_GEOMETRY` nay là 14 kỷ, chỉ
│   │   │   │                      #   kỷ 1 khô. Gộp hai tên là bẫy "một trường gánh hai việc" lần
│   │   │   │                      #   thứ sáu; `waterIsBuilt` là chỗ DUY NHẤT một phase sau có
│   │   │   │                      #   thể tạm rút một kỷ ra khỏi hình mà không nói dối bảng địa lý
│   │   │   ├── settingReaders.test.js
│   │   │   │                      # ⚠️ BẢNG `NGUOI_DOC_DAU_CHAN` (Bước C, §2-Q3 Đàm ra): liệt kê
│   │   │   │                      #   ĐÍCH DANH bốn file được phép chạm `insetAt`/`blendAt`/
│   │   │   │                      #   `depthAt`, mỗi dòng kèm lý do. Cùng khuôn `GROUND_ANCHORS`.
│   │   │   │                      #   Ba bài: bảng không nói dối · không có cửa sau (file thứ năm
│   │   │   │                      #   chạm vào ⇒ đỏ) · một cửa duy nhất (dựng lại phép xoay bằng
│   │   │   │                      #   tay ở nơi khác ⇒ đỏ). Bảng ấy TỰ NÓ là tài liệu
│   │   │   ├── noise.js           # `valueNoise` — nhiễu lưới tất định DÙNG CHUNG (VIỆC 2 Bước B).
│   │   │   │                      #   ⚠️ TÁCH RA KHỎI `terrain.js` vì nó CHƯA BAO GIỜ là một hàm
│   │   │   │                      #   của địa hình; chỗ ở nhờ ấy thành một vòng import thật khi
│   │   │   │                      #   `setting.js` cần nhiễu mà `terrain.js` lại cần `setting`.
│   │   │   │                      #   KHÔNG re-export lại từ `terrain.js` — hai đường nhập cho
│   │   │   │                      #   một hàm là hai chỗ để phiên sau tin.
│   │   │   │                      #   ⚠️ NHỚ LẠI giá trị từng nút lưới (ADR-048) — vá hồi quy
│   │   │   │                      #   1,7 lần do ADR-046. KHÔNG đổi một con số nào (đã chứng
│   │   │   │                      #   minh trùng từng byte 15/15 kỷ). Hai cái gác trả lời HAI
│   │   │   │                      #   câu: `BIEN_NHO` = gói (ix,iy) vào một khoá không đụng
│   │   │   │                      #   nhau (ra ngoài chỉ CHẬM, không SAI); `TRAN_NUT` = trần
│   │   │   │                      #   bộ nhớ (chạm thì thôi ghi + kêu một lần)
│   │   │   ├── noise.test.js      # 8 bài, cả 8 đã thử-cho-đỏ. Người làm chứng là CÔNG THỨC THÔ
│   │   │   │                      #   dựng lại trong bài test — chạy CẢ HAI đường rồi so, không
│   │   │   │                      #   so mỗi bên với một bảng số viết cứng
│   │   │   ├── groundCoverStyle.js# BẢNG DÙNG ĐẤT 15 KỶ (§2-C, ADR-037): bộ kiểu + trọng số ·
│   │   │   │                      #   `share` (phần đất trống được dùng) · `scale` · `enclose`.
│   │   │   │                      #   Trả lời "ở nước ấy mảnh đất cạnh nhà dùng làm gì" — buộc vào
│   │   │   │                      #   `country` của eraStyle, có test bắt (khuôn thứ SÁU sau
│   │   │   │                      #   streetStyle/flora/groundFloor/roof)
│   │   │   │                      #   ⚠️ CẤM vai `water`: chỉ 7/15 kỷ có họ ấy ⇒ dùng là đẻ lệnh vẽ
│   │   │   │                      #   ⚠️ `share` là một PHẦN, không phải một LƯỢNG (bài học Phase 8D)
│   │   │   ├── groundCover.js     # 7 KIỂU MẢNG PHỦ (§2-C): sân · vườn rào · sân phơi · bãi quây ·
│   │   │   │                      #   đống rơm · giếng · quảng trường. RỘNG và THẤP — ngược hẳn cây
│   │   │   │                      #   ⚠️ `canhVien` thụt vào `w/2 − dày/2`: mép NGOÀI hàng rào mới
│   │   │   │                      #   là thứ phải trùng mép mảng. Đặt tâm ở ±w/2 thì rào cưỡi lên
│   │   │   │                      #   ranh giới ô — đã đo 0,506 và test bắt
│   │   │   ├── propSpec.js        # BỘ GHÉP cảnh vật: cây · bụi · đá · đèn · mặt nước · ruộng
│   │   │   │                      #   Từ Phase 8D chỉ còn GHÉP — hình cây nằm ở `flora.js`
│   │   │   │                      #   ⚠️ Mặt nước dùng vai màu RIÊNG (`water`), KHÔNG dùng chung
│   │   │   │                      #   `glass` với cửa sổ — vai `glass` ban đêm TỰ PHÁT SÁNG, ao
│   │   │   │                      #   mà mượn vai đó sẽ thành hộp đèn (xem parts.js)
│   │   │   │                      #   ⚠️ Thêm loại cảnh vật mới thì PHẢI thêm hình cho nó ở
│   │   │   │                      #   `render2d/CityTile.jsx` — chỗ đó trả `null` trong im lặng
│   │   │   │                      #   cho loại lạ, nên bản 2D sẽ lặng lẽ thưa đi
│   │   │   ├── daylight.js        # 6 CHẶNG TRONG NGÀY: hướng/độ ấm/cường độ nắng, đèn nền, sắc
│   │   │   │                      #   trời, đèn cửa sổ, đèn hắt ra sân. THUẦN — nhận GIỜ làm tham
│   │   │   │                      #   số, không đụng `Date` (tầng ngoài lo lấy giờ Việt Nam)
│   │   │   ├── windowOpening.js   # ROUND 53 (ADR-093): MỘT Ô CỬA SỔ LÀ MỘT CÁI HỐC — hai MÁ CỬA đứng
│   │   │                      #   (vế bị bỏ quên suốt 5 vòng), lanh tô, bệ có giọt nước, nan chia
│   │   │                      #   ô, và tuỳ kỷ: song sắt · cánh chớp · mái hắt. Kỷ 14/15 đi
│   │   │                      #   `emitGlassBand` (nan đứng) vì mặt kính treo khung thép không có hốc
│   │   │                      #   ⚠️ `TOTAL_RELIEF_CAP` = `SILL_RELIEF` cũ, ĐÚNG BẰNG — hình bao không
│   │   │                      #   được nhúc nhích, `block.js` bóp đơn vị theo đúng nó
│   │   ├── windowOpening.test.js # Hai má đứng ở HAI BÊN · kính nằm sâu trong khung · thứ tự thị giác
│   │   │                      #   (cửa ra vào > khung cửa sổ) · KHÔNG khối nào chìa ra ngoài mép nhà
│   │   ├── humanStyle.js      # BẢNG CON NGƯỜI 15 KỶ (2026-08-22, ADR-053): tỉ lệ cơ thể ·
│   │   │   │                      #   dáng đứng · trang phục · đội đầu · đồ mang theo · sải chân ·
│   │   │   │                      #   tốc độ · biên độ vung tay · màu vải · VẬT LIỆU ĐỘI ĐẦU.
│   │   │   │                      #   `country` KHOÁ vào eraStyle.js (test bắt). ĐỦ 15/15 kỷ từ
│   │   │   │                      #   2026-08-23 — test in ra "đã thiết kế thật: N/15 kỷ"
│   │   │   │                      #   ⚠️ headMaterial natural/dyed (ADR-054): nón lá và cái quần
│   │   │   │                      #   KHÔNG cùng một lò nhuộm. TRƠ ở 5 kỷ, danh sách có test khoá
│   │   │   │                      #   ⚠️ Trục thứ 12 `gait` (2026-08-24, ADR-056/057) — mỗi kỷ
│   │   │   │                      #   một KIỂU ĐI có thật, buộc vào country; 14 kiểu, không kỷ
│   │   │   │                      #   liền nhau nào trùng kiểu, và cả 14 phải có người dùng (test)
│   │   │                      #   ⚠️ ROUND 52 (ADR-092) thêm ba trục: `sleeve` · `leg` (bảng
│   │   │                      #   `WARDROBE`, 15 kỷ) và `hair` (bảng `HAIRDO`). `bun` rời
│   │   │                      #   `HEADGEAR_KINDS` — một cái búi tóc không phải một cái mũ
│   │   ├── humanWardrobe.test.js # ROUND 52: vải phải DÀY LÊN chứ không chỉ đổi màu · ủng lật
│   │   │                      #   ngược quan hệ giải phẫu · không kỷ nào đầu trơn · tủ đồ tốn
│   │   │                      #   0 khối và 0 khuôn (bản đầu tốn 8 khối/người và bị trần chặn)
│   │   │   ├── humanGait.js       # BẢNG 14 KIỂU ĐI (2026-08-24, ADR-057): stride · glide · march ·
│   │   │   │                      #   mince · trudge · bounce · roll · bustle · saunter · prowl ·
│   │   │   │                      #   shuffle · swagger · plod · scurry. Mỗi kiểu 6 trường:
│   │   │   │                      #   lift (nâng bàn chân) · flex (gối chùng lúc trụ) ·
│   │   │   │                      #   sway (đai hông lắc ngang) · twist (vai xoay ngược hông) ·
│   │   │   │                      #   headTrack (đầu giữ thăng bằng) · splay (bàn chân dạng/chụm)
│   │   │   │                      #   ⚠️ Trường `knee` và định lý sin²/`knee ≥ 0,5` của ADR-056
│   │   │   │                      #   ĐÃ BỎ — tiền đề "mesh cứng không gập được" bị gỡ khi chân
│   │   │   │                      #   có đầu gối thật (bẫy Phase 8C). Xem ADR-057
│   │   │   │                      #   ⚠️ gaitOf() nhận CẢ một hồ sơ đầy đủ, không chỉ một tên —
│   │   │   │                      #   đó là lối bơm mà bài "dây nối" cần. Đổi lại, test ĐÒI bảng
│   │   │   │                      #   kỷ khai `gait` là một CHUỖI ở cả 15 kỷ
│   │   │   ├── creaseNormals.js   # ROUND 54 (ADR-094) — LÀM MỀM PHÁP TUYẾN THEO GÓC GÃY (40°).
│   │   │   │                      #   Hàn đỉnh theo vị trí, rồi mỗi đỉnh chỉ gộp những mặt kề lệch
│   │   │   │                      #   DƯỚI 40°. Không thêm một tam giác nào; đổi mọi vật cong của
│   │   │   │                      #   cả 15 kỷ. THUẦN (chỉ hai mảng số) — và đó là lý do nó nằm ở
│   │   │   │                      #   `engine/` chứ không ở `render3d/`: cư dân KHÔNG đi qua
│   │   │   │                      #   `geometryFactory` mà đi `humanShape` → `humanGeometry` →
│   │   │   │                      #   `InstancedMesh`. Hai đường ống, MỘT luật góc gãy.
│   │   │   │                      #   ⚠️ Gọi trên TỪNG KHỐI, không trên bộ đệm đã gộp — hàn qua bộ
│   │   │   │                      #   đệm gộp sẽ làm mềm hai căn nhà VÀO NHAU
│   │   │   ├── humanShape.js      # BỘ 9 KHUÔN CƠ THỂ (2026-08-24, ADR-057): box · prism · limb ·
│   │   │   │                      #   calf · chest · flare · cone · dome · hat. Mỗi khuôn là một
│   │   │   │                      #   MẶT TRÒN XOAY khai bằng {sides, rings} — THUẦN, không
│   │   │   │                      #   import three. **20 mặt** (round 54; trước là 12), 3–6 vành
│   │   │   │                      #   (trừ `box`: 4 mặt, 2 vành) + `folds` cho `flare` (nếp vải)
│   │   │   │                      #   ⚠️ ROUND 54: gọi `smoothCrease` trước khi trả về ⇒ khối tròn
│   │   │   │                      #   thôi hiện ra thành 20 tấm phẳng, `box` không đổi một byte
│   │   │   │                      #   ⚠️ SỐ VÀNH quyết định "phẳng hay không", KHÔNG phải số mặt:
│   │   │   │                      #   khuôn 2 vành cho ĐÚNG MỘT dải sáng dọc dù sides bằng bao
│   │   │   │                      #   nhiêu. Mọi khuôn cong nay có ≥1 ĐIỂM UỐN (thắt gối, eo,
│   │   │   │                      #   sườn lõm) — đó mới là thứ mắt đọc ra là khối
│   │   │   │                      #   ⚠️ Quy ước "MẶT PHẲNG = 1,0" (R = 0,5/cos(π/sides)) nên độ
│   │   │   │                      #   trải x/z ĐÚNG BẰNG hộp cũ ⇒ mọi phép đo hình bóng và mọi
│   │   │   │                      #   con số tỉ lệ cơ thể không phải hiệu chuẩn lại
│   │   │   │                      #   ⚠️ sides=4 qua CÙNG công thức tái tạo CHÍNH XÁC hộp đơn vị:
│   │   │   │                      #   `box` không phải nhánh đặc biệt, nó là một ca của một luật
│   │   │   ├── human.js           # THƯ VIỆN HÌNH NGƯỜI: đầu · thân · tay · chân · BÀN CHÂN · đội
│   │   │   │                      #   đầu · đồ mang theo, mỗi khối gắn MỘT khớp + MỘT vai màu +
│   │   │   │                      #   MỘT khuôn. Hệ toạ độ riêng: +x = hướng đi · +y = lên ·
│   │   │   │                      #   +z = bên TRÁI người
│   │   │   │                      #   ⚠️ THỨ TỰ khối là HỢP ĐỒNG với sceneGraph (i×n + k)
│   │   │   │                      #   ⚠️ `shape` BẮT BUỘC, không mặc định — một trường có mặc
│   │   │   │                      #   định là một trường sẽ bị quên (bẫy vernacularRoof Phase 7C)
│   │   │   │                      #   humanShapesUsed(era) = SỐ LỆNH VẼ cư dân tiêu, không phải
│   │   │   │                      #   một tiện ích; drawCallBudget đọc THẲNG nó, không chép số
│   │   │   ├── humanPose.js       # DÁNG ĐI: poseAt(body, QUÃNG ĐƯỜNG ĐÃ ĐI) → góc từng khớp
│   │   │   │                      #   ⚠️ Hàm của QUÃNG ĐƯỜNG, không phải của thời gian — nhờ vậy
│   │   │   │                      #   bàn chân KHÔNG trượt trên đất, và cái nhún là HỆ QUẢ của
│   │   │   │                      #   chân trụ đang nghiêng chứ không phải một sin riêng
│   │   │   │                      #   ⚠️ KHỚP NGƯỢC (ADR-057): ĐẶT BÀN CHÂN TRƯỚC rồi `solveTwoBone`
│   │   │   │                      #   suy ngược ra góc đùi + góc gối bằng định lý hàm cosin. Nhờ
│   │   │   │                      #   đảo chiều nhân quả ấy, đai hông được lắc ngang / nghiêng /
│   │   │   │                      #   xoay MIỄN PHÍ (đóng TECH_DEBT #82) và `stretchOf` biến mất
│   │   │   │                      #   ⚠️ `pose.reach` = tỉ số (hông→bàn chân) / (đùi + cẳng chân).
│   │   │   │                      #   ≥ 1 nghĩa là bàn chân NGOÀI TẦM VỚI ⇒ phép giải kẹp ⇒ trượt.
│   │   │   │                      #   Nó chỉ vào NGUYÊN NHÂN; "trượt" chỉ là triệu chứng
│   │   │   │                      #   ⚠️ Khớp có HAI trục: `a` ngửa quanh trục ngang-màn-hình,
│   │   │   │                      #   `b` lắc quanh trục đi tới. Thứ tự ghép CỐ ĐỊNH `Rx(b)·Rz(a)`
│   │   │   │                      #   ở cả `rotateByJoint` lẫn `sceneGraph.js` (có test đối chiếu)
│   │   │   ├── residents.js       # CƯ DÂN: dân số suy từ tiến độ, tuyến đi bám ĐƯỜNG SÁ
│   │   │   │                      #   ⚠️ residentAt(route, TIME) — chuyển động là hàm của thời
│   │   │   │                      #   gian, không phải biến cộng dồn (test được + rời tab đúng)
│   │   │   │                      #   ⚠️ CHỈ lo "bao nhiêu người, đi đâu". Dáng đi nằm ở
│   │   │   │                      #   humanPose.js — hai chỗ không được cùng khai một luật
│   │   │   ├── humanIdentity.test.js # CHẤM BẢN SẮC CON NGƯỜI, hai bộ chấm ĐỘC LẬP:
│   │   │   │                      #   (A) "bảng có thật không" — 9 trục × 105 cặp
│   │   │   │                      #   (B) "Đàm có THẤY không" — CHỈ trục đo được trên ngưỡng mắt
│   │   │   │                      #   ⚠️ build/legShare/stance/armSwing CỐ Ý vắng mặt ở (B):
│   │   │   │                      #   trải rộng tối đa 2,05/3,13/1,35/3,01 điểm ảnh — dưới 4
│   │   │   ├── pick.js            # CHẠM VÀO CÔNG TRÌNH: hộp bao + tia cắt hộp, THUẦN
│   │   │   │                      #   ⚠️ Không dùng Raycaster của three: cả thành phố gộp thành
│   │   │   │                      #   MỘT mesh (1 lệnh vẽ), ném tia vào đó chỉ biết trúng "thành
│   │   │   │                      #   phố" chứ không biết trúng CĂN NÀO (xem ARCHITECTURE.md)
│   │   │   └── budget.js          # Trần tam giác — biến ngân sách hiệu năng thành test tự kiểm
│   │   ├── audioContext.js    # Khởi tạo/resume AudioContext dùng chung cho soundEngine/ambientEngine
│   │   ├── soundEngine.js / ambientEngine.js # Âm thanh 100% procedural (Web Audio API)
│   │   ├── pushPayloads.js    # Nội dung thông báo push (title/body/tag) — dùng chung client+server
│   │   ├── time.js            # Helper giờ/ngày/tuần theo múi giờ VN (mọi engine phải dùng cái này)
│   │   ├── opportunities.js   # "Có việc gì đáng vào xem không?" — kỹ năng đủ SP · Ô HÀNG CHỜ XÂY
│   │   │                     #   TRỐNG (ADR-069: không còn RP/nguyên liệu để mà "đủ"). THUẦN. ⚠️ Có ĐÚNG HAI người đọc (chuông
│   │   │                     #   thông báo + chấm trên tab Hành trang); chép công thức về lại
│   │   │                     #   NotificationCenter là "một luật hai công thức", và hai bản sao sẽ
│   │   │                     #   trôi khỏi nhau ở BIÊN rồi nói ngược nhau mà không gì đỏ lên
│   │   ├── buildChoices.js    # LUẬT màn Công trình (ADR-069): chọn được gì (chưa xây · chưa vào hàng
│   │   │                     #   chờ · rẻ-phiên trước), ô còn trống, tiến độ hàng chờ (qua
│   │   │                     #   craftProgress), trùng tu. Mẫu số "n/5" đếm từ catalog, không viết cứng.
│   │   ├── relicGrowth.js     # DI VẬT LỚN THEO PHIÊN (ADR-070): mốc RELIC_EVOLVE_SESSIONS phiên ≥25′
│   │   │                     #   kể từ `relic.earnedAt`; `evaluateRelicEvolutions` chốt trong store,
│   │   │                     #   `describeRelicGrowth` cho kho di vật. Thuần, có test. Không còn giá.
│   │   ├── buffLabel.js       # `describeBuff(Parts)` — MỘT cách dịch buff ra chữ, dùng chung cho kho
│   │   │                     #   di vật + thẻ «di vật lên bậc». Chỉ dịch 5 trục sống (ADR-069).
│   │   ├── rankLadder.js      # BẬC TỰ THĂNG + THỬ THÁCH KỶ = NHIỆM VỤ MỀM (ADR-069). Một phép đếm
│   │   │                     #   duy nhất "phiên ≥M′ trong N giờ gần đây" đọc thẳng `history`; không
│   │   │                     #   deadline, không phạt. ⚠️ `now` truyền vào phải KHÔNG SỚM HƠN mốc của
│   │   │                     #   chính phiên vừa xong (đã cắn: phiên bị coi là "tương lai" và bỏ qua).
│   │   ├── eraStage.js        # CHẶNG TRONG KỶ — mốc gần nhất người chơi đang đi tới. NGUỒN DUY
│   │   │                     #   NHẤT của phép "EP này thuộc chặng nào": thanh tiêu đề (App.jsx),
│   │   │                     #   màn Tập trung đọc đây (ResourceDisplay đã gỡ). ⚠️ `epStart` của
│   │   │                     #   chặng là mốc TUYỆT ĐỐI (tính từ EP tổng), đừng trừ thêm gốc kỷ.
│   │   │                     #   ⚠️ Đích của phép đếm ngược là chặng KẾ TIẾP (`nextLabel`), không
│   │   │                     #   phải chặng đang đứng; `null` ở chặng cuối = đích là KỶ MỚI
│   │   ├── timerSession.js / breaks.js / challengeEngine.js / notifications.js # engine chuyên biệt khác
│   ├── hooks/                 # React hook — cầu nối giữa store và engine/component
│   │   ├── useTimer.js         # LỚN — toàn bộ state machine đồng hồ Pomodoro/Stopwatch
│   │   ├── useMinWidth.js      # `matchMedia(min-width)` as a hook (from PomodoroEngine.jsx, ADR-077)
│   │   ├── useCoachContext.js  # build bảng số liệu cho AI Coach (gọi engine/coach/coachContext.js)
│   │   ├── useInventoryAttention.js # Chấm "có việc cần xem" trên tab Hành trang. ADR-084: CHỈ còn
│   │   │                     #   một nguồn — engine/opportunities.js (dùng CHUNG với chuông thông
│   │   │                     #   báo). Nguồn "huy hiệu chưa xem" đi cùng cả hệ huy hiệu bị xoá, kèm
│   │   │                     #   bộ dấu localStorage của nó. ⚠️ Selector trả về BOOLEAN, không phải
│   │   │                     #   mảng — gốc app bọc cả cảnh 3D, cho nó render lại theo từng con số
│   │   │                     #   tài nguyên là trả một cái giá không ai đo được cho một chấm 5px
│   │   ├── useJourney.js      # ADR-082 — THE DESTINATION, and the ONLY seam between the pure
│   │   │                     #   engine/journey.js and the store. Returns { journey, rail }: the
│   │   │                     #   city's 38/75 total, and what the top rail says on the right
│   │   │                     #   (sessions, or the destination — never raw EP). Memo keys are
│   │   │                     #   CONTENT keys (buildings.join), not array identity: the store
│   │   │                     #   hands back a new array each render and the rail redraws on every
│   │   │                     #   store nudge, so identity keys would rebuild 75 entries per tick
│   │   ├── useStageCountdown.js # Nhịp EP/phiên lấy TRUNG VỊ 10 phiên gần nhất (không lấy từ Cài
│   │   │                     #   đặt: đó là phiên Đàm ĐỊNH làm, không phải phiên anh THẬT SỰ làm)
│   │   ├── useNextAction.js   # "Việc tiếp theo" cho màn Tập trung — MỘT việc, hoặc null. Đọc
│   │   │                     #   engine/opportunities.js (pickNextAction), dùng CHUNG ba phép đếm
│   │   │                     #   với chuông thông báo + chấm tab. ⚠️ Lấy từng mảnh state rồi
│   │   │                     #   useMemo, KHÔNG gọi pickNextAction trong selector: nó dựng object
│   │   │                     #   mới mỗi lần nên zustand sẽ coi là "luôn khác"
│   │   └── useGameLoop.js
│   ├── lib/                   # Hạ tầng dùng chung, KHÔNG phải logic game thuần: tích hợp dịch vụ
│   │                          #   ngoài, và từ 2026-08-27 thêm từ vựng chuyển động của giao diện
│   │   ├── isRecord.js         # `isRecord(value)` plain-object predicate shared by the store and the engine (ADR-078)
│   │   ├── keyboard.js         # `isEditableShortcutTarget` · `isSpaceKeyEvent` for the Space shortcut (ADR-077)
│   │   ├── motionPresets.js    # BA NHỊP CHUYỂN ĐỘNG DUY NHẤT của app (`enter`/`press`/`reward`).
│   │   │                       #   ⚠️ ĐÚNG BA, KHÔNG HƠN — nhịp thứ tư là bước đầu quay lại tình
│   │   │                       #   trạng cũ (hơn 30 file mỗi chỗ một thời lượng). Cả ba TỰ trả về
│   │   │                       #   object rỗng khi bật "Giảm chuyển động", nên chỗ gọi KHÔNG
│   │   │                       #   phải tự kiểm tra. Kèm hai cái GÁC cho ngoại lệ (`useCustomMotion`
│   │   │                       #   bỏ hẳn · `useSnapMotion` nhảy thẳng tới đích khi `animate` mang
│   │   │                       #   bố cục) và hằng `SCRIM_FADE` cho lớp phủ tối của modal.
│   │   │                       #   ⚠️ KHÔNG dùng cho thành phố 3D — chuyển động ở đó là chuyện khác.
│   │   ├── useCountUp.js      # Con số đếm lên tới đích (tách từ LootDropModal, ADR-068) — dùng
│   │   │                     #   chung với chuỗi thẻ thưởng; bật Giảm chuyển động thì trả thẳng đích
│   │   ├── supabase.js         # Supabase client (anon key, hardcode — không cần .env)
│   │   ├── syncService.js      # Đồng bộ 2 chiều "First Action Wins" (xem ARCHITECTURE.md)
│   │   ├── timerLiveService.js # Đồng bộ trạng thái timer cho Electron tray + push webhook
│   │   ├── pushService.js      # Web Push phía trình duyệt (đăng ký, huỷ, lên lịch)
│   │   └── appIdentity.js      # Hằng số key localStorage, tên app (đổi tên app thì sửa ở đây)
│   ├── store/                  # State toàn app (Zustand)
│   │   ├── gameStore.js         # ~2,900 dòng sau ADR-078 (was 4,677) — state + actions; the session-end computation Điểm nóng:
│   │   │                       #   is engine/sessionRewards.js; completeFocusSession is a 15-line wrapper. Sửa công thức → engine,
│   │   │                       #   ĐỪNG nhồi thêm vào đây.
│   │   └── settingsStore.js     # Cài đặt UI riêng (theme, âm thanh...) — KHÔNG lẫn với gameStore
│   └── utils/                  # Tiện ích thuần, dùng nhiều nơi không liên quan game logic
│       ├── labelMark.js         # Sinh ký hiệu 1-2 chữ cho badge tròn (dùng ở 7 nơi)
│       ├── richText.js          # Parser rich-text (bold/italic/link/màu...) dùng bởi RichText.jsx
│       ├── importSummary.js     # Đọc tóm tắt file backup khi import
│       └── runtimeRecovery.js   # Bẫy lỗi runtime (crash recovery) + `createRecoverableLazy`.
│                               #   Có `preload()`: nạp trước gói mã khi biết sắp cần (không hiện
│                               #   gì) — xem ADR-010
│
├── api/                       # Vercel Serverless Functions — MỖI file .js trực tiếp trong đây
│   │                          #   (trừ thư mục bắt đầu bằng "_") = 1 Serverless Function thật.
│   │                          #   Giới hạn 12 function/deploy (gói Free) — xem CLAUDE.md.
│   ├── _lib/                   # Helper dùng chung giữa các route — KHÔNG bị tính là function
│   │   ├── http.js              # readJsonBody/sendJson/methodNotAllowed/isCronAuthorized
│   │   ├── push.js               # Supabase admin client + gửi Web Push + isSessionEndEvent
│   │   ├── gemini.js             # Hàm thuần gọi Gemini (chọn model, dựng body, đọc phản hồi)
│   │   └── coachDigest.js        # Hàm thuần cho cron cảnh báo chuỗi sắp đứt
│   ├── _tests/                 # TOÀN BỘ test của api/ — cũng không bị tính là function
│   │   ├── _lib/                 # test cho api/_lib/*.js
│   │   └── push/                 # test cho api/push/*.js
│   ├── coach.js                # Cổng gọi Gemini (giữ GEMINI_API_KEY ở server)
│   ├── coach-digest.js         # CRON hằng ngày — cảnh báo chuỗi sắp đứt qua push
│   ├── keepalive.js            # CRON hằng ngày — giữ Supabase project không tự pause
│   └── push/                   # Web Push: subscribe/unsubscribe/schedule/cancel/dispatch...
│
├── electron/                   # App phụ Mac (menu bar/tray) — mở URL Vercel, đọc timer từ Supabase
├── public/                     # Asset tĩnh (icon, service worker push-worker.js, manifest PWA)
├── scripts/                    # Công cụ dev chạy tay (không vào app) — xem CLAUDE.md mục nào còn dùng
│   ├── doc-budget.mjs          # ADR-073/076: ngân sách token tài liệu; `--map <file>` mục lục thay vì cat; `--rotate <file>` tự đẩy mục cũ sang docs/archive/
│   └── docBudget.test.js       # cổng canh trần — ĐỎ khi file tự-nạp phình quá trần
│   └── shot.mjs                #   CHỤP MÀN HÌNH ĐÁNG TIN (qua CDP). ⚠️ DÙNG CÁI NÀY, đừng tự dựng
│                               #   lệnh Chromium mới: `--virtual-time-budget` đóng băng hoạt hoạ rAF
│                               #   (khối framer-motion biến mất im lặng) và `--window-size` không
│                               #   cho ra khung điện thoại thật (sàn 500px). Xem CLAUDE.md.
│   ├── city-preview.mjs        #   Dựng cảnh 3D thật rồi chụp/đo. `--bench N` là bộ đo hiệu năng
│   │                           #   DUY NHẤT — đừng viết bộ thứ hai, hai phép đo song song sớm muộn
│   │                           #   sẽ lệch nhau (bài học sweep-score, Phase 4G).
│   ├── cityPreviewSource.test.js # Khoá BA nhóm bẫy của file trên mà không gì khác bắt được: dấu
│   │                           #   huyền (`) trong chú thích làm chết cả template >300 dòng; nháy
│   │                           #   kép ASCII trong dòng in ra bị bench-macbook.sh cắt cụt; và
│   │                           #   `kiemKhungNhin` + `chiaBang` (cổng chống xén ảnh · chia dải
│   │                           #   chụp cho lọt trần 4 MiB của ổ cắm CDP — ADR-036); và `soiVetRach`
│   │                           #   + `hangCauTrucBangQuet` (ảnh RÁCH NGANG — `TECH_DEBT #52`).
│   │                           #   ⚠️ `soiVetRach` quét MỌI mép hàng, CỐ Ý không dựa vào mốc chia
│   │                           #   dải: ảnh hỏng thật rách ở hàng 441 còn mốc dải là 476, tức lời
│   │                           #   giải thích "một dải đến từ khung hình cũ" đã bị số đo bác bỏ.
│   │                           #   Bảng quét có mép sắc lẹm ĐÚNG THIẾT KẾ ở mọi dải nhãn ⇒ phải
│   │                           #   truyền `hangCauTruc`, và test đòi danh sách ấy BẰNG đúng 30 hàng.
│   ├── png-probe.mjs           #   ĐỌC **VÀ GHI** PNG — cả dự án chỉ một chỗ biết định dạng này.
│   │                           #   `decodePng` để đo màu thật trên màn hình; `encodePng`+`ghepDoc`
│   │                           #   để ghép các dải chụp lại thành một ảnh. Đừng dựng chunk IHDR ở
│   │                           #   chỗ khác — hai bên sẽ lệch nhau ở biên mà không gì đỏ lên.
│   ├── pngProbe.test.js        #   Khoá phép ghi/ghép. Bài có răng nhất: ghép BA DẢI phải ra byte
│   │                           #   GIỐNG HỆT ghi MỘT LẦN (chạy cả hai bên rồi so với nhau).
│   ├── bench-macbook.sh        #   Một lệnh duy nhất cho Đàm: ma trận 24 cảnh (1100×700) + 1 cảnh
│   │                           #   1600×1000, trên GPU thật. `--thu` = PREFLIGHT 8 mục (kiểm rẻ
│   │                           #   trước, đắt sau) rồi thử 1 cảnh ~20s. Mỗi ❌ in ĐÚNG MỘT lệnh
│   │                           #   cần gõ — nguyên tắc gốc: người nhận phải biết làm gì tiếp.
│   └── benchMacbookSource.test.js # Khoá hai lời hứa của file trên: (a) preflight chạy được ở
│                               #   đường dẫn có DẤU TIẾNG VIỆT + DẤU CÁCH (cả NFC lẫn NFD) như
│                               #   thư mục thật của Đàm; (b) mọi biến đường dẫn đều bọc nháy kép
│                               #   (đi từng ký tự, vì `"$(… $x)"` trông như đã bọc mà thật ra
│                               #   không). ⚠️ Linux không chuẩn hoá tên file như macOS ⇒ KHÔNG
│                               #   bảo chứng được vế NFD thật — xem TECH_DEBT #35.
├── supabase/                   # SQL chạy TAY trong Supabase SQL Editor (không tự động migrate)
│
├── CLAUDE.md                   # Quy tắc bắt buộc + Project Governance Protocol + bối cảnh kỹ thuật
│                               #   NGUỒN SỰ THẬT DUY NHẤT về quy tắc, cho MỌI AI (không riêng Claude)
├── AGENTS.md                    # Điểm vào cho Codex — CHỈ là con trỏ sang CLAUDE.md, KHÔNG chép nội dung
├── BAN_GIAO.md                  # Nhật ký "đang ở đâu, làm gì tiếp" — đọc TRƯỚC CLAUDE.md mỗi phiên
├── ARCHITECTURE.md              # Bức tranh kiến trúc lớn (luồng dữ liệu, vì sao chia lớp thế này)
├── PROJECT_STRUCTURE.md         # File này
├── ARCHITECTURE_DECISIONS.md    # ADR — vì sao từng quyết định kiến trúc được chọn (không chỉ thế nào)
├── TECH_DEBT.md                 # Nợ kỹ thuật đã biết, có cấu trúc (priority/severity/risk/owner...)
├── PERFORMANCE.md               # ⚠️ NGÂN SÁCH HIỆU NĂNG Thành Phố 3D, đo trên MacBook M3 thật
│                                #   (2026-08-17). ĐỌC TRƯỚC khi thêm bất cứ gì vào cảnh 3D: hình
│                                #   học gần như miễn phí, điểm ảnh + ánh sáng mới là trục đắt.
│                                #   Là bản ghi CHÍNH THỨC — file kết quả gốc nằm trong
│                                #   `.city-preview/` (bị gitignore), không có trong repo.
├── MIGRATION.md                 # Lịch sử migration THẬT (schema/API/path/workflow đổi)
├── CHANGELOG.md                 # Tóm tắt chính thức theo mốc (không phải lịch sử commit)
├── AI_ONBOARDING.md              # Đọc nhanh 10-15 phút cho AI mới
└── AI_HANDOFF_KNOWLEDGE.md       # Bàn giao tri thức ĐẦY ĐỦ nhất, viết cho AI không đọc được code
```

## `v2/` — the rewrite (ADR-101, ADR-102, `v2/DESIGN.md`)

A second app in the same repo, built by the same `npm run build` into `dist/v2`, served at `/v2/`.
It imports nothing from `src/` except the Supabase client (`src/lib/supabase.js`) and the shared
push payload builders (`src/engine/pushPayloads.js`, via `api/push/schedule.js`).

```
v2/
├── DESIGN.md            game rules, stages, gates, v2 laws — read first
├── index.html · vite.config.js (root v2, base /v2/, own PWA scope)
└── src/
    ├── engine/          PURE + tested: timer.js · stats.js · log.js · legacyImport.js ·
    │                    catalog.js (eras, blueprints) · city.js (buildCity — the city from the log)
    ├── city/            layout.js · sky.js (pure, tested) · CityScene.js (base three.js renderer)
    ├── gpt/             GptEdition.jsx + gpt.css (opt-in UI), GptCanvas.jsx + GptScene.js
    │                    (architectural renderer), hoian.js (place-specific architectural kit),
    │                    art.js + art.test.js (presentation rules and data guards)
    ├── store/           logStore.js — Zustand persist 'dc-pomodoro-v2' (events, outbox, cursor)
    ├── lib/             sync.js (events_v2) · push.js (platform 'v2:…') · legacy.js (read-only v1)
    ├── app/             useTimerApp.js — the only bridge UI ↔ engine · sound.js
    └── ui/              FocusView · CityView · StatsView · SettingsView · TimerRing · format.js ·
                         keys.js (Space shortcut) · CityCanvas (mounts CityScene) ·
                         LazyCityCanvas (three.js as its own chunk)
```
Hoi An choices: `engine/catalog.js` stores ten stable heritage blueprint keys and source metadata;
`gpt/heritage.js` draws their distinct staged forms through the shared Hoi An kit. The inspector
links sources and derives collection progress in `gpt/GptEdition.jsx`.
Minute construction: `engine/city.js` owns versioned work allocation/progress/stages (ADR-104);
`city/layout.js` maps duration bands, `gpt/hoian.js` stages the kit, and the sample slider is in
`gpt/GptEdition.jsx`. Dev-only FPS controls extend `ui/CityCanvas.jsx` and `gpt/GptScene.js`.
Server side: `api/_lib/v2Digest.js` (pure `pickV2Nudge`, imports the v2 engine) is called by
`api/coach-digest.js`; its test is `api/_tests/v2-digest.test.js`.
Rules: tests sit next to their file (`*.test.js`, picked up by `npm test`); `engine/` imports no
React, no store, no browser API; `v2/.import/` is gitignored (it holds personal exports).
SQL: `supabase/v2_events.sql`.

## Quy tắc đặt file mới (để khỏi lại rối theo thời gian)

- **Logic thuần (không JSX, test được, không đụng Zustand/DOM)** → `src/engine/` (hoặc
  `src/engine/coach/` nếu liên quan AI Coach). KHÔNG nhồi vào `gameStore.js` hay component.
- **Component dùng CHUNG từ 2 file trở lên** → `src/components/shared/`. Component chỉ 1 nơi dùng
  thì cứ để trong chính file đó hoặc file component tương ứng.
- **Một màn hình lớn cần nhiều mảnh riêng của nó** → thư mục cùng tên chữ thường cạnh file màn hình
  (`CityView.jsx` + `city/`), KHÔNG đổ vào `shared/` (chỗ đó dành cho thứ dùng chung THẬT).
- **Nhiều cách trình bày cùng một dữ liệu** (2D/3D, in/màn hình…) → mỗi cách MỘT thư mục con
  (`city/render2d/`, `city/render3d/`), và thứ chỉ đúng với một cách thì nằm TRONG thư mục đó
  (`tokens2d.js` là bảng màu `rgba()` + phép chiếu isometric — WebGL không dùng lại được). Thư mục
  cha chỉ giữ phần dùng chung. Lý do đầy đủ: ADR-008.
- **Test** luôn đặt CẠNH file nguồn, cùng tên + `.test.js` (vd `guard.js` → `guard.test.js`), ở
  **bất kỳ độ sâu nào** — glob trong `package.json` quét đệ quy nên thêm thư mục con mới KHÔNG cần
  sửa `package.json`. (Trước 2026-08-12 glob chỉ quét một cấp và test trong thư mục con sẽ im lặng
  không bao giờ chạy — xem `TECH_DEBT.md` #10.)
  ⚠️ **Nhưng thêm một thư mục GỐC mới thì PHẢI thêm một mục vào glob** — nó liệt kê từng gốc một
  (`electron/` · `src/` · `api/` · `scripts/`), và một gốc thiếu ở đó thì test trong đó im lặng
  không chạy, đúng hình dạng sai của #10. `scripts/` được thêm vào 2026-08-16 khi công cụ đo có bài
  test đầu tiên (`sweepMetric.test.js`).
  Riêng test của `api/` bắt buộc đặt trong `api/_tests/` (mirror cấu trúc `api/`) — xem lý do ở
  `CLAUDE.md` mục "Vercel Hobby: giới hạn 12 Serverless Functions".
  ⚠️ **`npm test` chạy HAI LƯỢT từ 2026-08-21** — `test:fast` (toàn bộ, ~13 phút) rồi `test:cross`
  (`scripts/sceneTriCross.test.js`, ~86 giây). Bài **nặng** duy nhất được tách ra bằng biến môi
  trường `DC_CROSS_SLOW=1` + `{ skip: … }` của `node:test`, nên lượt một in `# skipped 1` — con số
  ấy **NHÌN THẤY ĐƯỢC**, đó là điểm mấu chốt. ⚠️ **ĐỪNG dùng `--test-skip-pattern`**: Node **lặng
  lẽ bỏ qua** cờ ấy (không lỗi, `node --help` vẫn liệt kê nó), bài nặng vẫn chạy và `# skipped 0` —
  một cái cổng trông như đang gác mà thật ra không gác gì. Thêm một bài nặng nữa thì gộp vào cùng
  cờ ấy, đừng đẻ thêm lượt thứ ba.
- **Route API mới** → thêm file trực tiếp trong `api/` hoặc `api/push/`, rồi đếm lại tổng số
  function thật: `find api -type f -name "*.js" ! -path "api/_*"` (phải luôn ≤ 12).
- **Helper dùng chung giữa client (`src/`) và server (`api/`)** (vd nội dung thông báo push) →
  đặt trong `src/engine/` (file thuần, không import gì đặc thù Node/browser), cả hai phía cùng
  import từ đó — xem `src/engine/pushPayloads.js` làm ví dụ.

## Quy tắc import (hiện trạng THẬT đã verify — không phải lý tưởng hoá)

- **Chỉ dùng relative import** (`./foo`, `../engine/gameMath`) — repo KHÔNG cấu hình path alias
  nào (không có `@/` trong `vite.config.js`, đã grep xác nhận 0 kết quả). Đừng tự ý thêm alias trừ
  khi được yêu cầu rõ ràng — thêm giữa chừng sẽ tạo 2 phong cách import lẫn lộn trong cùng codebase.
- **KHÔNG có file `index.js`/`index.jsx` barrel export nào trong `src/`** (đã grep xác nhận 0 kết
  quả) — mỗi nơi import trực tiếp từ đường dẫn cụ thể của module cần dùng, không qua một điểm gom
  re-export. Giữ nguyên quy ước này khi thêm thư mục mới (kể cả `src/engine/coach/`).
- **Hướng import phải theo đúng chiều phụ thuộc** ở `ARCHITECTURE.md` mục 7: `src/engine/` không
  bao giờ import từ `src/store/`/`src/components/`/`src/hooks/`.

## Bộ công cụ soi bằng MẮT và chấm bằng SỐ (đủ bộ, dùng cùng nhau)

| Lệnh | Trả lời câu hỏi gì |
|---|---|
| `node scripts/shot.mjs --phone --out a.png` | app trông thế nào ở bề ngang THẬT (kèm `--tab`, `--full`, `--crop`, `--dark`, `--hour`) |
| `node scripts/shot.mjs --phone --fit` | có nút nào chữ tràn / bị xén / bị dấu "…" cắt không |
| `node scripts/shot.mjs --phone --fit --el "<chữ>"` | font-size/padding/overflow THẬT của một phần tử (dùng khi `--fit` và mắt bất đồng) |
| `node scripts/city-preview.mjs --sweep --all` | dựng bảng 15 kỷ × 6 chặng ngày thành MỘT tấm ảnh |
| `node --import ./scripts/register-esm-loader.mjs scripts/human-strip.mjs` | **dán 15 cư dân cạnh nhau, phóng 5 lần, để MẮT chấm.** Vị trí cư dân được ĐO từ mặt nạ GPU (`--mask residents`), KHÔNG dựng lại camera — bài học *một luật hai công thức*. KHÔNG có cache: cổng `[ -f ]` là quả mìn *tên file làm bằng chứng về nội dung file*. Chính công cụ này đã phơi ra lỗi «15 kỷ một màu vải» của ADR-054 mà mọi cổng số đều báo xanh, rồi ở ADR-055 lại phơi ra cái nón lá kỷ 6 rộng tới mức **nuốt trọn người** (65% chiều cao khung) |
| `node scripts/sweep-score.mjs <ảnh quét>` | **chấm** bảng đó: 15 cặp chặng + 105 cặp kỷ, cặp nào dưới ngưỡng mắt. Ruột phép đo nằm ở `scripts/sweepMetric.mjs` (thuần, có `sweepMetric.test.js` canh) — file `sweep-score.mjs` chỉ là lớp vỏ đọc `process.argv` + in bảng, nên **đừng chép công thức sang chỗ khác, hãy `import` từ `sweepMetric.mjs`** |
| `node scripts/shadow-score.mjs <ảnh>` | **chấm bóng đổ**: sàn độ sáng · % khung hình bị nghiền · khoảng cách sáng-tối · độ tươi · chênh sắc nóng-lạnh. Đo PHÂN BỐ chứ không chấm vài điểm — chấm tay rất dễ trúng mặt đường (vật liệu đen sẵn) rồi ghi công cho bóng đổ. `--selftest` có 5 ca, trong đó một ca tách riêng "chữa đúng" khỏi "chữa ngây thơ làm nhạt ảnh" |
| `node scripts/png-probe.mjs <ảnh> --top 10` | màu THẬT trên màn hình tại một điểm/vùng |
| `node scripts/city-preview.mjs --era 7 --mask buildings,ground,road` | **hỏi thẳng bên dựng điểm ảnh nào là cái gì** — tô mỗi lớp một kênh màu thuần (đỏ/lục/lam), phần còn lại đen. Tên lớp là `mesh.name` do `sceneGraph.js` đặt, KHÔNG dò bằng màu (`TECH_DEBT #22`). In kèm dòng "tô đen" kể tên mọi khối rơi vào sọt đen, để phần nền không bao giờ là một cái sọt vô danh |
| `node scripts/mask-count.mjs <ảnh mặt nạ> nhà đất đường` | đếm mỗi lớp chiếm bao nhiêu **phần khung hình**. ⚠️ Nền trang (ngoài canvas) được bên dựng tô màu mốc `rgb(1,2,3)` và bị loại khỏi MẪU SỐ — không có nó thì mọi tỉ lệ thấp hơn sự thật ~13% mà chẳng có gì kêu (xem `TECH_DEBT #49`). `--selftest` có 4 đối chứng |
| `node --import ./scripts/register-esm-loader.mjs scripts/water-view.mjs` | **nước chiếm bao nhiêu phần khung hình, và TRẦN của nó là bao nhiêu** — bắn tia qua đúng camera app dùng (`cityOrbitOptions` + `DEFAULT_PITCH` + `CITY_CAMERA_FOV`), mỗi tia hỏi *"chạm mặt nước trước hay mặt đất trước?"*. Không đếm màu (bài học `TECH_DEBT #22`). Cột "trần" = xoay camera sang phía đối diện bờ nước, nên hiệu số giữa hai cột nói thẳng vấn đề nằm ở HÌNH NƯỚC hay ở GÓC CAMERA — chính nó phát hiện `TECH_DEBT #57` (kỷ 14 thấy 0,09% mặt biển trong khi trần là 31,43%). `--selftest` 4 mục, trong đó một mục **đối chứng** bắt buộc phải THẤY được nước khi đứng đúng chỗ |
| `node --import ./scripts/register-esm-loader.mjs scripts/water-score.mjs` | **nước thật sự chiếm bao nhiêu phần khung hình TRÊN MÀN HÌNH** — và đây là công cụ **DUY NHẤT** được dùng để chấm cổng phần trăm. Nó đọc ảnh mặt nạ do `city-preview.mjs --mask water` sinh ra (GPU tự tô, không đoán bằng màu) để biết ĐỊA CHỈ của nước, rồi đọc màu THẬT của đúng các địa chỉ ấy trong ảnh thường. ⚠️ **ĐỪNG GỘP VỚI `water-view.mjs`**: phép tia của file kia MÙ với cây cối/nhà cửa nên nó nói quá 1,04–3,01 lần, và chính vì tin nó mà bảng nghiệm thu Bước C từng ghi "11/14 kỷ đạt" trong khi sự thật là **5/14** (`TECH_DEBT #63`). Hai cột trả hai câu khác nhau: "% khung" = có ĐỦ NHIỀU không · "cách nhau" = có ĐỌC RA là nước không. `--selftest` 6 ca, mỗi ca chạm đúng một chiều, có một **đối chứng nhốt bộ số hỏng cũ** (5,02% ↔ 3,32%) |
| `KHO=<đường dẫn> node --import ./scripts/register-esm-loader.mjs scripts/scene-count.mjs` | **đếm tam giác + lệnh vẽ của cả 15 kỷ, THUẦN, không cần Chromium.** Biến `KHO` trỏ vào một cây mã bất kỳ (thường là một `git worktree` ở mốc nền), nên hai vế "trước/sau" chạy bằng **đúng một dòng lệnh**, chỉ khác đường dẫn — đây là thứ đóng `TECH_DEBT #43` (*"bảng số chỉ đúng cho đúng hai commit đã sinh ra nó"*). Env `SESSIONS`/`HOUR`/`LEVEL` (mặc định 80/12/3). ⚠️ Phải nêu `SESSIONS` khi trích số: mạng đường mở dần theo số phiên, hai fixture khác nhau cho ra hai bảng khác nhau |
| `node --import ./scripts/register-esm-loader.mjs scripts/plan-coverage.mjs` | **độ phủ xây dựng nhìn từ trên xuống** (khác hẳn "phần khung hình" ở trên — đây là tỉ lệ ĐẤT bị nhà chiếm, so được với hệ số 建蔽率 của Nhật). Rasterise HỢP của các hộp bao, KHÔNG cộng diện tích từng nhà: nhà rộng hơn ô của nó (`TECH_DEBT #21`) nên phép cộng đếm hai lần và từng cho ra 109,9% — `--selftest` giữ đúng đối chứng "không kỷ nào được vượt 100%" |
| `node --import ./scripts/register-esm-loader.mjs scripts/plateau-score.mjs` | **thành phố có đang đứng trên một cái BỆ không** — và nó hỏi bằng đại lượng ĐÚNG. Bậc là *gián đoạn*; bệ là một **KIỂU PHÂN BỐ ĐỘ DỐC**, nên mọi phép đo đi tìm gián đoạn (`chamBeVuong`, so cao độ hai bên mép) đều mù với nó — ba vòng liên tiếp con số xanh trong khi mắt Đàm vẫn thấy sai. Cách đo: vành đồng tâm bước 0,5 ô, **chỉ số bệ = dốc lớn nhất vành 6–9 ÷ dốc trung bình vành 0–5** (một QUAN HỆ, không phải một mức), cộng **bán kính chỗ nhảy** (trùng mép lưới 12×12 ⇒ do LƯỚI quyết chứ không do địa hình) và **độ NHÔ** (nền phố cao hơn đồng bằng bao nhiêu). `--selftest` có **ba** trường biết trước câu trả lời (phẳng lì ⇒ ≈0 · dốc đều ⇒ ≈1 · cao nguyên ⇒ lớn), vì một phép tự kiểm chứng minh công cụ CÓ phản ứng thì chưa chứng minh nó phản ứng ĐÚNG. ⚠️ **TRẦN CỦA CHÍNH NÓ**: mẫu số là dốc trong lưới, nên kỷ nào cố ý phẳng (3 Lưỡng Hà · 11 Manhattan · 14 Singapore, dốc trong 0,00–0,02) sẽ LUÔN cho chỉ số cao dù không hề có bệ — ở những kỷ ấy phải đọc cột **độ NHÔ** thay vì cột chỉ số |
| `node --import ./scripts/register-esm-loader.mjs scripts/terrain-score.mjs --ngoai` | ranh giới vùng đất bằng là **VUÔNG hay TRÒN** (tỉ số CHÉO/TRỤC: 1,414 = vuông hoàn hảo · 1,00 = tròn). ⚠️ **TIỀN ĐỀ ĐÃ BỊ GỠ MỘT NỬA (ADR-046)**: mốc `−APRON_DROP` của nó chỉ là một mặt sàn có thật khi vành ngoài còn được `settle`-về-phẳng; nay không còn sàn nên nhiều tia chạy hết đất mà chưa chạm mốc và công cụ **kêu to rồi trả `NaN`** thay vì nói dối — chính sự bất lực ấy là bằng chứng (trước bản vá: 0/10.800 tia bão hoà; sau: 5.323/10.800) |
| `node --import ./scripts/register-esm-loader.mjs scripts/frame-fit.mjs 1.3` | công trình nào đang bị **mép khung hình cắt**, và phải lùi camera bao nhiêu thì hết (`--flat` = đối chứng địa hình phẳng · `--selftest`) |
| `node --import ./scripts/register-esm-loader.mjs scripts/road-fit.mjs` | **đường sá có lởm chởm không, và lởm chởm cỡ nào** — đo HAI khuyết tật độc lập: (1) *bậc ở mép đường* = hai ô kề nhau trình ra hai bề rộng khác nhau tại chỗ giáp; (2) *mặt cắt dọc* = chênh cao độ hai ô đường kề nhau, quy về **phần của một căn nhà** (số tuyệt đối không nói lên gì — bài học Phase 7D). Hỏi thẳng `carriagewayShape`, không diễn đạt lại luật. ⚠️ Từ ADR-031, ĐO 1 ra 0 **theo cấu trúc** (luật `min` đối xứng), nên `--selftest` giữ một **đối chứng bơm LUẬT CŨ** vào — không còn bắt được bộ số hỏng cũ thì con số 0 kia vô nghĩa (11 ca) |
| `node --import ./scripts/register-esm-loader.mjs scripts/scene-tri.mjs` | **đếm tam giác + lệnh vẽ, 15 kỷ, KHÔNG cần Chromium (~20 giây thay vì ~4 phút)** — và tách được theo TỪNG KHỐI CÓ TÊN (`--era N`), thứ bảng gộp của `--bench` không cho. Nó dựng ĐÚNG cảnh mã sản phẩm dựng (`createCityScene` chạy thẳng trong Node) rồi duyệt scene graph theo luật `WebGLRenderer`, nên **không chép lại một công thức nào** — khác mọi bản đếm-bằng-tay trước đây vốn dính bẫy *"một luật hai công thức"*. ⚠️ Nghiệm thu của nó là một phép **ĐỐI CHIẾU CHÉO với Chromium** (kỷ 8 và 9 khớp từng đơn vị cả tam giác lẫn lệnh vẽ), không phải `--selftest`; lệch nhau ngày nào thì **chỗ lệch là chỗ hỏng**. Mặc định (giờ 12 · **40 phiên** · cấp 3 · chuỗi 9) cố ý trùng `city-preview.mjs` — đổi mặc định là đổi cả bảng số |
| `node --import ./scripts/register-esm-loader.mjs scripts/plinth-tri.mjs` | **đối chiếu chéo cho `scene-tri.mjs`**: đếm RIÊNG bệ kè (`groundPlacement`) — thứ DUY NHẤT trong cảnh mà số lượng lẫn kích thước phụ thuộc CAO ĐỘ. Dùng mỗi khi một phase đụng địa hình: hai phép đo phải ra CÙNG một chênh lệch ở cả 15 kỷ, lệch nhau thì **chỗ lệch là chỗ hỏng**. ⚠️ Nó đọc `BUILDING_SCALE` THẲNG TỪ MÃ NGUỒN `sceneGraph.js` (hằng số ấy không export) — bản đầu chép tay `0.86` thay vì `1.3` và đếm được 3 bệ thay vì 31, in ra một bảng 15 dòng trông hoàn toàn bình thường; thứ bắt được là đúng phép đối chiếu này |
| `node scripts/city-preview.mjs --era 7 --bench 120` | **chấm hiệu năng MỘT cảnh**: frame time P50/P95 ở khung ỔN ĐỊNH và ở khung DỰNG LẠI BÓNG (hai câu hỏi khác nhau, in riêng), số tam giác + lệnh vẽ đọc từ `renderer.info`, DPR thật, cỡ bản đồ bóng, số shader/geometry/texture. Thêm `--gpu` để dùng card thật (bắt buộc trên máy Đàm), `--no-shadow` để tách "vật liệu tối" khỏi "chi phí bóng" |
| `bash scripts/bench-macbook.sh --thu` | **CHẠY CÁI NÀY TRƯỚC** — thử đúng 1 cảnh (~20 giây), in ĐẠT/HỎNG + tên card đồ hoạ |
| `bash scripts/bench-macbook.sh` | **ĐO TRÊN MACBOOK THẬT** — ma trận 4 kỷ × 3 giờ × 2 góc = 24 cảnh ở **1100×700** + 1 cảnh **1600×1000**, 120 khung mỗi cảnh, ghi ra `.city-preview/bench-macbook.txt`. Kiểm mã thoát từng cảnh, đếm N/24, DỪNG NGAY nếu card là SwiftShader |

⚠️ **Bảng `[stats]` của `--bench` in ra BỐN cột, và đọc nhầm cột là ra kết luận sai.**
`trong cảnh: thành phố` · `nền (trời+núi)` · `trong cảnh: tổng` · `đã vẽ (sau khi cắt)`.
- Hỏi *"GPU vẽ bao nhiêu mỗi khung"* → đọc **tổng**. Hỏi *"kỷ nào nặng / xây thêm nhà có nặng
  không"* → đọc **thành phố**. Phần nền là một **HẰNG SỐ 44.126 tam giác ở cả 15 kỷ**, đọc số tổng
  để so kỷ thì nó pha loãng chênh lệch thật **1,43 lần** xuống còn **1,16 lần** (vòng 2 Performance
  Gate, đúng hình dạng `TECH_DEBT #22`). Tách theo **nhãn gắn lúc tạo khối**, không đoán bằng màu.
- ⚠️ Hai cột cuối **KHÔNG buộc bằng nhau**, và lệch nhau là ĐÚNG: `renderer.info` đếm SAU khi three
  cắt bỏ khối ngoài khung hình. Hôm nay chúng luôn bằng nhau vì cả cảnh chỉ có 7 khối lớn nằm ôm
  lấy camera hoặc ở gốc toạ độ (đã đo ở mọi mức zoom) — ngày nào tách công trình thành nhiều khối
  thì chúng lệch. `sceneStats.test.js` khoá QUAN HỆ `đã vẽ ≤ trong cảnh`, **không** khoá "bằng nhau".
- Tháng 8/2026 con số HUD từng được DỰ ĐOÁN bằng công thức riêng và lệch **56%** (báo 34.622, máy vẽ
  78.748) suốt từ Phase 9A vì chưa ai đặt nó cạnh sự thật. Nay là một phép ĐẾM trên chính cảnh.
⚠️ **Số FPS đo trong hộp cát dựng ảnh là VÔ NGHĨA**: ở đó WebGL chạy bằng SwiftShader (tô hình bằng
CPU), ~2,4 giây/khung — sai ba bậc so với GPU thật VÀ sai cả hình dạng chi phí. Dòng
`[bench] máy đồ hoạ=...` tồn tại để bảng kết quả tự khai nó được đo bằng gì; thấy chữ "SwiftShader"
hay "Software" thì vứt phần thời gian, chỉ giữ các con số **không phụ thuộc máy** (tam giác, lệnh
vẽ, shader, cỡ bản đồ bóng).

⚠️ **`--sweep` mà không `sweep-score` thì mới đi được nửa đường**: mắt chỉ so được các ô KỀ NHAU,
nên hai lỗi nặng nhất từng lọt qua đều là hai ô nằm ở HAI ĐẦU bảng (bình minh ↔ hoàng hôn ở Phase
3Y; kỷ 12 ↔ 13 ở `TECH_DEBT #18`). Máy so được cả 105 cặp.
⚠️ Bản quét đã truyền `--hours` thì **đồng hồ quyết bảng màu, `--theme` chỉ đổi khung ngoài** —
nội dung 3D của theme sáng và tối GIỐNG HỆT nhau, đừng chạy hai lần rồi đếm thành hai lượt quét.

## Quy tắc Tailwind: KHÔNG chồng lớp cùng thuộc tính lên một component có sẵn "size"

⚠️ **Bài học 2026-08-13 (Phase 4E), đã trả giá một lần và suýt trả lần hai.** Dự án KHÔNG cài
`tailwind-merge`. Khi một component đã tự khai lớp kích thước (ví dụ `ActionButton` với
`sizeMap.default = 'px-7 py-3.5 text-lg font-bold …'`) mà nơi gọi truyền thêm `px-2.5 text-[11px]`
qua `className`, thì **lớp nào thắng do THỨ TỰ TRONG BẢNG KIỂU sinh ra quyết định, không phải thứ
tự viết trong chuỗi**. Ở ca thật: lớp truyền thêm THUA, nút chạy `font-size: 18px` + `padding:
28px` trong một khung 186px ⇒ chữ bị xén — mà build xanh, lint xanh, không có gì báo động.

- ✅ **Đúng**: dùng prop `size` (thêm một mục vào `sizeMap` nếu cần) — `sizeMap[size] ?? sizeMap
  .default` chỉ phát ra MỘT bộ nên không có gì để đánh nhau.
- ✅ `className` chỉ nên chứa lớp KHÔNG đụng hàng với `sizeMap`: `min-w-0 w-full`, màu, bo góc…
- ❌ Đừng truyền `px-…`/`py-…`/`text-<cỡ>`/`font-…`/`leading-…`/`whitespace-…` qua `className`.
- Có lưới tự động: `src/components/actionButtonSizing.test.js` (đọc mã nguồn, cả 3 bài đã được
  thử-cho-đỏ). Kiểm bằng mắt/bằng số: `node scripts/shot.mjs --phone --fit` và
  `node scripts/shot.mjs --phone --fit --el "<chữ trên nút>"` (in ra font-size/padding THẬT).

## Quy tắc chuyển động: BA NHỊP, và mọi ngoại lệ phải tự khai lý do

⚠️ **Bài học 2026-08-27.** Trước đó `initial`/`animate`/`transition` được khai RỜI RẠC ở hơn ba
mươi file — đo được **năm** thời lượng khác nhau (0,18 · 0,22 · 0,26 · 0,28 · 0,35 giây) và **bảy**
đường cong (`easeOut`, `[0.4,0,0.2,1]`, `[0.22,1,0.36,1]`, spring 200/300/360/380/420…). Mắt không
đọc ra "app này mượt"; nó đọc ra "mỗi chỗ một kiểu". Kèm theo, tuỳ chọn **Giảm chuyển động** của hệ
điều hành được xử lý bằng tay ở từng file với **ba tên biến khác nhau** (`reduceMotion`,
`shouldReduceMotion`, `prefersReducedMotion`) — tức "một luật ba mươi công thức", và nó hỏng lặng lẽ
ở đúng những chỗ người ta quên.

- ✅ **Đúng**: `const enterMotion = useEnterMotion();` rồi `<Motion.div {...enterMotion}>`.
  Ba nhịp ở `src/lib/motionPresets.js` — `enter` (thứ xuất hiện) · `press` (thứ bấm được) ·
  `reward` (phần thưởng và cột mốc). **Cả ba TỰ im khi bật Giảm chuyển động.**
- ❌ Đừng gõ lại `initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}` — đó chính là
  cái đã sinh ra năm thời lượng.
- ❌ Đừng thêm nhịp thứ tư. Hỏi trước: *"nó thật sự là một nhịp MỚI, hay chỉ là một chỗ đáng lẽ
  phải dùng `enter`?"* — gần như luôn là vế sau. `motionPresets.test.js` ĐẾM và sẽ đỏ.
- **Ngoại lệ thì đi qua GÁC, và phải kèm một dòng lý do.** Câu hỏi phân loại:
  ***"bỏ hẳn `animate` đi thì phần tử còn ở đúng chỗ của nó không?"***
  - CÒN → `useCustomMotion` (lớp phủ tối, đốm sáng, nhịp thở nền, pháo hoa) — bỏ hẳn.
  - KHÔNG → `useSnapMotion` (bề ngang cột, vị trí núm gạt, chiều dài thanh tiến độ, vòng đếm giờ)
    — giữ nguyên đích, chỉ bỏ QUÃNG ĐƯỜNG. ⚠️ Trả object rỗng ở những chỗ này là **vỡ bố cục**:
    cột phải khai bề ngang bằng chính `animate`, bỏ đi thì nó bung ra chiếm cả màn hình.
- **Hai chỗ CỐ Ý đứng ngoài, đừng "dọn" chúng:**
  - `src/components/city/render3d/` — chuyển động thành phố 3D là một hệ khác hẳn (three.js,
    không phải framer-motion).
  - `ActionButton` (`shared/ActionButton.jsx`) — cú lún `whileTap y:4` BẰNG ĐÚNG chiều dày vạch bóng
    đặc bên dưới nó; `actionButtonPress.test.js` khoá cứng quan hệ ấy và cấm `scale` ở
    `whileHover`. Một nhịp `press` dùng `scale` sẽ phá cả hai. Nó vẫn được gác Giảm chuyển động
    bằng một phép trải ghi đè đặt SAU hai dòng đó.
- Danh sách hiện SO LE vẫn là nhịp `enter`, chỉ lệch giờ — dùng `withDelay(enterMotion, i * 0.03)`
  (hàm THUẦN nên gọi được trong `.map()`, và nó tự giữ lời hứa Giảm chuyển động). Đừng khai một
  `initial`/`animate` riêng chỉ để cài được một con số `delay`.
- **HAI lưới tự động, canh hai thứ khác nhau — cần cả hai:**
  - `src/lib/motionPresets.test.js` (7 bài) — ba nhịp có ĐÚNG không.
  - `src/lib/motionCoverage.test.js` (2 bài) — cả app có DÙNG chúng không. Nó đếm khai báo rời
    rạc ở từng file rồi so với một BẢNG NGOẠI LỆ tường minh; file ngoài bảng phải bằng 0, và
    file trong bảng mà dọn bớt rồi thì phải HẠ số xuống (nếu không, phần dư thành chỗ trống
    miễn phí cho lần trôi sau). Thêm một dòng vào bảng ấy là một QUYẾT ĐỊNH, không phải một
    thao tác dọn dẹp.
- Đo tiêu chí nghiệm thu: `npm run build && node scripts/motion-still.mjs` — bấm chuyển tab rồi
  đếm điểm ảnh lệch giữa hai khung hình cách nhau 90ms, chạy CẢ HAI chế độ (một con số 0 chỉ có
  nghĩa khi chế độ thường ra một con số khác 0).

## Quy tắc đặt tên

- **Component React** (`.jsx`) → PascalCase, tên file = tên component (`PomodoroEngine.jsx` export
  `PomodoroEngine`).
- **File logic thuần/hook/lib** (`.js`) → camelCase (`gameMath.js`, `useTimer.js`, `syncService.js`).
- **Test** → luôn cùng tên file nguồn + hậu tố `.test.js` (`guard.js` → `guard.test.js`), đặt CẠNH
  file nguồn (trừ `api/`, xem quy tắc test ở trên).
- **Hằng số cấp module** → SCREAMING_SNAKE_CASE (`XP_FACTOR_HARD_CAP`, `COACH_MIN_SAMPLE`).
- **Route API** → tên file = tên endpoint, camelCase hoặc kebab-case ngắn gọn khớp URL
  (`coach-digest.js` → `/api/coach-digest`).

## `docs/` — kho tri thức TÁCH KHỎI `CLAUDE.md` (quy ước 2026-09-06)

⚠️ **Vì sao có thư mục này.** `CLAUDE.md` được harness **TỰ NẠP 100%** vào mỗi phiên AI, nên mọi
chữ nằm trong đó bị nhân với số phiên — kể cả phiên chẳng liên quan. Ngày 2026-09-06 nó đã phình
tới **190.700 token = 95% cửa sổ 200k**. Cách chữa **duy nhất** là tách file; một câu quy tắc
("chỉ `grep`, đừng đọc trọn") thì không thi hành được vì AI không kịp quyết định gì.

| File | Nội dung | Cách dùng |
|---|---|---|
| `docs/LESSONS_3D.md` | 89 bài học cấp 1 + 96 mục "KÈM THEO" về mỹ thuật thành phố 3D (261.236 ký tự ≈ 152k token) | **`grep`, KHÔNG đọc trọn**; có mục lục 89 dòng ở đầu |
| `docs/AI_COACH.md` | Chi tiết Gemini · chuỗi model · `tier:'deep'` · lưới chống-bịa · CoachChat/Offline/Nudge · `coach-digest` | `grep` khi sửa AI Coach |
| **`docs/TECH_DEBT_3D.md`** | *(ADR-075)* 49 open 3D-city debts (3 closed in round 47, ADR-087) — split by SUBSYSTEM, not by status; the 3D city's art was unlocked on 2026-09-08, so these are live work again (ADR-007 still locks positions) | khi 3D được mở khoá |
| **`docs/UI_INVARIANTS.md`** | *(ADR-075)* Bất biến giao diện có test canh | trước MỌI thay đổi `src/components/` |
| **`docs/GOVERNANCE.md`** | *(ADR-073; tiếng Anh từ ADR-074)* Nguyên văn PROJECT GOVERNANCE PROTOCOL + AI ENGINEERING PLAYBOOK: bảng "loại thay đổi → tài liệu phải sửa" · Definition of Done · quy trình 7 giai đoạn · **mẫu TECHNICAL ADVISOR REPORT 11 mục** | mở khi làm task đáng kể / cần mẫu báo cáo |
| **`docs/OPERATIONS.md`** | *(ADR-073; tiếng Anh từ ADR-074)* Nguyên văn hạ tầng: Vercel 12 Serverless Functions · sync CAS/`version` + bản vá C1 · Web Push iPhone · 4 cái bẫy Electron tray · quy trình deploy · MCP giữ cái nào | mở khi đụng sync/deploy/`api/`/push/tray |
| `docs/archive/` | *(expanded 2026-09-06, ADR-075)* Frozen history — **`CHANGELOG_upto_2026-08.md`** · **`BAN_GIAO_2026-09.md`** · `BAN_GIAO_ARCHIVE_2026-08-24.md` **+ `_part2.md`** (split: the single file was 141% of a 200k window) · `START_HERE_LOG_2026-09-06.md` (rounds 20–33 + 3D city detail) · **`TECH_DEBT_CLOSED_2026-09-06.md`** (40 closed entries, verbatim) · **`ADR_ARCHIVE_001-050.md`** (50 oldest ADRs, verbatim) | history lookup only — `grep` / `--map`, never `cat` |

⚠️ **Archive rule (ADR-075)**: closed knowledge is FROZEN into `docs/archive/`, never deleted, and the
active file keeps a one-line index (number + title) pointing at it. A closed `TECH_DEBT` entry or a
superseded ADR is consulted rarely; keeping it in the active file made every `grep` pay for it.
Reopening something means moving it back out of the archive — never duplicating it.

**Quy tắc thêm tri thức mới (bắt buộc):**
1. Bài học về mỹ thuật 3D → viết vào `docs/LESSONS_3D.md`, **không** viết vào `CLAUDE.md`.
2. Chi tiết AI Coach → `docs/AI_COACH.md`.
3. Chỉ khi tri thức ấy **đổi một QUY TẮC** thì mới thêm MỘT DÒNG trỏ ở `CLAUDE.md`.
4. Chi tiết hạ tầng/vận hành → `docs/OPERATIONS.md`; quy trình/quản trị → `docs/GOVERNANCE.md`.
5. **NGÔN NGỮ (ADR-074, 2026-09-06)**: `CLAUDE.md` · `START_HERE.md` · `PHASE_RULES.md` ·
   `AGENTS.md` · `docs/GOVERNANCE.md` · `docs/OPERATIONS.md` viết **TIẾNG ANH** (tiếng Việt tốn
   ~2,3 lần token cho cùng một ý). Kho tra cứu: phần cũ giữ tiếng Việt, phần **MỚI viết tiếng Anh**.
   **Báo cáo cho Đàm: tiếng Việt.** Bảng ranh giới đầy đủ ở `CLAUDE.md` §LANGUAGE RULE.
6. ⚠️ **CÁC CỔNG CHẠY BẰNG TỰ PHÁT HIỆN, KHÔNG BẰNG DANH SÁCH** *(ADR-076)*: `discoverDocs()` quét
   cả cây, `classify()` gán lớp theo ĐƯỜNG DẪN — `docs/archive/**` = archive · 4 file tự-nạp =
   autoloaded · log chỉ-ghi-thêm = journal · **còn lại = active**. Nhờ vậy **một file do phiên sau
   tạo ra đã bị quản trước cả khi nó tồn tại**, không cần ai nhớ khai báo. (Bằng chứng cần cơ chế
   này: ba archive tạo ngay trong ngày 2026-09-06 đã lọt ra ngoài danh sách viết tay.)
7. **SÁU CỔNG CANH THẬT** (`scripts/docBudget.test.js`, chạy trong `npm test`; mỗi cổng đều đã qua
   phép phá — không cổng nào là lời hứa):
   · **Trần ký tự** file tự-nạp: `CLAUDE.md` ≤ 16.000 · `START_HERE.md` ≤ 16.000 ·
     `PHASE_RULES.md` ≤ 8.000 · `AGENTS.md` ≤ 3.500.
   · **Ngôn ngữ**: một ĐOẠN tiếng Việt (≥200 ký tự, >8% ký tự có dấu) trong file tự-nạp = ĐỎ.
     ⚠️ Đo theo ĐOẠN, không theo toàn file — bản đầu đo toàn file và không nổ khi thử phá.
   · **Quy tắc canonical** *(ADR-075)*: không file tự-nạp nào được nhắc lại quy tắc mà file khác sở
     hữu. Đây là lỗi đã xảy ra thật: `START_HERE.md` từng ghi luật gộp `main` NGƯỢC với `CLAUDE.md`.
   · **Con trỏ** *(ADR-075)*: mọi tham chiếu `.md` trong file tự-nạp phải tồn tại (trừ các file nằm
     ở thư mục memory trên máy Đàm, đã khai trong `EXTERNAL_DOCS`).
   · **Trần cửa sổ ngữ cảnh** *(ADR-075)*: không file tra cứu nào được vượt 200.000 token ước tính.
     Vượt = phải TÁCH, không được nới trần.
   · **Xoay vòng log chỉ-ghi-thêm** *(ADR-075, mở rộng ở ADR-076)*: `BAN_GIAO.md` · `CHANGELOG.md` ·
     `TECH_DEBT.md` ≤ 120.000 ký tự · `ARCHITECTURE_DECISIONS.md` ≤ 250.000. **Cổng đỏ thì tự chữa:**
     `node scripts/doc-budget.mjs --rotate <file>` chuyển mục cũ sang `docs/archive/` nguyên văn. Vượt = phải
     chuyển mục cũ nhất sang `docs/archive/` (đúng `PHASE_RULES.md` §5), không được nới trần.
   Kiểm: **`node scripts/doc-budget.mjs`**. ⚠️ Đo bằng **ký tự Unicode (JS `String.length`)**, KHÔNG
   bằng `wc -c` (thổi phồng ~21%) và không bằng `len()` của Python (emoji ngoài BMP lệch). Hệ số:
   VI **1,723** ký tự/token (đo được) · EN **4,0** (ước lượng, chưa đo).
8. ❌ **CẤM `cat` kho tra cứu**: `TECH_DEBT.md` (250k token = 125% cửa sổ 200k) ·
   `ARCHITECTURE_DECISIONS.md` (223k) · `CHANGELOG.md` (154k) · `docs/LESSONS_3D.md` (152k) ·
   `BAN_GIAO.md` (134k, chỉ `head -60`) · `PERFORMANCE.md` (98k). Dùng `grep -n`, `sed -n 'A,Bp'`,
   hoặc `node scripts/doc-budget.mjs --map <file>` để lấy mục lục + khoảng dòng.

### GPT regional presentation (2026-10-25)
`v2/src/gpt/world.js` composes the unified map-led city, reference/context models and earned facts.
It opens in City with one preview/progress control; no separate future or parcel sample route. `art.js` owns the authorized
Chua Cau site projection and commerce clock; `heritage.js` draws ten source-linked choices.
`engine/stats.js::journalEntries` filters shared records; `ui/StatsView.jsx` bounds displayed rows.
Focus mounts no renderer. See ADR-105/106 and `v2/DESIGN.md` for the data boundary.

### Real parcel placement (2026-10-25)
`v2/src/engine/parcels.js` + `parcels.test.js`: version-1 physical profiles, district street axes,
collision and frontage candidates, shared river sites, legacy reservation cells. `city.js` owns
versioned event replay and reference-counted reservation release. `useTimerApp.js` passes explicit
sites to the shared command. `docs/HOI_AN_PARCELS.md` records dated imagery and primary sources.
`gpt/art.js::parcelPostcardCity` supplies read-only validation imagery using the real parcel geometry.


### Versioned map references (2026-10-27, ADR-108)
`v2/src/engine/hoian-map.json`: dated public OSM road, monument and building-envelope snapshot
with source/license metadata. Building envelopes are separately lazy-loaded from
`v2/src/gpt/hoian-buildings.json`, keeping heavy context out of the engine/Focus.
`hoianMap.js`: pure projection/reference lookup, frozen-version site derivation and render-only
street corridor/clearance helpers. `parcels.js::mappedCandidates`: opt-in fixed monument addresses, without changing
the version1 allocator. `gpt/world.js::regionalCity`: one read-only context composition preserving
earned objects. `GptScene::buildMappedLandscape`: roads, interpreted water and capped static houses.
Source/date limits and expansion backlog are in `docs/HOI_AN_PARCELS.md`.

### Polygon-native mapped context (2026-11-15)
`v2/src/gpt/footprints.js` owns render-only road/lot polygon differences, source-outline lookup and
polygon wall/roof/court generation. `footprints.test.js` protects concave-boundary containment,
source record immutability and corridor/occupied-lot exclusion. It uses polygon-clipping0.15.7;
heavy outline data and geometry remain lazy in the GPT city renderer. No command/allocator import.

### GPT riverfront (2026-12-29)
`v2/src/gpt/riverside.js` derives the shoreline, placements and shared materials. It uses
`anHoiBridge.js`, `riverBoats.js`, `riverGarden.js` and `anHoiStreet.js` to build local designs
through `riverGeometry.js`. The street module owns the illustrative southern shopfronts,
their clearance, quay lamps, bollards and palms. All six modules load with GptScene only.

### GPT old town (2026-12-30)
Under `v2/src/gpt/`, `oldTownViews.js` supplies street frames and source links to the inspector.
The lazy renderer uses `oldTownFacades.js` for recessed bays and the joinery atlas,
`oldTownSurfaces.js` for packed blocks, contact shading and tile materials,
`oldTownLanterns.js` for eave and street lighting, `oldTownLandscape.js` for the planted
backdrop and `oldTownStreet.js` for sidewalk trees and frontage objects.
