/* ==========================================================================
   SIGNAL — script.js
   Vanilla JS only. Handles: theme toggle, mobile nav, scroll reveal,
   back-to-top, reading progress, like button, search + category filter,
   pagination UI, comment form, contact/newsletter form feedback.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------------------------------------------------------------------
     THEME TOGGLE (persisted in localStorage)
  --------------------------------------------------------------------- */
  const root = document.documentElement;
  const THEME_KEY = "signal-theme";

  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    document.querySelectorAll(".theme-label").forEach((el) => {
      el.textContent = theme === "dark" ? "Light mode" : "Dark mode";
    });
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));
  }

  function toggleTheme() {
    const isDark = root.getAttribute("data-theme") === "dark";
    const next = isDark ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", toggleTheme);
    });
  });

  /* ---------------------------------------------------------------------
     MOBILE NAV — close offcanvas/collapse on link click
  --------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    const navCollapse = document.getElementById("mainNav");
    if (navCollapse) {
      navCollapse.querySelectorAll(".nav-link-custom").forEach((link) => {
        link.addEventListener("click", () => {
          if (navCollapse.classList.contains("show")) {
            const bsCollapse = bootstrap.Collapse.getOrCreateInstance(navCollapse);
            bsCollapse.hide();
          }
        });
      });
    }
  });

  /* ---------------------------------------------------------------------
     SMOOTH SCROLL for on-page anchors
  --------------------------------------------------------------------- */
  document.addEventListener("click", (e) => {
    const anchor = e.target.closest('a[href^="#"]:not([href="#"])');
    if (!anchor) return;
    const target = document.querySelector(anchor.getAttribute("href"));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  /* ---------------------------------------------------------------------
     BACK TO TOP
  --------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("backToTop");
    if (!btn) return;
    window.addEventListener("scroll", () => {
      btn.classList.toggle("show", window.scrollY > 500);
    });
    btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  });

  /* ---------------------------------------------------------------------
     READING PROGRESS BAR (single post page)
  --------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    const bar = document.getElementById("readingProgress");
    const article = document.querySelector(".article-body");
    if (!bar || !article) return;
    window.addEventListener("scroll", () => {
      const rect = article.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const scrolled = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      const pct = total > 0 ? (scrolled / total) * 100 : 0;
      bar.style.width = pct + "%";
    });
  });

  /* ---------------------------------------------------------------------
     SCROLL REVEAL (fade-up)
  --------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    const items = document.querySelectorAll(".fade-up");
    if (!items.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach((el) => io.observe(el));
  });

  /* ---------------------------------------------------------------------
     LIKE BUTTON (local state, no backend)
  --------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    const likeBtn = document.getElementById("likeBtn");
    if (!likeBtn) return;
    const countEl = document.getElementById("likeCount");
    const baseCount = parseInt(countEl.dataset.base, 10) || 0;
    const postKey = "signal-liked-" + (likeBtn.dataset.postId || "post");
    let liked = localStorage.getItem(postKey) === "1";

    function render() {
      likeBtn.classList.toggle("liked", liked);
      countEl.textContent = liked ? baseCount + 1 : baseCount;
      likeBtn.querySelector("i").className = liked ? "bi bi-heart-fill" : "bi bi-heart";
      likeBtn.setAttribute("aria-pressed", liked ? "true" : "false");
    }
    render();

    likeBtn.addEventListener("click", () => {
      liked = !liked;
      localStorage.setItem(postKey, liked ? "1" : "0");
      render();
    });
  });

  /* ---------------------------------------------------------------------
     BLOG PAGE — search + category filter + pagination UI
  --------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    const grid = document.getElementById("postsGrid");
    if (!grid) return;

    const cards = Array.from(grid.querySelectorAll(".post-item"));
    const searchInput = document.getElementById("blogSearch");
    const filterChips = document.querySelectorAll(".filter-chip");
    const noResults = document.getElementById("noResults");
    const resultCount = document.getElementById("resultCount");
    const pageLinks = document.querySelectorAll(".pagination-signal .page-link[data-page]");

    let activeCategory = "all";
    let searchTerm = "";

    function applyFilters() {
      let visibleCount = 0;
      cards.forEach((card) => {
        const cat = card.dataset.category;
        const title = card.dataset.title.toLowerCase();
        const matchesCategory = activeCategory === "all" || cat === activeCategory;
        const matchesSearch = title.includes(searchTerm.toLowerCase());
        const show = matchesCategory && matchesSearch;
        card.style.display = show ? "" : "none";
        if (show) visibleCount++;
      });
      if (noResults) noResults.classList.toggle("d-none", visibleCount !== 0);
      if (resultCount) resultCount.textContent = visibleCount;
    }

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        searchTerm = e.target.value.trim();
        applyFilters();
      });
    }

    filterChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        filterChips.forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        activeCategory = chip.dataset.category;
        applyFilters();
      });
    });

    pageLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        pageLinks.forEach((l) => l.closest(".page-item").classList.remove("active"));
        link.closest(".page-item").classList.add("active");
        window.scrollTo({ top: grid.offsetTop - 100, behavior: "smooth" });
      });
    });

    applyFilters();
  });

  /* ---------------------------------------------------------------------
     COMMENT FORM (frontend-only — prepend new comment)
  --------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("commentForm");
    const list = document.getElementById("commentList");
    if (!form || !list) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameInput = document.getElementById("commentName");
      const textInput = document.getElementById("commentText");
      const name = nameInput.value.trim();
      const text = textInput.value.trim();
      if (!name || !text) return;

      const initials = name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

      const wrapper = document.createElement("div");
      wrapper.className = "comment fade-up in-view";
      wrapper.innerHTML = `
        <div class="d-flex align-items-center justify-content-center flex-shrink-0"
             style="width:44px;height:44px;border-radius:50%;background:var(--accent-soft);color:var(--accent);font-weight:700;font-size:.85rem;">
          ${initials}
        </div>
        <div>
          <span class="name">${escapeHtml(name)}</span>
          <span class="time">· just now</span>
          <p>${escapeHtml(text)}</p>
          <a href="#" class="reply-btn">Reply</a>
        </div>`;
      list.prepend(wrapper);
      form.reset();

      const countEl = document.getElementById("commentCount");
      if (countEl) countEl.textContent = parseInt(countEl.textContent, 10) + 1;
    });
  });

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  /* ---------------------------------------------------------------------
     CONTACT + NEWSLETTER FORMS — client-side feedback only
  --------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("form[data-fake-submit]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const feedback = form.querySelector(".form-feedback");
        if (feedback) {
          feedback.classList.remove("d-none");
          setTimeout(() => feedback.classList.add("d-none"), 4000);
        }
        form.reset();
      });
    });
  });

  /* ---------------------------------------------------------------------
     Bootstrap form validation styling
  --------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".needs-validation").forEach((form) => {
      form.addEventListener(
        "submit",
        (event) => {
          if (!form.checkValidity()) {
            event.preventDefault();
            event.stopPropagation();
          }
          form.classList.add("was-validated");
        },
        false
      );
    });
  });
})();
