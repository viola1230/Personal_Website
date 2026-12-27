// WordPress core supplies the media modal and admin controls.
document.getElementById("viola-form").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const row = button.closest("[data-row]");
  const list = button.closest("[data-list]");
  if (button.hasAttribute("data-add")) {
    const source = list.querySelector(":scope > template");
    const template = document.createElement("template");
    template.innerHTML = source.innerHTML.replaceAll(source.dataset.marker, "row_" + Date.now());
    for (const input of template.content.querySelectorAll("input:not([type=checkbox]),textarea"))
      input.value = "";
    for (const input of template.content.querySelectorAll("input[type=checkbox]"))
      input.checked = input.name.endsWith("[concept]");
    list.insertBefore(template.content, source);
  }
  if (button.hasAttribute("data-up") && row.previousElementSibling)
    list.insertBefore(row, row.previousElementSibling);
  if (button.hasAttribute("data-down") && row.nextElementSibling?.hasAttribute("data-row"))
    list.insertBefore(row.nextElementSibling, row);
  if (button.hasAttribute("data-remove")) row.remove();
  if (button.dataset.media) {
    const library = wp.media({ library: { type: button.dataset.media }, multiple: false });
    library.on("select", () => {
      button.closest("p").querySelector("input").value = library
        .state()
        .get("selection")
        .first()
        .get("url");
    });
    library.open();
  }
});
