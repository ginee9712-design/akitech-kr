/* 페이앱 결제 링크 자리 — Jenny가 페이앱에서 링크를 만들면 주소만 여기에 넣으면
   /buy/ 화면의 "주문서 작성" 위에 "카드로 결제" 버튼이 자동으로 생깁니다.
   (링크를 만들고 여기 넣은 뒤 커밋·푸시하면 바로 반영됩니다.)

   키 이름: <툴>-basic / <툴>-dash
   툴: shipping(선박 대리점) · forwarding(포워딩) · customs(관세사) · warehouse(창고·내륙운송)
   금액은 부가세 포함 착수금입니다.

   예) "shipping-basic": "https://payapp.kr/L/abcd1234",
*/
window.AKITECH_PAYAPP = {
  "shipping-basic": "",
  "shipping-dash": "",
  "forwarding-basic": "",
  "forwarding-dash": "",
  "customs-basic": "",
  "customs-dash": "",
  "warehouse-basic": "",
  "warehouse-dash": ""
};
