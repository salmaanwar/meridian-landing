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
  };
  const heroCopy = document.getElementById("hero-copy");
  document.querySelectorAll(".lang-switch button").forEach((b) => b.addEventListener("click", () => {
    const l = b.dataset.lang;
    document.querySelectorAll(".lang-switch button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    heroCopy.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = copy[l][el.dataset.i18n]; });
    heroCopy.lang = l; heroCopy.dir = l === "ar" ? "rtl" : "ltr";
  }));

  // custom cursor: orange circle, eased follow; grows over links, buttons and photos; native cursor kept in text fields
  const cur = document.getElementById("cursor");
  if (cur && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.documentElement.classList.add("has-cursor");
    let x = -100, y = -100, cx = x, cy = y;
    addEventListener("mousemove", (e) => { x = e.clientX; y = e.clientY; cur.classList.add("on");
      const t = e.target.closest("input, textarea");
      cur.style.visibility = t ? "hidden" : "";
      const lab = e.target.closest("[data-cursor]");
      cur.textContent = lab ? lab.dataset.cursor : "";
      cur.classList.toggle("label", !!lab);
      cur.classList.toggle("big", !lab && !!e.target.closest("a, button, summary, select, .tile, .stage, .hero-slides, .try-card"));
    }, { passive: true });
    document.addEventListener("mouseleave", () => cur.classList.remove("on"));
    const k = reduce.matches ? 1 : 0.22;
    const loop = () => { cx += (x - cx) * k; cy += (y - cy) * k; cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`; requestAnimationFrame(loop); };
    loop();
  }

  // language section: greeting cycles EN / AR / FIL every 3s until the user picks one
  const G = [["English", "Good morning, Joy", "ltr", "en"], ["العربية", "صباح الخير، جوي", "rtl", "ar"], ["Filipino", "Magandang umaga, Joy", "ltr", "fil"]];
  const gBox = document.getElementById("greet"), gTxt = document.getElementById("greet-text"), gLang = document.getElementById("greet-lang");
  const gBtns = [...document.querySelectorAll(".greet-pills button")];
  let gi = 0, gAuto = !reduce.matches;
  const setG = (i) => {
    gi = i; gTxt.classList.add("out");
    setTimeout(() => {
      const [l, t, d, code] = G[i]; gLang.textContent = l; gTxt.textContent = t; gBox.dir = d; gTxt.lang = code;
      gTxt.classList.remove("out");
    }, 300);
    gBtns.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
  };
  gBtns.forEach((b, k) => b.addEventListener("click", () => { gAuto = false; setG(k); }));
  if (gBox) setInterval(() => { if (gAuto && !document.hidden) setG((gi + 1) % G.length); }, 3000);

  // S2 hero photo series: crossfade every 5s, paused with reduced motion or when the tab is hidden
  const slides = [...document.querySelectorAll("#hero-slides .slide")], cap = document.getElementById("hero-cap");
  let si = 0;
  const show = (i) => {
    slides[si].classList.remove("on"); si = (i + slides.length) % slides.length;
    const s = slides[si]; s.loading = "eager"; s.classList.add("on"); cap.textContent = s.dataset.cap;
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

  // S9 chains: live clocks per city + checklist that keeps the group standard and swaps local items
  const CH = {"cairo": ["Meridian Cairo", "العربية", [["Prayer mat laid out, facing the Qibla", "Local"], ["Bottled water ×4, not tap", "Local"]]], "dubai": ["Meridian Dubai", "العربية · English", [["Arabic coffee and dates set-up", "Local"], ["Blackout curtains drawn by noon", "Local"]]], "manila": ["Meridian Manila", "Filipino", [["Slippers at the door", "Local"], ["Umbrella in the wardrobe", "Local"]]], "tokyo": ["Meridian Tokyo", "日本語", [["Slippers at the door", "Local"], ["Yukata folded on the bed", "Local"]]], "london": ["Meridian London", "English", [["Kettle and tea tray", "Local"], ["UK plug adapter on the desk", "Local"]]]};
  const cbtn = [...document.querySelectorAll(".clock-btn")];
  if (cbtn.length) {
    const loc = document.getElementById("cl-local"), hotel = document.getElementById("cl-hotel"), lang = document.getElementById("cl-lang"), cn = document.getElementById("cl-n"), cc = document.getElementById("cl-city");
    const pick = (k) => {
      const [h, l, items] = CH[k];
      cbtn.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.city === k)));
      hotel.textContent = h; lang.textContent = l; cn.textContent = items.length; cc.textContent = h.replace("Meridian ", "");
      loc.innerHTML = items.map(([t, g]) => `<li><span class="tick" aria-hidden="true"></span>${t}<span class="tag">${g}</span></li>`).join("");
    };
    let ci = 0, timer = null, userPicked = false;
    cbtn.forEach((b, i) => b.addEventListener("click", () => { userPicked = true; clearInterval(timer); ci = i; pick(b.dataset.city); }));
    pick(cbtn[0].dataset.city);
    const tick = () => {
      const now = new Date();
      document.querySelectorAll(".clock").forEach(el => {
        const p = new Intl.DateTimeFormat("en-GB", { timeZone: el.dataset.tz, hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" }).formatToParts(now);
        const g = t => +p.find(x => x.type === t).value, H = g("hour"), M = g("minute"), S = g("second");
        el.querySelector(".hh").style.transform = `rotate(${(H % 12) * 30 + M / 2}deg)`;
        el.querySelector(".mm").style.transform = `rotate(${M * 6 + S / 10}deg)`;
        el.querySelector(".ss").style.transform = `rotate(${S * 6}deg)`;
      });
      document.querySelectorAll(".clock-btn .time").forEach(el => { el.textContent = new Intl.DateTimeFormat("en-GB", { timeZone: el.dataset.tz, hour: "2-digit", minute: "2-digit" }).format(now); });
    };
    tick(); setInterval(tick, 1000);
    if (!reduce.matches) {
      new IntersectionObserver(([en]) => {
        clearInterval(timer);
        if (en.isIntersecting && !userPicked) timer = setInterval(() => { ci = (ci + 1) % cbtn.length; pick(cbtn[ci].dataset.city); }, 3500);
      }, { threshold: 0.4 }).observe(document.getElementById("chains"));
    }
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
      msg("name", d.name.trim() ? "" : "Please add your name."),
      msg("email", !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email) ? "Please enter a valid email." : free.test(d.email) ? "Use your work email so we can set up your hotel." : ""),
      msg("hotel", d.hotel.trim() ? "" : "Please add your hotel or group."),
      msg("rooms", d.rooms ? "" : "Please choose a range."),
      msg("pms", d.pms ? "" : "Please choose your PMS."),
    ].every(Boolean);
    if (!ok) { form.querySelector('[aria-invalid="true"]').focus(); return; }
    document.getElementById("s-email").textContent = d.email;
    form.hidden = true; const s = document.getElementById("success"); s.classList.add("show"); s.focus();
  });
})();
