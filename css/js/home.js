
/* =====================================
   SPICESTACK - HOMEPAGE JAVASCRIPT
   ===================================== */

function getReservations() {
    try {
        const data = JSON.parse(
            localStorage.getItem("reservations") || "[]"
        );

        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Unable to load reservations:", error);
        return [];
    }
}

function updateHomeStatistics() {
    const reservations = getReservations();

    const activeReservations = reservations.filter(reservation => {
        return String(reservation.status || "").toLowerCase()
            !== "cancelled";
    });

    const totalGuests = activeReservations.reduce((total, reservation) => {
        return total + Math.max(0, Number(reservation.party) || 0);
    }, 0);

    const reservationElement =
        document.getElementById("reservationCount");

    const guestElement =
        document.getElementById("guestCount");

    if (reservationElement) {
        reservationElement.textContent = activeReservations.length;
    }

    if (guestElement) {
        guestElement.textContent = totalGuests;
    }
}

// Initial statistics
document.addEventListener("DOMContentLoaded", () => {
    updateHomeStatistics();
});

// Update when another tab changes localStorage
window.addEventListener("storage", event => {
    if (event.key === "reservations") {
        updateHomeStatistics();
    }
});

// Refresh statistics periodically
setInterval(updateHomeStatistics, 5000);
