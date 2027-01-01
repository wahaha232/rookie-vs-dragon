# 職場勇者傳 Office Hero Saga

單機 16-bit 像素風職場 RPG。你是科技公司的新人，要在試用期裡找出「惡龍」的真面目。
七個章節、四種結局、回合戰鬥、支線任務、解謎與成就，介面與劇情有繁體中文和英文。

*A single-player 16-bit style office RPG that runs in the browser. Traditional Chinese and English.*

- 用瀏覽器就能玩：不用安裝、不用帳號、不連伺服器
- 以 Windows 桌面的 Chrome、Edge 為主
- 原生 JavaScript 與 Canvas，沒有使用任何套件；圖像由程式產生，音樂與音效有一部分是 `audio/` 裡的音檔、其餘由程式合成，字型為 GNU Unifont

## 故事

報到第一天，你只想順利拿到識別證。結果公司最老、最沒有人敢碰的系統 DRAGON，把「核心模組維護者」填上了你的名字。

規格書自己改了內容，錯誤一夜之間冒出三百多個，同事提到十年前的事就不再說話。你有九十天試用期，要弄清楚惡龍到底是什麼，也要決定自己想成為怎樣的人。

故事、人物與公司皆為虛構。完整劇情在[故事大綱](docs/故事大綱.md)，**內有結局劇透**。

## 怎麼玩

在公司各樓層走動，和同事對話、接任務、解謎、開箱子。頭上有「!」的人或物件和任務有關，畫面上也會提示目前的主線目標。

- **戰鬥**：碰到地圖上的怪物就會開戰。先替全隊下指令，再依速度行動，畫面上方會預告順序。用「分析」查看敵人的弱點；敵人蓄力時，先防禦再反擊。
- **夥伴**：最多四人一起出戰，同伴會隨劇情加入。
- **成長**：升級會得到技能點，可以在「專精」學習和強化技能。商店有武器、防具、配件與補給品。
- **休息**：咖啡機可以恢復 HP 與 MP。戰鬥中倒下的人會帶著「過勞」進入下一場戰鬥，先到沙發或一樓醫務站休息就能消除。
- **選擇**：對話選項會影響同事的信任，也會決定四種結局中的哪一種。
- **輸了也沒關係**：全隊倒下會回到最近的檢查點，經驗值與進度不會減少。難度分為故事、標準、挑戰，可以隨時更改。

### 啟動與操作

直接開啟 `index.html`（Windows 可以雙擊 `啟動遊戲.bat`）。

| 操作 | 按鍵 |
|---|---|
| 移動、選擇 | 方向鍵／WASD |
| 確定、對話、調查 | Enter／E／空白鍵／Z、滑鼠左鍵 |
| 取消、開啟選單 | Esc／X、滑鼠右鍵 |
| 快轉看過的對話 | 按住 X |
| 暫停 | P |
| 小地圖 | M |

也支援標準手把。按鍵、音量、文字速度、難度、語系與全螢幕都在「設定」裡。

### 存檔

進度存在瀏覽器的 localStorage：三個手動欄位加一個自動存檔。
**清除瀏覽器資料、使用無痕視窗或換電腦，進度就會不見。** 重要進度請用「存檔 → 匯出存檔」存成 JSON 檔，之後可以匯入。
不同網址的存檔互不相通，要搬移時也用匯出與匯入。

## 專案結構

| 位置 | 內容 |
|---|---|
| `index.html` | 入口與載入順序，新增程式檔要加進 `FILES` |
| `js/` | 遊戲程式：引擎、畫面、地圖、戰鬥、選單 |
| `data/` | 角色、怪物、道具、地圖、任務、成就等資料 |
| `script/` | 劇情對話，純文字格式，與程式分開 |
| `lang/` | 英文翻譯 |
| `audio/` | 音樂、環境音與音效的音檔 |
| `docs/` | 故事大綱（有劇透） |
| `test/` | 自動檢查與自動試玩 |
| `tools/build.js` | 產生 `dist/` 與 itch.io 用的 ZIP |
| `tools/font.js` | 從 Unifont 取出遊戲用到的字 |

## 寫劇情

劇本放在 `script/*.js` 的 `addScript(...)` 裡：

```text
=n1.offer @kai [m2=done n1=none]
kai: 一般台詞，用 | 換行
me: 主角說話
me*: 主角心裡想的話（自動加上括號）
-: 旁白
?kai: 有選項的問句
* 選項一 <rel.kai+1>
  kai: 選了之後的台詞（前面要縮排兩格）
  !quest n1
* 選項二 <lean.self>
  > 另一段的ID
```

- `=ID @觸發對象 [條件]`：同一對象採用第一段符合條件的對話；條件完全相同的幾段會輪流出現。會推進主線的對話優先。
- `> ID` 跳到另一段；`> @對象` 依條件再挑一段。
- 選項底下不能再放問句，請用 `>` 跳到另一段。

**條件**（空白分隔，全部成立才算）

| 寫法 | 意思 |
|---|---|
| `m1=2`、`n1=none`、`n1=done`、`n1=failed` | 任務進行到第幾步、未接、完成、失敗 |
| `+旗標`、`-旗標` | 旗標有、沒有 |
| `rel.qa>=2`、`item.card>=1`、`party.qa>=1` | 信任度、持有道具、是否在隊伍 |
| `ch=1`、`map=rd`、`new` | 章節、地圖、第一次對話 |

**選項效果**：`rel.人物+1` 信任度、`lean.傾向` 結局傾向、`+旗標`。

**指令**：`!quest`（接任務或推進）、`!done`、`!fail`、`!check`、`!give`、`!take`、`!flag`、`!battle 怪物,怪物`、`!puzzle`、`!join`、`!leave`、`!learn`、`!warp`、`!shop`、`!chapter`、`!ending` 等，完整清單在 `js/script.js` 的 `CMD`。

## 翻譯

中文是原文，英文放在 `lang/`：

- `en_ui.js`：介面文字，`{中文: 英文}`，可以用 `{0}` 代表會變動的部分
- `en_data.js`：`langData` 依資料裡中文欄位由上到下的順序對應，用 `|` 分隔
- `en_script1.js`、`en_script2.js`：一行對一句，順序是台詞、選項、選項裡的台詞

改了中文的句數，英文也要跟著改；少翻或數量不符時，`node test/run.js check` 會指出位置。

## 測試

需要 Node.js 24，不用安裝套件。

```text
node test/run.js          全部執行
node test/run.js check    資料、劇本、地圖與翻譯是否完整
node test/run.js unit     存檔、戰鬥、裝備、解謎等系統
node test/run.js screen   中英文畫面：文字超出視窗、漏翻、選單卡住
node test/run.js play     用不同玩法從報到自動玩到結局
```

加上 `-v` 會列出細節。這些測試用假的畫布執行真正的遊戲程式，不會開瀏覽器，所以改動畫面後仍要自己看一次。

## 建置與上架

```text
node tools/build.js
```

- `dist/`：靜態網站，使用相對路徑，可以放在任何子路徑
- `office-hero-saga-web.zip`：itch.io 用，上傳時勾選「This file will be played in the browser」，嵌入尺寸設 1280×720 或 960×540，並開啟全螢幕按鈕

推送後 GitHub Actions 會自動測試、建置與資安檢查，建置結果可以在該次執行的 Artifacts 下載。
部署到 GitHub Pages 要手動執行「測試與建置」並勾選 `publish`，而且資安檢查必須通過；第一次要先到儲存庫設定把 Pages 的來源改為 GitHub Actions。

## 字型

文字使用 [GNU Unifont](https://unifoundry.com/unifont/) 18.0.02 的繁體中文字形版，點陣資料在 `data/font.js`，只收錄遊戲用到的字，所以各種電腦看起來都一樣。玩家姓名若用到沒收錄的字，會改用電腦本身的字型顯示。

新增劇情後，如果 `node test/run.js check` 回報「字型沒有收錄這些字」，請從 [GNU 官方網站](https://ftp.gnu.org/gnu/unifont/)下載 `unifont_t-版本.bdf.gz`，再執行：

```text
node tools/font.js unifont_t-18.0.02.bdf.gz
```

## 授權

Copyright © 2027 wahaha232。保留所有權利。

歡迎觀看原始碼和遊玩。未經同意，請勿改作、散布或作商業使用，範圍包含程式、劇情、角色、圖像與音樂。

*All rights reserved. You are welcome to read the source and play the game. Please do not modify, redistribute, or use any part of it commercially without permission.*

例外：`data/font.js` 裡的字型取自 GNU Unifont，採用 SIL Open Font License 1.1，不在上述限制內，全文見 `OFL-1.1.txt`。

*Exception: the font data in `data/font.js` comes from GNU Unifont and is licensed under the SIL Open Font License 1.1 (see `OFL-1.1.txt`).*
