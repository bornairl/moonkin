// Each line maps to a text segment separated by a child element such as <br>.
function translate() {
  const dictionary = { ...copy, ...projects };
  const app = $("#app");
  document.documentElement.lang = lang;
  document.title = dictionary[app.dataset.title][lang];
  const desc = dictionary[app.dataset.description][lang];
  $("meta[name=description]").content = desc;
  $('meta[property="og:title"]').content = document.title;
  $('meta[property="og:description"]').content = desc;
  for (const el of all("[data-copy]")) {
    const parts = dictionary[el.dataset.copy][lang].split("\n");
    const nodes = [...el.childNodes].filter(
      (n) => n.nodeType === 3 && n.textContent.trim(),
    );
    nodes.forEach((n, i) => {
      if (parts[i] !== undefined)
        n.textContent = n.textContent.replace(/\S[\s\S]*\S|\S/, () => parts[i]);
    });
  }
  for (const el of all("*"))
    for (const attr of [...el.attributes]) {
      if (attr.name.startsWith("data-i18n-"))
        el.setAttribute(attr.name.slice(10), dictionary[attr.value][lang]);
    }
  all(".langs button").forEach((b) =>
    b.setAttribute("aria-pressed", b.lang === lang),
  );
}
