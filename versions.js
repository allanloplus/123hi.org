/* 首頁版本清單＋切換列（每頁最上方，Allan 指定要醒目、不低調）。
   ・切換列只顯示目前這一版與「換風格」按鈕，全部版本收在展開的選單（每日輪替／其他風格兩組；desc＝選單上的一句說明）。
   ・順序就是選單由左到右的順序；不參加每日輪替的經典版與天空白雲版放最後。
   ・每日輪替（Allan 指定）：首頁 index.html 只是轉向頁，依星期幾轉到當天的版本——星期一到星期日依序是清單由左到右的前七個（daily:false 的版本不納入）。
     index.html?style=<id>（例如 ?style=sticker）會轉到指定版本。測試星期幾可加 ?day=1～7（7＝星期日）。
   ・頁面在頁尾放 <div id="verSwitch" data-current="版本 id"></div> 並載入本檔：切換列畫在頁面最上方、這個框隱藏，並在它的位置加上頁尾署名「創意設計：Allan Lo」。
   新增版本、調整順序的注意事項見 CLAUDE.md「首頁版本」。 */
window.HOME_VERSIONS = [
  { id: "sticker", emo: "🎨", name: "貼紙漫畫版", desc: "舞台對話＋八個分類分頁", file: "home-sticker.html" },
  { id: "taiwan", emo: "🚆", name: "台灣環島版", desc: "環島鐵路八站，Team Taiwan", file: "home-taiwan.html" },
  { id: "sakura", emo: "🌸", name: "賞櫻風格版", desc: "櫻花樹短冊，可抽資安御神籤", file: "home-sakura.html" },
  { id: "poem", emo: "🖌️", name: "詩情畫意版", desc: "一扇一詩，水墨與接下句", file: "home-poem.html" },
  { id: "tarot", emo: "🔮", name: "塔羅牌版", desc: "八張大阿爾克那與三牌陣", file: "home-tarot.html" },
  { id: "greek", emo: "🏛️", name: "希臘神話版", desc: "神殿八柱，連出英雄星座", file: "home-greek.html" },
  { id: "manga", emo: "💥", name: "鳥山明致敬版", desc: "資安村：圓頂小屋與村民", file: "home-manga.html" },   /* Allan 指定：鳥山明經典漫畫風格，排星期日 */
  { id: "alien", emo: "👽", name: "外星人風格版", desc: "外星偵察艦採集地球標本", file: "home-alien.html", daily: false },   /* 星期日讓給鳥山明致敬版後，暫不參加輪替 */
  { id: "paper", emo: "📓", name: "顧問手札版", desc: "紙色墨字的編輯刊物長頁", file: "home-paper.html", daily: false },   /* 編輯刊物風格；輪替排在哪一天由 Allan 決定，先不參加 */
  { id: "classic", emo: "🌌", name: "經典版", desc: "深藍長頁，原本的首頁", file: "home-classic.html", daily: false },   /* Allan 指定：經典版不參加每日輪替 */
  { id: "sky", emo: "☁️", name: "天空白雲版", desc: "藍天白雲，純粹乾淨", file: "home-sky.html", daily: false }   /* Allan 指定：純粹乾淨版，放最後，不參加每日輪替 */
];
/* 今天的預設首頁：星期一＝輪替清單第 1 個 … 星期日＝第 7 個 */
window.HOME_TODAY = function () {
  var rot = window.HOME_VERSIONS.filter(function (v) { return v.daily !== false; });
  var m = location.search.match(/[?&]day=([1-7])/), d = m ? +m[1] % 7 : new Date().getDay();   /* getDay：0＝星期日 */
  return rot[((d + 6) % 7) % rot.length];
};
(function () {
  if (window.__verBarDone) return;
  function render() {
    var box = document.getElementById("verSwitch"); if (!box || window.__verBarDone) return;
    window.__verBarDone = true;
    var V = window.HOME_VERSIONS, cur = box.dataset.current, today = window.HOME_TODAY().id, css = document.createElement("style");
    var rot = V.filter(function (v) { return v.daily !== false; }), WD = "一二三四五六日";
    var me = V.filter(function (v) { return v.id === cur; })[0] || V[0], td = V.filter(function (v) { return v.id === today; })[0];
    css.textContent =
      "#verBar{position:relative;z-index:60;display:flex;align-items:center;gap:10px;padding:7px 14px;background:linear-gradient(90deg,#1b1630,#2b2148 50%,#1b1630);color:#fff;font:600 13.5px/1.3 'Noto Sans TC',system-ui,-apple-system,'Microsoft JhengHei',sans-serif;box-shadow:0 2px 12px rgba(0,0,0,.28);border-bottom:2px solid #ffd166}" +
      "#verBar *{box-sizing:border-box}" +
      "#verBar .vl{flex:none;display:flex;align-items:center;gap:6px;letter-spacing:.08em;color:#ffd166;white-space:nowrap}" +
      "#verBar .vl i{font-style:normal;font-size:16px}" +
      "#verBar .vc{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}" +
      "#verBar .vc small{font-weight:400;font-size:12.5px;opacity:.75;margin-left:8px}" +
      "#verBar em{font-style:normal;margin-left:6px;padding:0 6px;border-radius:999px;background:#ff6b6b;color:#fff;font-size:11px;line-height:1.5;font-weight:700}" +
      "#verBar .vsp{flex:1}" +
      "#verBar .vt{flex:none;display:inline-flex;align-items:center;padding:5px 12px;border:1px solid rgba(255,255,255,.35);border-radius:999px;color:#fff;text-decoration:none;white-space:nowrap;transition:background .15s,border-color .15s}" +
      "#verBar .vt:hover{background:rgba(255,255,255,.14);border-color:#fff}" +
      "#verBar .vb{flex:none;display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border:0;border-radius:999px;background:#ffd166;color:#1b1630;font:inherit;font-weight:700;white-space:nowrap;cursor:pointer;transition:transform .15s,box-shadow .15s}" +
      "#verBar .vb:hover{transform:translateY(-1px);box-shadow:0 4px 12px rgba(255,209,102,.4)}" +
      "#verBar .vb i{font-style:normal;font-size:11px;transition:transform .2s}" +
      "#verBar .vb[aria-expanded=true] i{transform:rotate(180deg)}" +
      "#verPanel{position:absolute;left:0;right:0;top:100%;margin-top:2px;padding:18px 16px 20px;background:#1b1630;color:#fff;box-shadow:0 18px 40px rgba(0,0,0,.45);border-bottom:2px solid #ffd166;max-height:calc(100vh - 60px);overflow-y:auto;text-align:left}" +
      "#verPanel[hidden]{display:none}" +
      "#verPanel .vin{max-width:1180px;margin:0 auto}" +
      "#verPanel h3{margin:0 0 10px;font-size:12.5px;font-weight:700;letter-spacing:.2em;color:#ffd166;display:flex;align-items:baseline;gap:10px}" +
      "#verPanel h3 small{font-weight:400;letter-spacing:.02em;color:rgba(255,255,255,.6);font-size:12px}" +
      "#verPanel h3+.vg{margin-bottom:18px}#verPanel .vg:last-child{margin-bottom:0}" +
      "#verPanel .vg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}" +
      "#verPanel a,#verPanel .vg b{position:relative;display:flex;flex-direction:column;gap:3px;padding:12px 12px 12px;border:1px solid rgba(255,255,255,.18);border-radius:12px;background:rgba(255,255,255,.05);color:#fff;text-decoration:none;font-weight:400;transition:background .15s,border-color .15s,transform .15s}" +
      "#verPanel a:hover{background:rgba(255,255,255,.13);border-color:#ffd166;transform:translateY(-2px)}" +
      "#verPanel .vg b{border-color:#ffd166;background:rgba(255,209,102,.16)}" +
      "#verPanel .ve{font-size:26px;line-height:1.2}" +
      "#verPanel .vn{font-size:14.5px;font-weight:700}" +
      "#verPanel .vd{font-size:12px;line-height:1.5;color:rgba(255,255,255,.68)}" +
      "#verPanel .vw{position:absolute;top:10px;right:10px;display:flex;gap:4px;font-size:11px;line-height:1.6}" +
      "#verPanel .vw span{padding:0 7px;border-radius:999px;border:1px solid rgba(255,255,255,.3);color:rgba(255,255,255,.8)}" +
      "#verPanel .vw .on{background:#ff6b6b;border-color:#ff6b6b;color:#fff;font-weight:700}" +
      "#verPanel .vw .me{background:#ffd166;border-color:#ffd166;color:#1b1630;font-weight:700}" +
      "#verSwitch{display:none!important}" +
      "#verCredit{margin:14px 0 0;text-align:center;font-size:13px;letter-spacing:.12em;opacity:.8}" +
      "#verCredit b{font-weight:700;letter-spacing:.06em}" +
      "@media (max-width:760px){#verBar{padding:6px 10px;gap:8px;font-size:12.5px}#verBar .vl span,#verBar .vc small,#verBar .vt{display:none}#verBar .vb{padding:6px 12px}#verPanel{padding:14px 10px 16px}#verPanel .vg{grid-template-columns:1fr 1fr;gap:8px}#verPanel .ve{font-size:22px}}";
    document.head.appendChild(css);
    /* 切換列只顯示「目前這一版」與一顆「換風格」按鈕；全部版本收在按鈕展開的選單裡（Allan 指定：選項太多，不要一整排） */
    var card = function (v) {
      var k = rot.indexOf(v), marks = (v.id === cur ? '<span class="me">目前</span>' : "") + (v.id === today ? '<span class="on">今日</span>' : "") + (k > -1 && rot.length <= 7 ? "<span>週" + WD.charAt(k) + "</span>" : "");
      var inner = '<span class="ve">' + v.emo + '</span><span class="vn">' + v.name + '</span><span class="vd">' + (v.desc || "") + '</span><span class="vw">' + marks + "</span>";
      return v.id === cur ? '<b aria-current="page">' + inner + "</b>" : '<a href="' + v.file + '" target="_self">' + inner + "</a>";
    };
    var others = V.filter(function (v) { return v.daily === false; });
    var bar = document.createElement("nav");
    bar.id = "verBar"; bar.setAttribute("aria-label", "切換首頁風格");
    bar.innerHTML = '<span class="vl"><i>🏠</i><span>首頁風格</span></span>' +
      '<span class="vc">' + me.emo + " " + me.name + (me.id === today ? '<em title="今天的預設首頁">今日</em>' : "") + (me.desc ? "<small>" + me.desc + "</small>" : "") + "</span>" +
      '<span class="vsp"></span>' +
      (td && td.id !== cur ? '<a class="vt" href="' + td.file + '" target="_self">今日：' + td.emo + " " + td.name + "</a>" : "") +
      '<button class="vb" type="button" aria-expanded="false" aria-controls="verPanel">🎨 換風格（' + V.length + '）<i>▼</i></button>' +
      '<div id="verPanel" hidden><div class="vin">' +
      "<h3>每日輪替<small>首頁每天自動換一種，星期一到星期日</small></h3><div class=\"vg\">" + rot.map(card).join("") + "</div>" +
      (others.length ? "<h3>其他風格<small>不參加輪替，隨時可以切換</small></h3><div class=\"vg\">" + others.map(card).join("") + "</div>" : "") +
      "</div></div>";
    document.body.insertBefore(bar, document.body.firstChild);
    var btn = bar.querySelector(".vb"), panel = bar.querySelector("#verPanel");
    var toggle = function (open) { panel.hidden = !open; btn.setAttribute("aria-expanded", open ? "true" : "false"); };
    btn.addEventListener("click", function (e) { e.stopPropagation(); toggle(panel.hidden); });
    document.addEventListener("click", function (e) { if (!panel.hidden && !bar.contains(e.target)) toggle(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) { toggle(false); btn.focus(); } });
    /* 頁尾署名（Allan 指定）：放在原本頁尾切換框的位置，顏色跟隨各頁頁尾 */
    var credit = document.createElement("p");
    credit.id = "verCredit"; credit.innerHTML = "創意設計：<b>Allan Lo</b>";
    box.parentNode.insertBefore(credit, box.nextSibling);
  }
  if (document.getElementById("verSwitch")) render();
  else document.addEventListener("DOMContentLoaded", render);
})();
