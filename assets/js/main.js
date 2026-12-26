const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const read = (k) => {
  try {
    return localStorage.getItem("mk-" + k);
  } catch {
    return null;
  }
};
const save = (k, v) => {
  try {
    localStorage.setItem("mk-" + k, v);
  } catch {}
};

let lang = read("language") === "es" ? "es" : "en";
const page = document.body.dataset.page;
const labels = (a, b) => (lang === "es" ? b : a);
function menu(open) {
  $(".menu").setAttribute("aria-expanded", open);
  $(".menu").setAttribute(
    "aria-label",
    open ? labels("Close", "Cerrar") : labels("Menu", "Menú"),
  );
}
function filter(id) {
  const active = all("[data-filter]").find((a) => a.dataset.filter === id);
  all("[data-filter]").forEach((a) => a.removeAttribute("aria-current"));
  (active || $("[data-filter]")).setAttribute("aria-current", "true");
  $("#results h2").textContent = (active || $("[data-filter]")).textContent;
  $(".social").hidden = id !== "social-media";
  $(".archive").classList.toggle("filtered", !!active);
  all(".card").forEach(
    (el) =>
      (el.hidden = !!active && !el.dataset.groups.split(" ").includes(id)),
  );
}

function render(change = false) {
  const id = location.hash.slice(1),
    key = page;
  if (change) {
    translate();
    sync();
  }
  menu(false);
  if (key === "work") filter(id);
  const category =
    key === "work" && all("[data-filter]").some((a) => a.dataset.filter === id);
  if (category) {
    const r = $(".filters");
    r.scrollIntoView();
    if (!change) $("#results").focus({ preventScroll: true });
  } else if (id && document.getElementById(id)) {
    const el = document.getElementById(id);
    el.scrollIntoView();
    if (id === "main") el.focus({ preventScroll: true });
  } else if (!change && (key === "work" || !id)) window.scrollTo(0, 0);

  activeNav();
}
function activeNav() {
  const end =
    Math.ceil(scrollY + innerHeight) >=
    document.documentElement.scrollHeight - 1;
  let target = ["about", "experimental", "index"].includes(page)
    ? page
    : "work";
  const services = $("#services")?.getBoundingClientRect(),
    y = $("header").offsetHeight + 14;
  if (services && services.top <= y && services.bottom > y) target = "services";
  if (end) target = "contact";
  const idx = [
    "index",
    "work",
    "services",
    "about",
    "experimental",
    "contact",
  ].indexOf(target);
  all("#nav a").forEach((a, i) => {
    if (i === idx)
      a.setAttribute(
        "aria-current",
        target === "contact" || target === "services" ? "location" : "page",
      );
    else a.removeAttribute("aria-current");
  });
}
async function copyEmail(button) {
  const msg = button.nextElementSibling;
  try {
    await navigator.clipboard.writeText($(".email").textContent.trim());
    msg.textContent = button.dataset.ok;
  } catch {
    const selection = getSelection();
    selection.selectAllChildren($(".email"));
    msg.textContent = button.dataset.fail;
  }
}
function player(btn) {
  const same = btn.getAttribute("aria-pressed") === "true";
  $("iframe")?.remove();
  all(".load").forEach((b) => {
    b.setAttribute("aria-pressed", "false");
    b.textContent = labels("Load player", "Cargar reproductor");
  });
  if (same) return;
  btn.setAttribute("aria-pressed", "true");
  btn.textContent = labels("Close player", "Cerrar reproductor");
  const frame = document.createElement("iframe");
  frame.title = "SoundCloud · " + btn.dataset.name;
  frame.src =
    "https://w.soundcloud.com/player/?url=" +
    encodeURIComponent(btn.dataset.track) +
    "&color=%234840eb&auto_play=false&show_related=false&visual=false";
  btn.parentElement.append(frame);
}
document.addEventListener("click", (e) => {
  const btn = e.target.closest("button,a");
  if (!btn || !btn.matches(".menu")) menu(false);
  if (!btn) return;
  if (btn.matches(".menu")) menu(btn.getAttribute("aria-expanded") !== "true");
  if (btn.matches(".langs button")) {
    const y = scrollY;
    lang = btn.lang;
    save("language", lang);
    render(true);
    window.scrollTo(0, y);
    $(".langs [lang=" + lang + "]").focus({ preventScroll: true });
  }
  if (btn.matches(".card"))
    save(
      "filter",
      page === "work"
        ? $("[data-filter][aria-current]").dataset.filter.replace(/^all$/, "")
        : "",
    );
  if (btn.matches(".motion")) {
    paused = !paused;
    save("pause", paused ? "1" : "0");
    sync();
  }
  if (btn.matches(".copy")) copyEmail(btn);
  if (btn.matches(".art")) {
    $(".zoom img").src = btn.dataset.full;
    $(".zoom img").alt = btn.firstElementChild.alt;
    $("dialog p").textContent = btn.firstElementChild.alt;
    $("dialog").showModal();
    $("dialog").scrollTo(0, 0);
  }
  if (btn.matches(".close")) $("dialog").close();
  if (btn.matches(".zoom")) btn.classList.toggle("full");
  if (btn.matches(".load")) player(btn);
  if (
    btn.matches("a") &&
    btn.href === location.href &&
    !e.ctrlKey &&
    !e.metaKey
  ) {
    e.preventDefault();
    render();
  }
});
document.addEventListener("keydown", (e) => {
  if (
    e.key === "Escape" &&
    $(".menu").getAttribute("aria-expanded") === "true"
  ) {
    menu(false);
    $(".menu").focus();
  }
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest("header")) menu(false);
});
window.addEventListener("scroll", activeNav, { passive: true });
window.addEventListener("hashchange", () => render());
translate();
setupMotion();
const last = read("filter");
if (last)
  all(".return").forEach(
    (a) => (a.href = "work.html#" + encodeURIComponent(last)),
  );
$("dialog").onclose = () => {
  $(".zoom").classList.remove("full");
  $(".zoom img").removeAttribute("src");
};
render();
document.fonts.ready.then(() => {
  if (location.hash) render();
});
