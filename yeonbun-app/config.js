/* ============================================================
   천원복채 — 배포·결제 설정 파일 (외부 의존성 없음)
   ------------------------------------------------------------
   실결제를 여는 방법 (10초):
     1) 아래 portone.storeId · portone.channelKey 에
        포트원(PortOne) V2 콘솔에서 받은 값을 넣는다.
     2) mode 를 "live" (실결제) 또는 "test" (테스트 채널)로 바꾼다.
     3) 저장 후 배포 — 끝. (기본값 "preview" 는 결제가 절대 일어나지 않음)

   ※ mode 가 "preview" 이거나 키가 비어 있으면 payment.js 는
     PortOne SDK 를 불러오지도, 결제를 요청하지도 않습니다.
     가짜 결제 완료 화면은 어떤 모드에서도 띄우지 않습니다.
   ============================================================ */
window.YEONBUN_CONFIG = {
  /* "preview" = 결제 준비 중(기본) | "test" = 테스트 키 | "live" = 실결제 */
  mode: "preview",

  brand: {
    name: "천원복채",
    tagline: "복채 천 원 · 사주 한 판"
  },

  portone: {
    /* ↓↓↓ 실결제 키를 넣는 곳 (여기만 바꾸면 됨) ↓↓↓ */
    storeId: "",          // 예: "store-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
    channelKey: "",       // 예: "channel-key-xxxxxxxx-..." (KG이니시스·토스페이먼츠 등 PG 채널)
    /* ↑↑↑ 여기까지 ↑↑↑ */

    sdkUrl: "https://cdn.portone.io/v2/browser-sdk/v2/payment.js",
    /* 결제 성공 후 서버에서 결제를 검증할 URL (선택).
       비워 두면 서버 검증 없이 "결제 응답 접수" 상태로만 표시됩니다.
       실서비스 전에는 반드시 서버 검증(포트원 결제 조회 API)을 붙이세요. */
    verifyUrl: ""
  },

  products: {
    /* 대표 상품 — 2027 정미년 신년운세 풀버전 (복채 1,000원) */
    full1000: {
      id: "chunwon-2027-full",
      price: 1000,
      currency: "CURRENCY_KRW",
      payMethod: "CARD",
      label: "2027 정미년 신년운세",
      orderName: "천원복채 2027 정미년 신년운세 (자동 생성 운세 콘텐츠)",
      badge: "대표 리포트"
    },
    /* NEW — 내 10년 대운 풀이 (복채 1,000원) */
    daewoon1000: {
      id: "chunwon-2027-daewoon",
      price: 1000,
      currency: "CURRENCY_KRW",
      payMethod: "CARD",
      label: "내 10년 대운 풀이",
      orderName: "천원복채 내 10년 대운 풀이 (자동 생성 운세 콘텐츠)",
      badge: "NEW"
    },
    /* 연애·결혼 집중 풀이 (복채 1,000원) */
    love1000: {
      id: "chunwon-2027-love",
      price: 1000,
      currency: "CURRENCY_KRW",
      payMethod: "CARD",
      label: "연애·결혼 집중 풀이",
      orderName: "천원복채 2027 연애·결혼 집중 풀이 (자동 생성 운세 콘텐츠)",
      badge: "연애·결혼"
    },
    /* 2인 궁합 정밀 리포트 (복채 1,000원) */
    couple1000: {
      id: "chunwon-2027-couple",
      price: 1000,
      currency: "CURRENCY_KRW",
      payMethod: "CARD",
      label: "2인 궁합 정밀 리포트",
      orderName: "천원복채 2인 궁합 정밀 리포트 (자동 생성 운세 콘텐츠)",
      badge: "궁합"
    },
    /* 전체 패키지 — 4종 묶음 (앵커 상품) */
    bundle2900: {
      id: "chunwon-2027-bundle",
      price: 2900,
      currency: "CURRENCY_KRW",
      payMethod: "CARD",
      label: "전체 패키지 (신년운세+대운+연애·결혼+궁합)",
      orderName: "천원복채 전체 패키지 4종 (자동 생성 운세 콘텐츠)",
      badge: "전체 패키지"
    }
  },

  /* ---------- 배포 전 확인: 사업자 정보 (config.business) ----------
     · 상호·대표·사업자번호·주소(개인 호실 제외)는 2026-12-20 출시 문서팩의
       확정값을 그대로 옮겼습니다. 변경이 필요하면 여기서만 고치세요.
     · telecomSalesNumber(통신판매업 신고번호)는 아직 확정 전이라 비어 있습니다.
       비어 있으면 앱 푸터에 "통신판매업 신고번호: 준비 중"으로 표시됩니다.
       1,000원 유료 판매를 열기 전에 전자상거래법상 표시 항목을 확인해 채우세요. */
  business: {
    name: "아키테크",
    ceo: "권지연",
    bizNumber: "462-01-03634",
    address: "서울특별시 금천구 가산로 147",
    telecomSalesNumber: "",   // ← 빈칸 (배포 전 확인)
    contactEmail: "akmal.akitech@gmail.com"
  },

  /* ---------- 공유 (카카오톡 카드) ----------
     kakaoJsKey 에 카카오 디벨로퍼스 > 내 애플리케이션 > JavaScript 키를 넣으면
     공유 시트의 [카카오톡] 버튼이 카드형 공유(Kakao.Share.sendDefault)로 열립니다.
     비어 있으면 SDK 를 불러오지 않고, 링크 복사 → 카톡에 붙여넣기 로 동작합니다.
     ※ 카카오 디벨로퍼스 > 플랫폼 > Web 에 https://akitech.kr 도메인 등록 필요 */
  share: {
    kakaoJsKey: "",
    kakaoSdkUrl: "https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js"
  },

  inquiryEmail: "akmal.akitech@gmail.com",
  instagram: "@yeon_bun.saju"
};
