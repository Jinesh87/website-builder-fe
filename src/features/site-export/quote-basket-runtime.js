/*
 * Quote basket on published pages of designs that have one (e.g. the Material Depot template). It keeps the design's
 * own markup and CSS: everything below is found by marks the design carries, and does nothing on sites without them.
 *
 * The basket is on when the shop turns it on (Shop → Settings → Quote basket; the site root carries
 * `data-wb-quote-basket="on"`). Then the shop's ask buttons (`data-wb-ask="price"`: price-on-request products, and
 * every product while the cart is off) and product cards (shop-design-hooks) add the product to the basket instead of
 * opening the one-product price form (product-ask-runtime.js).
 * - `data-wb-quote-count` (header): number of products in the basket. Its `data-wb-quote-add-label` is the wording
 *   of the ask buttons (default "Add to quote"); `data-wb-quote-link` marks links that hide while the basket is off.
 * - `data-wb-quote-toast`: the design's toast, shown after adding; its first <span> gets the message.
 * - `data-wb-quote-basket` (basket page): `-empty`, `-filled`, `-lines` with the line design `-line` (filled per
 *   product: `-image`, `-name`, `-link`, `-category`, `-spec` (field with a <label> and <select>), `-qty`, `-unit`,
 *   `-note`, `-remove`), `-total` and `-status`. `data-wb-quote-detail` = product page path (default /product).
 * - `data-wb-quote-summary` (request page): `-summary-list` with the line design `-summary-line` (`-name`,
 *   `-spec-text`, `-qty-text`, `-unit-text`), `-summary-edit`, `-summary-empty`.
 * - `<form data-wb-quote-form>`: the customer's details; `data-wb-quote-business` blocks show for business customers
 *   (radio named customerType). It posts to `<site>/quote-request` with the contact form's anti-bot proof, then shows
 *   `data-wb-quote-done` with the enquiry number in `data-wb-quote-reference` and the list in `-done-summary`.
 *
 * The basket is kept in this browser (localStorage, per website). Plain JS, no dependencies.
 */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.wbQuoteReady) return;
  window.wbQuoteReady = true;

  var FAILED = "Something went wrong. Please try again.";
  var $$ = function (selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  };
  function websiteId() {
    var site = document.querySelector(".wb-site");
    return (site && site.getAttribute("data-wb-shop-website")) || "";
  }
  function apiBase() {
    var meta = document.querySelector('meta[name="wb-api"]');
    var content = meta && meta.getAttribute("content");
    return content ? String(content).replace(/\/$/, "") : "/api";
  }
  function siteHref(path) {
    var match = (window.location.pathname || "/").match(/^\/live\/([^/]+)/);
    return match ? "/live/" + match[1] + (path === "/" ? "" : path) : path;
  }
  function enabled() {
    return !!document.querySelector('.wb-site[data-wb-quote-basket="on"]');
  }
  function key() {
    return "wb-quote:" + websiteId();
  }
  function items() {
    try {
      var list = JSON.parse(window.localStorage.getItem(key()) || "[]");
      return Array.isArray(list) ? list : [];
    } catch (_e) {
      return [];
    }
  }
  function save(list) {
    try {
      window.localStorage.setItem(key(), JSON.stringify(list));
    } catch (_e) {
      /* private mode */
    }
    showCount();
  }
  function showCount() {
    var n = items().length;
    $$("[data-wb-quote-count]").forEach(function (el) {
      el.textContent = String(n);
    });
  }
  var plural = function (n) {
    return n + (n === 1 ? " product" : " products");
  };

  var toastTimer;
  /** Shows the design's toast; `action` = { label, run } puts a button (e.g. Undo) in place of its link. */
  function toast(text, action) {
    var t = document.querySelector("[data-wb-quote-toast]");
    if (!t) return;
    var span = t.querySelector("span");
    if (span) span.textContent = text;
    var link = t.querySelector("a");
    var old = t.querySelector("[data-wb-quote-toast-action]");
    if (old) old.remove();
    if (link) link.hidden = !!action;
    if (action) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "link-button";
      b.setAttribute("data-wb-quote-toast-action", "");
      b.textContent = action.label;
      b.addEventListener("click", function () {
        t.hidden = true;
        action.run();
      });
      t.appendChild(b);
    }
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.hidden = true;
    }, 5000);
  }

  /**
   * Adds a product (the option may be left for the basket). `extra` = { quantity, unit, note } from a product page;
   * without it the quantity is 1.
   */
  function add(productId, variantId, name, quiet, extra) {
    if (!productId) return;
    var more = extra || {};
    var qty = Math.max(1, parseInt(more.quantity, 10) || 1);
    var list = items();
    var same = list.filter(function (i) {
      return i.productId === productId && (i.variantId || "") === (variantId || "") && !i.note && !more.note && (i.unit || "") === (more.unit || "");
    })[0];
    if (same) same.quantity += qty;
    else list.push({ productId: productId, variantId: variantId || "", quantity: qty, unit: more.unit || "", note: more.note || "" });
    save(list);
    if (!quiet) toast((name || "Product") + " added to your quote basket");
  }
  /** The quote basket page: the header's basket link, else /quote-basket. */
  function basketHref() {
    var link = document.querySelector("a[data-wb-quote-link][href]");
    return link ? link.getAttribute("href") : siteHref("/quote-basket");
  }
  window.wbQuote = { enabled: enabled, add: add, items: items, href: basketHref };

  // Price-on-request buttons add to the basket (capture: before product-ask-runtime.js opens its form).
  document.addEventListener(
    "click",
    function (event) {
      var button = event.target && event.target.closest ? event.target.closest('[data-wb-ask="price"]') : null;
      if (!button || !enabled() || button.hasAttribute("data-wb-ask-direct")) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      // `data-wb-quote-go` (Request quote): into the basket, then straight to the basket page.
      var go = button.hasAttribute("data-wb-quote-go");
      add(button.getAttribute("data-wb-product-id"), button.getAttribute("data-wb-variant-id"), button.getAttribute("data-wb-product-name"), go);
      if (go) window.location.href = basketHref();
    },
    true,
  );

  var loaded = {};
  /** Shop products of the basket, by id. */
  function load(ids) {
    var wanted = ids.filter(function (id) {
      return !loaded[id];
    });
    if (!wanted.length || !websiteId()) return Promise.resolve(loaded);
    var url = apiBase() + "/shop/" + encodeURIComponent(websiteId()) + "/auth/products?limit=50&ids=" + wanted.slice(0, 50).join(",");
    return fetch(url, { credentials: "include" })
      .then(function (r) {
        return r.ok ? r.json() : { products: [] };
      })
      .then(function (json) {
        (json.products || []).forEach(function (p) {
          loaded[p.id] = p;
        });
        return loaded;
      })
      .catch(function () {
        return loaded;
      });
  }
  /** Units from the product's "Unit of measurement" detail (e.g. "Bags, Tonnes"). */
  function units(product) {
    var row = (product.details || []).filter(function (d) {
      return /^unit/i.test(d.label || "");
    })[0];
    var list = row
      ? String(row.value)
          .split(/,|\/|\bor\b/)
          .map(function (u) {
            return u.trim();
          })
          .filter(Boolean)
      : [];
    return list.length ? list : ["Units"];
  }
  function specLabel(product) {
    var first = (product.variants || [])[0];
    var names = ((first && first.options) || []).map(function (o) {
      return o.name;
    });
    return names.length ? names.join(" / ") : "Specification";
  }
  function variantText(v) {
    var values = (v.options || []).map(function (o) {
      return o.value;
    });
    return values.length ? values.join(" / ") : v.name;
  }
  function choosesSpec(product) {
    return (product.variants || []).length > 1;
  }
  /** Basket lines whose product is still in the shop; one-option products get that option. */
  function lines(products) {
    var list = items().filter(function (i) {
      return products[i.productId];
    });
    list.forEach(function (i) {
      var p = products[i.productId];
      if (!choosesSpec(p) && p.variants && p.variants[0]) i.variantId = p.variants[0].id;
      var u = units(p);
      if (u.indexOf(i.unit) < 0) i.unit = u[0];
    });
    return list;
  }
  function specText(product, item) {
    if (!choosesSpec(product)) return "";
    var v = (product.variants || []).filter(function (x) {
      return x.id === item.variantId;
    })[0];
    return specLabel(product) + ": " + (v ? variantText(v) : "to be selected");
  }
  function setText(root, mark, value) {
    $$("[data-wb-quote-" + mark + "]", root).forEach(function (n) {
      n.textContent = value;
    });
  }

  // ---- Basket page ----
  var uid = 0;
  function basketPage(root) {
    var holder = root.querySelector("[data-wb-quote-lines]");
    var protoNode = root.querySelector("[data-wb-quote-line]");
    if (!holder || !protoNode) return;
    var proto = protoNode.cloneNode(true);
    var detail = (root.getAttribute("data-wb-quote-detail") || "/product").replace(/\/$/, "");
    var empty = root.querySelector("[data-wb-quote-empty]");
    var filled = root.querySelector("[data-wb-quote-filled]");

    function render() {
      load(
        items().map(function (i) {
          return i.productId;
        }),
      ).then(function (products) {
        var list = lines(products);
        save(list);
        holder.innerHTML = "";
        if (empty) empty.hidden = list.length > 0;
        if (filled) filled.hidden = list.length === 0;
        list.forEach(function (item, index) {
          holder.appendChild(line(products[item.productId], item, index));
        });
        var open = list.filter(function (i) {
          return choosesSpec(products[i.productId]) && !i.variantId;
        }).length;
        setText(root, "total", plural(list.length));
        setText(
          root,
          "status",
          open
            ? open + (open === 1 ? " product has" : " products have") + " a specification still to select. You can also leave it for the team to advise."
            : "All specifications are selected.",
        );
      });
    }
    function update(index, change, redraw) {
      var list = items();
      if (!list[index]) return;
      change(list[index]);
      save(list);
      if (redraw) render();
    }
    function line(product, item, index) {
      var c = proto.cloneNode(true);
      var href = siteHref(detail + "/" + product.slug);
      var image = (product.images && product.images[0]) || null;
      $$("[data-wb-quote-image]", c).forEach(function (img) {
        if (image) img.setAttribute("src", image.url);
        img.setAttribute("alt", "");
      });
      setText(c, "name", product.name);
      setText(c, "category", product.categoryName || "");
      $$("[data-wb-quote-link]", c).forEach(function (a) {
        a.setAttribute("href", href);
      });
      $$("label", c).forEach(function (label) {
        var control = label.parentNode.querySelector("select, input");
        if (!control) return;
        uid += 1;
        control.id = "wb-quote-" + uid;
        label.setAttribute("for", control.id);
      });
      $$("[data-wb-quote-spec]", c).forEach(function (field) {
        if (!choosesSpec(product)) return field.remove();
        var label = field.querySelector("label");
        if (label) label.textContent = specLabel(product);
        var select = field.querySelector("select");
        if (!select) return;
        select.innerHTML = "";
        select.appendChild(new Option("Select", ""));
        product.variants.forEach(function (v) {
          select.appendChild(new Option(variantText(v), v.id));
        });
        select.value = item.variantId || "";
        select.addEventListener("change", function () {
          update(index, function (i) {
            i.variantId = select.value;
          }, true);
        });
      });
      $$("[data-wb-quote-qty]", c).forEach(function (input) {
        input.value = String(item.quantity);
        input.addEventListener("change", function () {
          var q = Math.max(1, Math.round(Number(input.value)) || 1);
          input.value = String(q);
          update(index, function (i) {
            i.quantity = q;
          });
        });
      });
      $$("[data-wb-quote-unit]", c).forEach(function (select) {
        select.innerHTML = "";
        units(product).forEach(function (u) {
          select.appendChild(new Option(u, u));
        });
        select.value = item.unit;
        select.addEventListener("change", function () {
          update(index, function (i) {
            i.unit = select.value;
          });
        });
      });
      $$("[data-wb-quote-note]", c).forEach(function (input) {
        input.value = item.note || "";
        input.addEventListener("change", function () {
          update(index, function (i) {
            i.note = input.value.trim().slice(0, 300);
          });
        });
      });
      $$("[data-wb-quote-remove]", c).forEach(function (b) {
        b.addEventListener("click", function () {
          var list = items();
          var removed = list.splice(index, 1)[0];
          save(list);
          render();
          toast(product.name + " removed", {
            label: "Undo",
            run: function () {
              var again = items();
              again.splice(Math.min(index, again.length), 0, removed);
              save(again);
              render();
            },
          });
        });
      });
      return c;
    }
    render();
  }

  // ---- Request page: product summary and the form ----
  function summary(box) {
    var list = box.querySelector("[data-wb-quote-summary-list]");
    var protoNode = list && list.querySelector("[data-wb-quote-summary-line]");
    if (!list || !protoNode) return Promise.resolve();
    var proto = protoNode.cloneNode(true);
    return load(
      items().map(function (i) {
        return i.productId;
      }),
    ).then(function (products) {
      var rows = lines(products);
      // Keep what is shown (units, one-option products' option) for the request.
      save(rows);
      list.innerHTML = "";
      rows.forEach(function (item) {
        var p = products[item.productId];
        var c = proto.cloneNode(true);
        setText(c, "name", p.name);
        var spec = specText(p, item);
        setText(c, "spec-text", [spec, item.note].filter(Boolean).join(" · "));
        setText(c, "qty-text", Number(item.quantity).toLocaleString("en-IN"));
        setText(c, "unit-text", item.unit);
        list.appendChild(c);
      });
      list.hidden = rows.length === 0;
      $$("[data-wb-quote-summary-edit]", box).forEach(function (n) {
        n.hidden = rows.length === 0;
      });
      $$("[data-wb-quote-summary-empty]", box).forEach(function (n) {
        n.hidden = rows.length > 0;
      });
    });
  }

  function quoteForm(form) {
    var business = function () {
      var picked = form.querySelector('input[name="customerType"]:checked');
      var on = !picked || picked.value !== "Individual";
      $$("[data-wb-quote-business]", form).forEach(function (block) {
        block.hidden = !on;
        $$("input, select, textarea", block).forEach(function (control) {
          control.disabled = !on;
        });
      });
    };
    form.addEventListener("change", function (event) {
      if (event.target && event.target.name === "customerType") business();
    });
    business();

    var trap = document.createElement("input");
    trap.type = "text";
    trap.name = "_wb_hp";
    trap.tabIndex = -1;
    trap.autocomplete = "off";
    trap.setAttribute("aria-hidden", "true");
    trap.style.cssText = "position:absolute;left:-10000px;width:1px;height:1px;opacity:0";
    form.appendChild(trap);
    var status = document.createElement("p");
    status.setAttribute("role", "alert");
    status.style.cssText = "color:#b42318;font-weight:600;margin-top:12px";
    status.hidden = true;
    var send = form.querySelector('button[type="submit"], button:not([type])');
    if (send) send.parentNode.insertBefore(status, send.nextSibling);
    else form.appendChild(status);

    var contact = document.body && document.body.getAttribute("data-wb-contact");
    var guard = window.wbContactProof;
    if (guard && contact) guard.prime(contact);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!contact) return;
      var data = {};
      $$("input, select, textarea", form).forEach(function (control) {
        if (!control.name || control.disabled || control.type === "file") return;
        if ((control.type === "radio" || control.type === "checkbox") && !control.checked) return;
        data[control.name] = String(control.value || "").trim();
      });
      var list = items();
      data.items = list.map(function (i) {
        return { productId: i.productId, variantId: i.variantId || "", quantity: i.quantity, unit: i.unit || "", note: i.note || "" };
      });
      status.hidden = true;
      // Attached files (enquiry-files-runtime.js): checked now, sent once the request is saved.
      var files = window.wbEnquiryFiles;
      var fileProblem = files ? files.check(form) : null;
      if (fileProblem) {
        status.textContent = fileProblem;
        status.hidden = false;
        return;
      }
      if (form.querySelector('input[type="file"]') && files) {
        data.hasFiles = Array.prototype.some.call(form.querySelectorAll('input[type="file"]'), function (input) {
          return input.files && input.files.length > 0;
        });
      }
      var label = send ? send.textContent : "";
      if (send) {
        send.disabled = true;
        send.textContent = "Sending…";
      }
      var proof = guard ? guard.take(contact) : Promise.resolve(null);
      proof
        .then(function (token) {
          if (token) data._wb_pow = token;
          return fetch(contact.replace(/\/contact$/, "/quote-request"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          });
        })
        .then(function (response) {
          return response
            .json()
            .catch(function () {
              return {};
            })
            .then(function (result) {
              if (!response.ok) {
                var reason = typeof result.error === "string" ? result.error : result.error && result.error.message;
                throw new Error(reason || FAILED);
              }
              return result;
            });
        })
        .then(function (result) {
          if (!files || !result.uploadPass || !data.hasFiles) return { result: result };
          if (send) send.textContent = "Sending your files…";
          return files.send(contact, result.uploadPass, form).then(
            function () {
              return { result: result };
            },
            function (error) {
              return { result: result, fileError: (error && error.message) || "error" };
            },
          );
        })
        .then(function (sent) {
          done(form, sent.result.reference);
          save([]);
          if (sent.fileError) window.alert("Your request was sent, but the files could not be uploaded (" + sent.fileError + "). Please share them on WhatsApp or by email.");
        })
        .catch(function (error) {
          if (send) {
            send.disabled = false;
            send.textContent = label;
          }
          status.textContent = (error && error.message) || FAILED;
          status.hidden = false;
        });
    });
  }

  function done(form, reference) {
    var panel = document.querySelector("[data-wb-quote-done]");
    var list = document.querySelector("[data-wb-quote-summary-list]");
    var page = form.closest(".with-sidebar") || form;
    if (!panel) {
      page.textContent = "Thank you. Your request has been sent" + (reference ? " (" + reference + ")." : ".");
      return;
    }
    setText(panel, "reference", reference || "Sent");
    var box = panel.querySelector("[data-wb-quote-done-summary]");
    if (box && list && !list.hidden) {
      var copy = list.cloneNode(true);
      copy.removeAttribute("data-wb-quote-summary-list");
      box.appendChild(copy);
    }
    page.hidden = true;
    panel.hidden = false;
    if (panel.scrollIntoView) panel.scrollIntoView({ block: "start" });
  }

  function start() {
    if (!enabled()) {
      // Basket off: a visitor who opens the basket page sees it empty, never the design's sample lines.
      $$("[data-wb-quote-basket]").forEach(function (root) {
        var empty = root.querySelector("[data-wb-quote-empty]");
        var filled = root.querySelector("[data-wb-quote-filled]");
        if (empty) empty.hidden = false;
        if (filled) filled.hidden = true;
      });
      return;
    }
    showCount();
    var wording = document.querySelector("[data-wb-quote-add-label]");
    var label = (wording && wording.getAttribute("data-wb-quote-add-label")) || "Add to quote";
    $$('[data-wb-ask="price"]:not([data-wb-ask-direct]):not([data-wb-quote-go])').forEach(function (b) {
      b.textContent = label;
    });
    $$("[data-wb-quote-basket]").forEach(basketPage);
    $$("[data-wb-quote-summary]").forEach(summary);
    $$("form[data-wb-quote-form]").forEach(quoteForm);
    // Another tab changed the basket.
    window.addEventListener("storage", function (event) {
      if (event.key === key()) showCount();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
