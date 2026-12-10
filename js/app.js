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

// 3. Load saved transactions from localStorage
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// 4. Save transactions to localStorage
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

// 5. Display transactions on the dashboard
function displayTransactions() {
    transactionList.innerHTML = "";

    transactions.forEach(function (transaction) {
        const listItem = document.createElement("li");

        listItem.classList.add("transaction-item");

        listItem.innerHTML = `
            <div>
                <strong>${transaction.description}</strong>
                <small>${transaction.category} | ${transaction.date}</small>
            </div>
            <span class="${transaction.type}">
                ${transaction.type === "income" ? "+" : "-"} KSh ${transaction.amount.toLocaleString()}
            </span>
        `;

        transactionList.appendChild(listItem);
    });
}

// 6. Calculate balance, income and expenses
function updateSummary() {
    let totalIncome = 0;
    let totalExpenses = 0;
    createExpenseChart(transactions);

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
}

// 7. Show and hide the transaction form
toggleFormBtn.addEventListener("click", function () {
    transactionForm.hidden = !transactionForm.hidden;
});

// 8. Listen for new transactions
transactionForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const newTransaction = {
        id: Date.now(),
        description: descriptionInput.value.trim(),
        amount: Number(amountInput.value),
        type: typeInput.value,
        category: categoryInput.value,
        date: dateInput.value
    };

    transactions.push(newTransaction);

    saveTransactions();
    displayTransactions();
    updateSummary();

    transactionForm.reset();
    transactionForm.hidden = true;

    console.log("Transaction saved successfully!");
    console.table(transactions);
});

// 9. Display saved transactions when the page loads
displayTransactions();
updateSummary();
