
document.addEventListener("DOMContentLoaded", () => {
    const list = document.getElementById("hostessList");
    const searchInput = document.getElementById("hostessSearch");
    const statusFilter = document.getElementById("hostessStatusFilter");

    if (!list) return;

    const getData = (key) => {
        try {
            return JSON.parse(localStorage.getItem(key)) || [];
        } catch {
            return [];
        }
    };

    const saveData = (key, data) => {
        localStorage.setItem(key, JSON.stringify(data));
    };

    const escapeHTML = (value) =>
        String(value ?? "").replace(/[&<>"']/g, (char) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);

    const formatDate = (date) => {
        if (!date) return "Not specified";

        const parsed = new Date(date + "T00:00:00");

        return Number.isNaN(parsed.getTime())
            ? escapeHTML(date)
            : parsed.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
            });
    };

    const updateStats = (reservations) => {
        const today = new Date().toISOString().split("T")[0];

        const todayCount = reservations.filter(
            (r) => r.date === today && r.status !== "cancelled"
        ).length;

        const pendingCount = reservations.filter(
            (r) => r.status === "pending"
        ).length;

        const confirmedCount = reservations.filter(
            (r) => r.status === "confirmed"
        ).length;

        const checkedInCount = getData("kitchenTickets").filter(
            (t) => t.arrived === true
        ).length;

        const setText = (id, value) => {
            const element = document.getElementById(id);
            if (element) element.textContent = value;
        };

        setText("todayReservations", todayCount);
        setText("pendingReservations", pendingCount);
        setText("confirmedReservations", confirmedCount);
        setText("checkedInGuests", checkedInCount);
    };

    const renderReservations = () => {
        const reservations = getData("reservations");

        updateStats(reservations);

        const search = (searchInput?.value || "").toLowerCase().trim();
        const selectedStatus = statusFilter?.value || "all";

        const filtered = reservations.filter((reservation) => {
            const searchableText = [
                reservation.name,
                reservation.phone,
                reservation.id,
                reservation.table
            ].join(" ").toLowerCase();

            const matchesSearch = searchableText.includes(search);

            const matchesStatus =
                selectedStatus === "all" ||
                reservation.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        if (filtered.length === 0) {
            list.innerHTML = `
                <div class="hostess-empty">
                    <h3>No reservations found</h3>
                    <p>New reservations will appear here.</p>
                </div>
            `;
            return;
        }

        list.innerHTML = filtered.map((reservation) => {
            const status = String(reservation.status || "pending").toLowerCase();
            const isActive = status === "pending" || status === "confirmed";

            return `
                <article class="hostess-card">
                    <div class="hostess-card-top">
                        <div>
                            <h3>${escapeHTML(reservation.name)}</h3>
                            <p>Booking ID: ${escapeHTML(reservation.id)}</p>
                        </div>
                        <span class="hostess-status ${escapeHTML(status)}">
                            ${escapeHTML(status)}
                        </span>
                    </div>

                    <div class="hostess-details">
                        <div>
                            <small>Date</small>
                            <strong>${formatDate(reservation.date)}</strong>
                        </div>
                        <div>
                            <small>Time</small>
                            <strong>${escapeHTML(reservation.start || "—")}</strong>
                        </div>
                        <div>
                            <small>Table</small>
                            <strong>${escapeHTML(reservation.table || "—")}</strong>
                        </div>
                        <div>
                            <small>Guests</small>
                            <strong>${escapeHTML(reservation.party || "—")}</strong>
                        </div>
                        <div>
                            <small>Contact</small>
                            <strong>${escapeHTML(reservation.phone || "—")}</strong>
                        </div>
                    </div>

                    <div class="hostess-actions">
                        <button
                            class="checkin-btn"
                            data-action="checkin"
                            data-id="${escapeHTML(reservation.id)}"
                            ${!isActive ? "disabled" : ""}
                        >
                            Mark Guest Arrived
                        </button>
                    </div>
                </article>
            `;
        }).join("");
    };

    list.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-action='checkin']");
        if (!button || button.disabled) return;

        const bookingId = button.dataset.id;
        const reservations = getData("reservations");

        const reservation = reservations.find(
            (r) => String(r.id) === String(bookingId)
        );

        if (!reservation || !["pending", "confirmed"].includes(reservation.status)) {
            return;
        }

        const tickets = getData("kitchenTickets");
        const ticket = tickets.find(
            (t) => String(t.bookingId || t.id) === String(bookingId)
        );

        // Record actual arrival without changing the scheduled arrival time.
        if (ticket) {
            ticket.arrived = true;
            ticket.arrivedAt = Date.now();
            saveData("kitchenTickets", tickets);
        }

        reservation.status = "confirmed";
        saveData("reservations", reservations);

        renderReservations();
    });

    searchInput?.addEventListener("input", renderReservations);
    statusFilter?.addEventListener("change", renderReservations);

    window.addEventListener("storage", (event) => {
        if (!event.key || ["reservations", "kitchenTickets"].includes(event.key)) {
            renderReservations();
        }
    });

    renderReservations();
});
 