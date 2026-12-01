/**
 * Main Application Script (Bilingual: EN / FA & LTR / RTL)
 * Synced with latest fa.html & index.html
 */

(function () {
  "use strict";

  const isPersian = (document.documentElement.lang || "").toLowerCase().startsWith("fa");
  const isRTL =
    document.documentElement.getAttribute("dir") === "rtl" ||
    getComputedStyle(document.documentElement).direction === "rtl";

  function onWindowLoad(callback) {
    if (document.readyState === "complete") {
      callback();
    } else {
      window.addEventListener("load", callback);
    }
  }

  /* ------------------------------------------------------------
   * 1. Header Navigation & Accessibility (WCAG Keyboard + ARIA)
   * ------------------------------------------------------------ */
  function initHeader() {
    const header = document.getElementById("header");
    const headerToggleBtn = document.querySelector(".header-toggle");
    if (!header || !headerToggleBtn) return;

    function setHeaderState(show) {
      header.classList.toggle("header-show", show);
      headerToggleBtn.classList.toggle("bi-list", !show);
      headerToggleBtn.classList.toggle("bi-x", show);
      headerToggleBtn.setAttribute("aria-expanded", String(show));
    }

    headerToggleBtn.addEventListener("click", () => {
      setHeaderState(!header.classList.contains("header-show"));
    });

    document.querySelectorAll("#navmenu a").forEach((link) => {
      link.addEventListener("click", () => {
        if (header.classList.contains("header-show")) {
          setHeaderState(false);
        }
      });
    });

    document.querySelectorAll(".navmenu .toggle-dropdown").forEach((toggle) => {
      toggle.addEventListener("click", function (e) {
        e.preventDefault();
        this.parentNode.classList.toggle("active");
        if (this.parentNode.nextElementSibling) {
          this.parentNode.nextElementSibling.classList.toggle("dropdown-active");
        }
        e.stopImmediatePropagation();
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && header.classList.contains("header-show")) {
        setHeaderState(false);
        headerToggleBtn.focus();
      }
    });
  }

  /* ------------------------------------------------------------
   * 2. Preloader & Scroll-to-Top Button
   * ------------------------------------------------------------ */
  function initPreloaderAndScrollTop() {
    const preloader = document.querySelector("#preloader");
    if (preloader) {
      onWindowLoad(() => preloader.remove());
    }

    const scrollTop = document.querySelector(".scroll-top");
    if (!scrollTop) return;

    function toggleScrollTop() {
      scrollTop.classList.toggle("active", window.scrollY > 100);
    }

    scrollTop.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    onWindowLoad(toggleScrollTop);
    document.addEventListener("scroll", toggleScrollTop, { passive: true });
  }

  /* ------------------------------------------------------------
   * 3. AOS (Animate On Scroll) + Safety Net Observer
   * ------------------------------------------------------------ */
  let aosRefreshTimer = null;

  function scheduleAosRefresh() {
    if (typeof AOS === "undefined") return;
    clearTimeout(aosRefreshTimer);
    aosRefreshTimer = setTimeout(() => {
      AOS.refresh();
    }, 120);
  }

  function initAOS() {
    if (typeof AOS === "undefined" || document.documentElement.classList.contains("no-aos")) {
      return;
    }

    onWindowLoad(() => {
      AOS.init({
        duration: 600,
        easing: "ease-in-out",
        once: true,
        mirror: false,
        offset: 20
      });
    });

    const mainEl = document.querySelector("main");
    if (mainEl && "ResizeObserver" in window) {
      const mainResizeObserver = new ResizeObserver(scheduleAosRefresh);
      mainResizeObserver.observe(mainEl);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleAosRefresh);
    }

    if ("IntersectionObserver" in window) {
      const aosElements = document.querySelectorAll("[data-aos]");
      if (aosElements.length > 0) {
        const aosFallbackObserver = new IntersectionObserver(
          (entries, observer) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              const el = entry.target;
              setTimeout(() => {
                if (!el.classList.contains("aos-animate")) {
                  el.classList.add("aos-animate", "aos-force-visible");
                }
                observer.unobserve(el);
              }, 180);
            });
          },
          { threshold: 0.01 }
        );

        aosElements.forEach((el) => aosFallbackObserver.observe(el));
      }
    }
  }

  /* ------------------------------------------------------------
   * 4. Hero Typed.js, Box Height Observer & Visibility Pause
   * ------------------------------------------------------------ */
  function initHeroAndTyped() {
    const hero = document.getElementById("hero");
    const heroBox = document.querySelector("#hero .hero-box");
    const heroInner = document.querySelector("#hero .hero-box-inner");

    let heroTypedInstance = null;
    let isTypedPaused = false;
    let isHeroVisible = true;
    let boxObserver = null;

    const selectTyped = document.querySelector(".typed");
    if (selectTyped && typeof Typed === "function") {
      const rawItems = selectTyped.getAttribute("data-typed-items") || "";
      const typedStrings = rawItems
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      if (typedStrings.length > 0) {
        heroTypedInstance = new Typed(".typed", {
          strings: typedStrings,
          loop: true,
          typeSpeed: 100,
          backSpeed: 50,
          backDelay: 2000
        });

        if (document.hidden && typeof heroTypedInstance.stop === "function") {
          heroTypedInstance.stop();
          isTypedPaused = true;
        }
      }
    }

    const updateHeroBoxHeight = () => {
      if (!heroBox || !heroInner || !isHeroVisible || document.hidden) return;
      heroBox.style.height = heroInner.offsetHeight + "px";
    };

    if (heroBox && heroInner) {
      updateHeroBoxHeight();
      if ("ResizeObserver" in window) {
        boxObserver = new ResizeObserver(updateHeroBoxHeight);
        if (!document.hidden) {
          boxObserver.observe(heroInner);
        }
      }
    }

    if (!hero) return;

    const syncBannerState = () => {
      const shouldBeActive = isHeroVisible && !document.hidden;
      hero.classList.toggle("hero-paused", !shouldBeActive);

      if (shouldBeActive) {
        if (boxObserver && heroInner) {
          boxObserver.observe(heroInner);
          updateHeroBoxHeight();
        }
        if (heroTypedInstance && isTypedPaused && typeof heroTypedInstance.start === "function") {
          heroTypedInstance.start();
          isTypedPaused = false;
        }
      } else {
        if (boxObserver) {
          boxObserver.disconnect();
        }
        if (heroTypedInstance && !isTypedPaused && typeof heroTypedInstance.stop === "function") {
          heroTypedInstance.stop();
          isTypedPaused = true;
        }
      }
    };

    if ("IntersectionObserver" in window) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isHeroVisible = entry.isIntersecting;
            syncBannerState();
          });
        },
        { threshold: 0 }
      );
      heroObserver.observe(hero);
    }

    document.addEventListener("visibilitychange", syncBannerState);
  }

  /* ------------------------------------------------------------
   * 5. PureCounter, Skills Waypoint & GLightbox
   * ------------------------------------------------------------ */
  function initVendorWidgets() {
    if (typeof PureCounter === "function") {
      new PureCounter();
    }

    if (typeof Waypoint === "function") {
      document.querySelectorAll(".skills-animation").forEach((item) => {
        new Waypoint({
          element: item,
          offset: "80%",
          handler: function () {
            item.querySelectorAll(".progress .progress-bar").forEach((el) => {
              el.style.width = el.getAttribute("aria-valuenow") + "%";
            });
          }
        });
      });
    }

    if (typeof GLightbox === "function") {
      GLightbox({ selector: ".glightbox" });
    }
  }

  /* ------------------------------------------------------------
   * 6. Isotope Portfolio Layout (Auto LTR / RTL)
   * ------------------------------------------------------------ */
  function initIsotope() {
    if (typeof Isotope === "undefined" || typeof imagesLoaded === "undefined") return;

    document.querySelectorAll(".isotope-layout").forEach((isotopeItem) => {
      const container = isotopeItem.querySelector(".isotope-container");
      if (!container) return;

      const layout = isotopeItem.getAttribute("data-layout") ?? "masonry";
      const filter = isotopeItem.getAttribute("data-default-filter") ?? "*";
      const sort = isotopeItem.getAttribute("data-sort") ?? "original-order";

      let initIsotopeInstance = null;

      imagesLoaded(container, () => {
        initIsotopeInstance = new Isotope(container, {
          itemSelector: ".isotope-item",
          layoutMode: layout,
          filter: filter,
          sortBy: sort,
          originLeft: !isRTL
        });
        scheduleAosRefresh();
      });

      isotopeItem.querySelectorAll(".isotope-filters li").forEach((filterBtn) => {
        filterBtn.addEventListener("click", function () {
          const currentActive = isotopeItem.querySelector(".isotope-filters .filter-active");
          if (currentActive) currentActive.classList.remove("filter-active");
          this.classList.add("filter-active");

          if (initIsotopeInstance) {
            initIsotopeInstance.arrange({
              filter: this.getAttribute("data-filter")
            });
          }
          scheduleAosRefresh();
        });
      });
    });
  }

  /* ------------------------------------------------------------
   * 7. Swiper Sliders & News Section Autoplay Observer
   * ------------------------------------------------------------ */
  function initSwipers() {
    if (typeof Swiper === "undefined") return;

    onWindowLoad(() => {
      const newsSection = document.querySelector("#news");

      document.querySelectorAll(".init-swiper").forEach((swiperElement) => {
        const configEl = swiperElement.querySelector(".swiper-config");
        if (!configEl) return;

        const config = JSON.parse(configEl.innerHTML.trim());
        const swiperInstance =
          swiperElement.classList.contains("swiper-tab") && typeof initSwiperWithCustomPagination === "function"
            ? initSwiperWithCustomPagination(swiperElement, config)
            : new Swiper(swiperElement, config);

        if (newsSection && newsSection.contains(swiperElement) && "IntersectionObserver" in window) {
          const newsObserver = new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (!swiperInstance || !swiperInstance.autoplay) return;
                if (entry.isIntersecting) {
                  swiperInstance.params.autoplay.delay = 5000;
                  swiperInstance.autoplay.start();
                } else {
                  swiperInstance.autoplay.stop();
                }
              });
            },
            { threshold: 0.3 }
          );
          newsObserver.observe(newsSection);
        }
      });
    });
  }

  /* ------------------------------------------------------------
   * 8. Hash Scroll Correction & Navmenu Scrollspy
   * ------------------------------------------------------------ */
  function initNavigationHelpers() {
    onWindowLoad(() => {
      if (window.location.hash) {
        const section = document.querySelector(window.location.hash);
        if (section) {
          setTimeout(() => {
            const scrollMarginTop = parseInt(getComputedStyle(section).scrollMarginTop, 10) || 0;
            window.scrollTo({
              top: section.offsetTop - scrollMarginTop,
              behavior: "smooth"
            });
          }, 100);
        }
      }
    });

    const navmenuLinks = document.querySelectorAll(".navmenu a");
    if (navmenuLinks.length === 0) return;

    function navmenuScrollspy() {
      const position = window.scrollY + 200;
      navmenuLinks.forEach((link) => {
        if (!link.hash) return;
        const section = document.querySelector(link.hash);
        if (!section) return;

        if (position >= section.offsetTop && position <= section.offsetTop + section.offsetHeight) {
          document.querySelectorAll(".navmenu a.active").forEach((activeLink) => {
            activeLink.classList.remove("active");
          });
          link.classList.add("active");
        } else {
          link.classList.remove("active");
        }
      });
    }

    onWindowLoad(navmenuScrollspy);
    document.addEventListener("scroll", navmenuScrollspy, { passive: true });
  }

  /* ------------------------------------------------------------
   * 9. Contact Form Handler (Web3Forms - Bilingual EN / FA)
   * ------------------------------------------------------------ */
  function initContactForm() {
    const form = document.getElementById("contact-form");
    if (!form) return;

    const loadingDiv = document.getElementById("form-loading");
    const errorDiv = document.getElementById("form-error");
    const successDiv = document.getElementById("form-success");

    const messages = {
      genericError: isPersian
        ? "خطایی رخ داده است. لطفا مجدداً تلاش کنید."
        : "Something went wrong. Please try again.",
      networkError: isPersian
        ? "خطای شبکه. لطفا اتصال خود را بررسی کرده و مجدداً تلاش کنید."
        : "Network error. Please try again later."
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (loadingDiv) loadingDiv.style.display = "block";
      if (errorDiv) errorDiv.style.display = "none";
      if (successDiv) successDiv.style.display = "none";

      const formData = new FormData(form);
      const payload = JSON.stringify(Object.fromEntries(formData));

      try {
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: payload
        });

        const res = await response.json();
        if (loadingDiv) loadingDiv.style.display = "none";

        if (response.status === 200) {
          if (successDiv) successDiv.style.display = "block";
          form.reset();
        } else {
          if (errorDiv) {
            errorDiv.textContent = res.message || messages.genericError;
            errorDiv.style.display = "block";
          }
        }
      } catch (err) {
        if (loadingDiv) loadingDiv.style.display = "none";
        if (errorDiv) {
          errorDiv.textContent = messages.networkError;
          errorDiv.style.display = "block";
        }
      }
    });
  }
  
  
  /* ------------------------------------------------------------
   * 10. Copy BibTeX Button (Paper Detail Pages - EN / FA)
   * ------------------------------------------------------------ */
  function initCopyBibtex() {
    const copyBtn = document.getElementById("copy-bibtex-btn");
    const bibtexEl = document.getElementById("bibtex-entry");
    if (!copyBtn || !bibtexEl || !navigator.clipboard) return;

    const label = copyBtn.querySelector("span");
    const originalText = label ? label.textContent : "";
    const copiedText = isPersian ? "کپی شد!" : "Copied!";
    let resetTimer = null;

    copyBtn.addEventListener("click", () => {
      navigator.clipboard
        .writeText(bibtexEl.textContent)
        .then(() => {
          if (!label) return;
          clearTimeout(resetTimer);
          label.textContent = copiedText;
          resetTimer = setTimeout(() => {
            label.textContent = originalText;
          }, 2000);
        })
        .catch(() => {});
    });
  }

  /* ------------------------------------------------------------
   * 10. Visit Analytics Tracker (Cloudflare Primary + Supabase Fallback)
   * ------------------------------------------------------------ */
  function initVisitTracker() {
    if (
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" ||
      navigator.webdriver ||
      /bot|crawl|spider|google|lighthouse|headless/i.test(navigator.userAgent)
    ) {
      return;
    }

    const startTracking = () => {
      const visitData = {
        page: window.location.pathname,
        referrer: document.referrer || "Direct Visit",
        screen: `${window.screen.width}x${window.screen.height}`,
        language: navigator.language || "Unknown",
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString()
      };

      const primaryURL = "https://api.mehdirezapour.ir/visits.json";
      const fallbackURL = "https://wedtnvcmretvjgcgmblp.supabase.co/rest/v1/visits";
      const fallbackHeaders = {
        "Content-Type": "application/json",
        apikey:
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndlZHRudmNtcmV0dmpnY2dtYmxwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg3MjA5NjksImV4cCI6MjEwNDI5Njk2OX0.sf1PEWtHM-l8d_oaTA0zuKPqoMPQlRWCeM2FWmxXDh0",
        Authorization:
          "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndlZHRudmNtcmV0dmpnY2dtYmxwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg3MjA5NjksImV4cCI6MjEwNDI5Njk2OX0.sf1PEWtHM-l8d_oaTA0zuKPqoMPQlRWCeM2FWmxXDh0",
        Prefer: "return=minimal"
      };

      const primaryController = new AbortController();
      const primaryTimer = setTimeout(() => primaryController.abort(), 3500);

      fetch(primaryURL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(visitData),
        signal: primaryController.signal,
        keepalive: true
      })
        .then((res) => {
          clearTimeout(primaryTimer);
          if (!res.ok) throw new Error("Status: " + res.status);
        })
        .catch(() => {
          clearTimeout(primaryTimer);
          fetch(fallbackURL, {
            method: "POST",
            headers: fallbackHeaders,
            body: JSON.stringify(visitData),
            keepalive: true
          }).catch(() => {
            /* Silent fallback fail */
          });
        });
    };

    setTimeout(startTracking, 500);
  }

  /* ------------------------------------------------------------
   * Bootstrap All Modules
   * ------------------------------------------------------------ */
  function bootstrap() {
    initHeader();
    initPreloaderAndScrollTop();
    initAOS();
    initHeroAndTyped();
    initVendorWidgets();
    initIsotope();
    initSwipers();
    initNavigationHelpers();
    initContactForm();
	initCopyBibtex();
    initVisitTracker();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();