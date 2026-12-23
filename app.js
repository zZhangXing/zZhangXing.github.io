(() => {
  const header = document.getElementById("site-header");
  const progressBar = document.getElementById("scroll-progress");
  const toast = document.getElementById("copy-toast");
  const toggleAllBtn = document.getElementById("toggle-all-faq");
  const accordion = document.getElementById("faq-accordion");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let toastTimer = null;

  function syncScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (progressBar) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, y / scrollable)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
  }

  window.addEventListener("scroll", syncScroll, { passive: true });
  window.addEventListener("resize", syncScroll, { passive: true });
  syncScroll();

  /* Subtle pointer spotlight on work cards (desktop hover only) */
  if (!reducedMotion && window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll("[data-spotlight]").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--my", `${event.clientY - rect.top}px`);
      });
    });
  }

  /* Scroll-triggered reveal with immediate visibility fallback */
  const reveals = Array.from(document.querySelectorAll(".reveal"));
  if (!reducedMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -48px 0px", threshold: 0.06 }
    );

    reveals.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.92) {
        el.classList.add("will-animate");
        io.observe(el);
      }
    });
  }

  /* Active section highlight in sticky nav */
  const navLinks = Array.from(document.querySelectorAll("[data-nav]"));
  if ("IntersectionObserver" in window && navLinks.length) {
    const sectionMap = new Map(
      navLinks.map((link) => [link.getAttribute("data-nav"), link])
    );
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((l) => l.classList.remove("is-active"));
          const active = sectionMap.get(id);
          if (active) active.classList.add("is-active");
        });
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0 }
    );
    ["works", "experience", "faq", "contact"].forEach((id) => {
      const target = document.getElementById(id);
      if (target) navObserver.observe(target);
    });
  }

  /* Copy email with polite status toast */
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2200);
  }

  async function copyEmail(email) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
      } else {
        const helper = document.createElement("textarea");
        helper.value = email;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        document.body.removeChild(helper);
      }
      showToast("已复制邮箱：" + email);
    } catch {
      showToast("请手动复制邮箱：" + email);
    }
  }

  document.querySelectorAll("[data-email]").forEach((button) => {
    button.addEventListener("click", () => {
      const email = button.getAttribute("data-email");
      if (email) copyEmail(email);
    });
  });

  /* Accessible expand/collapse all accordion */
  if (toggleAllBtn && accordion) {
    const items = Array.from(accordion.querySelectorAll(":scope > details"));

    function syncToggleLabel() {
      const allOpen = items.length > 0 && items.every((item) => item.open);
      toggleAllBtn.setAttribute("aria-expanded", String(allOpen));
      toggleAllBtn.textContent = allOpen ? "全部收起" : "全部展开";
    }

    toggleAllBtn.addEventListener("click", () => {
      const shouldOpen = toggleAllBtn.getAttribute("aria-expanded") !== "true";
      items.forEach((item) => {
        item.open = shouldOpen;
      });
      syncToggleLabel();
    });

    accordion.addEventListener(
      "toggle",
      (event) => {
        if (event.target instanceof HTMLDetailsElement) {
          syncToggleLabel();
        }
      },
      { capture: true }
    );

    syncToggleLabel();
  }
})();
