import { createExpenseChart } from "./chart.js";
import {
    getLocalDateString,
    filterByPeriod,
    filterTransactions,
    sortTransactions,
    calculateTotals,
    formatMoney,
    validateTransaction
} from "./calculations.js";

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

const formInputs = {
    description: descriptionInput,
    amount: amountInput,
    type: typeInput,
    category: categoryInput,
    date: dateInput
};

// 4. Load saved transactions safely
function loadTransactions() {
    try {
        const savedTransactions = localStorage.getItem("transactions");

        // Empty or corrupted entry: clear it and start fresh
        if (!savedTransactions || savedTransactions === "undefined") {
            localStorage.removeItem("transactions");
            return [];
        }

        const parsedTransactions = JSON.parse(savedTransactions);

        return Array.isArray(parsedTransactions) ? parsedTransactions : [];
    } catch (error) {
        console.error("Could not load saved transactions:", error);
        localStorage.removeItem("transactions");
        return [];
    }
}

let transactions = loadTransactions();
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
function saveTransactions(updatedTransactions) {
    // Never save anything that isn't a list
    if (!Array.isArray(updatedTransactions)) {
        console.error("saveTransactions needs an array, got:", updatedTransactions);
        return false;
    }

    try {
        localStorage.setItem("transactions", JSON.stringify(updatedTransactions));
        return true;
    } catch (error) {
        console.error("Could not save transactions:", error);
        alert("Your transactions could not be saved. Your browser storage may be unavailable or full.");
        return false;
    }
}

// 6. Filtering used by the dashboard
function getFilteredTransactions() {
    return filterByPeriod(
        transactions,
        periodFilter.value,
        startDateInput.value,
        endDateInput.value
    );
}

function getListTransactions(periodTransactions) {
    const filtered = filterTransactions(periodTransactions, {
        query: searchInput.value,
        category: categoryFilter.value,
        type: typeFilter.value
    });

    return sortTransactions(filtered, sortFilter.value);
}

// 7. Update the period labels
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

// 8. Open and close transaction form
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

// 9. Display transactions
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
            const updatedTransactions = transactions.filter(function (item) {
                return item.id !== transaction.id;
            });

            if (!saveTransactions(updatedTransactions)) {
                return;
            }

            transactions = updatedTransactions;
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

// 10. Update summaries
function updateSummary(periodTransactions) {
    const period = calculateTotals(periodTransactions);
    const lifetime = calculateTotals(transactions);

    balanceElement.textContent = formatMoney(lifetime.balance);
    incomeElement.textContent = formatMoney(period.income);
    expensesElement.textContent = formatMoney(period.expenses);
    if (savingsElement) savingsElement.textContent = formatMoney(period.savings);
}

// 11. Refresh the complete dashboard
function refreshDashboard() {
    const periodTransactions = getFilteredTransactions();

    updatePeriodLabels();
    updateSummary(periodTransactions);
    displayTransactions(getListTransactions(periodTransactions));
    createExpenseChart(periodTransactions);
}

// 12. Period filter events
periodFilter.addEventListener("change", function () {
    showAllTransactions = false;
    customDateRange.hidden = periodFilter.value !== "custom";
    refreshDashboard();
});

// 13. Custom date range events
startDateInput.addEventListener("change", function () {
    if (startDateInput.value) {
        endDateInput.min = startDateInput.value;
    }

    refreshDashboard();
});

endDateInput.addEventListener("change", refreshDashboard);

// 14. Search, category, type and sort events
[searchInput, categoryFilter, typeFilter, sortFilter].forEach(function (control) {
    control.addEventListener(control === searchInput ? "input" : "change", function () {
        showAllTransactions = false;
        refreshDashboard();
    });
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

    const formValues = {
        description: descriptionInput.value.trim(),
        amount: Number(amountInput.value),
        type: typeInput.value,
        category: categoryInput.value,
        date: dateInput.value
    };

    const result = validateTransaction(formValues);

    if (!result.valid) {
        alert(result.message);
        formInputs[result.field].focus();
        return;
    }

    const transaction = {
        id: editingTransactionId ?? Date.now(),
        ...formValues
    };

    // Prepare an updated copy of the transactions
    const updatedTransactions = editingTransactionId !== null
        ? transactions.map(function (item) {
            return item.id === editingTransactionId ? transaction : item;
        })
        : [...transactions, transaction];

    // Save before updating the app
    if (!saveTransactions(updatedTransactions)) {
        return;
    }

    transactions = updatedTransactions;

    closeForm();
    refreshDashboard();
});

// 17. Set today's date as the default transaction date
dateInput.value = getLocalDateString(new Date());

// 18. Initial dashboard display
refreshDashboard();