const menuBtn = document.querySelector(".menu-toggle");
const menu = document.querySelector(".nav-links");

if (menuBtn && menu) {
  const closeMenu = () => {
    menu.classList.remove("open");
    menuBtn.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  };

  menuBtn.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("open");
    menuBtn.classList.toggle("open", isOpen);
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  });

  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });

  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target) && !menuBtn.contains(e.target)) closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) closeMenu();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  function findTarget(hash) {
    if (!hash || hash === "#") return null;
    const id = hash.slice(1);
    return (
      document.getElementById(id) ||
      document.getElementById(id.replace(/^Nexora-/i, "")) ||
      document.getElementById("Nexora-" + id)
    );
  }

  const header = document.querySelector("header");
  const nav = document.querySelector(".topnav");
  const navLinks = document.querySelectorAll('.topnav a[href^="#"]');
  const headerHeight = () => (header ? header.offsetHeight : 0);

  /* ---------- 1. HEADER: mobile hamburger menu ---------- */
  if (nav) {
    const burger = document.createElement("button");
    burger.className = "nav-toggle";
    burger.type = "button";
    burger.setAttribute("aria-label", "Toggle menu");
    burger.setAttribute("aria-expanded", "false");
    burger.innerHTML = "<span></span><span></span><span></span>";
    nav.appendChild(burger);

    const closeMenu = () => {
      nav.classList.remove("nav-open");
      burger.setAttribute("aria-expanded", "false");
    };

    burger.addEventListener("click", () => {
      const open = nav.classList.toggle("nav-open");
      burger.setAttribute("aria-expanded", String(open));
    });

    // Close menu after tapping a link
    nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));

    // Close with Escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });

    // Reset when resizing back to desktop
    window.addEventListener("resize", () => {
      if (window.innerWidth > 768) closeMenu();
    });
  }

  /* ---------- 2. HEADER: shadow + shrink on scroll ---------- */
  function onScrollHeader() {
    if (!header) return;
    const scrolled = window.scrollY > 40;
    header.style.boxShadow = scrolled ? "0 2px 12px rgba(0,0,0,0.25)" : "none";
  }

  /* ---------- 3. ALL SECTIONS: smooth scroll to anchors ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const target = findTarget(link.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight();
      window.scrollTo({ top, behavior: "smooth" });
      history.replaceState(null, "", link.getAttribute("href"));
    });
  });

  /* ---------- 4. NAV: highlight the link of the section in view ---------- */
  const sectionMap = [];
  navLinks.forEach((link) => {
    const target = findTarget(link.getAttribute("href"));
    if (target) sectionMap.push({ link, target });
  });

  function highlightActiveLink() {
    const pos = window.scrollY + headerHeight() + 80;
    let current = null;
    sectionMap.forEach(({ link, target }) => {
      if (target.offsetTop <= pos) current = link;
    });
    navLinks.forEach((l) => l.classList.remove("active"));
    if (current) current.classList.add("active");
  }

  /* ---------- 5. ALL SECTIONS: fade-in on scroll ---------- */
  const revealEls = document.querySelectorAll(
    ".hero-content, .about-inner, .industries-inner, .insight-inner, .career-inner, .contact-inner"
  );

  if ("IntersectionObserver" in window) {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduceMotion) {
      revealEls.forEach((el) => {
        el.style.opacity = "0";
        el.style.transform = "translateY(30px)";
        el.style.transition = "opacity 0.7s ease, transform 0.7s ease";
      });

      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.style.opacity = "1";
              entry.target.style.transform = "translateY(0)";
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      revealEls.forEach((el) => observer.observe(el));
    }
  }

  /* ---------- 6. ABOUT: animated number counters ----------
     Usage in HTML:  <span class="counter" data-target="150">0</span>  */
  const counters = document.querySelectorAll(".counter");
  if (counters.length && "IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const goal = parseInt(el.dataset.target, 10) || 0;
          const duration = 1500;
          const start = performance.now();

          function tick(now) {
            const progress = Math.min((now - start) / duration, 1);
            el.textContent = Math.floor(progress * goal).toLocaleString();
            if (progress < 1) requestAnimationFrame(tick);
            else el.textContent = goal.toLocaleString();
          }
          requestAnimationFrame(tick);
          obs.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((c) => counterObserver.observe(c));
  }

  /* ---------- 7. INDUSTRIES / INSIGHT / CAREER: filter or accordion ----------
     Accordion usage in HTML:
       <div class="accordion-item">
         <button class="accordion-header">Title</button>
         <div class="accordion-body">Content</div>
       </div>                                                          */
  document.querySelectorAll(".accordion-header").forEach((btn) => {
    const body = btn.nextElementSibling;
    if (!body) return;
    body.style.maxHeight = "0";
    body.style.overflow = "hidden";
    body.style.transition = "max-height 0.35s ease";

    btn.addEventListener("click", () => {
      const isOpen = body.style.maxHeight !== "0px";
      body.style.maxHeight = isOpen ? "0px" : body.scrollHeight + "px";
      btn.classList.toggle("open", !isOpen);
    });
  });

  /* ---------- 8. CONTACT: form validation ---------- */
  const form = document.querySelector(".contact-form");

  if (form) {
    form.setAttribute("novalidate", "");

    const showError = (field, message) => {
      clearError(field);
      field.style.borderColor = "#e5484d";
      const msg = document.createElement("small");
      msg.className = "field-error";
      msg.textContent = message;
      msg.style.cssText = "color:#e5484d;display:block;margin-top:4px;font-size:0.8rem;";
      field.insertAdjacentElement("afterend", msg);
    };

    const clearError = (field) => {
      field.style.borderColor = "";
      const next = field.nextElementSibling;
      if (next && next.classList.contains("field-error")) next.remove();
    };

    const validateField = (field) => {
      const value = field.value.trim();
      const type = field.type;
      const name = (field.name || field.id || "").toLowerCase();

      if (field.hasAttribute("required") && !value) {
        showError(field, "This field is required.");
        return false;
      }
      if ((type === "email" || name.includes("email")) && value) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
          showError(field, "Please enter a valid email address.");
          return false;
        }
      }
      if ((type === "tel" || name.includes("phone")) && value) {
        if (!/^[+\d][\d\s()-]{6,}$/.test(value)) {
          showError(field, "Please enter a valid phone number.");
          return false;
        }
      }
      if (field.tagName === "TEXTAREA" && value && value.length < 10) {
        showError(field, "Message should be at least 10 characters.");
        return false;
      }
      clearError(field);
      return true;
    };

    const fields = form.querySelectorAll("input:not([type=submit]):not([type=hidden]), textarea, select");

    fields.forEach((f) => {
      f.addEventListener("blur", () => validateField(f));
      f.addEventListener("input", () => clearError(f));
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let allValid = true;
      fields.forEach((f) => {
        if (!validateField(f)) allValid = false;
      });

      if (!allValid) {
        const firstBad = form.querySelector(".field-error");
        if (firstBad) firstBad.previousElementSibling.focus();
        return;
      }

      // TODO: send data to your backend here, e.g. with fetch()
      // fetch("/api/contact", { method: "POST", body: new FormData(form) });

      const success = document.createElement("p");
      success.textContent = "Thank you! Your message has been sent. We'll be in touch soon.";
      success.style.cssText = "color:#2e9e5b;margin-top:12px;font-weight:600;";
      form.appendChild(success);
      form.reset();
      setTimeout(() => success.remove(), 6000);
    });
  }

  /* ---------- 9. BACK-TO-TOP button ---------- */
  const topBtn = document.createElement("button");
  topBtn.type = "button";
  topBtn.setAttribute("aria-label", "Back to top");
  topBtn.textContent = "↑";
  topBtn.style.cssText =
    "position:fixed;right:20px;bottom:20px;width:44px;height:44px;border:none;" +
    "border-radius:50%;background:#2563eb;color:#fff;font-size:20px;cursor:pointer;" +
    "box-shadow:0 4px 12px rgba(0,0,0,0.3);opacity:0;pointer-events:none;" +
    "transition:opacity 0.3s ease;z-index:999;";
  document.body.appendChild(topBtn);

  topBtn.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" })
  );

  function toggleTopBtn() {
    const show = window.scrollY > 400;
    topBtn.style.opacity = show ? "1" : "0";
    topBtn.style.pointerEvents = show ? "auto" : "none";
  }

  /* ---------- One scroll listener for everything ---------- */
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onScrollHeader();
      highlightActiveLink();
      toggleTopBtn();
      ticking = false;
    });
  });

  onScrollHeader();
  highlightActiveLink();
  toggleTopBtn();
});