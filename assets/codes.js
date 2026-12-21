/* ============================================================
   السفير — مولّد ومُتحقّق أكواد الاشتراك (client-side)
   الكود شكله: SF-2-8K3P-Q7M  = SF + رقم الصف + ٤ حروف + ٣ حروف تحقق
   ملاحظة أمان: الكود بيتراجع على جهاز الطالب، مش على سيرفر.
   يعني الحماية هنا «تعمية» مش تشفير حقيقي — أي حد يقرا الملف
   يقدر يفهم المنطق. التفاصيل في admin.html.
   ============================================================ */
(function (w) {
  'use strict';

  var ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 حرف، من غير 0/O و1/I
  var SECRET = 'SFR|2026|SAFEER|v1';             // لو اتغير، كل الأكواد القديمة تبقى غلط

  function h32(s) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; h ^= h >>> 15;
    return h >>> 0;
  }

  function chk(gradeDigit, serial) {
    var n = h32(SECRET + '|' + gradeDigit + '|' + serial);
    var out = '';
    for (var i = 0; i < 3; i++) out += ALPHA[(n >>> (i * 5)) & 31];
    return out;
  }

  function normalize(code) {
    return String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  }

  function randomSerial() {
    var out = '';
    var buf = new Uint8Array(4);
    if (w.crypto && w.crypto.getRandomValues) w.crypto.getRandomValues(buf);
    else for (var i = 0; i < 4; i++) buf[i] = Math.floor(Math.random() * 256);
    for (var j = 0; j < 4; j++) out += ALPHA[buf[j] & 31];
    return out;
  }

  function make(gradeDigit, serial) {
    gradeDigit = String(gradeDigit);
    serial = serial || randomSerial();
    return 'SF-' + gradeDigit + '-' + serial + '-' + chk(gradeDigit, serial);
  }

  /* بيرجّع 'g1' أو 'g2' أو 'g3' أو null */
  function check(code) {
    var c = normalize(code);
    if (c.length !== 10 || c.slice(0, 2) !== 'SF') return null;
    var g = c.charAt(2);
    if (g !== '1' && g !== '2' && g !== '3') return null;
    var serial = c.slice(3, 7);
    var tail = c.slice(7);
    for (var i = 0; i < serial.length; i++) {
      if (ALPHA.indexOf(serial.charAt(i)) === -1) return null;
    }
    if (chk(g, serial) !== tail) return null;
    return 'g' + g;
  }

  function pretty(code) {
    var c = normalize(code);
    if (c.length !== 10) return String(code || '');
    return 'SF-' + c.charAt(2) + '-' + c.slice(3, 7) + '-' + c.slice(7);
  }

  w.SAFEER_CODES = {
    make: make, check: check, pretty: pretty, normalize: normalize,
    randomSerial: randomSerial, hash: h32
  };
})(window);
