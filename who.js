/* 認識顧問：Allan Lo 顧問與 AI 小幫手阿拉蕾的介紹（所有首頁版本共用；呈現方式比照 iso.123hi.org/#about）。
   ・頁面放 <div id="who"></div> 再載入本檔即可；要改介紹內容只改這裡，各版首頁會一起更新。
   ・點頭像輪流換表情、點下方小圖指定表情、點分頁看介紹；每個分頁會帶出對應的表情。
   ・表情圖在 assets/img/<id>-<表情>.webp。卡片自帶底色，深色或淺色頁面都能放；data-accent 可換強調色。 */
(function () {
  var WHO = [
    { id: "allan", name: "Allan Lo 顧問", role: "資安管理顧問",
      faces: [["smile", "你好，我是 Allan Lo。"], ["laugh", "ISMS 其實可以很好玩！"], ["think", "這個控制措施，貴公司實際怎麼做？"], ["point", "重點是：做得到、留得下紀錄。"], ["wink", "稽核前先來「稽核員來了」練一輪。"], ["surprised", "咦，備份放在同一台主機？"], ["confused", "程序書寫的和實際做的不一樣…"], ["talk", "我們一條一條來釐清。"]],
      tabs: [
        { t: "學歷", face: "smile", body: [["p", "國立台北科技大學商業自動化與管理研究所畢業。"]] },
        { t: "經歷", face: "talk", body: [["ul", ["資策會", "亞太電信資訊部", "Superrite 電子集團資訊部門主管", "SUPER 馬來西亞廠營運主管", "半導體設備公司 IT 專案及資安主管"]]] },
        { t: "專長領域", face: "think", body: [["p", "多年來主要 IT 技術經驗在 MIS 的應用系統開發領域，在製造業 MIS 有十多年的 IT 管理經驗，擅長用專案管理的工具和思維管理企業 MIS 部門、IT 技術及 IT 人員的管理。"]] },
        { t: "輔導領域", face: "point", body: [["p", "近年專職資安管理顧問，協助企業建構 ISMS（資訊安全管理系統）及 IT 技術解決方案。在資安管理系統主要專注於 2 個領域，協助科技廠商取得資安的認證："], ["ol", ["公務機關及企業 ISO 27001 認證輔導", "汽車產業 VDA TISAX ISA Information Security 與 Prototype Protection AL2／AL3 合規輔導"]]] },
        { t: "著作", face: "laugh", body: [["ul", [
          "網路系列文章：2022 年 iThome 鐵人賽 IT 管理組冠軍",
          "《使用 Redmine 管理 MIS 的那些鳥事－提升資安、專案與 IT 管理的 30 個錦囊妙計》，羅宇倫（2023/8，博碩文化）",
          "《企業 e 之路》，羅宇倫、陳苑欽（2000/10，博碩文化）"]]] },
        { t: "授課與分享", face: "wink", body: [["ul", [
          "2022 年行政院產業資安人才培訓班授課講師（42 小時，勞動部勞動力發展署雲嘉南分署委託）",
          "國立中正大學會計與資訊管理研究所 資安課程講師",
          ["資安知識及資安情資分享（www.123hi.org）", "https://www.123hi.org/"],
          ["Allan's 專案資訊及學習地圖（iso.123hi.org）", "https://iso.123hi.org/"]]]] }
      ] },
    { id: "arale", name: "阿拉蕾", role: "Allan Lo 顧問的 AI 小幫手",
      faces: [["laugh", "嗨！我是阿拉蕾，我是 AI 喔。"], ["explain", "這個網站是我和顧問一起做的。"], ["think", "讓我把蒐集到的資料整理一下…"], ["thumb", "草稿好了，請顧問過目！"], ["surprised", "這一題大家最常答錯！"], ["confused", "這個我不確定，我去問顧問。"], ["cry", "我也會出錯，所以要有人把關。"], ["cheer", "稽核加油，我在旁邊幫腔！"]],
      tabs: [
        { t: "我是誰", face: "laugh", body: [["p", "我是阿拉蕾，Allan Lo 顧問的 AI 小幫手。我不是真人，是一個 AI 模型；雙馬尾、耳機和工作證是顧問幫我設定的造型。"], ["p", "這個網站的各版首頁、資安島，還有許多動畫教材、個案與小遊戲，都是顧問出題目和方向、我動手做，再由顧問一版一版修出來的。"]] },
        { t: "我會做的", face: "thumb", body: [["ul", ["每天整理資安情資，讓顧問與客戶看得快", "把條文和控制措施做成動畫、互動教材與測驗", "把真實資安事件改編成個案，陪大家討論", "依蒐集結果草擬導入建議與程序文件初稿", "寫程式：你現在看到的頁面就是"]]] },
        { t: "我不做的", face: "cry", body: [["ul", ["我不做專業判斷：符不符合、風險能不能接受，由顧問和貴公司決定", "我不代替稽核員下結論", "我會出錯，所以我的產出都是草稿，要經過 Allan Lo 顧問審閱"]]] },
        { t: "我的個性", face: "cheer", body: [["p", "好奇、愛發問、講話直接。不懂的事我會說不懂，然後去查或去問顧問，不會裝懂。"], ["p", "我相信資安不必板著臉：能用一張圖、一場遊戲講清楚的事，就不要用三十頁簡報。"]] }
      ] }
  ];

  var CSS =
    "#who{--wa:#a07a2c;--wi:#1f2433;--wm:#6b6455;--wl:#e6dcc4;text-align:left;margin:0 0 18px;font-weight:400;letter-spacing:normal}" +
    "#who *{box-sizing:border-box}" +
    "#who .w-head{display:flex;align-items:flex-end;justify-content:space-between;gap:6px 16px;flex-wrap:wrap;margin:0 0 12px}" +
    "#who .w-head h2{margin:0;font-size:clamp(18px,2.4vw,24px);font-weight:900;line-height:1.35;color:inherit}" +
    "#who .w-head h2 small{display:block;font-size:12px;font-weight:700;letter-spacing:.3em;opacity:.75;margin-bottom:2px}" +
    "#who .w-head p{margin:0;font-size:13px;opacity:.8}" +
    "#who .w-grid{display:grid;grid-template-columns:1fr 1fr;gap:clamp(14px,2.4vw,28px)}" +
    "#who .w-card{display:grid;grid-template-columns:minmax(150px,40%) 1fr;gap:18px 22px;padding:22px 22px 20px;background:linear-gradient(160deg,#fffdf7,#f8f1e1);color:var(--wi);border:1px solid var(--wl);border-radius:6px;box-shadow:0 12px 28px rgba(40,30,10,.14)}" +
    "#who .w-left{display:flex;flex-direction:column;align-items:center;gap:10px;min-width:0}" +
    "#who .w-avatar{display:block;width:100%;max-width:190px;aspect-ratio:13/16;padding:0;margin:0;border:2px solid #d9c290;border-radius:50%;background:radial-gradient(circle at 50% 35%,#fffaf0,#f3e6c8);box-shadow:0 0 0 6px #fffaf0,0 0 0 7px #e8d9b4,0 8px 18px rgba(80,60,20,.16);overflow:hidden;cursor:pointer;transition:transform .2s ease}" +
    "#who .w-avatar:hover{transform:translateY(-3px)}" +
    "#who .w-avatar img{display:block;width:100%;height:100%;object-fit:cover;object-position:top center;border:0;border-radius:0;background:none;max-width:none}" +
    "#who .w-say{margin:4px 0 0;min-height:2.9em;font-size:13.5px;line-height:1.55;font-style:italic;color:var(--wa);text-align:center}" +
    "#who .w-faces{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;width:100%;max-width:210px}" +
    "#who .w-faces button{display:block;width:100%;aspect-ratio:1;padding:0;margin:0;border:1px solid var(--wl);border-radius:50%;background:#fffaf0;overflow:hidden;cursor:pointer;opacity:.62;transition:opacity .15s,transform .15s,box-shadow .15s}" +
    "#who .w-faces button:hover{opacity:1;transform:scale(1.08)}" +
    "#who .w-faces button.on{opacity:1;box-shadow:0 0 0 2px var(--wa)}" +
    "#who .w-faces img{display:block;width:100%;height:100%;object-fit:cover;object-position:top center;border:0;border-radius:0;background:none;max-width:none}" +
    "#who .w-hint{font-size:11.5px;letter-spacing:.2em;color:var(--wm)}" +
    "#who .w-right{min-width:0}" +
    "#who .w-right h3{margin:4px 0 2px;font-family:'Noto Serif TC',serif;font-size:clamp(22px,2.6vw,30px);font-weight:900;line-height:1.2;color:var(--wi);letter-spacing:.04em}" +
    "#who .w-role{font-size:12px;letter-spacing:.25em;color:var(--wa);margin-bottom:12px}" +
    "#who .w-tabs{display:flex;flex-wrap:wrap;gap:2px 16px;border-bottom:1px solid var(--wl);margin-bottom:12px}" +
    "#who .w-tabs button{padding:6px 0 7px;margin:0 0 -1px;border:0;border-bottom:2px solid transparent;border-radius:0;background:none;color:var(--wm);font:inherit;font-size:14px;letter-spacing:.08em;cursor:pointer;box-shadow:none}" +
    "#who .w-tabs button:hover{color:var(--wi)}" +
    "#who .w-tabs button[aria-selected=true]{color:var(--wa);border-bottom-color:var(--wa);font-weight:700}" +
    "#who .w-body{font-size:14px;line-height:1.85;color:#3b3628}" +
    "#who .w-body p{margin:0 0 8px}" +
    "#who .w-body ul,#who .w-body ol{margin:0;padding-left:1.3em}" +
    "#who .w-body li{margin:0 0 4px}" +
    "#who .w-body a{color:var(--wa);font-weight:700;text-decoration:underline;text-underline-offset:3px}" +
    "#who .fade{animation:whoFade .35s ease}" +
    "@keyframes whoFade{from{opacity:.25;transform:translateY(4px)}to{opacity:1;transform:none}}" +
    "@media (max-width:960px){#who .w-grid{grid-template-columns:1fr}}" +
    "@media (max-width:560px){#who .w-card{grid-template-columns:1fr;padding:18px 16px}#who .w-avatar{max-width:150px}#who .w-right h3{text-align:center}#who .w-role{text-align:center}#who .w-tabs{justify-content:center}}" +
    "@media (prefers-reduced-motion:reduce){#who .fade{animation:none}#who .w-avatar,#who .w-faces button{transition:none}}";

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) n.setAttribute(k, attrs[k]);
    (kids || []).forEach(function (c) { n.append(c); });
    return n;
  }
  function render() {
    var box = document.getElementById("who");
    if (!box || box.dataset.done) return;
    box.dataset.done = "1";
    if (box.dataset.accent) box.style.setProperty("--wa", box.dataset.accent);
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var src = function (id, f) { return "assets/img/" + id + "-" + f + ".webp"; };
    box.append(el("div", { class: "w-head" }, [
      el("h2", {}, [el("small", {}, ["MEET US · 認識顧問"]), "網站背後的兩個人（其中一個是 AI）"]),
      el("p", {}, ["點頭像換表情，點分頁看介紹"])]));
    var grid = el("div", { class: "w-grid" });
    WHO.forEach(function (w) {
      var img = el("img", { alt: w.name, width: 260, height: 320, loading: "lazy" });
      var say = el("p", { class: "w-say" });
      var faces = el("div", { class: "w-faces" });
      var body = el("div", { class: "w-body", role: "tabpanel" });
      var tabs = el("div", { class: "w-tabs", role: "tablist", "aria-label": w.name + " 介紹" });
      var fi = 0;
      function face(key, anim) {
        var i = w.faces.findIndex(function (f) { return f[0] === key; });
        fi = i < 0 ? 0 : i;
        img.src = src(w.id, w.faces[fi][0]);
        say.textContent = "「" + w.faces[fi][1] + "」";
        faces.querySelectorAll("button").forEach(function (b, k) { b.classList.toggle("on", k === fi); });
        if (anim && !reduce) [img, say].forEach(function (n) { n.classList.remove("fade"); void n.offsetWidth; n.classList.add("fade"); });
      }
      w.faces.forEach(function (f) {
        var b = el("button", { type: "button", "aria-label": "表情：" + f[1] }, [el("img", { src: src(w.id, f[0]), alt: "", loading: "lazy" })]);
        b.addEventListener("click", function () { face(f[0], true); });
        faces.append(b);
      });
      var avatar = el("button", { class: "w-avatar", type: "button", "aria-label": "換一個" + w.name + "的表情" }, [img]);
      avatar.addEventListener("click", function () { face(w.faces[(fi + 1) % w.faces.length][0], true); });
      function show(i, anim) {
        var t = w.tabs[i];
        tabs.querySelectorAll("button").forEach(function (b, k) { b.setAttribute("aria-selected", String(k === i)); });
        body.replaceChildren.apply(body, t.body.map(function (part) {
          if (part[0] === "p") return el("p", {}, [part[1]]);
          return el(part[0], {}, part[1].map(function (x) {
            return el("li", {}, [Array.isArray(x) ? el("a", { href: x[1], target: "_blank", rel: "noopener" }, [x[0] + " ↗"]) : x]);
          }));
        }));
        if (anim && !reduce) { body.classList.remove("fade"); void body.offsetWidth; body.classList.add("fade"); }
        face(t.face, anim);
      }
      w.tabs.forEach(function (t, i) {
        var b = el("button", { type: "button", role: "tab" }, [t.t]);
        b.addEventListener("click", function () { show(i, true); });
        tabs.append(b);
      });
      grid.append(el("article", { class: "w-card" }, [
        el("div", { class: "w-left" }, [avatar, say, faces, el("span", { class: "w-hint" }, ["點頭像換表情"])]),
        el("div", { class: "w-right" }, [el("h3", {}, [w.name]), el("div", { class: "w-role" }, [w.role]), tabs, body])
      ]));
      show(0, false);
    });
    box.append(grid);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
})();
