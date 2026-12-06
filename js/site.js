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

  const adventureRoutes = {
    "01": { href: "index.html?adventure=01#launch-meadow", label: "← Return to Adventure 01" },
    "02": { href: "projects.html?adventure=02#inventors-workshop", label: "← Return to Adventure 02" },
    "03": { href: "adventure-03.html?adventure=03#learning-lab", label: "← Return to Adventure 03" },
    "04": { href: "adventure-04.html?adventure=04&resume=04#missing-researcher", label: "← Return to Adventure 04" }
  };
  const params = new URLSearchParams(window.location.search);
  const activeAdventure = params.get("adventure");
  const returnAdventure = params.get("return");
  const adventureNumber = adventureRoutes[activeAdventure] ? activeAdventure : returnAdventure;

  if (adventureNumber && adventureRoutes[adventureNumber]) {
    const route = adventureRoutes[adventureNumber];
    document.querySelectorAll("a[href]").forEach((link) => {
      if (link.closest(".adventure-return-banner")) return;
      const destination = new URL(link.href, window.location.href);
      if (destination.origin !== window.location.origin) return;
      if (destination.pathname === window.location.pathname || destination.searchParams.has("adventure")) return;
      destination.searchParams.set("return", adventureNumber);
      if (adventureNumber === "04" && destination.pathname.endsWith("/resume.html")) {
        destination.searchParams.set("resume", "04");
      }
      link.href = destination.href;
    });

    if (returnAdventure && adventureRoutes[returnAdventure]) {
      const main = document.querySelector("main");
      const heading = main?.querySelector(".hero, .page-hero, .about-head, .resume-head, .projects-head");
      if (main && heading) {
        const banner = document.createElement("div");
        banner.className = "adventure-return-banner";
        const link = document.createElement("a");
        link.className = "button button--ghost";
        const returnUrl = new URL(route.href, window.location.href);
        returnUrl.searchParams.set("resume", adventureNumber);
        if (adventureNumber === "01" && params.has("discovery")) {
          returnUrl.searchParams.set("discovery", params.get("discovery"));
        }
        link.href = returnUrl.href;
        link.textContent = route.label;
        banner.append(link);
        heading.after(banner);
      }
    }
  }

  document.querySelectorAll("dialog a[href]").forEach((link) => {
    link.addEventListener("click", () => {
      const dialog = link.closest("dialog");
      if (dialog?.open) dialog.close();
    });
  });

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
