const APP_STORE_URL = ""; // Launch URL: https://apps.apple.com/app/id6777084690

if (APP_STORE_URL) {
  document.querySelectorAll("[data-app-store]").forEach((label) => {
    const link = document.createElement("a");
    link.href = APP_STORE_URL;
    link.className = "store-badge";
    const badge = new Image();
    badge.src = "assets/app-store.svg";
    badge.alt = "Download on the App Store";
    link.append(badge);
    label.replaceWith(link);
  });
}

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- scroll reveals ---------- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- AR stage timeline ----------
     idle -> scan (beam sweeps the print, phone viewfinder on)
          -> ar   (anchor dots light, memory layers unfold in space)
     then hold, soft reset, loop. */
  var stage = document.getElementById("arStage");
  if (stage) {
    if (reduceMotion) {
      stage.classList.add("is-scan", "is-ar");
    } else {
      var PHASES = [
        { cls: [],                   hold: 1500 },
        { cls: ["is-scan"],          hold: 2600 },
        { cls: ["is-scan", "is-ar"], hold: 5600 },
      ];
      var idx = 0;
      function applyPhase() {
        stage.classList.remove("is-scan", "is-ar");
        // force reflow so one-shot animations (beam, scanline) retrigger
        void stage.offsetWidth;
        PHASES[idx].cls.forEach(function (c) { stage.classList.add(c); });
        var hold = PHASES[idx].hold;
        idx = (idx + 1) % PHASES.length;
        setTimeout(applyPhase, hold);
      }
      // start slightly delayed so the hero copy lands first
      setTimeout(applyPhase, 900);
    }
  }

  /* ---------- pointer parallax (desktop, fine pointers only) ---------- */
  var stageInner = document.getElementById("stageInner");
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  if (stage && stageInner && finePointer && !reduceMotion) {
    var raf = null;
    stage.addEventListener("pointermove", function (ev) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        var r = stage.getBoundingClientRect();
        var px = (ev.clientX - r.left) / r.width - 0.5;
        var py = (ev.clientY - r.top) / r.height - 0.5;
        stage.style.setProperty("--px", (px * 12).toFixed(2));
        stage.style.setProperty("--py", (-py * 9).toFixed(2));
        raf = null;
      });
    });
    stage.addEventListener("pointerleave", function () {
      stage.style.setProperty("--px", "0");
      stage.style.setProperty("--py", "0");
    });
  }
})();
