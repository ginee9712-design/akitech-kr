/* ============================================================
   천원복채 — 결제 모듈 (포트원 V2 · PortOne.requestPayment)
   ------------------------------------------------------------
   · 설정은 config.js(window.YEONBUN_CONFIG) 에서만 읽습니다.
   · mode: "preview" | "test" | "live"
       - preview : 절대 결제하지 않음. SDK 도 로드하지 않음.
       - test/live + 키 있음 : PortOne.requestPayment 호출.
       - test/live + 키 없음 : 차단하고 "실결제 키 미입력" 반환.
   · 이 파일은 어떤 경우에도 "결제 완료"를 거짓으로 만들지 않습니다.
     서버 검증(verifyUrl)이 없으면 상태를 "paid_unverified"로만 돌려줍니다.
   ============================================================ */
(function () {
  "use strict";

  var cfg = window.YEONBUN_CONFIG || {};
  var sdkPromise = null;

  function getConfig() {
    return cfg;
  }

  function getProduct(productId) {
    var products = (cfg.products || {});
    return products[productId] ? products[productId] : null;
  }

  function status() {
    var mode = cfg.mode || "preview";
    var p = cfg.portone || {};
    var hasKeys = !!(p.storeId && p.channelKey);

    if (mode === "preview") {
      return {
        mode: mode,
        state: "preview",
        ready: false,
        message: "결제 심사 진행 중 — 승인 완료 후 바로 열립니다"
      };
    }
    if (!hasKeys) {
      return {
        mode: mode,
        state: "missing_keys",
        ready: false,
        message: "결제 심사 진행 중 — 승인 완료 후 바로 열립니다"
      };
    }
    if (mode !== "test" && mode !== "live") {
      return {
        mode: mode,
        state: "bad_mode",
        ready: false,
        message: "config.js의 mode는 preview / test / live 중 하나여야 해요"
      };
    }
    /* 실결제(live)는 서버 검증(verifyUrl)이 있을 때만 연다 —
       검증 없이 결제가 먼저 나가고 리포트가 안 열리는 사고를 막는다. */
    if (mode === "live" && !p.verifyUrl) {
      return {
        mode: mode,
        state: "verify_missing",
        ready: false,
        message: "실결제 확인 서버 연결 전이에요 — 지금은 결제가 열리지 않아요"
      };
    }
    return {
      mode: mode,
      state: "ready",
      ready: true,
      message: mode === "live" ? "실결제 가능 (포트원 V2)" : "테스트 결제 모드 — 실제 청구되지 않아요"
    };
  }

  function loadSdk() {
    if (window.PortOne && typeof window.PortOne.requestPayment === "function") {
      return Promise.resolve(window.PortOne);
    }
    if (sdkPromise) return sdkPromise;

    sdkPromise = new Promise(function (resolve, reject) {
      var url = (cfg.portone && cfg.portone.sdkUrl) || "";
      if (!url) {
        reject(new Error("SDK_URL_MISSING"));
        return;
      }
      var s = document.createElement("script");
      s.src = url;
      s.async = true;
      s.onload = function () {
        if (window.PortOne && typeof window.PortOne.requestPayment === "function") {
          resolve(window.PortOne);
        } else {
          sdkPromise = null;
          reject(new Error("SDK_NOT_READY"));
        }
      };
      s.onerror = function () {
        sdkPromise = null;
        reject(new Error("SDK_LOAD_FAILED"));
      };
      document.head.appendChild(s);
    });
    return sdkPromise;
  }

  function newPaymentId(productId) {
    var rand;
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      rand = window.crypto.randomUUID().replace(/-/g, "");
    } else {
      rand = Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
    }
    /* 포트원 V2 paymentId 규칙: 1~40자. "cw-" + 32자 = 35자 */
    return "cw-" + String(rand).slice(0, 32);
  }

  function productKeyOf(product) {
    var all = cfg.products || {};
    for (var k in all) { if (all[k] && product && all[k].id === product.id) return k; }
    return null;
  }

  /* 결제 1건을 서버에서 확인한다. 결제 직후·모바일 복귀·재확인이 모두 이 함수를 쓴다.
     · paid            — 서버가 결제 완료를 확인함
     · failed          — 서버가 "이 결제는 유효하지 않음"이라고 명확히 답함
     · verify_pending  — 서버 무응답·오류·처리 중. 돈이 나갔을 수 있으므로 실패로 단정하지 않는다
     · paid_unverified — verifyUrl 없음 (test 모드 안내용) */
  /* strict: 결제창이 방금 성공을 알려준 직후. 이때 서버가 아직 '미결제'라고 하면 실패가 아니라 확인 지연으로 본다 */
  function verify(paymentId, productId, strict) {
    var p = cfg.portone || {};
    var product = getProduct(productId);
    if (!product) return Promise.resolve({ ok: false, state: "failed", message: "상품을 찾을 수 없어요", product: null, paymentId: paymentId });
    if (!p.verifyUrl) return Promise.resolve({ ok: true, state: "paid_unverified", paymentId: paymentId, product: product });
    var pending = { ok: false, state: "verify_pending", message: "결제 확인이 늦어지고 있어요", paymentId: paymentId, product: product };

    function once() {
      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 10000) : null;
      return fetch(p.verifyUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId: paymentId, productId: productKeyOf(product) }),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) { return r.json(); }).then(function (v) {
        if (timer) clearTimeout(timer);
        if (v && v.ok === true) return { ok: true, state: "paid", paymentId: paymentId, product: product };
        if (v && v.ok === false && v.retry === false && !(strict && v.reason === "not_paid")) {
          return { ok: false, state: "failed", message: v.message || "결제가 완료되지 않았어요", paymentId: paymentId, product: product };
        }
        return pending;
      }).catch(function () { if (timer) clearTimeout(timer); return pending; });
    }
    function attempt(left) {
      return once().then(function (r) {
        if (r.state !== "verify_pending" || left <= 0) return r;
        return new Promise(function (res) { setTimeout(res, 1500); }).then(function () { return attempt(left - 1); });
      });
    }
    return attempt(2);
  }

  /* 모바일은 결제사 페이지로 이동했다가 이 주소로 돌아온다 (포트원 V2 redirectUrl) */
  function returnUrl() { return location.origin + location.pathname + "?pay=return"; }

  /* 결제 시도. onStart(paymentId) 는 결제창을 열기 직전에 불린다(복귀용 기록 저장).
     반환값:
       { ok:true,  state:"paid" | "paid_unverified", paymentId, product }
       { ok:false, state:"verify_pending", paymentId, product }  ← 결제됐을 수 있음, 재확인 필요
       { ok:false, state:"preview" | "missing_keys" | "bad_mode" | "cancelled" | "failed", message, product?, paymentId? } */
  function pay(productId, onStart) {
    var product = getProduct(productId);
    if (!product) {
      return Promise.resolve({ ok: false, state: "failed", message: "상품을 찾을 수 없어요 (" + productId + ")", product: null });
    }

    var st = status();
    if (!st.ready) {
      return Promise.resolve({ ok: false, state: st.state, message: st.message, product: product });
    }

    var p = cfg.portone;
    var paymentId = newPaymentId(product.id);

    return loadSdk().then(function (PortOne) {
      var request = {
        storeId: p.storeId,
        channelKey: p.channelKey,
        paymentId: paymentId,
        orderName: product.orderName,
        /* 포트원 V2 브라우저 SDK 규격: totalAmount 는 숫자, currency 는 최상위 문자열 */
        totalAmount: product.price,
        currency: product.currency || "CURRENCY_KRW",
        payMethod: product.payMethod || "CARD",
        redirectUrl: returnUrl()
      };
      if (typeof onStart === "function") onStart(paymentId);

      return PortOne.requestPayment(request).then(function (response) {
        /* 포트원 V2 브라우저 SDK 는 실패 시 code/message 를 담아 resolve 하거나 throw */
        if (response && response.code) {
          return {
            ok: false,
            state: "failed",
            message: /취소|cancel/i.test(response.message || response.code) ? "결제를 취소했어요. 청구된 금액은 없어요." : (response.message || response.code),
            code: response.code,
            product: product,
            paymentId: paymentId
          };
        }
        var doneId = (response && response.paymentId) || paymentId;

        return verify(doneId, productId, true);
      });
    }).catch(function (err) {
      var msg = (err && err.message) || "결제를 시작하지 못했어요";
      if (msg === "SDK_LOAD_FAILED" || msg === "SDK_NOT_READY" || msg === "SDK_URL_MISSING") {
        msg = "결제 모듈을 불러오지 못했어요. 네트워크를 확인해 주세요.";
      }
      return { ok: false, state: "failed", message: msg, product: product, paymentId: paymentId };
    });
  }

  window.YeonbunPayment = {
    status: status,
    pay: pay,
    verify: verify,
    getProduct: getProduct,
    getConfig: getConfig
  };
})();
