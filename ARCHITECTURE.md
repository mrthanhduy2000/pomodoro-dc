# Kiến trúc — Pomodoro DC

> Bức tranh LỚN: các mảnh ghép nào tồn tại, chúng nói chuyện với nhau ra sao, và VÌ SAO lại chia
> lớp thế này. Muốn biết "file X nằm ở đâu" → xem `PROJECT_STRUCTURE.md`. Muốn biết quy tắc cấm/
> chi tiết kỹ thuật từng tính năng → `docs/OPERATIONS.md` (hạ tầng) · `docs/AI_COACH.md` (Coach). Lịch sử "đã làm gì, khi nào" → `BAN_GIAO.md`.
> Muốn hiểu sâu VÌ SAO một quyết định cụ thể được chọn (phương án nào bị loại, trade-off gì) →
> `ARCHITECTURE_DECISIONS.md`. Nợ kỹ thuật đã biết → `TECH_DEBT.md`.

## 1. Bức tranh tổng thể

```
┌─────────────┐        ┌──────────────────┐        ┌─────────────────┐
│   iPhone     │        │   Mac (Web)       │        │  Mac (Electron)  │
│  (Safari/PWA)│        │   pomodoro-dc.    │        │  menu bar/tray   │
│              │        │   vercel.app      │        │  (mở URL Vercel) │
└──────┬───────┘        └────────┬─────────┘        └────────┬────────┘
       │  cùng 1 web app (React + Vite), khác cách mở màn hình│
       └──────────────────────────┬──────────────────────────┘
                                   │
                     Zustand store (gameStore.js) + localStorage
                                   │
                    syncService.js — "First Action Wins"
                                   │
                          ┌────────▼────────┐
                          │    Supabase      │  bảng game_state (version tăng
                          │  (Postgres free)  │  bởi trigger), timer_live (tray)
                          └────────┬─────────┘
                                   │ webhook UPDATE timer_live
                                   ▼
                        api/push/dispatch.js (Vercel)
                                   │
                          Web Push → trình duyệt
```

Mọi thiết bị chạy CHUNG một bản web (không có logic riêng cho Electron/iPhone) — khác biệt duy
nhất là Electron mở app trong khung tray thay vì tab trình duyệt, và tự đọc thêm bảng `timer_live`
để hiện đếm ngược trên menu bar. ⚠️ **(ADR-072, 2026-09-06)** Supabase Realtime là đường đọc CHÍNH
(độ trễ thấp) nhưng KHÔNG PHẢI nguồn duy nhất — kênh WebSocket có thể ngắt lặng lẽ (Mac ngủ/thức,
đổi WiFi) mà không phát lại sự kiện đã lỡ. `electron/main.js` có 2 lưới an toàn tự chữa, không phụ
thuộc trạng thái kênh: poll REST định kỳ mỗi 5 giây + đọc lại ngay khi `powerMonitor` báo Mac vừa
thức dậy — cùng một hàm `applyTimerLiveUpdate` xử lý cả nhánh realtime lẫn nhánh poll (đừng thêm
nhánh cập nhật `timerData` nào bỏ qua hàm này).

## 2. Vì sao đồng bộ là "First Action Wins" (không phải "ai ghi cuối thắng")

**Vấn đề cũ**: mỗi thiết bị tự ghi `updated_at` bằng đồng hồ của chính nó khi đẩy dữ liệu lên
Supabase. Máy nào đẩy tới đích SAU CÙNG sẽ đè lên máy kia, bất kể ai thao tác trước — đúng 2 máy
mở cùng lúc là ăn may, có thể mất dữ liệu thật (đã xảy ra 2026-07-11, xem `BAN_GIAO.md`).

**Cách sửa**: cột `version` (integer) trên bảng `game_state`, tăng bởi TRIGGER PHÍA SERVER
(`supabase/game_state_version.sql`) — không phụ thuộc đồng hồ máy khách. Mỗi lần ghi,
`syncService.js` gửi kèm điều kiện `.eq('version', expectedVersion)` (compare-and-swap):

- Ghi THÀNH CÔNG (version khớp) → máy đó thắng, version tăng lên 1.
- Ghi BỊ TỪ CHỐI (0 dòng khớp, vì máy khác đã ghi trước) → máy đó THUA, phải tự `pullFromCloud()`
  nhận lại bản đã thắng — TUYỆT ĐỐI không được ép ghi đè.

Nhờ vậy thứ tự "ai thao tác trước" được máy chủ phân xử chính xác tuyệt đối, không phải suy đoán
qua cờ `isRunning` như cách cũ (đã gỡ).

**Bốn lưới an toàn quanh cơ chế đó (bản vá C1, 2026-07-17)** — vá đúng các đường có thể mất dữ
liệu mà bản thân CAS không đỡ được:

- **Flush khi rời app**: mọi thay đổi đi qua debounce 5 giây; rời app trong 5 giây đó thì trên iOS
  tab bị đóng băng nên timer KHÔNG bao giờ nổ. Nay `visibilitychange → hidden` và `pagehide` đẩy
  ngay — nhưng CHỈ khi thật sự còn thay đổi đang chờ (không ghi mù mỗi lần ẩn app).
- **Không cho state trắng đè cloud**: `hasMeaningfulState()` (thuần, export để test) nhận diện
  state "có tài sản thật" (history / sessionsCompleted / totalEXP / prestige.count). Local trắng
  mà cloud có dữ liệu → NHẬN lại cloud, không đẩy. Local có dữ liệu thật → vẫn đẩy như cũ, vì đó
  chính là đường hồi phục cho thay đổi offline chưa kịp đẩy.
- **Đường ghi không-CAS được bịt**: nhánh "chưa biết version" (`known < 0`) trước đây upsert thẳng.
  Nay đọc cloud trước; cloud có dữ liệu → nhận về; đọc lỗi → hoãn ghi (fail-safe, không ghi mù).
- **Thiếu cột `version` báo to**: lỗi Postgres `42703` lúc khởi động → `console.error` chỉ đích danh
  `supabase/game_state_version.sql`, thay vì để sync chết âm thầm.

Giới hạn CÒN LẠI (có chủ đích, không phải bỏ sót): hai máy sửa các trường KHÁC NHAU khi đang
offline thì máy thua vẫn mất phần của mình — vá thật cần merge theo trường, thuộc giai đoạn sau
(xem `TECH_DEBT.md` #8).

## 3. AI Coach — model-agnostic, tách "bộ não" khỏi "công cụ sinh chữ"

`src/engine/coach/` là toàn bộ phần THUẦN (test được, không phụ thuộc model nào cụ thể):

```
prompt.js ──┐
            ├─► guardedGenerate.js ─► cloudEngine.js ─► /api/coach (Gemini)
guard.js ───┘         ▲
                       │ dùng bởi CoachChat.jsx / CoachOffline.jsx / CoachNudge.jsx
```

- **prompt.js** — 2 prompt hệ thống ("Hỏi Coach" hội thoại 3 nhịp, "AI phân tích tổng thể" khung
  4 phần) + hàm dựng prompt từ bảng số liệu (`coachContext.js` cung cấp bảng đó).
- **guard.js** — LƯỚI CHỐNG-BỊA tất định (không phải AI): so khớp mọi con số model viết ra với
  bảng dữ liệu thật, cắt bỏ câu/dòng bịa. Đây là "tài sản quý nhất" của Coach — có bộ chấm điểm
  riêng (`eval.test.js`, ngưỡng BÁO NHẦM=0/BẮT≥90%, in điểm mỗi lần `npm test`).
- **guardedGenerate.js** — gói pipeline "gọi model → sanitize → chống chữ lạ → chống bịa số →
  cứu câu/cứu dòng" thành MỘT hàm dùng chung cho cả 3 lối vào Coach (trước 2026-07-12 mỗi nơi tự
  chép lại, dễ lệch khi sửa 1 chỗ quên chỗ kia).
- **cloudEngine.js** → gọi `api/coach.js` (server giữ `GEMINI_API_KEY`, không lộ ra client).

Vì toàn bộ prompt/guard/context là THUẦN LUẬT (không gọi AI), đổi nhà cung cấp model (đã từng đổi
từ Qwen on-device → Gemini đám mây) chỉ cần thay `cloudEngine.js`, không phải viết lại "bộ não".

## 4. Push notification — 2 đường dẫn, 1 nguồn nội dung

- **Đường chính (tức thời)**: Supabase Database Webhook bắn khi `timer_live` UPDATE (phiên hoàn
  thành) → `api/push/dispatch.js` gửi ngay.
- **Đường dự phòng**: `pg_cron` bên trong Supabase gọi lại `api/push/dispatch.js` mỗi 5 giây,
  phòng khi webhook bị lỡ (xem sự cố "cron.job_run_details phình 795MB", `BAN_GIAO.md`).
- **Nội dung thông báo** (title/body/tag) định nghĩa DUY NHẤT ở `src/engine/pushPayloads.js`,
  dùng chung bởi client (`src/lib/pushService.js`, dù server không đọc lại nội dung client gửi —
  chỉ validate có tồn tại) và server (`api/push/schedule.js`, `api/push/notify-now.js`).

## 5. Vercel Hobby: 12 Serverless Functions — vì sao `_lib`/`_tests` không bị tính

Vercel (preset "Other") coi MỌI file `.js` nằm trực tiếp trong `api/` là 1 Serverless Function,
TRỪ file/thư mục bắt đầu bằng `_`. Toàn bộ helper dùng chung (`api/_lib/`) và test (`api/_tests/`)
đặt trong thư mục có tiền tố `_` để KHÔNG bao giờ bị tính vào trần 12 — dù thêm hàng trăm file test
sau này cũng an toàn tuyệt đối, không cần nhớ danh sách trừ hao. Xem `docs/OPERATIONS.md` mục "Vercel
Hobby" để biết cách đếm lại khi thêm route mới.

## 6. Engine game thuần tách khỏi state

`src/engine/gameMath.js` + `constants.js` chứa TOÀN BỘ công thức (XP, streak, softcap, Wilson
lower bound...) — không đụng Zustand. `src/store/gameStore.js` chỉ gọi các hàm này và lưu kết
quả. Sửa công thức → sửa ở `gameMath.js`; đừng nhồi công thức mới thẳng vào action của store.

`gameStore.js` is ~2,900 lines after ADR-078 (it was ~6,000): the session-end computation is
`engine/sessionRewards.js` (`assembleSessionReward`, pure — clocks, calendar, settings and dice are
parameters) and ten helper clusters moved to `engine/` verbatim; `completeFocusSession` is a 15-line
wrapper. The note below is kept as history of WHY the split waited so long: — đây là
lựa chọn CÓ CHỦ Ý, không phải bỏ sót: audit 2026-07-12 xác nhận việc tách nhỏ store cần rất nhiều
test hành vi (XP/streak/mission tính sai sẽ không có gì tự động bắt được, vì app này không chạy
được E2E trên dev — xem `CLAUDE.md` §NEVER). Rủi ro tách nhỏ store hiện lớn hơn lợi ích "dễ đọc hơn" cho
một app 1 người dùng — xem đề xuất "lần refactor tiếp theo" ở nhật ký `BAN_GIAO.md` ngày 2026-07-12
nếu muốn làm tiếp, kèm điều kiện cần có trước khi làm an toàn.

### 6.1 Vòng lặp một phiên — hai đầu đều phải nói được "để làm gì"

```
        BEFORE / DURING                                AFTER (ending card)
   <CityPostcard> at the top of Focus (ADR-078)   camera on the same scaffold / the built building
   <SessionBrickStrip> above the ring            ProjectCard in <SessionRewardStory>
        │                                              │
   engine/sessionBrick.describeSessionBrick     engine/sessionBrick.describeSessionBrick
        (phase idle | running + progressRatio)         (phase landed + newlyBuiltIds/autoQueuedId)
        │                                              │
   "Phiên này đặt viên gạch 3/4 cho X"           "Viên gạch 3/4 đã đặt" / "X hoàn thành!"
```

(ADR-077) Both ends read the SAME `pickSessionProject` (queue head → auto-pick → none), so a session's
strip and its ending card always name the same building — `gameStore.sessionBrick.test.js` runs a
real `completeFocusSession` to prove it. There is no empty state: with an empty queue the store queues
the next project itself right before the queue advances (`autoQueueSessionProject`), and a finished
era says so in words.

⚠️ **Chỗ đặt là một quyết định kiến trúc, không phải chuyện thẩm mỹ**: `FocusRail` (cột phải) là
`hidden … lg:flex` — chỉ hiện trên màn rộng. Mọi thứ Đàm cần thấy hằng ngày phải nằm ở **cột giữa**,
vì anh làm việc chủ yếu trên iPhone.

### 6.2 Luồng "phiên vừa xong" — MỘT cái kết (ADR-068 → ADR-070)

```
useTimer.commitCompletedSession()
        │  (KHÔNG đổi — vẫn đồng bộ y như trước)
        ▼
gameStore.completeFocusSession()  ── ADR-078: `assembleSessionReward(...)` (engine, pure) → set(patch)
        │     · patch.ui.lootModalOpen = true NGAY LẬP TỨC  ("chuỗi thẻ đang chờ") · patch.ui.postcardFocusBpId
        │   ADR-070: MỌI phần thưởng đã đạt TỰ VÀO ở đây, không còn nút nào ở tầng giao diện —
        │     · autoQueueSessionProject ⇒ empty queue gets the next project (ADR-077) ⇒ queue advances one brick
        │     · tickDailyMissions (engine/missions.js) ⇒ rebuild from history WITH this session ⇒ +dailyBonusXP (trọn ngày)
        │     · autoClaimWeeklySteps       ⇒ mọi bước tuần đã đủ ⇒ +XP bước, +SP chuỗi ⇒ pendingReward.weeklySteps
        │     · evaluateRelicEvolutions    ⇒ đủ 20/50 phiên ≥25′ kể từ earnedAt ⇒ relicEvolutions+1 ⇒ pendingReward.relicsEvolved
        │     · wonderPassiveBuffs         ⇒ +XP/+EP/+combo/+XP phẳng của kỳ quan vào activeBuffs
        ▼
App.jsx <OverlayStack>
        │
        └─ <SessionRewardStory> — CHUỖI THẺ THƯỞNG sau MỌI phiên, và là CÁI KẾT DUY NHẤT
           (ADR-077: the 3.2-second «city moment» overlay that used to stand before it is gone —
            a finished building is the project card with every brick laid):
                 xp (+chip «+N EP») → THÀNH PHỐ (công trình nhích / "hàng chờ trống — chọn ngay")
                    → chuỗi (dải bảy ngày) → nhịp hôm nay → nhiệm vụ («Trọn ngày +N XP — đã cộng»)
                    → BƯỚC TUẦN vừa chốt → thử thách kỷ
                    → lên cấp (MỜI CHỌN ≤3 kỹ năng ngay tại chỗ — thẻ đứng yên chờ, "Để sau")
                    → bậc mới → di vật mới → DI VẬT LÊN BẬC → kỷ mới («Xem thành phố mới»)
                 chạm để lật · tự lật 2,6 s · "Bỏ qua" một chạm · thẻ cuối: Tiếp tục
                 luật thẻ: engine-thuần ở components/sessionRewardStory.js (không đọc store);
                 đầu vào dựng ở component từ engine/buildChoices · opportunities · rankLadder
                 └→ onDone (`finishStory`): closeLootModal() KHÔNG ĐIỀU KIỆN + dọn toast chuỗi thẻ đã
                    nói thay (nhiệm vụ vừa xong · lên cấp · di vật) + điều hướng nếu bấm nút trên thẻ
                    ("Chọn công trình ngay" → Hành trang › Công trình · "Xem thành phố mới" → Thành phố)

        Sau đó: di vật · thành tích · báo cáo tuần đến KÈM ⇒ THẺ trong <RewardToastHost>
                (đồng hồ toast DỪNG trong lúc chuỗi thẻ chạy)
```

⚠️ **ADR-070 (2026-09-06) gỡ `LootDropModal`** — không còn hộp thoại chi tiết, không còn `detail === 'loot'`,
không còn cổng `pendingEraChanged` giữ `pendingReward` lại. Chuỗi thẻ là người đọc DUY NHẤT của
`pendingReward` (`previewStage.test.js` đọc hai file chuỗi thẻ để canh bản giả). Một phiên có ĐÚNG MỘT
cái kết; tiếng mở rương / lên cấp / lên kỷ kêu MỘT lần.

**Luật của tầng này (ADR-010)**: trạng thái của một hoạt hoạ 3 giây **không phải dữ liệu** — nó là
vòng đời của một component. Store không biết gì về khoảnh khắc này, nên không có cờ nào có thể kẹt
ở trạng thái bật và chặn mất phần thưởng vĩnh viễn. Cổng **hỏng theo hướng MỞ**: phần thưởng hiện ra
TRỪ KHI khoảnh khắc đang thật sự chạy.

⚠️ **Lễ mừng thành phố chạy sau MỌI phiên, không chỉ khi hộp thoại mở.** Trước ADR-060 nó nằm trong
`RewardSequence` — component chỉ dựng khi hộp thoại phần thưởng bật — nên buộc cổng hộp thoại lại
mà quên tách nó ra sẽ **giết lễ mừng ở mọi phiên thường, trong im lặng**. Đúng cái bẫy ấy đã xảy ra
trong chính phiên viết ADR-060 và nay có test canh.

⚠️ **ADR-068 (2026-09-05) sửa MỘT NỬA luật này**: phiên thường không còn kết thúc bằng một thẻ toast
4 giây — nó kết thúc bằng `SessionRewardStory`, một chuỗi 3–6 thẻ toàn màn hình, mỗi thẻ một con
số, bỏ qua được bằng một chạm. Vế "chặn màn hình chỉ cho việc phải QUYẾT ĐỊNH" vẫn đúng cho mọi lớp
phủ ĐÒI quyết định; chuỗi thẻ là PHẦN THƯỞNG, và phần thưởng thì phải được nhìn thấy (luật peak-end).

### 6.2b Vòng NÂNG CẤP sau ADR-069 — đồng tiền duy nhất là PHIÊN

```
phiên xong ──► completeFocusSession
                 ├─ craftingQueue[*].sessionsRemaining −1   (KHÔNG đổi — tầng thành phố đọc y như cũ)
                 ├─ evaluateRankPromotion(history SAU phiên) ⇒ rankSystem[book]+1 · pendingReward.rankUp
                 ├─ describeCrisisQuest(history SAU phiên)   ⇒ qua ⇒ relics += successRelic · pendingReward.relicEarned
                 ├─ detectEraCrisis(EP) ⇒ openCrisisQuest(...)  (mở ở dạng MỀM: không deadline, không hộp thoại;
                 │                                               kỳ quan `longer_crisis_window` cộng giờ vào cửa sổ)
                 ├─ levelsGained ⇒ chuỗi thẻ MỜI CHỌN kỹ năng ⇒ unlockSkill ngay trong thẻ
                 ├─ ADR-070: autoClaimWeeklySteps · thưởng trọn ngày · evaluateRelicEvolutions — tự vào, kể ở thẻ
                 └─ ADR-070: kỳ quan = buff trục sống (`wonderPassiveBuffs`), không còn giá RP/tinh luyện/phạt

Hành trang › Công trình (BuildScreen)
   listNextProjects(era, buildings, queue) ─► "Khởi công" ─► startProject(bpId)
        · cổng còn lại: ô hàng chờ (CRAFT_QUEUE_SLOTS) · chưa xây · chưa trong hàng chờ · trùng tu có ô riêng
        · KHÔNG hỏi RP / nguyên liệu / tinh luyện  (ba cổng ấy chưa bao giờ đóng — TECH_DEBT #95, đã đóng)
        · ghi research.researched để thành tích/bảo tàng vẫn thấy "đã mở"
```

**Luật**: mọi hệ thăng tiến ĐỌC LỊCH SỬ thay vì đòi bấm nút — `engine/rankLadder.countQualifyingSessions`
là phép đếm DUY NHẤT cho "phiên ≥M′ trong N giờ gần đây" (bậc, thử thách kỷ, màn Tiến trình);
`engine/relicGrowth.countSessionsSince` là phép đếm DUY NHẤT cho "phiên ≥25′ kể từ lúc nhận di vật"
(ADR-070). Không còn nút Nhận/Chốt/Tiến hoá nào ở tầng giao diện: `DailyMissions` · `RelicInventory`
chỉ trả lời "còn bao xa". Không có
hạn ⇒ không có "trễ" ⇒ không có phạt; chưa đủ thì đợi phiên sau. ⚠️ Tài nguyên · RP · tinh luyện VẪN được
cộng vào store (không đổi state đồng bộ, không xoá thứ đã kiếm) nhưng **không còn cổng tiêu** — dữ liệu
ngủ, xem `TECH_DEBT #99`. ⚠️ Thành phố không biết có thay đổi nào: hình dạng `craftingQueue`/`buildings`/
`cityArchive` giữ nguyên từng byte, ADR-007 nguyên.

### 6.3 Phân tầng mức độ làm phiền (ADR-060)

Mọi phần thưởng của app đi qua **một** thẻ chung (`components/shared/RewardCard.jsx`) với **một**
thang độ hiếm bốn bậc (`engine/rewardTiers.js`). Cái quyết định nó hiện ra **thế nào** là câu hỏi
*"việc này có buộc Đàm phải QUYẾT ĐỊNH gì không?"*:

```
                    ui.* (store ghi y như cũ, KHÔNG đổi luật tính thưởng)
                                 │
        ┌────────────────────────┴────────────────────────┐
        │                                                 │
  CHẶN MÀN HÌNH (modal)                        TOAST GÓC MÀN HÌNH
  lên kỷ · thăng hoa ·                         engine/rewardFeed.buildRewardToasts()
  khủng hoảng kỷ · thảm hoạ                              │
        │                                        ≤3 thẻ + "và N phần thưởng khác"
  buộc phải quyết định gì đó                     tự tắt sau 4s · bấm → chi tiết
                                                         │
                                    phiên thường · di vật · thành tích ·
                                    nhiệm vụ ngày · lên cấp · danh xưng
```

⚠️ `rewardFeed.js` chỉ **ĐỌC** các trường `ui.*` mà store đã ghi sẵn — nó không đụng
`completeFocusSession` (hàm dài nhất dự án) và không đổi một con số thưởng nào. Đồng hồ 4 giây
**dừng** khi có hộp thoại chặn màn hình, nếu không nó cháy hết sau lưng lớp mờ.

⚠️ **KHÔNG CÒN NGOẠI LỆ NÀO (ADR-061).** Báo cáo tuần từng tự bật sáng thứ Hai. Nay nó chạy được
là nhờ **tách một trường gánh hai việc thành hai**: `lastWeeklyReportDate` = *đã MỜI* ·
`lastWeeklyReportSeenDate` = *đã XEM*.

```
sáng thứ Hai · chưa mời tuần này
        ▼
checkWeeklyReport()  ── ghi lastWeeklyReportDate = thứHai   (đã MỜI — mời đúng 1 lần/tuần)
        │              └─ bật ui.weeklyReportPending
        ▼
  một THẺ «Tuần mới» trong <RewardToastHost>   ─── hết 4 giây ──→ dismissWeeklyReportToast()
        │  (bấm vào)                                                  KHÔNG ghi ngày nào
        ▼                                                                    │
markWeeklyReportSeen() ── ghi lastWeeklyReportSeenDate = thứHai (đã XEM)     │
        │  + onNavigate({ tab: 'stats' })                                    ▼
        ▼                                                    lastWeeklyReportSeenDate KHÔNG đổi
  màn THỐNG KÊ — thẻ «Tôi có đang khá lên không?»              ⇒ weeklyReportUnseen vẫn TRUE
  (ADR-077: WeeklyReportModal đã xoá; Stats trả lời câu ấy)  ⇒ CHẤM trên tab Thống kê, KHÔNG hết hạn
                                                               (`attentionByTab` — cả desktop lẫn iPhone; từ vòng 42 mang cả LÝ DO thành chữ)
```

⚠️ **CÁI CHẤM LÀ LƯỚI AN TOÀN, VÀ NÓ PHẢI CĂNG Ở CẢ HAI NỀN TẢNG.** Toast tự tắt sau 4 giây nên
nó bị lỡ được; cái chấm thì đọc `lastWeeklyReportSeenDate` nên nó ở lại tới khi Đàm mở bản tổng
kết ra thật. **Trước ADR-061, nút mở báo cáo tuần chỉ tồn tại ở thanh bên desktop
(`hidden md:flex`)** — nghĩa là trên iPhone, hộp thoại tự bật không phải cách báo cáo *xuất hiện*
mà là cách nó *tồn tại*. Vì thế mục "Báo cáo tuần" trong menu "Thêm" là **điều kiện an toàn của cả
thay đổi**, không phải một tiện ích: thiếu nó thì lưới chỉ căng một bên, và bên hở lại đúng là
thiết bị Đàm dùng nhiều nhất. `rewardToastWiring.test.js` đòi cả lối vào lẫn cái chấm ở CẢ HAI.

⚠️ `ui.pendingReward.newlyBuiltIds` là trường **chỉ để hiển thị**: `ui` không nằm trong `partialize`
của store, nên nó không lên Supabase — không thêm một byte nào vào JSONB đang tranh chấp CAS
(xem mục 2).

## 7. Tầng lưu trữ (storage flow), database schema flow, và hướng phụ thuộc (dependency)

### 7.1 Storage — three independent layers

**Storage — 3 tầng độc lập, mỗi tầng một mục đích**: `localStorage` (bản sao tức thời, luôn có sẵn
kể cả offline) + Supabase `game_state` (bản đồng bộ đám mây, nguồn thật khi xung đột đa thiết bị)
+ file JSON export/import thủ công (bản sao lưu tay). Cả 3 đường ghi vào state sống đều PHẢI đi
qua đúng MỘT hàm `normalizePersistedGameState` (gameStore.js) — phễu an toàn duy nhất chống dữ
liệu hỏng/cũ/thiếu trường phá vỡ app. Xem `MIGRATION.md` cho lịch sử các lần schema version bump
(0→1→2→3) đi qua phễu này.

⚠️ **Ba danh sách trường được lưu, viết tay riêng biệt — sửa một chỗ phải sửa cả ba**: `partialize`
(gameStore → localStorage), `handleExport` (`ExportImport.jsx` → file backup JSON), và
`getExportableState` (`syncService.js` → gói đồng bộ Supabase). Không có nguồn chung nào ràng buộc
chúng khớp nhau, nên thêm một trường state mới mà chỉ sửa 1-2 chỗ sẽ tạo ra lỗi âm thầm kiểu "dữ
liệu có trên máy này nhưng không bao giờ sang máy kia". Xem `MIGRATION.md` mục schema 3→4 (thêm
`cityArchive`) làm ví dụ, và test tự động đối chiếu cả 3 nơi ở `gameStore.cityArchive.test.js`.

### 7.2 City archive and the "complete era" collection

**Bảo tàng Thành Phố (`cityArchive`) — tách "hiệu lực chơi" khỏi "dấu vết lịch sử"**: khi lên kỷ
mới, `pruneEraScopedBlueprintState` CẮT toàn bộ công trình kỷ cũ khỏi state đang chơi (luật cân
bằng, không đổi). Từ 2026-08-12, thứ bị cắt được GHI LẠI vào `cityArchive` để ghé thăm — chỉ để
NGẮM, không perk, không tài nguyên, không ảnh hưởng cân bằng. Hàm này được gọi ở 5 chỗ nhưng **chỉ
đúng một chỗ** (`completeFocusSession`, đường lên kỷ thật) được truyền `sealContext` để niêm phong;
4 chỗ còn lại (hydrate lúc nạp app, hoàn tác phiên, 2 nhánh dev) chạy đi chạy lại nên tuyệt đối
không được ghi vào bảo tàng. **Toạ độ thành phố KHÔNG được lưu** — `src/engine/cityLayout.js` suy
ra từ chính id công trình bằng băm tất định, xem ADR-007.

**Bảng sưu tập "trọn vẹn kỷ" — một lớp GHÉP THÊM, không sửa lớp có sẵn (2026-08-13)**:
`src/engine/cityCompletion.js` trả lời "kỷ này đã xây mấy trên mấy, còn thiếu cái nào", suy ra từ
`BLUEPRINT_CATALOG` + danh sách công trình. ⚠️ Nó **không** được nhét vào `listVisitableEras`
(`cityArchive.js`): hàm đó cố ý chỉ biết về BẢO TÀNG, tức quá khứ đã niêm phong, nên kỷ ĐANG chơi
luôn có `built: []` ở đó. Nhét state sống vào là kéo một tầng biết-hiện-tại vào một tầng cố ý chỉ
biết-quá-khứ. Thay vào đó `withEraCompletion(eras, { built, pending })` ghép ở NGOÀI, trong
`CityView.jsx` — nơi đã sẵn có tri thức "kỷ hiện tại lấy state sống, kỷ cũ lấy ảnh chụp". Đây là
"Composition over Duplication" áp cho tầng dữ liệu. Kết quả dùng chung cho cả thanh chuyển kỷ và
khung màn hình, nên hai chỗ không thể nói hai con số khác nhau.

**"Di sản dang dở" — công trình sống sót qua ranh giới kỷ (2026-08-13, ADR-011)**: trước đây
`pruneEraScopedBlueprintState` cắt SẠCH `craftingQueue` của kỷ cũ khi lên kỷ, nên khởi công sát ngày
lên kỷ là mất trắng tiến độ. Nay hàng đợi được `splitCraftingQueue` (`src/engine/eraLegacy.js`, thuần)
tách làm hai: mục của kỷ hiện tại (`active`) và mục của kỷ ĐÃ QUA (`legacy`) — cả hai đều được giữ,
cả hai đều xây tiếp bằng phiên tập trung. Khác biệt nằm ở **lúc hoàn thành**: `completeFocusSession`
gọi `pickLegacyCompletions(newlyBuilt, finalBook)`, và những gì thuộc kỷ cũ được ghi bổ sung vào
`cityArchive` (qua `mergeCityArchive` với `sealedAt: null` — giữ nguyên mốc niêm phong gốc) **thay vì**
vào `buildings`. Hệ quả cố ý: **không perk `BUILDING_EFFECTS`, không tài nguyên, 0 đơn vị cân bằng
thay đổi** — phần thưởng duy nhất là con số `4/5` nhích lên `5/5` và ngôi sao sáng lên.
⚠️ Ba chỗ dễ sai: (a) phải chấm theo **kỷ SAU phiên** (`finalBook`) chứ không phải kỷ trước — một
phiên có thể vừa xây xong vừa lên kỷ, và công trình của kỷ vừa rời khỏi thì đúng nghĩa là di sản.
(Đã ĐO 2026-08-13: ở ca ấy lần **niêm phong** cũng ghi công trình đó vào bảo tàng, nên đây là lưới
thứ hai chứ không phải lưới duy nhất — giá trị của `finalBook` là làm tầng di sản TỰ ĐỦ, không dựa
ngầm vào phạm vi quét của lần niêm phong. Ca mà nó là lưới duy nhất: xây xong ở phiên KHÔNG lên kỷ.)
(b) di sản **không chiếm ô hàng đợi** (`countActiveCrafting` chỉ đếm kỷ hiện tại), nếu không
một phần thưởng thuần lịch sử lại thành cái bẫy; (c) `withEraCompletion` phải truyền `pending` cho
**MỌI kỷ**, không riêng kỷ hiện tại — chặn lại thì bảng sưu tập ghi "chưa xây" ngay bên dưới cái
giàn giáo mà cảnh 3D đang dựng.

### 7.3 Crafting progress — one formula

**Tiến độ chế tạo có ĐÚNG MỘT công thức (2026-08-13)**: `describeCraftProgress`
(`src/engine/craftProgress.js`, thuần) là nơi DUY NHẤT quy `{ bpId, sessionsRemaining }` ra
`{ total, remaining, done, ratio, pct }`. `cityLayout.js` (để dựng giàn giáo cao dần) và
`BuildScreen.jsx` — qua `engine/buildChoices.describeQueue` — (để in "3/5 phiên") cùng gọi nó. ⚠️ Vì sao phải gom: trước đây hai nơi tự
chia lại, **lại tra hai bảng khác nhau** (`BUILDING_EFFECTS.sessionsToComplete` vs
`BLUEPRINT_META.sessionsToComplete`) và không kẹp biên ⇒ Xưởng in ra **"-4/2 phiên"**. Hai bảng
hiện khớp nhau 75/75 và có bài test canh cho khỏi lệch, nhưng "hiện đang khớp" không phải là một
bảo đảm — nên nơi đọc chỉ được có một. Bản vẽ lạ (`total === null`) thì **đừng in mẫu số**: "còn 3
phiên" vẫn là câu dùng được, "3/ phiên" thì không.

### 7.4 City rendering — abstract layout vs painter

**Luồng vẽ Thành Phố — bố cục TRỪU TƯỢNG tách khỏi cách vẽ (2026-08-12)**: một chiều, 3 chặng.
(1) `CityView.jsx` chọn NGUỒN dữ liệu — kỷ hiện tại lấy state sống, kỷ đã niêm phong lấy ảnh chụp
trong `cityArchive`; đây là chỗ dễ sai nhất cả màn hình. (2) `computeCityLayout` (engine thuần) trả
về **ô lưới `(x, y)`, không phải pixel** — cùng một bố cục dùng được cho mọi cách vẽ. ⚠️ Từ Phase 20
(ADR-066) nó **không còn tự biết đường và khu kỳ quan nằm đâu**: nó hỏi `city3d/cityPlan.js`
(`planIsRoad` · `planRoadCells` · `planWonderZone`) — một hàm THUẦN của **duy nhất `era`**. Nghĩa là
bộ xương khác nhau ở cả 15 kỷ mà bất biến ADR-007 vẫn đứng nguyên, vì `sessionCount`/`built` không
lọt được vào bản quy hoạch. Bố cục gồm
`buildings` (đã xây) · **`dwellings` (nhà dân)** · `props` (cảnh vật) · **`scaffolds` (đang xây)** ·
`ground`. `scaffolds` nhận
THẲNG shape của `craftingQueue` trong store (`{ bpId, sessionsRemaining }`) và tự quy ra tiến độ —
cố ý không bắt bên gọi tính sẵn, để hai màn hình (tab Thành Phố và lớp nền trang chủ) không thể
tính lệch nhau. Mỗi giàn giáo mang theo đủ ba thứ một màn hình cần để nói thành câu: `progress`
(vẽ hình), `remaining`/`total` (**còn bao xa** — số phiên, thứ hành động được), và `reward` (nhãn
đặc quyền sẽ mở khoá — **đi tới đó để làm gì**). ⚠️ Giàn giáo được đặt chỗ TRƯỚC khi sinh cảnh vật,
nếu không cây sẽ mọc giữa công trường.
**`dwellings` (Phase 7C, ADR-015)** là hàm THUẦN của `(kỷ, số công trình đã xây, số phiên)` — không
lưu byte nào vào state. Những ô đất trống (không phải đường, không thuộc 5 khu đất đã hứa cho kỳ
quan) chia ba khu **theo THỨ HẠNG trong danh sách ô** (6 ô đầu = trung tâm · 12 ô kế = khu dân cư ·
còn lại = ngoại vi), mỗi khu cho phép công năng và cỡ nhà riêng. ⚠️ Từ ADR-059 số ô đất trống đổi
theo kỷ (46 … 100 ô), nên phân khu phải hỏi THỨ HẠNG chứ không hỏi tỉ lệ phần trăm — hỏi tỉ lệ thì
một kỷ nhiều đất sẽ có 14 ô "trung tâm", tức cái gradient trung tâm→ngoại vi tan ra. Trần mật độ
neo vào `LEGACY_PLOT_COUNT = 30` để mạng đường đổi không lặng lẽ nhân đôi số nhà. Cứ 2 phiên (~50 phút) mọc thêm một căn, **mọc từ trong ra ngoài**, trần
mật độ tăng dần theo kỷ (17 căn kỷ 1 → 30 căn kỷ 15). ⚠️ Nhà dân cũng phải đặt chỗ TRƯỚC `deriveProps`
— cùng lý do với giàn giáo, và cùng kiểu hỏng im lặng (một cái cây mọc trong phòng khách). Nhà dân
đi qua **đúng** `buildBuildingSpec` như công trình thật, chỉ khác cờ `plain` (tắt chữ ký kiến trúc +
mô-típ) và mái `vernacularRoof` — nhờ vậy chúng thừa hưởng mái/vật liệu/tỉ lệ của kỷ mà không tranh
mất hình bóng của 5 kỳ quan.
### 7.5 Road network — three identity layers

**Mạng đường — BA tầng bản sắc, và một luật đối xứng giữ chúng không gãy (ADR-025 + ADR-058 + ADR-059)**:
`roadPlan.js` trả lời câu **Ô NÀO LÀ ĐƯỜNG** (hình dạng của cả mạng), `streetStyle.js` trả lời câu về
**MẶT CẮT NGANG** (rộng bao nhiêu, lát bằng gì, có bó vỉa/vỉa hè/vạch kẻ không), còn `networkStyle.js`
+ `roadPath.js` trả lời câu về **CHIỀU DỌC** (con đường có thẳng không, lượn kiểu gì).

⚠️ **Tầng thứ nhất là tầng MẠNH NHẤT, và nó ra đời sau cùng.** Trước ADR-059, `cityLayout.js` có một
hằng số `ROAD_CELLS` dựng từ bốn trục `x, y ∈ {0, 4, 8, 11}` — **một bàn cờ 80 ô dùng chung cho cả 15
kỷ**, từ Göbekli Tepe tới Dubai. ADR-058 đã cố chữa lời phàn nàn "đường trông như quy hoạch" bằng
cách cho tim đường lượn nhẹ BÊN TRONG ô của nó, và chữa sai chỗ: thứ mắt đọc ra là **hình dạng của
cả mạng**, không phải mép của một đoạn. Nay mỗi kỷ tự sinh lấy tập ô đường của mình bằng cách nối
các điểm mốc (5 khu kỳ quan · tâm · cửa ngõ) bằng những **cung cong**; hai cung cắt nhau ở đâu thì ở
đó có **giao lộ** — chữ T, chữ Y, ngã năm — thay vì 16 ngã tư vuông góc đều tăm tắp.

⚠️ **Luật sống còn của tầng thứ ba: độ lệch tim đường là thuộc tính của RANH GIỚI, không phải của Ô.**
Ô `(x,y)` và ô `(x+1,y)` cùng hỏi `boundaryBend(era, 'u', x+1, y)` cho chỗ giáp của chúng, nên chúng
**không thể** khai lệch nhau — không phải "rất khó lệch". Đây đúng phép `min` đối xứng mà ADR-031 đã
dùng để xoá bậc BỀ RỘNG ở Phase 12, áp lại cho ĐỘ LỆCH. Từ ADR-059, con số ấy còn **đọc thẳng từ một
ô nhớ duy nhất** (`crossings`, ghi ra lúc rasterise cung) chứ không sinh lại bằng nhiễu băm — nên
không còn cả khả năng hai công thức "tương đương" lệch nhau ở biên, và mỗi khúc lượn đều **đến từ
chính hình dạng con đường** chứ không từ một dãy số ngẫu nhiên.

⚠️ **Mạng đường của một kỷ KHÔNG được đổi theo tiến độ.** `city3d/terrain.js` san cao độ mặt đất theo
nó; cao độ mà nhúc nhích thì nhà đã xây sẽ lún hoặc nhô (ADR-007). Nên `buildRoadPlan` là hàm THUẦN
của DUY NHẤT `era`, có test khoá bằng cách gọi kèm dữ liệu rác. Đổi theo KỶ thì hoàn toàn được.

⚠️ **Một khối 2×2 toàn đường không phải một con đường — nó là một cái sân lát.** Mỗi cung được
rasterise độc lập, nên hai cung chạy gần song song cách nhau một ô sẽ tô kín cả dải giữa chúng (đo
trên bản nháp: 13/15 kỷ, và kỷ 13 có 92% số ô đường nằm trong một mảng như thế). `tiaMangDuong` bỏ
dần những ô vừa nằm trong mảng vừa bỏ đi được mà mạng vẫn liền — **trừ vành đai**, vì vành đai là
một cấu trúc có chủ đích chứ không phải sản phẩm phụ của hai cung chồng nhau.

⚠️ **Một nguồn duy nhất cho hai người đọc.** `buildRoadPaths(era, roadCells)` là chỗ DUY NHẤT dựng
ra tim đường; `terrainMesh.js` đặt mặt đường theo nó và `residents.js` đặt bàn chân cư dân theo nó
(qua `walkThrough`, trả về đúng dãy điểm mà mặt đường được dựng quanh). Nếu hai bên tự tính lấy thì
sẽ có ngày cư dân đi song song **bên cạnh** mặt đường — một lỗi mà không cổng số nào bắt được, vì
hai bên đều "đúng" theo công thức của riêng mình. Có bài test đối chiếu chéo đặt vị trí cư dân lên
tam giác mặt đường ĐÃ DỰNG.

⚠️ **Hình học tự ép đúng lịch sử.** Chỗ trống để lượn là `0,5 − nửa bề rộng − vỉa hè`, nên đường
càng rộng càng KHÔNG THỂ lượn. Lối mòn Göbekli Tepe (rộng 0,46 ô) còn 0,27 ô để lượn; đại lộ hiện
đại có vỉa hè rộng thì gần như không còn chỗ. Bảng chỉ khai **TỈ LỆ** của chỗ trống ấy, không khai
số ô — đúng luật Phase 7D (*một lời hứa nói về QUAN HỆ phải viết thành con số quan hệ*).

**Ba hạng đường, không phải hai.** `rankOfRoad(variant, tier)` là chỗ duy nhất quyết định hạng:
`ring` (vành đai, `tier` 1) · `avenue` · `lane`. Trước ADR-058 tham số này là một **boolean**, nên
36/80 ô vành đai (**45% cả mạng**) được dựng y hệt ngõ phố. Vành đai **không có vỉa hè và không có
vạch kẻ** — đó là sự thật đô thị (đường ĐI QUA chứ không phải đường ĐI DẠO), và cũng chính là thứ
cho nó một dáng riêng độc lập với bề rộng.

### 7.6 Props, ground covers, outskirts

**`props` (cảnh vật) — thảm thực vật có ngữ pháp riêng (Phase 8D, ADR-020/021)**: cùng khuôn ba
lớp với nhà cửa, chỉ khác trục. `city3d/floraStyle.js` là BẢNG (15 kỷ → loài + cỡ + mật độ + tầng
cây bụi + màu lá, mỗi dòng buộc vào `country` mà `eraStyle.js` đã khai); `city3d/flora.js` là THƯ
VIỆN HÌNH (7 loài); `propSpec.js` chỉ còn GHÉP. Luật chống-primitive nằm ở một câu: **tán là nhiều
thuỳ chồng lấn lệch tâm, không phải một khối lồi** — một khối lồi tất yếu cho viền trơn, một dải
sáng và đối xứng xoay hoàn hảo, ba tật không chữa được bằng cách tăng số cạnh. `palette3d.js` đọc
`leafHue`/`leafSat` từ bảng ấy y như cách nó đã đọc `roofColor` từ `eraStyle.js` — màu lá là thuộc
tính của LOÀI, không phải một lựa chọn hoà sắc.
⚠️ Chỗ đặt cảnh vật có **hai luật quan hệ, không phải hai con số**: (a) cảnh vật mọc thành **LÙM**
(tối đa 4 tâm lùm, vật sau có 7/10 khả năng bám vào một lùm sẵn có) và **lệch khỏi tâm ô** — mắt
người bắt lưới rất giỏi, vài vật thẳng hàng là lộ ra cái bàn cờ mà Phase 8C vừa tốn công xoá;
(b) **trần phủ xanh theo TỈ LỆ** với đất còn trống, và chính tỉ lệ ấy mang mật độ của kỷ. Một trần
đếm-số-cây tuyệt đối không nhìn thấy "còn chừa bao nhiêu đất" — đo ra thì 10/15 kỷ lấp kín 144/144
ô, tức mọi cơ chế phân bố đều thành vô nghĩa (ADR-021).
**`covers` (mảng phủ đất — §2-C, ADR-037)** trả lời một câu mà cả cây lẫn nhà đều không trả lời
được: *"phần đất KHÔNG xây nhà ở đây được dùng làm gì?"*. Đo trước khi làm: đất trơn chiếm **46,2%
khung hình ở 20 phiên** và vẫn **35,9% ở 80 phiên**. Thêm cây không chữa được — một cái cây là vật
NHỎ đứng giữa một ô RỘNG, và Phase 8D đã đo ra rằng ở thành phố trưởng thành lưới cảnh vật lấp kín
144/144 ô mà đất vẫn trống, vì *"có một cái cây trong ô"* ≠ *"ô ấy được dùng vào việc gì"*. Cùng
khuôn ba lớp lần thứ SÁU: `city3d/groundCoverStyle.js` là BẢNG (15 kỷ → bộ kiểu + `share` + `scale`
+ `enclose`, mỗi dòng buộc vào `country`), `city3d/groundCover.js` là THƯ VIỆN HÌNH (7 kiểu), còn
`propSpec.js`/`cityParts.js` chỉ ĐỌC.
**`outskirts` (vùng quê) — địa lý NGOÀI lưới, và đây là tầng đầu tiên KHÔNG nằm trong lưới 12×12
(VIỆC 1 «bỏ cái khay», 2026-08-19, ADR-038)**: `city3d/outskirts.js` rải cây/bụi/đá ra **ngoài**
lưới thành phố, mật độ tắt dần ra xa (`smoothstep`) nhân với một trường nhiễu tạo lùm; giống loài,
cỡ và tỉ lệ bụi **đọc thẳng từ `floraStyle.js`** — cố ý KHÔNG có bảng 15 kỷ riêng, vì hai bảng mật
độ sẽ trôi khỏi nhau và triệu chứng ("cây trong phố rậm mà cây ngoài phố thưa, ở đúng vài kỷ") rất
khó truy; có test khoá tương quan hạng giữa hai bên.
⚠️ **Điểm kiến trúc quan trọng nhất: đây là tầng ĐỊA LÝ, không phải tầng TIẾN ĐỘ.** `deriveOutskirts`
nhận đúng `{era, gridSize}` — không `built`, không `levels`, không `sessionCount`. Cây ngoại ô có từ
trước khi có thành phố và không mọc thêm khi Đàm xây xong một căn nhà; trộn nó vào `computeCityLayout`
là mời đúng cái bẫy *"một trường gánh hai việc"* đã cắn năm lần trong dự án này. Bất biến ấy được
khoá bằng một bài test **gọi kèm dữ liệu rác** và đòi kết quả y hệt lần gọi sạch.
⚠️ **Và nó KHÔNG vào `blockers`** (danh sách vật cản của camera cận cảnh): bộ hoạch định đường bay
chỉ biết CÔNG TRÌNH chứ không biết ĐỊA HÌNH, nên chặn cây mà không chặn quả đồi bên dưới là mua một
sự an toàn GIẢ — xem `TECH_DEBT #54`. Việc loại trừ ấy dùng một **nhãn tường minh** (`vungQue`) chứ
không dùng vị trí trong mảng, và có một bài test dựng cảnh THẬT rồi đòi mọi vật cản phải nằm trong
lưới (bản đầu không có bài này, và gỡ cái gác đi thì cả 891 bài vẫn xanh).
### 7.7 Setting, water, and worldYaw

**`settingStyle` (địa thế) — khuôn ba lớp lần thứ BẢY, và nó là bảng đầu tiên viết ra TRƯỚC khi có
hình (VIỆC 2 Bước A, 2026-08-19, ADR-039)**: `city3d/settingStyle.js` trả lời *"thành phố tiêu biểu
của nước ấy, thời ấy, nằm ở đâu và vì sao nằm ở đó?"* — `water` (không / sông / **khúc uốn** / kênh
đào / cửa sông / biển) · `side` (hướng mặt nước) · `ground` (thành phố ngồi thế nào so với nước) ·
`reach` · `width`. ⚠️ **Sáu kiểu nước, không phải ba**: mỗi kiểu là một HÌNH DẠNG khác hẳn, không
phải một sắc thái chữ nghĩa. `estuary` khác `sea` ở đúng một chuyện — **có bờ bên kia hay không**;
`meander` khác `river` ở TOPO — `river` chia khung hình làm hai nửa, còn `meander` thì nước BAO LẤY
đất và đẻ ra **một lối vào duy nhất** (đó chính là lý do Burg Eltz nằm ở đó). Với `meander`, `side`
vẫn giữ MỘT nghĩa (*"hướng có mặt nước"*) và nước phủ `side` cộng hai hướng kề — một luật về HÌNH
suy ra từ một hướng, không phải trường `side` gánh việc thứ hai.
Trục thứ hai `ground` là thứ tách 7 kỷ cùng khai `river` ra khỏi nhau; chỉ mỗi "có sông" thì chúng
sẽ ra bảy bức ảnh giống nhau.
⚠️ **Quan hệ với `outskirts` là MỘT CHIỀU: `settingStyle` → `setting` → `outskirts`.** Vùng quê đọc
dấu chân mặt nước để không trồng cây dưới nước; `outskirts.js` tuyệt đối không được khai hướng nước
rồi để bảng địa thế đọc ngược lại. Lý do là câu hỏi chuẩn của dự án — *"ngoài đời hai thứ này có
luôn đi cùng nhau không?"*: loài cây và hướng ra nước độc lập (Lisboa và Porto cùng cây cùng khí
hậu, quay ra nước hai hướng khác nhau). Hai chiều là cách hai bảng trôi khỏi nhau.
⚠️ **"Không có nước" là một câu trả lời, không phải một chỗ trống**: **đúng một** kỷ khai `none` —
Göbekli Tepe trên sống núi đá vôi không có nguồn nước thường xuyên, điều nổi tiếng nhất về nơi ấy —
và danh sách bị khoá bằng `assert.deepEqual(KHO, [1])` để cả hai chiều đổi đều phải qua mắt người.
⚠️ Kỷ 5 TỪNG nằm trong danh sách đó và **Đàm bác**: suối Elzbach uốn quanh mỏm đá Burg Eltz ba mặt,
và nước chắn ba phía CHÍNH LÀ câu trả lời cho *"vì sao lâu đài nằm ở đó"* — bỏ nó đi là bỏ mất câu
trả lời. Dòng ấy qua sạch 12 bài test rồi vẫn sai sự thật; thứ bắt được là Đàm ĐỌC.
Ba phép gác: `MAX_SEA_ERAS = 7` ("dưới một nửa" của 15, hiện dùng 3) · `MAX_SIDE_SPREAD = 2` — một
**QUAN HỆ** (hiệu giữa hướng đông nhất và hướng thưa nhất), không phải một mức tuyệt đối, vì một
mức tuyệt đối vừa **quá rộng** (bảng 6·3·2·2 dồn về một phía mà không hướng nào chạm 6) vừa **trôi
theo số kỷ**, đúng bẫy Phase 7D · và **nước phải nằm gọn trong địa hình** (`reach + width ≤
OUTSKIRT_REACH`, `import` thẳng hằng số ấy nên thu vùng quê lại là đỏ ngay). Mỗi phép gác có một
đối chứng bơm bảng hỏng vào để chứng minh nó còn răng.

**`setting` (HÌNH của địa thế) — mặt nước là chỗ MẶT ĐẤT THẤP HƠN một mặt phẳng (VIỆC 2 Bước B,
2026-08-19, ADR-040)**: `city3d/setting.js` biến bảng trên thành một **dấu chân** thuần —
`insetAt(u,v)` (lùi vào trong nước bao xa; âm là trên cạn) · `blendAt` (hệ số kéo mặt đất xuống) ·
`depthAt` · `bounds` (hộp bao tấm nước). `terrain.surfaceHeightAt` và `horizon.heightAt` gọi
`setting.hazXuongDay(dat, đáy, độ_trộn)` — **một phép khoét dùng chung**, vì hai tấm đất gặp nhau
khít ở `innerEdge` và chép công thức sang hai bên là mở lại đúng cái khe hở Phase 9A đã trả giá để
vá (có test đọc mã nguồn cấm chép, và test đo chỗ giáp ở cả 15 kỷ).
⚠️ **Hệ quả đẹp nhất: BỜ NƯỚC KHÔNG ĐƯỢC VẼ.** Nó LÀ chỗ mặt đất cắt mực nước, nên nó tự lượn theo
mọi gợn của địa hình, không bao giờ có bậc răng cưa, và tấm nước chỉ cần là **một hình chữ nhật
phẳng** ⇒ đúng **+1 lệnh vẽ**, đúng ràng buộc Đàm ra. Không có nguồn sáng mới, không texture, không
shader động — thứ làm mắt đọc ra "đây là nước" là *một mặt phẳng tuyệt đối giữa một mặt đất gợn* +
*màu nhạt dần vào bờ* (`WATER_TINT` theo KIỂU nước, không theo kỷ: kênh đào tù đọng thì đen, cửa
sông chịu triều thì đục, biển khơi thì lam sâu — sự thật vật lý về nước, không phải hoà sắc của kỷ).
⚠️ **Ba bất biến, cả ba đều có test đo chứ không chỉ có chú thích**: (1) nước chỉ HẠ mặt đất, không
bao giờ NÂNG (`Math.min`, và test bơm thẳng một cao độ −9 vào để chứng minh phép kiểm còn răng);
(2) **trong lưới 12×12 thì cao độ không đổi một phần nghìn nào** — ADR-007, giữ được nhờ mọi kỷ khai
`reach ≥ SHORE_BAND` **và** mép bờ gần chỉ được lượn RA XA (nhiễu 0..1, luôn CỘNG — một mép lượn
được cả hai chiều sẽ liếm vào lưới ở đúng một kỷ, một hạt giống, và làm một căn nhà lún mà không có
gì đỏ); (3) **mực nước nằm dưới MỌI cao độ đất khô của cả thế giới** — vành đất ngoài lưới gợn
±0,21 quanh −0,62 nên chỗ trũng nhất chạm −0,83, mực nước −0,92 nằm dưới nó 0,09; đặt cao hơn thì
tấm nước phẳng ló lên ở những hõm khô cách con sông hàng chục ô, một vũng nước ma.
**`worldYaw` — CHỦ SỞ HỮU của quan hệ "bờ nước ↔ góc nhìn mặc định" (2026-08-20, ADR-041)**: hai
hằng số đều đúng một mình mà chỏi nhau — `side` là sự thật lịch sử (kỷ 14 nhìn NAM ra eo Malacca),
`DEFAULT_YAW = π/4` là hằng số mỹ thuật đã duyệt — và **quan hệ giữa chúng không ai sở hữu**, nên
kỷ 14 dựng đủ 16.128 tam giác biển rồi đặt hết ra sau lưng camera (0,09% khung hình). ⚠️ Đây đúng
hình dạng bẫy **Phase 7D**: *một lời hứa nói về QUAN HỆ được cài đặt bằng hai HẰNG SỐ ở hai file
không tham chiếu nhau*. Lời giải KHÔNG phải sửa một trong hai vế mà là **đặt tên cho cái quan hệ**:
`worldYaw(era)` xoay **ĐỊA THẾ** (nước + địa hình + vùng quê + rặng núi) chứ không xoay camera.
⚠️ **Ba ràng buộc, cả ba đều có test đo**: (1) **SUY RA bằng MỘT công thức**, không khai tay 15 số
— bảng tay là 15 cơ hội để một dòng lệch đi mà không ai biết; (2) **luôn là bội của 90°** — lưới
thành phố là HÌNH VUÔNG (nửa cạnh 6, nửa đường chéo 6√2 ≈ 8,49), nên một phép xoay lệch góc đưa nửa
mặt phẳng nước cắt vào GÓC lưới tới 2,49 ô (đo được: 4/144 ô ngập) ⇒ `quarterTurns()` **TỪ CHỐI
THẲNG** góc không phải bội 90°, không tự làm tròn; (3) **lưới 12×12 và vị trí nhà KHÔNG xoay** —
xoay chúng là gãy ADR-007 (bảo tàng bất động). Chỗ cài đặt gọn tới mức đáng ngờ, và đó là dấu hiệu
tốt: `insetAt` thành một **vỏ bọc** xoay ngược toạ độ hỏi vào rồi gọi `insetGoc`, nên *mọi* thứ đọc
dấu chân đều xoay theo cùng một góc mà **không nơi nào phải biết tới phép xoay**.
⚠️ **Không cần hằng số "lệch một góc cho đọc ra là bờ"** mà Đàm cho phép: hình học tặng không —
camera nhìn theo đường chéo 45°, còn bờ nước luôn vuông góc với trục, nên góc giữa chúng **không
bao giờ bằng 0**; đo ra rel = ±45° ở cả 14 kỷ, chia đúng 7/7 giữa hai phía. Một hằng số thêm vào
đây sẽ là một con số không có việc gì làm.

⚠️ **BẢNG "AI ĐƯỢC HỎI DẤU CHÂN MẶT NƯỚC" — MỘT CỬA DUY NHẤT, VÀ CÓ TEST ĐẾM (Bước C, 2026-08-20)**.
`worldYaw` vừa tạo ra một bất biến cùng hình dạng với `GROUND_ANCHORS` của Phase 7B: *mọi thứ hỏi
dấu chân nước phải hỏi qua một cửa*. Cửa ấy là **`insetAt`** — `blendAt` và `depthAt` đều suy từ nó
ngay trong `setting.js` — nên xoay `insetAt` là xoay cả ba, và **không nơi nào phải biết tới phép
xoay**. Bốn chỗ đọc, đúng bốn, liệt kê thành một bảng có tên ở `settingReaders.test.js`:

| file | truy vấn | để làm gì |
|---|---|---|
| `city3d/terrain.js` | `blendAt` · `depthAt` | khoét lòng nước vào TẤM ĐẤT THÀNH PHỐ |
| `city3d/horizon.js` | `blendAt` · `depthAt` · `insetAt` | khoét lòng nước vào TẤM CHÂN TRỜI + hệ số `luiNui` |
| `city3d/outskirts.js` | `insetAt` | không cho cây vùng quê mọc dưới nước |
| `render3d/terrainMesh.js` | `blendAt` · `depthAt` | bỏ ô KHÔ khỏi tấm nước + sắc nước theo độ sâu |

Ba bài test khoá nó, và chúng chia nhau ba câu hỏi khác nhau: **bảng không được nói dối** (mã dùng
thêm/bớt một truy vấn ⇒ đỏ) · **không có cửa sau** (một file NGOÀI bảng hỏi dấu chân ⇒ đỏ) · **một
cửa duy nhất** (`blendAt`/`depthAt` thôi hỏi `insetAt` ⇒ đỏ, cộng một đối chứng hành vi ở 14 kỷ).

⚠️ **ĐỘ SÂU ĐI THEO BỀ RỘNG, KHÔNG PHẢI MỘT HẰNG SỐ.** `depthAt` đi từ bậc mép `WATER_BED_LIP` xuống
đáy `WATER_BED_DEPTH` qua đoạn dốc `BED_RAMP = 1,6` ô, nên **chỉ kỷ nào có chỗ lún sâu ≥ 1,6 ô mới
chạm đáy đầy đủ** — hôm nay là 6/14 kỷ (8 · 11 · 12 · 13 · 14 · 15); tám kỷ còn lại nông hơn, và
vì `terrainMesh.js` lấy chính `depthAt` làm sắc nước nên chúng render ra **nhạt hơn**. Đây là vật
lý chứ không phải khuyết tật: kênh Amsterdam 0,9 ô phải nông và nhạt hơn vịnh Tokyo. Có test khoá
quan hệ ấy ở **cả hai chiều** bằng hai bảng tường minh `SAU`/`NONG`, nên nới rộng một dòng sông hay
thu hẹp một cửa sông đều làm đỏ.


⚠️ **Dở dang CÓ CHỦ Ý và ĐẾM ĐƯỢC**: bảng khai 14 kỷ có nước, hình mới dựng **2**
(`ERAS_WITH_WATER_GEOMETRY = [12, 14]`, cộng kỷ 1 khô làm nhân chứng cho ràng buộc lệnh vẽ). Đó là
lệnh của Đàm, không phải thiếu sót — và `hasWater` (BẢNG khai) được giữ TÁCH khỏi `waterIsBuilt`
(HÌNH đã dựng), vì gộp hai câu hỏi ấy là đúng cái bẫy "một trường gánh hai việc". Xem `TECH_DEBT #56`.

⚠️ Ba quyết định đáng nhớ hơn cái bảng. (a) **`covers` là một MẢNG RIÊNG, không phải một `kind` mới
của `props`** — vì một ô phải trả lời được HAI câu độc lập (*"vật gì đứng đây"* và *"mảnh đất này
dùng làm gì"*), và vì nhờ vậy `deriveProps` **không bị đụng tới một dòng nào**: bất biến *"chỉ thêm,
không bao giờ dời"* thành đúng **theo cấu trúc**. ⚠️ Nhưng *"đúng theo cấu trúc"* là đúng loại
lời hứa chết trong im lặng khi phiên sau đổi cấu trúc, nên nó nay có **hai bài test canh**
(`cityLayout.test.js`, nhóm `CHỈ THÊM`) — và phép phá *"dời một căn nhà theo số phiên"* chỉ làm đỏ
đúng một bài trong cả bộ, tức trục NHÀ DÂN × THỜI GIAN trước nay **chưa ai canh**. (b) **Ô nào được
CHIA CHUNG với cảnh vật là một phép ĐO, không phải một sở thích**: đo 15 kỷ × 8 hạt thì cây (vươn
0,415) và đèn (0,225) lọt vào trong hàng rào ở ±0,43, còn bụi (0,545) và đá (0,50) thì không — và
hai loại bị loại đều **NẰM TRÊN** mặt đất, hai loại được nhận đều **MỌC LÊN** từ một điểm. (c)
**0 lệnh vẽ mới, đã đếm chứ không suy**: bốn vai được phép (`stone`/`wood`/`leaf` ánh xạ thẳng sang
ba họ có mặt ở 15/15 kỷ, `wall` rơi về `wallMaterial` của chính kỷ đó) sinh ra **0 họ mới ở cả 15
kỷ**, nên `MOC_LENH_VE` không đổi một đơn vị. `water` bị **cấm** vì chỉ 7/15 kỷ có họ ấy — một cái
ao nghe rất hợp nhưng nó là một lệnh vẽ phải trả bằng một mục nợ, không phải thứ lén thêm.

### 7.8 Blocks and the city skeleton (BSP)

**`blockStyle` + `block` (HÌNH THÁI KHU PHỐ) — khuôn ba lớp lần thứ CHÍN, và nó trả lời một câu hỏi
mà TÁM tầng trước KHÔNG trả lời được (Phase 14 §1(3), 2026-08-21, ADR-052)**: `city3d/blockStyle.js`
trả lời *"nhà THƯỜNG ở nước ấy, kỷ ấy, dính vào nhau kiểu gì?"* — số cột × số hàng của khu phố ·
kiểu dính (`party` chung tường · `loose` cách nhau sân vườn · `court` quây quanh sân trong) · bề
rộng ngõ · hệ số `storey` · biên độ `vary` · `gableToStreet`. `city3d/block.js` biến bảng ấy thành
hình; `cityParts.js` chỉ ĐỌC.

⚠️ **Vì sao tầng này tồn tại, và vì sao nó KHÔNG phải "thêm nội dung".** Số học của bộ xương CŨ
(`cityGrid.js` khi ấy còn khai `ROAD_LINES = {0, 4, 8, 11}`): **80/144 ô là đường (55,6%)**; cộng
khu kỳ quan thì chỉ còn **~30 ô xây được nhà dân**, và cả 15 kỷ đã chạm trần ấy từ lâu. Nghĩa là
**«thêm nhà» là điều BẤT KHẢ** nếu không dời ô (ADR-007 cấm) hay nới lưới (Đàm cấm). Cái còn lại
duy nhất là **chia nhỏ thứ đứng trong một ô đã có**: một ô thôi là *một căn nhà* và trở thành *một
khu phố*. Kết quả: **371 → 1.812 khối nhìn thấy** mà không một ô nào xê dịch, không một kỳ quan nào
bị đụng, và **không một lệnh vẽ nào ở cả 15 kỷ**.

⚠️ **CẬP NHẬT 2026-08-24 (Phase 20, ADR-066) — HAI CON SỐ TRÊN LÀ CỦA BỘ XƯƠNG CŨ, ĐỪNG TRÍCH LẠI
LÀM SỐ HIỆN HÀNH.** `ROAD_LINES` **không còn tồn tại**; bộ xương nay SINH THEO KỶ (xem mục
«`networkStyle` + `cityPlan`» ngay dưới), nên số ô đường đi từ một hằng số 80 thành **34…92 tuỳ kỷ
(trung bình 59,7)**. Cái trần *"~30 ô xây được nhà dân"* vì vậy cũng đổi theo từng kỷ. **Lý lẽ của
tầng khu phố thì KHÔNG đổi một chữ** — nó nói về việc chia nhỏ thứ đứng TRONG một ô, mà một ô vẫn
là một ô; chỉ có SỐ ô dành cho nhà dân là nay do bản quy hoạch quyết định chứ không do một hằng số.
Ghi ra thay vì lặng lẽ đo lại, đúng cách `TECH_DEBT #22` đã xử bộ lọc "8% mái": một con số của thế
giới cũ mà không nói rõ là cũ thì phiên sau sẽ dùng nó như số hiện hành.

Ba điều làm nó an toàn với các bất biến đã có:
1. **Bám hình chiếu đáy THẬT, không bám ô.** `block.js` dựng thử bản tham chiếu ở `fx = 1`, đo
   `specFootprint`, rồi mới chia — vì công trình vốn thò ra ngoài ô neo (đã đo: tệ nhất 1,271 ô).
   ⚠️ Phép đo này chạy **hai lượt**; lượt thứ BA làm sai số **tệ đi** (0,186 → 0,234 ô) vì
   `footprint` là hàm **BẬC THANG** của `fx` nên phép lặp **không hội tụ** — một sự thật về hàm,
   không phải một việc còn dở.
2. **GỘP về đúng MỘT mô tả.** `buildBlockSpec` trả về một `{parts, height, span, triangles, units}`
   duy nhất, nên `cityParts.js` vẫn phát ra đúng số khối nhà dân như trước ⇒ giao diện tầng trên
   không đổi, và bộ gộp lưới theo họ vật liệu vẫn gộp y như cũ ⇒ lệnh vẽ đứng yên.
3. **TRẦN THẮNG SÀN.** Ô chật thì **bớt cột/hàng**, không đẻ ra nhà tí hon (bệnh `eaves`/cây nấm đã
   cắn ba lần). Sàn `MIN_UNIT_CELLS` suy từ `CELL_PIXELS`/`EYE_PIXELS` của `streetStyle.js` và
   `ROOFTOP_MIN_SPAN` của `rooftop.js` — **không có hằng số thứ ba chọn tay**.

⚠️ **Cái giá, đã đo:** chia một ô thành 4–10 suất làm **mỗi CĂN chỉ còn 45% bề ngang cũ**
(cạnh ngắn 0,907 → 0,406 ô). Cột `storey` của bảng sinh ra để bù theo CHIỀU CAO — vì
`pitch = f(max(w,d))` nên chia nhỏ làm mái thấp xuống, trong khi `massHeight` không phụ thuộc hình
chiếu đáy — và nó bù đủ: mỗi ô cao thêm **7,0%**, không kỷ nào tụt. Nhưng cái nhà đơn lẻ thì **nhỏ
đi thật**, và đó là một đánh đổi có chủ đích chứ không phải một lỗi.

**`networkStyle` + `cityPlan` (BỘ XƯƠNG THÀNH PHỐ) — khuôn ba lớp lần thứ MƯỜI, và là tầng đầu tiên
đụng tới thứ mắt đọc ra TRƯỚC NHẤT khi nhìn từ trên cao (Phase 20, 2026-08-24, ADR-066)**:
`city3d/networkStyle.js` trả lời *"thành phố ở nước ấy, kỷ ấy, được QUY HOẠCH theo lối nào?"* — năm
trục: `plan` (`organic` · `axial` · `grid`) · `parcels` (số thửa) · `sizeVary` (độ chênh cỡ thửa,
0,05…0,86) · `ring` (có đường vành đai không) · `minSide` (thửa hẹp nhất được phép). `city3d/cityPlan.js`
biến bảng ấy thành **danh sách THỬA ĐẤT** (tâm · rộng · sâu · công năng) bằng **chia đôi đệ quy lệch
tâm (BSP)**; `cityLayout.js` và `dwellings.js` chỉ ĐỌC.

⚠️ **Hai thứ CỐ Ý không có cột riêng, và đó là quyết định chứ không phải thiếu sót.** (a) *"Kỳ quan
chọn thửa nào"* **suy ra từ `plan`**: `grid` → thửa GIỮA nhất (Trường An đối xứng theo trục nam-bắc)
· `axial` → thửa sát TRỤC nhất · `organic` → thửa gần NƯỚC nhất, và kỷ nào không có nước (kỷ 1,
Göbekli Tepe dựng trên sống núi khô) thì tụ quanh một điểm neo bốc theo hạt giống. Một cột riêng sẽ
cho phép khai `grid` + "gần nước nhất" — một tổ hợp vô nghĩa mà không gì bắt được. (b) *"Bao nhiêu
thửa để trống"* **suy ra từ số thửa dôi ra sau khi 5 kỳ quan đã nhận chỗ** (1 thửa, hoặc 2 nếu dôi
≥5) — tức kỷ chia vụn thì tự có nhiều quảng trường hơn, đúng như một thành phố đông thì nhiều chợ
hơn. ⚠️ Và **hạng 4 nhận thửa TỐT NHẤT, không phải thửa thứ năm còn lại** — vì hạng 4 là `wonder` ở
cả 15/15 kỷ theo `BLUEPRINT_CATALOG`, một hợp đồng có sẵn chứ không phải quy ước mới.

⚠️ **Ba điều phải hiểu, và không điều nào đọc ra được từ cái bảng.**

1. **ĐƯỜNG LÀ HỆ QUẢ, KHÔNG PHẢI MỘT CỘT CỦA BẢNG.** Mỗi nhát cắt của BSP chừa lại đúng một
   hàng (hoặc một cột) ô làm lối đi ⇒ **không có bảng nào khai "kỷ này bao nhiêu ô đường"**. Nhiều
   thửa nhỏ thì tự nhiều ngõ; ít thửa lớn thì tự ít đường. Đây là lý do con số ô đường đi từ một
   hằng số **80** (bộ xương cũ) sang **34…92 tuỳ kỷ, trung bình 59,7** mà không ai phải chọn tay 15
   con số — chọn tay 15 con số là đúng cái đã sinh ra bệnh "bảng thoái hoá về một dòng" (`MIN_STONE`
   Phase 9D).
2. **VÌ SAO CHIA ĐÔI ĐỆ QUY CHỨ KHÔNG PHẢI VORONOI** (chỉ thị của Đàm cho phép cả hai). Voronoi cho
   ranh giới **XIÊN**, mà **toàn bộ tầng dựng mặt đường chỉ nói được tiếng "ô thẳng trục"**:
   `terrainMesh.js` dựng từng ô với 3 biến thể, `streetCrossSection`/`carriagewayShape` đều là mặt
   cắt vuông góc. Chọn Voronoi thì phải viết lại cả tầng ấy — tức tiêu ngân sách vào chỗ Đàm không
   nhìn thấy, để đổi lấy một thứ bị **rasterise về đúng lưới ô** ở bước cuối. BSP tái dùng nguyên
   tầng đường đang chạy.
3. **ADR-007 LÀ ĐIỀU KIỆN SỐNG CÒN CỦA TẦNG NÀY.** `cityPlan(era)` nhận **DUY NHẤT `era`** — không
   `sessionCount`, không `built`, không `buildings`. Khoá bằng hai bài: gọi kèm **dữ liệu rác** rồi
   đòi kết quả **trùng từng byte** (đúng khuôn đã dùng cho `buildTerrain` ở Phase 7B), và **liệt kê
   đủ 1…120 phiên × 15 kỷ** rồi đòi bản quy hoạch đứng yên. ⚠️ Nhưng bất biến ấy chỉ nói *"từ nay
   trở đi không dời"*; **bản thân việc đổi bộ xương thì DỜI mọi công trình đã xây** — đó là một
   quyết định của Đàm, ghi ở phần Trade-off của ADR-066, không phải một thứ tầng này tự giải quyết
   được.

⚠️ **Đo được, không phải cảm nhận:** độ đối xứng bốn chiều của các ô kỳ quan đi từ **100,0%** (bộ
xương cũ — bốn khu 3×3 ở bốn góc, đối xứng HOÀN HẢO theo đúng nghĩa đen) xuống **tối đa 20,0%** và
**9,6% nếu bỏ ba kỷ `grid`** (ở `grid` thì đối xứng là ĐÚNG, không phải lỗi). Thang đo lấy 0% là
mức trùng hợp ngẫu nhiên (`p² + (1−p)²`) chứ không phải 0 tuyệt đối — và nó **tự nghiệm thu**: thứ
vốn đối xứng hoàn hảo đo ra đúng 100,0%.

### 7.9 Hinterland

**`hinterlandStyle` + `hinterland` (VÙNG PHỤ CẬN) — khuôn ba lớp lần thứ TÁM, và là tầng đầu tiên
đặt DẤU VẾT CON NGƯỜI ra ngoài lưới 12×12 (Phase 13 VIỆC B, 2026-08-21, ADR-049)**:
`city3d/hinterlandStyle.js` trả lời *"quanh đô thị ấy, ở nước ấy, kỷ ấy, con người đã làm gì với
đất?"* — ruộng (`fields` + `fieldDensity`) · công trình nước (`waterworks`) · tường bao + cổng
(`wall`/`gate`) · đường rời khung (`outboundRoad`) · xóm vệ tinh (`hamletCount` × `hamletSize`) ·
bến cảng (`dock`) · hạ tầng riêng kỷ (`infra`). `city3d/hinterland.js` biến bảng ấy thành hình.
⚠️ **Vì sao phải có tầng này, và vì sao KHÔNG giải được bằng cây cối.** `outskirts` (ADR-038) đã lấp
cái vành trống một lần và đo được thật (kỷ 12: 64,82% → 38,61% đất trơ) — rồi Đàm vẫn nói thành phố
nhỏ. Phép đo chỉ ra vì sao: **0/446 dấu vết con người nằm ngoài lưới**, trong khi tấm đất rộng gấp
~2,5 lần lưới ⇒ **60,1% mặt đất không có một dấu vết người nào**. Cây lấp được CHỖ TRỐNG nhưng không
mang **tín hiệu quy mô**: một cánh rừng vô tận quanh một cụm nhà làm cụm nhà ấy trông CÔ LẬP hơn,
không lớn hơn. Đây là hai câu hỏi khác nhau, nên chúng là hai tầng khác nhau — `outskirts` trả lời
*"đất này mọc gì"*, `hinterland` trả lời *"đất này ai dùng"*.
⚠️ **Ba ràng buộc liên bảng, cả ba đều có test khoá**: (1) mỗi dòng buộc vào `country` của
`eraStyle.js` (test hỏi TỪ KHOÁ trong `note`) — không có nó thì 15 dòng là 15 lần chọn bừa; (2)
`dock` CHỈ được khai ở kỷ mà `settingStyle` có nước — cùng hình dạng ràng buộc `drain` ↔ `side`;
(3) **KHOÁ HAI CHIỀU theo lịch sử**: kỷ cổ KHÔNG được có ruộng ô vuông / đường sắt / ống khói, kỷ
hiện đại KHÔNG được thiếu hạ tầng của mình. Thiếu chiều thứ hai thì cách rẻ nhất để nâng điểm quy mô
là rắc ruộng đều khắp 15 kỷ — **mua điểm bằng cách nói dối lịch sử**, đúng thứ ADR-025 đã cấm với
mặt đường. Kỷ 1 và kỷ 15 là **hai ca nghiệm thu**: đo ra 27 và 40 vật ngoài lưới, so với 251 ở kỷ 2
— nếu bảng làm hai kỷ ấy trông giống mười ba kỷ kia thì bảng sai, không phải cổng sai.
⚠️ **Bất biến giữ nguyên**: `HINTERLAND_REACH = 8` **BẰNG** `OUTSKIRT_REACH` (không phải một con số
mới — tầm với thế giới đã có chủ), `HINTERLAND_CLEAR = 1.4` chừa một vành trống sát mép lưới nên
vùng phụ cận **không chạm toạ độ của bất cứ thứ gì trong lưới** (ADR-007 nguyên vẹn), và tầng này
là **ĐỊA LÝ chứ không phải TIẾN ĐỘ** — không nhận `built`/`levels`/`sessionCount`, có test gọi kèm
dữ liệu rác khoá điều đó, y như `outskirts`.
⚠️ **Trần của lớp này, đo được**: ép phủ mọi ô đất trống cũng chỉ hạ "đất trống" thêm ~6–7 điểm phần
trăm, vì **ô lưới trống chỉ chiếm ~12–16% số điểm ảnh "đất" nhìn thấy được** — phần còn lại là vạt
đất NGOÀI lưới thành phố (đĩa đất bán kính 13,5 so với thành phố ~7,5). Mọi cách làm chỉ đụng tới ô
lưới — kể cả §2-B (nhà dân sớm hơn) — đều đụng cùng cái trần này.

(3) Bộ vẽ biến ô lưới thành hình. `CityViewShell.jsx` là KHUNG (chuyển kỷ, số liệu, trạng thái rỗng) và
**không biết bộ vẽ nào đang chạy** — bộ vẽ vào qua `children` và tự quyết định kích thước của mình.
Có HAI bộ vẽ: `city/render2d/` (SVG isometric) và `city/render3d/` (three.js). `render3d/` là **nơi
duy nhất được phép `import 'three'`** — luật này giữ cho `src/engine/` tiếp tục test được bằng
`node --test` (không DOM, không WebGL), và có test đọc mã nguồn canh nó
(`components/city/cityRenderers.test.js`).

### 7.10 Camera, focus and fly-to

**Chạm vào công trình (2026-08-12)** đi ngược lại đúng ba chặng đó và **không phá vỡ chặng nào**:
cả thành phố vẫn gộp vào MỘT khối hình học (một lệnh vẽ), nên không thể ném tia vào mesh để biết
trúng căn nào — muốn vậy phải tách 75 mesh riêng, tức vứt bỏ chính tối ưu lớn nhất của bộ vẽ. Thay
vào đó `sceneGraph` xuất thêm `pickTargets`: **dữ liệu thuần**, mỗi công trình một hộp bao, không
tam giác nào, không lệnh vẽ nào, không cần dọn ở `dispose()`. Phần khó (tia cắt hộp, chọn cái gần
camera nhất) nằm ở `engine/city3d/pick.js` — thuần, test bằng `node --test`. `CityScene3D` chỉ làm
đúng việc mà three.js buộc phải làm hộ: đổi toạ độ điểm ảnh thành một tia. Bộ vẽ 2D không có tính
năng này, và đó là chấp nhận được — nó là đường lui, không phải bản song song đầy đủ.

**Bay tới một khu phố (2026-08-18, VIỆC 2 — ADR-034)** dùng lại đúng `pickTargets` ở trên và đúng
`createOrbit` sẵn có — **không có hệ camera thứ hai**. `engine/city3d/cityFocus.js` là một hàm
THUẦN: nhận chỗ đứng hiện tại + hộp bao của công trình được chạm + danh sách hộp bao của MỌI khối
trong phố (`city.blockers`, do `sceneGraph` xuất ra cùng lúc với `pickTargets`), trả về bộ tham số
`{yaw, pitch, distance, target}` rồi đưa cho chính cái cần cẩu cũ. Hai luật đáng nhớ: **khoảng
cách THẬT được khoá (7,5 đơn vị), còn mức thu phóng thì tự khác nhau theo kỷ** — đó là điều kiện để
một cái ống khói ở kỷ 1 và ở kỷ 15 chiếm bằng nhau số điểm ảnh; và **lưới an toàn lấy mẫu cả đường
bay** (48 chặng, cách mọi khối ≥ 1 ô lưới), vì điểm đến thoáng không có nghĩa là đoạn giữa thoáng —
đo thật: 9/1200 chuyến bay thoáng ở đích nhưng vi phạm giữa đường. `CityScene3D` chỉ giữ phần mà
React buộc phải giữ: nội suy 700 ms giữa hai chỗ đứng, và hạ sàn giới hạn khi hạ cánh.

⚠️ **Hai bản vá ngày 2026-08-18 (ADR-035), đọc kèm mới đủ.** (1) **Thứ tự chữa va chạm là LÙI RA
trước, NGẨNG LÊN sau** — bản đầu làm ngược, và ở kỷ 15 nó ngẩng tới 65,3°, tức cận cảnh ngả thành
ảnh chụp từ trực thăng và tầng trệt biến mất. Lý lẽ cũ (*"ngẩng thì vật vẫn to bằng ấy"*) đo đúng
một chiều — số điểm ảnh — và bỏ sót chiều thứ hai: **còn nhìn thấy mặt đứng hay không**. (2) Phép
lấy mẫu rời rạc nay báo ra **BIÊN CHỨNG MINH ĐƯỢC** chứ không phải khoảng cách đo được: 48 mẫu chỉ
biết 48 điểm, nhưng khoảng-cách-tới-một-tập là hàm **1-Lipschitz**, nên giữa hai mẫu cách nhau `s`
độ thoáng không thể tụt quá `s/2` ⇒ `pathGuarantee` trả `gap − s/2`, và bộ lập kế hoạch nhận theo
con số ấy. Đây là câu trả lời cho câu hỏi *"48 chặng có đủ không, hay phải quét liên tục?"*: **một
cái biên chứng minh được thì đủ; thêm mẫu chỉ làm biên hẹp lại chứ không đổi bản chất** — và quét
liên tục là độ-chính-xác-giả, vì bản thân vật cản chỉ là hộp bao thô.

Bộ vẽ 2D **không phải bản nháp sẽ xoá**: nó là đường lui
thường trực khi máy không có WebGL, khi trình duyệt mất context, hoặc khi Đàm tự chọn tắt 3D.
Xem ADR-008.

### 7.11 Renderer choice, lighting, shadows

**Ai chọn bộ vẽ, và ba cửa lùi (2026-08-12)**: `city/CityStage.jsx` gom toàn bộ tri thức "khi nào
3D, khi nào 2D". Luật quyết định là hàm THUẦN `decideRenderMode` (`engine/city3d/renderMode.js`),
**fail-closed**: chưa dò xong / không có WebGL2 / máy chắc chắn yếu / đang tiết kiệm dữ liệu → 2D.
⚠️ Nguyên tắc dễ làm hỏng nhất ở đây: **thiếu thông tin KHÔNG phải bằng chứng máy yếu** — Safari
không có `deviceMemory` lẫn `connection`, coi `undefined` là "yếu" thì mọi iPhone đều rớt, tức giết
đúng mục tiêu mà nhánh 3D sinh ra để phục vụ. Ba cửa lùi, cửa nào cũng phải dẫn về 2D chứ không dẫn
tới màn hình trống: (1) dò trước khi dựng, (2) dựng thất bại, (3) đang chạy thì hỏng (mất context /
FPS thấp kéo dài).

**Luật pin của cảnh 3D**: KHÔNG có vòng lặp thường trực. `engine/city3d/renderLoop.js` chỉ đặt một
nhịp `requestAnimationFrame` khi thật sự có gì đổi (`invalidate`, gộp nhiều lời gọi thành một
khung), hoặc khi đang có hoạt hoạ thật (`beginSustained`/`endSustained`, đếm tham chiếu). Thành phố
đứng yên ⇒ **không một nhịp rAF nào tồn tại** — không phải "có nhịp nhưng bỏ qua không vẽ". Hai hệ
quả bắt buộc nhớ: (a) **FPS chỉ đo được trong lúc có hoạt hoạ** — đo lúc đứng yên sẽ ra 0 và
watchdog hạ 2D oan; (b) **bóng đổ phải tắt tự-cập-nhật** (`shadow.autoUpdate = false` ở cả
`DirectionalLight` lẫn `renderer.shadowMap`), vì mặc định của three là vẽ lại shadow map MỖI khung
hình — nó âm thầm biến mọi khung hình thành đắt như khung đầu tiên. Ngoài ra `pause`/`resume` (rời
tab) là hai hàm KHÁC `stop` (tháo cảnh): `stop` là vĩnh viễn, gọi nhầm khi rời tab thì quay lại
thấy thành phố đóng băng.

**Luật ánh sáng ngoài trời (Phase 9B, ADR-024)**: cảnh có ba nguồn — nắng có hướng (`DirectionalLight`,
là nguồn đổ bóng duy nhất), đèn bán cầu mang màu TRỜI ở trên và màu ĐẤT ở dưới, và một `AmbientLight`
gần bằng 0. ⚠️ **Đèn bán cầu KHÔNG phải một hằng số — nó là một TỈ LỆ của cường độ nắng**
(`SUN_BASE × SKY_FILL_RATIO`). Lý do là một luật, không phải một sở thích: độ đen của bóng đổ do
**khoảng cách giữa đèn nền và nắng** quyết định, nên viết hai thứ ấy thành hai con số không biết
nhau là gài sẵn một cái bẫy — lần nào có người chỉnh nắng vì lý do riêng thì bóng đổ tối đi trong
im lặng (đúng hình dạng lỗi mặt đường Phase 7D, và đã xảy ra thật ở Phase 7A). Phần "nâng vùng tối"
dồn vào bán cầu chứ không vào `AmbientLight`, vì ambient rọi đều tuyệt đối ⇒ mang thông tin không
gian bằng 0 và làm dẹt hình khối.

**Cấu hình bóng đổ chỉ có MỘT chỗ**: `applyPaintedLook(renderer)` (kiểu + tắt tự-cập-nhật) và
`createCityScene` (cỡ bản đồ, `SHADOW_MAP_DESKTOP`/`SHADOW_MAP_MOBILE`). App và **cả hai** đường
dựng của `scripts/city-preview.mjs` đều đi qua đúng đó. ⚠️ Trước Phase 9B, cỡ bản đồ bóng được viết
cứng ở ba nơi với ba giá trị (app 1024 · xem thử một-kỷ 1024 · **bản quét 15 kỷ 512**), nghĩa là
công cụ duyệt mỹ thuật chính thức đang đánh giá một thế giới khác với thứ Đàm nhìn thấy. Có test
đọc-mã-nguồn chặn cả hai nơi gọi tự khai lại (`sceneGraphWiring.test.js`).

### 7.12 Motion and land growth (round 48, ADR-088)

Until round 48 the merged city geometry was static and only residents moved. Two pure engine modules
now feed the renderer:
- **`engine/city3d/motion.js`** — per-era vocabulary (wind amplitude/speed, smoke kind, particle set)
  and the two laws: DETERMINISM (every motion is a function of position and one clock, no
  `Math.random`) and NO SYNCHRONY (`phaseAt(x, z)` gives every object its own phase).
  `render3d/geometryFactory.js` writes a per-vertex `aMotion` attribute (kind · amplitude · phase ·
  weight) from part ROLES (`leaf`/`leaf2` sway, `cloth` flaps); `render3d/motion.js` injects the
  displacement into the vertex stage through `surfaceDetail`'s single `onBeforeCompile` hook, makes
  the water mesh ride two waves with a recomputed normal, and runs a few `InstancedMesh` particle
  systems (smoke from `tag: 'stack'` chimneys and hearths, snow, sand, dust, birds) with a fixed
  bounding sphere so frustum culling stays on. `sceneGraph.update(t)` feeds ONE `uTime`; `still`
  scenes and the preview's `--nomotion` freeze the scenery while residents keep walking.
- **`engine/city3d/landGrowth.js`** — session milestones 0 · 25 · 50 · 90 · 140 → stages 0…4. The
  outskirts ring extends 8 → 11 cells at NEW lattice indices only, the hinterland appends one hamlet
  per stage, the default camera pulls back 6 % per stage. Only add, never move: `landGrowth.test.js`
  sweeps 15 eras × 5 stages; ADR-007's 1…120 × 15 position tests are untouched. A sealed era is
  rendered with the session count stored at its seal, so the museum never grows.

### 7.13 Props that move, fire, and weather (round 49, ADR-089)
- **Cloth and what it hangs on.** Two dyed roles in `palette3d.js` — `canvas` (undyed sailcloth, one linen
  for all eras) and `flag` (`FLAG_HUE` per era) — both flap (`motion.js` FLAP_ROLES) and both ride the `wood`
  material family (`materials.js`), so no era gains a draw call. `geometryFactory.motionFor` weights a flag
  from its −X edge and a hanging cloth from its top; a placement with `motion: 'bob'` (a boat) moves as one
  rigid body.
- **Boats, cranes, life.** `waterProps.js` places boats where the water is deep enough (`setting.insetAt`);
  `cityParts.js` emits them as item kind `water`, which `KIND_NGOAI_LUOI` puts outside the city box and the
  camera blockers (one law for `sceneGraph` and the focus tests). `lifeProps.js` appends `ERA_LIFE` props to
  `cityLayout.deriveProps` output (only-add). `buildScaffoldSpec` adds a crane past 30 % progress.
- **Fire.** Parts tagged `fire` (role `flame`) are collected from EVERY placement group in `sceneGraph`; they
  feed `PARTICLE_STYLE.fire` (additive, embers), glow at night through the same glow sink as lit windows, and
  the nearest six get flickering local `PointLight`s (`FIRE_LIGHT`, `fireFlicker(t)` — deterministic). `ERA_MOTION`
  declares `fire` only for eras whose `ERA_LIFE` guarantees a source.
- **Weather.** `weather.js` is pure: `weatherAt(era, hour)` per day phase, `wet ≥ rain` by construction,
  `wetSurface` for the ground materials, `museumWeather` for sealed eras. `CityScene3D` derives it from the same
  hour as `deriveDaylight` and passes it to `createCityScene({ weather })`, which multiplies the fog, darkens and
  smooths the three ground materials (specular gain only when wet), adds rain/drizzle streak particles, and tints
  smoke by phase. The preview tool renders the weather of `--hour`; `--dry` is the control frame.

### 7.14 Seasons, the hour handle, walking, and insides (round 50, ADR-090)
- **`engine/city3d/season.js`** — `seasonLook(era, season)` per CLIMATE with per-era touches; it moves
  colour (through `palette3d`), air (wind and fog, through `sceneGraph`) and what falls (petals, leaves).
  `weatherAt(era, hour, season)` takes the season as its second axis and `museumSeason` freezes a sealed
  era, exactly as `MUSEUM_HOUR` freezes its light. Everything is a pure function; nothing reads a clock.
- **The handle.** `CityStage` owns two pieces of state (`hour`, `season`, both `null` = the real clock and
  calendar) and passes them to `CityScene3D`, which derives `hourNow`/`seasonNow` in ONE place and hands
  them to `deriveDaylight`, `weatherAt`, `buildScenePalette` and `createCityScene`. `CityTimeControls`
  renders the slider and the chips and holds no logic. A `dimmed` (museum) scene ignores both.
- **`engine/city3d/walk.js`** — the walker owns a position, a heading and a pitch, and emits ORBIT states;
  `orbit.setWalk(true)` frees the crane's clamps and `orbitPosition(state, { free: true })` allows a
  negative pitch (looking up a facade). The floor comes from the scene (`city.groundHeightAt`), so there
  is one terrain, not two. `CityScene3D` switches the lens (`WALK_FOV`, `WALK_NEAR`) and routes drag,
  keys and the wheel; leaving flies home through the same `beginFlight` a focus flight uses.
- **`engine/city3d/interiors.js` and `facadeDetail.js`** are emitters called from `buildingSpec`/
  `groundFloor` like `rooftop` and `signature`: they only ADD parts, they use no role an era does not
  already draw, and nothing they emit protrudes past the wall (footprints, spans, plinths and camera
  plans are unchanged by construction — see the notes in each file).

### 7.12 Geometry vocabulary and roof grammar

**Ngôn ngữ hình khối 3 trục — vì sao mô tả hình học lại là ENGINE THUẦN (2026-08-12)**: hình dáng
một công trình là hàm của **(kỷ × loại × độ hiếm × cấp)**, cả ba trục đều đã có sẵn trong dữ liệu
game (`ERA_METADATA`, `BUILDING_EFFECTS[].type`, `BLUEPRINT_CATALOG[].rarity`) — 15 × 4 × 3 = **75
công trình khác nhau thật** mà không phải bịa thêm một byte dữ liệu nào. Chuỗi: `parts.js` (từ
vựng: chỉ 2 hình nguyên thuỷ) → `eraStyle.js` + `archetypes.js` (ngữ pháp) → `buildingSpec.js` (mô
tả hình học thuần) → `render3d/geometryFactory.js` (**nơi duy nhất** biết three tồn tại). Ranh giới
này KHÔNG phải hình thức: nó cho phép `node --test` kiểm được những thứ mà mắt người kiểm rất tệ —
trần tam giác, tỉ lệ cao/rộng, "hai kỷ bất kỳ phải khác nhau", "cùng id thì hình vĩnh viễn không
đổi". Biến thể tất định đi qua `hashId` DÙNG CHUNG với `cityLayout.js`, nên nhà không bao giờ đổi
dáng giữa hai lần mở app — mở rộng ADR-007 từ vị trí sang hình dáng.
⚠️ **Gộp hình học là thứ làm cho điều đó rẻ**: toàn bộ công trình + cảnh vật gộp thành MỘT
`BufferGeometry`, màu đi qua thuộc tính màu ĐỈNH chứ không qua material. Nhờ vậy "mỗi công trình
một hình dáng riêng" tốn **5–7 lệnh vẽ** cho cả thành phố, không phải 750.

**TỪ VỰNG MÁI — một BẢNG có thể nghèo mà không ai biết (2026-08-21, Phase 14 §1(2), ADR-051)**:
`ROOF_KINDS` trong `eraStyle.js` là danh sách **đóng** các hình mái mà 15 kỷ được phép nói; `emitRoof`
trong `buildingSpec.js` là nhà máy dựng chúng, và mỗi kỷ khai **hai** giá trị riêng biệt —
`roof` (kỳ quan) và `vernacularRoof` (nhà dân, tách ra từ Phase 7C vì ngoài đời hai câu ấy gần như
không bao giờ cùng đáp án). ⚠️ Cái bảng này có **hai** cách hỏng, và cả hai đều im lặng: **(a) từ
vựng chết** — thêm một giá trị mà không kỷ nào khai; **(b) từ vựng nghèo** — nhiều kỷ dùng chung một
giá trị cho hai công trình thật vốn khác nhau (kỷ 3 «ziggurat Ur» và kỷ 11 «setback New York 1916»
từng chung `stepped`, trong khi ziggurat thu vào từ mép TƯỜNG và có mặt tường NGHIÊNG còn setback thu
vào từ mép MÁI và thẳng đứng). Ba bài test trong `buildingSpec.test.js` canh đúng ba chiều ấy: không
giá trị chết · mọi kiểu phải dựng ra **hình riêng** (so dấu vân tay hình học với nhánh `default` của
`emitRoof` — nhánh ấy khiến "thiếu một `case`" **không** làm mất khối mà **lặng lẽ đổi kiểu**) · bảng
không được dẹt. Hiện: kỳ quan dùng **10/10** giá trị, nhà dân mới **3/10** (`TECH_DEBT #76`).

**KHỐI KIẾN TRÚC — vì sao chiều sâu mặt tường cũng nằm ở tầng THUẦN (2026-08-15, Phase 8A)**: một
mảng tường không có gì cắt ngang thì mắt đọc ra một hình chữ nhật tô màu, không đọc ra một khối
đặc. Trước Phase 8A, thân một căn nhà dân đúng là **MỘT** khối hộp (`wall:1`), và cả cảnh chỉ dùng
5–23% ngân sách tam giác — tức đang tiết kiệm ở nơi thừa gấp 4–5 lần, rồi đi chỉnh màu để bù. Nay
`buildingSpec.js` phát ra thêm bốn loại khối cho mỗi mảng nhà: **chân tường · gờ mái · ≤3 gờ tầng ·
bệ + lanh tô cửa sổ**, tất cả vẫn là `PartSpec` đi qua đúng chuỗi cũ — **không có đường dẫn mới,
không ảnh chụp (texture), không vật liệu mới, không thêm lệnh vẽ**. Ba mức thò ra bắt buộc theo thứ
tự `gờ mái > chân tường > gờ tầng`, và bệ cửa sổ phải thò xa hơn chính ô kính: đó là các QUAN HỆ
(nếu gờ thò ít hơn thứ dưới nó thì nó mất bóng và thành đường kẻ vô nghĩa), nên chúng được khoá
bằng assert chứ không để nằm rời như bốn con số. Vì sao chọn hình khối thật thay vì bản đồ pháp
tuyến: **ADR-017**. Giá: kỷ nặng nhất 23% → **41%** trần tam giác.

**CẠNH VÁT — và vì sao nó buộc hai tầng phải đọc CHUNG một hàm (2026-08-15, Phase 8B)**: `parts.js`
vẫn chỉ có hai hình cơ bản, nhưng lăng trụ nay có thể mọc thêm hai vành mặt bên hẹp ở hai đầu. Vì
hình học ở đây **không đánh chỉ mục** (mỗi mặt có pháp tuyến phẳng riêng — xem đầu `geometryFactory.js`),
hai vành ấy tự có pháp tuyến nghiêng ~45° và bắt sáng khác hẳn mặt tường bên cạnh: đó chính là vệt
sáng viền, không cần thêm đèn, vật liệu hay ảnh nào. ⚠️ **Hệ quả kiến trúc quan trọng hơn cả hiệu
ứng**: kể từ đây **một khối đổi số tam giác tuỳ theo kích thước của chính nó**, nên `bevelWidth()`
phải là nguồn DUY NHẤT cho cả `countTriangles` (tầng thuần, nuôi ngân sách + HUD) lẫn `emitPrism`
(nhà máy), và cả hai phải hỏi trên khối **CHƯA nhân `BUILDING_SCALE = 1.3`**. Hỏi trên số đã nhân ở
một bên thôi là đủ để khối nằm sát ngưỡng được vát mà không được đếm — bảng ngân sách sẽ nói dối
trong im lặng. Đã khoá bằng bài "NGÂN SÁCH KHÔNG NÓI DỐI" (`geometryFactory.test.js`), bài đối chiếu
mà chú thích đã hứa từ Phase 3B nhưng chưa từng tồn tại. Chọn bề rộng: **ADR-018**.

**BỀ MẶT là một trục ĐỘC LẬP với màu (2026-08-14, Phase 7A)** — và đây là lớp cuối cùng của chuỗi
trên. Trước Phase 7A cả thành phố dùng đúng **một** `MeshLambertMaterial`. Lambert thuần khuếch
tán: không có số hạng phản xạ gương, nên **về mặt toán học mọi bề mặt là cùng một bề mặt**, chỉ
khác sắc — kính không thể đọc ra khác đá, kẽm không thể đọc ra khác ngói, dù bảng màu có công phu
tới đâu. Đó là nguyên nhân gốc của cảm giác "khối màu phẳng", không phải số tam giác. Xem ADR-013.
Chuỗi nay dài thêm một mắt: `materials.js` (thuần — bảng 15 **họ** vật liệu: nhám/kim loại; tra
`vai màu × kỷ → họ`) → `geometryFactory.js` gom tam giác **theo họ** rồi phát ra các **nhóm**
(`geometry.addGroup`) → `sceneGraph.js` dựng mảng vật liệu **từ chính `families` nhà máy trả về**.
Ba điều ràng buộc lẫn nhau ở đây, đổi một cái phải soi hai cái kia:
1. **Thứ tự nhóm phải theo `MATERIAL_ORDER`, không theo thứ tự khối được dựng** — thứ tự chèn vào
   `Map` đổi khi Đàm xây thêm một công trình; một thứ tự "ổn định trong hầu hết trường hợp" là loại
   lỗi tệ nhất. Hai bên tự liệt kê riêng ⇒ mái mang độ bóng của mặt nước, mắt thấy ngay mà đọc code
   thì không. Khoá bằng `geometryFactory.test.js` + `sceneGraphWiring.test.js`.
2. **Kim loại BẮT BUỘC có bản đồ môi trường** — nó gần như không có thành phần khuếch tán, nên
   `metalness: 0.9` mà không có gì để phản chiếu sẽ render ra **ĐEN**, không phải "kém bóng đi".
   Bản đồ được nướng bằng `PMREMGenerator.fromScene` trên một quả cầu tô bằng **cùng hàm**
   `paintSkyGradient` vẽ vòm trời — một luật một công thức, nếu không thì kính phản chiếu một bầu
   trời khác với bầu trời ngay sau lưng nó.
   ⚠️ Bản đồ phải gắn vào **từng vật liệu** (`envMap`), KHÔNG gắn qua `scene.environment`: đi đường
   đó thì three **bỏ qua `envMapIntensity` hoàn toàn** và môi trường rọi ở mức 1,0 bất kể ta khai
   gì — cả bảng màu đất công phu của các Phase trước bạc phếch như sữa. Đã đo: vặn núm từ 0 lên 3,0
   mà ảnh không đổi một điểm ảnh nào.
3. **Bóng tiếp xúc nướng SẴN vào màu đỉnh** (`contactShade`), không dùng lượt SSAO — SSAO là hậu kỳ
   chạy mỗi khung hình, nó phá vỡ render-on-demand (đứng yên = 0 nhịp rAF), thứ đắt nhất phải giữ
   trên iPhone. Nướng sẵn tốn 0 đồng lúc chạy.

**THẾ GIỚI KHÔNG KẾT THÚC Ở RÌA THÀNH PHỐ (2026-08-15, Phase 9A)** — `engine/city3d/horizon.js`
(thuần) + `render3d/terrainMesh.js#buildHorizonSurface` (vẽ). Xem **ADR-022** và **ADR-023**.

Luồng: `buildHorizon({era, gridSize})` → `heightAt(x, z)` (toạ độ THẾ GIỚI, không phải toạ độ ô) →
`buildHorizonSurface` lấy mẫu thành lưới đỉnh → một `Mesh` duy nhất trong `sceneGraph.js`, thay chỗ
tấm ván phẳng 12 tam giác cũ.

Bốn ràng buộc ở tầng kiến trúc, mỗi cái đều đã trả giá một lần trong chính phase đó:
1. **Chỗ giáp hai tấm là một CON SỐ DÙNG CHUNG, không được suy lại bằng tay.** `terrainSurfaceReach()`
   (`terrain.js`) là nguồn duy nhất; `buildHorizon` đọc nó rồi chia bước lưới TỪ nó (`innerEdge /
   HORIZON_INNER_STEPS`) để chắc chắn có một đỉnh nằm đúng trên chỗ giáp. Bản đầu suy tay ra 9,4
   trong khi thật là 9,5 ⇒ một khe hở 0,5 đơn vị chạy vòng quanh thành phố.
2. **Thứ tự bắt buộc: sửa SƯƠNG trước, dựng NÚI sau.** Sương tuyến tính cũ có mặt phẳng `far` và bão
   hoà 95–100% ở đúng vùng này, nên núi dựng trước sẽ tàng hình hoàn toàn — ship một cơ chế đã chết
   kèm một chú thích dài giải thích nó chạy ra sao (bẫy Phase 8D). Nay là `FogExp2`, mật độ chọn từ
   ba mốc đo được chứ không phải một hằng số (xem `fogDensityFor` ở `daylight.js`).
3. **Hai tấm phải chia chung LUẬT MÀU, không chỉ chung cao độ.** `applyBareEarth` (sườn dốc lộ đất)
   và trường vết loang `terrain.tintAt` đều dùng chung cho cả hai. Bản đầu để tấm núi tự nghĩ ra một
   luật riêng (sáng dần theo độ cao) và mắt đọc ra một cái bệ với một cái hào, dù hình học khớp
   tuyệt đối.
4. **Tấm núi KHÔNG nhận bóng và KHÔNG đổ bóng** — vì đúng, không phải vì nhanh: khung bóng đổ chỉ bó
   quanh lưới 12×12, điểm ngoài khung tra nhầm mép bản đồ bóng ⇒ cả dãy núi đen kịt.

Đo bằng `scripts/depth-score.mjs` (đếm số lần ĐỔI CHIỀU độ sáng ở dải trên — một dốc màu mượt có
biên độ lớn mà 0 lớp, nên biên độ một mình không nói được gì): **0 → 55 lớp không gian**.

### 7.13 Terrain — the ground is not flat

---

**MẶT ĐẤT KHÔNG CÒN PHẲNG (2026-08-14, Phase 7B)** — `engine/city3d/terrain.js`, thuần như mọi thứ
khác trong `city3d/`. Xem ADR-014 cho lý do chọn **thềm bậc** thay vì dốc liên tục và **bệ kè** thay
vì san phẳng đất.

⚠️ **VÀ NỬA ĐẦU CỦA ADR-014 ĐÃ BỊ ĐẢO NGƯỢC Ở PHASE 8C (ADR-019) — đọc cả hai, đừng đọc mỗi cái cũ.**
Lập luận "phải là thềm bậc" đứng trên tiền đề *"nền thành phố là 144 ô hộp"*; Phase 8C gỡ chính tiền
đề đó, nên **cách VẼ** nay là hai tấm lưới liền (`render3d/terrainMesh.js`) lấy mẫu mượt từ
`surfaceHeightAt`. **DỮ LIỆU bậc thềm không đổi một con số** — `cells`/`footprint`/`drop` nguyên vẹn,
và công trình vẫn đứng trên thềm (chúng là khối đáy phẳng, vẫn cần mặt bằng). Bất biến giữ hai vế
khớp nhau: tại toạ độ NGUYÊN, `smoothHeightAt` trả về **đúng** `heightAt`.

Bốn điểm về LUỒNG DỮ LIỆU đáng nhớ ở tầng kiến trúc:
1. **Cao độ là hàm của DUY NHẤT `(era, gridSize)`** — `buildTerrain` cố tình không nhận danh sách
   công trình. Đây là cùng một bất biến đã giữ cho VỊ TRÍ ô đất (ADR-007) và THỨ TỰ mở đường
   (Phase 6C): thứ gì thuộc về "vùng đất" thì không được đổi theo tiến độ của Đàm, nếu không mỗi
   căn nhà mới xây sẽ làm cả quả đồi nhích và nhà cũ lún — **im lặng**, không có gì báo.
2. **Bước CĂNG TRƯỜNG là chỗ chịu lực**, không phải các hàm hình dạng. Trên lưới 12×12 chỉ có ~9
   giá trị mắt lưới nhiễu độc lập, nên luật số lớn không áp dụng được và phân bố thô bị dồn cục:
   5/15 kỷ sập về 1–2 bậc dù khai 4–5 bậc. Chuẩn hoá min→0/max→1 rồi chia bậc bằng `floor` (KHÔNG
   phải `round` — ô biên của `round` chỉ rộng bằng nửa ô giữa) mới làm mọi kỷ dùng đủ số bậc mình
   khai. Đã khoá bằng test, và đó là bài đỏ khi gỡ bước căng.
3. **SÁU chỗ phải hỏi `terrain`** (ô nền · đường · công trình · bệ kè · cảnh vật · cư dân). Quên
   một chỗ thì thứ đó lơ lửng hoặc lún, và build/lint/test đều xanh — đúng loại vi phạm chỉ test
   **đọc mã nguồn** mới chặn nổi (`sceneGraphWiring.test.js`, bảng `GROUND_ANCHORS`).
   ⚠️ Từ Phase 8C danh sách này **trải trên HAI file**: hai chỗ đầu (nền, đường) đã sang
   `render3d/terrainMesh.js`, bốn chỗ còn lại vẫn ở `sceneGraph.js`. Bảng `GROUND_ANCHORS` vì vậy
   ghi kèm TÊN FILE cho từng hàng — để nguyên bảng cũ thì hai hàng ấy đỏ trong khi mã hoàn toàn
   đúng (phép đo già đi, không phải mã hỏng).
   Camera cũng phải bù, và bù theo **ĐƠN VỊ THẾ GIỚI** chứ không trộn vào `massScale`: đo được 1 đơn
   vị `massScale` ≈ 5 đơn vị thế giới, nên quy đổi qua cỡ lưới là quy đổi bằng một con số chẳng liên
   quan (bản đầu bù thiếu ~4 lần và ảnh vẫn "trông có vẻ đúng").
4. ⚠️ **HAI LOẠI Ô, HAI LUẬT CAO ĐỘ (2026-08-18, ADR-032)** — điểm 1 ở trên vẫn nguyên vẹn, nhưng
   `buildTerrain` nay đọc thêm **một hằng số thứ hai**: `roadCellCandidates()` từ `cityLayout.js`.
   Đây KHÔNG phải cửa sau cho tiến độ lọt vào: đó là danh sách **ỨNG VIÊN** (80 ô, suy một lần từ
   `CITY_GRID_SIZE`), không phải mạng đường đã hiện. Mạng đã hiện thì CÓ đổi theo kỷ và theo số
   phiên (công trình chiếm mất ô); ứng viên là **tập cha thật sự** của mọi mạng đã hiện, nên khoá
   địa hình vào nó là một lời hứa **CHẶT HƠN** ADR-007, không phải lỏng hơn. Ba bài test ở
   `cityLayout.test.js` khoá đúng ba mệnh đề ấy (ứng viên bất biến · ứng viên là tập cha · mạng đã
   hiện thì KHÔNG bất biến — đừng dựa vào nó).
   · **Luật ĐẤT không đổi**: 64 ô đất vẫn là bội số nguyên của một bậc thềm, đo lại từng ô trước và
     sau bản vá thì **giống hệt, không một ô nào nhúc nhích**.
   · **Luật ĐƯỜNG mới**: 80 ô đường được san thành dốc thoải, có **trần độ dốc lấy từ ngoài đời**
     (Baldwin Street, Dunedin NZ — 34,8%, con phố dốc nhất thế giới), nên cao độ của chúng KHÔNG
     còn là bội số của bậc thềm. Đây là chỗ duy nhất trong `terrain.js` phá tính "mọi cao độ đều
     lượng tử hoá", và nó phá có chủ đích.
   · Phép san là **trung vị của BA hàm C-Lipschitz** (bao dưới · bao trên · hai trần từ đất bên lề).
     Chọn trung vị vì nó là cách duy nhất giữ được **cả hai** lời hứa cùng lúc (phố không dốc quá
     Baldwin **và** bờ đất bên lề không dốc quá 1:1) — lấy trung bình hai bao thì không tôn trọng
     được trần nào cả, đã thử và đo ra là sai. Trung vị của ba hàm C-Lipschitz vẫn C-Lipschitz, và
     điểm bất động của phép quét là DUY NHẤT ⇒ không phụ thuộc thứ tự duyệt ⇒ tất định, đúng ADR-007.
   · Hệ quả nhìn thấy được: ranh thềm cắt ngang đường nay là một **đoạn dốc** thay vì một bức tường.
     Vì đường nằm ở mọi hàng/cột thứ 4, gần như mọi ranh thềm đều đi qua đường, nên cả thành phố
     mềm hẳn đi — mà **quan trắc quan trọng nhất là dải cao độ của ĐẤT không hề thu hẹp**: địa hình
     vẫn cao thấp đúng như cũ, chỉ có các BẬC hoá thành DỐC.

5. ⚠️ **NHIỄU BẺ CONG, KHÔNG CỘNG — VÀ MỖI KỶ KHAI MỘT HƯỚNG THẤP (2026-08-20, ADR-045).** Đây là
   thay đổi lớn nhất của `terrain.js` kể từ Phase 7B, và nó đổi **ý nghĩa** của trường cao độ chứ
   không chỉ đổi giá trị.
   · **Nhiễu nay dịch VỊ TRÍ LẤY MẪU của trường hình học** (`WARP_CELLS = 1,8`), không cộng vào giá
     trị trả về. Phép cộng cũ **cắt vụn** đường đồng mức — mỗi bướu nhiễu đẻ một cực trị cục bộ —
     nên một sườn dốc đều biến thành một dãy gợn; đo được **36,7 lần đổi chiều** dọc một đường cắt
     (một quả đồi thật đổi 1–2 lần). Bẻ cong toạ độ chỉ **uốn lượn** đường đồng mức ⇒ **15,8**.
   · **Bảng `ERA_TERRAIN` có thêm hai trường: `drain` (hướng thấp — bắc/nam/đông/tây) và `tilt`**
     (trọng số trộn giữa "hình của kỷ" và "triền dốc đều theo hướng ấy"). `HUONG_THAP` là bốn hàm
     thuần. Mỗi dòng buộc vào `country` mà `eraStyle.js` khai và phải viết được thành `note` — đây
     là khuôn ba lớp lần thứ **BẢY**. Không có trường này thì cái "hướng" duy nhất trong cảnh là
     hướng của hạt nhiễu, tức đất cao thấp **không có lý do địa lý nào**.
   · **Trong lưới thì THOẢI, ngoài lưới mới GỒ GHỀ, và gồ ghề CÓ HƯỚNG.** `surfaceHeightAt` đổi từ
     khoảng cách Chebyshev sang `Math.hypot` (vành ngoài thôi vuông góc) rồi cuộn xuống theo đúng
     `HUONG_THAP` của kỷ (`OUTER_TILT = 0,55`).
   · ⚠️ **Điểm 2 ở trên (bước CĂNG TRƯỜNG) vẫn đúng, nhưng nay đã biết mặt trái của nó**: chuẩn hoá
     min/max rồi chia bậc **ĐỀU BỀ RỘNG** trên một **TỔNG** của nhiều trường thì phân bố **luôn dồn
     về giữa** (định lý giới hạn trung tâm thu nhỏ). Dạng `rolling` vì thế từng có một bậc nuốt 63%
     số ô đất. Cách chữa **KHÔNG** phải nới cổng 60% mà là chọn `tilt`/`relief` theo địa lý thật —
     xem ADR-045. Sau đó danh sách ngoại lệ của cổng ấy về **rỗng**, kể cả kỷ 4 (ADR-032 b).
   · Kết quả đo (`scripts/terrain-score.mjs`, mốc nền `9c7032c`): chênh cao trong lưới tệ nhất
     **2,70 → 0,90**; bậc giữa hai ô kề nhau **1,15 → 0,45**; số lần đổi chiều **36,7 → 15,8**;
     **R² hướng 0,174 → 0,434**; khớp KHUÔN sau bản vá **0,776** (**11/14** kỷ đọc ra được hình mình
     khai — bản nền không trả lời được cột này vì chưa export `geometricTemplate`). Thềm bậc **còn
     sống ở 14/15 kỷ**. Hình học: **−176 tam giác (−0,012%)**, **0 lệnh vẽ đổi**.
   · ⚠️ **`drain` PHẢI TRÙNG `settingStyle.side`, và đây là một BẤT BIẾN LIÊN BẢNG có test khoá.**
     Buộc `drain` vào `country` là chưa đủ — một đất nước có bốn phía, một dòng sông chỉ có MỘT.
     Lần đầu đặt hai bảng cạnh nhau thì **9/14 kỷ lệch hoặc ngược hẳn**, tức nước chảy lên dốc. Nay
     `terrain.test.js` khoá `drain === side` ở cả 14 kỷ có nước (`kyKho === [1]`), cùng khuôn với hai
     bất biến `country` đã có (`floraStyle`↔`eraStyle`, `streetStyle`↔`eraStyle`).
   · ⚠️ **Biên độ lượn của vành đất ngoài lưới là một QUAN HỆ với `WATER_DROP_BELOW_PLAIN`**
     (`ROLL_HEADROOM_SHARE = 0,70`), không phải hằng số — và phép nén là **bão hoà `tanh`, không
     kẹp**, để không phá thứ tự giữa các kỷ. Đây là thứ duy nhất giữ cho vành đất KHÔ không tụt
     xuống dưới mặt nước.
   · ⚠️ **ĐÍNH CHÍNH 2026-08-21 (ADR-046) — CÂU DƯỚI ĐÂY TỪNG ĐÚNG VÀ NAY ĐÃ SAI.** Bản trước ghi:
     *"Việc này KHÔNG chữa được cái 'bệ vuông' — bo tròn cao nguyên mà giữ đủ 144 ô thành phố trên
     đất PHẲNG cần tấm đất rộng thêm 12,2%, tức đụng `APRON_EDGE`/`terrainSurfaceReach`."* Lập luận
     ấy chặt chẽ nhưng đứng trên một tiền đề đã bị gỡ: **144 ô thành phố KHÔNG cần đứng trên đất
     phẳng** — chúng chỉ cần đứng trên đất *thoải hơn* (nhà vẫn đứng ở cao độ cao nhất dưới bóng
     mình, phần hụt vẫn có bệ kè). Bỏ chữ "phẳng" đi thì không còn phải nới tấm đất, và cái bệ được
     xoá bằng ba việc khác hẳn: nới **vùng bằng** rộng 2,85…12,15 ô với mép **méo** (`APRON_CELLS`
     × `APRON_SPREAD`), hạ `APRON_DROP` 0,62 → 0,18, và **xoá hẳn** phép `settle`-về-phẳng
     (`APRON_EDGE` đổi tên → `PLATE_PAD_CELLS`, giá trị giữ 3,4 nên `terrainSurfaceReach` KHÔNG
     đổi). `TECH_DEBT #53` vì vậy cũng phải đọc kèm khối đính chính ở đầu mục ấy.

### 7.14 Light and colour as one system

**Ánh sáng và màu là một hệ THỐNG NHẤT, không phải các nút chỉnh rời (2026-08-12, Phase 3C)**:
bốn thứ dưới đây khoá lẫn nhau, đổi một cái phải soi lại ba cái còn lại.
1. **Hướng nắng** (`SUN_DIRECTION`, `sceneGraph.js`) phải LỆCH SANG BÊN so với hướng nhìn mặc định
   của camera (`DEFAULT_YAW` ở `orbit.js`). Nắng trùng trục nhìn = đèn flash: mọi mặt sáng đều
   nhau, bóng trốn ra sau, hình khối bẹp. Đây là lỗi **không lộ ra khi đọc code** (vector trông
   hoàn toàn hợp lý), nên có test hình học khoá lại ở `components/city/cityRenderers.test.js`.
2. **Tone mapping** (`applyPaintedLook`) quyết định dải sáng bị CẮT hay bị NÉN — và nó đổi cách mọi
   màu trong bảng hiện ra. Đổi nó ⇒ phải soi lại mọi chỗ dựa vào chênh lệch màu nhỏ.
3. **Tỉ lệ nắng / đèn nền** là thứ tạo chiaroscuro. ⚠️ Chiaroscuro là KHOẢNG CÁCH sáng–tối, không
   phải "tối đi": theme tối cần NHIỀU đèn nền hơn theme sáng, vì phải kéo vùng sáng lên.
4. **Bảng màu theo theme** (`palette3d.js`): hai theme là hai CẢNH khác nhau (nắng chiều ấm ↔ chạng
   vạng xanh lam), không phải một cảnh vặn nhỏ độ sáng. Theme tối giảm mạnh độ tươi — ánh sáng yếu
   thì mắt mất khả năng phân biệt màu.
5. **Giờ trong ngày** (`engine/city3d/daylight.js`, Phase 3D) là trục THỨ NĂM cắt ngang cả bốn thứ
   trên: cùng một thành phố, mở lúc 6 giờ sáng và 11 giờ đêm phải ra hai bức khác hẳn. Sáu chặng
   rời rạc (không nội suy — cảnh chỉ dựng lại khi bố cục đổi, nội suy sẽ tính cho một thứ không ai
   thấy chuyển động). ⚠️ **"Theme tối" ≠ "trời đã tối"**: theme là sở thích của Đàm, giờ là sự
   thật — nên giờ đêm ép cảnh sang bảng màu tối ở CẢ hai theme, nếu không thì ai để theme sáng sẽ
   vĩnh viễn thấy giữa trưa.

⚠️ **MỘT VAI MÀU PHẢI ĐỌC ĐƯỢC TRÊN THỨ NÓ NẰM CẠNH, NÊN NÓ PHẢI BIẾT THỨ ẤY ĐANG Ở ĐÂU**
(Phase 7D, xem **ADR-016**). Đa số vai màu trong `palette3d.js` khai một độ đậm tuyệt đối cho từng
theme, và điều đó ổn vì chúng đứng một mình. **Mặt đường thì không**: cả công dụng của nó là được
đọc ra như một lối đi TRÊN mặt đất, tức nó là một QUAN HỆ chứ không phải một con số. Viết nó thành
hằng số một lần thì lần sau có ai chỉnh mặt đất là quan hệ ấy gãy trong im lặng — và đã gãy thật:
Phase 3M nâng độ đậm mặt đất ban đêm 0,286 → 0,400, mặt đường giữ nguyên 0,42, nên **suốt nhiều
ngày ban đêm mặt đường tàng hình** (cách mặt đất 0,012–0,020 thay vì 0,13). Nay `road`/`roadLane`
đo mặt đất thật rồi tự đặt mình cách ra, giữ đúng chiều của vật liệu (đường đất SÁNG hơn nền cỏ,
nhựa đường TỐI hơn). Vai màu nào sau này cũng phải "đọc được trên nền X" thì làm y như vậy, đừng
khai một con số rồi tin nó đứng yên.

⚠️ **NHƯNG QUAN HỆ ẤY CHỈ CÓ SÀN, KHÔNG CÓ TRẦN — VÀ ĐÓ LÀ NỬA CÒN LẠI, SỬA Ở PHASE 9D**
(xem **ADR-025**). Phép đẩy của Phase 7D **CỘNG** 0,13 vào chênh lệch riêng của vật liệu chứ không
lấy 0,13 làm sàn cho TỔNG, nên vật liệu nào vốn đã xa mức trung tính thì bị đẩy **hai lần**: nhựa
đường kỷ 11 nhận tổng đẩy 0,289 và render ra độ sáng **0,113** trong khi mặt đất 0,406 — dưới ngưỡng
0,12 mà mắt còn đọc ra chi tiết, **xét riêng vật liệu, trước khi bóng đổ chạm vào**. Con đường thành
cái rãnh. Nay `roadContrastGap` **bão hoà**: sàn 0,13 · trần 0,26 · vẫn đơn điệu ngặt (vật liệu xa
trung tính hơn vẫn nằm xa đất hơn, nên bão hoà không nuốt mất trục vật liệu).

⚠️ **VÀ CÁI TRẦN ẤY MỘT MÌNH KHÔNG ĐỦ — VÌ NÓ LÀM ĐỎ MỘT LỜI HỨA KHÁC, ĐÚNG ĐẮN.** Đây là chỗ
Phase 9D chạm tới KIẾN TRÚC chứ không chỉ chạm tới một con số. Chặn cái rãnh lại nghĩa là thu hẹp
dải độ đậm khả dụng, mà bản sắc *"15 kỷ ra 15 mặt đường"* khi ấy **chỉ nằm trên trục độ đậm** — nên
bài test ấy đỏ ngay ở cặp **11↔13**. Nó đỏ đúng: Manhattan và Tokyo **đều lát nhựa đường**, gần nhau
về màu là sự thật vật lý. Gốc rễ không phải cái trần, mà là **một trục đang gánh việc của mười**.

⇒ **Luồng mới, ba lớp tách bạch** (`engine/city3d/streetStyle.js` → `render3d/terrainMesh.js` →
`palette3d.js`): bảng 15 kỷ × 10 trường trả lời *"con đường kỷ này TRÔNG NHƯ THẾ NÀO"* (bề rộng đại
lộ · bề rộng ngõ · vật liệu lát · cỡ viên · độ mòn · bó vỉa · vỉa hè · vạch kẻ · kiểu mép); tầng vẽ
chỉ DỰNG theo bảng; bảng màu chỉ còn lo MÀU và chỉ còn hai lời hứa về màu (bảng không dẹt · không
hai kỷ trùng khít mã màu). Phép đo bản sắc chuyển sang **8 trục cấu trúc** ở `streetStyle.test.js`.
Ba hệ quả kiến trúc đáng nhớ:
1. **`carriagewayShape` xoá luôn khái niệm `variant` khỏi tầng vẽ.** Bề rộng là đại lượng của MẶT
   CẮT NGANG; bản đầu áp nó lên cả chiều DỌC nên đường vỡ thành những mảng rời rạc. Bản vá 9D —
   *mép giáp ô đường thì vươn tới ranh giới, mép giáp đất thì dừng ở nửa bề rộng* — làm đường dọc,
   ngã tư và đầu đường cụt tự đúng, không cần ba nhánh mã. ⚠️ **Nhưng nó giữ nguyên một giả định
   chưa ai viết ra: lòng đường một ô là MỘT hình chữ nhật** — mà hình chữ nhật chỉ có hai bề rộng
   còn ngã tư cần bốn, nên ngã ba buộc phải phình trọn ô theo hướng có nhánh dù nhánh ấy chỉ rộng
   một phần ba. Đo ở Phase 12: **45% số mép đường có một bậc vuông góc**, bậc lớn nhất 0,380 ô.
   **ADR-031** thay hình chữ nhật bằng **một LÕI + tối đa bốn CÁNH TAY loe**, bề rộng chỗ nối do cả
   hai ô cùng suy ra bằng `min(nửa của tôi, nửa của hàng xóm)` — một phép ĐỐI XỨNG, nên hai ô kề
   nhau không còn cách nào lệch. Đo lại: **0%**. Kèm `MAX_AVENUE = 0,96` (cánh tay cần chỗ để loe;
   `avenue: 1,00` vừa làm cánh tay dài bằng 0 vừa nuốt sạch vỉa hè của chính kỷ ấy).
2. **Cả hệ đường vẫn là MỘT hình học, MỘT vật liệu, MỘT lệnh vẽ.** Bó vỉa/vỉa hè/vạch kẻ phân biệt
   nhau bằng `ROAD_PART` (thuộc tính đỉnh) chứ không bằng mesh riêng — nên số lệnh vẽ đứng yên
   **13 → 13**. Cái giá đã biết và chấp nhận: vỉa hè không có độ nhám riêng, nó chỉ sáng hơn.
3. **Bảng đường buộc cứng vào `eraStyle.js` qua `country`** (có test bắt), y như `floraStyle.js`.
   Không có ràng buộc ấy thì 15 dòng là 15 lần chọn bừa — mà chọn bừa chính là thứ đã sinh ra 15 kỷ
   đường giống hệt nhau ngay từ đầu.

⚠️ **BẦU TRỜI KHÔNG ĐƯỢC PHA BẰNG CÁCH XOAY GÓC MÀU** — họ lỗi này đã lộ ra BA lần trong cùng một
Phase, mỗi lần ở một chỗ khác nhau, và cả ba lần chỉ ảnh chụp mới thấy chứ đọc code thì không:
cộng thẳng offset độ (`skyShift`) · nội suy góc màu về đích cố định · pha sắc kỷ bằng `mixHue`. Gốc
rễ giống hệt nhau: nội suy góc màu luôn đi ĐƯỜNG NGẮN trên vòng tròn màu, mà hai đầu màu của bầu
trời (cam bình minh ↔ lam) nằm gần như ĐỐI DIỆN nhau — đường ngắn đó chạy xuyên qua vùng TÍM, và
khi hai đầu cách nhau đúng ~180° thì hướng đi còn lật ngẫu nhiên. Kết quả từng thấy: chân trời giữa
trưa hồng phấn, đỉnh trời bình minh tím sen, đèn bán cầu tím. Cách đúng là cách của người vẽ: từ
cam sang lam thì **đi qua màu xám**. Góc màu vẫn tốt cho VẬT LIỆU (tường/mái/đá, nơi các góc màu
gần nhau nên không bao giờ lật hướng).

⚠️ **CẬP NHẬT 2026-08-13 (Phase 3V) — CÙNG KẾT LUẬN, NHƯNG NAY ĐẠT BẰNG ĐƯỜNG KHÁC. Đoạn trên tả
đúng LỖI nhưng đơn thuốc của nó (trộn RGB) hoá ra gây một bệnh thứ hai.** "Đi qua màu xám" diệt
được màu tím, nhưng nó cũng diệt luôn màu XANH: trưa khai `horizonHue: 205` với lực kéo mạnh nhất
ngày mà đỉnh trời vẫn ra `#b1a790` — **41° vàng nâu** — vì đường thẳng nối hai sắc gần đối nhau
trong RGB dừng lại ở vùng trung tính chứ không tới được sắc đích. Cả năm chặng ban ngày nằm gọn
trong dải 19°–41°, chỉ đêm thoát ra (`TECH_DEBT.md` #15). Nên `skyward` nay **xoay sắc bằng vector
chroma**, và giữ nguyên lời hứa "không bao giờ tím" bằng một cơ chế khác — vẫn là cơ chế "đi qua
màu xám", chỉ là phát biểu chính xác hơn:

> **Độ dài của vector tổng chính là mức độ CÓ NGHĨA của phép trộn.** Hai sắc cùng hướng → dài 1 →
> giữ nguyên độ tươi. Hai sắc gần ĐỐI NHAU → vector triệt tiêu → **độ tươi bị kéo về xám**, đúng
> chỗ mà phép nội suy góc màu ngày trước cho ra màu tím rực. Một dòng: `s × min(1, |v| / 0,5)`.

Vì sao tin được rằng lần này khác: bản đầu của Phase 3V **thiếu** đúng dòng đó, và bài test quét đủ
15 kỷ bắt ngay ra `#bd818e` (nước lúc 5 giờ, kỷ 6 sắc tím) — **lần thứ TƯ của cùng họ lỗi**. Tức
là đường xoay sắc thật sự có nguy cơ đó, và dòng chặn kia đã được thử ngược cho thấy nó chặn thật.

⇒ Luật hiện hành: **bầu trời được xoay sắc, NHƯNG độ tươi phải nhạt dần theo độ mơ hồ của phép
trộn.** Khoá bằng test quét 24 giờ × 2 theme × **đủ 15 kỷ thật** (mở rộng từ 6 kỷ mẫu — chính bộ
mẫu cũ đã để lọt lỗi mái tím ở 6/15 kỷ), soi cả **mặt nước** ở `palette3d.test.js`.

⚠️ **BAN ĐÊM BỊ LÀM TỐI HAI LẦN** — và đây là cái bẫy số học đã cho ra một ảnh chụp mặt đất
`#030401` (gần đúng số 0). Giờ đêm vừa chuyển SƠN sang bảng màu tối (~2,9×) vừa làm MÀU ĐÈN tối đi
(đèn bán cầu lấy màu từ chính bầu trời đêm, ~2×) — nhân lại là ~5,8× trong khi `fillEnergy` lúc đó
chỉ bù 1,45×. Nguyên tắc rút ra: **cường độ đèn phải bù cho cả độ đậm của MÀU đèn**, hai thứ đó
nhân nhau chứ không thay thế nhau.

### 7.15 The city on the home screen — one painter, two roles

**ADR-078 (2026-09-07): the backdrop became a POSTCARD.** `focus/CityPostcard.jsx` frames the same
`CityStage` at full opacity as the first block of the Focus column (still while a session runs, alive
when idle, camera on this session's scaffold via `selection` — `CityStage` forwards it for
non-interactive tenants too; a phantom scaffold shows the auto-pick's plot at session 1, computed in
`focus/cityPostcard.js`). `CityBackdrop.jsx` and `cityBackdropScrim.js` are deleted. The paragraph
below is the history of the backdrop and still explains why the postcard is a TENANT of `CityStage`
and never a copy.

**Thành phố ra TRANG CHỦ — một bộ vẽ, hai vai trò (2026-08-12, Phase 3F)**: `city/CityBackdrop.jsx`
(deleted in ADR-078) đặt chính cảnh 3D đó làm lớp nền mờ phía sau đồng hồ ở trang Tập Trung. Nó KHÔNG dựng cảnh riêng —
vẫn thuê `CityStage`, chỉ bật bốn công tắc (`chrome`/`still`/`fill`/`interactive`). Đây là chỗ dễ
sinh bản sao thứ hai nhất trong cả dự án, mà bản sao đó sẽ phải nhớ vá song song mọi thứ về sau
(đường lùi 2D, watchdog FPS, dọn WebGL context, giờ trong ngày) — có test đọc mã nguồn khoá lại ở
`components/city/cityRenderers.test.js`.

⚠️ **Luật ở trang chủ NGẶT HƠN ở tab Thành Phố, và lý do là thời lượng chứ không phải thẩm mỹ**:
tab Thành Phố mở vài chục giây, trang chủ mở 25 phút liền. Nên ở lớp nền: **đang chạy phiên ⇒ đứng
yên tuyệt đối** (0 nhịp rAF, không phải "vẽ lại cùng một hình"), **điện thoại ⇒ luôn đứng yên** (dải
thành phố ló ra sau thẻ đồng hồ quá hẹp để mắt nhận ra chuyển động, trong khi giá phải trả y hệt
máy bàn), **không nhận thao tác** (bật `interactive` thì `wheel` với `passive:false` sẽ nuốt cú cuộn
trang), và **hỏng thì biến mất không một lời** (`fallback={() => null}` — mọi chỗ khác trong app
hiện bảng báo lỗi, riêng chỗ này thì không, vì thứ nó nằm phía sau là công cụ chính của cả app).
Máy không chạy được 3D ⇒ KHÔNG lùi về bản 2D ở đây: bản 2D isometric là hình minh hoạ sắc nét có
viền, đặt sau lưng đồng hồ nó đọc ra "ảnh dán nhầm chỗ" chứ không ra "khung cảnh".

⚠️ **VAI MÀU KHÔNG CHỈ LÀ "MÀU GÌ", CÒN LÀ "ĐƯỢC ĐỐI XỬ THẾ NÀO"** (`parts.js`). Khi vai chỉ dùng
để tra màu thì cửa kính và mặt nước dùng chung vai `glass` là tiện. Ngày vai bắt đầu quyết định
HÀNH VI — ban đêm mọi khối vai `glass` tách sang khối tự phát sáng để làm ô cửa sáng đèn — thì việc
dùng chung lập tức thành lỗi: cái ao biến thành một tấm vàng rực giữa thành phố tối. Thêm vai mới
(`water`) rẻ hơn nhiều so với thêm một danh sách ngoại lệ phải nhớ cập nhật.

Viền tối góc làm bằng **lớp gradient CSS**, KHÔNG phải post-processing: post-processing đòi thêm
thư viện + khung đệm toàn màn hình + vẽ lại mọi điểm ảnh mỗi khung hình, tức là khoản đắt nhất có
thể thêm vào — đúng thứ luật pin cấm. Lớp CSS đứng yên cho hiệu quả gần như y hệt với giá bằng 0.

### 7.16 Residents — motion, skeleton and gait

**Cư dân — chuyển động là hàm của THỜI GIAN (2026-08-12)**: `engine/city3d/residents.js` thuần.
Dân số **suy ra** từ (số công trình, số phiên, độ dài chuỗi), không lưu vào state — cùng nguyên tắc
với toạ độ (ADR-007) và cảnh vật, nên thêm **0 byte** vào khối JSONB đang chịu CAS. `residentAt(route,
time)` nhận thời điểm làm THAM SỐ thay vì cộng dồn vào biến trạng thái; hệ quả quan trọng nhất
không phải "test được" mà là: rời tab nửa tiếng rồi quay lại, thành phố hiện ra ở đúng trạng thái
đáng lẽ phải có thay vì đứng im từ lúc trình duyệt đóng băng nó.
⚠️ **Tuyến đi phải bám quan hệ KỀ NHAU thật, không bám thứ tự mảng `roadCells`** — mảng đó đã bị
`computeCityLayout` sắp theo chiều sâu isometric cho bộ vẽ 2D xếp lớp, nên hai phần tử liền nhau có
thể ở hai đầu thành phố (test bắt được bước nhảy 3,6 ô).
⚠️ **Cư dân PHÁ luật "đứng yên = 0 nhịp rAF" một cách có chủ ý** — tab Thành Phố là màn hình mở ra
để NGẮM, chuyển động chính là nội dung của nó. Đổi lại phải có đủ ba lớp bảo vệ pin: **trần
30 khung/giây** (`targetFps` của `renderLoop`), dừng hẳn khi rời tab, và tắt sạch khi bật "giảm
chuyển động" của hệ điều hành hoặc khi xem bảo tàng. Đặt trần thì **ngưỡng watchdog phải tính theo
trần** (`slowThresholdFor` = min(24, trần × 0,7)); giữ nguyên 24 sẽ đuổi máy khoẻ xuống 2D chỉ vì
trượt vài khung.

**Cư dân là một BỘ XƯƠNG, và dáng đi là hàm của QUÃNG ĐƯỜNG (2026-08-22, ADR-053)**: ba tầng, mỗi
tầng một việc, đúng khuôn `floraStyle.js` ↔ `flora.js` — `engine/city3d/humanStyle.js` = **BẢNG 15
kỷ × 11 trục** (`country` khoá cứng vào `eraStyle.js`; đủ 15/15 kỷ từ 2026-08-23) ·
`engine/city3d/humanShape.js` = **BỘ 9 KHUÔN** (mặt tròn xoay khai bằng dữ liệu) ·
`engine/city3d/humanGait.js` = **BẢNG 14 KIỂU ĐI** (2026-08-24, ADR-057) ·
`engine/city3d/human.js` = **THƯ VIỆN HÌNH** (danh sách khối, mỗi khối gắn một khớp + một vai màu +
một khuôn) · `engine/city3d/humanPose.js` = **DÁNG ĐI** (`poseAt(body, travelled)` → góc từng
khớp) · `residents.js` giữ nguyên "bao nhiêu người, đi đâu" · `sceneGraph.js` chỉ ghép ma trận.
⚠️ **Dáng đi phải là hàm của QUÃNG ĐƯỜNG ĐÃ ĐI, không phải của thời gian.** Pha bước =
`travelled / (stride × chiều dài cẳng chân)`. Nếu lấy một hằng số thời gian riêng thì người đi
nhanh và người đi chậm cùng nhịp chân ⇒ **bàn chân trượt trên mặt đất**. Cùng lý do đó, cái nhún
(`bob`) là **HỆ QUẢ** của chân trụ đang nghiêng (`legLen × (cos θ − 1)`) chứ không phải một sóng
sin riêng — nó đã được **chuyển hẳn** khỏi `residents.js`, và `sceneGraphWiring.test.js` cấm
`+ spot.bob` quay lại.
⚠️ **MỘT `InstancedMesh` MỖI KHUÔN (2026-08-23, ADR-055) — trước đó là một `InstancedMesh` duy nhất
trên hộp đơn vị.** Kích thước mỗi bộ phận vẫn đi vào ma trận co giãn; khớp vẫn xoay quanh **một
trục ngang duy nhất** (mặt phẳng đi tới) ở tầng ma trận, KHÔNG thêm trục nghiêng vào `parts.js`.
Cái đổi là hình học: một `InstancedMesh` chỉ mang được MỘT hình học, nên gom khối theo khuôn ⇒
**`humanShapesUsed(era).length` CHÍNH LÀ số lệnh vẽ cư dân tiêu**, tức thêm `(số khuôn − 1)` =
**+2…+5 lệnh vẽ mỗi kỷ**. Đây là một khoản chi có thật, chấp nhận theo đúng lời Đàm 2026-08-21
(*"không quan trọng hiệu năng"*); bảng lệnh vẽ nay là một **cái cân**, không phải một **cái cổng**.
⚠️ **Quy ước hình học: "MẶT PHẲNG = 1,0", không phải "bán kính = 0,5"** — bán kính đỉnh dựng bằng
`R = 0,5/cos(π/sides)` và các đỉnh lệch pha nửa cung, nên độ trải x/z của mọi khuôn **đúng bằng
±0,5**, y hệt hộp cũ. Nhờ vậy `partCornersAt`/`silhouetteSpanX`/`human-scale.mjs` và toàn bộ bảng
tỉ lệ cơ thể **không phải hiệu chuẩn lại một con số nào**.
⚠️ **Tam giác mỗi người 108 → 220…324 (tuỳ kỷ).** Trần đã đo lại là **319** với mẫu số kỷ 1; ca xấu
nhất phải tính đủ 15 dòng chứ không suy được nữa (mỗi kỷ một cơ thể khác nhau) — kết quả **kỷ 1 =
5,40%** trên trần 6%. Con số cũ ghi trong `human.js` lạc hậu **5,4 lần theo hướng SIẾT**, và loại
lạc hậu đó im lặng vĩnh viễn vì nó không làm gì hỏng, nó chỉ làm một hướng đi tốt trông như bị cấm.
⚠️ **`lowDetail` quay về ĐÚNG mô hình 2 hộp cũ** (`buildHumanBodyLowDetail`), và chính hàm đó cũng
là ĐỐI CHỨNG của mọi phép đo dáng đi: một mô hình không có khớp thì hình bóng phải đổi **0**. Hai
khối ấy **phải giữ khuôn `box`** — "nâng cấp" cho đẹp là phá chính vai trò đối chứng của chúng.

**DÁNG ĐI LÀ MỘT TRỤC BẢN SẮC RIÊNG, VÀ BỐN CHIỀU CHUYỂN ĐỘNG MỚI ĐỀU LUỒN QUA MỘT RÀNG BUỘC
(2026-08-24, ADR-056)**: `humanGait.js` là **BẢNG 9 KIỂU ĐI** (`stride · glide · march · mince ·
trudge · bounce · roll · bustle · saunter`), mỗi kiểu 4 trường — `knee` (co gối giả) · `sway`
(nghiêng thân sang bên) · `twist` (vai xoay ngược hông) · `headTrack` (đầu giữ thăng bằng). Trục
thứ 12 `gait` trong `humanStyle.js` buộc vào `country`, và không kỷ liền nhau nào dùng chung một
kiểu (có test khoá).
⚠️ **CO GỐI GIẢ, VÀ HỆ SỐ PHẢI LÀ `sin²` CHỨ KHÔNG PHẢI `sin`.** Mesh cứng không gập được, nên
chân đưa bị **RÚT NGẮN** (`stretchOf` nhân vào `rest.y` và `part.h`, TUYỆT ĐỐI không nhân vào
x/z). Đây không phải trang trí: một chân **cứng đơ dài đúng `legLen` thì QUỆT ĐẤT ở giữa pha đưa**
(hông ở `legLen·cos 0`, chân đưa thẳng đứng dài `legLen` ⇒ bàn chân ở y = 0) — chính cái quệt ấy
là định nghĩa toán học của dáng com-pa mà mắt gọi là "robot". Nhưng phép rút ngắn lại nới trần của
góc hông (`asin(off / (legLen · f))`), nên nó **có thể làm bàn chân trượt**. Đặt `s = sin(πu)`:
cần `√(1 − s²) ≤ f`. Với `f = 1 − c·sin(πu)` vế phải tụt **tuyến tính** ở hai đầu pha trong khi vế
trái tụt như `s²/2` ⇒ **vỡ ở MỌI `knee < 1`**. Với `f = 1 − c·sin²(πu)` thì `g(s) = 1 − c·s² −
√(1 − s²)` có `g(0) = 0`, `g(1) = 1 − c > 0`, `g′(s) = s·(1/√(1−s²) − 2c) > 0` với mọi `c ≤ 0,5`
⇒ đúng iff **`knee ≥ 0,5`**. Con số 0,5 trong `isValidGaitProfile` vì vậy là một **định lý**,
không phải một ngưỡng chọn tay, và có đối chứng dựng lại bản `sin` hỏng bắt nó phải vượt trần.
⚠️ **Ba chiều còn lại tốn 0 khối**: `sway` nghiêng thân/đầu sang bên theo `sin(2πphase)`; `twist`
xoay vai ngược chiều hông bằng cách **dịch hai khớp vai theo trục đi tới** (`shoulderZ · sin θ`) —
mesh cứng nên xoay được diễn đạt bằng phép dịch; `headTrack` cho đầu **bù lại cái nhún**
(`−headTrack · bob`), giá trị ÂM (kỷ 6) nghĩa là đầu nhún MẠNH hơn thân. Cả ba đi vào cùng ma trận
đã có, nên **0 lệnh vẽ mới, 0 khối mới**.
⚠️ **Tam giác mỗi người 220…324 → 476…628; lệnh vẽ +1 mỗi kỷ** (khuôn `chest` mới cho thân và áo
may đo). Trần tỉ lệ nâng **6% → 11%** với bằng chứng đo được, KHÔNG nâng lặng lẽ; ca xấu nhất **kỷ
1 = 9,68%**. ⚠️ Giới hạn phải nói thẳng: **ms mỗi khung CHƯA đo lại** (hộp cát chỉ có SwiftShader),
nên đây là một trần theo TỈ LỆ HÌNH HỌC, không phải một lời hứa về tốc độ.

**CHÂN GIẢI BẰNG KHỚP NGƯỢC: ĐẶT BÀN CHÂN TRƯỚC, SUY NGƯỢC RA GÓC ĐÙI VÀ GÓC GỐI (2026-08-24,
ADR-057)** — đảo ngược nửa sau của ADR-056 và **đóng `TECH_DEBT #82`**. Đàm: *"cử động khớp thật …
có thể vẽ thêm tam giác/khối mỗi ngưới tới lúc nó bo tròn"*, tức thu hồi tường minh cả cái mẹo
co-gối-giả lẫn trần 11 khối mỗi người.
⚠️ **Ba dòng đầu của `poseAt` là ba dòng quan trọng nhất file**: chúng đặt hai bàn chân trong KHÔNG
GIAN THẾ GIỚI (`footOffsetAt` cho toạ độ dọc đường đi, `footLiftAt` cho độ nâng lúc đưa, `splay`
cho bề ngang), rồi `solveTwoBone` giải ngược ra góc đùi và góc gối bằng định lý hàm cosin. Mọi thứ
bên dưới là HỆ QUẢ, và không dòng nào bên dưới được phép sửa lại chúng.
⚠️ **Vì sao đảo chiều nhân quả lại xoá được nhiều ràng buộc CÙNG LÚC.** Với khớp thuận (khai góc,
tính ra bàn chân), bàn chân là ĐẦU RA — nên mỗi chuyển động mới của thân đều làm nó dịch chỗ, và
phải đi bù bằng một số hạng hiệu chỉnh riêng. Đó chính là lý do `TECH_DEBT #82` cấm ba thứ: đai
hông không được lắc ngang, không được nghiêng, không được xoay. Với khớp ngược, bàn chân là ĐẦU
VÀO, nên cả ba thành **miễn phí** và cái chân tự lo phần còn lại. ⇒ **Khi một danh sách hạn chế
dài ra mà mọi mục đều quy về cùng một câu *"vì X là kết quả chứ không phải đầu vào"*, hãy hỏi có
đảo được X không, thay vì đi bù từng mục.**
⚠️ **`pose.reach` là bất biến cốt lõi** — tỉ số giữa khoảng cách hông→bàn chân và tổng chiều dài
hai đoạn xương. Chạm 1 là chân duỗi thẳng đơ; vượt 1 là bàn chân nằm ngoài tầm với, phép giải buộc
phải kẹp lại, và bàn chân TRƯỢT. Nó chỉ vào NGUYÊN NHÂN, còn "trượt" chỉ là triệu chứng. Đo được:
cao nhất **0,9928** (kỷ 12, `march`), trượt lớn nhất trên 210 tổ hợp **4,86 × 10⁻¹⁷ ô** — sai số
dấu phẩy động, không phải một dung sai.
⚠️ **Khớp nay có HAI trục**: `a` ngửa quanh trục ngang-màn-hình (bước chân), `b` lắc quanh trục đi
tới (đai hông nghiêng). Thứ tự ghép **cố định `Rx(b) · Rz(a)`** ở cả `rotateByJoint` (tầng thuần)
lẫn `sceneGraph.js` (`jointSpin.premultiply(jointRoll)`), và `sceneGraphWiring.test.js` chạy CẢ HAI
đường rồi so — ghép ngược thứ tự ra một tư thế khác hẳn mà vẫn hợp lệ về hình học, tức không gì
đỏ lên.
⚠️ **Bảng dáng đi 9 → 14 kiểu, 4 → 6 trục** (`lift · flex · sway · twist · headTrack · splay`).
Trường `knee` và toàn bộ định lý `sin²`/`knee ≥ 0,5` của ADR-056 **đã bỏ** — không phải vì sai mà
vì tiền đề *"mesh cứng không gập được"* bị gỡ (bẫy Phase 8C). `gaitOf()` nay nhận CẢ một hồ sơ đầy
đủ chứ không chỉ một tên, vì bài "dây nối" cần bơm được một giá trị KHÔNG có trong bảng; đổi lại,
test ĐÒI bảng kỷ khai `gait` là một chuỗi ở cả 15 kỷ, để bảng không lợi dụng lối bơm ấy.
⚠️ **SỐ VÀNH quyết định "phẳng hay không", KHÔNG phải số mặt.** Một khuôn 2 vành cho ra ĐÚNG MỘT
dải sáng dọc dù `sides` bằng 8, 12 hay 64 — cả 8 mặt bên đều là hình thang PHẲNG. Thứ sinh ra dải
sáng thứ hai là một **ĐIỂM UỐN** trên đường sinh. Nay 12 mặt và 3–6 vành, mỗi khuôn cong có ít
nhất một điểm uốn (thắt gối, eo, sườn lõm). Đây là lần thứ **bảy** của *"một trường gánh hai việc"*
— lần này thứ gánh hai việc là một hồ sơ `{sides, rings}` bị đọc gộp thành một chữ "mượt".
⚠️ **Giá phải trả, nói thẳng**: 11 → **16…18 khối**/người · 220…324 → **1.616…1.928 tam giác**
(×6,4) · **+1 lệnh vẽ ở cả 15 kỷ** (khuôn `calf`). Cư dân chiếm **16,3%…26,1%** tam giác cảnh; trần
tỉ lệ nâng 11% → **30%** và trần khối 11 → **18**, cả hai theo lệnh tường minh của Đàm kèm bốn căn
cứ đo được (dư 3,2 lần trên máy thật · 80% chi phí đi theo ĐIỂM ẢNH · cư dân không đổ bóng · lệnh
vẽ chỉ +1). ⚠️ **ms mỗi khung CHƯA đo lại** (hộp cát chỉ có SwiftShader) — đây là một trần theo TỈ
LỆ HÌNH HỌC, không phải một lời hứa về tốc độ; muốn xác nhận thì `bash scripts/bench-macbook.sh`.

### 7.17 Database schema — no automatic migration

**Database schema — KHÔNG có migration tự động**: mọi thay đổi cấu trúc bảng Supabase (`game_state`,
`timer_live`, `push_jobs`, `push_subscriptions`...) đòi hỏi chạy TAY một file `.sql` trong
`supabase/` TRƯỚC KHI deploy code phụ thuộc vào nó — không dùng Prisma/Drizzle/ORM migration nào.
Thiếu bước này khiến production lỗi ngay khi ghi vào cột chưa tồn tại (đã xảy ra thật — xem
`MIGRATION.md` mục "First Action Wins"). Mọi thay đổi schema PHẢI được ghi vào `MIGRATION.md`.

### 7.18 Dependency direction — one way only

**Hướng phụ thuộc (dependency direction) — một chiều, không được đảo ngược**:
`src/engine/` (thuần, 0 phụ thuộc React/Zustand/Date trực tiếp) ← `src/store/` (Zustand, phụ thuộc
engine) ← `src/components/`/`src/hooks/` (React, phụ thuộc store + engine). `api/` là một nhánh
riêng, ĐƯỢC PHÉP import trực tiếp từ `src/engine/` (tiền lệ: `api/coach-digest.js` import
`src/engine/time.js`) vì các hàm đó thuần, không phụ thuộc DOM/browser. `src/engine/` KHÔNG BAO GIỜ
được import từ `src/store/`/`src/components/` — vi phạm chiều này là dấu hiệu coupling sai hướng,
ghi vào `TECH_DEBT.md` nếu phát hiện thay vì âm thầm bỏ qua.

## 7b. v2 — event-log architecture (stage 1, ADR-101; city + return push, ADR-102)

```
UI (v2/src/ui) ──actions──▶ useTimerApp ──cmd*(state, now)──▶ new events
                                 │                                 │
                                 ▼                                 ▼
                       reduce(events, now)  ◀──────────  logStore (persist + outbox)
                                                                   │ upload (insert-or-ignore)
                                                                   ▼
                                       events_v2 (Supabase: anon SELECT + INSERT only)
                                                                   │ pull seq > cursor · realtime
                                                                   ▼
                                                     other devices merge by id (set union)
```
- **State flow**: there is no stored state, only events. `reduce` sorts by `(at, id)` and is pure, so
  every device that holds the same set of events computes the same state.
- **Timer flow**: `dueEvents(state, now)` emits facts that are due (completion at the THEORETICAL
  end, break end) with deterministic ids; any device may emit them, the row lands once.
- **Sync flow**: outbox → upsert `ignoreDuplicates` → pull by `seq`. Flush on `visibilitychange`
  hidden and `pagehide` (iOS freezes timers), 20 s poll, realtime INSERT. Dev hosts: off unless `?sync=1`.
- **Notification flow**: v2 schedules `v2-focus-complete` / `v2-break-over` jobs through the shared
  `api/push/schedule.js`; `dispatch.js` delivers a job only to subscriptions whose `platform`
  prefix matches the job's `payload.app` (`subscriptionMatchesJob`).
- **GPT edition (2026-10-22)**: `/v2/?edition=gpt` selects a lazy presentation layer in
  `v2/src/gpt/`. It shares `useTimerApp`, the event log, FocusPanel, StatsView and SettingsView;
  there is no second timer or database. `GptScene` inherits canvas lifecycle, picking and camera
  navigation from `CityScene`, specializes GPT detail/quarter framing, and draws architectural
  completion parts on unchanged plot centers, except the authorized Chua Cau river projection (ADR-105).
  Only City mounts the actual three.js scene; Focus has a lightweight progress companion. A labelled read-only 3D sample
  previews completed architecture; it supports selection and camera navigation without events.
  GPT uses CityScene.renderScene with a multisampled composer, bloom and one final OutputPass;
  the base edition keeps its direct renderer. No illustrative backdrop replaces the city.
  Hoi An delegates its five building types to `gpt/hoian.js`; the other skins keep the shared kit.
  Session mosaics remain individually pickable. Local art preferences use `dc-gpt-appearance`
  only. Explicitly labelled postcard buildings are render-only and never enter the event log.
  v1 links to the edition from the sidebar and Settings; `/` and `/v2/` remain available.
- **Storage flow**: localStorage `dc-pomodoro-v2` on each device; cloud `events_v2`. v2 never writes
  `game_state` / `timer_live`; `legacy.js` reads `game_state` once, read-only, for the history import.
- **Hoi An catalog (2026-10-23)**: ten additive immutable blueprint keys live in
  `engine/catalog.js`; existing plan payload/reducer handles them without a new event or migration.
  `gpt/heritage.js` composes the shared Hoi An kit and construction footprints. Source notes and
  collection state are read-only projections; old blueprint models and plots remain unchanged.
- **Regional study (ADR-106)**: `gpt/world.js` creates opt-in render-only district models with variable footprints. It never migrates earned plots or writes events. `engine/stats.js::journalEntries` supplies shared bounded journal UI filters/totals.
- **Minute construction (ADR-104)**: new plans version their unit (`minutes`, version 1); the pure
  city reducer allocates exact completed `focusedMs` FIFO with lossless yard fragments. Historical
  unversioned plans keep session/bonus semantics. Shared progress helpers drive both 3D views,
  planner/report/ledger and return digest. No schema/event rewrite; reload old clients.
- **City flow (stages 2–4, ADR-102)**: `buildCity(events, reduce(events, minute), minute)` derives
  bricks → buildings (FIFO, yard when nothing planned) → residents, lanterns, statues, festivals,
  era. The only stored choices are `build.plan` / `build.cancel` events (`cmdPlan` / `cmdCancelPlan`).
  `CityScene` (three.js, lazy chunk) receives the derived model and rebuilds only when its signature
  changes; `layout.js` and `sky.js` decide positions and light, purely.
- **Return push flow**: the 17:00 `coach-digest` cron runs v1's digest and `runV2Digest` side by
  side (`Promise.allSettled`). `runV2Digest` pages `events_v2` with the service role, asks the pure
  `pickV2Nudge` for at most one message, and sends it to v2 subscriptions only (`sendToApp`).

## 8. Quy tắc lâu dài (bắt buộc cho mọi thay đổi tương lai)

1. **Đọc trước khi sửa**: `START_HERE.md` + `CLAUDE.md` + file liên quan — xem NGUYÊN TẮC ƯU TIÊN
   SỐ 1 trong `CLAUDE.md`; Project Governance Protocol nay ở `docs/GOVERNANCE.md`.
2. **Phát hiện logic bị chép tay ≥2 nơi** → gộp thành 1 abstraction dùng chung (tham số hoá đúng
   khác biệt THẬT nếu có, đừng ép giống nhau nếu chúng thực sự khác — xem ví dụ `BadgeKit.jsx`
   dùng prop `variant` thay vì bắt 2 nơi trông giống hệt nhau).
3. **Không tạo file/thư mục rời rạc** — đặt đúng vị trí theo cấu trúc ở `PROJECT_STRUCTURE.md`.
4. **Sau MỌI thay đổi cấu trúc** (thêm/xoá/đổi tên file, đổi kiến trúc) → cập nhật ngay
   `PROJECT_STRUCTURE.md` (+ `ARCHITECTURE.md` nếu đổi luồng dữ liệu, + `MIGRATION.md` nếu có
   migration thật, + `ARCHITECTURE_DECISIONS.md` nếu là một quyết định có trade-off đáng ghi) +
   `START_HERE.md`/`BAN_GIAO.md`. Chưa cập nhật tài liệu = chưa xong việc (xem Definition of Done ở
   `docs/GOVERNANCE.md`).
5. **Không đổi hành vi khi refactor thuần tuý** — nếu phát hiện bug thật trong lúc dọn dẹp, sửa
   nhưng phải NÊU RÕ đó là sửa bug (không lẫn vào phần "chỉ di chuyển code").
6. **Phát hiện nợ kỹ thuật mới trong lúc làm** → xử lý luôn nếu rủi ro thấp, nếu không phải ghi
   vào `TECH_DEBT.md` (không được để chỉ tồn tại trong hội thoại rồi mất khi phiên kết thúc).

### Versioned real parcels (2026-10-25, ADR-107)
`v2/src/engine/parcels.js` is pure and imports catalog data and the versioned map reference module. Shared city commands/replay use it
for version-2 minute plans with persisted site geometry. Legacy grid plans retain the original path;
reservation ownership protects later legacy candidates and survives partial cancellation.
GPT projects site dimensions into its shared building/worker/pick transforms. `art.js` re-exports
the existing river address mapping from the pure parcel module; there is one implementation.
Research/proportion limits: `docs/HOI_AN_PARCELS.md`. No log/schema migration or second economy.


### Unified map-led city (2026-10-27, ADR-108)
A dated OSM JSON snapshot flows through `engine/hoianMap.js` into pure mapped-site validation
and the GPT regional renderer. Coordinates are never fetched during replay. Existing grid
and site.version1 plans retain the old allocator; new GPT monument choices explicitly use
site.version2/mapVersion1 under the existing workVersion2 event contract. Canonical writes
still pass through cmdPlan; no migration or second store. A mapped collision cannot silently
fall back to an unrelated version1 address. `regionalCity` composes reference/context records
with original earned building objects for rendering only. All preview controls use this same
world and shared heritage kits; synthetic records never become session credit.

### GPT street/model clearance (2026-10-28)
The existing `hoianMap.js` also projects interpreted road/walking corridors from the fixed map.
`GptScene` uses them at rebuild time to bound and fit emitted model instances about unchanged
plot/site anchors, before static upload. Context rejection affects presentation only; it never
feeds commands, allocation or event replay. Road terrain is independent of progress. See
`v2/DESIGN.md` for visual compression and legacy-anchor limitations.

### Polygon-native GPT context (2026-11-15)
Retained building-envelope records gain versioned OSM way outlines from the2026-11-15 retrieval.
The GPT renderer passes those outlines through `gpt/footprints.js`: subtract fixed road walking
corridors, protected recorded/sample lots and prior neighbouring context; generate walls and
clipped pitched roofs directly in the remaining polygon. This presentation path bypasses whole
rectangle scaling for polygon-native context. Old accepted building kits and dated facade profiles
keep their existing rendering path, with unchanged event/site/plot coordinates and picking.
Material-merged geometry has a two-layout renderer cache; no polygon booleans run per frame.
This is community building-footprint fidelity, not cadastral property ownership or exact interiors.

### GPT riverfront (2026-12-29)
The lazy GptScene reads a fixed shoreline and the tagged An Hoi bridge spans from projected
map ways. It passes the same shoreline into the reflector, quay and riverside placements.
Vertex-coloured geometry is shared across redraws. Scene materials and instances follow the
existing cleanup and daylight cycle. These drawings have no plot, picking or event identity.
The south-bank facades use the Nguyen Phuc Chu axis only. They stay outside the mapped
outline inventory. A street and protected-lot clearance check filters their rotated envelopes
at rebuild. Local indexed meshes and normalized vertex colours share the two river materials.
Mapped water samples the existing reflection with two displaced UVs in a single surface pass.

### Mapped old town presentation (2026-12-30)
The clipped outline builder emits recessed bays on fully contained strips and records
available mounting points for the lanterns. The scene merges large material streams in
neighbourhoods. Unit normals are packed while source-space positions retain Float32 precision.
The two-layout cache also holds suspended lighting and the shade map of the final outlines.
World-mapped surfaces use their own projected coordinates. Ceramic tiles use roof-local axes.
After fitting the other kits, place trees and reserve their crowns before adding street props.
Street frames use distances along existing map ways. No view, material or decoration writes
to plans, focus history or site inventory.
