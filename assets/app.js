/* ============ السفير — سكربت المنصة ============ */
(function () {
  'use strict';

  /* ---------- إعدادات المنصة ---------- */
  var CONFIG = {
    /* رقم واتساب الأستاذ بالصيغة الدولية من غير + أو مسافات، مثال: '201012345678'
       أول ما الرقم يتحط هنا، كل أزرار «احجز مع السفير» بتفتح واتساب على طول. */
    whatsapp: '201102648704',
    scheduleNote: 'الحصص في سنتر حدائق القبة',
    storeKey: 'safeer.student.v1',
    usedKey: 'safeer.used.v1'
  };

  var GRADES = { g1: 'أولى إعدادي', g2: 'تانية إعدادي', g3: 'تالتة إعدادي' };

  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- أرقام عربية ---------- */
  var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function toAr(n) {
    return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; });
  }

  /* ---------- شريط العرض ---------- */
  var demoBar = $('#demoBar');
  var closeDemo = $('[data-close-demo]');
  if (closeDemo && demoBar) {
    closeDemo.addEventListener('click', function () { demoBar.classList.add('is-hidden'); });
  }

  /* ---------- الهيدر + شريط التقدم ---------- */
  var header = $('#siteHeader');
  var bar = $('#progressBar');
  var heroPhoto = $('.hero__photo');
  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (header) header.classList.toggle('is-stuck', y > 12);
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + '%';
    }
    if (heroPhoto && y < window.innerHeight * 1.2) {
      heroPhoto.style.transform = 'scale(1.06) translateY(' + (y * 0.12) + 'px)';
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---------- قائمة الموبايل ---------- */
  var burger = $('#burger');
  var nav = $('#nav');
  function closeNav() {
    if (!nav || !burger) return;
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', closeNav); });
  }

  /* ---------- ظهور العناصر ---------- */
  var reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
    var vh = window.innerHeight || 800;
    reveals.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > 0) el.classList.add('is-in');
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- العدادات ---------- */
  var counters = $$('[data-count]');
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var start = null, dur = 1100;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = toAr(Math.round(target * eased));
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
    setTimeout(function () { el.textContent = toAr(target); }, 1500);
  }
  if ('IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCounter(e.target); io2.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { io2.observe(el); });
  }

  /* ---------- تبويبات الجدول ---------- */
  var tabs = $$('.sched__tab');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      $$('.sched__panel').forEach(function (p) { p.classList.remove('is-active'); });
      var panel = document.getElementById(tab.getAttribute('data-tab'));
      if (panel) panel.classList.add('is-active');
    });
  });

  /* ---------- المودال ---------- */
  var modal = $('#modal');
  var modalBody = $('#modalBody');
  var lastFocus = null;

  function openModal(tplId) {
    var tpl = document.getElementById('tpl-' + tplId);
    if (!tpl || !modal || !modalBody) return;
    lastFocus = document.activeElement;
    modalBody.innerHTML = '';
    modalBody.appendChild(tpl.content.cloneNode(true));
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    var x = $('.modal__x', modal);
    if (x) x.focus();
  }

  function openHtml(html) {
    if (!modal || !modalBody) return;
    lastFocus = document.activeElement;
    modalBody.innerHTML = html;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    var x = $('.modal__x', modal);
    if (x) x.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    modalBody.innerHTML = '';
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  $$('[data-modal]').forEach(function (btn) {
    btn.addEventListener('click', function () { openModal(btn.getAttribute('data-modal')); });
  });

  if (modal) {
    $$('[data-close-modal]', modal).forEach(function (el) {
      el.addEventListener('click', closeModal);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeModal(); closeNav(); }
  });

  /* ---------- اختيار المرحلة من كروت المراحل ---------- */
  $$('[data-stage]').forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = $('#fStage');
      if (!sel) return;
      var val = a.getAttribute('data-stage');
      Array.prototype.forEach.call(sel.options, function (o) {
        if (o.textContent.trim() === val) sel.value = o.textContent;
      });
    });
  });

  /* ============================================================
     الدخول بالكود + الفيديوهات المقفولة
     كل البيانات على جهاز الطالب (localStorage) — مفيش سيرفر.
     ============================================================ */
  var CODES = window.SAFEER_CODES || null;
  var student = null;

  function readStudent() {
    try {
      var raw = window.localStorage.getItem(CONFIG.storeKey);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || !o.grade || !GRADES[o.grade]) return null;
      return o;
    } catch (e) { return null; }
  }

  function saveStudent(o) {
    try { window.localStorage.setItem(CONFIG.storeKey, JSON.stringify(o)); } catch (e) {}
    student = o;
  }

  function dropStudent() {
    try { window.localStorage.removeItem(CONFIG.storeKey); } catch (e) {}
    student = null;
  }

  /* الأكواد اللي اتستخدمت على الجهاز ده — الكود مبيشتغلش مرتين */
  function readUsed() {
    try {
      var raw = window.localStorage.getItem(CONFIG.usedKey);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function markUsed(code) {
    var key = CODES ? CODES.normalize(code) : String(code || '');
    var arr = readUsed();
    if (arr.indexOf(key) === -1) {
      arr.push(key);
      try { window.localStorage.setItem(CONFIG.usedKey, JSON.stringify(arr)); } catch (e) {}
    }
  }

  function isUsed(code) {
    var key = CODES ? CODES.normalize(code) : String(code || '');
    return readUsed().indexOf(key) !== -1;
  }

  function validPhone(v) {
    var d = String(v || '').replace(/[^\d]/g, '');
    return d.length >= 10 && d.length <= 15;
  }

  /* ----- واجهة الحساب ----- */
  var loginForm = $('#loginForm');
  var accountMsg = $('#accountMsg');
  var dash = $('#dash');
  var acctChip = $('#acctChip');
  var gateEl = $('#gate');

  function msg(text, kind) {
    if (!accountMsg) return;
    accountMsg.className = 'account__msg is-on account__msg--' + (kind || 'info');
    accountMsg.textContent = text;
  }
  function clearMsg() {
    if (accountMsg) { accountMsg.className = 'account__msg'; accountMsg.textContent = ''; }
  }

  function firstName(n) { return String(n || '').trim().split(/\s+/)[0] || 'طالب'; }

  /* الدخول مش بوابة على المنصة — الحساب صفحة عادية في القايمة */
  function setGate(open) {
    document.body.classList.remove('is-gated');
    document.body.style.overflow = '';
    if (open && window.SAFEER_GO) window.SAFEER_GO('account', true);
  }

  function resetGrades() {
    $$('.stage[data-grade]').forEach(function (el) { el.style.display = ''; });
    $$('.video[data-grade]').forEach(function (v) { v.style.display = ''; });
    $$('.sched__tab[data-grade]').forEach(function (t, i) {
      t.style.display = '';
      var on = i === 0;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      var panel = document.getElementById(t.getAttribute('data-tab'));
      if (panel) panel.classList.toggle('is-active', on);
    });
  }

  /* بيقفل المنصة على صف الطالب: كروت الصفوف والجدول والفيديوهات */
  function filterGrade(g) {
    $$('.stage[data-grade]').forEach(function (el) {
      el.style.display = (el.getAttribute('data-grade') === g) ? '' : 'none';
    });
    $$('.sched__tab[data-grade]').forEach(function (t) {
      var on = t.getAttribute('data-grade') === g;
      t.style.display = on ? '' : 'none';
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      var panel = document.getElementById(t.getAttribute('data-tab'));
      if (panel) panel.classList.toggle('is-active', on);
    });
    $$('.video[data-grade]').forEach(function (v) {
      v.style.display = (v.getAttribute('data-grade') === g) ? '' : 'none';
    });
  }

  function renderStudent() {
    var logged = !!student;
    if (loginForm) loginForm.hidden = logged;
    if (dash) dash.classList.toggle('is-on', logged);
    var hdrOut = $('#hdrLogout');
    if (hdrOut) hdrOut.classList.toggle('is-on', logged);
    if (acctChip) {
      acctChip.classList.toggle('is-on', logged);
      acctChip.innerHTML = logged
        ? 'أهلاً <b>' + firstName(student.name) + '</b><span class="chip-grade"> · ' + GRADES[student.grade] + '</span>'
        : 'دخول الطلاب';
    }
    if (logged && dash) {
      var g = $('#dashGrade'); if (g) g.textContent = GRADES[student.grade];
      var n = $('#dashName'); if (n) n.textContent = student.name;
      var c = $('#dashCode');
      if (c) c.textContent = CODES ? CODES.pretty(student.code) : student.code;
      var p1 = $('#dashPhone'); if (p1) p1.textContent = student.phone;
      var p2 = $('#dashParent'); if (p2) p2.textContent = student.parentPhone;
      var p3 = $('#dashCenter'); if (p3) p3.textContent = student.center || '—';
    }
    paintVideos();
    if (logged) { filterGrade(student.grade); }
    else { resetGrades(); }
  }

  /* ----- الفيديوهات ----- */
  var videos = $$('.video');

  function paintVideos() {
    videos.forEach(function (v) {
      var g = v.getAttribute('data-grade');
      var open = !!student && student.grade === g;
      v.classList.toggle('is-open', open);
      v.classList.toggle('is-locked', !open);
      var cta = $('.video__cta', v);
      if (cta) cta.textContent = open ? 'شغّل الحصة' : 'افتح بكود ' + (GRADES[g] || '');
      v.setAttribute('aria-label',
        (v.getAttribute('data-title') || '') + (open ? ' — متاحة لك' : ' — مقفولة'));
    });
  }

  videos.forEach(function (v) {
    v.addEventListener('click', function () {
      var g = v.getAttribute('data-grade');
      if (!student) {
        msg('الفيديوهات لطلبة المنصة بس. دخّل كود صفك وهتفتح كل حصص ' + (GRADES[g] || '') + '.', 'info');
        setGate(true);
        return;
      }
      if (student.grade !== g) {
        msg('الفيديو ده لـ' + (GRADES[g] || 'صف تاني') + ' — كودك بيفتح ' + GRADES[student.grade] + ' بس.', 'err');
        setGate(true);
        return;
      }
      var yt = v.getAttribute('data-yt') || '';
      var title = v.getAttribute('data-title') || 'الحصة';
      var dur = v.getAttribute('data-dur') || '';
      var body;
      if (yt) {
        body = '<h3 id="modalTitle">' + title + '</h3>' +
          '<p class="modal__lede">' + GRADES[g] + ' · ' + dur + '</p>' +
          '<div class="player"><iframe src="https://www.youtube-nocookie.com/embed/' + yt +
          '?rel=0&modestbranding=1" title="' + title +
          '" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture" allowfullscreen loading="lazy"></iframe></div>';
      } else {
        body = '<h3 id="modalTitle">' + title + '</h3>' +
          '<p class="modal__lede">' + GRADES[g] + ' · ' + dur + '</p>' +
          '<div class="player"><div class="player__empty">الحصة اتفتحت لك ✅<br>لينك الفيديو بيتحط من عند الأستاذ — أول ما يترفع هيتشغّل هنا على طول.</div></div>';
      }
      openHtml(body);
    });
  });

  /* ----- فورم الدخول ----- */
  function setErr(id, text) {
    var input = document.getElementById(id);
    var err = $('[data-err="' + id + '"]');
    var field = input ? input.closest('.field') : null;
    if (field) field.classList.toggle('has-error', !!text);
    if (err) err.textContent = text || '';
  }

  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      clearMsg();

      var name = ($('#lName') || {}).value || '';
      var phone = ($('#lPhone') || {}).value || '';
      var parent = ($('#lParent') || {}).value || '';
      var codeRaw = ($('#lCode') || {}).value || '';
      var center = (($('#lCenter') || {}).value || '').trim();
      var picked = ($('input[name="lGrade"]:checked', loginForm) || {}).value || '';
      name = name.trim(); phone = phone.trim(); parent = parent.trim();

      var ok = true;
      if (name.length < 2) { setErr('lName', 'اكتب اسمك بالكامل'); ok = false; } else setErr('lName', '');
      if (!validPhone(phone)) { setErr('lPhone', 'اكتب رقم موبايل صحيح'); ok = false; } else setErr('lPhone', '');
      if (!validPhone(parent)) { setErr('lParent', 'اكتب رقم ولي الأمر'); ok = false; } else setErr('lParent', '');
      if (!center) { setErr('lCenter', 'اختار السنتر'); ok = false; } else setErr('lCenter', '');
      if (!picked) { setErr('lGrade', 'اختار صفك'); ok = false; } else setErr('lGrade', '');
      if (!ok) { msg('لسه ناقص بيانات — كمّلها كلها الأول.', 'err'); return; }

      if (!CODES) {
        msg('مشكلة في تحميل نظام الأكواد. حدّث الصفحة وحاول تاني.', 'err');
        return;
      }

      var codeGrade = CODES.check(codeRaw);
      if (!codeGrade) {
        setErr('lCode', 'الكود غلط');
        msg('الكود ده مش مظبوط. الكود أرقام بس من ١٠ لـ١٥ رقم — راجع الأرقام زي ما الأستاذ بعتهالك بالظبط.', 'err');
        return;
      }
      if (isUsed(codeRaw)) {
        setErr('lCode', 'الكود مستخدم');
        msg('الكود ده اتستخدم قبل كده على الجهاز ده، ومينفعش يتسجل تاني. لو الكود بتاعك وإنت غيّرت جهاز، كلم الأستاذ.', 'err');
        return;
      }
      if (codeGrade !== picked) {
        setErr('lCode', 'الكود لصف تاني');
        msg('الكود ده بتاع ' + GRADES[codeGrade] + '، وإنت مختار ' + GRADES[picked] +
            '. يا إما تختار ' + GRADES[codeGrade] + '، يا إما تطلب من الأستاذ كود ' + GRADES[picked] + '.', 'err');
        return;
      }
      setErr('lCode', '');

      markUsed(codeRaw);
      saveStudent({
        name: name, phone: phone, parentPhone: parent,
        center: center,
        grade: codeGrade,
        code: CODES.pretty(codeRaw),
        at: new Date().toISOString()
      });
      renderStudent();
      msg('تمام يا ' + firstName(name) + ' — اتفتحت لك حصص ' + GRADES[codeGrade] + '. براحتك في المشاهدة.', 'ok');
      if (window.SAFEER_GO) window.SAFEER_GO('videos', true);
      var lib = $('#videos');
      if (lib) setTimeout(function () { lib.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 600);
    });

    $$('input', loginForm).forEach(function (el) {
      el.addEventListener('input', function () { setErr(el.id, ''); });
    });
  }

  var hdrLogout = $('#hdrLogout');
  if (hdrLogout) {
    hdrLogout.addEventListener('click', function () {
      if (!window.confirm('خروج؟ الكود اللي دخلت بيه مش هينفع تاني على الجهاز ده.')) return;
      dropStudent();
      document.documentElement.classList.remove('has-session');
      renderStudent();
      clearMsg();
      msg('خرجت من حسابك. الكود بتاعك خلص — لو محتاج تدخل تاني اطلب كود جديد من الأستاذ.', 'info');
    });
  }

  var logoutBtn = $('#logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function () {
      if (!window.confirm('لو خرجت، الكود اللي دخلت بيه مش هينفع تاني على الجهاز ده. متأكد؟')) return;
      dropStudent();
      renderStudent();
      clearMsg();
      msg('خرجت من حسابك على الجهاز ده. الكود بتاعك لسه شغال — اكتبه تاني في أي وقت.', 'info');
    });
  }

  var goVideos = $('#goVideos');
  if (goVideos) {
    goVideos.addEventListener('click', function () {
      setGate(false);
      var v = $('#videos');
      if (v) setTimeout(function () { v.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 120);
    });
  }

  if (acctChip) {
    acctChip.addEventListener('click', function () {
      if (window.SAFEER_GO) window.SAFEER_GO('account', true);
    });
  }

  $$('[data-open-gate]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (window.SAFEER_GO) window.SAFEER_GO('account', true);
      closeNav();
    });
  });

  /* ---------- فورم الحجز ---------- */
  var form = $('#bookingForm');
  var done = $('#formDone');
  var waBtn = $('#waBtn');

  function setError(id, m) {
    var input = document.getElementById(id);
    var err = $('[data-err="' + id + '"]');
    var field = input ? input.closest('.field') : null;
    if (field) field.classList.toggle('has-error', !!m);
    if (err) err.textContent = m || '';
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#fName').value.trim();
      var phone = $('#fPhone').value.trim();
      var stage = $('#fStage').value;
      var course = $('#fCourse').value;
      var ok = true;

      if (name.length < 2) { setError('fName', 'اكتب اسم الطالب'); ok = false; } else setError('fName', '');
      if (!validPhone(phone)) { setError('fPhone', 'اكتب رقم موبايل صحيح'); ok = false; } else setError('fPhone', '');
      if (!stage) { setError('fStage', 'اختار الصف'); ok = false; } else setError('fStage', '');
      if (!ok) return;

      $('#doneName').textContent = name;
      $('#doneSummary').textContent = stage + ' — ' + course + ' · رقم التواصل: ' + phone;

      if (waBtn) {
        if (CONFIG.whatsapp) {
          var m2 = 'السلام عليكم، أنا ' + name + ' — عايز أحجز في ' + stage + ' (' + course + '). رقمي: ' + phone;
          waBtn.href = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(m2);
          waBtn.hidden = false;
        } else { waBtn.hidden = true; }
      }

      form.hidden = true;
      done.hidden = false;
      done.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    $$('input, select', form).forEach(function (el) {
      el.addEventListener('input', function () { setError(el.id, ''); });
    });
  }

  var resetBtn = $('#resetForm');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      if (done) done.hidden = true;
      if (form) { form.hidden = false; form.reset(); }
    });
  }

  /* ---------- شبكة أمان: المحتوى يظهر مهما حصل ---------- */
  window.setTimeout(function () {
    $$('.hero__title-big, .hero__title-sub, .hero__lede, .hero__actions, .hero__stats, .hero .eyebrow, .hero__side')
      .forEach(function (el) { el.style.animation = 'none'; });
    $$('[data-reveal]').forEach(function (el) { el.classList.add('is-in'); });
  }, 2400);

  /* ---------- ضوء الماوس على الكروت ---------- */
  if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    $$('.stage, .course, .doc').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- أزرار «احجز مع السفير» على واتساب ---------- */
  var waLinks = $$('[data-wa]');
  if (CONFIG.whatsapp && waLinks.length) {
    var waMsg = encodeURIComponent('السلام عليكم، عايز أحجز مع الأستاذ محمود عصام — منصة السفير');
    waLinks.forEach(function (a) {
      a.href = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + waMsg;
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  /* ---------- زر الرجوع لفوق ---------- */
  var toTop = $('#toTop');
  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    window.addEventListener('scroll', function () {
      toTop.classList.toggle('is-on', (window.pageYOffset || 0) > 700);
    }, { passive: true });
  }

  /* ---------- سنة الفوتر ---------- */
  var y = new Date().getFullYear();
  var credit = $('.footer__credit');
  if (credit && y > 2026) {
    credit.insertAdjacentHTML('beforebegin', '<p>© ' + toAr(y) + '</p>');
  }

  /* ---------- تشغيل حالة الحساب ---------- */
  student = readStudent();
  renderStudent();
})();


/* ---------- راوتر الصفحات + حركة الطيران ---------- */
(function () {
  var main = document.getElementById('top');
  if (!main) return;
  var els = Array.prototype.slice.call(main.querySelectorAll('[data-page]'));
  var groups = {};
  els.forEach(function (el) {
    var k = el.getAttribute('data-page');
    (groups[k] = groups[k] || []).push(el);
  });
  var current = 'home';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function paint(id) {
    els.forEach(function (el) {
      el.classList.toggle('is-page-on', el.getAttribute('data-page') === id);
    });
  }

  function setHash(id) {
    try { history.replaceState(null, '', '#' + id); } catch (e) { }
  }

  function go(id, animate) {
    if (!groups[id]) return false;
    if (id === current) { window.scrollTo({ top: 0, behavior: 'smooth' }); return true; }
    current = id;
    setHash(id);
    if (!animate || reduce) {
      paint(id);
      window.scrollTo(0, 0);
      return true;
    }
    main.classList.remove('page-in');
    main.classList.add('page-out');
    setTimeout(function () {
      paint(id);
      window.scrollTo(0, 0);
      main.classList.remove('page-out');
      main.classList.add('page-in');
      setTimeout(function () { main.classList.remove('page-in'); }, 700);
    }, 260);
    return true;
  }

  window.SAFEER_GO = go;

  function navClose() {
    var nav = document.getElementById('nav');
    var burger = document.getElementById('burger');
    if (nav) nav.classList.remove('is-open');
    if (burger) burger.setAttribute('aria-expanded', 'false');
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    if (a.hasAttribute('data-wa') || a.hasAttribute('data-open-gate')) return;
    var id = a.getAttribute('href').slice(1);
    if (!groups[id]) return;
    e.preventDefault();
    e.stopPropagation();
    navClose();
    go(id, true);
  }, true);

  var start = (location.hash || '').slice(1);
  paint(groups[start] ? start : 'home');
  current = groups[start] ? start : 'home';
})();
