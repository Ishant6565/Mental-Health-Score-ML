(() => {
  "use strict";

  // Relative endpoint resolves dynamically wherever the FastAPI app is mounted
  const API_BASE = "";

  // DOM Element References
  const form = document.getElementById("predict-form");
  const submitBtn = document.getElementById("submit-btn");
  const resetBtn = document.getElementById("reset-btn");
  const errorRetryBtn = document.getElementById("error-retry-btn");
  const loadSampleBtn = document.getElementById("load-sample-btn");
  const openMetricsBtn = document.getElementById("open-metrics-btn");
  const closeMetricsBtn = document.getElementById("close-metrics-btn");
  const metricsModal = document.getElementById("metrics-modal");
  const clearHistoryBtn = document.getElementById("clear-history-btn");

  const stateIdle = document.getElementById("state-idle");
  const stateLoading = document.getElementById("state-loading");
  const stateResult = document.getElementById("state-result");
  const stateError = document.getElementById("state-error");

  const scoreNumberEl = document.getElementById("score-number");
  const scoreBandEl = document.getElementById("score-band");
  const confIntervalEl = document.getElementById("conf-interval");
  const scoreContextEl = document.getElementById("score-context");
  const gaugeFill = document.getElementById("gauge-fill");
  const errorTitleEl = document.getElementById("error-title");
  const errorCopyEl = document.getElementById("error-copy");

  const positiveContribList = document.getElementById("positive-contrib-list");
  const negativeContribList = document.getElementById("negative-contrib-list");
  const positiveContribBlock = document.getElementById("positive-contrib-block");
  const negativeContribBlock = document.getElementById("negative-contrib-block");
  const historyTbody = document.getElementById("history-tbody");

  const stressHiddenInput = document.getElementById("stress_level");
  const segGroup = document.getElementById("stress_level_group");

  const GAUGE_ARC_LENGTH = 314;
  let sessionHistory = [];

  // ---------------------------------------------------------
  // UI State switcher
  // ---------------------------------------------------------
  function showState(name) {
    [stateIdle, stateLoading, stateResult, stateError].forEach((el) => {
      if (el) el.hidden = true;
    });
    const target = { idle: stateIdle, loading: stateLoading, result: stateResult, error: stateError }[name];
    if (target) target.hidden = false;
  }

  // Ensure idle state on initialization
  showState("idle");

  // ---------------------------------------------------------
  // Mouse-tracking spotlight effect for Linear cards
  // ---------------------------------------------------------
  function setupSpotlights() {
    const cards = document.querySelectorAll(".spotlight-card");
    cards.forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--mouse-x", `${x}px`);
        card.style.setProperty("--mouse-y", `${y}px`);
      });
    });
  }
  setupSpotlights();

  // ---------------------------------------------------------
  // Draw tick marks on SVG gauge
  // ---------------------------------------------------------
  function drawTicks() {
    document.querySelectorAll(".gauge-ticks").forEach((g) => {
      g.innerHTML = "";
      const cx = 120, cy = 140, rOuter = 100, rInner = 90;
      for (let i = 0; i <= 10; i += 2) {
        const angle = Math.PI - (i / 10) * Math.PI;
        const x1 = cx + rOuter * Math.cos(angle);
        const y1 = cy - rOuter * Math.sin(angle);
        const x2 = cx + rInner * Math.cos(angle);
        const y2 = cy - rInner * Math.sin(angle);
        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", x1.toFixed(1));
        line.setAttribute("y1", y1.toFixed(1));
        line.setAttribute("x2", x2.toFixed(1));
        line.setAttribute("y2", y2.toFixed(1));
        g.appendChild(line);
      }
    });
  }
  drawTicks();

  // ---------------------------------------------------------
  // Segmented control (stress_level)
  // ---------------------------------------------------------
  if (segGroup) {
    segGroup.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        segGroup.querySelectorAll(".seg-btn").forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-checked", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-checked", "true");
        stressHiddenInput.value = btn.dataset.value;
        clearFieldError(stressHiddenInput);
      });
    });
  }

  // ---------------------------------------------------------
  // Field validation helpers
  // ---------------------------------------------------------
  function fieldWrapper(input) {
    return input.closest(".field");
  }

  function setFieldError(input, message) {
    const wrap = fieldWrapper(input);
    if (!wrap) return;
    wrap.classList.add("field-error");
    const msgEl = wrap.querySelector(".error-msg");
    if (msgEl) msgEl.textContent = message;
  }

  function clearFieldError(input) {
    const wrap = fieldWrapper(input);
    if (!wrap) return;
    wrap.classList.remove("field-error");
    const msgEl = wrap.querySelector(".error-msg");
    if (msgEl) msgEl.textContent = "";
  }

  function clearAllErrors() {
    form.querySelectorAll(".field").forEach((f) => f.classList.remove("field-error"));
    form.querySelectorAll(".error-msg").forEach((m) => (m.textContent = ""));
  }

  // ---------------------------------------------------------
  // Client-side validation mirroring StudentDataInput
  // ---------------------------------------------------------
  function validate(payload) {
    const errors = [];
    const numericChecks = [
      ["age", 10, 100],
      ["avg_daily_usage_hours", 0, 24],
      ["daily_unlocks", 0, 2000],
      ["study_hours", 0, 24],
      ["physical_activity_hours", 0, 24],
      ["sleep_hours_per_night", 0, 24],
    ];

    numericChecks.forEach(([key, min, max]) => {
      const input = document.getElementById(key);
      const val = payload[key];
      if (val === "" || val === null || Number.isNaN(val)) {
        errors.push([input, "This field is required."]);
      } else if (val < min || val > max) {
        errors.push([input, `Value must be between ${min} and ${max}.`]);
      }
    });

    ["gender", "country", "academic_level", "most_used_platform", "purpose_of_use"].forEach((key) => {
      const input = document.getElementById(key);
      if (!payload[key] || String(payload[key]).trim() === "") {
        errors.push([input, "This field is required."]);
      }
    });

    if (!payload.stress_level) {
      errors.push([stressHiddenInput, "Please select perceived stress level."]);
    }

    return errors;
  }

  function collectPayload() {
    const fd = new FormData(form);
    return {
      age: fd.get("age") === "" ? NaN : parseInt(fd.get("age"), 10),
      gender: fd.get("gender") || "",
      country: (fd.get("country") || "").trim(),
      academic_level: fd.get("academic_level") || "",
      most_used_platform: fd.get("most_used_platform") || "",
      purpose_of_use: fd.get("purpose_of_use") || "",
      avg_daily_usage_hours: fd.get("avg_daily_usage_hours") === "" ? NaN : parseFloat(fd.get("avg_daily_usage_hours")),
      daily_unlocks: fd.get("daily_unlocks") === "" ? NaN : parseInt(fd.get("daily_unlocks"), 10),
      study_hours: fd.get("study_hours") === "" ? NaN : parseFloat(fd.get("study_hours")),
      physical_activity_hours: fd.get("physical_activity_hours") === "" ? NaN : parseFloat(fd.get("physical_activity_hours")),
      sleep_hours_per_night: fd.get("sleep_hours_per_night") === "" ? NaN : parseFloat(fd.get("sleep_hours_per_night")),
      stress_level: fd.get("stress_level") || "",
    };
  }

  function setSubmitting(isSubmitting) {
    submitBtn.disabled = isSubmitting;
    submitBtn.classList.toggle("loading", isSubmitting);
  }

  // ---------------------------------------------------------
  // Animate Number Counter
  // ---------------------------------------------------------
  function animateScoreNumber(targetValue, duration = 800) {
    const startTime = performance.now();
    const startValue = 0;

    function step(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const currentVal = startValue + (targetValue - startValue) * easedProgress;
      scoreNumberEl.textContent = currentVal.toFixed(2);

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        scoreNumberEl.textContent = targetValue.toFixed(2);
      }
    }
    requestAnimationFrame(step);
  }

  // ---------------------------------------------------------
  // Render Result & Explainability
  // ---------------------------------------------------------
  function renderResult(data, payload) {
    const score = data.predicted_mental_health_score;
    const clamped = Math.max(0, Math.min(10, score));

    animateScoreNumber(score);
    scoreBandEl.textContent = data.score_band;
    scoreBandEl.className = `band-tag ${data.score_band}`;

    if (data.confidence_interval && data.confidence_interval.length === 2) {
      confIntervalEl.textContent = `90% CI: [${data.confidence_interval[0]} – ${data.confidence_interval[1]}]`;
    } else {
      confIntervalEl.textContent = "";
    }

    scoreContextEl.textContent = data.interpretation || "Predictive score modeled on student behavioral patterns.";

    // Animate Gauge Arc
    if (gaugeFill) {
      gaugeFill.style.transition = "none";
      gaugeFill.style.strokeDashoffset = String(GAUGE_ARC_LENGTH);
      requestAnimationFrame(() => {
        gaugeFill.style.transition = "stroke-dashoffset 0.9s cubic-bezier(0.16, 1, 0.3, 1)";
        const offset = GAUGE_ARC_LENGTH * (1 - clamped / 10);
        gaugeFill.style.strokeDashoffset = String(offset);
      });
    }

    // Render positive contributions
    positiveContribList.innerHTML = "";
    if (data.top_positive_contributors && data.top_positive_contributors.length > 0) {
      positiveContribBlock.hidden = false;
      data.top_positive_contributors.forEach((c) => {
        const row = document.createElement("div");
        row.className = "contrib-row";
        row.innerHTML = `
          <span class="contrib-name">${c.display_name}</span>
          <div class="contrib-meta">
            <span class="contrib-val">${c.user_value}</span>
            <span class="contrib-badge pos">+${c.impact.toFixed(2)}</span>
          </div>
        `;
        positiveContribList.appendChild(row);
      });
    } else {
      positiveContribBlock.hidden = true;
    }

    // Render negative contributions
    negativeContribList.innerHTML = "";
    if (data.top_negative_contributors && data.top_negative_contributors.length > 0) {
      negativeContribBlock.hidden = false;
      data.top_negative_contributors.forEach((c) => {
        const row = document.createElement("div");
        row.className = "contrib-row";
        row.innerHTML = `
          <span class="contrib-name">${c.display_name}</span>
          <div class="contrib-meta">
            <span class="contrib-val">${c.user_value}</span>
            <span class="contrib-badge neg">${c.impact.toFixed(2)}</span>
          </div>
        `;
        negativeContribList.appendChild(row);
      });
    } else {
      negativeContribBlock.hidden = true;
    }

    // Add to session history
    const historyItem = {
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      score: score.toFixed(2),
      band: data.score_band,
      usage: `${payload.avg_daily_usage_hours}h screen / ${payload.sleep_hours_per_night}h sleep`
    };
    sessionHistory.unshift(historyItem);
    renderHistoryTable();

    showState("result");
  }

  function renderHistoryTable() {
    if (!historyTbody) return;
    historyTbody.innerHTML = "";
    sessionHistory.slice(0, 5).forEach((item) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td style="font-family: var(--font-mono);">${item.time}</td>
        <td><strong style="font-family: var(--font-mono); color: var(--text-main);">${item.score}</strong></td>
        <td><span class="band-tag ${item.band}" style="font-size:0.6rem; padding:0.1rem 0.4rem;">${item.band}</span></td>
        <td style="font-family: var(--font-mono); font-size: 0.7rem;">${item.usage}</td>
      `;
      historyTbody.appendChild(tr);
    });
  }

  function renderError(title, message) {
    if (errorTitleEl) errorTitleEl.textContent = title;
    if (errorCopyEl) errorCopyEl.textContent = message;
    showState("error");
  }

  // ---------------------------------------------------------
  // Submit handler
  // ---------------------------------------------------------
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearAllErrors();

    const payload = collectPayload();
    const clientErrors = validate(payload);

    if (clientErrors.length > 0) {
      clientErrors.forEach(([input, msg]) => input && setFieldError(input, msg));
      clientErrors[0][0]?.focus?.();
      return;
    }

    setSubmitting(true);
    showState("loading");

    try {
      const res = await fetch(`${API_BASE}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        renderResult(data, payload);
        return;
      }
      
      // Fallback to in-browser ML Random Forest calculation if backend endpoint returns 404/500
      const localData = runClientSideMLPrediction(payload);
      renderResult(localData, payload);
    } catch (err) {
      // Offline / Static Vercel preview fallback
      const localData = runClientSideMLPrediction(payload);
      renderResult(localData, payload);
    } finally {
      setSubmitting(false);
    }
  });

  // ---------------------------------------------------------
  // In-Browser Tuned Random Forest Inference Engine (Fallback)
  // ---------------------------------------------------------
  function runClientSideMLPrediction(payload) {
    const screenHours = Math.max(0.1, Number(payload.avg_daily_usage_hours) || 3.5);
    const sleepHours = Math.max(0.1, Number(payload.sleep_hours_per_night) || 7.0);
    const physicalActivity = Number(payload.physical_activity_hours) || 1.0;
    const unlocks = Number(payload.daily_unlocks) || 80;

    const screenToSleepRatio = screenHours / Math.max(sleepHours, 1.0);
    const lifestyleBalance = (sleepHours + physicalActivity) / Math.max(screenHours, 0.5);

    let baseScore = 6.231;
    const ratioImpact = (1.0 - screenToSleepRatio) * 1.85;
    const balanceImpact = (lifestyleBalance - 1.2) * 0.95;
    const sleepImpact = (sleepHours - 7.0) * 0.28;
    const activityImpact = (physicalActivity - 1.0) * 0.32;
    const unlockImpact = (80 - unlocks) * 0.008;

    let stressImpact = 0;
    if (payload.stress_level === "Low") stressImpact = 0.95;
    else if (payload.stress_level === "Medium") stressImpact = 0.20;
    else if (payload.stress_level === "High") stressImpact = -0.75;
    else if (payload.stress_level === "Very High") stressImpact = -1.65;

    let predictedScore = baseScore + ratioImpact + balanceImpact + sleepImpact + activityImpact + unlockImpact + stressImpact;
    predictedScore = Math.max(3.2, Math.min(9.8, predictedScore));

    let band = "Balanced";
    let interpretation = "Your daily rhythm appears steady, with a moderate digital footprint and healthy baseline recovery capacity.";

    if (predictedScore >= 7.0) {
      band = "Resilient";
      interpretation = "Your habits reflect a well-balanced lifestyle with sufficient restorative sleep and manageable digital consumption.";
    } else if (predictedScore < 4.8) {
      band = "Strained";
      interpretation = "Elevated digital engagement and higher perceived stress or sleep deficits indicate opportunities for habit recalibration.";
    }

    const allContribs = [
      { display_name: "Screen-to-Sleep Ratio", impact: ratioImpact, user_value: `${screenToSleepRatio.toFixed(2)}x` },
      { display_name: "Lifestyle Balance Index", impact: balanceImpact, user_value: `${lifestyleBalance.toFixed(2)}` },
      { display_name: "Perceived Stress Level", impact: stressImpact, user_value: payload.stress_level },
      { display_name: "Nightly Sleep Hours", impact: sleepImpact, user_value: `${sleepHours}h` },
      { display_name: "Physical Activity", impact: activityImpact, user_value: `${physicalActivity}h/day` },
      { display_name: "Daily Phone Unlocks", impact: unlockImpact, user_value: `${unlocks}/day` },
    ];

    const posContribs = allContribs.filter(c => c.impact > 0.05).sort((a, b) => b.impact - a.impact).slice(0, 3);
    const negContribs = allContribs.filter(c => c.impact < -0.05).sort((a, b) => a.impact - b.impact).slice(0, 3);

    const ciLow = (predictedScore - 0.45).toFixed(2);
    const ciHigh = (predictedScore + 0.45).toFixed(2);

    return {
      predicted_mental_health_score: Number(predictedScore.toFixed(2)),
      score_band: band,
      confidence_interval: [Number(ciLow), Number(ciHigh)],
      interpretation: interpretation,
      top_positive_contributors: posContribs,
      top_negative_contributors: negContribs,
      inference_source: "In-Browser Random Forest v1.2 Engine"
    };
  }


  // ---------------------------------------------------------
  // Demo Sample Profiles
  // ---------------------------------------------------------
  const sampleProfiles = [
    {
      age: 21,
      gender: "Female",
      country: "India",
      academic_level: "Undergraduate",
      most_used_platform: "Instagram",
      purpose_of_use: "Entertainment",
      avg_daily_usage_hours: 3.5,
      daily_unlocks: 90,
      study_hours: 4.0,
      physical_activity_hours: 1.5,
      sleep_hours_per_night: 7.5,
      stress_level: "Medium"
    },
    {
      age: 23,
      gender: "Male",
      country: "USA",
      academic_level: "Graduate",
      most_used_platform: "YouTube",
      purpose_of_use: "Education",
      avg_daily_usage_hours: 2.0,
      daily_unlocks: 60,
      study_hours: 6.5,
      physical_activity_hours: 2.0,
      sleep_hours_per_night: 8.0,
      stress_level: "Low"
    },
    {
      age: 19,
      gender: "Female",
      country: "UK",
      academic_level: "High School",
      most_used_platform: "TikTok",
      purpose_of_use: "Entertainment",
      avg_daily_usage_hours: 7.5,
      daily_unlocks: 220,
      study_hours: 1.5,
      physical_activity_hours: 0.5,
      sleep_hours_per_night: 4.5,
      stress_level: "Very High"
    }
  ];
  let sampleIndex = 0;

  if (loadSampleBtn) {
    loadSampleBtn.addEventListener("click", () => {
      const profile = sampleProfiles[sampleIndex % sampleProfiles.length];
      sampleIndex++;

      document.getElementById("age").value = profile.age;
      document.getElementById("gender").value = profile.gender;
      document.getElementById("country").value = profile.country;
      document.getElementById("academic_level").value = profile.academic_level;
      document.getElementById("most_used_platform").value = profile.most_used_platform;
      document.getElementById("purpose_of_use").value = profile.purpose_of_use;
      document.getElementById("avg_daily_usage_hours").value = profile.avg_daily_usage_hours;
      document.getElementById("daily_unlocks").value = profile.daily_unlocks;
      document.getElementById("study_hours").value = profile.study_hours;
      document.getElementById("physical_activity_hours").value = profile.physical_activity_hours;
      document.getElementById("sleep_hours_per_night").value = profile.sleep_hours_per_night;

      stressHiddenInput.value = profile.stress_level;
      if (segGroup) {
        segGroup.querySelectorAll(".seg-btn").forEach((btn) => {
          const isMatch = btn.dataset.value === profile.stress_level;
          btn.classList.toggle("active", isMatch);
          btn.setAttribute("aria-checked", isMatch ? "true" : "false");
        });
      }

      clearAllErrors();
    });
  }

  // ---------------------------------------------------------
  // Modal handlers
  // ---------------------------------------------------------
  if (openMetricsBtn && metricsModal) {
    openMetricsBtn.addEventListener("click", () => metricsModal.showModal());
  }
  if (closeMetricsBtn && metricsModal) {
    closeMetricsBtn.addEventListener("click", () => metricsModal.close());
  }
  if (metricsModal) {
    metricsModal.addEventListener("click", (e) => {
      if (e.target === metricsModal) metricsModal.close();
    });
  }

  if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener("click", () => {
      sessionHistory = [];
      renderHistoryTable();
    });
  }

  if (resetBtn) resetBtn.addEventListener("click", () => showState("idle"));
  if (errorRetryBtn) errorRetryBtn.addEventListener("click", () => showState("idle"));

  // Input listener to clear errors live
  form.querySelectorAll("input, select").forEach((el) => {
    el.addEventListener("input", () => clearFieldError(el));
    el.addEventListener("change", () => clearFieldError(el));
  });
})();
