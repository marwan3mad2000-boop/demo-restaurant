/* الصور متخزنة كنص base64 في ملفات .b64 - بنحولها لصور وقت التحميل */
document.querySelectorAll('img[data-b64]').forEach(function (img) {
  fetch(img.dataset.b64).then(function (r) { return r.text(); }).then(function (txt) {
    img.src = 'data:image/webp;base64,' + txt.trim();
  }).catch(function () { });
});

/* ====== إعدادات سريعة ====== */
// بدّل رقم الواتساب برقم المطعم (بصيغة دولية من غير + أو أصفار في الأول)
const WHATSAPP = "201015776031";
const ORDER_MSG = "السلام عليكم، عايز أطلب من منيو زيتون 🍽️";

/* ====== أدوات ====== */
const ar = (n) => String(n).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
const waUrl = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* كل أزرار الواتساب */
$$(".wa-link").forEach((a) => {
  a.href = waUrl(ORDER_MSG);
  a.target = "_blank";
  a.rel = "noopener";
});

/* ====== الهيدر ====== */
const header = $("#header");
const burger = $("#burger");
const nav = $("#nav");

burger?.addEventListener("click", () => {
  const open = burger.getAttribute("aria-expanded") === "true";
  burger.setAttribute("aria-expanded", String(!open));
  nav.classList.toggle("is-open", !open);
});
$$("#nav a").forEach((a) =>
  a.addEventListener("click", () => {
    nav.classList.remove("is-open");
    burger?.setAttribute("aria-expanded", "false");
  })
);
const onScroll = () => header?.classList.toggle("is-stuck", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* ====== فلتر المنيو ====== */
const chips = $$(".chip");
const dishes = $$(".dish");
chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => {
      c.classList.toggle("is-on", c === chip);
      c.setAttribute("aria-selected", String(c === chip));
    });
    const cat = chip.dataset.cat;
    dishes.forEach((d) => {
      d.hidden = cat !== "all" && d.dataset.cat !== cat;
    });
  });
});

/* ====== نموذج الحجز ====== */
const form = $("#bookForm");
const success = $("#bookSuccess");
const successText = $("#bookSuccessText");
const waLink = $("#bookWaLink");
const dateInput = $("#date");
const timeSelect = $("#time");

/* أقرب تاريخ = النهاردة */
const today = new Date();
const iso = (d) => d.toISOString().slice(0, 10);
dateInput.min = iso(today);

/* أوقات الحجز كل نص ساعة من ١٢ الضهر لـ ١١ بالليل */
const slots = [];
for (let h = 12; h <= 23; h++) {
  for (const m of [0, 30]) {
    if (h === 23 && m === 30) continue;
    const suffix = h < 12 ? "ص" : "م";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    slots.push(`${ar(h12)}:${ar(String(m).padStart(2, "0"))} ${suffix}`);
  }
}
timeSelect.insertAdjacentHTML(
  "beforeend",
  slots.map((s) => `<option value="${s}">${s}</option>`).join("")
);

const phoneOk = (v) => /^01[0125][0-9]{8}$/.test(v.replace(/[\s-]/g, ""));

function setErr(name, msg) {
  const field = form.querySelector(`[name="${name}"]`)?.closest(".field");
  const box = form.querySelector(`[data-err-for="${name}"]`);
  if (box) box.textContent = msg || "";
  field?.classList.toggle("has-err", Boolean(msg));
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  let ok = true;

  if (!data.name || data.name.trim().length < 2) {
    setErr("name", "اكتب اسمك من فضلك");
    ok = false;
  } else setErr("name", "");

  if (!phoneOk(data.phone || "")) {
    setErr("phone", "رقم الموبايل لازم يكون ١١ رقم ويبدأ بـ 01");
    ok = false;
  } else setErr("phone", "");

  if (!data.date) {
    setErr("date", "اختار يوم الحجز");
    ok = false;
  } else setErr("date", "");

  if (!data.time) {
    setErr("time", "اختار وقت الحجز");
    ok = false;
  } else setErr("time", "");

  if (!data.people) {
    setErr("people", "اختار عدد الأشخاص");
    ok = false;
  } else setErr("people", "");

  if (!ok) {
    form.querySelector(".has-err input, .has-err select")?.focus();
    return;
  }

  const prettyDate = new Intl.DateTimeFormat("ar-EG", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(data.date + "T12:00:00"));

  const msg =
    `حجز طاولة في زيتون\n` +
    `الاسم: ${data.name.trim()}\n` +
    `الموبايل: ${data.phone.trim()}\n` +
    `التاريخ: ${prettyDate}\n` +
    `الوقت: ${data.time}\n` +
    `عدد الأشخاص: ${data.people}\n` +
    `الجلسة: ${data.area}` +
    (data.notes ? `\nملاحظات: ${data.notes.trim()}` : "");

  successText.textContent = `حجز باسم ${data.name.trim()} يوم ${prettyDate} الساعة ${data.time} لـ ${data.people} أفراد. اضغط الزرار تحت وابعت الرسالة على واتساب وهنأكدلك الحجز.`;
  waLink.href = waUrl(msg);
  form.hidden = true;
  success.hidden = false;
  success.scrollIntoView({ behavior: "smooth", block: "center" });
  window.open(waUrl(msg), "_blank", "noopener");
});

$("#bookAgain")?.addEventListener("click", () => {
  form.reset();
  form.hidden = false;
  success.hidden = true;
  dateInput.min = iso(new Date());
  form.scrollIntoView({ behavior: "smooth", block: "center" });
});

$("#year").textContent = ar(new Date().getFullYear());
