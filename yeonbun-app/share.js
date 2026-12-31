/* ============================================================
   천원복채 — share.js · 카톡·인스타·링크로 보내기
   ------------------------------------------------------------
   · 짧은 링크: akitech.kr/bok/<일주 0~59>/?s=<코드>
       코드 = 양음력·생년월일·시간·성별을 숫자 하나로 묶어 36진수로 적은 것. 이름·연락처는 없다.
       /bok/<n>/ 페이지마다 미리보기 그림·제목이 달라 카톡·DM에서 "생각 많은 봄비" 카드로 보인다.
   · 카카오톡: config.js 의 share.kakaoJsKey 가 있으면 카드로 바로, 없으면 휴대폰 공유 창.
   · 인스타: 1080x1920 스토리 그림을 만들어 공유 창에 그림으로 넘긴다.
       인앱 브라우저처럼 공유 창이 없으면 그림을 띄워 길게 눌러 저장하게 한다.
   ============================================================ */
(function () {
  "use strict";

  var PRODUCT_TITLE = {
    full1000: "2027 정미년 신년운세",
    daewoon1000: "내 10년 대운",
    love1000: "연애·결혼 리포트",
    couple1000: "2인 궁합 리포트"
  };

  var sheet = null, bodyEl = null, current = null;
  var kakaoLoading = false, kakaoReady = false;
  var toastTimer = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function cfgShare() {
    return (window.YEONBUN_CONFIG && window.YEONBUN_CONFIG.share) || {};
  }
  function kakaoKey() { return String(cfgShare().kakaoJsKey || "").trim(); }

  function toast(msg) {
    var el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2800);
  }

  function baseUrl() { return location.origin + location.pathname; }
  function bokRoot() { return location.origin + location.pathname.replace(/yeonbun-app\/.*$/, "") + "bok/"; }
  var HOURS = ["", "0", "23", "1", "3", "5", "7", "9", "11", "13", "15", "17", "19", "21"];
  function encode(raw) {
    var x = normInput(raw), h = Math.max(0, HOURS.indexOf(x.hour));
    var n = x.calendar === "lunar" ? (x.leap ? 2 : 1) : 0;
    n = n * 200 + (x.y - 1900); n = n * 12 + (x.m - 1); n = n * 31 + (x.d - 1); n = n * 14 + h; n = n * 2 + (x.gender === "m" ? 1 : 0);
    return n.toString(36);
  }
  function decode(code) {
    if (!/^[0-9a-z]{1,7}$/.test(code || "")) return null;
    var n = parseInt(code, 36), o = {};
    o.g = n % 2 ? "m" : "f"; n = Math.floor(n / 2);
    var h = HOURS[n % 14]; if (h !== "") o.h = h; n = Math.floor(n / 14);
    o.d = String(n % 31 + 1); n = Math.floor(n / 31);
    o.m = String(n % 12 + 1); n = Math.floor(n / 12);
    o.y = String(n % 200 + 1900); n = Math.floor(n / 200);
    if (n > 2) return null;
    o.cal = n ? "lunar" : "solar"; if (n === 2) o.leap = "1";
    return o;
  }
  function coverUrl() { return location.origin + location.pathname + "share-cover-2027.jpg"; }

  function normInput(x) {
    return {
      calendar: x.calendar === "lunar" ? "lunar" : "solar",
      y: Number(x.y), m: Number(x.m), d: Number(x.d),
      leap: !!x.leap,
      hour: x.hour === null || x.hour === undefined ? "" : String(x.hour),
      gender: x.gender === "m" ? "m" : "f"
    };
  }

  /* 입력값 → 쿼리스트링 (접두사 "" = 상대/본인 A, "b" = 궁합 B) */
  function putInput(sp, raw, prefix) {
    var x = normInput(raw);
    sp.set(prefix + "cal", x.calendar);
    sp.set(prefix + "y", String(x.y));
    sp.set(prefix + "m", String(x.m));
    sp.set(prefix + "d", String(x.d));
    if (x.calendar === "lunar" && x.leap) sp.set(prefix + "leap", "1");
    if (x.hour !== "") sp.set(prefix + "h", x.hour);
    sp.set(prefix + "g", x.gender);
  }

  function buildUrl(input, opts) {
    opts = opts || {};
    if (!opts.product && typeof opts.gz === "number") return bokRoot() + opts.gz + "/?s=" + encode(input);
    var sp = new URLSearchParams();
    putInput(sp, input, "");
    if (opts.product) {
      sp.set("p", opts.product);
      if (opts.product === "couple1000" && opts.inputB) putInput(sp, opts.inputB, "b");
    }
    return baseUrl() + "?" + sp.toString();
  }

  function copy(text) {
    return new Promise(function (resolve) {
      function fallback() {
        try {
          var ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.left = "-9999px";
          document.body.appendChild(ta);
          ta.select();
          var ok = document.execCommand("copy");
          ta.remove();
          resolve(ok);
        } catch (e) { resolve(false); }
      }
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        var settled = false;
        var timer = setTimeout(function () { if (!settled) { settled = true; fallback(); } }, 1200);
        navigator.clipboard.writeText(text).then(function () {
          if (!settled) { settled = true; clearTimeout(timer); resolve(true); }
        }, function () {
          if (!settled) { settled = true; clearTimeout(timer); fallback(); }
        });
      } else fallback();
    });
  }

  /* 인스타·카톡·페북 앱 안 브라우저는 공유 창이 없거나 응답이 없어 복사·길게 눌러 저장으로 안내한다 */
  function inApp() { return /Instagram|KAKAOTALK|FBAN|FBAV|NAVER\(inapp/i.test(navigator.userAgent); }
  function canNativeShare() { return typeof navigator.share === "function" && !inApp(); }
  /* 공유 창. "shared" | "cancelled" | "failed" */
  function nativeShare(payload) {
    try {
      return navigator.share(payload).then(function () { return "shared"; }, function (e) { return e && e.name === "AbortError" ? "cancelled" : "failed"; });
    } catch (e) { return Promise.resolve("failed"); }
  }

  /* ---------- 카카오 JavaScript SDK ---------- */
  function ensureKakao(cb) {
    var key = kakaoKey();
    if (!key) { cb(false); return; }
    if (window.Kakao && window.Kakao.Share) {
      if (!kakaoReady) {
        try { if (!window.Kakao.isInitialized || !window.Kakao.isInitialized()) window.Kakao.init(key); kakaoReady = true; } catch (e) { kakaoReady = false; }
      }
      cb(kakaoReady);
      return;
    }
    if (kakaoLoading) {
      document.addEventListener("kakaosdkready", function onReady() { document.removeEventListener("kakaosdkready", onReady); cb(kakaoReady); });
      return;
    }
    kakaoLoading = true;
    var s = document.createElement("script");
    s.src = cfgShare().kakaoSdkUrl || "https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js";
    s.async = true;
    s.onload = function () {
      try { window.Kakao.init(key); kakaoReady = !!(window.Kakao && window.Kakao.Share); } catch (e) { kakaoReady = false; }
      document.dispatchEvent(new Event("kakaosdkready"));
      cb(kakaoReady);
    };
    s.onerror = function () {
      kakaoLoading = false;
      document.dispatchEvent(new Event("kakaosdkready"));
      cb(false);
    };
    document.head.appendChild(s);
  }

  function info(state) {
    var p = state.product;
    if (p && PRODUCT_TITLE[p]) return { title: PRODUCT_TITLE[p] + " · 천원복채", text: "천원복채 " + PRODUCT_TITLE[p] };
    return {
      title: "나는 ‘" + state.self.name + "’래. 너는?",
      text: "내 복주머니에서 ‘" + state.self.name + "’" + (josaRo(state.self.name) ? "이" : "가") + " 나왔어 🧧 “" + state.self.hook + "” 너도 열어 봐"
    };
  }
  function josaRo(s) { var c = s.charCodeAt(s.length - 1) - 0xAC00; return c >= 0 && c % 28 !== 0; }

  function kakaoSend(state) {
    var i = info(state), page = state._url;
    window.Kakao.Share.sendDefault({
      objectType: "feed",
      content: { title: i.title, description: state.self ? "“" + state.self.hook + "”" : "생년월일만 넣으면 무료로 열려요", imageUrl: state.product ? coverUrl() : bokRoot() + state.self.gz + "/og.jpg", link: { mobile: page, web: page } },
      buttons: [{ title: "내 복주머니 열기", link: { mobile: bokRoot(), web: bokRoot() } }]
    });
  }

  /* ---------- 인스타 스토리 그림 1080x1920 ---------- */
  function svgImg(svg, w, h) {
    return new Promise(function (ok, no) {
      var s = String(svg).replace(/^<svg([^>]*)>/, function (m, a) {
        return "<svg" + a.replace(/ (width|height|xmlns)="[^"]*"/g, "") + ' xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '">';
      });
      var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no;
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
    });
  }
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  var BAGEL = '"Bagel Fat One","Apple SD Gothic Neo","Noto Sans KR",sans-serif', SANS = '"Apple SD Gothic Neo","Pretendard","Noto Sans KR",sans-serif';
  function wrap(x, t, max) {
    var out = [], line = "";
    t.split(" ").forEach(function (w) { var n = line ? line + " " + w : w; if (x.measureText(n).width > max && line) { out.push(line); line = w; } else line = n; });
    out.push(line); return out;
  }
  function story(state) {
    if (state._story) return state._story;
    var I = window.YEONBUN_ICONS, sf = state.self;
    var q = [{ ico: "love", t: "잘 맞는 사람: " + sf.good }, { ico: "drop", t: "지치는 사람: " + sf.bad }, { ico: "candle", t: "2027년은 " + sf.year.title }];
    var fonts = document.fonts && document.fonts.load ? document.fonts.load('100px "Bagel Fat One"', sf.name).catch(function () {}) : Promise.resolve();
    state._story = Promise.all([fonts, svgImg(window.YEONBUN_POUCH({ coins: true, top: I[sf.ico] }), 560, 655), svgImg(I.coin, 90, 90)].concat(q.map(function (o) { return svgImg(I[o.ico], 96, 96); }))).then(function (a) {
      var c = document.createElement("canvas"); c.width = 1080; c.height = 1920;
      var x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 1920);
      g.addColorStop(0, "#FFE28A"); g.addColorStop(1, "#FFC9B5"); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
      [[70, 330, 90], [930, 250, 110], [40, 800, 70], [960, 860, 84]].forEach(function (p) { x.globalAlpha = .55; x.drawImage(a[2], p[0], p[1], p[2], p[2]); }); x.globalAlpha = 1;
      x.textAlign = "center"; x.fillStyle = "#4A2F38";
      x.font = '800 44px ' + SANS; x.fillText("내 복주머니를 열어 봤더니", 540, 300);
      x.drawImage(a[1], 260, 330, 560, 655);
      var fs = 118; do { fs -= 4; x.font = '400 ' + fs + 'px ' + BAGEL; } while (x.measureText(sf.name).width > 960);
      x.fillStyle = "#C2301D"; x.fillText(sf.name, 540, 1096);
      x.fillStyle = "#4A2F38"; x.font = "800 52px " + SANS;
      var HL = wrap(x, "“" + sf.hook + "”", 940); if (HL.length > 1) { x.font = "800 46px " + SANS; HL = wrap(x, "“" + sf.hook + "”", 900); }
      HL.slice(0, 2).forEach(function (t, k) { x.fillText(t, 540, (HL.length > 1 ? 1166 : 1190) + k * 58); });
      x.textAlign = "left";
      q.forEach(function (o, i) {
        var y = 1252 + i * 122; x.fillStyle = "#FFFDF8"; rr(x, 70, y, 940, 108, 32); x.fill(); x.drawImage(a[3 + i], 94, y + 10, 88, 88);
        var size = 38; x.fillStyle = "#4A2F38"; x.font = '700 ' + size + 'px ' + SANS;
        var L = wrap(x, o.t, 770); if (L.length > 2) { x.font = '700 32px ' + SANS; L = wrap(x, o.t, 770); }
        L.slice(0, 2).forEach(function (t, k) { x.fillText(t, 214, y + (L.length > 1 ? 46 + k * 44 : 67)); });
      });
      x.textAlign = "center"; x.fillStyle = "#4A2F38"; rr(x, 220, 1632, 640, 88, 44); x.fill();
      x.fillStyle = "#FFE28A"; x.font = '800 42px ' + SANS; x.fillText("너도 열어 봐 · akitech.kr/bok", 540, 1690);
      x.fillStyle = "#5E434C"; x.font = '600 30px ' + SANS; x.fillText("@cheonwon.saju · 재미로 보는 운세", 540, 1764);
      return new Promise(function (ok, no) { c.toBlob(function (b) { b ? ok(b) : no(new Error("blob")); }, "image/png"); });
    });
    state._story.catch(function () { state._story = null; });
    return state._story;
  }
  function saveBlob(blob) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "천원복채.png";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
  }
  function asFile(blob) { try { return new File([blob], "cheonwon.png", { type: "image/png" }); } catch (e) { return null; } }
  function canFile(f) { try { return !!(f && !inApp() && navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { return false; } }

  /* ---------- 보내기 ---------- */
  function sendLink(state) { copy(state._url).then(function (ok) { toast(ok ? "링크를 복사했어요. 붙여넣으면 그림 카드로 떠요" : "복사가 막혀 있어요. 아래 주소를 길게 눌러 주세요"); if (!ok) open(state); }); }
  function sendKakao(state) {
    var i = info(state);
    function paste() { copy(state._url).then(function (ok) { toast(ok ? "링크를 복사했어요. 카톡 대화방에 붙여넣어 주세요" : "복사가 막혀 있어요"); }); }
    if (!kakaoKey()) {
      if (!canNativeShare()) { paste(); return; }
      nativeShare({ title: i.title, text: i.text, url: state._url }).then(function (r) { if (r === "failed") paste(); });
      return;
    }
    ensureKakao(function (ok) { if (ok) { try { kakaoSend(state); return; } catch (e) {} } paste(); });
  }

  function sheetHtml(state) {
    var h = '<h3 id="share-sheet-title">' + (state.product ? "이 리포트 보내기" : "이 그림을 스토리에 올려 보세요") + '</h3>';
    if (!state.product) h += '<div class="story-wrap"><img id="story-img" alt="‘' + esc(state.self.name) + '’ 결과 그림"><p id="story-tip">그림을 만들고 있어요</p></div>'
      + '<button type="button" class="qs insta wide" data-share-method="insta" disabled>' + window.YEONBUN_ICONS.photo + '<span>인스타에 올리기</span></button>';
    h += '<div class="qs-row two"><button type="button" class="qs kakao" data-share-method="kakao">' + window.YEONBUN_ICONS.kakao + '카톡</button>'
      + '<button type="button" class="qs link" data-share-method="copy">' + window.YEONBUN_ICONS.chain + '링크</button></div>'
      + '<div class="share-linkbox" id="share-linkbox"><code>' + esc(state._url.replace(/^https?:\/\//, "")) + '</code></div>'
      + '<p class="share-privacy">링크에는 생년월일·시간·성별만 담겨요. 그림에는 생년월일이 없어요.</p>';
    return h;
  }
  function onMethod(kind) {
    if (!current) return;
    if (kind === "copy") return sendLink(current);
    if (kind === "kakao") return sendKakao(current);
    if (kind === "insta") {
      var f = current._file;
      if (canFile(f)) {
        /* 스토리에 붙일 수 있게 주소도 미리 복사해 둔다 */
        navigator.share({ files: [f] }).catch(function (e) { if (!e || e.name !== "AbortError") saveBlob(f); });
      } else if (inApp()) toast("그림을 길게 눌러 사진에 저장해 주세요");
      else { saveBlob(f); toast("그림을 저장했어요. 인스타 스토리에 올려 주세요"); }
    }
  }
  function prepare(state) {
    if (!state._url) state._url = buildUrl(state.input, { product: state.product, inputB: state.inputB, gz: state.self ? state.self.gz : undefined });
    return state;
  }
  function quick(kind, state) {
    prepare(state);
    if (kind === "kakao") sendKakao(state); else if (kind === "copy") sendLink(state); else open(state);
  }

  function open(state) {
    if (!state || !state.input) return;
    current = prepare(state);
    init();
    if (!sheet || !bodyEl) return;
    bodyEl.innerHTML = sheetHtml(state);
    sheet.hidden = false;
    document.body.style.overflow = "hidden";
    if (state.product) return;
    story(state).then(function (b) {
      state._file = asFile(b) || b;
      var im = $("story-img"), tip = $("story-tip"), btn = bodyEl.querySelector('[data-share-method="insta"]');
      if (!im || current !== state) return;
      var r = new FileReader(); r.onload = function () { im.src = r.result; }; r.readAsDataURL(b);
      tip.textContent = canFile(state._file) ? "아래 버튼을 누르고 인스타그램을 골라 주세요" : "그림을 길게 누르면 사진에 저장돼요";
      btn.disabled = false;
    }, function () { var t = $("story-tip"); if (t) t.textContent = "그림을 만들지 못했어요. 링크로 보내 주세요"; });
  }

  function close() {
    if (sheet) sheet.hidden = true;
    current = null;
    document.body.style.overflow = "";
  }

  function isOpen() { return !!(sheet && !sheet.hidden); }

  var inited = false;
  function init() {
    if (inited) return;
    sheet = $("share-sheet");
    bodyEl = $("share-sheet-body");
    if (!sheet || !bodyEl) return;
    inited = true;
    var closeBtn = $("share-sheet-close");
    if (closeBtn) closeBtn.addEventListener("click", close);
    sheet.addEventListener("click", function (e) { if (e.target === sheet) close(); });
    bodyEl.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-share-method]") : null;
      if (b) { e.preventDefault(); onMethod(b.getAttribute("data-share-method")); return; }
      if (e.target.closest && e.target.closest("#share-linkbox")) {
        if (current) sendLink(current);
      }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && isOpen()) close(); });
  }

  window.YeonbunShare = {
    version: "2.0.0",
    encode: encode, decode: decode, quick: quick, story: function (st) { return story(prepare(st)); },
    buildUrl: buildUrl,
    open: open,
    close: close,
    copy: copy,
    isOpen: isOpen,
    hasKakaoKey: function () { return !!kakaoKey(); },
    canNativeShare: canNativeShare
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
