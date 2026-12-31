/* CoRisk Project Page Interactive Controls
   - Method figure switcher
   - Co-Evolution 5-scenario showcase switcher
   - Category filter & global playback speed switcher (1.0x / 1.5x / 2.0x)
   - IntersectionObserver viewport autoplay (keeps 20 60fps videos smooth)
   - Fullscreen Lightbox for videos and paper figures
   - One-click BibTeX copy
*/

(() => {
  "use strict";

  const COEV_CASES = [
    {
      id: "557a",
      label: "20-Veh Gridlock",
      src: "static/videos/coevolution/01_coevolution_557a_gridlock.mp4",
      desc: "CoRisk escapes an initially colliding dense queue proposal, reducing peak obstacle risk by 96% while attributing 4.74 m counterfactual yielding to V5.",
      stats: [
        { text: "R_obs: 0.95 -> 0.04 (-96%)", gain: true },
        { text: "Gap: -0.50 -> +2.83 m", gain: true },
        { text: "V5 |ΔS| = 4.74 m", gain: false },
      ],
    },
    {
      id: "b35e",
      label: "Parked-Car Alley",
      src: "static/videos/coevolution/02_coevolution_b35e_alley.mp4",
      desc: "Simultaneous obstacle and drivable-area risk rescue in a tight urban alley lined with parked cars, turning a -1.50 m overlap into +1.36 m clearance.",
      stats: [
        { text: "R_obs: 1.11 -> 0.29 (-74%)", gain: true },
        { text: "R_map: 0.95 -> 0.03 (-97%)", gain: true },
        { text: "Gap: -1.50 -> +1.36 m", gain: true },
      ],
    },
    {
      id: "b624",
      label: "Left-Turn Yield",
      src: "static/videos/coevolution/03_coevolution_b624_left_turn.mp4",
      desc: "Coupled curve refinement widens clearance around an interacting vehicle with full attribution (α = 1.00) and 1.89 m/s² counterfactual braking.",
      stats: [
        { text: "R_obs: 0.56 -> 0.18 (-68%)", gain: true },
        { text: "Gap: +1.72 -> +2.60 m", gain: true },
        { text: "V0 α = 1.00, |ΔS| = 2.14 m", gain: false },
      ],
    },
    {
      id: "17a0",
      label: "Curved Right Turn",
      src: "static/videos/coevolution/04_coevolution_17a0_right_turn.mp4",
      desc: "Smooth two-layer refinement aligns ego's right-turn trajectory along the low-energy corridor while tracking nearby intersection vehicles.",
      stats: [
        { text: "R_obs: 0.76 -> 0.26 (-67%)", gain: true },
        { text: "Gap: +1.01 -> +1.94 m", gain: true },
        { text: "Δτ = 3.5 m", gain: false },
      ],
    },
    {
      id: "99a9",
      label: "Cross-Intersection",
      src: "static/videos/coevolution/05_coevolution_99a9_intersection.mp4",
      desc: "Bilevel risk push pulls the branch back from an aggressive cross-intersection conflict while attributing 2.13 m/s² counterfactual deceleration to V2.",
      stats: [
        { text: "R_obs: -46%", gain: true },
        { text: "Δτ = 6.8 m", gain: false },
        { text: "V2 α = 0.81, |ΔS| = 1.97 m", gain: false },
      ],
    },
  ];

  const H2H_CASES = [
    {
      id: "01_right_turn",
      tab: "90° Right Turn",
      title: "90° Right Turn",
      src: "static/videos/comparison/01_right_turn.mp4?v=ego60",
      poster: "static/posters/comparison/01_right_turn.jpg?v=ego60",
      desc: "On a tight 90° right turn (3.8 m/s), DTPP and READ collide with the turning vehicle and ST-RiskMap exits the road (DAC = 0), while CoRisk pulls its initial branch back by 14.6 m into a clean +1.75 m clearance corridor.",
      methods: [
        { name: "DTPP", pdm: "0.00", detail: "Collision @ 2.1 s", cls: "is-fail" },
        { name: "ST-RiskMap", pdm: "0.00", detail: "Collision @ 2.0 s, off-road (DAC = 0)", cls: "is-fail" },
        { name: "READ / DRiF", pdm: "0.00", detail: "Collision @ 2.4 s", cls: "is-fail" },
        { name: "CoRisk (Ours)", pdm: "1.00", detail: "Safe gap +1.75 m · R: 0.94 → 0.22", cls: "is-safe", ours: true },
      ],
    },
    {
      id: "02_highspeed_oncoming",
      tab: "High-Speed Oncoming",
      title: "High-Speed Oncoming",
      src: "static/videos/comparison/02_highspeed_oncoming.mp4?v=ego60",
      poster: "static/posters/comparison/02_highspeed_oncoming.jpg?v=ego60",
      desc: "At 10.2 m/s against an encroaching vehicle, all three baselines mispredict its motion by 2.0–3.0 m and collide at 1.7–2.0 s, whereas CoRisk refines its trunk away from peak risk (0.99 → 0.21) to pass cleanly.",
      methods: [
        { name: "DTPP", pdm: "0.00", detail: "Collision @ 1.7 s (pred err 2.28 m)", cls: "is-fail" },
        { name: "ST-RiskMap", pdm: "0.00", detail: "Collision @ 2.0 s (CV err 3.01 m)", cls: "is-fail" },
        { name: "READ / DRiF", pdm: "0.00", detail: "Collision @ 2.0 s (prior drift 1.96 m)", cls: "is-fail" },
        { name: "CoRisk (Ours)", pdm: "0.90", detail: "Safe gap +0.53 m · R: 0.99 → 0.21", cls: "is-safe", ours: true },
      ],
    },
    {
      id: "03_dense_queue",
      tab: "Dense Queue Braking",
      title: "Dense Queue Braking",
      src: "static/videos/comparison/03_dense_queue.mp4?v=ego60",
      poster: "static/posters/comparison/03_dense_queue.jpg?v=ego60",
      desc: "Inside a congested 71-agent queue (3.6 m/s), DTPP, ST-RiskMap, and READ rear-end the braking lead car at 1.5–2.1 s; CoRisk's neural risk push drops hazard by 97% (1.00 → 0.03) and maintains +0.76 m safe clearance.",
      methods: [
        { name: "DTPP", pdm: "0.00", detail: "Collision @ 2.0 s", cls: "is-fail" },
        { name: "ST-RiskMap", pdm: "0.00", detail: "Collision @ 1.5 s", cls: "is-fail" },
        { name: "READ / DRiF", pdm: "0.00", detail: "Collision @ 2.1 s", cls: "is-fail" },
        { name: "CoRisk (Ours)", pdm: "1.00", detail: "Safe gap +0.76 m · R: 1.00 → 0.03", cls: "is-safe", ours: true },
      ],
    },
    {
      id: "04_arterial_closing",
      tab: "Arterial Closing",
      title: "Arterial Closing Conflict",
      src: "static/videos/comparison/04_arterial_closing.mp4?v=ego60",
      poster: "static/posters/comparison/04_arterial_closing.jpg?v=ego60",
      desc: "Approaching a stopped arterial vehicle at 5.8 m/s, all three baselines forecast forward motion and rear-end the exact same vehicle at 2.4–3.7 s; CoRisk pulls its initial proposal back by 12.9 m (R: 1.00 → 0.05).",
      methods: [
        { name: "DTPP", pdm: "0.00", detail: "Collision @ 3.7 s", cls: "is-fail" },
        { name: "ST-RiskMap", pdm: "0.00", detail: "Collision @ 2.4 s", cls: "is-fail" },
        { name: "READ / DRiF", pdm: "0.00", detail: "Collision @ 2.8 s", cls: "is-fail" },
        { name: "CoRisk (Ours)", pdm: "0.86", detail: "Safe gap +0.78 m · R: 1.00 → 0.05", cls: "is-safe", ours: true },
      ],
    },
    {
      id: "05_urban_left_turn",
      tab: "Sweeping Left Turn",
      title: "Sweeping Urban Left Turn",
      src: "static/videos/comparison/05_urban_left_turn.mp4?v=ego60",
      poster: "static/posters/comparison/05_urban_left_turn.jpg?v=ego60",
      desc: "In a 54-agent sweeping left-turn junction (5.6 m/s), DTPP and READ collide with the inner-turn car at 1.0–1.1 s and ST-RiskMap slams an uncomfortable stop (comfort = 0); CoRisk curves cleanly around the risk island for PDM = 1.00.",
      methods: [
        { name: "DTPP", pdm: "0.00", detail: "Collision @ 1.0 s", cls: "is-fail" },
        { name: "ST-RiskMap", pdm: "0.75", detail: "Hard brake (comfort = 0), EP = 0.70", cls: "is-warn" },
        { name: "READ / DRiF", pdm: "0.00", detail: "Collision @ 1.1 s", cls: "is-fail" },
        { name: "CoRisk (Ours)", pdm: "1.00", detail: "Perfect 8/8 subscores · R: 1.00 → 0.02", cls: "is-safe", ours: true },
      ],
    },
    {
      id: "06_highspeed_weave",
      tab: "High-Speed Weave",
      title: "High-Speed Pack Weave",
      src: "static/videos/comparison/06_highspeed_weave.mp4?v=ego60",
      poster: "static/posters/comparison/06_highspeed_weave.jpg?v=ego60",
      desc: "At 9.2 m/s along a parked-car arterial with 31 agents, DTPP and READ collide at 3.5 s and 2.3 s while ST-RiskMap stalls with low progress (EP = 0.43, comfort = 0); CoRisk maintains smooth 9.2 m/s lane stability.",
      methods: [
        { name: "DTPP", pdm: "0.00", detail: "Collision @ 3.5 s", cls: "is-fail" },
        { name: "ST-RiskMap", pdm: "0.65", detail: "Hard brake (comfort = 0), EP = 0.43", cls: "is-warn" },
        { name: "READ / DRiF", pdm: "0.00", detail: "Collision @ 2.3 s", cls: "is-fail" },
        { name: "CoRisk (Ours)", pdm: "0.96", detail: "Safe gap +0.48 m · R: 0.99 → 0.43", cls: "is-safe", ours: true },
      ],
    },
  ];

  let currentPlaybackRate = 1.0;
  let globalPaused = false;

  // ---------- 1. Method Diagram Switcher ----------
  const methodTabs = document.querySelectorAll("[data-method-tab]");
  const methodImg = document.getElementById("method-fig-img");
  const methodCap = document.getElementById("method-fig-cap");
  const METHOD_FIGS = {
    stack: {
      src: "static/images/fig2_concept_stack.png?v=20261231",
      alt: "CoRisk three-layer conceptual stack and closed-loop operator flow",
      cap: "<strong>Figure 2. Three-Layer Co-Evolution Architecture.</strong> (a) Over the same road geometry, the counterfactual world predicts ego-conditioned traffic evolution (<span class=\"math-bf\">S</span><sub>evolved</sub>), the unified neural risk field maps evolved traffic and HD lanes to survival energy <span class=\"math\">E</span>(<span class=\"math\">&tau;</span>) and analytical push &minus;&nabla;<sub><span class=\"math\">&tau;</span></sub><span class=\"math\">E</span>, and the kinematic IC-Tree branches on predicted reactions. (b) Two FP32 bilevel refinement loops couple prediction, risk evaluation, and control updates before direct selection via <span class=\"math\">P</span><sub>surv</sub>(<span class=\"math\">&tau;</span><sup>(2)</sup>).",
    },
    circuit: {
      src: "static/images/fig2_architecture.png?v=20261231",
      alt: "CoRisk detailed neural architecture and micro-circuits",
      cap: "<strong>Figure 2 (Detailed View). Neural Architecture &amp; Micro-Circuits.</strong> End-to-end 6-layer Pre-LN causal scene encoder feeding the 8&times;4 shared-trunk IC-Tree, Soft-OR proximity-gated counterfactual cross-attention (i), unified pairwise obstacle &amp; four-corner map risk fields, and FP32 bilevel CoEvoCell updates (ii).",
    },
  };

  methodTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.methodTab;
      const item = METHOD_FIGS[key];
      if (!item || !methodImg || !methodCap) return;
      methodTabs.forEach((b) => b.classList.toggle("active", b === btn));
      methodImg.src = item.src;
      methodImg.alt = item.alt;
      methodCap.innerHTML = item.cap;
    });
  });

  // ---------- 2. Co-Evolution 5-Scenario Showcase ----------
  const coevTabsWrap = document.getElementById("coev-tabs");
  const coevVideo = document.getElementById("coev-video");
  const coevDesc = document.getElementById("coev-desc");
  const coevStats = document.getElementById("coev-stats");

  function selectCoevCase(idx) {
    const c = COEV_CASES[idx];
    if (!c || !coevVideo) return;
    document.querySelectorAll("#coev-tabs .tab-btn").forEach((b, i) => {
      b.classList.toggle("active", i === idx);
    });
    if (coevVideo.getAttribute("src") !== c.src) {
      coevVideo.setAttribute("src", c.src);
      coevVideo.load();
    }
    coevVideo.playbackRate = currentPlaybackRate;
    if (!globalPaused) {
      coevVideo.play().catch(() => {});
    }
    if (coevDesc) {
      coevDesc.innerHTML = `<strong>${c.label}.</strong> ${c.desc}`;
    }
    if (coevStats) {
      coevStats.innerHTML = c.stats
        .map((s) => `<span class="${s.gain ? "coev-metric-gain" : ""}">${s.text}</span>`)
        .join("");
    }
  }

  if (coevTabsWrap) {
    coevTabsWrap.innerHTML = COEV_CASES.map(
      (c, i) => `<button type="button" class="tab-btn${i === 0 ? " active" : ""}" data-coev-idx="${i}">${c.label}</button>`
    ).join("");
    coevTabsWrap.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => selectCoevCase(Number(btn.dataset.coevIdx)));
    });
    selectCoevCase(0);
  }

  // ---------- 2b. 6-Scenario 4-Way Head-to-Head Comparison Switcher ----------
  const h2hBtnsWrap = document.getElementById("h2h-buttons");
  const h2hVideo = document.getElementById("h2h-video");
  const h2hDesc = document.getElementById("h2h-desc");
  const h2hLedger = document.getElementById("h2h-ledger");
  const h2hExpand = document.getElementById("h2h-expand");
  const h2hTogglePlay = document.getElementById("h2h-toggle-play");
  const h2hSpeedBtns = document.querySelectorAll("[data-h2h-speed]");
  let activeH2HIdx = 0;
  let h2hRate = 1.0;
  let h2hPaused = false;

  function selectH2HCase(idx) {
    const c = H2H_CASES[idx];
    if (!c || !h2hVideo) return;
    activeH2HIdx = idx;
    document.querySelectorAll("#h2h-buttons .h2h-btn").forEach((b, i) => {
      const isAct = i === idx;
      b.classList.toggle("active", isAct);
      b.setAttribute("aria-selected", isAct ? "true" : "false");
    });
    h2hVideo.setAttribute("poster", c.poster);
    if (h2hVideo.getAttribute("src") !== c.src) {
      h2hVideo.setAttribute("src", c.src);
      h2hVideo.load();
    }
    h2hVideo.playbackRate = h2hRate;
    if (!globalPaused && !h2hPaused) {
      h2hVideo.play().catch(() => {});
    }
    if (h2hDesc) {
      h2hDesc.innerHTML = `<strong>${c.title}.</strong> ${c.desc}`;
    }
    if (h2hLedger) {
      h2hLedger.innerHTML = c.methods
        .map(
          (m) => `
            <div class="h2h-ledger-col">
              <dt class="h2h-ledger-name${m.ours ? " is-ours" : ""}">${m.name}</dt>
              <dd class="h2h-ledger-score ${m.cls}">PDM ${m.pdm}</dd>
              <span class="h2h-ledger-detail">${m.detail}</span>
            </div>`
        )
        .join("");
    }
  }

  if (h2hBtnsWrap) {
    h2hBtnsWrap.innerHTML = H2H_CASES.map(
      (c, i) =>
        `<button type="button" class="h2h-btn${i === 0 ? " active" : ""}" role="tab" aria-selected="${i === 0 ? "true" : "false"}" data-h2h-idx="${i}">${c.tab}</button>`
    ).join("");
    h2hBtnsWrap.querySelectorAll(".h2h-btn").forEach((btn) => {
      btn.addEventListener("click", () => selectH2HCase(Number(btn.dataset.h2hIdx)));
    });
    selectH2HCase(0);
  }

  h2hSpeedBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      h2hRate = Number(btn.dataset.h2hSpeed);
      h2hSpeedBtns.forEach((b) => b.classList.toggle("active", b === btn));
      if (h2hVideo) h2hVideo.playbackRate = h2hRate;
    });
  });

  if (h2hTogglePlay && h2hVideo) {
    h2hTogglePlay.addEventListener("click", () => {
      h2hPaused = !h2hPaused;
      h2hTogglePlay.textContent = h2hPaused ? "Play" : "Pause";
      h2hTogglePlay.classList.toggle("active", h2hPaused);
      if (h2hPaused) {
        h2hVideo.pause();
      } else {
        h2hVideo.playbackRate = h2hRate;
        h2hVideo.play().catch(() => {});
      }
    });
  }

  function openActiveH2HLightbox() {
    const c = H2H_CASES[activeH2HIdx];
    if (c) {
      openLightbox({
        type: "video",
        src: c.src,
        title: `4-Way 60 fps Comparison — ${c.title}`,
        caption: c.desc,
      });
    }
  }

  if (h2hExpand) {
    h2hExpand.addEventListener("click", (e) => {
      e.stopPropagation();
      openActiveH2HLightbox();
    });
  }
  if (h2hVideo) {
    h2hVideo.addEventListener("click", openActiveH2HLightbox);
  }

  // ---------- 3. Gallery Category Filter ----------
  const catButtons = document.querySelectorAll("[data-cat-filter]");
  const catBlocks = document.querySelectorAll(".category-block");

  catButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.catFilter;
      catButtons.forEach((b) => b.classList.toggle("active", b === btn));
      catBlocks.forEach((blk) => {
        const match = target === "all" || blk.dataset.category === target;
        blk.classList.toggle("is-hidden", !match);
        blk.querySelectorAll("video").forEach((v) => {
          if (!match) {
            v.pause();
          } else if (!globalPaused) {
            v.playbackRate = currentPlaybackRate;
            v.play().catch(() => {});
          }
        });
      });
    });
  });

  // ---------- 4. Global Playback Speed & Play/Pause ----------
  const speedButtons = document.querySelectorAll("[data-speed]");
  const toggleAllBtn = document.getElementById("toggle-play-all");

  function applySpeed(rate) {
    currentPlaybackRate = rate;
    speedButtons.forEach((b) => b.classList.toggle("active", Number(b.dataset.speed) === rate));
    document.querySelectorAll("video").forEach((v) => {
      v.playbackRate = rate;
    });
  }

  speedButtons.forEach((btn) => {
    btn.addEventListener("click", () => applySpeed(Number(btn.dataset.speed)));
  });

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener("click", () => {
      globalPaused = !globalPaused;
      toggleAllBtn.textContent = globalPaused ? "Play All" : "Pause All";
      toggleAllBtn.classList.toggle("active", globalPaused);
      document.querySelectorAll("video").forEach((v) => {
        if (globalPaused) {
          v.pause();
        } else if (!v.closest(".is-hidden")) {
          v.playbackRate = currentPlaybackRate;
          v.play().catch(() => {});
        }
      });
    });
  }

  // ---------- 5. Viewport-Aware Autoplay ----------
  const observedVideos = document.querySelectorAll(".gallery-video, #coev-video, #h2h-video");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const v = entry.target;
          const localPaused = (v === h2hVideo) && h2hPaused;
          if (entry.isIntersecting && !globalPaused && !localPaused && !v.closest(".is-hidden")) {
            v.playbackRate = (v === h2hVideo) ? h2hRate : currentPlaybackRate;
            v.play().catch(() => {});
          } else {
            v.pause();
          }
        });
      },
      { rootMargin: "120px 0px", threshold: 0.1 }
    );
    observedVideos.forEach((v) => {
      v.playbackRate = (v === h2hVideo) ? h2hRate : currentPlaybackRate;
      io.observe(v);
    });
  }

  // ---------- 6. Fullscreen Lightbox ----------
  const lightbox = document.getElementById("lightbox");
  const lbTitle = document.getElementById("lightbox-title");
  const lbMedia = document.getElementById("lightbox-media");
  const lbCaption = document.getElementById("lightbox-caption");
  const lbClose = document.getElementById("lightbox-close");

  function openLightbox({ type, src, title, caption }) {
    if (!lightbox || !lbMedia) return;
    lbTitle.textContent = title || "";
    lbCaption.textContent = caption || "";
    if (type === "video") {
      lbMedia.innerHTML = `<video src="${src}" autoplay controls loop muted playsinline></video>`;
      const v = lbMedia.querySelector("video");
      if (v) {
        v.playbackRate = currentPlaybackRate;
        v.play().catch(() => {});
      }
    } else {
      lbMedia.innerHTML = `<img src="${src}" alt="${title || ""}">`;
    }
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    if (lbMedia) lbMedia.innerHTML = "";
    document.body.style.overflow = "";
  }

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  document.querySelectorAll(".video-item").forEach((item) => {
    const v = item.querySelector("video");
    const title = item.querySelector(".video-title")?.textContent?.trim() || "";
    const loc = item.querySelector(".video-loc")?.textContent?.trim() || "";
    const cap = item.querySelector(".video-cap")?.textContent?.trim() || "";
    const src = v?.querySelector("source")?.getAttribute("src") || v?.getAttribute("src") || "";
    const fullTitle = loc ? `${title} (${loc})` : title;
    const trigger = () => {
      if (src) openLightbox({ type: "video", src, title: fullTitle, caption: cap });
    };
    item.querySelector(".video-stage")?.addEventListener("click", trigger);
    item.querySelector(".video-expand-btn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      trigger();
    });
  });

  document.querySelectorAll("[data-zoom-img]").forEach((img) => {
    img.addEventListener("click", () => {
      openLightbox({
        type: "image",
        src: img.getAttribute("src"),
        title: img.dataset.zoomTitle || img.getAttribute("alt") || "Figure",
        caption: img.dataset.zoomCap || "",
      });
    });
  });

  // ---------- 7. Copy BibTeX ----------
  const copyBtn = document.getElementById("copy-bibtex");
  const bibCode = document.getElementById("bibtex-code");
  if (copyBtn && bibCode) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(bibCode.textContent.trim());
        copyBtn.textContent = "Copied";
        setTimeout(() => { copyBtn.textContent = "Copy"; }, 1800);
      } catch {
        copyBtn.textContent = "Select to Copy";
      }
    });
  }
})();
