/* ============================================================
   천원복채 — 복채 리포트 모듈 paid-reports.js
   ------------------------------------------------------------
   · 1,000원: 2027 정미년 신년운세        (productId: full1000)
   · 1,000원: 내 10년 대운                (productId: daewoon1000)
   · 1,000원: 연애·결혼 리포트            (productId: love1000)
   · 1,000원: 2인 궁합 리포트             (productId: couple1000)

   · 입력: app.js(YeonbunSaju.calc)의 만세력 계산 결과(res) 그대로.
     (연·월·일·시주 60갑자, 일간, 월지·일지 십성, 오행 분포, 2027 정미년 십성)
   · 외부 라이브러리·네트워크 없음. 결제/실거래 없음.
   · 디자인: v5(밝은 크림 + 복채 핑크) 토큰 재사용 — style.css 위에 얹기만 하면 됨.
   · 모든 문장은 사주 계산값(십성·오행·합충·천을귀인·도화)으로 조합되고,
     마지막에 "참고·오락 목적" 고지가 붙습니다.
   ============================================================ */
(function () {
  "use strict";

  /* ---------- 1. 명리 상수 (app.js와 동일 규칙) ---------- */
  var STEMS = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];
  var STEMS_HANJA = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
  var BRANCHES = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"];
  var BRANCHES_HANJA = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
  var ELEMS = ["목", "화", "토", "금", "수"];
  var ELEMS_HANJA = ["木", "火", "土", "金", "水"];
  var STEM_ELEM = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  var BRANCH_ELEM = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  var BRANCH_MAIN_STEM = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8];
  var TEN_GODS = ["비견", "겁재", "식신", "상관", "편재", "정재", "편관", "정관", "편인", "정인"];
  /* 천을귀인 — 일간별 해당 지지 (app.js와 동일) */
  var CHEONUL = { 0: [1, 7], 4: [1, 7], 6: [1, 7], 1: [0, 8], 5: [0, 8], 2: [11, 9], 3: [11, 9], 8: [5, 3], 9: [5, 3], 7: [2, 6] };

  /* 지지 관계 */
  var YUKHAP = [1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2];      // 육합: 자축 인해 묘술 진유 사신 오미
  var CHUNG = [6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4, 5];       // 충: 자오 축미 인신 묘유 진술 사해
  var PA = [9, 4, 11, 6, 1, 8, 3, 10, 5, 0, 7, 2];          // 파: 자유 축진 인해 묘오 사신 미술
  var HAE = [7, 6, 5, 4, 3, 2, 1, 0, 11, 10, 9, 8];         // 해: 자미 축오 인사 묘진 신해 유술
  var SAMHAP = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]]; // 신자진(수) 해묘미(목) 인오술(화) 사유축(금)
  var HYEONG_GROUPS = [[1, 10, 7], [2, 5, 8], [0, 3]];      // 축술미 · 인사신 · 자묘
  var CHEONGAN_HAP = { 0: 5, 5: 0, 1: 6, 6: 1, 2: 7, 7: 2, 3: 8, 8: 3, 4: 9, 9: 4 };   // 갑기 을경 병신 정임 무계
  var CHEONGAN_CHUNG = { 0: 6, 6: 0, 1: 7, 7: 1, 2: 8, 8: 2, 3: 9, 9: 3 };             // 갑경 을신 병임 정계

  /* 2027 정미년 달력 (절입 기준 · 월간은 2027 정미년 丁壬之年 壬寅 시작, 1월은 2026 丙午년의 辛丑月) */
  var MONTHS = [
    { m: 1,  name: "축월", stem: 7, branch: 1,  range: "1/5~2/4" },
    { m: 2,  name: "인월", stem: 8, branch: 2,  range: "2/4~3/5" },
    { m: 3,  name: "묘월", stem: 9, branch: 3,  range: "3/5~4/5" },
    { m: 4,  name: "진월", stem: 0, branch: 4,  range: "4/5~5/5" },
    { m: 5,  name: "사월", stem: 1, branch: 5,  range: "5/5~6/5" },
    { m: 6,  name: "오월", stem: 2, branch: 6,  range: "6/5~7/7" },
    { m: 7,  name: "미월", stem: 3, branch: 7,  range: "7/7~8/7" },
    { m: 8,  name: "신월", stem: 4, branch: 8,  range: "8/7~9/7" },
    { m: 9,  name: "유월", stem: 5, branch: 9,  range: "9/7~10/8" },
    { m: 10, name: "술월", stem: 6, branch: 10, range: "10/8~11/7" },
    { m: 11, name: "해월", stem: 7, branch: 11, range: "11/7~12/7" },
    { m: 12, name: "자월", stem: 8, branch: 0,  range: "12/7~1/5" }
  ];
  var HOUR_OPTS = [
    { v: "",  l: "시간 모름" }, { v: "0", l: "자시 (00시대)" }, { v: "23", l: "자시 (23시대)" },
    { v: "1", l: "축시 (01~02시)" }, { v: "3", l: "인시 (03~04시)" }, { v: "5", l: "묘시 (05~06시)" },
    { v: "7", l: "진시 (07~08시)" }, { v: "9", l: "사시 (09~10시)" }, { v: "11", l: "오시 (11~12시)" },
    { v: "13", l: "미시 (13~14시)" }, { v: "15", l: "신시 (15~16시)" }, { v: "17", l: "유시 (17~18시)" },
    { v: "19", l: "술시 (19~20시)" }, { v: "21", l: "해시 (21~22시)" }
  ];

  /* ---------- 2. 일간 10종 ---------- */
  var DAY = {
    0: {
      name: "갑목", hanja: "甲木", img: "하늘로 곧게 뻗는 큰 나무", key: "앞장서는 리더",
      good: "좋아하면 먼저 움직여요. 상대를 이끌고 방향을 잡아주는 리더 기질이 매력으로 느껴져요.",
      shadow: "가지는 뻗는데 줄기는 잘 안 굽혀요 — 상대가 ‘저 사람은 내가 어디까지 맞춰 줘야 하는 거지’라고 느끼면 금세 지쳐요. 고집을 소신으로 착각하기 쉬운 게 이 나무의 약점이에요.",
      classicSrc: "《궁통보감》 갑목 조후론",
      classic: "‘봄의 갑목은 태양(병화)으로 따뜻하게 하고 물(계수)로 적셔야 꽃이 핀다’ — 뿌리를 적셔 줄 사람과 햇빛처럼 밝혀 줄 무대가 있어야 잘 자라는 나무예요."
    },
    1: {
      name: "을목", hanja: "乙木", img: "바위도 타고오르는 덩굴", key: "유연하게 이기는 사람",
      good: "상대의 기분을 먼저 읽고 맞춰주는 섬세함. 곁에 있으면 편안해지는 사람이에요.",
      shadow: "맞춰주다 보면 ‘내가 원하는 것’을 말하지 않게 돼요. 쌓인 서운함이 어느 날 한 번에 터지는 게 을목의 반복 패턴이에요.",
      classicSrc: "《적천수》 을목론",
      classic: "‘乙木雖柔 刈羊解牛’ — 을목은 비록 부드럽지만 풀을 베고 소를 풀어낼 만큼 질기다. 혼자 견디지 말고 큰 나무(갑목)처럼 기댈 언덕을 곁에 두세요."
    },
    2: {
      name: "병화", hanja: "丙火", img: "하늘 한가운데 태양", key: "존재감 있는 솔직함",
      good: "감정 표현이 확실해 상대가 헷갈릴 일이 없어요. 좋아하면 온 세상이 다 알 정도로 티가 나요.",
      shadow: "기분이 그대로 얼굴에 쓰여서 — 식는 순간 상대는 0도에서 100도 사이를 오가는 태양 앞에 서 있게 돼요.",
      classicSrc: "《궁통보감》 병화 조후론",
      classic: "‘병화는 태양이라 만물을 비추니 물(임수)을 만나 조절되어야 한다’ — 빛은 가려두면 안 되지만, 너무 가까이 다가가면 타는 법이에요."
    },
    3: {
      name: "정화", hanja: "丁火", img: "어둠을 밝히는 촛불", key: "한 사람에게 깊게 쏟는 불",
      good: "한 사람만 바라보는 일관성. 상대의 작은 변화도 알아채요.",
      shadow: "촛불은 바람에 약해요 — 상대의 무관심이나 회의적인 말 한마디에 혼자 오래 흔들려요. 확인받고 싶어서 더 불안해지는 패턴이 반복돼요.",
      classicSrc: "《궁통보감》 정화 조후론",
      classic: "‘정화는 약한 불이니 갑목(장작)이 있어야 꺼지지 않는다’ — 나를 지지해 줄 사람과 일이 있어야 불꽃이 오래가요."
    },
    4: {
      name: "무토", hanja: "戊土", img: "높고 묵직한 산", key: "말보다 행동으로 품는 사람",
      good: "있어 주는 것만으로 안정감을 줘요. 맡은 일과 약속은 끝까지 지켜요.",
      shadow: "속은 산처럼 넓은데 입은 돌문이에요 — 상대는 ‘이 사람이 나를 좋아하는지 모르겠다’고 느껴요. 표현을 아끼는 게 무심으로 읽히죠.",
      classicSrc: "《궁통보감》 무토 조후론",
      classic: "‘무토는 산악이니 갑목으로 헤쳐 주고 계수로 적셔야 한다’ — 산도 나무가 뿌리내리고 물이 흘러야 살아난다고 봤어요."
    },
    5: {
      name: "기토", hanja: "己土", img: "곡식을 기르는 논밭의 흙", key: "조용히 챙겨주는 사람",
      good: "기념일·취향·버릇까지 기억하는 세심함. 오래 볼수록 편안하고 안정적인 관계를 만들어요.",
      shadow: "챙겨주면서 은근히 ‘내 말 들어야 한다’는 기준을 심어요. 도와주고 나서 서운해하면 상대는 고마움보다 부담을 먼저 느껴요.",
      classicSrc: "《궁통보감》 기토 조후론",
      classic: "‘기토는 밭흙이라 태양(병화)으로 말리고 계수로 적셔야 곡식이 여문다’ — 내 안에 있는 것을 말리고 펼쳐 줄 자극이 있어야 결실이 맺어요."
    },
    6: {
      name: "경금", hanja: "庚金", img: "단단한 원석이자 칼", key: "결단이 빠른 원칙주의자",
      good: "한번 정하면 확실하게 지키고, 문제가 생기면 피하지 않고 해결하려 들어요.",
      shadow: "맞지 않으면 ‘그냥 안 맞는 사람’으로 잘라버리기 쉬워요. 칼은 나를 지키려는 건데 상대에겐 상처로 남아요.",
      classicSrc: "《궁통보감》 경금 조후론",
      classic: "‘경금은 원석이니 정화로 단련하고 임수로 씻어야 빛난다’ — 예리함을 부드럽게 다스려 줄 불과 물, 즉 열정과 여유가 있어야 그릇이 돼요."
    },
    7: {
      name: "신금", hanja: "辛金", img: "세공된 보석", key: "눈이 밝은 디테일러",
      good: "분위기와 디테일을 살려 관계를 특별하게 만들어요. 자존심이 높은 만큼 사람도 잘 골라요.",
      shadow: "상대의 어디를 고치고 싶어지면 — 너무 많이 고치면 상대는 보석 세공을 받는 기분이 돼요. ‘다듬다 보니 부서진’ 관계가 반복되기 쉬워요.",
      classicSrc: "《궁통보감》 신금 조후론",
      classic: "‘신금은 보석이니 임수로 씻어야 빛나고 추울 땐 병화가 필요하다’ — 생각과 표현으로 씻어 내지 않으면 예민함만 남아요."
    },
    8: {
      name: "임수", hanja: "壬水", img: "큰 바다와 큰 강", key: "스케일이 큰 사람",
      good: "상대를 넓게 품는 여유. 갈등이 생겨도 흐르듯 넘기려 해요.",
      shadow: "‘괜찮아’ 하면서 속에 담아 두다가 한 번에 멀어져요. 방향 없는 바다는 상대도 어디로 가는지 몰라 지치게 해요.",
      classicSrc: "《궁통보감》 임수 조후론",
      classic: "‘임수는 바다라 만천(萬川)을 모으되 제방(무토)이 있어야 넘치지 않는다’ — 나를 붙잡아 줄 원칙과 공간이 있어야 물이 넘치지 않아요."
    },
    9: {
      name: "계수", hanja: "癸水", img: "밤이슬과 봄비", key: "마음을 읽는 감수성",
      good: "상대의 말 한 마디, 표정 하나에서 마음을 헤아려요. 조용히 스며드는 사랑을 해요.",
      shadow: "이슬은 해가 뜨면 사라지듯 — 상대의 태도 하나에 혼자 위축돼요. 생각이 안개처럼 짙어지면 말하지 않고 떠나버리는 게 반복 패턴이에요.",
      classicSrc: "《궁통보감》 계수 조후론",
      classic: "‘계수는 이슬이라 갑목(나무)을 만나야 꽃이 핀다’ — 내 마음을 알아봐 줄 사람과 함께할 때 비로소 꽃이 펴요."
    }
  };

  /* ---------- 3. 월지 십성 10종 — "그 순간" / 왜 / 2027 처방 / 위험한 유형 ---------- */
  var MTG = {
    0: {
      title: "내 힘으로 서는 자리",
      scene: "상대가 답을 미루거나 내 결정을 대신 정하려는 순간, 마음이 조용히 식어요. ‘이 사람은 나를 존중하지 않는구나’ 하고요.",
      why: "혼자 서는 힘이 세서, 관계에서도 ‘내가 알아서 해’가 먼저 나와요. 상대는 그 문이 닫히는 소리를 들어요.",
      fix: "결정을 미리 공유하고 ‘어떻게 생각해?’를 한 번 더 묻는 게 곧 애정 표현이 돼요.",
      toxic: "당신과 똑같이 ‘내가 맞다’고 말하는 사람. 처음엔 동지처럼 통하다가 결정권을 두고 싸워요."
    },
    1: {
      title: "경쟁 속에서 단단해진 자리",
      scene: "상대가 다른 사람 얘기를 꺼내거나 나를 다 아는 체할 때, 괜히 비교하고 시험하게 돼요.",
      why: "견주며 자라서 사랑도 ‘내가 더 잘 아는가’로 확인하려 해요. 이기는 순간 사랑이 승부가 돼요.",
      fix: "비교 대신 궁금함으로 물어보세요 — ‘그 사람은 어땠어?’ 한마디가 판을 바꿔요.",
      toxic: "겸손한 척하면서 당신을 남과 견주게 만드는 사람. 시험·비교·경쟁을 사랑으로 포장해요."
    },
    2: {
      title: "재능으로 먹고사는 자리",
      scene: "내가 챙긴 것에 고마움을 말로 안 하거나 무성의하게 대하는 순간, 마음이 뚝 식어요.",
      why: "사랑을 먹이고 돌보는 쪽으로 표현해서, 받는 사람이 당연하게 여기면 서운함이 커져요.",
      fix: "챙겨주기 전에 ‘지금 뭐가 필요해?’를 물어보세요. 표현도 받아주기로 해요.",
      toxic: "당신이 챙겨 준 걸 당연하게 받고 고마움을 말로 안 하는 사람. 다 주다가 빈 껍데기로 남아요."
    },
    3: {
      title: "말과 재주로 주목받는 자리",
      scene: "상대가 내 말을 제대로 듣지 않거나 딴지를 걸 때, 참았던 말이 칼처럼 나가요.",
      why: "머리 회전이 빠른 만큼 지적이 먼저 나와요. 말로 이기고 관계를 잃는 게 반복 패턴이에요.",
      fix: "‘틀린 말’이 들려도 한 박자 참고, 다정한 말을 한 스푼 더 얹으면 다툼의 8할이 사라져요.",
      toxic: "말은 발랄한데 당신 말을 ‘지적’으로 받아치는 사람. 대화가 즐겁다가 어느 순간 자존심이 깎여요."
    },
    4: {
      title: "기회를 잡고 크게 흔드는 자리",
      scene: "상대가 나를 ‘여럿 중 하나’처럼 느끼게 되는 순간 — 연락이 늦거나 내 시간이 분산될 때요.",
      why: "사교적이고 재미있지만, 마음이 분산되면 상대는 ‘내가 여럿 중 하나인가’ 느끼게 돼요.",
      fix: "한 사람에게 시간을 몰아주세요. 바쁜 한 주엔 ‘금요일은 너만 보는 날’을 먼저 박아두면 돼요.",
      toxic: "설레게 만들지만 주말이 더 바쁜 사람. ‘여럿 중 하나’처럼 느껴지는 순간을 경계하세요."
    },
    5: {
      title: "알뜰하게 쌓아 지키는 자리",
      scene: "상대가 약속을 미루거나 감정만 앞세우고 계획이 없을 때, 신뢰가 한 칸씩 내려가요.",
      why: "현실 감각이 좋고 약속을 중시해서, 불확실한 사람에게 먼저 지쳐요.",
      fix: "‘계획이 없어서’인지 ‘가능성이 없어서’인지 구분해 보세요. 약속은 말로, 확인은 문서로.",
      toxic: "계산은 정확한데 감정은 언제인지 말하지 않는 사람. 조건만 맞추고 마음을 안 보여요."
    },
    6: {
      title: "압박을 성장으로 바꾸는 자리",
      scene: "상대가 나를 통제하거나 ‘이렇게 해야 돼’라고 조이는 순간, 바로 등을 돌려요.",
      why: "강한 사람에게 끌리지만 조종당하면 못 버텨요 — 주도권 줄다리기가 반복돼요.",
      fix: "‘끌림’과 ‘조종’을 구분하는 기준을 미리 적어두세요. 기준을 말로 정하면 관계가 편해져요.",
      toxic: "강한 리더십으로 끌어당기다가 당신 기준을 통제하는 사람. ‘너 좋아서 그러는 거야’가 가장 위험해요."
    },
    7: {
      title: "반듯하게 인정받는 자리",
      scene: "상대가 관계를 애매하게 숨기거나 공식적으로 인정해 주지 않을 때, 가장 답답해해요.",
      why: "예의와 형식을 중시해서, 애매하게 숨기는 상대를 견디기 어려워요.",
      fix: "이름 붙이기 전에 상대의 의도가 아니라 행동을 보세요. 말이 아니라 소개·약속이 기준이에요.",
      toxic: "반듯하고 공식적이지만 관계에 이름을 안 붙여 주는 사람. 사적인 시간은 늘 뒤로 밀려요."
    },
    8: {
      title: "생각이 남보다 먼저 가는 자리",
      scene: "상대가 다가오는 속도를 재느라 멈칫하는 사이, 상대는 ‘관심 없나’ 느끼고 멀어져요.",
      why: "마음이 잘 열리지 않지만 한 번 열면 깊어요. 그 사이의 시차가 엇갈림을 만들어요.",
      fix: "마음이 움직이면 ‘조금만 시간 줘’라도 말하세요. 침묵 대신 한 문장이면 돼요.",
      toxic: "잘해 보이는데 ‘자기 세계’가 먼저인 사람. 알 듯 말 듯한 거리감에 빠져요."
    },
    9: {
      title: "배움과 보살핌을 받고 자란 자리",
      scene: "내가 너무 많이 주고 나서 상대가 고마워하지 않으면 ‘빚진 기분’을 느껴서 멀어져요.",
      why: "사랑을 엄마처럼 베풀고 싶어해서, 받는 사람이 부담을 느끼면 관계가 숨이 막혀요.",
      fix: "7:3으로 주세요. 베푼 뒤엔 고마움을 기다리지 말고 ‘내가 좋아서 한 거야’라고 말할 것.",
      toxic: "엄마처럼 다 해주는 척하다가 그 대가를 조종으로 받아내는 사람. 다정함 뒤의 ‘내 말 들어야지’를 보세요."
    }
  };

  /* ---------- 4. 일지(배우자 자리) 십성 10종 ---------- */
  var ILJI = {
    0: "배우자 자리에 나와 같은 기운 — 동등한 관계를 원하고, 내 구역을 침범당하면 닫혀요. 서로 비슷해서 편하지만, 둘 다 고집이 세면 그 자리가 곧 전쟁터가 돼요.",
    1: "배우자 자리에 경쟁 기운 — 관계에서 주도권을 두고 힘겨루기가 생기기 쉬워요. 이기려는 순간 사랑이 아니라 승부가 돼요.",
    2: "배우자 자리에 식신 — 편하게 먹이고 돌보는 사랑을 해요. 그 돌봄이 상대에겐 ‘엄마/아빠’처럼 느껴질 수 있으니 가끔은 기대는 쪽도 돼요.",
    3: "배우자 자리에 상관 — 말솜씨로 끌리지만 지적이 잦으면 상처가 돼요. 상대는 내 말에서 ‘애정’보다 ‘평가’를 먼저 들어요.",
    4: "배우자 자리에 편재 — 재미와 설렘을 좇고, 안정은 천천히 확인해요. 멀리서 빛나는 사람에게 끌려요.",
    5: "배우자 자리에 정재 — 현실적이고 약속을 지키는 사람에게 마음이 가요. 함께 통장을 맞춰볼 수 있는 사람이 이상형이에요.",
    6: "배우자 자리에 편관 — 강한 사람에게 끌리지만 제어당하면 답답해져요. 끌림과 압박 사이의 줄을 잘 봐야 해요.",
    7: "배우자 자리에 정관 — 예의 바르고 반듯한 관계를 원해요. 상대가 흐트러진 모습을 보이면 마음이 식어요.",
    8: "배우자 자리에 편인 — 마음의 거리를 두고 먼저 살피는 편이에요. 상대에겐 ‘차가운 사람’으로 비칠 수 있어요.",
    9: "배우자 자리에 정인 — 돌봄을 주고받는 관계를 원해요. 따뜻하지만 서로가 서로를 못 떼어내는 과잉이 되지 않게."
  };

  /* ---------- 5. 오행 과다·결핍 ---------- */
  var ELEM_EXCESS = {
    0: "목이 넘쳐요 — 시작은 빠른데 마무리가 늦어요. 벌여 놓은 일이 가지처럼 뻗기만 해요.",
    1: "불이 넘쳐요 — 감정이 먼저 달아올라요. 열정이 과열되면 상대는 타고 나는 먼저 탈진해요.",
    2: "흙이 넘쳐요 — 안정을 지키느라 변화를 미뤄요. ‘조금만 더 안전하게’가 인연의 타이밍을 놓쳐요.",
    3: "쇠가 넘쳐요 — 옳고 그름이 먼저 보여요. 원칙대로 잘라내는 결단이 가까운 사람에겐 차갑게 느껴져요.",
    4: "물이 넘쳐요 — 생각이 말보다 먼저 끝나요. 머릿속에서 백 번 정리하고 입을 안 떼다 기회를 흘려보내요."
  };
  var ELEM_MISSING = {
    0: "목이 0개예요 — 시작하는 힘과 판을 키우는 기운이 비어 있어요. 하고 싶은 마음이 생겨도 ‘다음에’로 미루는 게 일이 돼요.",
    1: "화가 0개예요 — 마음을 겉으로 드러내는 기운이 비어 있어요. 좋아도 표현이 늦어 상대가 헷갈려요.",
    2: "토가 0개예요 — 중심을 잡아 주는 기운이 비어 있어요. 매사 확인받고 싶어지고, 일이 흔들릴 때 붙잡을 곳이 없어요.",
    3: "금이 0개예요 — 끊어내야 할 때 끊는 기운이 비어 있어요. 매듭이 길어지고 미련이 남아요.",
    4: "수가 0개예요 — 감정을 식히고 생각을 가라앉힐 기운이 비어 있어요. 한 번 과열되면 쉽게 진정이 안 돼요."
  };
  var MISSING_RX = {
    0: "그리고 올해는 ‘생각만 하던 것 하나’를 2월 안에 시작하세요 — 없던 목 기운은 움직여야 채워져요.",
    1: "그리고 올해는 좋아하는 마음을 ‘말’과 ‘표정’으로 먼저 꺼내세요 — 없던 화 기운은 표현할 때 들어와요.",
    2: "그리고 올해는 계획에 ‘날짜’를 박으세요 — 없던 토 기운은 약속할 때 생겨요.",
    3: "그리고 올해는 미뤄 둔 정리를 한 번에 끝내세요 — 없던 금 기운은 끊어낼 때 들어와요.",
    4: "그리고 올해는 화가 날 때 하루치 ‘쉬는 시간’을 먼저 확보하세요 — 없던 수 기운은 쉴 때 채워져요."
  };
  var STRONG_RX = {
    0: "다 벌이지 말고 하나만 골라 끝까지 — 시작의 힘은 이미 넘쳐요.",
    1: "열정을 식히는 한 박자 — 화가 나면 하루만 묵혀서 말하세요.",
    2: "안전한 쪽만 고르지 말고, 딱 한 가지는 새로 시도하세요.",
    3: "옳고 그름을 재기 전에, 상대의 입장을 한 번 들어보세요.",
    4: "머릿속에서 백 번 정리하지 말고, 열 번쯤에서 입으로 꺼내세요."
  };

  /* ---------- 6. 2027 정미년 — 일간 10종 ---------- */
  var Y27 = {
    0: {
      love: "상관(표현)의 해예요. 좋아하는 마음을 숨기지 못하고 고백·표현이 잘 먹히는 해예요. 2027년은 천을귀인(未)이 드는 해라 소개·모임에서 좋은 사람을 만날 확률이 높아요. 다만 상관은 말이 앞서니, 설렐수록 말을 반 박자 줄이면 관계가 오래가요.",
      money: "상관생재 — 재능·콘텐츠·영업이 실제 수입으로 바뀌고, 정재가 함께 들어와 돈이 붙어요. 벌이는 만큼 씀씀이도 커지니 큰 지출은 하루 묵혀서 결정하세요.",
      noble: "천을귀인(丑·未) 중 未가 2027년에 들어와요 — 막힐 때 손을 내미는 귀인이 나타나는 해예요. 윗사람보다 동료·후배 중에서 귀인이 나와요.",
      careful: "상관의 해는 ‘옳은 말’도 상처가 될 수 있어요. 직장 상사·가족과의 언쟁, 계약서의 작은 문구를 조심하세요.",
      change: "2027년엔 상관(표현)과 정재(현실)가 함께 들어와요 — 그동안 ‘말이 먼저 나가서’ 엇갈렸던 자리가, 표현을 현실로 바꾸면 관계로 돌아와요. 고백도 계획도 말로만 하지 말고 한 번은 행동으로 보여주는 해예요.",
      rx: "올해는 숨기지 말고 표현하되, 말은 반 박자 늦추고 행동은 반 박자 빠르게."
    },
    1: {
      love: "식신이 들어오는 해예요. 화려한 만남보다 꾸준함과 편안함이 매력으로 바뀌어요. 오래 알고 지내던 사람이나 소개로 이어지는 인연에서 결혼 이야기가 나와요.",
      money: "식신생재 — 꾸준한 수입이 붙는 해예요. 편재가 함께 들어 부수입·투자 기회도 보이지만, 느긋함에 미루지 말고 기회가 보이면 그주 안에 움직이세요.",
      noble: "귀인은 가까이 있는 사람이에요. 내가 도와준 사람이 결국 나를 도와주는 해라, 동료의 소소한 부탁 하나가 인연이 돼요.",
      careful: "편재의 흥분 — 충동구매와 과한 약속금을 조심하세요. 연인·가족 관련 지출은 함께 결정하세요.",
      change: "2027년엔 식신(꾸준함)과 편재(기회)가 함께 들어와요 — 맞춰주기만 하던 자리가, 내가 좋아하는 걸 오래 해서 돈과 사랑을 같이 데려오는 해로 바뀌어요.",
      rx: "올해는 겸손 대신 꾸준함을 무기로 — 좋아하는 걸 그만두지 말고, 기회가 오면 그주 안에 움직이세요."
    },
    2: {
      love: "겁재·상관이 함께 들어오는 해예요. 경쟁과 표현이 넘쳐서 연애 이벤트가 많아져요. 상대를 뺏길 것 같은 불안에 서두르기보다, 내 속도로 다가가는 게 오히려 먹혀요.",
      money: "겁재가 들어와 지출·동업·경쟁 이슈가 생겨요. 상관생재로 벌이는 크지만 새는 돈도 크니 통장을 나눠두세요.",
      noble: "귀인은 ‘경쟁자’예요. 라이벌이라고 봤던 사람이 기회를 물고 오는 해라, 정보가 모이는 모임에 나가면 도움이 돼요.",
      careful: "겁재의 해 — 보증·동업·공동명의는 반드시 문서로 남기세요. 화가 올라올 땐 하루 묵혀서 말하세요.",
      change: "2027년엔 겁재(경쟁)와 상관(표현)이 함께 들어와요 — 태양처럼 다 드러내던 자리에 ‘누구랑 겨루는지’가 중요해지는 해예요. 나를 뺏으려는 사람이 아니라, 나를 키워 주는 라이벌을 골라요.",
      rx: "올해는 빛을 줄이고 꿀을 발라 말할 것 — 화는 하루 묵혀서, 돈은 통장 나눠서."
    },
    3: {
      love: "비견이 들어와 ‘나’를 다시 세우는 해예요. 친구 같은 연애가 편해지고, 나를 있는 그대로 봐주는 사람에게 마음이 가요. 식신도 함께라 관계가 부드러워요.",
      money: "식신생재 — 꾸준하고 안정적인 한 해예요. 비견이 있어 동업·공유 지출은 조심해야 해요.",
      noble: "귀인은 나와 비슷한 사람이에요. 동기·친구·동료 중에 내 편이 생기고, 함께 시작한 일이 잘 풀려요.",
      careful: "비견의 고집 — ‘내가 맞다’는 확신이 세질 때 한 번만 더 들어보세요.",
      change: "2027년엔 비견(나)과 식신(재능)이 함께 들어와요 — 한 사람에게 불을 다 쏟던 자리가, 나를 먼저 밝히고 그 빛으로 사람을 끌어당기는 자리로 바뀌어요.",
      rx: "올해는 촛불을 나를 위한 자리에 두세요 — 자존심이 아니라 자존감으로, 고집은 한 번만 접고."
    },
    4: {
      love: "정인이 들어오는 해예요 — 소개·결혼 이야기가 공식적으로 오가요. 2027년은 천을귀인이 드는 해라 주변의 소개가 진짜 인연으로 이어질 확률이 높아요.",
      money: "정인은 문서·자격·계약의 해예요 — 자격증·이직·계약이 유리해요. 겁재가 함께라 동업·투자 권유에는 신중하세요.",
      noble: "천을귀인이 드는 해 — 어려울 때 윗사람과 조직이 도와줘요. 문서·시험·계약에서 특히 힘이 붙어요.",
      careful: "겁재의 해 — 지인 권유 투자·보증·동업은 거절해도 기분 상할 일 없어요.",
      change: "2027년엔 정인(보호·문서)과 겁재(경쟁)가 함께 들어와요 — 산처럼 말 없이 버티던 자리가, 공식적으로 인정받고 이름을 얻는 자리로 바뀌어요. 다만 ‘같이 하자’는 말에는 한 번 더 확인하세요.",
      rx: "올해는 말로 표현하고 문서로 남기세요 — 좋은 건 공식적으로, 같이 하자는 말은 신중하게."
    },
    5: {
      love: "편인이 들어오는 해예요. 생각이 많아지고 마음의 문이 닫혀 보일 수 있어요. 다만 비견이 함께라 나와 결이 비슷한 사람과 천천히 가까워지는 해예요.",
      money: "비견의 해 — 수입은 꾸준하지만 동업·공유 지출을 조심하세요. 편인은 공부·자격·부업이 돈이 되는 해예요.",
      noble: "귀인은 배움의 자리예요. 강의·스터디·자격 과정에서 만난 사람이 도와줘요.",
      careful: "편인의 해 — 생각이 꼬리를 물 때는 결정을 미루세요. 늦은 밤 과식과 수면 부족을 조심하세요.",
      change: "2027년엔 편인(생각·배움)과 비견(나)이 함께 들어와요 — 챙겨주면서 기준을 심던 자리가, 내가 배운 걸 나누고 ‘나’를 세우는 해로 바뀌어요. 생각만 하지 말고 한 가지는 말로 꺼내요.",
      rx: "올해는 생각을 말로, 배움을 돈으로 바꾸는 해 — 밤새 고민 말고 하나만 골라 시작하세요."
    },
    6: {
      love: "정관이 들어오는 해예요 — 경금에게 정관은 안정·결혼의 신호예요. 2027년은 천을귀인이 드는 해라 결혼·약속·공식 자리가 특히 잘 풀려요.",
      money: "정관·정인의 해 — 승진·이직·계약 같은 공식적인 기회가 와요. 정인이 함께라 문서와 자격이 무기예요.",
      noble: "천을귀인이 드는 해 — 나를 끌어올려 주는 윗사람이 나타나요.",
      careful: "정관의 부담 — 책임을 다 지려다 지치지 않게, 나눌 수 있는 일은 나누세요.",
      change: "2027년엔 정관(약속·공식)과 정인(보호·문서)이 함께 들어와요 — 칼처럼 잘라내던 자리가, ‘이름 붙은 관계’와 ‘인정받는 자리’로 바뀌어요. 사람도 일도 애매한 건 정리되고 진짜만 남는 해예요.",
      rx: "올해는 자르기 전에 이름부터 붙이세요 — 애매한 건 정리하고, 진짜는 공식으로."
    },
    7: {
      love: "편관이 들어오는 해예요 — 강하게 끌리는 인연이 생기지만, 상대의 조임과 기준이 부담이 될 수 있어요. 편인도 함께라 혼자 욱하고 쓰지 않게 균형을 지키세요.",
      money: "편관의 해 — 변동과 압박이 있지만 실력이 증명되는 해예요. 이직·이동은 준비가 끝난 뒤에 움직이세요.",
      noble: "귀인은 스승 같은 사람이에요. 직장 상사·멘토의 한마디가 돈이 돼요.",
      careful: "편관·편인 조합 — 생각이 커지면 잠이 얕아져요. 감정은 하루 묵혀서 말하세요.",
      change: "2027년엔 편관(압박·끌림)과 편인(생각)이 함께 들어와요 — 상대를 고치려 들던 자리가, ‘나를 단련하고 나를 지키는’ 자리로 바뀌어요. 기준은 사람이 아니라 나에게 두세요.",
      rx: "올해는 세공하듯 다듬되, 상대의 단점 세 개 중 하나만 말하세요."
    },
    8: {
      love: "정재·정관이 함께 드는 해예요 — 임수에게 안정적인 인연·결혼운이 가장 좋은 해예요. 진지한 만남, 상견례·약속 이야기가 나올 수 있어요.",
      money: "정재의 해 — 꾸준히 쌓이는 재물운이에요. 정관도 함께라 직장·승진운이 안정적이에요.",
      noble: "귀인은 조직과 윗사람이에요. 회사·공적인 자리에서 도와주는 사람이 나타나요.",
      careful: "정관의 무게 — 책임을 혼자 지려 하지 말고, 결혼·계약 조건은 문서로 확인하세요.",
      change: "2027년엔 정재(현실·사랑)와 정관(약속·공식)이 함께 들어와요 — 흐르듯 넘기던 자리가, ‘제방’이 생겨 관계와 돈이 단단해지는 해예요. 애매하게 두지 말고 이름을 붙이세요.",
      rx: "올해는 흐르지 말고 붙잡으세요 — 관계도 돈도 이름과 문서로."
    },
    9: {
      love: "편재·편관이 드는 해예요 — 이동·변화 속에서 뜻밖의 인연을 만나는 해예요. 감정 기복을 조절하면 변동이 좋은 방향으로 흘러요.",
      money: "편재의 해 — 돈의 흐름이 커지고 기회가 여럿 보여요. 편관도 함께라 선택이 급해지지 않게 비교한 뒤 움직이세요.",
      noble: "귀인은 먼 곳에서 와요. 다른 지역·다른 업계 사람이 귀인이 돼요.",
      careful: "편관의 변동 — 이사·이직·계약 변동이 생기면 서두르지 말고 조건을 세 번 확인하세요.",
      change: "2027년엔 편재(기회·이동)와 편관(변화·책임)이 함께 들어와요 — 안개 속에서 혼자 결론 내리던 자리가, 뜻밖의 인연과 기회가 실제로 흘러 들어오는 해로 바뀌어요.",
      rx: "올해는 안개 속에서 결론 내리지 말고 — 기회가 보이면 세 번 확인하고 한 번 움직이세요."
    }
  };

  /* ---------- 7. 월별 문장 조각 ---------- */
  var MON_STEM = {
    0: "천간도 비견 — 내 결정이 빨라지는 달이에요.",
    1: "천간이 겁재 — 지출과 경쟁이 함께 붙어요.",
    2: "천간이 식신 — 표현과 재능이 부드럽게 나와요.",
    3: "천간이 상관 — 말이 앞서니 한 박자 참는 게 약이에요.",
    4: "천간이 편재 — 기회가 여러 갈래로 보여요.",
    5: "천간이 정재 — 돈과 약속이 구체적으로 보여요.",
    6: "천간이 편관 — 책임과 압박이 들어와요.",
    7: "천간이 정관 — 공식적인 자리와 평가가 붙어요.",
    8: "천간이 편인 — 생각이 꼬리를 물어요.",
    9: "천간이 정인 — 배움·문서·보호가 들어와요."
  };
  var MON_BRANCH = {
    0: "지지가 비견이라 내 주장이 세지는 달이에요.",
    1: "지지가 겁재라 남과 견주는 마음이 올라와요.",
    2: "지지가 식신이라 먹이고 챙기고 싶은 마음이 커져요.",
    3: "지지가 상관이라 말이 살아나고 지적도 같이 살아나요.",
    4: "지지가 편재라 새 사람·새 모임 쪽으로 시선이 가요.",
    5: "지지가 정재라 약속·계획이 현실적으로 굴러가요.",
    6: "지지가 편관이라 강한 끌림과 압박이 같이 와요.",
    7: "지지가 정관이라 관계에 이름을 붙일 일이 생겨요.",
    8: "지지가 편인이라 혼자 생각이 깊어져요.",
    9: "지지가 정인이라 나를 지지하고 돌보는 기운이 들어와요."
  };
  var REL_TEXT = {
    yuk: "이 달의 지지는 당신 일지({b})와 육합 — 배우자 자리가 직접 열려요. 관계가 한 단계 깊어지거나 이름을 붙이는 이야기가 나올 수 있어요.",
    chung: "그런데 이 달의 지지가 당신 일지({b})와 충이에요 — 배우자 자리가 흔들려서 애매한 관계는 정리되고 급한 약속은 깨지기 쉬워요.",
    hyeong: "일지({b})와 형이 걸려요 — 사소한 거미줄 같은 마찰이 쌓이기 쉬운 달이에요.",
    pa: "일지({b})와 파가 걸려요 — 연락·약속이 어긋나기 쉬우니 한 번 더 확인하세요.",
    hae: "일지({b})와 해가 걸려요 — ‘왜 저렇게 말했지’ 하는 서운함이 끼어들기 쉬워요.",
    sam: "일지({b})와 반합이 이뤄져요 — 같은 방향을 보는 사람과 가까워지기 좋은 달이에요.",
    same: "일지와 같은 글자가 들어와요 — 내 자아가 세지는 만큼 상대도 나만큼 배려해야 해요."
  };
  var REL_LABEL = { yuk: "육합", chung: "충", hyeong: "형", pa: "파", hae: "해", sam: "반합", same: "복음", none: "무관계" };
  var TOP_ACT = {
    0: "먼저 연락하기보다 내가 나올 수 있는 자리에 나가세요 — 동료·동기가 다리를 놓아요.",
    1: "경쟁·비교 자리에선 한 발 물러나고, ‘같이 가자’는 사람에게 시간을 주세요.",
    2: "표현이 무기예요 — 말 한 번, 메시지 한 번 더. 단 지적은 빼고요.",
    3: "말이 무기인 달이니 칭찬을 한 숟갈 더하고, 지적은 반으로 줄이세요.",
    4: "만남이 생기면 한 주에 한 번은 ‘너만 보는 시간’을 박아두세요. 바쁜 척이 가장 큰 적이에요.",
    5: "약속·계획·소개 얘기가 오가는 달 — 첫 약속은 가볍게, 두 번째에 진지하게.",
    6: "끌림이 강한 달 — ‘이 사람은 나를 편하게 하는가’를 기준으로 한 번 걸러보세요.",
    7: "공식적인 자리(소개·모임·약속)에서 이름을 붙이세요. 애매하게 두면 부담으로 돌아와요.",
    8: "배움·자격·업무 자리에서 만남이 시작돼요. 오래 볼 사람일수록 서둘러 말하지 마세요.",
    9: "돌봄·지지가 오가는 달 — 나를 편하게 해주는 사람에게 먼저 고마움을 표현하세요."
  };
  var FIX = {
    chung: "그 달엔 큰 결정·고백·계약을 피하고, 다툴 것 같으면 ‘한 달 뒤에 다시 얘기하자’를 꺼내요.",
    hyeong: "카톡 온 것도 하루 묵혀 답장하고, 감정이 식은 뒤에 말하세요.",
    pa: "약속 시간·장소·조건을 두 번 확인하고, 연락 두절엔 추궁 대신 한 번의 안부만.",
    hae: "서운함이 올라오면 추측하지 말고 ‘나 이렇게 들었어’라고 사실만 확인하세요.",
    sanggwan: "‘옳은 말’을 하고 싶어질 때 입을 닫고, 다정한 말 한 스푼을 먼저.",
    bigyeop: "보증·동업·공동명의는 금지, 지출은 통장을 나눠서.",
    bigyeon: "‘내가 맞다’는 확신이 세질 때 한 번만 더 들어보세요.",
    pyeonin: "밤에는 결정하지 말고, 잠들기 전 생각을 노트에 내려놓으세요.",
    pyeongwan: "조임·통제가 느껴지면 자리를 피하고, 조건은 세 번 확인하세요.",
    jeonggwan: "책임을 다 떠안지 말고, 나눌 수 있는 일은 나누세요.",
    pyeonjae: "충동구매·과한 약속금 금지 — 큰 지출은 하루 묵혀서 결정.",
    jeongjae: "돈 이야기는 문서로 남기고, 대신 받은 호의는 빨리 갚으세요."
  };

  /* ---------- 8. 1,000원 연애·결혼 리포트 조각 ---------- */
  var ELEM_PARTNER = {
    0: "곧은 인상, 키가 크거나 어깨가 열린 사람. 말보다 행동으로 앞서가고 ‘같이 성장하자’는 사람이에요.",
    1: "표정이 밝고 감정 표현이 확실한 사람. 분위기를 띄우고, 좋아하면 숨기지 않아요.",
    2: "묵직하고 믿음직한 사람. 말보다 약속으로 보여주고, 오래 곁을 지켜줘요.",
    3: "단정하고 결단이 빠른 사람. 옳고 그름이 분명하고, 한 번 정하면 잘 안 흔들려요.",
    4: "생각이 깊고 유연한 사람. 말은 잔잔한데, 알면 알수록 오래 가는 사람이에요."
  };
  var PARTNER_YEAR_TONE = {
    4: "설레게 하고 새로운 걸 자꾸 보여주는",
    5: "약속을 지키고 현실을 함께 그리는",
    6: "강하게 끌어당기고 기준이 뚜렷한",
    7: "예의 바르고 관계를 공식으로 만들어 주는"
  };
  var ROUTES = {
    work: { t: "직장·업무", d: "회사 동료, 협업·거래처, 출장·교육 자리. 퇴근 후 술자리보다 ‘일을 같이 하는 사람’에게서 시작돼요." },
    intro: { t: "소개·지인", d: "친구·가족·선배의 소개, 결혼식·모임의 옆자리. 2027 미토(土)가 중재·연결의 기운이라 ‘누가 데려온 사람’에게 인연이 붙어요." },
    meetup: { t: "모임·취미", d: "운동·스터디·클래스·파티 — 같은 관심사로 반복해서 보는 사이에서 마음이 움직여요." },
    online: { t: "온라인·앱", d: "SNS·데이팅 앱·커뮤니티, 여행지에서의 우연한 만남. 다만 편재가 강하면 ‘여럿 중 하나’가 되기 쉬워 2주 안에 직접 만남으로 옮기세요." }
  };
  var ELEM_ROUTE_WHY = {
    0: "목(木)은 사람과 사람을 잇는 기운 — 모임·스터디·취미 자리",
    1: "화(火)는 사람을 모으고 띄우는 기운 — 모임·파티·SNS",
    2: "토(土)는 중재와 연결의 기운 — 소개·지인",
    3: "금(金)은 일과 규칙의 기운 — 직장·업무",
    4: "수(水)는 흐름과 이동의 기운 — 온라인·여행·새로운 곳"
  };
  var RECONCILE = {
    0: "화해는 ‘새로 시작하는 말’로 — 지난 일을 캐지 말고 ‘앞으로 이렇게 하자’는 제안 한 줄로 문을 여세요.",
    1: "화해는 말보다 표정과 몸 — 직접 만나서 눈 보고 짧게 사과하고, 같이 밥을 먹거나 손을 잡으세요.",
    2: "화해는 시간과 행동 — 거창한 말보다 ‘오늘 뭐 먹었어?’ 같은 일상 체크를 다시 시작하세요.",
    3: "화해는 정직한 말 — ‘내가 뭐 잘못했는지 말해줘, 고칠게’처럼 정면으로 물으세요.",
    4: "화해는 며칠의 시간 — 감정이 가라앉은 뒤 조용히 긴 메시지 한 통, 결론 없이 ‘미안했어’로 시작하세요."
  };

  /* ---------- 9. 1,000원 2인 궁합 리포트 조각 ---------- */
  var TG_FOR_OTHER = {
    0: "친구 같은 동지 — 편하고 통하지만, 둘 다 고집이 세면 주도권 싸움이 돼요.",
    1: "자극과 경쟁 — 함께 있으면 나도 모르게 긴장하고, 돈·자존심이 얽히기 쉬워요.",
    2: "돌보고 싶은 사람 — 당신이 먼저 챙겨주고 싶어지는 관계예요.",
    3: "말이 통하는 사람 — 다만 지적이 잦으면 상처가 돼요.",
    4: "설레게 하는 존재 — 재미가 크지만 ‘내가 여럿 중 하나인가’를 한 번은 확인하세요.",
    5: "결혼을 꿈꾸게 하는 사람 — 현실적으로 오래 가는 관계를 만들고 싶어져요.",
    6: "나를 조이는 강한 사람 — 끌리지만 그 힘이 통제가 되면 숨이 막혀요.",
    7: "공식적으로 갖고 싶은 사람 — 이름 붙이는 관계를 원하게 돼요.",
    8: "알고 보면 스승 같은 사람 — 거리가 있다가 한 번 열면 깊어져요.",
    9: "엄마처럼 안아 주는 사람 — 편하지만, 다 받기만 하면 관계가 기울어요."
  };
  var STEM_REL_TXT = {
    hap: "두 사람의 일간 {sa}·{sb}{j2} 천간합 — 처음 만났을 때 끌림이 유난히 셌을 거예요. 서로가 서로에게 ‘자석’ 같은 사람이에요.",
    chung: "두 사람의 일간 {sa}·{sb}{j2} 천간충 — 끌리는데 사소한 걸로 자주 부딪혀요. 화해가 빠른 게 오히려 장점이에요.",
    same: "두 사람의 일간이 {sa}로 같아요 — 거울 보는 것처럼 서로를 잘 알아요. 대신 같은 곳에서 같이 약해지기 쉬워요.",
    none: "일간 사이엔 특별한 합도 충도 없어요 — 끌림이 ‘운명적’이기보다 함께 쌓아 온 시간에서 커지는 관계예요."
  };
  var BRANCH_REL_TXT = {
    yuk: "일지 {ba}·{bb}{j} 육합 — 배우자 자리끼리 직접 맞물려요. 함께 있을 때 편하고, 오래 갈 가능성을 보여주는 가장 좋은 합이에요.",
    sam: "일지 {ba}·{bb}{j} 반합 — 같은 방향을 보고 가는 사이예요. 취미·목표가 같을수록 더 끈끈해져요.",
    same: "일지가 {ba}로 같아요 — 서로의 습관·버릇을 너무 잘 알아요. 편한 만큼 설레는 걸 하나 유지하세요.",
    none: "일지 사이엔 특별한 합·충이 없어요 — 무난하지만, 애정 표현을 안 하면 ‘룸메이트’처럼 흐를 수 있어요.",
    hae: "일지 {ba}·{bb}{j} 해(害) — 가까운 사이일수록 서운함이 끼어요. 추측 대신 확인이 약이에요.",
    pa: "일지 {ba}·{bb}{j} 파(破) — 약속·연락이 어긋나기 쉬워요. 한 번 더 확인하는 습관이 필요해요.",
    hyeong: "일지 {ba}·{bb}{j} 형(刑) — 서로를 너무 잘 알아서 아픈 곳을 정확히 찌를 수 있어요. 말을 한 박자 늦추세요.",
    chung: "일지 {ba}·{bb}{j} 충 — 배우자 자리가 정면으로 부딪혀요. 끌림만큼 부딪힘도 세서, ‘다름’을 틀림으로 여기지 않는 게 관건이에요."
  };
  var HIDDEN_TXT = {
    chung: "일·가족·돈 얘기로 다투면 감정이 크게 번져요 — 그 주제로 싸우기 시작하면 5분 멈추기.",
    hyeong: "서로의 일을 ‘아는 척’ 조언하다 상처를 주기 쉬워요 — 조언 전에 ‘원해?’를 먼저 묻기.",
    pa: "약속 시간·역할 분담이 어긋나기 쉬워요 — 말보다 일정표·기록으로 남기기.",
    hae: "서운함이 말로 안 나오고 행동으로 새어 나와요 — 한 번 더 확인하고 물어보기."
  };
  var TRIGGER = {
    0: "결정을 대신 정하려 들 때 문을 닫아요",
    1: "서운함을 참다가 한 번에 터뜨려요",
    2: "기분이 얼굴에 그대로 써요",
    3: "확신이 없으면 혼자 불안해해요",
    4: "말로 표현을 아끼면 무심으로 읽혀요",
    5: "챙겨준 뒤에 은근히 기준을 심어요",
    6: "안 맞으면 차갑게 잘라내요",
    7: "상대를 계속 고치려 들어요",
    8: "괜찮다며 속에 담아두다 멀어져요",
    9: "말없이 마음이 닫히면 끝까지 조용해요"
  };
  var CARE = {
    0: "결정을 대신 정하지 말고 ‘어떻게 생각해?’로 물어보면 마음이 열려요.",
    1: "서운한 걸 참지 않게 먼저 ‘요즘 서운한 거 있어?’를 물어보면 풀려요.",
    2: "기분이 얼굴에 써도 화가 식을 때까지 10분만 기다려 주면 금방 돌아와요.",
    3: "불안해 보일 때는 말보다 ‘안아주는 것’ 한 번이 열쇠예요.",
    4: "말이 없어도 무심한 게 아니라는 걸 — ‘좋아’를 대신 말해 주면 돼요.",
    5: "‘도와주고 싶어’보다 ‘필요해?’를 먼저 묻는 사람에게 마음을 열어요.",
    6: "결론을 내리기 전에 하루만 재고 물어보면 칼이 부드러워져요.",
    7: "단점을 고치려 들기보다 장점 하나를 콕 집어 칭찬해 주면 녹아요.",
    8: "‘괜찮아’가 괜찮은 게 아닐 때도 있어요 — 조용히 옆에 있어 주는 게 최고예요.",
    9: "말이 없어질 때는 추측하지 말고 ‘나 지금 서운해’라고 먼저 말하게 해 주세요."
  };

  var SAMPLE_PROFILE_A = { calendar: "solar", y: 1994, m: 8, d: 21, hour: "", gender: "f" };
  var SAMPLE_PROFILE_B = { calendar: "solar", y: 1992, m: 6, d: 27, hour: "", gender: "m" };

  /* ============================================================
     계산 도우미 · 사실(facts) · 월별 캘린더
     ============================================================ */
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function mod(a, n) { return ((a % n) + n) % n; }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function inArr(arr, v) { return arr.indexOf(v) !== -1; }
  /* 받침 유무로 조사 고르기: 마지막 글자에 받침이 있으면 true */
  function hasJong(s) {
    var t = String(s); if (!t) return false;
    var c = t.charCodeAt(t.length - 1);
    if (c < 0xAC00 || c > 0xD7A3) return false;
    return ((c - 0xAC00) % 28) !== 0;
  }

  /* 십성 인덱스: 0 비견 1 겁재 2 식신 3 상관 4 편재 5 정재 6 편관 7 정관 8 편인 9 정인 */
  function tgIdx(dayStem, otherStem) {
    var de = STEM_ELEM[dayStem], oe = STEM_ELEM[otherStem];
    var same = (dayStem % 2) === (otherStem % 2);
    if (de === oe) return same ? 0 : 1;
    if ((de + 1) % 5 === oe) return same ? 2 : 3;
    if ((de + 2) % 5 === oe) return same ? 4 : 5;
    if ((oe + 2) % 5 === de) return same ? 6 : 7;
    if ((oe + 1) % 5 === de) return same ? 8 : 9;
    return 0;
  }
  function isPartnerTG(gender, tg) {
    return gender === "f" ? (tg === 6 || tg === 7) : (tg === 4 || tg === 5);
  }
  function dohwaOf(b) {
    if (inArr(SAMHAP[0], b)) return 9; // 신자진 → 유
    if (inArr(SAMHAP[1], b)) return 3; // 해묘미 → 묘
    if (inArr(SAMHAP[2], b)) return 6; // 인오술 → 오
    return 0;                          // 사유축 → 자
  }
  function isHyeong(a, b) {
    if (a === b) return false;
    for (var i = 0; i < HYEONG_GROUPS.length; i++) {
      if (inArr(HYEONG_GROUPS[i], a) && inArr(HYEONG_GROUPS[i], b)) return true;
    }
    return false;
  }
  function isSamhap(a, b) {
    if (a === b) return false;
    for (var i = 0; i < SAMHAP.length; i++) {
      if (inArr(SAMHAP[i], a) && inArr(SAMHAP[i], b)) return true;
    }
    return false;
  }
  function branchRel(a, b) {
    if (a === b) return { kind: "same", label: REL_LABEL.same };
    if (CHUNG[a] === b) return { kind: "chung", label: REL_LABEL.chung };
    if (YUKHAP[a] === b) return { kind: "yuk", label: REL_LABEL.yuk };
    if (isHyeong(a, b)) return { kind: "hyeong", label: REL_LABEL.hyeong };
    if (PA[a] === b) return { kind: "pa", label: REL_LABEL.pa };
    if (HAE[a] === b) return { kind: "hae", label: REL_LABEL.hae };
    if (isSamhap(a, b)) return { kind: "sam", label: REL_LABEL.sam };
    return { kind: "none", label: REL_LABEL.none };
  }
  function stemRel(a, b) {
    if (CHEONGAN_HAP[a] === b) return "hap";
    if (CHEONGAN_CHUNG[a] === b) return "chung";
    if (a === b) return "same";
    return "none";
  }
  function elemRelCode(ea, eb) { // a → b 관점
    if (ea === eb) return "same";
    if ((ea + 1) % 5 === eb) return "a_to_b";
    if ((eb + 1) % 5 === ea) return "b_to_a";
    if ((ea + 2) % 5 === eb) return "a_ke_b";
    return "b_ke_a";
  }
  function fmtInputLabel(inp) {
    return inp.y + "." + pad2(inp.m) + "." + pad2(inp.d) + " " + (inp.gender === "m" ? "남성" : "여성");
  }
  function fmtSolar(f) {
    return f.solar.y + "." + pad2(f.solar.m) + "." + pad2(f.solar.d);
  }

  /* calc() 결과(res) → 리포트용 사실 묶음 */
  function buildFacts(res) {
    var an = res.an, P = res.pillars;
    var f = {
      gender: res.gender,
      solar: res.solar, lunar: res.lunar,
      dayStem: an.dayStem, dayBranch: an.dayBranch,
      yearStem: P.year.stem, yearBranch: P.year.branch,
      monthStem: P.month.stem, monthBranch: an.monthBranch,
      hourStem: P.hour ? P.hour.stem : null, hourBranch: P.hour ? P.hour.branch : null,
      dayGZ: P.day.gz, dayGZH: P.day.gzHanja,
      yearGZ: P.year.gz, monthGZ: P.month.gz, hourGZ: P.hour ? P.hour.gz : null,
      dayMasterElem: an.dayMasterElem,
      counts: an.counts, pct: an.pct, total: an.total,
      strongest: an.strongest, missing: an.missing.slice(),
      monthTG: an.monthTG, dayTG: an.dayTG, hourTG: an.hourTG,
      y27StemTG: an.yearTG_stem, y27BranchTG: an.yearTG_branch,
      cheonul2027: an.cheonul2027, cheonulBranches: an.cheonulBranches.slice(),
      hasHour: an.hasHour
    };
    f.yStemTG = tgIdx(f.dayStem, f.yearStem);
    f.mStemTG = tgIdx(f.dayStem, f.monthStem);
    f.yBranchTG = tgIdx(f.dayStem, BRANCH_MAIN_STEM[f.yearBranch]);
    f.hStemTG = f.hourStem !== null ? tgIdx(f.dayStem, f.hourStem) : null;
    f.hBranchTG = f.hourBranch !== null ? tgIdx(f.dayStem, BRANCH_MAIN_STEM[f.hourBranch]) : null;
    f.y27Rel = branchRel(f.dayBranch, 7);       // 2027 미(未) vs 일지
    f.dohwa = dohwaOf(f.dayBranch);
    f.partnerElem = f.gender === "f" ? (f.dayMasterElem + 3) % 5 : (f.dayMasterElem + 2) % 5;
    f.dm = DAY[f.dayStem];
    f.mtg = MTG[f.monthTG];
    return f;
  }

  /* 2027년 1~12월 캘린더 — 점수·플래그·TOP/조심 달 계산 */
  function buildMonths(f) {
    var list = [], i;
    for (i = 0; i < 12; i++) {
      var M = MONTHS[i];
      var stemTG = tgIdx(f.dayStem, M.stem);
      var branchTG = tgIdx(f.dayStem, BRANCH_MAIN_STEM[M.branch]);
      var rel = branchRel(f.dayBranch, M.branch);
      var yrel = branchRel(7, M.branch); // 세운 未 vs 월지
      var cheonul = inArr(f.cheonulBranches, M.branch);
      var dohwa = (f.dohwa === M.branch) || (dohwaOf(f.yearBranch) === M.branch);
      var element = BRANCH_ELEM[M.branch];
      var pb = isPartnerTG(f.gender, branchTG);
      var ps = isPartnerTG(f.gender, stemTG);
      var score = 0;
      if (pb) score += ((branchTG === 5 || branchTG === 7) ? 3 : 2.2);
      if (ps) score += ((stemTG === 5 || stemTG === 7) ? 1 : 0.6);
      if (cheonul) score += 2;
      if (dohwa) score += 1.4;
      if (rel.kind === "yuk") score += 3;
      else if (rel.kind === "sam") score += 1;
      else if (rel.kind === "chung") score -= 3.5;
      else if (rel.kind === "hyeong") score -= 2.2;
      else if (rel.kind === "pa") score -= 1.4;
      else if (rel.kind === "hae") score -= 1.4;
      else if (rel.kind === "same") score -= 0.4;
      if (inArr(f.missing, element)) score += 1;
      if (element === f.strongest) score -= 0.8;
      if (branchTG === 0 || branchTG === 1) score -= 1.5;
      if (stemTG === 3) score -= 0.8;
      if (yrel.kind === "yuk") score += 0.8;
      if (yrel.kind === "chung") score -= 0.5;

      var mscore = 0;
      if (branchTG === 4 || branchTG === 5) mscore += 3;
      if (stemTG === 4 || stemTG === 5) mscore += 1.5;
      if (stemTG === 2 || stemTG === 3) mscore += 1;
      if (branchTG === 1) mscore -= 1;
      if (rel.kind === "chung") mscore -= 1.5;
      if (rel.kind === "hyeong") mscore -= 1;
      if (inArr(f.missing, element)) mscore += 0.5;

      var cscore = 0;
      if (branchTG === 6 || branchTG === 7) cscore += 3;
      if (stemTG === 6 || stemTG === 7) cscore += 1.5;
      if (stemTG === 8 || stemTG === 9) cscore += 1.5;
      if (branchTG === 8 || branchTG === 9) cscore += 1;
      if (rel.kind === "chung") cscore -= 1;

      list.push({
        i: i, m: M.m, name: M.name, gzK: STEMS[M.stem] + BRANCHES[M.branch], range: M.range,
        stem: M.stem, branch: M.branch, stemTG: stemTG, branchTG: branchTG,
        rel: rel, yrel: yrel, cheonul: cheonul, dohwa: dohwa, element: element,
        isPartnerBranch: pb, isPartnerStem: ps,
        score: score, mscore: mscore, cscore: cscore
      });
    }

    /* 인연 달 TOP 2 — 무료 화면(app.js build2027)과 '똑같은' 두 달을 씁니다.
       app.js는 MONTHS_2027(인묘진사오미신유술해자축) 순서에서 월지 본기 십성이
       관성(여)/재성(남)인 달을 고르고 그중 첫 번째를 "가장 강한 달"로 말합니다. */
    var want = f.gender === "f" ? [6, 7] : [4, 5];
    var appOrder = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1];
    var teaser = [];
    for (var k = 0; k < appOrder.length; k++) {
      var mo = list[appOrder[k] - 1];
      if (inArr(want, mo.branchTG)) teaser.push(appOrder[k]);
    }
    var top = teaser.slice(0, 2);
    if (top.length < 2) {
      var sorted = list.slice().sort(function (a, b) { return b.score - a.score || a.i - b.i; });
      for (var j = 0; j < sorted.length && top.length < 2; j++) {
        if (!inArr(top, sorted[j].m)) top.push(sorted[j].m);
      }
    }
    var worst = list.filter(function (x) { return !inArr(top, x.m); })
      .sort(function (a, b) { return a.score - b.score || a.i - b.i; });
    var warn = [worst[0].m, worst[1].m];
    var byMoney = list.slice().sort(function (a, b) { return b.mscore - a.mscore || a.i - b.i; });
    var byCareer = list.slice().sort(function (a, b) { return b.cscore - a.cscore || a.i - b.i; });
    var cheonulMonths = list.filter(function (x) { return x.cheonul; });
    var dohwaMonths = list.filter(function (x) { return x.dohwa; });
    var changeMonths = list.filter(function (x) { return x.rel.kind === "chung" || x.rel.kind === "hyeong"; });
    list.forEach(function (x) {
      x.isTop = inArr(top, x.m); x.topRank = top.indexOf(x.m) + 1;
      x.isWarn = inArr(warn, x.m);
      x.isRoot = !x.isTop && !x.isWarn;
    });
    var t1 = list[top[0] - 1], t2 = list[top[1] - 1];
    var teaserText = t1.name + "(" + t1.range + ")" + (t2 ? " · " + t2.name + "(" + t2.range + ")" : "");
    return {
      list: list, top: top, warn: warn, teaserText: teaserText,
      moneyTop: byMoney[0], moneyWarn: byMoney[byMoney.length - 1], careerTop: byCareer[0],
      cheonulMonths: cheonulMonths, dohwaMonths: dohwaMonths, changeMonths: changeMonths
    };
  }

  function monthTagOf(f, x) {
    if (x.isTop) return { cls: "top", label: x.topRank === 1 ? "인연 기운 강한 달" : "인연 기운 강한 달" };
    if (x.isWarn) return { cls: "warn", label: "⚠️ 조심할 달" };
    if (x.rel.kind === "yuk") return { cls: "good", label: "💍 배우자궁 합" };
    if (x.rel.kind === "chung") return { cls: "warn", label: "⚡ 변동" };
    if (x.cheonul) return { cls: "good", label: "🍀 귀인" };
    if (x.dohwa) return { cls: "good", label: "✨ 도화" };
    if (x.rel.kind === "hyeong") return { cls: "warn", label: "😤 마찰 주의" };
    if (x.rel.kind === "sam") return { cls: "good", label: "🤝 반합" };
    if (x.rel.kind === "pa" || x.rel.kind === "hae") return { cls: "warn", label: "😮‍💨 서운함" };
    if (x.rel.kind === "same") return { cls: "calm", label: "🔁 나에게 집중" };
    if (x.branchTG === 0 || x.branchTG === 1) return { cls: "calm", label: "🔥 내가 세지는 달" };
    if (x.branchTG === 2 || x.branchTG === 3) return { cls: "calm", label: "🎨 표현의 달" };
    if (x.branchTG === 4 || x.branchTG === 5) return { cls: "calm", label: "💰 돈이 움직이는 달" };
    if (x.branchTG === 6 || x.branchTG === 7) return { cls: "calm", label: "📋 책임·일의 달" };
    return { cls: "calm", label: "🌱 충전의 달" };
  }

  function monthText(f, x) {
    var parts = [];
    parts.push(MON_STEM[x.stemTG]);
    parts.push(MON_BRANCH[x.branchTG]);
    if (x.rel.kind !== "none" && x.rel.kind !== "same") {
      parts.push(REL_TEXT[x.rel.kind].replace("{b}", BRANCHES[f.dayBranch]));
    } else if (x.rel.kind === "same") {
      parts.push(REL_TEXT.same);
    }
    if (x.cheonul) parts.push("천을귀인(" + BRANCHES[x.branch] + ")이 들어와 막힐 때 손을 내미는 사람이 나타나요.");
    if (x.dohwa) parts.push("도화(매력) 기운이 붙어 시선을 끌기 쉬운 달이에요.");
    if (x.yrel.kind === "yuk") parts.push("세운 미(未)와 육합이라 올해의 기운이 안정적으로 받쳐줘요.");
    if (x.yrel.kind === "chung") parts.push("세운 미(未)와 충이라 2027년 문턱이 아직 시끄러워요 — 큰 결정은 미루세요.");
    return parts.join(" ");
  }

  function cautionReason(f, x) {
    var r = [];
    if (x.rel.kind === "chung") r.push("일지(" + BRANCHES[f.dayBranch] + ")와 충 — 관계의 판이 흔들리는 달");
    if (x.rel.kind === "hyeong") r.push("일지(" + BRANCHES[f.dayBranch] + ")와 형 — 마찰이 끼는 달");
    if (x.rel.kind === "pa" || x.rel.kind === "hae") r.push("일지와 파·해 — 서운함이 끼는 달");
    if (x.branchTG === 1) r.push("겁재 — 비교와 지출이 새는 달");
    if (x.branchTG === 0) r.push("비견 — 자존심과 고집이 세지는 달");
    if (x.stemTG === 3) r.push("상관 — 말이 칼이 되는 달");
    if (x.stemTG === 8) r.push("편인 — 생각이 꼬리를 무는 달");
    if (x.stemTG === 6) r.push("편관 — 압박이 몰리는 달");
    if (x.stemTG === 7) r.push("정관 — 책임이 몰리는 달");
    if (x.stemTG === 4) r.push("편재 — 돈이 새기 쉬운 달");
    if (x.branchTG === 4 || x.branchTG === 5) r.push("재성 — 돈 얘기로 예민해지는 달");
    if (!r.length) r.push("기운이 흩어지기 쉬운 달");
    return r.join(" · ");
  }

  function cautionFixes(f, x) {
    var out = [], add = function (k) { if (FIX[k] && !inArr(out, FIX[k])) out.push(FIX[k]); };
    if (x.rel.kind === "chung") add("chung");
    else if (x.rel.kind === "hyeong") add("hyeong");
    else if (x.rel.kind === "pa") add("pa");
    else if (x.rel.kind === "hae") add("hae");
    if (x.stemTG === 3) add("sanggwan");
    if (x.branchTG === 1) add("bigyeop"); else if (x.branchTG === 0) add("bigyeon");
    if (x.stemTG === 8) add("pyeonin");
    if (x.stemTG === 6) add("pyeongwan");
    if (x.stemTG === 7) add("jeonggwan");
    if (x.stemTG === 4 || x.branchTG === 4) add("pyeonjae");
    if (x.stemTG === 5 || x.branchTG === 5) add("jeongjae");
    if (out.length < 2) out.push("그 달엔 술자리 약속을 줄이고, 운동·산책으로 체력부터 챙기세요 — 예민함은 체력에서 옵니다.");
    return out.slice(0, 3);
  }

  function relWith2027(f) {
    var k = f.y27Rel.kind;
    if (k === "yuk") return "2027 미(未)가 당신 배우자 자리(" + BRANCHES[f.dayBranch] + ")와 육합 — 관계가 이름을 얻거나 한 단계 깊어지는 해예요.";
    if (k === "chung") return "2027 미(未)가 배우자 자리(" + BRANCHES[f.dayBranch] + ")와 충 — 애매한 관계는 정리되고 진짜만 남는 해예요. 흔들리는 걸 두려워 말고 이름을 붙이세요.";
    if (k === "hyeong") return "2027 미(未)가 배우자 자리와 형 — 사소한 것이 쌓여 다툼이 되는 해예요. 말보다 확인이 먼저예요.";
    if (k === "hae") return "2027 미(未)가 배우자 자리와 해 — 서운함이 끼기 쉬워요. 추측 대신 물어보세요.";
    if (k === "sam") return "2027 미(未)가 배우자 자리와 반합 — 같은 방향의 사람과 관계가 깊어지는 해예요.";
    if (k === "same") return "2027 미(未)가 배우자 자리와 같은 글자 — 나와 결이 같은 사람이 들어오는 해예요.";
    return "2027 미(未)는 배우자 자리와 직접 부딪히지 않아요 — 큰 파도는 없고, 내가 움직여야 시작되는 해예요.";
  }

  /* 결정하기 좋은 달 (천을귀인·육합·반합·TOP 달 중 조심 달 제외) */
  function decideMonths(bm) {
    var scoreOf = function (x) {
      return (x.cheonul ? 2 : 0) + (x.rel.kind === "yuk" ? 3 : 0) + (x.rel.kind === "sam" ? 1 : 0) + (x.isTop ? 2 : 0) + (x.rel.kind === "chung" || x.rel.kind === "hyeong" ? -9 : 0);
    };
    var sorted = bm.list.slice().sort(function (a, b) { return scoreOf(b) - scoreOf(a) || a.i - b.i; });
    var out = [];
    for (var i = 0; i < sorted.length && out.length < 2; i++) {
      if (sorted[i].isWarn) continue;
      if (scoreOf(sorted[i]) <= 0) continue;
      out.push(sorted[i]);
    }
    if (!out.length) out = [bm.list[bm.top[0] - 1], bm.list[bm.top[1] - 1]];
    out.sort(function (a, b) { return a.m - b.m; });
    return out;
  }

  /* ---------- 재물·커리어 문장 ---------- */
  function moneyBlurb(f, bm) {
    var x = bm.moneyTop;
    var s = x.m + "월(" + x.name + " · " + x.range + ") — 지지가 " + TEN_GODS[x.branchTG] + ", 천간이 " + TEN_GODS[x.stemTG] + "이라 돈이 드나드는 통로가 직접 열리는 달이에요.";
    if (inArr(f.missing, x.element)) s += " 당신에게 없던 " + ELEMS[x.element] + " 기운이 이 달에 채워지는 것도 반가운 포인트예요.";
    if (x.rel.kind === "chung" || x.rel.kind === "hyeong") s += " 다만 일지와 " + (x.rel.kind === "chung" ? "충" : "형") + "이 걸려서 감정 소비가 겹칠 수 있으니 큰 지출은 하루 묵혀서 결정하세요.";
    return s;
  }
  function moneyAct(x) {
    if (x.branchTG === 4) return "들어온 돈은 한 군데로 모으고, 새 투자·동업 제안은 세 번 확인한 뒤 움직이세요.";
    if (x.branchTG === 5) return "월급·계약·정산처럼 ‘정해진 돈’을 먼저 챙기고, 충동 지출은 24시간 묵혀서 결정하세요.";
    if (x.branchTG === 2) return "재능을 돈으로 바꾸는 달 — 콘텐츠·부업·용역 중 하나는 이 달에 실제로 제안하세요.";
    if (x.branchTG === 3) return "표현이 돈이 되는 달 — 말·글·영상 한 건을 발행하고, 계약서 문구는 꼼꼼히 보세요.";
    if (x.branchTG === 6 || x.branchTG === 7) return "성과를 숫자로 정리해 보고하세요 — 연봉·성과 협상에 유리한 달이에요.";
    return "이 달에 들어오는 돈의 20%는 쓰기 전에 따로 빼두세요.";
  }
  function careerBlurb(f, bm) {
    var ct = bm.careerTop;
    var s = "가장 강한 달은 " + ct.m + "월(" + ct.name + " · " + ct.range + ") — 천간 " + TEN_GODS[ct.stemTG] + "·지지 " + TEN_GODS[ct.branchTG] + "으로 들어와요. ";
    if (ct.cheonul) s += "천을귀인까지 들어오니 윗사람·멘토에게 먼저 연락해 보세요.";
    else s += "이직·계약·발표·승진 요청처럼 공식적인 움직임을 이 달에 걸어보세요.";
    return s;
  }
  function careerAct(x) {
    if (x.branchTG === 6 || x.branchTG === 7) return "조건은 세 곳 이상 비교하고, 말로 하지 말고 문서로 남기세요.";
    if (x.branchTG === 8 || x.branchTG === 9) return "자격·교육·계약서 — 배움에 쓴 돈이 커리어로 돌아오는 달이에요.";
    if (x.branchTG === 2 || x.branchTG === 3) return "내 실력을 보여주는 발표·포트폴리오 한 건을 이 달에 공개하세요.";
    if (x.branchTG === 4 || x.branchTG === 5) return "성과를 숫자로 정리해 보고하세요 — 연봉·성과 협상에 유리해요.";
    return "혼자 밀어붙이지 말고 내 편을 한 명 곁에 두세요 — 동료의 동조가 힘이 됩니다.";
  }
  function oneLineRx(f) {
    var second = f.missing.length ? MISSING_RX[f.missing[0]] : STRONG_RX[f.strongest];
    return Y27[f.dayStem].rx + " " + second;
  }
  function nobleLine(f, bm) {
    if (bm.cheonulMonths.length) {
      return "천을귀인(" + bm.cheonulMonths.map(function (x) { return BRANCHES[x.branch]; }).join("·") + ")이 들어오는 달은 " +
        bm.cheonulMonths.map(function (x) { return x.m + "월(" + x.name + ")"; }).join(", ") +
        " — 이 달에 처음 만난 사람, 또는 이 달에 소개받은 사람은 오래 갈 가능성이 커요.";
    }
    if (f.cheonul2027) {
      return "2027 미(未) 자체가 당신의 천을귀인이에요 — 1년 내내 ‘막힐 때 손을 내미는 사람’이 따라붙어요. 7월(미월)이 특히 그래요.";
    }
    return "당신의 천을귀인은 " + f.cheonulBranches.map(function (b) { return BRANCHES[b]; }).join("·") +
      "인데 2027년 달력에는 그 글자가 들어오지 않아요 — 올해 귀인은 하늘에서 오지 않으니, 동료·후배를 먼저 챙기는 쪽이 이기는 해예요.";
  }

  /* ---------- 만남 경로 (연애·결혼) ---------- */
  function buildRoutes(f, bm) {
    var s = { work: 0, intro: 0, meetup: 0, online: 0 };
    var x1 = bm.list[bm.top[0] - 1], x2 = bm.list[bm.top[1] - 1];
    var ER = ["meetup", "meetup", "intro", "work", "online"]; // 목 화 토 금 수
    s.intro += 2; // 2027 未토 — 중재·연결
    s[ER[x1.element]] += 2;
    s[ER[x2.element]] += 1.5;
    if (bm.cheonulMonths.length) s.intro += 1;
    if (bm.dohwaMonths.length) { s.meetup += 0.5; s.online += 0.5; }
    if (f.monthTG === 7 || f.monthTG === 9) s.work += 1;
    if (f.monthTG === 4 || f.monthTG === 5 || f.monthTG === 3) s.meetup += 1;
    if (f.monthTG === 8) s.online += 1;
    if (f.dayTG === 4 || f.dayTG === 5 || f.dayTG === 0 || f.dayTG === 1) s.intro += 0.5;
    if (inArr(f.missing, 3)) s.work += 0.5;
    var arr = Object.keys(s).map(function (k) { return { key: k, score: s[k] }; })
      .sort(function (a, b) { return b.score - a.score; });
    arr.forEach(function (r) { r.why = routeWhy(f, bm, r.key); });
    return arr;
  }
  function routeWhy(f, bm, key) {
    var x1 = bm.list[bm.top[0] - 1];
    var cn = bm.cheonulMonths.map(function (x) { return x.m + "월"; }).join("·");
    if (key === "intro") {
      return "2027 미토(土)가 연결·중재의 기운이고, " +
        (bm.cheonulMonths.length ? "천을귀인 달(" + cn + ")에는 소개가 진짜 인연으로 이어지기 쉬워요." : "당신 월지 " + TEN_GODS[f.monthTG] + " 구조가 지인·가족의 연결을 타고 인연이 들어오게 해요.");
    }
    if (key === "work") {
      return "TOP1 달(" + x1.m + "월·" + x1.name + ")의 지지 " + BRANCHES[x1.branch] + (hasJong(BRANCHES[x1.branch]) ? "이" : "가") + " " + ELEMS[x1.element] + " 기운 — " + ELEM_ROUTE_WHY[x1.element] + ". 여기에 당신 월지 " + TEN_GODS[f.monthTG] + "가 일과 조직 쪽에서 인연을 만드는 구조예요.";
    }
    if (key === "meetup") {
      return "TOP1 달(" + x1.m + "월·" + x1.name + ")의 지지 " + BRANCHES[x1.branch] + (hasJong(BRANCHES[x1.branch]) ? "이" : "가") + " " + ELEMS[x1.element] + " 기운 — " + ELEM_ROUTE_WHY[x1.element] + ". 반복해서 얼굴 보는 자리에서 마음이 움직여요.";
    }
    return "2027년 " +
      (bm.dohwaMonths.length ? "도화 달(" + bm.dohwaMonths.map(function (x) { return x.m + "월"; }).join("·") + ")이 있어" : "편재·편관 기운이 흐름을 타서") +
      " 새로운 곳·온라인에서 먼저 연결되고, 만남으로 옮겨가는 해예요.";
  }

  /* ---------- 2인 궁합 ---------- */
  function elemRelText(fA, fB) {
    var ea = fA.dayMasterElem, eb = fB.dayMasterElem;
    var code = elemRelCode(ea, eb);
    var E = ELEMS;
    if (code === "a_to_b") return { code: code, text: "A의 " + E[ea] + " 기운이 B의 " + E[eb] + " 기운을 살려요 — A가 곁에 있으면 B가 자라요. A가 끌어당기고 B가 그 그릇을 키우는 구도예요." };
    if (code === "b_to_a") return { code: code, text: "B의 " + E[eb] + " 기운이 A의 " + E[ea] + " 기운을 살려요 — B가 곁에 있으면 A가 자라요. B가 끌어당기고 A가 그 그릇을 키우는 구도예요." };
    if (code === "same") return { code: code, text: "두 사람 모두 " + E[ea] + " 기운 — 닮아서 편하지만, 둘 다 같은 약점을 같이 맞아요. 서로 다른 사람의 조언을 귀에 담아두세요." };
    if (code === "a_ke_b") return { code: code, text: "A의 " + E[ea] + " 기운이 B의 " + E[eb] + " 기운을 눌러요 — A는 끌어주는 쪽, B는 눌리는 쪽이 되기 쉬워요. A가 결정할 때 B의 속도를 한 번 더 물어야 해요." };
    return { code: code, text: "B의 " + E[eb] + " 기운이 A의 " + E[ea] + " 기운을 눌러요 — B는 끌어주는 쪽, A는 눌리는 쪽이 되기 쉬워요. B가 결정할 때 A의 속도를 한 번 더 물어야 해요." };
  }
  function complementLine(fA, fB) {
    var out = [];
    [[fA, fB, "A", "B"], [fB, fA, "B", "A"]].forEach(function (p) {
      var me = p[0], ot = p[1], nm = p[2], on = p[3];
      if (!me.missing.length) return;
      me.missing.forEach(function (e) {
        if (ot.counts[e] > 0) out.push(nm + "에게 없는 " + ELEMS[e] + " 기운을 " + on + "가 " + ot.counts[e] + "개 가지고 있어요 — " + on + " 옆에 있으면 " + nm + "의 빈칸이 채워져요.");
        else out.push(nm + "에게 없는 " + ELEMS[e] + " 기운은 " + on + "에게도 없어요 — 둘 다 같은 빈칸을 안고 있어요.");
      });
    });
    if (!out.length) out.push("두 사람 모두 오행이 다 있어요 — 서로에게 부족한 기운이 없는, 균형 잡힌 조합이에요.");
    return out.slice(0, 3).join(" ");
  }
  function overlapLine(fA, fB) {
    if (fA.strongest === fB.strongest) return "두 사람 모두 " + ELEMS[fA.strongest] + " 기운이 가장 강해요 — 같이 있으면 그 기운이 두 배가 돼요. " + ELEM_EXCESS[fA.strongest];
    if (inArr(fA.missing, fB.strongest)) return "B가 가장 강한 " + ELEMS[fB.strongest] + " 기운은 A에게 없는 기운이에요 — 겹치지 않고 정확히 빈칸을 채워요.";
    if (inArr(fB.missing, fA.strongest)) return "A가 가장 강한 " + ELEMS[fA.strongest] + " 기운은 B에게 없는 기운이에요 — 겹치지 않고 정확히 빈칸을 채워요.";
    return "A는 " + ELEMS[fA.strongest] + ", B는 " + ELEMS[fB.strongest] + "가 가장 강해요 — 강한 기운이 서로 달라서 부딪히지 않고 각자 자기 자리를 지켜요.";
  }
  function hiddenClashOf(fA, fB) {
    var cands = [
      { a: fA.dayBranch, b: fB.monthBranch, who: "A의 배우자 자리(" + BRANCHES[fA.dayBranch] + ")와 B의 사회성 자리(" + BRANCHES[fB.monthBranch] + ")" },
      { a: fB.dayBranch, b: fA.monthBranch, who: "B의 배우자 자리(" + BRANCHES[fB.dayBranch] + ")와 A의 사회성 자리(" + BRANCHES[fA.monthBranch] + ")" },
      { a: fA.dayBranch, b: fB.yearBranch, who: "A의 배우자 자리(" + BRANCHES[fA.dayBranch] + ")와 B의 뿌리 자리(" + BRANCHES[fB.yearBranch] + ")" },
      { a: fB.dayBranch, b: fA.yearBranch, who: "B의 배우자 자리(" + BRANCHES[fB.dayBranch] + ")와 A의 뿌리 자리(" + BRANCHES[fA.yearBranch] + ")" }
    ];
    var order = { chung: 4, hyeong: 3, pa: 2, hae: 1 };
    var best = null;
    cands.forEach(function (c) {
      var r = branchRel(c.a, c.b);
      if ((r.kind === "chung" || r.kind === "hyeong" || r.kind === "pa" || r.kind === "hae") && (!best || order[r.kind] > order[best.r.kind])) {
        best = { r: r, who: c.who };
      }
    });
    if (!best) return null;
    return best.who + "가 " + best.r.label + " — " + HIDDEN_TXT[best.r.kind];
  }
  function coupleScore(fA, fB, c) {
    var s = 50;
    if (c.elemCode === "a_to_b" || c.elemCode === "b_to_a") s += 15;
    else if (c.elemCode === "same") s += 6;
    else s -= 8;
    if (c.stemCode === "hap") s += 12; else if (c.stemCode === "chung") s -= 10; else if (c.stemCode === "same") s += 4;
    var bk = c.branchKind;
    if (bk === "yuk") s += 20; else if (bk === "sam") s += 12; else if (bk === "same") s += 5;
    else if (bk === "pa") s -= 5; else if (bk === "hae") s -= 6; else if (bk === "hyeong") s -= 9; else if (bk === "chung") s -= 15; else s += 2;
    var comp = 0;
    fA.missing.forEach(function (e) { if (fB.counts[e] > 0) comp += 4; });
    fB.missing.forEach(function (e) { if (fA.counts[e] > 0) comp += 4; });
    s += Math.min(comp, 8);
    if (fA.strongest === fB.strongest) s -= 4;
    [fA, fB].forEach(function (f) {
      var r = f.y27Rel.kind;
      if (r === "yuk") s += 4; else if (r === "chung") s -= 5; else if (r === "hyeong") s -= 3; else if (r === "sam") s += 2;
    });
    s = Math.round(s);
    if (s > 97) s = 97;
    if (s < 38) s = 38;
    return s;
  }
  function gradeOf(score) {
    if (score >= 85) return { label: "천생연분급 궁합", note: "타고난 합이 강해요 — 다만 방심은 금물." };
    if (score >= 72) return { label: "노력하면 오래 가는 궁합", note: "끌림이 탄탄해요 — 서로의 속도만 맞추면 돼요." };
    if (score >= 58) return { label: "끌림과 부딪힘이 반반", note: "잘 맞는 만큼 부딪히는 포인트가 뚜렷해요 — 아래 사용설명서가 핵심." };
    if (score >= 45) return { label: "손이 많이 가는 궁합", note: "노력이 필요한 만큼, 서로가 자란다면 오래 갈 수도 있어요." };
    return { label: "거리를 두고 서로 배려해야 하는 궁합", note: "다름이 커요 — 규칙을 정해 두면 오히려 편안해질 수 있어요." };
  }
  function yearPairText(fA, fB) {
    var kA = fA.y27Rel.kind, kB = fB.y27Rel.kind;
    var hA = (kA === "yuk" || kA === "sam"), cA = (kA === "chung" || kA === "hyeong");
    var hB = (kB === "yuk" || kB === "sam"), cB = (kB === "chung" || kB === "hyeong");
    var s;
    if (hA && hB) s = "두 사람 모두 2027년 배우자 자리가 합을 이뤄요 — 관계가 공식적으로 한 단계 올라가기 좋은 해예요.";
    else if (cA && cB) s = "두 사람 모두 2027년 배우자 자리가 흔들려요 — 같은 시기에 같이 흔들리면 크게 싸우기 쉬워요. 큰 결정은 서로 컨디션이 좋은 날에.";
    else if (hA && cB) s = "A의 자리는 합이고 B의 자리는 흔들리는 해예요 — B가 이직·이사·환경 변화로 예민해질 수 있어요. A가 ‘왜 힘든지’를 먼저 물어봐 주세요.";
    else if (cA && hB) s = "B의 자리는 합이고 A의 자리는 흔들리는 해예요 — A가 이직·이사·환경 변화로 예민해질 수 있어요. B가 ‘왜 힘든지’를 먼저 물어봐 주세요.";
    else if (hA) s = "A의 배우자 자리가 2027년 합을 이뤄요 — A 쪽에서 관계를 한 단계 올리고 싶어질 해예요. B가 그 속도를 받아주면 좋아요.";
    else if (hB) s = "B의 배우자 자리가 2027년 합을 이뤄요 — B 쪽에서 관계를 한 단계 올리고 싶어질 해예요. A가 그 속도를 받아주면 좋아요.";
    else if (cA) s = "A의 배우자 자리가 2027년 흔들려요 — A가 예민해지기 쉬운 해라, B가 먼저 안부를 묻는 게 좋아요.";
    else if (cB) s = "B의 배우자 자리가 2027년 흔들려요 — B가 예민해지기 쉬운 해라, A가 먼저 안부를 묻는 게 좋아요.";
    else s = "두 사람 모두 2027년을 무난히 받아요 — 큰 파도보다 함께 움직이는 만큼 쌓여요.";
    if (fA.cheonul2027 && fB.cheonul2027) s += " 게다가 두 사람 모두 2027 미(未)가 천을귀인이에요 — 서로가 서로의 귀인이 되어 주는 해예요.";
    else if (fA.cheonul2027) s += " A에게는 2027 미(未)가 천을귀인 — A에게 귀인이 들어와도 관계에 더 쏟게 하세요.";
    else if (fB.cheonul2027) s += " B에게는 2027 미(未)가 천을귀인 — B에게 귀인이 들어와도 관계에 더 쏟게 하세요.";
    return s;
  }
  function combinedMonths(bmA, bmB) {
    var out = [];
    for (var i = 0; i < 12; i++) {
      var a = bmA.list[i], b = bmB.list[i];
      out.push({
        m: a.m, name: a.name, range: a.range, gzK: a.gzK,
        sum: a.score + b.score, a: a, b: b,
        bad: (a.rel.kind === "chung" || a.rel.kind === "hyeong" || b.rel.kind === "chung" || b.rel.kind === "hyeong")
      });
    }
    var top = out.slice().sort(function (x, y) { return y.sum - x.sum || x.m - y.m; }).slice(0, 3);
    var warn = out.slice().sort(function (x, y) { return (x.bad ? 1 : 0) - (y.bad ? 1 : 0) || x.sum - y.sum || x.m - y.m; }).slice(0, 2);
    return { list: out, top: top, warn: warn };
  }
  function combinedWarnText(warn) {
    var badMonths = warn.filter(function (x) { return x.bad; }).map(function (x) { return x.m + "월"; });
    var calmMonths = warn.filter(function (x) { return !x.bad; }).map(function (x) { return x.m + "월"; });
    var out = [];
    if (badMonths.length) out.push(badMonths.join("·") + "은 한 사람의 배우자 자리에 충·형이 걸려 감정이 날카로워지기 쉬워요.");
    if (calmMonths.length) out.push(calmMonths.join("·") + "은 인연 기운이 가라앉아 기대만큼 채워지지 않아요.");
    return out.join(" ");
  }
  function coupleCore(fA, fB) {
    var c = {};
    c.elem = elemRelText(fA, fB);
    c.elemCode = c.elem.code;
    c.stemCode = stemRel(fA.dayStem, fB.dayStem);
    c.branchKind = branchRel(fA.dayBranch, fB.dayBranch).kind;
    c.stemRelText = STEM_REL_TXT[c.stemCode].replace("{sa}", STEMS[fA.dayStem]).replace("{sb}", STEMS[fB.dayStem]).replace("{j2}", hasJong(STEMS[fB.dayStem]) ? "은" : "는");
    c.branchRelText = BRANCH_REL_TXT[c.branchKind].replace("{ba}", BRANCHES[fA.dayBranch]).replace("{bb}", BRANCHES[fB.dayBranch]).replace("{j}", hasJong(BRANCHES[fB.dayBranch]) ? "은" : "는");
    c.complementText = complementLine(fA, fB);
    c.overlapText = overlapLine(fA, fB);
    c.hiddenClash = hiddenClashOf(fA, fB);
    c.score = coupleScore(fA, fB, c);
    c.grade = gradeOf(c.score);
    c.yearPairText = yearPairText(fA, fB);
    c.tgAB = tgIdx(fA.dayStem, fB.dayStem);
    c.tgBA = tgIdx(fB.dayStem, fA.dayStem);
    c.topFix = RECONCILE[fA.dayMasterElem];
    c.oneLine = (c.branchKind === "yuk" || c.stemCode === "hap")
      ? "천간합·일지 합처럼 타고난 끌림이 센 조합이에요. 이 끌림을 ‘당연함’으로 넘기지만 않으면 돼요."
      : ((c.branchKind === "chung" || c.branchKind === "hyeong")
        ? "부딪히는 지점이 뚜렷한 만큼, 규칙만 정하면 오히려 편한 관계예요."
        : "잘 맞는 것보다 ‘같이 맞춰 가는’ 쪽이 중요한 관계예요.");
    return c;
  }

  /* ============================================================
     HTML 조각 — 1,000원 신년운세 풀버전
     ============================================================ */
  /* 상단 리본: 샘플 / 공유된 리포트 / 결제 완료 */
  function ribbonKind(opts) {
    opts = opts || {};
    return opts.isSample ? "sample" : (opts.isShared ? "shared" : (opts.isTest ? "test" : "paid"));
  }
  function ribbonHtml(opts) {
    var k = ribbonKind(opts);
    if (k === "sample") return '<div class="rp-ribbon">샘플 미리보기 · 데모 사주</div>';
    if (k === "shared") return '<div class="rp-ribbon rp-ribbon-shared">공유된 리포트</div>';
    if (k === "test") return '<div class="rp-ribbon rp-ribbon-test">테스트 결제 프리뷰 · 실제 청구 없음</div>';
    return '<div class="rp-ribbon rp-ribbon-paid">결제 완료 리포트</div>';
  }
  function heroCard(o) {
    var f = o.f;
    var chips = '<span class="chip">일주 ' + f.dayGZ + '(' + f.dayGZH + ')</span>'
      + '<span class="chip">일간 ' + DAY[f.dayStem].name + '(' + DAY[f.dayStem].hanja + ')</span>'
      + '<span class="chip">월지 ' + TEN_GODS[f.monthTG] + '</span>'
      + '<span class="chip">일지 ' + TEN_GODS[f.dayTG] + '</span>'
      + (f.cheonul2027 ? '<span class="chip chip-gold">2027 천을귀인 ✦</span>' : '');
    return '<section class="rp-hero' + (o.isSample ? ' is-sample' : '') + '">'
      + ribbonHtml(o)
      + '<p class="rp-hero-eyebrow">' + o.eyebrow + '</p>'
      + '<h1 class="rp-hero-title">' + o.title + '</h1>'
      + '<p class="rp-hero-sub">' + o.sub + '</p>'
      + '<p class="rp-hero-who">' + fmtSolar(f) + ' (' + (f.gender === 'm' ? '남성' : '여성') + ') · ' + f.dayGZ + '(' + f.dayGZH + ')일주 · ' + (f.hourGZ ? '시주 ' + f.hourGZ : '시간 모름') + '</p>'
      + '<div class="chips">' + chips + '</div>'
      + '</section>';
  }
  function sampleNote(opts) {
    if (!opts || !opts.isSample) return '';
    return '<p class="rp-sample-note">지금 보고 있는 건 <b>' + esc(opts.sampleLabel || '샘플') + '</b> 기준의 샘플 리포트예요. 실제 결제 후에는 내 생년월일로 계산된 리포트가 열려요.</p>';
  }
  function secHead(no, title, sub, unlock) {
    return '<div class="rp-sec-head"><span class="rp-sec-no">' + no + '</span><div class="rp-sec-ht">'
      + '<h2 class="rp-sec-t">' + title + '</h2>'
      + (sub ? '<p class="rp-sec-sub">' + sub + '</p>' : '')
      + (unlock ? '<span class="rp-unlock">리포트 항목 ' + unlock + '</span>' : '')
      + '</div></div>';
  }
  function bizInfoFromConfig() {
    var cfg = window.YEONBUN_CONFIG || {};
    var b = cfg.business || {};
    var parts = [];
    if (b.name) parts.push(b.name);
    if (b.ceo) parts.push("대표 " + b.ceo);
    if (b.bizNumber) parts.push("사업자등록번호 " + b.bizNumber);
    if (b.address) parts.push(b.address);
    if (b.telecomSalesNumber) parts.push("통신판매업 신고번호 " + b.telecomSalesNumber);
    else parts.push("통신판매업 신고번호 준비 중");
    if (b.contactEmail) parts.push("이메일 " + b.contactEmail);
    return "사업자 정보 · " + parts.join(" · ");
  }
  function reportFoot() {
    return '<footer class="rp-foot">'
      + '<p>이 리포트는 자평진전·적천수·궁통보감·삼명통회 등 <b>전통 명리학 이론</b>을 바탕으로 <b>참고·오락 목적</b>으로 자동 생성된 콘텐츠예요. 과학적으로 검증된 사실이 아니며, 결혼·연애·재물 등 특정 결과를 보장하지 않아요. 중요한 결정은 직접 판단해 주세요.</p>'
      + '<p>입력한 생년월일은 브라우저 안에서만 계산되고 서버에 저장되지 않아요.</p>'
      + '<p>문의 · <a href="mailto:akmal.akitech@gmail.com">akmal.akitech@gmail.com</a> · 인스타그램 @cheonwon.saju</p>'
      + '<p class="rp-foot-links"><a href="store-pack/terms-of-service.html">이용약관</a> · <a href="store-pack/privacy-policy.html">개인정보처리방침</a> · <a href="store-pack/refund-policy.html">환불규정</a></p>'
      + '<p class="rp-foot-biz">' + esc(bizInfoFromConfig()) + '</p>'
      + '</footer>';
  }
  function changeBullets(f) {
    var out = [];
    out.push('2027 정미년 십성 — 천간 정화 = ' + TEN_GODS[f.y27StemTG] + ' · 지지 미토 = ' + TEN_GODS[f.y27BranchTG]);
    out.push(relWith2027(f));
    if (inArr(f.missing, 1)) out.push('0개였던 화(火) 기운이 2027 정화로 들어와요 — 표현·드러냄이 채워지고, 좋아하는 마음이 입 밖으로 나오는 해예요.');
    if (inArr(f.missing, 2)) out.push('0개였던 토(土) 기운이 2027 미토로 들어와요 — 중심이 생기고 ‘애매한 것’을 정리하게 되는 해예요.');
    if (f.cheonul2027) out.push('2027 미(未)는 당신의 천을귀인 — 막힐 때 손을 내미는 사람이 나타나요.');
    return out;
  }
  function sumTop(f, bm) {
    var t1 = bm.list[bm.top[0] - 1], t2 = bm.list[bm.top[1] - 1];
    var w1 = bm.list[bm.warn[0] - 1], w2 = bm.list[bm.warn[1] - 1];
    var noble = f.cheonul2027 ? '2027 미(未) = 천을귀인' : (bm.cheonulMonths.length ? bm.cheonulMonths.map(function (x) { return x.m + '월'; }).join('·') + ' 귀인 달' : '내가 먼저 챙긴 동료·후배');
    return '<div class="rp-sum-grid">'
      + '<div class="rp-sum"><span>💘 인연</span><b>' + t1.m + '월 먼저 → ' + t2.m + '월</b><small>조심: ' + w1.m + '월 · ' + w2.m + '월</small></div>'
      + '<div class="rp-sum"><span>💰 재물</span><b>' + bm.moneyTop.m + '월이 가장 굵다</b><small>커리어: ' + bm.careerTop.m + '월</small></div>'
      + '<div class="rp-sum"><span>🍀 귀인</span><b>' + noble + '</b><small>2027 십성: ' + TEN_GODS[f.y27StemTG] + '·' + TEN_GODS[f.y27BranchTG] + '</small></div>'
      + '</div>';
  }
  function monthRowHtml(f, x) {
    var tag = monthTagOf(f, x);
    var cls = 'rp-mo' + (x.isTop ? ' is-top' : (x.isWarn ? ' is-warn' : ''));
    return '<article class="' + cls + '">'
      + '<div class="rp-mo-m"><b>' + x.m + '월</b><span>' + x.name + '</span><small>' + x.range + '</small></div>'
      + '<div class="rp-mo-c"><div class="rp-mo-top"><span class="rp-tag ' + tag.cls + '">' + tag.label + '</span><span class="rp-mo-gz">' + x.gzK + '월 · 천간 ' + TEN_GODS[x.stemTG] + ' · 지지 ' + TEN_GODS[x.branchTG] + '</span></div>'
      + '<p class="rp-mo-t">' + monthText(f, x) + '</p></div>'
      + '</article>';
  }
  function topCard(f, x, rank) {
    var starName = f.gender === "f" ? "관성(남자·배우자 기운)" : "재성(여자·배우자 기운)";
    var inv = '천간 ' + STEMS[x.stem] + ' = ' + TEN_GODS[x.stemTG] + ' · 지지 ' + BRANCHES[x.branch] + ' = ' + TEN_GODS[x.branchTG];
    var lead = rank === 1
      ? "인연 기운이 2027년에 가장 먼저, 그리고 가장 세게 문을 두드리는 달이에요."
      : "첫 문이 열린 다음, 인연을 실제 관계로 이어 붙이기 좋은 달이에요.";
    return '<article class="rp-top-card">'
      + '<div class="rp-top-head"><span class="rp-rank">TOP ' + rank + '</span><div><b class="rp-top-m">' + x.m + '월 · ' + x.name + ' (' + x.range + ')</b>'
      + '<span class="rp-top-gz">' + x.gzK + '월 · ' + inv + '</span></div></div>'
      + '<p class="rp-p">' + lead + ' 지지가 ' + TEN_GODS[x.branchTG] + ' — 당신의 ' + starName + '이 지지에 직접 들어왔어요.</p>'
      + (x.rel.kind !== "none" ? '<p class="rp-p">' + REL_TEXT[x.rel.kind].replace("{b}", BRANCHES[f.dayBranch]) + '</p>' : '')
      + (x.cheonul ? '<p class="rp-p">여기에 천을귀인(' + BRANCHES[x.branch] + ')까지 들어와요 — 소개·모임에서 ‘이 사람’이 나타날 확률이 가장 높아요.</p>' : '')
      + (x.dohwa ? '<p class="rp-p">도화(매력) 기운까지 붙어서, 평소보다 시선을 끄는 달이에요.</p>' : '')
      + '<p class="rp-act">→ ' + TOP_ACT[x.branchTG] + '</p>'
      + '</article>';
  }
  function decisionHtml(f, bm) {
    var w1 = bm.list[bm.warn[0] - 1], w2 = bm.list[bm.warn[1] - 1];
    var d = decideMonths(bm);
    var dTxt = d.map(function (x) { return x.m + '월(' + x.name + ')'; }).join('과 ');
    var dWhy = d.map(function (x) {
      var bits = [];
      if (x.cheonul) bits.push('천을귀인');
      if (x.rel.kind === "yuk") bits.push('배우자 자리와 육합');
      if (x.rel.kind === "sam") bits.push('반합');
      if (x.isTop) bits.push('인연 별이 직접 들어오는 달');
      return x.m + '월은 ' + (bits.length ? bits.join('·') : '기운이 안정되는 달');
    }).join(', ');
    return '<div class="rp-card rp-decide">'
      + '<h3 class="rp-h3">언제 결정하면 되나</h3>'
      + '<ul class="rp-decide-list">'
      + '<li class="ok"><b>✅ 결정 OK — ' + dTxt + '.</b> ' + dWhy + '. 고백·관계 이름 붙이기·계약·이직 지원 같은 ‘큰 결정’을 이 달에.</li>'
      + '<li class="hold"><b>⏸ 결정 보류 — ' + w1.m + '월(' + w1.name + ') · ' + w2.m + '월(' + w2.name + ').</b> 이 두 달엔 고백·이별·큰 지출·계약을 미루세요. 이유와 피하는 법은 바로 아래 05에 있어요.</li>'
      + '</ul></div>';
  }
  function cautionCard(f, x, rank) {
    var reason = cautionReason(f, x);
    var fixes = cautionFixes(f, x);
    return '<article class="rp-warn-card">'
      + '<div class="rp-warn-head"><span class="rp-warn-badge">조심 ' + rank + '</span><div>'
      + '<b class="rp-top-m">' + x.m + '월 · ' + x.name + ' (' + x.range + ')</b>'
      + '<span class="rp-top-gz">' + x.gzK + '월 · 천간 ' + TEN_GODS[x.stemTG] + ' · 지지 ' + TEN_GODS[x.branchTG] + '</span></div></div>'
      + '<p class="rp-p"><b>왜 이 달이에요?</b> ' + reason + '.</p>'
      + '<p class="rp-p">' + monthText(f, x) + '</p>'
      + '<div class="rp-fix"><b>피하는 법</b><ul class="rp-bullets">' + fixes.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></div>'
      + '</article>';
  }

  function renderFull1000(input, res, opts) {
    opts = opts || {};
    var f = buildFacts(res);
    var bm = buildMonths(f);
    var dm = DAY[f.dayStem], mt = MTG[f.monthTG], y27 = Y27[f.dayStem];
    var t1 = bm.list[bm.top[0] - 1], t2 = bm.list[bm.top[1] - 1];
    var w1 = bm.list[bm.warn[0] - 1], w2 = bm.list[bm.warn[1] - 1];
    var html = "";

    html += heroCard({ eyebrow: "천원복채 · 2027 정미년 신년운세", title: "2027 정미년<br>신년운세 리포트", sub: "복채 1,000원 · 구성 7개 항목 · 1~12월 월별 흐름 포함", f: f, isSample: !!opts.isSample, isShared: !!opts.isShared, isTest: !!opts.isTest });
    html += sampleNote(opts);
    html += '<section class="rp-sec">' + sumTop(f, bm) + '</section>';

    /* 01 — 2027년 월별 흐름 전체 (리포트의 중심) */
    html += '<section class="rp-sec" id="rp-sec-2">';
    html += secHead("01", "2027년 월별 흐름", "1월~12월 · 월간지 십성 표 전체", 2);
    html += '<p class="rp-lead">무료 화면의 분기 요약을 1월부터 12월까지 월별로 펼친 표예요. 각 달의 월간지 십성을 기준으로 정리했어요.</p>';
    html += '<div class="rp-quarter-grid">' + [0,1,2,3].map(function (qi) {
      var ms = bm.list.slice(qi * 3, qi * 3 + 3);
      var names = [];
      ms.forEach(function (x) { if (names.indexOf(TEN_GODS[x.branchTG]) === -1) names.push(TEN_GODS[x.branchTG]); });
      return '<div class="rp-quarter"><b>' + (qi * 3 + 1) + '~' + (qi * 3 + 3) + '월</b><span>월지 십성 ' + names.join('·') + '</span></div>';
    }).join('') + '</div>';
    html += '<div class="rp-timeline">';
    bm.list.forEach(function (x) { html += monthRowHtml(f, x); });
    html += '</div>';
    html += '<p class="rp-tiny">절입(절기) 기준이라 경계일은 하루 이틀 차이가 날 수 있어요.</p>';
    html += '</section>';

    /* 02 — 관계 패턴 */
    html += '<section class="rp-sec" id="rp-sec-1">';
    html += secHead("02", "2027년 관계 패턴과 인연 시기", "일간·월지 십성 구조 기준", 1);
    html += '<div class="rp-card">'
      + '<p class="rp-lead">무료 화면에서 봤던 문장, 여기서부터 이어서 풀게요.</p>'
      + '<div class="rp-quote">“마음이 없어서가 아니라, ' + dm.name + '의 ' + TEN_GODS[f.monthTG] + ' 구조가 만든 그 순간 때문이에요.”</div>'
      + '<p class="rp-p"><b>그 순간은 이거예요.</b> ' + mt.scene + '</p>'
      + '<p class="rp-p">' + mt.why + '</p>'
      + '<p class="rp-fact">🔎 일간 ' + dm.name + ' · 월지 ' + TEN_GODS[f.monthTG] + ' · 일지 ' + TEN_GODS[f.dayTG] + ' — 이 세 글자가 당신 연애의 반복 장면을 만들었어요.</p>'
      + '</div>';
    html += '<div class="rp-card">'
      + '<h3 class="rp-h3">배우자 자리(일지 ' + BRANCHES[f.dayBranch] + ')로 보는 관계 패턴</h3>'
      + '<p class="rp-p">' + ILJI[f.dayTG] + '</p>'
      + '<p class="rp-p">' + dm.shadow + '</p>'
      + '</div>';
    html += '<div class="rp-card rp-change">'
      + '<h3 class="rp-h3">2027년에 달라지는 지점</h3>'
      + '<p class="rp-p">' + y27.change + '</p>'
      + '<ul class="rp-bullets">' + changeBullets(f).map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>'
      + '<blockquote class="classic"><span class="classic-src">고전 근거 · ' + dm.classicSrc + '</span>' + dm.classic + '</blockquote>'
      + '</div>';
    html += '</section>';

    /* 03 — 인연·귀인 TOP 2 */
    html += '<section class="rp-sec" id="rp-sec-3">';
    html += secHead("03", "인연·귀인 기운이 강한 달 2개", "월별 십성 계산 기준", 0);
    html += '<p class="rp-lead">2027년 당신의 인연 기운은 <b>' + bm.teaserText + '</b>에 가장 세게 들어와요. 그중 <b>' + t1.name + '</b>이 먼저, 그리고 가장 강한 달이에요.</p>';
    html += topCard(f, t1, 1) + topCard(f, t2, 2);
    html += '<div class="rp-note-box"><b>🍀 귀인 달은 따로 있어요</b><p>' + nobleLine(f, bm) + '</p></div>';
    html += '</section>';

    /* 04 — 잠금 3번 해제: 조심할 사람 유형과 결정 시기 */
    html += '<section class="rp-sec" id="rp-sec-4">';
    html += secHead("04", "2027년에 겹치는 십성과 관계 패턴", "결정 시기와 함께 정리", 3);
    html += '<div class="rp-card">'
      + '<div class="rp-quote">2027년 정미년 십성이 월지 ' + TEN_GODS[f.monthTG] + ' 구조와 겹치는 지점을 정리해요.</div>'
      + '<p class="rp-p"><b>바로 이 유형이에요.</b> ' + mt.toxic + '</p>'
      + '<p class="rp-p">' + dm.shadow + ' 이 사람 앞에서 이 약점이 가장 크게 나와요.</p>'
      + '<p class="rp-fact">🔎 왜 ' + TEN_GODS[f.monthTG] + ' 유형이 위험하냐면 — ' + mt.why + '</p>'
      + '</div>';
    html += decisionHtml(f, bm);
    html += '</section>';

    /* 05 — 조심할 달 2개와 피하는 법 */
    html += '<section class="rp-sec" id="rp-sec-5">';
    html += secHead("05", "주의가 필요한 달 2개", "월별 흐름에서 변동이 큰 달", 0);
    html += cautionCard(f, w1, 1) + cautionCard(f, w2, 2);
    html += '</section>';

    /* 06 — 재물·커리어 한 줄 행동 가이드 */
    html += '<section class="rp-sec" id="rp-sec-6">';
    html += secHead("06", "재물·커리어 항목", "2027년 돈과 일의 월별 흐름", 0);
    html += '<div class="rp-card rp-money">'
      + '<h3 class="rp-h3">💰 재물 — ' + bm.moneyTop.m + '월이 가장 굵어요</h3>'
      + '<p class="rp-p">' + moneyBlurb(f, bm) + '</p>'
      + '<p class="rp-p">' + y27.money + '</p>'
      + '<p class="rp-act">→ ' + moneyAct(bm.moneyTop) + '</p>'
      + (bm.moneyWarn.m !== bm.moneyTop.m
        ? '<p class="rp-fact">⚠ 지출 조심: ' + bm.moneyWarn.m + '월(' + bm.moneyWarn.name + ') — ' + TEN_GODS[bm.moneyWarn.branchTG] + '·' + TEN_GODS[bm.moneyWarn.stemTG] + '이 겹쳐 지갑이 풀리기 쉬운 달이에요.</p>'
        : '')
      + '</div>';
    html += '<div class="rp-card">'
      + '<h3 class="rp-h3">💼 커리어 — ' + bm.careerTop.m + '월에 밀어보세요</h3>'
      + '<p class="rp-p">' + careerBlurb(f, bm) + '</p>'
      + '<p class="rp-act">→ ' + careerAct(bm.careerTop) + '</p>'
      + '<p class="rp-fact">🔎 2027년 십성: 천간 정화 = ' + TEN_GODS[f.y27StemTG] + ' · 지지 미토 = ' + TEN_GODS[f.y27BranchTG] + '</p>'
      + '</div>';
    html += '</section>';

    /* 07 — 한 줄 처방 */
    html += '<section class="rp-sec" id="rp-sec-7">';
    html += secHead("07", "내 일주 기준 2027년 정리", f.dayGZ + "(" + f.dayGZH + ")일주 · " + dm.name, 0);
    html += '<div class="rp-rx"><span class="rp-rx-tag">' + f.dayGZ + '(' + f.dayGZH + ')일주 2027년 정리</span><b>' + oneLineRx(f) + '</b></div>';
    html += '<p class="rp-tiny">오행에서 가장 강한 건 ' + ELEMS[f.strongest] + ' ' + f.counts[f.strongest] + '개'
      + (f.missing.length ? ' · 비어 있는 건 ' + f.missing.map(function (e) { return ELEMS[e]; }).join('·') + ' 0개' : '')
      + ' — 이 조합을 한 문장으로 정리한 내용이에요.</p>';
    html += '</section>';

    html += reportFoot();
    return html;
  }

  /* ============================================================
     HTML 조각 — 1,000원 내 10년 대운 풀이
     ============================================================ */
  var DW_TG = {
    0: { short: "내 힘으로 서는 시기", line: "내 힘으로 서는 10년 — 동료·친구와 나란히 서고 내 이름으로 결정할 일이 늘어요. 주도권 다툼만 조심하면 내 편이 가장 많이 생기는 시기예요.", act: "내 이름으로 한 가지는 끝까지 밀어붙이세요. 동업·공동명의는 문서로 남기세요." },
    1: { short: "경쟁이 붙는 시기", line: "경쟁이 붙는 10년 — 남과 견주며 치고 올라가는 힘이 세지는 대신, 돈이 새고 지출·동업·경쟁 이슈가 생기기 쉬워요.", act: "보증·동업·공동명의는 피하고, 통장을 나눠 지출을 관리하세요." },
    2: { short: "재능을 펼치는 시기", line: "재능과 표현이 밖으로 나오는 10년 — 좋아하는 걸 꾸준히 해서 먹고사는 쪽으로 연결되기 좋아요. 편안함에 미루지만 않으면 실력이 쌓여요.", act: "좋아하는 일을 꾸준히 해서 결과물로 남기세요 — 표현이 곧 돈이 돼요." },
    3: { short: "말과 재주로 주목받는 시기", line: "말과 재주로 주목받는 10년 — 재능이 빛나지만 말이 앞서 사람을 다치게 하기 쉬워요. 표현을 다듬으면 이름이 퍼지는 시기예요.", act: "옳은 말도 한 박자 늦추고, 다정한 말을 한 스푼 더 얹으세요." },
    4: { short: "기회가 넓게 퍼지는 시기", line: "기회와 사람이 넓게 흩어지는 10년 — 새 모임·새 일·이동이 많고 돈의 흐름이 커져요. 한 곳에 몰아주지 않으면 벌이와 지출이 함께 커져요.", act: "기회는 넓게 보되, 한 사람·한 일에 시간을 몰아주는 연습이 필요해요." },
    5: { short: "쌓아서 지키는 시기", line: "알뜰하게 쌓아 지키는 10년 — 현실 감각이 좋아지고 약속·계약·수입이 안정적으로 굴러가요. 결혼·내 집 같은 현실적인 안정을 만들기 좋은 시기예요.", act: "큰 지출은 하루 묵혀 결정하고, 약속·계약은 문서로 남기세요." },
    6: { short: "압박을 성장으로 바꾸는 시기", line: "압박과 변화를 성장으로 바꾸는 10년 — 책임·경쟁·이직 같은 압박이 크지만 그만큼 실력이 증명돼요. 끌림과 통제를 구분하는 게 핵심이에요.", act: "조임이 느껴지면 자리를 피하고, 조건은 세 번 확인하세요." },
    7: { short: "반듯하게 인정받는 시기", line: "반듯하게 인정받는 10년 — 승진·자격·공식 자리와 관계의 이름이 붙는 시기예요. 규칙과 책임이 늘어나는 대신 인정과 명예가 따라요.", act: "공식적인 자리에서 이름을 붙이세요. 책임은 나눌 수 있는 일은 나누세요." },
    8: { short: "생각이 깊어지는 시기", line: "생각이 깊어지고 배움이 쌓이는 10년 — 혼자만의 시간과 자격·공부·부업이 힘이 되는 시기예요. 생각이 꼬리를 물 때 결정을 미루지 않게 조심해요.", act: "배운 걸 하나만 골라 자격·결과물로 남기세요. 밤에는 결정하지 마세요." },
    9: { short: "배움과 보호가 들어오는 시기", line: "배움과 보호가 들어오는 10년 — 나를 지지해 주는 사람·조직·문서가 생기고, 자격·계약에 유리해요. 베푸는 만큼 돌아오는 시기예요.", act: "자격·계약·공부에 투자하고, 나를 도와준 사람에게 먼저 고마움을 표현하세요." }
  };
  var DW_GROUP = {
    bi: "동료·친구와의 관계와 자존심이 커지는 흐름",
    sik: "표현·재능이 밖으로 나오는 흐름",
    jae: "돈과 현실이 움직이는 흐름",
    gwan: "책임과 공식 자리가 붙는 흐름",
    in: "배움과 보호가 들어오는 흐름"
  };
  var DW_REL = {
    yuk: "일지 {b}와 육합 — 배우자 자리(내 중심)가 열리는 대운이라 관계·계약이 이름을 얻기 좋아요.",
    chung: "일지 {b}와 충 — 배우자 자리(내 중심)가 흔들리는 대운이라 이사·이직·관계 변화가 크게 올 수 있어요. 큰 결정은 한 박자 늦추세요.",
    hyeong: "일지 {b}와 형 — 사소한 마찰이 쌓이기 쉬워요. 말을 한 박자 늦추고 규칙을 문서로 남기세요.",
    pa: "일지 {b}와 파 — 약속·연락이 어긋나기 쉬우니 한 번 더 확인하세요.",
    hae: "일지 {b}와 해 — 서운함이 말로 안 나오고 새어 나와요. 추측 대신 확인하세요.",
    sam: "일지 {b}와 반합 — 같은 방향을 보는 사람과 가까워지고 일이 함께 굴러가요.",
    same: "일지와 같은 글자(복음) — 내 자아가 세지는 대운이에요. 고집이 아니라 소신으로 쓰세요.",
    none: "일지 {b}와 특별한 합·충은 없어요 — 평범하지만 무난하게 흐르는 10년이에요."
  };
  function tgGroupOf(tg) {
    if (tg === 0 || tg === 1) return "bi";
    if (tg === 2 || tg === 3) return "sik";
    if (tg === 4 || tg === 5) return "jae";
    if (tg === 6 || tg === 7) return "gwan";
    return "in";
  }
  function getDaewoon(res) {
    if (res && res.daewoon && res.daewoon.ok) return res.daewoon;
    if (window.YeonbunSaju && typeof window.YeonbunSaju.calcDaewoon === "function") {
      try { return window.YeonbunSaju.calcDaewoon(res); } catch (e) { return null; }
    }
    return null;
  }
  function dwRelLine(f, br) {
    var r = branchRel(f.dayBranch, br);
    return (DW_REL[r.kind] || DW_REL.none).replace("{b}", BRANCHES[f.dayBranch]);
  }
  function dwRowHtml(dw, x, isCur, isNext) {
    return '<article class="rp-dw-row' + (isCur ? ' is-current' : (isNext ? ' is-next' : '')) + '">'
      + '<div class="rp-dw-age"><b>' + x.startAge + '세</b><small>' + x.startYear + '~' + x.endYear + '</small></div>'
      + '<div class="rp-dw-body"><div class="rp-dw-top"><b class="rp-dw-gz">' + x.gz + ' <small>' + x.gzHanja + '</small></b>'
      + (isCur ? '<span class="rp-tag top">지금 이 대운</span>' : (isNext ? '<span class="rp-tag good">다음 대운</span>' : '')) + '</div>'
      + '<p class="rp-dw-tg">천간 ' + STEMS[x.stem] + ' = ' + TEN_GODS[x.stemTG] + ' · 지지 ' + BRANCHES[x.branch] + ' = ' + TEN_GODS[x.branchTG] + '</p>'
      + '<p class="rp-dw-line">' + (x.stemTG === x.branchTG ? TEN_GODS[x.branchTG] + '이 겹친 대운 — ' + DW_TG[x.branchTG].short : DW_TG[x.branchTG].short + ' — ' + DW_TG[x.stemTG].short) + '</p>'
      + '</div></article>';
  }
  function renderDaewoon1000(input, res, opts) {
    opts = opts || {};
    var f = buildFacts(res);
    var dw = getDaewoon(res);
    var dm = DAY[f.dayStem];
    var html = "";
    html += heroCard({ eyebrow: "천원복채 · 내 10년 대운 풀이", title: "내 10년<br>대운 풀이", sub: "복채 1,000원 · 순행·역행 · 대운수 · 10년마다 바뀌는 대운 타임라인", f: f, isSample: !!opts.isSample, isShared: !!opts.isShared, isTest: !!opts.isTest });
    html += sampleNote(opts);
    if (!dw || !dw.ok) {
      html += '<div class="rp-card"><p class="rp-p">대운을 계산하지 못했어요.</p></div>' + reportFoot();
      return html;
    }
    var cur = (dw.currentIndex >= 0 && dw.currentIndex < dw.list.length) ? dw.list[dw.currentIndex] : null;
    var dwEnded = !!dw.ended || dw.currentIndex >= dw.list.length;
    var next = dwEnded ? null : (cur ? (dw.list[dw.currentIndex + 1] || null) : dw.list[0]);

    html += '<p class="rp-tiny rp-dw-agenote">※ 대운 나이 (올해 연도 기준 · 만나이 ±1) — 해(year) 기준</p>';

    html += '<section class="rp-sec"><div class="rp-sum-grid">'
      + '<div class="rp-sum"><span>🔄 지금 대운</span><b>' + (cur ? cur.startAge + '세 ' + cur.gz + ' (' + cur.startYear + '~' + cur.endYear + ')' : dwEnded ? '계산 범위 이후' : '첫 대운 전') + '</b><small>' + dw.reason + '</small></div>'
      + '<div class="rp-sum"><span>⏭ 다음 전환</span><b>' + (next ? next.startYear + '년 · ' + next.startAge + '세 ' + next.gz : '—') + '</b><small>' + (next ? (cur ? '교운기 ' + next.startYear + '년 전후' : '첫 대운 시작') : '다음 구간 없음') + '</small></div>'
      + '<div class="rp-sum"><span>🧭 대운수</span><b>' + dw.daeunsu + '세부터 10년마다</b><small>' + dw.jieqi.name + ' ' + dw.days.toFixed(1) + '일 ÷ 3 = ' + dw.exactYears.toFixed(1) + '년</small></div>'
      + '</div></section>';

    /* 01 — 순행·역행과 대운수 */
    html += '<section class="rp-sec" id="rp-dw1">';
    html += secHead("01", "대운이 어떻게 흐르나 — 순행·역행과 대운수", "연간 음양 + 성별 → 방향, 출생~절입 거리 ÷ 3 = 대운수", 0);
    html += '<div class="rp-card">'
      + '<p class="rp-p"><b>방향 — </b>' + dw.reason + '. ' + (dw.forward
        ? '월주 ' + f.monthGZ + '에서 60갑자 <b>다음 칸</b>씩 나아가요.'
        : '월주 ' + f.monthGZ + '에서 60갑자 <b>이전 칸</b>씩 거슬러 가요.') + '</p>'
      + '<p class="rp-p"><b>대운수 — </b>출생 시각' + (f.hasHour ? '' : '(시간을 몰라 정오 기준)') + '에서 ' + (dw.forward ? '다음' : '직전') + ' 절입인 <b>' + dw.jieqi.name + '</b>(' + dw.jieqi.text + ' KST)까지 <b>' + dw.days.toFixed(2) + '일</b>. 사흘을 1년으로 치니 ÷ 3 = <b>' + dw.exactYears.toFixed(2) + '년</b> → 반올림해 <b>대운수 ' + dw.daeunsu + '세</b>. '
      + dw.daeunsu + '세부터 10년마다 대운이 바뀌어요.</p>'
      + '<p class="rp-p"><b>절입 기준 — </b>입춘·경칩·청명처럼 달을 여는 열두 절(節)만 써요. 태양 황경이 15°·30° 경계를 지나는 순간을 황경식으로 다시 풀어 분 단위로 계산했어요.</p>'
      + '<p class="rp-fact">🔎 연간 ' + STEMS[f.yearStem] + '(' + (dw.yangYear ? '양간' : '음간') + ') · ' + (f.gender === 'm' ? '남성' : '여성') + ' → ' + (dw.forward ? '순행' : '역행') + ' · 월주 ' + f.monthGZ + ' → 첫 대운 ' + dw.list[0].gz + '</p>'
      + (f.hasHour ? '' : '<p class="rp-tiny">태어난 시간을 몰라 정오 기준으로 계산했어요. 실제 출생 시각에 따라 대운수가 1세 정도 달라질 수 있어요.</p>')
      + '</div>';
    html += '</section>';

    /* 02 — 10년 대운 타임라인 */
    html += '<section class="rp-sec" id="rp-dw2">';
    html += secHead("02", "10년 대운 타임라인", "태어난 해 + 대운수부터 10년마다 · 지금 이 대운 표시", 0);
    html += '<div class="rp-dw-list">';
    dw.list.forEach(function (x) {
      html += dwRowHtml(dw, x, x.n === dw.currentIndex, !!cur && x.n === dw.currentIndex + 1);
    });
    html += '</div>';
    html += '<p class="rp-tiny">대운 나이는 올해 연도에서 태어난 해를 뺀 기준이에요.</p>';
    html += '</section>';

    /* 03 — 지금 나의 대운 */
    html += '<section class="rp-sec" id="rp-dw3">';
    if (cur) {
      html += secHead("03", "지금 나의 대운 — " + cur.gz, cur.startAge + "세~" + cur.endAge + "세 (" + cur.startYear + "~" + cur.endYear + "년)", 0);
      html += '<div class="rp-card rp-dw-now">'
        + '<div class="rp-dw-nowhead"><span class="rp-dw-nowgz">' + cur.gz + '</span><div><b>' + TEN_GODS[cur.stemTG] + ' · ' + TEN_GODS[cur.branchTG] + '</b><small>천간 ' + STEMS[cur.stem] + '(' + ELEMS[STEM_ELEM[cur.stem]] + ') · 지지 ' + BRANCHES[cur.branch] + '(' + ELEMS[BRANCH_ELEM[cur.branch]] + ')</small></div></div>'
        + '<p class="rp-p"><b>천간 ' + STEMS[cur.stem] + ' = ' + TEN_GODS[cur.stemTG] + ' — </b>' + DW_TG[cur.stemTG].line + '</p>'
        + '<p class="rp-p"><b>지지 ' + BRANCHES[cur.branch] + ' = ' + TEN_GODS[cur.branchTG] + ' — </b>' + DW_TG[cur.branchTG].line + '</p>'
        + '<p class="rp-p"><b>일주와의 관계 — </b>' + dwRelLine(f, cur.branch) + '</p>'
        + '<p class="rp-fact">🔎 ' + DW_GROUP[tgGroupOf(cur.branchTG)] + ' — 지지가 이 대운의 중심이에요. 10년 중 앞 5년은 천간, 뒤 5년은 지지의 결이 더 세게 와요.</p>'
        + '<p class="rp-act">→ ' + DW_TG[cur.branchTG].act + '</p>'
        + '</div>';
    } else if (dwEnded) {
      var dwLast = dw.list[dw.list.length - 1];
      html += secHead("03", "대운 계산 범위 이후", "마지막 구간 " + dwLast.startYear + "~" + dwLast.endYear + "년", 0);
      html += '<div class="rp-card"><p class="rp-p">계산된 마지막 대운(' + dwLast.gz + ', ' + dwLast.startYear + '~' + dwLast.endYear + '년)이 이미 지나, 지금 구간을 현재 대운으로 표시하지 않아요.</p></div>';
    } else {
      html += secHead("03", "첫 대운 전 — 월주의 기운", "아직 첫 10년 대운이 시작되기 전이에요", 0);
      html += '<div class="rp-card"><p class="rp-p">' + dw.list[0].startYear + '년 ' + dw.list[0].startAge + '세에 ' + dw.list[0].gz + ' 대운이 시작돼요. 그 전까지는 월주 ' + f.monthGZ + '(' + TEN_GODS[f.monthTG] + ')의 기운으로 봐요.</p>'
        + '<p class="rp-act">→ ' + DW_TG[dw.list[0].branchTG].act + '</p></div>';
    }
    html += '</section>';

    /* 04 — 다음 대운 미리보기 */
    html += '<section class="rp-sec" id="rp-dw4">';
    if (next) {
      html += secHead("04", "다음 대운 미리보기 — " + next.gz, next.startYear + "년 · " + next.startAge + "세부터", 0);
      html += '<div class="rp-card">'
        + '<p class="rp-p"><b>' + next.startYear + '년(' + next.startAge + '세)</b>에 ' + next.gz + ' 대운으로 바뀌어요. 천간 ' + STEMS[next.stem] + ' = ' + TEN_GODS[next.stemTG] + ' · 지지 ' + BRANCHES[next.branch] + ' = ' + TEN_GODS[next.branchTG] + '.</p>'
        + '<p class="rp-p">' + DW_TG[next.stemTG].line + '</p>'
        + '<p class="rp-p">' + DW_TG[next.branchTG].line + '</p>'
        + '<p class="rp-p"><b>전환 준비 — </b>교운기(전환 전후 1~2년)에는 이사·이직·관계 변화가 몰리기 쉬워요. ' + next.startYear + '년 전후에는 큰 결정을 한 박자 늦추고, ' + (next.startYear - 1) + '년에 미리 정리해 두면 좋아요.</p>'
        + '<p class="rp-act">→ ' + DW_TG[next.branchTG].act + '</p>'
        + '</div>';
    }
    html += '</section>';

    /* 05 — 한 줄 처방 */
    html += '<section class="rp-sec" id="rp-dw5">';
    html += secHead("05", "내 일주 기준 대운 정리", f.dayGZ + "(" + f.dayGZH + ")일주 · " + dm.name, 0);
    var rx = cur
      ? DW_TG[cur.branchTG].act + " " + dm.name + " 일간에게는 " + DW_TG[cur.stemTG].short + " 흐름이 먼저 보여요."
      : DW_TG[dw.list[0].branchTG].act;
    html += '<div class="rp-rx"><span class="rp-rx-tag">' + f.dayGZ + '(' + f.dayGZH + ')일주 · ' + (cur ? cur.gz + ' 대운' : '첫 대운') + ' 정리</span><b>' + rx + '</b></div>';
    html += '</section>';

    html += reportFoot();
    return html;
  }

  /* ============================================================
     HTML 조각 — 1,000원 연애·결혼 집중 풀이
     ============================================================ */
  function ideal2027Text(f) {
    var s = f.y27StemTG, b = f.y27BranchTG;
    var ps = isPartnerTG(f.gender, s), pb = isPartnerTG(f.gender, b);
    if (ps || pb) {
      var tg = ps ? s : b;
      return "2027년엔 " + TEN_GODS[tg] + "이 직접 들어와요 — " + PARTNER_YEAR_TONE[tg] + " 사람에게 올해 유난히 약해져요.";
    }
    return "2027년엔 " + TEN_GODS[s] + "·" + TEN_GODS[b] + "이 들어와요 — 인연 별이 직접 오는 해는 아니라서, 소개·모임에서 직접 만든 자리가 더 오래가요.";
  }
  function sitSoum(f, bm, dm, mt) {
    var t1 = bm.list[bm.top[0] - 1];
    return "당신은 " + dm.key + " — 마음이 움직이면 확인부터 받고 싶어져요. 그런데 상대는 당신의 ‘" + mt.title + "’ 기운에 ‘관심 없나’ 오해하기 쉬워요. 썸이 시작된 지 2주가 넘었는데 애매하다면, ‘우리 다음에 뭐 해?’처럼 가벼운 한 문장을 먼저 던지세요. 답이 빠지면 그게 답이에요. 2027년에는 " + t1.m + "월(" + t1.name + ")에 그 답이 가장 빨리 돌아와요.";
  }
  function sitYeonin(f, bm, y27) {
    var w1 = bm.list[bm.warn[0] - 1], w2 = bm.list[bm.warn[1] - 1];
    return "연인이라면 2027년엔 " + y27.love + " 고비는 " + w1.m + "월(" + w1.name + ")과 " + w2.m + "월(" + w2.name + ") — " + cautionFixes(f, w1)[0] + " 관계를 오래 데려가는 한 줄은 " + y27.rx;
  }
  function sitMarried(f, bm, y27) {
    var w1 = bm.list[bm.warn[0] - 1], t1 = bm.list[bm.top[0] - 1], t2 = bm.list[bm.top[1] - 1];
    return "기혼(혼인한)이라면 — 2027년엔 " + y27.love + " 돈·집안 문제는 " + bm.moneyTop.m + "월에 함께 의논하세요. 배우자에게는 이 한 줄을 먼저 지키세요 — " + y27.rx + " 그리고 " + w1.m + "월엔 가계부·일정을 서로 확인하고, " + t1.m + "월·" + t2.m + "월엔 둘만의 시간을 먼저 박아두세요.";
  }
  function marriageSignalHtml(f, bm) {
    var yuks = bm.list.filter(function (x) { return x.rel.kind === "yuk"; });
    var chosen = [];
    function push(x) { if (x && !inArr(chosen, x.m)) chosen.push(x.m); }
    yuks.forEach(push);
    bm.top.forEach(function (mm) { push(bm.list[mm - 1]); });
    bm.cheonulMonths.forEach(push);
    chosen.sort(function (a, b) { return a - b; });
    var chips = chosen.map(function (mm) {
      var x = bm.list[mm - 1];
      return '<span class="chip">' + x.m + '월 ' + x.name + '</span>';
    }).join("");
    var out = '<p class="rp-p"><b>결혼·약속 이야기가 나오기 쉬운 달</b></p><div class="rp-signal-chips">' + chips + '</div>';
    if (yuks.length) {
      out += '<p class="rp-p">특히 ' + yuks.map(function (x) { return x.m + '월(' + x.name + ')'; }).join("·") + ' — 배우자 자리와 육합이 들어오는 달이라 소개·상견례·약속·동거 같은 ‘이름 붙는 일’이 나오기 쉬워요.</p>';
    } else {
      out += '<p class="rp-p">배우자 자리와 직접 합이 들어오는 달은 없어요 — 대신 ' + bm.top.map(function (mm) { return mm + '월'; }).join("·") + '에 인연 별이 직접 들어와 새 만남이 시작돼요.</p>';
    }
    out += '<p class="rp-p">' + relWith2027(f) + '</p>';
    if (f.cheonul2027) out += '<p class="rp-p">2027 미(未)는 천을귀인이기도 해요 — 소개로 만난 사람이 결혼까지 가는 해예요.</p>';
    out += '<p class="rp-tiny">시기 신호일 뿐, 결혼 여부를 정하는 건 두 사람이에요.</p>';
    return out;
  }

  function renderLove1000(input, res, opts) {
    opts = opts || {};
    var f = buildFacts(res);
    var bm = buildMonths(f);
    var dm = DAY[f.dayStem], mt = MTG[f.monthTG], y27 = Y27[f.dayStem];
    var t1 = bm.list[bm.top[0] - 1], t2 = bm.list[bm.top[1] - 1];
    var w1 = bm.list[bm.warn[0] - 1], w2 = bm.list[bm.warn[1] - 1];
    var routes = buildRoutes(f, bm);
    var html = "";

    html += heroCard({ eyebrow: "천원복채 · 연애·결혼 집중 풀이", title: "연애·결혼<br>집중 풀이", sub: "복채 1,000원 · 내 연애 패턴 · 2027 이상형과 만남 경로 · 상황별 조언 · 갈등과 화해법", f: f, isSample: !!opts.isSample, isShared: !!opts.isShared, isTest: !!opts.isTest });
    html += sampleNote(opts);

    /* 01 — 내 연애 패턴 */
    html += '<section class="rp-sec" id="rp-l1">';
    html += secHead("01", "내 연애 패턴 — 장점과 반복되는 망하는 패턴", "무료 화면보다 한 단계 깊게", 0);
    html += '<div class="two-face">'
      + '<div class="face good"><span class="face-tag">✓ 끌리는 점</span><p>' + dm.good + '</p></div>'
      + '<div class="face shadow"><span class="face-tag">⟳ 반복해서 무너지는 패턴</span><p>' + dm.shadow + '</p></div>'
      + '</div>';
    html += '<p class="rp-fact">🔎 일간 ' + dm.name + ' · 월지 ' + TEN_GODS[f.monthTG] + ' · 일지 ' + TEN_GODS[f.dayTG] + ' · ' + ELEMS[f.strongest] + ' ' + f.counts[f.strongest] + '개'
      + (f.missing.length ? ' · ' + f.missing.map(function (e) { return ELEMS[e]; }).join('·') + ' 0개' : '') + ' — 이 조합이 당신만의 패턴을 만들어요.</p>';
    html += '</section>';

    /* 02 — 망하는 패턴 3단 콤보 */
    html += '<section class="rp-sec" id="rp-l2">';
    html += secHead("02", "반복되는 망하는 패턴 — 3단 콤보", "트리거 → 방어기제 → 결과", 0);
    html += '<div class="rp-steps">'
      + '<div class="rp-step"><span class="rp-step-no">STEP 1 · 트리거</span><p>' + mt.scene + '</p></div>'
      + '<div class="rp-step"><span class="rp-step-no">STEP 2 · 방어기제</span><p>' + dm.shadow + '</p></div>'
      + '<div class="rp-step"><span class="rp-step-no">STEP 3 · 결과</span><p>' + ILJI[f.dayTG] + '</p></div>'
      + '</div>';
    html += '<p class="rp-fact">🔎 일간 ' + dm.name + ' + 월지 ' + TEN_GODS[f.monthTG] + ' + 일지 ' + TEN_GODS[f.dayTG] + ' — 이 3단 콤보는 당신에게만 나오는 조합이에요.</p>';
    html += '</section>';

    /* 03 — 2027 이상형 */
    html += '<section class="rp-sec" id="rp-l3">';
    html += secHead("03", "2027 이상형 — 어떤 사람이 올해 문을 두드리는가", "인연 별 오행 + 빈칸 + 2027 십성", 0);
    html += '<div class="rp-card">'
      + '<h3 class="rp-h3">외형·분위기 — ' + ELEMS[f.partnerElem] + ' 기운의 사람</h3>'
      + '<p class="rp-p">' + ELEM_PARTNER[f.partnerElem] + '</p>'
      + (f.missing.length
        ? '<p class="rp-p"><b>특히 끌리는 결 — </b>당신에게 없는 ' + ELEMS[f.missing[0]] + ' 기운을 가진 사람. ' + ELEM_PARTNER[f.missing[0]] + '</p>'
        : '<p class="rp-p"><b>오행이 다 있어요 — </b>어느 한쪽에 치우치지 않은 사람이 편해요. 대신 가장 강한 ' + ELEMS[f.strongest] + ' 기운이 넘치는 사람과는 부딪히기 쉬워요.</p>')
      + '<p class="rp-p">' + ideal2027Text(f) + '</p>'
      + '<p class="rp-fact">🔎 당신에게 인연 별은 ' + (f.gender === 'f' ? '관성(나를 극하는 기운 = ' + ELEMS[f.partnerElem] + ')' : '재성(내가 극하는 기운 = ' + ELEMS[f.partnerElem] + ')') + ' — 그래서 ' + ELEMS[f.partnerElem] + ' 기운의 사람에게 마음이 가요.</p>'
      + '</div>';
    html += '</section>';

    /* 04 — 만남 경로 TOP 2 */
    html += '<section class="rp-sec" id="rp-l4">';
    html += secHead("04", "만남 경로 항목", "직장 · 소개 · 모임 · 온라인", 0);
    var r1t = ROUTES[routes[0].key].t, r2t = ROUTES[routes[1].key].t;
    html += '<p class="rp-lead">2027년 인연은 어디서 시작될까요? 달력·십성·오행을 겹쳐 계산하면 <b>' + r1t + '</b>' + (hasJong(r1t) ? '이' : '가') + ' 1순위, <b>' + r2t + '</b>' + (hasJong(r2t) ? '이' : '가') + ' 2순위예요.</p>';
    routes.slice(0, 2).forEach(function (r, i) {
      html += '<article class="rp-route-card">'
        + '<div class="rp-top-head"><span class="rp-rank">' + (i === 0 ? "1순위" : "2순위") + '</span><div><b class="rp-top-m">' + ROUTES[r.key].t + '</b><span class="rp-top-gz">' + ROUTES[r.key].d + '</span></div></div>'
        + '<p class="rp-p">' + r.why + '</p>'
        + '</article>';
    });
    html += '</section>';

    /* 05 — 상황별 조언 */
    html += '<section class="rp-sec" id="rp-l5">';
    html += secHead("05", "상황별 조언 — 썸 · 연인 · 기혼", "지금 내 자리에 맞는 한 단락만 읽어도 돼요", 0);
    html += '<article class="rp-card rp-sit"><h3 class="rp-h3">💬 썸 — 아직 아닌 사이</h3><p class="rp-p">' + sitSoum(f, bm, dm, mt) + '</p></article>';
    html += '<article class="rp-card rp-sit"><h3 class="rp-h3">💞 연인 — 만나고 있는 사이</h3><p class="rp-p">' + sitYeonin(f, bm, y27) + '</p></article>';
    html += '<article class="rp-card rp-sit"><h3 class="rp-h3">💍 기혼 — 결혼한 사이</h3><p class="rp-p">' + sitMarried(f, bm, y27) + '</p></article>';
    html += '</section>';

    /* 06 — 2027 결혼·약속 시그널 */
    html += '<section class="rp-sec" id="rp-l6">';
    html += secHead("06", "2027 결혼·약속 시그널", "배우자 자리 합 · 인연 별 · 천을귀인", 0);
    html += '<div class="rp-card">' + marriageSignalHtml(f, bm) + '</div>';
    html += '</section>';

    /* 07 — 갈등 시기와 화해법 */
    html += '<section class="rp-sec" id="rp-l7">';
    html += secHead("07", "올해 갈등 시기와 화해법", "가장 부딪히는 두 달 + 풀리는 방식", 0);
    html += '<p class="rp-lead">2027년 갈등이 가장 잘 터지는 때는 <b>' + w1.m + '월(' + w1.name + ', ' + w1.range + ')</b>과 <b>' + w2.m + '월(' + w2.name + ', ' + w2.range + ')</b>이에요.</p>';
    [w1, w2].forEach(function (x, i) {
      html += '<div class="rp-warn-mini"><b>' + x.m + '월 · ' + x.name + '</b><span>' + cautionReason(f, x) + '</span>'
        + '<ul class="rp-bullets">' + cautionFixes(f, x).slice(0, 2).map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></div>';
    });
    html += '<div class="rp-card">'
      + '<h3 class="rp-h3">화해법 — ' + dm.name + (hasJong(dm.name) ? '이' : '가') + ' 풀리는 방식</h3>'
      + '<p class="rp-p">' + RECONCILE[f.dayMasterElem] + '</p>'
      + '<p class="rp-p"><b>그리고 </b>' + y27.rx + '</p>'
      + '<div class="rp-script"><b>갈등이 오면 쓰는 3단 스크립트</b><ol>'
      + '<li><b>사실</b> — “오늘 네가 ~했을 때”</li>'
      + '<li><b>감정</b> — “나는 ~해서 서운했어”</li>'
      + '<li><b>요청</b> — “다음엔 ~해줘”</li>'
      + '</ol></div></div>';
    html += '</section>';

    /* 08 — 마지막 한 줄 */
    html += '<section class="rp-sec" id="rp-l8">';
    html += secHead("08", "마지막 한 줄", f.dayGZ + "(" + f.dayGZH + ")일주 · " + dm.name, 0);
    html += '<div class="rp-rx"><span class="rp-rx-tag">연애·결혼 정리</span><b>' + oneLineRx(f) + '</b></div>';
    html += '</section>';

    html += reportFoot();
    return html;
  }

  /* ============================================================
     HTML 조각 — 1,000원 2인 궁합 정밀 리포트
     ============================================================ */
  function coupleHeroCard(fA, fB, opts) {
    opts = opts || {};
    return '<section class="rp-hero' + (opts.isSample ? ' is-sample' : '') + '">'
      + ribbonHtml(opts)
      + '<p class="rp-hero-eyebrow">천원복채 · 2인 궁합 정밀 리포트</p>'
      + '<h1 class="rp-hero-title">두 사람,<br>어디까지 맞을까?</h1>'
      + '<p class="rp-hero-sub">오행 상생·상극 · 일주 합·충 · 2027 관계 흐름 · 싸움 포인트와 사용설명서</p>'
      + '<div class="rp-pair">'
      + '<div class="rp-pair-p"><span>A</span><b>' + fmtSolar(fA) + ' · ' + (fA.gender === 'm' ? '남성' : '여성') + '</b><small>' + fA.dayGZ + '(' + fA.dayGZH + ')일주 · ' + DAY[fA.dayStem].name + '</small></div>'
      + '<div class="rp-pair-x">×</div>'
      + '<div class="rp-pair-p"><span>B</span>' + (fB
        ? '<b>' + fmtSolar(fB) + ' · ' + (fB.gender === 'm' ? '남성' : '여성') + '</b><small>' + fB.dayGZ + '(' + fB.dayGZH + ')일주 · ' + DAY[fB.dayStem].name + '</small>'
        : '<b>생년월일 입력 전</b><small>아래 B 칸에 넣어 주세요</small>') + '</div>'
      + '</div></section>';
  }
  /* 생년월일 기본값 없음 — 년/월/일 placeholder만 두고, 제출 시 검증한다 (A·B 공통)
     양력/음력 토글 + 음력일 때 윤달 체크를 함께 둔다(2026-12-29: 음력 입력이 양력으로 재계산되던 버그 수정) */
  function personBlock(key, label, inp) {
    inp = inp || {};
    var cal = inp.calendar === "lunar" ? "lunar" : "solar";
    var y = (inp.y === "" || inp.y == null) ? 0 : Number(inp.y);
    var m = (inp.m === "" || inp.m == null) ? 0 : Number(inp.m);
    var d = (inp.d === "" || inp.d == null) ? 0 : Number(inp.d);
    y = (y >= 1900 && y <= 2026) ? y : 0;
    m = (m >= 1 && m <= 12) ? m : 0;
    var years = '<option value=""' + (!y ? ' selected' : '') + '>년</option>', yy;
    for (yy = 2026; yy >= 1900; yy--) years += '<option value="' + yy + '"' + (yy === y ? ' selected' : '') + '>' + yy + '</option>';
    var months = '<option value=""' + (!m ? ' selected' : '') + '>월</option>', mm;
    for (mm = 1; mm <= 12; mm++) months += '<option value="' + mm + '"' + (mm === m ? ' selected' : '') + '>' + mm + '월</option>';
    var maxD = (y && m) ? new Date(y, m, 0).getDate() : 0;
    var days = '<option value=""' + (!d ? ' selected' : '') + '>일</option>', dd;
    if (maxD) for (dd = 1; dd <= maxD; dd++) days += '<option value="' + dd + '"' + (dd === Math.min(d || 0, maxD) ? ' selected' : '') + '>' + dd + '일</option>';
    var hours = "";
    HOUR_OPTS.forEach(function (h) {
      hours += '<option value="' + h.v + '"' + (String(inp.hour == null ? "" : inp.hour) === h.v ? ' selected' : '') + '>' + h.l + '</option>';
    });
    var g = '<option value="f"' + (inp.gender !== 'm' ? ' selected' : '') + '>여성</option>'
      + '<option value="m"' + (inp.gender === 'm' ? ' selected' : '') + '>남성</option>';
    return '<div class="rp-person" data-person="' + key + '">'
      + '<div class="rp-person-tag"><b>' + label + '</b></div>'
      + '<div class="rp-cal-row">'
      + '<div class="rp-cal-seg" role="group" aria-label="양력 음력 선택">'
      + '<button type="button" class="rp-cal-btn' + (cal === 'solar' ? ' is-active' : '') + '" data-rp-cal="solar" aria-pressed="' + (cal === 'solar' ? 'true' : 'false') + '">양력</button>'
      + '<button type="button" class="rp-cal-btn' + (cal === 'lunar' ? ' is-active' : '') + '" data-rp-cal="lunar" aria-pressed="' + (cal === 'lunar' ? 'true' : 'false') + '">음력</button>'
      + '</div>'
      + '<label class="rp-leap-wrap' + (cal === 'lunar' ? '' : ' is-hidden') + '"><input type="checkbox" data-rp-f="leap"' + (inp.leap ? ' checked' : '') + '> 윤달</label>'
      + '</div>'
      + '<div class="rp-date-row">'
      + '<select data-rp-f="y" aria-label="태어난 해" aria-describedby="rp-couple-error">' + years + '</select>'
      + '<select data-rp-f="m" aria-label="태어난 달" aria-describedby="rp-couple-error">' + months + '</select>'
      + '<select data-rp-f="d" aria-label="태어난 일" aria-describedby="rp-couple-error">' + days + '</select>'
      + '</div>'
      + '<div class="rp-opt-row">'
      + '<select data-rp-f="hour" aria-label="태어난 시간">' + hours + '</select>'
      + '<select data-rp-f="gender" aria-label="성별">' + g + '</select>'
      + '</div>'
      + '</div>';
  }
  function coupleFormHtml(inputA, inputB, errMsg) {
    return '<section class="rp-card rp-couple-form" id="rp-couple-form">'
      + '<h3 class="rp-h3">두 사람 생년월일</h3>'
      + '<p class="rp-tiny">양력·음력은 각자 골라 주세요 · 바꿔서 [궁합 다시 보기]를 누르면 이 리포트 전체가 그 사주로 다시 계산돼요.</p>'
      + personBlock("a", "A · 내 사주", inputA)
      + personBlock("b", "B · 상대 사주", inputB)
      + (errMsg ? '<p class="rp-error" id="rp-couple-error" role="alert">⚠ ' + esc(errMsg) + '</p>' : '')
      + '<button type="button" class="cta-primary rp-couple-go" data-rp-couple-go>궁합 다시 보기 →</button>'
      + '</section>';
  }
  function personMini(f, label) {
    return '<div class="rp-mini"><span>' + label + '</span><b>' + f.dayGZ + '(' + f.dayGZH + ')일주 · ' + DAY[f.dayStem].name + '</b>'
      + '<p>월지 ' + TEN_GODS[f.monthTG] + ' · 일지 ' + TEN_GODS[f.dayTG] + ' · 2027 ' + TEN_GODS[f.y27StemTG] + '·' + TEN_GODS[f.y27BranchTG] + '</p>'
      + '<p class="rp-mini-elems">' + ELEMS.map(function (e, i) { return e + ' ' + f.counts[i]; }).join(' · ') + '</p></div>';
  }
  function coupleScoreHtml(fA, fB, c) {
    var elemChip = c.elemCode === 'a_to_b' ? 'A가 B를 살림(상생)' : c.elemCode === 'b_to_a' ? 'B가 A를 살림(상생)' : c.elemCode === 'same' ? '오행 동일' : c.elemCode === 'a_ke_b' ? 'A가 B를 누름(상극)' : 'B가 A를 누름(상극)';
    var stemChip = c.stemCode === 'hap' ? '일간 천간합' : c.stemCode === 'chung' ? '일간 천간충' : c.stemCode === 'same' ? '일간 동일' : '일간 무관계';
    var brChip = '일지 ' + BRANCHES[fA.dayBranch] + BRANCHES[fB.dayBranch] + ' ' + REL_LABEL[c.branchKind];
    return '<section class="rp-card rp-score-card" id="rp-score-card">'
      + '<div class="rp-score">'
      + '<div class="rp-score-ring" style="--p:' + c.score + '"><div class="rp-score-in"><b>' + c.score + '</b><span>점</span></div></div>'
      + '<div class="rp-score-txt"><span class="rp-grade">' + c.grade.label + '</span><p>' + c.grade.note + '</p>'
      + '<div class="rp-score-tags"><span class="chip">' + elemChip + '</span><span class="chip">' + stemChip + '</span><span class="chip">' + brChip + '</span></div></div>'
      + '</div></section>';
  }

  function renderCoupleBody(fA, fB, opts) {
    opts = opts || {};
    var c = coupleCore(fA, fB);
    var cm = combinedMonths(buildMonths(fA), buildMonths(fB));
    var html = "";
    html += coupleScoreHtml(fA, fB, c);
    html += '<div class="rp-two-cards">' + personMini(fA, "A · 내 사주") + personMini(fB, "B · 상대 사주") + '</div>';

    html += '<section class="rp-sec" id="rp-c1">';
    html += secHead("01", "오행 상생·상극 — 누가 누구를 살리나", "일간 오행 · 빈칸 채우기 · 과다 겹침", 0);
    html += '<div class="rp-card"><div class="rp-quote">' + c.elem.text + '</div>'
      + '<p class="rp-p"><b>빈칸 채우기 — </b>' + c.complementText + '</p>'
      + '<p class="rp-p"><b>겹치는 기운 — </b>' + c.overlapText + '</p></div>';
    html += '</section>';

    html += '<section class="rp-sec" id="rp-c2">';
    html += secHead("02", "일주 합·충 — 끌림과 부딪힘의 지도", "천간(일간) + 지지(일지) + 숨은 부딪힘", 0);
    html += '<div class="rp-card">'
      + '<p class="rp-p"><b>일간 ' + STEMS[fA.dayStem] + ' · ' + STEMS[fB.dayStem] + ' — </b>' + c.stemRelText + '</p>'
      + '<p class="rp-p"><b>일지 ' + BRANCHES[fA.dayBranch] + ' · ' + BRANCHES[fB.dayBranch] + ' — </b>' + c.branchRelText + '</p>'
      + (c.hiddenClash
        ? '<p class="rp-fact">🔎 숨은 부딪힘 — ' + c.hiddenClash + '</p>'
        : '<p class="rp-fact">🔎 일지·월지·년지 사이에 숨은 충·형은 없어요 — 큰 지뢰는 없지만, 애정 표현을 안 하면 ‘룸메이트’처럼 흐를 수 있어요.</p>')
      + '</div>';
    html += '</section>';

    html += '<section class="rp-sec" id="rp-c3">';
    html += secHead("03", "서로에게 어떤 존재인가", "십성으로 보는 두 사람의 역할", 0);
    html += '<div class="rp-two-cards">'
      + '<div class="rp-mini"><span>A가 보는 B</span><b>' + TEN_GODS[c.tgAB] + '</b><p>' + TG_FOR_OTHER[c.tgAB] + '</p>' + (isPartnerTG(fA.gender, c.tgAB) ? '<p class="rp-mini-hi">A의 배우자 별 — 이상형에 가까운 자리</p>' : '') + '</div>'
      + '<div class="rp-mini"><span>B가 보는 A</span><b>' + TEN_GODS[c.tgBA] + '</b><p>' + TG_FOR_OTHER[c.tgBA] + '</p>' + (isPartnerTG(fB.gender, c.tgBA) ? '<p class="rp-mini-hi">B의 배우자 별 — 이상형에 가까운 자리</p>' : '') + '</div>'
      + '</div>';
    html += '</section>';

    html += '<section class="rp-sec" id="rp-c4">';
    html += secHead("04", "2027년 두 사람 관계 흐름", "정미년이 각자에게 들어오는 방식 + 함께 좋은 달", 0);
    html += '<div class="rp-card">'
      + '<p class="rp-p"><b>A · ' + TEN_GODS[fA.y27StemTG] + '·' + TEN_GODS[fA.y27BranchTG] + '</b> — ' + Y27[fA.dayStem].love + '</p>'
      + '<p class="rp-p"><b>B · ' + TEN_GODS[fB.y27StemTG] + '·' + TEN_GODS[fB.y27BranchTG] + '</b> — ' + Y27[fB.dayStem].love + '</p>'
      + '<p class="rp-fact">🔎 ' + c.yearPairText + '</p>'
      + '</div>';
    html += '<div class="rp-card"><h3 class="rp-h3">2027년 함께 좋은 달 · 조심할 달</h3>'
      + '<p class="rp-p"><b>함께 움직이면 좋은 달</b> ' + cm.top.map(function (x) { return '<span class="chip">' + x.m + '월 ' + x.name + '</span>'; }).join(" ") + '</p>'
      + '<p class="rp-p">이 달들은 두 사람의 인연 기운이 같이 올라와요 — 소개·여행·큰 약속·관계의 한 단계를 잡기 좋아요.</p>'
      + '<p class="rp-p"><b>둘 다 예민해지기 쉬운 달</b> ' + cm.warn.map(function (x) { return '<span class="chip">' + x.m + '월 ' + x.name + '</span>'; }).join(" ") + '</p>'
      + '<p class="rp-p">' + combinedWarnText(cm.warn) + ' 이 달엔 큰 결정을 피하고 각자 혼자 있는 시간을 허락해 주세요.</p>'
      + '</div>';
    html += '</section>';

    html += '<section class="rp-sec" id="rp-c5">';
    html += secHead("05", "싸움 포인트 — 여기서 터져요", "두 사람의 트리거 + 합충 + 2027", 0);
    html += '<div class="rp-card"><ul class="rp-bullets rp-fight">'
      + '<li><b>① 트리거 — </b>A는 ' + TRIGGER[fA.dayStem] + ', B는 ' + TRIGGER[fB.dayStem] + '. 이 두 개가 같은 날 겹치면 싸움의 8할이에요.</li>'
      + '<li><b>② 일지 ' + BRANCHES[fA.dayBranch] + '·' + BRANCHES[fB.dayBranch] + ' ' + REL_LABEL[c.branchKind] + ' — </b>' + c.branchRelText + '</li>'
      + (c.hiddenClash ? '<li><b>③ 숨은 부딪힘 — </b>' + c.hiddenClash + '</li>' : '')
      + '<li><b>' + (c.hiddenClash ? '④' : '③') + ' 2027년 — </b>' + cm.warn.map(function (x) { return x.m + '월'; }).join("·") + '이 가장 예민해요. 이 달엔 ‘지금 화난 게 맞는지’를 하루 묵혀서 확인하세요.</li>'
      + '</ul></div>';
    html += '</section>';

    html += '<section class="rp-sec" id="rp-c6">';
    html += secHead("06", "오래 가는 사용설명서", "A 설명서 · B 설명서 · 둘만의 규칙 3개", 0);
    html += '<div class="rp-card"><h3 class="rp-h3">A 사용설명서 — ' + DAY[fA.dayStem].img + '</h3><ul class="rp-bullets">'
      + '<li>' + CARE[fA.dayStem] + '</li>'
      + '<li><b>풀리는 말 — </b>' + MTG[fA.monthTG].fix + '</li>'
      + '<li><b>2027년 한 줄 — </b>' + Y27[fA.dayStem].rx + '</li></ul></div>';
    html += '<div class="rp-card"><h3 class="rp-h3">B 사용설명서 — ' + DAY[fB.dayStem].img + '</h3><ul class="rp-bullets">'
      + '<li>' + CARE[fB.dayStem] + '</li>'
      + '<li><b>풀리는 말 — </b>' + MTG[fB.monthTG].fix + '</li>'
      + '<li><b>2027년 한 줄 — </b>' + Y27[fB.dayStem].rx + '</li></ul></div>';
    html += '<div class="rp-card rp-rules"><h3 class="rp-h3">둘만의 규칙 3개</h3><ol>'
      + '<li><b>화해법 — </b>' + c.topFix + '</li>'
      + '<li><b>돈·약속 — </b>매달 첫 주 15분 ‘통장·일정 점검’을 함께. ' + cm.warn[0].m + '월처럼 예민한 달엔 큰 지출·계약을 함께 확인.</li>'
      + '<li><b>2027년 — </b>' + cm.top[0].m + '월엔 둘만의 시간을 먼저 박아두고, ' + cm.warn[0].m + '월엔 각자 ‘혼자 있는 시간’을 서로 허락하기.</li>'
      + '</ol></div>';
    html += '<div class="rp-rx"><span class="rp-rx-tag">두 사람 궁합 정리</span><b>' + c.grade.label + ' — ' + c.oneLine + '</b></div>';
    html += '</section>';

    html += reportFoot();
    return html;
  }

  /* 전체 2인 궁합 리포트 문자열 (프리뷰 페이지·테스트용) */
  function renderCouple1000(resA, resB, opts) {
    opts = opts || {};
    var fA = buildFacts(resA), fB = buildFacts(resB);
    return coupleHeroCard(fA, fB, opts) + sampleNote(opts) + renderCoupleBody(fA, fB, opts);
  }

  /* 상품 키 정규화 — 1,000원 4종 */
  var PRODUCT_KEYS = { full1000: 1, daewoon1000: 1, love1000: 1, couple1000: 1 };
  function normalizeProductKey(k) {
    k = String(k || "");
    return PRODUCT_KEYS[k] ? k : null;
  }

  /* ============================================================
     오버레이 뷰어 · 샘플 열람 · 실결제 연결 훅
     ============================================================ */
  var VIEW = null;
  var currentSampleA = SAMPLE_PROFILE_A;
  var currentSampleB = SAMPLE_PROFILE_B;
  var installed = false;

  function cloneInput(x) {
    return { calendar: x.calendar || "solar", y: Number(x.y), m: Number(x.m), d: Number(x.d), leap: !!x.leap, hour: x.hour == null ? "" : String(x.hour), gender: x.gender === "m" ? "m" : "f" };
  }
  /* 실결제 궁합: 상대 생년월일을 아직 모를 때 입력 폼에만 띄우는 초안값(계산에는 쓰지 않음)
     기본 날짜를 미리 채우지 않는다 — 빈 값(년/월/일 placeholder)으로 두고 제출 시 검증한다. */
  function defaultPartnerDraft(inputA) {
    return { calendar: "solar", y: "", m: "", d: "", leap: false, hour: "", gender: inputA && inputA.gender === "m" ? "f" : "m" };
  }
  function setSampleProfile(a, b) {
    if (a) currentSampleA = cloneInput(a);
    if (b) currentSampleB = cloneInput(b);
  }
  function getSampleProfile() { return { a: cloneInput(currentSampleA), b: cloneInput(currentSampleB) }; }
  function calcSafe(input) {
    if (!window.YeonbunSaju || typeof window.YeonbunSaju.calc !== "function") return { ok: false, error: "계산 모듈을 불러오지 못했어요." };
    return window.YeonbunSaju.calc(input);
  }
  function ensureOverlay() {
    var el = document.getElementById("rp-screen");
    if (!el) {
      el = document.createElement("div");
      el.id = "rp-screen";
      el.className = "rp-screen";
      el.hidden = true;
      el.innerHTML = '<div class="rp-topbar"><button type="button" class="btn-ghost rp-close-btn" data-rp-close>← 닫기</button>'
        + '<span class="rp-topbar-t">천원복채 · 복채 리포트</span>'
        + '<span class="rp-topbar-badge" id="rp-topbar-badge"></span></div>'
        + '<div class="rp-page" id="rp-page"></div>';
      document.body.appendChild(el);
      el.addEventListener("click", function (e) {
        if (e.target.closest && e.target.closest("[data-rp-close]")) closeReport();
        if (e.target.closest && e.target.closest("[data-rp-couple-go]")) onCoupleGo();
        /* 궁합 폼 양력/음력 토글 */
        var calBtn = e.target.closest ? e.target.closest("[data-rp-cal]") : null;
        if (calBtn) {
          var person = calBtn.closest(".rp-person");
          if (person) {
            var calVal = calBtn.getAttribute("data-rp-cal") === "lunar" ? "lunar" : "solar";
            var calBtns = person.querySelectorAll("[data-rp-cal]");
            for (var ci = 0; ci < calBtns.length; ci++) {
              var calOn = calBtns[ci] === calBtn;
              calBtns[ci].classList.toggle("is-active", calOn);
              calBtns[ci].setAttribute("aria-pressed", calOn ? "true" : "false");
            }
            var leapWrap = person.querySelector(".rp-leap-wrap");
            if (leapWrap) leapWrap.classList.toggle("is-hidden", calVal !== "lunar");
            if (calVal !== "lunar") {
              var leapChk = person.querySelector('[data-rp-f="leap"]');
              if (leapChk) leapChk.checked = false;
            }
          }
        }
      });
      el.addEventListener("change", function (e) {
        var sel = e.target;
        if (sel && sel.getAttribute && sel.getAttribute("data-rp-f") && (sel.getAttribute("data-rp-f") === "y" || sel.getAttribute("data-rp-f") === "m")) {
          var person = sel.closest ? sel.closest(".rp-person") : null;
          if (person) syncDays(person);
        }
      });
    }
    return el;
  }
  function syncDays(personEl) {
    var yRaw = personEl.querySelector('[data-rp-f="y"]').value;
    var mRaw = personEl.querySelector('[data-rp-f="m"]').value;
    var dSel = personEl.querySelector('[data-rp-f="d"]');
    var prev = dSel.value;
    var html = '<option value=""' + (prev === "" ? ' selected' : '') + '>일</option>';
    if (yRaw !== "" && mRaw !== "") {
      var y = Number(yRaw), m = Number(mRaw);
      var max = new Date(y, m, 0).getDate();
      for (var d = 1; d <= max; d++) html += '<option value="' + d + '"' + (String(d) === String(prev) ? ' selected' : '') + '>' + d + '일</option>';
    }
    dSel.innerHTML = html;
    dSel.value = (prev !== "" && dSel.querySelector('option[value="' + prev + '"]')) ? prev : "";
  }
  var DATE_FIELD_LABEL = { y: "태어난 해", m: "태어난 달", d: "태어난 일" };
  function readPersonRaw(key) {
    var root = document.querySelector('#rp-page .rp-person[data-person="' + key + '"]');
    if (!root) return null;
    var g = function (f) { var el = root.querySelector('[data-rp-f="' + f + '"]'); return el ? el.value : ""; };
    var calBtn = root.querySelector('[data-rp-cal][aria-pressed="true"]');
    var leapChk = root.querySelector('[data-rp-f="leap"]');
    return { y: g("y"), m: g("m"), d: g("d"), hour: g("hour"), gender: g("gender"),
      calendar: calBtn && calBtn.getAttribute("data-rp-cal") === "lunar" ? "lunar" : "solar",
      leap: !!(leapChk && leapChk.checked) };
  }
  function findMissingDate(key) {
    var raw = readPersonRaw(key);
    if (!raw) return null;
    if (raw.y === "") return { key: key, field: "y" };
    if (raw.m === "") return { key: key, field: "m" };
    if (raw.d === "") return { key: key, field: "d" };
    return null;
  }
  function readPersonInput(key) {
    var raw = readPersonRaw(key);
    if (!raw) return null;
    return { calendar: raw.calendar, y: Number(raw.y), m: Number(raw.m), d: Number(raw.d), leap: raw.calendar === "lunar" && raw.leap, hour: raw.hour, gender: raw.gender === "m" ? "m" : "f" };
  }
  function draftFromRaw(raw) {
    if (!raw) return null;
    return { calendar: raw.calendar, y: raw.y, m: raw.m, d: raw.d, leap: raw.calendar === "lunar" && raw.leap, hour: raw.hour, gender: raw.gender === "m" ? "m" : "f" };
  }
  /* 궁합 다시 보기 — A·B 생년월일이 비어 있으면 계산하지 않고 인라인 안내 + 해당 칸으로 포커스/스크롤 */
  function onCoupleGo() {
    if (!VIEW || VIEW.product !== "couple1000") return;
    if (VIEW.isSample || VIEW.isShared) return; /* 결제 전 재계산 금지 */
    var rawA = readPersonRaw("a"), rawB = readPersonRaw("b");
    if (rawA) VIEW.draftA = draftFromRaw(rawA);
    if (rawB) VIEW.draftB = draftFromRaw(rawB);
    var miss = findMissingDate("a") || findMissingDate("b");
    if (miss) {
      VIEW.coupleError = (miss.key === "a" ? "A · 내 사주" : "B · 상대 사주") + "의 " + DATE_FIELD_LABEL[miss.field] + "를 선택해 주세요.";
      VIEW.focusField = miss;
      VIEW.scrollTo = null;
      renderView();
      return;
    }
    VIEW.coupleError = null;
    VIEW.focusField = null;
    VIEW.draftA = null;
    VIEW.draftB = null;
    VIEW.inputA = readPersonInput("a");
    VIEW.inputB = readPersonInput("b");
    VIEW.scrollTo = "#rp-score-card";
    renderView();
  }
  function closeReport() {
    var el = document.getElementById("rp-screen");
    if (el) el.hidden = true;
    document.body.style.overflow = "";
  }
  /* ---------- 리포트 안 공유 버튼 · 공유 링크로 열었을 때 CTA ---------- */
  function shareBoxHtml() {
    return '<div class="rp-share-cta">'
      + '<button type="button" class="btn-share-main rp-share-btn" data-rp-share>이 리포트 공유하기</button>'
      + '<p class="share-privacy">링크에 담기는 건 생년월일·시간·성별뿐이에요. 이름·연락처는 안 들어가요. 받은 사람은 샘플을 먼저 보고 내 사주로는 따로 열게 돼요.</p>'
      + '</div>';
  }
  function sharedBarHtml() {
    return '<div class="rp-shared-bar"><span class="rp-shared-badge">공유된 리포트</span>'
      + '<span class="rp-shared-txt">친구가 보낸 사주예요</span>'
      + '<a class="rp-shared-cta" href="' + location.pathname + '">나도 내 사주 보기 →</a></div>';
  }
  function sharedEndHtml() {
    return '<section class="rp-shared-end" aria-label="나도 내 사주 보기">'
      + '<p class="rp-shared-end-t">내 사주도 궁금하지?</p>'
      + '<p class="rp-shared-end-s">복채 천 원 · 생년월일만 넣으면 3초</p>'
      + '<a class="shared-cta-btn" href="' + location.pathname + '">나도 내 사주 보기 <span aria-hidden="true">→</span></a>'
      + '</section>';
  }
  /* ---------- 샘플 리포트 구매 CTA (02섹션 끝 잠금 경계 · 하단 sticky) ----------
     샘플은 데모 사주라 내 사주로 바로 결제해 열 수 있게 연결한다 */
  var SAMPLE_PRODUCT_LABEL = { full1000: "2027 신년운세", daewoon1000: "10년 대운", love1000: "연애·결혼", couple1000: "2인 궁합" };
  function sampleBuyBtnHtml(slim) {
    return '<button type="button" class="cta-gold rp-sample-buy" data-rp-sample-buy="' + VIEW.product + '">1,000원으로 내 사주 전체 열기 →</button>'
      + (slim
        ? '<p class="rp-sample-buy-note rp-sample-buy-note-slim">1회 단건 결제 · 열람 전 환불 · <a href="store-pack/refund-policy.html">환불규정</a></p>'
        : '<p class="rp-sample-buy-note">1회 단건 결제(자동결제 아님) · 열람 전 환불 가능 · <a href="store-pack/refund-policy.html">환불규정</a></p>');
  }
  function sampleCtaHtml(kind) {
    if (!VIEW || !VIEW.isSample) return "";
    if (kind === "bottom") {
      /* 슬림 sticky — 제목 줄을 빼고 고지를 1줄로 줄여 높이 76px 이하 */
      return '<div class="rp-sample-bottom">' + sampleBuyBtnHtml(true) + '</div>';
    }
    return "";
  }
  function padSecNo(n) { return n < 10 ? "0" + n : String(n); }
  /* 샘플: 02섹션까지 보여주고, 그 뒤 03~섹션은 흐림(blur)+잠금(🔒)으로 가린다.
     잠금 경계에 '1,000원으로 내 사주 전체 열기 →' 버튼을 배치한다.
     full/daewoon은 맨 위에 요약 rp-sec이 하나 더 있어 잠금 시작이 4번째, love/couple은 3번째. */
  function lockSampleBody(html) {
    var marker = '<section class="rp-sec"';
    var lockAt = (VIEW.product === "full1000" || VIEW.product === "daewoon1000") ? 4 : 3;
    var idx = -1, count = 0, cut = -1;
    while ((idx = html.indexOf(marker, idx + 1)) !== -1) {
      count++;
      if (count === lockAt) { cut = idx; break; }
    }
    if (cut === -1) return null;
    var head = html.slice(0, cut), tail = html.slice(cut);
    var footIdx = tail.indexOf('<footer class="rp-foot">');
    var foot = "";
    if (footIdx !== -1) { foot = tail.slice(footIdx); tail = tail.slice(0, footIdx); }
    var nums = [], m, re = /<span class="rp-sec-no">(\d+)<\/span>/g;
    while ((m = re.exec(tail)) !== null) nums.push(Number(m[1]));
    var secCount = (tail.match(/<section class="rp-sec"/g) || []).length;
    var range = "";
    if (nums.length) range = padSecNo(nums[0]) + (nums.length > 1 ? "~" + padSecNo(nums[nums.length - 1]) : "");
    var label = SAMPLE_PRODUCT_LABEL[VIEW.product] || "리포트";
    var cta = '<div class="rp-lock-cta" id="rp-lock-boundary">'
      + '<p class="rp-lock-t">🔒 샘플은 여기까지예요</p>'
      + '<p class="rp-lock-s">' + (range ? range + " · " : "") + '나머지 ' + secCount + '개 섹션은 <b>내 사주로 계산한 ' + label + ' 전체</b>에서 열려요.</p>'
      + sampleBuyBtnHtml(false) + '</div>';
    return head + '<div class="rp-lock-zone">' + cta
      + '<div class="rp-lock-blur" aria-hidden="true"><div class="rp-lock-blur-in">' + tail + '</div></div></div>' + foot;
  }
  function finalizeReportHtml(html) {
    if (VIEW && VIEW.isSample) {
      /* 샘플: 상단 CTA 카드 없음(중복 제거) · 02섹션까지 공개 → 03~ 잠금 · 하단 sticky 슬림 CTA */
      var locked = lockSampleBody(html);
      if (locked) html = locked;
      html += shareBoxHtml() + sampleCtaHtml("bottom");
      return html;
    }
    if (html.indexOf('<footer class="rp-foot">') !== -1) {
      html = html.replace('<footer class="rp-foot">', shareBoxHtml() + '<footer class="rp-foot">');
    } else {
      html += shareBoxHtml();
    }
    if (VIEW && VIEW.isShared) html = sharedBarHtml() + html + sharedEndHtml();
    return html;
  }
  function viewBadgeText() {
    if (VIEW.isSample) return "샘플";
    if (VIEW.isShared) return "공유";
    if (VIEW.isTest) return "테스트";
    return "리포트 보기";
  }
  function renderView() {
    var el = ensureOverlay();
    var page = document.getElementById("rp-page");
    var badge = document.getElementById("rp-topbar-badge");
    if (!VIEW) return;
    var optsBase = { isSample: VIEW.isSample, isShared: !!VIEW.isShared, isTest: !!VIEW.isTest, sampleLabel: fmtInputLabel(VIEW.inputA) };
    if (VIEW.product === "full1000" || VIEW.product === "love1000" || VIEW.product === "daewoon1000") {
      var resA = calcSafe(VIEW.inputA);
      if (!resA || !resA.ok) page.innerHTML = '<p class="rp-error">⚠ ' + esc((resA && resA.error) || "날짜를 확인해 주세요.") + '</p>';
      else if (VIEW.product === "full1000") page.innerHTML = finalizeReportHtml(renderFull1000(VIEW.inputA, resA, optsBase));
      else if (VIEW.product === "daewoon1000") page.innerHTML = finalizeReportHtml(renderDaewoon1000(VIEW.inputA, resA, optsBase));
      else page.innerHTML = finalizeReportHtml(renderLove1000(VIEW.inputA, resA, optsBase));
      badge.textContent = viewBadgeText();
    } else {
      var rA = calcSafe(VIEW.inputA);
      var rB = VIEW.inputB ? calcSafe(VIEW.inputB) : null;
      var fA = rA && rA.ok ? buildFacts(rA) : null, fB = rB && rB.ok ? buildFacts(rB) : null;
      var errA = rA && !rA.ok ? rA.error : "", errB = rB && !rB.ok ? rB.error : "";
      var draftA = VIEW.draftA || VIEW.inputA;
      var draftB = VIEW.draftB || VIEW.inputB || defaultPartnerDraft(VIEW.inputA);
      var html = "";
      if (fA) html += coupleHeroCard(fA, fB, optsBase);
      html += '<p class="rp-sample-note">' + (VIEW.isSample
        ? '지금 보고 있는 건 <b>' + esc(fmtInputLabel(VIEW.inputA)) + ' × ' + esc(fmtInputLabel(VIEW.inputB)) + '</b> 기준의 샘플 궁합이에요. 실제 결제 후에는 두 사람 생년월일을 넣고 내 궁합이 열려요.'
        : (VIEW.isShared
          ? '친구가 보낸 두 사람의 궁합이에요. 아래 <b>나도 내 사주 보기</b>를 누르면 내 생년월일로 바로 볼 수 있어요.'
          : '두 사람 생년월일을 바꿔서 [궁합 다시 보기]를 누르면 바로 다시 계산돼요.')) + '</p>';
      /* 샘플·공유 열람에서는 생년월일 입력/재계산을 막는다 — 고정 샘플 데이터만 표시.
         입력 폼은 결제 완료(openPaid) 열람에서만 나온다. */
      if (!VIEW.isSample && !VIEW.isShared) html += coupleFormHtml(draftA, draftB, VIEW.coupleError || errA || errB);
      if (fA && fB) html += renderCoupleBody(fA, fB, optsBase);
      else if (fA) html += VIEW.isShared
        ? '<div class="rp-note-box"><b>상대 생년월일이 담기지 않은 링크예요</b><p>두 사람 궁합을 보려면 상대 생년월일까지 담긴 링크가 필요해요.</p></div>'
        : '<div class="rp-note-box"><b>상대 생년월일을 입력해 주세요</b><p>위 <b>B · 상대 사주</b> 칸에 상대 생년월일을 넣고 [궁합 다시 보기]를 누르면 두 사람 궁합 리포트가 열려요.</p></div>';
      /* 궁합 리포트에서도 공유 버튼과 (공유 링크로 열었을 때) CTA 를 붙인다 */
      if (fA && fB) html = finalizeReportHtml(html);
      else if (VIEW.isShared) html = sharedBarHtml() + html;
      page.innerHTML = html;
      badge.textContent = viewBadgeText();
    }
    el.hidden = false;
    el.scrollTop = 0;
    document.body.style.overflow = "hidden";
    if (VIEW.scrollTo) {
      var t = document.querySelector(VIEW.scrollTo);
      VIEW.scrollTo = null;
      if (t && t.scrollIntoView) t.scrollIntoView({ block: "start" });
    }
    if (VIEW.focusField) {
      var ff = VIEW.focusField;
      VIEW.focusField = null;
      var target = document.querySelector('#rp-page .rp-person[data-person="' + ff.key + '"] [data-rp-f="' + ff.field + '"]');
      if (target) {
        try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
        if (target.scrollIntoView) target.scrollIntoView({ block: "center" });
      }
    }
  }
  /* 공유 링크로 열었을 때: 서버 검증 결제를 마친 구매자 본인(opts.paid === true)만 연다.
     검증 없이 p= 파라미터만으로는 유료 본문을 절대 열지 않는다. */
  function openShared(productKey, inputA, inputB, opts) {
    var key = normalizeProductKey(productKey);
    if (!key) return false;
    if (!opts || opts.paid !== true) return false;
    VIEW = {
      product: key, isSample: false, isShared: true,
      inputA: cloneInput(inputA),
      inputB: inputB ? cloneInput(inputB) : null
    };
    renderView();
    return true;
  }
  function openSample(productKey) {
    var key = normalizeProductKey(productKey);
    if (!key) return;
    /* 샘플은 고정 데모 사주만 — 호출 쪽에서 생년월일을 바꿔 넣을 수 없게 한다 */
    VIEW = {
      product: key, isSample: true,
      inputA: cloneInput(SAMPLE_PROFILE_A),
      inputB: cloneInput(SAMPLE_PROFILE_B)
    };
    renderView();
  }
  /* 결제 완료 뒤 호출: openPaid("full1000", input, res, { isTest: true }) */
  function openPaid(productKey, input, res, opts) {
    opts = opts || {};
    var key = normalizeProductKey(productKey);
    if (!key) return false;
    VIEW = {
      product: key, isSample: false, isTest: !!opts.isTest,
      inputA: cloneInput(input),
      inputB: opts.inputB ? cloneInput(opts.inputB) : null
    };
    renderView();
    return true;
  }

  /* 무료 결과 화면의 1,000원 리포트 카드 4종에 "샘플 보기" 버튼을 붙인다 */
  function decorateResult() {
    var cards = document.querySelectorAll("[data-pay-card]");
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (card.querySelector(".rp-sample-link")) continue;
      var key = normalizeProductKey(card.getAttribute("data-pay-card"));
      if (!key) continue;
      var isMain = (key === "full1000");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rp-sample-link";
      btn.setAttribute("data-rp-sample", key);
      btn.innerHTML = isMain ? '<span>샘플 보기 →</span><small>결제 전 데모 사주로 미리 보기</small>' : '<span>샘플 보기 →</span>';
      card.appendChild(btn);
    }
  }
  function attach() {
    if (installed) return;
    installed = true;
    document.addEventListener("click", function (e) {
      var sh = e.target.closest ? e.target.closest("[data-rp-share]") : null;
      if (sh) {
        e.preventDefault();
        if (VIEW && window.YeonbunShare) {
          var res = calcSafe(VIEW.inputA);
          window.YeonbunShare.open({
            input: VIEW.inputA, inputB: VIEW.inputB, product: VIEW.product, res: res,
            onCard: VIEW.product === "couple1000" ? null : function () {
              if (window.YeonbunSaju && window.YeonbunSaju.saveShareCard) window.YeonbunSaju.saveShareCard(res, { share: true });
            }
          });
        }
        return;
      }
      var s = e.target.closest ? e.target.closest("[data-rp-sample]") : null;
      if (s) {
        e.preventDefault();
        openSample(s.getAttribute("data-rp-sample"));
        return;
      }
      /* 샘플 안 구매 CTA → 샘플 닫고 해당 상품 결제 흐름으로 */
      var sb = e.target.closest ? e.target.closest("[data-rp-sample-buy]") : null;
      if (sb) {
        e.preventDefault();
        var bk = normalizeProductKey(sb.getAttribute("data-rp-sample-buy"));
        closeReport();
        if (bk && window.YeonbunSaju && typeof window.YeonbunSaju.buyProduct === "function") window.YeonbunSaju.buyProduct(bk);
        return;
      }
    });
    var body = document.getElementById("result-body");
    if (body && window.MutationObserver) {
      new MutationObserver(function () { decorateResult(); }).observe(body, { childList: true });
    }
    decorateResult();
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        var sh = document.getElementById("share-sheet");
        if (sh && !sh.hidden) return;   // 공유 시트만 닫기
        var el = document.getElementById("rp-screen");
        if (el && !el.hidden) closeReport();
      }
    });
  }

  /* ---------- 공개 API ---------- */
  window.YeonbunReports = {
    version: "2.0.0",
    SAMPLES: { a: SAMPLE_PROFILE_A, b: SAMPLE_PROFILE_B },
    buildFacts: buildFacts,
    buildMonths: buildMonths,
    coupleCore: coupleCore,
    renderFull1000: renderFull1000,
    renderDaewoon1000: renderDaewoon1000,
    renderLove1000: renderLove1000,
    renderCouple1000: renderCouple1000,
    renderCoupleBody: renderCoupleBody,
    openSample: openSample,
    openShared: openShared,
    openPaid: openPaid,
    closeReport: closeReport,
    attach: attach,
    decorateResult: decorateResult,
    setSampleProfile: setSampleProfile,
    getSampleProfile: getSampleProfile,
    normalizeProductKey: normalizeProductKey,
    _internals: { tgIdx: tgIdx, branchRel: branchRel, stemRel: stemRel, elemRelCode: elemRelCode, dohwaOf: dohwaOf, MONTHS: MONTHS, DW_TG: DW_TG, DW_GROUP: DW_GROUP }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", attach);
  else attach();
})();
