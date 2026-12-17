# PesaTrack 💜

A simple, colourful expense tracker for keeping an eye on where your money goes. Add income, expenses and savings, see your spending in a doughnut chart, and find any transaction fast with search, filters and sorting. Everything is saved in your browser, so there's nothing to sign up for.

**Live demo:** https://getpesatrack.vercel.app


## Screenshots

### Dashboard Overview
![PesaTrack Dashboard](Screenshots-Pesatrack/dashboard.png)

### Adding a Transaction
![Add Transaction](Screenshots-Pesatrack/add-transactions.png)

### Saving Transactions
![Save Transaction](Screenshots-Pesatrack/save-transactions.png)

### Expense Breakdown
![PesaTrack Expense Chart](Screenshots-Pesatrack/piechart.png)

### Date Filtering
![Date Filter](Screenshots-Pesatrack/date-filter.png)

### Transaction History
![Recent Transactions](Screenshots-Pesatrack/recent-transactions.png)

### Transaction Filters
![Transaction Filters](Screenshots-Pesatrack/transaction-filters.png)


## Features

- Add, edit and delete transactions (income, expense or savings)
- Ten categories, from Housing and Food & Groceries to Education and Family & Children
- Summary cards for income, expenses, savings and available balance
- Doughnut chart of spending by category, with the total in the middle
- Filter by period: today, yesterday, this week, last 7 days, this month, last month, all time or a custom date range
- Search, filter by category or type, and sort by date or amount
- Shows the 5 most recent transactions, with a "Show all" button for the rest
- Data is saved automatically in the browser (Local Storage)
- Responsive and keyboard-friendly, with a soft purple and pink theme

## Built with

- HTML5, CSS3 (custom properties, Grid and Flexbox)
- Vanilla JavaScript (ES modules)
- [Chart.js](https://www.chartjs.org/) for the doughnut chart
- [Vitest](https://vitest.dev/) for unit tests
- Deployed on [Vercel](https://vercel.com/)

## Run it locally

You need [Node.js](https://nodejs.org/) (version 22 or 24) only if you want to run the tests. The app itself is plain HTML, CSS and JavaScript.

```bash
git clone https://github.com/Belinda-May/pesatrack.git
cd pesatrack
```

Open the folder in VS Code and start it with the **Live Server** extension (right-click `index.html` → *Open with Live Server*). The app uses JavaScript modules, so opening the file by double-clicking it won't work.

## Run the tests

```bash
npm install
npm test
```

The tests cover the logic in `js/calculations.js`: date ranges, filtering, sorting, totals, grouping expenses by category and form validation.

## Project structure

```
pesatrack/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js            # page behaviour: events, rendering, saving
│   ├── calculations.js   # pure logic, easy to test
│   └── chart.js          # Chart.js doughnut
├── tests/
│   └── calculations.test.js
└── package.json
```

The calculation code is kept separate from the page code on purpose: functions that only take data in and give data back are easy to test and easy to reuse.

## What I learned

- Splitting pure logic from DOM code so it can be unit tested
- Persisting data safely with Local Storage, including recovering from corrupted data
- Working with dates without time-zone bugs
- Building an accessible, responsive layout with CSS Grid and Flexbox
- Using branches and pull requests for each feature

## Known limitations

- Data lives in one browser on one device. Clearing your browser data removes it, and it won't sync to your phone.
- Amounts are in Kenyan shillings (KSh) only.

## Ideas for next

- Paste an M-Pesa SMS and add the transaction automatically
- Export and import transactions as CSV
- Monthly budgets with progress bars
- Sync across devices with a Node, Express and MongoDB backend

## Author

Built by Belinda Anyango Omondi: [GitHub](https://github.com/Belinda-May)