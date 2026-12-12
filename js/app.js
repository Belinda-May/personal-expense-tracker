
import { createExpenseChart } from "./chart.js";

// 1. Select dashboard elements
const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("totalIncome");
const expensesElement = document.getElementById("totalExpenses");
const transactionList = document.getElementById("transactionList");
const transactionForm = document.getElementById("transactionForm");
const toggleFormBtn = document.getElementById("toggleFormBtn");

// 2. Select form inputs
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

// 3. Load saved transactions
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// Track which transaction is being edited
let editingTransactionId = null;

// 4. Save transactions to Local Storage
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

// 5. Open the form
function openForm() {
    transactionForm.hidden = false;
    toggleFormBtn.textContent = "Cancel";
}

// 6. Close and reset the form
function closeForm() {
    transactionForm.reset();
    transactionForm.hidden = true;
    editingTransactionId = null;
    toggleFormBtn.textContent = "+ Add Transaction";
}

// 7. Display transactions
function displayTransactions() {
    transactionList.innerHTML = "";

    if (transactions.length === 0) {
        transactionList.innerHTML =
            '<li class="empty-message">No transactions yet.</li>';
        return;
    }

    transactions.forEach(function (transaction) {
        const listItem = document.createElement("li");
        listItem.classList.add("transaction-item");

        listItem.innerHTML = `
            <div>
                <strong></strong>
                <small></small>
            </div>
            <span class="${transaction.type}">
                ${transaction.type === "income" ? "+" : "-"} KSh ${transaction.amount.toLocaleString()}
            </span>
        `;

        listItem.querySelector("strong").textContent =
            transaction.description;

        listItem.querySelector("small").textContent =
            `${transaction.category} | ${transaction.date}`;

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
            displayTransactions();
            updateSummary();
        });

        listItem.appendChild(editButton);
        listItem.appendChild(deleteButton);
        transactionList.appendChild(listItem);
    });
}

// 8. Calculate balance, income and expenses
function updateSummary() {
    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(function (transaction) {
        if (transaction.type === "income") {
            totalIncome += transaction.amount;
        } else {
            totalExpenses += transaction.amount;
        }
    });

    const balance = totalIncome - totalExpenses;

    balanceElement.textContent = `KSh ${balance.toLocaleString()}`;
    incomeElement.textContent = `KSh ${totalIncome.toLocaleString()}`;
    expensesElement.textContent = `KSh ${totalExpenses.toLocaleString()}`;

    createExpenseChart(transactions);
}

// 9. Show and hide the transaction form
toggleFormBtn.addEventListener("click", function () {
    if (transactionForm.hidden) {
        openForm();
    } else {
        closeForm();
    }
});

// 10. Add or update a transaction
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
    displayTransactions();
    updateSummary();
    closeForm();
});

// 11. Display saved transactions when the page loads
displayTransactions();
updateSummary();
