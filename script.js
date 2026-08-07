// Euge Veterinaria: interactions, mobile nav, scroll reveals, sticky nav shadow

document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile menu toggle
  const nav = document.getElementById("nav");
  const hamburger = document.getElementById("hamburger");
  const mobileMenu = document.getElementById("mobileMenu");

  const closeMenu = () => {
    nav.classList.remove("is-open");
    mobileMenu.classList.remove("is-open");
    hamburger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };

  if (hamburger) {
    hamburger.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      mobileMenu.classList.toggle("is-open", isOpen);
      hamburger.setAttribute("aria-expanded", String(isOpen));
      document.body.style.overflow = isOpen ? "hidden" : "";
    });
  }

  mobileMenu?.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));

  // Nav shadow / condensed state on scroll
  const navWrap = document.querySelector(".nav");
  const onScroll = () => {
    if (!navWrap) return;
    if (window.scrollY > 24) {
      navWrap.style.boxShadow = "0 18px 44px -16px rgba(92,107,82,0.45)";
    } else {
      navWrap.style.boxShadow = "";
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  // Scroll-triggered reveal animations
  const revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  initTiltCards();
  initHeroParallax();
});

// Only run pointer-driven 3D on devices that actually have a precise
// pointer + hover (skip touch, skip prefers-reduced-motion).
function canDo3D() {
  return (
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

// ---------------------------------------------------------------------------
// 3D pointer-tilt cards (about portrait, service icons, gallery, testimonials)
// perspective(...) rotateX/rotateY driven by cursor position within the card,
// plus a glare highlight that follows the pointer.
// ---------------------------------------------------------------------------
function initTiltCards() {
  if (!canDo3D()) return;

  document.querySelectorAll("[data-tilt]").forEach((el) => {
    const strength = parseFloat(el.dataset.tilt) || 8;

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * strength;
      const ry = (px - 0.5) * strength;
      el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.025,1.025,1.025)`;
      el.style.setProperty("--mx", `${px * 100}%`);
      el.style.setProperty("--my", `${py * 100}%`);
      el.classList.add("is-tilting");
    };
    const onLeave = () => {
      el.style.transform = "";
      el.classList.remove("is-tilting");
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
  });
}

// ---------------------------------------------------------------------------
// Hero mouse-parallax: layered depth (floaties + pet stage) plus a subtle
// whole-scene 3D tilt on the headline block. Damped with a lerp so motion
// feels weighted instead of snapping straight to the cursor.
// ---------------------------------------------------------------------------
function initHeroParallax() {
  const hero = document.querySelector(".hero");
  const heroContent = document.getElementById("heroContent");
  const dogHead = document.getElementById("dogHead");
  if (!hero || !canDo3D()) return;

  const layers = hero.querySelectorAll("[data-depth]");
  let targetX = 0;
  let targetY = 0;
  let curX = 0;
  let curY = 0;
  let running = false;

  const onMove = (e) => {
    const rect = hero.getBoundingClientRect();
    targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    start();
  };
  const onLeave = () => {
    targetX = 0;
    targetY = 0;
    start();
  };

  hero.addEventListener("pointermove", onMove);
  hero.addEventListener("pointerleave", onLeave);

  function start() {
    if (!running) {
      running = true;
      requestAnimationFrame(tick);
    }
  }

  function tick() {
    curX += (targetX - curX) * 0.07;
    curY += (targetY - curY) * 0.07;

    layers.forEach((el) => {
      const depth = parseFloat(el.dataset.depth) || 0;
      const rotate = el.dataset.rotate ? curX * parseFloat(el.dataset.rotate) : 0;
      const tx = (curX * depth).toFixed(2);
      const ty = (curY * depth * 0.6).toFixed(2);
      el.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${rotate.toFixed(2)}deg)`;
    });

    if (heroContent) {
      heroContent.style.transform = `perspective(1600px) rotateX(${(-curY * 2.4).toFixed(2)}deg) rotateY(${(curX * 2.4).toFixed(2)}deg)`;
    }
    if (dogHead) {
      dogHead.style.transform = `translate(${(curX * 6).toFixed(2)}px, ${(curY * 4).toFixed(2)}px) rotate(${(curX * 3.5).toFixed(2)}deg)`;
      dogHead.style.transformOrigin = "220px 260px";
    }

    if (Math.abs(targetX - curX) > 0.001 || Math.abs(targetY - curY) > 0.001) {
      requestAnimationFrame(tick);
    } else {
      running = false;
    }
  }
}
