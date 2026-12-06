/**
 * ANNIVERSARY SITE — GSAP CHOREOGRAPHY, INTERACTIVE EXHIBITION & AMBIENT AUDIO
 */

(function () {
  "use strict";

  const CFG = window.ANNIVERSARY_CONFIG;
  if (!CFG) return;

  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

  /* ========================================================================
     1. POPULATE DOM FROM CONFIG
     ======================================================================== */
  function renderContent() {
    // Dates & Names
    setText("curtain-date-label", CFG.anniversaryDateLabel);
    setText("header-date-label", CFG.anniversaryDateLabel);
    setText("curtain-her-name", CFG.herNameDative);
    setText("hero-her-name", CFG.herName);
    setText("envelope-her-name", CFG.herNameDative);
    setText("lock-her-name", CFG.herName);
    if (CFG.timeLock) {
      setText("lock-prague-label", CFG.timeLock.pragueLabel || "Прага · 22:00");
      setText("lock-baku-label", CFG.timeLock.bakuLabel || "Баку · 01:00");
      if (Array.isArray(CFG.timeLock.whispers) && CFG.timeLock.whispers.length) {
        setText("lock-whisper-text", CFG.timeLock.whispers[0]);
      }
    }

    const heroImg = document.getElementById("hero-photo-img");
    if (heroImg && CFG.heroPhoto) {
      heroImg.src = CFG.heroPhoto.src;
      heroImg.alt = CFG.heroPhoto.alt || CFG.herName;
      if (CFG.heroPhoto.pos) {
        heroImg.style.objectPosition = CFG.heroPhoto.pos;
      }
    }
    setText("hero-photo-caption", CFG.heroPhoto?.caption || "");

    const tgBtn = document.getElementById("telegram-reply-btn");
    if (tgBtn && CFG.telegramUrl) {
      tgBtn.href = CFG.telegramUrl;
    }

    // Manifesto words
    const manifestoEl = document.getElementById("manifesto-quote");
    if (manifestoEl && CFG.manifestoQuote) {
      const words = CFG.manifestoQuote.trim().split(/\s+/);
      manifestoEl.innerHTML = words
        .map((w) => `<span class="manifesto__word">${escapeHtml(w)}</span>`)
        .join(" ");
    }

    // Gallery Cards
    const galleryTrack = document.getElementById("gallery-track");
    const totalEl = document.getElementById("gallery-counter-total");
    if (totalEl) {
      totalEl.textContent = String(CFG.gallery.length).padStart(2, "0");
    }

    if (galleryTrack && Array.isArray(CFG.gallery)) {
      const cardsHtml = CFG.gallery
        .map((item, idx) => {
          const aspectClass =
            item.aspect === "landscape"
              ? "gallery-card--landscape"
              : item.aspect === "tall"
              ? "gallery-card--tall"
              : "gallery-card--portrait";
          const offsetClass =
            item.offset === "up"
              ? "gallery-card--up"
              : item.offset === "down"
              ? "gallery-card--down"
              : "";
          const posStyle = item.pos ? ` style="object-position: ${escapeHtml(item.pos)};"` : "";
          const roman = ROMAN[idx] || String(idx + 1);
          return `
            <figure class="gallery-card ${aspectClass} ${offsetClass}" data-gallery-idx="${idx}" id="gallery-card-${idx + 1}" tabindex="0" role="button" aria-label="Открыть фото: ${escapeHtml(item.title)}">
              <div class="gallery-card__media">
                <img class="gallery-card__img" src="${escapeHtml(item.src)}" alt="${escapeHtml(item.title)}"${posStyle} loading="eager" decoding="sync" />
              </div>
              <figcaption class="gallery-card__meta">
                <div class="gallery-card__row">
                  <span class="gallery-card__index">${roman}.</span>
                  <span class="gallery-card__date">${escapeHtml(item.date)}</span>
                </div>
                <h3 class="gallery-card__title">${escapeHtml(item.title)}</h3>
                <p class="gallery-card__caption">${escapeHtml(item.caption)}</p>
              </figcaption>
            </figure>
          `;
        })
        .join("");

      const endNoteHtml = `
        <aside class="gallery-note-card" aria-label="Дальше - больше">
          <span class="gallery-note-card__tag">Дальше - больше</span>
          <p class="gallery-note-card__text">Самые крутые наши фотки мы ещё даже не сделали.</p>
          <p class="gallery-note-card__sub">Спасибо тебе за каждый день, каждую прогулку и каждую улыбку рядом со мной.</p>
        </aside>
      `;

      galleryTrack.innerHTML = cardsHtml + endNoteHtml;
    }

    // Timeline
    const timelineList = document.getElementById("timeline-list");
    if (timelineList && Array.isArray(CFG.timeline)) {
      timelineList.innerHTML = CFG.timeline
        .map(
          (m, idx) => `
          <li class="timeline-item" data-preview="${escapeHtml(m.previewImg || "")}" id="timeline-item-${idx + 1}">
            <span class="timeline-dot" aria-hidden="true"></span>
            <div class="timeline-item__meta">
              <span class="timeline-item__tag">${escapeHtml(m.tag)}</span>
              <time class="timeline-item__date">${escapeHtml(m.date)}</time>
            </div>
            <div class="timeline-item__body">
              <h3 class="timeline-item__title">${escapeHtml(m.title)}</h3>
              <p class="timeline-item__desc">${escapeHtml(m.description)}</p>
            </div>
          </li>
        `
        )
        .join("");
    }

    // Reasons
    const reasonsList = document.getElementById("reasons-list");
    if (reasonsList && Array.isArray(CFG.reasons)) {
      reasonsList.innerHTML = CFG.reasons
        .map((r, idx) => {
          const num = String(idx + 1).padStart(2, "0");
          return `
            <div class="reason-row" id="reason-row-${idx + 1}">
              <button class="reason-trigger" type="button" id="reason-btn-${idx + 1}" aria-expanded="${idx === 0 ? "true" : "false"}">
                <span class="reason-num">${num}</span>
                <span class="reason-title">${escapeHtml(r.title)}</span>
                <span class="reason-icon" aria-hidden="true">+</span>
              </button>
              <div class="reason-panel">
                <p class="reason-panel__inner">${escapeHtml(r.detail)}</p>
              </div>
            </div>
          `;
        })
        .join("");
    }

    // Love Letter
    if (CFG.letter) {
      setText("letter-greeting", CFG.letter.greeting);
      setText("letter-closing", CFG.letter.closing);
      setText("letter-signature", CFG.authorSignature);
      setText("letter-date-stamp", CFG.letter.dateStamp);

      const bodyEl = document.getElementById("letter-paragraphs");
      if (bodyEl && Array.isArray(CFG.letter.paragraphs)) {
        bodyEl.innerHTML = CFG.letter.paragraphs
          .map((p) => `<p class="letter-para">${escapeHtml(p)}</p>`)
          .join("");
      }
    }
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el && typeof text === "string") el.textContent = text;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ========================================================================
     2. STUDIO FELT-PIANO HTML5 AUDIO PLAYER (IOS / ANDROID / DESKTOP READY)
     ======================================================================== */
  const AmbientAudio = (function () {
    let bgAudio = null;
    let chimeAudio = null;
    let isPlaying = false;
    let fadeTween = null;

    function getTargetVolume() {
      return typeof CFG.musicVolume === "number" ? CFG.musicVolume : 0.78;
    }

    function setSafeVolume(el, val) {
      if (!el) return;
      try {
        el.volume = Math.max(0, Math.min(1, val));
      } catch (_) {
        // iOS Safari manages volume in hardware; ignore read-only assignment
      }
    }

    function unlockAudioSession() {
      try {
        if (navigator.audioSession && navigator.audioSession.type !== "playback") {
          navigator.audioSession.type = "playback";
        }
      } catch (_) {}
    }

    function init() {
      bgAudio = document.getElementById("bg-audio");
      chimeAudio = document.getElementById("chime-audio");
      if (!bgAudio) return;

      if (CFG.musicSrc && bgAudio.getAttribute("src") !== CFG.musicSrc) {
        bgAudio.src = CFG.musicSrc;
      }
      bgAudio.loop = true;

      bgAudio.addEventListener("playing", () => {
        isPlaying = true;
        updateSoundButtonUI();
      });

      bgAudio.addEventListener("pause", () => {
        isPlaying = false;
        updateSoundButtonUI();
      });

      bgAudio.addEventListener("ended", () => {
        isPlaying = false;
        updateSoundButtonUI();
      });
    }

    function start() {
      if (!bgAudio) init();
      if (!bgAudio) return;

      unlockAudioSession();
      if (fadeTween) fadeTween.kill();

      bgAudio.muted = false;
      const targetVol = getTargetVolume();
      setSafeVolume(bgAudio, Math.min(0.32, targetVol));

      const playPromise = bgAudio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            isPlaying = true;
            updateSoundButtonUI();
            if (typeof gsap !== "undefined") {
              const volProxy = { v: Math.min(0.32, targetVol) };
              fadeTween = gsap.to(volProxy, {
                v: targetVol,
                duration: 1.2,
                ease: "power2.out",
                onUpdate: () => setSafeVolume(bgAudio, volProxy.v)
              });
            } else {
              setSafeVolume(bgAudio, targetVol);
            }
          })
          .catch(() => {
            isPlaying = false;
            updateSoundButtonUI();
          });
      } else {
        isPlaying = !bgAudio.paused;
        setSafeVolume(bgAudio, targetVol);
        updateSoundButtonUI();
      }
    }

    function stop() {
      if (!bgAudio) return;
      if (fadeTween) fadeTween.kill();

      isPlaying = false;
      updateSoundButtonUI();

      if (typeof gsap !== "undefined" && !bgAudio.paused) {
        const volProxy = { v: bgAudio.volume || getTargetVolume() };
        fadeTween = gsap.to(volProxy, {
          v: 0.01,
          duration: 0.35,
          ease: "power2.in",
          onUpdate: () => setSafeVolume(bgAudio, volProxy.v),
          onComplete: () => {
            bgAudio.pause();
          }
        });
      } else {
        bgAudio.pause();
      }
    }

    function toggle() {
      if (!bgAudio) init();
      if (bgAudio && !bgAudio.paused) {
        stop();
      } else {
        start();
      }
    }

    function playChime() {
      if (!isPlaying) return;
      if (!chimeAudio) chimeAudio = document.getElementById("chime-audio");
      if (!chimeAudio) return;
      try {
        unlockAudioSession();
        chimeAudio.muted = false;
        setSafeVolume(chimeAudio, 0.45);
        chimeAudio.currentTime = 0;
        const p = chimeAudio.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      } catch (_) {}
    }

    function updateSoundButtonUI() {
      const btn = document.getElementById("sound-toggle-btn");
      const label = document.getElementById("sound-toggle-label");
      if (!btn || !label) return;
      btn.classList.toggle("is-playing", isPlaying);
      btn.setAttribute("aria-pressed", isPlaying ? "true" : "false");
      label.textContent = isPlaying ? "Музыка · Вкл" : "Включить музыку";
    }

    return { init, start, stop, toggle, playChime };
  })();

  /* ========================================================================
     3. LIVE PRECISION TIMEPIECE
     ======================================================================== */
  function initLiveCounter() {
    const start = new Date(CFG.startDateISO).getTime();
    const daysEl = document.getElementById("counter-days");
    const hoursEl = document.getElementById("counter-hours");
    const minsEl = document.getElementById("counter-minutes");
    const secsEl = document.getElementById("counter-seconds");
    const totalHoursEl = document.getElementById("footnote-total-hours");

    function tick() {
      const now = Date.now();
      const diff = Math.max(0, now - start);

      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      const totalHours = Math.floor(diff / 3600000);

      if (daysEl) daysEl.textContent = String(days);
      if (hoursEl) hoursEl.textContent = String(hours).padStart(2, "0");
      if (minsEl) minsEl.textContent = String(mins).padStart(2, "0");
      if (secsEl) secsEl.textContent = String(secs).padStart(2, "0");
      if (totalHoursEl) totalHoursEl.textContent = totalHours.toLocaleString("ru-RU");
    }

    tick();
    window.setInterval(tick, 1000);
  }

  /* ========================================================================
     4. GSAP CHOREOGRAPHY & SCROLLTRIGGER ANIMATIONS
     ======================================================================== */
  function initGSAP() {
    if (typeof gsap === "undefined") {
      document.body.classList.remove("is-locked");
      const intro = document.getElementById("curtain-intro");
      if (intro) intro.classList.add("is-hidden");
      return function () {};
    }

    gsap.registerPlugin(ScrollTrigger);

    // Pre-set hero states for entrance reveal
    const heroLines = gsap.utils.toArray(".hero .line-inner");
    gsap.set(heroLines, { yPercent: 115, rotate: 1.4 });
    gsap.set("#hero-visual-frame", { opacity: 0, y: 36 });
    gsap.set("#hero-photo-img", { scale: 1.18 });
    gsap.set(".site-header", { y: -24, opacity: 0 });
    gsap.set(".hero__meta-row, .hero__subtitle, .hero__scroll-cue", { opacity: 0, y: 18 });

    // Curtain Intro Counter Animation (001 -> 365), triggered upon time-lock release
    const counterObj = { val: 1 };
    const curtainNumEl = document.getElementById("curtain-counter-num");
    const introTl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });

    introTl
      .from(".curtain-eyebrow", { opacity: 0, y: 14, duration: 0.8 })
      .from(".curtain-rule", { scaleX: 0, duration: 1.0, ease: "expo.out" }, "-=0.5")
      .to(
        counterObj,
        {
          val: 365,
          duration: 1.9,
          ease: "power2.inOut",
          onUpdate: () => {
            if (curtainNumEl) {
              curtainNumEl.textContent = String(Math.round(counterObj.val)).padStart(3, "0");
            }
          }
        },
        "-=0.85"
      )
      .from(".curtain-dedication", { opacity: 0, y: 14, duration: 0.8 }, "-=0.7")
      .from("#open-story-btn, .curtain-hint", { opacity: 0, y: 12, stagger: 0.12, duration: 0.7 }, "-=0.45");

    // Open Curtain Handler
    let isOpened = false;
    function openStory() {
      if (isOpened) return;
      isOpened = true;

      AmbientAudio.start();

      const openTl = gsap.timeline({
        onComplete: () => {
          const intro = document.getElementById("curtain-intro");
          if (intro) intro.classList.add("is-hidden");
          document.body.classList.remove("is-locked");
          ScrollTrigger.refresh();
        }
      });

      openTl
        .to(".curtain-content", {
          opacity: 0,
          y: -22,
          scale: 0.97,
          duration: 0.48,
          ease: "power2.in"
        })
        .to(
          ".curtain-panel--top",
          { yPercent: -101, duration: 1.25, ease: "expo.inOut" },
          "-=0.1"
        )
        .to(
          ".curtain-panel--bottom",
          { yPercent: 101, duration: 1.25, ease: "expo.inOut" },
          "<"
        )
        .to(
          ".site-header",
          { y: 0, opacity: 1, duration: 0.9, ease: "power3.out" },
          "-=0.65"
        )
        .to(
          heroLines,
          {
            yPercent: 0,
            rotate: 0,
            duration: 1.15,
            stagger: 0.11,
            ease: "power4.out"
          },
          "-=0.72"
        )
        .to(
          "#hero-visual-frame",
          { opacity: 1, y: 0, duration: 1.2, ease: "power3.out" },
          "-=0.95"
        )
        .to(
          "#hero-photo-img",
          { scale: 1, duration: 1.75, ease: "expo.out" },
          "<"
        )
        .to(
          ".hero__subtitle, .hero__meta-row, .hero__scroll-cue",
          { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, ease: "power3.out" },
          "-=1.1"
        );
    }

    const openBtn = document.getElementById("open-story-btn");
    if (openBtn) {
      openBtn.addEventListener("click", openStory);
    }

    // Continuous Rotating Seal + Scroll Velocity Boost
    gsap.to("#hero-seal-svg", {
      rotation: 360,
      duration: 26,
      repeat: -1,
      ease: "none",
      transformOrigin: "50% 50%"
    });

    // Global Scroll Progress Hairline
    gsap.to("#scroll-progress-bar", {
      scaleX: 1,
      ease: "none",
      scrollTrigger: {
        trigger: document.documentElement,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.2
      }
    });

    // Header Glass Effect on Scroll
    ScrollTrigger.create({
      start: "top -40",
      onUpdate: (self) => {
        const header = document.getElementById("site-header");
        if (header) header.classList.toggle("is-scrolled", self.scroll() > 40);
      }
    });

    // Hero Image Vertical Parallax on Scroll
    gsap.fromTo(
      "#hero-photo-img",
      { yPercent: -6 },
      {
        yPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: "#hero-section",
          start: "top top",
          end: "bottom top",
          scrub: true
        }
      }
    );

    // Manifesto Word-by-Word Scrubbed Illumination
    const manifestoWords = gsap.utils.toArray(".manifesto__word");
    if (manifestoWords.length) {
      gsap.to(manifestoWords, {
        opacity: 1,
        stagger: 0.06,
        ease: "none",
        scrollTrigger: {
          trigger: "#manifesto-section",
          start: "top 76%",
          end: "bottom 52%",
          scrub: 0.65
        }
      });
    }

    // Timepiece Cells Reveal
    gsap.from(".timepiece__cell", {
      opacity: 0,
      y: 32,
      stagger: 0.1,
      duration: 0.95,
      ease: "power3.out",
      scrollTrigger: {
        trigger: "#counter-section",
        start: "top 78%"
      }
    });

    // Gallery Responsive Choreography (Desktop Horizontal Pin vs Mobile Smooth Parallax)
    const mm = gsap.matchMedia();

    mm.add("(min-width: 821px)", () => {
      const pinWrap = document.getElementById("gallery-pin-wrap");
      const track = document.getElementById("gallery-track");
      const progressFill = document.getElementById("gallery-progress-fill");
      const currentNumEl = document.getElementById("gallery-counter-current");
      const totalCards = CFG.gallery.length;

      if (!pinWrap || !track) return;

      const getScrollAmount = () => {
        return Math.max(0, track.scrollWidth - window.innerWidth + 64);
      };

      const horizontalTween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: "none",
        scrollTrigger: {
          trigger: pinWrap,
          start: "top top",
          end: () => `+=${Math.max(getScrollAmount(), 700)}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressFill) {
              gsap.set(progressFill, { scaleX: Math.max(0.08, self.progress) });
            }
            if (currentNumEl && totalCards > 0) {
              const activeIdx = Math.min(
                totalCards,
                Math.max(1, Math.ceil(self.progress * totalCards))
              );
              currentNumEl.textContent = String(activeIdx).padStart(2, "0");
            }
          }
        }
      });

      // Internal Counter-Parallax on Every Framed Image
      gsap.utils.toArray(".gallery-card__img").forEach((img) => {
        gsap.fromTo(
          img,
          { xPercent: -4.5 },
          {
            xPercent: 4.5,
            ease: "none",
            scrollTrigger: {
              trigger: img.closest(".gallery-card"),
              containerAnimation: horizontalTween,
              start: "left right",
              end: "right left",
              scrub: true
            }
          }
        );
      });
    });

    mm.add("(max-width: 820px)", () => {
      gsap.utils.toArray(".gallery-card").forEach((card) => {
        gsap.from(card, {
          opacity: 0,
          y: 40,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 86%"
          }
        });

        const img = card.querySelector(".gallery-card__img");
        if (img) {
          gsap.fromTo(
            img,
            { yPercent: -6 },
            {
              yPercent: 6,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                start: "top bottom",
                end: "bottom top",
                scrub: true
              }
            }
          );
        }
      });
    });

    // Timeline SVG Thread Drawing + Item Activation
    const threadProgress = document.getElementById("timeline-svg-progress");
    if (threadProgress) {
      gsap.fromTo(
        threadProgress,
        { scaleY: 0, transformOrigin: "top center" },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: "#timeline-wrap",
            start: "top 68%",
            end: "bottom 65%",
            scrub: 0.5
          }
        }
      );
    }

    gsap.utils.toArray(".timeline-item").forEach((item) => {
      gsap.from(item.querySelectorAll(".timeline-item__meta, .timeline-item__body"), {
        opacity: 0,
        y: 26,
        stagger: 0.08,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: {
          trigger: item,
          start: "top 78%",
          onEnter: () => item.classList.add("is-active"),
          onLeaveBack: () => item.classList.remove("is-active")
        }
      });
    });

    // Dark Header Mode during Reasons Chapter
    ScrollTrigger.create({
      trigger: "#reasons-section",
      start: "top 64px",
      end: "bottom 64px",
      onToggle: (self) => {
        const header = document.getElementById("site-header");
        if (header) header.classList.toggle("is-dark-mode", self.isActive);
      }
    });

    gsap.from(".reason-row", {
      opacity: 0,
      y: 22,
      stagger: 0.07,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: {
        trigger: "#reasons-list",
        start: "top 80%"
      }
    });

    // Envelope Entrance
    gsap.from("#envelope-stage", {
      opacity: 0,
      y: 36,
      duration: 1.0,
      ease: "power3.out",
      scrollTrigger: {
        trigger: "#letter-section",
        start: "top 75%"
      }
    });

    // Refresh ScrollTrigger once images finish decoding
    document.querySelectorAll("img").forEach((img) => {
      if (!img.complete) {
        img.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
      }
    });

    return function playCurtainIntro() {
      introTl.play(0);
    };
  }

  /* ========================================================================
     5. INTERACTIVE UI: ACCORDION, ENVELOPE, LIGHTBOX, HEARTS & CURSOR
     ======================================================================== */
  function initInteractions() {
    // Sound Toggle Button
    const soundBtn = document.getElementById("sound-toggle-btn");
    if (soundBtn) {
      soundBtn.addEventListener("click", () => AmbientAudio.toggle());
    }

    // Reasons Accordion
    const reasonRows = document.querySelectorAll(".reason-row");
    reasonRows.forEach((row, idx) => {
      const btn = row.querySelector(".reason-trigger");
      const panel = row.querySelector(".reason-panel");
      if (!btn || !panel) return;

      if (idx === 0) {
        row.classList.add("is-open");
        panel.style.height = "auto";
      }

      btn.addEventListener("click", () => {
        const isOpen = row.classList.contains("is-open");

        // Close others smoothly
        reasonRows.forEach((other) => {
          if (other !== row && other.classList.contains("is-open")) {
            other.classList.remove("is-open");
            const ob = other.querySelector(".reason-trigger");
            const op = other.querySelector(".reason-panel");
            if (ob) ob.setAttribute("aria-expanded", "false");
            if (op && typeof gsap !== "undefined") {
              gsap.to(op, { height: 0, duration: 0.4, ease: "power2.inOut" });
            } else if (op) {
              op.style.height = "0px";
            }
          }
        });

        if (isOpen) {
          row.classList.remove("is-open");
          btn.setAttribute("aria-expanded", "false");
          if (typeof gsap !== "undefined") {
            gsap.to(panel, { height: 0, duration: 0.4, ease: "power2.inOut" });
          } else {
            panel.style.height = "0px";
          }
        } else {
          row.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
          if (typeof gsap !== "undefined") {
            gsap.fromTo(
              panel,
              { height: 0 },
              {
                height: panel.scrollHeight,
                duration: 0.45,
                ease: "power2.out",
                onComplete: () => {
                  panel.style.height = "auto";
                  if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
                }
              }
            );
          } else {
            panel.style.height = "auto";
          }
        }
      });
    });

    // Unfold Envelope Letter
    const envelopeClosed = document.getElementById("envelope-closed");
    const unfoldBtn = document.getElementById("unfold-letter-btn");
    const letterSheet = document.getElementById("letter-sheet");
    let letterOpened = false;

    function openEnvelope() {
      if (letterOpened || !envelopeClosed || !letterSheet) return;
      letterOpened = true;
      AmbientAudio.playChime();

      if (typeof gsap !== "undefined") {
        const tl = gsap.timeline({
          onComplete: () => {
            if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
          }
        });
        tl.to("#unfold-letter-btn", { scale: 0.9, duration: 0.18, ease: "power2.in" })
          .to(envelopeClosed, {
            opacity: 0,
            y: -28,
            scale: 0.97,
            duration: 0.55,
            ease: "power3.in",
            onComplete: () => {
              envelopeClosed.style.display = "none";
              letterSheet.classList.add("is-visible");
            }
          })
          .fromTo(
            letterSheet,
            { opacity: 0, y: 36 },
            { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }
          )
          .from(
            "#letter-sheet .letter-sheet__greeting, #letter-sheet .letter-para, #letter-sheet .letter-sheet__footer",
            {
              opacity: 0,
              y: 18,
              stagger: 0.14,
              duration: 0.75,
              ease: "power3.out"
            },
            "-=0.45"
          );
      } else {
        envelopeClosed.style.display = "none";
        letterSheet.classList.add("is-visible");
      }
    }

    if (unfoldBtn) unfoldBtn.addEventListener("click", openEnvelope);
    if (envelopeClosed) {
      envelopeClosed.addEventListener("click", (e) => {
        if (e.target !== unfoldBtn) openEnvelope();
      });
    }

    // Floating Warmth / Hearts Micro-Interaction
    let warmthCount = 365;
    const warmthBtn = document.getElementById("send-warmth-btn");
    const warmthCountEl = document.getElementById("warmth-count");
    const heartsLayer = document.getElementById("floating-hearts-layer");

    if (warmthBtn && heartsLayer) {
      warmthBtn.addEventListener("click", (e) => {
        warmthCount++;
        if (warmthCountEl) warmthCountEl.textContent = String(warmthCount);
        AmbientAudio.playChime();

        const rect = warmthBtn.getBoundingClientRect();
        const originX = e.clientX || rect.left + rect.width / 2;
        const originY = e.clientY || rect.top;

        for (let i = 0; i < 6; i++) {
          spawnDelicateHeart(heartsLayer, originX, originY, i);
        }
      });
    }

    // Lightbox Modal for Gallery
    const lightbox = document.getElementById("gallery-lightbox");
    const lbImg = document.getElementById("lightbox-img");
    const lbTitle = document.getElementById("lightbox-title");
    const lbSub = document.getElementById("lightbox-sub");
    const lbClose = document.getElementById("lightbox-close-btn");
    const lbPrev = document.getElementById("lightbox-prev-btn");
    const lbNext = document.getElementById("lightbox-next-btn");
    let currentPhotoIdx = 0;

    function showLightbox(idx) {
      if (!lightbox || !CFG.gallery.length) return;
      currentPhotoIdx = (idx + CFG.gallery.length) % CFG.gallery.length;
      const item = CFG.gallery[currentPhotoIdx];
      if (lbImg) {
        lbImg.src = item.src;
        lbImg.alt = item.title;
      }
      if (lbTitle) lbTitle.textContent = `${item.title} · ${item.date}`;
      if (lbSub) lbSub.textContent = item.caption;

      lightbox.classList.add("is-open");
      if (typeof gsap !== "undefined") {
        gsap.to(lightbox, { opacity: 1, duration: 0.35, ease: "power2.out" });
        gsap.fromTo(
          ".lightbox__figure",
          { scale: 0.95, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.45, ease: "power3.out" }
        );
      } else {
        lightbox.style.opacity = "1";
      }
    }

    function hideLightbox() {
      if (!lightbox) return;
      if (typeof gsap !== "undefined") {
        gsap.to(lightbox, {
          opacity: 0,
          duration: 0.28,
          ease: "power2.in",
          onComplete: () => lightbox.classList.remove("is-open")
        });
      } else {
        lightbox.classList.remove("is-open");
      }
    }

    document.querySelectorAll(".gallery-card").forEach((card) => {
      card.addEventListener("click", () => {
        const idx = Number(card.getAttribute("data-gallery-idx") || 0);
        showLightbox(idx);
      });
      card.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          const idx = Number(card.getAttribute("data-gallery-idx") || 0);
          showLightbox(idx);
        }
      });
    });

    if (lbClose) lbClose.addEventListener("click", hideLightbox);
    if (lbPrev) lbPrev.addEventListener("click", () => showLightbox(currentPhotoIdx - 1));
    if (lbNext) lbNext.addEventListener("click", () => showLightbox(currentPhotoIdx + 1));
    if (lightbox) {
      lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) hideLightbox();
      });
    }
    window.addEventListener("keydown", (e) => {
      if (!lightbox || !lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") hideLightbox();
      if (e.key === "ArrowLeft") showLightbox(currentPhotoIdx - 1);
      if (e.key === "ArrowRight") showLightbox(currentPhotoIdx + 1);
    });

    // Desktop Pointer Enhancements: Custom Magnetic Cursor & Timeline Hover Photo
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && typeof gsap !== "undefined") {
      const cursor = document.getElementById("custom-cursor");
      const preview = document.getElementById("timeline-hover-preview");
      const previewImg = document.getElementById("timeline-hover-img");

      if (cursor) {
        const xTo = gsap.quickTo(cursor, "x", { duration: 0.22, ease: "power3" });
        const yTo = gsap.quickTo(cursor, "y", { duration: 0.22, ease: "power3" });

        window.addEventListener("mousemove", (e) => {
          cursor.classList.add("has-moved");
          xTo(e.clientX);
          yTo(e.clientY);
        });

        document.querySelectorAll(".gallery-card").forEach((el) => {
          el.addEventListener("mouseenter", () => cursor.classList.add("is-media"));
          el.addEventListener("mouseleave", () => cursor.classList.remove("is-media"));
        });

        document.querySelectorAll("button, a").forEach((el) => {
          el.addEventListener("mouseenter", () => cursor.classList.add("is-interactive"));
          el.addEventListener("mouseleave", () => cursor.classList.remove("is-interactive"));
        });
      }

      if (preview && previewImg) {
        const pxTo = gsap.quickTo(preview, "x", { duration: 0.35, ease: "power3" });
        const pyTo = gsap.quickTo(preview, "y", { duration: 0.35, ease: "power3" });

        window.addEventListener("mousemove", (e) => {
          pxTo(e.clientX + 28);
          pyTo(e.clientY - 110);
        });

        document.querySelectorAll(".timeline-item").forEach((item) => {
          item.addEventListener("mouseenter", () => {
            const src = item.getAttribute("data-preview");
            if (src) {
              previewImg.src = src;
              gsap.to(preview, { opacity: 1, scale: 1, duration: 0.3, ease: "power2.out" });
            }
          });
          item.addEventListener("mouseleave", () => {
            gsap.to(preview, { opacity: 0, scale: 0.9, duration: 0.25, ease: "power2.in" });
          });
        });
      }
    }
  }

  function spawnDelicateHeart(container, x, y, index) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    const size = 16 + Math.random() * 14;
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.style.position = "fixed";
    svg.style.left = `${x - size / 2}px`;
    svg.style.top = `${y - size / 2}px`;
    svg.style.overflow = "visible";

    const path = document.createElementNS(svgNS, "path");
    path.setAttribute(
      "d",
      "M12 20.5s-7.5-4.65-9.3-9.05C1.4 8.25 3.4 4.5 7.2 4.5c2.1 0 3.7 1.2 4.8 2.8 1.1-1.6 2.7-2.8 4.8-2.8 3.8 0 5.8 3.75 4.5 6.95-1.8 4.4-9.3 9.05-9.3 9.05z"
    );
    path.setAttribute("fill", index % 2 === 0 ? "hsl(11, 34%, 45%)" : "none");
    path.setAttribute("stroke", "hsl(11, 34%, 45%)");
    path.setAttribute("stroke-width", "1.3");
    svg.appendChild(path);
    container.appendChild(svg);

    if (typeof gsap !== "undefined") {
      gsap.fromTo(
        svg,
        { scale: 0.3, opacity: 0.95, rotation: (Math.random() - 0.5) * 24 },
        {
          x: (Math.random() - 0.5) * 150,
          y: -(120 + Math.random() * 160),
          scale: 1 + Math.random() * 0.35,
          opacity: 0,
          rotation: (Math.random() - 0.5) * 50,
          duration: 1.6 + Math.random() * 0.8,
          delay: index * 0.05,
          ease: "power2.out",
          onComplete: () => svg.remove()
        }
      );
    } else {
      setTimeout(() => svg.remove(), 1500);
    }
  }

  /* ========================================================================
     6. TIME-LOCK COUNTDOWN GATE (PRAGUE 22:00 / BAKU 01:00)
     ======================================================================== */
  function initTimeLock(onUnlocked) {
    const overlay = document.getElementById("time-lock-overlay");
    const lockCfg = CFG.timeLock;

    const params = new URLSearchParams(window.location.search);
    const isAuthorPreview = params.get("preview") === "endermen";

    const unlockMs =
      lockCfg && lockCfg.enabled && lockCfg.unlockAtISO
        ? new Date(lockCfg.unlockAtISO).getTime()
        : 0;

    function unlockImmediately() {
      if (overlay) overlay.classList.add("is-unlocked");
      document.body.classList.remove("is-time-locked");
      if (typeof onUnlocked === "function") onUnlocked();
    }

    if (!lockCfg || !lockCfg.enabled || isAuthorPreview || !unlockMs || isNaN(unlockMs) || Date.now() >= unlockMs) {
      unlockImmediately();
      return;
    }

    // Site is currently locked until unlockMs
    document.body.classList.add("is-time-locked");

    if (typeof gsap !== "undefined") {
      gsap.from("#time-lock-card", {
        opacity: 0,
        y: 24,
        duration: 0.95,
        ease: "power3.out"
      });
    }

    const daysEl = document.getElementById("lock-days");
    const hoursEl = document.getElementById("lock-hours");
    const minsEl = document.getElementById("lock-minutes");
    const secsEl = document.getElementById("lock-seconds");

    let lastSecShown = -1;
    let timerId = null;

    function updateCountdown() {
      const diff = unlockMs - Date.now();
      if (diff <= 0) {
        if (timerId) {
          clearInterval(timerId);
          timerId = null;
        }
        if (daysEl) daysEl.textContent = "00";
        if (hoursEl) hoursEl.textContent = "00";
        if (minsEl) minsEl.textContent = "00";
        if (secsEl) secsEl.textContent = "00";

        if (typeof gsap !== "undefined" && overlay) {
          gsap.to(overlay, {
            opacity: 0,
            scale: 1.02,
            duration: 0.9,
            ease: "power3.inOut",
            onComplete: () => {
              unlockImmediately();
              if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
            }
          });
        } else {
          unlockImmediately();
        }
        return;
      }

      const totalSeconds = Math.ceil(diff / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const mins = Math.floor((totalSeconds % 3600) / 60);
      const secs = totalSeconds % 60;

      if (daysEl) daysEl.textContent = String(days).padStart(2, "0");
      if (hoursEl) hoursEl.textContent = String(hours).padStart(2, "0");
      if (minsEl) minsEl.textContent = String(mins).padStart(2, "0");

      if (secs !== lastSecShown) {
        lastSecShown = secs;
        if (secsEl) {
          secsEl.textContent = String(secs).padStart(2, "0");
          if (typeof gsap !== "undefined") {
            gsap.fromTo(
              secsEl,
              { opacity: 0.55, y: -3 },
              { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" }
            );
          }
        }
      }
    }

    updateCountdown();
    timerId = window.setInterval(updateCountdown, 250);

    // Secret key: click the lock emblem and enter the code to open the site early
    const emblem = document.querySelector(".time-lock__emblem");
    if (emblem) {
      emblem.style.cursor = "pointer";
      emblem.style.pointerEvents = "auto";
      emblem.setAttribute("role", "button");
      emblem.setAttribute("tabindex", "0");
      emblem.setAttribute("aria-label", "Ввести код");
      let codeInput = null;

      function secretUnlock() {
        if (timerId) {
          clearInterval(timerId);
          timerId = null;
        }
        unlockImmediately();
        if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
      }

      function openCodeInput() {
        if (codeInput) {
          codeInput.focus();
          return;
        }
        codeInput = document.createElement("input");
        codeInput.type = "password";
        codeInput.inputMode = "numeric";
        codeInput.maxLength = 4;
        codeInput.placeholder = "••••";
        codeInput.autocomplete = "off";
        codeInput.style.cssText =
          "width:7rem;text-align:center;font-size:1.1rem;letter-spacing:0.4em;padding:0.4rem;" +
          "border:1px solid currentColor;background:transparent;color:inherit;outline:none;";
        emblem.insertAdjacentElement("afterend", codeInput);
        codeInput.focus();
        codeInput.addEventListener("input", () => {
          codeInput.value = codeInput.value.replace(/\D/g, "");
          if (codeInput.value.length === 4) {
            if (codeInput.value === "5654") {
              secretUnlock();
            } else {
              codeInput.value = "";
              codeInput.style.borderColor = "#b33";
            }
          }
        });
      }

      emblem.addEventListener("click", openCodeInput);
      emblem.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openCodeInput();
        }
      });
    }

    // Interactive waiting whispers + floating hearts + soft chime
    const whisperBtn = document.getElementById("lock-whisper-btn");
    const whisperText = document.getElementById("lock-whisper-text");
    const heartsLayer = document.getElementById("floating-hearts-layer");
    const chimeEl = document.getElementById("chime-audio");
    const whispers =
      Array.isArray(lockCfg.whispers) && lockCfg.whispers.length
        ? lockCfg.whispers
        : ["Считаю каждую минуту до нашей годовщины ♡"];
    let whisperIdx = 0;

    if (whisperBtn) {
      whisperBtn.addEventListener("click", (e) => {
        whisperIdx = (whisperIdx + 1) % whispers.length;

        if (chimeEl) {
          try {
            chimeEl.muted = false;
            chimeEl.volume = 0.4;
            chimeEl.currentTime = 0;
            const p = chimeEl.play();
            if (p && typeof p.catch === "function") p.catch(() => {});
          } catch (_) {}
        }

        if (whisperText) {
          if (typeof gsap !== "undefined") {
            gsap.to(whisperText, {
              opacity: 0,
              y: -5,
              duration: 0.2,
              ease: "power2.in",
              onComplete: () => {
                whisperText.textContent = whispers[whisperIdx];
                gsap.fromTo(
                  whisperText,
                  { opacity: 0, y: 6 },
                  { opacity: 1, y: 0, duration: 0.38, ease: "power2.out" }
                );
              }
            });
          } else {
            whisperText.textContent = whispers[whisperIdx];
          }
        }

        if (heartsLayer) {
          const rect = whisperBtn.getBoundingClientRect();
          const ox = e.clientX || rect.left + rect.width / 2;
          const oy = e.clientY || rect.top;
          for (let i = 0; i < 5; i++) {
            spawnDelicateHeart(heartsLayer, ox, oy, i);
          }
        }
      });
    }
  }

  /* ========================================================================
     BOOT
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    renderContent();
    AmbientAudio.init();
    initLiveCounter();
    initInteractions();
    const playCurtainIntro = initGSAP();
    initTimeLock(playCurtainIntro);
  });
})();
