
const STORAGE_KEY = "subtrack_subscriptions";
const HISTORY_KEY = "subtrack_payment_history";

let subscriptions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let paymentHistory = JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];

const $ = (id) => document.getElementById(id);

const modal = $("subscriptionModal");
const form = $("subscriptionForm");

const today = new Date();
today.setHours(0, 0, 0, 0);

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(subscriptions));
    localStorage.setItem(HISTORY_KEY, JSON.stringify(paymentHistory));
}

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(amount);
}

function parseDate(dateString) {
    if (!dateString) return null;

    const [year, month, day] = dateString.split("-").map(Number);
    return new Date(year, month - 1, day);
}

function formatDate(dateString) {
    const date = parseDate(dateString);

    if (!date || Number.isNaN(date.getTime())) return "Not set";

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function daysBetween(dateString) {
    const date = parseDate(dateString);

    if (!date) return Infinity;

    return Math.ceil((date - today) / (1000 * 60 * 60 * 24));
}

function getMonthlyCost(subscription) {
    const price = Number(subscription.price);

    switch (subscription.billingCycle) {
        case "Weekly":
            return price * 52 / 12;

        case "Yearly":
            return price / 12;

        default:
            return price;
    }
}

function getYearlyCost(subscription) {
    return getMonthlyCost(subscription) * 12;
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function showToast(message) {
    const toast = $("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

function getServiceInitial(name) {
    return escapeHTML(name.trim().charAt(0).toUpperCase());
}

function getMonthlyAndYearlyTotals() {
    return subscriptions
        .filter(item => item.status === "Active")
        .reduce((totals, item) => {
            totals.monthly += getMonthlyCost(item);
            totals.yearly += getYearlyCost(item);
            return totals;
        }, { monthly: 0, yearly: 0 });
}

// Dashboard

function renderDashboard() {
    const activeSubscriptions = subscriptions.filter(
        item => item.status === "Active"
    );

    const totals = getMonthlyAndYearlyTotals();

    const upcomingCount = activeSubscriptions.filter(item => {
        const days = daysBetween(item.renewalDate);
        return days >= 0 && days <= 7;
    }).length;

    $("totalSubscriptions").textContent = subscriptions.length;
    $("monthlySpending").textContent = formatCurrency(totals.monthly);
    $("yearlySpending").textContent = formatCurrency(totals.yearly);
    $("upcomingPayments").textContent = upcomingCount;

    $("subscriptionCount").textContent =
        `${subscriptions.length} ${subscriptions.length === 1 ? "plan" : "plans"}`;
}

// Subscription list

function renderSubscriptions() {
    const search = $("searchInput").value.toLowerCase().trim();
    const category = $("categoryFilter").value;
    const status = $("statusFilter").value;
    const sort = $("sortFilter").value;

    let filtered = subscriptions.filter(item => {
        const matchesSearch = [
            item.name,
            item.provider,
            item.category,
            item.paymentMethod
        ].some(value => String(value || "").toLowerCase().includes(search));

        const matchesCategory =
            category === "all" || item.category === category;

        const matchesStatus =
            status === "all" || item.status === status;

        return matchesSearch && matchesCategory && matchesStatus;
    });

    if (sort === "price-high") {
        filtered.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sort === "price-low") {
        filtered.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === "name") {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else {
        filtered.sort((a, b) =>
            (parseDate(a.renewalDate)?.getTime() || 0) -
            (parseDate(b.renewalDate)?.getTime() || 0)
        );
    }

    const container = $("subscriptionList");

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>No subscriptions found</h3>
                <p>Try changing your search or filters.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = filtered.map(item => `
        <article class="subscription-card">
            <div class="subscription-info">
                <div class="service-icon">
                    ${getServiceInitial(item.name)}
                </div>

                <div class="service-details">
                    <h3>${escapeHTML(item.name)}</h3>
                    <p>
                        ${escapeHTML(item.category)}
                        ${item.provider ? " · " + escapeHTML(item.provider) : ""}
                    </p>
                    <p>Next payment: ${formatDate(item.renewalDate)}</p>
                </div>
            </div>

            <div class="subscription-right">
                <div class="price-info">
                    <strong>${formatCurrency(Number(item.price))}</strong>
                    <span>${escapeHTML(item.billingCycle)}</span>
                </div>

                <span class="status ${escapeHTML(item.status)}">
                    ${escapeHTML(item.status)}
                </span>

                <div class="card-actions">
                    <button class="action-btn" data-action="edit"
                        data-id="${escapeHTML(item.id)}" title="Edit">E</button>

                    ${item.status === "Active" ? `
                        <button class="action-btn" data-action="pause"
                            data-id="${escapeHTML(item.id)}" title="Pause">P</button>
                    ` : item.status === "Paused" ? `
                        <button class="action-btn" data-action="resume"
                            data-id="${escapeHTML(item.id)}" title="Resume">R</button>
                    ` : ""}

                    ${item.status !== "Cancelled" ? `
                        <button class="action-btn" data-action="cancel"
                            data-id="${escapeHTML(item.id)}" title="Cancel">C</button>
                    ` : ""}

                    <button class="action-btn delete" data-action="delete"
                        data-id="${escapeHTML(item.id)}" title="Delete">D</button>
                </div>
            </div>
        </article>
    `).join("");
}

// Upcoming payments

function renderUpcoming() {
    const container = $("upcomingList");

    const upcoming = subscriptions
        .filter(item => item.status === "Active")
        .filter(item => {
            const days = daysBetween(item.renewalDate);
            return days >= 0 && days <= 30;
        })
        .sort((a, b) => daysBetween(a.renewalDate) - daysBetween(b.renewalDate))
        .slice(0, 8);

    if (upcoming.length === 0) {
        container.innerHTML = `
            <p class="muted-text">No upcoming payments in the next 30 days.</p>
        `;
        return;
    }

    container.innerHTML = upcoming.map(item => {
        const days = daysBetween(item.renewalDate);

        let label;

        if (days === 0) {
            label = "Today";
        } else if (days === 1) {
            label = "Tomorrow";
        } else {
            label = `${days} days`;
        }

        return `
            <div class="upcoming-item">
                <div>
                    <h3>${escapeHTML(item.name)}</h3>
                    <p>${formatDate(item.renewalDate)}</p>
                </div>
                <div class="upcoming-date">
                    <div>${label}</div>
                    <div>${formatCurrency(Number(item.price))}</div>
                </div>
            </div>
        `;
    }).join("");
}

// Category breakdown

function renderCategoryBreakdown() {
    const container = $("categoryBreakdown");

    const categoryTotals = {};

    subscriptions
        .filter(item => item.status === "Active")
        .forEach(item => {
            categoryTotals[item.category] =
                (categoryTotals[item.category] || 0) +
                getMonthlyCost(item);
        });

    const entries = Object.entries(categoryTotals)
        .sort((a, b) => b[1] - a[1]);

    if (entries.length === 0) {
        container.innerHTML = `
            <p class="muted-text">Add active subscriptions to see your spending.</p>
        `;
        return;
    }

    const maximum = Math.max(...entries.map(entry => entry[1]));

    container.innerHTML = entries.map(([category, amount]) => {
        const percentage = (amount / maximum) * 100;

        return `
            <div class="category-row">
                <div class="category-meta">
                    <span>${escapeHTML(category)}</span>
                    <span>${formatCurrency(amount)}</span>
                </div>

                <div class="progress-track">
                    <div class="progress-fill"
                        style="width: ${percentage}%"></div>
                </div>
            </div>
        `;
    }).join("");
}

// Payment history

function renderPaymentHistory() {
    const container = $("paymentHistory");

    const history = [...paymentHistory]
        .sort((a, b) =>
            (parseDate(b.date)?.getTime() || 0) -
            (parseDate(a.date)?.getTime() || 0)
        )
        .slice(0, 20);

    if (history.length === 0) {
        container.innerHTML = `
            <p class="muted-text">
                No payment history yet. Record payments when they are completed.
            </p>
        `;
        return;
    }

    container.innerHTML = history.map(item => `
        <div class="history-item">
            <div>
                <h3>${escapeHTML(item.name)}</h3>
                <p>${formatDate(item.date)} · ${escapeHTML(item.billingCycle)}</p>
            </div>

            <div class="history-amount">
                ${formatCurrency(Number(item.amount))}
            </div>
        </div>
    `).join("");
}

// Main render

function renderAll() {
    renderDashboard();
    renderSubscriptions();
    renderUpcoming();
    renderCategoryBreakdown();
    renderPaymentHistory();
}

// Modal

function openModal(subscription = null) {
    form.reset();

    $("subscriptionId").value = "";
    $("modalTitle").textContent = "Add Subscription";
    $("saveSubscriptionBtn").textContent = "Save Subscription";

    $("startDate").value = today.toLocaleDateString("en-CA");
    $("renewalDate").value = today.toLocaleDateString("en-CA");

    if (subscription) {
        $("modalTitle").textContent = "Edit Subscription";
        $("saveSubscriptionBtn").textContent = "Update Subscription";

        $("subscriptionId").value = subscription.id;
        $("serviceName").value = subscription.name;
        $("category").value = subscription.category;
        $("provider").value = subscription.provider || "";
        $("price").value = subscription.price;
        $("billingCycle").value = subscription.billingCycle;
        $("startDate").value = subscription.startDate;
        $("renewalDate").value = subscription.renewalDate;
        $("status").value = subscription.status;
        $("paymentMethod").value = subscription.paymentMethod || "";
        $("notes").value = subscription.notes || "";
    }

    modal.classList.add("show");
}

function closeModal() {
    modal.classList.remove("show");
}

$("addSubscriptionBtn").addEventListener("click", () => openModal());

$("closeModalBtn").addEventListener("click", closeModal);
$("cancelModalBtn").addEventListener("click", closeModal);

modal.addEventListener("click", event => {
    if (event.target === modal) {
        closeModal();
    }
});

// Add / Edit subscription

form.addEventListener("submit", event => {
    event.preventDefault();

    const id = $("subscriptionId").value;

    const startDate = $("startDate").value;
    const renewalDate = $("renewalDate").value;
    const price = Number($("price").value);

    if (!Number.isFinite(price) || price <= 0) {
        showToast("Enter a valid subscription price.");
        return;
    }

    if (parseDate(renewalDate) < parseDate(startDate)) {
        showToast("Payment date cannot be before start date.");
        return;
    }

    const subscriptionData = {
        id: id || crypto.randomUUID(),
        name: $("serviceName").value.trim(),
        category: $("category").value,
        provider: $("provider").value.trim(),
        price,
        billingCycle: $("billingCycle").value,
        startDate,
        renewalDate,
        status: $("status").value,
        paymentMethod: $("paymentMethod").value.trim(),
        notes: $("notes").value.trim()
    };

    if (id) {
        subscriptions = subscriptions.map(item =>
            item.id === id ? subscriptionData : item
        );

        showToast("Subscription updated successfully.");
    } else {
        subscriptions.push(subscriptionData);
        showToast("Subscription added successfully.");
    }

    saveData();
    renderAll();
    closeModal();
});

// Subscription actions

$("subscriptionList").addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    const subscription = subscriptions.find(item => item.id === id);

    if (!subscription) return;

    if (action === "edit") {
        openModal(subscription);
        return;
    }

    if (action === "delete") {
        if (!confirm(`Delete ${subscription.name} permanently?`)) return;

        subscriptions = subscriptions.filter(item => item.id !== id);

        saveData();
        renderAll();
        showToast("Subscription deleted.");
        return;
    }

    if (action === "pause") {
        subscription.status = "Paused";
        showToast("Subscription paused.");
    }

    if (action === "resume") {
        subscription.status = "Active";
        showToast("Subscription resumed.");
    }

    if (action === "cancel") {
        if (!confirm(`Cancel ${subscription.name}?`)) return;

        subscription.status = "Cancelled";
        showToast("Subscription cancelled.");
    }

    saveData();
    renderAll();
});

// Search, filters and sorting

$("searchInput").addEventListener("input", renderSubscriptions);
$("categoryFilter").addEventListener("change", renderSubscriptions);
$("statusFilter").addEventListener("change", renderSubscriptions);
$("sortFilter").addEventListener("change", renderSubscriptions);

// Record a payment manually

function recordPayment(subscriptionId, paymentDate = new Date()) {
    const subscription = subscriptions.find(
        item => item.id === subscriptionId
    );

    if (!subscription) {
        showToast("Subscription not found.");
        return;
    }

    if (subscription.status !== "Active") {
        showToast("Only active subscriptions can be paid.");
        return;
    }

    const date = new Date(paymentDate);
    const dateString = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
    ].join("-");

    paymentHistory.push({
        id: crypto.randomUUID(),
        subscriptionId: subscription.id,
        name: subscription.name,
        amount: Number(subscription.price),
        billingCycle: subscription.billingCycle,
        date: dateString
    });

    saveData();
    renderAll();
    showToast("Payment recorded successfully.");
}

// Global keyboard shortcut

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeModal();
    }
});

// Initial load

renderAll();
