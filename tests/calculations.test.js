import { describe, it, expect } from "vitest";
import {
    formatMoney,
    getLocalDateString,
    getDateRange,
    filterByPeriod,
    filterTransactions,
    sortTransactions,
    calculateTotals,
    groupExpensesByCategory,
    validateTransaction
} from "../js/calculations.js";

// Wednesday 16 December 2026 (months are 0-based in JavaScript)
const NOW = new Date(2026, 11, 16);

const sample = [
    { id: 1, description: "Salary", amount: 50000, type: "income", category: "Other", date: "2026-12-01" },
    { id: 2, description: "Rent", amount: 15000, type: "expense", category: "Housing", date: "2026-12-01" },
    { id: 3, description: "Groceries", amount: 3000, type: "expense", category: "Food & Groceries", date: "2026-12-10" },
    { id: 4, description: "Emergency fund", amount: 5000, type: "savings", category: "Other", date: "2026-11-30" },
    { id: 5, description: "Airtime", amount: 500, type: "expense", category: "Other", date: "2026-12-15" }
];

const ids = (list) => list.map((transaction) => transaction.id);

describe("formatMoney", () => {
    it("adds the KSh prefix and thousands separators", () => {
        expect(formatMoney(1500)).toBe("KSh 1,500");
        expect(formatMoney(0)).toBe("KSh 0");
    });

    it("keeps up to two decimal places", () => {
        expect(formatMoney(1234.5)).toBe("KSh 1,234.5");
    });
});

describe("getLocalDateString", () => {
    it("formats a date as YYYY-MM-DD with leading zeros", () => {
        expect(getLocalDateString(new Date(2026, 0, 5))).toBe("2026-01-05");
    });
});

describe("getDateRange", () => {
    it("handles today and yesterday", () => {
        expect(getDateRange("today", NOW)).toEqual({ start: "2026-12-16", end: "2026-12-16" });
        expect(getDateRange("yesterday", NOW)).toEqual({ start: "2026-12-15", end: "2026-12-15" });
    });

    it("starts the week on Monday", () => {
        expect(getDateRange("thisWeek", NOW)).toEqual({ start: "2026-12-14", end: "2026-12-16" });
        // Sunday 20 December still belongs to the week that began on Monday 14th
        expect(getDateRange("thisWeek", new Date(2026, 11, 20)).start).toBe("2026-12-14");
    });

    it("covers the last 7 days including today", () => {
        expect(getDateRange("last7Days", NOW)).toEqual({ start: "2026-12-10", end: "2026-12-16" });
    });

    it("handles this month and last month", () => {
        expect(getDateRange("thisMonth", NOW)).toEqual({ start: "2026-12-01", end: "2026-12-16" });
        expect(getDateRange("lastMonth", NOW)).toEqual({ start: "2026-11-01", end: "2026-11-30" });
    });

    it("rolls back into the previous year in January", () => {
        expect(getDateRange("lastMonth", new Date(2027, 0, 15))).toEqual({
            start: "2026-12-01",
            end: "2026-12-31"
        });
    });

    it("returns null for an unknown period", () => {
        expect(getDateRange("someday", NOW)).toBeNull();
    });
});

describe("filterByPeriod", () => {
    it("returns everything for 'all' (as a copy)", () => {
        const result = filterByPeriod(sample, "all");
        expect(ids(result)).toEqual([1, 2, 3, 4, 5]);
        expect(result).not.toBe(sample);
    });

    it("filters by named periods", () => {
        expect(ids(filterByPeriod(sample, "last7Days", "", "", NOW))).toEqual([3, 5]);
        expect(ids(filterByPeriod(sample, "thisMonth", "", "", NOW))).toEqual([1, 2, 3, 5]);
        expect(ids(filterByPeriod(sample, "lastMonth", "", "", NOW))).toEqual([4]);
    });

    it("filters by a custom range, inclusive of both ends", () => {
        expect(ids(filterByPeriod(sample, "custom", "2026-12-01", "2026-12-01", NOW))).toEqual([1, 2]);
    });

    it("returns nothing for an incomplete or backwards custom range", () => {
        expect(filterByPeriod(sample, "custom", "", "2026-12-01", NOW)).toEqual([]);
        expect(filterByPeriod(sample, "custom", "2026-12-10", "2026-12-01", NOW)).toEqual([]);
    });
});

describe("filterTransactions", () => {
    it("searches descriptions and categories, ignoring case", () => {
        expect(ids(filterTransactions(sample, { query: "RENT" }))).toEqual([2]);
        expect(ids(filterTransactions(sample, { query: "other" }))).toEqual([1, 4, 5]);
    });

    it("filters by category and type", () => {
        expect(ids(filterTransactions(sample, { category: "Housing" }))).toEqual([2]);
        expect(ids(filterTransactions(sample, { type: "expense" }))).toEqual([2, 3, 5]);
    });

    it("combines filters", () => {
        expect(ids(filterTransactions(sample, { type: "expense", category: "Other" }))).toEqual([5]);
    });

    it("returns everything when no filters are set", () => {
        expect(filterTransactions(sample)).toHaveLength(5);
    });
});

describe("sortTransactions", () => {
    it("sorts newest and oldest first", () => {
        expect(ids(sortTransactions(sample, "newest"))).toEqual([5, 3, 2, 1, 4]);
        expect(ids(sortTransactions(sample, "oldest"))).toEqual([4, 1, 2, 3, 5]);
    });

    it("sorts by amount", () => {
        expect(ids(sortTransactions(sample, "highest"))).toEqual([1, 2, 4, 3, 5]);
        expect(ids(sortTransactions(sample, "lowest"))).toEqual([5, 3, 4, 2, 1]);
    });

    it("does not change the original array", () => {
        const before = ids(sample);
        sortTransactions(sample, "highest");
        expect(ids(sample)).toEqual(before);
    });
});

describe("calculateTotals", () => {
    it("adds up income, expenses and savings", () => {
        expect(calculateTotals(sample)).toEqual({
            income: 50000,
            expenses: 18500,
            savings: 5000,
            balance: 26500
        });
    });

    it("returns zeros for an empty list", () => {
        expect(calculateTotals([])).toEqual({ income: 0, expenses: 0, savings: 0, balance: 0 });
    });

    it("can go negative when spending is higher than income", () => {
        const overspent = [
            { id: 1, description: "Pay", amount: 1000, type: "income", category: "Other", date: "2026-12-01" },
            { id: 2, description: "Shoes", amount: 1500, type: "expense", category: "Other", date: "2026-12-02" }
        ];
        expect(calculateTotals(overspent).balance).toBe(-500);
    });

    it("treats amounts stored as text as numbers", () => {
        const stored = [{ id: 1, description: "Pay", amount: "250", type: "income", category: "Other", date: "2026-12-01" }];
        expect(calculateTotals(stored).income).toBe(250);
    });
});

describe("groupExpensesByCategory", () => {
    it("totals expenses per category and ignores income and savings", () => {
        expect(groupExpensesByCategory(sample)).toEqual({
            "Housing": 15000,
            "Food & Groceries": 3000,
            "Other": 500
        });
    });

    it("returns an empty object when there are no expenses", () => {
        expect(groupExpensesByCategory([sample[0]])).toEqual({});
    });
});

describe("validateTransaction", () => {
    const valid = {
        description: "Lunch",
        amount: 350,
        type: "expense",
        category: "Food & Groceries",
        date: "2026-12-16"
    };

    it("accepts a valid transaction", () => {
        expect(validateTransaction(valid)).toEqual({ valid: true });
    });

    it("rejects an empty description", () => {
        expect(validateTransaction({ ...valid, description: "   " }).field).toBe("description");
    });

    it("rejects zero, negative and non-numeric amounts", () => {
        expect(validateTransaction({ ...valid, amount: 0 }).field).toBe("amount");
        expect(validateTransaction({ ...valid, amount: -5 }).field).toBe("amount");
        expect(validateTransaction({ ...valid, amount: NaN }).field).toBe("amount");
    });

    it("rejects an unknown type or category", () => {
        expect(validateTransaction({ ...valid, type: "gift" }).field).toBe("type");
        expect(validateTransaction({ ...valid, category: "Cars" }).field).toBe("category");
    });

    it("rejects dates that are missing, badly formatted or not real", () => {
        expect(validateTransaction({ ...valid, date: "" }).field).toBe("date");
        expect(validateTransaction({ ...valid, date: "16/12/2026" }).field).toBe("date");
        expect(validateTransaction({ ...valid, date: "2026-02-30" }).field).toBe("date");
    });
});