// Pure helper functions: no DOM, no localStorage.
// Keeping them separate makes them easy to test with Vitest.

export const TRANSACTION_TYPES = ["income", "expense", "savings"];

export const CATEGORIES = [
    "Housing",
    "Food & Groceries",
    "Transport",
    "Utilities",
    "Healthcare",
    "Education",
    "Personal Care",
    "Entertainment",
    "Family & Children",
    "Other"
];

// ---------- Formatting ----------
export function formatMoney(value) {
    return `KSh ${Number(value).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

// ---------- Dates ----------
export function getLocalDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Returns { start, end } as "YYYY-MM-DD" strings, or null for unknown periods.
// `now` can be passed in so tests don't depend on today's real date.
export function getDateRange(period, now = new Date()) {
    const today = new Date(now);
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
            const daysSinceMonday = (today.getDay() + 6) % 7;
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

// ---------- Filtering ----------
export function filterByPeriod(transactions, period, customStart = "", customEnd = "", now = new Date()) {
    if (period === "all") {
        return [...transactions];
    }

    let range;

    if (period === "custom") {
        if (!customStart || !customEnd || customStart > customEnd) {
            return [];
        }

        range = { start: customStart, end: customEnd };
    } else {
        range = getDateRange(period, now);
    }

    if (!range) return [];

    return transactions.filter(function (transaction) {
        return transaction.date >= range.start && transaction.date <= range.end;
    });
}

export function filterTransactions(transactions, { query = "", category = "all", type = "all" } = {}) {
    const search = query.trim().toLowerCase();

    return transactions.filter(function (transaction) {
        const matchesSearch =
            transaction.description.toLowerCase().includes(search) ||
            transaction.category.toLowerCase().includes(search);

        const matchesCategory = category === "all" || transaction.category === category;
        const matchesType = type === "all" || transaction.type === type;

        return matchesSearch && matchesCategory && matchesType;
    });
}

// ---------- Sorting (returns a new array) ----------
export function sortTransactions(transactions, sortBy = "newest") {
    return [...transactions].sort(function (a, b) {
        switch (sortBy) {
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
}

// ---------- Totals ----------
// balance = income - expenses - savings (money you can still spend)
export function calculateTotals(transactions) {
    const totals = { income: 0, expenses: 0, savings: 0, balance: 0 };

    transactions.forEach(function (transaction) {
        const amount = Number(transaction.amount);

        if (transaction.type === "income") totals.income += amount;
        else if (transaction.type === "expense") totals.expenses += amount;
        else if (transaction.type === "savings") totals.savings += amount;
    });

    totals.balance = totals.income - totals.expenses - totals.savings;

    return totals;
}

// { "Housing": 15000, "Transport": 2000 } (expenses only, used by the chart)
export function groupExpensesByCategory(transactions) {
    const totals = {};

    transactions.forEach(function (transaction) {
        if (transaction.type !== "expense") return;

        totals[transaction.category] =
            (totals[transaction.category] || 0) + Number(transaction.amount);
    });

    return totals;
}

// ---------- Validation ----------
function isRealDate(dateString) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return false;

    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    return date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day;
}

// Returns { valid: true } or { valid: false, field, message }
export function validateTransaction({ description, amount, type, category, date }) {
    if (!description || !description.trim()) {
        return { valid: false, field: "description", message: "Please enter a transaction description." };
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        return { valid: false, field: "amount", message: "Please enter a valid amount greater than zero." };
    }

    if (!TRANSACTION_TYPES.includes(type)) {
        return { valid: false, field: "type", message: "Please select a valid transaction type." };
    }

    if (!CATEGORIES.includes(category)) {
        return { valid: false, field: "category", message: "Please select a valid category." };
    }

    if (!isRealDate(date)) {
        return { valid: false, field: "date", message: "Please select a valid transaction date." };
    }

    return { valid: true };
}