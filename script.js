/* =====================================================
   НАСТРОЙКИ — поменяйте здесь свои данные
   ===================================================== */
const CONFIG = {
  // Пустая строка "" — кнопка этого мессенджера на сайте не показывается
  instagram: "visagemadi",        // username в Instagram без @ — запись через Direct
  whatsapp: "995591248844",       // номер только цифрами, без + (+995 591 24 88 44)
  telegram: "iasribi",            // username в Telegram без @
  phoneCode: "+995",              // код страны, подставляется в поле «Телефон»
  currency: "₾",
  // Время, которое можно выбрать в форме
  slots: ["07:00", "08:30", "10:00", "11:30", "13:00", "14:30", "16:00", "17:30", "19:00"],
  // Сколько дней вперёд можно записаться
  daysAhead: 90,
};

const SERVICES = [
  { id: "day",     name: "Дневной · soft glam", desc: "Свежая сияющая кожа и мягкие акценты — для работы, встреч и фото.", price: 100, time: "~1 ч" },
  { id: "evening", name: "Вечерний glam",      desc: "Выразительные глаза, румяна и сияние — стойкость на всю ночь.",           price: 150, time: "~1,5 ч" },
  { id: "wedding", name: "Свадебный образ",    desc: "Макияж + укладка, пробный образ заранее, выезд в день свадьбы.", price: 400, time: "~3 ч" },
  { id: "hair",    name: "Укладка / прическа", desc: "Волны, пучки, собранные и голливудские укладки.",                price: 100, time: "~1 ч" },
  { id: "combo",   name: "Макияж + укладка",   desc: "Полный образ на любое событие — экономнее, чем по отдельности.", price: 220, time: "~2,5 ч" },
  { id: "lesson",  name: "Урок «сам себе визажист»", desc: "Разберём вашу косметичку и научимся делать макияж самой.", price: 250, time: "~3 ч" },
];

/* ===================================================== */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const fmtPrice = (n) => "от " + n.toLocaleString("ru-RU") + " " + CONFIG.currency;

/* ---------- Ссылки на мессенджеры ---------- */
const CHAT = {
  instagram: CONFIG.instagram ? `https://ig.me/m/${CONFIG.instagram}` : "", // сразу открывает Direct
  whatsapp: CONFIG.whatsapp ? `https://wa.me/${CONFIG.whatsapp}` : "",
  telegram: CONFIG.telegram ? `https://t.me/${CONFIG.telegram}` : "",
};
// порядок: WhatsApp удобнее всего (текст подставляется сам), затем Instagram, Telegram
const CHANNELS = ["whatsapp", "instagram", "telegram"].filter((c) => CHAT[c]);
const setLink = (el, url) => { if (url) el.href = url; else el.hidden = true; };
setLink($("#linkInstagram"), CONFIG.instagram && `https://www.instagram.com/${CONFIG.instagram}/`);
setLink($("#linkWhatsapp"), CHAT.whatsapp);
setLink($("#linkTelegram"), CHAT.telegram);

// Номер и ник видны прямо в контактах
const fmtPhone = (n) => n.startsWith("995") && n.length === 12
  ? `+995 ${n.slice(3, 6)} ${n.slice(6, 8)} ${n.slice(8, 10)} ${n.slice(10)}`
  : `+${n}`;
if (CONFIG.whatsapp) $("#linkWhatsapp").textContent = `WhatsApp ${fmtPhone(CONFIG.whatsapp)}`;
if (CONFIG.telegram) $("#linkTelegram").textContent = `Telegram @${CONFIG.telegram}`;
if (CONFIG.instagram) $("#linkInstagram").textContent = `Instagram @${CONFIG.instagram}`;

// Шаг «Отправьте заявку» называет мессенджеры, которые есть на сайте
const NAMES = { whatsapp: "WhatsApp", instagram: "Instagram", telegram: "Telegram" };
if ($("#stepChat") && CHANNELS.length) {
  const n = CHANNELS.map((c) => NAMES[c]);
  const list = n.length > 1 ? `${n.slice(0, -1).join(", ")} или ${n[n.length - 1]}` : n[0];
  $("#stepChat").textContent = `Откроется чат со мной в ${list} — с готовым текстом заявки.`;
}
$("#year").textContent = new Date().getFullYear();

/* ---------- Анимация заголовка по буквам ---------- */
let delay = 0.15;
$$(".hero-title .split").forEach((part) => {
  const text = part.textContent;
  part.textContent = "";
  [...text].forEach((ch) => {
    const s = document.createElement("span");
    s.className = "char";
    s.textContent = ch;
    s.style.animationDelay = delay.toFixed(2) + "s";
    s.setAttribute("aria-hidden", "true");
    part.appendChild(s);
    delay += 0.06;
  });
});

/* ---------- Навигация ---------- */
const nav = $("#nav");
const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 30);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
$("#burger").addEventListener("click", () => nav.classList.toggle("open"));
$$("#navLinks a").forEach((a) => a.addEventListener("click", () => nav.classList.remove("open")));

/* ---------- Карточки услуг ---------- */
$("#serviceCards").innerHTML = SERVICES.map((s, i) => `
  <article class="card reveal" style="transition-delay:${i * 0.08}s">
    <span class="num">0${i + 1}</span>
    <h3>${s.name}</h3>
    <p>${s.desc}</p>
    <div class="meta"><span class="price">${fmtPrice(s.price)}</span><span class="time">${s.time}</span></div>
    <a href="#booking" class="book-link" data-service="${s.id}">Записаться →</a>
  </article>`).join("");

/* ---------- Появление при прокрутке ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  });
}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
$$(".reveal").forEach((el) => io.observe(el));

/* ---------- Фильтр портфолио (включается, если в HTML есть блок #filters) ---------- */
if ($("#filters")) $("#filters").addEventListener("click", (e) => {
  const btn = e.target.closest(".chip");
  if (!btn) return;
  $$(".chip").forEach((c) => c.classList.toggle("active", c === btn));
  const f = btn.dataset.filter;
  $$(".g-item").forEach((item) => {
    const show = f === "all" || (item.dataset.cat || "").split(" ").includes(f);
    item.classList.toggle("hide", !show);
    if (show) item.classList.add("in");
  });
});

/* ---------- Ссылки на Instagram по всему сайту ---------- */
const igProfile = CONFIG.instagram ? `https://www.instagram.com/${CONFIG.instagram}/` : "";
["#moreWorks", "#badgeInsta", "#instaOpen"].forEach((id) => { const el = $(id); if (el) setLink(el, igProfile); });
if ($("#instaDirect")) setLink($("#instaDirect"), CHAT.instagram);
if (!CONFIG.instagram && $("#insta")) $("#insta").hidden = true;

/* ---------- Просмотр фото на весь экран ---------- */
(() => {
  const lb = $("#lightbox"), img = $("#lbImg"), cap = $("#lbCap"), count = $("#lbCount");
  let list = [], idx = 0, lastFocus = null;

  const show = (i) => {
    idx = (i + list.length) % list.length;
    const fig = list[idx];
    img.classList.add("swap");
    const next = new Image();
    next.onload = next.onerror = () => {
      img.src = next.src;
      img.alt = $("img", fig).alt;
      img.classList.remove("swap");
    };
    next.src = fig.dataset.full;
    cap.textContent = $("figcaption", fig).textContent;
    count.textContent = `${idx + 1} / ${list.length}`;
    // заранее подгружаем соседние фото
    [idx + 1, idx - 1].forEach((k) => { const f = list[(k + list.length) % list.length]; if (f) new Image().src = f.dataset.full; });
  };
  const open = (fig) => {
    list = $$(".g-item").filter((g) => !g.classList.contains("hide"));
    lastFocus = document.activeElement;
    show(list.indexOf(fig));
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    document.body.classList.add("lb-open");
    $("#lbClose").focus({ preventScroll: true });
  };
  const close = () => {
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    document.body.classList.remove("lb-open");
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };

  $("#gallery").addEventListener("click", (e) => {
    const fig = e.target.closest(".g-item");
    if (fig) open(fig);
  });
  $("#lbClose").addEventListener("click", close);
  $("#lbPrev").addEventListener("click", () => show(idx - 1));
  $("#lbNext").addEventListener("click", () => show(idx + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
  document.addEventListener("keydown", (e) => {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowRight") show(idx + 1);
    else if (e.key === "ArrowLeft") show(idx - 1);
  });
  // листание пальцем
  let x0 = null;
  lb.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 45) show(idx + (dx < 0 ? 1 : -1));
    x0 = null;
  });
})();

/* ---------- Новогодний баннер: прячется после указанной даты ---------- */
const promo = $("#promo");
if (promo && new Date() > new Date(promo.dataset.until + "T23:59:59")) promo.hidden = true;

/* ---------- Форма записи ---------- */
const form = $("#bookingForm");
const serviceSel = $("#service");
const dateInput = $("#date");
const slotsBox = $("#slots");
const summary = $("#summary");
const errorBox = $("#formError");
let chosenTime = "";

serviceSel.innerHTML =
  `<option value="" disabled selected>Выберите услугу</option>` +
  SERVICES.map((s) => `<option value="${s.id}">${s.name} — ${fmtPrice(s.price)}</option>`).join("");

// Кнопка «Записаться» на карточке сразу выбирает услугу
document.addEventListener("click", (e) => {
  const link = e.target.closest("[data-service]");
  if (link) { serviceSel.value = link.dataset.service; updateSummary(); }
});

const toISO = (d) => {
  const z = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
};
const today = new Date();
const maxDate = new Date(); maxDate.setDate(today.getDate() + CONFIG.daysAhead);
dateInput.min = toISO(today);
dateInput.max = toISO(maxDate);

function renderSlots() {
  chosenTime = "";
  if (!dateInput.value) {
    slotsBox.innerHTML = `<span class="slots-hint">Сначала выберите дату</span>`;
    return;
  }
  const isToday = dateInput.value === toISO(new Date());
  const now = new Date();
  const free = CONFIG.slots.filter((t) => {
    if (!isToday) return true;
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m > now.getHours() * 60 + now.getMinutes() + 60; // минимум за час
  });
  slotsBox.innerHTML = free.length
    ? free.map((t) => `<button type="button" class="slot" data-time="${t}">${t}</button>`).join("")
    : `<span class="slots-hint">На сегодня время закончилось — выберите другой день</span>`;
}
renderSlots();

slotsBox.addEventListener("click", (e) => {
  const b = e.target.closest(".slot");
  if (!b) return;
  $$(".slot", slotsBox).forEach((s) => s.classList.toggle("active", s === b));
  chosenTime = b.dataset.time;
  slotsBox.classList.remove("invalid");
  updateSummary();
});

dateInput.addEventListener("change", () => { renderSlots(); updateSummary(); });
document.addEventListener("click", (e) => {
  const link = e.target.closest("[data-date]");
  if (!link) return;
  const d = link.dataset.date;
  if (d >= dateInput.min && d <= dateInput.max) { dateInput.value = d; renderSlots(); updateSummary(); }
});
serviceSel.addEventListener("change", updateSummary);
form.addEventListener("input", (e) => e.target.classList.remove("invalid"));

function prettyDate(iso) {
  const d = new Date(iso + "T00:00");
  return d.toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" });
}

function updateSummary() {
  const s = SERVICES.find((x) => x.id === serviceSel.value);
  if (s && dateInput.value && chosenTime) {
    summary.innerHTML = `Вы выбрали: <b>${s.name}</b>, ${prettyDate(dateInput.value)}, в <b>${chosenTime}</b>. Стоимость ${fmtPrice(s.price)}.`;
    summary.classList.add("show");
  } else {
    summary.classList.remove("show");
  }
}

function validate() {
  let ok = true;
  const mark = (el) => { el.classList.remove("invalid"); void el.offsetWidth; el.classList.add("invalid"); ok = false; };
  if (!serviceSel.value) mark(serviceSel);
  if (!dateInput.value || dateInput.value < dateInput.min || dateInput.value > dateInput.max) mark(dateInput);
  if (!chosenTime) mark(slotsBox);
  if ($("#name").value.trim().length < 2) mark($("#name"));
  const digits = $("#phone").value.replace(/\D/g, "");
  const code = CONFIG.phoneCode.replace(/\D/g, "");
  const tooShort = digits.length < 7 || (code === "995" && digits.startsWith("995") && digits.length !== 12);
  if (tooShort) mark($("#phone"));
  errorBox.textContent = ok ? "" : "Пожалуйста, заполните отмеченные поля.";
  return ok;
}

function buildMessage() {
  const s = SERVICES.find((x) => x.id === serviceSel.value);
  const lines = [
    "Здравствуйте! Хочу записаться 💄",
    `Услуга: ${s.name}`,
    `Дата: ${prettyDate(dateInput.value)}`,
    `Время: ${chosenTime}`,
    `Имя: ${$("#name").value.trim()}`,
    `Телефон: ${$("#phone").value.trim()}`,
  ];
  const c = $("#comment").value.trim();
  if (c) lines.push(`Пожелания: ${c}`);
  return lines.join("\n");
}

function toast(text, ms = 4200) {
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = text;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add("show"));
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 500); }, ms);
}

// Кнопки отправки: показываем только настроенные мессенджеры, первая — главная
const sendBox = $("#sendButtons");
$$("[data-via]", sendBox).forEach((b) => { if (!CHAT[b.dataset.via]) b.remove(); });
CHANNELS.forEach((c, i) => {
  const b = $(`[data-via="${c}"]`, sendBox);
  b.classList.toggle("btn-ghost", i > 0);
  sendBox.appendChild(b);
});
if (CHAT.instagram || CHAT.telegram) {
  $("#sendHint").textContent = CHAT.whatsapp
    ? "В WhatsApp текст заявки подставится сам. В Instagram и Telegram он копируется — просто вставьте его в чат."
    : "Текст заявки скопируется сам — в открывшемся чате просто вставьте его и отправьте.";
}

// Копируем текст сразу, в момент нажатия — так работает и на iPhone
function copyText(text) {
  let ok = false;
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none;";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    ok = document.execCommand("copy");
    ta.remove();
  } catch (_) { /* старый способ не сработал */ }
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).catch(() => {});
    ok = true;
  }
  return ok;
}

// На телефоне открываем чат в этой же вкладке — так сразу запускается приложение
const isTouch = matchMedia("(pointer: coarse)").matches;
function openChat(url) {
  if (isTouch) { location.href = url; return; }
  const w = window.open(url, "_blank");
  if (w) { try { w.opener = null; } catch (_) { /* другой сайт */ } } else { location.href = url; }
}

let lastVia = "";
sendBox.addEventListener("click", (e) => {
  const b = e.target.closest("[data-via]");
  if (b) lastVia = b.dataset.via;
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validate()) return;
  const via = e.submitter?.dataset.via || lastVia || CHANNELS[0];
  lastVia = "";
  if (!via) return;
  const msg = buildMessage();

  if (via === "whatsapp") {
    toast("Открываем WhatsApp — осталось нажать «Отправить» ✨");
    openChat(`${CHAT.whatsapp}?text=${encodeURIComponent(msg)}`);
  } else {
    // Instagram и Telegram не умеют подставлять текст в личный чат — копируем его
    const copied = copyText(msg);
    const app = via === "instagram" ? "Direct" : "Telegram";
    toast(copied
      ? `Текст заявки скопирован — вставьте его в ${app} и отправьте ✨`
      : `Откроем ${app} — напишите, какую услугу и время вы выбрали ✨`, 7000);
    openChat(CHAT[via]);
  }
});

/* ---------- Поле телефона: код страны подставляется сам ---------- */
const phone = $("#phone");
phone.addEventListener("focus", () => {
  if (!phone.value.trim()) {
    phone.value = CONFIG.phoneCode + " ";
    requestAnimationFrame(() => phone.setSelectionRange(phone.value.length, phone.value.length));
  }
});
phone.addEventListener("blur", () => {
  if (phone.value.trim() === CONFIG.phoneCode) phone.value = "";
});

/* ---------- Панель записи на телефоне ---------- */
const bar = $("#mobileBar");
const ICONS = {
  whatsapp: '<svg width="24" height="24" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.2-.2-.5-.3Z"/></svg>',
  instagram: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.1" fill="#fff" stroke="none"/></svg>',
  telegram: '<svg width="24" height="24" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M21.4 3.6 2.9 10.8c-1.3.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.5-1.4ZM9.2 13.4l9.3-5.9c.5-.3.9-.1.5.2l-7.9 7.2-.3 3.3-1.6-4.8Z"/></svg>',
};
const barChat = $("#barChat");
const barVia = CHANNELS[0];
if (barVia) {
  barChat.href = CHAT[barVia];
  barChat.innerHTML = ICONS[barVia];
  barChat.classList.add(barVia);
  barChat.setAttribute("aria-label", `Написать в ${NAMES[barVia]}`);
} else {
  barChat.remove();
}
const heroEl = $(".hero"), bookingEl = $("#booking"), footerEl = $("#contacts");
const vis = new Map();
const barIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => vis.set(e.target, e.isIntersecting));
  // прячем панель на первом экране, у формы и в подвале
  bar.classList.toggle("show", !vis.get(heroEl) && !vis.get(bookingEl) && !vis.get(footerEl));
}, { threshold: 0.15 });
[heroEl, bookingEl, footerEl].forEach((el) => barIO.observe(el));

/* ---------- Живой фон: мерцающая пудра ---------- */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const hero = $(".hero");
  const canvas = $("#sparkles");
  const ctx = canvas.getContext("2d");
  const blobs = $("#blobs");
  const COLORS = ["#d9a46f", "#e8c39e", "#c98b7b", "#f3d6ca", "#ffffff", "#b8865b"];
  const mobile = matchMedia("(max-width: 760px)").matches;
  let W = 0, H = 0, dpr = 1, parts = [], running = true;
  const pointer = { x: -9999, y: -9999, active: false };

  const rand = (a, b) => a + Math.random() * (b - a);
  const make = (x, y, burst = false) => ({
    x: x ?? rand(0, W), y: y ?? rand(0, H),
    r: burst ? rand(1, 3) : rand(.6, 2.4),
    vx: burst ? rand(-3, 3) : rand(-.15, .15),
    vy: burst ? rand(-3.5, 1) : rand(-.45, -.1),
    c: COLORS[(Math.random() * COLORS.length) | 0],
    tw: rand(0, Math.PI * 2), tws: rand(.02, .06),
    star: Math.random() < .18,
    life: burst ? rand(60, 110) : Infinity,
  });

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round((W * H) / (mobile ? 9000 : 12000));
    parts = Array.from({ length: Math.min(n, mobile ? 70 : 140) }, () => make());
  }

  function drawStar(p, a) {
    const s = p.r * 3.2;
    ctx.globalAlpha = a;
    ctx.strokeStyle = p.c; ctx.lineWidth = .8;
    ctx.beginPath();
    ctx.moveTo(p.x - s, p.y); ctx.lineTo(p.x + s, p.y);
    ctx.moveTo(p.x, p.y - s); ctx.lineTo(p.x, p.y + s);
    ctx.stroke();
  }

  function frame() {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      // отталкивание от курсора / пальца
      if (pointer.active) {
        const dx = p.x - pointer.x, dy = p.y - pointer.y, d2 = dx * dx + dy * dy;
        if (d2 < 14000) {
          const f = (1 - d2 / 14000) * .9, d = Math.sqrt(d2) || 1;
          p.vx += (dx / d) * f; p.vy += (dy / d) * f;
          p.tw += .3;
        }
      }
      p.x += p.vx; p.y += p.vy;
      if (p.life === Infinity) {
        p.vx *= .96; p.vy = p.vy * .96 + (-.25) * .04; // плавно возвращаемся к дрейфу вверх
        if (p.y < -10) { p.y = H + 10; p.x = rand(0, W); }
        if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
      } else {
        p.vy += .06; p.vx *= .98; p.life--;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
      }
      p.tw += p.tws;
      let a = .35 + Math.sin(p.tw) * .35 + .3;
      if (p.life !== Infinity) a *= Math.min(1, p.life / 40);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.c;
      ctx.shadowColor = p.c; ctx.shadowBlur = p.r * 4;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      if (p.star && a > .75) drawStar(p, (a - .75) * 3);
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }

  const local = (e) => {
    const r = hero.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  hero.addEventListener("pointermove", (e) => {
    const { x, y } = local(e);
    pointer.x = x; pointer.y = y; pointer.active = true;
    // розовые пятна мягко тянутся за курсором
    const mx = (x / W - .5) * 40, my = (y / H - .5) * 40;
    blobs.style.transform = `translate(${mx}px, ${my}px)`;
  });
  hero.addEventListener("pointerleave", () => { pointer.active = false; blobs.style.transform = ""; });
  hero.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button")) return;
    const { x, y } = local(e);
    for (let i = 0; i < 26; i++) parts.push(make(x, y, true));
  });

  // не тратим батарею, когда первый экран не виден
  new IntersectionObserver(([e]) => {
    const was = running; running = e.isIntersecting;
    if (running && !was) requestAnimationFrame(frame);
  }).observe(hero);

  addEventListener("resize", () => { if (hero.clientWidth !== W || Math.abs(hero.clientHeight - H) > 120) resize(); });
  resize();
  requestAnimationFrame(frame);
})();

/* ---------- Видео-заставка ---------- */
(() => {
  const v = $("#heroVideo");
  if (!v) return;
  // некоторые браузеры (iPhone, Samsung, встроенные в Telegram/Instagram)
  // запускают видео сами, только если «без звука» выставлено и из кода
  // выбираем файл: чёткий 1080p для телефонов (видео на весь экран) и экранов
  // высокой чёткости, лёгкий 720p — для медленного интернета и режима экономии
  const net = navigator.connection || {};
  const slow = net.saveData || /(^|-)2g|3g/.test(net.effectiveType || "");
  const phone = matchMedia("(max-width: 760px)").matches;
  const hiDpi = (window.devicePixelRatio || 1) >= 1.5;
  v.src = slow ? "video/hero-720.mp4?v=4" : (phone || hiDpi) ? "video/hero-1080.mp4?v=4" : "video/hero-720.mp4?v=4";

  v.muted = true; v.defaultMuted = true; v.playsInline = true;
  v.setAttribute("muted", ""); v.setAttribute("playsinline", "");

  let visible = true;
  const play = () => {
    if (!visible || document.hidden) return;
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
  };

  // если телефон запретил автозапуск (режим энергосбережения на iPhone),
  // запускаем видео при первом касании или прокрутке
  const kick = () => {
    play();
    if (!v.paused) ["touchstart", "pointerdown", "scroll", "keydown"].forEach((ev) => removeEventListener(ev, kick));
  };
  ["touchstart", "pointerdown", "scroll", "keydown"].forEach((ev) => addEventListener(ev, kick, { passive: true }));

  v.addEventListener("loadeddata", play);
  v.addEventListener("canplay", play);

  // пауза, когда заставку прокрутили или свернули вкладку — экономим батарею
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    visible ? play() : v.pause();
  }, { threshold: 0.05 }).observe(v);
  document.addEventListener("visibilitychange", () => (document.hidden ? v.pause() : play()));

  play();
})();
