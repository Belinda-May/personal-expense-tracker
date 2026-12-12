
let expenseChart;

function createExpenseChart(transactions) {
    const categories = [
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

    const categoryTotals = categories.map(function (category) {
        return transactions
            .filter(function (transaction) {
                return transaction.type === "expense" &&
                    transaction.category === category;
            })
            .reduce(function (total, transaction) {
                return total + transaction.amount;
            }, 0);
    });

    const chartCanvas = document.getElementById("expensePieChart");

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(chartCanvas, {
        type: "doughnut",

        data: {
            labels: categories,

            datasets: [{
                data: categoryTotals,

                backgroundColor: [
                    "#70458F",
                    "#9865B5",
                    "#C0A0DD",
                    "#A64D79",
                    "#D47FA6",
                    "#7895C7",
                    "#6FA6A0",
                    "#D6A65D",
                    "#D98275",
                    "#8585AD"
                ],

                borderWidth: 2,
                borderColor: "#FFFFFF",
                hoverOffset: 8
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,


            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

export { createExpenseChart };
