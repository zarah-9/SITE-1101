/* Site-wide behavior: mobile navigation and image-slot loading. */

(function () {
  document.querySelectorAll("[data-year]").forEach((node) => { node.textContent = new Date().getFullYear(); });
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#site-nav");

  if (header && toggle && nav) {
    const setOpen = (open) => {
      header.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Close" : "Menu";
    };

    toggle.addEventListener("click", () => {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && header.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  document.querySelectorAll(".media-slot").forEach((slot) => {
    const image = slot.querySelector(".media-slot__image");
    const plate = slot.querySelector(".plate");
    if (!image || !plate) return;

    const showImage = () => {
      image.hidden = false;
      image.alt = image.dataset.alt || "";
      plate.hidden = true;
      slot.dataset.state = "ready";
    };

    const showPlaceholder = () => {
      image.hidden = true;
      image.alt = "";
      plate.hidden = false;
      slot.dataset.state = "missing";
    };

    image.addEventListener("load", () => {
      if (image.naturalWidth > 0) showImage();
      else showPlaceholder();
    });
    image.addEventListener("error", showPlaceholder);

    if (image.complete) {
      if (image.naturalWidth > 0) showImage();
      else showPlaceholder();
    }
  });

  const photoButtons = document.querySelectorAll("[data-lightbox]");
  if (photoButtons.length && typeof HTMLDialogElement !== "undefined") {
    const dialog = document.createElement("dialog");
    dialog.className = "photo-lightbox";
    dialog.setAttribute("aria-label", "Expanded photograph");
    dialog.innerHTML = '<form method="dialog"><button class="photo-lightbox__close" aria-label="Close expanded photograph">Close</button></form><figure><img alt=""><figcaption></figcaption></figure>';
    document.body.append(dialog);
    const lightboxImage = dialog.querySelector("img");
    const caption = dialog.querySelector("figcaption");

    photoButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const image = button.querySelector("img");
        if (!image) return;
        lightboxImage.src = button.dataset.src || image.currentSrc || image.src;
        lightboxImage.alt = image.alt;
        caption.textContent = button.closest("figure")?.querySelector("figcaption")?.textContent || image.alt;
        dialog.showModal();
      });
    });

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  }
})();
