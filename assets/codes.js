/* ============================================================
   السفير — أكواد الاشتراك (أرقام فقط)
   الكود: ١٠ أرقام (أو ١٢ / ١٥)
   أول رقم = الصف: 1 = أولى إعدادي، 2 = تانية، 3 = تالتة
   آخر رقم = رقم تحقق (Luhn) عشان الأخطاء المطبعية تترفض
   ملاحظة: التحقق بيحصل على الجهاز، فده «تعمية» مش حماية كاملة.
   ============================================================ */
(function (w) {
  'use strict';

  var GRADE_BY_PREFIX = { '1': 'g1', '2': 'g2', '3': 'g3' };

  function normalize(code) {
    return String(code || '').replace(/[^\d]/g, '');
  }

  function luhnDigit(body) {
    var sum = 0, dbl = true;
    for (var i = body.length - 1; i >= 0; i--) {
      var d = body.charCodeAt(i) - 48;
      if (dbl) { d *= 2; if (d > 9) d -= 9; }
      sum += d;
      dbl = !dbl;
    }
    return String((10 - (sum % 10)) % 10);
  }

  function luhnOk(num) {
    var sum = 0, dbl = false;
    for (var i = num.length - 1; i >= 0; i--) {
      var d = num.charCodeAt(i) - 48;
      if (dbl) { d *= 2; if (d > 9) d -= 9; }
      sum += d;
      dbl = !dbl;
    }
    return sum % 10 === 0;
  }

  function randDigit() {
    var b = new Uint8Array(1);
    if (w.crypto && w.crypto.getRandomValues) { w.crypto.getRandomValues(b); return String(b[0] % 10); }
    return String(Math.floor(Math.random() * 10));
  }

  /* len = طول الكود كله (١٠ / ١٢ / ١٥) */
  function make(gradeDigit, len) {
    len = parseInt(len, 10) || 10;
    if (len < 10) len = 10;
    if (len > 15) len = 15;
    var body = String(gradeDigit);
    while (body.length < len - 1) body += randDigit();
    return body + luhnDigit(body);
  }

  function check(code) {
    var c = normalize(code);
    if (c.length < 10 || c.length > 15) return null;
    var g = GRADE_BY_PREFIX[c.charAt(0)];
    if (!g) return null;
    if (!luhnOk(c)) return null;
    return g;
  }

  function pretty(code) { return normalize(code); }

  w.SAFEER_CODES = {
    make: make, check: check, pretty: pretty, normalize: normalize,
    luhnDigit: luhnDigit, hash: function (s) {
      var h = 2166136261 >>> 0;
      for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
      h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; h ^= h >>> 15;
      return h >>> 0;
    }
  };
})(window);
