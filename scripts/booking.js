const bookingEmail = window.VRCLUB_CONFIG?.bookingEmail || "";
const bookingDialog = document.querySelector("#bookingDialog");
const bookingForm = document.querySelector("#bookingForm");
const bookingTriggers = document.querySelectorAll("[data-open-booking]");
const closeBooking = document.querySelector("[data-close-booking]");
const consoleField = document.querySelector(".console-field");
const platformSelect = bookingForm?.elements.platform;

function setBookingType(type) {
  const isHall = type === "Аренда зала";
  if (consoleField && platformSelect) {
    consoleField.hidden = isHall;
    platformSelect.disabled = isHall;
  }
}

function openBooking(platform, bookingType) {
  if (!bookingDialog || !bookingForm) return;

  const selectedType = platform ? "Игра на консоли" : bookingType || "Игра на консоли";
  bookingForm.elements.bookingType.value = selectedType;
  setBookingType(selectedType);

  if (platform && platformSelect) {
    platformSelect.disabled = false;
    platformSelect.value = platform;
  }

  if (bookingDialog.showModal) {
    bookingDialog.showModal();
  } else {
    bookingDialog.setAttribute("open", "");
  }
}

function closeBookingDialog() {
  if (!bookingDialog) return;

  if (bookingDialog.close) {
    bookingDialog.close();
  } else {
    bookingDialog.removeAttribute("open");
  }
}

function formatBookingMessage(data) {
  const lines = [
    "Новая заявка с сайта VR Club Bot",
    "",
    `Формат: ${data.get("bookingType")}`,
    `Платформа: ${data.get("platform") || "не выбрана, аренда зала"}`,
    `Количество человек: ${data.get("people")}`,
    `Средний возраст: ${data.get("age")}`,
    `Дата: ${data.get("date")}`,
    `Время начала: ${data.get("startTime")}`,
    `Длительность: ${data.get("duration")}`,
    `Имя заказчика: ${data.get("customerName")}`,
    `Телефон: ${data.get("phone")}`,
    "",
    `Комментарий: ${data.get("comment") || "без комментария"}`,
  ];

  return lines.join("\n");
}

bookingTriggers.forEach((trigger) => {
  trigger.addEventListener("click", () => openBooking(trigger.dataset.platform, trigger.dataset.bookingType));
});

closeBooking?.addEventListener("click", closeBookingDialog);

bookingDialog?.addEventListener("click", (event) => {
  if (event.target === bookingDialog) {
    closeBookingDialog();
  }
});

bookingForm?.addEventListener("change", (event) => {
  if (event.target.name === "bookingType") {
    setBookingType(event.target.value);
  }
});

bookingForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!bookingForm.checkValidity()) {
    bookingForm.reportValidity();
    return;
  }

  const data = new FormData(bookingForm);
  const message = formatBookingMessage(data);
  const subject = `Заявка VR Club Bot: ${data.get("bookingType")} на ${data.get("date")}`;

  try {
    await navigator.clipboard?.writeText(message);
  } catch {
    // Clipboard access is optional and can be blocked by the browser.
  }

  const targetEmail = bookingEmail.trim();
  const mailto = `mailto:${targetEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  window.location.href = mailto;

  if (!targetEmail) {
    alert("Заявка собрана и скопирована. Пришлите email, и я подключу отправку именно на вашу почту.");
  }

  closeBookingDialog();
  bookingForm.reset();
  setBookingType("Игра на консоли");
});

const today = new Date().toISOString().split("T")[0];
const dateInput = bookingForm?.elements.date;
if (dateInput) {
  dateInput.min = today;
}
