// Doughnut chart of expenses by category (purple -> pink shades)

const CATEGORY_COLORS = {
    "Housing": "#7A5AC8",
    "Food & Groceries": "#9276DB",
    "Transport": "#AB96EA",
    "Utilities": "#C4B5F3",
    "Healthcare": "#D9CFF8",
    "Education": "#C45A9B",
    "Personal Care": "#DB7DB4",
    "Entertainment": "#E99AC8",
    "Family & Children": "#F3B8DA",
    "Other": "#F9D3EA"
};

let expenseChart = null;

// Draws the total in the middle of the doughnut
const centerTextPlugin = {
    id: "centerText",
    afterDraw(chart) {
        const total = chart.options.plugins.centerText.total;
        const { ctx, chartArea } = chart;
        const x = (chartArea.left + chartArea.right) / 2;
        const y = (chartArea.top + chartArea.bottom) / 2;

        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillStyle = "#7A6A94";
        ctx.font = '12px "DM Sans", sans-serif';
        ctx.fillText("Total spent", x, y - 12);

        ctx.fillStyle = "#3B2A5C";
        ctx.font = 'bold 18px "DM Sans", sans-serif';
        ctx.fillText(`KSh ${total.toLocaleString()}`, x, y + 10);
        ctx.restore();
    }
};

export function createExpenseChart(transactions) {
    const canvas = document.getElementById("expensePieChart");

    // Add up expenses per category
    const totals = {};
    let grandTotal = 0;

    transactions.forEach(function (transaction) {
        if (transaction.type !== "expense") return;

        const amount = Number(transaction.amount);
        totals[transaction.category] = (totals[transaction.category] || 0) + amount;
        grandTotal += amount;
    });

    const labels = Object.keys(totals);
    const hasData = labels.length > 0;

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(canvas, {
        type: "doughnut",
        data: {
            labels: hasData ? labels : ["No expenses yet"],
            datasets: [{
                data: hasData ? labels.map(function (label) { return totals[label]; }) : [1],
                backgroundColor: hasData
                    ? labels.map(function (label) { return CATEGORY_COLORS[label] || "#F9D3EA"; })
                    : ["#F3E8FF"],
                borderColor: "#FFFFFF",
                borderWidth: 2
            }]
        },
        options: {
            cutout: "68%",
            plugins: {
                legend: { display: false },
                tooltip: { enabled: hasData },
                centerText: { total: grandTotal }
            }
        },
        plugins: [centerTextPlugin]
    });
}