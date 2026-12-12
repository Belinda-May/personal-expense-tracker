
import { createExpenseChart } from "./chart.js";

// 1. Dashboard elements
const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("totalIncome");
const expensesElement = document.getElementById("totalExpenses");
const incomeLabel = document.getElementById("incomeLabel");
const expensesLabel = document.getElementById("expensesLabel");

const transactionList = document.getElementById("transactionList");
const transactionForm = document.getElementById("transactionForm");
const toggleFormBtn = document.getElementById("toggleFormBtn");

// 2. Filter elements
const periodFilter = document.getElementById("periodFilter");
const customDateRange = document.getElementById("customDateRange");
const startDateInput = document.getElementById("startDate");
const endDateInput = document.getElementById("endDate");

// 3. Form inputs
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

// 4. Load saved transactions
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let editingTransactionId = null;

// 5. Save transactions
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

// 6. Date helpers
function getLocalDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function parseLocalDate(dateString) {
    if (!dateString) return null;

    const parts = dateString.split("-").map(Number);

    if (parts.length !== 3 || parts.some(Number.isNaN)) {
        return null;
    }

    return new Date(parts[0], parts[1] - 1, parts[2]);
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

// 7. Filter transactions by selected period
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

// 8. Update the period labels
function updatePeriodLabels() {
    const periodNames = {
        today: "Today's Income",
        yesterday: "Yesterday's Income",
        thisWeek: "This Week's Income",
        last7Days: "Last 7 Days' Income",
        thisMonth: "This Month's Income",
        lastMonth: "Last Month's Income",
        all: "All-Time Income",
        custom: "Selected Period Income"
    };

    const period = periodFilter.value;

    incomeLabel.textContent = periodNames[period];
    expensesLabel.textContent = periodNames[period].replace("Income", "Expenses");
}

// 9. Open and close transaction form
function openForm() {
    transactionForm.hidden = false;
    toggleFormBtn.textContent = "Cancel";
}

function closeForm() {
    transactionForm.reset();
    transactionForm.hidden = true;
    editingTransactionId = null;
    toggleFormBtn.textContent = "+ Add Transaction";
}

// 10. Display transactions
function displayTransactions(filteredTransactions) {
    transactionList.innerHTML = "";

    if (filteredTransactions.length === 0) {
        transactionList.innerHTML =
            '<li class="empty-message">No transactions found for this period.</li>';
        return;
    }

    // Newest transactions first
    const sortedTransactions = [...filteredTransactions].sort(function (a, b) {
        return b.date.localeCompare(a.date) || b.id - a.id;
    });

    sortedTransactions.forEach(function (transaction) {
        const listItem = document.createElement("li");
        listItem.classList.add("transaction-item");

        const details = document.createElement("div");

        const description = document.createElement("strong");
        description.textContent = transaction.description;

        const metadata = document.createElement("small");
        metadata.textContent =
            `${transaction.category} | ${transaction.date}`;

        details.appendChild(description);
        details.appendChild(metadata);

        const amount = document.createElement("span");
        amount.classList.add(transaction.type);

        const sign = transaction.type === "income" ? "+" : "-";
        amount.textContent =
            `${sign} KSh ${Number(transaction.amount).toLocaleString()}`;

        // Edit button
        const editButton = document.createElement("button");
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
        });

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.classList.add("delete-btn");

        deleteButton.addEventListener("click", function () {
            transactions = transactions.filter(function (item) {
                return item.id !== transaction.id;
            });

            saveTransactions();
            refreshDashboard();
        });

        listItem.appendChild(details);
        listItem.appendChild(amount);
        listItem.appendChild(editButton);
        listItem.appendChild(deleteButton);

        transactionList.appendChild(listItem);
    });
}

// 11. Update summaries
function updateSummary(filteredTransactions) {
    let periodIncome = 0;
    let periodExpenses = 0;
    let lifetimeIncome = 0;
    let lifetimeExpenses = 0;

    // Calculate selected-period totals
    filteredTransactions.forEach(function (transaction) {
        const amount = Number(transaction.amount);

        if (transaction.type === "income") {
            periodIncome += amount;
        } else {
            periodExpenses += amount;
        }
    });

    // Calculate lifetime balance
    transactions.forEach(function (transaction) {
        const amount = Number(transaction.amount);

        if (transaction.type === "income") {
            lifetimeIncome += amount;
        } else {
            lifetimeExpenses += amount;
        }
    });

    const lifetimeBalance = lifetimeIncome - lifetimeExpenses;

    balanceElement.textContent =
        `KSh ${lifetimeBalance.toLocaleString()}`;

    incomeElement.textContent =
        `KSh ${periodIncome.toLocaleString()}`;

    expensesElement.textContent =
        `KSh ${periodExpenses.toLocaleString()}`;
}

// 12. Refresh the complete dashboard
function refreshDashboard() {
    const filteredTransactions = getFilteredTransactions();

    updatePeriodLabels();
    updateSummary(filteredTransactions);
    displayTransactions(filteredTransactions);
    createExpenseChart(filteredTransactions);
}

// 13. Period filter events
periodFilter.addEventListener("change", function () {
    const isCustom = periodFilter.value === "custom";

    customDateRange.hidden = !isCustom;

    refreshDashboard();
});

// 14. Custom date range events
startDateInput.addEventListener("change", function () {
    if (endDateInput.value) {
        endDateInput.min = startDateInput.value;
    }

    refreshDashboard();
});

endDateInput.addEventListener("change", function () {
    if (startDateInput.value) {
        endDateInput.min = startDateInput.value;
    }

    refreshDashboard();
});

// 15. Add and edit form toggle
toggleFormBtn.addEventListener("click", function () {
    if (transactionForm.hidden) {
        openForm();
    } else {
        closeForm();
    }
});

// 16. Add or update a transaction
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

// 17. Set today's date as the default transaction date
dateInput.value = getLocalDateString(new Date());

// 18. Initial dashboard display
refreshDashboard();
