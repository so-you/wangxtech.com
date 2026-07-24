// 产品 tab 切换
document.querySelectorAll(".product-tabs button[data-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".product-tabs button[data-tab]").forEach((b) => {
      const selected = b === btn;
      b.classList.toggle("selected", selected);
      b.setAttribute("aria-selected", String(selected));
    });
    document.querySelectorAll("[data-panel]").forEach((p) => {
      p.style.display = p.dataset.panel === btn.dataset.tab ? "" : "none";
    });
  });
});

// 移动端汉堡菜单
const menuTrigger = document.querySelector(".menu-trigger");
const mobileNav = document.querySelector(".mobile-nav");
const menuBackdrop = document.querySelector(".menu-backdrop");
if (menuTrigger && mobileNav) {
  const closeMenu = () => {
    mobileNav.classList.remove("open");
    menuBackdrop?.classList.remove("open");
    document.body.classList.remove("menu-open");
    menuTrigger.setAttribute("aria-expanded", "false");
    menuTrigger.setAttribute("aria-label", "打开菜单");
    mobileNav.setAttribute("aria-hidden", "true");
  };

  const openMenu = () => {
    mobileNav.classList.add("open");
    menuBackdrop?.classList.add("open");
    document.body.classList.add("menu-open");
    menuTrigger.setAttribute("aria-expanded", "true");
    menuTrigger.setAttribute("aria-label", "关闭菜单");
    mobileNav.setAttribute("aria-hidden", "false");
    mobileNav.querySelector("a")?.focus();
  };

  menuTrigger.addEventListener("click", () => {
    if (mobileNav.classList.contains("open")) closeMenu();
    else openMenu();
  });

  menuBackdrop?.addEventListener("click", closeMenu);
  mobileNav.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobileNav.classList.contains("open")) {
      closeMenu();
      menuTrigger.focus();
    }
  });
}
