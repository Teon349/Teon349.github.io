(function () {
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      nav.classList.toggle('open');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') nav.classList.remove('open');
    });
  }

  var filters = document.querySelectorAll('.filter');
  var cards = document.querySelectorAll('.project');
  filters.forEach(function (btn) {
    var key = btn.dataset.filter;
    var cnt = btn.querySelector('.cnt');
    if (cnt) {
      var n = 0;
      cards.forEach(function (c) {
        if (key === 'all' || c.dataset.type.split(' ').indexOf(key) !== -1) n++;
      });
      cnt.textContent = n;
    }
    btn.addEventListener('click', function () {
      filters.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      cards.forEach(function (c) {
        var show = key === 'all' || c.dataset.type.split(' ').indexOf(key) !== -1;
        c.classList.toggle('hidden', !show);
      });
      document.querySelectorAll('.year-label').forEach(function (label) {
        var el = label.nextElementSibling;
        var visible = false;
        while (el && !el.classList.contains('year-label')) {
          if (!el.classList.contains('hidden')) visible = true;
          el = el.nextElementSibling;
        }
        label.classList.toggle('hidden', !visible);
      });
    });
  });

  // Detail page: sticky TOC bar with current-section highlight
  var toc = document.querySelector('.detail-hero .toc');
  var bar = null;
  var sections = [];
  if (toc) {
    bar = document.createElement('div');
    bar.className = 'toc-bar';
    bar.innerHTML = '<div class="container"><nav class="toc">' + toc.innerHTML + '</nav></div>';
    document.body.appendChild(bar);
    toc.querySelectorAll('a').forEach(function (a) {
      var sec = document.querySelector(a.getAttribute('href'));
      if (sec) sections.push(sec);
    });
  }

  var toTop = document.createElement('button');
  toTop.className = 'to-top';
  toTop.setAttribute('aria-label', '맨 위로');
  toTop.innerHTML = '&uarr;';
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0 }); });
  document.body.appendChild(toTop);

  var onScrollUi = function () {
    toTop.classList.toggle('show', window.scrollY > 800);
    if (!bar) return;
    bar.classList.toggle('show', toc.getBoundingClientRect().bottom < 64);
    var current = '';
    sections.forEach(function (sec) {
      if (sec.getBoundingClientRect().top < 160) current = '#' + sec.id;
    });
    document.querySelectorAll('.toc a').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === current);
    });
  };
  window.addEventListener('scroll', onScrollUi, { passive: true });
  onScrollUi();

  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Fade-up on scroll (elements below the first screen only)
  var revealObs = new IntersectionObserver(function (entries) {
    var n = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      var delay = Math.min(n++ * 60, 240);
      el.style.transitionDelay = delay + 'ms';
      el.classList.add('in');
      revealObs.unobserve(el);
      setTimeout(function () {
        el.classList.remove('reveal', 'in');
        el.style.transitionDelay = '';
      }, 600 + delay);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.card, .diagram').forEach(function (el) {
    if (el.parentElement.closest('.card, .diagram, .toc-bar')) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add('reveal');
    revealObs.observe(el);
  });

  // Flow diagrams: highlight steps in order
  var flowObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('play');
      flowObs.unobserve(e.target);
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.flow, .states').forEach(function (flow) {
    Array.prototype.forEach.call(flow.children, function (child, i) {
      child.style.setProperty('--i', i);
    });
    flow.classList.add('anim');
    flowObs.observe(flow);
  });

  // MC310L list view: thumb moves, list jumps straight to the target window
  var screen = document.querySelector('.lv-screen');
  if (screen) {
    var names = ['Aaron', 'Abby', 'Adam', 'Alex', 'Amy', 'Andy', 'Anna', 'Ben', 'Bella', 'Brian', 'Chris', 'Cindy',
      'Daniel', 'David', 'Emma', 'Eric', 'Grace', 'Henry', 'Jack', 'James', 'Kate', 'Kevin', 'Lily', 'Mark',
      'Nina', 'Oliver', 'Paul', 'Rachel', 'Sam', 'Sophia', 'Tom', 'Victor', 'Will', 'Zoe'];
    var items = screen.querySelectorAll('.lv-item');
    var list = screen.querySelector('.lv-items');
    var thumb = screen.querySelector('.lv-thumb');
    var targets = [0.12, 0.85, 0.4, 1, 0.62, 0];
    var step = 0;
    var timer = null;
    var jump = function () {
      var p = targets[step++ % targets.length];
      var start = Math.round(p * (names.length - items.length));
      thumb.style.top = (p * 85) + '%';
      setTimeout(function () {
        items.forEach(function (item, i) {
          var name = names[start + i];
          item.textContent = name.charAt(0) + '  ' + name;
          item.classList.toggle('on', i === 0);
        });
        list.classList.remove('swap');
        void list.offsetWidth;
        list.classList.add('swap');
      }, 350);
    };
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && !timer) timer = setInterval(jump, 2000);
        if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
      });
    }).observe(screen);
  }
})();
