
import {
  LayoutDashboard,
  CreditCard,
  CalendarDays,
  ChartNoAxesColumn,
  Plus,
  Bell,
  Search,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  LogOut,
  X,
  Palette,
  TrendingUp,
} from "lucide-react";

import { useEffect, useState } from "react";
import "./App.css";
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const API = `${BASE_URL}/subscriptions`;

const emptyForm = {
  name: "",
  category: "Entertainment",
  amount: "",
  cycle: "Monthly",
  date: "",
};

function formatDate(date) {
  if (!date) return "";
  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year}`;
}

function convertDate(date) {
  const match = date.match(
    /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/(\d{4})$/
  );

  if (!match) return null;

  const [, day, month, year] = match;
  const parsed = new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  );

  if (
    parsed.getFullYear() !== Number(year) ||
    parsed.getMonth() !== Number(month) - 1 ||
    parsed.getDate() !== Number(day)
  ) {
    return null;
  }

  return `${year}-${month}-${day}`;
}

function App() {
  const [subscriptions, setSubscriptions] = useState([]);

  const [token, setToken] = useState(
    () => localStorage.getItem("trackwise_token") || ""
  );

  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [activePage, setActivePage] = useState("Overview");
  const [theme, setTheme] = useState("light");
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  });

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    async function loadAccount() {
      try {
        const response = await fetch(
         `${BASE_URL}/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Session expired.");
        }

        const account = await response.json();
        setUser(account);
        await fetchSubscriptions(token);
      } catch {
        localStorage.removeItem("trackwise_token");
        setToken("");
        setUser(null);
        setSubscriptions([]);
        setLoading(false);
      }
    }

    loadAccount();
  }, [token]);

  async function fetchSubscriptions(authToken) {
    try {
      setLoading(true);

      const response = await fetch(API, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (!response.ok) {
        throw new Error("Could not load subscriptions.");
      }

      const data = await response.json();
      setSubscriptions(data);
      setError("");
    } catch {
      setError("Could not load your subscriptions.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();

    try {
      setAuthLoading(true);
      setError("");

      const endpoint =
        authMode === "login" ? "login" : "register";

      const response = await fetch(
      `${BASE_URL}/auth/${endpoint}`  ,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: authEmail,
            password: authPassword,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Authentication failed."
        );
      }

      localStorage.setItem("trackwise_token", result.token);
      setUser(result.user);
      setToken(result.token);
      setAuthPassword("");
    } catch (err) {
      setError(err.message);
    } finally {
      setAuthLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("trackwise_token");
    setToken("");
    setUser(null);
    setSubscriptions([]);
    setActivePage("Overview");
    setAuthMode("login");
    setAuthEmail("");
    setAuthPassword("");
    setError("");
    setLoading(false);
    setShowForm(false);
  }

  const monthlyTotal = subscriptions.reduce(
    (sum, item) =>
      sum +
      (item.cycle === "Yearly"
        ? Number(item.amount) / 12
        : Number(item.amount)),
    0
  );

  const upcomingRenewals = subscriptions.filter((item) => {
    const [year, month, day] = item.date.split("-").map(Number);
    const renewalDate = new Date(year, month - 1, day);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const daysUntil = Math.ceil(
      (renewalDate - today) / (1000 * 60 * 60 * 24)
    );

    return daysUntil >= 0 && daysUntil <= 7;
  });

  const reminderCount = upcomingRenewals.length;

  const calendarYear = calendarMonth.getFullYear();
  const calendarMonthIndex = calendarMonth.getMonth();

  const firstDay = new Date(
    calendarYear,
    calendarMonthIndex,
    1
  ).getDay();

  const daysInMonth = new Date(
    calendarYear,
    calendarMonthIndex + 1,
    0
  ).getDate();

  const calendarCells = Array.from(
    { length: firstDay + daysInMonth },
    (_, index) => (index < firstDay ? null : index - firstDay + 1)
  );

  const selectedDateSubscriptions = subscriptions.filter(
    (item) => item.date === selectedDate
  );

  const filtered = subscriptions.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  }

  function openEditForm(item) {
    setEditingId(item.id);

    setForm({
      name: item.name,
      category: item.category,
      amount: String(item.amount),
      cycle: item.cycle,
      date: formatDate(item.date),
    });

    setError("");
    setShowForm(true);
  }

  async function saveSubscription(e) {
    e.preventDefault();

    try {
      const isEditing = editingId !== null;
      const convertedDate = convertDate(form.date);

      if (!convertedDate) {
        setError(
          "Please enter a valid date in DD/MM/YYYY format."
        );
        return;
      }

      const updatedForm = {
        ...form,
        amount: Number(form.amount),
        date: convertedDate,
      };

      const response = await fetch(
        isEditing ? `${API}/${editingId}` : API,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(updatedForm),
        }
      );

      if (!response.ok) {
        throw new Error("Could not save subscription.");
      }

      const savedItem = await response.json();

      if (isEditing) {
        setSubscriptions((previous) =>
          previous.map((item) =>
            item.id === editingId ? savedItem : item
          )
        );
      } else {
        setSubscriptions((previous) => [
          ...previous,
          savedItem,
        ]);
      }

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteSubscription(id) {
    if (
      !window.confirm(
        "Are you sure you want to delete this subscription?"
      )
    ) {
      return;
    }

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Could not delete subscription.");
      }

      setSubscriptions((previous) =>
        previous.filter((item) => item.id !== id)
      );

      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-logo">
            <span className="brand-icon">T</span>
            TrackWise
          </div>

          <h1>
            {authMode === "login"
              ? "Welcome back"
              : "Create your account"}
          </h1>

          <p className="auth-description">
            {authMode === "login"
              ? "Sign in to manage your subscriptions."
              : "Start tracking your subscriptions today."}
          </p>

          {error && <p className="auth-error">{error}</p>}

          <form className="auth-form" onSubmit={handleAuthSubmit}>
            <label>Email address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="At least 8 characters"
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              minLength={8}
              required
            />

            <button
              type="submit"
              className="auth-submit"
              disabled={authLoading}
            >
              {authLoading
                ? "Please wait..."
                : authMode === "login"
                ? "Log in"
                : "Create account"}
            </button>
          </form>

          <p className="auth-switch">
            {authMode === "login"
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              type="button"
              onClick={() => {
                setAuthMode(
                  authMode === "login" ? "register" : "login"
                );
                setError("");
              }}
            >
              {authMode === "login"
                ? "Create account"
                : "Log in"}
            </button>
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="auth-page">
        <p>Checking your account...</p>
      </div>
    );
  }

  const navigation = [
    { name: "Overview", label: "Overview", icon: LayoutDashboard },
    { name: "Subscriptions", label: "Subscriptions", icon: CreditCard },
    { name: "Calendar", label: "Renewal Calendar", icon: CalendarDays },
    { name: "Analytics", label: "Analytics", icon: ChartNoAxesColumn },
  ];

  return (
    <div className={`app-shell theme-${theme}`}>
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">T</span>
          <span>TrackWise</span>
        </div>

        <p className="nav-label">WORKSPACE</p>

        <div className="sidebar-menu">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => setActivePage(item.name)}
              >
                <span className="nav-icon">
                  <Icon size={20} strokeWidth={1.8} />
                </span>
                <span className="nav-text">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="theme-selector">
          <label>
            <Palette size={15} />
            Appearance
          </label>

          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="lavender">Lavender</option>
            <option value="mint">Mint</option>
          </select>
        </div>

        <div className="sidebar-bottom">
          <div className="profile-avatar">
            {(user.email?.[0] || "U").toUpperCase()}
          </div>

          <div className="account-info">
            <strong>{user.email}</strong>
            <small>Signed in</small>
            <button className="logout-button" onClick={handleLogout}>
              <LogOut size={14} />
              Log out
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-title">
            <span className="breadcrumb">Workspace</span>
            <span className="breadcrumb-divider">/</span>
            <strong>{activePage}</strong>
          </div>

          <button className="add-button" onClick={openAddForm}>
            <Plus size={18} />
            Add subscription
          </button>
        </header>

        {error && <p className="error-message">{error}</p>}

        {loading ? (
          <div className="loading-state">Loading your subscriptions...</div>
        ) : (
          <>
            {activePage === "Overview" && (
              <>
                <section className="welcome">
                  <div className="welcome-content">
                    <p className="eyebrow">YOUR FINANCIAL OVERVIEW</p>
                    <h1>
                      Stay on top of
                      <br />
                      your subscriptions.
                    </h1>

                    <button
                      className="reminder-message"
                      onClick={() => setActivePage("Subscriptions")}
                    >
                      <Bell size={16} />
                      You have {reminderCount} upcoming renewal reminders.
                    </button>

                    <p className="welcome-text">
                      One place to track every renewal, payment and subscription.
                    </p>
                  </div>

                  <div className="welcome-art">
                    <div className="art-circle">
                      <TrendingUp size={48} />
                    </div>
                  </div>
                </section>

                <section className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-top">
                      <span>Monthly spending</span>
                      <span className="stat-icon purple">
                        <CreditCard size={19} />
                      </span>
                    </div>
                    <h2>₹{Math.round(monthlyTotal).toLocaleString("en-IN")}</h2>
                    <small>Estimated monthly cost</small>
                  </div>

                  <div className="stat-card">
                    <div className="stat-top">
                      <span>Active subscriptions</span>
                      <span className="stat-icon blue">
                        <LayoutDashboard size={19} />
                      </span>
                    </div>
                    <h2>{subscriptions.length}</h2>
                    <small>Currently being tracked</small>
                  </div>

                  <div className="stat-card">
                    <div className="stat-top">
                      <span>Yearly projection</span>
                      <span className="stat-icon green">
                        <TrendingUp size={19} />
                      </span>
                    </div>
                    <h2>
                      ₹{Math.round(monthlyTotal * 12).toLocaleString("en-IN")}
                    </h2>
                    <small>Estimated annual cost</small>
                  </div>
                </section>

                <section className="simple-card">
                  <div className="card-heading">
                    <div>
                      <h2><Bell size={19} /> Upcoming renewals</h2>
                      <p>Payments due within the next 7 days.</p>
                    </div>
                    <span className="count-pill">{reminderCount}</span>
                  </div>

                  {upcomingRenewals.length > 0 ? (
                    upcomingRenewals.map((item) => (
                      <div className="calendar-row" key={item.id}>
                        <div className="subscription-info">
                          <strong>{item.name}</strong>
                          <small>{formatDate(item.date)}</small>
                        </div>
                        <strong>₹{Number(item.amount).toLocaleString("en-IN")}</strong>
                      </div>
                    ))
                  ) : (
                    <p className="empty-message">
                      No renewals due in the next 7 days.
                    </p>
                  )}
                </section>

                <section className="section-heading">
                  <div>
                    <h2>Recent subscriptions</h2>
                    <p>Your tracked recurring payments</p>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => {
                      setActivePage("Subscriptions");
                      setSelectedCategory("All");
                      setSearch("");
                    }}
                  >
                    View all <ChevronRight size={16} />
                  </button>
                </section>

                <SubscriptionTable
                  items={subscriptions.slice(0, 4)}
                  onDelete={deleteSubscription}
                  onEdit={openEditForm}
                />
              </>
            )}

            {activePage === "Subscriptions" && (
              <>
                <section className="page-heading">
                  <p className="eyebrow">YOUR COLLECTION</p>
                  <h1>Subscriptions</h1>
                  <p>Manage all your recurring payments in one place.</p>
                </section>

                <div className="filter-container">
                  <div className="search-wrapper">
                    <Search size={18} />
                    <input
                      className="search-box"
                      placeholder="Search subscriptions..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>

                  <select
                    className="category-filter"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    <option value="All">All Categories</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Education">Education</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <SubscriptionTable
                  items={filtered.filter(
                    (item) =>
                      selectedCategory === "All" ||
                      item.category === selectedCategory
                  )}
                  onDelete={deleteSubscription}
                  onEdit={openEditForm}
                />
              </>
            )}

            {activePage === "Calendar" && (
              <>
                <section className="page-heading">
                  <p className="eyebrow">PAYMENT SCHEDULE</p>
                  <h1>Renewal calendar</h1>
                  <p>Keep an eye on your upcoming payments.</p>
                </section>

                <div className="simple-card calendar-card">
                  <div className="calendar-navigation">
                    <button
                      type="button"
                      className="calendar-arrow"
                      onClick={() =>
                        setCalendarMonth(
                          new Date(calendarYear, calendarMonthIndex - 1, 1)
                        )
                      }
                    >
                      <ChevronLeft size={19} />
                    </button>

                    <h2>
                      {calendarMonth.toLocaleDateString("en-IN", {
                        month: "long",
                        year: "numeric",
                      })}
                    </h2>

                    <button
                      type="button"
                      className="calendar-arrow"
                      onClick={() =>
                        setCalendarMonth(
                          new Date(calendarYear, calendarMonthIndex + 1, 1)
                        )
                      }
                    >
                      <ChevronRight size={19} />
                    </button>
                  </div>

                  <div className="calendar-grid">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                      (day) => (
                        <strong className="calendar-weekday" key={day}>
                          {day}
                        </strong>
                      )
                    )}

                    {calendarCells.map((day, index) => {
                      if (day === null) {
                        return <div className="calendar-empty" key={`empty-${index}`} />;
                      }

                      const dateKey =
                        `${calendarYear}-${String(calendarMonthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

                      const hasRenewal = subscriptions.some(
                        (item) => item.date === dateKey
                      );

                      const isSelected = selectedDate === dateKey;

                      return (
                        <button
                          type="button"
                          className={`calendar-day ${hasRenewal ? "has-renewal" : ""} ${isSelected ? "selected" : ""}`}
                          key={dateKey}
                          onClick={() => setSelectedDate(dateKey)}
                        >
                          <span>{day}</span>
                          {hasRenewal && <i />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="calendar-legend">
                    <span><i /> Renewal date</span>
                    <span><b /> Selected date</span>
                  </div>
                </div>

                <div className="simple-card">
                  <div className="card-heading">
                    <div>
                      <h2>Payments on {formatDate(selectedDate)}</h2>
                      <p>Subscriptions scheduled for this date.</p>
                    </div>
                  </div>

                  {selectedDateSubscriptions.length > 0 ? (
                    selectedDateSubscriptions.map((item) => (
                      <div className="calendar-row" key={item.id}>
                        <div className="subscription-info">
                          <strong>{item.name}</strong>
                          <small>{item.category}</small>
                        </div>
                        <strong>
                          ₹{Number(item.amount).toLocaleString("en-IN")}
                        </strong>
                      </div>
                    ))
                  ) : (
                    <p className="empty-message">
                      No subscriptions due on this date.
                    </p>
                  )}

                  <div className="calendar-total">
                    <span>Total payments</span>
                    <strong>
                      ₹
                      {selectedDateSubscriptions
                        .reduce((sum, item) => sum + Number(item.amount), 0)
                        .toLocaleString("en-IN")}
                    </strong>
                  </div>
                </div>
              </>
            )}

            {activePage === "Analytics" && (
              <>
                <section className="page-heading">
                  <p className="eyebrow">YOUR SPENDING INSIGHTS</p>
                  <h1>Spending analytics</h1>
                  <p>A clearer picture of your recurring expenses.</p>
                </section>

                <section className="stats-grid analytics-stats">
                  <div className="stat-card">
                    <div className="stat-top">
                      <span>Monthly estimate</span>
                      <span className="stat-icon purple">
                        <CreditCard size={19} />
                      </span>
                    </div>
                    <h2>₹{Math.round(monthlyTotal).toLocaleString("en-IN")}</h2>
                  </div>

                  <div className="stat-card">
                    <div className="stat-top">
                      <span>Annual estimate</span>
                      <span className="stat-icon green">
                        <TrendingUp size={19} />
                      </span>
                    </div>
                    <h2>
                      ₹{Math.round(monthlyTotal * 12).toLocaleString("en-IN")}
                    </h2>
                  </div>
                </section>

                <div className="simple-card">
                  <div className="card-heading">
                    <div>
                      <h2>Spending by subscription</h2>
                      <p>Compare the cost of your recurring payments.</p>
                    </div>
                  </div>

                  {subscriptions.length > 0 ? (
                    subscriptions.map((item) => {
                      const highest = Math.max(
                        ...subscriptions.map((s) => Number(s.amount)),
                        1
                      );

                      return (
                        <div className="bar-row" key={item.id}>
                          <span>{item.name}</span>
                          <div className="bar-track">
                            <div
                              className="bar-fill"
                              style={{
                                width: `${Math.min(100, (Number(item.amount) / highest) * 100)}%`,
                              }}
                            />
                          </div>
                          <strong>
                            ₹{Number(item.amount).toLocaleString("en-IN")}
                          </strong>
                        </div>
                      );
                    })
                  ) : (
                    <p className="empty-message">
                      Add subscriptions to see your spending analytics.
                    </p>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </main>

      {showForm && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={saveSubscription}>
            <button
              type="button"
              className="close-button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
                setForm(emptyForm);
                setError("");
              }}
            >
              <X size={20} />
            </button>

            <p className="eyebrow">SUBSCRIPTION DETAILS</p>
            <h2>
              {editingId !== null
                ? "Edit subscription"
                : "Add subscription"}
            </h2>
            <p className="modal-description">
              {editingId !== null
                ? "Update your subscription details."
                : "Enter the details of your recurring payment."}
            </p>

            <label>Subscription name</label>
            <input
              required
              placeholder="e.g. Netflix"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />

            <label>Category</label>
            <select
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value })
              }
            >
              {[
                "Entertainment",
                "Music",
                "Shopping",
                "Storage",
                "Education",
                "Utilities",
                "Other",
              ].map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>

            <label>Amount (₹)</label>
            <input
              required
              type="number"
              min="1"
              placeholder="Enter amount"
              value={form.amount}
              onChange={(e) =>
                setForm({ ...form, amount: e.target.value })
              }
            />

            <label>Billing cycle</label>
            <select
              value={form.cycle}
              onChange={(e) =>
                setForm({ ...form, cycle: e.target.value })
              }
            >
              <option>Monthly</option>
              <option>Yearly</option>
            </select>

            <label>Next renewal date</label>
            <input
              type="text"
              placeholder="DD/MM/YYYY"
              value={form.date}
              onChange={(e) =>
                setForm({ ...form, date: e.target.value })
              }
              pattern="(0[1-9]|[12][0-9]|3[01])/(0[1-9]|1[0-2])/[0-9]{4}"
              title="Enter date in DD/MM/YYYY format"
              required
            />

            <button className="add-button submit-button" type="submit">
              {editingId !== null ? "Save changes" : "Save subscription"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function SubscriptionTable({ items, onDelete, onEdit }) {
  return (
    <div className="table-card">
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>SUBSCRIPTION</th>
              <th>CATEGORY</th>
              <th>AMOUNT</th>
              <th>BILLING</th>
              <th>NEXT RENEWAL</th>
              <th>ACTIONS</th>
            </tr>
          </thead>

          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>
                  <div className="subscription-info table-subscription">
                    <span className="service-dot" />
                    <strong>{item.name}</strong>
                  </div>
                </td>

                <td>{item.category}</td>

                <td>
                  <strong>
                    ₹{Number(item.amount).toLocaleString("en-IN")}
                  </strong>
                </td>

                <td>
                  <span className="billing-pill">{item.cycle}</span>
                </td>

                <td>{formatDate(item.date)}</td>

                <td>
                  <div className="table-actions">
                    <button
                      type="button"
                      className="edit-button"
                      onClick={() => onEdit(item)}
                      title="Edit subscription"
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => onDelete(item.id)}
                      title="Delete subscription"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {items.length === 0 && (
              <tr>
                <td colSpan="6" className="no-results">
                  No subscriptions found. Add your first one!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;
