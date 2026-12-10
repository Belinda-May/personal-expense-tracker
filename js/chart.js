
let expenseChart;

function createExpenseChart(transactions) {
    const categories = ["Housing", "Food", "Transport", "Other"];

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
                    "#D978A3",
                    "#B9A3E3",
                    "#F4B8D0",
                    "#8065B5"
                ],

                borderWidth: 2,
                borderColor: "#FFFFFF",
                hoverOffset: 8
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: true,
            aspectRatio: 1.5,

            cutout: "60%",

            plugins: {
                legend: {
                    display: true,
                    position: "bottom",

                    labels: {
                        padding: 20,
                        usePointStyle: true,
                        pointStyle: "circle"
                    }
                }
            }
        }
    });
}

export { createExpenseChart };
