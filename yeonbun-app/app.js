/* ============================================================
   천원복채 — app.js
   · 만세력 계산(연·월·일·시주 60갑자, 오행 분포, 십성, 천을귀인)
   · 10년 대운 계산(순행·역행, 대운수, 대운 간지)
   · 무료 결과 렌더 · 1,000원 리포트 4종 프리뷰 · 결과 카드 PNG · 링크 복사
   외부 라이브러리·유료 API 없음 (순수 바이너리 JS)
   ============================================================ */
(function () {
  "use strict";

  /* ============================================================
     1. 상수
     ============================================================ */
  var STEMS = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];
  var STEMS_HANJA = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
  var BRANCHES = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"];
  var BRANCHES_HANJA = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
  var ANIMALS = ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"];
  var ELEMS = ["목", "화", "토", "금", "수"];
  var ELEM_CLASS = ["e-mok", "e-hwa", "e-to", "e-geum", "e-su"];
  var ELEM_FILL = ["f-mok", "f-hwa", "f-to", "f-geum", "f-su"];
  var STEM_ELEM = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];            // 갑을=목 병정=화 무기=토 경신=금 임계=수
  var BRANCH_ELEM = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];    // 자수 축토 인목 묘목 진토 사화 오화 미토 신금 유금 술토 해수
  var BRANCH_MAIN_STEM = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8]; // 지지 본기: 자계 축기 인갑 묘을 진무 사병 오정 미기 신경 유신 술무 해임
  var TEN_GODS = ["비견", "겁재", "식신", "상관", "편재", "정재", "편관", "정관", "편인", "정인"];
  var WEEK = ["월", "화", "수", "목", "금", "토", "일"];
  var CHEONUL = { 0: [1, 7], 4: [1, 7], 6: [1, 7], 1: [0, 8], 5: [0, 8], 2: [11, 9], 3: [11, 9], 8: [5, 3], 9: [5, 3], 7: [2, 6] };

  var HOUR_OPTIONS = [
    { value: "", label: "모름 — 시간 없이 보기" },
    { value: "0", label: "자시 (00:00~00:59 · 자정 후)" },
    { value: "23", label: "자시 (23:00~23:59 · 자정 전)" },
    { value: "1", label: "축시 (01:00~02:59)" },
    { value: "3", label: "인시 (03:00~04:59)" },
    { value: "5", label: "묘시 (05:00~06:59)" },
    { value: "7", label: "진시 (07:00~08:59)" },
    { value: "9", label: "사시 (09:00~10:59)" },
    { value: "11", label: "오시 (11:00~12:59)" },
    { value: "13", label: "미시 (13:00~14:59)" },
    { value: "15", label: "신시 (15:00~16:59)" },
    { value: "17", label: "유시 (17:00~18:59)" },
    { value: "19", label: "술시 (19:00~20:59)" },
    { value: "21", label: "해시 (21:00~22:59)" }
  ];

  /* ---------- 음력 테이블 (1900~2050, 한국천문연구원(KARI) 기준 KoreanLunarCalendar 데이터) ----------
     행 = [윤달(0이면 없음), 월별 30일 여부 비트마스크(bit m-1 = 월 m이 30일이면 1), 윤달이 30일이면 1] */
  var LUNAR_BASE_YEAR = 1900;
  var LUNAR_BASE_JDN = 2415051; // 음력 1900-01-01 = 양력 1900-01-31
  var LUNAR_ROWS = [[8,3026,0],[0,1874,0],[0,3749,0],[5,2858,0],[0,1611,0],[0,2715,0],[4,2726,1],[0,1386,0],[0,2905,0],[2,2986,0],[0,1874,0],[6,3493,0],[0,2853,0],[0,2635,0],[5,2395,0],[0,2733,0],[0,1386,0],[2,1461,0],[0,2985,0],[7,3538,0],[0,3474,0],[0,3365,0],[5,3373,0],[0,2390,0],[0,693,0],[4,2781,0],[0,1748,0],[0,3497,0],[2,3786,0],[0,3730,0],[6,1702,0],[0,1319,0],[0,2647,0],[5,2390,1],[0,2778,0],[0,1748,0],[3,1873,1],[0,1865,0],[7,2835,1],[0,2707,0],[0,1323,0],[6,1307,1],[0,2413,0],[0,2922,0],[4,3492,1],[0,2980,0],[0,2889,0],[2,3403,0],[0,2709,0],[7,2731,0],[0,1325,0],[0,2733,0],[5,2730,1],[0,3506,0],[0,3492,0],[3,3745,1],[0,3402,0],[8,3477,0],[0,2710,0],[0,1366,0],[6,1397,0],[0,2773,0],[0,1746,0],[4,1877,0],[0,3749,0],[0,3658,0],[3,1614,0],[0,2715,0],[7,2774,0],[0,1386,0],[0,2905,0],[5,2994,0],[0,1874,0],[0,1829,0],[4,2859,0],[0,2635,0],[8,2475,0],[0,685,0],[0,1387,0],[6,1449,1],[0,3497,0],[0,3474,0],[4,3477,0],[0,3365,0],[10,3661,0],[0,2646,0],[0,694,0],[6,2797,0],[0,1748,0],[0,3497,0],[5,3794,0],[0,3730,0],[0,3366,0],[3,1326,0],[0,2647,0],[8,2486,0],[0,2906,0],[0,1748,0],[5,1897,0],[0,1865,0],[0,1683,0],[4,2711,0],[0,1323,0],[0,2651,0],[2,2734,0],[0,874,0],[7,3541,0],[0,2980,0],[0,2889,0],[5,3411,0],[0,2709,0],[0,1325,0],[3,1325,1],[0,2733,0],[9,2986,0],[0,1490,0],[0,3493,0],[5,3754,0],[0,3402,0],[0,2709,0],[4,2717,0],[0,1366,0],[0,2741,0],[2,2774,0],[0,1746,0],[6,1893,0],[0,3749,0],[0,3658,0],[5,1622,0],[0,3227,0],[0,1370,0],[3,1389,0],[0,2921,0],[11,3922,0],[0,1874,0],[0,2853,0],[6,2827,1],[0,2635,0],[0,1195,0],[5,699,0],[0,1389,0],[0,2921,0],[2,3498,0],[0,3474,0],[7,3749,0],[0,3365,0],[0,2637,0],[5,2637,1],[0,694,0],[0,1461,0],[3,1745,1]];

  /* ============================================================
     2. 만세력 계산
     ============================================================ */
  function mod(a, n) { return ((a % n) + n) % n; }
  function mod360(d) { return ((d % 360) + 360) % 360; }
  function deg2rad(d) { return d * Math.PI / 180; }

  function dateToJdn(y, m, d) {
    var a = Math.floor((14 - m) / 12);
    var yy = y + 4800 - a;
    var mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }

  function jdnToDate(jdn) {
    var l = jdn + 68569;
    var n = Math.floor((4 * l) / 146097);
    l = l - Math.floor((146097 * n + 3) / 4);
    var i = Math.floor((4000 * (l + 1)) / 1461001);
    l = l - Math.floor((1461 * i) / 4) + 31;
    var j = Math.floor((80 * l) / 2447);
    var day = l - Math.floor((2447 * j) / 80);
    l = Math.floor(j / 11);
    var month = j + 2 - 12 * l;
    var year = 100 * n + i - 4900 + l;
    return { y: year, m: month, d: day };
  }

  function solarDaysInMonth(y, m) {
    if (m === 2) return ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0) ? 29 : 28;
    return [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
  }

  /* 날짜에 개월 수 더하기 (말일은 그 달 마지막 날로) — 대운 시작 해 계산용 */
  function addMonthsToYmd(y, m, d, months) {
    var t = (m - 1) + months;
    var ny = y + Math.floor(t / 12);
    var nm = ((t % 12) + 12) % 12 + 1;
    return { y: ny, m: nm, d: Math.min(d, solarDaysInMonth(ny, nm)) };
  }

  function lunarLeapMonth(y) {
    if (y < 1900 || y > 2050) return 0;
    return LUNAR_ROWS[y - LUNAR_BASE_YEAR][0];
  }
  function lunarMonthDays(y, m, leap) {
    var r = LUNAR_ROWS[y - LUNAR_BASE_YEAR];
    if (leap && r[0] === m) return r[2] ? 30 : 29;
    return ((r[1] >> (m - 1)) & 1) ? 30 : 29;
  }
  function lunarYearDays(y) {
    var r = LUNAR_ROWS[y - LUNAR_BASE_YEAR];
    var s = 0;
    for (var m = 1; m <= 12; m++) s += ((r[1] >> (m - 1)) & 1) ? 30 : 29;
    if (r[0]) s += r[2] ? 30 : 29;
    return s;
  }
  function lunarToJdn(y, m, d, leap) {
    if (y < 1900 || y > 2050) return NaN;
    var days = 0;
    for (var yy = 1900; yy < y; yy++) days += lunarYearDays(yy);
    var lp = lunarLeapMonth(y);
    for (var mm = 1; mm < m; mm++) {
      days += lunarMonthDays(y, mm, false);
      if (lp === mm) days += lunarMonthDays(y, mm, true);
    }
    if (leap && lp === m) days += lunarMonthDays(y, m, false);
    days += d - 1;
    return LUNAR_BASE_JDN + days;
  }
  function jdnToLunar(jdn) {
    var rem = jdn - LUNAR_BASE_JDN;
    var y = 1900;
    while (y < 2050) {
      var yd = lunarYearDays(y);
      if (rem < yd) break;
      rem -= yd;
      y++;
    }
    var lp = lunarLeapMonth(y);
    var m = 1, leap = false;
    for (; m <= 12; m++) {
      var d1 = lunarMonthDays(y, m, false);
      if (rem < d1) break;
      rem -= d1;
      if (lp === m) {
        var d2 = lunarMonthDays(y, m, true);
        if (rem < d2) { leap = true; break; }
        rem -= d2;
      }
    }
    return { y: y, m: m, d: rem + 1, leap: leap };
  }

  /* Meeus 저정밀 황경식 — 절입 시각 오차 약 ±10분 (KASI 24절기 대비 실측 0~8분) */
  function sunLongitude(jd) {
    var T = (jd - 2451545.0) / 36525.0;
    var L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    var M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    var Mr = deg2rad(mod360(M));
    var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mr)
          + (0.019993 - 0.000101 * T) * Math.sin(2 * Mr)
          + 0.000289 * Math.sin(3 * Mr);
    var trueLon = L0 + C;
    var om = deg2rad(125.04 - 1934.136 * T);
    var lam = trueLon - 0.00569 - 0.00478 * Math.sin(om);
    return mod360(lam);
  }
  function jdFromKst(y, m, d, hourFloat) {
    return dateToJdn(y, m, d) - 0.5 + (hourFloat - 9) / 24; // KST = UT+9
  }

  function gzName(stem, branch) { return STEMS[stem] + BRANCHES[branch]; }
  function gzHanja(stem, branch) { return STEMS_HANJA[stem] + BRANCHES_HANJA[branch]; }

  /* 사주 네 기둥 계산
     solar: {y,m,d} (양력) · hourStart: null(모름) | 0 | 23 | 1 | 3 ... 21 */
  function computePillars(solar, hourStart) {
    var y = solar.y, m = solar.m, d = solar.d;
    var hasHour = hourStart !== null && hourStart !== undefined && hourStart !== "";
    var hs = hasHour ? Number(hourStart) : null;
    var repHour = 12;
    if (hasHour) repHour = (hs === 0) ? 0.5 : (hs === 23 ? 23.5 : hs + 0.5);

    var jd = jdFromKst(y, m, d, repHour);
    var lam = sunLongitude(jd);
    var k = Math.floor(mod360(lam - 315) / 30); // 0=인월 … 10=자월, 11=축월
    var sajuYear = (m === 1 || k === 11) ? y - 1 : y;

    var yearIdx = mod(sajuYear - 1984, 60); // 1984 갑자년 = 0
    var yStem = yearIdx % 10, yBranch = yearIdx % 12;

    var mStem0 = ((yStem % 5) * 2 + 2) % 10; // 인월 천간: 갑·기년 병인 …
    var mStem = (mStem0 + k) % 10;
    var mBranch = (2 + k) % 12;

    /* 일주: 1949-10-01 = 甲子日 (JDN 2433191) 기준 60갑자 순행.
       자정 전 자시(23:00~23:59)는 조자시로 다음 날 일주를 씁니다. */
    var dayJdn = dateToJdn(y, m, d);
    if (hs === 23) dayJdn += 1;
    var dayIdx = mod(dayJdn - 2433191, 60);
    var dStem = dayIdx % 10, dBranch = dayIdx % 12;

    var hourPillar = null;
    if (hasHour) {
      var hBranch = (hs === 0 || hs === 23) ? 0 : ((hs + 1) / 2) % 12;
      var hStem0 = ((dStem % 5) * 2) % 10; // 자시 천간: 갑·기일 갑자 …
      var hStem = (hStem0 + hBranch) % 10;
      hourPillar = { stem: hStem, branch: hBranch, gz: gzName(hStem, hBranch), gzHanja: gzHanja(hStem, hBranch) };
    }

    return {
      sajuYear: sajuYear,
      monthOffset: k,
      sunLon: lam,
      year: { stem: yStem, branch: yBranch, gz: gzName(yStem, yBranch), gzHanja: gzHanja(yStem, yBranch) },
      month: { stem: mStem, branch: mBranch, gz: gzName(mStem, mBranch), gzHanja: gzHanja(mStem, mBranch) },
      day: { stem: dStem, branch: dBranch, gz: gzName(dStem, dBranch), gzHanja: gzHanja(dStem, dBranch) },
      hour: hourPillar
    };
  }

  /* ============================================================
     2-B. 10년 대운 (순행·역행 · 대운수 · 대운 간지)
     ------------------------------------------------------------
     · 방향: 연간이 양(甲丙戊庚壬)이고 남성이거나, 음(乙丁己辛癸)이고 여성이면 순행
             그 반대(양년 여성·음년 남성)면 역행. — 《삼명통회》 陽男陰女 順行 陰男陽女 逆行
     · 대운수: 순행이면 출생 시각 → 다음 절입, 역행이면 직전 절입 → 출생 시각의
               날수 ÷ 3 (3일 = 1년). 나머지는 반올림(1일 버림 · 2일 올림).
     · 대운 간지: 월주에서 순행 +1칸 / 역행 -1칸씩 60갑자 순서로 10년마다.
     · 절입 시각: 태양 황경 15°·30° 경계를 황경식으로 다시 풀어(이분법) 분 단위를 구함.
     ============================================================ */
  var JIEQI_NAMES = ["입춘", "경칩", "청명", "입하", "망종", "소서", "입추", "백로", "한로", "입동", "대설", "소한"];
  var JIEQI_LON = [315, 345, 15, 45, 75, 105, 135, 165, 195, 225, 255, 285];
  var MEAN_SUN_DEG_PER_DAY = 0.98564736;

  function gzIndex(stem, branch) {
    for (var i = 0; i < 60; i++) if (i % 10 === stem && i % 12 === branch) return i;
    return 0;
  }

  /* 태양 황경이 targetLon을 지나는 순간(UT JD)을 이분법으로 구한다. */
  function findJieqiJd(targetLon, jdGuess) {
    function g(jd) { return mod360(sunLongitude(jd) - targetLon + 180) - 180; }
    var lo = jdGuess - 3, hi = jdGuess + 3, tries = 0;
    while (!(g(lo) < 0 && g(hi) > 0) && tries < 10) { lo -= 2; hi += 2; tries++; }
    for (var it = 0; it < 70; it++) {
      var mid = (lo + hi) / 2;
      if (g(mid) < 0) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  function jdToKstParts(jd) {
    var jdK = jd + 9 / 24;                 // KST = UT+9
    var jdn = Math.floor(jdK + 0.5);
    var frac = jdK + 0.5 - jdn;
    var dt = jdnToDate(jdn);
    var hours = frac * 24;
    var h = Math.floor(hours), mi = Math.round((hours - h) * 60);
    if (mi === 60) { mi = 0; h++; }
    if (h === 24) { h = 0; var nd = jdnToDate(jdn + 1); dt = nd; }
    return { y: dt.y, m: dt.m, d: dt.d, h: h, mi: mi };
  }

  /* 절입 경계 안내 — 출생일(시간 모름) 또는 고른 시진 안에서 입춘·경칩 같은 절입이
     일어나면 시각에 따라 년주·월주가 달라진다. 계산은 그대로 두고 화면에 주의만 띄운다. */
  function jieqiBoundaryNote(solar, hourStart) {
    var hasHour = !(hourStart === null || hourStart === undefined || hourStart === "");
    var hs = hasHour ? Number(hourStart) : null;
    var jdA, jdB, label;
    if (!hasHour) {
      jdA = jdFromKst(solar.y, solar.m, solar.d, 0);
      jdB = jdA + 1;
      label = "태어난 날";
    } else if (hs === 0) {
      jdA = jdFromKst(solar.y, solar.m, solar.d, 0);
      jdB = jdFromKst(solar.y, solar.m, solar.d, 1);
      label = "태어난 시각(00:00~00:59)";
    } else if (hs === 23) {
      jdA = jdFromKst(solar.y, solar.m, solar.d, 23);
      jdB = jdFromKst(solar.y, solar.m, solar.d, 24);
      label = "태어난 시각(23:00~23:59)";
    } else {
      jdA = jdFromKst(solar.y, solar.m, solar.d, hs);
      jdB = jdFromKst(solar.y, solar.m, solar.d, hs + 2);
      label = "태어난 시각(" + pad2(hs) + ":00~" + pad2(hs + 2) + ":00)";
    }
    var lamA = sunLongitude(jdA), lamB = sunLongitude(jdB);
    for (var k = 0; k < 12; k++) {
      var tgt = JIEQI_LON[k];
      var dA = mod360(tgt - lamA), dB = mod360(tgt - lamB);
      if (dA < dB && dA < 6) {
        var jd = findJieqiJd(tgt, jdA + dA / MEAN_SUN_DEG_PER_DAY);
        if (jd > jdA && jd < jdB) {
          var p = jdToKstParts(jd);
          var name = JIEQI_NAMES[k];
          var what = (k === 0) ? "해가 바뀌는 입춘" : "달이 바뀌는 " + name;
          return label + " 안에 " + name + " 절입(" + pad2(p.h) + ":" + pad2(p.mi) + ")이 있어요 — 절입 전후면 " + what + "이라 사주가 달라질 수 있어요.";
        }
      }
    }
    return "";
  }

  function calcDaewoon(res, nowYear) {
    var P = res.pillars;
    if (!P || !res.solar) return null;
    var yStem = P.year.stem;
    var yangYear = (yStem % 2) === 0;      // 갑·병·무·경·임 = 양간
    var isMale = res.gender === "m";
    var forward = (yangYear && isMale) || (!yangYear && !isMale);

    var hs = (res.hourStart === null || res.hourStart === undefined || res.hourStart === "") ? null : Number(res.hourStart);
    var repHour = 12;
    if (hs !== null) repHour = (hs === 0) ? 0.5 : (hs === 23 ? 23.5 : hs + 0.5);
    var jdB = jdFromKst(res.solar.y, res.solar.m, res.solar.d, repHour);
    var lam = sunLongitude(jdB);
    var k = Math.floor(mod360(lam - 315) / 30);          // 현재 월(절입 기준) 인덱스 0=인월…11=축월
    var jqIdx = forward ? (k + 1) % 12 : k;              // 다음 절입(순행) / 직전 절입(역행)
    var target = JIEQI_LON[jqIdx];
    var deg = forward ? mod360(target - lam) : mod360(lam - target);
    var est = deg / MEAN_SUN_DEG_PER_DAY;
    var jdJq = findJieqiJd(target, forward ? jdB + est : jdB - est);
    var days = Math.abs(jdJq - jdB);
    var exactYears = days / 3;                           // 3일 = 1년
    var daeunsu = Math.round(exactYears);                // 나머지 반올림 (1일 버림 · 2일 올림)
    var jq = jdToKstParts(jdJq);
    /* 첫 대운이 실제로 시작하는 해: 생일 + (일수÷3)년을 달력 기준으로 더한다.
       사흘=1년 · 하루=4개월 · 한 달≈30일 → 개월 + 남은 일수
       예) 2000-02-29생 1.86년 = 22개월 10일 → 2002-01-08 → 2002년 */
    var totalMonths = exactYears * 12;
    var addMonths = Math.floor(totalMonths);
    var addDays = Math.round((totalMonths - addMonths) * 30);
    var startM = addMonthsToYmd(res.solar.y, res.solar.m, res.solar.d, addMonths);
    var startD = jdnToDate(dateToJdn(startM.y, startM.m, startM.d) + addDays);
    var start0 = { y: startD.y, m: startD.m, d: startD.d };
    var firstYear = start0.y;

    var mIdx = gzIndex(P.month.stem, P.month.branch);
    var list = [];
    for (var n = 0; n < 9; n++) {
      var gi = mod(mIdx + (forward ? 1 : -1) * (n + 1), 60);
      var st = gi % 10, br = gi % 12;
      var startAge = daeunsu + n * 10;
      var sYear = firstYear + n * 10;
      list.push({
        n: n, stem: st, branch: br, gz: gzName(st, br), gzHanja: gzHanja(st, br),
        startAge: startAge, endAge: startAge + 9,
        startYear: sYear, endYear: sYear + 9,
        stemTG: tenGodIdx(res.an.dayStem, st),
        branchTG: tenGodIdx(res.an.dayStem, BRANCH_MAIN_STEM[br]),
        isCurrent: false
      });
    }
    var nowY = nowYear || kstNow().y;
    var ageNow = nowY - res.solar.y;
    var curIdx = Math.floor((nowY - firstYear) / 10);
    if (curIdx < 0) curIdx = -1;
    var dwEnded = curIdx > list.length - 1; /* 계산된 마지막 대운까지 지난 경우 */
    if (dwEnded) curIdx = list.length;
    if (curIdx >= 0 && curIdx < list.length) list[curIdx].isCurrent = true;

    return {
      ok: true,
      forward: forward,
      firstYear: firstYear,
      firstDate: start0,
      yangYear: yangYear,
      reason: (yangYear ? "양년(연간 " + STEMS[yStem] + ")" : "음년(연간 " + STEMS[yStem] + ")") + " · " + (isMale ? "남성" : "여성") + " → " + (forward ? "순행" : "역행"),
      daeunsu: daeunsu,
      exactYears: exactYears,
      days: days,
      jieqi: { idx: jqIdx, name: JIEQI_NAMES[jqIdx], solar: jq, text: jq.y + "." + (jq.m < 10 ? "0" : "") + jq.m + "." + (jq.d < 10 ? "0" : "") + jq.d + " " + (jq.h < 10 ? "0" : "") + jq.h + ":" + (jq.mi < 10 ? "0" : "") + jq.mi },
      birthYear: res.solar.y,
      nowYear: nowY,
      ageNow: ageNow,
      currentIndex: curIdx,
      ended: dwEnded,
      current: (curIdx >= 0 && curIdx < list.length) ? list[curIdx] : null,
      next: dwEnded ? null : (curIdx >= 0 ? (list[curIdx + 1] || null) : list[0]),
      list: list
    };
  }

  /* 십성 인덱스: 0 비견 1 겁재 2 식신 3 상관 4 편재 5 정재 6 편관 7 정관 8 편인 9 정인 */
  function tenGodIdx(dayStem, otherStem) {
    var de = STEM_ELEM[dayStem], oe = STEM_ELEM[otherStem];
    var same = (dayStem % 2) === (otherStem % 2);
    if (de === oe) return same ? 0 : 1;
    if ((de + 1) % 5 === oe) return same ? 2 : 3; // 내가 생함
    if ((de + 2) % 5 === oe) return same ? 4 : 5; // 내가 극함
    if ((oe + 2) % 5 === de) return same ? 6 : 7; // 나를 극함
    if ((oe + 1) % 5 === de) return same ? 8 : 9; // 나를 생함
    return 0;
  }

  function calc(input) {
    var calendar = input.calendar === "lunar" ? "lunar" : "solar";
    var y = Number(input.y), m = Number(input.m), d = Number(input.d);
    var leap = !!input.leap;
    var gender = input.gender === "m" ? "m" : "f";
    var hourRaw = (input.hour === "" || input.hour === null || input.hour === undefined) ? null : Number(input.hour);

    if (!(y >= 1900 && y <= 2050)) return { ok: false, error: "출생 연도는 1900~2050년 사이만 지원해요." };
    if (!(m >= 1 && m <= 12)) return { ok: false, error: "태어난 달을 확인해 주세요." };

    var solar, lunar;
    if (calendar === "lunar") {
      var maxD = lunarMonthDays(y, m, leap);
      if (!(d >= 1 && d <= maxD)) return { ok: false, error: "음력 날짜를 확인해 주세요." };
      if (leap && lunarLeapMonth(y) !== m) leap = false;
      var ljdn = lunarToJdn(y, m, d, leap);
      solar = jdnToDate(ljdn);
      lunar = { y: y, m: m, d: d, leap: leap };
    } else {
      if (!(d >= 1 && d <= solarDaysInMonth(y, m))) return { ok: false, error: "날짜를 확인해 주세요." };
      var sjdn = dateToJdn(y, m, d);
      solar = { y: y, m: m, d: d };
      lunar = jdnToLunar(sjdn);
    }
    if (solar.y < 1900 || solar.y > 2050) return { ok: false, error: "지원 범위(1900~2050)를 벗어난 날짜예요." };

    var P = computePillars(solar, hourRaw);
    var dStem = P.day.stem, dBranch = P.day.branch, mBranch = P.month.branch;

    /* 오행 분포 — 네 기둥 여덟 글자(시간 모르면 여섯 글자), 지지는 주 오행으로 셈 */
    var counts = [0, 0, 0, 0, 0];
    function addStem(s) { counts[STEM_ELEM[s]]++; }
    function addBranch(b) { counts[BRANCH_ELEM[b]]++; }
    addStem(P.year.stem); addBranch(P.year.branch);
    addStem(P.month.stem); addBranch(P.month.branch);
    addStem(P.day.stem); addBranch(P.day.branch);
    if (P.hour) { addStem(P.hour.stem); addBranch(P.hour.branch); }
    var total = P.hour ? 8 : 6;
    var pct = counts.map(function (c) { return Math.round((c / total) * 100); });

    /* 가장 강한 오행 (동률이면 일간 오행 우선) */
    var strongest = 0;
    for (var i = 1; i < 5; i++) {
      if (counts[i] > counts[strongest]) strongest = i;
    }
    var missing = [];
    for (var j = 0; j < 5; j++) if (counts[j] === 0) missing.push(j);

    var analyze = {
      dayStem: dStem,
      dayBranch: dBranch,
      monthBranch: mBranch,
      dayMasterElem: STEM_ELEM[dStem],
      counts: counts,
      total: total,
      pct: pct,
      strongest: strongest,
      missing: missing,
      monthTG: tenGodIdx(dStem, BRANCH_MAIN_STEM[mBranch]),
      dayTG: tenGodIdx(dStem, BRANCH_MAIN_STEM[dBranch]),
      hourTG: P.hour ? tenGodIdx(dStem, BRANCH_MAIN_STEM[P.hour.branch]) : null,
      /* 2027 정미년: 연간 정화(3, 음화) · 연지 미토(본기 기토=5) */
      yearTG_stem: tenGodIdx(dStem, 3),
      yearTG_branch: tenGodIdx(dStem, BRANCH_MAIN_STEM[7]),
      hasHour: !!P.hour,
      cheonul2027: CHEONUL[dStem].indexOf(7) !== -1, // 2027 미(未)년 — 천을귀인 해당 여부
      cheonulBranches: CHEONUL[dStem].slice()
    };

    var out = {
      ok: true,
      calendar: calendar, inputY: y, inputM: m, inputD: d, leap: !!leap,
      hourStart: hourRaw, gender: gender,
      solar: solar, lunar: lunar,
      pillars: P, an: analyze
    };
    out.daewoon = calcDaewoon(out);
    return out;
  }

  /* ============================================================
     3. 풀이 콘텐츠 (일간 10종 · 월지 십성 10종 · 오행 과다/결핍 · 2027)
     ============================================================ */
  var DAY_MASTER = {
    0: {
      name: "갑목", hanja: "甲木", image: "하늘로 곧게 뻗는 큰 나무", keyword: "앞장서는 리더",
      core: "갑목은 위로 곧게 자라는 큰 나무예요. 시작하는 힘, 앞장서는 힘, 한번 정하면 끝까지 가는 뚝심이 있어요. 사람들도 자연스럽게 당신 뒤를 따라요.",
      loveGood: "좋아하면 먼저 움직여요. 상대를 이끌고 방향을 잡아주는 리더 기질이 매력으로 느껴져요.",
      loveShadow: "가지는 뻗는데 줄기는 잘 안 굽혀요 — 상대가 ‘저 사람은 내가 어디까지 맞춰 줘야 하는 거지’라고 느끼면 금세 지쳐요. 고집을 소신으로 착각하기 쉬운 게 이 나무의 약점이에요.",
      classicSrc: "《궁통보감》 갑목 조후론",
      classic: "‘봄의 갑목은 태양(병화)으로 따뜻하게 하고 물(계수)로 적셔야 꽃이 핀다’ — 뿌리를 적셔 줄 사람과 햇빛처럼 밝혀 줄 무대가 있어야 잘 자라는 나무예요.",
      k: { love: "고백이 잘 먹히는 해", money: "재능이 돈이 되는 해", noble: "천을귀인이 드는 해" }
    },
    1: {
      name: "을목", hanja: "乙木", image: "바위도 타고오르는 덩굴", keyword: "유연하게 이기는 사람",
      core: "을목은 바위를 타고오르는 덩굴이에요. 부드러워 보이지만 환경을 읽고 질기게 살아남는 힘이 있어요. 누구와도 잘 어울려요.",
      loveGood: "상대의 기분을 먼저 읽고 맞춰주는 섬세함. 곁에 있으면 편안해지는 사람이에요.",
      loveShadow: "맞춰주다 보면 ‘내가 원하는 것’을 말하지 않게 돼요. 쌓인 서운함이 한 번에 터지는 게 을목의 반복 패턴이에요.",
      classicSrc: "《적천수》 을목론",
      classic: "‘乙木雖柔 刈羊解牛’ — 을목은 비록 부드럽지만 풀을 베고 소를 풀어낼 만큼 질기다. 혼자 견디지 말고 큰 나무(갑목)처럼 기댈 언덕을 곁에 두세요.",
      k: { love: "꾸준함이 사랑이 되는 해", money: "부수입이 보이는 해", noble: "내가 도운 사람이 귀인" }
    },
    2: {
      name: "병화", hanja: "丙火", image: "하늘 한가운데 태양", keyword: "존재감 있는 솔직함",
      core: "병화는 하늘 한가운데 태양이에요. 밝고 솔직하고 어디서든 존재감이 드러나요. 숨기는 걸 못 해요.",
      loveGood: "감정 표현이 확실해 상대가 헷갈릴 일이 없어요. 좋아하면 온 세상이 다 알 정도로 티가 나요.",
      loveShadow: "기분이 그대로 얼굴에 쓰여서 — 식는 순간 상대는 0도에서 100도 사이를 오가는 태양 앞에 서 있게 돼요.",
      classicSrc: "《궁통보감》 병화 조후론",
      classic: "‘병화는 태양이라 만물을 비추니 물(임수)을 만나 조절되어야 한다’ — 빛은 가려두면 안 되지만, 너무 가까이 다가가면 타는 법이에요.",
      k: { love: "이벤트가 많은 해", money: "벌이와 지출이 함께 크다", noble: "라이벌이 기회를 물고 온다" }
    },
    3: {
      name: "정화", hanja: "丁火", image: "어둠을 밝히는 촛불", keyword: "한 사람에게 깊게 쏟는 불",
      core: "정화는 어둠 속에서 길을 밝히는 촛불이에요. 따뜻하고 섬세하고, 한 사람에게 깊게 쏟는 불이에요.",
      loveGood: "한 사람만 바라보는 일관성. 상대의 작은 변화도 알아채요.",
      loveShadow: "촛불은 바람에 약해요 — 상대의 무관심이나 회의적인 말 한마디에 혼자 오래 흔들려요. 확인받고 싶어서 더 불안해지는 패턴이 반복돼요.",
      classicSrc: "《궁통보감》 정화 조후론",
      classic: "‘정화는 약한 불이니 갑목(장작)이 있어야 꺼지지 않는다’ — 나를 지지해 줄 사람과 일이 있어야 불꽃이 오래가요.",
      k: { love: "친구 같은 연애", money: "안정적인 수입", noble: "동료 중에 내 편" }
    },
    4: {
      name: "무토", hanja: "戊土", image: "높고 묵직한 산", keyword: "말보다 행동으로 품는 사람",
      core: "무토는 높고 묵직한 산이에요. 사람을 품는 넉넉함이 있고, 한번 믿으면 좀처럼 흔들리지 않아요.",
      loveGood: "있어 주는 것만으로 안정감을 줘요. 맡은 일과 약속은 끝까지 지켜요.",
      loveShadow: "속은 산처럼 넓은데 입은 돌문이에요 — 상대는 ‘이 사람이 나를 좋아하는지 모르겠다’고 느껴요. 표현을 아끼는 게 무심으로 읽히죠.",
      classicSrc: "《궁통보감》 무토 조후론",
      classic: "‘무토는 산악이니 갑목으로 헤쳐 주고 계수로 적셔야 한다’ — 산도 나무가 뿌리내리고 물이 흘러야 살아난다고 봤어요.",
      k: { love: "공식적인 인연이 온다", money: "문서·자격에 운이 붙는다", noble: "천을귀인이 드는 해" }
    },
    5: {
      name: "기토", hanja: "己土", image: "곡식을 기르는 논밭의 흙", keyword: "조용히 챙겨주는 사람",
      core: "기토는 곡식을 기르는 기름진 밭이에요. 현실적이고 알뜰하고, 곁에 있는 사람을 조용히 챙겨요.",
      loveGood: "기념일·취향·버릇까지 기억하는 세심함. 오래 볼수록 편안하고 안정적인 관계를 만들어요.",
      loveShadow: "챙겨주면서 은근히 ‘내 말 들어야 한다’는 기준을 심어요. 도와주고 나서 서운해하면 상대는 고마움보다 부담을 먼저 느껴요.",
      classicSrc: "《궁통보감》 기토 조후론",
      classic: "‘기토는 밭흙이라 태양(병화)으로 말리고 계수로 적셔야 곡식이 여문다’ — 내 안에 있는 것을 말리고 펼쳐 줄 자극이 있어야 결실이 맺어요.",
      k: { love: "천천히 가까워지는 해", money: "배움이 돈이 되는 해", noble: "배움의 자리에서 귀인" }
    },
    6: {
      name: "경금", hanja: "庚金", image: "단단한 원석이자 칼", keyword: "결단이 빠른 원칙주의자",
      core: "경금은 단단한 원석이자 칼이에요. 결단이 빠르고 옳고 그름이 분명하며, 감정보다 원칙이 먼저예요.",
      loveGood: "한번 정하면 확실하게 지키고, 문제가 생기면 피하지 않고 해결하려 들어요.",
      loveShadow: "맞지 않으면 ‘그냥 안 맞는 사람’으로 잘라버리기 쉬워요. 칼은 나를 지키려는 건데 상대에겐 상처로 남아요.",
      classicSrc: "《궁통보감》 경금 조후론",
      classic: "‘경금은 원석이니 정화로 단련하고 임수로 씻어야 빛난다’ — 예리함을 부드럽게 다스려 줄 불과 물, 즉 열정과 여유가 있어야 그릇이 돼요.",
      k: { love: "결혼·약속의 신호", money: "승진·이직의 해", noble: "천을귀인이 드는 해" }
    },
    7: {
      name: "신금", hanja: "辛金", image: "세공된 보석", keyword: "눈이 밝은 디테일러",
      core: "신금은 세공된 보석이에요. 눈이 밝고 예민하고, 작은 것까지 완벽하게 보려는 힘이 있죠.",
      loveGood: "분위기와 디테일을 살려 관계를 특별하게 만들어요. 자존심이 높은 만큼 사람도 잘 골라요.",
      loveShadow: "상대의 어디를 고치고 싶어지면 — 너무 많이 고치면 상대는 보석 세공을 받는 기분이 돼요. ‘다듬다 보니 부서진’ 관계가 반복되기 쉬워요.",
      classicSrc: "《궁통보감》 신금 조후론",
      classic: "‘신금은 보석이니 임수로 씻어야 빛나고 추울 땐 병화가 필요하다’ — 생각과 표현으로 씻어 내지 않으면 예민함만 남아요.",
      k: { love: "강하게 끌리는 인연", money: "실력이 증명되는 해", noble: "스승 같은 귀인" }
    },
    8: {
      name: "임수", hanja: "壬水", image: "큰 바다와 큰 강", keyword: "스케일이 큰 사람",
      core: "임수는 큰 바다예요. 스케일이 크고 융통성이 있으며, 생각이 깊고 유연해요.",
      loveGood: "상대를 넓게 품는 여유. 갈등이 생겨도 흐르듯 넘기려 해요.",
      loveShadow: "‘괜찮아’ 하면서 속에 담아 두다가 한 번에 멀어져요. 방향 없는 바다는 상대도 어디로 가는지 몰라 지치게 해요.",
      classicSrc: "《궁통보감》 임수 조후론",
      classic: "‘임수는 바다라 만천(萬川)을 모으되 제방(무토)이 있어야 넘치지 않는다’ — 나를 붙잡아 줄 원칙과 공간이 있어야 물이 넘치지 않아요.",
      k: { love: "결혼운 가장 좋은 해", money: "쌓이는 재물", noble: "조직에서 귀인" }
    },
    9: {
      name: "계수", hanja: "癸水", image: "밤이슬과 봄비", keyword: "마음을 읽는 감수성",
      core: "계수는 밤이슬과 봄비예요. 감수성이 뛰어나고 섬세하며, 사람의 말 안 한 마음까지 읽는 힘이 있어요.",
      loveGood: "상대의 말 한 마디, 표정 하나에서 마음을 헤아려요. 조용히 스며드는 사랑을 해요.",
      loveShadow: "이슬은 해가 뜨면 사라지듯 — 상대의 태도 하나에 혼자 위축돼요. 생각이 안개처럼 짙어지면 말하지 않고 떠나버리는 게 반복 패턴이에요.",
      classicSrc: "《궁통보감》 계수 조후론",
      classic: "‘계수는 이슬이라 갑목(나무)을 만나야 꽃이 핀다’ — 내 마음을 알아봐 줄 사람과 함께할 때 비로소 꽃이 펴요.",
      k: { love: "뜻밖의 인연", money: "돈의 흐름이 커진다", noble: "먼 곳의 귀인" }
    }
  };

  var MONTH_TG_TEXT = {
    0: {            // 비견
      title: "내 힘으로 서는 자리",
      line: "월지가 ‘나와 같은 기운(비견)’이에요. 스스로 결정하고 스스로 책임지는 습관이 몸에 배어 있어요. 남에게 기대는 게 오히려 어색하죠.",
      love: "동등한 관계를 원해요. 내가 일방적으로 맞춰주는 연애를 하면 금방 지겨워지고, 반대로 상대가 무조건 기대도 숨이 막혀요."
    },
    1: {            // 겁재
      title: "경쟁 속에서 단단해진 자리",
      line: "월지가 ‘승부의 기운(겁재)’이에요. 남과 견주며 자라서인지 판단이 빠르고, 밀리면 더 독해지는 힘이 있어요.",
      love: "좋아하는 사람 앞에서도 양보보다 승부가 먼저 나올 수 있어요. ‘이 사람이 나를 얼마나 아는가’를 은근히 시험하게 돼요."
    },
    2: {            // 식신
      title: "재능으로 먹고사는 자리",
      line: "월지가 ‘내가 낳은 기운(식신)’이에요. 재능·표현·손재주가 사회로 나가는 통로라, 좋아하는 일을 먹고사는 쪽으로 잘 연결돼요.",
      love: "편하게 먹이고 돌보는 방식이 사랑 표현이에요. 상대가 무성의하거나 고마워하지 않으면 확 식어요."
    },
    3: {            // 상관
      title: "말과 재주로 주목받는 자리",
      line: "월지가 ‘표현의 기운(상관)’이에요. 머리 회전이 빠르고 말이 잘 통하는 대신, 감정이 앞서면 말이 칼이 돼요.",
      love: "표현이 화려한 만큼 ‘지적’이 잦으면 상대는 자존심이 상해 조용히 멀어져요. 다정한 말을 한 스푼 더 얹으면 다투기의 8할이 사라져요."
    },
    4: {            // 편재
      title: "기회를 잡고 크게 흔드는 자리",
      line: "월지가 ‘유동적인 재의 기운(편재)’이에요. 사람을 잘 만나고 기회를 잡는 감각이 있어요. 한 곳에 묶이기보다 넓게 움직여요.",
      love: "사교적이고 재미있지만, 마음이 분산되면 상대는 ‘내가 여럿 중 하나인가’ 느끼게 돼요. 한 사람에게 시간을 몰아주는 게 포인트예요."
    },
    5: {            // 정재
      title: "알뜰하게 쌓아 지키는 자리",
      line: "월지가 ‘단단한 재의 기운(정재)’이에요. 현실 감각이 좋고 약속과 계산이 분명해요. 주변에서 ‘믿어지는 사람’이죠.",
      love: "약속·결혼·안정을 중시해요. 상대가 불확실하거나 감정만 앞세우면 먼저 지쳐요."
    },
    6: {            // 편관
      title: "압박을 성장으로 바꾸는 자리",
      line: "월지가 ‘압박의 기운(편관)’이에요. 어릴 적부터 ‘잘해야 한다’는 압박 속에서 자랐거나, 스스로에게 엄격한 기준을 세워요. 위기 앞에서 강해지는 사람이죠.",
      love: "강한 사람에게 끌리지만 조종당하면 바로 등을 돌려요. 주도권을 뺏고 뺏기는 줄다리기가 이 구조의 반복 패턴이에요."
    },
    7: {            // 정관
      title: "반듯하게 인정받는 자리",
      line: "월지가 ‘규칙과 명예의 기운(정관)’이에요. 예의 바르고 책임감이 강해 조직과 윗사람에게 인정받기 쉬워요.",
      love: "예의와 형식을 중시해요. ‘어디까지 공식적으로 인정해 주는지’를 보게 되고, 애매하게 숨기는 상대를 가장 답답해해요."
    },
    8: {            // 편인
      title: "생각이 남보다 먼저 가는 자리",
      line: "월지가 ‘깊은 생각의 기운(편인)’이에요. 남들이 안 보는 것을 먼저 보고, 혼자만의 시간에서 에너지를 채워요.",
      love: "마음이 잘 열리지 않지만 한 번 열면 깊어요. 상대가 다가오는 속도를 재느라 멈칫하는 사이 상대는 ‘관심 없나’ 오해하기 쉬워요."
    },
    9: {            // 정인
      title: "배움과 보살핌을 받고 자란 자리",
      line: "월지가 ‘나를 낳아 주는 기운(정인)’이에요. 배움·자격·사랑을 받고 자라서, 사람을 돌보는 힘과 안정감이 있어요.",
      love: "사랑을 엄마처럼 베풀고 싶어해요. 내가 너무 많이 주고 나서 상대가 빚진 기분을 들지 않게 해야 해요."
    }
  };

  var ILJI_TG = {
    0: "배우자 자리에 나와 같은 기운 — 동등한 관계를 원하고, 내 구역을 침범당하면 닫혀요.",
    1: "배우자 자리에 경쟁 기운 — 관계에서 주도권을 두고 힘겨루기가 생기기 쉬워요.",
    2: "배우자 자리에 식신 — 편하게 먹이고 돌보는 사랑을 해요.",
    3: "배우자 자리에 상관 — 말솜씨로 끌리지만 지적이 잦으면 상처가 돼요.",
    4: "배우자 자리에 편재 — 재미와 설렘을 좇고, 안정은 천천히 확인해요.",
    5: "배우자 자리에 정재 — 현실적이고 약속을 지키는 사람에게 마음이 가요.",
    6: "배우자 자리에 편관 — 강한 사람에게 끌리지만 제어당하면 답답해져요.",
    7: "배우자 자리에 정관 — 예의 바르고 반듯한 관계를 원해요.",
    8: "배우자 자리에 편인 — 마음의 거리를 두고 먼저 살피는 편이에요.",
    9: "배우자 자리에 정인 — 돌봄을 주고받는 관계를 원해요."
  };

  var ELEM_EXCESS = {
    0: "목 기운이 넘치면 시작은 빠른데 마무리가 늦어져요 — 벌여 놓은 일이 가지처럼 뻗기만 하다 끝나요.",
    1: "불 기운이 넘치면 감정이 먼저 달아올라요 — 열정이 과열되면 상대는 타고, 나는 빨리 탈진해요.",
    2: "흙 기운이 넘치면 안정을 지키느라 변화를 미뤄요 — ‘조금만 더 안전하게’가 좋은 시기를 놓치게 해요.",
    3: "쇠 기운이 넘치면 옳고 그름이 먼저 보여요 — 원칙대로 잘라내는 결단이 가까운 사람에겐 차갑게 느껴져요.",
    4: "물 기운이 넘치면 생각이 말보다 먼저 끝나요 — 머릿속에서 백 번 정리하고 입을 안 떼다가 기회를 흘려보내요."
  };
  var ELEM_MISSING = {
    0: "목이 0개라 시작하는 힘이 약해요 — 계획만 세우다 첫걸음을 미루기 쉬워요.",
    1: "화가 0개라 마음을 겉으로 드러내는 게 서툴러요 — 좋아도 표현이 늦어 상대가 헷갈려요.",
    2: "토가 0개라 중심을 잡아 주는 안정감이 부족해요 — 매사 확인받고 싶어져요.",
    3: "금이 0개라 끊어내야 할 때 끊지 못해요 — 매듭이 길어지고 미련이 남아요.",
    4: "수가 0개라 감정을 식히는 힘이 약해요 — 한 번 과열되면 쉽게 진정이 안 돼요."
  };

  /* 2027 정미년 — 일간(10종)별 연애·재물·귀인·조심 */
  /* 무료 풀이는 사주 용어 없이 쓴다. 용어와 계산은 '계산 근거'에 모은다 (2026-12-30) */
  var Y2027 = {
    0: {
      love: "좋아하는 마음을 숨기지 못하는 해예요. 먼저 표현하는 쪽이 잘 통하고, 소개나 모임에도 나가 볼 만해요. 다만 말이 앞서기 쉬우니, 설렐수록 반 박자 천천히 말해 보세요.",
      money: "말과 재능이 돈으로 이어지기 쉬운 해예요. 콘텐츠·영업처럼 나를 보여주는 일이 잘 맞아요. 버는 만큼 씀씀이도 커지니 큰 지출은 하루 묵혀서 결정하세요.",
      noble: "막힐 때 손을 내미는 사람이 있는 해로 봐요. 윗사람보다 동료·후배 쪽을 눈여겨보세요.",
      careful: "‘옳은 말’도 상처가 될 수 있어요. 직장 상사·가족과의 언쟁, 계약서의 작은 문구를 조심하세요."
    },
    1: {
      love: "화려한 만남보다 꾸준함과 편안함이 매력이 되는 해예요. 오래 알고 지낸 사람이나 소개로 만난 사람과 결혼 이야기가 나올 수 있어요.",
      money: "꾸준한 수입이 붙는 해로 봐요. 부수입 기회도 보일 수 있으니, 느긋하게 미루지 말고 조건을 먼저 확인해 보세요.",
      noble: "귀인은 가까이 있는 사람이에요. 내가 도와준 사람이 나를 도와주는 해라, 동료의 소소한 부탁 하나가 인연이 돼요.",
      careful: "들뜬 마음에 하는 충동구매와 무리한 돈 약속을 조심하세요. 배우자·연인 관련 지출은 함께 결정하세요."
    },
    2: {
      love: "사람 만날 일이 많아지고, 경쟁심도 함께 커지는 해예요. 뺏길 것 같은 불안에 서두르기보다 내 속도로 다가가는 편이 나아요.",
      money: "벌이도 크지만 새는 돈도 큰 해예요. 동업이나 경쟁으로 나가는 돈이 생길 수 있으니 통장을 나눠 두세요.",
      noble: "귀인은 ‘경쟁자’예요. 라이벌이라고 봤던 사람이 기회를 물고 오는 해라, 정보가 모이는 모임에 나가면 도움이 돼요.",
      careful: "보증·동업·공동명의는 반드시 문서로 남기세요. 화가 올라올 땐 하루 묵혀서 말하세요."
    },
    3: {
      love: "‘나’를 다시 세우는 해예요. 친구 같은 연애가 편해지고, 나를 있는 그대로 봐주는 사람에게 마음이 가요.",
      money: "꾸준하고 안정적인 해로 봐요. 다만 돈이 섞이기 쉬우니 동업·공유 지출은 조심하세요.",
      noble: "귀인은 나와 비슷한 사람이에요. 동기·친구·동료 중에 내 편이 생기고, 함께 시작한 일이 잘 풀려요.",
      careful: "‘내가 맞다’는 확신이 세질 때 한 번만 더 들어보세요."
    },
    4: {
      love: "소개나 결혼 이야기가 정식으로 오가기 쉬운 해예요. 주변에서 누군가를 소개해 준다면 가볍게라도 만나 보세요.",
      money: "문서와 자격이 힘이 되는 해예요. 자격증·이직·계약을 준비하기 좋아요. 동업·투자 권유에는 신중하세요.",
      noble: "어려울 때 윗사람과 조직이 도와주는 해로 봐요. 문서·시험·계약에서 도움을 청해 보세요.",
      careful: "지인이 권하는 투자·보증·동업은 거절해도 괜찮아요."
    },
    5: {
      love: "생각이 많아져 마음의 문이 닫혀 보일 수 있는 해예요. 나와 결이 비슷한 사람과 천천히 가까워지는 쪽이 맞아요.",
      money: "수입은 꾸준하지만 동업·공유 지출을 조심할 해예요. 공부·자격·부업에 쓴 시간이 돈으로 이어지기 좋아요.",
      noble: "귀인은 배움의 자리에 있어요. 강의·스터디·자격 과정에서 만난 사람이 도와줘요.",
      careful: "생각이 꼬리를 물 때는 결정을 미루세요. 늦은 밤 과식과 수면 부족을 조심하세요."
    },
    6: {
      love: "안정과 결혼에 마음이 가는 해예요. 가벼운 만남보다 결혼·약속·공식 자리가 어울려요.",
      money: "승진·이직·계약 같은 공식적인 기회가 들어오기 좋은 해예요. 문서와 자격을 미리 챙겨 두세요.",
      noble: "나를 끌어올려 주는 윗사람이 있는 해로 봐요.",
      careful: "책임을 다 지려다 지치지 않게, 나눌 수 있는 일은 나누세요."
    },
    7: {
      love: "강하게 끌리는 사람이 생길 수 있는 해예요. 상대의 기준이 부담스러우면 혼자 참지 말고 말로 풀어 보세요.",
      money: "변동과 압박이 있지만 실력을 보여줄 수 있는 해예요. 이직·이동은 준비가 끝난 뒤에 움직이세요.",
      noble: "귀인은 스승 같은 사람이에요. 직장 상사·멘토의 한마디를 흘려듣지 마세요.",
      careful: "생각이 커지면 잠이 얕아져요. 감정은 하루 묵혀서 말하세요."
    },
    8: {
      love: "안정적인 관계와 결혼운이 좋은 해로 봐요. 진지한 만남이나 상견례·약속 이야기가 나올 수 있어요.",
      money: "크게 벌기보다 꾸준히 쌓는 해예요. 직장·승진운도 안정적으로 봐요.",
      noble: "귀인은 조직과 윗사람이에요. 회사·공적인 자리에서 도와주는 사람이 나타나요.",
      careful: "책임을 혼자 지려 하지 말고, 결혼·계약 조건은 문서로 확인하세요."
    },
    9: {
      love: "이동과 변화 속에서 뜻밖의 사람을 만나기 쉬운 해예요. 감정 기복이 커질 때는 한 박자 쉬어 가세요.",
      money: "돈의 흐름이 커지고 기회가 여럿 보이는 해예요. 급하게 고르지 말고 비교한 뒤 움직이세요.",
      noble: "귀인은 먼 곳에서 와요. 다른 지역·다른 업계 사람이 귀인이 돼요.",
      careful: "이사·이직·계약 변동이 생기면 서두르지 말고 조건을 세 번 확인하세요."
    }
  };

  /* 2027 정미년 월별 (절입 기준 근사 구간 · 지지 본기 천간) */
  var MONTHS_2027 = [
    { name: "인월", range: "2/4~3/5", main: 0 },
    { name: "묘월", range: "3/5~4/5", main: 1 },
    { name: "진월", range: "4/5~5/5", main: 4 },
    { name: "사월", range: "5/5~6/5", main: 2 },
    { name: "오월", range: "6/5~7/7", main: 3 },
    { name: "미월", range: "7/7~8/7", main: 5 },
    { name: "신월", range: "8/7~9/7", main: 6 },
    { name: "유월", range: "9/7~10/8", main: 7 },
    { name: "술월", range: "10/8~11/7", main: 4 },
    { name: "해월", range: "11/7~12/7", main: 8 },
    { name: "자월", range: "12/7~1/5", main: 9 },
    { name: "축월", range: "1/5~2/4", main: 5 }
  ];

  /* 2027년 달력월(1~12월) 월간지 — 절입 기준, paid-reports.js MONTHS와 동일.
     1월은 2026 병오년의 신축월, 2월부터 2027 정미년 임인월로 시작한다. */
  var CAL_2027 = [
    { m: 1, name: "축월", stem: 7, branch: 1, range: "1/5~2/4" },
    { m: 2, name: "인월", stem: 8, branch: 2, range: "2/4~3/5" },
    { m: 3, name: "묘월", stem: 9, branch: 3, range: "3/5~4/5" },
    { m: 4, name: "진월", stem: 0, branch: 4, range: "4/5~5/5" },
    { m: 5, name: "사월", stem: 1, branch: 5, range: "5/5~6/5" },
    { m: 6, name: "오월", stem: 2, branch: 6, range: "6/5~7/7" },
    { m: 7, name: "미월", stem: 3, branch: 7, range: "7/7~8/7" },
    { m: 8, name: "신월", stem: 4, branch: 8, range: "8/7~9/7" },
    { m: 9, name: "유월", stem: 5, branch: 9, range: "9/7~10/8" },
    { m: 10, name: "술월", stem: 6, branch: 10, range: "10/8~11/7" },
    { m: 11, name: "해월", stem: 7, branch: 11, range: "11/7~12/7" },
    { m: 12, name: "자월", stem: 8, branch: 0, range: "12/7~1/5" }
  ];
  /* 십성 한 줄 의미 — 2027 결론·분기 흐름 문장 재료 */
  var TG_MEANING = ["내 힘·동료", "경쟁·지출", "표현·재능", "말·표현", "기회·이동", "안정·수입", "압박·변화", "책임·공식", "생각·배움", "문서·보호"];
  /* 세운 천간 십성 기준 2027년 한 줄 결론 */
  var YEAR_CONCLUSION = {
    0: "2027년은 내 힘으로 방향을 정하는 해예요. 동료·친구와 나란히 서되, 결정은 내 이름으로 하는 쪽이 맞아요.",
    1: "2027년은 경쟁과 지출 관리가 핵심인 해예요. 벌이는 기회보다 새는 돈을 먼저 막는 쪽이 맞아요.",
    2: "2027년은 표현과 재능을 밖으로 꺼내는 해예요. 꾸준히 만든 결과물이 수입과 관계로 이어져요.",
    3: "2027년은 말과 표현이 커지는 해예요. 알리는 일은 잘 풀리고, 말의 속도는 한 박자 늦추는 쪽이 맞아요.",
    4: "2027년은 기회와 이동이 늘어나는 해예요. 넓게 보되, 한 가지에 시간을 몰아주는 쪽이 결과가 좋아요.",
    5: "2027년은 수입과 약속을 안정시키는 해예요. 쌓아서 지키는 선택이 올해의 중심이에요.",
    6: "2027년은 압박과 변화 속에서 실력이 드러나는 해예요. 조건을 확인하고 움직이면 변동이 기회가 돼요.",
    7: "2027년은 책임과 공식 자리가 붙는 해예요. 관계와 일에 이름을 붙이는 선택이 맞아요.",
    8: "2027년은 생각과 배움이 깊어지는 해예요. 자격·공부·정리에 쓴 시간이 뒤로 갈수록 힘이 돼요.",
    9: "2027년은 문서·자격·보호가 붙는 해예요. 소개와 공식 절차를 타는 쪽이 안정적이에요."
  };
  function months2027(dayStem) {
    return CAL_2027.map(function (mo) {
      return {
        m: mo.m, name: mo.name, range: mo.range, stem: mo.stem, branch: mo.branch,
        gz: STEMS[mo.stem] + BRANCHES[mo.branch],
        stemTG: tenGodIdx(dayStem, mo.stem),
        branchTG: tenGodIdx(dayStem, BRANCH_MAIN_STEM[mo.branch])
      };
    });
  }
  var QUARTER_LINE = {
    bi: "내 힘과 사람 관계가 커지는 때예요. 혼자 끌고 가기보다 내 편을 곁에 두세요.",
    sik: "표현과 재능이 살아나는 때예요. 미뤄 둔 일을 꺼내 보여주기 좋아요.",
    jae: "돈과 약속이 움직이는 때예요. 들어오고 나가는 돈을 챙기세요.",
    gwan: "책임과 공식적인 일이 늘어나는 때예요. 하나씩 순서대로 끝내세요.",
    in: "배우고 정리하기 좋은 때예요. 공부·문서·휴식에 시간을 쓰세요."
  };
  /* 바뀌는 달 — 태어난 날 지지와 충이 되는 달. 유료 리포트의 '변동' 달과 같은 기준이라 누구나 딱 한 달이다 */
  function changeMonth2027(dayBranch) {
    return CAL_2027.filter(function (mo) { return mo.branch === mod(dayBranch + 6, 12); })[0];
  }
  /* 분기별 흐름 한 줄 — 월지 십성(본기) 그룹이 많은 순으로 요약 */
  function quarterFlow2027(dayStem) {
    var months = months2027(dayStem);
    var quarters = [
      { label: "1~3월", idx: [0, 1, 2] }, { label: "4~6월", idx: [3, 4, 5] },
      { label: "7~9월", idx: [6, 7, 8] }, { label: "10~12월", idx: [9, 10, 11] }
    ];
    return quarters.map(function (q) {
      var ms = q.idx.map(function (i) { return months[i]; });
      var branchNames = ms.map(function (x) { return TEN_GODS[x.branchTG]; }).join("·");
      /* 분기마다 토(축·진·미·술) 달이 하나씩 끼어 있어 그 주제는 늘 겹친다 → 분기만의 주제만 문장으로 쓴다 */
      var own = ms.filter(function (x) { return x.branch % 3 !== 1; })[0];
      return {
        label: q.label,
        months: ms,
        line: QUARTER_LINE[tgGroup(own.branchTG)],
        basis: ms.map(function (x) { return x.m + "월 " + x.gz + "월"; }).join(" · ")
          + " · 월지 십성 " + branchNames
      };
    });
  }

  var TODAY_ADVICE = {
    bi: "내 페이스가 편한 날 — 남보다 내 속도를 믿고, 고집은 한 번만 접어두면 좋아요.",
    sik: "표현운이 좋은 날 — 미뤄 둔 연락·제안을 꺼내기 좋아요.",
    jae: "돈·거래운이 움직이는 날 — 작은 결제와 약속을 정리하면 득이 돼요.",
    gwan: "책임이 무겁게 느껴질 수 있는 날 — 해야 할 일 하나만 끝내도 충분해요.",
    in: "생각이 깊어지는 날 — 큰 결정은 내일로 미루고 정리·공부에 쓰면 좋아요."
  };
  var MONTH_ADVICE = {
    bi: "‘나’의 달 — 혼자 밀어붙이기보다 내 편을 곁에 두세요.",
    sik: "표현이 잘 통하는 달 — 글·영상·대화로 밀어볼 것.",
    jae: "돈이 드나드는 달 — 영수증을 챙기고 큰 지출은 하루 묵혀요.",
    gwan: "공식 일·업무가 몰리는 달 — 순서대로 하나씩만.",
    in: "배움이 깊어지는 달 — 자격·공부·휴식에 좋아요."
  };
  var TG_GROUP_LINE = {
    bi: "내 힘으로 밀고 나가는 기운 — 동료·친구와의 관계와 자존심이 커지는 10년",
    sik: "표현·재능이 밖으로 나오는 기운 — 만들고 배우고 보여주는 일이 잘 붙는 10년",
    jae: "돈과 현실이 움직이는 기운 — 수입·지출·약속이 구체적으로 굴러가는 10년",
    gwan: "책임과 공식 자리가 붙는 기운 — 일·승진·계약·관계의 이름이 정해지는 10년",
    in: "배움과 보호가 들어오는 기운 — 자격·문서·휴식과 내편이 생기는 10년"
  };
  function tgGroup(tg) {
    if (tg === 0 || tg === 1) return "bi";
    if (tg === 2 || tg === 3) return "sik";
    if (tg === 4 || tg === 5) return "jae";
    if (tg === 6 || tg === 7) return "gwan";
    return "in";
  }

  /* ============================================================
     4. 유틸 · DOM
     ============================================================ */
  function $(id) { return document.getElementById(id); }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function fmtDate(y, m, d) { return y + "." + pad2(m) + "." + pad2(d); }

  function kstNow() {
    var t = new Date(Date.now() + 9 * 3600 * 1000);
    return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
  }
  function weekdayOf(y, m, d) { return WEEK[mod(dateToJdn(y, m, d), 7)]; }

  var toastTimer = null;
  function toast(msg) {
    var el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2600);
  }

  /* ============================================================
     5. 입력 폼
     ============================================================ */
  /* 양력을 기본값으로 둔다 — 양력/음력 미선택 오류로 첫 제출이 막히지 않게 (음력은 눌러서 선택) */
  var state = { calendar: "solar", gender: null, topic: null };

  /* ※ 생년월일은 기본값 없이 비워 둔다 — 잘못된 기본 날짜로 결과가 나오지 않게.
     연·월·일 모두 숫자 타이핑 (연도 1900~2026 — 만세력 계산 지원 범위 1900~2050 안) */
  var YEAR_MIN = 1900, YEAR_MAX = 2026;
  function validYear(raw) {
    if (!/^\d{4}$/.test(String(raw || "").trim())) return false;
    var y = Number(raw);
    return y >= YEAR_MIN && y <= YEAR_MAX;
  }
  function fillHours() {
    var sel = $("sel-hour");
    var html = "";
    HOUR_OPTIONS.forEach(function (o) { html += '<option value="' + o.value + '">' + o.label + "</option>"; });
    sel.innerHTML = html;
    sel.value = "";
  }
  /* 입력 중인 연·월 기준 그 달의 마지막 날 (양력/음력·윤달 반영). 연·월이 미완성이면 31 */
  function maxDayForInput() {
    var yRaw = $("sel-year").value, m = Number($("sel-month").value);
    if (!(m >= 1 && m <= 12)) return 31;
    if (!validYear(yRaw)) return solarDaysInMonth(2001, m);
    var y = Number(yRaw);
    if (state.calendar === "lunar") return lunarMonthDays(y, m, $("chk-leap").checked);
    return solarDaysInMonth(y, m);
  }
  /* 입력한 생일의 띠 캐릭터를 첫 화면에 보여준다 (사주 기준 = 입춘 기준 연주) */
  function zodiacOf(res) { var Z = window.YEONBUN_ZODIAC; return Z && res && res.ok ? Z[res.pillars.year.branch] : null; }
  function updateHeroZodiac() {
    var pic = $("hz-pic"), name = $("hz-name"), Z = window.YEONBUN_ZODIAC;
    if (!pic || !Z) return;
    var z = null;
    if (!birthDateIssueOnly()) z = zodiacOf(calc(readForm()));
    var key = z ? z.name : "";
    if (pic.getAttribute("data-z") === key && pic.innerHTML) return;
    pic.setAttribute("data-z", key);
    pic.innerHTML = (z || Z[7]).svg;
    name.textContent = z ? z.name : "양의 해";
    pic.classList.remove("pop"); void pic.offsetWidth; if (z) pic.classList.add("pop");
  }
  function birthDateIssueOnly() {
    var y = $("sel-year").value, m = Number($("sel-month").value), d = Number($("sel-day").value);
    return !(validYear(y) && m >= 1 && m <= 12 && d >= 1 && d <= maxDayForInput());
  }

  function updateLeapVisibility() {
    var wrap = $("lunar-leap-wrap"), chk = $("chk-leap"), hint = $("leap-hint"), label = $("leap-label-text");
    var yRaw = $("sel-year").value, mRaw = $("sel-month").value;
    var y = Number(yRaw), m = Number(mRaw);
    if (state.calendar !== "lunar") {
      wrap.hidden = true;
      if (hint) hint.hidden = true;
      chk.checked = false;
      chk.disabled = false;
      wrap.classList.remove("is-disabled");
      return;
    }
    /* 음력을 고르면 윤달 체크박스를 항상 보여준다 (윤달 생일자가 찾을 수 있게).
       입력한 연·월에 윤달이 실제로 없으면 비활성화해 잘못 체크하지 않게 한다. */
    wrap.hidden = false;
    if (hint) hint.hidden = false;
    var known = validYear(yRaw) && m >= 1 && m <= 12;
    if (known && lunarLeapMonth(y) === m) {
      chk.disabled = false;
      wrap.classList.remove("is-disabled");
      label.textContent = "윤달에 태어났어요 (" + y + "년 윤" + m + "월)";
      if (hint) hint.textContent = "윤달에 태어난 경우에만 체크하세요. 모르겠으면 체크하지 마세요.";
    } else if (known) {
      chk.checked = false;
      chk.disabled = true;
      wrap.classList.add("is-disabled");
      label.textContent = "윤달에 태어났어요";
      if (hint) hint.textContent = "이 해 이 달은 윤달이 없어요 — 체크할 필요 없어요.";
    } else {
      chk.disabled = false;
      wrap.classList.remove("is-disabled");
      label.textContent = "윤달에 태어났어요";
      if (hint) hint.textContent = "윤달에 태어난 경우에만 체크하세요. 모르겠으면 체크하지 마세요.";
    }
  }
  /* 자시 경계 안내 — 23시대(조자시, 다음 날 일주)와 00시대(그날 일주)를 구분해 바로 보여준다 */
  function updateHourHint() {
    var hint = $("hour-hint");
    if (!hint) return;
    var v = $("sel-hour").value;
    if (v === "23") hint.textContent = "밤 11시~11시 59분 출생은 다음 날 일주로 계산해요 (조자시 기준). 날짜는 태어난 날 그대로 넣어 주세요.";
    else if (v === "0") hint.textContent = "새벽 0시~0시 59분 출생은 그날 일주로 계산해요 (자정 지난 자시). 날짜는 태어난 날 그대로 넣어 주세요.";
    else hint.textContent = "밤 11시~새벽 1시는 자시를 골라요. 모르면 비워도 돼요.";
  }

  /* ---------- 생년월일 제출 전 검증 (빈 값이면 계산하지 않고 인라인 안내 + 포커스/스크롤) ---------- */
  function birthDateIssue() {
    if (!state.calendar) return { field: "btn-cal-solar", msg: "양력인지 음력인지 선택해 주세요." };
    var yRaw = $("sel-year").value.trim();
    if (yRaw === "") return { field: "sel-year", msg: "태어난 연도를 입력해 주세요." };
    if (!validYear(yRaw)) return { field: "sel-year", msg: "태어난 연도를 다시 확인해 주세요. (" + YEAR_MIN + "~" + YEAR_MAX + "년)" };
    var mRaw = $("sel-month").value.trim();
    if (mRaw === "") return { field: "sel-month", msg: "태어난 달을 입력해 주세요." };
    var m = Number(mRaw);
    if (!(m >= 1 && m <= 12)) return { field: "sel-month", msg: "태어난 달을 다시 확인해 주세요. (1~12월)" };
    var dRaw = $("sel-day").value.trim();
    if (dRaw === "") return { field: "sel-day", msg: "태어난 일을 입력해 주세요." };
    var d = Number(dRaw), maxD = maxDayForInput();
    if (!(d >= 1 && d <= maxD)) {
      return { field: "sel-day", msg: state.calendar === "lunar"
        ? "음력 " + m + "월은 " + maxD + "일까지예요. 태어난 일을 다시 확인해 주세요."
        : m + "월은 " + maxD + "일까지예요. 태어난 일을 다시 확인해 주세요." };
    }
    if (!state.gender) return { field: "btn-gender-f", msg: "성별을 선택해 주세요." };
    return null;
  }
  function showBirthError(issue, opts) {
    opts = opts || {};
    var box = $("birth-error"), row = document.querySelector(".date-row");
    var ids = ["sel-year", "sel-month", "sel-day"];
    ["seg-cal", "seg-gender"].forEach(function (id) { var g = $(id); if (g) g.classList.remove("is-invalid-seg"); });
    if (!issue) {
      if (box) { box.hidden = true; box.textContent = ""; }
      if (row) row.classList.remove("is-invalid");
      ids.forEach(function (id) { var el = $(id); if (el) el.removeAttribute("aria-invalid"); });
      return;
    }
    if (box) { box.textContent = "⚠ " + issue.msg; box.hidden = false; }
    if (issue.field === "btn-cal-solar" && $("seg-cal")) $("seg-cal").classList.add("is-invalid-seg");
    if (issue.field === "btn-gender-f" && $("seg-gender")) $("seg-gender").classList.add("is-invalid-seg");
    if (row) row.classList.toggle("is-invalid", ids.indexOf(issue.field) !== -1);
    ids.forEach(function (id) { var el = $(id); if (el) el.setAttribute("aria-invalid", id === issue.field ? "true" : "false"); });
    if (opts.focus === false) return;
    var el = $(issue.field);
    if (el) {
      try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
      if (el.scrollIntoView) el.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }
  function refreshBirthError() {
    var box = $("birth-error");
    if (!box || box.hidden) return;
    showBirthError(birthDateIssue(), { focus: false });
  }

  /* ---------- 기기 저장 (로그인 없음 · localStorage) ---------- */
  var SAVED_KEY = "cheonwon-saved-result-v1";
  function loadSavedResult() {
    try {
      var raw = window.localStorage && window.localStorage.getItem(SAVED_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !data.input || !data.input.y) return null;
      return data;
    } catch (e) { return null; }
  }
  function saveResultToDevice(input) {
    try {
      if (!window.localStorage) return false;
      window.localStorage.setItem(SAVED_KEY, JSON.stringify({ input: input, savedAt: Date.now() }));
      return true;
    } catch (e) { return false; }
  }
  function clearSavedResult() {
    try { if (window.localStorage) window.localStorage.removeItem(SAVED_KEY); } catch (e) {}
  }
  /* 저장한 결과가 있으면 입력칸은 접어 두고 '다른 생일로 보기'로 연다 */
  function foldForm(on) {
    $("saju-form").hidden = on;
    if ($("btn-saved-other")) $("btn-saved-other").hidden = !on;
  }
  function refreshSavedBox() {
    var box = $("saved-result-box");
    if (!box) return;
    var saved = loadSavedResult();
    if (!saved) { box.hidden = true; foldForm(false); return; }
    var inp = saved.input;
    var meta = $("saved-result-meta");
    if (meta) {
      meta.textContent = (inp.calendar === "lunar" ? "음력 " : "양력 ")
        + inp.y + "." + pad2(inp.m) + "." + pad2(inp.d)
        + " · " + (inp.gender === "m" ? "남성" : "여성")
        + " · 이 기기에만 저장돼요";
    }
    box.hidden = false;
  }
  function bindSavedBox() {
    var openBtn = $("btn-saved-open"), delBtn = $("btn-saved-delete");
    if (loadSavedResult()) foldForm(true);
    if ($("btn-saved-other")) $("btn-saved-other").addEventListener("click", function () { foldForm(false); $("sel-year").focus(); });
    if (openBtn) openBtn.addEventListener("click", function () {
      var saved = loadSavedResult();
      if (!saved) { refreshSavedBox(); return; }
      var res = calc(saved.input);
      if (!res.ok) { toast("저장한 결과를 열지 못했어요"); return; }
      applyInput(saved.input);
      renderResult(saved.input, res);
      showResult(true);
      pushResultState();
    });
    if (delBtn) delBtn.addEventListener("click", function () {
      clearSavedResult();
      refreshSavedBox();
      toast("저장한 결과를 지웠어요");
    });
    refreshSavedBox();
  }

  function bindForm() {
    fillHours();
    /* 양력 기본 선택 상태를 버튼에도 반영 */
    document.querySelectorAll("[data-cal]").forEach(function (b) {
      var on = b.getAttribute("data-cal") === state.calendar;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    updateLeapVisibility(); updateHourHint();

    document.querySelectorAll("[data-cal]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.calendar = btn.getAttribute("data-cal");
        document.querySelectorAll("[data-cal]").forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        $("chk-leap").checked = false;
        updateLeapVisibility();
        refreshBirthError();
      });
    });
    document.querySelectorAll("[data-gender]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.gender = btn.getAttribute("data-gender");
        document.querySelectorAll("[data-gender]").forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        refreshBirthError();
      });
    });
    document.querySelectorAll("[data-topic]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var t = btn.getAttribute("data-topic");
        state.topic = (state.topic === t) ? null : t; /* 다시 누르면 선택 해제, 미선택도 진행 가능 */
        document.querySelectorAll("[data-topic]").forEach(function (b) {
          var on = b.getAttribute("data-topic") === state.topic;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
      });
    });
    $("sel-year").addEventListener("input", function () {
      var el = $("sel-year");
      var digits = el.value.replace(/[^0-9]/g, "").slice(0, 4);
      if (el.value !== digits) el.value = digits;
      updateLeapVisibility();
      if (digits.length === 4 && !validYear(digits)) {
        showBirthError({ field: "sel-year", msg: "태어난 연도를 다시 확인해 주세요." }, { focus: false });
        return;
      }
      refreshBirthError();
      if (digits.length === 4) $("sel-month").focus();
    });
    $("sel-month").addEventListener("input", function () {
      var el = $("sel-month");
      var digits = el.value.replace(/[^0-9]/g, "").slice(0, 2);
      if (el.value !== digits) el.value = digits;
      updateLeapVisibility();
      var m = Number(digits);
      if (digits.length === 2 && !(m >= 1 && m <= 12)) {
        showBirthError({ field: "sel-month", msg: "태어난 달을 다시 확인해 주세요. (1~12월)" }, { focus: false });
        return;
      }
      refreshBirthError();
      /* 월 완성 시 일로 자동 이동 — 2자리 유효값, 또는 2~9 한 자리(두 자리 월이 될 수 없음) */
      if ((digits.length === 2 && m >= 1 && m <= 12) || (digits.length === 1 && m >= 2)) $("sel-day").focus();
    });
    $("sel-day").addEventListener("input", function () {
      var el = $("sel-day");
      var digits = el.value.replace(/[^0-9]/g, "").slice(0, 2);
      if (el.value !== digits) el.value = digits;
      var d = Number(digits), maxD = maxDayForInput();
      if (digits !== "" && (d < 1 || d > maxD)) {
        showBirthError({ field: "sel-day", msg: (state.calendar === "lunar" ? "음력 " : "") + Number($("sel-month").value) + "월은 " + maxD + "일까지예요. 태어난 일을 다시 확인해 주세요." }, { focus: false });
        return;
      }
      refreshBirthError();
    });
    $("chk-leap").addEventListener("change", function () { refreshBirthError(); });
    $("sel-hour").addEventListener("change", updateHourHint);
    ["sel-year", "sel-month", "sel-day", "chk-leap"].forEach(function (id) { $(id).addEventListener("input", updateHeroZodiac); });
    $("seg-cal").addEventListener("click", function () { setTimeout(updateHeroZodiac, 0); });
    updateHeroZodiac();

    $("saju-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var issue = birthDateIssue();
      if (issue) { showBirthError(issue); return; }
      showBirthError(null);
      var input = readForm();
      var res = calc(input);
      if (!res.ok) { showBirthError({ field: "sel-year", msg: res.error || "입력을 확인해 주세요." }); return; }
      /* 공유 링크로 들어왔던 주소라면 내 사주로 새로 본 뒤 주소의 옛 값을 지운다 */
      if (location.search && history.replaceState) { try { history.replaceState(null, "", location.pathname); } catch (err) {} }
      renderResult(input, res);
      showResult(true);
      pushResultState();
    });
    $("btn-back").addEventListener("click", function () {
      if (atResultState()) history.back(); else showResult(false);
    });
  }

  function readForm() {
    return {
      calendar: state.calendar,
      y: Number($("sel-year").value),
      m: Number($("sel-month").value),
      d: Number($("sel-day").value),
      leap: state.calendar === "lunar" && $("chk-leap").checked,
      hour: $("sel-hour").value,
      gender: state.gender,
      topic: state.topic
    };
  }

  function applyInput(input) {
    state.calendar = input.calendar === "lunar" ? "lunar" : "solar";
    state.gender = input.gender === "m" ? "m" : "f";
    state.topic = input.topic || null;
    document.querySelectorAll("[data-topic]").forEach(function (b) {
      var on = b.getAttribute("data-topic") === state.topic;
      b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    document.querySelectorAll("[data-cal]").forEach(function (b) {
      var on = b.getAttribute("data-cal") === state.calendar;
      b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    document.querySelectorAll("[data-gender]").forEach(function (b) {
      var on = b.getAttribute("data-gender") === state.gender;
      b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    $("sel-year").value = String(input.y);
    $("sel-month").value = String(input.m);
    $("chk-leap").checked = !!input.leap;
    updateLeapVisibility();
    $("sel-day").value = String(input.d);
    $("sel-hour").value = input.hour === null || input.hour === undefined ? "" : String(input.hour);
    if ($("more-opt") && ($("sel-hour").value !== "" || state.topic)) $("more-opt").open = true;
    updateHeroZodiac();
    updateHourHint();
    showBirthError(null);
  }

  function showResult(on) {
    $("screen-input").hidden = on;
    $("screen-result").hidden = !on;
    if (!on) foldForm(false);
    window.scrollTo(0, 0);
  }
  /* 휴대폰 뒤로 가기: 결과 → 입력 화면(입력값 유지). 결과를 방문 기록 한 칸으로 넣는다 */
  var RESULT_STATE = { cb: "result" };
  function atResultState() { return !!(history.state && history.state.cb === "result"); }
  function pushResultState() {
    if (!history.pushState || atResultState()) return;
    try { history.pushState(RESULT_STATE, "", location.pathname); } catch (e) {}
  }
  /* 결과 위에 열린 창(공유·결제 안내·리포트)이 있으면 그것부터 닫는다 */
  function closeTopLayer() {
    var share = $("share-sheet"), pay = $("pay-sheet"), rp = $("rp-screen");
    if (share && !share.hidden) { $("share-sheet-close").click(); return true; }
    if (pay && !pay.hidden) { closeSheet(); return true; }
    if (rp && !rp.hidden) { window.YeonbunReports.closeReport(); return true; }
    return false;
  }
  function bindHistory() {
    /* 새로고침하면 입력 화면부터 다시 시작하므로 남은 표시를 지운다 */
    if (atResultState()) { try { history.replaceState(null, "", location.href); } catch (e) {} }
    window.addEventListener("popstate", function () {
      if (atResultState()) { if (CURRENT && $("screen-result").hidden) showResult(true); return; }
      if ($("screen-result").hidden) return;
      if (closeTopLayer()) { pushResultState(); return; }
      showResult(false);
    });
    /* 페이지 안 이동(#)은 방문 기록을 늘리지 않고 스크롤만 한다 */
    document.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      var t = a && a.getAttribute("href").length > 1 ? document.getElementById(a.getAttribute("href").slice(1)) : null;
      if (!t || e.defaultPrevented) return;
      e.preventDefault();
      t.scrollIntoView({ block: "start" });
    });
  }
  /* 글자를 크게 쓰거나 화면이 낮아 사업자 정보 바가 화면을 많이 가리면 고정을 풀어 맨 아래로 내린다 */
  function fitBizBar() {
    var bar = document.querySelector(".biz-bar");
    if (!bar) return;
    document.body.classList.toggle("biz-static", bar.offsetHeight > window.innerHeight * 0.15);
  }
  function bindBizBar() {
    var bar = document.querySelector(".biz-bar");
    if (!bar) return;
    fitBizBar();
    window.addEventListener("resize", fitBizBar);
    if (window.ResizeObserver) new ResizeObserver(fitBizBar).observe(bar);
  }

  /* ============================================================
     6. 결과 렌더
     ============================================================ */
  var CURRENT = null;
  /* 결제 버튼 바로 아래 법적·환불 안내 1줄 (2026-12-29) */
  var PAY_NOTICE_MINI = '단건 결제 · 연 뒤에는 단순 변심 환불 불가 · <a href="store-pack/refund-policy.html">환불규정</a>';
  var PAY_NOTICE_TEXT = '1회 단건 결제(자동결제 아님) · 결제하면 리포트가 바로 열리며, 연 뒤에는 단순 변심 환불이 안 돼요(오류·중복 결제는 환불) · 미성년자는 보호자 동의가 필요해요 · <a href="store-pack/refund-policy.html">환불규정</a>';

  function pillarCell(label, p, isDay, emptyText) {
    if (!p) {
      return '<div class="pillar empty"><span class="pillar-label">' + label + '</span><span class="pillar-char pillar-branch">—</span><span class="pillar-note">' + (emptyText || "모름") + "</span></div>";
    }
    var se = ELEM_CLASS[STEM_ELEM[p.stem]], be = ELEM_CLASS[BRANCH_ELEM[p.branch]];
    return '<div class="pillar' + (isDay ? " is-day" : "") + '">'
      + '<span class="pillar-label">' + label + "</span>"
      + '<span class="pillar-char pillar-stem ' + se + '">' + STEMS[p.stem] + "</span>"
      + '<span class="pillar-char pillar-branch ' + be + '">' + BRANCHES[p.branch] + "</span>"
      + '<span class="pillar-note">' + p.gz + " · " + ELEMS[STEM_ELEM[p.stem]] + "·" + ELEMS[BRANCH_ELEM[p.branch]] + "</span>"
      + "</div>";
  }

  function buildElemBars(an) {
    var maxCount = Math.max.apply(null, an.counts);
    var rows = "";
    for (var i = 0; i < 5; i++) {
      var w = maxCount ? Math.max(6, Math.round((an.counts[i] / maxCount) * 100)) : 6;
      rows += '<div class="elem-row">'
        + '<span class="elem-name ' + ELEM_CLASS[i] + '">' + ELEMS[i] + "</span>"
        + '<span class="elem-track"><span class="elem-fill ' + ELEM_FILL[i] + '" style="width:' + w + '%"></span></span>'
        + '<span class="elem-count">' + an.counts[i] + "개 " + an.pct[i] + "%</span>"
        + "</div>";
    }
    return rows;
  }

  function elemFactText(an) {
    var s = "오행을 세어 보니 <b>" + ELEMS[an.strongest] + " " + an.counts[an.strongest] + "개(" + an.pct[an.strongest] + "%)</b>로 가장 강하고, ";
    if (an.missing.length) {
      s += "<b>" + an.missing.map(function (i) { return ELEMS[i]; }).join("·") + " 0개</b>예요. ";
    } else {
      s += "다섯 기운이 모두 하나씩은 있어요. ";
    }
    s += ELEM_EXCESS[an.strongest] + " ";
    if (an.missing.length) s += ELEM_MISSING[an.missing[0]];
    if (!an.hasHour) s += " (태어난 시간을 몰라 6글자(연·월·일) 기준이에요.)";
    return s;
  }

  function build2027(dayStem, gender) {
    var y = Y2027[dayStem];
    var want = gender === "f" ? ["정관", "편관"] : ["정재", "편재"];
    var months = MONTHS_2027.filter(function (mo) {
      return want.indexOf(TEN_GODS[tenGodIdx(dayStem, mo.main)]) !== -1;
    });
    return { base: y, months: months };
  }

  function renderResult(input, res, opts) {
    opts = opts || {};
    CURRENT = { input: input, res: res, shared: !!opts.shared };
    var an = res.an, P = res.pillars;
    var dm = DAY_MASTER[an.dayStem];
    var mt = MONTH_TG_TEXT[an.monthTG];
    var y27 = build2027(an.dayStem, res.gender);
    var y27text = Y2027[an.dayStem];
    var dayGZ = P.day.gz, dayGZH = P.day.gzHanja;
    var genderText = res.gender === "m" ? "남성" : "여성";
    var hourText = P.hour ? (res.hourStart === 23 ? "자시(23시대)" : res.hourStart === 0 ? "자시(00시대)" : STEMS[P.hour.stem] + BRANCHES[P.hour.branch] + "시") : "시간 모름";
    var solarW = weekdayOf(res.solar.y, res.solar.m, res.solar.d);

    /* ---- 오늘 일진 · 이번 달 조언 ---- */
    var now = kstNow();
    var todayP = computePillars({ y: now.y, m: now.m, d: now.d }, null);
    var todayTG = tenGodIdx(an.dayStem, todayP.day.stem);
    var monthTGNow = tenGodIdx(an.dayStem, BRANCH_MAIN_STEM[todayP.month.branch]);
    var todayAdvice = TODAY_ADVICE[tgGroup(todayTG)];
    var monthAdvice = "이번 달(" + now.y + "년 " + now.m + "월 · " + todayP.month.gz + "월)은 " + MONTH_ADVICE[tgGroup(monthTGNow)];

    /* 만 19세 미만이면 연애·결혼 중심 문구와 해당 유료 카드를 빼고 학업·진로 중심으로 본다 */
    var ageYears = now.y - res.solar.y - ((now.m < res.solar.m || (now.m === res.solar.m && now.d < res.solar.d)) ? 1 : 0);
    var isMinor = ageYears < 19;
    var isSenior = ageYears >= 70;
    var topic = input.topic || null;
    var TOPIC_LABEL = { love: "연애·결혼", money: "재물·사업", career: "이직·커리어", daewoon: "대운", curious: "그냥 궁금" };
    /* 연령에 맞지 않는 표현을 중립 문구로 교체 (미성년·고령) */
    function ageText(t) {
      if (!t) return t;
      if (isMinor) {
        return t.replace(/인연의 타이밍/g, "좋은 시기").replace(/재물·커리어운/g, "생활 리듬")
          .replace(/이직·계약/g, "진로 선택").replace(/이직/g, "진로").replace(/계약서/g, "약속")
          .replace(/계약/g, "약속").replace(/동업·공유 지출/g, "함께 쓰는 돈").replace(/동업/g, "함께하는 일")
          .replace(/투자 기회/g, "새로운 기회").replace(/투자/g, "큰 지출").replace(/승진/g, "인정받는 일")
          .replace(/결혼 이야기/g, "가까운 관계 이야기").replace(/결혼/g, "가까운 관계")
          .replace(/배우자·연인 관련 지출/g, "함께 쓰는 돈").replace(/연인/g, "가까운 사람");
      }
      if (isSenior) {
        return t.replace(/결혼 이야기/g, "가족 이야기").replace(/결혼·약속·공식 자리/g, "가족 모임과 약속")
          .replace(/결혼운/g, "가족운").replace(/결혼/g, "가족").replace(/승진·이직·계약/g, "문서와 약속")
          .replace(/승진/g, "인정받는 일").replace(/이직·이동/g, "생활의 이동").replace(/이직/g, "생활 변화")
          .replace(/상견례·약속/g, "가족 모임").replace(/직장 상사·가족/g, "가족").replace(/직장·승진운/g, "생활 리듬")
          .replace(/직장/g, "일상").replace(/연애 이벤트/g, "사람 만나는 일").replace(/연애/g, "관계");
      }
      return t;
    }

    /* ---- 1,000원 리포트 프리뷰 문구 ---- */
    /* 무료 티저에서는 정확한 달을 공개하지 않는다 — 잠금(월별 캘린더)의 답을 미리 주지 않게 */
    var teaser = isMinor
      ? "2027년 월별 흐름과 학업·진로 항목을 <b>7개 항목</b>으로 정리한 리포트예요. 아래 목차에서 구성을 확인할 수 있어요."
      : "2027년 월별 흐름과 관계·재물 항목을 <b>7개 항목</b>으로 정리한 리포트예요. 아래 목차에서 구성을 확인할 수 있어요.";
    var wantWord = res.gender === "f" ? "관성(인연·남편)" : "재성(인연·아내)";

    var cheonulChip = an.cheonul2027
      ? '<span class="chip chip-gold">2027 천을귀인 ✦</span>'
      : "";
    var hourTGchip = P.hour ? '<span class="chip">시지 ' + TEN_GODS[an.hourTG] + "</span>" : "";

    var payStatus = (window.YeonbunPayment && window.YeonbunPayment.status) ? window.YeonbunPayment.status() : { state: "preview", message: "결제 준비 중" };
    var payReady = payStatus.state === "ready";
    var payCap = payReady
      ? (payStatus.mode === "live" ? "안전 결제 · 포트원 V2" : "테스트 결제 모드 — 실제 청구되지 않아요")
      : "결제 심사 진행 중이에요. 승인 완료 후 바로 열립니다.";
    /* 결제 버튼 라벨 — preview(결제 준비 중)면 구매 버튼 5개 모두 같은 "결제 준비 중"으로 통일,
       live/test(ready)면 정상 구매 라벨. mode 는 config.js 에서만 바뀐다. */
    var payPreview = !payReady;
    var payBtnClass = payPreview ? " is-preview" : "";
    var payBtnAttr = payPreview ? ' data-pay-state="preview" aria-describedby="pay-cap"' : ' data-pay-state="ready"';
    function payLabel(priceLabel, main) {
      if (payPreview) return "결제 준비 중";
      return priceLabel + "으로 열기" + (main ? " →" : "");
    }

    var html = "";

    /* 유료 리포트 링크(p=)인데 결제 확인이 없을 때: 본문을 열지 않고 상단 안내 배너만 보여준다(자동 스크롤로 카드까지 내려가지 않음) */
    var BLOCKED_LABEL = { full1000: "2027 정미년 신년운세", daewoon1000: "내 10년 대운", love1000: "연애·결혼 리포트", couple1000: "2인 궁합 리포트" };
    var BLOCKED_CARD = { full1000: "pay-card", daewoon1000: "pay-daewoon", love1000: "pay-love", couple1000: "pay-couple" };
    if (opts.blockedProduct) {
      html += '<div class="shared-banner pay-blocked-banner" role="note"><div class="sb-main"><span class="sb-badge">유료 리포트</span>'
        + '<p><b>' + (BLOCKED_LABEL[opts.blockedProduct] || "유료 리포트") + '</b> · 친구가 보낸 유료 리포트는 결제한 사람만 열 수 있어요. 샘플을 보거나 1,000원으로 내 리포트를 열어 보세요.</p></div>'
        + '<div class="sb-actions"><a class="sb-cta" href="#' + (BLOCKED_CARD[opts.blockedProduct] || "pay-card") + '">1,000원으로 내 리포트 보기 ↓</a>'
        + '<button type="button" class="sb-sample" data-rp-sample="' + opts.blockedProduct + '">샘플 보기 →</button></div></div>';
    }

    /* ===== 공유 링크로 열었을 때 ===== */
    if (opts.shared) {
      html += '<div class="shared-banner" role="note"><div class="sb-main"><span class="sb-badge">공유된 결과</span><p>친구가 보낸 2027년 결과예요. 내 2027년도 궁금하면 바로 볼 수 있어요.</p></div>'
        + '<a class="sb-cta" href="' + location.pathname + '">내 사주도 무료로 보기 →</a></div>';
    }

    /* ===== 2027년 결론 먼저 ===== */
    var quarters = quarterFlow2027(an.dayStem);
    var yearConclusion = ageText(YEAR_CONCLUSION[an.yearTG_stem]);
    html += '<section class="hero-card year-hero" aria-label="2027년 흐름 요약">';
    html += '<p class="hero-card-top">양력 ' + fmtDate(res.solar.y, res.solar.m, res.solar.d) + " (" + solarW + ") · 음력 " + res.lunar.m + "." + res.lunar.d + (res.lunar.leap ? " 윤달" : "") + " · " + genderText + " · " + hourText + "</p>";
    if (P.sajuYear !== res.solar.y) {
      html += '<p class="year-note">사주에서는 입춘(2월 4일경)을 한 해의 시작으로 봐요. 그래서 입력한 ' + res.solar.y + '년 생일이라도 ' + P.sajuYear + ' ' + P.year.gz + '년으로 계산해요.</p>';
    }
    var boundaryNote = jieqiBoundaryNote(res.solar, res.hourStart);
    if (boundaryNote) html += '<p class="boundary-note">⚠ ' + boundaryNote + "</p>";
    var zod = zodiacOf(res);
    if (zod) html += '<div class="zod-card"><div class="zod-pic">' + zod.svg + '</div><div><p class="zod-name">' + zod.name + '</p><p class="zod-role">2027년 ' + zod.role + '</p><p class="zod-text">' + zod.text + '</p></div></div>';
    var chg = changeMonth2027(P.day.branch);
    html += '<h2 class="year-conclusion-title">2027년 한 줄 결론</h2>';
    html += '<p class="year-conclusion">' + yearConclusion + '</p>';
    html += '<details class="basis-more"><summary>계산 근거 보기</summary><p class="year-basis">세운과 일간 · 세운 천간 정화 = ' + TEN_GODS[an.yearTG_stem] + '(' + TG_MEANING[an.yearTG_stem] + ') · 세운 지지 미토 = ' + TEN_GODS[an.yearTG_branch] + '(' + TG_MEANING[an.yearTG_branch] + ') · 일간 ' + dm.name + '</p>';
    html += '<div class="chips">'
      + '<span class="chip">2027 세운 ' + TEN_GODS[an.yearTG_stem] + '·' + TEN_GODS[an.yearTG_branch] + '</span>'
      + '<span class="chip">일간 ' + dm.name + "(" + dm.hanja + ")</span>"
      + cheonulChip
      + "</div>" + '<ul class="q-basis">' + quarters.map(function (q) { return '<li><b>' + q.label + '</b> ' + q.basis + '</li>'; }).join("") + '<li><b>바뀌는 달</b> 일지 ' + BRANCHES[P.day.branch] + '와 충이 되는 ' + chg.name + '(' + chg.range + ')</li></ul></details>';
    html += '<div class="change-month"><p class="cm-label">내 흐름이 바뀌는 달</p><p class="cm-month">' + chg.m + '월 <small>' + chg.range + '쯤</small></p>'
      + '<p class="cm-text">변화가 많은 달로 봐요. 큰 결정은 서두르지 말고 한 번 더 확인하세요.</p></div>';
    html += '<div class="quarter-block"><h3>2027년 분기별 흐름 미리보기</h3>'
      + quarters.map(function (q) {
          return '<div class="quarter-row"><b>' + q.label + '</b><div><p>' + ageText(q.line) + '</p></div></div>';
        }).join("")
      + '<a class="month-cta" href="#pay-card"><span>나머지 달은 어떨까? 1~12월 보기</span><b>1,000원 ↓</b></a></div>';
    html += '<div class="hero-actions"><button type="button" class="hero-share" id="btn-share-hero">이 결과 공유하기 <span aria-hidden="true">↗</span></button>'
      + '<button type="button" class="hero-share" id="btn-save-result">내 결과 저장하기</button>'
      + '<button type="button" class="hero-share" id="btn-save-card-top">결과 카드 저장</button></div>';
    html += '<p class="save-note">저장은 로그인 없이 이 기기에만 돼요. 다음에 들어오면 첫 화면에서 다시 볼 수 있어요.</p>';
    html += "</section>";

    /* ===== 천 원 리포트 바로가기 — 결과 카드 바로 아래에 둔다 ===== */
    var reportCount = isMinor ? 2 : 4;
    function anchorCls(key) {
      /* 재물·사업 / 이직·커리어를 골라도 2027 신년운세 카드를 강조한다 (기존 curious만 체크하던 누락 수정) */
      var on = topic === key || (key === "curious" && (topic === "money" || topic === "career"));
      return "pay-anchor-btn" + (on ? " is-focus" : "");
    }
    html += '<nav class="pay-anchor" aria-label="천 원 리포트 바로가기">'
      + '<p class="pay-anchor-t">궁금한 것부터 보기 <small>천 원 리포트 ' + reportCount + '종</small></p>'
      + '<div class="pay-anchor-row">'
      + '<a class="' + anchorCls("curious") + '" href="#pay-card">신년운세 · 1,000원 ↓</a>'
      + '<a class="' + anchorCls("daewoon") + '" href="#pay-daewoon">10년 대운 · 1,000원 ↓</a>'
      + (isMinor ? "" : '<a class="' + anchorCls("love") + '" href="#pay-love">연애·결혼 · 1,000원 ↓</a>'
        + '<a class="pay-anchor-btn" href="#pay-couple">2인 궁합 · 1,000원 ↓</a>')
      + "</div></nav>";

    /* 계산 근거(만세력) — 아래 접이식 영역으로 이동 */
    var basisHeroHtml = '<div class="basis-hero" aria-label="만세력 계산 근거">';
    basisHeroHtml += '<p class="hero-card-top">양력 ' + fmtDate(res.solar.y, res.solar.m, res.solar.d) + " (" + solarW + ") · 음력 " + res.lunar.m + "." + res.lunar.d + (res.lunar.leap ? " 윤달" : "") + " · " + genderText + " · " + hourText + "</p>";
    if (P.sajuYear !== res.solar.y) {
      basisHeroHtml += '<p class="year-note">사주에서는 입춘(2월 4일경)을 한 해의 시작으로 봐요. 그래서 입력한 ' + res.solar.y + '년 생일이라도 ' + P.sajuYear + ' ' + P.year.gz + '년으로 계산해요.</p>';
    }
    var boundaryNote = jieqiBoundaryNote(res.solar, res.hourStart);
    if (boundaryNote) basisHeroHtml += '<p class="boundary-note">⚠ ' + boundaryNote + "</p>";
    basisHeroHtml += '<div class="pillars">'
      + pillarCell("년주", P.year, false)
      + pillarCell("월주", P.month, false)
      + pillarCell("일주", P.day, true)
      + pillarCell("시주", P.hour, false, "모름")
      + "</div>";
    basisHeroHtml += '<h2 class="ilju-name">' + dayGZ + "일주 <span class=\"hanja\">(" + dayGZH + ")</span></h2>";
    basisHeroHtml += '<p class="ilju-tag">' + dm.image + " — " + dm.keyword + " (" + P.sajuYear + " " + P.year.gz + "년생 · " + ANIMALS[P.year.branch] + "띠)</p>";
    basisHeroHtml += '<div class="chips">'
      + '<span class="chip">일간 ' + dm.name + "(" + dm.hanja + ")</span>"
      + '<span class="chip">월지 ' + TEN_GODS[an.monthTG] + "</span>"
      + '<span class="chip">일지 ' + TEN_GODS[an.dayTG] + "</span>"
      + hourTGchip + cheonulChip
      + "</div>";
    basisHeroHtml += '<div class="elem-block">'
      + '<div class="elem-head"><h3>오행 밸런스</h3><span class="elem-sum">' + ELEMS[an.strongest] + " " + an.counts[an.strongest] + "개로 가장 강함" + (an.missing.length ? " · " + an.missing.map(function (i) { return ELEMS[i]; }).join("·") + " 0개" : "") + "</span></div>"
      + buildElemBars(an)
      + '<p class="elem-comment">' + elemFactText(an) + "</p>"
      + "</div>";
    basisHeroHtml += "</div>";


    if (isMinor) {
      html += '<div class="minor-note" role="note">🌱 아직 만 19세 미만이라, 연애 풀이 대신 <b>학업·진로·학교생활</b> 중심으로 봐요. 만세력 계산은 그대로예요.</div>';
    }

    /* 사주 구조 설명 — 계산 근거 접이식 안으로 이동 */
    var basisTalkHtml = "";
    basisTalkHtml += '<section class="sec basis-sec" aria-label="사주 구조">';
    basisTalkHtml += '<h2 class="sec-title"><span class="sec-badge">계산 근거</span> 만세력과 사주 구조</h2>';

    /* ① 일간 + 오행 수치 */
    basisTalkHtml += '<article class="card talk-card">'
      + '<h3 class="card-h">① ' + dm.name + "(" + dm.hanja + ") — " + dm.image + "</h3>"
      + "<p>" + dm.core + "</p>"
      + "</article>";

    /* ② 관계 패턴 (미성년·고령은 중립 문구) */
    if (isMinor || isSenior) {
      basisTalkHtml += '<article class="card talk-card">'
        + '<h3 class="card-h">② ' + (isMinor ? "학교생활·관계 패턴" : "가족·관계 패턴") + '</h3>'
        + '<div class="two-face">'
        + '<div class="face good"><span class="face-tag">✓ 강점</span><p>' + dm.image + " 같은 기운이라, " + dm.keyword + " 쪽으로 강점이 드러나요." + (isMinor ? " 좋아하는 과목·활동에서는 집중력이 올라가요." : " 가족과 가까운 사람 사이에서 중심을 잡아 주는 편이에요.") + '</p></div>'
        + '<div class="face shadow"><span class="face-tag">⟳ 힘들어지는 패턴</span><p>컨디션이 떨어지면 하던 것도 손에 안 잡히기 쉬워요. 짧게 끊어 쉬고 다시 시작하는 리듬이 이 사주에는 잘 맞아요.</p></div>'
        + "</div>";
    } else {
      basisTalkHtml += '<article class="card talk-card">'
        + '<h3 class="card-h">② 연애 패턴</h3>'
        + '<div class="two-face">'
        + '<div class="face good"><span class="face-tag">✓ 강점</span><p>' + dm.loveGood + "</p></div>"
        + '<div class="face shadow"><span class="face-tag">⟳ 반복되기 쉬운 패턴</span><p>' + dm.loveShadow + "</p></div>"
        + "</div>";
    }
    basisTalkHtml += ""
      + '<p class="fact-line">🔎 내 ' + (an.hasHour ? "여덟" : "여섯") + " 글자 오행: " + ELEMS.map(function (e, i) { return e + " " + an.counts[i] + "개"; }).join(" · ") + " — 일간 " + dm.name + " + 월지 " + TEN_GODS[an.monthTG] + " 구조가 이 패턴을 만들어요.</p>"
      + "</article>";

    /* ③ 월지 십성 구조 + 일지 + 고전 */
    basisTalkHtml += '<article class="card talk-card">'
      + '<h3 class="card-h">③ 일간 ' + dm.name + " + 월지 " + TEN_GODS[an.monthTG] + " — " + mt.title + "</h3>"
      + "<p>" + mt.line + "</p>"
      + ((isMinor || isSenior)
        ? '<p class="love-line"><b>' + (isMinor ? "친구·가족 관계에서는" : "가족 관계에서는") + '</b> 가까운 사람과 동등하게 지낼 때 마음이 편해요. 혼자만의 시간도 꼭 챙겨 주세요.</p>'
          + '<p class="ilji-line"><b>일지(가까운 사람 자리) ' + TEN_GODS[an.dayTG] + "</b> 가족·친구처럼 가까운 사람과의 관계 방식을 보여주는 자리예요.</p>"
        : '<p class="love-line"><b>연애에서는</b> ' + mt.love + "</p>"
          + '<p class="ilji-line"><b>일지(배우자 자리) ' + TEN_GODS[an.dayTG] + "</b> " + ILJI_TG[an.dayTG] + "</p>")
      + '<blockquote class="classic"><span class="classic-src">고전 근거 · ' + dm.classicSrc + "</span>" + dm.classic + "</blockquote>"
      + "</article>";
    basisTalkHtml += "</section>";

    /* ===== 2027년 항목별 정리 (고른 주제를 먼저) ===== */
    html += '<section class="sec" aria-label="2027 정미년 항목">';
    html += '<h2 class="sec-title">2027년 항목별 정리 <span class="sec-sub">내 생년월일로 본 2027년</span></h2>';
    if (topic && TOPIC_LABEL[topic]) {
      html += '<p class="topic-note">고른 주제: <b>' + TOPIC_LABEL[topic] + '</b> — 2027년 항목에서 이 주제를 먼저 보여줘요.</p>';
    }
    var luckCards = {};
    if (isMinor) {
      luckCards.love = '<article class="card luck-card" data-luck="love"><div class="luck-icon" aria-hidden="true">📚</div><h3>학업·진로운</h3>'
        + "<p>공부 리듬을 잡고 진로를 천천히 정하기 좋은 흐름이에요. 무리해서 속도를 내기보다, 꾸준히 쌓는 쪽이 결과가 좋아요.</p>"
        + '<p class="luck-foot">' + (an.cheonul2027 ? "도와주는 사람이 붙는 해로 봐요. " : "") + "월별 흐름은 신년운세 리포트(1,000원)에 정리돼 있어요.</p></article>";
    } else if (isSenior) {
      luckCards.love = '<article class="card luck-card" data-luck="love"><div class="luck-icon" aria-hidden="true">🌿</div><h3>건강·생활·가족운</h3>'
        + "<p>" + ageText(y27text.love) + "</p>"
        + '<p class="luck-foot">' + (an.cheonul2027 ? "도와주는 사람이 붙는 해로 봐요. " : "") + "월별 흐름은 신년운세 리포트(1,000원)에 정리돼 있어요.</p></article>";
    } else {
      luckCards.love = '<article class="card luck-card" data-luck="love"><div class="luck-icon" aria-hidden="true">💘</div><h3>연애·결혼운</h3>'
        + "<p>" + y27text.love + "</p>"
        + '<p class="luck-foot">' + (an.cheonul2027 ? "도와주는 사람이 붙는 해로 봐요. " : "") + "월별 흐름은 신년운세 리포트(1,000원)에 정리돼 있어요.</p></article>";
    }
    luckCards.money = '<article class="card luck-card" data-luck="money"><div class="luck-icon" aria-hidden="true">💰</div><h3>'
      + (isMinor ? "생활 리듬·용돈" : isSenior ? "생활비·가족 지출" : "재물·커리어운") + '</h3>'
      + "<p>" + ageText(y27text.money) + "</p>"
      + "</article>";
    luckCards.noble = '<article class="card luck-card" data-luck="noble"><div class="luck-icon" aria-hidden="true">🍀</div><h3>귀인운 · 조심할 점</h3>'
      + "<p>" + ageText(y27text.noble) + "</p>"
      + '<p class="luck-foot warn">⚠ ' + ageText(y27text.careful) + "</p></article>";
    luckCards.today = '<article class="card luck-card" data-luck="today"><div class="luck-icon" aria-hidden="true">📅</div><h3>오늘 · 이번 달</h3>'
      + "<p><b>오늘(" + now.m + "." + now.d + " · " + todayP.day.gz + "일)</b> " + ageText(todayAdvice) + "</p>"
      + '<p class="luck-foot">' + ageText(monthAdvice) + "</p></article>";
    var luckOrder = ["love", "money", "noble", "today"];
    if (topic === "money" || topic === "career") luckOrder = ["money", "love", "noble", "today"];
    else if (topic === "daewoon") luckOrder = ["love", "money", "noble", "today"];
    html += '<div class="luck-grid">'
      + luckOrder.map(function (k, i) {
          /* 첫 항목(고른 주제)만 펼치고 나머지는 눌러서 본다 */
          var open = i === 0;
          return luckCards[k].replace('<article class="card luck-card"', '<details class="card luck-card' + (open && topic ? " is-focus" : "") + '"' + (open ? " open" : ""))
            .replace('<div class="luck-icon"', '<summary><span class="luck-icon"').replace("</div><h3>", "</span><h3>").replace("</h3>", "</h3></summary>")
            .replace("</article>", "</details>");
        }).join("")
      + "</div></section>";

    /* ===== 계산 근거 (접이식) — 만세력·일주·구조 설명은 아래로 ===== */
    html += '<details class="basis-details"><summary>계산 근거 · 만세력과 사주 구조 보기</summary>'
      + basisHeroHtml + basisTalkHtml + '</details>';

    /* ===== 내 10년 대운 (무료 계산 · 1,000원 대운 리포트 티저) ===== */
    var dw = res.daewoon;
    if (dw && dw.ok) {
      var dwCur = dw.currentIndex >= 0 ? dw.list[dw.currentIndex] : null;
      var dwNext = dw.next;
      html += '<section class="sec" aria-label="내 10년 대운">';
      html += '<details class="card dw-free dw-fold"' + (topic === "daewoon" ? " open" : "") + '><summary><h2>내 10년 대운</h2><span>10년마다 바뀌는 큰 흐름</span></summary>';
      if (dw.ended) {
        var dwLast = dw.list[dw.list.length - 1];
        html += '<p class="dw-eyebrow">대운 계산 범위 이후 · ' + dw.ageNow + '세</p>'
          + '<h3 class="dw-now">마지막으로 계산된 대운은 <em>' + dwLast.gz + '</em> <small>' + dwLast.startYear + '~' + dwLast.endYear + '년</small></h3>'
          + '<p class="dw-now-sub">계산된 대운 구간이 이미 지나, 지금 구간을 현재 대운으로 표시하지 않아요. 올해 흐름은 위 2027년 항목으로 봐 주세요.</p>';
      } else if (dwCur) {
        html += '<p class="dw-eyebrow">지금 나의 대운 · ' + dw.ageNow + '세</p>'
          + '<h3 class="dw-now">' + dwCur.startAge + '세 <em>' + dwCur.gz + '</em><i class="dw-hj">' + gzHanja(dwCur.stem, dwCur.branch) + '</i> 대운 <small>' + dwCur.startYear + '~' + dwCur.endYear + '년</small></h3>'
          + '<p class="dw-now-sub">' + TG_GROUP_LINE[tgGroup(dwCur.branchTG)] + '</p>'
          + (dwNext ? '<p class="dw-next">다음 전환 · <b>' + dwNext.startYear + '년 ' + dwNext.startAge + '세</b> ' + dwNext.gz + '(' + gzHanja(dwNext.stem, dwNext.branch) + ') 대운</p>' : '');
      } else {
        var dwFirst = dw.list[0];
        html += '<p class="dw-eyebrow">첫 대운 전 · ' + dw.ageNow + '세</p>'
          + '<h3 class="dw-now">' + dwFirst.startAge + '세 <em>' + dwFirst.gz + '</em><i class="dw-hj">' + gzHanja(dwFirst.stem, dwFirst.branch) + '</i> 대운 <small>' + dwFirst.startYear + '년 시작</small></h3>'
          + '<p class="dw-now-sub">첫 대운이 시작되기 전이에요. 이 시기는 태어난 달의 기운으로 봐요.</p>';
      }
      html += '<details class="basis-more"><summary>계산 근거 보기</summary><p class="dw-meta">'
        + (dwCur && !dw.ended ? '천간 ' + STEMS[dwCur.stem] + ' = ' + TEN_GODS[dwCur.stemTG] + ' · 지지 ' + BRANCHES[dwCur.branch] + ' = ' + TEN_GODS[dwCur.branchTG] + ' · ' : '') + dw.reason + ' · 대운수 ' + dw.daeunsu + '세 (출생~' + dw.jieqi.name + ' ' + dw.days.toFixed(1) + '일 ÷ 3 = ' + dw.exactYears.toFixed(1) + '년)</p>';
      html += '<p class="dw-age-note">※ 대운 나이 (올해 연도 기준 · 만나이 ±1) — 해(year) 기준</p></details>';
      html += '</details></section>';
    }

    /* ===== 천원복채 — 1,000원 리포트 4종 ===== */
    html += '<section class="sec" aria-label="천원복채 1,000원 리포트 ' + reportCount + '종">';
    html += '<h2 class="sec-title">천원복채 <span class="sec-sub">복채 천 원 · 리포트 ' + reportCount + '종</span></h2>';
    html += '<div class="card pay-card" id="pay-card" data-pay-card="full1000">'
      + '<div class="pay-head"><span class="pay-badge">2027 신년운세 리포트</span><span class="pay-lock">구성 7개 항목</span></div>'
      + '<h2 class="pay-title">2027 정미년 신년운세</h2>'
      + '<p class="pay-price"><span class="price-num">1,000</span><span class="price-won">원</span><span class="price-note">한 번 결제 · 이 사주 전용 리포트</span></p>'
      + '<p class="pay-teaser">' + teaser + "</p>"
      + '<ul class="locked-list">'
      + '<li><span class="locked-no">1</span><div><p class="locked-title">' + (isMinor ? "2027년 학업 리듬과 진로 흐름" : isSenior ? "2027년 생활·가족 관계 흐름" : topic === "money" ? "2027년 재물 흐름과 돈이 움직이는 시기" : topic === "career" ? "2027년 커리어 흐름과 결정 시기" : topic === "daewoon" ? "2027년과 지금 대운이 겹치는 지점" : "2027년 관계 패턴과 인연 시기") + '</p><p class="locked-text">일간 ' + dm.name + ' · 월지 ' + TEN_GODS[an.monthTG] + ' 구조를 기준으로 정리해요.</p></div><span class="lock-tag">리포트 포함</span></li>'
      + '<li><span class="locked-no">2</span><div><p class="locked-title">2027년 월별 흐름 (인연·변동·결정 시기)</p><p class="locked-text">1월부터 12월까지 월별 십성과 흐름을 표로 정리해요.</p></div><span class="lock-tag">리포트 포함</span></li>'
      + '</ul><details class="locked-more"><summary>나머지 5개 항목 보기</summary><ul class="locked-list">'
      + '<li><span class="locked-no">3</span><div><p class="locked-title">' + (topic === "money" ? "2027년에 겹치는 십성과 재물 패턴" : topic === "career" ? "2027년에 겹치는 십성과 일 패턴" : "2027년에 겹치는 십성과 관계 패턴") + '</p><p class="locked-text">2027년 정미년 십성이 내 사주와 겹치는 지점을 항목별로 정리해요.</p></div><span class="lock-tag">리포트 포함</span></li>'
      + '<li class="locked-extra"><span class="locked-no">4</span><div><p class="locked-title">인연·귀인 기운이 강한 달 2개</p></div><span class="lock-tag">리포트 포함</span></li>'
      + '<li class="locked-extra"><span class="locked-no">5</span><div><p class="locked-title">주의가 필요한 달 2개와 피하는 법</p></div><span class="lock-tag">리포트 포함</span></li>'
      + '<li class="locked-extra"><span class="locked-no">6</span><div><p class="locked-title">재물·커리어 항목 — 돈과 일의 월별 흐름</p></div><span class="lock-tag">리포트 포함</span></li>'
      + '<li class="locked-extra"><span class="locked-no">7</span><div><p class="locked-title">내 일주 기준 2027년 정리</p></div><span class="lock-tag">리포트 포함</span></li>'
      + "</ul></details>"
      + '<p class="pay-teaser">리포트 구성: 월별 흐름·관계·재물 등 7개 항목 · 1~12월 월별 표 포함</p>'
      + '<button type="button" class="cta-gold' + payBtnClass + '" id="btn-buy-1000" data-product="full1000"' + payBtnAttr + '>' + payLabel("1,000원", true) + "</button>"
      + '<p class="pay-notice">' + PAY_NOTICE_TEXT + '</p>'
      + '<p class="pay-cap" id="pay-cap">' + payCap + "</p>"
      + "</div>";

    html += '<div class="pay-grid">'
      + '<article class="card pay-mini pay-mini-wide' + (topic === "daewoon" ? " is-focus" : "") + '" id="pay-daewoon" data-pay-card="daewoon1000"><div class="pay-mini-head"><span class="pay-mini-badge">대운 리포트</span><h3>내 10년 대운</h3></div><p class="pay-mini-desc">지금 대운 · 다음 전환 나이<br>10년마다 바뀌는 대운 타임라인</p><p class="pay-mini-price">1,000<span>원</span><small> · 한 번 결제</small></p><button type="button" class="cta-buy' + payBtnClass + '" data-product="daewoon1000"' + payBtnAttr + '>' + payLabel("1,000원") + '</button><p class="pay-notice pay-notice-mini">' + PAY_NOTICE_MINI + '</p></article>'
      + (isMinor ? "" : '<article class="card pay-mini' + (topic === "love" ? " is-focus" : "") + '" id="pay-love" data-pay-card="love1000"><h3>연애·결혼 리포트</h3><p class="pay-mini-desc">연애 패턴 · 이상형<br>만남 경로 · 결혼 시기 항목</p><p class="pay-mini-price">1,000<span>원</span><small> · 한 번 결제</small></p><button type="button" class="cta-buy' + payBtnClass + '" data-product="love1000"' + payBtnAttr + '>' + payLabel("1,000원") + '</button><p class="pay-notice pay-notice-mini">' + PAY_NOTICE_MINI + '</p></article>'
      + '<article class="card pay-mini" id="pay-couple" data-pay-card="couple1000"><h3>2인 궁합 리포트</h3><p class="pay-mini-desc">두 사람 오행·일주 합충<br>궁합 점수</p><p class="pay-mini-sub">결제 후 상대 생년월일(양력/음력)만 넣으면 바로</p><p class="pay-mini-price">1,000<span>원</span><small> · 한 번 결제</small></p><button type="button" class="cta-buy' + payBtnClass + '" data-product="couple1000"' + payBtnAttr + '>' + payLabel("1,000원") + '</button><p class="pay-notice pay-notice-mini">' + PAY_NOTICE_MINI + '</p></article>')
      + "</div>";

    html += "</section>";

    /* ===== 공유 ===== */
    html += '<section class="sec share-sec" id="share-sec" aria-label="공유하기">'
      + '<h2 class="sec-title">보내고, 저장해 두기</h2>'
      + '<p class="share-sub">링크만 보내면 친구도 같은 2027년 결과를 바로 봐요. 내 결과는 이 기기에 저장해 두고 나중에 다시 볼 수 있어요.</p>'
      + '<button type="button" class="btn-share-main" id="btn-open-share">공유하기</button>'
      + '<p class="share-privacy">링크에 담기는 건 생년월일·시간·성별뿐이에요. 이름·연락처는 안 들어가요.</p>'
      + '<button type="button" class="btn-share-sub" id="btn-save-result-2">내 결과 저장하기 (이 기기)</button>'
      + '<button type="button" class="btn-share-sub" id="btn-save-card">결과 카드 저장</button>'
      + "</section>";

    /* ===== 공유 링크로 들어온 사람에게: 나도 내 사주 보기 ===== */
    if (opts.shared) {
      html += '<section class="shared-cta" aria-label="나도 내 사주 보기">'
        + '<p class="shared-cta-t">내 사주도 보기</p>'
        + '<p class="shared-cta-s">복채 천 원 · 생년월일만 넣으면 3초</p>'
        + '<a class="shared-cta-btn" href="' + location.pathname + '">나도 내 사주 보기 <span aria-hidden="true">→</span></a>'
        + "</section>";
    }

    $("result-body").innerHTML = html;

    /* p= 유료 링크 차단 시: 해당 상품 카드에 안내 한 줄 + 강조 테두리 */
    if (opts.blockedProduct) {
      var bmap = { full1000: "pay-card", daewoon1000: "pay-daewoon", love1000: "pay-love", couple1000: "pay-couple" };
      var bcard = document.getElementById(bmap[opts.blockedProduct] || "pay-card");
      if (bcard) {
        bcard.classList.add("is-blocked-target");
        var bnote = document.createElement("p");
        bnote.className = "pay-blocked-note";
        bnote.textContent = "결제한 사람만 열 수 있어요";
        bcard.insertBefore(bnote, bcard.firstChild);
      }
    }

    /* 이벤트 바인딩 (결과 카드) */
    $("btn-save-card").addEventListener("click", function () { saveShareCard(res, { share: false }); });
    $("btn-open-share").addEventListener("click", function () { openShareSheet(res, input); });
    var heroShareBtn = $("btn-share-hero");
    if (heroShareBtn) heroShareBtn.addEventListener("click", function () { openShareSheet(res, input); });
    var saveTopBtn = $("btn-save-card-top");
    if (saveTopBtn) saveTopBtn.addEventListener("click", function () { saveShareCard(res, { share: false }); });
    ["btn-save-result", "btn-save-result-2"].forEach(function (id) {
      var b = $(id);
      if (!b) return;
      b.addEventListener("click", function () {
        if (saveResultToDevice(input)) {
          refreshSavedBox();
          toast("이 기기에 저장했어요 · 다음에 들어오면 첫 화면에서 다시 볼 수 있어요");
        } else {
          toast("이 브라우저에서는 저장이 막혀 있어요");
        }
      });
    });
  }

  /* 공유 시트 열기 — share.js 가 있으면 그쪽으로, 없으면 링크 복사 */
  function openShareSheet(res, input, product, inputB) {
    if (!window.YeonbunShare) {
      copyShareLink(input);
      return;
    }
    window.YeonbunShare.open({
      input: input,
      inputB: inputB || null,
      product: product || null,
      res: res,
      onCard: (product === "couple1000") ? null : function () { saveShareCard(res, { share: true }); }
    });
  }

  function onResultClick(e) {
    var btn = e.target.closest ? e.target.closest("[data-product]") : null;
    if (!btn) return;
    var productId = btn.getAttribute("data-product");
    handlePay(productId);
  }

  /* ============================================================
     7. 공유(카드 PNG · 링크)
     ============================================================ */
  function buildShareUrl(input) {
    var sp = new URLSearchParams();
    sp.set("cal", input.calendar === "lunar" ? "lunar" : "solar");
    sp.set("y", String(input.y));
    sp.set("m", String(input.m));
    sp.set("d", String(input.d));
    if (input.calendar === "lunar" && input.leap) sp.set("leap", "1");
    if (input.hour !== null && input.hour !== undefined && input.hour !== "") sp.set("h", String(input.hour));
    sp.set("g", input.gender === "m" ? "m" : "f");
    if (input.topic) sp.set("topic", input.topic);
    return location.origin + location.pathname + "?" + sp.toString();
  }

  function copyShareLink(input) {
    var url = buildShareUrl(input);
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = url;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed"; ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand("copy");
        ta.remove();
        toast(ok ? "링크를 복사했어요 · 생년월일이 링크에 담겨요" : "복사가 막혀 있어요. 주소창의 링크를 확인해 주세요");
      } catch (err) {
        toast("복사가 막혀 있어요");
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(url).then(function () {
        toast("링크를 복사했어요 · 생년월일이 링크에 담겨요");
      }, fallback);
    } else fallback();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  var CARD_SANS = '"Noto Sans CJK KR", "Noto Sans KR", "Apple SD Gothic Neo", sans-serif';
  var CARD_SERIF = '"Noto Serif CJK KR", "AppleMyungjo", "Nanum Myeongjo", serif';

  function drawShareCard(res) {
    var c = $("share-canvas");
    var ctx = c.getContext("2d");
    var W = c.width, H = c.height;
    var an = res.an, P = res.pillars;
    var dm = DAY_MASTER[an.dayStem];

    /* 배경 */
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#1D120C"); g.addColorStop(0.55, "#2D1B12"); g.addColorStop(1, "#21150F");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var rg = ctx.createRadialGradient(W * 0.82, 0, 0, W * 0.82, 0, W * 0.95);
    rg.addColorStop(0, "rgba(232,194,122,0.34)"); rg.addColorStop(1, "rgba(232,194,122,0)");
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);

    /* 테두리 */
    ctx.strokeStyle = "rgba(232,194,122,0.55)"; ctx.lineWidth = 3;
    roundRect(ctx, 34, 34, W - 68, H - 68, 38); ctx.stroke();

    function txt(s, x, y, size, color, weight, align, font) {
      ctx.font = (weight || 600) + " " + size + "px " + (font || CARD_SANS);
      ctx.fillStyle = color; ctx.textAlign = align || "left"; ctx.textBaseline = "alphabetic";
      ctx.fillText(s, x, y);
    }

    txt("천원복채", 84, 122, 46, "#F6D992", 700, "left", CARD_SERIF);
    txt("2027 정미년 · 붉은 양의 해", W - 84, 120, 28, "#BCA88E", 500, "right");

    txt(P.day.gz + "일주", 84, 258, 104, "#F6D992", 700, "left", CARD_SERIF);
    var gw = ctx.measureText(P.day.gz + "일주").width;
    txt("(" + P.day.gzHanja + ")", 84 + gw + 16, 250, 50, "#BCA88E", 400, "left", CARD_SERIF);

    txt(dm.image, 84, 326, 42, "#F8F0E2", 700);
    txt(dm.keyword + " · " + dm.name + " 일간 · 월지 " + TEN_GODS[an.monthTG] + " · " + (res.gender === "m" ? "남성" : "여성"), 84, 384, 28, "#BCA88E", 500);

    ctx.strokeStyle = "rgba(232,194,122,0.3)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(84, 430); ctx.lineTo(W - 84, 430); ctx.stroke();

    /* 오행 밸런스 */
    txt("오행 밸런스", 84, 494, 32, "#E8C27A", 700);
    txt(ELEMS[an.strongest] + " " + an.counts[an.strongest] + "개로 가장 강함" + (an.missing.length ? " · " + an.missing.map(function (i) { return ELEMS[i]; }).join("·") + " 0개" : ""), W - 84, 492, 26, "#BCA88E", 500, "right");
    var barColors = ["#83C98B", "#FF8A66", "#E0A83F", "#ECE5D6", "#6CB7EE"];
    var maxC = Math.max.apply(null, an.counts);
    for (var i = 0; i < 5; i++) {
      var y = 528 + i * 52;
      txt(ELEMS[i], 84, y + 26, 30, barColors[i], 700);
      ctx.fillStyle = "rgba(255,255,255,0.09)";
      roundRect(ctx, 154, y + 8, 660, 24, 12); ctx.fill();
      var w = maxC ? Math.max(18, Math.round((an.counts[i] / maxC) * 660)) : 18;
      ctx.fillStyle = barColors[i];
      roundRect(ctx, 154, y + 8, w, 24, 12); ctx.fill();
      txt(an.counts[i] + "개", W - 84, y + 28, 28, "#E7D8C2", 600, "right");
    }

    ctx.strokeStyle = "rgba(232,194,122,0.3)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(84, 812); ctx.lineTo(W - 84, 812); ctx.stroke();

    /* 2027 키워드 */
    txt("2027 정미년 핵심", 84, 878, 32, "#E8C27A", 700);
    var nowC = kstNow();
    var ageCard = nowC.y - res.solar.y - ((nowC.m < res.solar.m || (nowC.m === res.solar.m && nowC.d < res.solar.d)) ? 1 : 0);
    var minorCard = ageCard < 19, seniorCard = ageCard >= 70;
    var rows = [
      [minorCard ? "학업·진로" : seniorCard ? "건강·가족" : "연애·결혼", minorCard ? "꾸준히 쌓이는 해" : seniorCard ? "생활 리듬을 챙기는 해" : dm.k.love],
      [minorCard ? "생활 리듬" : seniorCard ? "생활비" : "재물·커리어", minorCard ? "꾸준함이 쌓이는 해" : seniorCard ? "지출을 정리하는 해" : dm.k.money],
      ["귀인", dm.k.noble]
    ];
    for (var r = 0; r < rows.length; r++) {
      var ry = 944 + r * 62;
      txt(rows[r][0], 84, ry, 28, "#BCA88E", 600);
      txt(rows[r][1], 250, ry, 36, "#F8F0E2", 700);
    }

    /* 1,000원 리포트 한 줄 */
    ctx.fillStyle = "rgba(232,194,122,0.12)";
    roundRect(ctx, 84, 1142, W - 168, 88, 22); ctx.fill();
    ctx.strokeStyle = "rgba(232,194,122,0.45)"; ctx.lineWidth = 2;
    roundRect(ctx, 84, 1142, W - 168, 88, 22); ctx.stroke();
    txt("천원복채 · 2027 신년운세 리포트 1,000원", 112, 1198, 32, "#F6D992", 700);
    txt("@cheonwon.saju", W - 112, 1198, 28, "#BCA88E", 600, "right");

    txt("akmal.akitech@gmail.com", 84, 1278, 24, "#BCA88E", 500);
    txt("참고·오락 목적 운세 콘텐츠 · 브라우저에서만 계산돼요", W - 84, 1278, 22, "#8E7B63", 500, "right");
  }

  function saveShareCard(res, opts) {
    opts = opts || {};
    try {
      drawShareCard(res);
      var c = $("share-canvas");
      var filename = "천원복채-2027-" + res.pillars.day.gz + "일주.png";
      function download(blob) {
        if (blob) {
          var url = URL.createObjectURL(blob);
          var a = document.createElement("a");
          a.href = url; a.download = filename;
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
        } else {
          var a2 = document.createElement("a");
          a2.href = c.toDataURL("image/png"); a2.download = filename;
          document.body.appendChild(a2); a2.click(); a2.remove();
        }
        toast("결과 카드를 저장했어요 🖼");
      }
      function handle(blob) {
        if (!blob) { toast("카드 저장에 실패했어요"); return; }
        /* 공유 시트로 이미지 자체를 보내기 (아이폰 사과·크롬: 공유 시트에 인스타그램이 뜸) */
        if (opts.share && typeof navigator.canShare === "function" && typeof File === "function") {
          try {
            var file = new File([blob], filename, { type: "image/png" });
            if (navigator.canShare({ files: [file] })) {
              navigator.share({ files: [file], title: "천원복채 2027 사주 카드" }).then(function () {
                toast("카드 이미지를 보냈어요");
              }, function (err) {
                if (err && err.name === "AbortError") return;
                download(blob);
              });
              return;
            }
          } catch (e) { /* 아래 다운로드로 폴백 */ }
        }
        download(blob);
      }
      if (c.toBlob) c.toBlob(handle, "image/png");
      else download(null);
    } catch (err) {
      toast("카드 저장에 실패했어요");
    }
  }

  /* ============================================================
     8. 결제 UI (미리보기 / 실연동)
     ============================================================ */
  function openSheet(html) {
    $("pay-sheet-body").innerHTML = html;
    $("pay-sheet").hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeSheet() {
    $("pay-sheet").hidden = true;
    document.body.style.overflow = "";
  }
  function closed(e) {
    return e.target.closest && (e.target.closest("[data-sheet-close]") || e.target.id === "pay-sheet" || e.target.id === "pay-sheet-close");
  }

  /* ---------- 구매 확인(엔타이틀먼트) — 서버 검증(paid) 응답으로만 발급 ----------
     · test 모드의 paid_unverified 응답은 저장하지 않는다 (실결제 아님)
     · p= 공유 링크는 live 서버 검증 구매 기록이 있을 때만 열린다 */
  var ENT_KEY = "cheonwon-entitlements-v1";
  function currentPayInput() {
    if (CURRENT && CURRENT.input) return CURRENT.input;
    try { return readForm(); } catch (e) { return null; }
  }
  function inputSig(input) {
    if (!input) return "";
    return [input.calendar === "lunar" ? "lunar" : "solar", input.y, input.m, input.d, input.leap ? 1 : 0,
      (input.hour === null || input.hour === undefined) ? "" : String(input.hour), input.gender === "m" ? "m" : "f"].join("|");
  }
  function loadEntitlements() {
    try { return JSON.parse((window.localStorage && window.localStorage.getItem(ENT_KEY)) || "{}") || {}; } catch (e) { return {}; }
  }
  function saveEntitlement(productKey, input, meta) {
    try {
      if (!window.localStorage || !input) return;
      var all = loadEntitlements();
      all[productKey + "|" + inputSig(input)] = { paymentId: (meta && meta.paymentId) || "", mode: (meta && meta.mode) || "live", ts: Date.now() };
      window.localStorage.setItem(ENT_KEY, JSON.stringify(all));
    } catch (e) {}
  }
  function hasEntitlement(productKey, input) {
    if (!productKey || !input) return false;
    var e = loadEntitlements()[productKey + "|" + inputSig(input)];
    /* 실결제(live) 서버 검증을 통과한 기록만 인정 — 테스트 응답은 인정하지 않는다 */
    return !!(e && e.mode === "live" && e.paymentId);
  }
  function openReportAfterPay(productId, opts) {
    var R = window.YeonbunReports;
    var input = currentPayInput();
    if (!R || typeof R.openPaid !== "function" || !input) { toast("리포트를 여는 모듈을 불러오지 못했어요"); return false; }
    return R.openPaid(productId, input, null, opts || {}) !== false;
  }

  function handlePay(productId) {
    var P = window.YeonbunPayment;
    if (!P) { toast("결제 모듈을 불러오지 못했어요"); return; }
    /* 같은 상품·같은 사주를 이미 결제했다면 다시 결제하지 않고 리포트를 연다 (중복 결제 방지) */
    if (hasEntitlement(productId, currentPayInput())) {
      if (openReportAfterPay(productId, { paid: true })) toast("이미 결제한 리포트예요 — 다시 열었어요");
      return;
    }
    var st = P.status();
    if (!st.ready) {
      /* preview / missing_keys / bad_mode / verify_missing → 결제 시도 자체를 하지 않고 안내만 */
      var product = P.getProduct(productId) || { label: "2027 정미년 신년운세", price: 1000, orderName: "천원복채 2027 신년운세" };
      openPayNotice(product, st);
      return;
    }
    /* 결과를 모르는 이전 결제가 있으면 먼저 확인한다 — 이미 낸 돈을 또 내지 않게 */
    var old = loadPending();
    if (old && (P.getConfig().portone || {}).verifyUrl) {
      toast("이전 결제를 먼저 확인하고 있어요");
      P.verify(old.paymentId, old.productKey).then(function (res) {
        if (res.state === "paid") restoreAndHandle(old, res);
        else if (res.state === "verify_pending") markUnconfirmed(old, res);
        else { clearPending(); startPay(productId); }
      });
      return;
    }
    startPay(productId);
  }
  function startPay(productId) {
    var P = window.YeonbunPayment, payInput = currentPayInput();
    P.pay(productId, function (paymentId) {
      savePending({ paymentId: paymentId, productKey: productId, input: payInput, ts: Date.now() });
    }).then(function (res) { handlePayResult(productId, payInput, res); });
  }
  function markUnconfirmed(p, res) {
    p.unconfirmed = true; savePending(p);
    openVerifyPending(p.paymentId, res.product);
  }

  /* ---------- 진행 중 결제 기록 — 모바일 복귀·확인 지연 복구용 ----------
     결제창을 열 때 저장하고, 결과가 확정되면 바로 지운다. 최대 7일 보관. */
  var PEND_KEY = "cheonwon-pending-payment-v1";
  function loadPending() {
    try {
      var p = JSON.parse(window.localStorage.getItem(PEND_KEY) || "null");
      if (!p || !p.paymentId || !p.productKey || !p.input) return null;
      if (Date.now() - p.ts > 7 * 86400000) { clearPending(); return null; }
      return p;
    } catch (e) { return null; }
  }
  function savePending(p) { try { window.localStorage.setItem(PEND_KEY, JSON.stringify(p)); } catch (e) {} }
  function clearPending() { try { window.localStorage.removeItem(PEND_KEY); } catch (e) {} }

  function openVerifyPending(paymentId, product) {
    openSheet(
      '<div class="sheet-head"><span class="sheet-badge">결제 확인 중</span><h3 id="pay-sheet-title">결제 확인이 늦어지고 있어요</h3></div>'
      + '<div class="sheet-body">' + (product ? '<div class="sheet-product"><div class="sp-row"><span>' + product.label + '</span><b>' + product.price.toLocaleString("ko-KR") + '원</b></div></div>' : '')
      + '<p><b>다시 결제하지 마세요.</b> 결제가 됐는지 확인하는 중이에요. 아래 버튼으로 다시 확인할 수 있어요.</p>'
      + '<p class="sheet-note">결제 번호: <span id="pending-payid"></span><br>계속 안 되면 이 번호를 akmal.akitech@gmail.com으로 보내 주세요.</p>'
      + sheetBizFoot()
      + '<div class="sheet-actions"><button type="button" class="cta-gold" data-verify-retry>다시 확인하기</button><button type="button" class="cta-ghost" data-sheet-close>닫기</button></div></div>'
    );
    var el = $("pending-payid"); if (el) el.textContent = paymentId;   /* 주소에서 온 값일 수 있어 텍스트로만 넣는다 */
  }
  function retryPending() {
    var p = loadPending(), P = window.YeonbunPayment;
    if (!p || !P) { closeSheet(); return; }
    toast("결제를 확인하고 있어요");
    P.verify(p.paymentId, p.productKey).then(function (res) { restoreAndHandle(p, res); });
  }
  /* 새로고침·모바일 복귀 뒤: 결제 때 쓴 사주를 되살리고 결과를 처리한다 */
  function restoreAndHandle(p, res) {
    var r = calc(p.input);
    if (r.ok) { applyInput(p.input); renderResult(p.input, r); showResult(true); pushResultState(); }
    handlePayResult(p.productKey, p.input, res);
  }
  function resumePayment() {
    var sp = new URLSearchParams(location.search || "");
    var back = sp.get("pay") === "return";
    var p = loadPending(), P = window.YeonbunPayment;
    if (back && history.replaceState) { try { history.replaceState(null, "", location.pathname); } catch (e) {} }
    if (!P) return back;
    if (!back) {
      /* 결제 뒤 창을 닫아 돌아오지 못한 경우 — 서버로 조용히 확인하고 결제된 건만 연다 */
      if (p && (P.status() || {}).ready && ((P.getConfig().portone || {}).verifyUrl)) {
        P.verify(p.paymentId, p.productKey).then(function (res) {
          if (res.state === "paid") restoreAndHandle(p, res);
          else if (res.state === "failed") clearPending();
          else if (p.unconfirmed) openVerifyPending(p.paymentId, res.product);
        });
      }
      return false;
    }
    var id = sp.get("paymentId") || "";
    if (!p || (id && id !== p.paymentId)) {
      openSheet('<div class="sheet-head"><span class="sheet-badge">결제 확인 필요</span><h3 id="pay-sheet-title">결제 정보를 찾지 못했어요</h3></div>'
        + '<div class="sheet-body"><p>결제를 시작한 브라우저와 다른 곳에서 열렸을 수 있어요. 결제를 시작한 앱이나 브라우저에서 다시 열어 주세요.</p>'
        + '<p class="sheet-note">결제 번호: <span id="pending-payid"></span></p>' + sheetBizFoot()
        + '<div class="sheet-actions"><button type="button" class="cta-ghost" data-sheet-close>확인</button></div></div>');
      $("pending-payid").textContent = id || "없음";
      return true;
    }
    if (sp.get("code")) {
      restoreAndHandle(p, { ok: false, state: "failed", message: "결제가 취소됐거나 완료되지 않았어요", product: P.getProduct(p.productKey), paymentId: p.paymentId });
      return true;
    }
    P.verify(p.paymentId, p.productKey, true).then(function (res) { restoreAndHandle(p, res); });
    return true;
  }

  function handlePayResult(productId, payInput, res) {
    var P = window.YeonbunPayment;
    var mode = (P.status() || {}).mode;
    if (res.state === "verify_pending") {
      savePending({ paymentId: res.paymentId, productKey: productId, input: payInput, ts: Date.now(), unconfirmed: true });
      openVerifyPending(res.paymentId, res.product);
      return;
    }
    clearPending();
    if (res.state === "paid") {
      /* 서버 검증(verifyUrl) 통과 → 구매 기록 저장 + 해당 상품 리포트 바로 열기 */
      saveEntitlement(productId, payInput, { paymentId: res.paymentId, mode: mode });
      closeSheet();
      if (openReportAfterPay(productId, { paid: true, isTest: mode === "test" })) {
        toast(mode === "test" ? "테스트 결제 확인 — 리포트를 열었어요" : "결제가 확인됐어요 — 리포트를 열었어요");
      } else {
        openSheet(
          '<div class="sheet-head"><span class="sheet-badge">결제 확인 완료</span><h3 id="pay-sheet-title">결제가 확인됐어요</h3></div>'
          + '<div class="sheet-body"><div class="sheet-product"><div class="sp-row"><span>' + res.product.label + '</span><b>' + res.product.price + '원</b></div><small>' + res.product.orderName + '</small></div>'
          + '<p class="sheet-note">결제 번호: ' + res.paymentId + '</p>'
          + sheetBizFoot()
          + '<div class="sheet-actions"><button type="button" class="cta-gold" data-open-paid="' + productId + '">리포트 열기 →</button><button type="button" class="cta-ghost" data-sheet-close>확인</button></div></div>'
        );
      }
    } else if (res.state === "paid_unverified") {
      if (mode === "test") {
        /* 테스트 채널: 실제 청구 없음. 서버 검증 전이므로 안내 + 열기 버튼 (live 에서는 절대 열지 않는다) */
        openSheet(
          '<div class="sheet-head"><span class="sheet-badge">실결제 미청구 테스트 응답</span><h3 id="pay-sheet-title">테스트 결제가 성공했어요</h3></div>'
          + '<div class="sheet-body"><div class="sheet-product"><div class="sp-row"><span>' + res.product.label + '</span><b>' + res.product.price.toLocaleString("ko-KR") + '원</b></div><small>' + res.product.orderName + '</small></div>'
          + '<p><b>실제로 청구된 금액은 없어요.</b> 테스트 결제 채널이 정상 응답했어요.</p>'
          + '<p>서버 검증(verifyUrl)은 아직 연결되지 않아 정식 결제 완료 처리 전 단계예요. 아래 버튼으로 이 사주 리포트를 바로 열어볼 수 있어요.</p>'
          + '<p class="sheet-note">테스트 결제 번호: ' + res.paymentId + '</p>'
          + sheetBizFoot()
          + '<div class="sheet-actions"><button type="button" class="cta-gold" data-open-paid="' + productId + '" data-open-paid-test="1">테스트 리포트 열기 →</button><button type="button" class="cta-ghost" data-sheet-close>닫기</button></div></div>'
        );
      } else {
        /* live 인데 verifyUrl 없음 — 서버 검증 없이 유료 리포트를 절대 열지 않는다 */
        openSheet(
          '<div class="sheet-head"><span class="sheet-badge">결제 확인 필요</span><h3 id="pay-sheet-title">결제 확인 서버가 연결되지 않았어요</h3></div>'
          + '<div class="sheet-body"><div class="sheet-product"><div class="sp-row"><span>' + res.product.label + '</span><b>' + res.product.price + '원</b></div><small>' + res.product.orderName + '</small></div>'
          + '<p>서버 검증 없이는 리포트를 열지 않아요. 실제 청구가 됐다면 결제 번호를 적어 문의해 주세요.</p>'
          + '<p class="sheet-note">결제 번호: ' + res.paymentId + '</p>'
          + sheetBizFoot()
          + '<div class="sheet-actions"><button type="button" class="cta-ghost" data-sheet-close>확인</button></div></div>'
        );
      }
    } else if (res.state === "failed" || res.state === "cancelled") {
      toast(res.message || "결제가 취소됐어요");
    } else {
      openPayNotice(res.product, P.status());
    }
  }

  function openPayNotice(product, st) {
    var verifyMissing = st && st.state === "verify_missing";
    openSheet(
      '<div class="sheet-head"><span class="sheet-badge">' + (verifyMissing ? "실결제 준비 중" : "결제 준비 중") + '</span><h3 id="pay-sheet-title">' + (verifyMissing ? "결제 확인 서버 연결 전이에요" : "결제 심사 진행 중이에요") + '</h3></div>'
      + '<div class="sheet-body">'
      + '<p>지금은 <b>실제 결제가 진행되지 않아요.</b> ' + (verifyMissing ? "결제 확인(검증) 서버가 연결되면 이 버튼으로 바로 열려요." : "결제 심사가 끝나면 이 버튼으로 바로 열려요.") + '</p>'
      + '<div class="sheet-product"><div class="sp-row"><span>' + product.label + '</span><b>' + (product.price ? product.price.toLocaleString("ko-KR") : "") + '원</b></div><small>' + product.orderName + '</small></div>'
      + '<p class="sheet-note">결제 심사 진행 중이에요. 열리면 인스타그램 @cheonwon.saju에서 가장 먼저 알려드릴게요.</p>'
      + sheetBizFoot()
      + '<div class="sheet-actions"><a class="cta-insta" href="https://www.instagram.com/cheonwon.saju" target="_blank" rel="noopener">인스타그램 팔로우하고 소식 받기</a><button type="button" class="cta-ghost" data-sheet-close>확인</button></div>'
      + '</div>'
    );
  }

  /* 결제 안내 시트 하단 — 사업자 정보·정책 링크 한 줄 (2026-12-29) */
  function sheetBizFoot() {
    return '<p class="sheet-biz">' + bizInfoText() + '</p>'
      + '<p class="sheet-links"><a href="store-pack/terms-of-service.html">이용약관</a> · <a href="store-pack/privacy-policy.html">개인정보처리방침</a> · <a href="store-pack/refund-policy.html">환불규정</a></p>';
  }

  /* ============================================================
     9. 초기화
     ============================================================ */
  function bizInfoText() {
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
  function bizBarText() {
    var cfg = window.YEONBUN_CONFIG || {};
    var b = cfg.business || {};
    var parts = [];
    if (b.name) parts.push(b.name);
    if (b.ceo) parts.push("대표 " + b.ceo);
    if (b.bizNumber) parts.push("사업자등록번호 " + b.bizNumber);
    if (b.address) parts.push(b.address);
    if (b.telecomSalesNumber) parts.push("통신판매업 신고번호 " + b.telecomSalesNumber);
    else parts.push("통신판매업 신고번호 준비 중");
    if (b.contactEmail) parts.push(b.contactEmail);
    return parts.join(" · ");
  }
  function renderBizInfo() {
    var text = bizInfoText();
    document.querySelectorAll("[data-biz-info]").forEach(function (el) { el.textContent = text; });
    var barText = bizBarText();
    document.querySelectorAll("[data-biz-bar]").forEach(function (el) { el.textContent = barText; });
  }

  function readQueryInput(sp, prefix) {
    return {
      calendar: sp.get(prefix + "cal") === "lunar" ? "lunar" : "solar",
      y: Number(sp.get(prefix + "y")), m: Number(sp.get(prefix + "m")), d: Number(sp.get(prefix + "d")),
      leap: sp.get(prefix + "leap") === "1",
      hour: sp.get(prefix + "h") === null ? "" : sp.get(prefix + "h"),
      gender: sp.get(prefix + "g") === "m" ? "m" : "f",
      topic: prefix ? null : sp.get("topic")
    };
  }

  function tryAutoFromQuery() {
    var sp = new URLSearchParams(location.search || "");
    if (!sp.has("y") || !sp.has("m") || !sp.has("d")) return false;
    var input = readQueryInput(sp, "");
    var res = calc(input);
    if (!res.ok) return false;
    applyInput(input);

    var R = window.YeonbunReports;
    var pKey = (R && typeof R.normalizeProductKey === "function") ? R.normalizeProductKey(sp.get("p")) : null;
    var inputB = null;
    var blocked = null;
    var paidAllowed = false;

    if (pKey) {
      if (pKey === "couple1000" && sp.has("by") && sp.has("bm") && sp.has("bd")) {
        inputB = readQueryInput(sp, "b");
        if (!calc(inputB).ok) inputB = null;
      }
      /* P0: p= 링크는 검증된 실결제 구매 기록(entitlement)이 있을 때만 연다.
         없으면 유료 본문을 차단하고 무료 결과 + 해당 상품 결제 카드로 안내한다. */
      paidAllowed = hasEntitlement(pKey, input);
      if (!paidAllowed) blocked = pKey;
    }

    renderResult(input, res, { shared: true, blockedProduct: blocked });
    showResult(true);

    if (paidAllowed && R && typeof R.openShared === "function") {
      R.openShared(pKey, input, inputB, { paid: true });
    }
    /* p= 차단 시에는 자동으로 상품 카드까지 스크롤하지 않는다 — 맨 위 차단 배너가 먼저 보이게 두고,
       카드 이동은 배너의 '1,000원으로 내 리포트 보기 ↓' 버튼을 눌렀을 때만 일어난다. */
    if (blocked) window.scrollTo(0, 0);
    return true;
  }

  function init() {
    renderBizInfo();
    bindBizBar();
    bindHistory();
    bindForm();
    bindSavedBox();
    if (window.YeonbunPayment && window.YeonbunPayment.status) {
      var st = window.YeonbunPayment.status();
      if (window.console && console.info) console.info("[천원복채] 결제 상태:", st.state, "-", st.message);
    }
    $("result-body").addEventListener("click", onResultClick);
    $("pay-sheet-close").addEventListener("click", closeSheet);
    $("pay-sheet").addEventListener("click", function (e) { if (closed(e)) closeSheet(); });
    $("pay-sheet-body").addEventListener("click", function (e) {
      if (closed(e)) closeSheet();
      if (e.target.closest && e.target.closest("[data-verify-retry]")) { closeSheet(); retryPending(); return; }
      /* 테스트 결제 응답 시트의 '테스트 리포트 열기' 버튼 (test 모드에서만 렌더됨) */
      var op = e.target.closest ? e.target.closest("[data-open-paid]") : null;
      if (!op) return;
      var pid = op.getAttribute("data-open-paid");
      var isTest = op.getAttribute("data-open-paid-test") === "1";
      closeSheet();
      if (openReportAfterPay(pid, { isTest: isTest })) {
        toast(isTest ? "테스트 리포트를 열었어요 · 실제 청구 없음" : "리포트를 열었어요");
      }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("pay-sheet").hidden) closeSheet(); });

    /* 테스트·디버깅용 공개 API — 공유 링크(p)로 리포트를 여는 tryAutoFromQuery 보다 먼저 준비 */
    window.YeonbunSaju = {
      version: "1.2.0",
      calc: calc,
      calcDaewoon: calcDaewoon,
      computePillars: computePillars,
      lunarToJdn: lunarToJdn,
      jdnToLunar: jdnToLunar,
      dateToJdn: dateToJdn,
      jdnToDate: jdnToDate,
      sunLongitude: sunLongitude,
      tenGodIdx: tenGodIdx,
      months2027: months2027,
      quarterFlow2027: quarterFlow2027,
      renderResult: renderResult,
      bizInfoText: bizInfoText,
      jieqiBoundaryNote: jieqiBoundaryNote,
      openShare: openShareSheet,
      saveShareCard: saveShareCard,
      drawShareCard: function () { if (!CURRENT) return false; drawShareCard(CURRENT.res); return true; },
      buyProduct: handlePay,
      hasEntitlement: hasEntitlement,
      getCurrent: function () { return CURRENT; }
    };

    if (!resumePayment()) tryAutoFromQuery();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
