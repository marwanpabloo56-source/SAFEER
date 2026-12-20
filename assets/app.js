/* ============ السفير — سكربت المنصة ============ */
(function () {
  'use strict';

  /* ---------- إعدادات المنصة ----------
     لما الأستاذ يبعت رقمه، اكتبه هنا وكل أزرار الواتساب هتشتغل تلقائيًا.
     whatsapp: أرقام بصيغة دولية من غير + أو مسافات (مثال: 201012345678)
  */
  var CONFIG = {
    /* رقم واتساب الأستاذ بالصيغة الدولية من غير + أو مسافات، مثال: '201012345678'
       أول ما الرقم يتحط هنا، كل أزرار «احجز مع السفير» بتفتح واتساب على طول. */
    whatsapp: '',
    scheduleNote: 'الحصص في سنتر حدائق القبة'
  };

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
    closeDemo.addEventListener('click', function () {
      demoBar.classList.add('is-hidden');
    });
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
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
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
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
    /* كشف فوري لأي عنصر ظاهر في أول شاشة (من غير انتظار السكرول) */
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
  counters.forEach(function (el) {
    el.setAttribute('data-final', el.textContent);
  });
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var start = null;
    var dur = 1100;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = toAr(Math.round(target * eased));
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
    setTimeout(function () {
      el.textContent = toAr(target);
    }, 1500);
  }
  if ('IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          runCounter(e.target);
          io2.unobserve(e.target);
        }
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

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  $$('[data-modal]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openModal(btn.getAttribute('data-modal'));
    });
  });

  $$('.video').forEach(function (v) {
    v.addEventListener('click', function () { openModal('video'); });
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

  /* ---------- فورم الحجز ---------- */
  var form = $('#bookingForm');
  var done = $('#formDone');
  var waBtn = $('#waBtn');

  function setError(id, msg) {
    var input = document.getElementById(id);
    var err = $('[data-err="' + id + '"]');
    var field = input ? input.closest('.field') : null;
    if (field) field.classList.toggle('has-error', !!msg);
    if (err) err.textContent = msg || '';
  }

  function validPhone(v) {
    var digits = v.replace(/[^\d]/g, '');
    return digits.length >= 10 && digits.length <= 15;
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = $('#fName').value.trim();
      var phone = $('#fPhone').value.trim();
      var stage = $('#fStage').value;
      var course = $('#fCourse').value;
      var ok = true;

      if (name.length < 2) { setError('fName', 'اكتب اسم الطالب'); ok = false; }
      else setError('fName', '');

      if (!validPhone(phone)) { setError('fPhone', 'اكتب رقم موبايل صحيح'); ok = false; }
      else setError('fPhone', '');

      if (!stage) { setError('fStage', 'اختار المرحلة'); ok = false; }
      else setError('fStage', '');

      if (!ok) return;

      $('#doneName').textContent = name;
      $('#doneSummary').textContent =
        stage + ' — ' + course + ' · رقم التواصل: ' + phone;

      if (waBtn) {
        if (CONFIG.whatsapp) {
          var msg = 'السلام عليكم، أنا ' + name + ' — عايز أحجز في ' + stage +
                    ' (' + course + '). رقمي: ' + phone;
          waBtn.href = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(msg);
          waBtn.hidden = false;
        } else {
          waBtn.hidden = true;
        }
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
})();
