
document.addEventListener("DOMContentLoaded", () => {
    const getData = (key) => {
        try {
            return JSON.parse(localStorage.getItem(key)) || [];
        } catch {
            return [];
        }
    };

    const escapeHTML = (value) =>
        String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);

    const setText = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    };

    const renderAnalytics = () => {
        const reservations = getData("reservations");
        const tickets = getData("kitchenTickets");

        const total = reservations.length;
        const pending = reservations.filter(r => r.status === "pending").length;
        const confirmed = reservations.filter(r => r.status === "confirmed").length;
        const cancelled = reservations.filter(r => r.status === "cancelled").length;

        const activeTickets = tickets.filter(t => t.status !== "cancelled");
        const readyOrders = activeTickets.filter(t => t.status === "ready").length;

        const estimatedValue = reservations
            .filter(r => r.status !== "cancelled")
            .reduce((sum, r) => sum + Number(r.total || 0), 0);

        setText("analyticsTotal", total);
        setText("analyticsPending", pending);
        setText("analyticsConfirmed", confirmed);
        setText("analyticsCancelled", cancelled);
        setText("analyticsReady", readyOrders);

        setText(
            "analyticsRevenue",
            "₹" + estimatedValue.toLocaleString("en-IN", {
                maximumFractionDigits: 2
            })
        );

        renderStatusBars(reservations);
        renderPopularDishes(tickets);
        renderRecentReservations(reservations);
    };

    const renderStatusBars = (reservations) => {
        const container = document.getElementById("analyticsStatusBars");
        if (!container) return;

        const statuses = [
            { name: "Pending", value: reservations.filter(r => r.status === "pending").length },
            { name: "Confirmed", value: reservations.filter(r => r.status === "confirmed").length },
            { name: "Cancelled", value: reservations.filter(r => r.status === "cancelled").length }
        ];

        const max = Math.max(1, ...statuses.map(s => s.value));

        container.innerHTML = statuses.map(status => `
            <div class="analytics-bar-item">
                <span>${status.name}</span>
                <div class="analytics-bar-track">
                    <div class="analytics-bar-fill"
                         style="width:${(status.value / max) * 100}%">
                    </div>
                </div>
                <strong>${status.value}</strong>
            </div>
        `).join("");
    };

    const renderPopularDishes = (tickets) => {
        const container = document.getElementById("popularDishes");
        if (!container) return;

        const dishCounts = {};

        tickets
            .filter(ticket => ticket.status !== "cancelled")
            .forEach(ticket => {
                (ticket.items || []).forEach(item => {
                    const name = item.name || "Unknown dish";
                    const quantity = Number(item.qty ?? item.quantity ?? 1);
                    dishCounts[name] = (dishCounts[name] || 0) + quantity;
                });
            });

        const dishes = Object.entries(dishCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);

        if (!dishes.length) {
            container.innerHTML = `
                <div class="analytics-empty">No dish orders available yet.</div>
            `;
            return;
        }

        container.innerHTML = dishes.map(([name, quantity]) => `
            <div class="analytics-bar-item">
                <span>${escapeHTML(name)}</span>
                <div class="analytics-bar-track">
                    <div class="analytics-bar-fill"
                         style="width:${(quantity / dishes[0][1]) * 100}%">
                    </div>
                </div>
                <strong>${quantity}</strong>
            </div>
        `).join("");
    };

    const renderRecentReservations = (reservations) => {
        const container = document.getElementById("recentReservations");
        if (!container) return;

        const recent = [...reservations]
            .sort((a, b) => {
                const dateA = new Date(a.createdAt || 0).getTime();
                const dateB = new Date(b.createdAt || 0).getTime();
                return dateB - dateA;
            })
            .slice(0, 8);

        if (!recent.length) {
            container.innerHTML = `
                <div class="analytics-empty">No reservations recorded yet.</div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="analytics-table-wrap">
                <table class="analytics-table">
                    <thead>
                        <tr>
                            <th>Guest</th>
                            <th>Booking ID</th>
                            <th>Date</th>
                            <th>Guests</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${recent.map(r => {
                            const status = String(r.status || "pending").toLowerCase();

                            return `
                                <tr>
                                    <td>${escapeHTML(r.name)}</td>
                                    <td>${escapeHTML(r.id)}</td>
                                    <td>${escapeHTML(r.date)}</td>
                                    <td>${escapeHTML(r.party)}</td>
                                    <td>
                                        <span class="analytics-status ${escapeHTML(status)}">
                                            ${escapeHTML(status)}
                                        </span>
                                    </td>
                                </tr>
                            `;
                        }).join("")}
                    </tbody>
                </table>
            </div>
        `;
    };

    window.addEventListener("storage", event => {
        if (!event.key || ["reservations", "kitchenTickets"].includes(event.key)) {
            renderAnalytics();
        }
    });

    renderAnalytics();
});
