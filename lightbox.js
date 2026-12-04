// Floating image viewer. A link marked with data-lightbox opens its target in a dialog over the page.
// Links that share a data-lightbox value form a set and can be stepped through.
// Without script or without <dialog>, the link simply opens the image.
(() => {
  const dialog = document.getElementById("lightbox");
  if (!dialog || typeof dialog.showModal !== "function") return;

  const image = dialog.querySelector(".lightbox-image");
  const prev = dialog.querySelector(".lightbox-prev");
  const next = dialog.querySelector(".lightbox-next");
  let group = [];
  let index = 0;

  const show = (i) => {
    index = (i + group.length) % group.length;
    const link = group[index];
    const thumb = link.querySelector("img");
    const w = Number(link.dataset.w) || (thumb && thumb.naturalWidth) || 1200;
    const h = Number(link.dataset.h) || (thumb && thumb.naturalHeight) || 800;

    // The box is sized from the full image, so the picture does not jump when the full image arrives.
    image.style.aspectRatio = `${w} / ${h}`;
    image.style.width = `min(88vw, 960px, ${w}px, calc(82vh * ${w} / ${h}))`;
    image.alt = thumb ? thumb.alt : "";
    image.src = thumb ? thumb.currentSrc || thumb.src : link.href;

    if (thumb && link.href !== image.src) {
      const full = new Image();
      full.onload = () => {
        if (dialog.open && group[index] === link) image.src = full.src;
      };
      full.src = link.href;
    }
  };

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-lightbox]");
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    group = [...document.querySelectorAll(`a[data-lightbox="${link.dataset.lightbox}"]`)];
    prev.hidden = next.hidden = group.length < 2;
    show(group.indexOf(link));
    dialog.showModal();
  });

  prev.addEventListener("click", () => show(index - 1));
  next.addEventListener("click", () => show(index + 1));
  dialog.querySelector(".lightbox-close").addEventListener("click", () => dialog.close());

  // A click outside the picture lands on the dialog itself (its backdrop).
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("keydown", (event) => {
    if (group.length < 2) return;
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });

  dialog.addEventListener("close", () => image.removeAttribute("src"));
})();
