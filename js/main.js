/* ==========================================================================
   TAZAWA WATER — INTERACTIVE BEHAVIORS & ACCESSIBILITY
   ========================================================================== */
(function () {
  'use strict';

  const isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Language switcher: preserve current #section hash and remember preference */
  document.querySelectorAll('[data-lang-link]').forEach((link) => {
    link.addEventListener('click', () => {
      const targetLang = link.dataset.langLink;
      try {
        if (targetLang) localStorage.setItem('tazawa_lang', targetLang);
      } catch (_) {}
      const hash = window.location.hash;
      const baseHref = (link.getAttribute('href') || '').split('#')[0];
      if (hash && baseHref) {
        link.setAttribute('href', baseHref + hash);
      }
    });
  });

  /* ------------------------------------------------------------------------
     1. Sticky Header Elevation & Active Nav Scroll-Spy
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const navLinks = Array.from(document.querySelectorAll('.nav-desktop .nav-link'));
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 18);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if ('IntersectionObserver' in window && observedSections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = '#' + entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-32% 0px -56% 0px' }
    );
    observedSections.forEach((sec) => spyObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     2. Accessible Mobile Drawer
     ------------------------------------------------------------------------ */
  const drawer = document.getElementById('mobile-drawer');
  const openMenuBtn = document.getElementById('mobile-menu-open');
  const closeMenuBtn = document.getElementById('mobile-menu-close');

  function setDrawerOpen(open) {
    if (!drawer || !openMenuBtn) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    openMenuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      closeMenuBtn?.focus();
    } else {
      openMenuBtn.focus();
    }
  }

  openMenuBtn?.addEventListener('click', () => setDrawerOpen(true));
  closeMenuBtn?.addEventListener('click', () => setDrawerOpen(false));
  drawer?.querySelectorAll('[data-close-drawer]').forEach((el) => {
    el.addEventListener('click', () => setDrawerOpen(false));
  });

  /* ------------------------------------------------------------------------
     3. Accessible Tab Groups (Products & Scientific Comparisons)
     ------------------------------------------------------------------------ */
  const tabButtons = Array.from(document.querySelectorAll('[role="tab"][data-tab-group]'));
  const groups = {};
  tabButtons.forEach((btn) => {
    const g = btn.dataset.tabGroup;
    groups[g] = groups[g] || [];
    groups[g].push(btn);
  });

  function activateTab(btn) {
    const groupBtns = groups[btn.dataset.tabGroup] || [];
    groupBtns.forEach((b) => {
      const selected = b === btn;
      b.setAttribute('aria-selected', String(selected));
      b.tabIndex = selected ? 0 : -1;
      const panelId = b.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (panel) panel.classList.toggle('is-active', selected);
    });
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => activateTab(btn));
    btn.addEventListener('keydown', (e) => {
      const groupBtns = groups[btn.dataset.tabGroup] || [];
      const idx = groupBtns.indexOf(btn);
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const nextIdx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + groupBtns.length) % groupBtns.length;
        activateTab(groupBtns[nextIdx]);
        groupBtns[nextIdx].focus();
      }
    });
  });

  /* ------------------------------------------------------------------------
     3B. Product Card Variant Switcher ("chai mẫu" renders)
     ------------------------------------------------------------------------ */
  const productCards = Array.from(document.querySelectorAll('[data-product-card]'));
  productCards.forEach((card) => {
    const imgEl = card.querySelector('[data-product-img]');
    const variantBtns = Array.from(card.querySelectorAll('[data-product-variant]'));
    if (!imgEl || !variantBtns.length) return;

    variantBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextSrc = btn.dataset.src;
        const nextAlt = btn.dataset.alt || imgEl.alt;
        if (!nextSrc || btn.getAttribute('aria-pressed') === 'true') return;

        variantBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        if (prefersReducedMotion) {
          imgEl.src = nextSrc;
          imgEl.alt = nextAlt;
          return;
        }

        imgEl.classList.add('is-swapping');
        window.setTimeout(() => {
          imgEl.src = nextSrc;
          imgEl.alt = nextAlt;
          imgEl.classList.remove('is-swapping');
        }, 140);
      });
    });
  });

  /* ------------------------------------------------------------------------
     4. Interactive 7-Step Circular Green Loop ("Chu trình Vòng Quay Xanh")
     ------------------------------------------------------------------------ */
  const loopStepsData = isEn
    ? [
        {
          num: '01',
          title: 'Pure Bottling at Source',
          text: 'At Tazawa’s modern Phu Quoc facility, ultra-pure water is carefully filled into finely crafted glass bottles — marking the beginning of a refined, plastic-free hydration experience.',
          highlight: 'Automated bottling inside an ISO 22000:2018 certified cleanroom environment.'
        },
        {
          num: '02',
          title: 'Ready for Dispatch',
          text: 'Finished Tazawa glass bottles are systematically staged at our distribution hubs across Pearl Island, ready to deliver crisp purity right on schedule.',
          highlight: 'Cool-stored in specialized crates to prevent impact during transit.'
        },
        {
          num: '03',
          title: 'Direct Doorstep Delivery',
          text: 'ISO 22000:2018 certified water is delivered directly by Tazawa’s logistics team to resorts, 5-star hotels, fine-dining restaurants, and partner venues safely and punctually.',
          highlight: 'Reliable scheduled deliveries keep F&B and Housekeeping inventory effortless.'
        },
        {
          num: '04',
          title: 'Moments of Refreshment',
          text: 'Guests and diners enjoy Tazawa’s crisp, pure signature taste in an elevated 5-star setting — completely free from single-use plastic bottles.',
          highlight: 'Elevates table aesthetics while sharing a meaningful green tourism story.'
        },
        {
          num: '05',
          title: 'Bottle Collection',
          text: 'After enjoyment, empty Tazawa glass bottles are carefully collected in dedicated crates by our team straight from your property or dining outlets.',
          highlight: 'Complimentary on-site pickup synced with your delivery schedule.'
        },
        {
          num: '06',
          title: 'Return to Plant',
          text: 'All collected glass bottles return to Tazawa’s bottling facility in Suoi Lon, Phu Quoc, ready to enter our circular renewal process for a fresh lifecycle.',
          highlight: 'Each bottle is sorted and inspected for structural integrity before washing.'
        },
        {
          num: '07',
          title: 'Sterilized & Ready Again',
          text: 'Every bottle undergoes multi-stage international-standard washing and sterilization, ensuring spotless safety to close the Green Loop — drastically reducing plastic waste and CO2.',
          highlight: 'Multi-stage thermal sterilization and optical inspection guarantee total safety.'
        }
      ]
    : [
        {
          num: '01',
          title: 'Nước Tinh Khiết Đến Với Bạn',
          text: 'Tại nhà máy hiện đại của Tazawa, nguồn nước tinh khiết thượng hạng được cẩn trọng đóng gói vào những chai thủy tinh được thiết kế tinh xảo. Đây là sự khởi đầu của một trải nghiệm đẳng cấp.',
          highlight: 'Chiết rót tự động trong môi trường phòng sạch đạt chuẩn ISO 22000:2018.'
        },
        {
          num: '02',
          title: 'Sẵn Sàng Vận Chuyển',
          text: 'Các chai Tazawa được vận chuyển và tập kết khoa học tại các điểm phân phối trên Đảo Ngọc, sẵn sàng cho hành trình mang vị ngon tinh khiết đến khách hàng.',
          highlight: 'Bảo quản mát, sắp xếp chuyên dụng hạn chế tối đa va chạm trong khâu vận chuyển.'
        },
        {
          num: '03',
          title: 'Tazawa Đến Tận Nơi',
          text: 'Những chai nước chất lượng đạt chuẩn ISO 22000:2018 được đội ngũ Tazawa giao trực tiếp đến resort, khách sạn, nhà hàng và cơ sở của bạn một cách an toàn và tiện lợi.',
          highlight: 'Giao nhận đúng lịch định kỳ giúp bộ phận F&B và Housekeeping chủ động tồn kho.'
        },
        {
          num: '04',
          title: 'Khoảnh Khắc Thưởng Thức',
          text: 'Khách lưu trú và thực khách được tận hưởng sự sảng khoái, vị tươi mát tinh khiết đặc trưng của Tazawa trong không gian sang trọng, hoàn toàn không nhựa dùng một lần.',
          highlight: 'Nâng tầm thẩm mỹ bàn tiệc 5 sao và lan tỏa thông điệp du lịch xanh bền vững.'
        },
        {
          num: '05',
          title: 'Chai Về Nguồn',
          text: 'Sau khi sử dụng, những chai thủy tinh Tazawa rỗng được đội ngũ của chúng tôi thu gom cẩn thận trong các thùng chuyên dụng từ các điểm bán hàng hoặc cơ sở của bạn.',
          highlight: 'Thu gom tận nơi miễn phí đồng bộ cùng lịch giao hàng — gọn nhẹ cho đối tác.'
        },
        {
          num: '06',
          title: 'Tái Ngộ Nhà Máy',
          text: 'Tất cả chai thủy tinh đã thu gom được đưa trở về nhà máy đóng chai Tazawa tại Ấp Suối Lớn, Phú Quốc, chuẩn bị bước vào quy trình tái tạo cho một "cuộc sống" mới.',
          highlight: 'Phân loại và kiểm định độ nguyên vẹn của từng vỏ chai trước khi đưa vào dây chuyền.'
        },
        {
          num: '07',
          title: 'Sạch Tinh Tươm, An Toàn Tuyệt Đối',
          text: 'Mỗi chai trải qua quy trình rửa, vệ sinh và tiệt trùng hiện đại chuẩn quốc tế, đảm bảo sạch sẽ hoàn hảo và an toàn tuyệt đối để tiếp tục khép kín chu trình xanh — giảm thiểu rác thải nhựa & CO2.',
          highlight: 'Tiệt trùng đa tầng kết hợp kiểm tra quang học đảm bảo an toàn tuyệt đối cho vòng đời mới.'
        }
      ];

  const loopButtons = Array.from(document.querySelectorAll('#loop-wheel .loop-node'));
  const loopDots = Array.from(document.querySelectorAll('.loop-dots .loop-dot'));
  const loopLabel = document.getElementById('loop-step-label');
  const loopNumEl = document.getElementById('loop-step-num');
  const loopTitle = document.getElementById('loop-step-title');
  const loopText = document.getElementById('loop-step-text');
  const loopHighlight = document.getElementById('loop-step-highlight');
  const loopPrev = document.getElementById('loop-prev');
  const loopNext = document.getElementById('loop-next');
  let activeLoopIndex = 0;

  function renderLoopStep(index) {
    activeLoopIndex = (index + loopStepsData.length) % loopStepsData.length;
    const item = loopStepsData[activeLoopIndex];
    loopButtons.forEach((btn, i) => {
      const isActive = i === activeLoopIndex;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
    loopDots.forEach((dot, i) => {
      const isActive = i === activeLoopIndex;
      dot.classList.toggle('is-active', isActive);
      dot.setAttribute('aria-pressed', String(isActive));
    });
    if (loopLabel) {
      loopLabel.textContent = isEn
        ? `Step ${item.num} / 07 — Green Loop Cycle`
        : `Bước ${item.num} / 07 — Chu trình Vòng Quay Xanh`;
    }
    if (loopNumEl) loopNumEl.textContent = item.num;
    if (loopTitle) loopTitle.textContent = item.title;
    if (loopText) loopText.textContent = item.text;
    if (loopHighlight) loopHighlight.textContent = item.highlight;
  }

  [...loopButtons, ...loopDots].forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.step);
      if (!Number.isNaN(idx)) renderLoopStep(idx);
    });
  });

  loopPrev?.addEventListener('click', () => renderLoopStep(activeLoopIndex - 1));
  loopNext?.addEventListener('click', () => renderLoopStep(activeLoopIndex + 1));

  /* ------------------------------------------------------------------------
     5. Scroll-Reveal & Production Capacity Bar Animation
     ------------------------------------------------------------------------ */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  const capacityCard = document.getElementById('capacity-card');
  const capFills = Array.from(document.querySelectorAll('.cap-fill[data-width]'));

  function fillCapacityBars() {
    capFills.forEach((bar) => {
      bar.style.width = bar.dataset.width || '0%';
    });
  }

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    fillCapacityBars();
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    if (capacityCard) {
      const capObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              fillCapacityBars();
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      capObserver.observe(capacityCard);
    }
  }

  /* ------------------------------------------------------------------------
     6. Document Lightbox Modal (ISO 22000:2018 & Tentamus Lab Reports)
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('doc-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxClose = document.getElementById('lightbox-close');
  let lastTrigger = null;

  function openLightbox(src, title, trigger) {
    if (!lightbox || !lightboxImg) return;
    lastTrigger = trigger || null;
    lightboxImg.src = src;
    lightboxImg.alt = title;
    if (lightboxTitle) lightboxTitle.textContent = title;
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  }

  document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openLightbox(
        btn.dataset.lightboxSrc,
        btn.dataset.lightboxTitle || (isEn ? 'Quality Certification' : 'Tài liệu kiểm định'),
        btn
      );
    });
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox?.classList.contains('is-open')) closeLightbox();
      if (drawer?.classList.contains('is-open')) setDrawerOpen(false);
    }
  });

  /* ------------------------------------------------------------------------
     7. Accessible B2B / Customer Consultation Form Validation
     ------------------------------------------------------------------------ */
  const form = document.getElementById('tazawa-contact-form');
  const errorSummary = document.getElementById('form-error-summary');
  const errorList = document.getElementById('form-error-list');
  const formSuccess = document.getElementById('form-success');
  const formResetBtn = document.getElementById('form-reset-btn');

  function setFieldError(input, msg) {
    const errEl = document.getElementById('err-' + input.id);
    if (msg) {
      input.setAttribute('aria-invalid', 'true');
      if (errEl) errEl.textContent = msg;
    } else {
      input.removeAttribute('aria-invalid');
      if (errEl) errEl.textContent = '';
    }
  }

  function validateForm() {
    const errors = [];
    const fullName = document.getElementById('fullName');
    const phone = document.getElementById('phone');
    const email = document.getElementById('email');
    const interest = document.getElementById('interest');

    if (fullName) {
      const val = fullName.value.trim();
      if (val.length < 2) {
        const msg = 'Vui lòng nhập họ và tên (tối thiểu 2 ký tự).';
        setFieldError(fullName, msg);
        errors.push({ id: fullName.id, msg });
      } else {
        setFieldError(fullName, '');
      }
    }

    if (phone) {
      const cleaned = phone.value.replace(/[\s.-]/g, '');
      if (!/^(\+?84|0)\d{8,10}$/.test(cleaned)) {
        const msg = 'Vui lòng nhập số điện thoại Việt Nam hợp lệ (ví dụ: 0912 345 678).';
        setFieldError(phone, msg);
        errors.push({ id: phone.id, msg });
      } else {
        setFieldError(phone, '');
      }
    }

    if (email) {
      const val = email.value.trim();
      if (val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        const msg = 'Địa chỉ email chưa đúng định dạng.';
        setFieldError(email, msg);
        errors.push({ id: email.id, msg });
      } else {
        setFieldError(email, '');
      }
    }

    if (interest) {
      if (!interest.value) {
        const msg = 'Vui lòng chọn giải pháp hoặc dòng sản phẩm bạn quan tâm.';
        setFieldError(interest, msg);
        errors.push({ id: interest.id, msg });
      } else {
        setFieldError(interest, '');
      }
    }

    return errors;
  }

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const errors = validateForm();
    if (errors.length > 0) {
      if (errorList) {
        errorList.innerHTML = errors
          .map((err) => `<li><a href="#${err.id}" style="text-decoration:underline;">${err.msg}</a></li>`)
          .join('');
      }
      errorSummary?.classList.add('is-visible');
      errorSummary?.focus();
      return;
    }

    errorSummary?.classList.remove('is-visible');
    form.style.display = 'none';
    formSuccess?.classList.add('is-visible');
  });

  formResetBtn?.addEventListener('click', () => {
    form?.reset();
    form?.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    form?.querySelectorAll('.field-error').forEach((el) => (el.textContent = ''));
    formSuccess?.classList.remove('is-visible');
    if (form) form.style.display = '';
    document.getElementById('fullName')?.focus();
  });

  /* Clear individual inline error as user types */
  ['fullName', 'phone', 'email', 'interest'].forEach((id) => {
    const el = document.getElementById(id);
    el?.addEventListener('input', () => {
      if (el.getAttribute('aria-invalid') === 'true') validateForm();
    });
    el?.addEventListener('change', () => {
      if (el.getAttribute('aria-invalid') === 'true') validateForm();
    });
  });

  /* Current year in footer */
  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ------------------------------------------------------------------------
     8. Cinematic Video Hero Controls (0.5s Delay + Auto Unmuted Playback)
     ------------------------------------------------------------------------ */
  const heroVideo = document.getElementById('hero-bg-video');
  const heroPlayBtn = document.getElementById('hero-video-play');
  const heroPlayLabel = document.getElementById('hero-play-label');
  const heroMuteBtn = document.getElementById('hero-video-mute');
  const heroMuteLabel = document.getElementById('hero-mute-label');

  if (heroVideo) {
    let heroUserPaused = prefersReducedMotion;
    let heroUserMuted = false;
    let heroDelayElapsed = false;

    function syncHeroPlayUI() {
      const paused = heroVideo.paused;
      heroPlayBtn?.classList.toggle('is-paused', paused);
      heroPlayBtn?.setAttribute('aria-pressed', String(paused));
      heroPlayBtn?.setAttribute(
        'aria-label',
        isEn ? (paused ? 'Play video' : 'Pause video') : (paused ? 'Phát video' : 'Tạm dừng video')
      );
      if (heroPlayLabel) {
        heroPlayLabel.textContent = isEn
          ? (paused ? 'Play' : 'Pause')
          : (paused ? 'Phát video' : 'Tạm dừng');
      }
    }

    function syncHeroMuteUI() {
      const unmuted = !heroVideo.muted;
      heroMuteBtn?.classList.toggle('is-unmuted', unmuted);
      heroMuteBtn?.setAttribute('aria-pressed', String(heroVideo.muted));
      heroMuteBtn?.setAttribute(
        'aria-label',
        isEn
          ? (unmuted ? 'Mute video audio' : 'Unmute video audio')
          : (unmuted ? 'Tắt âm thanh video' : 'Bật âm thanh video')
      );
      if (heroMuteLabel) {
        heroMuteLabel.textContent = isEn
          ? (unmuted ? 'Mute' : 'Unmute')
          : (unmuted ? 'Tắt tiếng' : 'Bật tiếng');
      }
    }

    function bindFirstGestureUnmute() {
      function unlockAudio(e) {
        if (heroMuteBtn && heroMuteBtn.contains(e.target)) return;
        if (!heroUserMuted) {
          heroVideo.muted = false;
          heroVideo.volume = 1;
          if (!heroUserPaused && heroVideo.paused) {
            const p = heroVideo.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          }
          syncHeroMuteUI();
        }
        window.removeEventListener('pointerdown', unlockAudio);
        window.removeEventListener('keydown', unlockAudio);
      }
      window.addEventListener('pointerdown', unlockAudio, { once: true });
      window.addEventListener('keydown', unlockAudio, { once: true });
    }

    function startHeroPlayback() {
      if (heroUserPaused || prefersReducedMotion) return;
      heroVideo.muted = heroUserMuted;
      heroVideo.volume = 1;
      const playAttempt = heroVideo.play();
      if (playAttempt && typeof playAttempt.then === 'function') {
        playAttempt
          .then(() => {
            syncHeroPlayUI();
            syncHeroMuteUI();
          })
          .catch(() => {
            // Browser blocked unmuted autoplay before interaction: start muted at 0.5s & auto-unmute on first gesture
            if (!heroVideo.muted) {
              heroVideo.muted = true;
              const mutedAttempt = heroVideo.play();
              if (mutedAttempt && typeof mutedAttempt.catch === 'function') {
                mutedAttempt.catch(() => syncHeroPlayUI());
              }
              bindFirstGestureUnmute();
            }
            syncHeroPlayUI();
            syncHeroMuteUI();
          });
      }
    }

    // Default sound ON, start playing after 0.5s delay
    heroVideo.muted = false;
    heroVideo.volume = 1;
    syncHeroPlayUI();
    syncHeroMuteUI();

    if (prefersReducedMotion) {
      heroVideo.pause();
      syncHeroPlayUI();
    } else {
      window.setTimeout(() => {
        heroDelayElapsed = true;
        startHeroPlayback();
      }, 500);
    }

    heroVideo.addEventListener('play', syncHeroPlayUI);
    heroVideo.addEventListener('pause', syncHeroPlayUI);
    heroVideo.addEventListener('volumechange', syncHeroMuteUI);

    heroPlayBtn?.addEventListener('click', () => {
      heroDelayElapsed = true;
      if (heroVideo.paused) {
        heroUserPaused = false;
        heroVideo.muted = heroUserMuted;
        const p = heroVideo.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } else {
        heroUserPaused = true;
        heroVideo.pause();
      }
      syncHeroPlayUI();
      syncHeroMuteUI();
    });

    heroMuteBtn?.addEventListener('click', () => {
      heroUserMuted = !heroVideo.muted;
      heroVideo.muted = heroUserMuted;
      if (!heroVideo.muted) {
        heroVideo.volume = 1;
        if (heroVideo.paused) {
          heroDelayElapsed = true;
          heroUserPaused = false;
          const p = heroVideo.play();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        }
      }
      syncHeroMuteUI();
    });

    if ('IntersectionObserver' in window) {
      const heroVisObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting && !heroVideo.paused) {
              heroVideo.pause();
            } else if (heroDelayElapsed && entry.isIntersecting && !heroUserPaused && !prefersReducedMotion) {
              startHeroPlayback();
            }
          });
        },
        { threshold: 0.1 }
      );
      heroVisObs.observe(heroVideo);
    }
  }

  /* ------------------------------------------------------------------------
     9. 10 Benefits Interactive Filter (Ion-Alkaline Section)
     ------------------------------------------------------------------------ */
  const benefitFilterBtns = Array.from(document.querySelectorAll('[data-benefit-filter]'));
  const benefitCards = Array.from(document.querySelectorAll('#benefits-grid .benefit-card'));

  function applyBenefitFilter(btn) {
    const category = btn.dataset.benefitFilter || 'all';
    benefitFilterBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    benefitCards.forEach((card) => {
      const match = category === 'all' || card.dataset.category === category;
      card.classList.toggle('is-hidden', !match);
    });
  }

  benefitFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyBenefitFilter(btn));
    btn.addEventListener('keydown', (e) => {
      const idx = benefitFilterBtns.indexOf(btn);
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const nextIdx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + benefitFilterBtns.length) % benefitFilterBtns.length;
        applyBenefitFilter(benefitFilterBtns[nextIdx]);
        benefitFilterBtns[nextIdx].focus();
      }
    });
  });

  /* ------------------------------------------------------------------------
     9B. Reusable Horizontal Section Carousels (30s Auto-Advance + Swipe)
     ------------------------------------------------------------------------ */
  const sectionCarousels = Array.from(document.querySelectorAll('[data-section-carousel]'));

  sectionCarousels.forEach((root) => {
    const viewport = root.querySelector('[data-carousel-viewport]');
    const track = root.querySelector('[data-carousel-track]');
    const slides = Array.from(root.querySelectorAll('[data-carousel-slide]'));
    const tabs = Array.from(root.querySelectorAll('[data-carousel-goto]'));
    const prevBtn = root.querySelector('[data-carousel-prev]');
    const nextBtn = root.querySelector('[data-carousel-next]');
    const toggleBtn = root.querySelector('[data-carousel-toggle]');
    const counterEl = root.querySelector('[data-carousel-counter]');
    const progressEl = root.querySelector('[data-carousel-progress]');
    const autoplayMs = Number(root.dataset.autoplayMs) || 30000;

    if (!viewport || !track || slides.length < 2) return;

    let currentIndex = 0;
    let userPaused = prefersReducedMotion;
    let isHoveredOrFocused = false;
    let isInView = true;
    let timerId = null;

    function syncHeight() {
      const activeSlide = slides[currentIndex];
      if (!activeSlide) return;
      viewport.style.height = activeSlide.offsetHeight + 'px';
    }

    function resetProgressBar(animate) {
      if (!progressEl) return;
      progressEl.style.transition = 'none';
      progressEl.style.width = '0%';
      if (animate) {
        // Force reflow to restart CSS width transition smoothly
        void progressEl.offsetWidth;
        progressEl.style.transition = `width ${autoplayMs}ms linear`;
        progressEl.style.width = '100%';
      }
    }

    function stopTimer() {
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
      resetProgressBar(false);
    }

    function scheduleNext() {
      stopTimer();
      if (userPaused || isHoveredOrFocused || !isInView || prefersReducedMotion) return;
      resetProgressBar(true);
      timerId = window.setTimeout(() => {
        goToSlide(currentIndex + 1);
      }, autoplayMs);
    }

    function syncToggleUI() {
      if (!toggleBtn) return;
      toggleBtn.classList.toggle('is-paused', userPaused);
      toggleBtn.setAttribute('aria-pressed', String(userPaused));
      toggleBtn.setAttribute(
        'aria-label',
        isEn
          ? (userPaused ? 'Resume 30-second auto-advance' : 'Pause 30-second auto-advance')
          : (userPaused ? 'Bật tự động chuyển sau 30 giây' : 'Tạm dừng tự động chuyển sau 30 giây')
      );
    }

    function goToSlide(index) {
      currentIndex = (index + slides.length) % slides.length;
      track.style.transform = `translateX(-${currentIndex * 100}%)`;

      slides.forEach((slide, i) => {
        const active = i === currentIndex;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', String(!active));
      });

      tabs.forEach((tab, i) => {
        const active = i === currentIndex;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });

      if (counterEl) {
        counterEl.textContent = `${currentIndex + 1} / ${slides.length}`;
      }

      syncHeight();
      scheduleNext();
    }

    prevBtn?.addEventListener('click', () => goToSlide(currentIndex - 1));
    nextBtn?.addEventListener('click', () => goToSlide(currentIndex + 1));

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const idx = Number(tab.dataset.carouselGoto);
        if (!Number.isNaN(idx)) goToSlide(idx);
      });
    });

    toggleBtn?.addEventListener('click', () => {
      userPaused = !userPaused;
      syncToggleUI();
      if (userPaused) {
        stopTimer();
      } else {
        scheduleNext();
      }
    });

    // Pause autoplay while user hovers or focuses inside the carousel
    root.addEventListener('mouseenter', () => {
      isHoveredOrFocused = true;
      stopTimer();
    });
    root.addEventListener('mouseleave', () => {
      isHoveredOrFocused = false;
      scheduleNext();
    });
    root.addEventListener('focusin', () => {
      isHoveredOrFocused = true;
      stopTimer();
    });
    root.addEventListener('focusout', (e) => {
      if (!root.contains(e.relatedTarget)) {
        isHoveredOrFocused = false;
        scheduleNext();
      }
    });

    // Touch horizontal swipe support
    let touchStartX = 0;
    let touchStartY = 0;
    viewport.addEventListener(
      'touchstart',
      (e) => {
        if (!e.touches.length) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      },
      { passive: true }
    );
    viewport.addEventListener(
      'touchend',
      (e) => {
        if (!e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
          goToSlide(dx < 0 ? currentIndex + 1 : currentIndex - 1);
        }
      },
      { passive: true }
    );

    // Keep viewport height synced when window resizes or benefits filter changes
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => syncHeight());
      slides.forEach((s) => ro.observe(s));
    } else {
      window.addEventListener('resize', syncHeight, { passive: true });
    }

    // Only run 30s countdown while section is visible in viewport
    if ('IntersectionObserver' in window) {
      const visObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isInView = entry.isIntersecting;
            if (isInView) {
              syncHeight();
              scheduleNext();
            } else {
              stopTimer();
            }
          });
        },
        { threshold: 0.15 }
      );
      visObs.observe(root);
    }

    syncToggleUI();
    goToSlide(0);
    window.addEventListener('load', syncHeight, { once: true });
  });

  /* ------------------------------------------------------------------------
     10. Cinematic Video Outro (Viewport Autoplay + Interactive Controls)
     ------------------------------------------------------------------------ */
  const outroPlayer = document.getElementById('outro-player');
  const outroVideo = document.getElementById('outro-video');
  const outroCenterBtn = document.getElementById('outro-center-toggle');
  const outroPlayBtn = document.getElementById('outro-play-btn');
  const outroPlayLabel = document.getElementById('outro-play-label');
  const outroMuteBtn = document.getElementById('outro-mute-btn');
  const outroMuteLabel = document.getElementById('outro-mute-label');
  const outroProgressFill = document.getElementById('outro-progress-fill');

  if (outroVideo && outroPlayer) {
    let outroUserPaused = prefersReducedMotion;

    function syncOutroPlayUI() {
      const playing = !outroVideo.paused && !outroVideo.ended;
      outroPlayer.classList.toggle('is-playing', playing);
      outroCenterBtn?.setAttribute('aria-pressed', String(playing));
      outroPlayBtn?.setAttribute('aria-pressed', String(!playing));
      outroPlayBtn?.setAttribute('aria-label', playing ? 'Tạm dừng video Outro' : 'Phát video Outro');
      if (outroPlayLabel) outroPlayLabel.textContent = playing ? 'Tạm dừng' : 'Phát';
    }

    function syncOutroMuteUI() {
      const unmuted = !outroVideo.muted;
      outroMuteBtn?.classList.toggle('is-unmuted', unmuted);
      outroMuteBtn?.setAttribute('aria-pressed', String(outroVideo.muted));
      outroMuteBtn?.setAttribute('aria-label', unmuted ? 'Tắt âm thanh video Outro' : 'Bật âm thanh video Outro');
      if (outroMuteLabel) outroMuteLabel.textContent = unmuted ? 'Tắt tiếng' : 'Bật tiếng';
    }

    function toggleOutroPlay() {
      if (outroVideo.paused) {
        outroUserPaused = false;
        const p = outroVideo.play();
        if (p && typeof p.catch === 'function') p.catch(() => syncOutroPlayUI());
      } else {
        outroUserPaused = true;
        outroVideo.pause();
      }
      syncOutroPlayUI();
    }

    outroCenterBtn?.addEventListener('click', toggleOutroPlay);
    outroPlayBtn?.addEventListener('click', toggleOutroPlay);

    outroMuteBtn?.addEventListener('click', () => {
      outroVideo.muted = !outroVideo.muted;
      if (!outroVideo.muted && outroVideo.paused) {
        outroUserPaused = false;
        const p = outroVideo.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
      syncOutroMuteUI();
    });

    outroVideo.addEventListener('play', syncOutroPlayUI);
    outroVideo.addEventListener('pause', syncOutroPlayUI);
    outroVideo.addEventListener('timeupdate', () => {
      if (outroProgressFill && outroVideo.duration > 0) {
        const pct = Math.min(100, (outroVideo.currentTime / outroVideo.duration) * 100);
        outroProgressFill.style.width = pct.toFixed(1) + '%';
      }
    });

    syncOutroPlayUI();
    syncOutroMuteUI();

    if ('IntersectionObserver' in window && !prefersReducedMotion) {
      const outroObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !outroUserPaused) {
              const p = outroVideo.play();
              if (p && typeof p.catch === 'function') p.catch(() => syncOutroPlayUI());
            } else if (!entry.isIntersecting && !outroVideo.paused) {
              outroVideo.pause();
            }
          });
        },
        { threshold: 0.35 }
      );
      outroObserver.observe(outroPlayer);
    }
  }

  /* ------------------------------------------------------------------------
     11. Responsive Facebook Page Plugin Width Adaptation (Mobile 375px Safe)
     ------------------------------------------------------------------------ */
  const fbEmbedWrap = document.querySelector('.fb-card__embed-wrap');
  const fbIframe = document.querySelector('.fb-card__iframe');
  if (fbEmbedWrap && fbIframe) {
    const availableWidth = Math.max(260, Math.min(380, Math.floor(fbEmbedWrap.clientWidth - 20)));
    if (availableWidth < 380) {
      fbIframe.setAttribute('width', String(availableWidth));
      const currentSrc = fbIframe.getAttribute('src') || '';
      if (currentSrc.includes('width=380')) {
        fbIframe.setAttribute('src', currentSrc.replace('width=380', 'width=' + availableWidth));
      }
    }
  }
})();
