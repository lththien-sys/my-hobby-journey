
import { useEffect, useMemo, useState } from "react";
import {
  Wallet,
  Plus,
  TrendingDown,
  Receipt,
  PiggyBank,
  Search,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  Package,
  GraduationCap,
  BookOpen,
  Palette,
  MapPin,
  Users,
  Monitor,
  CircleDollarSign,
  SlidersHorizontal,
  Target,
} from "lucide-react";

import { expenseCategories } from "@/data/expense";

import "./Expense.css";

const EXPENSE_STORAGE_KEY = "my-hobby-expenses";
const BUDGET_STORAGE_KEY = "my-hobby-budgets";

const categoryIcons = {
  equipment: Package,
  course: GraduationCap,
  book: BookOpen,
  material: Palette,
  travel: MapPin,
  membership: Users,
  software: Monitor,
  other: Wallet,
};

const today = () => {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

const currentMonth = () => today().slice(0, 7);

const emptyExpense = () => ({
  id: null,
  hobbyId: "",
  title: "",
  category: "equipment",
  amount: "",
  date: today(),
  note: "",
});

const formatCurrency = (amount) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatDate = (dateString) => {
  if (!dateString) return "";

  const [year, month, day] = dateString.split("-");
  return `${day}/${month}/${year}`;
};

function Expense({ hobbies = [] }) {
  const [expenses, setExpenses] = useState(() => {
    try {
      const saved = localStorage.getItem(EXPENSE_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [budgets, setBudgets] = useState(() => {
    try {
      const saved = localStorage.getItem(BUDGET_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {
        monthly: {},
        hobbies: {},
      };
    } catch {
      return {
        monthly: {},
        hobbies: {},
      };
    }
  });

  const [selectedMonth, setSelectedMonth] = useState(currentMonth());
  const [selectedHobby, setSelectedHobby] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState(emptyExpense);
  const [budgetForm, setBudgetForm] = useState({
    type: "monthly",
    hobbyId: "",
    amount: "",
  });

  useEffect(() => {
    localStorage.setItem(
      EXPENSE_STORAGE_KEY,
      JSON.stringify(expenses)
    );
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem(
      BUDGET_STORAGE_KEY,
      JSON.stringify(budgets)
    );
  }, [budgets]);

  const monthExpenses = useMemo(
    () =>
      expenses.filter(
        (expense) => (expense.date || "").slice(0, 7) === selectedMonth
      ),
    [expenses, selectedMonth]
  );

  const totalSpent = monthExpenses.reduce(
    (sum, expense) => sum + Number(expense.amount || 0),
    0
  );

  const totalAllTime = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount || 0),
    0
  );

  const monthlyBudget = Number(
    budgets.monthly?.[selectedMonth] || 0
  );

  const remainingBudget = monthlyBudget - totalSpent;

  const budgetPercentage =
    monthlyBudget > 0
      ? Math.min((totalSpent / monthlyBudget) * 100, 100)
      : 0;

  const filteredExpenses = useMemo(() => {
    return [...monthExpenses]
      .filter((expense) => {
        const keyword = searchTerm.trim().toLowerCase();

        const matchesSearch =
          !keyword ||
          expense.title?.toLowerCase().includes(keyword) ||
          expense.note?.toLowerCase().includes(keyword);

        const matchesHobby =
          selectedHobby === "all" ||
          String(expense.hobbyId) === String(selectedHobby);

        const matchesCategory =
          selectedCategory === "all" ||
          expense.category === selectedCategory;

        return matchesSearch && matchesHobby && matchesCategory;
      })
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  }, [
    monthExpenses,
    searchTerm,
    selectedHobby,
    selectedCategory,
  ]);

  const getHobbyName = (expense) => {
    if (expense.hobbyName) return expense.hobbyName;

    const hobby = hobbies.find(
      (item) => String(item.id) === String(expense.hobbyId)
    );

    return hobby?.name || hobby?.title || "Sở thích đã xóa";
  };

  const categoryStatistics = useMemo(() => {
    return expenseCategories
      .map((category) => {
        const amount = monthExpenses
          .filter((expense) => expense.category === category.id)
          .reduce(
            (sum, expense) => sum + Number(expense.amount || 0),
            0
          );

        return {
          ...category,
          amount,
          percentage:
            totalSpent > 0 ? (amount / totalSpent) * 100 : 0,
        };
      })
      .filter((category) => category.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [monthExpenses, totalSpent]);

  // Tính ngân sách đã thiết lập cho từng sở thích.
  // Hook này phải được gọi trực tiếp ở cấp cao nhất của component.
  const hobbyBudgetStatistics = useMemo(() => {
    return Object.entries(budgets.hobbies || {})
      .map(([hobbyId, budget]) => {
        const hobby = hobbies.find(
          (item) => String(item.id) === String(hobbyId)
        );

        const spent = monthExpenses
          .filter(
            (expense) => String(expense.hobbyId) === String(hobbyId)
          )
          .reduce(
            (sum, expense) => sum + Number(expense.amount || 0),
            0
          );

        const numericBudget = Number(budget) || 0;

        return {
          hobbyId,
          hobbyName: hobby?.name || hobby?.title || "Sở thích đã xóa",
          budget: numericBudget,
          spent,
          percentage:
            numericBudget > 0
              ? Math.min((spent / numericBudget) * 100, 100)
              : 0,
        };
      })
      .sort((a, b) => b.spent - a.spent);
  }, [budgets.hobbies, hobbies, monthExpenses]);

  // Tổng hợp chi phí theo từng sở thích.
  const hobbyStatistics = useMemo(() => {
    const result = new Map();

    monthExpenses.forEach((expense) => {
      const key = String(expense.hobbyId || expense.hobbyName);

      const existing = result.get(key) || {
        id: key,
        name: getHobbyName(expense),
        amount: 0,
      };

      existing.amount += Number(expense.amount || 0);
      result.set(key, existing);
    });

    return [...result.values()].sort(
      (a, b) => b.amount - a.amount
    );
  }, [monthExpenses, hobbies]);

  const openCreateForm = () => {
    setEditingId(null);
    setFormData(emptyExpense());
    setShowForm(true);
  };

  const openEditForm = (expense) => {
    setEditingId(expense.id);

    setFormData({
      ...expense,
      amount: String(expense.amount),
    });

    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyExpense());
  };

  const handleExpenseSubmit = (event) => {
    event.preventDefault();

    const amount = Number(formData.amount);

    if (!formData.title.trim()) {
      alert("Vui lòng nhập tên khoản chi.");
      return;
    }

    if (!formData.hobbyId) {
      alert("Vui lòng chọn sở thích.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Vui lòng nhập số tiền hợp lệ.");
      return;
    }

    if (!formData.date) {
      alert("Vui lòng chọn ngày giao dịch.");
      return;
    }

    const hobby = hobbies.find(
      (item) => String(item.id) === String(formData.hobbyId)
    );

    const now = new Date().toISOString();

    const expenseData = {
      ...formData,
      hobbyName: hobby?.name || hobby?.title || "Sở thích",
      title: formData.title.trim(),
      amount,
      note: formData.note.trim(),
      updatedAt: now,
    };

    if (editingId) {
      setExpenses((previous) =>
        previous.map((expense) =>
          expense.id === editingId
            ? { ...expense, ...expenseData }
            : expense
        )
      );
    } else {
      setExpenses((previous) => [
        {
          ...expenseData,
          id: `expense-${crypto.randomUUID()}`,
          createdAt: now,
        },
        ...previous,
      ]);
    }

    closeForm();
  };

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Bạn có chắc chắn muốn xóa khoản chi này?"
    );

    if (!confirmed) return;

    setExpenses((previous) =>
      previous.filter((expense) => expense.id !== id)
    );
  };

  const openBudgetForm = () => {
    setBudgetForm({
      type: "monthly",
      hobbyId: "",
      amount: String(monthlyBudget || ""),
    });

    setShowBudgetForm(true);
  };

  const handleBudgetSubmit = (event) => {
    event.preventDefault();

    const amount = Number(budgetForm.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Vui lòng nhập ngân sách lớn hơn 0.");
      return;
    }

    if (budgetForm.type === "hobby" && !budgetForm.hobbyId) {
      alert("Vui lòng chọn sở thích.");
      return;
    }

    setBudgets((previous) => {
      if (budgetForm.type === "monthly") {
        return {
          ...previous,
          monthly: {
            ...previous.monthly,
            [selectedMonth]: amount,
          },
        };
      }

      return {
        ...previous,
        hobbies: {
          ...previous.hobbies,
          [budgetForm.hobbyId]: amount,
        },
      };
    });

    setShowBudgetForm(false);
  };

  const getCategoryName = (categoryId) =>
    expenseCategories.find(
      (category) => category.id === categoryId
    )?.name || "Chi phí khác";

  return (
    <div className="expense-page">
      {/* Header */}
      <div className="expense-header">
        <div className="expense-heading">
          <div className="expense-heading-icon">
            <Wallet size={27} />
          </div>

          <div>
            <h1>Quản lý chi phí</h1>
            <p>
              Theo dõi khoản đầu tư và quản lý ngân sách
              cho những sở thích bạn yêu thích.
            </p>
          </div>
        </div>

        <div className="expense-header-actions">
          <button
            type="button"
            className="expense-budget-button"
            onClick={openBudgetForm}
          >
            <Target size={17} />
            Ngân sách
          </button>

          <button
            type="button"
            className="expense-create-button"
            onClick={openCreateForm}
          >
            <Plus size={18} />
            Thêm khoản chi
          </button>
        </div>
      </div>

      {/* Chọn tháng */}
      <div className="expense-month-selector">
        <CalendarDays size={18} />
        <label htmlFor="expense-month">Tháng thống kê</label>
        <input
          id="expense-month"
          type="month"
          value={selectedMonth}
          onChange={(event) => setSelectedMonth(event.target.value)}
        />
      </div>

      {/* Tổng quan */}
      <section className="expense-summary">
        <div className="expense-summary-card">
          <div className="expense-summary-icon">
            <TrendingDown size={23} />
          </div>

          <div>
            <span>Chi phí tháng này</span>
            <strong>{formatCurrency(totalSpent)}</strong>
          </div>
        </div>

        <div className="expense-summary-card">
          <div className="expense-summary-icon">
            <PiggyBank size={23} />
          </div>

          <div>
            <span>Ngân sách tháng</span>
            <strong>
              {monthlyBudget > 0
                ? formatCurrency(monthlyBudget)
                : "Chưa thiết lập"}
            </strong>
          </div>
        </div>

        <div className="expense-summary-card">
          <div className="expense-summary-icon">
            <Receipt size={23} />
          </div>

          <div>
            <span>Số giao dịch</span>
            <strong>{monthExpenses.length}</strong>
          </div>
        </div>

        <div className="expense-summary-card">
          <div className="expense-summary-icon">
            <CircleDollarSign size={23} />
          </div>

          <div>
            <span>Tổng đầu tư từ trước đến nay</span>
            <strong>{formatCurrency(totalAllTime)}</strong>
          </div>
        </div>
      </section>

      {/* Tiến độ ngân sách */}
      <section className="expense-budget-panel">
        <div className="expense-panel-heading">
          <div>
            <h2>Ngân sách tháng</h2>
            <p>Theo dõi mức chi tiêu so với kế hoạch.</p>
          </div>

          <button
            type="button"
            className="expense-text-button"
            onClick={openBudgetForm}
          >
            {monthlyBudget > 0 ? "Điều chỉnh" : "Thiết lập ngân sách"}
          </button>
        </div>

        {monthlyBudget > 0 ? (
          <>
            <div className="expense-budget-values">
              <span>
                Đã chi: <strong>{formatCurrency(totalSpent)}</strong>
              </span>

              <span>
                {remainingBudget >= 0 ? "Còn lại: " : "Vượt ngân sách: "}
                <strong>
                  {formatCurrency(Math.abs(remainingBudget))}
                </strong>
              </span>
            </div>

            <div className="expense-budget-track">
              <div
                className={`expense-budget-fill ${
                  totalSpent > monthlyBudget ? "over-budget" : ""
                }`}
                style={{
                  width: `${budgetPercentage}%`,
                }}
              />
            </div>

            <p className="expense-budget-note">
              {Math.round((totalSpent / monthlyBudget) * 100)}% ngân sách
              đã được sử dụng.
            </p>
          </>
        ) : (
          <div className="expense-budget-empty">
            <PiggyBank size={28} />
            <span>
              Bạn chưa thiết lập ngân sách cho tháng này.
            </span>
          </div>
        )}
      </section>

      {/* Thống kê */}
      <div className="expense-analytics-grid">
        <section className="expense-analytics-panel">
          <div className="expense-panel-heading">
            <div>
              <h2>Chi phí theo danh mục</h2>
              <p>Phân bổ khoản đầu tư trong tháng.</p>
            </div>
          </div>

          {categoryStatistics.length === 0 ? (
            <p className="expense-empty-small">
              Chưa có dữ liệu chi phí trong tháng.
            </p>
          ) : (
            <div className="expense-category-list">
              {categoryStatistics.map((category) => {
                const Icon =
                  categoryIcons[category.id] || Wallet;

                return (
                  <div
                    className="expense-category-item"
                    key={category.id}
                  >
                    <div className="expense-category-info">
                      <div className="expense-category-icon">
                        <Icon size={18} />
                      </div>

                      <div>
                        <strong>{category.name}</strong>
                        <span>
                          {Math.round(category.percentage)}%
                        </span>
                      </div>
                    </div>

                    <div className="expense-category-amount">
                      {formatCurrency(category.amount)}
                    </div>

                    <div className="expense-category-track">
                      <div
                        style={{
                          width: `${category.percentage}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="expense-analytics-panel">
          <div className="expense-panel-heading">
            <div>
              <h2>Đầu tư theo sở thích</h2>
              <p>Sở thích được đầu tư nhiều nhất trong tháng.</p>
            </div>
          </div>

          {hobbyStatistics.length === 0 ? (
            <p className="expense-empty-small">
              Chưa có khoản đầu tư nào.
            </p>
          ) : (
            <div className="expense-hobby-list">
              {hobbyStatistics.map((hobby) => (
                <div
                  className="expense-hobby-item"
                  key={hobby.id}
                >
                  <div>
                    <strong>{hobby.name}</strong>
                    <span>{formatCurrency(hobby.amount)}</span>
                  </div>

                  <div className="expense-hobby-track">
                    <div
                      style={{
                        width: `${
                          totalSpent > 0
                            ? (hobby.amount / totalSpent) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>


      {/* Ngân sách theo sở thích */}
      {hobbyBudgetStatistics.length > 0 && (
        <section className="expense-budget-panel expense-hobby-budgets">
          <div className="expense-panel-heading">
            <div>
              <h2>Ngân sách theo sở thích</h2>
              <p>
                Theo dõi mức đầu tư của từng sở thích trong tháng đã chọn.
              </p>
            </div>
          </div>

          <div className="expense-hobby-budget-list">
            {hobbyBudgetStatistics.map((item) => {
              const remaining = item.budget - item.spent;

              return (
                <div
                  className="expense-hobby-budget-item"
                  key={item.hobbyId}
                >
                  <div className="expense-hobby-budget-heading">
                    <strong>{item.hobbyName}</strong>
                    <span>
                      {formatCurrency(item.spent)} / {formatCurrency(item.budget)}
                    </span>
                  </div>

                  <div className="expense-budget-track">
                    <div
                      className={`expense-budget-fill ${
                        item.spent > item.budget ? "over-budget" : ""
                      }`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>

                  <p>
                    {remaining >= 0
                      ? `Còn lại ${formatCurrency(remaining)}`
                      : `Đã vượt ${formatCurrency(Math.abs(remaining))}`}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}


      {/* Giao dịch */}
      <section className="expense-transactions">
        <div className="expense-panel-heading">
          <div>
            <h2>Lịch sử giao dịch</h2>
            <p>Quản lý những khoản chi cho sở thích.</p>
          </div>

          <span className="expense-transaction-count">
            {filteredExpenses.length} giao dịch
          </span>
        </div>

        <div className="expense-filters">
          <div className="expense-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Tìm kiếm khoản chi..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="expense-filter-select">
            <SlidersHorizontal size={16} />

            <select
              value={selectedHobby}
              onChange={(event) =>
                setSelectedHobby(event.target.value)
              }
            >
              <option value="all">Tất cả sở thích</option>

              {hobbies.map((hobby) => (
                <option key={hobby.id} value={hobby.id}>
                  {hobby.name || hobby.title}
                </option>
              ))}
            </select>
          </div>

          <select
            className="expense-category-filter"
            value={selectedCategory}
            onChange={(event) =>
              setSelectedCategory(event.target.value)
            }
          >
            <option value="all">Tất cả danh mục</option>

            {expenseCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {filteredExpenses.length === 0 ? (
          <div className="expense-empty">
            <div>
              <Receipt size={38} />
            </div>

            <h3>Chưa có giao dịch nào</h3>
            <p>
              Hãy thêm khoản chi đầu tiên để theo dõi
              chi phí đầu tư cho sở thích.
            </p>

            <button
              type="button"
              className="expense-create-button"
              onClick={openCreateForm}
            >
              <Plus size={17} />
              Thêm khoản chi
            </button>
          </div>
        ) : (
          <div className="expense-table-wrapper">
            <table className="expense-table">
              <thead>
                <tr>
                  <th>Khoản chi</th>
                  <th>Sở thích</th>
                  <th>Danh mục</th>
                  <th>Ngày</th>
                  <th>Số tiền</th>
                  <th>Thao tác</th>
                </tr>
              </thead>

              <tbody>
                {filteredExpenses.map((expense) => (
                  <tr key={expense.id}>
                    <td>
                      <div className="expense-transaction-title">
                        <strong>{expense.title}</strong>

                        {expense.note && (
                          <span>{expense.note}</span>
                        )}
                      </div>
                    </td>

                    <td>{getHobbyName(expense)}</td>

                    <td>
                      <span className="expense-category-tag">
                        {getCategoryName(expense.category)}
                      </span>
                    </td>

                    <td>{formatDate(expense.date)}</td>

                    <td className="expense-amount-cell">
                      {formatCurrency(expense.amount)}
                    </td>

                    <td>
                      <div className="expense-row-actions">
                        <button
                          type="button"
                          onClick={() => openEditForm(expense)}
                          title="Chỉnh sửa"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(expense.id)}
                          title="Xóa"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Form giao dịch */}
      {showForm && (
        <div className="expense-modal-overlay">
          <form
            className="expense-modal"
            onSubmit={handleExpenseSubmit}
          >
            <div className="expense-modal-header">
              <div>
                <span>MY HOBBY JOURNEY</span>
                <h2>
                  {editingId ? "Chỉnh sửa khoản chi" : "Thêm khoản chi"}
                </h2>
              </div>

              <button
                type="button"
                className="expense-close-button"
                onClick={closeForm}
              >
                <X size={20} />
              </button>
            </div>

            <label>
              Tên khoản chi
              <input
                type="text"
                placeholder="Ví dụ: Mua kính thiên văn..."
                value={formData.title}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    title: event.target.value,
                  })
                }
                required
              />
            </label>

            <label>
              Sở thích
              <select
                value={formData.hobbyId}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    hobbyId: event.target.value,
                  })
                }
                required
              >
                <option value="">-- Chọn sở thích --</option>

                {hobbies.map((hobby) => (
                  <option key={hobby.id} value={hobby.id}>
                    {hobby.name || hobby.title}
                  </option>
                ))}
              </select>
            </label>

            <div className="expense-form-row">
              <label>
                Danh mục
                <select
                  value={formData.category}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      category: event.target.value,
                    })
                  }
                >
                  {expenseCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Ngày chi
                <input
                  type="date"
                  value={formData.date}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      date: event.target.value,
                    })
                  }
                  required
                />
              </label>
            </div>

            <label>
              Số tiền (VNĐ)
              <input
                type="number"
                min="1"
                step="1"
                placeholder="Nhập số tiền..."
                value={formData.amount}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    amount: event.target.value,
                  })
                }
                required
              />
            </label>

            <label>
              Ghi chú
              <textarea
                rows="3"
                placeholder="Thông tin bổ sung về khoản chi..."
                value={formData.note}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    note: event.target.value,
                  })
                }
              />
            </label>

            <div className="expense-modal-actions">
              <button
                type="button"
                className="expense-cancel-button"
                onClick={closeForm}
              >
                Hủy
              </button>

              <button
                type="submit"
                className="expense-save-button"
              >
                {editingId ? "Lưu thay đổi" : "Lưu khoản chi"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Form ngân sách */}
      {showBudgetForm && (
        <div className="expense-modal-overlay">
          <form
            className="expense-modal"
            onSubmit={handleBudgetSubmit}
          >
            <div className="expense-modal-header">
              <div>
                <span>MY HOBBY JOURNEY</span>
                <h2>Thiết lập ngân sách</h2>
              </div>

              <button
                type="button"
                className="expense-close-button"
                onClick={() => setShowBudgetForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <label>
              Loại ngân sách
              <select
                value={budgetForm.type}
                onChange={(event) =>
                  setBudgetForm({
                    ...budgetForm,
                    type: event.target.value,
                  })
                }
              >
                <option value="monthly">Ngân sách chung theo tháng</option>
                <option value="hobby">Ngân sách theo sở thích</option>
              </select>
            </label>

            {budgetForm.type === "hobby" && (
              <label>
                Sở thích
                <select
                  value={budgetForm.hobbyId}
                  onChange={(event) =>
                    setBudgetForm({
                      ...budgetForm,
                      hobbyId: event.target.value,
                    })
                  }
                  required
                >
                  <option value="">-- Chọn sở thích --</option>

                  {hobbies.map((hobby) => (
                    <option key={hobby.id} value={hobby.id}>
                      {hobby.name || hobby.title}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label>
              Ngân sách (VNĐ)
              <input
                type="number"
                min="1"
                step="1"
                placeholder="Nhập ngân sách..."
                value={budgetForm.amount}
                onChange={(event) =>
                  setBudgetForm({
                    ...budgetForm,
                    amount: event.target.value,
                  })
                }
                required
              />
            </label>

            <div className="expense-modal-actions">
              <button
                type="button"
                className="expense-cancel-button"
                onClick={() => setShowBudgetForm(false)}
              >
                Hủy
              </button>

              <button
                type="submit"
                className="expense-save-button"
              >
                Lưu ngân sách
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default Expense;
