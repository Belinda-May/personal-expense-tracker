
// Select the chart canvas
const chartCanvas = document.getElementById("expensePieChart");

// Create the expense chart
const expenseChart = new Chart(chartCanvas, {
    type: "doughnut",

    data: {
        labels: ["Housing", "Food", "Transport", "Other"],

        datasets: [{
            label: "Expenses",
            data: [0, 0, 0, 0],

            backgroundColor: [
                "#D978A3",
                "#B9A3E3",
                "#F4B8D0",
                "#8065B5"
            ],

            borderWidth: 0
        }]
    },

    options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
            legend: {
                display: true,
                position: "bottom"
            }
        }
    }
});
