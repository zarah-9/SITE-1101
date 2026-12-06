const returnBanner = document.querySelector("[data-adventure04-return]");

if (returnBanner && new URLSearchParams(window.location.search).get("return") === "04") {
  returnBanner.hidden = false;
}
