/* ==========================================================================
   NEXORA — behaviour for the forum, account pages and CRM.
   Everything here is an enhancement: every form still works without it.
   ========================================================================== */
(function () {
  "use strict";

  var csrfMeta = document.querySelector('meta[name="csrf"]');
  var CSRF = csrfMeta ? csrfMeta.getAttribute("content") : "";

  /* Forms that ask first: <form data-confirm="Are you sure?"> */
  document.addEventListener("submit", function (e) {
    var f = e.target;
    var msg = f.getAttribute && f.getAttribute("data-confirm");
    if (msg && !window.confirm(msg)) e.preventDefault();
  }, true);

  /* Select-all checkbox: <input type="checkbox" data-check-all="posts[]"> */
  document.addEventListener("change", function (e) {
    var name = e.target.getAttribute && e.target.getAttribute("data-check-all");
    if (!name) return;
    var boxes = document.querySelectorAll('input[name="' + name + '"]');
    for (var i = 0; i < boxes.length; i++) boxes[i].checked = e.target.checked;
  });

  /* Copy a one-time password */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("[data-copy-btn]");
    if (!btn) return;
    var code = btn.parentNode.querySelector("[data-copy]");
    if (!code || !navigator.clipboard) return;
    navigator.clipboard.writeText(code.textContent.trim()).then(function () {
      btn.textContent = "Copied";
      setTimeout(function () { btn.textContent = "Copy"; }, 1600);
    });
  });

  /* AED fields: show thousands separators while typing */
  var money = document.querySelectorAll("[data-money]");
  for (var m = 0; m < money.length; m++) {
    money[m].addEventListener("input", function () {
      var digits = this.value.replace(/[^\d]/g, "");
      this.value = digits ? Number(digits).toLocaleString("en-US") : "";
    });
  }

  /* Lead form: "Why lost" only matters when the stage is Lost */
  var stageSel = document.querySelector("[data-lost-toggle]");
  var lostField = document.querySelector("[data-lost-field]");
  if (stageSel && lostField) {
    stageSel.addEventListener("change", function () { lostField.hidden = stageSel.value !== "lost"; });
  }

  /* Warn before leaving a lead form with unsaved edits */
  var leadForm = document.getElementById("lead-form-crm");
  if (leadForm) {
    var dirty = false;
    leadForm.addEventListener("input", function () { dirty = true; });
    leadForm.addEventListener("submit", function () { dirty = false; });
    window.addEventListener("beforeunload", function (e) { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
  }

  /* KPI numbers count up once */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) {
    var nums = document.querySelectorAll("[data-count]");
    for (var k = 0; k < nums.length; k++) (function (el) {
      var target = parseInt(el.getAttribute("data-count"), 10) || 0;
      if (target < 2 || !el.classList.contains("kpi-n")) return;
      var start = null;
      el.textContent = "0";
      function tick(ts) {
        if (!start) start = ts;
        var p = Math.min(1, (ts - start) / 700);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    })(nums[k]);
  }

  /* ----------------------------------------------------------------------
     Pipeline board: drag a card to another column, or use its menu.
     ---------------------------------------------------------------------- */
  var board = document.querySelector("[data-board]");
  if (!board) return;

  function recount() {
    var cols = board.querySelectorAll(".board-col");
    for (var i = 0; i < cols.length; i++) {
      cols[i].querySelector("[data-count]").textContent = cols[i].querySelectorAll(".board-card").length;
    }
  }

  function save(card, stage, from) {
    return fetch("crm/api.php", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", "X-CSRF-Token": CSRF },
      body: JSON.stringify({ action: "stage", id: card.getAttribute("data-id"), stage: stage })
    }).then(function (r) { return r.json(); }).then(function (out) {
      if (!out || !out.ok) throw new Error("save failed");
      var sel = card.querySelector("[data-move]");
      if (sel) sel.value = stage;
      card.classList.remove("is-saved"); void card.offsetWidth; card.classList.add("is-saved");
    }).catch(function () {
      from.appendChild(card);
      recount();
      window.alert("That didn't save. Check your connection and try again.");
    });
  }

  function moveTo(card, stage) {
    var from = card.parentNode;
    var col = board.querySelector('.board-col[data-stage="' + stage + '"] [data-dropzone]');
    if (!col || col === from) return;
    col.insertBefore(card, col.firstChild);
    recount();
    save(card, stage, from);
  }

  var dragging = null;
  board.addEventListener("dragstart", function (e) {
    var card = e.target.closest(".board-card");
    if (!card) return;
    dragging = card;
    card.classList.add("is-dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", card.getAttribute("data-id"));
  });
  board.addEventListener("dragend", function () {
    if (dragging) dragging.classList.remove("is-dragging");
    dragging = null;
    var over = board.querySelectorAll(".is-over");
    for (var i = 0; i < over.length; i++) over[i].classList.remove("is-over");
  });
  board.addEventListener("dragover", function (e) {
    var zone = e.target.closest("[data-dropzone]");
    if (!zone || !dragging) return;
    e.preventDefault();
    zone.classList.add("is-over");
  });
  board.addEventListener("dragleave", function (e) {
    var zone = e.target.closest("[data-dropzone]");
    if (zone && !zone.contains(e.relatedTarget)) zone.classList.remove("is-over");
  });
  board.addEventListener("drop", function (e) {
    var zone = e.target.closest("[data-dropzone]");
    if (!zone || !dragging) return;
    e.preventDefault();
    zone.classList.remove("is-over");
    moveTo(dragging, zone.closest(".board-col").getAttribute("data-stage"));
  });
  board.addEventListener("change", function (e) {
    if (!e.target.matches("[data-move]")) return;
    moveTo(e.target.closest(".board-card"), e.target.value);
  });
})();
