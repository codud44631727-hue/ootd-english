/**
 * ootd talk — Stage 4 + Image Matching
 * LocalStorage · 검색 · 무드보드 이미지 매칭
 */

document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "ootd-talk-liked";

  /**
   * 회화 소재 탐색 — 아이템별 더미 데이터
   * id는 HTML data-id 와 반드시 일치
   */
  const ITEMS_DATA = [
    {
      id: "sweatsets",
      title: "Sweatsets",
      subtitle: "cozy matching sets",
      category: "outfit",
      tags: ["cozy", "matching set", "casual"],
      image:
        "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=80",
      desc:
        "부드러운 매칭 세트로 편안하면서도 정돈된 룩을 완성해요. AI와 함께 cozy / matching set 표현을 연습해 보세요.",
    },
    {
      id: "headband",
      title: "Headband",
      subtitle: "clean girl staple",
      category: "basics",
      tags: ["clean girl", "hair", "basics"],
      image:
        "https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=800&q=80",
      desc:
        "Clean Girl 스타일의 시그니처 아이템. slick / polished 같은 영어 표현과 잘 어울려요.",
    },
    {
      id: "ugg",
      title: "UGG Slippers",
      subtitle: "soft morning ritual",
      category: "basics",
      tags: ["slippers", "soft", "home"],
      image:
        "https://images.unsplash.com/photo-1603487742131-4160ec999306?auto=format&fit=crop&w=800&q=80",
      desc:
        "아침 루틴을 완성하는 포근한 슬리퍼. soft / fluffy / morning ritual 표현을 배워보세요.",
    },
    {
      id: "coffee",
      title: "Coffee",
      subtitle: "latte & slow start",
      category: "wellness",
      tags: ["latte", "morning", "wellness"],
      image:
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80",
      desc:
        "라떼와 함께하는 슬로우 모닝. latte / slow start 같은 라이프스타일 영어를 대화에 녹여보세요.",
    },
    {
      id: "headphones",
      title: "Headphones",
      subtitle: "podcast English",
      category: "wellness",
      tags: ["podcast", "listen", "focus"],
      image:
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
      desc:
        "팟캐스트로 영어 감각을 키워요. listen / immerse / podcast vibes 표현을 연습할 수 있어요.",
    },
    {
      id: "glow",
      title: "Glow Skin",
      subtitle: "dewy wellness",
      category: "wellness",
      tags: ["skincare", "dewy", "glow"],
      image:
        "https://images.unsplash.com/photo-1596462502278-27bfdd403348?auto=format&fit=crop&w=800&q=80",
      desc:
        "촉촉한 글로우 스킨 루틴. dewy / glowing / skincare 단어를 회화에 연결해 보세요.",
    },
  ];

  const itemMap = Object.fromEntries(ITEMS_DATA.map((item) => [item.id, item]));

  /** 복습 퀴즈 — 실생활 영어 회화 */
  const QUIZ_DATA = [
    {
      question:
        "친구를 만나서 안부를 묻고 싶습니다. “How are you?”에 이어서 가장 자연스러운 응답은?",
      options: [
        "I’m good, thanks. How about you?",
        "Where is the station?",
        "I bought this yesterday.",
        "See you next year.",
      ],
      answer: 0,
      explain:
        "“I’m good, thanks. How about you?”는 안부 인사에 답한 뒤 상대방 상태를 되묻는 일상 표현입니다.",
    },
    {
      question: "A: This cafe is so cozy. ____\n빈칸에 알맞은 의견 묻기 표현은?",
      options: [
        "I already left.",
        "What do you think?",
        "Open the door now.",
        "That was last week.",
      ],
      answer: 1,
      explain:
        "“What do you think?”는 상대방의 생각이나 의견을 부드럽게 물을 때 쓰는 표현입니다.",
    },
    {
      question:
        "친구가 “Can you hold my bag for a second?”라고 부탁했습니다. 가장 자연스러운 응답은?",
      options: [
        "I don’t like bags.",
        "Where did you park?",
        "Sure, no problem.",
        "Let’s cancel the plan.",
      ],
      answer: 2,
      explain:
        "“Sure, no problem.”은 간단한 부탁을 흔쾌히 들어줄 때 자주 쓰는 짧은 응답입니다.",
    },
  ];

  const learnStats = {
    chatsToday: 3,
    words: 34,
    streak: 7,
    dailyGoal: 5,
    weekSessions: 12,
  };

  const liked = new Set(loadLiked());
  let activeFilter = "all";
  let searchQuery = "";
  let currentModalId = null;
  let quizIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;

  const pages = document.querySelectorAll(".page");
  const tabs = document.querySelectorAll(".tab-item");
  const appContent = document.querySelector(".app-content");
  const moodCards = document.querySelectorAll(".mood-card");
  const categoryChips = document.querySelectorAll(".category-chip");
  const emptyFilter = document.getElementById("empty-filter");
  const savedList = document.getElementById("saved-list");
  const savedEmpty = document.getElementById("saved-empty");
  const savedCount = document.getElementById("saved-count");
  const searchInput = document.getElementById("search-input");
  const searchClear = document.getElementById("search-clear");
  const btnResetSearch = document.getElementById("btn-reset-search");

  const modal = document.getElementById("modal");
  const modalTitle = document.getElementById("modal-title");
  const modalDesc = document.getElementById("modal-desc");
  const modalTags = document.getElementById("modal-tags");
  const modalVisual = document.getElementById("modal-visual");
  const modalSave = document.getElementById("modal-save");

  const uploadZone = document.getElementById("upload-zone");
  const ootdInput = document.getElementById("ootd-input");
  const chatForm = document.getElementById("chat-form");
  const chatInput = document.getElementById("chat-input");
  const chatMessages = document.getElementById("chat-messages");
  const btnStartChat = document.getElementById("btn-start-chat");
  const keywordChips = document.getElementById("keyword-chips");

  const quizPanel = document.getElementById("quiz-panel");
  const quizQuestion = document.getElementById("quiz-question");
  const quizOptions = document.getElementById("quiz-options");
  const quizFeedback = document.getElementById("quiz-feedback");
  const quizStep = document.getElementById("quiz-step");
  const quizTotal = document.getElementById("quiz-total");
  const btnQuizNext = document.getElementById("btn-quiz-next");
  const btnQuizRetry = document.getElementById("btn-quiz-retry");
  const btnQuizClose = document.getElementById("btn-quiz-close");
  const quizResult = document.getElementById("quiz-result");
  const quizScoreTitle = document.getElementById("quiz-score-title");
  const quizScoreDesc = document.getElementById("quiz-score-desc");
  const quizScoreMsg = document.getElementById("quiz-score-msg");
  const quizStatCorrect = document.getElementById("quiz-stat-correct");
  const quizStatWrong = document.getElementById("quiz-stat-wrong");
  const quizStatTotal = document.getElementById("quiz-stat-total");
  const quizStatRate = document.getElementById("quiz-stat-rate");
  const quizStatFill = document.getElementById("quiz-stat-fill");

  /* ---------- LocalStorage ---------- */
  function loadLiked() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveLiked() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...liked]));
    } catch {
      /* ignore */
    }
  }

  /* ---------- Learn dashboard ---------- */
  function renderLearnStats() {
    const pct = Math.min(
      100,
      Math.round((learnStats.chatsToday / learnStats.dailyGoal) * 100)
    );
    const remain = Math.max(0, learnStats.dailyGoal - learnStats.chatsToday);

    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };

    setText("stat-streak", String(learnStats.streak));
    setText("stat-chats", String(learnStats.chatsToday));
    setText("stat-words", String(learnStats.words));
    setText("stat-goal", `${pct}%`);
    setText("stat-remain", String(remain));
    setText("my-chats", `${learnStats.weekSessions} sessions`);
    setText("my-words", `${learnStats.words} words`);

    const fill = document.getElementById("stat-progress-fill");
    if (fill) fill.style.width = `${pct}%`;
    const myFill = document.getElementById("my-progress-fill");
    if (myFill) myFill.style.width = `${Math.min(100, Math.round((learnStats.weekSessions / 18) * 100))}%`;
  }

  /* ---------- Image helpers ---------- */
  function getItem(id) {
    return itemMap[id] || null;
  }

  function createPhotoEl(item, extraClass = "") {
    const img = document.createElement("img");
    img.className = `mood-photo ${extraClass}`.trim();
    img.src = item.image;
    img.alt = item.title;
    img.loading = "lazy";
    img.decoding = "async";
    return img;
  }

  /** 카드 썸네일에 아이템 이미지 주입 */
  function hydrateCardImages() {
    moodCards.forEach((card) => {
      const item = getItem(card.dataset.id);
      if (!item) return;

      card.dataset.title = item.title;
      card.dataset.desc = item.desc;
      card.dataset.tags = item.tags.join(",");
      card.dataset.category = item.category;

      const visual = card.querySelector(".mood-visual");
      if (!visual) return;

      visual.innerHTML = "";
      visual.classList.add("mood-visual--photo");
      visual.appendChild(createPhotoEl(item));
      visual.setAttribute("aria-label", item.title);

      const titleEl = card.querySelector(".mood-overlay h3");
      const subEl = card.querySelector(".mood-overlay p");
      if (titleEl) titleEl.textContent = item.title;
      if (subEl) subEl.textContent = item.subtitle;
    });
  }

  /* ---------- Helpers ---------- */
  function getCardById(id) {
    return document.querySelector(`.mood-card[data-id="${id}"]`);
  }

  function cardMatchesSearch(card, query) {
    if (!query) return true;
    const item = getItem(card.dataset.id);
    const haystack = [
      card.dataset.title,
      card.dataset.desc,
      card.dataset.tags,
      card.dataset.category,
      card.dataset.id,
      item?.subtitle,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  }

  function syncHeartUI(id) {
    const card = getCardById(id);
    const btn = card?.querySelector("[data-heart]");
    const isLiked = liked.has(id);
    btn?.classList.toggle("is-liked", isLiked);
    if (btn) {
      btn.setAttribute("aria-label", isLiked ? "찜 해제" : "찜하기");
    }
    if (currentModalId === id && modalSave) {
      modalSave.textContent = isLiked ? "찜 해제" : "찜하기";
    }
  }

  function syncAllHearts() {
    moodCards.forEach((card) => syncHeartUI(card.dataset.id));
  }

  function toggleLike(id) {
    if (!id) return;
    if (liked.has(id)) liked.delete(id);
    else liked.add(id);
    saveLiked();
    syncHeartUI(id);
    renderSaved();
  }

  function renderSaved() {
    if (!savedList || !savedEmpty) return;

    savedList.innerHTML = "";
    const ids = [...liked];

    if (savedCount) savedCount.textContent = String(ids.length);

    if (!ids.length) {
      savedEmpty.hidden = false;
      return;
    }

    savedEmpty.hidden = true;

    ids.forEach((id) => {
      const item = getItem(id);
      const card = getCardById(id);
      if (!item || !card) return;

      const el = document.createElement("article");
      el.className = "glass-card glass-hover saved-item";
      el.dataset.id = id;
      el.innerHTML = `
        <div class="saved-thumb">
          <img class="mood-photo" alt="" loading="lazy" />
        </div>
        <div>
          <h3></h3>
          <p></p>
        </div>
        <button type="button" class="heart-btn is-liked" aria-label="찜 해제" data-heart>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>
          </svg>
        </button>
      `;
      const thumb = el.querySelector(".mood-photo");
      thumb.src = item.image;
      thumb.alt = item.title;
      el.querySelector("h3").textContent = item.title;
      el.querySelector("p").textContent = item.category;

      el.addEventListener("click", (e) => {
        if (e.target.closest("[data-heart]")) {
          e.stopPropagation();
          toggleLike(id);
          return;
        }
        openModalById(id);
      });

      savedList.appendChild(el);
    });
  }

  /* ---------- Tab pages ---------- */
  function switchPage(name) {
    pages.forEach((page) => {
      const match = page.dataset.page === name;
      page.classList.toggle("is-active", match);
      page.setAttribute("aria-hidden", match ? "false" : "true");
    });

    tabs.forEach((tab) => {
      tab.classList.toggle("is-active", tab.dataset.tab === name);
    });

    if (appContent) appContent.scrollTop = 0;
    if (name === "saved") renderSaved();
    if (name === "home") renderLearnStats();
    if (name === "my") renderLearnStats();
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => switchPage(tab.dataset.tab));
  });

  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => switchPage(btn.dataset.goto));
  });

  /* ---------- Review Quiz ---------- */
  function openQuiz() {
    switchPage("my");
    quizIndex = 0;
    quizScore = 0;
    quizAnswered = false;
    if (quizPanel) quizPanel.hidden = false;
    if (quizResult) quizResult.hidden = true;
    if (btnQuizRetry) btnQuizRetry.hidden = true;
    if (btnQuizNext) btnQuizNext.hidden = true;
    if (quizTotal) quizTotal.textContent = String(QUIZ_DATA.length);
    renderQuizQuestion();
    document.getElementById("review-quiz")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function closeQuiz() {
    if (quizPanel) quizPanel.hidden = true;
  }

  function renderQuizQuestion() {
    const q = QUIZ_DATA[quizIndex];
    if (!q || !quizOptions || !quizQuestion) return;

    quizAnswered = false;
    quizQuestion.hidden = false;
    quizOptions.hidden = false;
    if (quizResult) quizResult.hidden = true;
    if (btnQuizRetry) btnQuizRetry.hidden = true;
    if (btnQuizNext) btnQuizNext.hidden = true;
    if (quizFeedback) {
      quizFeedback.textContent = "";
      quizFeedback.className = "quiz-feedback";
    }
    if (quizStep) quizStep.textContent = String(quizIndex + 1);

    quizQuestion.textContent = q.question;

    quizOptions.innerHTML = "";
    q.options.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-option";
      btn.textContent = opt;
      btn.addEventListener("click", () => selectQuizAnswer(i));
      quizOptions.appendChild(btn);
    });
  }

  function selectQuizAnswer(index) {
    if (quizAnswered) return;
    quizAnswered = true;
    const q = QUIZ_DATA[quizIndex];
    const buttons = quizOptions.querySelectorAll(".quiz-option");

    buttons.forEach((btn, i) => {
      btn.disabled = true;
      if (i === q.answer) btn.classList.add("is-correct");
      if (i === index && index !== q.answer) btn.classList.add("is-wrong");
    });

    const correct = index === q.answer;
    if (correct) quizScore += 1;

    if (quizFeedback) {
      quizFeedback.textContent = correct
        ? `정답! ${q.explain}`
        : `아쉬워요. 정답은 “${q.options[q.answer]}” — ${q.explain}`;
      quizFeedback.className = `quiz-feedback ${correct ? "is-ok" : "is-bad"}`;
    }

    if (quizIndex < QUIZ_DATA.length - 1) {
      if (btnQuizNext) btnQuizNext.hidden = false;
    } else {
      showQuizResult();
    }
  }

  function showQuizResult() {
    if (quizQuestion) quizQuestion.hidden = true;
    if (quizOptions) quizOptions.hidden = true;
    if (btnQuizNext) btnQuizNext.hidden = true;
    if (quizResult) quizResult.hidden = false;
    if (btnQuizRetry) btnQuizRetry.hidden = false;

    const total = QUIZ_DATA.length;
    const correct = quizScore;
    const wrong = Math.max(0, total - correct);
    const rate = total > 0 ? Math.round((correct / total) * 100) : 0;

    if (quizScoreTitle) quizScoreTitle.textContent = "Quiz Completed!";
    if (quizScoreDesc) quizScoreDesc.textContent = `${correct} / ${total}`;
    if (quizStatCorrect) quizStatCorrect.textContent = String(correct);
    if (quizStatWrong) quizStatWrong.textContent = String(wrong);
    if (quizStatTotal) quizStatTotal.textContent = String(total);
    if (quizStatRate) quizStatRate.textContent = `${rate}%`;
    if (quizStatFill) quizStatFill.style.width = `${rate}%`;

    if (quizScoreMsg) {
      let msg = "괜찮아요. 다시 풀면서 천천히 익혀 봐요.";
      if (rate === 100) msg = "완벽해요! 오늘의 표현을 정말 잘 익혔어요.";
      else if (rate >= 67) msg = "잘했어요! 대화에 바로 써 볼 수 있을 거예요.";
      else if (rate >= 34) msg = "좋은 흐름이에요. 한 번 더 풀면 더 익숙해질 거예요.";
      quizScoreMsg.textContent = msg;
    }

    /* 완료 시 학습 통계 살짝 반영 */
    learnStats.words += 1;
    renderLearnStats();
  }

  document.querySelectorAll("[data-open-quiz]").forEach((btn) => {
    btn.addEventListener("click", openQuiz);
  });
  btnQuizClose?.addEventListener("click", closeQuiz);
  btnQuizNext?.addEventListener("click", () => {
    quizIndex += 1;
    renderQuizQuestion();
  });
  btnQuizRetry?.addEventListener("click", () => {
    quizIndex = 0;
    quizScore = 0;
    renderQuizQuestion();
  });

  /* ---------- Filter + Search ---------- */
  function applyFilters() {
    let visible = 0;

    categoryChips.forEach((chip) => {
      chip.classList.toggle("is-active", chip.dataset.filter === activeFilter);
    });

    moodCards.forEach((card) => {
      const catOk = activeFilter === "all" || card.dataset.category === activeFilter;
      const searchOk = cardMatchesSearch(card, searchQuery);
      const show = catOk && searchOk;
      card.classList.toggle("is-hidden", !show);
      if (show) visible += 1;
    });

    if (emptyFilter) {
      emptyFilter.hidden = visible > 0;
      const title = emptyFilter.querySelector(".empty-title");
      const desc = emptyFilter.querySelector(".empty-desc");
      if (searchQuery && title && desc) {
        title.textContent = "검색 결과가 없어요";
        desc.textContent = `"${searchQuery}" 에 맞는 룩을 찾지 못했어요.`;
      } else if (title && desc) {
        title.textContent = "이 카테고리에는 아이템이 없어요";
        desc.textContent = "다른 카테고리로 다시 찾아볼까요?";
      }
    }

    if (searchClear) searchClear.hidden = !searchQuery;
  }

  categoryChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      activeFilter = chip.dataset.filter;
      applyFilters();
    });
  });

  searchInput?.addEventListener("input", () => {
    searchQuery = searchInput.value.trim().toLowerCase();
    applyFilters();
  });

  searchClear?.addEventListener("click", () => {
    if (!searchInput) return;
    searchInput.value = "";
    searchQuery = "";
    applyFilters();
    searchInput.focus();
  });

  btnResetSearch?.addEventListener("click", () => {
    activeFilter = "all";
    searchQuery = "";
    if (searchInput) searchInput.value = "";
    applyFilters();
  });

  /* ---------- Modal (이미지 매칭) ---------- */
  function openModalById(id) {
    const item = getItem(id);
    if (!modal || !item) return;

    currentModalId = item.id;

    modalTitle.textContent = item.title;
    modalDesc.textContent = item.desc;

    modalTags.innerHTML = "";
    item.tags.forEach((tag) => {
      const el = document.createElement("span");
      el.className = "modal-tag";
      el.textContent = `#${tag}`;
      modalTags.appendChild(el);
    });

    /* 이미지 페이드인 렌더 */
    modalVisual.innerHTML = "";
    modalVisual.classList.remove("is-ready");
    const img = createPhotoEl(item, "modal-photo");
    modalVisual.appendChild(img);

    const reveal = () => {
      modalVisual.classList.add("is-ready");
      img.classList.add("is-loaded");
    };

    if (img.complete) {
      requestAnimationFrame(reveal);
    } else {
      img.addEventListener("load", reveal, { once: true });
      img.addEventListener("error", reveal, { once: true });
    }

    syncHeartUI(currentModalId);

    modal.hidden = false;
    modal.classList.remove("is-closing");
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function openModal(card) {
    openModalById(card.dataset.id);
  }

  function closeModal() {
    if (!modal || modal.hidden) return;

    modal.classList.remove("is-open");
    modal.classList.add("is-closing");

    window.setTimeout(() => {
      modal.hidden = true;
      modal.classList.remove("is-closing");
      modalVisual?.classList.remove("is-ready");
      currentModalId = null;
      document.body.style.overflow = "";
    }, 220);
  }

  moodCards.forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("[data-heart]")) {
        e.stopPropagation();
        toggleLike(card.dataset.id);
        return;
      }
      openModal(card);
    });
  });

  modal?.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeModal);
  });

  modalSave?.addEventListener("click", () => {
    if (currentModalId) toggleLike(currentModalId);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) closeModal();
  });

  /* ---------- Upload + AI start ---------- */
  /* Supabase Edge Function (upload-ootd) — Publishable Key만 사용, Secret Key 금지 */
  const SUPABASE_FUNCTION_URL = "https://pijjeotrgpctqwphunvu.supabase.co/functions/v1/upload-ootd";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_gnc3gqNZiSe7rNTZLQVEWw_l92lei-_";
  const UNSPLASH_SEARCH_URL =
    "https://pijjeotrgpctqwphunvu.supabase.co/functions/v1/search-unsplash";

  const UPLOAD_ALLOWED_TYPES = ["image/jpeg", "image/png"];
  const UPLOAD_MAX_BYTES = 5 * 1024 * 1024;

  const DEMO_KEYWORDS = ["beige knit", "wide-leg jeans", "effortless chic"];

  function showDemoKeywords() {
    if (!keywordChips) return;
    keywordChips.innerHTML = "";
    DEMO_KEYWORDS.forEach((word) => {
      const chip = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "keyword-chip";
      btn.textContent = word;
      btn.addEventListener("click", () => {
        if (chatInput) {
          chatInput.value = word;
          chatInput.focus({ preventScroll: true });
        }
        focusChat();
      });
      chip.appendChild(btn);
      keywordChips.appendChild(chip);
    });
  }

  function focusChat() {
    document.getElementById("chat")?.scrollIntoView({ behavior: "smooth", block: "start" });
    chatInput?.focus({ preventScroll: true });
  }

  function setUploadMessage(text, type) {
    if (!uploadZone) return;
    const hint = uploadZone.querySelector(".upload-hint");
    if (!hint) return;
    hint.textContent = text;
    hint.classList.remove("upload-hint--ok", "upload-hint--error");
    if (type === "ok") hint.classList.add("upload-hint--ok");
    if (type === "error") hint.classList.add("upload-hint--error");
  }

  function showOotdPreview(signedUrl) {
    if (!uploadZone || !signedUrl) return;
    const ring = uploadZone.querySelector(".camera-ring");
    let img = uploadZone.querySelector(".ootd-preview");
    if (!img) {
      img = document.createElement("img");
      img.className = "ootd-preview";
      img.alt = "업로드한 OOTD 미리보기";
      if (ring) ring.insertAdjacentElement("beforebegin", img);
      else uploadZone.insertBefore(img, uploadZone.firstChild);
    }
    img.src = signedUrl;
    img.hidden = false;
    if (ring) ring.hidden = true;
  }

  if (uploadZone && ootdInput) {
    const openPicker = () => ootdInput.click();

    uploadZone.addEventListener("click", (e) => {
      if (e.target === ootdInput) return;
      openPicker();
    });
    uploadZone.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openPicker();
      }
    });

    ootdInput.addEventListener("change", async () => {
      if (!ootdInput.files?.length) return;

      const file = ootdInput.files[0];
      const title = uploadZone.querySelector(".upload-title");

      if (!UPLOAD_ALLOWED_TYPES.includes(file.type)) {
        setUploadMessage("JPG, PNG 파일만 업로드할 수 있어요.", "error");
        ootdInput.value = "";
        return;
      }

      if (file.size > UPLOAD_MAX_BYTES) {
        setUploadMessage("파일 크기는 최대 5MB까지 가능해요.", "error");
        ootdInput.value = "";
        return;
      }

      if (
        !SUPABASE_FUNCTION_URL ||
        SUPABASE_FUNCTION_URL.startsWith("여기에_") ||
        !SUPABASE_PUBLISHABLE_KEY ||
        SUPABASE_PUBLISHABLE_KEY.startsWith("여기에_")
      ) {
        setUploadMessage("Function URL과 Publishable Key를 script.js에 입력해 주세요.", "error");
        return;
      }

      if (title) title.textContent = `업로드 중: ${file.name}`;
      setUploadMessage("사진을 올리는 중이에요...", null);
      ootdInput.disabled = true;

      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch(SUPABASE_FUNCTION_URL, {
          method: "POST",
          headers: {
            apikey: SUPABASE_PUBLISHABLE_KEY,
          },
          body: formData,
        });

        let data = null;
        try {
          data = await res.json();
        } catch {
          data = null;
        }

        if (!res.ok || !data || data.success !== true) {
          const msg =
            (data && (data.error || data.message)) ||
            "업로드에 실패했어요. 다시 시도해 주세요.";
          throw new Error(msg);
        }

        const signedUrl = data.signedUrl || data.signed_url || "";
        if (signedUrl) showOotdPreview(signedUrl);

        if (title) title.textContent = `선택됨: ${file.name}`;
        setUploadMessage("업로드가 완료되었어요!", "ok");
        showDemoKeywords();
        learnStats.chatsToday = Math.min(learnStats.dailyGoal, learnStats.chatsToday + 1);
        renderLearnStats();
      } catch (err) {
        if (title) title.textContent = "사진 촬영 · 업로드";
        setUploadMessage(
          err && err.message ? err.message : "업로드에 실패했어요. 다시 시도해 주세요.",
          "error"
        );
      } finally {
        ootdInput.disabled = false;
      }
    });
  }

  btnStartChat?.addEventListener("click", () => {
    if (!keywordChips?.children.length) showDemoKeywords();
    focusChat();
    const bubble = document.createElement("div");
    bubble.className = "chat-bubble chat-bubble--ai";
    bubble.innerHTML =
      "<p>I spotted your style keywords! Shall we practice describing your outfit?</p>";
    chatMessages?.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  });

  /* ---------- Chat ---------- */
  if (chatForm && chatInput && chatMessages) {
    chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = chatInput.value.trim();
      if (!text) return;

      const bubble = document.createElement("div");
      bubble.className = "chat-bubble chat-bubble--user";
      bubble.innerHTML = "<p></p>";
      bubble.querySelector("p").textContent = text;
      chatMessages.appendChild(bubble);
      chatInput.value = "";
      chatMessages.scrollTop = chatMessages.scrollHeight;

      learnStats.chatsToday = Math.min(learnStats.dailyGoal, learnStats.chatsToday + 1);
      renderLearnStats();
    });
  }

  /* ---------- Profile / notify ---------- */
  document.getElementById("btn-profile")?.addEventListener("click", () => switchPage("my"));
  document.getElementById("btn-notify")?.addEventListener("click", () => switchPage("explore"));

  /* ---------- Unsplash search (search-unsplash) ---------- */
  const unsplashSearchInput = document.getElementById("unsplash-search-input");
  const unsplashSearchBtn = document.getElementById("unsplash-search-btn");
  const unsplashStatus = document.getElementById("unsplash-status");
  const unsplashResults = document.getElementById("unsplash-results");

  function setUnsplashStatus(text) {
    if (unsplashStatus) unsplashStatus.textContent = text || "";
  }

  function clearUnsplashResults() {
    if (unsplashResults) unsplashResults.replaceChildren();
  }

  function renderUnsplashResults(results) {
    if (!unsplashResults) return;
    clearUnsplashResults();

    results.forEach((item) => {
      if (!item || !item.imageUrl) return;

      const card = document.createElement("article");
      card.className = "unsplash-card";

      const img = document.createElement("img");
      img.src = item.imageUrl;
      img.alt = item.altDescription || "Fashion inspiration from Unsplash";
      img.loading = "lazy";
      card.appendChild(img);

      const credit = document.createElement("p");
      credit.className = "unsplash-credit";

      const photographerName = item.photographer || "Unknown";
      if (item.photographerUrl) {
        const photographerLink = document.createElement("a");
        photographerLink.href = item.photographerUrl;
        photographerLink.target = "_blank";
        photographerLink.rel = "noopener noreferrer";
        photographerLink.textContent = photographerName;
        credit.appendChild(photographerLink);
      } else {
        credit.appendChild(document.createTextNode(photographerName));
      }

      credit.appendChild(document.createTextNode(" · "));

      const sourceLink = document.createElement("a");
      sourceLink.href = item.photoUrl || "https://unsplash.com";
      sourceLink.target = "_blank";
      sourceLink.rel = "noopener noreferrer";
      sourceLink.textContent = "Unsplash";
      credit.appendChild(sourceLink);

      card.appendChild(credit);
      unsplashResults.appendChild(card);
    });
  }

  async function searchUnsplash(query) {
    const q = (query || "").trim();
    if (!q) {
      setUnsplashStatus("검색어를 입력해 주세요.");
      return;
    }

    if (!unsplashResults) return;

    if (unsplashSearchBtn) unsplashSearchBtn.disabled = true;
    setUnsplashStatus("검색 중이에요...");
    clearUnsplashResults();

    try {
      const res = await fetch(UNSPLASH_SEARCH_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_PUBLISHABLE_KEY,
        },
        body: JSON.stringify({ query: q }),
      });

      let data = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok || !data || data.success !== true) {
        const msg =
          (data && (data.error || data.message)) ||
          "검색에 실패했어요. 잠시 후 다시 시도해 주세요.";
        throw new Error(msg);
      }

      const results = Array.isArray(data.results) ? data.results : [];
      if (results.length === 0) {
        setUnsplashStatus(`"${q}"에 대한 검색 결과가 없어요.`);
        return;
      }

      renderUnsplashResults(results);
      setUnsplashStatus(`${results.length}개의 이미지를 찾았어요.`);
    } catch (err) {
      clearUnsplashResults();
      setUnsplashStatus(
        err && err.message ? err.message : "검색에 실패했어요. 잠시 후 다시 시도해 주세요."
      );
    } finally {
      if (unsplashSearchBtn) unsplashSearchBtn.disabled = false;
    }
  }

  function runUnsplashSearch() {
    if (!unsplashSearchInput) return;
    searchUnsplash(unsplashSearchInput.value);
  }

  if (unsplashSearchBtn) {
    unsplashSearchBtn.addEventListener("click", () => {
      runUnsplashSearch();
    });
  }

  if (unsplashSearchInput) {
    unsplashSearchInput.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      runUnsplashSearch();
    });
  }

  /* Init */
  hydrateCardImages();
  syncAllHearts();
  applyFilters();
  renderSaved();
  renderLearnStats();
  switchPage("home");
});
