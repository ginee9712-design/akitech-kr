/* akitech.kr /buy/ — 주문 화면 동작
   - 플랜(기본/대시보드)을 고르면 착수금 금액과 주문서 기본값이 같이 바뀝니다.
   - 페이앱 결제 링크가 준비되면 assets/js/payapp-links.js 에 주소만 넣으면
     이 화면이 "카드로 바로 결제" 버튼으로 바뀝니다. */
(function () {
  "use strict";

  var FORM = "https://docs.google.com/forms/d/e/1FAIpQLSfM_UTTQ7vfhGdqiKv18uNJ7_7QlIthUV4WlmZBaBPLMr0pIQ/viewform";
  var ENTRY_PRODUCT = "entry.1788389197";
  var ENTRY_PLAN = "entry.769040309";

  var box = document.querySelector("[data-order-box]");
  if (!box) return;

  var slug = box.getAttribute("data-slug");
  var productLabel = box.getAttribute("data-product-label");
  var iframe = box.querySelector("iframe[data-form]");
  var altLink = box.querySelector("[data-form-alt]");
  var depositEls = document.querySelectorAll("[data-deposit]");
  var payBtn = box.querySelector("[data-pay-now]");
  var statusEl = box.querySelector("[data-status]");
  var links = window.AKITECH_PAYAPP || {};

  var first = true;

  function selected() {
    return box.querySelector('.plan input[type="radio"]:checked');
  }

  function formUrl(planLabel) {
    var u = new URL(FORM);
    u.searchParams.set("embedded", "true");
    if (productLabel) u.searchParams.set(ENTRY_PRODUCT, productLabel);
    if (planLabel) u.searchParams.set(ENTRY_PLAN, planLabel);
    return u.toString();
  }

  function sync() {
    var input = selected();
    if (!input) return;
    var amount = input.getAttribute("data-amount");
    var amountFull = input.getAttribute("data-vat");
    var planLabel = input.getAttribute("data-plan");
    var planKey = input.getAttribute("data-key");

    depositEls.forEach(function (el) {
      el.textContent = amount;
    });
    var fullEls = document.querySelectorAll("[data-deposit-full]");
    fullEls.forEach(function (el) {
      el.textContent = amountFull;
    });

    // 주문서 기본값 (플랜을 바꿀 때만 다시 부릅니다)
    if (iframe && (first || iframe.getAttribute("data-plan-label") !== planLabel)) {
      iframe.setAttribute("data-plan-label", planLabel);
      iframe.src = formUrl(planLabel);
    }
    if (altLink) altLink.href = formUrl(planLabel);

    // 페이앱 링크가 있으면 즉시 결제 버튼 노출
    var url = links[slug + "-" + planKey];
    if (payBtn) {
      if (url) {
        payBtn.href = url;
        payBtn.textContent = "카드로 결제 " + amountFull + "원";
        payBtn.hidden = false;
        if (statusEl) {
          statusEl.innerHTML = '<b>카드 결제 가능</b> 결제 후 아래 주문서를 남겨 주세요(제작 범위 확인용). 링크는 페이앱 결제창으로 열립니다.';
        }
      } else {
        payBtn.hidden = true;
      }
    }
    first = false;
  }

  box.addEventListener("change", function (e) {
    if (e.target && e.target.type === "radio") sync();
  });

  // 주문·결제 버튼 클릭 기록 (GA4)
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a,button");
    if (!a) return;
    var label = a.getAttribute("data-track");
    if (!label) return;
    if (typeof window.gtag === "function") {
      window.gtag("event", "buy_click", {
        item_id: slug,
        item_name: productLabel,
        label: label,
        plan: (selected() && selected().getAttribute("data-key")) || ""
      });
    }
  });

  sync();
})();
