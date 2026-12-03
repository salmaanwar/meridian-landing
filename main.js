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

  // S2 language switch (draft AR / FIL copy, see UNKNOWNS U-002)
  const copy = {
    en: { eyebrow: "Housekeeping software for international hotels", title: "Every room ready. In every language.",
      body: "Meridian gives each housekeeper their next room, a picture checklist and the guest's notes — in their own language, even with no signal. Your PMS keeps it all in step.",
      cta: "Start free trial", cta2: "Try the housekeeper app", trust: "30 days free · No credit card · Set up in a day" },
    ar: { eyebrow: "برنامج تدبير الغرف للفنادق الدولية", title: "كل غرفة جاهزة. بكل لغة.",
      body: "يعطي Meridian كل عامل نظافة غرفته التالية، وقائمة مهام بالصور، وملاحظات الضيف — بلغته، حتى بدون إشارة. ونظام إدارة الفندق يبقي كل شيء متزامنًا.",
      cta: "ابدأ التجربة المجانية", cta2: "جرّب تطبيق تدبير الغرف", trust: "30 يومًا مجانًا · بدون بطاقة ائتمان · جاهز في يوم واحد" },
    fil: { eyebrow: "Housekeeping software para sa mga internasyonal na hotel", title: "Handa ang bawat kuwarto. Sa bawat wika.",
      body: "Binibigay ng Meridian sa bawat housekeeper ang susunod na kuwarto, checklist na may larawan at mga tala ng bisita — sa sarili nilang wika, kahit walang signal.",
      cta: "Simulan ang libreng trial", cta2: "Subukan ang housekeeper app", trust: "30 araw na libre · Walang credit card · Handa sa isang araw" },
    fr: { title: "Chaque chambre prête. Dans chaque langue.", cta2: "Essayer l'appli des équipes d'étage" },
    de: { title: "Jedes Zimmer bereit. In jeder Sprache.", cta2: "Die Housekeeping-App testen" },
    ko: { title: "모든 객실 준비 완료. 모든 언어로.", cta2: "하우스키퍼 앱 체험하기" },
  };
  // shared language dropdown (hero + greeting): button + listbox, arrow keys, Enter, Escape
  const lselPick = new Map();
  const lsel = (root, onPick) => {
    const btn = root.querySelector(".lsel-btn"), list = root.querySelector(".lsel-list"), cur = root.querySelector(".lsel-cur");
    const opts = [...list.querySelectorAll("[role=option]")];
    let act = 0;
    const mark = (i) => { act = i; opts.forEach((o, k) => o.classList.toggle("act", k === i)); list.setAttribute("aria-activedescendant", opts[i].id); };
    const open = (v) => {
      btn.setAttribute("aria-expanded", String(v)); list.hidden = !v; root.classList.toggle("open", v);
      if (v) { mark(Math.max(0, opts.findIndex((o) => o.getAttribute("aria-selected") === "true"))); list.focus(); }
    };
    const choose = (i, silent) => {
      opts.forEach((o, k) => o.setAttribute("aria-selected", String(k === i)));
      cur.textContent = opts[i].firstChild.textContent; cur.lang = opts[i].dataset.lang;
      btn.setAttribute("aria-label", btn.getAttribute("aria-label").replace(/:.*/, ": " + cur.textContent));
      if (!silent) onPick(opts[i].dataset.lang, i);
    };
    btn.addEventListener("click", () => open(list.hidden));
    opts.forEach((o, i) => { o.addEventListener("click", () => { choose(i); open(false); btn.focus(); }); o.addEventListener("mousemove", () => mark(i)); });
    list.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); mark(Math.min(opts.length - 1, act + 1)); }
      else if (e.key === "ArrowUp") { e.preventDefault(); mark(Math.max(0, act - 1)); }
      else if (e.key === "Home") { e.preventDefault(); mark(0); }
      else if (e.key === "End") { e.preventDefault(); mark(opts.length - 1); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(act); open(false); btn.focus(); }
      else if (e.key === "Escape" || e.key === "Tab") { open(false); if (e.key === "Escape") btn.focus(); }
    });
    document.addEventListener("click", (e) => { if (!root.contains(e.target)) open(false); });
    lselPick.set(root, choose);
  };

  const heroCopy = document.getElementById("hero-copy");
  lsel(document.querySelector(".lsel-hero"), (l) => {
    heroCopy.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = copy[l][el.dataset.i18n]; });
    heroCopy.lang = l; heroCopy.dir = l === "ar" ? "rtl" : "ltr";
  });

  // language section: greeting cycles through the languages every 3s until the user picks one
  const G = [["English", "Good morning, Joy", "ltr", "en"], ["العربية", "صباح الخير، جوي", "rtl", "ar"], ["Filipino", "Magandang umaga, Joy", "ltr", "fil"],
    ["Français", "Bonjour, Joy", "ltr", "fr"], ["Deutsch", "Guten Morgen, Joy", "ltr", "de"], ["한국어", "좋은 아침이에요, 조이", "ltr", "ko"]];
  const gBox = document.getElementById("greet"), gTxt = document.getElementById("greet-text"), gLang = document.getElementById("greet-lang");
  const gSel = document.querySelector(".lsel-greet");
  let gi = 0, gAuto = !reduce.matches;
  const setG = (i) => {
    gi = i; gTxt.classList.add("out");
    setTimeout(() => {
      const [l, t, d, code] = G[i]; gLang.textContent = l; gTxt.textContent = t; gBox.dir = d; gTxt.lang = code;
      gTxt.classList.remove("out");
    }, 300);
  };
  if (gSel) {
    lsel(gSel, (code, i) => { gAuto = false; setG(i); });
    setInterval(() => { if (gAuto && !document.hidden && !gSel.classList.contains("open")) { const n = (gi + 1) % G.length; setG(n); lselPick.get(gSel)(n, true); } }, 3000);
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
    b.parentElement.querySelectorAll("button").forEach((x) => { x.classList.remove("sent"); x.textContent = x.textContent.replace(" ✓", ""); });
    b.classList.add("sent"); b.textContent += " ✓";
  }));

  // inspection
  const items = [...document.querySelectorAll("#insp-list button")];
  const score = $("insp-score"), go = $("insp-go"), note = $("io-note");
  const render = (pop) => {
    const failed = items.filter((b) => b.getAttribute("aria-pressed") === "true");
    const pts = 100 - failed.reduce((a, b) => a + +b.dataset.w, 0);
    const pass = pts >= 90;
    score.querySelector("b").textContent = pts; score.classList.toggle("low", !pass);
    go.textContent = pass ? "Pass · 412 is ready" : `Send back to Joy · ${failed.length} ${failed.length === 1 ? "item" : "items"}`;
    go.classList.toggle("is-back", !pass);
    note.classList.toggle("is-back", !pass);
    const name = (b) => b.firstChild.textContent.trim();
    note.innerHTML = pass
      ? `<h4><i>✓</i>412 passed · ${pts}/100</h4><p>${failed.length ? "Small note: " + failed.map(name).join(", ").toLowerCase() + "." : "Nothing to fix. Nice work."}</p><div class="io-ready">● Reception: 412 is ready</div>`
      : `<h4><i>!</i>412 needs a fix · ${pts}/100</h4><p>Fix only these, then send it back:</p><ul class="io-items">${failed.map((b) => `<li><span class="ph">📷</span>${name(b)}</li>`).join("")}</ul><div class="io-fix">Fixed · send for re-check</div>`;
    if (pop && !reduce.matches) { note.classList.remove("pop"); void note.offsetWidth; note.classList.add("pop"); }
  };
  items.forEach((b) => b.addEventListener("click", () => { b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); render(false); }));
  go.addEventListener("click", () => render(true));
  render(false);
})();
