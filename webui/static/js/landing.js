/* ============================================================
   MetaBody（元躯）· 官网宣传页交互
   ============================================================ */
(function () {
  "use strict";

  const $ = (selector, scope) => (scope || document).querySelector(selector);
  const $$ = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));

  document.addEventListener("DOMContentLoaded", () => {
    initNav();
    initScrollProgress();
    initReveal();
    initCounters();
    initCarousel();
    initTestimonials();
    initTilt();
    initCursorGlow();
    initToTop();
  });

  /* ─── 用户评价跑马灯：复制卡片实现无缝滚动 ─── */
  function initTestimonials() {
    $$(".testimonial-track").forEach((track) => {
      const cards = Array.from(track.children);
      cards.forEach((card) => track.appendChild(card.cloneNode(true)));
    });
  }

  /* ─── 导航 ─── */
  function initNav() {
    const nav = $("#siteNav");
    const navLinks = $("#navLinks");
    const navToggle = $("#navToggle");

    if (navToggle && navLinks) {
      navToggle.addEventListener("click", () => {
        const open = navLinks.classList.toggle("open");
        navToggle.classList.toggle("open", open);
        navToggle.setAttribute("aria-expanded", String(open));
        document.body.style.overflow = open ? "hidden" : "";
      });

      $$("a", navLinks).forEach((link) => {
        link.addEventListener("click", () => {
          navLinks.classList.remove("open");
          navToggle.classList.remove("open");
          navToggle.setAttribute("aria-expanded", "false");
          document.body.style.overflow = "";
        });
      });
    }

    const onScroll = () => {
      if (nav) nav.classList.toggle("scrolled", window.scrollY > 30);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ─── 滚动进度 ─── */
  function initScrollProgress() {
    const bar = $("#scrollProgress");
    if (!bar) return;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? (window.scrollY / max) * 100 : 0;
      bar.style.width = progress + "%";
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }

  /* ─── 滚动出现动画 ─── */
  function initReveal() {
    const items = $$(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("visible"));
      return;
    }

    const groups = new Map();
    items.forEach((el) => {
      const parent = el.parentElement;
      if (!groups.has(parent)) groups.set(parent, 0);
      const index = groups.get(parent);
      el.style.transitionDelay = Math.min(index * 70, 350) + "ms";
      groups.set(parent, index + 1);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ─── 数字递增 ─── */
  function initCounters() {
    const counters = $$("[data-count]");
    if (!counters.length) return;

    const animate = (el) => {
      const target = Number(el.dataset.count || 0);
      const suffix = el.dataset.suffix || "";
      const duration = 1500;
      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    if (!("IntersectionObserver" in window)) {
      counters.forEach((el) => { el.textContent = el.dataset.count + (el.dataset.suffix || ""); });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((el) => observer.observe(el));
  }

  /* ─── 轮播图 ─── */
  function initCarousel() {
    const root = $("#heroCarousel");
    if (!root) return;

    const track = $("#carouselTrack", root);
    const slides = $$(".carousel-slide", root);
    const dotsWrap = $("#carouselDots", root);
    const prev = $("#carouselPrev", root);
    const next = $("#carouselNext", root);
    if (!track || slides.length === 0) return;

    let index = 0;
    let timer = null;

    const dots = slides.map((_, i) => {
      const dot = document.createElement("button");
      dot.className = "carousel-dot" + (i === 0 ? " active" : "");
      dot.type = "button";
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", "第 " + (i + 1) + " 张");
      dot.addEventListener("click", () => go(i, true));
      if (dotsWrap) dotsWrap.appendChild(dot);
      return dot;
    });

    function go(nextIndex, manual) {
      index = (nextIndex + slides.length) % slides.length;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      dots.forEach((dot, i) => dot.classList.toggle("active", i === index));
      if (manual) restart();
    }

    function start() {
      stop();
      timer = window.setInterval(() => go(index + 1), 4800);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    function restart() {
      stop();
      start();
    }

    if (prev) prev.addEventListener("click", () => go(index - 1, true));
    if (next) next.addEventListener("click", () => go(index + 1, true));

    root.addEventListener("mouseenter", stop);
    root.addEventListener("mouseleave", start);

    let touchStartX = null;
    root.addEventListener(
      "touchstart",
      (event) => {
        touchStartX = event.changedTouches[0].clientX;
      },
      { passive: true }
    );
    root.addEventListener(
      "touchend",
      (event) => {
        if (touchStartX === null) return;
        const delta = event.changedTouches[0].clientX - touchStartX;
        if (Math.abs(delta) > 40) {
          go(delta > 0 ? index - 1 : index + 1, true);
        }
        touchStartX = null;
      },
      { passive: true }
    );

    document.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") go(index - 1, true);
      if (event.key === "ArrowRight") go(index + 1, true);
    });

    start();
  }

  /* ─── 卡片 3D 倾斜 ─── */
  function initTilt() {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const cards = $$(".tilt");

    cards.forEach((card) => {
      card.addEventListener("mousemove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        const rotateX = (-y * 6).toFixed(2);
        const rotateY = (x * 8).toFixed(2);
        card.style.transform =
          "perspective(900px) rotateX(" + rotateX + "deg) rotateY(" + rotateY + "deg) translateY(-6px)";
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* ─── 光标光晕 ─── */
  function initCursorGlow() {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const glow = $("#cursorGlow");
    if (!glow) return;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;

    window.addEventListener("mousemove", (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      glow.classList.add("visible");
    });

    window.addEventListener("mouseleave", () => glow.classList.remove("visible"));

    const render = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      glow.style.transform = "translate(" + (currentX - 230) + "px, " + (currentY - 230) + "px)";
      requestAnimationFrame(render);
    };
    requestAnimationFrame(render);
  }

  /* ─── 回到顶部 ─── */
  function initToTop() {
    const button = $("#toTop");
    if (!button) return;

    const update = () => button.classList.toggle("show", window.scrollY > 600);
    update();
    window.addEventListener("scroll", update, { passive: true });
    button.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }
})();