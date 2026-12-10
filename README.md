# 地城世界 — 個人 PbtA 遊戲原型

把三本規則書整合在一起的個人網頁遊戲專案：以《地城世界》（Dungeon World）的職業卡、世界與怪物為骨架，用《非凡世界》（Uncommon World）更新過的核心動作，配上《危險荒野》（The Perilous Wilds）的旅行、聚落與隨從規則。

目前版本（v0.1）是地基：統一術語表、結構化動作資料，以及一個可玩的單頁原型（角色紙 + 2d6 動作擲骰 + 動作瀏覽）。之後不管做單人 AI GM 還是多人輔助工具，都共用這一層資料。

玩法是 Michael 單人遊玩、助理當 GM／主持人：遊戲資料來自三本書與隨機表生成器（造鎮／涉險／造物／遇人風格），Pathfinder SRD（d20pfsrd）只是 GM 當場查閱魔法物品、法術與怪物的外部參考，不匯入遊戲資料。單人遊玩的流程見 [docs/solo-play.md](docs/solo-play.md)。

世界以西方奇幻為基礎，帶文藝復興奇幻義大利的風味，但不預先寫死設定：先定框架，其餘內容在遊玩中有機成長，確立後寫入 `campaign/` 固定下來。遊玩從一座城鎮開始，慢慢鞏固自己的勢力；勢力運作用時鐘自訂規則（[docs/clocks.md](docs/clocks.md)），每節單獨寫一份總結累積成編年。框架定義見 [docs/framework.md](docs/framework.md)。

## 怎麼玩

不需要安裝、不需要建置步驟，任選一種：

1. **直接開啟**：用瀏覽器打開 `index.html` 即可（動作資料有離線備援檔）。
2. **本機伺服器**（建議，資料會即時讀取 `data/moves.json`）：

   ```bash
   cd dungeonwd
   python3 -m http.server 8000
   # 瀏覽器打開 http://localhost:8000
   ```

角色與擲骰紀錄會存在瀏覽器的 localStorage，關掉頁面不會消失。

## 專案結構

| 路徑 | 說明 |
| --- | --- |
| `index.html` / `app.js` / `styles.css` | 可玩的單頁原型（原生 JS，無建置步驟） |
| `data/glossary.json` | 統一術語表：穩定 ID（如 `move.defy_danger`）、英文名、統一繁體中文譯名、各書異譯（aliases）、來源 |
| `data/moves.json` | 結構化動作資料：觸發條件、屬性、10+ / 7–9 / 6− 結果摘要（皆為簡要改寫，非原文照錄） |
| `data/moves-data.js` | 由 `moves.json` 產生的離線備援，讓直接開啟 `index.html` 也能玩 |
| `docs/design.md` | 架構、三本書如何整合、規則衝突與取捨、後續路線圖 |
| `docs/terminology.md` | 譯名整合原則與定版清單（2026-12-10 由核准的動作組合反推） |
| `docs/attributes.md` | 屬性與數值整合規格：六屬性、HP／XP、持點、隨從數值、聚落三軌、戰線、角色紙欄位總表 |
| `docs/solo-play.md` | 單人遊玩定位：助理當 GM、資料來源、節次流程、外部參考的使用方式 |
| `docs/framework.md` | 遊戲框架：五層架構、西方奇幻基礎、義大利風味種子、有機成長規則、決策紀錄 |
| `docs/clocks.md` | 時鐘自訂規則：勢力計畫、戰線倒數、玩家計畫、城鎮勢力鞏固模型 |
| `docs/opening-plan.md` | 開團計畫：創角流程、城鎮開場生成、第一條戰線、節次迴圈與寫回清單 |
| `campaign/` | 戰役狀態（唯一真相）：角色、世界紀錄、勢力、戰線、每節總結（`sessions/`）與編年；遊玩後更新 |

改譯名時只要改 `data/glossary.json`（與 `data/moves.json` 的 `name_zh`），不要把中文名稱寫死在程式邏輯裡；程式一律用 ID 參照。

## 資料來源與授權

本專案整合以下三部作品的規則概念，動作摘要皆為簡要改寫，未收錄原書檔案或大段原文：

- **《地城世界》Dungeon World** — Adam Koebel 與 Sage LaTorra（Sage Kobold）著，文字依 **Creative Commons 姓名標示 3.0（CC BY 3.0 Unported）** 授權。本專案使用的中文譯文為 **Lee 本人翻譯**（中英對照稿）。
- **《非凡世界》Uncommon World v1.1** — J. Alan Henning（Troy Press）彙整編輯；其編修文字依 **CC BY-SA 4.0 International** 授權。書中收錄的各系統動作分別來自 Chasing Adventure（© Spencer Moore，經授權使用）、Freebooters on the Frontier 與 The Perilous Wilds（Jason Lutes 等，CC BY-SA 3.0）、Homebrew World（Jeremy Strandberg，CC BY-SA 3.0 US）、Unlimited Dungeons、Worlds of Adventure（Cameron Burns）、YAFPH（J. Alan Henning）（以上三者 CC BY-SA 4.0）等，詳見原書製作群頁。
- **《危險荒野》The Perilous Wilds** — Jason Lutes 著、Jeremy Strandberg 協力，Lampblack & Brimstone 於 2015 年出版；原書文字依 **CC BY-SA 3.0** 釋出，中文譯文依相同授權分享。原書插畫 © Keny Widjaja，不在授權範圍內，本專案未收錄。

依上述 CC BY-SA 授權，本專案中改編自《非凡世界》與《危險荒野》的文字內容以相同方式分享（CC BY-SA）。


## 備註

這是 **Lee 個人的非商用同人／學習專案**，只供自己遊玩與研究，**不作任何商業用途**，與原作者、譯者（Lee 本人除外）及出版社**無任何隸屬或背書關係**。若你意外看到這個 repo：規則請支持原作，謝謝。
