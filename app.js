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

window.addEventListener("DOMContentLoaded", async () => {
  document.getElementById("venueNameText").textContent = APP_CONFIG.VENUE_NAME;
  document.getElementById("venueAddressText").textContent = APP_CONFIG.VENUE_ADDRESS;
  document.getElementById("venueMapIframe").src = APP_CONFIG.VENUE_MAP_EMBED;
  document.getElementById("venueMapBtn").href = APP_CONFIG.VENUE_MAP_LINK;

  renderContactStrips();
  initAutoGallery();

  const today = getLocalDateString(new Date());
  eventDateInput.min = today;
  eventDateInput.value = today;

  document.querySelectorAll(".layout-item").forEach(card => {
    card.addEventListener("click", () => {
      document.getElementById("layoutStyle").value = card.dataset.layout;
      bookingForm.scrollIntoView({ behavior: "smooth" });
    });
  });

  calculatePrice();
  await fetchBookedSlots();
  setInterval(fetchBookedSlots, 30000);
});

function renderContactStrips() {
  const container = document.getElementById("contactCardsList");
  const contacts = APP_CONFIG.CONTACTS || [];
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
  const contacts = APP_CONFIG.CONTACTS || [];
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
  guestsInput.value = guestCount;
  document.getElementById("layoutStyle").value = layoutName;
  calculatePrice();
  document.getElementById("bookingSection").scrollIntoView({ behavior: "smooth" });
};

function initAutoGallery() {
  const track = document.getElementById("slidesTrack");
  const dotsContainer = document.getElementById("sliderDots");
  const images = APP_CONFIG.GALLERY_IMAGES || [];
  if (images.length === 0) return;

  const fallbackSvg = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
      <rect width="800" height="450" fill="#102A43"/>
      <rect x="30" y="30" width="740" height="390" rx="16" fill="none" stroke="#C5A059" stroke-width="2" stroke-dasharray="8 8"/>
      <text x="400" y="210" font-family="serif" font-size="24" font-weight="bold" fill="#F3E5AB" text-anchor="middle">TRÚC NGUYÊN EVENT & MEETING SPACE</text>
      <text x="400" y="250" font-family="sans-serif" font-size="15" fill="#D9E2EC" text-anchor="middle">Tải ảnh thực tế vào thư mục images/ (1.jpg, 2.jpg...) để tự động trình chiếu</text>
    </svg>`
  );

  track.innerHTML = images.map(img => `
    <div class="slide-item">
      <img src="${img.src}" alt="${img.caption}" onerror="this.onerror=null; this.src='${fallbackSvg}';" />
    </div>
  `).join("");

  dotsContainer.innerHTML = images.map((_, idx) => `
    <span class="dot ${idx === 0 ? 'active' : ''}" onclick="goToSlide(${idx})"></span>
  `).join("");

  updateSlideUI();
  startAutoSlide();

  const sliderWrapper = document.getElementById("gallerySlider");
  sliderWrapper.addEventListener("mouseenter", () => clearInterval(slideTimer));
  sliderWrapper.addEventListener("mouseleave", startAutoSlide);
}

function startAutoSlide() {
  clearInterval(slideTimer);
  slideTimer = setInterval(() => moveSlide(1), APP_CONFIG.SLIDE_INTERVAL_MS || 3800);
}

window.moveSlide = function(step) {
  const total = APP_CONFIG.GALLERY_IMAGES.length;
  currentSlideIndex = (currentSlideIndex + step + total) % total;
  updateSlideUI();
};

window.goToSlide = function(idx) {
  currentSlideIndex = idx;
  updateSlideUI();
  startAutoSlide();
};

function updateSlideUI() {
  const track = document.getElementById("slidesTrack");
  const caption = document.getElementById("slideCaption");
  const dots = document.querySelectorAll(".dot");
  const images = APP_CONFIG.GALLERY_IMAGES;

  track.style.transform = `translateX(-${currentSlideIndex * 100}%)`;
  caption.textContent = `${currentSlideIndex + 1}/${images.length} — ${images[currentSlideIndex].caption}`;
  dots.forEach((d, i) => d.classList.toggle("active", i === currentSlideIndex));
}

function getLocalDateString(dateObj) {
  const offset = dateObj.getTimezoneOffset() * 60000;
  return new Date(dateObj.getTime() - offset).toISOString().split("T")[0];
}

async function fetchBookedSlots() {
  if (!APP_CONFIG.SCRIPT_URL || APP_CONFIG.SCRIPT_URL.includes("...")) {
    document.getElementById("lastSyncTime").textContent = "Cần dán link /exec vào config.js";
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
      document.getElementById("lastSyncTime").textContent = `Cập nhật: ${nowStr}`;
    }
  } catch (e) {
    document.getElementById("lastSyncTime").textContent = "Đang kết nối máy chủ...";
  }
  renderVisualCalendar();
  updateSlotAvailability();
}

function renderVisualCalendar() {
  const headerRow = document.getElementById("calendarHeaderRow");
  const calendarBody = document.getElementById("calendarBody");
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
  eventDateInput.value = dateIso;
  timeSlotSelect.value = slotName;
  updateSlotAvailability();
  bookingForm.scrollIntoView({ behavior: "smooth" });
};

// Tự động nhận diện Khách hàng Thân thiết VIP khi nhập đủ 10 số điện thoại
phoneInput.addEventListener("blur", async () => {
  const cleanPhone = phoneInput.value.replace(/\s+/g, "");
  if (!/^(0|\+84)[3|5|7|8|9][0-9]{8}$/.test(cleanPhone)) return;
  if (!APP_CONFIG.SCRIPT_URL || APP_CONFIG.SCRIPT_URL.includes("...")) return;

  try {
    const res = await fetch(`${APP_CONFIG.SCRIPT_URL}?action=checkVip&phone=${encodeURIComponent(cleanPhone)}`);
    const json = await res.json();
    const vipBox = document.getElementById("vipMemberNotice");
    if (json.status === "success" && json.discountPercent > 0) {
      vipDiscountPercent = json.discountPercent;
      vipTierName = json.tierName;
      vipBox.style.display = "block";
      vipBox.innerHTML = `👑 Chào mừng Khách hàng Thân thiết <b>${json.tierName}</b> (${json.bookingCount} lần đặt)! Hệ thống tự động áp dụng ưu đãi <b>-${json.discountPercent}%</b> phí thuê phòng.`;
      calculatePrice();
    } else {
      vipDiscountPercent = 0;
      vipTierName = "";
      vipBox.style.display = "none";
      calculatePrice();
    }
  } catch (e) {}
});

window.applyPromoCode = async function() {
  const code = document.getElementById("promoCode").value.trim().toUpperCase();
  const msgEl = document.getElementById("promoMsg");
  if (!code) return;

  // Mã mặc định tích hợp sẵn + kiểm tra trên Google Sheets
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
  const selectedStr = eventDateInput.value;
  if (!selectedStr) return { diffDays: 10, depositRate: 0.3, holdHours: 24, label: "Đặt trước > 7 ngày: Cọc 30% (Giữ chỗ 24 giờ)" };

  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const parts = selectedStr.split("-");
  const eventMidnight = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  const diffDays = Math.round((eventMidnight - todayMidnight) / (1000 * 60 * 60 * 24));

  // Kiểm tra đặt quá sát giờ (< 12 tiếng) để khóa in Backdrop / đặt bánh gấp
  const slotStartHour = timeSlotSelect.value.includes("Sáng sớm") ? 6 : (timeSlotSelect.value.includes("Sáng") ? 9 : (timeSlotSelect.value.includes("Chiều") ? 13 : 18));
  const eventStartExact = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), slotStartHour, 0, 0);
  const diffHours = (eventStartExact - now) / (1000 * 60 * 60);

  const urgentWarn = document.getElementById("urgentWarning");
  const chkBackdrop = document.getElementById("chkBackdrop");
  const chkTeabreak = document.getElementById("chkTeabreak");

  if (diffHours < 12) {
    chkBackdrop.checked = false;
    chkBackdrop.disabled = true;
    chkTeabreak.checked = false;
    chkTeabreak.disabled = true;
    urgentWarn.style.display = "block";
    urgentWarn.textContent = "⚠️ Sự kiện diễn ra trong vòng dưới 12 giờ: Tạm khóa đặt in Backdrop & Tiệc bánh gấp trên web (Vui lòng gọi Hotline 0911.092.727 nếu cần hỗ trợ gấp).";
  } else {
    chkBackdrop.disabled = false;
    chkTeabreak.disabled = false;
    urgentWarn.style.display = "none";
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

  if (availableCount === 0) {
    availabilityStatus.className = "availability-badge busy";
    availabilityStatus.textContent = "⚠️ Ngày này đã kín lịch hoặc hết khung giờ khả dụng. Vui lòng chọn ngày khác!";
    submitBtn.disabled = true;
  } else {
    availabilityStatus.className = "availability-badge ok";
    availabilityStatus.textContent = `✅ Ngày ${selectedDate.split("-").reverse().join("/")} còn ${availableCount} khung giờ trống.`;
    submitBtn.disabled = false;
    if (timeSlotSelect.selectedOptions[0].disabled) {
      const firstValid = Array.from(timeSlotSelect.options).find(o => !o.disabled);
      if (firstValid) timeSlotSelect.value = firstValid.value;
    }
  }
  calculatePrice();
}

function calculatePrice() {
  const guests = parseInt(guestsInput.value) || 0;
  const slotVal = timeSlotSelect.value;
  const sessions = isRecurringCheckbox.checked ? 4 : 1;
  const policy = getLeadDaysAndPolicy();

  depositPolicyBanner.textContent = policy.label;

  // 1. Giá thuê phòng cơ bản 1 buổi
  let singleSessionBase = 1800000;
  if (guests > 60) singleSessionBase = 4800000;
  else if (guests >= 30) singleSessionBase = 3000000;

  if (slotVal.includes("Sáng sớm BNI")) {
    singleSessionBase = 1200000;
  } else if (slotVal.includes("Tối")) {
    singleSessionBase = Math.round(singleSessionBase * 0.9);
  } else if (slotVal.includes("Cả ngày")) {
    singleSessionBase = Math.round(singleSessionBase * 2 * 0.85);
  }

  const grossRoomPrice = singleSessionBase * sessions;

  // 2. Chiết khấu cao nhất (Định kỳ 20% / VIP / Mã ưu đãi)
  let bestDiscountRate = 0;
  let discountReason = "";
  if (isRecurringCheckbox.checked) {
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

  const discountMoney = Math.round(grossRoomPrice * bestDiscountRate);
  const netRoomPrice = grossRoomPrice - discountMoney;

  // 3. Dịch vụ tiệc & đối tác liên kết (Tính doanh thu + giá vốn đối tác)
  let addonsRevenue = 0;
  let partnerCostTotal = 0;
  let addonsList = [];

  document.querySelectorAll(".addon-chk:checked").forEach(chk => {
    const unitPrice = Number(chk.dataset.price);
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
  const isVat = needVatCheckbox.checked;
  const vatCost = isVat ? Math.round(subTotal * 0.08) : 0;
  const total = subTotal + vatCost;
  const deposit = Math.round(total * policy.depositRate);
  const pctText = Math.round(policy.depositRate * 100) + "%";

  document.getElementById("sessionCountLabel").textContent = sessions > 1 ? `(${sessions} tuần liên tiếp)` : "(1 buổi)";
  document.getElementById("roomBasePrice").textContent = grossRoomPrice.toLocaleString("vi-VN") + " VNĐ";

  if (discountMoney > 0) {
    document.getElementById("discountRow").style.display = "flex";
    document.getElementById("discountLabel").textContent = discountReason + ":";
    document.getElementById("discountAmount").textContent = "-" + discountMoney.toLocaleString("vi-VN") + " VNĐ";
  } else {
    document.getElementById("discountRow").style.display = "none";
  }

  document.getElementById("addonsTotalPrice").textContent = addonsRevenue.toLocaleString("vi-VN") + " VNĐ";
  document.getElementById("vatRow").style.display = isVat ? "flex" : "none";
  document.getElementById("vatAmount").textContent = vatCost.toLocaleString("vi-VN") + " VNĐ";
  document.getElementById("estimatedPrice").textContent = total.toLocaleString("vi-VN") + " VNĐ";
  document.getElementById("depositPercentLabel").textContent = policy.depositRate === 1 ? "Thanh toán 100% giữ lịch gấp:" : `Đặt cọc giữ lịch (${pctText}):`;
  document.getElementById("depositAmount").textContent = deposit.toLocaleString("vi-VN") + " VNĐ";
  document.getElementById("stickyLabel").textContent = policy.depositRate === 1 ? "Thanh toán 100%:" : `Đặt cọc (${pctText}):`;
  document.getElementById("stickyDepositPrice").textContent = deposit.toLocaleString("vi-VN") + "đ";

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

needVatCheckbox.addEventListener("change", () => {
  vatFieldsBox.style.display = needVatCheckbox.checked ? "block" : "none";
  calculatePrice();
});

[eventDateInput, timeSlotSelect].forEach(el => el.addEventListener("change", updateSlotAvailability));
[guestsInput, isRecurringCheckbox].forEach(el => {
  el.addEventListener("change", calculatePrice);
  el.addEventListener("input", calculatePrice);
});
document.querySelectorAll(".addon-chk, .eco-chk").forEach(el => el.addEventListener("change", calculatePrice));

bookingForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const statusMsg = document.getElementById("statusMsg");
  if (document.getElementById("website_url").value !== "") return;

  const fullName = document.getElementById("fullName").value.trim();
  const phone = phoneInput.value.trim();
  const guests = parseInt(guestsInput.value);
  const isVat = needVatCheckbox.checked;

  if (fullName.length < 2) {
    statusMsg.style.color = "#B91C1C";
    statusMsg.textContent = "Vui lòng nhập họ tên hoặc tên công ty.";
    return;
  }
  if (!/^(0|\+84)[3|5|7|8|9][0-9]{8}$/.test(phone.replace(/\s+/g, ""))) {
    statusMsg.style.color = "#B91C1C";
    statusMsg.textContent = "Số điện thoại Việt Nam không hợp lệ (VD: 0909123456).";
    return;
  }
  if (guests < 5 || guests > 100) {
    statusMsg.style.color = "#B91C1C";
    statusMsg.textContent = "Số lượng khách hợp lệ từ 5 đến 100 người.";
    return;
  }
  if (isVat && !document.getElementById("taxCode").value.trim()) {
    statusMsg.style.color = "#B91C1C";
    statusMsg.textContent = "Vui lòng nhập Mã số thuế để xuất hóa đơn VAT.";
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Đang khóa lịch & khởi tạo hợp đồng...";
  statusMsg.textContent = "";

  const calc = calculatePrice();
  const bookingCode = "TN" + Date.now().toString().slice(-6);

  const vatInfo = isVat
    ? `[XUẤT VAT] MST: ${document.getElementById("taxCode").value.trim()} | Email: ${document.getElementById("companyEmail").value.trim()} | ĐC: ${document.getElementById("companyAddress").value.trim()}`
    : "Không xuất VAT";

  const payload = {
    bookingCode,
    fullName,
    phone,
    email: document.getElementById("clientEmail").value.trim(),
    guests,
    eventDate: eventDateInput.value,
    timeSlot: timeSlotSelect.value,
    sessions: calc.sessions,
    layoutStyle: document.getElementById("layoutStyle").value,
    teabreak: calc.addonsSummary,
    ecosystem: calc.ecoSummary,
    vatInfo,
    notes: document.getElementById("notes").value.trim(),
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
      statusMsg.style.color = "#B91C1C";
      statusMsg.textContent = `⚠️ Khung giờ ngày ${result.conflictDate || eventDateInput.value} vừa có khách đặt trước. Vui lòng chọn khung giờ khác!`;
      await fetchBookedSlots();
      return;
    }

    if (result.status === "spam_limit") {
      statusMsg.style.color = "#B91C1C";
      statusMsg.textContent = "⚠️ Số điện thoại của bạn đang có 2 đơn chờ thanh toán. Vui lòng hoàn tất thanh toán đơn cũ trước khi đặt thêm!";
      return;
    }

    if (result.status === "success") {
      statusMsg.style.color = "#15803D";
      statusMsg.textContent = `✅ Giữ lịch thành công! Hệ thống giữ chỗ tự động trong ${calc.holdHours} giờ.`;

      const qrUrl = `https://img.vietqr.io/image/${APP_CONFIG.BANK_ID}-${APP_CONFIG.ACCOUNT_NO}-compact2.png?amount=${calc.deposit}&addInfo=${encodeURIComponent(bookingCode + " COC PHONG HOP")}&accountName=${encodeURIComponent(APP_CONFIG.ACCOUNT_NAME)}`;
      document.getElementById("bookingCode").textContent = bookingCode;
      document.getElementById("paymentInstructionText").innerHTML = `Quét mã <b>VietQR MoMo (0937.303.032)</b> bằng App Ngân hàng hoặc MoMo để thanh toán <b>${Math.round(calc.depositRate * 100)}%</b> (${calc.deposit.toLocaleString("vi-VN")}đ) trong vòng <b>${calc.holdHours} giờ</b>:`;
      document.getElementById("vietqrImg").src = qrUrl;
      document.getElementById("paymentModal").style.display = "block";
      document.getElementById("paymentModal").scrollIntoView({ behavior: "smooth" });

      await fetchBookedSlots();
    }
  } catch (err) {
    statusMsg.style.color = "#B91C1C";
    statusMsg.textContent = "Lỗi kết nối máy chủ. Vui lòng thử lại hoặc bấm nút Zalo góc phải!";
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Xác Nhận Giữ Lịch Ngay";
  }
});

window.openLookupModal = function() {
  document.getElementById("lookupModal").style.display = "flex";
};
window.closeLookupModal = function() {
  document.getElementById("lookupModal").style.display = "none";
};
window.searchBooking = async function() {
  const q = document.getElementById("lookupQuery").value.trim();
  const resBox = document.getElementById("lookupResult");
  if (!q) return;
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
// TỰ ĐỘNG KÉO ẢNH TỪ THƯ MỤC GOOGLE DRIVE & LỌC ẢNH NGANG ĐẸP NHẤT
(async function syncDriveGalleryToTrucNguyen() {
  if (!APP_CONFIG.SCRIPT_URL || APP_CONFIG.SCRIPT_URL.includes("...")) return;
  try {
    const res = await fetch(`${APP_CONFIG.SCRIPT_URL}?action=getGallery&_t=${Date.now()}`);
    const data = await res.json();
    if (data.status !== "success" || !Array.isArray(data.images) || data.images.length === 0) return;

    // Lọc giữ lại ảnh ngang (rộng >= cao) & độ nét ổn định để lên khung đẹp nhất
    const checked = await Promise.all(data.images.map(item => new Promise(resolve => {
      const img = new Image();
      img.onload = () => resolve(img.naturalWidth >= img.naturalHeight && img.naturalWidth >= 500 ? item : null);
      img.onerror = () => resolve(null);
      img.src = item.src;
    })));

    const goodImages = checked.filter(Boolean);
    if (goodImages.length === 0) return;

    APP_CONFIG.GALLERY_IMAGES = goodImages;

    // Cập nhật lại slider ảnh trên giao diện
    const track = document.getElementById("sliderTrack") || document.querySelector(".slider-track");
    const dotsWrap = document.getElementById("sliderDots") || document.querySelector(".slider-dots");
    if (track) {
      track.innerHTML = goodImages.map((item, idx) => `
        <div class="slide" style="min-width:100%; position:relative;">
          <img src="${item.src}" alt="${item.caption || 'Không gian Trúc Nguyên'}" style="width:100%; height:360px; object-fit:cover; display:block;" />
          <div style="position:absolute; bottom:0; left:0; right:0; background:linear-gradient(transparent, rgba(16,42,67,0.85)); color:#fff; padding:12px 16px; font-size:0.88rem;">
            ${idx + 1}/${goodImages.length} — ${item.caption || 'Không gian sự kiện & hội nghị Trúc Nguyên'}
          </div>
        </div>
      `).join("");
    }
    if (dotsWrap) {
      dotsWrap.innerHTML = goodImages.map((_, i) => `<span class="dot${i === 0 ? ' active' : ''}" data-index="${i}"></span>`).join("");
    }
  } catch (err) {}
})();
// TỔNG HỢP CẬP NHẬT GIAO DIỆN & THƯ VIỆN ẢNH TỰ ĐỘNG - TRÚC NGUYÊN
(function finalizeTrucNguyenFrontend() {
  const exactAddress = (typeof APP_CONFIG !== "undefined" && APP_CONFIG.VENUE_ADDRESS)
    ? APP_CONFIG.VENUE_ADDRESS
    : "59 N1, Phường Trấn Biên, Đồng Nai 76108";

  // 1. Chuẩn hóa địa chỉ, thiết bị máy chiếu & thông điệp tiện ích kế bên
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
  let node;
  while ((node = walker.nextNode())) {
    const val = node.nodeValue;
    if (!val) continue;
    const updated = val
      .replace(/Khu D2D,\s*Đường N1,\s*Biên Hòa/gi, exactAddress)
      .replace(/Đường N1,\s*Phường Thống Nhất[^,\n]*,?\s*Biên Hòa[^,\n]*/gi, exactAddress)
      .replace(/Màn hình lớn/gi, "Máy chiếu")
      .replace(/Quán ăn kế bên tiện ích/gi, "Tiện ích ẩm thực sang trọng kế bên")
      .replace(/xung quanh có quán ăn kế bên tiện ích/gi, "liền kề hệ thống quán ăn & tiện ích thuận tiện, nâng tầm trải nghiệm đón tiếp khách mời");
    if (updated !== val) {
      node.nodeValue = updated;
    }
  }

  // 2. Bổ sung huy hiệu tiện ích nếu khu vực thẻ đang hiển thị
  const badgeContainer = document.querySelector(".hero-badges") || document.querySelector(".badges") || document.querySelector(".hero-tags");
  const amenities = [
    "Máy chiếu & 4 Micro không dây",
    "Máy lạnh",
    "Wi-Fi",
    "Toilet",
    "Đậu xe miễn phí",
    "Tiện ích ẩm thực sang trọng kế bên"
  ];
  if (badgeContainer) {
    amenities.forEach((itemText) => {
      if (!badgeContainer.textContent.includes(itemText)) {
        const chip = document.createElement("span");
        chip.className = "badge amenity-chip";
        chip.textContent = itemText;
        badgeContainer.appendChild(chip);
      }
    });
  }

  // 3. Kéo ảnh từ thư mục Google Drive qua Apps Script & chỉ giữ ảnh ngang đẹp nhất
  async function loadDrivePhotos() {
    if (typeof APP_CONFIG === "undefined" || !APP_CONFIG.SCRIPT_URL || APP_CONFIG.SCRIPT_URL.includes("...")) return;
    try {
      const res = await fetch(`${APP_CONFIG.SCRIPT_URL}?action=getGallery&_t=${Date.now()}`);
      const data = await res.json();
      if (data.status !== "success" || !Array.isArray(data.images) || data.images.length === 0) return;

      const checked = await Promise.all(data.images.map((item) => new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img.naturalWidth >= img.naturalHeight && img.naturalWidth >= 500 ? item : null);
        img.onerror = () => resolve(null);
        img.src = item.src;
      })));

      const validImages = checked.filter(Boolean);
      if (!validImages.length) return;

      APP_CONFIG.GALLERY_IMAGES = validImages;
      const track = document.getElementById("sliderTrack") || document.querySelector(".slider-track");
      const dots = document.getElementById("sliderDots") || document.querySelector(".slider-dots");

      if (track) {
        track.innerHTML = validImages.map((item, idx) => `
          <div class="slide" style="min-width:100%; position:relative;">
            <img src="${item.src}" alt="${item.caption || 'Không gian Trúc Nguyên'}" style="width:100%; height:360px; object-fit:cover; display:block;" />
            <div style="position:absolute; bottom:0; left:0; right:0; background:linear-gradient(transparent, rgba(16,42,67,0.85)); color:#fff; padding:12px 16px; font-size:0.88rem;">
              ${idx + 1}/${validImages.length} — ${item.caption || 'Không gian sự kiện & hội nghị Trúc Nguyên'}
            </div>
          </div>
        `).join("");
      }

      if (dots) {
        dots.innerHTML = validImages.map((_, i) => `<span class="dot${i === 0 ? ' active' : ''}" data-index="${i}"></span>`).join("");
      }
    } catch (e) {}
  }

  loadDrivePhotos();
})();
