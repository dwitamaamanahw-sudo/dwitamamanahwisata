"use strict";
/* Interaksi tampilan: tema, globe, pengisian perencana, dan lightbox. Logika galeri ada di app.js. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const D2R = Math.PI / 180;

  /* Daftar kota: nama, negara, lintang, bujur, layanan yang dipilih otomatis */
  const CITIES = [
    ["Jakarta", "Indonesia", -6.2, 106.8, ""],
    ["Makkah", "Arab Saudi", 21.42, 39.83, "umrah"], ["Madinah", "Arab Saudi", 24.47, 39.61, "umrah"], ["Jeddah", "Arab Saudi", 21.54, 39.17, "tiket"],
    ["Dubai", "Uni Emirat Arab", 25.2, 55.27, "hotel"], ["Kairo", "Mesir", 30.04, 31.24, "hotel"], ["Istanbul", "Turki", 41.01, 28.98, "hotel"],
    ["Zurich", "Swiss", 47.38, 8.54, "hotel"], ["Roma", "Italia", 41.9, 12.5, "hotel"], ["Paris", "Prancis", 48.86, 2.35, "hotel"],
    ["London", "Britania Raya", 51.51, -.13, "hotel"], ["Nairobi", "Kenya", -1.29, 36.82, "hotel"], ["Cape Town", "Afrika Selatan", -33.92, 18.42, "hotel"],
    ["New York", "Amerika Serikat", 40.71, -74.01, "hotel"], ["Rio de Janeiro", "Brasil", -22.91, -43.17, "hotel"],
    ["Bangkok", "Thailand", 13.76, 100.5, "hotel"], ["Hanoi", "Vietnam", 21.03, 105.85, "hotel"], ["Kuala Lumpur", "Malaysia", 3.14, 101.69, "tiket"],
    ["Singapura", "Singapura", 1.35, 103.82, "tiket"], ["Manila", "Filipina", 14.6, 120.98, "tiket"], ["Beijing", "Tiongkok", 39.9, 116.41, "hotel"],
    ["Seoul", "Korea Selatan", 37.57, 126.98, "tiket"], ["Tokyo", "Jepang", 35.68, 139.69, "hotel"], ["Bali", "Indonesia", -8.41, 115.19, "hotel"],
    ["Sydney", "Australia", -33.87, 151.21, "hotel"], ["Auckland", "Selandia Baru", -36.85, 174.76, "hotel"]
    ]
    .map(([n, country, la, lo, svc]) => ({ n, country, la, lo, svc, v: vec(la, lo) }));
  function vec(la, lo) { const p = la * D2R, l = lo * D2R; return [Math.cos(p) * Math.sin(l), Math.sin(p), Math.cos(p) * Math.cos(l)]; }

  /* ---------- Mengisi perencana ---------- */
  const setField = (el, value) => { el.value = value; el.dispatchEvent(new Event("input", { bubbles: true })); };
  function plan(service, dest) {
    setField($("#plService"), service);
    if (dest != null) setField($("#plDest"), dest);
    const go = () => $("#kontak").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    go();
    // Diulang karena galeri yang selesai dimuat di tengah gulir menggeser posisi bagian ini.
    setTimeout(() => { $(dest ? "#plDate" : "#plDest").focus({ preventScroll: true }); go(); }, reduce ? 0 : 900);
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-plan]");
    if (b) plan(b.dataset.plan, b.dataset.dest);
  });

  $("#cityList").append(...CITIES.map(c => new Option("", c.n)));
  const shown = new Set($$(".dest [data-dest]").map(b => b.dataset.dest));
  $("#otherCities").append(...CITIES.slice(1).filter(c => !shown.has(c.n)).map(c => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = c.n; b.dataset.plan = c.svc; b.dataset.dest = c.n;
    return b;
  }));

  $("#qkDate").min = $("#plDate").min;
  $("#quickForm").addEventListener("submit", e => {
    e.preventDefault();
    setField($("#plPax"), $("#qkPax").value || 1);
    setField($("#plDate"), $("#qkDate").value);
    plan($("#qkService").value, $("#qkDest").value.trim());
  });

  const destChips = $("#destChips"), dateChips = $("#dateChips"), dateEl = $("#plDate"), destEl = $("#plDest");
  destChips.addEventListener("click", e => { const b = e.target.closest("button"); if (b) setField(destEl, b.dataset.v); });
  destEl.addEventListener("input", () => $$("button", destChips).forEach(b => b.classList.toggle("on", b.dataset.v.toLowerCase() === destEl.value.trim().toLowerCase())));
  const inDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  dateChips.addEventListener("click", e => { const b = e.target.closest("button"); if (b) setField(dateEl, inDays(+b.dataset.days)); });
  dateEl.addEventListener("input", () => $$("button", dateChips).forEach(b => b.classList.toggle("on", dateEl.value === inDays(+b.dataset.days))));

  const copyBtn = $("#plCopy");
  copyBtn.addEventListener("click", async () => {
    const range = document.createRange(), sel = getSelection();
    try { await navigator.clipboard.writeText($("#plPreview").textContent); copyBtn.textContent = "Tersalin"; }
    catch { range.selectNodeContents($("#plPreview")); sel.removeAllRanges(); sel.addRange(range); copyBtn.textContent = "Tekan salin pada teks terpilih"; }
    setTimeout(() => { copyBtn.textContent = "Salin pesan"; }, 2200);
  });

  /* ---------- Tema dan kepala halaman ---------- */
  const themeBtn = $("#themeToggle"), root = document.documentElement;
  const isDark = () => root.dataset.tema === "dark";
  themeBtn.setAttribute("aria-pressed", String(isDark()));
  themeBtn.addEventListener("click", () => {
    if (isDark()) delete root.dataset.tema; else root.dataset.tema = "dark";
    themeBtn.setAttribute("aria-pressed", String(isDark()));
    try { localStorage.setItem("dwitama_theme", isDark() ? "dark" : "light"); } catch {}
  });
  const header = $(".site-header"), onScroll = () => header.classList.toggle("scrolled", scrollY > 20);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- Lightbox: zoom dan tanya layanan serupa ---------- */
  const stage = $(".lb-stage"), img = $("#lbImg");
  let zoomed = false, downX = 0;
  const origin = e => { const r = stage.getBoundingClientRect(); img.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; };
  const setZoom = on => { zoomed = on; stage.classList.toggle("zoomed", on); img.style.transform = on ? "scale(2.2)" : ""; };
  img.addEventListener("pointerdown", e => { downX = e.clientX; });
  img.addEventListener("click", e => { if (Math.abs(e.clientX - downX) > 8) return; if (!zoomed) origin(e); setZoom(!zoomed); });
  stage.addEventListener("pointermove", e => { if (zoomed && e.pointerType !== "touch") origin(e); });
  $(".lb-inner").addEventListener("pointerup", e => { if (zoomed) e.stopPropagation(); }, true);
  new MutationObserver(() => setZoom(false)).observe(img, { attributes: true, attributeFilter: ["src"] });
  $("#lightbox").addEventListener("close", () => setZoom(false));
  const CAT2SVC = { "Tiket Pesawat": "tiket", "Hotel": "hotel", "Akomodasi Haji dan Umroh": "umrah", "Corporate Trip": "corporate" };
  $("#lbAsk").addEventListener("click", () => { $("#lightbox").close(); plan(CAT2SVC[$("#lbCat").textContent] || "tiket"); });

  /* ---------- Globe: seret untuk memutar, klik kota untuk merencanakan ---------- */
  const cv = $("#globe"), tip = $("#globeTip"), ctx = cv.getContext("2d");
  const COUNTRIES = [
    ["Afganistan",33,65],["Angola",-12.5,18.5],["Albania",41,20],["Andorra",42.5,1.5],["Uni Emirat Arab",24,54],["Argentina",-34,-64],["Armenia",40,45],["Antigua dan Barbuda",17.05,-61.8],["Australia",-27,133],["Austria",47.33333333,13.33333333],
    ["Azerbaijan",40.5,47.5],["Burundi",-3.5,30],["Belgia",50.83333333,4],["Benin",9.5,2.25],["Burkina Faso",13,-2],["Bangladesh",24,90],["Bulgaria",43,25],["Bahrain",26,50.55],["Bahama",24.25,-76],["Bosnia dan Herzegovina",44,18],
    ["Belarus",53,28],["Belize",17.25,-88.75],["Bolivia",-17,-65],["Brasil",-10,-55],["Barbados",13.16666666,-59.53333333],["Brunei",4.5,114.66666666],["Bhutan",27.5,90.5],["Botswana",-22,24],["Republik Afrika Tengah",7,21],["Kanada",60,-95],
    ["Swiss",47,8],["Cile",-30,-71],["Tiongkok",35,105],["Côte d’Ivoire",8,-5],["Kamerun",6,12],["Kongo - Kinshasa",0,25],["Kongo - Brazzaville",-1,15],["Kolombia",4,-72],["Komoro",-12.16666666,44.25],["Tanjung Verde",16,-24],
    ["Kosta Rika",10,-84],["Kuba",21.5,-80],["Siprus",35,33],["Ceko",49.75,15.5],["Jerman",51,9],["Jibuti",11.5,43],["Dominika",15.41666666,-61.33333333],["Denmark",56,10],["Republik Dominika",19,-70.66666666],["Aljazair",28,3],
    ["Ekuador",-2,-77.5],["Mesir",27,30],["Eritrea",15,39],["Spanyol",40,-4],["Estonia",59,26],["Etiopia",8,38],["Finlandia",64,26],["Fiji",-18,175],["Prancis",46,2],["Mikronesia",6.91666666,158.25],
    ["Gabon",-1,11.75],["Inggris Raya",54,-2],["Georgia",42,43.5],["Ghana",8,-2],["Guinea",11,-10],["Gambia",13.46666666,-16.56666666],["Guinea-Bissau",12,-15],["Guinea Ekuatorial",2,10],["Yunani",39,22],["Grenada",12.11666666,-61.66666666],
    ["Guatemala",15.5,-90.25],["Guyana",5,-59],["Honduras",15,-86.5],["Kroasia",45.16666666,15.5],["Haiti",19,-72.41666666],["Hungaria",47,20],["Indonesia",-5,120],["India",20,77],["Irlandia",53,-8],["Iran",32,53],
    ["Irak",33,44],["Islandia",65,-18],["Israel",31.47,35.13],["Italia",42.83333333,12.83333333],["Jamaika",18.25,-77.5],["Yordania",31,36],["Jepang",36,138],["Kazakhstan",48,68],["Kenya",1,38],["Kirgizstan",41,75],
    ["Kamboja",13,105],["Kiribati",1.41666666,173],["Saint Kitts dan Nevis",17.33333333,-62.75],["Korea Selatan",37,127.5],["Kuwait",29.5,45.75],["Laos",18,105],["Lebanon",33.83333333,35.83333333],["Liberia",6.5,-9.5],["Libya",25,17],["Saint Lucia",13.88333333,-60.96666666],
    ["Liechtenstein",47.26666666,9.53333333],["Sri Lanka",7,81],["Lesotho",-29.5,28.5],["Lituania",56,24],["Luksemburg",49.75,6.16666666],["Latvia",57,25],["Maroko",32,-5],["Monako",43.73333333,7.4],["Moldova",47,29],["Madagaskar",-20,47],
    ["Maladewa",3.25,73],["Meksiko",23,-102],["Kepulauan Marshall",9,168],["Makedonia Utara",41.83333333,22],["Mali",17,-4],["Malta",35.83333333,14.58333333],["Myanmar",22,98],["Montenegro",42.5,19.3],["Mongolia",46,105],["Mozambik",-18.25,35],
    ["Mauritania",20,-12],["Mauritius",-20.28333333,57.55],["Malawi",-13.5,34],["Malaysia",2.5,112.5],["Namibia",-22,17],["Niger",16,8],["Nigeria",10,8],["Nikaragua",13,-85],["Belanda",52.5,5.75],["Norwegia",62,10],
    ["Nepal",28,84],["Nauru",-0.53333333,166.91666666],["Selandia Baru",-41,174],["Oman",21,57],["Pakistan",30,70],["Panama",9,-80],["Peru",-10,-76],["Filipina",13,122],["Palau",7.5,134.5],["Papua Nugini",-6,147],
    ["Polandia",52,20],["Korea Utara",40,127],["Portugal",39.5,-8],["Paraguay",-23,-58],["Qatar",25.5,51.25],["Rumania",46,25],["Rusia",60,100],["Rwanda",-2,30],["Arab Saudi",25,45],["Sudan",15,30],
    ["Senegal",14,-14],["Singapura",1.36666666,103.8],["Kepulauan Solomon",-8,159],["Sierra Leone",8.5,-11.5],["El Salvador",13.83333333,-88.91666666],["San Marino",43.76666666,12.41666666],["Somalia",10,49],["Serbia",44,21],["Sudan Selatan",7,30],["Sao Tome dan Principe",1,7],
    ["Suriname",4,-56],["Slovakia",48.66666666,19.5],["Slovenia",46.11666666,14.81666666],["Swedia",62,15],["eSwatini",-26.5,31.5],["Seychelles",-4.58333333,55.66666666],["Suriah",35,38],["Chad",15,19],["Togo",8,1.16666666],["Thailand",15,100],
    ["Tajikistan",39,71],["Turkmenistan",40,60],["Timor Leste",-8.83333333,125.91666666],["Tonga",-20,-175],["Trinidad dan Tobago",11,-61],["Tunisia",34,9],["Turki",39,35],["Tuvalu",-8,178],["Tanzania",-6,35],["Uganda",1,32],
    ["Ukraina",49,32],["Uruguay",-33,-56],["Amerika Serikat",38,-97],["Uzbekistan",41,64],["Vatikan",41.9,12.45],["Saint Vincent dan Grenadine",13.25,-61.2],["Venezuela",8,-66],["Vietnam",16.16666666,107.83333333],["Vanuatu",-16,167],["Samoa",-13.58333333,-172.33333333],
    ["Yaman",15,48],["Afrika Selatan",-29,24],["Zambia",-15,30],["Zimbabwe",-20,30],["Palestina",31.9,35.2]
  ].map(([n, la, lo]) => ({ n, la, lo, v: vec(la, lo) }));
  /* Daratan dari Natural Earth 110m (domain publik). Tiap baris = lintang -56, -54, ...; isinya pasangan [mulai, jumlah titik] */
  const LAND = [[],[33,1],[33,2],[34,3],[35,4],[37,3,121,1],[39,3,125,2],[40,3,122,1,131,1],[41,5],[42,7,127,3,140,2],[44,6,130,4],[45,8,83,1,123,2,131,7],[47,8,85,4,126,5,133,9],[48,9,86,6,128,17],[49,10,87,7,130,18],[50,10,88,8,133,17],[50,11,89,10,102,2,134,18],[51,14,91,9,104,2,137,16],[52,14,91,10,106,2,141,14],[52,15,92,12,107,2,144,11,170,1],[51,17,93,13,109,2,147,6,155,2],[51,18,94,14,111,1,149,1,151,3,157,1],[51,19,95,13,153,1],[51,20,96,13,162,1],[50,22,96,13,144,2,158,3,162,1],[50,23,96,13,159,4,164,1],[50,21,96,14,142,1,150,2,158,5],[50,18,95,16,141,2,146,3,150,1,157,1,159,1],[50,15,95,17,140,2,145,4,150,1,154,1],[51,14,95,18,140,1,142,1,146,3],[52,13,95,19,139,1,141,1,147,2],[52,11,85,6,92,22,140,1,148,1],[49,1,51,9,83,31,129,1,138,1,150,2],[47,1,52,6,82,32,126,2,137,1,141,1,147,1,149,1],[46,2,53,1,80,30,125,3,139,3,149,1],[44,3,80,28,109,3,124,3,136,5,147,1],[40,1,42,2,79,27,108,4,122,4,132,1,134,5,145,1],[37,7,49,1,54,1,78,26,106,7,121,5,131,6,143,1],[35,5,43,1,49,1,77,25,104,8,119,6,129,6],[35,4,47,1,76,25,102,10,116,10,127,9],[34,4,75,24,100,9,113,23,137,1],[32,6,75,22,98,7,107,28],[31,6,43,1,74,21,96,5,103,30],[28,1,30,10,41,2,74,57],[27,16,73,11,85,2,92,37,132,1],[26,17,72,7,90,35,129,2],[24,19,74,4,88,34,125,1,129,2],[23,18,68,3,76,2,80,1,82,9,93,25,121,1,126,1],[22,19,66,4,75,4,80,8,90,25,116,3,123,1],[21,20,64,5,72,1,75,3,80,1,83,3,88,28],[21,19,41,1,64,4,69,1,71,4,79,3,83,31,116,1],[20,21,63,11,76,4,81,30],[20,19,41,2,59,48],[17,20,40,1,59,46],[17,14,32,7,53,3,57,43,104,1],[14,15,30,7,51,1,56,40,99,2],[6,1,14,13,29,5,49,1,53,1,57,32,95,1],[6,1,13,11,28,4,51,1,54,31,90,1],[4,3,10,12,26,2,47,3,51,1,53,31,86,1],[4,17,25,1,31,2,44,3,48,33,82,2],[5,15,21,1,24,2,29,2,35,1,42,37],[0,20,22,1,26,4,32,2,40,4,45,28],[0,1,3,10,14,1,16,3,20,2,24,4,37,4,42,25],[3,4,9,1,11,3,15,1,17,3,22,6,35,2,43,16],[9,3,14,3,20,5,39,9,50,2],[8,1,12,1,18,5,33,1,38,3],[8,1,10,1,15,5,30,1,34,2,39,1],[7,1,10,7,20,1],[9,5,24,1],[7,4]];
  const landDots = LAND.flatMap((runs, i) => {
    const la = i * 2 - 56, n = Math.round(180 * Math.cos(la * D2R)), out = [];
    for (let j = 0; j < runs.length; j += 2) for (let k = 0; k < runs[j + 1]; k++) out.push(vec(la, (runs[j] + k) * 360 / n - 180));
    return out;
  });

  const hub = CITIES[0];
  const LIFT = .16;
  const routes = CITIES.slice(1).map(city => ({ city, path: Array.from({ length: 33 }, (_, k) => {
    const f = k / 32, w = Math.acos(Math.min(1, hub.v[0] * city.v[0] + hub.v[1] * city.v[1] + hub.v[2] * city.v[2]));
    const a = Math.sin((1 - f) * w) / Math.sin(w), b = Math.sin(f * w) / Math.sin(w), up = 1 + LIFT * Math.min(1, w) * Math.sin(Math.PI * f);
    return hub.v.map((h, j) => (h * a + city.v[j] * b) * up);
  }) }));
  const START = -80 * D2R; // Jakarta dan Tanah Suci sama-sama terlihat
  let size = 0, R = 0, yaw = START, pitch = .12, focus = null, hover = null, drag = null, idleAt = 0, running = false, last = 0, t = 0, ball = null;
  let cy, sy, cp, sp;
  const rot = v => { const x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy; return [x, v[1] * cp - z * sp, v[1] * sp + z * cp]; };
  const px = p => [size / 2 + p[0] * R, size / 2 - p[1] * R];
  const visible = p => p[2] > 0 || p[0] * p[0] + p[1] * p[1] > 1;
  const clampPitch = v => Math.max(-.9, Math.min(.9, v));

  function resize() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    size = cv.clientWidth; R = size / 2 / (1 + LIFT) ;
    cv.width = cv.height = Math.round(size * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ball = ctx.createRadialGradient(size / 2 - R * .4, size / 2 - R * .45, R * .1, size / 2, size / 2, R);
    ball.addColorStop(0, "#4d3f26"); ball.addColorStop(.55, "#211b11"); ball.addColorStop(1, "#080706");
  }
  function label(text, x, y, strong) {
    ctx.font = `${strong ? 700 : 600} ${size > 420 ? 14 : 12}px "Plus Jakarta Sans",sans-serif`;
    ctx.textAlign = "center"; ctx.lineJoin = "round"; ctx.lineWidth = 4; ctx.strokeStyle = "rgba(8,7,5,.92)";
    ctx.strokeText(text, x, y); ctx.fillStyle = strong ? "#ffe6b0" : "#f7f4ec"; ctx.fillText(text, x, y);
  }
  function line(path, style, width) {
    ctx.strokeStyle = style; ctx.lineWidth = width; ctx.beginPath();
    let pen = false;
    for (const v of path) { const p = rot(v); if (!visible(p)) { pen = false; continue; } const [x, y] = px(p); if (pen) ctx.lineTo(x, y); else ctx.moveTo(x, y); pen = true; }
    ctx.stroke();
  }
  function draw() {
    cy = Math.cos(yaw); sy = Math.sin(yaw); cp = Math.cos(pitch); sp = Math.sin(pitch);
    const c = size / 2, k = size / 600;
    ctx.clearRect(0, 0, size, size);
    ctx.beginPath(); ctx.arc(c, c, R, 0, 7); ctx.fillStyle = ball; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = "rgba(243,213,146,.45)"; ctx.stroke();
    ctx.fillStyle = "#e2b155";
    const dot = Math.max(1.3, 2.9 * k);
    for (const v of landDots) {
      const p = rot(v); if (p[2] <= .02) continue;
      const [x, y] = px(p); ctx.globalAlpha = .25 + .7 * p[2]; ctx.beginPath(); ctx.arc(x, y, dot * (.55 + .45 * p[2]), 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const r of routes) if (r.city !== focus) line(r.path, `rgba(255,255,255,${focus ? .1 : .3})`, 1.1);
    if (focus) line(routes.find(r => r.city === focus).path, "#ffe6b0", 2.6);
    routes.forEach((r, i) => {
      if (focus ? r.city !== focus : i % 4) return;
      const f = (t / 5200 + i * .13) % 1, a = r.path[Math.floor(f * 32)], b = r.path[Math.floor(f * 32) + 1], q = f * 32 % 1;
      const p = rot(a.map((v, j) => v + (b[j] - v) * q)); if (!visible(p)) return;
      const [x, y] = px(p); ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7); ctx.fillStyle = "#fff"; ctx.fill();
    });
    for (const city of CITIES) {
      const p = rot(city.v); city.vis = p[2] > .05; if (!city.vis) continue;
      [city.sx, city.sy] = px(p);
      const on = city === hub || city === focus || city === hover;
      if (on) { ctx.beginPath(); ctx.arc(city.sx, city.sy, 11 + (reduce ? 0 : 2 * Math.sin(t / 400)), 0, 7); ctx.fillStyle = "rgba(255,230,176,.3)"; ctx.fill(); }
      ctx.beginPath(); ctx.arc(city.sx, city.sy, on ? 5.5 : 3.6, 0, 7); ctx.fillStyle = "#fff"; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = "#0d0c0a"; ctx.stroke();
    }
    for (const country of COUNTRIES) { const p = rot(country.v); country.vis = p[2] > .1; if (country.vis) [country.sx, country.sy] = px(p); }
    for (const city of CITIES) if (city.vis && (city === hub || city === focus || city === hover || (!focus && !hover && city.n === "Makkah"))) label(city.n, city.sx, city.sy - 16, city !== hub);
    if (hover && !hover.country && hover.vis) label(hover.n, hover.sx, hover.sy, false);
  }
  const turn = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  function loop(ts) {
    if (!running) return;
    const step = Math.min(3, (last ? ts - last : 16) / 16.7); last = ts; t = ts;
    if (!drag) {
      const target = focus ? [-focus.lo * D2R, clampPitch(focus.la * D2R)] : ts > idleAt ? [START + .45 * Math.sin(ts / 9000), .12] : null;
      if (target) { const e = 1 - Math.pow(focus ? .92 : .985, step); yaw += turn(target[0], yaw) * e; pitch += (target[1] - pitch) * e; }
    }
    draw(); requestAnimationFrame(loop);
  }
  function setFocus(city) {
    focus = city; tip.hidden = !city;
    if (city) tip.textContent = `Rencanakan ke ${city.n}`;
    if (city && reduce) { yaw = -city.lo * D2R; pitch = clampPitch(city.la * D2R); }
    if (!running) draw();
  }
  const near = (list, e, max) => {
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let best = null;
    for (const c of list) { if (!c.vis) continue; const d = Math.hypot(c.sx - x, c.sy - y); if (d < max) { max = d; best = c; } }
    return best;
  };
  cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, moved: 0 }; });
  cv.addEventListener("pointermove", e => {
    if (!drag) {
      hover = near(CITIES, e, 18) || near(COUNTRIES, e, 18);
      cv.style.cursor = hover && hover.country && hover !== hub ? "pointer" : "";
      if (!running) draw();
      return;
    }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    yaw += dx * 1.1 / R; pitch = clampPitch(pitch + dy * .9 / R);
    if (drag.moved > 6 && focus) setFocus(null);
    if (!running) draw();
  });
  const release = () => { drag = null; idleAt = performance.now() + 4000; };
  cv.addEventListener("pointercancel", release);
  cv.addEventListener("pointerup", e => { const tap = drag && drag.moved <= 6; release(); if (tap) setFocus(near(CITIES.slice(1), e, 26)); });
  cv.addEventListener("pointerleave", () => { hover = null; if (!running) draw(); });
  tip.addEventListener("click", () => { if (focus) plan(focus.svc, focus.n); });
  addEventListener("resize", () => { resize(); if (!running) draw(); });
  resize(); draw();
  if (!reduce) new IntersectionObserver(([en]) => {
    if (en.isIntersecting && !running) { running = true; last = 0; requestAnimationFrame(loop); }
    else if (!en.isIntersecting) running = false;
  }).observe(cv);
})();
