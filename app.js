let bookedSlotsData = [];

const eventDateInput = document.getElementById("eventDate");
const timeSlotSelect = document.getElementById("timeSlot");
const guestsInput = document.getElementById("guests");
const teabreakSelect = document.getElementById("teabreak");
const needVatCheckbox = document.getElementById("needVat");
const vatFieldsBox = document.getElementById("vatFields");
const availabilityStatus = document.getElementById("availabilityStatus");
const bookingForm = document.getElementById("bookingForm");
const submitBtn = document.getElementById("submitBtn");

window.addEventListener("DOMContentLoaded", async () => {
  document.getElementById("zaloFloat").href = APP_CONFIG.ZALO_LINK;
  document.getElementById("callFloat").href = `tel:${APP_CONFIG.HOTLINE}`;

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

function getLocalDateString(dateObj) {
  const offset = dateObj.getTimezoneOffset() * 60000;
  return new Date(dateObj.getTime() - offset).toISOString().split("T")[0];
}

async function fetchBookedSlots() {
  if (!APP_CONFIG.SCRIPT_URL || APP_CONFIG.SCRIPT_URL.includes("DÁN_LINK")) {
    document.getElementById("lastSyncTime").textContent = "Chưa cấu hình SCRIPT_URL trong config.js";
    renderVisualCalendar();
    updateSlotAvailability();
    return;
  }

  try {
    const res = await fetch(`${APP_CONFIG.SCRIPT_URL}?action=getBookedSlots&_t=${Date.now()}`);
    const json = await res.json();
    if (json.status === "success") {
      bookedSlotsData = json.booked || [];
      const nowStr = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      document.getElementById("lastSyncTime").textContent = `Cập nhật lúc: ${nowStr}`;
    }
  } catch (e) {
    document.getElementById("lastSyncTime").textContent = "Đang chờ kết nối máy chủ...";
  }
  renderVisualCalendar();
  updateSlotAvailability();
}

function renderVisualCalendar() {
  const headerRow = document.getElementById("calendarHeaderRow");
  const calendarBody = document.getElementById("calendarBody");
  const slots = ["Sáng (08:00 - 12:00)", "Chiều (13:30 - 17:30)", "Tối (18:00 - 22:00)"];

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
      if (state === "booked") return `<td><span class="slot-cell slot-booked">Đã chốt cọc</span></td>`;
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
      (m.slot.includes("Cả ngày") && (slotName.includes("Sáng") || slotName.includes("Chiều")));
    if (isMatch) return m.status === "Đã cọc" ? "booked" : "hold";
  }
  return "free";
}

window.quickSelectSlot = function(dateIso, slotName) {
  eventDateInput.value = dateIso;
  timeSlotSelect.value = slotName;
  updateSlotAvailability();
  bookingForm.scrollIntoView({ behavior: "smooth" });
};

function updateSlotAvailability() {
  const selectedDate = eventDateInput.value;
  const bookedForDate = bookedSlotsData.filter(item => item.date === selectedDate);
  const isFullDayBusy = bookedForDate.some(b => b.slot.includes("Cả ngày"));
  const isMorningOrAfternoonBusy = bookedForDate.some(b => b.slot.includes("Sáng") || b.slot.includes("Chiều"));

  let availableCount = 0;

  Array.from(timeSlotSelect.options).forEach(opt => {
    const val = opt.value;
    let isDisabled = false;

    if (bookedForDate.some(b => b.slot === val)) isDisabled = true;
    if (isFullDayBusy && (val.includes("Sáng") || val.includes("Chiều") || val.includes("Cả ngày"))) isDisabled = true;
    if (val.includes("Cả ngày") && isMorningOrAfternoonBusy) isDisabled = true;

    opt.disabled = isDisabled;
    const cleanText = opt.textContent.replace(" [ĐÃ KÍN LỊCH]", "");
    opt.textContent = isDisabled ? `${cleanText} [ĐÃ KÍN LỊCH]` : cleanText;
    if (!isDisabled) availableCount++;
  });

  if (availableCount === 0) {
    availabilityStatus.className = "availability-badge busy";
    availabilityStatus.textContent = "⚠️ Ngày này đã kín lịch toàn bộ khung giờ. Vui lòng chọn ngày khác!";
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
  let basePrice = 1500000;
  if (guests > 60) basePrice = 4500000;
  else if (guests >= 30) basePrice = 2800000;

  if (timeSlotSelect.value.includes("Cả ngày")) {
    basePrice = Math.round(basePrice * 1.8);
  }

  const teabreakCost = teabreakSelect.value === "Có" ? guests * 50000 : 0;
  const subTotal = basePrice + teabreakCost;
  const isVat = needVatCheckbox.checked;
  const vatCost = isVat ? Math.round(subTotal * 0.08) : 0;
  const total = subTotal + vatCost;
  const deposit = Math.round(total * 0.3);

  document.getElementById("subTotalPrice").textContent = subTotal.toLocaleString("vi-VN") + " VNĐ";
  document.getElementById("vatRow").style.display = isVat ? "flex" : "none";
  document.getElementById("vatAmount").textContent = vatCost.toLocaleString("vi-VN") + " VNĐ";
  document.getElementById("estimatedPrice").textContent = total.toLocaleString("vi-VN") + " VNĐ";
  document.getElementById("depositAmount").textContent = deposit.toLocaleString("vi-VN") + " VNĐ";

  return { subTotal, vatCost, total, deposit };
}

needVatCheckbox.addEventListener("change", () => {
  vatFieldsBox.style.display = needVatCheckbox.checked ? "block" : "none";
  calculatePrice();
});

eventDateInput.addEventListener("change", updateSlotAvailability);
[timeSlotSelect, guestsInput, teabreakSelect].forEach(el => {
  el.addEventListener("change", calculatePrice);
  el.addEventListener("input", calculatePrice);
});

bookingForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const statusMsg = document.getElementById("statusMsg");
  if (document.getElementById("website_url").value !== "") return;

  const fullName = document.getElementById("fullName").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const guests = parseInt(guestsInput.value);
  const isVat = needVatCheckbox.checked;

  if (fullName.length < 2) {
    statusMsg.style.color = "#b91c1c";
    statusMsg.textContent = "Vui lòng nhập họ tên hoặc tên công ty.";
    return;
  }
  if (!/^(0|\+84)[3|5|7|8|9][0-9]{8}$/.test(phone.replace(/\s+/g, ""))) {
    statusMsg.style.color = "#b91c1c";
    statusMsg.textContent = "Số điện thoại Việt Nam không hợp lệ (VD: 0909123456).";
    return;
  }
  if (guests < 5 || guests > 100) {
    statusMsg.style.color = "#b91c1c";
    statusMsg.textContent = "Số lượng khách hợp lệ từ 5 đến 100 người.";
    return;
  }
  if (isVat && !document.getElementById("taxCode").value.trim()) {
    statusMsg.style.color = "#b91c1c";
    statusMsg.textContent = "Vui lòng nhập Mã số thuế để xuất hóa đơn VAT.";
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Đang khóa lịch trên hệ thống...";
  statusMsg.textContent = "";

  const { total, deposit } = calculatePrice();
  const bookingCode = "TN" + Date.now().toString().slice(-6);

  const vatInfo = isVat
    ? `[XUẤT VAT] MST: ${document.getElementById("taxCode").value.trim()} | Email: ${document.getElementById("companyEmail").value.trim()} | ĐC: ${document.getElementById("companyAddress").value.trim()}`
    : "Không xuất VAT";

  const payload = {
    bookingCode,
    fullName,
    phone,
    guests,
    eventDate: eventDateInput.value,
    timeSlot: timeSlotSelect.value,
    layoutStyle: document.getElementById("layoutStyle").value,
    teabreak: teabreakSelect.value,
    vatInfo,
    notes: document.getElementById("notes").value.trim(),
    estimatedPrice: total,
    depositAmount: deposit
  };

  try {
    const response = await fetch(APP_CONFIG.SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();

    if (result.status === "conflict") {
      statusMsg.style.color = "#b91c1c";
      statusMsg.textContent = "⚠️ Khung giờ này vừa có khách đặt trước vài giây. Đang tải lại lịch trống...";
      await fetchBookedSlots();
      return;
    }

    if (result.status === "success") {
      statusMsg.style.color = "#15803d";
      statusMsg.textContent = "✅ Giữ lịch thành công! Hệ thống đã tự động thông báo cho bộ phận điều phối.";

      const qrUrl = `https://img.vietqr.io/image/${APP_CONFIG.BANK_ID}-${APP_CONFIG.ACCOUNT_NO}-compact2.png?amount=${deposit}&addInfo=${encodeURIComponent(bookingCode + " COC PHONG HOP")}&accountName=${encodeURIComponent(APP_CONFIG.ACCOUNT_NAME)}`;
      document.getElementById("bookingCode").textContent = bookingCode;
      document.getElementById("vietqrImg").src = qrUrl;
      document.getElementById("paymentModal").style.display = "block";

      await fetchBookedSlots();
    }
  } catch (err) {
    statusMsg.style.color = "#b91c1c";
    statusMsg.textContent = "Lỗi kết nối máy chủ. Vui lòng thử lại hoặc bấm nút Zalo góc phải!";
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Xác Nhận Giữ Lịch Ngay";
  }
});
