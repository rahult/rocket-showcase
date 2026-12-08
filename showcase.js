    (function () {
      var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // 1. Hero load sequence
      function runHeroEntrance() {
        var lines = document.querySelectorAll('[data-hero-line]');
        var pills = document.querySelectorAll('[data-hero-pill]');
        var slabs = document.querySelectorAll('[data-slab]');
        var fades = document.querySelectorAll('[data-hero-fade]');

        if (prefersReduced) {
          lines.forEach(function (el) { el.classList.add('is-visible'); });
          pills.forEach(function (el) { el.classList.add('is-visible'); });
          slabs.forEach(function (el) { el.classList.add('is-visible'); });
          fades.forEach(function (el) { el.classList.add('is-visible'); });
          return;
        }

        setTimeout(function () {
          if (lines[0]) lines[0].classList.add('is-visible');
        }, 40);

        setTimeout(function () {
          if (lines[1]) lines[1].classList.add('is-visible');
        }, 140);

        setTimeout(function () {
          pills.forEach(function (el) { el.classList.add('is-visible'); });
        }, 340);

        slabs.forEach(function (slab, idx) {
          setTimeout(function () {
            slab.classList.add('is-visible');
          }, 260 + idx * 90);
        });

        setTimeout(function () {
          fades.forEach(function (el) { el.classList.add('is-visible'); });
        }, 720);
      }

      runHeroEntrance();

      // 2. Typed Decisions CS-2048 Switcher
      var segBtns = document.querySelectorAll('.seg-btn[data-mode]');
      var typedEl = document.getElementById('cs2048-typed');
      var replyEl = document.getElementById('cs2048-reply');

      segBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var mode = btn.getAttribute('data-mode');
          segBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
          if (mode === 'typed') {
            typedEl.hidden = false;
            replyEl.hidden = true;
          } else if (mode === 'text') {
            typedEl.hidden = true;
            replyEl.hidden = false;
          } else {
            typedEl.hidden = false;
            replyEl.hidden = false;
          }
        });
      });

      // 3. How to use Tabs + Sliding Underline
      var tabs = document.querySelectorAll('.how-tab[data-tab]');
      var underline = document.getElementById('how-tab-underline');
      var howGrid = document.getElementById('how-cards-grid');
      var howCards = document.querySelectorAll('.how-card[data-tab-group]');

      function positionUnderline(tab) {
        if (!underline || !tab) return;
        underline.style.width = tab.offsetWidth + 'px';
        underline.style.top = (tab.offsetTop + tab.offsetHeight - 1) + 'px';
        underline.style.transform = 'translateX(' + tab.offsetLeft + 'px)';
      }

      var activeTab = document.querySelector('.how-tab[aria-selected="true"]');
      window.addEventListener('resize', function () {
        var current = document.querySelector('.how-tab[aria-selected="true"]');
        if (current) positionUnderline(current);
      });

      tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          var key = tab.getAttribute('data-tab');
          tabs.forEach(function (t) {
            t.setAttribute('aria-selected', String(t === tab));
            t.tabIndex = t === tab ? 0 : -1;
          });
          howGrid.setAttribute('aria-labelledby', tab.id);
          positionUnderline(tab);
          howCards.forEach(function (card) {
            var groups = card.getAttribute('data-tab-group') || '';
            card.style.display = groups.indexOf(key) !== -1 ? '' : 'none';
          });
        });
        tab.addEventListener('keydown', function (event) {
          var direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
          if (!direction) return;
          event.preventDefault();
          var next = tabs[(Array.from(tabs).indexOf(tab) + direction + tabs.length) % tabs.length];
          next.click();
          next.focus();
        });
      });

      if (activeTab) activeTab.click();
      document.fonts.ready.then(function () {
        positionUnderline(document.querySelector('.how-tab[aria-selected="true"]'));
      });

      // 4. Scroll-triggered reveals
      if ('IntersectionObserver' in window && !prefersReduced) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var target = entry.target;

            if (target.classList.contains('reveal-rule')) {
              target.classList.add('is-visible');
              io.unobserve(target);
            } else if (target.id === 'comparison') {
              var cards = target.querySelectorAll('.reveal-card');
              cards.forEach(function (c, i) {
                setTimeout(function () { c.classList.add('is-visible'); }, i * 60);
              });
              io.unobserve(target);
            } else if (target.id === 'how-to-use') {
              var hCards = target.querySelectorAll('.fade-card');
              hCards.forEach(function (c) { c.classList.add('is-visible'); });
              io.unobserve(target);
            } else if (target.classList.contains('queue-trigger')) {
              var checks = target.querySelectorAll('.queue-check');
              checks.forEach(function (chk) {
                var idx = parseInt(chk.getAttribute('data-q-idx') || '0', 10);
                setTimeout(function () { chk.classList.add('is-visible'); }, idx * 70);
              });
              io.unobserve(target);
            } else if (target.id === 'approval-svg') {
              var app = document.getElementById('tag-approved');
              var den = document.getElementById('tag-denied');
              setTimeout(function () { if (app) app.classList.add('is-visible'); }, 300);
              setTimeout(function () { if (den) den.classList.add('is-visible'); }, 450);
              io.unobserve(target);
            } else if (target.id === 'streaming-svg') {
              var path = document.getElementById('stream-trace-path');
              var dots = target.querySelectorAll('.stream-dot');
              if (path) {
                var len = path.getTotalLength();
                path.style.strokeDasharray = len;
                path.style.strokeDashoffset = len;
                path.getBoundingClientRect();
                path.style.transition = 'stroke-dashoffset 900ms linear';
                path.style.strokeDashoffset = '0';
              }
              dots.forEach(function (d, i) {
                setTimeout(function () { d.setAttribute('fill', '#f3ded3'); }, 260 + i * 220);
              });
              io.unobserve(target);
            }
          });
        }, { threshold: 0.2 });

        document.querySelectorAll('.reveal-rule').forEach(function (el) { io.observe(el); });
        var compEl = document.getElementById('comparison');
        if (compEl) io.observe(compEl);
        var howEl = document.getElementById('how-to-use');
        if (howEl) io.observe(howEl);
        var qParent = document.querySelector('.queue-check');
        if (qParent && qParent.closest('svg')) {
          qParent.closest('svg').classList.add('queue-trigger');
          io.observe(qParent.closest('svg'));
        }
        var appSvg = document.getElementById('approval-svg');
        if (appSvg) io.observe(appSvg);
        var strSvg = document.getElementById('streaming-svg');
        if (strSvg) io.observe(strSvg);
      } else {
        document.querySelectorAll('.reveal-rule, .reveal-card, .fade-card, .queue-check, .approval-tag').forEach(function (el) {
          el.classList.add('is-visible');
        });
      }

      var dialog = document.getElementById('rocket-modal');
      var code = document.getElementById('modal-code');
      var copy = document.getElementById('copy-dsl');
      var download = document.getElementById('download-dsl');

      document.querySelectorAll('[data-open-dsl]').forEach(function (button) {
        button.addEventListener('click', async function () {
          copy.textContent = 'Copy Elixir';
          dialog.showModal();

          if (!copy.disabled) return;
          code.textContent = 'Loading example…';
          try {
            var response = await fetch(download.href);
            if (!response.ok) throw new Error('Example unavailable');
            highlightRocketDSL(code, await response.text());
            copy.disabled = false;
          } catch {
            code.textContent = 'Download the .exs file to view the workflow.';
          }
        });
      });

      document.getElementById('modal-close').addEventListener('click', function () {
        dialog.close();
      });

      copy.addEventListener('click', async function () {
        try {
          await navigator.clipboard.writeText(code.textContent);
          copy.textContent = 'Copied';
        } catch {
          var range = document.createRange();
          range.selectNodeContents(code);
          var selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          copy.textContent = 'Code selected';
        }
      });
    })();
