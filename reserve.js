
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("reservationForm");
  const dateInput = document.getElementById("reservationDate");
  const timeInput = document.getElementById("reservationTime");
  const guestInput = document.getElementById("guestCount");
  const tableInput = document.getElementById("tableNumber");
  const message = document.getElementById("formMessage");
  const cartSummary = document.getElementById("cartSummary");

  const tableCapacities = {
    "Table 1": 2,
    "Table 2": 4,
    "Table 3": 4,
    "Table 4": 6,
    "Table 5": 6,
    "Table 6": 8,
    "Table 7": 8,
    "Table 8": 10
  };

  function getStorage(key) {
    try {
      return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
      return [];
    }
  }

  function saveStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getLocalDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  // Prevent selecting a past date.
  dateInput.min = getLocalDateString(new Date());

  // Display preorder cart details.
  function displayCart() {
    const cart = getStorage("preOrder");

    if (cart.length === 0) {
      cartSummary.innerHTML = `
        <h3>Your Pre-order</h3>
        <p>No dishes added yet. You can reserve a table without a pre-order.</p>
      `;
      return;
    }

    let subtotal = 0;

    const itemsHTML = cart.map(item => {
      const quantity = Number(item.quantity) || 0;
      const price = Number(item.price) || 0;
      const amount = quantity * price;

      subtotal += amount;

      return `<p>${item.name} × ${quantity} — ₹${amount.toFixed(2)}</p>`;
    }).join("");

    const gst = subtotal * 0.05;
    const serviceCharge = subtotal * 0.10;
    const total = subtotal + gst + serviceCharge;

    cartSummary.innerHTML = `
      <h3>Your Pre-order</h3>
      ${itemsHTML}
      <p>Subtotal: ₹${subtotal.toFixed(2)}</p>
      <p>GST (5%): ₹${gst.toFixed(2)}</p>
      <p>Service charge (10%): ₹${serviceCharge.toFixed(2)}</p>
      <p class="total">Estimated Total: ₹${total.toFixed(2)}</p>
    `;
  }

  displayCart();

  // Check whether the selected table has enough seats.
  function checkCapacity(table, guests) {
    return tableCapacities[table] >= guests;
  }

  // Convert the selected date and time into a local timestamp.
  function getReservationTimestamp(date, time) {
    const [year, month, day] = date.split("-").map(Number);
    const [hours, minutes] = time.split(":").map(Number);

    return new Date(year, month - 1, day, hours, minutes).getTime();
  }

  // Check for overlapping reservations on the same table.
  function isTableAvailable(table, selectedTime) {
    const reservations = getStorage("reservations");

    return !reservations.some(reservation => {
      if (
        reservation.table !== table ||
        reservation.status === "cancelled"
      ) {
        return false;
      }

      let existingTime = reservation.start;

      // Compatibility with older reservation data.
      if (!existingTime && reservation.date && reservation.time) {
        existingTime = getReservationTimestamp(
          reservation.date,
          reservation.time
        );
      }

      if (!existingTime) return false;

      const difference = Math.abs(selectedTime - Number(existingTime));

      // A table is reserved for 90 minutes.
      return difference < 90 * 60 * 1000;
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    message.textContent = "";
    message.className = "";

    const name = document.getElementById("guestName").value.trim();
    const phone = document.getElementById("guestPhone").value.trim();
    const date = dateInput.value;
    const time = timeInput.value;
    const guests = Number(guestInput.value);
    const table = tableInput.value;
    const notes = document.getElementById("specialNotes").value.trim();

    // Basic validation.
    if (!name || !phone || !date || !time || !guests || !table) {
      showMessage("Please complete all required fields.", "error");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      showMessage("Please enter a valid 10-digit Indian mobile number.", "error");
      return;
    }

    if (!checkCapacity(table, guests)) {
      showMessage(
        `This table can accommodate only ${tableCapacities[table]} guests.`,
        "error"
      );
      return;
    }

    const selectedTimestamp = getReservationTimestamp(date, time);

    if (selectedTimestamp <= Date.now()) {
      showMessage("Please choose a future date and time.", "error");
      return;
    }

    if (!isTableAvailable(table, selectedTimestamp)) {
      showMessage(
        "This table is already reserved around that time. Please choose another table or time.",
        "error"
      );
      return;
    }

    // Read preorder items.
    const cart = getStorage("preOrder");

    const items = cart.map(item => {
      const quantity = Number(item.quantity) || 0;
      const price = Number(item.price) || 0;

      return {
        id: item.id,
        name: item.name,
        price,
        quantity,
        amount: price * quantity,
        prep: item.prep || ""
      };
    });

    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const gst = subtotal * 0.05;
    const serviceCharge = subtotal * 0.10;
    const total = subtotal + gst + serviceCharge;

    const bookingId = "SS" + Date.now();

    const reservation = {
      id: bookingId,
      name,
      phone,
      date,
      time,
      start: selectedTimestamp,
      table,
      party: guests,
      status: "pending",
      total,
      items,
      notes,
      createdAt: Date.now()
    };

    // Save reservation.
    const reservations = getStorage("reservations");
    reservations.push(reservation);
    saveStorage("reservations", reservations);

    // Create kitchen ticket for the preorder.
    if (items.length > 0) {
      const kitchenTickets = getStorage("kitchenTickets");

      kitchenTickets.push({
        id: bookingId,
        bookingId,
        table,
        guest: name,
        arrival: selectedTimestamp,
        arrived: false,
        status: "pending",
        notes,
        items: items.map(item => ({
          name: item.name,
          qty: item.quantity,
          prep: item.prep
        }))
      });

      saveStorage("kitchenTickets", kitchenTickets);
    }

    // Clear preorder after successful reservation.
    localStorage.removeItem("preOrder");

    displayCart();

    showMessage(
      `Reservation request saved! Your booking ID is ${bookingId}.`,
      "success"
    );

    form.reset();
    dateInput.min = getLocalDateString(new Date());

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });

  function showMessage(text, type) {
    message.textContent = text;
    message.className = type === "success"
      ? "message-success"
      : "message-error";
  }
});
