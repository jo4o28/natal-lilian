/* ==================================================================
   CARTÃO DE NATAL — TIA LILIAN
   Luzinhas serenas, intro gentil, abertura 3D e zoom nas fotos
   ================================================================== */

(() => {
  const intro = document.getElementById("gentle-intro");
  const btnSkip = document.getElementById("btn-skip");
  const stage = document.getElementById("card-stage");

  const coverSection = document.getElementById("cover-section");
  const coverCard = document.getElementById("cover-card");
  const insideSection = document.getElementById("inside-section");
  const btnOpen = document.getElementById("btn-open");
  const btnClose = document.getElementById("btn-close");

  const lightCanvas = document.getElementById("light-canvas");
  const btnToggleLights = document.getElementById("btn-toggle-lights");
  const lightsLabel = document.getElementById("lights-label");
  const lightsDot = document.getElementById("lights-dot");

  const lightbox = document.getElementById("photo-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  const zoomPhotos = Array.from(document.querySelectorAll(".js-zoom"));

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --------------------------------------------------------------
     1. INTRO ACOLHEDORA
     -------------------------------------------------------------- */
  let introTimer = null;
  let introDone = false;

  function finishIntro() {
    if (introDone) return;
    introDone = true;
    clearTimeout(introTimer);
    intro.classList.add("is-done");
    btnSkip.style.display = "none";
    setTimeout(() => stage.classList.add("is-revealed"), 180);
  }

  introTimer = setTimeout(finishIntro, prefersReduced ? 900 : 2800);
  btnSkip.addEventListener("click", finishIntro);

  /* --------------------------------------------------------------
     2. ABRIR / FECHAR CARTÃO
     -------------------------------------------------------------- */
  let busy = false;

  function revealItems() {
    const items = insideSection.querySelectorAll(".fade-item");
    items.forEach((el, idx) => {
      el.classList.remove("is-visible");
      setTimeout(() => el.classList.add("is-visible"), 100 + idx * 140);
    });
  }

  btnOpen.addEventListener("click", () => {
    if (busy) return;
    busy = true;
    coverCard.classList.add("is-opening");

    setTimeout(() => {
      coverSection.classList.add("is-hidden");
      insideSection.classList.remove("is-hidden");
      requestAnimationFrame(() => {
        insideSection.classList.add("is-open");
        revealItems();
        window.scrollTo({ top: 0, behavior: "smooth" });
        busy = false;
      });
    }, prefersReduced ? 80 : 620);
  });

  btnClose.addEventListener("click", () => {
    if (busy) return;
    busy = true;
    insideSection.classList.remove("is-open");
    insideSection.querySelectorAll(".fade-item").forEach((el) => el.classList.remove("is-visible"));

    setTimeout(() => {
      insideSection.classList.add("is-hidden");
      coverSection.classList.remove("is-hidden");
      coverCard.classList.add("is-opening");
      window.scrollTo({ top: 0, behavior: "smooth" });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          coverCard.classList.remove("is-opening");
          busy = false;
        });
      });
    }, prefersReduced ? 80 : 320);
  });

  /* --------------------------------------------------------------
     3. LIGHTBOX NAS FOTOS
     -------------------------------------------------------------- */
  zoomPhotos.forEach((fig) => {
    fig.addEventListener("click", () => {
      lightboxImg.src = fig.dataset.src || "";
      lightboxCaption.textContent = fig.dataset.caption || "";
      lightbox.classList.remove("is-hidden");
    });
  });

  function closeLightbox() {
    lightbox.classList.add("is-hidden");
    lightboxImg.src = "";
  }

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.classList.contains("is-hidden")) closeLightbox();
  });

  /* --------------------------------------------------------------
     4. LUZINHAS SUAVES FLUTUANTES
     -------------------------------------------------------------- */
  const ctx = lightCanvas.getContext("2d");
  let lightsOn = !prefersReduced;
  let motes = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    lightCanvas.width = window.innerWidth * dpr;
    lightCanvas.height = window.innerHeight * dpr;
    lightCanvas.style.width = `${window.innerWidth}px`;
    lightCanvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initMotes() {
    resize();
    const count = Math.min(Math.floor(window.innerWidth / 26), 44);
    motes = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 2.4 + 0.8,
      vy: Math.random() * 0.32 + 0.12,
      vx: (Math.random() - 0.5) * 0.22,
      phase: Math.random() * Math.PI * 2,
      alpha: Math.random() * 0.48 + 0.18,
      gold: Math.random() > 0.35
    }));
  }

  function updateLightsUI() {
    lightsLabel.textContent = lightsOn ? "Luzinhas: ON" : "Luzinhas: OFF";
    lightsDot.style.opacity = lightsOn ? "1" : "0.35";
  }

  function tick() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    if (lightsOn) {
      for (const m of motes) {
        m.y -= m.vy;
        m.x += m.vx + Math.sin(m.phase) * 0.14;
        m.phase += 0.015;

        if (m.y < -10) {
          m.y = window.innerHeight + 10;
          m.x = Math.random() * window.innerWidth;
        }
        if (m.x > window.innerWidth + 10) m.x = -10;
        if (m.x < -10) m.x = window.innerWidth + 10;

        const pulse = 0.65 + Math.sin(m.phase * 1.4) * 0.35;
        ctx.save();
        ctx.globalAlpha = m.alpha * pulse;
        ctx.fillStyle = m.gold ? "#f5dfa8" : "#fffaf0";
        ctx.shadowColor = m.gold ? "#e5c379" : "#fff6df";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    requestAnimationFrame(tick);
  }

  btnToggleLights.addEventListener("click", () => {
    lightsOn = !lightsOn;
    updateLightsUI();
  });

  window.addEventListener("resize", resize);
  initMotes();
  updateLightsUI();
  requestAnimationFrame(tick);
})();
