(() => {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const menu = header.querySelector(".site-header__mobile-menu");
  const toggle = menu?.querySelector("summary");
  if (!toggle) return;
  const panel = document.getElementById(toggle.getAttribute("aria-controls"));
  if (!panel) return;
  const desktop = window.matchMedia("(min-width: 1024px)");
  const groups = [...panel.querySelectorAll("details")];

  function closeGroup(group) {
    if (!group.open) return;
    group.open = false;
    group.querySelector("summary").setAttribute("aria-expanded", "false");
  }

  function closeGroups(except) {
    groups.forEach((group) => {
      if (group !== except) closeGroup(group);
    });
  }

  function syncMenu() {
    toggle.setAttribute("aria-expanded", String(menu.open));
    toggle.setAttribute("aria-label", menu.open ? "Закрыть меню" : "Открыть меню");
    if (menu.open) panel.scrollTop = 0;
    else closeGroups();
  }

  function closeMenu() {
    if (!menu.open) return;
    menu.open = false;
    syncMenu();
  }

  groups.forEach((group) => {
    const summary = group.querySelector("summary");
    const sync = () => summary.setAttribute("aria-expanded", String(group.open));
    sync();
    group.addEventListener("toggle", () => {
      if (group.open) closeGroups(group);
      sync();
    });
  });

  menu.addEventListener("toggle", syncMenu);

  document.addEventListener("click", (event) => {
    if (!header.contains(event.target)) {
      closeMenu();
      if (desktop.matches) closeGroups();
    }
    else if (!event.target.closest("details") && desktop.matches) closeGroups();
  });

  document.addEventListener("focusin", (event) => {
    if (!header.contains(event.target)) closeMenu();
    if (desktop.matches) closeGroups(event.target.closest("details"));
  });

  header.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const group = groups.find((item) => item.open);
    if (group) {
      event.preventDefault();
      closeGroup(group);
      group.querySelector("summary").focus();
    } else if (menu.open) {
      event.preventDefault();
      closeMenu();
      toggle.focus();
    }
  });

  panel.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const mobileMenuOpen = menu.open;
    if (mobileMenuOpen && link.target === "_blank") toggle.focus();

    const url = new URL(link.href);
    const sameOrigin = url.origin === location.origin;
    const samePath = sameOrigin && url.pathname === location.pathname;
    const hashTarget = samePath && url.hash ? document.getElementById(url.hash.slice(1)) : null;

    // Close after the browser starts hash navigation. Closing first (overflow:hidden unlock)
    // was cancelling in-progress scroll-to-hash on mobile.
    requestAnimationFrame(() => {
      closeMenu();
      closeGroups();
      if (!hashTarget) return;
      hashTarget.scrollIntoView({ block: "start", behavior: "auto" });
      if (!hashTarget.hasAttribute("tabindex")) {
        hashTarget.setAttribute("tabindex", "-1");
        hashTarget.addEventListener("blur", () => hashTarget.removeAttribute("tabindex"), { once: true });
      }
      hashTarget.focus({ preventScroll: true });
    });
  });

  desktop.addEventListener("change", () => {
    const active = document.activeElement;
    const activeGroup = groups.find((item) => item.contains(active));
    closeMenu();
    closeGroups();
    if (!desktop.matches && panel.contains(active)) toggle.focus();
    else if (desktop.matches && active === toggle) header.querySelector(".site-header__nav a").focus();
    else if (desktop.matches && activeGroup) activeGroup.querySelector("summary").focus();
  });

  syncMenu();
  header.setAttribute("data-enhanced", "");
})();
