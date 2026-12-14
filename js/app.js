import { createExpenseChart } from "./chart.js";

// 1. Dashboard elements
const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("totalIncome");
const expensesElement = document.getElementById("totalExpenses");
const savingsElement = document.getElementById("totalSavings");
const incomeLabel = document.getElementById("incomeLabel");
const expensesLabel = document.getElementById("expensesLabel");
const savingsLabel = document.getElementById("savingsLabel");

const transactionList = document.getElementById("transactionList");
const transactionForm = document.getElementById("transactionForm");
const toggleFormBtn = document.getElementById("toggleFormBtn");

// 2. Filter elements
const periodFilter = document.getElementById("periodFilter");
const customDateRange = document.getElementById("customDateRange");
const startDateInput = document.getElementById("startDate");
const endDateInput = document.getElementById("endDate");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const typeFilter = document.getElementById("typeFilter");
const sortFilter = document.getElementById("sortFilter");

// 3. Form inputs
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

// 4. Load saved transactions
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let editingTransactionId = null;

// Only the most recent transactions are shown until "Show all" is clicked
const RECENT_LIMIT = 5;
let showAllTransactions = false;

// "Show all / Show less" button (created here, so no HTML change needed)
const toggleListBtn = document.createElement("button");
toggleListBtn.type = "button";
toggleListBtn.classList.add("toggle-list-btn");
toggleListBtn.hidden = true;
transactionList.after(toggleListBtn);

toggleListBtn.addEventListener("click", function () {
    showAllTransactions = !showAllTransactions;
    refreshDashboard();
});

// 5. Save transactions
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

function formatMoney(value) {
    return `KSh ${Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}

// 6. Date helpers
function getLocalDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getDateRange(period) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const start = new Date(today);
    const end = new Date(today);

    switch (period) {
        case "today":
            break;

        case "yesterday":
            start.setDate(start.getDate() - 1);
            end.setDate(end.getDate() - 1);
            break;

        case "thisWeek": {
            const day = today.getDay();
            const daysSinceMonday = (day + 6) % 7;

            start.setDate(start.getDate() - daysSinceMonday);
            break;
        }

        case "last7Days":
            start.setDate(start.getDate() - 6);
            break;

        case "thisMonth":
            start.setDate(1);
            break;

        case "lastMonth":
            start.setDate(1);
            start.setMonth(start.getMonth() - 1);
            end.setDate(0);
            break;

        default:
            return null;
    }

    return {
        start: getLocalDateString(start),
        end: getLocalDateString(end)
    };
}

// 7. Filter transactions by selected period (used for the cards and the chart)
function getFilteredTransactions() {
    const period = periodFilter.value;

    if (period === "all") {
        return [...transactions];
    }

    let range;

    if (period === "custom") {
        const start = startDateInput.value;
        const end = endDateInput.value;

        if (!start || !end || start > end) {
            return [];
        }

        range = { start, end };
    } else {
        range = getDateRange(period);
    }

    if (!range) return [];

    return transactions.filter(function (transaction) {
        return transaction.date >= range.start &&
            transaction.date <= range.end;
    });
}

// 8. Extra filters for the list only: search, category, type, sort
function getListTransactions(periodTransactions) {
    const query = searchInput.value.trim().toLowerCase();

    let result = periodTransactions.filter(function (transaction) {
        const matchesSearch =
            transaction.description.toLowerCase().includes(query) ||
            transaction.category.toLowerCase().includes(query);

        const matchesCategory =
            categoryFilter.value === "all" ||
            transaction.category === categoryFilter.value;

        const matchesType =
            typeFilter.value === "all" ||
            transaction.type === typeFilter.value;

        return matchesSearch && matchesCategory && matchesType;
    });

    result.sort(function (a, b) {
        switch (sortFilter.value) {
            case "oldest":
                return a.date.localeCompare(b.date) || a.id - b.id;
            case "highest":
                return b.amount - a.amount;
            case "lowest":
                return a.amount - b.amount;
            default: // newest
                return b.date.localeCompare(a.date) || b.id - a.id;
        }
    });

    return result;
}

// 9. Update the period labels
function updatePeriodLabels() {
    const periodNames = {
        today: "Today's",
        yesterday: "Yesterday's",
        thisWeek: "This Week's",
        last7Days: "Last 7 Days'",
        thisMonth: "This Month's",
        lastMonth: "Last Month's",
        all: "All-Time",
        custom: "Selected Period"
    };

    const name = periodNames[periodFilter.value];

    incomeLabel.textContent = `${name} Income`;
    expensesLabel.textContent = `${name} Expenses`;
    if (savingsLabel) savingsLabel.textContent = `${name} Savings`;
}

// 10. Open and close transaction form
function openForm() {
    transactionForm.hidden = false;
    toggleFormBtn.textContent = "Cancel";
    toggleFormBtn.setAttribute("aria-expanded", "true");
}

function closeForm() {
    transactionForm.reset();
    dateInput.value = getLocalDateString(new Date());
    transactionForm.hidden = true;
    editingTransactionId = null;
    toggleFormBtn.textContent = "+ Add Transaction";
    toggleFormBtn.setAttribute("aria-expanded", "false");
}

// 11. Display transactions
function displayTransactions(listTransactions) {
    transactionList.innerHTML = "";

    if (listTransactions.length === 0) {
        transactionList.innerHTML =
            '<li class="empty-message">No transactions found.</li>';
        toggleListBtn.hidden = true;
        return;
    }

    const visibleTransactions = showAllTransactions
        ? listTransactions
        : listTransactions.slice(0, RECENT_LIMIT);

    // Show / hide the toggle button
    if (listTransactions.length > RECENT_LIMIT) {
        toggleListBtn.hidden = false;
        toggleListBtn.textContent = showAllTransactions
            ? "Show less"
            : `Show all ${listTransactions.length} transactions`;
    } else {
        toggleListBtn.hidden = true;
    }

    visibleTransactions.forEach(function (transaction) {
        const listItem = document.createElement("li");
        listItem.classList.add("transaction-item");

        const details = document.createElement("div");
        details.classList.add("transaction-details");

        const description = document.createElement("strong");
        description.textContent = transaction.description;

        const metadata = document.createElement("small");
        metadata.textContent = `${transaction.category} | ${transaction.date}`;

        details.appendChild(description);
        details.appendChild(metadata);

        const amount = document.createElement("span");
        amount.classList.add("transaction-amount", transaction.type);

        const sign = transaction.type === "income" ? "+" : transaction.type === "expense" ? "-" : "";
        amount.textContent = `${sign} ${formatMoney(transaction.amount)}`.trim();

        const actions = document.createElement("div");
        actions.classList.add("transaction-actions");

        // Edit button
        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.classList.add("edit-btn");

        editButton.addEventListener("click", function () {
            editingTransactionId = transaction.id;

            descriptionInput.value = transaction.description;
            amountInput.value = transaction.amount;
            typeInput.value = transaction.type;
            categoryInput.value = transaction.category;
            dateInput.value = transaction.date;

            openForm();
            transactionForm.scrollIntoView({ behavior: "smooth", block: "center" });
        });

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.classList.add("delete-btn");

        deleteButton.addEventListener("click", function () {
            transactions = transactions.filter(function (item) {
                return item.id !== transaction.id;
            });

            saveTransactions();
            refreshDashboard();
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        listItem.appendChild(details);
        listItem.appendChild(amount);
        listItem.appendChild(actions);

        transactionList.appendChild(listItem);
    });
}

// 12. Update summaries
function updateSummary(periodTransactions) {
    let periodIncome = 0;
    let periodExpenses = 0;
    let periodSavings = 0;

    let lifetimeIncome = 0;
    let lifetimeExpenses = 0;
    let lifetimeSavings = 0;

    // Selected-period totals
    periodTransactions.forEach(function (transaction) {
        const amount = Number(transaction.amount);

        if (transaction.type === "income") periodIncome += amount;
        else if (transaction.type === "expense") periodExpenses += amount;
        else if (transaction.type === "savings") periodSavings += amount;
    });

    // Lifetime totals (for the balance)
    transactions.forEach(function (transaction) {
        const amount = Number(transaction.amount);

        if (transaction.type === "income") lifetimeIncome += amount;
        else if (transaction.type === "expense") lifetimeExpenses += amount;
        else if (transaction.type === "savings") lifetimeSavings += amount;
    });

    // Available balance = income - expenses - money set aside as savings
    const lifetimeBalance = lifetimeIncome - lifetimeExpenses - lifetimeSavings;

    balanceElement.textContent = formatMoney(lifetimeBalance);
    incomeElement.textContent = formatMoney(periodIncome);
    expensesElement.textContent = formatMoney(periodExpenses);
    if (savingsElement) savingsElement.textContent = formatMoney(periodSavings);
}

// 13. Refresh the complete dashboard
function refreshDashboard() {
    const periodTransactions = getFilteredTransactions();

    updatePeriodLabels();
    updateSummary(periodTransactions);
    displayTransactions(getListTransactions(periodTransactions));
    createExpenseChart(periodTransactions);
}

// 14. Period filter events
periodFilter.addEventListener("change", function () {
    showAllTransactions = false;
    customDateRange.hidden = periodFilter.value !== "custom";
    refreshDashboard();
});

// 15. Custom date range events
startDateInput.addEventListener("change", function () {
    if (startDateInput.value) {
        endDateInput.min = startDateInput.value;
    }

    refreshDashboard();
});

endDateInput.addEventListener("change", refreshDashboard);

// 16. Search, category, type and sort events
[searchInput, categoryFilter, typeFilter, sortFilter].forEach(function (control) {
    control.addEventListener(control === searchInput ? "input" : "change", function () {
        showAllTransactions = false;
        refreshDashboard();
    });
});

// 17. Add and edit form toggle
toggleFormBtn.addEventListener("click", function () {
    if (transactionForm.hidden) {
        openForm();
    } else {
        closeForm();
    }
});

// 18. Add or update a transaction
transactionForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const transaction = {
        id: editingTransactionId || Date.now(),
        description: descriptionInput.value.trim(),
        amount: Number(amountInput.value),
        type: typeInput.value,
        category: categoryInput.value,
        date: dateInput.value
    };

    if (editingTransactionId !== null) {
        transactions = transactions.map(function (item) {
            return item.id === editingTransactionId ? transaction : item;
        });
    } else {
        transactions.push(transaction);
    }

    saveTransactions();
    closeForm();
    refreshDashboard();
});

// 19. Set today's date as the default transaction date
dateInput.value = getLocalDateString(new Date());

// 20. Initial dashboard display
refreshDashboard();