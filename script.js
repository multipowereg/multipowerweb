const translations = document.querySelectorAll("[data-en][data-ar]");
const toggle = document.querySelector(".lang-toggle");
const year = document.querySelector("#year");
const heroCanvas = document.querySelector("#heroSpace");
const heroVideo = document.querySelector("#heroVideo");
const soundToggle = document.querySelector(".sound-toggle");
const heroSection = document.querySelector(".hero");
const packageForm = document.querySelector("#packageForm");
const adChoices = document.querySelector("#adChoices");
const adChoicesError = document.querySelector("#adChoicesError");
const adPlatform = null;
const adType = null;
const budgetInput = document.querySelector("#budget");
const budgetError = document.querySelector("#budgetError");
const daysSelect = document.querySelector("#days");
const daysNote = document.querySelector("#daysNote");
const baseBudget = document.querySelector("#baseBudget");
const managementFee = document.querySelector("#managementFee");
const vatFee = document.querySelector("#vatFee");
const finalTotal = document.querySelector("#finalTotal");
const phoneInput = document.querySelector("#phone");
const phoneError = document.querySelector("#phoneError");
const pageLink = document.querySelector("#pageLink");
const needsPage = document.querySelector("#needsPage");
const pagePreview = document.querySelector("#pagePreview");
const previewTitle = document.querySelector("#previewTitle");
const previewUrl = document.querySelector("#previewUrl");
const micButton = document.querySelector("#micButton");
const voiceStatus = document.querySelector("#voiceStatus");
const voicePreview = document.querySelector("#voicePreview");
const otpPanel = document.querySelector("#otpPanel");
const otpPhone = document.querySelector("#otpPhone");
const otpCode = document.querySelector("#otpCode");
const verifyOtp = document.querySelector("#verifyOtp");
const otpError = document.querySelector("#otpError");
const successPanel = document.querySelector("#successPanel");
const countdown = document.querySelector("#countdown");
const consultationForm = document.querySelector("#consultationForm");
const consultationPhone = document.querySelector("#consultationPhone");
const consultationPhoneError = document.querySelector("#consultationPhoneError");
const consultationMicButton = document.querySelector("#consultationMicButton");
const consultationVoiceStatus = document.querySelector("#consultationVoiceStatus");
const consultationVoicePreview = document.querySelector("#consultationVoicePreview");
const consultationSuccess = document.querySelector("#consultationSuccess");
const portfolioButtons = document.querySelectorAll("[data-portfolio-target]");
const portfolioPages = document.querySelectorAll("[data-portfolio-page]");
let packageChoicesReady = false;

if (year) year.textContent = new Date().getFullYear();

function currentLang() {
  return document.documentElement.lang === "ar" ? "ar" : "en";
}

function copy(en, ar) {
  return currentLang() === "ar" ? ar : en;
}

function applyLanguage(lang) {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.body.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");

  translations.forEach((node) => {
    node.textContent = node.dataset[lang];
  });

  document.querySelectorAll("[data-en-placeholder][data-ar-placeholder]").forEach((node) => {
    node.setAttribute("placeholder", node.dataset[`${lang}Placeholder`]);
  });

  document.querySelectorAll("[data-en-label][data-ar-label]").forEach((node) => {
    node.setAttribute("aria-label", node.dataset[`${lang}Label`]);
  });

  if (toggle) toggle.textContent = lang === "ar" ? "EN" : "AR";
  localStorage.setItem("multiPowerLanguage", lang);
  updateSoundButton();
  if (packageChoicesReady) {
    renderPackageChoices();
    updatePlatformCounts();
    updatePackageBudget();
  }
  window.setTimeout(() => {
    renderPortfolioFieldPage();
    renderServiceDetailPage();
  }, 0);
}

if (toggle) {
  toggle.addEventListener("click", () => {
    const next = document.documentElement.lang === "ar" ? "en" : "ar";
    applyLanguage(next);
  });

  applyLanguage(localStorage.getItem("multiPowerLanguage") || "en");
} else {
  applyLanguage(localStorage.getItem("multiPowerLanguage") || "en");
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

document.querySelectorAll(".reveal").forEach((item) => observer.observe(item));

async function playHeroVideo(withSound = true) {
  if (!heroVideo || heroSection?.classList.contains("video-failed")) return;

  heroVideo.volume = 0.85;
  heroVideo.muted = !withSound;

  try {
    await heroVideo.play();
    updateSoundButton();
  } catch (error) {
    heroVideo.muted = true;
    await heroVideo.play().catch(() => {});
    updateSoundButton();
  }
}

soundToggle?.addEventListener("click", () => {
  if (!heroVideo) return;
  playHeroVideo(heroVideo.muted);
});

heroVideo?.addEventListener("error", () => {
  heroSection?.classList.add("video-failed");
  if (soundToggle) soundToggle.hidden = true;
});

heroVideo?.querySelector("source")?.addEventListener("error", () => {
  heroSection?.classList.add("video-failed");
  if (soundToggle) soundToggle.hidden = true;
});

playHeroVideo(true);

function updateSoundButton() {
  if (!soundToggle || !heroVideo) return;

  const label = soundToggle.querySelector("span");
  const lang = document.documentElement.lang === "ar" ? "ar" : "en";
  const isPlayingSound = !heroVideo.muted;
  soundToggle.classList.toggle("is-playing", isPlayingSound);

  if (label) {
    label.textContent = isPlayingSound
      ? lang === "ar"
        ? "إيقاف الصوت"
        : "Sound Off"
      : lang === "ar"
        ? "تشغيل الصوت"
        : "Sound On";
  }
}

function startHeroSpace() {
  if (!heroCanvas) return;

  const ctx = heroCanvas.getContext("2d", { alpha: false });
  let width = 0;
  let height = 0;
  let dpr = 1;
  let stars = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = heroCanvas.clientWidth;
    height = heroCanvas.clientHeight;
    heroCanvas.width = Math.floor(width * dpr);
    heroCanvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.floor((width * height) / 6200);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.88,
      r: Math.random() * 1.25 + 0.18,
      a: Math.random() * 0.72 + 0.18,
      s: Math.random() * 0.5 + 0.15,
    }));
  }

  function drawEarth(cx, cy, radius, time) {
    const glow = ctx.createRadialGradient(cx, cy, radius * 0.5, cx, cy, radius * 1.55);
    glow.addColorStop(0, "rgba(45, 91, 138, 0.22)");
    glow.addColorStop(0.56, "rgba(255, 208, 0, 0.08)");
    glow.addColorStop(1, "rgba(255, 208, 0, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.65, 0, Math.PI * 2);
    ctx.fill();

    const ocean = ctx.createRadialGradient(cx - radius * 0.32, cy - radius * 0.48, radius * 0.1, cx, cy, radius);
    ocean.addColorStop(0, "#b8d7ff");
    ocean.addColorStop(0.18, "#2d8dd5");
    ocean.addColorStop(0.55, "#0b3f78");
    ocean.addColorStop(1, "#020713");

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = ocean;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    const rotation = (time * 0.00008) % 1;
    ctx.fillStyle = "rgba(73, 154, 92, 0.92)";
    ctx.strokeStyle = "rgba(204, 232, 190, 0.28)";
    ctx.lineWidth = Math.max(1, radius * 0.008);

    for (let i = -2; i < 5; i += 1) {
      const baseX = cx - radius + (((i + rotation) % 1) + 1) * radius * 2;
      const points = [
        [-0.42, -0.38],
        [-0.18, -0.52],
        [0.12, -0.34],
        [0.22, -0.1],
        [0.1, 0.18],
        [0.34, 0.42],
        [0.04, 0.5],
        [-0.24, 0.28],
        [-0.36, 0.02],
      ];

      ctx.beginPath();
      points.forEach(([px, py], index) => {
        const x = baseX + px * radius;
        const y = cy + py * radius;
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(255, 255, 255, 0.34)";
    for (let i = 0; i < 14; i += 1) {
      const cloudX = cx - radius + (((i * 0.18 + rotation * 1.5) % 1) + 1) * radius * 2;
      const cloudY = cy + Math.sin(i * 1.7 + time * 0.001) * radius * 0.46;
      ctx.beginPath();
      ctx.ellipse(cloudX, cloudY, radius * 0.22, radius * 0.035, Math.sin(i) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }

    const shade = ctx.createLinearGradient(cx - radius, cy, cx + radius, cy);
    shade.addColorStop(0, "rgba(0, 0, 0, 0.72)");
    shade.addColorStop(0.42, "rgba(0, 0, 0, 0.06)");
    shade.addColorStop(1, "rgba(0, 0, 0, 0.42)");
    ctx.fillStyle = shade;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.restore();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawRings(cx, cy, radius, time) {
    ctx.save();
    ctx.translate(cx, cy + radius * 0.22);
    ctx.rotate(-0.18);
    for (let i = 0; i < 4; i += 1) {
      ctx.strokeStyle = `rgba(255, 208, 0, ${0.1 + i * 0.035})`;
      ctx.lineWidth = 2 + i * 0.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * (1.55 + i * 0.2), radius * (0.22 + i * 0.04), 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const shimmer = (time * 0.0002) % 1;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.38)";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([radius * 0.34, radius * 0.18]);
    ctx.lineDashOffset = -shimmer * radius * 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 2.05, radius * 0.38, 0, Math.PI * 0.05, Math.PI * 1.35);
    ctx.stroke();
    ctx.restore();
    ctx.setLineDash([]);
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height);

    const sky = ctx.createLinearGradient(0, 0, width, height);
    sky.addColorStop(0, "#090d16");
    sky.addColorStop(0.42, "#060608");
    sky.addColorStop(1, "#010101");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    stars.forEach((star) => {
      const alpha = star.a + Math.sin(time * 0.001 * star.s + star.x) * 0.18;
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.05, alpha)})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    });

    const planetRadius = Math.min(width, height) * 0.22;
    const planetX = width * 0.58;
    const planetY = height * 0.32;
    drawRings(planetX, planetY, planetRadius, time);
    drawEarth(planetX, planetY, planetRadius, time);

    const haze = ctx.createRadialGradient(width * 0.62, height * 0.2, 0, width * 0.62, height * 0.2, width * 0.6);
    haze.addColorStop(0, "rgba(255, 208, 0, 0.12)");
    haze.addColorStop(1, "rgba(255, 208, 0, 0)");
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, width, height);

    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(draw);
}

startHeroSpace();

const adOptions = {
  facebook: [
    "Awareness / زيادة الوعي",
    "Traffic / زيارات للموقع أو الصفحة",
    "Engagement / تفاعل",
    "Leads / عملاء محتملين",
    "App Promotion / ترويج تطبيق",
    "Sales / مبيعات",
    "Reels Ads / إعلانات ريلز",
    "Stories Ads / إعلانات ستوري",
    "Messenger Ads / رسائل ماسنجر",
  ],
  instagram: [
    "Awareness / زيادة الوعي",
    "Traffic / زيارات",
    "Engagement / تفاعل",
    "Leads / عملاء محتملين",
    "Sales / مبيعات",
    "Feed Ads / إعلانات الفيد",
    "Stories Ads / إعلانات ستوري",
    "Reels Ads / إعلانات ريلز",
    "Explore Ads / إعلانات اكسبلور",
  ],
  messenger: [
    "Click to Messenger / رسائل مباشرة",
    "Sponsored Messages / رسائل ممولة",
    "Lead Generation / جمع بيانات العملاء",
    "Sales Conversations / محادثات مبيعات",
  ],
  whatsapp: [
    "Click to WhatsApp / رسائل واتساب",
    "Lead Campaigns / عملاء محتملين",
    "Sales Conversations / محادثات بيع",
    "Retargeting / إعادة استهداف",
  ],
  "audience-network": [
    "Native Ads / إعلانات مدمجة",
    "Banner Ads / بانر",
    "Interstitial Ads / بين الصفحات",
    "Rewarded Video / فيديو بمكافأة",
  ],
  google: [
    "Search Ads / إعلانات البحث",
    "Display Ads / الشبكة الإعلانية",
    "Shopping Ads / إعلانات التسوق",
    "Video Ads / يوتيوب وفيديو",
    "App Ads / تطبيقات",
    "Performance Max / بيرفورمانس ماكس",
    "Demand Gen / توليد الطلب",
    "Local Ads / إعلانات محلية",
    "Remarketing / إعادة استهداف",
  ],
  tiktok: [
    "Reach / وصول",
    "Traffic / زيارات",
    "Video Views / مشاهدات فيديو",
    "Community Interaction / تفاعل المجتمع",
    "Lead Generation / عملاء محتملين",
    "Website Conversions / تحويلات الموقع",
    "App Promotion / ترويج تطبيق",
    "Spark Ads / سبارك أدز",
    "TopView / توب فيو",
  ],
  snapchat: [
    "Single Image or Video Ads / صورة أو فيديو",
    "Story Ads / ستوري",
    "Collection Ads / كوليكشن",
    "Commercials / إعلانات تجارية",
    "AR Lens / عدسات واقع معزز",
    "Filters / فلاتر",
    "Dynamic Ads / إعلانات ديناميكية",
    "Lead Generation / عملاء محتملين",
  ],
  linkedin: [
    "Sponsored Content / محتوى ممول",
    "Single Image Ads / صورة واحدة",
    "Carousel Ads / كاروسيل",
    "Video Ads / فيديو",
    "Document Ads / مستندات",
    "Event Ads / أحداث",
    "Message Ads / رسائل",
    "Conversation Ads / محادثات",
    "Text Ads / نصية",
    "Lead Gen Forms / نماذج عملاء محتملين",
  ],
};

function money(value) {
  return currentLang() === "ar"
    ? `${Math.round(value).toLocaleString("ar-EG")} جنيه`
    : `EGP ${Math.round(value).toLocaleString("en-US")}`;
}

function populateAdTypes() {
  if (!adPlatform || !adType) return;

  adType.innerHTML = "";
  adOptions[adPlatform.value].forEach((optionText) => {
    const option = document.createElement("option");
    option.value = optionText;
    option.textContent = optionText;
    adType.appendChild(option);
  });
}

function updateBudget() {
  if (!budgetInput) return false;

  const value = Number(budgetInput.value || 0);
  const isValid = value >= 2000;
  budgetError.textContent = isValid ? "" : copy("Note: the minimum starting budget is EGP 2,000.", "تنويه: الحد الأدنى للميزانية هو 2000 جنيه.");

  const base = Math.max(value, 0);
  const management = base * 0.3;
  const subtotal = base + management;
  const vat = subtotal * 0.14;
  const total = subtotal + vat;

  baseBudget.textContent = money(base);
  managementFee.textContent = money(management);
  vatFee.textContent = money(vat);
  finalTotal.textContent = money(total);

  return isValid;
}

function startCountdown() {
  if (!countdown) return;

  let remaining = 3 * 60 * 60;
  window.clearInterval(window.packageCountdown);

  function tick() {
    const hours = Math.floor(remaining / 3600);
    const minutes = Math.floor((remaining % 3600) / 60);
    const seconds = remaining % 60;
    countdown.textContent = [hours, minutes, seconds].map((part) => String(part).padStart(2, "0")).join(":");
    remaining = Math.max(remaining - 1, 0);
  }

  tick();
  window.packageCountdown = window.setInterval(tick, 1000);
}

adPlatform?.addEventListener("change", populateAdTypes);
budgetInput?.addEventListener("input", updateBudget);

packageForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!updateBudget()) {
    budgetInput.focus();
    return;
  }

  successPanel.hidden = false;
  startCountdown();
  successPanel.scrollIntoView({ behavior: "smooth", block: "center" });
});

populateAdTypes();
updateBudget();

const packageAdGroups = [
  {
    accent: "accent-facebook",
    titleEn: "Facebook",
    titleAr: "فيس بوك / Facebook",
    sloganEn: "Wide reach and direct engagement with your core audience.",
    sloganAr: "وصول واسع وتفاعل مباشر مع جمهورك الأساسي.",
    logos: [{ name: "Facebook", src: "https://cdn.simpleicons.org/facebook/1877F2" }],
  },
  {
    accent: "accent-instagram",
    titleEn: "Instagram",
    titleAr: "إنستجرام / Instagram",
    sloganEn: "Strong visual content for reach and trust building.",
    sloganAr: "محتوى بصري قوي للانتشار وبناء الثقة.",
    logos: [{ name: "Instagram", src: "https://cdn.simpleicons.org/instagram/E4405F" }],
  },
  {
    accent: "accent-messenger",
    titleEn: "Messenger",
    titleAr: "ماسنجر / Messenger",
    sloganEn: "Faster conversations and lead conversion from messages.",
    sloganAr: "محادثات أسرع وتحويل العملاء من الرسائل.",
    logos: [{ name: "Messenger", src: "https://cdn.simpleicons.org/messenger/00B2FF" }],
  },
  {
    accent: "accent-whatsapp",
    titleEn: "WhatsApp",
    titleAr: "واتساب / WhatsApp",
    sloganEn: "Direct, easy contact with ready-to-buy customers.",
    sloganAr: "تواصل مباشر وسهل مع العملاء الجاهزين.",
    logos: [{ name: "WhatsApp", src: "https://cdn.simpleicons.org/whatsapp/25D366" }],
  },
  {
    accent: "accent-google",
    titleEn: "Google Ads",
    titleAr: "جوجل أدورد / Google Ads",
    sloganEn: "Appear at search intent moments and convert more qualified buyers.",
    sloganAr: "ظهور في لحظة البحث وتحويل أعلى للمهتمين.",
    logos: [{ name: "Google Ads", src: "https://cdn.simpleicons.org/googleads/4285F4" }],
  },
  {
    accent: "accent-tiktok",
    titleEn: "TikTok Ads",
    titleAr: "تيك توك / TikTok Ads",
    sloganEn: "Fast reach through short, high-motion content.",
    sloganAr: "وصول سريع بمحتوى قصير وحركة عالية.",
    logos: [{ name: "TikTok", src: "https://cdn.simpleicons.org/tiktok/FFFFFF" }],
  },
  {
    accent: "accent-snapchat",
    titleEn: "Snapchat Ads",
    titleAr: "سناب شات / Snapchat Ads",
    sloganEn: "Quick visual exposure for an active daily audience.",
    sloganAr: "ظهور بصري سريع لجمهور يومي نشط.",
    logos: [{ name: "Snapchat", src: "https://cdn.simpleicons.org/snapchat/FFFC00" }],
  },
  {
    accent: "accent-linkedin",
    titleEn: "LinkedIn Ads",
    titleAr: "لينكد إن / LinkedIn Ads",
    sloganEn: "Precise B2B targeting for companies and decision makers.",
    sloganAr: "استهداف مهني دقيق للشركات وصناع القرار.",
    logos: [{ name: "LinkedIn", src: "https://upload.wikimedia.org/wikipedia/commons/8/81/LinkedIn_icon.svg" }],
  },
];

function packageMoney(value) {
  return currentLang() === "ar"
    ? `${Math.round(value).toLocaleString("ar-EG")} جنيه`
    : `EGP ${Math.round(value).toLocaleString("en-US")}`;
}

function renderPackageChoices() {
  if (!adChoices) return;
  adChoices.innerHTML = packageAdGroups
    .map(
      (group) => `
        <label class="platform-group platform-only ${group.accent}">
          <input type="checkbox" name="adSelections" value="${copy(group.titleEn, group.titleAr)}" />
          <span class="platform-logo-stack" aria-hidden="true">
            ${group.logos.map((logo) => `<img src="${logo.src}" alt="" title="${logo.name}" />`).join("")}
          </span>
          <span class="platform-text">
            <strong>${copy(group.titleEn, group.titleAr)}</strong>
            <small>${copy(group.sloganEn, group.sloganAr)}</small>
          </span>
        </label>
      `
    )
    .join("");
}

function updatePlatformCounts() {
  document.querySelectorAll(".platform-group").forEach((group) => {
    const count = group.querySelectorAll('input[name="adSelections"]:checked').length;
    const countLabel = group.querySelector("[data-count]");
    if (countLabel) countLabel.textContent = count ? copy(`${count} selected`, `${count} اختيار`) : copy("0 selected", "0 اختيار");
  });
}

function selectedAdCount() {
  return document.querySelectorAll('input[name="adSelections"]:checked').length;
}

function validateAdChoices() {
  const valid = selectedAdCount() > 0;
  if (adChoicesError) {
    adChoicesError.textContent = valid ? "" : copy("Choose at least one ad platform.", "اختر منصة أو نوع إعلان واحد على الأقل.");
  }
  return valid;
}

function syncDaysOptions(budget) {
  if (!daysSelect) return;
  const allowed = budget >= 15000 ? [3, 7, 10, 14, 21, 30, 45, 60, 90] : budget >= 5000 ? [7] : [3];
  Array.from(daysSelect.options).forEach((option) => {
    const enabled = allowed.includes(Number(option.value));
    option.disabled = !enabled;
    option.hidden = !enabled;
  });
  if (!allowed.includes(Number(daysSelect.value))) {
    daysSelect.value = String(allowed[0]);
  }
  if (daysNote) {
    daysNote.textContent =
      budget >= 15000
        ? copy("Your budget allows all available campaign durations.", "ميزانيتك تتيح اختيار كل المدد المتاحة.")
        : budget >= 5000
          ? copy("A budget of EGP 5,000 allows a one-week duration.", "ميزانية 5000 جنيه تتيح مدة أسبوع.")
          : copy("A budget of EGP 2,000 allows the minimum duration: 3 days only.", "ميزانية 2000 جنيه تتيح أقل مدة للإعلان: 3 أيام فقط.");
  }
}

function updatePackageBudget() {
  if (!budgetInput) return false;
  const value = Number(budgetInput.value || 0);
  const isValid = value >= 2000;
  budgetError.textContent = isValid ? "" : copy("Note: the minimum starting budget is EGP 2,000.", "تنويه: الحد الأدنى للميزانية هو 2000 جنيه.");
  syncDaysOptions(value);

  const base = Math.max(value, 0);
  const management = base * 0.3;
  const subtotal = base + management;
  const vat = subtotal * 0.14;
  const total = subtotal + vat;

  baseBudget.textContent = packageMoney(base);
  managementFee.textContent = packageMoney(management);
  vatFee.textContent = packageMoney(vat);
  finalTotal.textContent = packageMoney(total);
  return isValid;
}

function validatePhone() {
  if (!phoneInput) return true;
  const value = phoneInput.value.trim();
  const valid = /^(\+?20|0)?1[0125][0-9]{8}$/.test(value);
  phoneError.textContent = valid ? "" : copy("Enter a valid Egyptian mobile number, e.g. 01012345678.", "اكتب رقم موبايل مصري صحيح مثل 01012345678.");
  return valid;
}

function updatePagePreview() {
  if (!pageLink || !pagePreview || !previewUrl || !previewTitle) return;
  const value = pageLink.value.trim();
  const disabled = needsPage?.checked;
  pageLink.disabled = Boolean(disabled);
  if (disabled) {
    pagePreview.hidden = true;
    return;
  }
  if (!value) {
    pagePreview.hidden = true;
    return;
  }
  try {
    const url = new URL(value);
    previewTitle.textContent = url.hostname.replace(/^www\./, "");
    previewUrl.textContent = url.href;
    previewUrl.href = url.href;
    pagePreview.hidden = false;
  } catch (error) {
    pagePreview.hidden = true;
  }
}

function goToRequestSuccess() {
  window.location.href = "request-success.html";
}

let mediaRecorder;
let recordedChunks = [];
let consultationRecorder;
let consultationChunks = [];

async function toggleRecording() {
  if (!micButton || !voiceStatus || !voicePreview) return;
  if (mediaRecorder?.state === "recording") {
    mediaRecorder.stop();
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    recordedChunks = [];
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.addEventListener("dataavailable", (event) => {
      if (event.data.size > 0) recordedChunks.push(event.data);
    });
    mediaRecorder.addEventListener("stop", () => {
      stream.getTracks().forEach((track) => track.stop());
      const blob = new Blob(recordedChunks, { type: "audio/webm" });
      voicePreview.src = URL.createObjectURL(blob);
      voicePreview.hidden = false;
      micButton.classList.remove("is-recording");
      voiceStatus.textContent = copy("Voice note recorded. You can listen before sending.", "تم تسجيل الفويس نوت. يمكنك سماعه قبل الإرسال.");
    });
    mediaRecorder.start();
    micButton.classList.add("is-recording");
    voiceStatus.textContent = copy("Recording... click the mic again to stop.", "جاري التسجيل... اضغط على المايك مرة أخرى للإيقاف.");
  } catch (error) {
    voiceStatus.textContent = copy("The browser blocked microphone access. Enable microphone permission and try again.", "المتصفح لم يسمح باستخدام المايك. فعّل صلاحية الميكروفون وجرب مرة أخرى.");
  }
}

function validateConsultationPhone() {
  if (!consultationPhone || !consultationPhoneError) return true;
  const value = consultationPhone.value.trim();
  const valid = /^(\+?20|0)?1[0125][0-9]{8}$/.test(value);
  consultationPhoneError.textContent = valid ? "" : copy("Enter a valid Egyptian mobile number, e.g. 01012345678.", "اكتب رقم موبايل مصري صحيح مثل 01012345678.");
  return valid;
}

async function toggleConsultationRecording() {
  if (!consultationMicButton || !consultationVoiceStatus || !consultationVoicePreview) return;
  if (consultationRecorder?.state === "recording") {
    consultationRecorder.stop();
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    consultationChunks = [];
    consultationRecorder = new MediaRecorder(stream);
    consultationRecorder.addEventListener("dataavailable", (event) => {
      if (event.data.size > 0) consultationChunks.push(event.data);
    });
    consultationRecorder.addEventListener("stop", () => {
      stream.getTracks().forEach((track) => track.stop());
      const blob = new Blob(consultationChunks, { type: "audio/webm" });
      consultationVoicePreview.src = URL.createObjectURL(blob);
      consultationVoicePreview.hidden = false;
      consultationMicButton.classList.remove("is-recording");
      consultationVoiceStatus.textContent = copy("Voice note recorded. You can listen before sending the consultation request.", "تم تسجيل الفويس نوت. يمكنك سماعه قبل إرسال طلب الاستشارة.");
    });
    consultationRecorder.start();
    consultationMicButton.classList.add("is-recording");
    consultationVoiceStatus.textContent = copy("Recording... click the mic again to stop.", "جاري التسجيل... اضغط على المايك مرة أخرى للإيقاف.");
  } catch (error) {
    consultationVoiceStatus.textContent = copy("The browser blocked microphone access. Enable microphone permission and try again.", "المتصفح لم يسمح باستخدام المايك. فعّل صلاحية الميكروفون وجرب مرة أخرى.");
  }
}

packageChoicesReady = true;
renderPackageChoices();
updatePlatformCounts();
updatePackageBudget();
updatePagePreview();

adChoices?.addEventListener("change", validateAdChoices);
adChoices?.addEventListener("change", updatePlatformCounts);
budgetInput?.addEventListener("input", updatePackageBudget);
phoneInput?.addEventListener("input", validatePhone);
consultationPhone?.addEventListener("input", validateConsultationPhone);
pageLink?.addEventListener("input", updatePagePreview);
needsPage?.addEventListener("change", updatePagePreview);
micButton?.addEventListener("click", toggleRecording);
consultationMicButton?.addEventListener("click", toggleConsultationRecording);

packageForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  event.stopImmediatePropagation();
  const valid = validateAdChoices() && updatePackageBudget() && validatePhone();
  if (!valid) return;
  goToRequestSuccess();
}, true);

verifyOtp?.addEventListener("click", () => {
  if (!otpCode || !otpError || !successPanel || !otpPanel) return;
  if (otpCode.value.trim() !== "123456") {
    otpError.textContent = copy("The verification code is incorrect.", "كود التحقق غير صحيح.");
    return;
  }
  otpError.textContent = "";
  otpPanel.hidden = true;
  successPanel.hidden = false;
  startCountdown();
  successPanel.scrollIntoView({ behavior: "smooth", block: "center" });
});

consultationForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validateConsultationPhone()) {
    consultationPhone?.focus();
    return;
  }
  goToRequestSuccess();
});

portfolioButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const target = button.dataset.portfolioTarget;
    portfolioButtons.forEach((item) => item.classList.toggle("is-active", item === button));
    portfolioPages.forEach((page) => {
      page.classList.toggle("is-active", page.dataset.portfolioPage === target);
    });
    document.querySelector(".portfolio-pages")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

const portfolioFieldData = {
  food: {
    title: "أعمالنا في المطاعم والكافيهات",
    eyebrow: "Food & Beverage",
    description: "صفحة مخصصة لعرض حملات الافتتاح، وتصوير المنتجات، والريلز، وإعلانات الرسائل، ونماذج زيادة الطلبات.",
    colors: ["#ffcb5f", "#64260e", "rgba(255, 163, 53, 0.24)"],
    stats: [["12+", "نموذج حملة"], ["4", "أنواع محتوى"], ["3", "مسارات طلبات"]],
    clients: [["R", "Restaurant Brand", "شعار عميل مؤقت"], ["C", "Cafe Concept", "هوية ومحتوى"], ["F", "Food Spot", "حملات طلبات"], ["B", "Bakery House", "تصوير وقائمة طعام"]],
    works: [["حملة افتتاح فرع جديد", "Reels + Meta Ads + WhatsApp", "menu-shot"], ["محتوى قائمة طعام بصري", "Photography + Offers + Posting", "store-shot"], ["زيادة الطلبات", "Messages + Retargeting + Creative", "beauty-shot"]],
    services: [["تصوير المنتجات", "صور وفيديوهات قصيرة قابلة للإعلانات."], ["حملات الرسائل", "تحويل المشاهدات إلى طلبات واتساب أو ماسنجر."], ["خطة عروض", "تصميم عروض أسبوعية وشهرية مرتبطة بالمواسم."]],
  },
  medical: {
    title: "أعمالنا في العيادات والمراكز الطبية",
    eyebrow: "Medical Marketing",
    description: "صفحة مخصصة للحملات الطبية: بناء الثقة، والمحتوى التوعوي، وصفحات الهبوط، ونماذج حجز المرضى.",
    colors: ["#82f6ff", "#074a67", "rgba(117, 244, 255, 0.2)"],
    stats: [["9+", "نموذج Lead"], ["5", "محاور محتوى"], ["24h", "متابعة رسائل"]],
    clients: [["M", "Medical Center", "حجوزات واستشارات"], ["D", "Dental Clinic", "محتوى لبناء الثقة"], ["C", "Care Clinic", "Leads"], ["H", "Health Hub", "صفحة هبوط"]],
    works: [["حملة حجوزات لعيادة", "Lead Form + Trust Content", "clinic-shot"], ["محتوى توعوي طبي", "Carousel + Reels + Scripts", "academy-shot"], ["صفحة هبوط لخدمة طبية", "Landing + Tracking + Reports", "estate-shot"]],
    services: [["محتوى ثقة", "شرح الخدمات بشكل واضح واحترافي."], ["Lead Generation", "نماذج حجز وفلترة بيانات العملاء."], ["Tracking", "قياس مصادر الحجوزات وتحسين التكلفة."]],
  },
  realestate: {
    title: "أعمالنا في العقارات والتشطيبات",
    eyebrow: "Real Estate",
    description: "نماذج عرض المشروعات، طلبات المعاينة، حملات واتساب، وتصميم مسار متابعة للمهتمين.",
    colors: ["#d8b27b", "#312412", "rgba(216, 178, 123, 0.22)"],
    stats: [["7", "مشروعات"], ["3", "Funnels"], ["360", "عرض بصري"]],
    clients: [["E", "Estate Group", "مشروعات"], ["P", "Property Line", "معاينات"], ["V", "Vista Build", "تشطيبات"], ["U", "Urban Co", "هوية"]],
    works: [["حملة مشروع سكني", "Video Ads + WhatsApp Leads", "estate-shot"], ["بروفايل شركة تشطيبات", "Branding + Social Templates", "clinic-shot"], ["إعلانات معاينات", "Audience + Funnel + Reports", "menu-shot"]],
    services: [["عرض المشروع", "تحويل المميزات إلى قصة بيع واضحة."], ["WhatsApp Funnel", "تجميع المهتمين وتنظيم المتابعة."], ["فيديوهات قصيرة", "مشاهد سريعة توضح القيمة والموقع."]],
  },
  education: {
    title: "أعمالنا في التعليم والتدريب",
    eyebrow: "Education",
    description: "إطلاق كورسات، وحملات تسجيل، ومحتوى لإثبات الخبرة، وسيناريوهات متابعة للطلاب والمهتمين.",
    colors: ["#6fa2ff", "#172862", "rgba(75, 151, 255, 0.22)"],
    stats: [["6", "Launches"], ["14", "Content Angles"], ["3", "CRM Flows"]],
    clients: [["A", "Academy", "كورسات"], ["L", "Learning Hub", "تسجيلات"], ["K", "Knowledge Lab", "محتوى"], ["T", "Training Pro", "إطلاق"]],
    works: [["إطلاق كورس جديد", "Launch Plan + Conversion Ads", "academy-shot"], ["حملة تسجيل دفعة", "Leads + CRM Scripts", "store-shot"], ["محتوى خبير/مدرب", "Reels + Authority Content", "beauty-shot"]],
    services: [["Launch Plan", "خطة إطلاق كاملة من التشويق للتسجيل."], ["Proof Content", "محتوى يثبت الخبرة ويشرح النتائج."], ["Follow-up Scripts", "رسائل متابعة لتحويل المهتم إلى طالب."]],
  },
  commerce: {
    title: "أعمالنا في المتاجر الإلكترونية",
    eyebrow: "E-commerce",
    description: "كتالوج منتجات، وإعلانات مبيعات، وإعادة استهداف، وتحسين صفحات المنتجات وتكلفة الطلب.",
    colors: ["#8bff9a", "#123d2e", "rgba(139, 255, 154, 0.2)"],
    stats: [["18", "Product Ads"], ["4", "Audiences"], ["ROAS", "Optimization"]],
    clients: [["S", "Store", "مبيعات"], ["G", "Gadgets", "كتالوج"], ["P", "Products", "Retargeting"], ["X", "X Shop", "عروض"]],
    works: [["حملة مبيعات منتجات", "Catalog + Sales Ads", "store-shot"], ["تحسين صفحة منتج", "Copy + Visuals + Offer", "menu-shot"], ["إعادة استهداف المهتمين", "Audiences + Creative Testing", "estate-shot"]],
    services: [["Catalog Ads", "إعداد المنتجات والعروض للإعلانات."], ["Creative Testing", "اختبار زوايا بيع وتصميمات مختلفة."], ["Retargeting", "إعادة جذب المهتمين وتحويلهم إلى طلبات."]],
  },
  beauty: {
    title: "أعمالنا في التجميل واللايف ستايل",
    eyebrow: "Beauty & Lifestyle",
    description: "هوية بصرية، وتصوير، وعروض، وريلز، وحملات رسائل لتحويل المتابعين إلى حجوزات.",
    colors: ["#ff75c8", "#4b102f", "rgba(255, 92, 184, 0.22)"],
    stats: [["10", "Offer Packs"], ["8", "Reels Systems"], ["Booking", "Flow"]],
    clients: [["B", "Beauty Lounge", "حجوزات"], ["V", "Vibe Studio", "محتوى"], ["N", "Nails Bar", "عروض"], ["L", "Lifestyle Lab", "هوية"]],
    works: [["حملة عروض موسمية", "Offers + Messages + Reels", "beauty-shot"], ["محتوى قبل/بعد", "Content System + Booking", "clinic-shot"], ["هوية بصرية للسوشيال", "Brand Kit + Templates", "academy-shot"]],
    services: [["Visual Identity", "شكل موحد للسوشيال والعروض."], ["Booking Campaigns", "إعلانات رسائل وحجوزات مباشرة."], ["Reels System", "أفكار فيديوهات قصيرة بشكل مستمر."]],
  },
};

const portfolioFieldDataEn = {
  food: {
    title: "Our Work in Restaurants & Cafes",
    eyebrow: "Food & Beverage",
    description: "A dedicated page for launch campaigns, food content, reels, message ads, and order-growth examples.",
    colors: portfolioFieldData.food.colors,
    stats: [["12+", "Campaign samples"], ["4", "Content types"], ["3", "Order funnels"]],
    clients: [["R", "Restaurant Brand", "Placeholder logo"], ["C", "Cafe Concept", "Identity and content"], ["F", "Food Spot", "Order campaigns"], ["B", "Bakery House", "Shoots and menu"]],
    works: [["New Branch Launch", "Reels + Meta Ads + WhatsApp", "menu-shot"], ["Visual Menu Content", "Photography + Offers + Posting", "store-shot"], ["Order Growth Campaign", "Messages + Retargeting + Creative", "beauty-shot"]],
    services: [["Product Photography", "Ad-ready photos and short videos."], ["Message Campaigns", "Turning views into WhatsApp or Messenger orders."], ["Offer Planning", "Weekly and seasonal offers built around demand."]],
  },
  medical: {
    title: "Our Work in Clinics & Medical Centers",
    eyebrow: "Medical Marketing",
    description: "Medical campaigns focused on trust, awareness content, landing pages, and patient booking leads.",
    colors: portfolioFieldData.medical.colors,
    stats: [["9+", "Lead samples"], ["5", "Content pillars"], ["24h", "Message follow-up"]],
    clients: [["M", "Medical Center", "Bookings"], ["D", "Dental Clinic", "Trust content"], ["C", "Care Clinic", "Leads"], ["H", "Health Hub", "Landing page"]],
    works: [["Clinic Booking Campaign", "Lead Form + Trust Content", "clinic-shot"], ["Medical Awareness Content", "Carousel + Reels + Scripts", "academy-shot"], ["Medical Landing Page", "Landing + Tracking + Reports", "estate-shot"]],
    services: [["Trust Content", "Clear, professional service explanation."], ["Lead Generation", "Booking forms and lead qualification."], ["Tracking", "Measuring booking sources and improving cost."]],
  },
  realestate: {
    title: "Our Work in Real Estate & Finishing",
    eyebrow: "Real Estate",
    description: "Project presentation, viewing requests, WhatsApp campaigns, and follow-up funnels for interested buyers.",
    colors: portfolioFieldData.realestate.colors,
    stats: [["7", "Projects"], ["3", "Funnels"], ["360", "Visual assets"]],
    clients: [["E", "Estate Group", "Projects"], ["P", "Property Line", "Viewings"], ["V", "Vista Build", "Finishing"], ["U", "Urban Co", "Identity"]],
    works: [["Residential Project Campaign", "Video Ads + WhatsApp Leads", "estate-shot"], ["Finishing Company Profile", "Branding + Social Templates", "clinic-shot"], ["Viewing Ads", "Audience + Funnel + Reports", "menu-shot"]],
    services: [["Project Story", "Turning features into a clear sales story."], ["WhatsApp Funnel", "Collecting and organizing interested leads."], ["Short Videos", "Fast scenes that explain value and location."]],
  },
  education: {
    title: "Our Work in Education & Training",
    eyebrow: "Education",
    description: "Course launches, enrollment campaigns, authority content, and student follow-up message flows.",
    colors: portfolioFieldData.education.colors,
    stats: [["6", "Launches"], ["14", "Content angles"], ["3", "CRM flows"]],
    clients: [["A", "Academy", "Courses"], ["L", "Learning Hub", "Enrollments"], ["K", "Knowledge Lab", "Content"], ["T", "Training Pro", "Launch"]],
    works: [["New Course Launch", "Launch Plan + Conversion Ads", "academy-shot"], ["Batch Enrollment Campaign", "Leads + CRM Scripts", "store-shot"], ["Expert Content", "Reels + Authority Content", "beauty-shot"]],
    services: [["Launch Plan", "A full launch plan from teaser to enrollment."], ["Proof Content", "Content that proves expertise and outcomes."], ["Follow-up Scripts", "Messages that convert interest into students."]],
  },
  commerce: {
    title: "Our Work in E-commerce",
    eyebrow: "E-commerce",
    description: "Product catalogs, sales ads, retargeting, product page improvements, and cost-per-order optimization.",
    colors: portfolioFieldData.commerce.colors,
    stats: [["18", "Product ads"], ["4", "Audiences"], ["ROAS", "Optimization"]],
    clients: [["S", "Store", "Sales"], ["G", "Gadgets", "Catalog"], ["P", "Products", "Retargeting"], ["X", "X Shop", "Offers"]],
    works: [["Product Sales Campaign", "Catalog + Sales Ads", "store-shot"], ["Product Page Optimization", "Copy + Visuals + Offer", "menu-shot"], ["Retargeting Campaign", "Audiences + Creative Testing", "estate-shot"]],
    services: [["Catalog Ads", "Preparing products and offers for ads."], ["Creative Testing", "Testing different sales angles and designs."], ["Retargeting", "Bringing back interested visitors and converting them."]],
  },
  beauty: {
    title: "Our Work in Beauty & Lifestyle",
    eyebrow: "Beauty & Lifestyle",
    description: "Visual identity, shoots, offers, reels, and message campaigns that turn followers into bookings.",
    colors: portfolioFieldData.beauty.colors,
    stats: [["10", "Offer packs"], ["8", "Reels systems"], ["Booking", "Flow"]],
    clients: [["B", "Beauty Lounge", "Bookings"], ["V", "Vibe Studio", "Content"], ["N", "Nails Bar", "Offers"], ["L", "Lifestyle Lab", "Identity"]],
    works: [["Seasonal Offer Campaign", "Offers + Messages + Reels", "beauty-shot"], ["Before/After Content", "Content System + Booking", "clinic-shot"], ["Social Visual Identity", "Brand Kit + Templates", "academy-shot"]],
    services: [["Visual Identity", "A consistent social and offer look."], ["Booking Campaigns", "Direct message and booking ads."], ["Reels System", "Ongoing short-form video ideas."]],
  },
};

function renderPortfolioFieldPage() {
  const title = document.querySelector("#detailTitle");
  if (!title) return;

  const params = new URLSearchParams(window.location.search);
  const field = params.get("field") || "food";
  const lang = document.documentElement.lang === "ar" ? "ar" : "en";
  const source = lang === "ar" ? portfolioFieldData : portfolioFieldDataEn;
  const data = source[field] || source.food;
  const planet = document.querySelector("#detailPlanet");

  document.title = `Multi Power | ${data.eyebrow}`;
  document.querySelector("#detailEyebrow").textContent = data.eyebrow;
  title.textContent = data.title;
  document.querySelector("#detailDescription").textContent = data.description;

  if (planet) {
    planet.style.setProperty("--planet-1", data.colors[0]);
    planet.style.setProperty("--planet-2", data.colors[1]);
    planet.style.setProperty("--planet-glow", data.colors[2]);
  }

  document.querySelector("#detailStats").innerHTML = data.stats
    .map(([value, label]) => `<div class="detail-stat"><strong>${value}</strong><span>${label}</span></div>`)
    .join("");

  document.querySelector("#detailClients").innerHTML = data.clients
    .map(([mark, name, label]) => `<article class="detail-client-card"><span>${mark}</span><strong>${name}</strong><p>${label}</p></article>`)
    .join("");

  document.querySelector("#detailWorks").innerHTML = data.works
    .map(([name, label, visual]) => `<article class="work-sample ${visual}"><strong>${name}</strong><span>${label}</span></article>`)
    .join("");

  document.querySelector("#detailServices").innerHTML = data.services
    .map(([name, label]) => `<article class="detail-service-card"><strong>${name}</strong><p>${label}</p></article>`)
    .join("");
}

renderPortfolioFieldPage();

const serviceDetailData = {
  social: {
    title: "إدارة السوشيال ميديا",
    eyebrow: "Social Media Management",
    icon: "icon-social",
    color: "#4b97ff",
    glow: "rgba(75, 151, 255, 0.22)",
    description: "نظام كامل لإدارة حضورك على السوشيال ميديا من الفكرة إلى النشر والمتابعة والتحسين.",
    includes: [["خطة محتوى شهرية", "تقسيم أفكار المحتوى حسب أهداف البيع والثقة والانتشار."], ["إدارة النشر", "تنظيم مواعيد النشر والحفاظ على شكل الحساب."], ["متابعة التفاعل", "متابعة الرسائل والتعليقات وتحويلها إلى فرص بيع."]],
    flow: [["تحليل الحساب", "نراجع الوضع الحالي ونحدد نقاط التحسين.", "academy-shot"], ["خطة المحتوى", "نرتب المحاور والأفكار والتصميمات.", "store-shot"], ["تنفيذ وتحسين", "نقيس التفاعل ونطور المحتوى شهريًا.", "clinic-shot"]],
  },
  photo: {
    title: "تصوير منتجات وخدمات",
    eyebrow: "Photography Production",
    icon: "icon-photo",
    color: "#ffd000",
    glow: "rgba(255, 208, 0, 0.24)",
    description: "تصوير احترافي يظهر المنتج أو المكان أو الخدمة بشكل واضح وقابل للاستخدام في الإعلانات والسوشيال.",
    includes: [["تصوير منتجات", "صور نظيفة ومناسبة لقائمة الطعام والمتجر والإعلانات."], ["تصوير المكان", "إظهار التجربة والديكور والثقة."], ["معالجة وتجهيز", "تعديل ألوان وتجهيز مقاسات النشر والإعلانات."]],
    flow: [["تحضير اللقطات", "Shot list حسب احتياج البراند.", "menu-shot"], ["جلسة التصوير", "تنفيذ منظم بإضاءة وتكوين مناسب.", "beauty-shot"], ["تسليم الملفات", "صور جاهزة للسوشيال والإعلانات.", "store-shot"]],
  },
  video: {
    title: "ريلز وفيديوهات قصيرة",
    eyebrow: "Short-form Video",
    icon: "icon-video",
    color: "#ff5cb8",
    glow: "rgba(255, 92, 184, 0.22)",
    description: "أفكار وسيناريوهات وتصوير ومونتاج لفيديوهات قصيرة مناسبة للانتشار والتحويل.",
    includes: [["أفكار ريلز", "زوايا فيديو تناسب المجال والجمهور."], ["تصوير ومونتاج", "إيقاع سريع وترتيب بصري واضح."], ["نسخ متعددة", "مقاسات ونسخ مناسبة للمنصات المختلفة."]],
    flow: [["سكريبت", "نكتب الفكرة والجملة الافتتاحية والدعوة لاتخاذ الإجراء.", "academy-shot"], ["إنتاج", "تصوير أو تجميع المواد.", "clinic-shot"], ["مونتاج", "إيقاع، نصوص، ألوان، وموسيقى.", "beauty-shot"]],
  },
  ads: {
    title: "إدارة الإعلانات الممولة",
    eyebrow: "Paid Ads",
    icon: "icon-ads",
    color: "#8bff9a",
    glow: "rgba(139, 255, 154, 0.2)",
    description: "إدارة حملات ممولة من التخطيط والاستهداف إلى الاختبار والتحسين وقراءة النتائج.",
    includes: [["استراتيجية إعلان", "تحديد الهدف والجمهور والميزانية."], ["اختبار المواد الإعلانية", "تجربة زوايا وتصميمات مختلفة."], ["تحسين النتائج", "متابعة التكلفة والتحويلات والتقارير."]],
    flow: [["Setup", "إعداد الحملة والتتبع.", "estate-shot"], ["Testing", "اختبار جمهور ورسائل.", "store-shot"], ["Optimization", "تحسين الميزانية والنتائج.", "menu-shot"]],
  },
  brand: {
    title: "هوية بصرية وبراندنج",
    eyebrow: "Branding",
    icon: "icon-brand",
    color: "#f0b35b",
    glow: "rgba(240, 179, 91, 0.22)",
    description: "تطوير شكل البراند ونبرة ظهوره حتى يصبح واضحًا ومتسقًا أمام العملاء.",
    includes: [["ألوان وخطوط", "نظام بصري واضح للاستخدام."], ["قوالب سوشيال", "قوالب تحفظ شكل البراند."], ["طريقة عرض", "تنظيم الرسائل والعروض والهوية."]],
    flow: [["Discovery", "فهم شخصية البراند والجمهور.", "beauty-shot"], ["Direction", "اختيار الشكل والنبرة.", "academy-shot"], ["System", "تجهيز القوالب والاستخدامات.", "store-shot"]],
  },
  copy: {
    title: "كتابة المحتوى والإعلانات",
    eyebrow: "Copywriting",
    icon: "icon-copy",
    color: "#d6d9de",
    glow: "rgba(214, 217, 222, 0.16)",
    description: "كتابة محتوى واضح ومقنع للبوستات والإعلانات والعروض وصفحات الهبوط.",
    includes: [["منشورات", "كتابة مناسبة لنبرة البراند."], ["إعلانات", "جمل افتتاحية ورسائل بيع واختبار زوايا."], ["رسائل متابعة", "سكريبتات واتساب وماسنجر وتحويل."]],
    flow: [["Research", "فهم العرض والجمهور.", "clinic-shot"], ["Writing", "كتابة نسخ قابلة للاختبار.", "academy-shot"], ["Refine", "تحسين حسب النتائج.", "estate-shot"]],
  },
  motion: {
    title: "مونتاج وموشن جرافيك",
    eyebrow: "Editing & Motion",
    icon: "icon-motion",
    color: "#75f4ff",
    glow: "rgba(117, 244, 255, 0.2)",
    description: "تحويل اللقطات والمعلومات إلى فيديوهات منظمة بإيقاع جذاب وهوية واضحة.",
    includes: [["مونتاج", "قص وترتيب اللقطات بإيقاع مناسب."], ["Motion", "تحريك نصوص وعناصر ورسوم بسيطة."], ["Social Cuts", "نسخ قصيرة مناسبة للمنصات."]],
    flow: [["Select", "اختيار أفضل اللقطات.", "menu-shot"], ["Edit", "بناء الإيقاع والرسالة.", "beauty-shot"], ["Export", "تسليم مقاسات متعددة.", "store-shot"]],
  },
  web: {
    title: "صفحات هبوط ومواقع",
    eyebrow: "Landing Pages & Websites",
    icon: "icon-web",
    color: "#9f7cff",
    glow: "rgba(159, 124, 255, 0.2)",
    description: "صفحات ومواقع تساعد العميل على فهم العرض والتواصل أو طلب الخدمة بسهولة.",
    includes: [["Landing Page", "صفحة مركزة لهدف الحملة."], ["موقع تعريفي", "عرض الخدمات والثقة والأعمال."], ["Tracking", "إعداد قياس وتحسين التحويل."]],
    flow: [["Structure", "ترتيب الرسالة والأقسام.", "estate-shot"], ["Design", "واجهة واضحة ومتجاوبة.", "academy-shot"], ["Launch", "نشر وتجربة وتحسين.", "clinic-shot"]],
  },
};

const serviceDetailDataEn = {
  social: {
    ...serviceDetailData.social,
    title: "Social Media Management",
    description: "A complete system for managing your social presence from ideas to publishing, follow-up, and improvement.",
    includes: [["Monthly Content Plan", "Content pillars built around sales, trust, and reach."], ["Publishing Management", "Organized scheduling and consistent account presentation."], ["Engagement Follow-up", "Turning comments and messages into sales opportunities."]],
    flow: [["Account Audit", "We review the current state and improvement points.", "academy-shot"], ["Content Plan", "We organize topics, ideas, and visuals.", "store-shot"], ["Execution & Improvement", "We measure engagement and improve monthly.", "clinic-shot"]],
  },
  photo: {
    ...serviceDetailData.photo,
    title: "Product & Service Photography",
    description: "Professional photography that presents products, places, or services clearly for ads and social media.",
    includes: [["Product Shoots", "Clean visuals for menus, stores, and ads."], ["Place Shoots", "Showing the experience, location, and trust."], ["Editing & Delivery", "Color work and export sizes for social and ads."]],
    flow: [["Shot Preparation", "A shot list based on brand needs.", "menu-shot"], ["Photo Session", "Organized shooting with proper light and composition.", "beauty-shot"], ["File Delivery", "Ready-to-use visuals for social and ads.", "store-shot"]],
  },
  video: {
    ...serviceDetailData.video,
    title: "Reels & Short Videos",
    description: "Ideas, scripts, shooting, and editing for short videos built for reach and conversion.",
    includes: [["Reels Ideas", "Video angles that fit the business and audience."], ["Shooting & Editing", "Fast rhythm and clear visual structure."], ["Multiple Versions", "Platform-ready sizes and cuts."]],
    flow: [["Script", "We write the idea, hook, and CTA.", "academy-shot"], ["Production", "We shoot or assemble assets.", "clinic-shot"], ["Editing", "Rhythm, text, color, and music.", "beauty-shot"]],
  },
  ads: {
    ...serviceDetailData.ads,
    title: "Paid Ads Management",
    description: "Campaign management from planning and targeting to testing, optimization, and reporting.",
    includes: [["Ad Strategy", "Goal, audience, and budget planning."], ["Creative Testing", "Testing different angles and designs."], ["Optimization", "Tracking cost, conversions, and reports."]],
    flow: [["Setup", "Campaign and tracking setup.", "estate-shot"], ["Testing", "Testing audiences and messages.", "store-shot"], ["Optimization", "Improving budget and results.", "menu-shot"]],
  },
  brand: {
    ...serviceDetailData.brand,
    title: "Branding & Visual Identity",
    description: "Building a clear, consistent brand look and tone for customer-facing channels.",
    includes: [["Colors & Fonts", "A clear visual system for usage."], ["Social Templates", "Templates that keep the brand consistent."], ["Presentation Style", "Organized messages, offers, and identity."]],
    flow: [["Discovery", "Understanding the brand and audience.", "beauty-shot"], ["Direction", "Choosing look and tone.", "academy-shot"], ["System", "Preparing templates and usage assets.", "store-shot"]],
  },
  copy: {
    ...serviceDetailData.copy,
    title: "Content & Ad Copywriting",
    description: "Clear, persuasive copy for posts, ads, offers, landing pages, and sales messages.",
    includes: [["Posts", "Writing that fits the brand voice."], ["Ads", "Hooks, sales messages, and test angles."], ["Follow-up Messages", "WhatsApp and Messenger scripts that convert."]],
    flow: [["Research", "Understanding the offer and audience.", "clinic-shot"], ["Writing", "Writing test-ready versions.", "academy-shot"], ["Refine", "Improving based on performance.", "estate-shot"]],
  },
  motion: {
    ...serviceDetailData.motion,
    title: "Editing & Motion Graphics",
    description: "Turning footage and information into structured videos with rhythm and strong visual identity.",
    includes: [["Editing", "Cutting and arranging shots with the right pace."], ["Motion", "Animating text, elements, and simple graphics."], ["Social Cuts", "Short versions for multiple platforms."]],
    flow: [["Select", "Choosing the best shots.", "menu-shot"], ["Edit", "Building rhythm and message.", "beauty-shot"], ["Export", "Delivering multiple sizes.", "store-shot"]],
  },
  web: {
    ...serviceDetailData.web,
    title: "Landing Pages & Websites",
    description: "Pages and websites that help customers understand, contact, and convert easily.",
    includes: [["Landing Page", "A campaign-focused conversion page."], ["Business Website", "Services, trust, and work presentation."], ["Tracking", "Measurement setup and conversion improvement."]],
    flow: [["Structure", "Organizing message and sections.", "estate-shot"], ["Design", "A clear responsive interface.", "academy-shot"], ["Launch", "Publishing, testing, and improving.", "clinic-shot"]],
  },
};

function renderServiceDetailPage() {
  const title = document.querySelector("#serviceDetailTitle");
  if (!title) return;

  const params = new URLSearchParams(window.location.search);
  const service = params.get("service") || "social";
  const lang = document.documentElement.lang === "ar" ? "ar" : "en";
  const source = lang === "ar" ? serviceDetailData : serviceDetailDataEn;
  const data = source[service] || source.social;
  const icon = document.querySelector("#serviceDetailIcon");

  document.title = `Multi Power | ${data.title}`;
  document.querySelector("#serviceDetailEyebrow").textContent = data.eyebrow;
  title.textContent = data.title;
  document.querySelector("#serviceDetailDescription").textContent = data.description;

  if (icon) {
    icon.className = `service-detail-icon ${data.icon}`;
    icon.style.setProperty("--service-accent", data.color);
    icon.style.setProperty("--service-glow", data.glow);
  }

  document.querySelector("#serviceDetailIncludes").innerHTML = data.includes
    .map(([name, label]) => `<article class="detail-service-card"><strong>${name}</strong><p>${label}</p></article>`)
    .join("");

  document.querySelector("#serviceDetailFlow").innerHTML = data.flow
    .map(([name, label, visual]) => `<article class="work-sample ${visual}"><strong>${name}</strong><span>${label}</span></article>`)
    .join("");
}

renderServiceDetailPage();
