/* =====================================================
   НАСТРОЙКИ — поменяйте здесь свои данные
   ===================================================== */
const CONFIG = {
  whatsapp: "70000000000",        // номер в международном формате, только цифры, без +
  telegram: "visagemadi",         // username в Telegram без @
  instagram: "visagemadi",        // username в Instagram без @
  currency: "₸",
  // Время, которое можно выбрать в форме
  slots: ["07:00", "08:30", "10:00", "11:30", "13:00", "14:30", "16:00", "17:30", "19:00"],
  // Сколько дней вперёд можно записаться
  daysAhead: 90,
};

const SERVICES = [
  { id: "day",     name: "Дневной макияж",     desc: "Свежая сияющая кожа, лёгкие акценты. Для работы, встреч, фото.", price: 15000, time: "~1 ч" },
  { id: "evening", name: "Вечерний макияж",    desc: "Выразительные глаза или губы, стойкость на всю ночь.",           price: 20000, time: "~1,5 ч" },
  { id: "wedding", name: "Свадебный образ",    desc: "Макияж + укладка, пробный образ заранее, выезд в день свадьбы.", price: 35000, time: "~3 ч" },
  { id: "hair",    name: "Укладка / прическа", desc: "Волны, пучки, собранные и голливудские укладки.",                price: 15000, time: "~1 ч" },
  { id: "combo",   name: "Макияж + укладка",   desc: "Полный образ на любое событие — экономнее, чем по отдельности.", price: 30000, time: "~2,5 ч" },
  { id: "lesson",  name: "Урок «сам себе визажист»", desc: "Разберём вашу косметичку и научимся делать макияж самой.", price: 40000, time: "~3 ч" },
];

/* ===================================================== */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const fmtPrice = (n) => "от " + n.toLocaleString("ru-RU") + " " + CONFIG.currency;

/* ---------- Ссылки ---------- */
$("#linkWhatsapp").href = `https://wa.me/${CONFIG.whatsapp}`;
$("#linkTelegram").href = `https://t.me/${CONFIG.telegram}`;
$("#linkInstagram").href = `https://instagram.com/${CONFIG.instagram}`;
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

/* ---------- Фильтр портфолио ---------- */
$("#filters").addEventListener("click", (e) => {
  const btn = e.target.closest(".chip");
  if (!btn) return;
  $$(".chip").forEach((c) => c.classList.toggle("active", c === btn));
  const f = btn.dataset.filter;
  $$(".g-item").forEach((item) => {
    const show = f === "all" || item.dataset.cat === f;
    item.classList.toggle("hide", !show);
    if (show) item.classList.add("in");
  });
});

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
  if ($("#phone").value.replace(/\D/g, "").length < 7) mark($("#phone"));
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

function toast(text) {
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = text;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add("show"));
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 500); }, 4200);
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!validate()) return;
  const via = e.submitter?.dataset.via || "whatsapp";
  const msg = buildMessage();

  if (via === "whatsapp") {
    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank");
    toast("Открываем WhatsApp — осталось нажать «Отправить» ✨");
  } else {
    // Telegram не умеет подставлять текст в личный чат, поэтому копируем его
    try { await navigator.clipboard.writeText(msg); } catch (_) { /* без буфера обмена */ }
    window.open(`https://t.me/${CONFIG.telegram}`, "_blank");
    toast("Текст заявки скопирован — вставьте его в чат Telegram ✨");
  }
});

/* ---------- Панель записи на телефоне ---------- */
const bar = $("#mobileBar");
$("#barWhatsapp").href = `https://wa.me/${CONFIG.whatsapp}`;
const heroEl = $(".hero"), bookingEl = $("#booking"), footerEl = $("#contacts");
const vis = new Map();
const barIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => vis.set(e.target, e.isIntersecting));
  // прячем панель на первом экране, у формы и в подвале
  bar.classList.toggle("show", !vis.get(heroEl) && !vis.get(bookingEl) && !vis.get(footerEl));
}, { threshold: 0.15 });
[heroEl, bookingEl, footerEl].forEach((el) => barIO.observe(el));
