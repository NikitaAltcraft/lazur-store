/* ЛАЗУРЬ — интерактивность: корзина, фильтры, появление секций */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- тост ---------- */
  const toastEl = $("#toast");
  let toastTimer;
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2600);
  };

  /* ---------- хедер ---------- */
  const header = $("#header");
  const onScroll = () => header && header.classList.toggle("is-stuck", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- мобильное меню ---------- */
  const burger = $("#burger");
  const menu = $("#mobileMenu");
  const setMenu = (open) => {
    if (!burger || !menu) return;
    burger.setAttribute("aria-expanded", String(open));
    menu.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
  };
  burger?.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  $$("a", menu || document.createElement("div")).forEach((a) =>
    a.addEventListener("click", () => setMenu(false))
  );
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) setMenu(false);
  });

  /* ---------- корзина ---------- */
  const countEl = $("#cartCount");
  let cart = 0;
  const renderCart = () => {
    if (!countEl) return;
    countEl.textContent = String(cart);
    countEl.dataset.empty = String(cart === 0);
  };
  renderCart();

  $$("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => {
      cart += 1;
      renderCart();
      const label = btn.dataset.add || "Вещь";
      toast(`«${label}» в корзине · всего ${cart}`);
      btn.classList.add("is-added");
      btn.textContent = "Добавлено";
      setTimeout(() => {
        btn.classList.remove("is-added");
        btn.textContent = "В корзину";
      }, 1600);
    });
  });

  $$("[data-toast]").forEach((el) => {
    el.addEventListener("click", () => toast(el.dataset.toast));
  });

  /* ---------- фильтры каталога ---------- */
  const chips = $$(".chip");
  const cards = $$("#productGrid .card");
  const emptyState = $("#emptyState");

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const filter = chip.dataset.filter;
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));

      let visible = 0;
      cards.forEach((card) => {
        const show = filter === "all" || card.dataset.cat === filter;
        card.classList.toggle("is-hidden", !show);
        if (show) {
          visible += 1;
          card.classList.remove("in");
          // перезапуск анимации появления
          requestAnimationFrame(() => card.classList.add("in"));
        }
      });
      if (emptyState) emptyState.hidden = visible !== 0;
    });
  });

  /* ---------- появление при скролле ---------- */
  const revealTargets = $$("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("in"));
  }

  /* ---------- подписка ---------- */
  const form = $("#subForm");
  const hint = $("#subHint");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#email");
    const value = (input?.value || "").trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
    if (!valid) {
      hint?.classList.add("is-error");
      if (hint) hint.textContent = "Похоже, в адресе опечатка — проверьте, пожалуйста.";
      input?.focus();
      return;
    }
    hint?.classList.remove("is-error");
    if (hint) hint.textContent = "Готово! Первое письмо придёт в начале месяца.";
    form.reset();
    toast("Вы подписаны на письма ЛАЗУРИ");
  });

  /* ---------- год ---------- */
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
