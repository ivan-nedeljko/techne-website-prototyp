/* TECHNE Website v12: Menü, Zeichen nur im Blickfeld, Raumgrafik */
(function () {
  "use strict";
  var W = document.documentElement;
  var ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Menü */
  var b = document.getElementById("burger"), n = document.getElementById("hauptnav");
  function menue(auf) {
    n.classList.toggle("offen", auf); b.classList.toggle("offen", auf);
    b.setAttribute("aria-expanded", auf); b.setAttribute("aria-label", auf ? "Menü schließen" : "Menü öffnen");
  }
  b.addEventListener("click", function () { menue(!n.classList.contains("offen")); });
  var gruppen = [].slice.call(document.querySelectorAll(".gruppe"));
  gruppen.forEach(function (g) {
    var k = g.querySelector(".gruppe-kopf");
    k.addEventListener("click", function () { k.setAttribute("aria-expanded", g.classList.toggle("offen")); });
  });
  addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (n.classList.contains("offen")) { menue(false); b.focus(); }
    gruppen.forEach(function (g) { g.classList.remove("offen"); g.querySelector(".gruppe-kopf").setAttribute("aria-expanded", "false"); });
    if (document.activeElement && document.activeElement.closest(".gruppe")) document.activeElement.blur();
  });

  /* Linie unter mittigen Titeln: so breit wie der Titel, auch wenn er umbricht */
  function linien() {
    [].forEach.call(document.querySelectorAll(".mitte .titel"), function (t) {
      t.style.width = "";
      var r = document.createRange(); r.selectNodeContents(t);
      var b = Math.ceil(r.getBoundingClientRect().width) + 2;
      if (r.getClientRects().length > 1) t.style.width = b + "px";
    });
  }
  linien(); addEventListener("resize", linien); addEventListener("load", linien);

  /* Sichtbar oder nicht */
  function beobachte(el, fn) {
    if (!("IntersectionObserver" in window)) { fn(true); return; }
    new IntersectionObserver(function (e) { fn(e[e.length - 1].isIntersecting); }).observe(el);
  }
  [].forEach.call(document.querySelectorAll(".zeichen"), function (z) {
    beobachte(z, function (s) { z.classList.toggle("ruht", !s); });
  });

  /* Raumgrafik: die fünf Punkte leuchten der Reihe nach auf, Zeiger oder Fingertipp hält einen fest */
  [].forEach.call(document.querySelectorAll("[data-raum]"), function (r) {
    var zeilen = [].slice.call(r.querySelectorAll(".punkte li")), i = 0, halt = false, da = false;
    function zeig(nr) {
      i = nr;
      [].forEach.call(r.querySelectorAll("[data-n]"), function (el) { el.classList.toggle("an", +el.getAttribute("data-n") === nr + 1); });
    }
    zeilen.forEach(function (z, k) {
      z.addEventListener("pointerenter", function () { halt = true; zeig(k); });
      z.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") halt = false; });
    });
    zeig(0);
    if (ruhig) return;
    beobachte(r, function (s) { da = s; });
    setInterval(function () { if (da && !halt && !document.hidden) zeig((i + 1) % zeilen.length); }, 3000);
  });

  /* nur Prototyp: Abstand umschalten */
  [].forEach.call(document.querySelectorAll("[data-setz]"), function (k) {
    k.addEventListener("click", function () {
      W.setAttribute("data-abstand", k.getAttribute("data-setz"));
      [].forEach.call(document.querySelectorAll("[data-setz]"), function (x) { x.setAttribute("aria-pressed", x === k); });
    });
  });
})();
