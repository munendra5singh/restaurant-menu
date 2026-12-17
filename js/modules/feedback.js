/* ==========================================================================
   CUSTOMER FEEDBACK & REVIEWS MODULE
   ========================================================================== */

((App) => {
  function setFeedbackError(message = "") {
    const errEl = document.getElementById("fb-error");
    if (!errEl) return;
    if (!message) {
      errEl.textContent = "";
      errEl.classList.add("hidden");
      return;
    }
    errEl.textContent = message;
    errEl.classList.remove("hidden");
  }

  function updateStarGroupUI(group) {
    const key = group.dataset.ratingKey;
    const current = Number(App.state.ratings[key]) || 0;
    const buttons = group.querySelectorAll(".star-btn");
    buttons.forEach((btn, idx) => {
      const star = idx + 1;
      btn.classList.toggle("active", star <= current);
      btn.setAttribute("aria-checked", String(star === current));
      btn.tabIndex = (current > 0 ? star === current : star === 1) ? 0 : -1;
    });
  }

  function renderStarGroups() {
    document.querySelectorAll(".star-group").forEach((group) => {
      const key = group.dataset.ratingKey;
      if (group.children.length === 5) {
        updateStarGroupUI(group);
        return;
      }

      const frag = document.createDocumentFragment();
      for (let star = 1; star <= 5; star += 1) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "star-btn";
        btn.textContent = "★";
        btn.dataset.starValue = String(star);
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-label", `${key} ${star} out of 5`);
        btn.addEventListener("click", () => {
          App.state.ratings[key] = star;
          setFeedbackError("");
          updateStarGroupUI(group);
        });
        btn.addEventListener("keydown", (e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowUp") {
            e.preventDefault();
            const next = Math.min(5, (Number(App.state.ratings[key]) || 0) + 1);
            App.state.ratings[key] = next;
            setFeedbackError("");
            updateStarGroupUI(group);
            group.querySelectorAll(".star-btn")[next - 1]?.focus();
          } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
            e.preventDefault();
            const next = Math.max(1, (Number(App.state.ratings[key]) || 2) - 1);
            App.state.ratings[key] = next;
            setFeedbackError("");
            updateStarGroupUI(group);
            group.querySelectorAll(".star-btn")[next - 1]?.focus();
          }
        });
        frag.appendChild(btn);
      }
      group.replaceChildren(frag);
      updateStarGroupUI(group);
    });
  }

  function getSavedFeedbackList() {
    try {
      const parsed = JSON.parse(App.utils.safeStorageGet(window.localStorage, App.constants.FEEDBACK_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function getFeedbackEntryStarScore(entry) {
    if (!entry || typeof entry !== "object") return 5;
    if (typeof entry.rating === "number" && entry.rating >= 1 && entry.rating <= 5) {
      return Math.round(entry.rating);
    }
    const r = entry.ratings;
    if (r && typeof r === "object") {
      if (typeof r.overall === "number" && r.overall >= 1 && r.overall <= 5) {
        return Math.round(r.overall);
      }
      const vals = [r.food, r.service, r.overall].filter((n) => typeof n === "number" && n >= 1 && n <= 5);
      if (vals.length > 0) {
        return Math.round(vals.reduce((sum, n) => sum + n, 0) / vals.length);
      }
    }
    return 5;
  }

  function renderFeedbackHistory() {
    const listEl = document.getElementById("feedback-history-list");
    const emptyEl = document.getElementById("feedback-empty-state");
    const badgeEl = document.getElementById("reviews-count-badge");
    if (!listEl) return;

    const entries = getSavedFeedbackList().filter((entry) => entry && typeof entry === "object");
    if (badgeEl) {
      if (entries.length > 0) {
        badgeEl.textContent = App.state.lang === "hi"
          ? `${entries.length} समीक्षाएं`
          : `${entries.length} Review${entries.length === 1 ? "" : "s"}`;
        badgeEl.classList.remove("hidden");
      } else {
        badgeEl.classList.add("hidden");
      }
    }

    if (entries.length === 0) {
      listEl.replaceChildren();
      if (emptyEl) emptyEl.classList.remove("hidden");
      return;
    }

    if (emptyEl) emptyEl.classList.add("hidden");
    const frag = document.createDocumentFragment();
    entries.slice(0, 6).forEach((entry) => {
      const card = document.createElement("article");
      card.className = "review-card";

      const top = document.createElement("div");
      top.className = "review-card-top";

      const nameEl = document.createElement("strong");
      nameEl.className = "review-card-name";
      nameEl.textContent = String(entry.name || "Guest");

      const metaEl = document.createElement("span");
      metaEl.className = "review-card-date";
      const dt = entry.date ? new Date(entry.date) : null;
      metaEl.textContent = dt && !Number.isNaN(dt.getTime())
        ? dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
        : "";

      top.appendChild(nameEl);
      if (metaEl.textContent) top.appendChild(metaEl);

      const score = getFeedbackEntryStarScore(entry);
      const starsEl = document.createElement("div");
      starsEl.className = "review-card-stars";
      starsEl.setAttribute("aria-label", `${score} out of 5 stars`);
      for (let s = 1; s <= 5; s += 1) {
        const span = document.createElement("span");
        span.textContent = "★";
        if (s > score) span.className = "star-dim";
        span.setAttribute("aria-hidden", "true");
        starsEl.appendChild(span);
      }

      const commentText = String(entry.comments || "").trim();
      const commentEl = document.createElement("p");
      commentEl.className = "review-card-text";
      commentEl.textContent = commentText || "Rated via dining feedback.";

      card.appendChild(top);
      card.appendChild(starsEl);
      card.appendChild(commentEl);
      frag.appendChild(card);
    });

    listEl.replaceChildren(frag);
  }

  function resetFeedbackForm() {
    App.state.isSubmittingFeedback = false;
    const nameInput = document.getElementById("fb-name");
    const commentsInput = document.getElementById("fb-comments");
    const submitBtn = document.getElementById("fb-submit-btn");
    if (nameInput) nameInput.value = "";
    if (commentsInput) commentsInput.value = "";
    if (submitBtn) submitBtn.disabled = false;
    setFeedbackError("");
    document.getElementById("feedback-thankyou")?.classList.add("hidden");
    document.getElementById("feedback-form")?.classList.remove("hidden");
  }

  function handleFeedbackSubmit(e) {
    e.preventDefault();
    if (App.state.isSubmittingFeedback) return;

    const t = App.language.t;
    const nameRaw = document.getElementById("fb-name")?.value || "";
    const name = nameRaw.trim().replace(/\s+/g, " ").slice(0, 60) || "Guest";
    const commentsInput = document.getElementById("fb-comments");
    const commentsRaw = commentsInput?.value || "";
    const comments = commentsRaw.trim();

    if (!comments) {
      setFeedbackError(t("fbValidationEmptyError"));
      commentsInput?.focus();
      return;
    }
    if (comments.length > 300) {
      setFeedbackError(t("fbValidationLengthError"));
      commentsInput?.focus();
      return;
    }
    setFeedbackError("");

    App.state.isSubmittingFeedback = true;
    const submitBtn = document.getElementById("fb-submit-btn");
    if (submitBtn) submitBtn.disabled = true;

    const entry = {
      id: `FB-${Date.now().toString(36)}`,
      date: new Date().toISOString(),
      name,
      rating: 5,
      ratings: { food: 5, service: 5, overall: 5 },
      comments
    };

    const allFb = getSavedFeedbackList();
    allFb.unshift(entry);
    App.utils.safeStorageSet(window.localStorage, App.constants.FEEDBACK_KEY, JSON.stringify(allFb.slice(0, 50)));

    const fbMsg = [
      `CUSTOMER FEEDBACK`,
      `Restaurant: ${App.config.restaurantName}`,
      `Customer: ${name}`,
      `Feedback: ${comments}`
    ].join("\n");

    const waDigits = App.utils.sanitizePhoneDigits(App.config.whatsappNumber);
    const fbWaLink = document.getElementById("fb-whatsapp-link");
    if (fbWaLink) {
      fbWaLink.href = `https://wa.me/${waDigits}?text=${encodeURIComponent(fbMsg)}`;
    }

    renderFeedbackHistory();
    document.getElementById("feedback-form")?.classList.add("hidden");
    document.getElementById("feedback-thankyou")?.classList.remove("hidden");
    App.ui.showToast(t("fbSavedToast"));
  }

  App.feedback = {
    setFeedbackError,
    renderStarGroups,
    renderFeedbackHistory,
    resetFeedbackForm,
    handleFeedbackSubmit
  };
})(window.RestaurantApp = window.RestaurantApp || {});
