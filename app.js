(() => {
  const config = window.ANGKOR_SITE;
  if (config) {
    const downloadLinks = [...document.querySelectorAll("[data-download]")];
    const versionLabels = [...document.querySelectorAll("[data-version]")];
    const sizeLabels = [...document.querySelectorAll("[data-size]")];

    downloadLinks.forEach(link => {
      link.href = config.releasePageUrl;
      link.removeAttribute("download");
    });

    async function loadLatestRelease() {
      try {
        const apiUrl = new URL(config.releaseApiUrl);
        apiUrl.searchParams.set("_", String(Date.now()));
        const response = await fetch(apiUrl, {
          cache: "no-store",
          headers: { Accept: "application/vnd.github+json" }
        });
        if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);

        const release = await response.json();
        const installers = (release.assets || []).filter(asset =>
          asset.name?.toLowerCase().includes("angkorclient") && asset.name?.toLowerCase().endsWith(".exe")
        );
        const installer = installers.find(asset => /setup|installer/i.test(asset.name)) || installers[0];
        if (!installer?.browser_download_url) throw new Error("No Windows installer in the latest release");

        const version = String(release.tag_name || release.name || "Latest").replace(/^v/i, "");
        const size = `${(installer.size / (1024 * 1024)).toFixed(1)} MB`;
        versionLabels.forEach(element => { element.textContent = version; });
        sizeLabels.forEach(element => { element.textContent = size; });
        downloadLinks.forEach(link => {
          link.href = installer.browser_download_url;
          link.setAttribute("aria-label", `Download AngKorClient ${version} for Windows`);
        });
      } catch (error) {
        // Keep the latest-release page as a useful fallback when the API is unavailable.
        versionLabels.forEach(element => { element.textContent = "Latest"; });
        sizeLabels.forEach(element => { element.textContent = "Installer on GitHub"; });
      }
    }

    loadLatestRelease();
  }

  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  const navLinks = [...document.querySelectorAll(".nav-link")];

  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    nav.classList.toggle("is-open", open);
  }

  toggle.addEventListener("click", () => {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  document.querySelector(".brand").addEventListener("click", () => setMenu(false));
  document.querySelector(".header-download").addEventListener("click", () => setMenu(false));
  navLinks.forEach(link => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("click", event => {
    if (!event.target.closest(".site-header")) setMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia("(min-width: 761px)").addEventListener("change", event => {
    if (event.matches) setMenu(false);
  });

  const sections = navLinks.map(link => document.querySelector(link.getAttribute("href")));
  let pendingFrame = false;
  function updateNavigation() {
    const threshold = document.querySelector(".site-header").offsetHeight + 55;
    let active = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= threshold) active = index;
    });
    if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      active = sections.length - 1;
    }
    navLinks.forEach((link, index) => {
      link.classList.toggle("is-active", index === active);
      if (index === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    pendingFrame = false;
  }
  window.addEventListener("scroll", () => {
    if (!pendingFrame) {
      pendingFrame = true;
      window.requestAnimationFrame(updateNavigation);
    }
  }, { passive: true });
  window.addEventListener("resize", updateNavigation);
  updateNavigation();

  const toast = document.querySelector(".toast");
  let toastTimer;
  function showToast(message, duration = 4000) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    if (duration) toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), duration);
  }

  document.querySelectorAll("[data-download]").forEach(link => {
    link.addEventListener("click", () => showToast("Opening the latest GitHub release."));
  });

  const showcaseTabs = [...document.querySelectorAll("[data-showcase-tab]")];
  const showcasePanels = [...document.querySelectorAll("[data-showcase-panel]")];
  function activateShowcaseTab(tab) {
    const selected = tab.dataset.showcaseTab;
    showcaseTabs.forEach(item => {
      const active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
      item.tabIndex = active ? 0 : -1;
    });
    showcasePanels.forEach(panel => {
      panel.hidden = panel.dataset.showcasePanel !== selected;
    });
  }
  showcaseTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateShowcaseTab(tab));
    tab.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const nextIndex = event.key === "Home" ? 0
        : event.key === "End" ? showcaseTabs.length - 1
        : (index + (event.key === "ArrowRight" ? 1 : showcaseTabs.length - 1)) % showcaseTabs.length;
      showcaseTabs[nextIndex].focus();
      activateShowcaseTab(showcaseTabs[nextIndex]);
    });
  });

  document.querySelector("#year").textContent = new Date().getFullYear();
})();
