import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, Download, Search, ArrowUpRight, ArrowDownRight, X } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import api from "../../api/axios";
import PageHeader from "../../components/ui/PageHeader";

export interface TransactionItem {
  _id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  description: string;
  paymentMethod: string;
  date: string;
}

const CATEGORIES = [
  "Salary",
  "Freelance",
  "Food & Dining",
  "Groceries",
  "Rent & Utilities",
  "Transport",
  "Shopping",
  "Entertainment",
  "Healthcare",
  "Investment",
  "Other",
];

export default function Transactions() {
  const [searchParams] = useSearchParams();
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "income" | "expense">("all");
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food & Dining");
  const [description, setDescription] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [submitting, setSubmitting] = useState(false);

  const fetchTransactions = async () => {
    try {
      const res = await api.get("/transactions");
      setTransactions(res.data.transactions || []);
    } catch (err) {
      console.error("Failed to fetch transactions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null) setSearchQuery(q);
  }, [searchParams]);

  const resetForm = () => {
    setEditingId(null);
    setType("expense");
    setAmount("");
    setCategory("Food & Dining");
    setDescription("");
    setPaymentMethod("UPI");
    setDate(new Date().toISOString().split("T")[0]);
  };

  const startEdit = (tx: TransactionItem) => {
    setEditingId(tx._id);
    setType(tx.type);
    setAmount(String(tx.amount));
    setCategory(tx.category);
    setDescription(tx.description || "");
    setPaymentMethod(tx.paymentMethod || "UPI");
    setDate(new Date(tx.date).toISOString().split("T")[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;
    setSubmitting(true);
    try {
      const payload = {
        type,
        amount: Number(amount),
        category,
        description,
        paymentMethod,
        date,
      };
      if (editingId) {
        await api.put(`/transactions/${editingId}`, payload);
      } else {
        await api.post("/transactions", payload);
      }
      resetForm();
      await fetchTransactions();
    } catch (err) {
      console.error("Save failed:", err);
      alert("Could not save transaction.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/transactions/${id}`);
      setTransactions((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const filtered = transactions.filter((t) => {
    const matchesType = filter === "all" ? true : t.type === filter;
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      !q ||
      t.category.toLowerCase().includes(q) ||
      (t.description || "").toLowerCase().includes(q) ||
      (t.paymentMethod || "").toLowerCase().includes(q);
    return matchesType && matchesQuery;
  });

  const exportCSV = () => {
    const headers = ["Date", "Type", "Category", "Description", "Payment Method", "Amount"];
    const rows = filtered.map((t) => [
      new Date(t.date).toISOString().split("T")[0],
      t.type,
      `"${t.category}"`,
      `"${(t.description || "").replace(/"/g, '""')}"`,
      `"${t.paymentMethod}"`,
      t.amount,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `finsight-transactions-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Transactions"
        subtitle="Record, edit, search, and export your financial ledger."
      />

      {/* Add / Edit Transaction Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {editingId ? "Edit Transaction" : "Add Transaction"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              <X size={14} /> Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
          <select
            value={type}
            onChange={(e) => setType(e.target.value as "income" | "expense")}
            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600"
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>

          <input
            type="number"
            step="0.01"
            min="0.01"
            required
            placeholder="Amount (₹)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600"
          />

          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600"
          >
            <option value="UPI">UPI</option>
            <option value="Card">Card</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Cash">Cash</option>
          </select>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600"
          />

          <button
            type="submit"
            disabled={submitting}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus size={18} />
            {submitting ? "Saving..." : editingId ? "Update" : "Add"}
          </button>
        </div>
      </form>

      {/* Transactions Table */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              Ledger ({filtered.length})
            </h2>
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={15}
              />
              <input
                type="text"
                placeholder="Filter by keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["all", "income", "expense"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`rounded-xl px-4 py-1.5 text-sm font-medium capitalize transition ${
                  filter === tab
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab}
              </button>
            ))}

            <button
              onClick={exportCSV}
              disabled={filtered.length === 0}
              className="ml-2 flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
            >
              <Download size={15} />
              Export CSV
            </button>
          </div>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-400">Loading transactions...</p>
        ) : filtered.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">
            No matching transactions found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500">
                  <th className="pb-3 font-medium">Category</th>
                  <th className="pb-3 font-medium">Description</th>
                  <th className="pb-3 font-medium">Method</th>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 text-right font-medium">Amount</th>
                  <th className="pb-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((tx) => (
                  <tr key={tx._id} className="hover:bg-slate-50">
                    <td className="py-3.5 font-medium text-slate-900">
                      <span className="inline-flex items-center gap-2">
                        {tx.type === "income" ? (
                          <ArrowUpRight className="text-emerald-500" size={16} />
                        ) : (
                          <ArrowDownRight className="text-rose-500" size={16} />
                        )}
                        {tx.category}
                      </span>
                    </td>
                    <td className="py-3.5 text-slate-600">{tx.description || "—"}</td>
                    <td className="py-3.5 text-slate-500">{tx.paymentMethod}</td>
                    <td className="py-3.5 text-slate-500">
                      {new Date(tx.date).toLocaleDateString()}
                    </td>
                    <td
                      className={`py-3.5 text-right font-semibold ${
                        tx.type === "income" ? "text-emerald-600" : "text-rose-600"
                      }`}
                    >
                      {tx.type === "income" ? "+" : "-"}₹{tx.amount.toLocaleString()}
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => startEdit(tx)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(tx._id)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
