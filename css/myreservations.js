
/* =====================================
   SPICESTACK - MY RESERVATIONS
   Reservation Management
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const list = document.getElementById("reservationsList");
    const searchInput = document.getElementById("searchInput");
    const statusFilter = document.getElementById("statusFilter");
    const sortFilter = document.getElementById("sortFilter");

    let reservations = [];
    let storageKey = null;


    // FIND EXISTING RESERVATION DATA
    function loadReservations() {

        const preferredKeys = [
            "reservations",
            "spiceStackReservations",
            "spicestackReservations",
            "myReservations",
            "myreservations",
            "bookings",
            "restaurantReservations"
        ];

        const keysToCheck = [
            ...preferredKeys,
            ...Object.keys(localStorage).filter(
                key => !preferredKeys.includes(key)
            )
        ];

        for (const key of keysToCheck) {

            try {

                const data = JSON.parse(localStorage.getItem(key));

                if (
                    Array.isArray(data) &&
                    data.length > 0 &&
                    data.every(item =>
                        item && typeof item === "object" &&
                        !Array.isArray(item)
                    )
                ) {

                    const looksLikeReservations = data.some(item =>
                        item.name ||
                        item.customerName ||
                        item.customer ||
                        item.reservationDate ||
                        item.date ||
                        item.bookingDate ||
                        item.bookingId
                    );

                    if (looksLikeReservations) {
                        storageKey = key;
                        reservations = data;
                        return;
                    }

                }

            } catch (error) {
                // Ignore unrelated localStorage entries.
            }

        }

        storageKey = "reservations";
        reservations = [];
    }


    // GET CUSTOMER NAME
    function getName(item) {

        return item.customerName ||
               item.name ||
               item.customer ||
               item.fullName ||
               item.guestName ||
               "Guest";
    }


    // GET BOOKING ID
    function getBookingId(item, index) {

        return item.bookingId ||
               item.reservationId ||
               item.id ||
               `SS-${String(index + 1).padStart(4, "0")}`;
    }


    // GET DATE
    function getDate(item) {

        return item.reservationDate ||
               item.date ||
               item.bookingDate ||
               item.selectedDate ||
               "";
    }


    // GET TIME
    function getTime(item) {

        return item.reservationTime ||
               item.time ||
               item.bookingTime ||
               item.selectedTime ||
               "Not specified";
    }


    // GET GUEST COUNT
    function getGuests(item) {

        return item.guests ||
               item.numberOfGuests ||
               item.people ||
               item.persons ||
               item.guestCount ||
               1;
    }


    // GET TABLE NUMBER
    function getTable(item) {

        return item.tableNumber ||
               item.table ||
               item.tableNo ||
               "Not assigned";
    }


    // GET STATUS
    function getStatus(item) {

        return String(
            item.status ||
            item.reservationStatus ||
            "pending"
        ).toLowerCase();
    }


    // DATE FORMATTING
    function formatDate(dateValue) {

        if (!dateValue) return "Not specified";

        const date = new Date(dateValue);

        if (isNaN(date.getTime())) {
            return String(dateValue);
        }

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }


    // ESCAPE HTML
    function escapeHTML(value) {

        return String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);

    }


    // SAVE UPDATED DATA
    function saveReservations() {

        if (!storageKey) return;

        localStorage.setItem(
            storageKey,
            JSON.stringify(reservations)
        );

    }


    // UPDATE SUMMARY
    function updateSummary() {

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const upcoming = reservations.filter(item => {

            const date = new Date(getDate(item));
            date.setHours(0, 0, 0, 0);

            return !isNaN(date.getTime()) &&
                   date >= today &&
                   getStatus(item) !== "cancelled";

        });

        document.getElementById("totalCount").textContent =
            reservations.length;

        document.getElementById("upcomingCount").textContent =
            upcoming.length;

        document.getElementById("confirmedCount").textContent =
            reservations.filter(item =>
                getStatus(item) === "confirmed"
            ).length;

        document.getElementById("pendingCount").textContent =
            reservations.filter(item =>
                getStatus(item) === "pending"
            ).length;

    }


    // DISPLAY RESERVATIONS
    function displayReservations() {

        const search = searchInput.value.toLowerCase().trim();
        const filter = statusFilter.value;
        const sort = sortFilter.value;

        let filtered = reservations
            .map((item, index) => ({ item, index }));


        // SEARCH
        filtered = filtered.filter(({ item, index }) => {

            const name = getName(item).toLowerCase();
            const id = String(getBookingId(item, index)).toLowerCase();

            return name.includes(search) || id.includes(search);

        });


        // STATUS FILTER
        if (filter !== "all") {

            filtered = filtered.filter(({ item }) =>
                getStatus(item) === filter
            );

        }


        // SORT
        filtered.sort((a, b) => {

            const dateA = new Date(getDate(a.item)).getTime() || 0;
            const dateB = new Date(getDate(b.item)).getTime() || 0;

            return sort === "newest"
                ? dateB - dateA
                : dateA - dateB;

        });


        // EMPTY STATE
        if (filtered.length === 0) {

            list.innerHTML = `
                <div class="empty-state">

                    <div class="empty-icon">▤</div>

                    <h3>No reservations found</h3>

                    <p>
                        ${
                            reservations.length === 0
                            ? "You haven't made any reservations yet."
                            : "Try changing your search or filter."
                        }
                    </p>

                    ${
                        reservations.length === 0
                        ? `<a href="../reserve.html" class="new-booking-btn">
                            Make a Reservation
                           </a>`
                        : ""
                    }

                </div>
            `;

            return;
        }


        // RESERVATION CARDS
        list.innerHTML = filtered.map(({ item, index }) => {

            const name = getName(item);
            const id = getBookingId(item, index);
            const date = getDate(item);
            const time = getTime(item);
            const guests = getGuests(item);
            const table = getTable(item);
            const status = getStatus(item);

            const validStatus = [
                "pending",
                "confirmed",
                "cancelled"
            ].includes(status) ? status : "pending";

            const canCancel = validStatus !== "cancelled";

            return `

                <article class="reservation-card">

                    <div class="reservation-main">

                        <div class="reservation-top">

                            <h3>${escapeHTML(name)}</h3>

                            <span class="status ${validStatus}">
                                ${escapeHTML(validStatus)}
                            </span>

                            <span class="booking-id">
                                ${escapeHTML(id)}
                            </span>

                        </div>


                        <div class="reservation-details">

                            <div class="detail-item">
                                Date:
                                <strong>
                                    ${escapeHTML(formatDate(date))}
                                </strong>
                            </div>

                            <div class="detail-item">
                                Time:
                                <strong>
                                    ${escapeHTML(time)}
                                </strong>
                            </div>

                            <div class="detail-item">
                                Guests:
                                <strong>
                                    ${escapeHTML(guests)}
                                </strong>
                            </div>

                            <div class="detail-item">
                                Table:
                                <strong>
                                    ${escapeHTML(table)}
                                </strong>
                            </div>

                        </div>

                    </div>


                    <div class="reservation-actions">

                        <button
                            class="cancel-btn"
                            data-index="${index}"
                            ${canCancel ? "" : "disabled"}
                        >
                            ${canCancel ? "Cancel Reservation" : "Cancelled"}
                        </button>

                    </div>

                </article>

            `;

        }).join("");


        // CANCEL BUTTON EVENTS
        list.querySelectorAll(".cancel-btn").forEach(button => {

            button.addEventListener("click", function () {

                const index = Number(this.dataset.index);
                const item = reservations[index];

                if (!item || getStatus(item) === "cancelled") {
                    return;
                }

                const confirmed = window.confirm(
                    "Are you sure you want to cancel this reservation?"
                );

                if (!confirmed) return;

                if (
                    Object.prototype.hasOwnProperty.call(item, "status")
                ) {
                    item.status = "cancelled";
                } else if (
                    Object.prototype.hasOwnProperty.call(item, "reservationStatus")
                ) {
                    item.reservationStatus = "cancelled";
                } else {
                    item.status = "cancelled";
                }

                saveReservations();
                updateSummary();
                displayReservations();

            });

        });

    }


    // EVENT LISTENERS
    searchInput.addEventListener("input", displayReservations);

    statusFilter.addEventListener("change", displayReservations);

    sortFilter.addEventListener("change", displayReservations);


    // INITIALIZE
    loadReservations();
    updateSummary();
    displayReservations();

});
