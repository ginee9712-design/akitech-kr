/* akitech.kr 홈 — 툴 4종 구매로 가는 길을 눈에 띄게 만듭니다.
   홈(index.html)은 Next.js로 미리 그려진 페이지라 문구를 HTML에서 직접 고치면
   화면이 되돌아갈 수 있습니다. 그래서 화면이 뜬 뒤에 링크만 바꿔 답니다. */
(function () {
  "use strict";
  var FORM_ID = "1FAIpQLSef3N_I1lvpBb_CSglWaJjPak0eNML5dxYxlRHVlZGJQYoDvg";

  function retarget(a, text, href) {
    if (!a) return;
    if (a.getAttribute("href") === href && (a.textContent || "").trim().indexOf(text) === 0) return;
    a.setAttribute("href", href);
    a.removeAttribute("target");
    a.removeAttribute("rel");
    // 아이콘(svg)은 남기고 글자만 바꿉니다
    var svg = a.querySelector("svg");
    if (svg) {
      a.textContent = text;
      a.appendChild(svg);
    } else {
      a.textContent = text;
    }
  }

  function run() {
    var links = document.querySelectorAll('a[href*="' + FORM_ID + '"]');

    // 1) 첫 화면 주 버튼 → 툴 4종 판매 화면
    Array.prototype.forEach.call(links, function (a) {
      var t = (a.textContent || "").replace(/\s+/g, " ").trim();
      if (t.indexOf("반값으로 상담하기") === 0 || t.indexOf("툴 4종 사러 가기") === 0) retarget(a, "툴 4종 사러 가기", "/buy/");
      else if (t === "제작 상담" || t.indexOf("가격 보고 주문하기") === 0) retarget(a, "가격 보고 주문하기", "/buy/");
    });

    // 2) 머리말에 '툴 사기' 링크 (상담 버튼 앞)
    if (!document.querySelector("[data-buy-header]")) {
      var consult = document.querySelector('header a[href*="' + FORM_ID + '"]');
      if (consult && consult.parentNode) {
        var a = document.createElement("a");
        a.href = "/buy/";
        a.setAttribute("data-buy-header", "1");
        a.textContent = "툴 사기";
        a.style.cssText = "display:inline-flex;align-items:center;height:40px;padding:0 8px;font-size:14px;font-weight:700;color:#B93E06;text-decoration:none;white-space:nowrap";
        consult.parentNode.insertBefore(a, consult);
      }
    }

    // 3) 모바일 하단 띠: 상담 신청 옆에 가격 링크
    if (!document.querySelector("[data-buy-sticky]")) {
      var sticky = document.querySelector('div.fixed.inset-x-0.bottom-0 a[href*="' + FORM_ID + '"]');
      if (sticky && sticky.parentNode) {
        var s = document.createElement("a");
        s.href = "/buy/";
        s.setAttribute("data-buy-sticky", "1");
        s.textContent = "가격 보기";
        s.style.cssText = "display:inline-flex;align-items:center;height:48px;padding:0 14px;border-radius:8px;border:1px solid #DCE1E6;font-size:14px;font-weight:700;color:#191F28;text-decoration:none;white-space:nowrap";
        sticky.parentNode.insertBefore(s, sticky);
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
  // 화면이 그려진 뒤 한 번 더 (미리 그려진 페이지가 자기 내용을 다시 그리는 경우 대비)
  window.addEventListener("load", function () {
    setTimeout(run, 600);
  });
})();
