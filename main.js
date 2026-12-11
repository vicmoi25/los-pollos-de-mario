/* =============================================================
   Los Pollos de Mario — main.js
   IIFE clásico (sin módulos). Todo el contenido vive en el HTML;
   este archivo solo añade: estado abierto/cerrado, chispas de
   brasa, revelados, pedido por WhatsApp y detalles de scroll.
   ============================================================= */
(function () {
  "use strict";

  var data = window.__BRAND__ || {};
  var WA = data.whatsapp || "51921809050";
  var HOURS = data.hours || { 0: [12, 22], 1: null, 2: [12, 22], 3: [12, 22], 4: [12, 22], 5: [12, 22], 6: [12, 22] };

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var escHTML = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var money = function (n) { return "S/ " + Number(n).toFixed(2); };
  var waLink = function (text) { return "https://wa.me/" + WA + (text ? "?text=" + encodeURIComponent(text) : ""); };
  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[" + name + "]", e); } }
  function debounce(fn, ms) { var t; return function () { clearTimeout(t); t = setTimeout(fn, ms); }; }

  /* ---------------------------------------------------------
     Estado abierto / cerrado (hora de Lima, UTC-5 sin DST)
     --------------------------------------------------------- */
  var DAY_NAMES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

  function limaNow() {
    var d = new Date(Date.now() - 5 * 3600 * 1000);
    return { day: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
  }
  function fmtHour(h) {
    if (h === 12) return "12 m.";
    if (h === 0 || h === 24) return "12 a. m.";
    return (h > 12 ? h - 12 : h) + (h >= 12 ? " p. m." : " a. m.");
  }

  function initStatus() {
    var pill = $("[data-status]");
    var shortEl = $("[data-status-short]");
    var longEl = $("[data-status-long]");
    var todayEl = $("[data-today]");

    function update() {
      var now = limaNow();
      var today = HOURS[now.day];
      var state, shortTxt, longTxt;

      if (today && now.min >= today[0] * 60 && now.min < today[1] * 60) {
        var left = today[1] * 60 - now.min;
        state = left <= 45 ? "is-soon" : "is-open";
        shortTxt = left <= 45 ? "Cierra pronto" : "Abierto";
        longTxt = (left <= 45 ? "Cierra pronto · " : "Abierto · hasta las ") + fmtHour(today[1]);
      } else {
        state = "is-closed";
        shortTxt = "Cerrado";
        if (today && now.min < today[0] * 60) {
          longTxt = "Cerrado · abrimos hoy " + fmtHour(today[0]);
        } else {
          for (var i = 1; i <= 7; i++) {
            var d = (now.day + i) % 7;
            if (HOURS[d]) {
              longTxt = "Cerrado · abrimos " + (i === 1 ? "mañana" : "el " + DAY_NAMES[d]) + " " + fmtHour(HOURS[d][0]);
              break;
            }
          }
        }
      }

      if (pill) {
        pill.classList.remove("is-open", "is-soon", "is-closed");
        pill.classList.add(state);
      }
      if (shortEl) shortEl.textContent = shortTxt;
      if (longEl) longEl.textContent = longTxt;
      if (todayEl) {
        todayEl.textContent = today
          ? "Hoy " + DAY_NAMES[now.day] + ": " + fmtHour(today[0]) + " – " + fmtHour(today[1])
          : "Hoy " + DAY_NAMES[now.day] + ": cerrado";
      }
      $$(".hours tr").forEach(function (tr) {
        tr.classList.toggle("is-today", Number(tr.getAttribute("data-day")) === now.day);
      });
    }
    update();
    setInterval(update, 60 * 1000);
  }

  /* ---------------------------------------------------------
     Nav sólido al hacer scroll + FAB de escritorio
     --------------------------------------------------------- */
  function initNav() {
    var nav = $("[data-nav]");
    var fab = $("[data-fab]");
    var hero = $(".hero");
    var ticking = false;
    function onScroll() {
      ticking = false;
      var y = window.scrollY || window.pageYOffset;
      if (nav) nav.classList.toggle("is-solid", y > 24);
      if (fab) {
        var limit = hero ? hero.offsetHeight * 0.65 : 400;
        fab.classList.toggle("is-shown", y > limit || document.documentElement.classList.contains("has-order"));
      }
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    onScroll();
  }

  /* ---------------------------------------------------------
     Revelado al entrar en pantalla (umbral bajo + red de seguridad)
     --------------------------------------------------------- */
  function initReveals() {
    var els = $$(".reveal:not([data-split])");
    if (!els.length) return;
    var show = function (el) { el.classList.add("is-visible"); };
    if (!("IntersectionObserver" in window)) { els.forEach(show); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -4% 0px" });
    els.forEach(function (el) { io.observe(el); });
    setTimeout(function () {
      $$(".reveal:not(.is-visible)").forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) show(el);
      });
    }, 6000);
  }

  /* ---------------------------------------------------------
     FIRMA: chispas de brasa subiendo en el hero (canvas 2D)
     --------------------------------------------------------- */
  function initEmbers() {
    var canvas = $("[data-embers]");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var hero = canvas.parentElement;
    var w = 0, h = 0, raf = 0, running = false, inView = true;
    var small = window.innerWidth < 960;
    var COUNT = reduced ? 16 : (small ? 46 : 86);
    var SPEED = reduced ? 0.5 : 1;

    // Sprite de brasa pre-renderizado (núcleo caliente + halo)
    var sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    var sctx = sprite.getContext("2d");
    var g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,240,200,1)");
    g.addColorStop(0.14, "rgba(255,190,96,.95)");
    g.addColorStop(0.4, "rgba(255,118,40,.32)");
    g.addColorStop(1, "rgba(255,90,30,0)");
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 64, 64);

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth; h = hero.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function focusX() {
      // Las chispas nacen bajo el arco de la foto
      var fig = $(".hero-figure .arch-wrap");
      if (!fig) return w * 0.5;
      var r = fig.getBoundingClientRect(), hr = hero.getBoundingClientRect();
      return r.left - hr.left + r.width / 2;
    }
    var fx = 0, spread = 0;
    function spawn(p, initial) {
      p.x = fx + (Math.random() - 0.5) * spread;
      p.y = initial ? Math.random() * h : h * (0.78 + Math.random() * 0.3);
      p.vy = -(0.35 + Math.random() * 0.95) * SPEED;
      p.vx = (Math.random() - 0.5) * 0.3 * SPEED;
      p.size = 3 + Math.random() * 7;
      p.life = 0;
      p.max = 220 + Math.random() * 380;
      p.ph = Math.random() * 6.28;
      p.fl = 0.03 + Math.random() * 0.07;
    }
    var parts = [];
    function setup() {
      resize();
      fx = focusX();
      spread = small ? w * 0.95 : Math.min(w * 0.5, 620);
      parts = [];
      for (var i = 0; i < COUNT; i++) {
        var p = {}; spawn(p, true); p.life = Math.random() * p.max; parts.push(p);
      }
    }
    function frame() {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.life++;
        p.ph += p.fl;
        p.x += p.vx + Math.sin(p.ph * 0.6) * 0.32 * SPEED;
        p.y += p.vy;
        var k = p.life / p.max;
        if (k >= 1 || p.y < -20) { spawn(p, false); continue; }
        var fade = k < 0.12 ? k / 0.12 : 1 - (k - 0.12) / 0.88;
        ctx.globalAlpha = Math.max(0, fade) * (0.55 + 0.45 * Math.sin(p.ph * 3));
        var s = p.size * (1 - k * 0.55);
        ctx.drawImage(sprite, p.x - s, p.y - s, s * 2, s * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      raf = requestAnimationFrame(frame);
    }
    function start() { if (running) return; running = true; raf = requestAnimationFrame(frame); }
    function stop() { running = false; cancelAnimationFrame(raf); }

    setup();
    var lastW = window.innerWidth;
    window.addEventListener("resize", debounce(function () {
      // En móvil, la barra del navegador cambia el alto: solo re-medimos
      if (window.innerWidth === lastW) { resize(); return; }
      lastW = window.innerWidth; small = lastW < 960; setup();
    }, 180));
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView && !document.hidden) start(); else stop();
      }, { threshold: 0 }).observe(hero);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else if (inView) start();
    });
    start();
  }

  /* ---------------------------------------------------------
     Contadores (4.6, 29)
     --------------------------------------------------------- */
  function initCounters() {
    var els = $$("[data-count-to]");
    if (!els.length || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target;
        var to = parseFloat(el.getAttribute("data-count-to"));
        var dec = parseInt(el.getAttribute("data-decimals") || "0", 10);
        var dur = 1400, t0 = performance.now();
        (function tick(t) {
          var k = Math.min(1, (t - t0) / dur);
          var eased = 1 - Math.pow(2, -10 * k);
          el.textContent = (to * (k === 1 ? 1 : eased)).toFixed(dec);
          if (k < 1) requestAnimationFrame(tick);
        })(t0);
      });
    }, { threshold: 0.2 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------
     Tilt 3D sutil + halo de brasa en las tarjetas de combo
     --------------------------------------------------------- */
  function initTilt() {
    if (!fineHover) return;
    $$("[data-tilt]").forEach(function (card) {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = "1";
      var MAX = 6;
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--ry", ((px - 0.5) * MAX * 2).toFixed(2) + "deg");
        card.style.setProperty("--rx", ((0.5 - py) * MAX * 2).toFixed(2) + "deg");
        card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      });
      card.addEventListener("mouseover", function (e) {
        if (!card.contains(e.relatedTarget)) card.classList.add("is-hover");
      });
      card.addEventListener("mouseout", function (e) {
        if (card.contains(e.relatedTarget)) return;
        card.classList.remove("is-hover");
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  /* ---------------------------------------------------------
     Carta: chip activo según la categoría en pantalla
     --------------------------------------------------------- */
  function initChips() {
    var bar = $("[data-chips]");
    var cats = $$("[data-cat]");
    if (!bar || !cats.length || !("IntersectionObserver" in window)) return;
    function activate(id) {
      $$(".chip", bar).forEach(function (c) {
        var on = c.getAttribute("data-chip") === id;
        c.classList.toggle("is-active", on);
        if (on) {
          var left = c.offsetLeft - (bar.clientWidth - c.offsetWidth) / 2;
          bar.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
        }
      });
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) activate(e.target.getAttribute("data-cat"));
      });
    }, { rootMargin: "-35% 0px -60% 0px", threshold: 0 });
    cats.forEach(function (c) { io.observe(c); });
  }

  /* ---------------------------------------------------------
     Pedido: + agrega, la hoja resume y WhatsApp lo recibe escrito
     --------------------------------------------------------- */
  function initOrder() {
    var KEY = "lpdm-pedido-v1";
    var sheet = $("[data-sheet]");
    var list = $("[data-sheet-list]");
    var empty = $("[data-sheet-empty]");
    var totalEl = $("[data-sheet-total]");
    var noteEl = $("[data-sheet-note]");
    var send = $("[data-sheet-send]");
    var toastEl = $("[data-toast]");
    var cart = load();
    var mode = "delivery";
    var upsellBox = $("[data-upsell]");
    var upsellList = $("[data-upsell-list]");
    /* Lo que más suma al ticket sin pensarlo: salsas, papas, un chaufa o la chapla, y la gaseosa */
    var UPSELL = ["salsa-verde-mario", "porcion-papas-nativas", "chaufa-especial-mario", "inca-kola", "aji-mario", "chapla-sandwich"];
    var dirEl = sheet ? $('input[name="direccion"]', sheet) : null;
    var nameEl = sheet ? $('input[name="nombre"]', sheet) : null;
    var toastTimer;

    function load() {
      try {
        var v = JSON.parse(localStorage.getItem(KEY) || "[]");
        return Array.isArray(v) ? v.filter(function (x) { return x && x.id && x.qty > 0; }) : [];
      } catch (e) { return []; }
    }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* modo privado */ } }
    function count() { return cart.reduce(function (s, x) { return s + x.qty; }, 0); }
    function total() { return cart.reduce(function (s, x) { return s + (x.price ? x.price * x.qty : 0); }, 0); }
    function unpriced() { return cart.some(function (x) { return !x.price; }); }

    function message() {
      var lines = cart.map(function (x) {
        return "• " + x.qty + " × " + x.name + (x.price ? " — " + money(x.price * x.qty) : " — precio por confirmar");
      });
      var t = "Subtotal: " + money(total()) + (unpriced() ? " + productos por confirmar" : "");
      var dir = dirEl && dirEl.value.trim();
      var nom = nameEl && nameEl.value.trim();
      var m = mode === "recojo"
        ? ["Entrega: recojo en tienda (Calle Alfonso Ugarte 220, Miraflores)"]
        : ["Entrega: delivery", dir ? "Dirección: " + dir : "Dirección: les comparto mi ubicación por aquí"];
      if (nom) m.push("A nombre de: " + nom);
      m.push(mode === "recojo" ? "¿En cuánto tiempo estaría listo para recoger?" : "¿Me confirman el total y la hora de llegada?");
      return ["Hola, Los Pollos de Mario. Quiero hacer este pedido:", ""].concat(lines, ["", t], m).join("\n");
    }

    function renderUpsell() {
      if (!upsellBox || !upsellList) return;
      var inCart = {};
      cart.forEach(function (x) { inCart[x.id] = true; });
      var picks = UPSELL.filter(function (id) { return !inCart[id] && $('[data-item][data-id="' + id + '"]'); }).slice(0, 4);
      upsellBox.hidden = !cart.length || !picks.length;
      upsellList.innerHTML = picks.map(function (id) {
        var host = $('[data-item][data-id="' + id + '"]');
        var p = host.getAttribute("data-price");
        return '<button type="button" class="upsell-chip" data-upsell-id="' + escHTML(id) + '">' +
          "<strong>+ " + escHTML(host.getAttribute("data-name")) + "</strong>" +
          "<small>" + (p ? money(parseFloat(p)) : "Precio en el chat") + "</small></button>";
      }).join("");
    }

    function itemFrom(el) {
      var host = el.closest("[data-item]");
      if (!host) return null;
      var p = host.getAttribute("data-price");
      return { id: host.getAttribute("data-id"), name: host.getAttribute("data-name"), price: p ? parseFloat(p) : null };
    }

    function render() {
      var n = count();
      document.documentElement.classList.toggle("has-order", n > 0);

      // Botones de pedido (dock, nav, fab)
      $$("[data-order-btn]").forEach(function (btn) {
        var label = $("[data-order-label]", btn);
        var badge = $("[data-order-count]", btn);
        var isFab = btn.hasAttribute("data-fab");
        if (label) {
          if (!label.dataset.base) label.dataset.base = label.textContent;
          label.textContent = n > 0 ? (isFab ? "Ver pedido · " + money(total()) : "Ver pedido") : label.dataset.base;
        }
        if (badge) { badge.hidden = n === 0; badge.textContent = n; }
        btn.setAttribute("aria-haspopup", n > 0 ? "dialog" : "false");
      });
      var fab = $("[data-fab]");
      if (fab && n > 0) fab.classList.add("is-shown");

      // Hoja
      if (!list) return;
      list.innerHTML = cart.map(function (x) {
        return '<li class="sheet-line" data-line-id="' + escHTML(x.id) + '">' +
          "<strong>" + escHTML(x.name) + "</strong>" +
          '<div class="qty">' +
            '<button type="button" data-dec aria-label="Quitar uno de ' + escHTML(x.name) + '"><svg class="i" aria-hidden="true"><use href="#i-minus"/></svg></button>' +
            "<output>" + x.qty + "</output>" +
            '<button type="button" data-inc aria-label="Agregar uno de ' + escHTML(x.name) + '"><svg class="i" aria-hidden="true"><use href="#i-plus"/></svg></button>' +
          "</div>" +
          '<span class="line-sub">' + (x.price ? money(x.price) + " c/u · " + money(x.price * x.qty) : "Precio por confirmar") + "</span>" +
        "</li>";
      }).join("");
      if (empty) empty.hidden = n > 0;
      renderUpsell();
      $$("[data-only-delivery]", sheet || document).forEach(function (el) { el.hidden = mode !== "delivery"; });
      if (totalEl) totalEl.textContent = money(total());
      if (noteEl) {
        noteEl.textContent = unpriced()
          ? "Lo que dice «por confirmar» te lo cotizamos en el mismo chat. Te confirmamos el total y la hora de entrega antes de preparar tu pedido."
          : "Te confirmamos el total y la hora de entrega en el chat, antes de preparar tu pedido.";
        /* Medios de pago: solo los que la página muestra para el local */
        if (mode === "recojo") noteEl.textContent += " Al recoger pagas con tarjeta de crédito, débito o pago sin contacto (NFC).";
      }
      if (send) {
        send.href = n > 0 ? waLink(message()) : waLink("Hola, Los Pollos de Mario. Quiero hacer un pedido.\n• Quiero: \n• Delivery o recojo: \n• Dirección (si es delivery): ");
        send.classList.toggle("is-disabled", n === 0);
      }
    }

    function add(it) {
      var found = cart.filter(function (x) { return x.id === it.id; })[0];
      if (found) found.qty++;
      else cart.push({ id: it.id, name: it.name, price: it.price, qty: 1 });
      save(); render();
      toast("Agregado: " + it.name);
      $$("[data-order-btn]").forEach(function (b) {
        b.classList.remove("is-bump"); void b.offsetWidth; b.classList.add("is-bump");
      });
    }
    function change(id, delta) {
      cart.forEach(function (x) { if (x.id === id) x.qty += delta; });
      cart = cart.filter(function (x) { return x.qty > 0; });
      save(); render();
      if (!cart.length) closeSheet();
    }

    function toast(msg) {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.classList.add("is-on");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 2200);
    }

    function openSheet() {
      if (!sheet) return;
      render();
      if (typeof sheet.showModal === "function") { if (!sheet.open) sheet.showModal(); }
      else sheet.setAttribute("open", "");
      document.documentElement.classList.add("sheet-open");
    }
    function closeSheet() {
      if (!sheet) return;
      if (typeof sheet.close === "function" && sheet.open) sheet.close();
      else sheet.removeAttribute("open");
      document.documentElement.classList.remove("sheet-open");
    }

    document.addEventListener("click", function (e) {
      var addBtn = e.target.closest("[data-add]");
      if (addBtn) {
        e.preventDefault();
        var it = itemFrom(addBtn);
        if (!it) return;
        /* «Pedir ahora»: lo agrega (una vez) y abre el pedido para elegir delivery o recojo */
        if (addBtn.hasAttribute("data-open")) {
          if (!cart.some(function (x) { return x.id === it.id; })) add(it);
          openSheet();
          return;
        }
        add(it);
        addBtn.classList.add("is-added");
        setTimeout(function () { addBtn.classList.remove("is-added"); }, 1100);
        return;
      }
      var orderBtn = e.target.closest("[data-order-btn]");
      if (orderBtn && count() > 0) { e.preventDefault(); openSheet(); return; }

      var up = e.target.closest("[data-upsell-id]");
      if (up) {
        var host = $('[data-item][data-id="' + up.getAttribute("data-upsell-id") + '"]');
        if (host) { var hp = host.getAttribute("data-price"); add({ id: host.getAttribute("data-id"), name: host.getAttribute("data-name"), price: hp ? parseFloat(hp) : null }); }
        return;
      }
      if (e.target.closest("[data-sheet-close]")) { closeSheet(); return; }
      if (e.target === sheet) { closeSheet(); return; }   // clic en el fondo
      var line = e.target.closest("[data-line-id]");
      if (line && e.target.closest("[data-inc]")) { change(line.getAttribute("data-line-id"), 1); return; }
      if (line && e.target.closest("[data-dec]")) { change(line.getAttribute("data-line-id"), -1); return; }
      if (e.target.closest("[data-sheet-clear]")) { cart = []; save(); render(); closeSheet(); return; }
      if (e.target.closest("[data-sheet-send]")) {
        if (!count()) { e.preventDefault(); return; }
        render();   // asegura que el enlace lleva el texto más reciente
      }
    });

    if (sheet) {
      sheet.addEventListener("close", function () { document.documentElement.classList.remove("sheet-open"); });
      $$('input[name="modo"]', sheet).forEach(function (r) {
        r.addEventListener("change", function () { if (r.checked) { mode = r.value; render(); } });
      });
      [dirEl, nameEl].forEach(function (el) { if (el) el.addEventListener("input", debounce(render, 250)); });
    }
    render();
  }

  /* ---------------------------------------------------------
     Scroll con GSAP: parallax suave + línea de la historia
     --------------------------------------------------------- */
  function initScrollFx() {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    var heroImg = $(".hero .arch-media img");
    if (heroImg) {
      gsap.to(heroImg, {
        yPercent: 5, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 }
      });
    }
    var line = $("[data-line]");
    if (line) {
      gsap.fromTo(line, { "--p": 0 }, {
        "--p": 1, ease: "none",
        scrollTrigger: { trigger: ".timeline", start: "top 82%", end: "bottom 55%", scrub: 0.5 }
      });
    }
    var num = $(".receta-num span");
    if (num) {
      gsap.fromTo(num, { yPercent: 8 }, {
        yPercent: -8, ease: "none",
        scrollTrigger: { trigger: ".receta", start: "top bottom", end: "bottom top", scrub: 0.6 }
      });
    }
    window.addEventListener("load", function () { ScrollTrigger.refresh(); });
  }

  function initYear() {
    var y = $("[data-year]");
    if (y) y.textContent = String(new Date().getFullYear());
  }

  /* ---------------------------------------------------------
     Arranque
     --------------------------------------------------------- */
  function boot() {
    safe(initStatus, "initStatus");
    safe(initNav, "initNav");
    safe(initReveals, "initReveals");
    safe(initEmbers, "initEmbers");
    safe(initCounters, "initCounters");
    safe(initTilt, "initTilt");
    safe(initChips, "initChips");
    safe(initOrder, "initOrder");
    safe(initScrollFx, "initScrollFx");
    safe(initYear, "initYear");
    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
