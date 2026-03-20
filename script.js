const transactionForm = document.getElementById("transactionForm");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const transactionList = document.getElementById("transactionList");
const balanceEl = document.getElementById("balance");
const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expense");
const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");
const submitBtn = document.getElementById("submitBtn");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let editId = null;

const categoryIcons = {
  Salary: "fa-money-bill-wave",
  Food: "fa-utensils",
  Travel: "fa-plane",
  Shopping: "fa-bag-shopping",
  Bills: "fa-file-invoice-dollar",
  Health: "fa-heart-pulse",
  Entertainment: "fa-film",
  Other: "fa-layer-group"
};

function saveTransactions() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function formatCurrency(amount) {
  return `₹${amount.toFixed(2)}`;
}

function updateSummary() {
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((acc, t) => acc + t.amount, 0);

  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => acc + t.amount, 0);

  const balance = income - expense;

  incomeEl.textContent = formatCurrency(income);
  expenseEl.textContent = formatCurrency(expense);
  balanceEl.textContent = formatCurrency(balance);
}

function renderTransactions() {
  const searchTerm = searchInput.value.toLowerCase();
  const selectedCategory = filterCategory.value;

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch =
      transaction.title.toLowerCase().includes(searchTerm) ||
      transaction.category.toLowerCase().includes(searchTerm);

    const matchesCategory =
      selectedCategory === "All" || transaction.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  transactionList.innerHTML = "";

  if (filteredTransactions.length === 0) {
    transactionList.innerHTML = `<div class="empty-message">No transactions found.</div>`;
    return;
  }

  filteredTransactions
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .forEach((transaction) => {
      const li = document.createElement("li");
      li.classList.add("transaction-item", transaction.type);

      li.innerHTML = `
        <div class="transaction-left">
          <div class="category-icon">
            <i class="fa-solid ${categoryIcons[transaction.category] || "fa-layer-group"}"></i>
          </div>
          <div class="transaction-info">
            <h4>${transaction.title}</h4>
            <p>${transaction.category} • ${transaction.date}</p>
          </div>
        </div>

        <div class="transaction-right">
          <span class="amount">
            ${transaction.type === "income" ? "+" : "-"}${formatCurrency(transaction.amount)}
          </span>
          <div class="action-buttons">
            <button class="icon-btn edit-btn" onclick="editTransaction(${transaction.id})">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button class="icon-btn delete-btn" onclick="deleteTransaction(${transaction.id})">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </div>
      `;

      transactionList.appendChild(li);
    });
}

transactionForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const title = titleInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const type = typeInput.value;
  const category = categoryInput.value;
  const date = dateInput.value;

  if (!title || !amount || !type || !category || !date) {
    alert("Please fill all fields.");
    return;
  }

  if (editId) {
    transactions = transactions.map((transaction) =>
      transaction.id === editId
        ? { ...transaction, title, amount, type, category, date }
        : transaction
    );
    editId = null;
    submitBtn.innerHTML = `<i class="fa-solid fa-plus"></i> Add Transaction`;
  } else {
    const newTransaction = {
      id: Date.now(),
      title,
      amount,
      type,
      category,
      date
    };
    transactions.push(newTransaction);
  }

  saveTransactions();
  updateSummary();
  renderTransactions();
  transactionForm.reset();
});

function deleteTransaction(id) {
  transactions = transactions.filter((transaction) => transaction.id !== id);
  saveTransactions();
  updateSummary();
  renderTransactions();
}

function editTransaction(id) {
  const transaction = transactions.find((t) => t.id === id);
  if (!transaction) return;

  titleInput.value = transaction.title;
  amountInput.value = transaction.amount;
  typeInput.value = transaction.type;
  categoryInput.value = transaction.category;
  dateInput.value = transaction.date;
  editId = id;

  submitBtn.innerHTML = `<i class="fa-solid fa-pen"></i> Update Transaction`;
}

searchInput.addEventListener("input", renderTransactions);
filterCategory.addEventListener("change", renderTransactions);

updateSummary();
renderTransactions();