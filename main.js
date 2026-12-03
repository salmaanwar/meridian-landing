// Meridian landing page — menu, hero language switch, video window, shift track, trial form.
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  // S1 menu
  const mb = document.getElementById("menu-btn"), menu = document.getElementById("menu");
  const setMenu = (open) => { mb.setAttribute("aria-expanded", String(open)); menu.classList.toggle("open", open); };
  mb.addEventListener("click", () => setMenu(mb.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".nav-right")) setMenu(false); });

  // Site language: every text node, alt and aria-label is swapped from window.MERIDIAN_I18N (built from tools-i18n/strings.txt).
  // English is the source. A MutationObserver translates text that scripts write later (map, portal, inspection, form errors).
  const DICT = window.MERIDIAN_I18N || {};
  const LANGS = ["en", "ar", "fil", "fr", "de", "ko"];
  const SKIP = "script,style,noscript,[data-noi18n],.cursor,.lsel,.wordmark,.brands,.greet,.map-svg,.cl-lang";
  const ATTRS = ["alt", "aria-label", "placeholder", "title"];
  let lang = "en";
  const origText = new WeakMap(), setText = new WeakMap(), origAttr = new WeakMap(), setAttr = new WeakMap();
  const pats = {};
  const patterns = (l) => pats[l] || (pats[l] = Object.keys(DICT[l] || {}).filter((k) => k.includes("{")).map((k) => {
    const order = [...k.matchAll(/\{#?(\d)\}/g)].map((m) => m[1]);
    const rx = new RegExp("^" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\\\{#\d\\\}/g, "(\\d+)").replace(/\\\{\d\\\}/g, "(.+?)") + "$");
    return [rx, order, DICT[l][k].replace(/\{#(\d)\}/g, "{$1}")];
  }));
  const tr = (s) => {
    if (lang === "en" || !s) return s;
    const key = s.replace(/\s+/g, " ").trim(); if (!key) return s;
    const d = DICT[lang] || {}; let v = d[key];
    if (v == null) for (const [rx, order, out] of patterns(lang)) { const m = key.match(rx); if (m) { v = out; order.forEach((n, i) => { v = v.replace("{" + n + "}", tr(m[i + 1])); }); break; } }
    if (v == null) return s;
    return s.match(/^\s*/)[0] + v + s.match(/\s*$/)[0];
  };
  const doText = (n) => {
    const p = n.parentElement; if (!p || p.closest(SKIP)) return;
    const en = setText.get(n) === n.data && origText.has(n) ? origText.get(n) : n.data;
    origText.set(n, en); const out = tr(en); setText.set(n, out); if (out !== n.data) n.data = out;
  };
  const doAttrs = (el) => {
    if (el.closest(SKIP)) return;
    const o = origAttr.get(el) || {}, s = setAttr.get(el) || {};
    for (const a of ATTRS) {
      const cur = el.getAttribute(a); if (cur == null) continue;
      const en = s[a] === cur && a in o ? o[a] : cur; o[a] = en;
      const out = tr(en); s[a] = out; if (out !== cur) el.setAttribute(a, out);
    }
    origAttr.set(el, o); setAttr.set(el, s);
  };
  const applyAll = (root) => {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) doText(n);
    if (root.matches("[" + ATTRS.join("],[") + "]")) doAttrs(root);
    root.querySelectorAll("[" + ATTRS.join("],[") + "]").forEach(doAttrs);
  };
  const mo = new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === "characterData") doText(m.target);
      else if (m.type === "attributes") doAttrs(m.target);
      else m.addedNodes.forEach(applyAll);
    }
  });
  const titleEn = document.title;

  // shared language dropdown: button + listbox, arrow keys, Enter, Escape. Every dropdown sets the site language.
  const sels = [];
  const lsel = (root) => {
    const btn = root.querySelector(".lsel-btn"), list = root.querySelector(".lsel-list"), cur = root.querySelector(".lsel-cur");
    const opts = [...list.querySelectorAll("[role=option]")];
    let act = 0;
    const mark = (i) => { act = i; opts.forEach((o, k) => o.classList.toggle("act", k === i)); list.setAttribute("aria-activedescendant", opts[i].id); };
    const open = (v) => {
      btn.setAttribute("aria-expanded", String(v)); list.hidden = !v; root.classList.toggle("open", v);
      if (v) { mark(Math.max(0, opts.findIndex((o) => o.getAttribute("aria-selected") === "true"))); list.focus(); }
    };
    const show = (code) => {
      const i = Math.max(0, opts.findIndex((o) => o.dataset.lang === code));
      opts.forEach((o, k) => o.setAttribute("aria-selected", String(k === i)));
      cur.textContent = opts[i].firstChild.textContent; cur.lang = code;
      btn.setAttribute("aria-label", tr("Site language") + ": " + cur.textContent);
      list.setAttribute("aria-label", tr("Site language"));
      const more = list.querySelector(".lsel-more"); if (more) more.textContent = tr("+ 40 more languages");
    };
    const choose = (i) => { setLang(opts[i].dataset.lang, true); open(false); btn.focus(); };
    btn.addEventListener("click", () => open(list.hidden));
    opts.forEach((o, i) => { o.addEventListener("click", () => choose(i)); o.addEventListener("mousemove", () => mark(i)); });
    list.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); mark(Math.min(opts.length - 1, act + 1)); }
      else if (e.key === "ArrowUp") { e.preventDefault(); mark(Math.max(0, act - 1)); }
      else if (e.key === "Home") { e.preventDefault(); mark(0); }
      else if (e.key === "End") { e.preventDefault(); mark(opts.length - 1); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(act); }
      else if (e.key === "Escape" || e.key === "Tab") { open(false); if (e.key === "Escape") btn.focus(); }
    });
    document.addEventListener("click", (e) => { if (!root.contains(e.target)) open(false); });
    sels.push({ root, show });
  };

  // language section greeting: cycles through the languages until a language is chosen, then follows the site language
  const G = { en: ["English", "Good morning, Joy"], ar: ["العربية", "صباح الخير، جوي"], fil: ["Filipino", "Magandang umaga, Joy"],
    fr: ["Français", "Bonjour, Joy"], de: ["Deutsch", "Guten Morgen, Joy"], ko: ["한국어", "좋은 아침이에요, 조이"] };
  const gBox = document.getElementById("greet"), gTxt = document.getElementById("greet-text"), gLang = document.getElementById("greet-lang");
  let gi = 0, gAuto = !reduce.matches;
  const setG = (code) => {
    if (!gTxt) return; gi = LANGS.indexOf(code); gTxt.classList.add("out");
    setTimeout(() => { gLang.textContent = G[code][0]; gTxt.textContent = G[code][1]; gBox.dir = code === "ar" ? "rtl" : "ltr"; gTxt.lang = code; gTxt.classList.remove("out"); }, 300);
  };
  if (gTxt) setInterval(() => { if (gAuto && !document.hidden) setG(LANGS[(gi + 1) % LANGS.length]); }, 3000);

  const setLang = (code, chosen) => {
    if (!LANGS.includes(code)) code = "en";
    lang = code;
    document.documentElement.lang = code; document.documentElement.dir = code === "ar" ? "rtl" : "ltr";
    mo.disconnect();
    applyAll(document.body); document.title = tr(titleEn);
    if (code !== "en") mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    sels.forEach((s) => s.show(code));
    if (chosen) { gAuto = false; setG(code); try { localStorage.setItem("meridian-lang", code); } catch (e) {} }
    document.dispatchEvent(new CustomEvent("langchange", { detail: code }));
  };
  document.querySelectorAll(".lsel").forEach(lsel);
  window.MeridianLang = { set: setLang, tr, get: () => lang };

  // custom cursor: orange circle, eased follow; grows over links, buttons and photos; native cursor kept in text fields
  const cur = document.getElementById("cursor");
  if (cur && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.documentElement.classList.add("has-cursor");
    let x = -100, y = -100, cx = x, cy = y;
    addEventListener("mousemove", (e) => { x = e.clientX; y = e.clientY; cur.classList.add("on");
      const t = e.target.closest("input, textarea");
      cur.style.visibility = t ? "hidden" : "";
      const lab = e.target.closest("[data-cursor]");
      cur.textContent = lab ? tr(lab.dataset.cursor) : "";
      cur.classList.toggle("label", !!lab);
      cur.classList.toggle("big", !lab && !!e.target.closest("a, button, summary, select, .tile, .stage, .hero-slides, .try-card"));
    }, { passive: true });
    document.addEventListener("mouseleave", () => cur.classList.remove("on"));
    const k = reduce.matches ? 1 : 0.22;
    const loop = () => { cx += (x - cx) * k; cy += (y - cy) * k; cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`; requestAnimationFrame(loop); };
    loop();
  }

  // S2 hero photo series: crossfade every 5s, paused with reduced motion or when the tab is hidden
  const slides = [...document.querySelectorAll("#hero-slides .slide")];
  let si = 0;
  const show = (i) => {
    slides[si].classList.remove("on"); si = (i + slides.length) % slides.length;
    const s = slides[si]; s.loading = "eager"; s.classList.add("on");
  };
  if (!reduce.matches && slides.length > 1) setInterval(() => { if (!document.hidden && scrollY < innerHeight) show(si + 1); }, 5000);

  // S3 video window: play only while on screen; no autoplay with reduced motion
  const v = document.getElementById("room-video");
  new IntersectionObserver(([en]) => {
    if (en.isIntersecting && !reduce.matches) v.play().catch(() => {}); else v.pause();
  }, { threshold: 0.25 }).observe(document.getElementById("stage"));

  // S8 door hangers: click flips; first one turns over once when the section appears
  const hangers = [...document.querySelectorAll(".hanger")];
  hangers.forEach(h => h.addEventListener("click", () => h.setAttribute("aria-pressed", String(h.getAttribute("aria-pressed") !== "true"))));
  if (hangers.length && !reduce.matches) {
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return; io.disconnect();
      const h = hangers[0];
      setTimeout(() => { if (h.getAttribute("aria-pressed") === "false") { h.setAttribute("aria-pressed", "true"); setTimeout(() => { if (!h.matches(":hover, :focus")) h.setAttribute("aria-pressed", "false"); }, 2600); } }, 900);
    }, { threshold: 0.5 });
    io.observe(document.getElementById("notes"));
  }

  // S9 chains: click a country (pin or its dots) to load that property's checklist; group items never change
  const CH = {"egypt": ["Meridian Cairo", "Cairo", "Africa/Cairo", "العربية", ["Prayer mat laid out, facing the Qibla", "Bottled water ×4, not tap"]], "uae": ["Meridian Dubai", "Dubai", "Asia/Dubai", "العربية · English", ["Arabic coffee and dates set-up", "Blackout curtains drawn by noon"]], "philippines": ["Meridian Manila", "Manila", "Asia/Manila", "Filipino", ["Slippers at the door", "Umbrella in the wardrobe"]], "japan": ["Meridian Tokyo", "Tokyo", "Asia/Tokyo", "日本語", ["Slippers at the door", "Yukata folded on the bed"]], "uk": ["Meridian London", "London", "Europe/London", "English", ["Kettle and tea tray", "UK plug adapter on the desk"]]};
  const pins = [...document.querySelectorAll(".pin")];
  if (pins.length) {
    const $ = id => document.getElementById(id), loc = $("cl-local");
    const order = pins.map(p => p.dataset.c);
    let cur = order[0], ci = 0, timer = null, userPicked = false;
    const time = () => { $("cl-time").textContent = new Intl.DateTimeFormat("en-GB", { timeZone: CH[cur][2], hour: "2-digit", minute: "2-digit" }).format(new Date()); };
    const pick = (k) => {
      cur = k; const [h, city, , lang, items] = CH[k];
      pins.forEach(p => p.setAttribute("aria-pressed", String(p.dataset.c === k)));
      document.querySelectorAll(".mdots-c").forEach(d => d.classList.toggle("on", d.dataset.c === k));
      $("cl-hotel").textContent = h; $("cl-lang").textContent = lang; $("cl-n").textContent = items.length; $("cl-city").textContent = city;
      loc.innerHTML = items.map(t => `<li><span class="tick" aria-hidden="true"></span>${t}<span class="tag">Local</span></li>`).join("");
      time();
    };
    const choose = k => { userPicked = true; clearInterval(timer); ci = order.indexOf(k); pick(k); };
    pins.forEach(p => p.addEventListener("click", () => choose(p.dataset.c)));
    document.querySelectorAll(".mhit").forEach(d => {
      const dots = document.querySelector(`.mdots-c[data-c="${d.dataset.c}"]`);
      d.addEventListener("click", () => choose(d.dataset.c));
      d.addEventListener("mouseenter", () => dots.classList.add("hov"));
      d.addEventListener("mouseleave", () => dots.classList.remove("hov"));
    });
    pick(cur); setInterval(time, 15000);
    if (!reduce.matches) {
      new IntersectionObserver(([en]) => {
        clearInterval(timer);
        if (en.isIntersecting && !userPicked) timer = setInterval(() => { ci = (ci + 1) % order.length; pick(order[ci]); }, 3500);
      }, { threshold: 0.4 }).observe($("chains"));
    }
  }

  // S11 try: stepper; each progress bar's end moves to the next step; click to jump
  const tsteps = [...document.querySelectorAll(".tstep")], tscreens = [...document.querySelectorAll(".tscreen")];
  if (tsteps.length) {
    const sec = document.getElementById("try");
    const go = (i) => {
      tsteps.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
      tscreens.forEach((im, k) => { im.classList.toggle("on", k === i); im.alt = k === i ? "The Meridian app: " + tsteps[i].querySelector("b").textContent : ""; });
    };
    tsteps.forEach((b, i) => {
      b.addEventListener("click", () => { b.setAttribute("aria-pressed", "false"); void b.offsetWidth; go(i); });
      b.querySelector(".tbar").addEventListener("animationend", () => go((i + 1) % tsteps.length));
    });
    sec.classList.add("paused");
    new IntersectionObserver(([en]) => sec.classList.toggle("paused", !en.isIntersecting), { threshold: 0.4 }).observe(sec);
  }

  // S7 shift: linear scroll-linked horizontal track (curve unresolved, U-007)
  const wrap = document.getElementById("shift-track-wrap"), track = document.getElementById("track");
  const dots = [...document.querySelectorAll(".dots i")];
  const wide = window.matchMedia("(min-width: 768px)");
  let ticking = false;
  const update = () => {
    ticking = false;
    if (!wide.matches || reduce.matches) { track.style.transform = ""; return; }
    const r = wrap.getBoundingClientRect(), total = wrap.offsetHeight - window.innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / total));
    track.style.transform = `translate3d(${-p * 300}vw,0,0)`;
    const i = Math.round(p * 3); dots.forEach((d, k) => d.classList.toggle("on", k === i));
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener("resize", update); update();

  // S13 trial form (no backend: shows success, stores nothing)
  const form = document.getElementById("trial-form");
  const free = /@(gmail|googlemail|outlook|hotmail|live|yahoo|icloud|me|aol|proton|protonmail)\./i;
  const msg = (id, text) => { const f = document.getElementById("f-" + id), e = document.getElementById("e-" + id); e.textContent = text; f.setAttribute("aria-invalid", text ? "true" : "false"); return !text; };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const ok = [
      msg("name", d.name.trim() ? "" : "Enter your name."),
      msg("email", !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email) ? "Enter a valid email." : free.test(d.email) ? "Use your hotel email, not a personal one." : ""),
      msg("hotel", d.hotel.trim() ? "" : "Enter your hotel name."),
      msg("rooms", d.rooms ? "" : "Choose how many rooms."),
      msg("pms", d.pms ? "" : "Choose your PMS."),
    ].every(Boolean);
    if (!ok) { form.querySelector('[aria-invalid="true"]').focus(); return; }
    document.getElementById("s-email").textContent = d.email;
    form.hidden = true; const s = document.getElementById("success"); s.classList.add("show"); s.focus();
  });
})();

// S10 supervisor portal: tabs + live floor simulation; S10b inspection scoring
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (id) => document.getElementById(id);
  const tabs = [...document.querySelectorAll(".sup-tabs [role=tab]")];
  const navs = [...document.querySelectorAll(".pt-nav [data-v]")];
  let userPicked = false;
  const select = (t, focus) => {
    tabs.forEach((b) => {
      const on = b === t; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1;
      $(b.getAttribute("aria-controls")).hidden = !on;
    });
    const v = t.id.slice(3); navs.forEach((n) => n.classList.toggle("on", n.dataset.v === v));
    if (focus) t.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => { userPicked = true; select(t); });
    t.addEventListener("keydown", (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); userPicked = true; select(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });

  // floor 4: rooms 401-424
  const WHO = ["JR", "MS", "AK", "NP", "FA"];
  const LABEL = { dirty: "To clean", clean: "Cleaning", insp: "To inspect", ready: "Ready", ooo: "Out of order" };
  const start = "ready ready insp clean dirty ready dirty ready insp clean dirty ready ready dirty clean dirty ooo dirty clean ready insp ready dirty clean".split(" ");
  const grid = $("pt-grid");
  const rooms = start.map((s, i) => {
    const el = document.createElement("div"); const n = 401 + i;
    el.innerHTML = `<b>${n}</b><span class="who">${s === "ooo" ? "" : WHO[i % 5]}</span><small></small>`;
    if (n === 418) el.classList.add("urgent");
    grid.appendChild(el); return { el, s, n };
  });
  const paint = (r) => { r.el.className = "room-t s-" + r.s + (r.n === 418 ? " urgent" : ""); r.el.querySelector("small").textContent = LABEL[r.s]; r.el.setAttribute("aria-label", `${r.n}: ${LABEL[r.s]}`); };
  const count = () => {
    for (const k of Object.keys(LABEL)) $("pc-" + k).textContent = rooms.filter((r) => r.s === k).length;
    $("pt-insp-n").textContent = rooms.filter((r) => r.s === "insp").length;
  };
  rooms.forEach(paint); count();

  const NEXT = { dirty: "clean", clean: "insp", insp: "ready" };
  let mins = 9 * 60 + 42;
  const tick = () => {
    const movable = rooms.filter((r) => NEXT[r.s]);
    if (!movable.length) { rooms.forEach((r) => { if (r.s !== "ooo") r.s = start[r.n - 401] === "ooo" ? "ooo" : start[r.n - 401]; paint(r); }); count(); return; }
    const r = movable[Math.floor(Math.random() * movable.length)];
    r.s = NEXT[r.s]; paint(r); count();
    r.el.classList.remove("flash"); void r.el.offsetWidth; r.el.classList.add("flash");
    mins += 2; $("pt-clock").textContent = `${String(Math.floor(mins / 60) % 24).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
  };
  let timer = null;
  const sec = document.querySelector(".sup-sec");
  if (!reduce.matches && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !timer) timer = setInterval(tick, 2200);
      else if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
    }, { threshold: 0.3 }).observe(sec);
  }

  // inbox quick replies
  document.querySelectorAll(".replies button").forEach((b) => b.addEventListener("click", () => {
    b.parentElement.querySelectorAll("button").forEach((x) => x.classList.toggle("sent", x === b));
  }));

  // inspection: switch between a pass (92) and a fix (84)
  const R = {
    pass: { score: 92, chip: "✓ 412 passed", h: "Moves on to the next room.", p: "Reception sees 412 as Ready straight away. No phone call." },
    fix: { score: 84, chip: "2 items to fix", h: "Fixes only what failed.", p: "Mirrors and glass, bathroom floor. Then she sends it back for a re-check." },
  };
  const ipBtns = [...document.querySelectorAll(".ip-switch button")];
  const showR = (k) => {
    const r = R[k];
    ipBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.r === k)));
    document.querySelectorAll(".ip-rules li").forEach((li) => li.classList.toggle("on", li.dataset.r === k));
    $("ip-score").querySelector("b").textContent = r.score;
    $("ip-score").classList.toggle("is-fix", k === "fix"); $("ip-note").classList.toggle("is-fix", k === "fix");
    $("ip-note").textContent = r.chip; $("ip-h").textContent = r.h; $("ip-p").textContent = r.p;
  };
  ipBtns.forEach((b) => b.addEventListener("click", () => showR(b.dataset.r)));
  if (ipBtns.length) showR("pass");
})();

// apply the saved or linked language once every section has rendered its text
(() => {
  let code = new URLSearchParams(location.search).get("lang");
  try { code = code || localStorage.getItem("meridian-lang"); } catch (e) {}
  if (code && code !== "en" && window.MeridianLang) window.MeridianLang.set(code, true);
})();
