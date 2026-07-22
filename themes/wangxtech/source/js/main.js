// 产品 tab 切换
document.querySelectorAll(".product-tabs button[data-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".product-tabs button").forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    document.querySelectorAll("[data-panel]").forEach((p) => {
      p.style.display = p.dataset.panel === btn.dataset.tab ? "" : "none";
    });
  });
});

// 移动端汉堡菜单
const menuTrigger = document.querySelector(".menu-trigger");
const mobileNav = document.querySelector(".mobile-nav");
if (menuTrigger && mobileNav) {
  menuTrigger.addEventListener("click", () => {
    mobileNav.classList.toggle("open");
  });
  mobileNav.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => mobileNav.classList.remove("open"));
  });
}
