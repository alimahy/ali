/* ==========================================================================
   NEXORA REAL ESTATE — main.js
   1. Language toggle (EN / AR, with RTL)
   2. Mobile navigation
   3. Lead form — sent by JavaScript (fetch) into the Nexora CRM, with the
      Web3Forms relay and then a mailto + WhatsApp fallback if that fails.
   4. Slides — the deck presentation and the reveal animations.
   ========================================================================== */

/* --------------------------------------------------------------------------
   ▼▼▼  CONFIGURE THIS BLOCK BEFORE GOING LIVE  ▼▼▼

   Enquiries are saved into the Nexora CRM by api/lead.php (PHP, same site).
   Optional backup: if the CRM can't be reached, the form can relay through
   Web3Forms. Get a free key at https://web3forms.com (enter info@nexora-ea.com)
   and paste it below; leave the placeholder to skip the backup.
   -------------------------------------------------------------------------- */
var NEXORA_FORM = {
  // Enquiries go straight into the Nexora CRM through this endpoint (PHP, same site).
  crmEndpoint : "",
  // Optional second route if the CRM is unreachable (e.g. the site is opened as plain files).
  accessKey : "",
  endpoint  : "",
  primary   : "info@nexora-ea.com",
  cc        : "ceo@nexora-ea.com",
  subject   : "New website enquiry — nexora-ea.com",
  whatsapp  : "971543841476"
};
/* ▲▲▲  END CONFIG  ▲▲▲ */


/* ==========================================================================
   0. OPENING ANIMATION  (3 s, first page of a visit; decided in <head>)
   0.20  the whole logo — arches and "nxora" wordmark — draws itself as an
         extruded isometric outline (front, back, depth edges)
   2.05  the camera turns face-on and flies the outline into the home hero,
         landing exactly on the 3D logo; the green lifts from 2.45 s and the
         outline hands over to the solid mark · 3.00 done
   The outline is sampled from the real logo path (hidden .nx-src, copied from
   assets/img/mark.svg by build.py). On pages without the 3D hero it lands on
   the centre of the screen and fades.
   ========================================================================== */
(function () {
  var html = document.documentElement;
  var el = document.getElementById("nx-intro");
  if (!html.classList.contains("intro-on")) return;
  if (!el) {   // flag set but no intro on this page: release the page straight away
    html.classList.remove("intro-on");
    document.dispatchEvent(new Event("nx:intro-done"));
    return;
  }
  try { sessionStorage.setItem("nx-intro", "1"); } catch (e) {}

  var NS = "http://www.w3.org/2000/svg";
  var svg = el.querySelector(".nx-scene");
  var world = el.querySelector(".nx-world");
  var src = el.querySelector(".nx-src");

  // --- the logo as 3D outlines (logo units: the mark is 187.94 x 150.3) -----
  var LW = 187.94, LH = 150.3, CX = LW / 2, CY = LH / 2;
  var DEPTH = 18;                                  // matches the hero's extrusion (16 + bevel)
  var contours = [];
  (src.getAttribute("d") || "").split(/(?=M)/).forEach(function (part) {
    var p = document.createElementNS(NS, "path");
    p.setAttribute("d", part);
    svg.appendChild(p);
    var len = 0;
    try { len = p.getTotalLength(); } catch (e) {}
    if (len > 3) {
      var n = Math.max(16, Math.round(len / 1.4)), pts = [];
      for (var i = 0; i <= n; i++) {
        var q = p.getPointAtLength(len * i / n);
        pts.push([q.x - CX, CY - q.y]);           // x, up
      }
      contours.push(pts);
    }
    svg.removeChild(p);
  });

  // --- camera ---------------------------------------------------------------
  var portrait = window.innerWidth < window.innerHeight;
  var ISO_A = Math.PI / 4, ISO_B = Math.asin(Math.tan(Math.PI / 6));
  var start = { a: ISO_A, b: ISO_B, s: portrait ? 2.3 : 1.9, x: 500, y: portrait ? 320 : 330 };
  function project(p, cam) {
    var ca = Math.cos(cam.a), sa = Math.sin(cam.a);
    var xr = p[0] * ca - p[1] * sa, depth = p[0] * sa + p[1] * ca;
    return [cam.x + cam.s * xr, cam.y + cam.s * (-p[2] * Math.cos(cam.b) - depth * Math.sin(cam.b))];
  }

  var shapes = [];
  function add(cls, pts, close, delay) {
    var path = document.createElementNS(NS, "path");
    path.setAttribute("class", cls);
    path.setAttribute("pathLength", "1");
    path.style.setProperty("--d", delay);
    world.appendChild(path);
    shapes.push({ el: path, pts: pts, close: close });
  }
  var f = -DEPTH / 2, b = DEPTH / 2;
  contours.forEach(function (c, n) {
    add("nx-back", c.map(function (q) { return [q[0], b, q[1]]; }), true, n);
    for (var j = 0; j < 6; j++) {
      var q = c[Math.floor(j * c.length / 6)];
      add("nx-edge", [[q[0], f, q[1]], [q[0], b, q[1]]], false, n);
    }
    add("nx-front", c.map(function (q) { return [q[0], f, q[1]]; }), true, n);
  });
  function draw(cam) {
    for (var s = 0; s < shapes.length; s++) {
      var pts = shapes[s].pts, out = "";
      for (var j = 0; j < pts.length; j++) {
        var q = project(pts[j], cam);
        out += (j ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1);
      }
      shapes[s].el.setAttribute("d", shapes[s].close ? out + "Z" : out);
    }
  }
  draw(start);

  // Where the hero's 3D logo is, in SVG units. hero3d.js fits the mark to 2.55 of the
  // 3.215 units its camera sees vertically (fov 30 at distance 6) → 0.793 of the box.
  function landing() {
    var m = svg.getScreenCTM(), stage = document.querySelector(".hero-3d");
    if (!m) return { a: 0, b: 0, s: 0.5, x: 500, y: 350 };
    var pt = svg.createSVGPoint(), r, pxPerUnit;
    if (stage && stage.getBoundingClientRect().height) {
      r = stage.getBoundingClientRect();
      pxPerUnit = 0.793 * r.height / LW;
      pt.x = r.left + r.width / 2; pt.y = r.top + r.height / 2;
    } else {
      pxPerUnit = Math.min(innerWidth, innerHeight) * 0.35 / LW;
      pt.x = innerWidth / 2; pt.y = innerHeight / 2;
    }
    var o = pt.matrixTransform(m.inverse());
    return { a: 0, b: 0.08, s: pxPerUnit / m.a, x: o.x, y: o.y };
  }

  // --- the camera move ------------------------------------------------------
  var T0 = performance.now(), MOVE_AT = 2050, MOVE_FOR = 700, CLEAR_AT = 2450, FADE_AT = 2700, FADE_FOR = 300;
  var ended = false, raf, end, cleared = false;
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function lerp(p, q, t) { return p + (q - p) * t; }
  function frame(now) {
    if (ended) return;
    var t = now - T0;
    if (t >= MOVE_AT) {
      end = end || landing();
      var m = ease(Math.min(1, (t - MOVE_AT) / MOVE_FOR));
      draw({ a: lerp(start.a, end.a, m), b: lerp(start.b, end.b, m), s: lerp(start.s, end.s, m),
             x: lerp(start.x, end.x, m), y: lerp(start.y, end.y, m) });
    }
    if (t >= CLEAR_AT && !cleared) { cleared = true; el.classList.add("is-clear"); }
    if (t >= FADE_AT) world.style.opacity = String(Math.max(0, 1 - (t - FADE_AT) / FADE_FOR));
    if (t < FADE_AT + FADE_FOR) raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  function finish() {
    if (ended) return;
    ended = true;
    cancelAnimationFrame(raf);
    el.classList.add("is-out");
    html.classList.remove("intro-on");
    document.dispatchEvent(new Event("nx:intro-done"));
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 600);
  }
  var timer = setTimeout(finish, 3000);
  el.addEventListener("click", function () { clearTimeout(timer); finish(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { clearTimeout(timer); finish(); } });
})();


(function () {
  "use strict";

  /* ======================================================================
     1. LANGUAGE
     ====================================================================== */
  var STORE_KEY = "nexora-lang";
  var html = document.documentElement;

  function readStored() {
    try { return window.localStorage.getItem(STORE_KEY); } catch (e) { return null; }
  }
  function writeStored(v) {
    try { window.localStorage.setItem(STORE_KEY, v); } catch (e) { /* private mode */ }
  }

  function applyLang(lang) {
    var isAr = lang === "ar";

    html.setAttribute("lang", isAr ? "ar" : "en");
    html.setAttribute("dir", isAr ? "rtl" : "ltr");

    // Text content
    var nodes = document.querySelectorAll("[data-en]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var val = isAr ? el.getAttribute("data-ar") : el.getAttribute("data-en");
      if (val === null) continue;
      if (el.tagName === "TITLE") { document.title = val; }
      else if (el.tagName === "META") { el.setAttribute("content", val); }
      else { el.innerHTML = val; }
    }

    // Placeholders
    var ph = document.querySelectorAll("[data-en-ph]");
    for (var j = 0; j < ph.length; j++) {
      var p = ph[j];
      var pv = isAr ? p.getAttribute("data-ar-ph") : p.getAttribute("data-en-ph");
      if (pv !== null) p.setAttribute("placeholder", pv);
    }

    // Aria labels
    var al = document.querySelectorAll("[data-en-aria]");
    for (var k = 0; k < al.length; k++) {
      var a = al[k];
      var av = isAr ? a.getAttribute("data-ar-aria") : a.getAttribute("data-en-aria");
      if (av !== null) a.setAttribute("aria-label", av);
    }

    // Image alt text
    var alts = document.querySelectorAll("[data-en-alt]");
    for (var q = 0; q < alts.length; q++) {
      var av2 = alts[q].getAttribute(isAr ? "data-ar-alt" : "data-en-alt");
      if (av2 !== null) alts[q].setAttribute("alt", av2);
    }

    // The globe button: its small badge and label name the language you can switch TO
    var btns = document.querySelectorAll(".lang-toggle");
    for (var m = 0; m < btns.length; m++) {
      var code = btns[m].querySelector(".lang-code");
      if (code) code.textContent = isAr ? "EN" : "ع";
      else btns[m].textContent = isAr ? "EN" : "العربية";
      btns[m].setAttribute("aria-label", isAr ? "Switch to English" : "التبديل إلى العربية");
      btns[m].setAttribute("title", isAr ? "English" : "العربية");
    }

    writeStored(lang);
  }

  // Apply saved / browser language as early as possible
  var initial = readStored();
  if (!initial) {
    initial = (navigator.language || "en").toLowerCase().indexOf("ar") === 0 ? "ar" : "en";
  }
  applyLang(initial);

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest(".lang-toggle") : null;
    if (!t) return;
    e.preventDefault();
    applyLang(html.getAttribute("lang") === "ar" ? "en" : "ar");
  });


  /* ======================================================================
     2. MOBILE NAVIGATION
     ====================================================================== */
  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav");

  if (navToggle && nav) {
    if (window.matchMedia("(max-width: 900px)").matches) nav.hidden = true;

    navToggle.addEventListener("click", function () {
      var open = !nav.hidden;
      nav.hidden = open;
      navToggle.setAttribute("aria-expanded", String(!open));
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) nav.hidden = false;
      else if (navToggle.getAttribute("aria-expanded") !== "true") nav.hidden = true;
    });
  }


  /* ======================================================================
     3. LEAD FORM
     ====================================================================== */
  var form = document.getElementById("lead-form");
  if (!form) return;

  /* --- three steps: what it's about → a few words → how to reach you ---
     Picking a topic moves on by itself. Without JS every step shows at once. */
  var steps   = [].slice.call(form.querySelectorAll(".form-step"));
  var countEl = form.querySelector(".steps-count");
  var barEl   = form.querySelector(".steps-bar i");
  var msgBox  = document.getElementById("f-message");
  var errBox  = document.getElementById("form-error");
  var stepNow = 1;
  form.classList.add("is-stepped");

  function picked() { return form.querySelector("input[name='reason_field']:checked"); }
  function isAr() { return html.getAttribute("lang") === "ar"; }

  function applyReasonHint() {
    var opt = picked();
    var hint = opt ? opt.getAttribute(isAr() ? "data-hint-ar" : "data-hint-en") : null;
    if (msgBox) msgBox.setAttribute("placeholder", hint || msgBox.getAttribute(isAr() ? "data-ar-ph" : "data-en-ph"));
  }

  function showStep(n, focus) {
    stepNow = n;
    steps.forEach(function (st) {
      var on = +st.getAttribute("data-step") === n;
      st.classList.toggle("is-current", on);
      st.disabled = !on;            // keeps hidden steps out of the tab order
    });
    if (countEl) countEl.textContent = isAr() ? ("الخطوة " + n + " من " + steps.length) : ("Step " + n + " of " + steps.length);
    if (barEl) barEl.style.width = (n / steps.length * 100) + "%";
    if (errBox) errBox.hidden = true;
    if (focus) {
      var cur = steps[n - 1], f = cur && cur.querySelector(n === 1 ? "input:checked, input" : "textarea, input[type='text']");
      if (f) f.focus({ preventScroll: true });
    }
  }

  /* --- step 3: check the number and the email as they are typed ---
     Same rules as the server (app/bootstrap.php phone_normalize), which checks again. */
  var ccSel = form.cc_field, phoneIn = form.phone_field, emailIn = form.email_field;
  var phoneMsg = document.getElementById("phone-check"), emailMsg = document.getElementById("email-check");
  var startedAt = 0;
  form.addEventListener("focusin", function () { if (!startedAt) startedAt = Date.now(); });

  function t2(en, ar) { return isAr() ? ar : en; }
  function isFake(d) {
    var uniq = {}; for (var i = 0; i < d.length; i++) uniq[d[i]] = 1;
    return Object.keys(uniq).length <= 2 || "01234567890".indexOf(d) !== -1 || "98765432109".indexOf(d) !== -1;
  }
  function group(d) {
    var sizes = { 7: [3, 4], 8: [4, 4], 9: [3, 3, 3], 10: [3, 3, 4], 11: [3, 4, 4] }[d.length], out = [], i = 0;
    if (!sizes) return d.replace(/(\d{3})(?=\d)/g, "$1 ");
    sizes.forEach(function (n) { out.push(d.substr(i, n)); i += n; });
    return out.join(" ");
  }
  function checkPhone() {
    var raw = phoneIn.value.trim();
    if (!raw) return { ok: true, val: "" };
    if (/[a-z]/i.test(raw)) return { ok: false, err: t2("Use digits only.", "استخدم الأرقام فقط.") };
    var d = raw.replace(/[\s\-().\/]/g, ""), opt = ccSel.options[ccSel.selectedIndex], cc = ccSel.value, intl = false;
    if (d.charAt(0) === "+") { d = d.slice(1); intl = true; } else if (d.indexOf("00") === 0) { d = d.slice(2); intl = true; }
    if (!/^\d+$/.test(d)) return { ok: false, err: t2("Use digits only.", "استخدم الأرقام فقط.") };
    if (intl || cc === "") {
      var hit = null;
      for (var i = 0; i < ccSel.options.length; i++) {
        var c = ccSel.options[i].value;
        if (c && d.indexOf(c) === 0) { hit = ccSel.options[i]; break; }
      }
      if (hit) { opt = hit; cc = hit.value; d = d.slice(cc.length); }
      else {
        if (cc === "" && !intl) return { ok: false, err: t2("Start with + and the country code, e.g. +34 612 345 678.", "ابدأ بـ + ورمز الدولة، مثل ‎+34 612 345 678‎.") };
        return d.length >= 8 && d.length <= 15 && !isFake(d) ? { ok: true, val: "+" + d }
          : { ok: false, err: t2("That doesn't look like a full international number.", "لا يبدو هذا رقمًا دوليًا كاملًا.") };
      }
    } else if (d.indexOf(cc) === 0 && d.length > +opt.getAttribute("data-max")) {
      d = d.slice(cc.length);
    }
    d = d.replace(/^0+/, "");
    if (isFake(d)) return { ok: false, err: t2("Please enter your real number.", "يرجى إدخال رقمك الحقيقي.") };
    if (cc === "971") {
      if (/^5[024568]\d{7}$/.test(d)) return { ok: true, val: "+971 " + d.slice(0, 2) + " " + d.slice(2, 5) + " " + d.slice(5) };
      if (/^[234679]\d{7}$/.test(d)) return { ok: true, val: "+971 " + d[0] + " " + d.slice(1, 4) + " " + d.slice(4) };
      return { ok: false, err: d.charAt(0) === "5"
        ? t2("UAE mobiles start with 050, 052, 054, 055, 056 or 058 and have 10 digits, e.g. 050 123 4567.", "أرقام الجوال في الإمارات تبدأ بـ 050 أو 052 أو 054 أو 055 أو 056 أو 058 وتتكون من ١٠ أرقام، مثل 050 123 4567.")
        : t2("Check the number: a UAE mobile looks like 050 123 4567.", "تحقّق من الرقم: رقم الجوال الإماراتي يكون مثل 050 123 4567.") };
    }
    var mn = +opt.getAttribute("data-min"), mx = +opt.getAttribute("data-max");
    if (d.length < mn || d.length > mx) {
      var n = mn === mx ? String(mn) : mn + "–" + mx;
      return { ok: false, err: t2("Numbers for " + opt.getAttribute("data-en").replace(/ \+\d+$/, "") + " have " + n + " digits after +" + cc + ".",
                                  "أرقام " + opt.getAttribute("data-ar").replace(/ \+\d+$/, "") + " تتكون من " + n + " أرقام بعد ‎+" + cc + "‎.") };
    }
    return { ok: true, val: "+" + cc + " " + group(d) };
  }

  var TYPOS = { "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gamil.com": "gmail.com", "gmail.co": "gmail.com", "gmail.con": "gmail.com",
    "hotmial.com": "hotmail.com", "hotmai.com": "hotmail.com", "hotmail.co": "hotmail.com", "yaho.com": "yahoo.com", "yahooo.com": "yahoo.com",
    "outlok.com": "outlook.com", "outloo.com": "outlook.com", "iclod.com": "icloud.com" };
  function checkEmail() {
    var v = emailIn.value.trim().toLowerCase();
    if (!v) return { ok: true, val: "" };
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(v)) return { ok: false, err: t2("Check the email: it should look like name@example.com.", "تحقّق من البريد: يجب أن يكون مثل name@example.com.") };
    var dom = v.split("@")[1];
    return { ok: true, val: v, fix: TYPOS[dom] ? v.split("@")[0] + "@" + TYPOS[dom] : (/\.con$/.test(dom) ? v.replace(/\.con$/, ".com") : "") };
  }

  function note(el, kind, text) {
    if (!el) return;
    el.hidden = !text;
    el.className = "field-check" + (kind ? " is-" + kind : "");
    el.textContent = text || "";
  }
  function showPhone(final) {
    var r = checkPhone();
    phoneIn.setAttribute("aria-invalid", r.ok ? "false" : "true");
    if (!phoneIn.value.trim()) note(phoneMsg, "", "");
    else if (r.ok) note(phoneMsg, "ok", t2("We'll reply on " + r.val, "سنردّ على ‎" + r.val + "‎"));
    else if (final || phoneIn.dataset.touched) note(phoneMsg, "err", r.err);
    return r;
  }
  function showEmail() {
    var r = checkEmail();
    emailIn.setAttribute("aria-invalid", r.ok ? "false" : "true");
    if (!emailIn.value.trim()) note(emailMsg, "", "");
    else if (!r.ok) note(emailMsg, "err", r.err);
    else if (r.fix) {
      note(emailMsg, "warn", "");
      emailMsg.innerHTML = "";
      emailMsg.appendChild(document.createTextNode(t2("Did you mean ", "هل تقصد ")));
      var b = document.createElement("button");
      b.type = "button"; b.className = "linklike"; b.textContent = r.fix;
      b.addEventListener("click", function () { emailIn.value = r.fix; showEmail(); });
      emailMsg.appendChild(b);
      emailMsg.appendChild(document.createTextNode("?"));
    } else note(emailMsg, "", "");
    return r;
  }
  if (phoneIn) {
    phoneIn.addEventListener("blur", function () { if (phoneIn.value.trim()) phoneIn.dataset.touched = "1"; showPhone(); });
    phoneIn.addEventListener("input", function () { showPhone(); });
    ccSel.addEventListener("change", function () {
      phoneIn.placeholder = ccSel.value === "971" ? "50 123 4567" : (ccSel.value === "" ? "+34 612 345 678" : t2("number without the country code", "الرقم بدون رمز الدولة"));
      showPhone();
    });
    emailIn.addEventListener("blur", showEmail);
    emailIn.addEventListener("input", function () { if (emailMsg && !emailMsg.hidden) showEmail(); });
  }

  // a tap or click on a topic moves on; keyboard users pick with arrows/space, then Enter
  form.addEventListener("change", function (e) { if (e.target.name === "reason_field") applyReasonHint(); });
  form.addEventListener("pointerup", function (e) {
    var p = e.target.closest ? e.target.closest(".form-step[data-step='1'] .pick") : null;
    if (p) setTimeout(function () { if (picked()) showStep(2, true); }, 200);
  });
  form.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".step-next, .step-back") : null;
    if (!b) return;
    showStep(stepNow + (b.classList.contains("step-next") ? 1 : -1), true);
  });
  // Enter in the details box moves on rather than submitting half a form
  form.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && stepNow < steps.length && e.target.tagName !== "TEXTAREA") { e.preventDefault(); showStep(stepNow + 1, true); }
  });

  // "Ask about this" links and hero chips: jump to the form with that topic chosen.
  document.addEventListener("click", function (e) {
    var chip = e.target.closest ? e.target.closest("[data-reason]") : null;
    if (!chip) return;
    var r = form.querySelector("input[name='reason_field'][value='" + chip.getAttribute("data-reason") + "']") ||
            form.querySelector("input[name='reason_field'][value='other']");
    if (r) { r.checked = true; applyReasonHint(); showStep(2, false); }
    setTimeout(function () { if (msgBox) msgBox.focus({ preventScroll: true }); }, 700);
  });
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest(".lang-toggle")) setTimeout(function () { applyReasonHint(); showStep(stepNow); }, 0);
  });
  applyReasonHint();
  showStep(1);

  var statusBox = document.getElementById("form-status");
  var submitBtn = form.querySelector("button[type='submit']");

  var MSG = {
    sending : { en: "Sending…", ar: "جارٍ الإرسال…" },
    ok      : {
      en: "This is a demo, so nothing was sent.",
      ar: "دي نسخة تجريبية، ومفيش حاجة اتبعتت."
    },
    err     : {
      en: "That didn't send. WhatsApp us on +971 54 384 1476 and we'll pick it up there.",
      ar: "لم تُرسل الرسالة. راسلنا على واتساب ‎+971 54 384 1476‎ ونكمل من هناك."
    },
    notconf : {
      en: "The form isn't connected to a mailbox yet. Please WhatsApp us on +971 54 384 1476.",
      ar: "النموذج غير موصول بصندوق بريد بعد. يرجى مراسلتنا على واتساب ‎+971 54 384 1476‎."
    },
    button  : { en: "Send", ar: "إرسال" }
  };

  function lang() { return html.getAttribute("lang") === "ar" ? "ar" : "en"; }

  function say(kind, key, extraHTML) {
    if (!statusBox) return;
    statusBox.hidden = false;
    statusBox.className = "form-status " + (kind ? "is-" + kind : "");
    statusBox.innerHTML = MSG[key][lang()] + (extraHTML || "");
    statusBox.setAttribute("role", kind === "err" ? "alert" : "status");
  }

  function fallbackLinks(data) {
    var body =
      "Reason: " + data.reason + "\n" +
      "Name: " + data.name + "\n" +
      "Contact: " + data.contact + "\n" +
      "In the UAE: " + data.in_uae + "\n\n" +
      data.message;

    var mailto = "mailto:" + NEXORA_FORM.primary +
      "?cc=" + encodeURIComponent(NEXORA_FORM.cc) +
      "&subject=" + encodeURIComponent(NEXORA_FORM.subject) +
      "&body=" + encodeURIComponent(body);

    var wa = "https://wa.me/" + NEXORA_FORM.whatsapp +
      "?text=" + encodeURIComponent(body);

    return '<span style="display:block;margin-top:12px">' +
      '<a href="' + wa + '" target="_blank" rel="noopener">WhatsApp</a>' +
      ' &nbsp;·&nbsp; ' +
      '<a href="' + mailto + '">Email</a></span>';
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    // Honeypot — bots fill hidden fields, people don't.
    if (form.querySelector("[name='botcheck']") && form.querySelector("[name='botcheck']").value) return;

    var opt = picked();
    if (!opt) { showStep(1, true); return; }
    var ph = showPhone(true), em = showEmail();
    var data = {
      reason  : opt.getAttribute("data-en"),
      name    : form.name_field.value.trim(),
      contact : [ph.val, em.val].filter(Boolean).join(" · "),
      message : form.message_field.value.trim(),
      in_uae  : (form.querySelector("input[name='in_uae']:checked") || {}).value || "not stated"
    };
    function stop(msg, field) {
      if (errBox) { errBox.textContent = msg; errBox.hidden = false; }
      if (field) field.focus();
    }
    if (!data.name) { stop(t2("Please tell us your name.", "أخبرنا باسمك من فضلك."), form.name_field); return; }
    if (!ph.ok) { stop("", phoneIn); if (errBox) errBox.hidden = true; return; }
    if (!em.ok) { stop("", emailIn); if (errBox) errBox.hidden = true; return; }
    if (!ph.val && !em.val) { stop(t2("Add a mobile number or an email so we can reply.", "أضف رقم جوال أو بريدًا إلكترونيًا لنردّ عليك."), phoneIn); return; }
    if (errBox) errBox.hidden = true;
    if (!data.message) data.message = "(No details given — topic: " + data.reason + ")";

    var hasWeb3 = NEXORA_FORM.accessKey && NEXORA_FORM.accessKey.indexOf("PASTE") !== 0;

    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = MSG.sending[lang()]; }
    say("", "sending");

    function done() {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = MSG.button[lang()]; }
    }
    function ok() {
      say("ok", "ok"); form.reset(); applyReasonHint(); showStep(1);
      note(phoneMsg, "", ""); note(emailMsg, "", ""); startedAt = 0; delete phoneIn.dataset.touched;
    }

    // Second route: the Web3Forms mail relay, only if a key is configured.
    function viaWeb3() {
      if (!hasWeb3) return Promise.reject(new Error("no relay"));
      return fetch(NEXORA_FORM.endpoint, {
        method  : "POST",
        headers : { "Content-Type": "application/json", "Accept": "application/json" },
        body    : JSON.stringify({
          access_key : NEXORA_FORM.accessKey,
          subject    : NEXORA_FORM.subject + (data.reason !== "not stated" ? " — " + data.reason : ""),
          from_name  : "Nexora website",
          ccemail    : NEXORA_FORM.cc,
          Reason     : data.reason,
          Name       : data.name,
          Contact    : data.contact,
          "In the UAE": data.in_uae,
          Message    : data.message,
          Page       : window.location.href,
          Language   : lang()
        })
      }).then(function (r) { return r.json(); }).then(function (out) {
        if (!out || !out.success) throw new Error("relay refused");
      });
    }

    // Demo copy: nothing is sent anywhere.
    setTimeout(function () { ok(); done(); }, 600);
  });

})();

/* ==========================================================================
   Titles on one line.
   Every page title and section heading is kept on a single line when it
   fits the available width, shrinking a little if needed. If it would have
   to shrink below ~78% of its normal size it wraps normally instead.
   Re-runs on resize and when the language is toggled.
   ========================================================================== */
(function () {
  var SEL = "h1, h2.h-lg, h2.h-md, .hero-sub";
  var MIN_SCALE = 1;      // 4-point system: never shrink a heading off its size step; wrap instead

  function fitOne(el) {
    el.style.fontSize = "";
    el.classList.add("fit-line");
    var base  = parseFloat(getComputedStyle(el).fontSize);
    var avail = el.clientWidth;
    var need  = el.scrollWidth;
    if (!avail || need <= avail) return;
    var ratio = avail / need;
    if (ratio >= MIN_SCALE) {
      el.style.fontSize = (base * ratio * 0.99).toFixed(2) + "px";
    } else {
      el.classList.remove("fit-line");
    }
  }

  function fitAll() {
    var els = document.querySelectorAll(SEL);
    for (var i = 0; i < els.length; i++) fitOne(els[i]);
  }

  var timer;
  function schedule() { clearTimeout(timer); timer = setTimeout(fitAll, 60); }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
  window.addEventListener("load", fitAll);
  window.addEventListener("resize", schedule);
  window.addEventListener("orientationchange", schedule);
  if (window.ResizeObserver) new ResizeObserver(schedule).observe(document.body);
  new MutationObserver(schedule).observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "dir", "class"] });
  fitAll();
})();

/* ==========================================================================
   4. SLIDES
   Pages built as a sequence of sections (home, about, services, investing,
   sectors, contact, community) become a full-screen slide deck: dot
   navigation, a counter, a progress bar, arrow-key paging and a big faint
   slide number. Every page, deck or not, gets the reveal animations.
   All of it is presentation only: without JavaScript the page is a normal
   long page with every word visible, which is what crawlers read.
   ========================================================================== */
(function () {
  "use strict";
  var main = document.getElementById("main");
  if (!main) return;

  var html = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var sections = [];
  for (var c = 0; c < main.children.length; c++) {
    if (main.children[c].tagName === "SECTION") sections.push(main.children[c]);
  }

  /* ---- reveal -------------------------------------------------------- */
  var REVEAL = ".eyebrow, h1, h2, .hero-sub, .lead, .btn-row, .grid > *, .emirate-grid > *, .sector-grid > *," +
               " .cat-grid > *, .qa-list > .qa, .thread-list > li, .details .row, .contact-grid > div," +
               " .callout, .figure, .step, .legal > h2, .legal > h3, .legal > p, .legal > ul, .post, .empty, .reply-box, .thread-cta";

  function mark(scope) {
    var els = scope.querySelectorAll(REVEAL);
    var i = 0;
    for (var n = 0; n < els.length; n++) {
      var el = els[n];
      if (el.hasAttribute("data-reveal")) continue;
      var up = el.parentElement && el.parentElement.closest("[data-reveal]");
      if (up && scope.contains(up)) continue;       // its container already animates
      el.setAttribute("data-reveal", el.matches(".card, .emirate-card, .sector-card, .cat-card, .post") ? "rise" : "");
      el.style.setProperty("--i", Math.min(i++, 8));
    }
  }
  for (var s = 0; s < sections.length; s++) mark(sections[s]);

  // Crawlers and automated renderers get every word at once, no animation.
  var bot = html.classList.contains("is-bot") || navigator.webdriver ||
            /bot|crawl|spider|slurp|preview|headless|lighthouse/i.test(navigator.userAgent);
  var started = false;
  function startReveal() {
    if (started) return;
    started = true;
    var pending = document.querySelectorAll("[data-reveal]");
    if (bot || reduce || !("IntersectionObserver" in window)) {
      for (var r = 0; r < pending.length; r++) pending[r].classList.add("is-in");
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      for (var e = 0; e < entries.length; e++) {
        if (entries[e].isIntersecting) {
          entries[e].target.classList.add("is-in");
          io.unobserve(entries[e].target);
        }
      }
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
    for (var o = 0; o < pending.length; o++) io.observe(pending[o]);
  }
  // Let the opening animation finish before the first slide animates in.
  // (Belt and braces: start after 4.6 s whatever happens, so a page can never stay hidden.)
  if (html.classList.contains("intro-on") && !bot) {
    document.addEventListener("nx:intro-done", startReveal, { once: true });
    setTimeout(startReveal, 4600);
  } else startReveal();

  /* ---- deck ---------------------------------------------------------- */
  var isDeck = sections.length >= 3 && !main.querySelector(".legal, .thread-wrap, .auth-card, .lead-layout");
  if (!isDeck) return;
  html.classList.add("deck");

  var header = document.querySelector(".site-header");
  function headerH() { return header ? header.offsetHeight : 0; }
  function isDark(sec) { return sec.classList.contains("on-green") || sec.classList.contains("hero") || sec.classList.contains("page-head"); }
  function pad(n) { return n < 10 ? "0" + n : String(n); }
  function title(sec, i) {
    var h = sec.querySelector("h1, h2");
    var t = h ? h.textContent.replace(/\s+/g, " ").trim() : "";
    return t.length > 42 ? t.slice(0, 40) + "…" : (t || "Slide " + (i + 1));
  }

  // (big slide numbers removed: decorative numbering carries no information)
  for (var k = 0; false && k < sections.length; k++) {
    var num = document.createElement("span");
    num.className = "slide-index";
    num.setAttribute("aria-hidden", "true");
    num.textContent = pad(k + 1);
    sections[k].insertBefore(num, sections[k].firstChild);
  }

  // dot navigation
  var nav = document.createElement("nav");
  nav.className = "deck-nav";
  nav.setAttribute("aria-label", "Slides");
  var dots = [];
  sections.forEach(function (sec, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.appendChild(document.createElement("span"));
    b.addEventListener("click", function () { go(i); });
    nav.appendChild(b);
    dots.push(b);
  });
  function labelDots() {
    dots.forEach(function (b, i) {
      var t = title(sections[i], i);
      b.firstChild.textContent = t;
      b.setAttribute("aria-label", (i + 1) + " / " + sections.length + ": " + t);
    });
  }
  labelDots();
  document.body.appendChild(nav);

  // counter + progress
  var count = document.createElement("div");
  count.className = "deck-count";
  count.setAttribute("aria-hidden", "true");
  document.body.appendChild(count);
  var bar = document.createElement("div");
  bar.className = "deck-progress";
  bar.setAttribute("aria-hidden", "true");
  bar.appendChild(document.createElement("i"));
  document.body.appendChild(bar);

  // "next" arrow on an opening hero slide
  var first = sections[0];
  if (first && (first.classList.contains("hero") || first.classList.contains("page-head"))) {
    var next = document.createElement("button");
    next.type = "button";
    next.className = "deck-next";
    next.setAttribute("data-en-aria", "Next slide");
    next.setAttribute("data-ar-aria", "الشريحة التالية");
    next.setAttribute("aria-label", next.getAttribute(html.getAttribute("lang") === "ar" ? "data-ar-aria" : "data-en-aria"));
    next.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
    next.addEventListener("click", function () { go(1); });
    first.appendChild(next);
  }

  var current = 0;
  function setCurrent(i) {
    if (i < 0) return;
    current = i;
    dots.forEach(function (b, n) { b.setAttribute("aria-current", n === i ? "true" : "false"); });
    count.innerHTML = "<b>" + pad(i + 1) + "</b> / " + pad(sections.length);
    var dark = isDark(sections[i]);
    nav.classList.toggle("on-dark", dark);
    count.classList.toggle("on-dark", dark);
  }
  setCurrent(0);

  function go(i) {
    i = Math.max(0, Math.min(sections.length - 1, i));
    var top = sections[i].getBoundingClientRect().top + window.pageYOffset - headerH();
    window.scrollTo({ top: i === 0 ? 0 : top, behavior: reduce ? "auto" : "smooth" });
  }

  // which slide crosses the middle of the screen
  if ("IntersectionObserver" in window) {
    var mid = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) setCurrent(sections.indexOf(en.target));
      });
    }, { rootMargin: "-50% 0px -50% 0px", threshold: 0 });
    sections.forEach(function (sec) { mid.observe(sec); });
  }

  // progress bar + a little parallax on the slide numbers
  var nums = document.querySelectorAll(".slide-index");
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.firstChild.style.setProperty("--p", max > 0 ? (window.pageYOffset / max).toFixed(4) : 0);
      if (!reduce) {
        for (var n = 0; n < nums.length; n++) {
          var rect = nums[n].parentNode.getBoundingClientRect();
          if (rect.bottom > 0 && rect.top < window.innerHeight) {
            nums[n].style.transform = "translate3d(0," + (rect.top * -0.18).toFixed(1) + "px,0)";
          }
        }
      }
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  // keyboard paging: down / PageDown next slide, up / PageUp previous.
  // Inside a slide taller than the screen, the arrow keys scroll normally until its edge.
  document.addEventListener("keydown", function (e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (window.innerWidth < 900) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON|SUMMARY)$/.test(t.tagName))) return;
    var down = e.key === "ArrowDown" || e.key === "PageDown";
    var up = e.key === "ArrowUp" || e.key === "PageUp";
    if (!down && !up) return;
    var rect = sections[current].getBoundingClientRect();
    if (down && e.key === "ArrowDown" && rect.bottom > window.innerHeight + 8) return;
    if (up && e.key === "ArrowUp" && rect.top < headerH() - 8) return;
    if (down && current === sections.length - 1) return;   // let the footer scroll into view
    e.preventDefault();
    go(current + (down ? 1 : -1));
  });

  // dot labels follow the language toggle
  new MutationObserver(function () { setTimeout(labelDots, 0); })
    .observe(html, { attributes: true, attributeFilter: ["lang"] });
})();

/* ==========================================================================
   5. DECORATIVE VIDEO — loads and plays only on screen; reduced motion and
   crawlers keep the still poster.
   ========================================================================== */
(function () {
  var vids = document.querySelectorAll("video[preload='none'] source[data-src]");
  if (!vids.length || !("IntersectionObserver" in window)) return;
  var html = document.documentElement;
  if (html.classList.contains("is-bot") || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var v = en.target;
      if (en.isIntersecting) {
        var s = v.querySelector("source[data-src]");
        if (s) { s.src = s.getAttribute("data-src"); s.removeAttribute("data-src"); v.load(); }
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else if (!v.paused) v.pause();
    });
  }, { threshold: 0.25 });
  for (var i = 0; i < vids.length; i++) io.observe(vids[i].parentNode);
  // no context menu (Save video / Copy video address) and no dragging on decorative media
  document.addEventListener("contextmenu", function (e) { if (e.target.closest && e.target.closest(".uae-scene")) e.preventDefault(); });
  document.addEventListener("dragstart", function (e) { if (e.target.closest && e.target.closest(".uae-scene")) e.preventDefault(); });
})();

/* ==========================================================================
   6. PARALLAX — images marked [data-parallax] drift slower than the page.
   ========================================================================== */
(function () {
  var imgs = document.querySelectorAll("[data-parallax]");
  if (!imgs.length) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight;
    for (var i = 0; i < imgs.length; i++) {
      var box = imgs[i].parentNode.getBoundingClientRect();
      if (box.bottom < 0 || box.top > vh) continue;
      // -1 when the section enters at the bottom, +1 when it leaves at the top
      var p = (box.top + box.height / 2 - vh / 2) / (vh / 2 + box.height / 2);
      imgs[i].style.transform = "translate3d(0," + (p * box.height * 0.12).toFixed(1) + "px,0)";
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
})();

/* ==========================================================================
   7. SERVICES RAIL — scrolling down moves the cards sideways until the last
   one is in view, then the page carries on. Direction follows the page:
   left-to-right in English, right-to-left in Arabic. Touch/drag and the
   buttons still work. Reduced motion or short screens: a normal swipe row.
   ========================================================================== */
(function () {
  var section = document.querySelector(".services-rail");
  var rail = section && section.querySelector(".rail");
  var pin = section && section.querySelector(".rail-pin");
  if (!rail || !pin) return;
  var html = document.documentElement;
  var bar = section.querySelector(".rail-progress i");
  var btns = section.querySelectorAll("[data-rail]");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var pinned = false, max = 0;

  function rtl() { return html.getAttribute("dir") === "rtl"; }
  function headerH() { var h = document.querySelector(".site-header"); return h ? h.offsetHeight : 0; }
  // scrollLeft for a 0..1 position, in either direction (RTL scrollLeft runs 0 → negative)
  function setPos(p) { rail.scrollLeft = (rtl() ? -1 : 1) * p * max; }
  function getPos() { return max ? Math.abs(rail.scrollLeft) / max : 0; }

  function layout() {
    section.classList.remove("is-pinned");
    section.style.height = "";
    max = Math.max(0, rail.scrollWidth - rail.clientWidth);
    pinned = !reduce && max > 40 && window.innerHeight >= 560 && !html.classList.contains("is-bot");
    if (pinned) {
      section.style.setProperty("--pin-top", headerH() + "px");   // real header height, so the cards sit centred below it
      section.classList.add("is-pinned");
      max = Math.max(0, rail.scrollWidth - rail.clientWidth);
      section.style.height = (pin.offsetHeight + max) + "px";
    }
    update();
  }

  function update() {
    var p;
    if (pinned) {
      var travel = section.offsetHeight - pin.offsetHeight;
      var top = section.getBoundingClientRect().top - headerH();
      p = travel > 0 ? Math.min(1, Math.max(0, -top / travel)) : 0;
      setPos(p);
    } else {
      p = getPos();
    }
    if (bar) bar.style.setProperty("--p", p.toFixed(3));
    for (var j = 0; j < btns.length; j++) {
      var fwd = btns[j].getAttribute("data-rail") === "1";
      btns[j].disabled = fwd ? p >= 0.995 : p <= 0.005;
    }
  }

  var ticking = false;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; update(); }); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  rail.addEventListener("scroll", function () { if (!pinned) onScroll(); }, { passive: true });
  window.addEventListener("resize", layout);
  window.addEventListener("load", layout);
  new MutationObserver(function () { setTimeout(layout, 0); }).observe(html, { attributes: true, attributeFilter: ["dir"] });

  function step() { var c = rail.querySelector(".rail-card"); return c ? c.getBoundingClientRect().width + 24 : 344; }
  for (var i = 0; i < btns.length; i++) btns[i].addEventListener("click", function () {
    var dir = parseInt(this.getAttribute("data-rail"), 10);
    if (pinned) window.scrollBy({ top: dir * step(), behavior: "smooth" });   // the page scroll drives the cards
    else rail.scrollBy({ left: dir * (rtl() ? -1 : 1) * step(), behavior: "smooth" });
  });

  // keyboard on the focused row
  rail.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    var forward = (e.key === "ArrowRight") !== rtl();
    e.preventDefault();
    if (pinned) window.scrollBy({ top: (forward ? 1 : -1) * step(), behavior: "smooth" });
    else rail.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * step(), behavior: "smooth" });
  });

  // mouse drag when not pinned (touch scrolls natively)
  var down = false, moved = false, sx = 0, sl = 0;
  rail.addEventListener("pointerdown", function (e) {
    if (pinned || e.pointerType !== "mouse" || e.button !== 0) return;
    down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft;
  });
  window.addEventListener("pointermove", function (e) {
    if (!down) return;
    var dx = e.clientX - sx;
    if (!moved && Math.abs(dx) > 6) { moved = true; rail.classList.add("is-dragging"); }
    if (moved) rail.scrollLeft = sl - dx;
  });
  window.addEventListener("pointerup", function () { if (down) { down = false; rail.classList.remove("is-dragging"); } });
  rail.addEventListener("click", function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

  layout();
})();

/* ==========================================================================
   8. ABOUT MARK — draws once when the section is well in view.
   ========================================================================== */
(function () {
  var sec = document.querySelector(".about-ed");
  if (!sec) return;
  if (!("IntersectionObserver" in window) || document.documentElement.classList.contains("is-bot")) { sec.classList.add("is-drawn"); return; }
  var io = new IntersectionObserver(function (en) {
    if (en[0].isIntersecting) { sec.classList.add("is-drawn"); io.disconnect(); }
  }, { threshold: 0.45 });
  io.observe(sec);
})();

/* ==========================================================================
   9. WHY AJMAN — tiles rise in once the grid is in view.
   ========================================================================== */
(function () {
  var sec = document.querySelector(".why-bento");
  if (!sec) return;
  if (!("IntersectionObserver" in window)) { sec.classList.add("is-in"); return; }
  var io = new IntersectionObserver(function (en) {
    if (en[0].isIntersecting) { sec.classList.add("is-in"); io.disconnect(); }
  }, { threshold: 0.2 });
  io.observe(sec);
})();

/* ==========================================================================
   10. CHART TOOLTIPS — hover or focus any mark with data-tip.
   ========================================================================== */
(function () {
  var marks = document.querySelectorAll(".viz-mark[data-tip]");
  if (!marks.length) return;
  var tip = document.createElement("div");
  tip.className = "viz-tip";
  tip.setAttribute("role", "status");
  document.body.appendChild(tip);
  function show(el, x, y) {
    tip.textContent = el.getAttribute("data-tip");
    tip.style.left = Math.min(window.innerWidth - tip.offsetWidth - 12, x + 12) + "px";
    tip.style.top = (y - tip.offsetHeight - 12) + "px";
    tip.classList.add("is-on");
  }
  function hide() { tip.classList.remove("is-on"); }
  for (var i = 0; i < marks.length; i++) {
    marks[i].addEventListener("mousemove", function (e) { show(this, e.clientX, e.clientY); });
    marks[i].addEventListener("mouseleave", hide);
    marks[i].addEventListener("focus", function () { var r = this.getBoundingClientRect(); show(this, r.right, r.top); });
    marks[i].addEventListener("blur", hide);
  }
})();

/* ==========================================================================
   11. ICONS — each draws itself once it scrolls into view, a beat apart
   within the same group.
   ========================================================================== */
(function () {
  var icons = document.querySelectorAll(".ico");
  if (!icons.length) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window) || document.documentElement.classList.contains("is-bot")) {
    for (var i = 0; i < icons.length; i++) icons[i].classList.add("is-drawn");
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    var n = 0;
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      setTimeout(function () { el.classList.add("is-drawn"); }, 90 * n++);
      io.unobserve(el);
    });
  }, { threshold: 0.6 });
  for (var j = 0; j < icons.length; j++) io.observe(icons[j]);
})();

/* ==========================================================================
   12. UAE OUTLINE (home, first hero) — the map draws in after the intro; a soft
       light follows the pointer (or drifts on its own when idle), wakes the city
       names it passes and tilts the map a touch. Paused off screen.
   ========================================================================== */
(function () {
  var hero = document.querySelector(".hero--mark");
  var svg = hero && hero.querySelector(".uae-map");
  if (!svg) return;
  var root = document.documentElement;
  var bg = hero.querySelector(".uae-bg"), spot = svg.querySelector(".uae-spot");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cities = [].slice.call(svg.querySelectorAll(".uae-city")).map(function (g) {
    return { el: g, x: +g.getAttribute("data-x"), y: +g.getAttribute("data-y") };
  });

  // Until the map arrives the logo waits in the centre of the hero (where the intro lands it).
  var wrap = hero.querySelector(".hero-mark-wrap");
  function centre() {
    if (reduce || !wrap || hero.classList.contains("is-live")) return;
    hero.style.removeProperty("--shift-x"); hero.style.removeProperty("--shift-y");
    var h = hero.getBoundingClientRect(), w = wrap.getBoundingClientRect();
    hero.style.setProperty("--shift-x", (h.left + h.width / 2 - w.left - w.width / 2).toFixed(1) + "px");
    hero.style.setProperty("--shift-y", (h.top + h.height / 2 - w.top - w.height / 2).toFixed(1) + "px");
  }
  centre();
  window.addEventListener("resize", centre);

  function live() { if (!hero.classList.contains("is-live")) setTimeout(function () { hero.classList.add("is-live"); }, 250); }
  if (root.classList.contains("intro-on")) {
    document.addEventListener("nx:intro-done", live, { once: true });
    setTimeout(live, 4800);
  } else { setTimeout(live, 150); }

  var tx = 820, ty = 153, x = tx, y = ty, px = 0, py = 0, tpx = 0, tpy = 0;
  var lastMove = -1e9, running = false, raf = 0, t0 = performance.now();

  function place() {
    spot.setAttribute("cx", x.toFixed(1));
    spot.setAttribute("cy", y.toFixed(1));
    for (var i = 0; i < cities.length; i++) {
      var c = cities[i], near = Math.abs(c.x - x) < 70 && Math.abs(c.y - y) < 70;
      if (near !== c.el.classList.contains("is-near")) c.el.classList.toggle("is-near", near);
    }
  }

  hero.addEventListener("pointermove", function (e) {
    var m = svg.getScreenCTM();
    if (!m) return;
    var pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    pt = pt.matrixTransform(m.inverse());
    tx = pt.x; ty = pt.y; lastMove = performance.now();
    var r = hero.getBoundingClientRect();
    tpx = (e.clientX - r.left) / r.width - 0.5;
    tpy = (e.clientY - r.top) / r.height - 0.5;
    if (reduce) { x = tx; y = ty; place(); }
  });
  hero.addEventListener("pointerleave", function () { tpx = tpy = 0; lastMove = -1e9; });

  if (reduce) { place(); return; }

  function tick(now) {
    if (now - lastMove > 3500) {                 // idle: the light wanders over the emirates
      var s = (now - t0) / 1000;
      tx = 700 + 290 * Math.sin(s * 0.21);
      ty = 250 + 170 * Math.sin(s * 0.33 + 1.2);
      tpx *= 0.98; tpy *= 0.98;
    }
    x += (tx - x) * 0.07; y += (ty - y) * 0.07;
    px += (tpx - px) * 0.05; py += (tpy - py) * 0.05;
    place();
    bg.style.transform = "perspective(1400px) rotateX(" + (py * -7).toFixed(2) + "deg) rotateY(" + (px * 9).toFixed(2) +
      "deg) translate3d(" + (px * -20).toFixed(1) + "px," + (py * -14).toFixed(1) + "px,0)";
    raf = requestAnimationFrame(tick);
  }
  function start() { if (!running) { running = true; hero.classList.remove("is-paused"); raf = requestAnimationFrame(tick); } }
  function stop() { if (running) { running = false; hero.classList.add("is-paused"); cancelAnimationFrame(raf); } }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { if (en[0].isIntersecting) start(); else stop(); }, { threshold: 0.05 }).observe(hero);
  } else { start(); }
  document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
})();
