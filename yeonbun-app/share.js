/* ============================================================
   천원복채 — share.js
   결과 공유: 공유 링크(URL 쿼리스트링) · 수단별 공유 시트
   ------------------------------------------------------------
   · 링크 = 현재 주소 + 입력값(양음력·생년월일·시간·성별) [+ 리포트 키 p]
     이름·연락처는 절대 담지 않는다. 링크로 열면 같은 결과가 다시 계산된다.
   · 카카오톡 — 카카오 JavaScript SDK (Kakao.Share.sendDefault)
       config.js 의 share.kakaoJsKey 가 비어 있으면 SDK 를 불러오지 않고
       "링크 복사 → 카톡에 붙여넣기" 로 동작한다. 키만 넣으면 카드 공유가 켜진다.
   · 인스타그램 — 웹에서 인스타로 텍스트를 직접 보내는 API 는 없다.
       (a) OS 공유 시트(navigator.share) → 인스타 DM·스토리
       (b) 링크 복사 → 인스타에 붙여넣기
       (c) 결과 카드 PNG(canvas) 저장/공유 → 스토리 이미지로
   · 문자·이메일·더보기 — navigator.share
   · 링크 복사 — navigator.clipboard (+ execCommand 폴백)
   ============================================================ */
(function () {
  "use strict";

  var PRODUCT_TITLE = {
    full1000: "2027 정미년 신년운세 리포트",
    daewoon1000: "내 10년 대운 풀이",
    love1000: "연애·결혼 집중 풀이",
    couple1000: "2인 궁합 정밀 리포트",
    bundle2900: "천원복채 4종 전체 패키지"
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
  function coverUrl() { return location.origin + location.pathname + "share-cover.png"; }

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

  function canNativeShare() { return typeof navigator.share === "function"; }

  /* OS 공유 시트. 반환: "shared" | "cancelled" | "unsupported" | "failed" */
  function nativeShare(payload) {
    if (!canNativeShare()) return Promise.resolve("unsupported");
    try {
      /* 인앱 브라우저에서 공유 시트가 안 열리고 응답이 없을 수 있어 시간 제한을 둔다 */
      return Promise.race([
        navigator.share(payload).then(function () { return "shared"; }, function (err) {
          if (err && err.name === "AbortError") return "cancelled";
          return "failed";
        }),
        new Promise(function (resolve) { setTimeout(function () { resolve("failed"); }, 1500); })
      ]);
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

  function kakaoInfo(state) {
    var p = state.product;
    if (p && PRODUCT_TITLE[p]) {
      return {
        title: PRODUCT_TITLE[p] + " · 천원복채",
        description: "친구가 보낸 사주 리포트예요. 생년월일만 넣으면 나도 바로 볼 수 있어요."
      };
    }
    return {
      title: "천원복채 · 2027 정미년 내 사주",
      description: "생년월일만 넣으면 3초, 복채 천 원 사주 한 판"
    };
  }
  function shareText(state) {
    var p = state.product;
    if (p && PRODUCT_TITLE[p]) return PRODUCT_TITLE[p] + " — 천원복채";
    return "2027 정미년 내 사주 결과 — 천원복채";
  }

  function kakaoSend(state) {
    var info = kakaoInfo(state);
    var page = state._url;
    window.Kakao.Share.sendDefault({
      objectType: "feed",
      content: {
        title: info.title,
        description: info.description,
        imageUrl: coverUrl(),
        link: { mobile: page, web: page }
      },
      buttons: [{ title: "내 사주 보기", link: { mobile: baseUrl(), web: baseUrl() } }]
    });
  }

  /* ---------- 시트 ---------- */
  function methodBtn(kind, icon, label, sub) {
    return '<button type="button" class="share-method" data-share-method="' + kind + '">'
      + '<span class="sm-ico" aria-hidden="true">' + icon + '</span>'
      + '<span class="sm-txt"><b>' + esc(label) + '</b><small>' + esc(sub) + '</small></span>'
      + '<span class="sm-arrow" aria-hidden="true">›</span>'
      + '</button>';
  }

  function sheetHtml(state, url) {
    var key = kakaoKey();
    var native = canNativeShare();
    var title = state.product ? "이 리포트 보내기" : "내 사주 결과 보내기";
    var lead = state.product
      ? "내 리포트 링크를 보내면, 받은 사람도 같은 결과를 그대로 봐요."
      : "링크를 보내면 받은 사람도 같은 사주 결과를 그대로 봐요.";
    var html = "";
    html += '<div class="sheet-head"><span class="sheet-badge">공유하기</span><h3 id="share-sheet-title">' + esc(title) + '</h3></div>';
    html += '<p class="share-lead">' + esc(lead) + '</p>';
    html += '<div class="share-linkbox" id="share-linkbox"><code>' + esc(url) + '</code></div>';
    html += '<p class="share-privacy">링크에 담기는 건 생년월일·시간·성별뿐이에요. 이름·연락처는 안 들어가요.</p>';
    html += '<div class="share-methods">';
    html += methodBtn("kakao", "💬", "카카오톡으로 보내기", key ? "카드로 바로 보내기" : (native ? "공유 시트에서 카카오톡 선택" : "링크 복사 → 카카오톡에 붙여넣기"));
    html += methodBtn("insta", "📸", "인스타그램으로 보내기", native ? "공유 시트 → 인스타 DM·스토리" : "링크 복사 → 인스타 DM에 붙여넣기");
    html += methodBtn("native", "📨", "문자·이메일·더보기", native ? "휴대폰 공유 시트 열기" : "공유 시트 없는 브라우저 · 링크 복사");
    html += methodBtn("copy", "🔗", "링크 복사", "어디에 붙여넣어도 돼요");
    html += '</div>';
    if (typeof state.onCard === "function") {
      html += '<button type="button" class="share-card-btn" data-share-method="card">'
        + '<b>결과 카드 이미지 저장' + (native ? '·공유' : '') + '</b>'
        + '<small>인스타 스토리용 1080×1350 PNG</small></button>';
    }
    html += '<p class="share-foot">인스타 스토리는 카드 이미지를 올리고 프로필 링크(@cheonwon.saju)를 안내해 주세요.</p>';
    return html;
  }

  function onMethod(kind) {
    if (!current) return;
    var url = current._url;
    if (kind === "copy") {
      copy(url).then(function (ok) {
        toast(ok ? "링크를 복사했어요" : "복사가 막혀 있어요. 링크를 길게 눌러 복사해 주세요");
      });
      return;
    }
    if (kind === "kakao") {
      var copyFallback = function () {
        copy(url).then(function (copied) {
          toast(copied ? "링크를 복사했어요 · 카카오톡에 붙여넣으면 카드로 떠요" : "복사가 막혀 있어요. 링크를 길게 눌러 복사해 주세요");
        });
      };
      if (!kakaoKey() && canNativeShare()) {
        nativeShare({ title: kakaoInfo(current).title, text: shareText(current), url: url }).then(function (r) {
          if (r !== "shared") copyFallback();
        });
        return;
      }
      ensureKakao(function (ok) {
        if (ok && window.Kakao && window.Kakao.Share) {
          try { kakaoSend(current); return; } catch (e) { /* 아래 폴백 */ }
        }
        copyFallback();
      });
      return;
    }
    if (kind === "insta" || kind === "native") {
      var payload = { title: kakaoInfo(current).title, text: shareText(current), url: url };
      if (canNativeShare()) {
        nativeShare(payload).then(function (r) {
          if (r === "shared") return;
          copy(url).then(function () { toast("링크를 복사했어요 · 보내려는 앱에 붙여넣으면 돼요"); });
        });
      } else {
        copy(url).then(function () {
          toast(kind === "insta" ? "링크를 복사했어요 · 인스타 DM에 붙여넣으면 돼요" : "링크를 복사했어요 · 문자·메일에 붙여넣으면 돼요");
        });
      }
      return;
    }
    if (kind === "card") {
      if (typeof current.onCard === "function") current.onCard();
      else toast("카드 저장을 준비하지 못했어요");
      return;
    }
  }

  function open(state) {
    if (!state || !state.input) return;
    current = state;
    state._url = buildUrl(state.input, { product: state.product, inputB: state.inputB });
    init();
    if (!sheet || !bodyEl) return;
    bodyEl.innerHTML = sheetHtml(state, state._url);
    sheet.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function close() {
    if (sheet) sheet.hidden = true;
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
        if (current) copy(current._url).then(function (ok) { toast(ok ? "링크를 복사했어요" : "복사가 막혀 있어요"); });
      }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && isOpen()) close(); });
  }

  window.YeonbunShare = {
    version: "1.0.0",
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
