/* Brewn Café — interactions */
(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ── 1. Sticky nav ─────────────────────────────────────── */
  const nav = $("#nav");
  const burger = $("#burger");

  const onScroll = () => {
    nav.classList.toggle("is-solid", window.scrollY > 40);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const closeMenu = () => {
    nav.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("no-scroll");
  };

  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("no-scroll", open);
  });

  $$("#navLinks a").forEach((a) => a.addEventListener("click", closeMenu));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });

  /* ── 2. Open / closed status, in India Standard Time ───── */
  const OPEN_HOUR = 11;   // 11:00
  const CLOSE_HOUR = 24;  // midnight

  function istParts() {
    const now = new Date();
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      weekday: "short",
    });
    const parts = {};
    fmt.formatToParts(now).forEach((p) => (parts[p.type] = p.value));
    const hour = parseInt(parts.hour, 10) % 24;
    const minute = parseInt(parts.minute, 10);
    const dayIndex = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { hour, minute, weekday: parts.weekday, day: dayIndex[parts.weekday] };
  }

  function renderStatus() {
    const { hour, minute, day } = istParts();
    const isOpen = hour >= OPEN_HOUR && hour < CLOSE_HOUR;
    const status = $("#status");
    const text = $(".status__text", status);

    status.classList.toggle("is-closed", !isOpen);
    if (isOpen) {
      text.textContent =
        hour === 23 ? "Open · last hour" : "Open now · until 12 AM";
    } else {
      text.textContent =
        hour < OPEN_HOUR
          ? "Closed · opens 11 AM"
          : "Closed · opens 11 AM tomorrow";
    }

    $$("#hours li").forEach((li) => {
      li.classList.toggle("is-today", Number(li.dataset.day) === day);
    });

    // small helper used for the minute-level greeting below
    return { hour, minute, isOpen };
  }
  renderStatus();
  setInterval(renderStatus, 60 * 1000);

  /* ── 3. Scroll reveals ─────────────────────────────────── */
  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const siblings = Array.from(
            entry.target.parentElement.children
          ).filter((el) => el.classList.contains("reveal"));
          const i = Math.max(0, siblings.indexOf(entry.target));
          entry.target.style.setProperty("--d", `${Math.min(i, 5) * 70}ms`);
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealItems.forEach((el) => io.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-in"));
  }

  /* ── 4. Menu filters ───────────────────────────────────── */
  const tabs = $$(".tab");
  const dishes = $$(".dish");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      const filter = tab.dataset.filter;
      dishes.forEach((dish) => {
        const show = filter === "all" || dish.dataset.cat === filter;
        dish.classList.toggle("is-hidden", !show);
      });
    });
  });

  /* ── 5. Gallery lightbox ───────────────────────────────── */
  const shots = $$("#galleryGrid .shot");
  const lightbox = $("#lightbox");
  const lbImg = $("#lbImg");
  const lbCap = $("#lbCap");
  let current = 0;
  let lastFocused = null;

  const pad = (n) => String(n).padStart(2, "0");

  function show(index) {
    current = (index + shots.length) % shots.length;
    const shot = shots[current];
    const img = $("img", shot);
    lbImg.src = shot.dataset.full || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = `${pad(current + 1)} / ${pad(shots.length)} — ${img.alt}`;
  }

  function openLightbox(index) {
    lastFocused = document.activeElement;
    show(index);
    lightbox.hidden = false;
    document.body.classList.add("no-scroll");
    $("#lbClose").focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.classList.remove("no-scroll");
    lbImg.src = "";
    if (lastFocused) lastFocused.focus();
  }

  shots.forEach((shot, i) => shot.addEventListener("click", () => openLightbox(i)));
  $("#lbClose").addEventListener("click", closeLightbox);
  $("#lbPrev").addEventListener("click", () => show(current - 1));
  $("#lbNext").addEventListener("click", () => show(current + 1));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  window.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });

  // touch swipe
  let touchX = null;
  lightbox.addEventListener("touchstart", (e) => {
    touchX = e.changedTouches[0].clientX;
  }, { passive: true });
  lightbox.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 45) show(current + (dx < 0 ? 1 : -1));
    touchX = null;
  }, { passive: true });

  /* ── 6. Review carousel arrows ─────────────────────────── */
  const revTrack = $("#revTrack");
  const step = () => {
    const card = $(".review", revTrack);
    return card ? card.getBoundingClientRect().width + 20 : 340;
  };
  $("#revPrev").addEventListener("click", () => {
    revTrack.scrollBy({ left: -step(), behavior: "smooth" });
  });
  $("#revNext").addEventListener("click", () => {
    revTrack.scrollBy({ left: step(), behavior: "smooth" });
  });

  /* ── 7. Reel player ────────────────────────────────────── */
  const reel = $("#reelVideo");
  const playBtn = $("#reelPlay");
  playBtn.addEventListener("click", async () => {
    playBtn.classList.add("is-hidden");
    reel.setAttribute("controls", "");
    try {
      await reel.play();
    } catch (err) {
      playBtn.classList.remove("is-hidden");
    }
  });
  reel.addEventListener("ended", () => {
    playBtn.classList.remove("is-hidden");
    reel.removeAttribute("controls");
    reel.load();
  });

  /* ── 8. Respect reduced motion for the hero video ──────── */
  const hero = $("#heroVideo");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduce.matches && hero) {
    hero.removeAttribute("autoplay");
    hero.pause();
  }
  reduce.addEventListener?.("change", (e) => {
    if (!hero) return;
    if (e.matches) hero.pause();
    else hero.play().catch(() => {});
  });

  /* ── 9. Footer year ────────────────────────────────────── */
  $("#year").textContent = String(new Date().getFullYear());

  /* ── 10. Seamless keyword marquee ──────────────────────── */
  const track = $(".marquee__track");
  if (track) {
    const originals = Array.from(track.children);
    const addSet = () => {
      const frag = document.createDocumentFragment();
      originals.forEach((node) => frag.appendChild(node.cloneNode(true)));
      track.appendChild(frag);
    };
    // widen one half until it covers the viewport, then mirror it
    addSet();
    let guard = 0;
    while (track.scrollWidth < window.innerWidth && guard < 4) {
      addSet();
      guard += 1;
    }
    const half = track.innerHTML;
    track.innerHTML = half + half;
  }
})();
