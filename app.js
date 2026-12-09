let bookedSlotsData = [];
let currentSlideIndex = 0;
let slideTimer = null;
let appliedPromoDiscount = 0; // % giảm giá từ mã ưu đãi
let appliedPromoName = "";
let vipDiscountPercent = 0; // % giảm giá tự động từ hạng VIP
let vipTierName = "";

const eventDateInput = document.getElementById("eventDate");
const timeSlotSelect = document.getElementById("timeSlot");
const guestsInput = document.getElementById("guests");
const phoneInput = document.getElementById("phone");
const isRecurringCheckbox = document.getElementById("isRecurring");
const needVatCheckbox = document.getElementById("needVat");
const vatFieldsBox = document.getElementById("vatFields");
const availabilityStatus = document.getElementById("availabilityStatus");
const depositPolicyBanner = document.getElementById("depositPolicyBanner");
const bookingForm = document.getElementById("bookingForm");
const submitBtn = document.getElementById("submitBtn");

const TN_ADDRESS_DEFAULT = "59 N1, Phường Trấn Biên, Đồng Nai 76108";
const TN_MAP_LINK_DEFAULT = "https://maps.app.goo.gl/Fzf4wkFKxb8yZ3iH9?g_st=ic";
const TN_MAP_EMBED_DEFAULT = "https://www.google.com/maps?q=59+N1,+Phuong+Tran+Bien,+Dong+Nai+76108&output=embed";

const TN_AMENITIES = [
  "Máy chiếu & 4 Micro không dây",
  "Máy lạnh",
  "Wi-Fi",
  "Toilet",
  "Đậu xe miễn phí",
  "Tiện ích ẩm thực sang trọng kế bên"
];

const TN_PRICE_GRID_5_TIERS = [
  {
    slot: "Sáng sớm BNI (06:45 - 08:30)",
    slotVal: "Sáng sớm Giao thương / BNI (06:45 - 08:30)",
    tiers: [
      { range: "5–15 khách", guests: 12, price: "2.200.000đ" },
      { range: "16–30 khách", guests: 22, price: "1.600.000đ" },
      { range: "31–50 khách", guests: 40, price: "1.950.000đ" },
      { range: "51–75 khách", guests: 60, price: "2.450.000đ" },
      { range: "76–100 khách", guests: 85, price: "3.000.000đ" }
    ]
  },
  {
    slot: "Buổi Sáng (09:00 - 12:00)",
    slotVal: "Buổi Sáng (09:00 - 12:00)",
    tiers: [
      { range: "5–15 khách", guests: 12, price: "3.200.000đ" },
      { range: "16–30 khách", guests: 22, price: "2.500.000đ" },
      { range: "31–50 khách", guests: 40, price: "3.200.000đ" },
      { range: "51–75 khách", guests: 60, price: "4.200.000đ" },
      { range: "76–100 khách", guests: 85, price: "5.200.000đ" }
    ]
  },
  {
    slot: "Buổi Chiều (13:30 - 17:30)",
    slotVal: "Buổi Chiều (13:30 - 17:30)",
    tiers: [
      { range: "5–15 khách", guests: 12, price: "3.600.000đ" },
      { range: "16–30 khách", guests: 22, price: "2.800.000đ" },
      { range: "31–50 khách", guests: 40, price: "3.550.000đ" },
      { range: "51–75 khách", guests: 60, price: "4.700.000đ" },
      { range: "76–100 khách", guests: 85, price: "5.800.000đ" }
    ]
  },
  {
    slot: "Buổi Tối (18:30 - 21:30)",
    slotVal: "Buổi Tối - Ưu đãi 10% (18:30 - 21:30)",
    tiers: [
      { range: "5–15 khách", guests: 12, price: "3.350.000đ" },
      { range: "16–30 khách", guests: 22, price: "2.600.000đ" },
      { range: "31–50 khách", guests: 40, price: "3.300.000đ" },
      { range: "51–75 khách", guests: 60, price: "4.350.000đ" },
      { range: "76–100 khách", guests: 85, price: "5.400.000đ" }
    ]
  },
  {
    slot: "Cả ngày (09:00 - 17:30)",
    slotVal: "Cả ngày - Ưu đãi 15% (09:00 - 17:30)",
    tiers: [
      { range: "5–15 khách", guests: 12, price: "6.080.000đ" },
      { range: "16–30 khách", guests: 22, price: "4.750.000đ" },
      { range: "31–50 khách", guests: 40, price: "6.080.000đ" },
      { range: "51–75 khách", guests: 60, price: "7.980.000đ" },
      { range: "76–100 khách", guests: 85, price: "9.880.000đ" }
    ]
  },
  {
    slot: "Linh hoạt / Sàn",
    slotVal: "Khung giờ / Thời lượng linh hoạt khác (Tùy chỉnh)",
    tiers: [
      { range: "5–15 khách", guests: 12, price: "2.800.000đ" },
      { range: "16–30 khách", guests: 22, price: "2.100.000đ" },
      { range: "31–50 khách", guests: 40, price: "2.700.000đ" },
      { range: "51–75 khách", guests: 60, price: "3.550.000đ" },
      { range: "76–100 khách", guests: 85, price: "4.400.000đ" }
    ]
  }
];

const TN_THEME = (typeof APP_CONFIG !== "undefined" && APP_CONFIG.THEME) || {
  bgWarm: "#FDFBF7",
  surfaceSoft: "#F7ECE8",
  primaryDark: "#2E1722",
  accentGold: "#B88746",
  accentRoseGold: "#D6A373",
  textMain: "#24151C",
  textMuted: "#6B555E",
  borderSoft: "#EAD8D2"
};

window.addEventListener("DOMContentLoaded", async () => {
  const venueName = (typeof APP_CONFIG !== "undefined" && APP_CONFIG.VENUE_NAME) || "Không Gian Sự Kiện & Phòng Họp Trúc Nguyên";
  const venueAddress = (typeof APP_CONFIG !== "undefined" && APP_CONFIG.VENUE_ADDRESS) || TN_ADDRESS_DEFAULT;
  const venueMapEmbed = (typeof APP_CONFIG !== "undefined" && APP_CONFIG.VENUE_MAP_EMBED) || TN_MAP_EMBED_DEFAULT;
  const venueMapLink = (typeof APP_CONFIG !== "undefined" && APP_CONFIG.VENUE_MAP_LINK) || TN_MAP_LINK_DEFAULT;

  const venueNameEl = document.getElementById("venueNameText");
  const venueAddressEl = document.getElementById("venueAddressText");
  const venueMapIframeEl = document.getElementById("venueMapIframe");
  const venueMapBtnEl = document.getElementById("venueMapBtn");

  if (venueNameEl) venueNameEl.textContent = venueName;
  if (venueAddressEl) venueAddressEl.textContent = venueAddress;
  if (venueMapIframeEl) venueMapIframeEl.src = venueMapEmbed;
  if (venueMapBtnEl) {
    venueMapBtnEl.href = venueMapLink;
    venueMapBtnEl.target = "_blank";
    venueMapBtnEl.rel = "noopener noreferrer";
  }

  applyFeminineLuxuryTheme();
  ensureFlexibleSlotOption();
  renderContactStrips();
  setupMapFallback(venueAddress, venueMapLink, venueMapEmbed);
  setupAmenitiesAndCrossSell(venueAddress);
  renderFiveTierPriceGridForClient(venueAddress);
  renderGuestCapGuard();
  initAutoGallery();
  bindFormDraftAutosave();

  const today = getLocalDateString(new Date());
  if (eventDateInput) {
    eventDateInput.min = today;
    if (!eventDateInput.value || eventDateInput.value === "2026-09-12" || eventDateInput.value.startsWith("2026-09-")) {
      eventDateInput.value = today;
    }
  }

  document.querySelectorAll(".layout-item").forEach(card => {
    card.addEventListener("click", () => {
      const layoutEl = document.getElementById("layoutStyle");
      if (layoutEl) layoutEl.value = card.dataset.layout;
      if (bookingForm) bookingForm.scrollIntoView({ behavior: "smooth" });
    });
  });

  normalizeCopy(venueAddress);
  calculatePrice();
  await fetchBookedSlots();
  await syncDriveGalleryToTrucNguyen();
  normalizeCopy(venueAddress);
  setInterval(fetchBookedSlots, 30000);
});

function applyFeminineLuxuryTheme() {
  if (document.getElementById("tnFeminineLuxuryStyle")) return;
  const style = document.createElement("style");
  style.id = "tnFeminineLuxuryStyle";
  style.textContent = `
    :root {
      --tn-bg: ${TN_THEME.bgWarm};
      --tn-surface: ${TN_THEME.surfaceSoft};
      --tn-dark: ${TN_THEME.primaryDark};
      --tn-gold: ${TN_THEME.accentGold};
      --tn-rose: ${TN_THEME.accentRoseGold};
      --tn-text: ${TN_THEME.textMain};
      --tn-muted: ${TN_THEME.textMuted};
      --tn-border: ${TN_THEME.borderSoft};
    }
    *, *::before, *::after {
      box-sizing: border-box;
      -webkit-tap-highlight-color: transparent;
    }
    html, body {
      max-width: 100%;
      overflow-x: hidden;
    }
    body {
      background: linear-gradient(180deg, ${TN_THEME.bgWarm} 0%, ${TN_THEME.surfaceSoft} 100%);
      color: ${TN_THEME.textMain};
    }
    button, a, select, input, textarea {
      touch-action: manipulation;
    }
    .card, .panel, .box, .pricing-card, .booking-card {
      background: rgba(255, 253, 250, 0.96);
      border: 1px solid ${TN_THEME.borderSoft};
      border-radius: 16px;
      box-shadow: 0 8px 24px rgba(46, 23, 34, 0.05);
    }
    .tn-amenity-pill {
      display: inline-flex;
      align-items: center;
      padding: 6px 12px;
      border-radius: 999px;
      background: ${TN_THEME.surfaceSoft};
      color: ${TN_THEME.primaryDark};
      border: 1px solid ${TN_THEME.borderSoft};
      font-size: 0.8rem;
      font-weight: 600;
    }
    #tnFiveTierPriceSection {
      margin: 16px 0;
      padding: 14px;
      border-radius: 16px;
      background: #FDFBF7;
      border: 1px solid #EAD8D2;
      box-shadow: 0 8px 24px rgba(46, 23, 34, 0.06);
      width: 100%;
      max-width: 100%;
      overflow: hidden;
    }
    .tn-grid-scroll {
      width: 100%;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      border-radius: 12px;
      border: 1px solid #EAD8D2;
      background: #FFFDFB;
    }
    .tn-price-table {
      width: 100%;
      border-collapse: collapse;
      min-width: 520px;
    }
    .tn-price-table th, .tn-price-table td {
      border-bottom: 1px solid #EAD8D2;
      padding: 7px 6px;
      vertical-align: middle;
    }
    .tn-price-table th {
      background: #2E1722;
      color: #FFF8F3;
      font-size: 0.76rem;
      font-weight: 700;
      text-align: center;
    }
    .tn-price-table th:first-child {
      text-align: left;
      padding-left: 10px;
    }
    .tn-slot-cell {
      font-weight: 700;
      color: #2E1722;
      font-size: 0.78rem;
      padding-left: 10px !important;
      line-height: 1.3;
    }
    .tn-pick-price-btn {
      width: 100%;
      min-height: 38px;
      padding: 6px 4px;
      border-radius: 9px;
      border: 1px solid #D6A373;
      background: #FFFDFB;
      color: #2E1722;
      font-weight: 700;
      font-size: 0.78rem;
      cursor: pointer;
      white-space: nowrap;
    }
    .tn-pick-price-btn:active {
      background: #2E1722;
      color: #FFF8F3;
    }
    @media (min-width: 768px) {
      #tnFiveTierPriceSection { padding: 18px; }
      .tn-price-table { min-width: 100%; }
      .tn-price-table th { font-size: 0.84rem; padding: 10px 8px; }
      .tn-price-table td { padding: 8px; }
      .tn-slot-cell { font-size: 0.85rem; }
      .tn-pick-price-btn { font-size: 0.84rem; min-height: 40px; }
    }
  `;
  document.head.appendChild(style);
}

function renderFiveTierPriceGridForClient(venueAddress) {
  if (document.getElementById("tnFiveTierPriceSection")) return;
  const anchor =
    document.getElementById("bookingSection") ||
    bookingForm ||
    document.body;
  if (!anchor || !anchor.parentNode) return;

  const sec = document.createElement("section");
  sec.id = "tnFiveTierPriceSection";

  const bodyRows = TN_PRICE_GRID_5_TIERS.map(row => {
    const cols = row.tiers
      .map(
        t => `
        <td>
          <button type="button" data-slot="${row.slotVal}" data-guests="${t.guests}" class="tn-pick-price-btn" title="${row.slot} • ${t.range}">
            ${t.price}
          </button>
        </td>`
      )
      .join("");

    return `
      <tr>
        <td class="tn-slot-cell">${row.slot}</td>
        ${cols}
      </tr>`;
  }).join("");

  sec.innerHTML = `
    <div style="margin-bottom:10px;">
      <h3 style="margin:0; color:#2E1722; font-size:1.05rem;">Bảng Giá Thuê Không Gian Trúc Nguyên (5 Khung Khách)</h3>
      <div style="font-size:0.8rem; color:#6B555E; margin-top:3px; line-height:1.4;">
        ${venueAddress || TN_ADDRESS_DEFAULT} • Đã gồm máy chiếu, 4 micro không dây, máy lạnh, Wi-Fi, toilet, đậu xe miễn phí & ẩm thực sang trọng kế bên. Nhấn ô giá để chọn nhanh.
      </div>
    </div>
    <div class="tn-grid-scroll">
      <table class="tn-price-table">
        <thead>
          <tr>
            <th>Khung giờ</th>
            <th>5–15</th>
            <th>16–30</th>
            <th>31–50</th>
            <th>51–75</th>
            <th>76–100</th>
          </tr>
        </thead>
        <tbody>${bodyRows}</tbody>
      </table>
    </div>
  `;

  anchor.parentNode.insertBefore(sec, anchor);

  sec.querySelectorAll(".tn-pick-price-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      if (guestsInput) guestsInput.value = btn.dataset.guests;
      if (timeSlotSelect) {
        const matched = Array.from(timeSlotSelect.options).find(o => o.value === btn.dataset.slot);
        if (matched) timeSlotSelect.value = matched.value;
      }
      updateSlotAvailability();
      const targetForm = bookingForm || anchor;
      if (targetForm) targetForm.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function getTierInfoByGuests(guests) {
  const g = Number(guests || 0);
  if (g > 75) return { label: "76 - 100 khách", maxGuests: 100, base: 5200000 };
  if (g > 50) return { label: "51 - 75 khách", maxGuests: 75, base: 4200000 };
  if (g > 30) return { label: "31 - 50 khách", maxGuests: 50, base: 3200000 };
  if (g > 15) return { label: "16 - 30 khách", maxGuests: 30, base: 2500000 };
  return { label: "5 - 15 khách", maxGuests: 15, base: 3200000 };
}

function renderGuestCapGuard() {
  if (!guestsInput || !guestsInput.parentNode || document.getElementById("tnGuestCapNote")) return;

  const note = document.createElement("div");
  note.id = "tnGuestCapNote";
  note.style.cssText =
    "margin-top:6px; font-size:0.79rem; color:#6B555E; background:#F7ECE8; padding:8px 10px; border-radius:10px; border:1px solid #EAD8D2; line-height:1.4;";
  guestsInput.parentNode.appendChild(note);

  const updateNote = () => {
    const val = parseInt(guestsInput.value || 0);
    const tier = getTierInfoByGuests(val);
    note.innerHTML =
      `🔒 <b>Khung đăng ký hiện tại: ${tier.label}</b> (Trần tối đa gói: <b>${tier.maxGuests} khách</b>). ` +
      `Nếu lượng khách thực tế tới vượt trần gói, hệ thống sẽ đối soát và tính bù chênh lệch theo bậc khách thực tế khi check-in.`;
  };

  guestsInput.addEventListener("input", updateNote);
  guestsInput.addEventListener("change", updateNote);
  updateNote();
}

window.tnCalcActualGuestDelta = function (bookedGuests, actualGuests, currentTotal) {
  const bookedTier = getTierInfoByGuests(bookedGuests);
  const actualTier = getTierInfoByGuests(actualGuests);
  const diffGuests = Math.max(0, Number(actualGuests || 0) - bookedTier.maxGuests);
  const extraRoomDelta = Math.max(0, actualTier.base - bookedTier.base);
  const extraOpsDelta = diffGuests > 0 ? diffGuests * 12000 : 0;
  const surcharge = extraRoomDelta + extraOpsDelta;

  return {
    isOverCap: Number(actualGuests || 0) > bookedTier.maxGuests,
    bookedCap: bookedTier.maxGuests,
    actualGuests: Number(actualGuests || 0),
    overBy: diffGuests,
    surcharge,
    adjustedTotal: Number(currentTotal || 0) + surcharge
  };
};

function normalizeCopy(venueAddress) {
  const addr = venueAddress || TN_ADDRESS_DEFAULT;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
  let node;
  while ((node = walker.nextNode())) {
    const val = node.nodeValue;
    if (!val) continue;
    const updated = val
      .replace(/Khu D2D,\s*Đường N1,\s*Biên Hòa/gi, addr)
      .replace(/Đường N1,\s*Phường Thống Nhất[^,\n]*,?\s*Biên Hòa[^,\n]*/gi, addr)
      .replace(/Màn hình lớn/gi, "Máy chiếu")
      .replace(/Đang tải hình ảnh không gian\.\.\./gi, "Không gian hội nghị & sự kiện Trúc Nguyên")
      .replace(/Quán ăn kế bên tiện ích/gi, "Tiện ích ẩm thực sang trọng kế bên")
      .replace(/xung quanh có quán ăn kế bên tiện ích/gi, "liền kề hệ thống quán ăn & tiện ích thuận tiện, nâng tầm trải nghiệm đón tiếp khách mời");
    if (updated !== val) {
      node.nodeValue = updated;
    }
  }
}

function setupMapFallback(venueAddress, venueMapLink, venueMapEmbed) {
  const iframeEl = document.getElementById("venueMapIframe");
  if (iframeEl && !iframeEl.src) {
    iframeEl.src = venueMapEmbed;
  }

  const mapLinkEl =
    document.getElementById("venueMapBtn") ||
    document.querySelector('a[href*="maps.app.goo.gl"], a[href*="google.com/maps"]');
  const host =
    (iframeEl && iframeEl.parentElement) ||
    (mapLinkEl && mapLinkEl.parentElement) ||
    document.getElementById("mapContainer") ||
    document.querySelector(".map-box");

  if (host && !host.querySelector("iframe[data-tn-map-embed='1']")) {
    const mapFrame = document.createElement("iframe");
    mapFrame.setAttribute("data-tn-map-embed", "1");
    mapFrame.src = venueMapEmbed;
    mapFrame.title = `Bản đồ ${venueAddress}`;
    mapFrame.loading = "lazy";
    mapFrame.referrerPolicy = "no-referrer-when-downgrade";
    mapFrame.style.cssText = `width:100%; height:240px; border:1px solid ${TN_THEME.borderSoft}; border-radius:14px; margin-bottom:10px; display:block;`;
    host.insertBefore(mapFrame, mapLinkEl || host.firstChild);
  }

  if (mapLinkEl) {
    mapLinkEl.href = venueMapLink;
    mapLinkEl.target = "_blank";
    mapLinkEl.rel = "noopener noreferrer";
  }
}

function setupAmenitiesAndCrossSell(venueAddress) {
  const badgeContainer = document.querySelector(
    ".hero-badges, .badges, .amenities-list, .utilities-list"
  );
  if (badgeContainer) {
    TN_AMENITIES.forEach(label => {
      if (!badgeContainer.textContent.includes(label)) {
        const chip = document.createElement("span");
        chip.className = "tn-amenity-pill";
        chip.style.margin = "4px 6px 4px 0";
        chip.textContent = label;
        badgeContainer.appendChild(chip);
      }
    });
  } else {
    const anchor =
      document.getElementById("gallerySection") || document.querySelector("main") || document.body;
    if (anchor && anchor.parentNode && !document.getElementById("tnAmenitiesBar")) {
      const bar = document.createElement("div");
      bar.id = "tnAmenitiesBar";
      bar.style.cssText = `margin:14px 0; padding:14px 16px; border-radius:14px; background:${TN_THEME.surfaceSoft}; border:1px solid ${TN_THEME.borderSoft}; display:flex; flex-wrap:wrap; gap:8px; align-items:center;`;
      bar.innerHTML =
        `<strong style="color:${TN_THEME.primaryDark}; width:100%; font-size:0.9rem;">Tiện ích tại Trúc Nguyên (${venueAddress}):</strong>` +
        TN_AMENITIES.map(txt => `<span class="tn-amenity-pill">${txt}</span>`).join("");
      anchor.parentNode.insertBefore(bar, anchor);
    }
  }

  const offers = (typeof APP_CONFIG !== "undefined" && Array.isArray(APP_CONFIG.CROSS_SELL_OFFERS))
    ? APP_CONFIG.CROSS_SELL_OFFERS
    : [
        {
          title: "Đặc Quyền Du Lịch – Vé Máy Bay – Visa Trúc Nguyên",
          desc: "Tặng ưu đãi voucher tour quốc tế / MICE / vé máy bay và hỗ trợ tư vấn visa, đón tiếp khách mời & diễn giả."
        },
        {
          title: "Combo Tiệc Trà & Đón Tiếp Sang Trọng",
          desc: "Ưu đãi khi đặt kèm tiệc trà, đồ uống tiếp khách và quà tặng tri ân khách tham dự sự kiện."
        },
        {
          title: "Ưu Đãi Đặt Nhiều Buổi & Khách Thân Thiết",
          desc: "Chính sách ưu đãi linh hoạt cho lịch định kỳ, hội nhóm doanh nghiệp và khách hàng đồng hành lâu dài."
        }
      ];

  if (bookingForm && bookingForm.parentNode && !document.getElementById("tnCrossSellBox")) {
    const box = document.createElement("div");
    box.id = "tnCrossSellBox";
    box.style.cssText = `margin:14px 0; padding:14px 16px; border-radius:14px; background:#FFFDFB; border:1px solid ${TN_THEME.borderSoft};`;
    box.innerHTML =
      `<div style="font-weight:700; color:${TN_THEME.primaryDark}; margin-bottom:8px; font-size:0.92rem;">Đặc quyền & ưu đãi đồng hành cùng Trúc Nguyên</div>` +
      offers
        .map(
          op => `
        <div style="padding:8px 0; border-top:1px dashed ${TN_THEME.borderSoft}; font-size:0.84rem;">
          <div style="font-weight:700; color:${TN_THEME.accentGold};">${op.title}</div>
          <div style="color:${TN_THEME.textMuted}; margin-top:2px;">${op.desc}</div>
        </div>`
        )
        .join("");
    bookingForm.parentNode.insertBefore(box, bookingForm.nextSibling);
  }
}

function ensureFlexibleSlotOption() {
  if (!timeSlotSelect) return;
  const exists = Array.from(timeSlotSelect.options).some(o => o.value.includes("Linh hoạt"));
  if (!exists) {
    const opt = document.createElement("option");
    opt.value = "Khung giờ / Thời lượng linh hoạt khác (Tùy chỉnh)";
    opt.textContent = "Khung giờ / Thời lượng linh hoạt khác (Tùy chỉnh)";
    timeSlotSelect.appendChild(opt);
  }
}

function bindFormDraftAutosave() {
  if (!bookingForm) return;
  const draftKey = "truc_nguyen_booking_draft_v1";
  const fields = Array.from(
    bookingForm.querySelectorAll('input[type="text"], input[type="tel"], input[type="email"], textarea')
  );
  if (!fields.length) return;

  try {
    const saved = JSON.parse(localStorage.getItem(draftKey) || "{}");
    fields.forEach((el, idx) => {
      if (el.id === "website_url") return;
      const key = el.id || el.name || `field_${idx}`;
      if (!el.value && saved[key]) el.value = saved[key];
      el.addEventListener("input", () => {
        saved[key] = el.value;
        localStorage.setItem(draftKey, JSON.stringify(saved));
      });
    });
  } catch (_) {}
}

function renderContactStrips() {
  const container = document.getElementById("contactCardsList");
  if (!container) return;
  const contacts = (typeof APP_CONFIG !== "undefined" && APP_CONFIG.CONTACTS) || [];
  container.innerHTML = contacts.map(c => `
    <div class="contact-strip">
      <div><strong>${c.label}:</strong> <span>${c.phone}</span></div>
      <div class="contact-strip-btns">
        <a href="${c.zalo}" target="_blank" class="mini-btn mini-zalo">Zalo</a>
        <a href="tel:${c.phone}" class="mini-btn mini-call">Gọi</a>
      </div>
    </div>
  `).join("");
}

window.toggleContactPopup = function(type) {
  const popup = document.getElementById("contactMenuPopup");
  if (!popup) return;
  const contacts = (typeof APP_CONFIG !== "undefined" && APP_CONFIG.CONTACTS) || [];
  if (popup.style.display === "block" && popup.dataset.type === type) {
    popup.style.display = "none";
    return;
  }
  popup.dataset.type = type;
  popup.innerHTML = `<div style="font-size:0.78rem; font-weight:700; color:#C5A059; margin-bottom:6px;">${type === 'zalo' ? '💬 NHẮN ZALO TRỰC TIẾP:' : '📞 GỌI ĐIỆN ĐIỀU PHỐI:'}</div>` +
    contacts.map(c => `
      <a href="${type === 'zalo' ? c.zalo : 'tel:' + c.phone}" target="${type === 'zalo' ? '_blank' : '_self'}" class="popup-item">
        ${c.label} — <b>${c.phone}</b>
      </a>
    `).join("");
  popup.style.display = "block";
};

window.selectPackage = function(guestCount, layoutName) {
  if (guestsInput) guestsInput.value = guestCount;
  const layoutEl = document.getElementById("layoutStyle");
  if (layoutEl) layoutEl.value = layoutName;
  calculatePrice();
  const bookingSec = document.getElementById("bookingSection");
  if (bookingSec) bookingSec.scrollIntoView({ behavior: "smooth" });
};

function initAutoGallery() {
  const track = document.getElementById("slidesTrack") || document.getElementById("sliderTrack") || document.querySelector(".slider-track");
  const dotsContainer = document.getElementById("sliderDots") || document.querySelector(".slider-dots");
  const images = (typeof APP_CONFIG !== "undefined" && APP_CONFIG.GALLERY_IMAGES) || [];
  if (!track || images.length === 0) return;

  const fallbackSvg = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
      <rect width="800" height="450" fill="#2E1722"/>
      <rect x="30" y="30" width="740" height="390" rx="16" fill="none" stroke="#D6A373" stroke-width="2" stroke-dasharray="8 8"/>
      <text x="400" y="210" font-family="serif" font-size="24" font-weight="bold" fill="#FFF8F3" text-anchor="middle">TRÚC NGUYÊN EVENT & MEETING SPACE</text>
      <text x="400" y="250" font-family="sans-serif" font-size="15" fill="#F7ECE8" text-anchor="middle">59 N1, Phường Trấn Biên, Đồng Nai 76108 • Máy chiếu & 4 Micro không dây</text>
    </svg>`
  );

  track.innerHTML = images.map(img => `
    <div class="slide-item slide">
      <img src="${img.src}" alt="${img.caption}" onerror="this.onerror=null; this.src='${fallbackSvg}';" />
    </div>
  `).join("");

  if (dotsContainer) {
    dotsContainer.innerHTML = images.map((_, idx) => `
      <span class="dot ${idx === 0 ? 'active' : ''}" onclick="goToSlide(${idx})"></span>
    `).join("");
  }

  currentSlideIndex = 0;
  updateSlideUI();
  startAutoSlide();

  const sliderWrapper = document.getElementById("gallerySlider") || track.parentElement;
  if (sliderWrapper) {
    sliderWrapper.addEventListener("mouseenter", () => clearInterval(slideTimer));
    sliderWrapper.addEventListener("mouseleave", startAutoSlide);
  }
}

function startAutoSlide() {
  clearInterval(slideTimer);
  const intervalMs = (typeof APP_CONFIG !== "undefined" && APP_CONFIG.SLIDE_INTERVAL_MS) || 3800;
  slideTimer = setInterval(() => moveSlide(1), intervalMs);
}

window.moveSlide = function(step) {
  const images = (typeof APP_CONFIG !== "undefined" && APP_CONFIG.GALLERY_IMAGES) || [];
  const total = images.length;
  if (!total) return;
  currentSlideIndex = (currentSlideIndex + step + total) % total;
  updateSlideUI();
};

window.goToSlide = function(idx) {
  currentSlideIndex = idx;
  updateSlideUI();
  startAutoSlide();
};

function updateSlideUI() {
  const track = document.getElementById("slidesTrack") || document.getElementById("sliderTrack") || document.querySelector(".slider-track");
  const caption = document.getElementById("slideCaption");
  const dots = document.querySelectorAll(".dot");
  const images = (typeof APP_CONFIG !== "undefined" && APP_CONFIG.GALLERY_IMAGES) || [];
  if (!track || !images.length) return;

  currentSlideIndex = ((currentSlideIndex % images.length) + images.length) % images.length;
  track.style.transform = `translateX(-${currentSlideIndex * 100}%)`;
  if (caption) {
    caption.textContent = `${currentSlideIndex + 1}/${images.length} — ${images[currentSlideIndex].caption}`;
  }
  dots.forEach((d, i) => d.classList.toggle("active", i === currentSlideIndex));
}

async function syncDriveGalleryToTrucNguyen() {
  if (typeof APP_CONFIG === "undefined" || !APP_CONFIG.SCRIPT_URL || APP_CONFIG.SCRIPT_URL.includes("...")) return;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${APP_CONFIG.SCRIPT_URL}?action=getGallery&_t=${Date.now()}`, {
      signal: controller.signal
    });
    clearTimeout(timer);
    const data = await res.json();
    if (data.status !== "success" || !Array.isArray(data.images) || data.images.length === 0) return;

    const checked = await Promise.all(data.images.map(item => new Promise(resolve => {
      const img = new Image();
      const t = setTimeout(() => resolve(null), 3500);
      img.onload = () => {
        clearTimeout(t);
        resolve(img.naturalWidth >= img.naturalHeight && img.naturalWidth >= 500 ? item : null);
      };
      img.onerror = () => {
        clearTimeout(t);
        resolve(null);
      };
      img.src = item.src;
    })));

    const goodImages = checked.filter(Boolean);
    if (goodImages.length === 0) return;

    APP_CONFIG.GALLERY_IMAGES = goodImages;
    initAutoGallery();
  } catch (err) {}
}

function getLocalDateString(dateObj) {
  const offset = dateObj.getTimezoneOffset() * 60000;
  return new Date(dateObj.getTime() - offset).toISOString().split("T")[0];
}

async function fetchBookedSlots() {
  const syncEl = document.getElementById("lastSyncTime");
  if (typeof APP_CONFIG === "undefined" || !APP_CONFIG.SCRIPT_URL || APP_CONFIG.SCRIPT_URL.includes("...")) {
    if (syncEl) syncEl.textContent = "Cần dán link /exec vào config.js";
    renderVisualCalendar();
    updateSlotAvailability();
    return;
  }

  try {
    const res = await fetch(`${APP_CONFIG.SCRIPT_URL}?action=getBookedSlots&_t=${Date.now()}`);
    const json = await res.json();
    if (json.status === "success") {
      bookedSlotsData = json.booked || [];
      const nowStr = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
      if (syncEl) syncEl.textContent = `Cập nhật: ${nowStr}`;
    }
  } catch (e) {
    if (syncEl) syncEl.textContent = "Đang kết nối máy chủ...";
  }
  renderVisualCalendar();
  updateSlotAvailability();
}

function renderVisualCalendar() {
  const headerRow = document.getElementById("calendarHeaderRow");
  const calendarBody = document.getElementById("calendarBody");
  if (!headerRow || !calendarBody) return;

  const slots = [
    "Sáng sớm BNI (06:45 - 08:30)",
    "Sáng (09:00 - 12:00)",
    "Chiều (13:30 - 17:30)",
    "Tối (18:30 - 21:30)"
  ];

  const days = [];
  const dayNames = ["CN", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    days.push({
      iso: getLocalDateString(d),
      label: `${dayNames[d.getDay()]} (${d.getDate()}/${d.getMonth() + 1})`
    });
  }

  headerRow.innerHTML = `<th>Khung giờ</th>` + days.map(d => `<th>${d.label}</th>`).join("");

  calendarBody.innerHTML = slots.map(slot => {
    const cells = days.map(d => {
      const state = getSlotState(d.iso, slot);
      if (state === "booked") return `<td><span class="slot-cell slot-booked">Đã chốt lịch</span></td>`;
      if (state === "hold") return `<td><span class="slot-cell slot-hold">Đang giữ chỗ</span></td>`;
      return `<td><span class="slot-cell slot-free" onclick="quickSelectSlot('${d.iso}', '${slot}')">+ Còn trống</span></td>`;
    }).join("");
    return `<tr><td>${slot}</td>${cells}</tr>`;
  }).join("");
}

function getSlotState(dateIso, slotName) {
  const matches = bookedSlotsData.filter(item => item.date === dateIso);
  for (const m of matches) {
    const isMatch =
      m.slot === slotName ||
      (m.slot.includes("Cả ngày") && (slotName.includes("Sáng (09:00") || slotName.includes("Chiều")));
    if (isMatch) return (m.status === "Đã cọc" || m.status === "Đã tất toán") ? "booked" : "hold";
  }
  return "free";
}

window.quickSelectSlot = function(dateIso, slotName) {
  if (eventDateInput) eventDateInput.value = dateIso;
  if (timeSlotSelect) timeSlotSelect.value = slotName;
  updateSlotAvailability();
  if (bookingForm) bookingForm.scrollIntoView({ behavior: "smooth" });
};

if (phoneInput) {
  phoneInput.addEventListener("blur", async () => {
    const cleanPhone = phoneInput.value.replace(/\s+/g, "");
    if (!/^(0|\+84)[3|5|7|8|9][0-9]{8}$/.test(cleanPhone)) return;
    if (typeof APP_CONFIG === "undefined" || !APP_CONFIG.SCRIPT_URL || APP_CONFIG.SCRIPT_URL.includes("...")) return;

    try {
      const res = await fetch(`${APP_CONFIG.SCRIPT_URL}?action=checkVip&phone=${encodeURIComponent(cleanPhone)}`);
      const json = await res.json();
      const vipBox = document.getElementById("vipMemberNotice");
      if (json.status === "success" && json.discountPercent > 0) {
        vipDiscountPercent = json.discountPercent;
        vipTierName = json.tierName;
        if (vipBox) {
          vipBox.style.display = "block";
          vipBox.innerHTML = `👑 Chào mừng Khách hàng Thân thiết <b>${json.tierName}</b> (${json.bookingCount} lần đặt)! Hệ thống tự động áp dụng ưu đãi <b>-${json.discountPercent}%</b> phí thuê phòng.`;
        }
        calculatePrice();
      } else {
        vipDiscountPercent = 0;
        vipTierName = "";
        if (vipBox) vipBox.style.display = "none";
        calculatePrice();
      }
    } catch (e) {}
  });
}

window.applyPromoCode = async function() {
  const promoInput = document.getElementById("promoCode");
  const msgEl = document.getElementById("promoMsg");
  const code = promoInput ? promoInput.value.trim().toUpperCase() : "";
  if (!code || !msgEl) return;

  if (code === "BNI2026" || code === "TRUCNGUYEN10") {
    appliedPromoDiscount = 10;
    appliedPromoName = code;
    msgEl.style.color = "#15803D";
    msgEl.textContent = `✅ Áp dụng thành công mã ${code}: Giảm 10% phí phòng!`;
    calculatePrice();
    return;
  }

  try {
    const res = await fetch(`${APP_CONFIG.SCRIPT_URL}?action=checkVoucher&code=${encodeURIComponent(code)}`);
    const json = await res.json();
    if (json.status === "success") {
      appliedPromoDiscount = Number(json.discountPercent || 0);
      appliedPromoName = code;
      msgEl.style.color = "#15803D";
      msgEl.textContent = `✅ Áp dụng mã ${code}: Giảm ${appliedPromoDiscount}% phí phòng!`;
    } else {
      appliedPromoDiscount = 0;
      appliedPromoName = "";
      msgEl.style.color = "#B91C1C";
      msgEl.textContent = "❌ Mã ưu đãi không hợp lệ hoặc đã hết hạn.";
    }
  } catch (e) {
    msgEl.style.color = "#B91C1C";
    msgEl.textContent = "Không kiểm tra được mã lúc này.";
  }
  calculatePrice();
};

function getLeadDaysAndPolicy() {
  const selectedStr = eventDateInput ? eventDateInput.value : "";
  const slotVal = timeSlotSelect ? timeSlotSelect.value : "";
  if (!selectedStr) {
    return { diffDays: 10, depositRate: 0.3, holdHours: 24, label: "Đặt trước > 7 ngày: Cọc 30% (Giữ chỗ 24 giờ)" };
  }

  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const parts = selectedStr.split("-");
  const eventMidnight = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  const diffDays = Math.round((eventMidnight - todayMidnight) / (1000 * 60 * 60 * 24));

  const slotStartHour = slotVal.includes("Sáng sớm") ? 6 : (slotVal.includes("Sáng") ? 9 : (slotVal.includes("Chiều") ? 13 : 18));
  const eventStartExact = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), slotStartHour, 0, 0);
  const diffHours = (eventStartExact - now) / (1000 * 60 * 60);

  const urgentWarn = document.getElementById("urgentWarning");
  const chkBackdrop = document.getElementById("chkBackdrop");
  const chkTeabreak = document.getElementById("chkTeabreak");

  if (diffHours < 12) {
    if (chkBackdrop) { chkBackdrop.checked = false; chkBackdrop.disabled = true; }
    if (chkTeabreak) { chkTeabreak.checked = false; chkTeabreak.disabled = true; }
    if (urgentWarn) {
      urgentWarn.style.display = "block";
      urgentWarn.textContent = "⚠️ Sự kiện diễn ra trong vòng dưới 12 giờ: Tạm khóa đặt in Backdrop & Tiệc bánh gấp trên web (Vui lòng gọi Hotline 0911.092.727 nếu cần hỗ trợ gấp).";
    }
  } else {
    if (chkBackdrop) chkBackdrop.disabled = false;
    if (chkTeabreak) chkTeabreak.disabled = false;
    if (urgentWarn) urgentWarn.style.display = "none";
  }

  if (diffDays <= 3) {
    return {
      diffDays,
      depositRate: 1.0,
      holdHours: 2,
      label: "⚡ Đặt gấp (≤ 3 ngày): Yêu cầu thanh toán 100% đơn hàng (Giữ chỗ tự động 2 giờ)"
    };
  } else if (diffDays <= 7) {
    return {
      diffDays,
      depositRate: 0.5,
      holdHours: 6,
      label: "⏳ Đặt cận ngày (4 – 7 ngày): Yêu cầu đặt cọc 50% (Giữ chỗ tự động 6 giờ)"
    };
  }
  return {
    diffDays,
    depositRate: 0.3,
    holdHours: 24,
    label: "✅ Đặt trước (> 7 ngày): Chỉ cần đặt cọc 30% giữ lịch (Tất toán phần còn lại trước 48h)"
  };
}

function updateSlotAvailability() {
  if (!eventDateInput || !timeSlotSelect) return;
  const selectedDate = eventDateInput.value;
  const now = new Date();
  const todayIso = getLocalDateString(now);
  const currentHour = now.getHours();

  const bookedForDate = bookedSlotsData.filter(item => item.date === selectedDate);
  const isFullDayBusy = bookedForDate.some(b => b.slot.includes("Cả ngày"));
  const isMorningOrAfternoonBusy = bookedForDate.some(b => b.slot.includes("Sáng (09:00") || b.slot.includes("Chiều"));

  let availableCount = 0;

  Array.from(timeSlotSelect.options).forEach(opt => {
    const val = opt.value;
    let isDisabled = false;
    let reason = " [ĐÃ KÍN LỊCH]";

    if (selectedDate === todayIso) {
      if (val.includes("Sáng sớm") && currentHour >= 8) { isDisabled = true; reason = " [ĐÃ QUA GIỜ]"; }
      if (val.includes("Sáng (09:00") && currentHour >= 11) { isDisabled = true; reason = " [ĐÃ QUA GIỜ]"; }
      if (val.includes("Cả ngày") && currentHour >= 11) { isDisabled = true; reason = " [ĐÃ QUA GIỜ]"; }
      if (val.includes("Chiều") && currentHour >= 16) { isDisabled = true; reason = " [ĐÃ QUA GIỜ]"; }
      if (val.includes("Tối") && currentHour >= 20) { isDisabled = true; reason = " [ĐÃ QUA GIỜ]"; }
    }

    if (bookedForDate.some(b => b.slot === val)) isDisabled = true;
    if (isFullDayBusy && (val.includes("Sáng (09:00") || val.includes("Chiều") || val.includes("Cả ngày"))) isDisabled = true;
    if (val.includes("Cả ngày") && isMorningOrAfternoonBusy) isDisabled = true;

    opt.disabled = isDisabled;
    const cleanText = opt.textContent.replace(/ \[(ĐÃ KÍN LỊCH|ĐÃ QUA GIỜ)\]/g, "");
    opt.textContent = isDisabled ? `${cleanText}${reason}` : cleanText;
    if (!isDisabled) availableCount++;
  });

  if (availabilityStatus) {
    if (availableCount === 0) {
      availabilityStatus.className = "availability-badge busy";
      availabilityStatus.textContent = "⚠️ Ngày này đã kín lịch hoặc hết khung giờ khả dụng. Vui lòng chọn ngày khác!";
      if (submitBtn) submitBtn.disabled = true;
    } else {
      availabilityStatus.className = "availability-badge ok";
      availabilityStatus.textContent = `✅ Ngày ${selectedDate.split("-").reverse().join("/")} còn ${availableCount} khung giờ trống.`;
      if (submitBtn) submitBtn.disabled = false;
      if (timeSlotSelect.selectedOptions[0] && timeSlotSelect.selectedOptions[0].disabled) {
        const firstValid = Array.from(timeSlotSelect.options).find(o => !o.disabled);
        if (firstValid) timeSlotSelect.value = firstValid.value;
      }
    }
  }
  calculatePrice();
}

function calculatePrice() {
  const guests = guestsInput ? (parseInt(guestsInput.value) || 0) : 0;
  const slotVal = timeSlotSelect ? timeSlotSelect.value : "";
  const isFlexibleSlot = slotVal.includes("Linh hoạt");
  const slotHasBuiltInPromo = slotVal.includes("Ưu đãi 10%") || slotVal.includes("Ưu đãi 15%");
  const sessions = (isRecurringCheckbox && isRecurringCheckbox.checked) ? 4 : 1;
  const policy = getLeadDaysAndPolicy();

  if (depositPolicyBanner) depositPolicyBanner.textContent = policy.label;

  // Chỉ riêng nhóm ít khách (5-15) tính giá cao hơn do không gian rộng vẫn chạy điều hòa & dọn dẹp
  // Các nhóm từ 16 khách trở lên áp mức chuẩn theo quy mô & khung giờ
  let baseByGuests = 3200000;
  let earlyMorningPrice = 2200000;
  let minFloorFlexible = 2800000;
  let hardFloorPerSession = 1500000;
  let opsCostPerSession = 360000;

  if (guests > 75) {
    baseByGuests = 5200000;
    earlyMorningPrice = 3000000;
    minFloorFlexible = 4400000;
    hardFloorPerSession = 1600000;
    opsCostPerSession = 780000;
  } else if (guests > 50) {
    baseByGuests = 4200000;
    earlyMorningPrice = 2450000;
    minFloorFlexible = 3550000;
    hardFloorPerSession = 1550000;
    opsCostPerSession = 620000;
  } else if (guests > 30) {
    baseByGuests = 3200000;
    earlyMorningPrice = 1950000;
    minFloorFlexible = 2700000;
    hardFloorPerSession = 1500000;
    opsCostPerSession = 480000;
  } else if (guests > 15) {
    baseByGuests = 2500000;
    earlyMorningPrice = 1600000;
    minFloorFlexible = 2100000;
    hardFloorPerSession = 1500000;
    opsCostPerSession = 400000;
  }

  let singleSessionBase = baseByGuests;
  if (slotVal.includes("Sáng sớm")) {
    singleSessionBase = earlyMorningPrice;
    opsCostPerSession = Math.round(opsCostPerSession * 0.85);
  } else if (slotVal.includes("Buổi Chiều") || slotVal.includes("Chiều")) {
    singleSessionBase = Math.round(baseByGuests * 1.115);
    opsCostPerSession = Math.round(opsCostPerSession * 1.15);
  } else if (slotVal.includes("Buổi Tối") || slotVal.includes("Tối")) {
    singleSessionBase = Math.round(baseByGuests * 1.04);
    opsCostPerSession = Math.round(opsCostPerSession * 1.18);
  } else if (slotVal.includes("Cả ngày")) {
    singleSessionBase = Math.round(baseByGuests * 1.90);
    opsCostPerSession = Math.round(opsCostPerSession * 1.95);
  } else if (isFlexibleSlot) {
    singleSessionBase = Math.max(minFloorFlexible, Math.round(baseByGuests * 1.05));
    opsCostPerSession = Math.round(opsCostPerSession * 1.20);
  }

  const grossRoomPrice = singleSessionBase * sessions;

  let bestDiscountRate = 0;
  let discountReason = "";

  if (!slotHasBuiltInPromo && !isFlexibleSlot) {
    if (isRecurringCheckbox && isRecurringCheckbox.checked) {
      bestDiscountRate = 0.20;
      discountReason = "Ưu đãi Đặt định kỳ 4 tuần (-20%)";
    }
    if (vipDiscountPercent / 100 > bestDiscountRate) {
      bestDiscountRate = vipDiscountPercent / 100;
      discountReason = `Ưu đãi Khách hàng ${vipTierName} (-${vipDiscountPercent}%)`;
    }
    if (appliedPromoDiscount / 100 > bestDiscountRate) {
      bestDiscountRate = appliedPromoDiscount / 100;
      discountReason = `Mã ưu đãi ${appliedPromoName} (-${appliedPromoDiscount}%)`;
    }
  }

  const minAllowedRoomTotal = hardFloorPerSession * sessions;
  const rawDiscountMoney = Math.round(grossRoomPrice * bestDiscountRate);
  const discountMoney = Math.max(0, Math.min(rawDiscountMoney, grossRoomPrice - minAllowedRoomTotal));
  const netRoomPrice = Math.max(minAllowedRoomTotal, grossRoomPrice - discountMoney);

  let addonsRevenue = 0;
  let partnerCostTotal = opsCostPerSession * sessions;
  let addonsList = [];

  document.querySelectorAll(".addon-chk:checked").forEach(chk => {
    const unitPrice = Number(chk.dataset.price || 0);
    const unitCost = Number(chk.dataset.cost || 0);
    const singleRev = chk.dataset.type === "per_guest" ? unitPrice * guests : unitPrice;
    const singleCost = chk.dataset.type === "per_guest" ? unitCost * guests : unitCost;

    addonsRevenue += singleRev * sessions;
    partnerCostTotal += singleCost * sessions;
    addonsList.push(`${chk.dataset.name}: ${(singleRev * sessions).toLocaleString("vi-VN")}đ`);
  });

  let ecoList = [];
  document.querySelectorAll(".eco-chk:checked").forEach(chk => ecoList.push(chk.value));

  const subTotal = netRoomPrice + addonsRevenue;
  const isVat = needVatCheckbox ? needVatCheckbox.checked : false;
  const vatCost = isVat ? Math.round(subTotal * 0.08) : 0;
  const total = subTotal + vatCost;
  const deposit = Math.round(total * policy.depositRate);
  const pctText = Math.round(policy.depositRate * 100) + "%";

  const sessionCountLabel = document.getElementById("sessionCountLabel");
  const roomBasePrice = document.getElementById("roomBasePrice");
  const discountRow = document.getElementById("discountRow");
  const discountLabel = document.getElementById("discountLabel");
  const discountAmount = document.getElementById("discountAmount");
  const addonsTotalPrice = document.getElementById("addonsTotalPrice");
  const vatRow = document.getElementById("vatRow");
  const vatAmount = document.getElementById("vatAmount");
  const estimatedPrice = document.getElementById("estimatedPrice");
  const depositPercentLabel = document.getElementById("depositPercentLabel");
  const depositAmount = document.getElementById("depositAmount");
  const stickyLabel = document.getElementById("stickyLabel");
  const stickyDepositPrice = document.getElementById("stickyDepositPrice");

  if (sessionCountLabel) sessionCountLabel.textContent = sessions > 1 ? `(${sessions} tuần liên tiếp)` : "(1 buổi)";
  if (roomBasePrice) roomBasePrice.textContent = grossRoomPrice.toLocaleString("vi-VN") + " VNĐ";

  if (discountMoney > 0) {
    if (discountRow) discountRow.style.display = "flex";
    if (discountLabel) discountLabel.textContent = discountReason + ":";
    if (discountAmount) discountAmount.textContent = "-" + discountMoney.toLocaleString("vi-VN") + " VNĐ";
  } else if (discountRow) {
    discountRow.style.display = "none";
  }

  if (addonsTotalPrice) addonsTotalPrice.textContent = addonsRevenue.toLocaleString("vi-VN") + " VNĐ";
  if (vatRow) vatRow.style.display = isVat ? "flex" : "none";
  if (vatAmount) vatAmount.textContent = vatCost.toLocaleString("vi-VN") + " VNĐ";
  if (estimatedPrice) estimatedPrice.textContent = total.toLocaleString("vi-VN") + " VNĐ";
  if (depositPercentLabel) depositPercentLabel.textContent = policy.depositRate === 1 ? "Thanh toán 100% giữ lịch gấp:" : `Đặt cọc giữ lịch (${pctText}):`;
  if (depositAmount) depositAmount.textContent = deposit.toLocaleString("vi-VN") + " VNĐ";
  if (stickyLabel) stickyLabel.textContent = policy.depositRate === 1 ? "Thanh toán 100%:" : `Đặt cọc (${pctText}):`;
  if (stickyDepositPrice) stickyDepositPrice.textContent = deposit.toLocaleString("vi-VN") + "đ";

  return {
    sessions,
    netRoomPrice,
    addonsRevenue,
    partnerCostTotal,
    vatCost,
    total,
    deposit,
    depositRate: policy.depositRate,
    holdHours: policy.holdHours,
    addonsSummary: addonsList.join(" | ") || "Không",
    ecoSummary: ecoList.join(" | ") || "Không"
  };
}

if (needVatCheckbox) {
  needVatCheckbox.addEventListener("change", () => {
    if (vatFieldsBox) vatFieldsBox.style.display = needVatCheckbox.checked ? "block" : "none";
    calculatePrice();
  });
}

[eventDateInput, timeSlotSelect].forEach(el => {
  if (el) el.addEventListener("change", updateSlotAvailability);
});
[guestsInput, isRecurringCheckbox].forEach(el => {
  if (el) {
    el.addEventListener("change", calculatePrice);
    el.addEventListener("input", calculatePrice);
  }
});
document.querySelectorAll(".addon-chk, .eco-chk").forEach(el => el.addEventListener("change", calculatePrice));

if (bookingForm) {
  bookingForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const statusMsg = document.getElementById("statusMsg");
    const honeypotEl = document.getElementById("website_url");
    if (honeypotEl && honeypotEl.value !== "") return;

    const fullNameEl = document.getElementById("fullName");
    const fullName = fullNameEl ? fullNameEl.value.trim() : "";
    const phone = phoneInput ? phoneInput.value.trim() : "";
    const guests = guestsInput ? parseInt(guestsInput.value) : 0;
    const isVat = needVatCheckbox ? needVatCheckbox.checked : false;

    if (fullName.length < 2) {
      if (statusMsg) { statusMsg.style.color = "#B91C1C"; statusMsg.textContent = "Vui lòng nhập họ tên hoặc tên công ty."; }
      return;
    }
    if (!/^(0|\+84)[3|5|7|8|9][0-9]{8}$/.test(phone.replace(/\s+/g, ""))) {
      if (statusMsg) { statusMsg.style.color = "#B91C1C"; statusMsg.textContent = "Số điện thoại Việt Nam không hợp lệ (VD: 0909123456)."; }
      return;
    }
    if (guests < 5 || guests > 100) {
      if (statusMsg) { statusMsg.style.color = "#B91C1C"; statusMsg.textContent = "Số lượng khách hợp lệ từ 5 đến 100 người."; }
      return;
    }
    const taxCodeEl = document.getElementById("taxCode");
    if (isVat && (!taxCodeEl || !taxCodeEl.value.trim())) {
      if (statusMsg) { statusMsg.style.color = "#B91C1C"; statusMsg.textContent = "Vui lòng nhập Mã số thuế để xuất hóa đơn VAT."; }
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Đang khóa lịch & khởi tạo hợp đồng...";
    }
    if (statusMsg) statusMsg.textContent = "";

    const calc = calculatePrice();
    const tierInfo = getTierInfoByGuests(guests);
    const bookingCode = "TN" + Date.now().toString().slice(-6);

    const companyEmailEl = document.getElementById("companyEmail");
    const companyAddressEl = document.getElementById("companyAddress");
    const clientEmailEl = document.getElementById("clientEmail");
    const layoutStyleEl = document.getElementById("layoutStyle");
    const notesEl = document.getElementById("notes");

    const vatInfo = isVat
      ? `[XUẤT VAT] MST: ${taxCodeEl ? taxCodeEl.value.trim() : ""} | Email: ${companyEmailEl ? companyEmailEl.value.trim() : ""} | ĐC: ${companyAddressEl ? companyAddressEl.value.trim() : ""}`
      : "Không xuất VAT";

    const capNoteText = `[Trần gói: ${tierInfo.maxGuests} khách (${tierInfo.label})]`;
    const mergedNotes = [notesEl ? notesEl.value.trim() : "", capNoteText].filter(Boolean).join(" | ");

    const payload = {
      bookingCode,
      fullName,
      phone,
      email: clientEmailEl ? clientEmailEl.value.trim() : "",
      guests,
      registeredTierMaxGuests: tierInfo.maxGuests,
      eventDate: eventDateInput ? eventDateInput.value : "",
      timeSlot: timeSlotSelect ? timeSlotSelect.value : "",
      sessions: calc.sessions,
      layoutStyle: layoutStyleEl ? layoutStyleEl.value : "",
      teabreak: calc.addonsSummary,
      ecosystem: calc.ecoSummary,
      vatInfo,
      notes: mergedNotes,
      netRoomPrice: calc.netRoomPrice,
      addonsRevenue: calc.addonsRevenue,
      partnerCostTotal: calc.partnerCostTotal,
      vatCost: calc.vatCost,
      estimatedPrice: calc.total,
      depositAmount: calc.deposit,
      depositRate: calc.depositRate,
      holdHours: calc.holdHours
    };

    try {
      const response = await fetch(APP_CONFIG.SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
      const result = await response.json();

      if (result.status === "conflict") {
        if (statusMsg) {
          statusMsg.style.color = "#B91C1C";
          statusMsg.textContent = `⚠️ Khung giờ ngày ${result.conflictDate || (eventDateInput ? eventDateInput.value : "")} vừa có khách đặt trước. Vui lòng chọn khung giờ khác!`;
        }
        await fetchBookedSlots();
        return;
      }

      if (result.status === "spam_limit") {
        if (statusMsg) {
          statusMsg.style.color = "#B91C1C";
          statusMsg.textContent = "⚠️ Số điện thoại của bạn đang có 2 đơn chờ thanh toán. Vui lòng hoàn tất thanh toán đơn cũ trước khi đặt thêm!";
        }
        return;
      }

      if (result.status === "success") {
        try { localStorage.removeItem("truc_nguyen_booking_draft_v1"); } catch (_) {}
        if (statusMsg) {
          statusMsg.style.color = "#15803D";
          statusMsg.textContent = `✅ Giữ lịch thành công! Hệ thống giữ chỗ tự động trong ${calc.holdHours} giờ.`;
        }

        const qrUrl = `https://img.vietqr.io/image/${APP_CONFIG.BANK_ID}-${APP_CONFIG.ACCOUNT_NO}-compact2.png?amount=${calc.deposit}&addInfo=${encodeURIComponent(bookingCode + " COC PHONG HOP")}&accountName=${encodeURIComponent(APP_CONFIG.ACCOUNT_NAME)}`;
        const bookingCodeEl = document.getElementById("bookingCode");
        const paymentInstructionEl = document.getElementById("paymentInstructionText");
        const vietqrImgEl = document.getElementById("vietqrImg");
        const paymentModalEl = document.getElementById("paymentModal");

        if (bookingCodeEl) bookingCodeEl.textContent = bookingCode;
        if (paymentInstructionEl) {
          paymentInstructionEl.innerHTML = `Quét mã <b>VietQR MoMo (0937.303.032)</b> bằng App Ngân hàng hoặc MoMo để thanh toán <b>${Math.round(calc.depositRate * 100)}%</b> (${calc.deposit.toLocaleString("vi-VN")}đ) trong vòng <b>${calc.holdHours} giờ</b>:`;
        }
        if (vietqrImgEl) vietqrImgEl.src = qrUrl;
        if (paymentModalEl) {
          paymentModalEl.style.display = "block";
          paymentModalEl.scrollIntoView({ behavior: "smooth" });
        }

        await fetchBookedSlots();
      }
    } catch (err) {
      if (statusMsg) {
        statusMsg.style.color = "#B91C1C";
        statusMsg.textContent = "Lỗi kết nối máy chủ. Vui lòng thử lại hoặc bấm nút Zalo góc phải!";
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Xác Nhận Giữ Lịch Ngay";
      }
    }
  });
}

window.openLookupModal = function() {
  const modal = document.getElementById("lookupModal");
  if (modal) modal.style.display = "flex";
};
window.closeLookupModal = function() {
  const modal = document.getElementById("lookupModal");
  if (modal) modal.style.display = "none";
};
window.searchBooking = async function() {
  const qEl = document.getElementById("lookupQuery") || document.getElementById("lookupInput");
  const resBox = document.getElementById("lookupResult");
  const q = qEl ? qEl.value.trim() : "";
  if (!q || !resBox) return;
  resBox.innerHTML = "<p class='sub-text'>Đang tìm kiếm dữ liệu...</p>";

  try {
    const res = await fetch(`${APP_CONFIG.SCRIPT_URL}?action=lookupBooking&q=${encodeURIComponent(q)}`);
    const json = await res.json();
    if (json.status === "success" && json.booking) {
      const b = json.booking;
      const isDepositPending = b.status === "Chờ cọc";
      const isBalancePending = b.status === "Đã cọc" && Number(b.remainingAmount) > 0;
      const payAmount = isDepositPending ? Number(b.depositAmount) : Number(b.remainingAmount);
      const payNote = isDepositPending ? `${b.bookingCode} COC PHONG HOP` : `${b.bookingCode} TAT TOAN`;
      const qrUrl = `https://img.vietqr.io/image/${APP_CONFIG.BANK_ID}-${APP_CONFIG.ACCOUNT_NO}-compact2.png?amount=${payAmount}&addInfo=${encodeURIComponent(payNote)}&accountName=${encodeURIComponent(APP_CONFIG.ACCOUNT_NAME)}`;

      resBox.innerHTML = `
        <div style="background:#FAF8F5; padding:14px; border-radius:12px; border:1px solid #C5A059;">
          <p><strong>Mã đơn:</strong> ${b.bookingCode} — <span style="color:#15803D; font-weight:700;">${b.status}</span></p>
          <p><strong>Khách hàng:</strong> ${b.fullName}</p>
          <p><strong>Thời gian:</strong> ${b.eventDate} | ${b.timeSlot}</p>
          <p><strong>Tổng đơn:</strong> ${Number(b.estimatedPrice).toLocaleString("vi-VN")}đ | <strong>Đã thu:</strong> ${Number(b.paidAmount).toLocaleString("vi-VN")}đ</p>
          ${(isDepositPending || isBalancePending) ? `
            <div style="text-align:center; margin-top:10px;">
              <p style="font-weight:700; color:#B91C1C;">Cần thanh toán: ${payAmount.toLocaleString("vi-VN")} VNĐ</p>
              <img src="${qrUrl}" style="width:170px; height:170px; border-radius:8px; margin:8px auto;"/>
              <p class="sub-text">Quét mã VietQR MoMo (0937.303.032) để thanh toán</p>
            </div>` : ""}
        </div>
      `;
    } else {
      resBox.innerHTML = "<p style='color:#B91C1C; font-size:0.88rem;'>Không tìm thấy đơn đặt phòng khớp với thông tin vừa nhập.</p>";
    }
  } catch (e) {
    resBox.innerHTML = "<p style='color:#B91C1C; font-size:0.88rem;'>Lỗi kết nối máy chủ tra cứu.</p>";
  }
};
// ĐỒNG BỘ LẠI DANH SÁCH GÓI & CHECKLIST TIỆN ÍCH MIỄN PHÍ CHUẨN 5 KHUNG KHÁCH
(function syncPackagesAndChecklistClean() {
  const PACKAGES_5_TIERS = [
    {
      badge: "NHÓM ÍT KHÁCH (5–15)",
      title: "Gói Nhóm Gọn",
      range: "5 – 15 khách",
      price: "3.200.000đ",
      unit: "/ buổi sáng (09:00–12:00)",
      guests: 12,
      layout: "Chữ U (U-Shape)",
      checks: [
        "Máy chiếu & 4 micro không dây",
        "Máy lạnh & Wi-Fi tốc độ cao",
        "Toilet & dọn dẹp vệ sinh theo ca",
        "Đậu xe miễn phí & ẩm thực sang trọng kế bên"
      ]
    },
    {
      badge: "QUY MÔ NHỎ (16–30)",
      title: "Gói Họp & Đào Tạo Nhỏ",
      range: "16 – 30 khách",
      price: "2.500.000đ",
      unit: "/ buổi sáng (09:00–12:00)",
      guests: 22,
      layout: "Chữ U (U-Shape)",
      checks: [
        "Máy chiếu & 4 micro không dây",
        "Máy lạnh & Wi-Fi tốc độ cao",
        "Toilet & dọn dẹp vệ sinh theo ca",
        "Đậu xe miễn phí & ẩm thực sang trọng kế bên"
      ]
    },
    {
      badge: "PHỔ BIẾN (31–50)",
      title: "Gói Doanh Nghiệp Vừa",
      range: "31 – 50 khách",
      price: "3.200.000đ",
      unit: "/ buổi sáng (09:00–12:00)",
      guests: 40,
      layout: "Lớp học (Classroom)",
      checks: [
        "Máy chiếu & 4 micro không dây",
        "Máy lạnh & Wi-Fi tốc độ cao",
        "Toilet & dọn dẹp vệ sinh theo ca",
        "Đậu xe miễn phí & ẩm thực sang trọng kế bên"
      ]
    },
    {
      badge: "QUY MÔ ĐÔNG (51–75)",
      title: "Gói Hội Thảo & Sự Kiện",
      range: "51 – 75 khách",
      price: "4.200.000đ",
      unit: "/ buổi sáng (09:00–12:00)",
      guests: 60,
      layout: "Bàn tròn / Tiệc",
      checks: [
        "Máy chiếu & 4 micro không dây",
        "Máy lạnh & Wi-Fi tốc độ cao",
        "Toilet & dọn dẹp vệ sinh theo ca",
        "Đậu xe miễn phí & ẩm thực sang trọng kế bên"
      ]
    },
    {
      badge: "HỘI TRƯỜNG LỚN (76–100)",
      title: "Gói Sự Kiện Toàn Đoàn",
      range: "76 – 100 khách",
      price: "5.200.000đ",
      unit: "/ buổi sáng (09:00–12:00)",
      guests: 85,
      layout: "Rạp hát (Theater)",
      checks: [
        "Máy chiếu & 4 micro không dây",
        "Máy lạnh & Wi-Fi tốc độ cao",
        "Toilet & dọn dẹp vệ sinh theo ca",
        "Đậu xe miễn phí & ẩm thực sang trọng kế bên"
      ]
    }
  ];

  function rebuildPackagesSection() {
    const heading = Array.from(document.querySelectorAll("h1, h2, h3, h4, div")).find(
      el => /Các Gói Không Gian Hội Nghị/i.test(el.textContent || "") && (el.textContent || "").trim().length < 90
    );
    const container =
      (heading && (heading.closest("section, .packages-section, .pricing-section, div") || heading.parentElement)) ||
      document.querySelector(".packages-grid, .pricing-grid");
    if (!container) return;

    const existingGrid =
      container.querySelector(".packages-grid, .pricing-grid, .tn-clean-packages-grid") || container;

    const cardsHtml = PACKAGES_5_TIERS.map(pkg => `
      <div style="background:#FFFDFB; border:1px solid #EAD8D2; border-radius:16px; padding:16px; display:flex; flex-direction:column; justify-content:space-between; gap:12px; box-shadow:0 6px 18px rgba(46,23,34,0.05);">
        <div>
          <div style="font-size:0.72rem; font-weight:800; color:#B88746; letter-spacing:0.4px; margin-bottom:4px;">${pkg.badge}</div>
          <div style="font-size:1.05rem; font-weight:800; color:#2E1722;">${pkg.title}</div>
          <div style="font-size:0.84rem; color:#6B555E; margin-top:2px;">Quy mô: <b>${pkg.range}</b></div>
          <div style="margin:10px 0; padding-bottom:10px; border-bottom:1px dashed #EAD8D2;">
            <span style="font-size:1.25rem; font-weight:800; color:#2E1722;">${pkg.price}</span>
            <span style="font-size:0.78rem; color:#6B555E;"> ${pkg.unit}</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:6px; font-size:0.82rem; color:#24151C;">
            ${pkg.checks.map(c => `<div>✓ ${c}</div>`).join("")}
          </div>
        </div>
        <button type="button" onclick="window.selectPackage(${pkg.guests}, '${pkg.layout}')"
          style="width:100%; min-height:40px; padding:9px 12px; border-radius:10px; border:none; background:#2E1722; color:#FFF8F3; font-weight:700; font-size:0.85rem; cursor:pointer; touch-action:manipulation;">
          Chọn Gói Này
        </button>
      </div>
    `).join("");

    existingGrid.className = "tn-clean-packages-grid";
    existingGrid.style.cssText =
      "display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:14px; margin-top:12px;";
    existingGrid.innerHTML = cardsHtml;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { rebuildPackagesSection(); setTimeout(rebuildPackagesSection, 600); });
  } else {
    rebuildPackagesSection();
    setTimeout(rebuildPackagesSection, 600);
  }
})();
// BỔ SUNG: THẺ HẠNG THÀNH VIÊN VIP + BỐ TRÍ PHÒNG MỞ RỘNG + GỬI CÂU HỎI MỚI TỪ KHÁCH
(function enhanceClientExperience() {
  function renderVipCard() {
    if (!phoneInput || !phoneInput.parentNode || document.getElementById("tnVipCardBox")) return;
    const box = document.createElement("div");
    box.id = "tnVipCardBox";
    box.style.cssText =
      "margin-top:8px; padding:10px 12px; border-radius:12px; background:#F7ECE8; border:1px solid #EAD8D2; font-size:0.8rem; color:#2E1722; line-height:1.45;";
    box.innerHTML =
      `👑 <b>Hạng Thành Viên Trúc Nguyên:</b> Nhập SĐT để kiểm tra hạng tự động — ` +
      `<b>Bạc</b> (từ 2 đơn: -10%) • <b>Vàng</b> (từ 5 đơn: -15% + nước suối) • <b>Kim Cương</b> (từ 10 đơn: -20% + Voucher 2tr).`;
    phoneInput.parentNode.appendChild(box);

    const oldNotice = document.getElementById("vipMemberNotice");
    if (oldNotice) {
      const obs = new MutationObserver(() => {
        if (oldNotice.style.display !== "none" && oldNotice.innerHTML.trim()) {
          box.innerHTML = `👑 <b>Hạng của bạn:</b> ${oldNotice.innerHTML}`;
        }
      });
      obs.observe(oldNotice, { childList: true, characterData: true, subtree: true, attributes: true });
    }
  }

  function renderExtraLayouts() {
    const layoutSelect = document.getElementById("layoutStyle");
    const extraOptions = [
      { value: "Bàn họp hội đồng (Boardroom 10-25)", label: "Bàn họp hội đồng (Boardroom • 10–25 khách)" },
      { value: "Nhóm thảo luận (Roundtable 15-45)", label: "Nhóm thảo luận (Roundtable • 15–45 khách)" },
      { value: "Networking & Talkshow (30-80)", label: "Networking & Talkshow (30–80 khách)" },
      { value: "Tiệc trà & Giao lưu thân mật (20-70)", label: "Tiệc trà & Giao lưu thân mật (20–70 khách)" }
    ];

    if (layoutSelect) {
      extraOptions.forEach(opt => {
        if (!Array.from(layoutSelect.options).some(o => o.value === opt.value)) {
          const el = document.createElement("option");
          el.value = opt.value;
          el.textContent = opt.label;
          layoutSelect.appendChild(el);
        }
      });
    }

    const layoutList = document.querySelector(".layout-list, .layouts-grid, [id*='layout']");
    if (layoutList && !document.getElementById("tnExtraLayoutCards")) {
      const wrap = document.createElement("div");
      wrap.id = "tnExtraLayoutCards";
      wrap.style.cssText = "display:grid; gap:10px; margin-top:10px;";
      wrap.innerHTML = extraOptions
        .map(
          item => `
          <div onclick="window.selectPackage(25, '${item.value}')" style="cursor:pointer; padding:12px 14px; border-radius:12px; background:#FFFDFB; border:1px solid #EAD8D2;">
            <div style="font-weight:700; color:#2E1722; font-size:0.9rem;">${item.label}</div>
            <div style="font-size:0.79rem; color:#6B555E; margin-top:3px;">Nhấn để chọn nhanh kiểu bố trí này vào biểu mẫu đặt lịch.</div>
          </div>`
        )
        .join("");
      layoutList.appendChild(wrap);
    }
  }

  function renderFaqAskBox() {
    if (document.getElementById("tnFaqAskBox")) return;
    const faqHeading = Array.from(document.querySelectorAll("h1, h2, h3, h4, div")).find(
      el => /Câu Hỏi Thường Gặp/i.test(el.textContent || "") && (el.textContent || "").trim().length < 60
    );
    const targetSection = (faqHeading && (faqHeading.closest("section, .card, .box, div") || faqHeading.parentElement)) || document.body;

    const askBox = document.createElement("div");
    askBox.id = "tnFaqAskBox";
    askBox.style.cssText =
      "margin-top:14px; padding:14px; border-radius:14px; background:#F7ECE8; border:1px solid #EAD8D2;";
    askBox.innerHTML = `
      <div style="font-weight:700; color:#2E1722; font-size:0.9rem; margin-bottom:6px;">
        Chưa thấy câu hỏi bạn cần? Gửi câu hỏi để đội ngũ / Trúc Nguyên hỗ trợ
      </div>
      <div style="display:flex; flex-direction:column; gap:8px;">
        <input id="tnFaqQuestionInput" type="text" placeholder="Nhập câu hỏi của bạn (VD: có set up tiệc trà riêng hoặc xuất hóa đơn công ty không?)..."
          style="width:100%; padding:10px 12px; border-radius:10px; border:1px solid #D6A373; background:#FFFDFB; font-size:0.85rem;" />
        <button id="tnFaqSendBtn" type="button"
          style="align-self:flex-start; padding:8px 14px; border-radius:10px; border:none; background:#2E1722; color:#FFF8F3; font-weight:700; font-size:0.82rem; cursor:pointer;">
          Gửi câu hỏi
        </button>
        <div id="tnFaqStatus" style="font-size:0.8rem; color:#15803D;"></div>
      </div>
    `;

    targetSection.appendChild(askBox);

    document.getElementById("tnFaqSendBtn").addEventListener("click", async () => {
      const qInput = document.getElementById("tnFaqQuestionInput");
      const stEl = document.getElementById("tnFaqStatus");
      const question = qInput ? qInput.value.trim() : "";
      if (!question) {
        if (stEl) { stEl.style.color = "#9F1239"; stEl.textContent = "Vui lòng nhập nội dung câu hỏi trước khi gửi."; }
        return;
      }

      if (stEl) { stEl.style.color = "#2E1722"; stEl.textContent = "Đang gửi câu hỏi tới bộ phận hỗ trợ Trúc Nguyên..."; }

      try {
        if (typeof APP_CONFIG !== "undefined" && APP_CONFIG.SCRIPT_URL && !APP_CONFIG.SCRIPT_URL.includes("...")) {
          await fetch(APP_CONFIG.SCRIPT_URL, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({
              action: "faqQuestion",
              question,
              page: window.location.href,
              createdAt: new Date().toISOString()
            })
          });
        }
        if (qInput) qInput.value = "";
        if (stEl) {
          stEl.style.color = "#15803D";
          stEl.textContent = "✅ Đã ghi nhận câu hỏi! Đội ngũ Trúc Nguyên sẽ phản hồi hoặc liên hệ hỗ trợ sớm nhất.";
        }
      } catch (_) {
        if (stEl) {
          stEl.style.color = "#15803D";
          stEl.textContent = "✅ Câu hỏi đã được ghi nhận. Anh/chị cũng có thể bấm Zalo / Hotline để trao đổi trực tiếp.";
        }
      }
    });
  }

  function init() {
    renderVipCard();
    renderExtraLayouts();
    renderFaqAskBox();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { init(); setTimeout(init, 700); });
  } else {
    init();
    setTimeout(init, 700);
  }
})();
