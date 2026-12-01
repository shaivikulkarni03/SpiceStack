
document.addEventListener("DOMContentLoaded", () => {
    const orderList = document.getElementById("kitchenOrders");
    const searchInput = document.getElementById("kitchenSearch");
    const statusFilter = document.getElementById("kitchenStatusFilter");

    if (!orderList) return;

    const getData = (key) => {
        try {
            return JSON.parse(localStorage.getItem(key)) || [];
        } catch {
            return [];
        }
    };

    const saveTickets = (tickets) => {
        localStorage.setItem("kitchenTickets", JSON.stringify(tickets));
    };

    const escapeHTML = (value) =>
        String(value ?? "").replace(/[&<>"']/g, (char) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);

    const updateStats = (tickets) => {
        const active = tickets.filter(t => t.status !== "cancelled");
        const pending = active.filter(t => t.status === "pending").length;
        const preparing = active.filter(t => t.status === "preparing").length;
        const ready = active.filter(t => t.status === "ready").length;
        const arrived = active.filter(t => t.arrived === true).length;

        const setText = (id, value) => {
            const element = document.getElementById(id);
            if (element) element.textContent = value;
        };

        setText("kitchenTotal", active.length);
        setText("kitchenPending", pending);
        setText("kitchenPreparing", preparing);
        setText("kitchenReady", ready);
        setText("kitchenArrived", arrived);
    };

    const renderOrders = () => {
        const tickets = getData("kitchenTickets");
        updateStats(tickets);

        const search = (searchInput?.value || "").toLowerCase().trim();
        const selectedStatus = statusFilter?.value || "all";

        const filtered = tickets.filter(ticket => {
            const text = [
                ticket.id,
                ticket.bookingId,
                ticket.guest,
                ticket.table
            ].join(" ").toLowerCase();

            const matchesSearch = text.includes(search);
            const matchesStatus =
                selectedStatus === "all" || ticket.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        if (!filtered.length) {
            orderList.innerHTML = `
                <div class="kitchen-empty">
                    <h3>No kitchen orders found</h3>
                    <p>New preorder tickets will appear here.</p>
                </div>
            `;
            return;
        }

        orderList.innerHTML = filtered.map(ticket => {
            const status = String(ticket.status || "pending").toLowerCase();
            const items = Array.isArray(ticket.items) ? ticket.items : [];
            const scheduledTime = ticket.arrival
                ? new Date(ticket.arrival).toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short"
                })
                : "Not specified";

            return `
                <article class="kitchen-order">
                    <div class="kitchen-order-top">
                        <div>
                            <h3>Table ${escapeHTML(ticket.table || "—")}</h3>
                            <p>Order: ${escapeHTML(ticket.bookingId || ticket.id)}</p>
                            <p>Guest: ${escapeHTML(ticket.guest || "Guest")}</p>
                        </div>
                        <span class="kitchen-status ${escapeHTML(status)}">
                            ${escapeHTML(status)}
                        </span>
                    </div>

                    <div class="kitchen-order-meta">
                        <div>
                            <small>Scheduled arrival</small>
                            <strong>${escapeHTML(scheduledTime)}</strong>
                        </div>
                        <div>
                            <small>Guest arrived</small>
                            <strong>${ticket.arrived ? "Yes" : "No"}</strong>
                        </div>
                    </div>

                    <div class="kitchen-items">
                        <h4>Order Items</h4>
                        ${items.length ? `
                            <ul>
                                ${items.map(item => `
                                    <li>
                                        ${escapeHTML(item.name)}
                                        × ${escapeHTML(item.qty ?? item.quantity ?? 1)}
                                        ${item.prep ? ` — ${escapeHTML(item.prep)}` : ""}
                                    </li>
                                `).join("")}
                            </ul>
                        ` : "<p>No preorder items.</p>"}
                    </div>

                    <div class="kitchen-actions">
                        <button
                            class="start-btn"
                            data-action="preparing"
                            data-id="${escapeHTML(ticket.bookingId || ticket.id)}"
                            ${status !== "pending" || ticket.arrived !== true ? "disabled" : ""}
                        >
                            Start Preparing
                        </button>

                        <button
                            class="ready-btn"
                            data-action="ready"
                            data-id="${escapeHTML(ticket.bookingId || ticket.id)}"
                            ${status !== "preparing" ? "disabled" : ""}
                        >
                            Mark Ready
                        </button>
                    </div>
                </article>
            `;
        }).join("");
    };

    orderList.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");
        if (!button || button.disabled) return;

        const id = button.dataset.id;
        const newStatus = button.dataset.action;

        const tickets = getData("kitchenTickets");
        const ticket = tickets.find(
            t => String(t.bookingId || t.id) === String(id)
        );

        if (!ticket || ticket.status === "cancelled") return;

        if (newStatus === "preparing") {
            if (ticket.status !== "pending" || ticket.arrived !== true) return;
            ticket.status = "preparing";
        } else if (newStatus === "ready") {
            if (ticket.status !== "preparing") return;
            ticket.status = "ready";
            ticket.readyAt = Date.now();
        } else {
            return;
        }

        saveTickets(tickets);
        renderOrders();
    });

    searchInput?.addEventListener("input", renderOrders);
    statusFilter?.addEventListener("change", renderOrders);

    window.addEventListener("storage", event => {
        if (!event.key || event.key === "kitchenTickets") {
            renderOrders();
        }
    });

    renderOrders();
});
