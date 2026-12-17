/*
 * "Earn 45 points" under the price on published product pages, when the shop runs loyalty points.
 * Asks the shop's earning rate once per page (GET /api/shop/:id/loyalty/rule) and follows the size or
 * colour the shopper picks (the wishlist button carries the chosen option's price). Plain JS, no dependencies.
 */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.wbLoyaltyReady) return;
  window.wbLoyaltyReady = true;

  function apiBase() {
    var meta = document.querySelector('meta[name="wb-api"]');
    var content = meta && meta.getAttribute("content");
    return content ? String(content).replace(/\/$/, "") : "/api";
  }

  function websiteId() {
    var site = document.querySelector(".wb-site");
    return (site && site.getAttribute("data-wb-shop-website")) || "";
  }

  function pointsText(n) {
    return Number(n).toLocaleString("en-IN") + " point" + (n === 1 ? "" : "s");
  }

  function show(root, per100) {
    var price = root.querySelector("[data-wb-price]");
    if (!price || price.classList.contains("is-on-request")) return;
    var source = root.querySelector("[data-wb-wishlist-toggle][data-wb-price-paise]");
    var line = root.querySelector("[data-wb-points-earn]");
    if (!line) {
      line = document.createElement("p");
      line.className = "wb-product-points";
      line.setAttribute("data-wb-points-earn", "");
      var meta = price.closest(".wb-product-buy-meta") || price;
      meta.parentNode.insertBefore(line, meta.nextSibling);
    }
    function update() {
      var paise = Number((source && source.getAttribute("data-wb-price-paise")) || 0);
      var points = paise > 0 ? Math.floor((paise * per100) / 10000) : 0;
      line.hidden = points <= 0;
      line.textContent = points > 0 ? "Earn " + pointsText(points) + " when you buy this" : "";
    }
    update();
    if (source && window.MutationObserver) {
      new MutationObserver(update).observe(source, { attributes: true, attributeFilter: ["data-wb-price-paise"] });
    }
  }

  function start() {
    var roots = document.querySelectorAll("[data-wb-detail]");
    var id = websiteId();
    if (!roots.length || !id) return;
    fetch(apiBase() + "/shop/" + encodeURIComponent(id) + "/loyalty/rule", { credentials: "omit" })
      .then(function (response) {
        return response.ok ? response.json() : null;
      })
      .then(function (json) {
        var rule = json && json.loyalty;
        if (!rule || !rule.enabled || !(rule.earnPointsPer100 > 0)) return;
        roots.forEach(function (root) {
          show(root, rule.earnPointsPer100);
        });
      })
      .catch(function () {
        /* no points line */
      });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
