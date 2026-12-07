/* 今日資安 3 分鐘：各版首頁共用的每日卡片（頁面放 <div id="daily"></div> 並載入本檔）。
   ・最新情資＋稽核觀點：讀情資蒐集紀錄網站最近一天的資料挑一則，用 AUDIT_RULES 依標題關鍵字對應附錄 A 控制措施。
     規則由上往下比對，第一條符合的就採用；都不符合時依情資類別套用 AUDIT_FALLBACK。
     每條規則：[比對條件, 控制措施, [稽核員會問的問題…（依日期輪流）], 建議備妥的佐證]。
     產品類規則要排在「已知被利用」規則前面，否則幾乎每天都對應到 A.8.8。
   ・今日一題：DAILY_QUIZ 依日期輪流出題，[題目, [四個選項], 正確選項的位置（0 起算）, 解析]；新題目加在最後面。
   ・全部在瀏覽器端依日期更換，不需人工維護。測試可加 ?today=2026-11-20。 */
(function () {
const box0 = document.getElementById("daily"); if (!box0) return;
const INTEL = "https://allanloplus.github.io/intelligence/";
const $ = s => box0.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const TODAY = (() => { const m = location.search.match(/[?&]today=(\d{4})-(\d{1,2})-(\d{1,2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3], 23, 59) : new Date(); })();
const DAY_NO = Math.floor(Date.UTC(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate()) / 864e5);

const AUDIT_RULES = [
  [/勒索|ransom|贖金/i, "A.8.13 資訊備份", ["最近一次備份還原演練是什麼時候？還原花了多久、有沒有達到 RTO？", "備份有沒有離線或不可竄改的副本？主機被加密時，備份會不會一起被加密？"], "備份排程與成功紀錄、還原演練報告、離線／異地備份清單"],
  [/個資|外洩|洩漏|洩露|竊得|未經授權存取/, "A.5.34 隱私及 PII 保護", ["如果這件事發生在貴公司，由誰判定要不要通報主管機關與當事人？時限是多久？", "個資檔案清冊最近一次盤點是什麼時候？哪些系統存有大量個資？"], "個資檔案清冊、個資事故通報程序、大量資料匯出或存取的紀錄"],
  [/間諜軟體|惡意程式|惡意軟體|木馬|病毒|後門/, "A.8.7 防範惡意軟體", ["端點防護的偵測告警由誰在看？最近一次告警是怎麼處理的？", "公務手機或收公司信的私人手機，有沒有規定只能從官方商店安裝 App？"], "端點防護主控台報表、告警處理紀錄、行動裝置使用規範"],
  [/釣魚|社交工程|詐騙|冒名|假冒|誘導|哄騙/, "A.6.3 資訊安全認知及教育訓練", ["今年社交工程演練的點擊率是多少？點擊的同仁後續怎麼處理？", "同仁收到可疑信件要通報給誰？請現場示範一次通報流程。"], "社交工程演練報告、教育訓練簽到與測驗紀錄、可疑信件通報紀錄"],
  [/供應鏈|供應商|委外|第三方|套件|npm|PyPI|開源/i, "A.5.21 管理 ICT 供應鏈中之資訊安全", ["系統用了哪些第三方元件與開源套件？有沒有清單可以直接對照這則情資？", "供應商發生資安事件時，合約有沒有要求對方通知你們？多久內？"], "軟體元件清單（SBOM）、供應商合約的資安條款、供應商評鑑紀錄"],
  [/\bAI\b|人工智慧|生成式|LLM|大語言模型|Agent/i, "A.5.10 可接受使用資訊及其他相關聯資產", ["公司有沒有規定哪些資料不能輸入外部 AI 服務？同仁知道嗎？", "AI 工具或 AI 代理拿到的權限有多大？有沒有人審過它能讀寫哪些系統？"], "AI 使用規範、已核准的 AI 工具清單、AI 服務帳號的權限審查紀錄"],
  [/法規|法案|修法|裁罰|罰鍰|個資法|資通安全管理法/, "A.5.31 法律、法令、法規及契約要求事項", ["適用法規清單多久更新一次？這項異動由誰評估對公司的影響？"], "適用法規清單、法規異動評估紀錄"],
  [/DDoS|阻斷服務|癱瘓|服務中斷/i, "A.5.30 營運持續之 ICT 備妥性", ["核心系統的 RTO／RPO 是多少？最近一次演練有沒有達標？", "對外服務被打掛時，誰有權決定切換備援或啟動流量清洗？"], "營運衝擊分析、營運持續演練報告、備援切換紀錄"],
  [/身分驗證|身份驗證|驗證繞過|多因子|MFA|帳號|密碼|\bISE\b|Active Directory|單一登入|SSO/, "A.8.5 安全鑑別", ["對外服務與管理介面是否全面啟用多因子驗證？有哪些例外、誰核准的？", "特權帳號總共有幾個？最近一次權限審查是什麼時候？"], "多因子驗證啟用清單、特權帳號清冊與審查紀錄、異常登入紀錄"],
  [/安全性更新|Patch Tuesday|每月更新/i, "A.8.32 變更管理", ["每月安全性更新有沒有先測試再上線？更新後出問題要怎麼復原？", "更新完成率是多少？哪些主機沒更新，原因與核准紀錄在哪裡？"], "更新派送報表、變更申請與測試紀錄、未更新主機的例外核准"],
  [/Forti|SonicWall|Cisco|Citrix|NetScaler|Zyxel|Palo Alto|PAN-OS|Ivanti|Juniper|BIG-IP|Check Point|Sophos|HPE Networking|Aruba|VPN|防火牆|交換器|路由器|閘道/i, "A.8.20 網路安全", ["這類網路設備的管理介面有沒有開放到網際網路？你們是怎麼確認的？", "網路設備的韌體版本多久檢查一次？由誰負責、有沒有留下紀錄？"], "網路設備清冊（含韌體版本）、管理介面的存取限制設定、韌體更新紀錄"],
  [/VNC|RDP|遠端桌面|遠端存取|遠端連線|TeamViewer|AnyDesk/i, "A.6.7 遠距工作", ["同仁與廠商用什麼方式遠端連進來？有沒有清單與核准紀錄？", "遠端連線工具有沒有限制來源、啟用多因子驗證並留下連線紀錄？"], "遠端存取申請單、已核准的遠端工具清單、連線日誌"],
  [/Synology|QNAP|\bNAS\b|Veeam|備份/i, "A.8.13 資訊備份", ["NAS 上放了哪些資料？它本身有沒有列入資產清冊與修補範圍？", "備份設備若因漏洞被入侵，備份資料還能信任嗎？有沒有另一份離線副本？"], "資產清冊（含 NAS 與備份設備）、備份與還原演練紀錄、韌體更新紀錄"],
  [/VMware|vCenter|ESXi|Hyper-V|Linux|Kernel|Windows|macOS|Red Hat|Ubuntu|OpenSSH/i, "A.8.9 組態管理", ["伺服器有沒有安全組態基準？上線前與變更後怎麼檢查是否符合？", "這個弱點影響的主機有幾台？你們能在一天內盤點出來嗎？怎麼做？"], "組態基準文件、主機清冊（含作業系統版本）、組態檢核紀錄"],
  [/Apache|Tomcat|PHP|Node\.js|Java|Spring|WordPress|nginx|IIS|SharePoint|Exchange|Oracle|SQL|資料庫|網站|\bAPI\b/i, "A.8.29 開發及驗收中之安全測試", ["對外網站多久做一次弱點掃描或滲透測試？上次的高風險項目修完了嗎？", "系統用的中介軟體與框架版本有沒有列冊？誰負責追蹤它們的弱點公告？"], "弱點掃描／滲透測試報告與複測紀錄、系統元件版本清單、修補追蹤表"],
  [/Outlook|Office|Visio|\bExcel\b|\bWord\b|Chrome|\bEdge\b|Firefox|瀏覽器|Adobe|Acrobat|iPhone|iOS|Android|手機|行動裝置/i, "A.8.1 使用者端點裝置", ["同仁電腦上的 Office 與瀏覽器更新是自動派送，還是各自處理？完成率怎麼看？", "存取公司信箱的手機有沒有納管？作業系統太舊的裝置還能不能連進來？"], "端點管理報表（軟體版本與更新狀態）、行動裝置管理規範、未更新裝置的處理紀錄"],
  [x => x.kev === "是" || /KEV|已遭利用|已知被利用|零時差|zero-?day/i.test(x.title), "A.8.8 技術脆弱性管理", ["已知被利用的弱點，貴公司規定幾天內要修補完成？這一則從知悉到完成花了幾天？", "來不及修補時，替代的防護措施是什麼？誰核准、追蹤到什麼時候？", "KEV 清單每週都有新增，誰負責拿它比對公司的資產？比對結果留在哪裡？"], "弱點處置紀錄（知悉日、評估結果、完成日）、例外核准單、KEV 比對結果"]
];
const AUDIT_FALLBACK = {
  "漏洞": ["A.8.8 技術脆弱性管理", ["貴公司有沒有受這則弱點影響的資產？是怎麼查的、花了多久？", "弱點修補期限怎麼訂？有沒有依對外／對內、是否已被利用來分級？"], "資產清冊、弱點評估與處置紀錄、修補期限規定"],
  "": ["A.5.7 威脅情資", ["別人家的事故，你們有沒有拿來檢視自己是否有同樣的弱點？紀錄在哪裡？", "情資蒐集後由誰分析、多久一次？有沒有因為某則情資而調整過控制措施？"], "情資蒐集紀錄（本站每月 Excel）、情資分析與後續處置紀錄、相關會議紀錄"]
};

const DAILY_QUIZ = [
  ["ISO/IEC 27001:2022 附錄 A 共有幾項控制措施？", ["114 項", "93 項", "133 項", "37 項"], 1, "2022 年版把舊版 114 項整併為 93 項，分成組織（37）、人員（8）、實體（14）、技術（34）四大主題。"],
  ["「適用性聲明（SoA）」至少要說明什麼？", ["只要列出已實作的控制措施", "每項控制措施的採購金額", "必要的控制措施、納入理由、是否已實作，以及排除附錄 A 控制措施的理由", "所有員工的簽名"], 2, "本文 6.1.3 d) 的要求。稽核時最常見的缺失是排除了某項控制措施卻沒有寫理由，或理由與實際情況不符。"],
  ["稽核員問：「風險評鑑多久做一次？」哪個回答最站得住腳？", ["想到才做", "依規劃的期間定期做，重大變更發生或提出時也要做", "驗證稽核前做一次", "三年做一次即可"], 1, "本文 8.2 要求依規劃的期間執行，或在重大變更提出或發生時執行。只為了稽核才做，紀錄日期一看就知道。"],
  ["下列哪一項是 2022 年版附錄 A「新增」的控制措施？", ["A.5.7 威脅情資", "A.8.13 資訊備份", "A.5.15 存取控制", "A.6.3 資訊安全認知及教育訓練"], 0, "2022 年版新增 11 項，包含威脅情資、使用雲端服務之資訊安全、組態管理、資料洩露預防、網頁過濾、安全程式設計等。"],
  ["員工離職當天，下列哪件事最不應該拖延？", ["歸還識別證", "停用帳號與收回存取權限", "辦理勞健保轉出", "交接辦公用品"], 1, "離職未即時停權是稽核抽樣最容易抓到的缺失。稽核員通常拿人資的離職名單，直接對照帳號清單與停用日期。"],
  ["「備份有做」和「備份可用」的差別，要靠什麼證明？", ["備份軟體顯示成功", "備份硬碟的購買發票", "定期還原測試的紀錄", "主管口頭保證"], 2, "A.8.13 要求依政策定期測試備份。只有成功訊息、沒有還原演練紀錄，稽核員不會認定備份有效。"],
  ["內部稽核員可以稽核自己負責的業務嗎？", ["可以，自己最了解", "不建議，應確保稽核過程的客觀性與公正性", "只要主管同意就可以", "只有小公司可以"], 1, "本文 9.2.2 要求選擇稽核員時要確保客觀與公正。人力不足時常見的做法是部門交叉稽核，或委託外部人員。"],
  ["管理審查的「輸入」不包含下列哪一項？", ["稽核結果", "利害關係人的回饋", "風險評鑑結果與風險處理計畫的狀態", "每位員工的薪資明細"], 3, "本文 9.3.2 列出管理審查應考量的事項。稽核時會逐項核對會議紀錄，缺任何一項都可能被開缺失。"],
  ["發現不符合事項後，「矯正」與「矯正措施」差在哪裡？", ["沒有差別", "矯正是處理眼前的問題；矯正措施是消除原因、避免再發生", "矯正措施比較便宜", "矯正是主管做，矯正措施是員工做"], 1, "本文 10.2。只把問題修好而沒有分析原因，同一個缺失很容易在下次稽核再出現，那時通常會被加重。"],
  ["資訊資產清冊最重要的是要有什麼？", ["資產的照片", "每項資產都有指定的擁有者", "採購廠商的電話", "保固到期日"], 1, "A.5.9 要求建立並維持資產清冊，包含擁有者。沒有擁有者的資產，風險沒人評、權限沒人審。"],
  ["下列哪一個最符合「多因子驗證」？", ["帳號加密碼", "兩組不同的密碼", "密碼加手機驗證器的一次性驗證碼", "密碼加安全提示問題"], 2, "多因子是指不同類別的因子：知道的（密碼）、持有的（手機、金鑰）、本身的（生物特徵）。兩組密碼仍是單一因子。"],
  ["特權帳號（如 administrator、root）的管理，稽核員最想看到什麼？", ["密碼貼在螢幕上方便交接", "多人共用同一個帳號", "有清冊、有核准紀錄，並定期審查", "帳號越多越好"], 2, "A.8.2 要求限制並管理特殊存取權限的配置與使用。共用帳號會讓操作紀錄無法追到個人。"],
  ["日誌（log）保存多久才算合規？", ["一律 30 天", "一律 6 個月", "依法規、合約與組織自己訂的要求，並實際做到", "不用保存"], 2, "ISO 27001 沒有規定固定天數，要看適用的法規與合約。稽核時會確認規定的期限與實際保存的期限是否一致。"],
  ["委外廠商可以遠端維護系統，下列哪個做法最妥當？", ["給一組永久有效的 VPN 帳號", "需要時才開通、限定來源與時段，並留下連線紀錄", "請廠商自行決定連線方式", "直接把主機開放到網際網路"], 1, "A.5.19 至 A.5.22 要求管理供應商帶來的風險。廠商帳號長期不停用、沒人審查，是很常見的缺失。"],
  ["使用雲端服務時，資料外洩的責任歸屬是？", ["全部由雲端業者負責", "全部由客戶負責", "依責任共擔模式，雙方各有責任，應在合約與設定上確認", "沒有人需要負責"], 2, "A.5.23 要求訂定雲端服務的取得、使用、管理與退出流程。雲端上最常見的事故原因是客戶端自己的設定錯誤。"],
  ["資安事件發生時，第一線同仁最重要的動作是？", ["先自己想辦法處理", "依規定管道立即通報", "等確定是資安事件再說", "關機回家"], 1, "A.6.8 要求提供通報管道，讓人員及時通報觀察到或懷疑的資安事件。延誤通報往往比事件本身造成更大的損害。"],
  ["資訊安全目標應該具備什麼特性？", ["越抽象越好", "可量測（若可行）、與政策一致，並有人負責、有期限", "每年都要換一批", "只要寫在政策裡就好"], 1, "本文 6.2。稽核員會問目標達成率怎麼算、由誰追蹤、沒達成時怎麼處理。"],
  ["社交工程演練中，有同仁點了釣魚連結，最好的處理方式是？", ["公布姓名以示警惕", "直接扣考績", "安排補強訓練並追蹤後續演練結果", "不用處理"], 2, "演練的目的是提升認知。以懲罰為主會讓同仁日後不敢通報，反而增加真實事件的風險。"],
  ["下列哪一項屬於「實體」控制措施？", ["A.7.7 桌面淨空及螢幕淨空", "A.8.5 安全鑑別", "A.5.1 資訊安全政策", "A.6.3 資訊安全認知及教育訓練"], 0, "附錄 A 第 7 章是實體控制措施，共 14 項。桌面淨空是現場稽核時一眼就能驗證的項目。"],
  ["文件化資訊的「管制」不包含下列哪一項？", ["版本管制", "存取權限", "保存與處置", "一律列印紙本存檔"], 3, "本文 7.5.3 要求管制文件的分發、存取、儲存、變更與保存，並沒有要求紙本。電子化管理只要能證明受控即可。"],
  ["風險處理的選項不包含下列哪一項？", ["降低風險", "接受風險", "隱瞞風險", "移轉或避免風險"], 2, "風險可以被降低、接受、移轉或避免。選擇接受時，需要風險擁有者核准殘餘風險，並留下紀錄（本文 6.1.3 f）。"],
  ["誰應該核准殘餘風險？", ["資訊人員", "風險擁有者", "稽核員", "外部顧問"], 1, "本文 6.1.3 f) 要求取得風險擁有者對風險處理計畫與殘餘風險的核准。由資訊單位自行簽核是常見的錯誤。"],
  ["弱點掃描報告出現高風險項目，最不適當的處理是？", ["評估影響並排定修補期限", "無法修補時採取替代措施並取得核准", "把報告收起來等下次再說", "修補後安排複測"], 2, "A.8.8 要求取得弱點資訊、評估暴露程度並採取措施。稽核員會追問：這份報告出來之後，你們做了什麼？"],
  ["ISMS 的「範圍」訂定時，必須考量什麼？", ["只要包含機房即可", "內外部議題、利害關係人的要求，以及與其他組織之間的介面與相依性", "範圍越小越好", "由驗證公司決定"], 1, "本文 4.3。範圍若刻意排除核心業務或關鍵系統，稽核員會質疑這張證書對客戶還有沒有意義。"],
  ["變更上線前沒有測試、也沒有核准紀錄，違反哪一項控制措施？", ["A.8.32 變更管理", "A.7.4 實體安全監視", "A.5.7 威脅情資", "A.6.1 篩選"], 0, "A.8.32 要求資訊處理設施與資訊系統的變更要遵循變更管理程序。緊急變更也要事後補齊紀錄。"],
  ["下列關於「威脅情資」的做法，哪個最能通過稽核？", ["訂閱電子報但沒人看", "定期蒐集、分析情資，並留下判斷與後續處置的紀錄", "只在出事後才查資料", "轉寄給全公司就好"], 1, "A.5.7 要求蒐集並「分析」威脅資訊。只有蒐集、沒有分析與處置紀錄，是這項控制措施最常見的缺失。"],
  ["測試環境可以直接使用正式的個資嗎？", ["可以，測試比較準", "應避免；必要時須經核准，並去識別化或加以保護", "只要測試完刪除就好", "委外廠商要求就可以"], 1, "A.8.33 要求適當選擇、保護並管理測試資訊；A.8.11 資料遮蔽也與此相關。這同時涉及個資法的目的外利用。"],
  ["營運持續演練的主要目的是？", ["應付稽核", "驗證計畫是否可行，並找出需要改善的地方", "讓同仁加班", "測試主管反應速度"], 1, "A.5.29、A.5.30。演練報告只寫「演練成功」而沒有任何發現事項，稽核員反而會懷疑演練是否確實執行。"],
  ["筆電遺失時，哪一項措施最能降低資料外洩的風險？", ["貼上財產標籤", "全磁碟加密", "設定開機歡迎畫面", "使用防窺片"], 1, "A.8.1 使用者端點裝置、A.8.24 密碼技術之使用。有加密且能提出證明時，通常可判定資料未外洩。"],
  ["第一階段與第二階段驗證稽核的差別是？", ["沒有差別", "第一階段主要審查文件與準備程度；第二階段查核實際執行的有效性", "第一階段在線上，第二階段在現場", "第二階段只看機房"], 1, "第一階段確認管理系統的設計與準備是否到位，第二階段則抽樣驗證是否照規定執行且有效。"],
  ["密碼政策中，下列哪一項做法已不被主流指引推薦？", ["啟用多因子驗證", "檢查密碼是否出現在外洩清單", "沒有外洩跡象仍強制每 30 天更換密碼", "鼓勵使用較長的通關密語"], 2, "NIST SP 800-63B 建議不要無故強制定期更換密碼，因為使用者會改用容易猜到的規律。但若法規或合約另有規定，仍須遵守。"]
];

const css = document.createElement("style");
css.textContent = `
#daily{max-width:1160px;margin:30px auto;padding:20px;border-radius:26px;background:#f1f5fb;border:1px solid #d9e2ef;box-shadow:0 14px 40px rgba(13,23,48,.22);color:#1b2335;font:400 16px/1.6 "Noto Sans TC",system-ui,-apple-system,"Microsoft JhengHei",sans-serif;text-align:left;scroll-margin-top:60px}
#daily *{box-sizing:border-box;text-shadow:none;letter-spacing:normal}
#daily h2,#daily h3,#daily p,#daily button,#daily a,#daily small,#daily b{font-family:inherit;text-transform:none}
#daily .dy-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}
#daily .dy-head h2{margin:0;font-size:clamp(22px,2.6vw,30px);font-weight:900;color:#14213d;line-height:1.25}
#daily .dy-date{background:#14213d;color:#ffd23f;font-weight:700;font-size:14px;padding:3px 12px;border-radius:999px}
#daily .dy-streak{background:#fff0e0;color:#c2410c;border:1px solid #ffc078;font-weight:700;font-size:14px;padding:2px 12px;border-radius:999px}
#daily .dy-streak[hidden]{display:none}
#daily .dy-grid{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:18px;align-items:start}
#daily .dy-card{background:#fff;border:1px solid #e3e8f1;border-radius:20px;box-shadow:0 10px 30px rgba(20,33,61,.12);padding:20px 22px;min-width:0}
#daily .dy-card h3{margin:0 0 10px;font-size:16px;font-weight:900;color:#0f7f8c;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#daily .dy-card h3 small{font-weight:500;color:#5b6577;font-size:13px}
#daily .dy-title{display:block;font-size:18px;font-weight:700;line-height:1.45;color:#14213d;text-decoration:none;overflow-wrap:anywhere}
#daily a.dy-title:hover{color:#0f7f8c;text-decoration:underline}
#daily .dy-bd{display:inline-block;font-size:11px;font-weight:900;border-radius:4px;padding:0 6px;background:#ffe3e3;color:#c92a2a}
#daily .dy-bd.kev{background:#c92a2a;color:#fff}
#daily .dy-view{margin-top:14px;background:#fff9e6;border:1px solid #ffe08a;border-left:5px solid #d9a93b;border-radius:12px;padding:12px 14px;font-size:15px}
#daily .dy-view b.h{display:block;font-size:14px;color:#7a5300;margin-bottom:6px}
#daily .dy-ctl{display:inline-block;background:#14213d;color:#fff;font-weight:700;font-size:13px;padding:2px 10px;border-radius:8px;margin-bottom:8px}
#daily .dy-view p{margin:6px 0 0;line-height:1.6}
#daily .dy-view p b{color:#14213d}
#daily .dy-view .due{color:#c92a2a;font-weight:700}
#daily .dy-note{margin:10px 0 0;font-size:12px;color:#5b6577;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}
#daily .dy-note a{color:#0f7f8c;font-weight:700}
#daily .dy-ph{color:#5b6577;font-size:14px}
#daily .dy-q{font-size:17px;font-weight:700;line-height:1.5;color:#14213d;margin:0 0 12px}
#daily .dy-opts{display:grid;gap:8px}
#daily .dy-opts button{display:flex;gap:10px;align-items:flex-start;text-align:left;width:100%;background:#f6f8fc;border:2px solid #e3e8f1;border-radius:12px;padding:10px 12px;font-size:15px;line-height:1.5;color:#1b2335;cursor:pointer;transition:border-color .15s ease,background .15s ease}
#daily .dy-opts button i{font-style:normal;font-weight:900;color:#0f7f8c;flex:none}
#daily .dy-opts button:not(:disabled):hover{border-color:#18a6b5;background:#e7f8fa}
#daily .dy-opts button:disabled{cursor:default;color:#5b6577}
#daily .dy-opts button.ok{border-color:#2f9e44;background:#ebfbee;color:#1b2335}
#daily .dy-opts button.no{border-color:#e5484d;background:#fff5f5;color:#1b2335}
#daily .dy-exp{margin-top:12px;background:#eefbfd;border-radius:12px;padding:12px 14px;font-size:15px;line-height:1.6}
#daily .dy-exp[hidden]{display:none}
#daily .dy-exp b{color:#0f7f8c}
@media (max-width:980px){#daily .dy-grid{grid-template-columns:1fr}}
@media (max-width:600px){#daily{padding-top:24px}#daily .dy-card{padding:16px}#daily .dy-title{font-size:16px}}
@media (max-width:1200px){#daily{margin-left:14px;margin-right:14px}}
@media (max-width:600px){#daily{padding:14px;border-radius:20px;margin-top:22px;margin-bottom:22px}}
#dailyPill{position:fixed;left:12px;bottom:12px;z-index:55;display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border:2px solid #fff;border-radius:999px;background:linear-gradient(135deg,#ffd23f,#f0a92b);color:#3a2600;font:700 14px/1.2 "Noto Sans TC",system-ui,-apple-system,"Microsoft JhengHei",sans-serif;box-shadow:0 8px 20px rgba(13,23,48,.35);cursor:pointer;transition:opacity .25s ease,transform .25s ease}
#dailyPill.off{opacity:0;transform:translateY(20px);pointer-events:none}
`;
document.head.appendChild(css);
box0.innerHTML = `
  <div class="dy-head"><h2>☀️ 今日資安 3 分鐘</h2><span class="dy-date"></span><span class="dy-streak" hidden></span></div>
  <div class="dy-grid">
    <div class="dy-card"><h3>📰 <span class="dy-ih">最新情資</span> <small class="dy-im"></small></h3><div class="dy-intel"><div class="dy-ph">阿拉蕾正在挑今天最值得看的一則…</div></div></div>
    <div class="dy-card"><h3>🧠 今日一題 <small>每天換一題，明天再來</small></h3><div class="dy-quiz"></div></div>
  </div>`;
$(".dy-date").textContent = `${TODAY.getMonth() + 1}/${TODAY.getDate()}（${"日一二三四五六"[TODAY.getDay()]}）`;

/* 左下角的小按鈕：捲到卡片；卡片在畫面內時隱藏 */
const pill = document.createElement("button");
pill.id = "dailyPill"; pill.type = "button"; pill.className = "off"; pill.textContent = "☀️ 今日資安 3 分鐘";
pill.onclick = () => box0.scrollIntoView({ behavior: "smooth", block: "start" });
document.body.appendChild(pill);
if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => pill.classList.toggle("off", e.isIntersecting), { threshold: .15 }).observe(box0);

/* 今日一題：作答狀態與連續天數存在瀏覽器（localStorage）；嵌入框擋掉儲存時仍可作答，只是不記錄 */
(() => {
  const KEY = "dailyQuiz";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
  const [q, opts, ans, exp] = DAILY_QUIZ[DAY_NO % DAILY_QUIZ.length];
  const box = $(".dy-quiz");
  box.innerHTML = `<p class="dy-q">${esc(q)}</p><div class="dy-opts">${opts.map((o, i) => `<button type="button" data-i="${i}"><i>${"ABCD"[i]}</i><span>${esc(o)}</span></button>`).join("")}</div><div class="dy-exp" hidden></div>`;
  const streak = s => { const el = $(".dy-streak"); if (s.day === DAY_NO || s.day === DAY_NO - 1) { el.hidden = false; el.textContent = `🔥 連續答題 ${s.streak} 天`; } };
  const show = pick => {
    box.querySelectorAll("button").forEach((b, i) => { b.disabled = true; if (i === ans) b.classList.add("ok"); else if (i === pick) b.classList.add("no"); });
    const e = box.querySelector(".dy-exp"); e.hidden = false;
    e.innerHTML = `<b>${pick === ans ? "✅ 答對了！" : `❌ 正確答案是 ${"ABCD"[ans]}`}</b> ${esc(exp)}`;
  };
  const st = load();
  streak(st);
  if (st.day === DAY_NO && Number.isInteger(st.pick)) show(st.pick);
  box.querySelector(".dy-opts").addEventListener("click", ev => {
    const b = ev.target.closest("button"); if (!b || b.disabled) return;
    const pick = +b.dataset.i, s = load();
    const next = { day: DAY_NO, pick, streak: s.day === DAY_NO - 1 ? (s.streak || 0) + 1 : 1 };
    save(next); show(pick); streak(next);
  });
})();

/* 最新情資：取最近一天的情資，依「已知被利用＞威脅程度＞事件類」排序挑一則；同一天資料連看多日時輪流顯示前三則 */
(async () => {
  const fail = () => { $(".dy-intel").innerHTML = `<div class="dy-ph">暫時讀不到情資，請到 <a href="${INTEL}" target="_blank" rel="noopener">資安內外部情資蒐集紀錄</a> 查看。</div>`; };
  const ymd = s => { const m = String(s || "").match(/(\d{4})-(\d{1,2})-(\d{1,2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  let items;
  try {
    const idx = await (await fetch(`${INTEL}data/index.json`, { cache: "no-store" })).json();
    const nowKey = TODAY.getFullYear() * 12 + TODAY.getMonth();
    const cur = Object.entries(idx.years || {}).flatMap(([y, v]) => (v.months || []).map(m => ({ ...m, year: +y })))
      .filter(m => m.count > 0 && m.year * 12 + m.month - 1 <= nowKey).sort((a, b) => b.year * 12 + b.month - (a.year * 12 + a.month))[0];
    const recs = await (await fetch(INTEL + cur.data, { cache: "no-store" })).json();
    items = recs.map(r => ({ ...r, d: ymd(r.date) })).filter(x => x.title && x.d && x.d <= TODAY).sort((a, b) => b.d - a.d);
  } catch (e) { return fail(); }
  if (!items.length) return fail();
  const last = items[0].d, same = items.filter(x => +x.d === +last);
  const score = x => (x.kev === "是" ? 40 : 0) + ({ "高": 30, "中": 15, "低": 5 }[x.severity] || 0) + (/事件/.test(x.category) ? 20 : /威脅/.test(x.category) ? 10 : 0);
  same.sort((a, b) => score(b) - score(a));
  const age = Math.max(0, Math.round((new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate()) - last) / 864e5));
  const x = same[age % Math.min(3, same.length)];
  const rule = AUDIT_RULES.find(([t]) => typeof t === "function" ? t(x) : t.test(x.title));
  const [ctl, asks, ev] = rule ? rule.slice(1) : AUDIT_FALLBACK[/漏洞/.test(x.category) ? "漏洞" : ""];
  const due = /天/.test(x.duePublic || "") ? `<p class="due">📅 弱點處置期限：對外系統 ${esc(x.duePublic)}${/天/.test(x.dueInternal || "") ? `、內部系統 ${esc(x.dueInternal)}` : ""}（自知悉日起算）</p>` : "";
  const badge = (x.kev === "是" ? ` <span class="dy-bd kev">KEV 已知被利用</span>` : "") + (x.severity === "高" ? ` <span class="dy-bd">威脅程度高</span>` : "");
  const title = /^https?:\/\//i.test(x.url) ? `<a class="dy-title" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a>` : `<span class="dy-title">${esc(x.title)}</span>`;
  $(".dy-ih").textContent = age ? "最新情資" : "今日情資";
  $(".dy-im").innerHTML = `${last.getMonth() + 1}/${last.getDate()} · ${esc(x.source)}${badge}`;
  $(".dy-intel").innerHTML = `${title}
    <div class="dy-view"><b class="h">🕵️ 稽核觀點：如果我是稽核員</b><span class="dy-ctl">${esc(ctl)}</span>
      <p><b>我會問：</b>${esc(asks[DAY_NO % asks.length])}</p><p><b>建議備妥：</b>${esc(ev)}</p>${due}</div>
    <p class="dy-note"><span>稽核觀點依關鍵字規則自動對應，僅供參考</span><a href="${INTEL}" target="_blank" rel="noopener">當天共 ${same.length} 則，看全部 ↗</a></p>`;
})();
})();
