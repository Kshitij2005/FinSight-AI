import { useEffect, useState } from "react";
import { Plus, Trash2, AlertTriangle, CheckCircle2 } from "lucide-react";
import api from "../../api/axios";
import PageHeader from "../../components/ui/PageHeader";

interface BudgetItem {
  _id: string;
  category: string;
  limit: number;
  spent: number;
  remaining: number;
  percentage: number;
  status: "on_track" | "warning" | "exceeded";
}

const EXPENSE_CATEGORIES = [
  "Food & Dining",
  "Groceries",
  "Rent & Utilities",
  "Transport",
  "Shopping",
  "Entertainment",
  "Healthcare",
  "Other",
];

export default function Budget() {
  const [budgets, setBudgets] = useState<BudgetItem[]>([]);
  const [category, setCategory] = useState("Food & Dining");
  const [limit, setLimit] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadBudgets = async () => {
    try {
      const res = await api.get("/budgets");
      setBudgets(res.data.budgets || []);
    } catch (err) {
      console.error("Failed to fetch budgets:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBudgets();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!limit || Number(limit) <= 0) return;
    setSaving(true);
    try {
      await api.post("/budgets", { category, limit: Number(limit) });
      setLimit("");
      await loadBudgets();
    } catch (err) {
      console.error("Failed to save budget:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/budgets/${id}`);
      setBudgets((prev) => prev.filter((b) => b._id !== id));
    } catch (err) {
      console.error("Failed to delete budget:", err);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Category Budgets"
        subtitle="Set monthly spending caps and monitor real-time utilization."
      />

      <form
        onSubmit={handleSave}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          Set or Update Category Limit
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
          >
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="1"
            step="1"
            required
            placeholder="Monthly Limit (₹)"
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
          />

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus size={18} />
            {saving ? "Saving..." : "Save Budget"}
          </button>
        </div>
      </form>

      {loading ? (
        <p className="py-10 text-center text-sm text-slate-400">Loading budgets...</p>
      ) : budgets.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-400 shadow-sm">
          No category budgets configured yet. Create one above to track spending limits!
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {budgets.map((b) => {
            const barColor =
              b.status === "exceeded"
                ? "bg-rose-600"
                : b.status === "warning"
                ? "bg-amber-500"
                : "bg-emerald-500";
            const cappedWidth = Math.min(100, b.percentage);

            return (
              <div
                key={b._id}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{b.category}</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      ₹{b.spent.toLocaleString()} spent of ₹{b.limit.toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {b.status === "exceeded" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600">
                        <AlertTriangle size={14} /> Over by ₹{Math.abs(b.remaining).toLocaleString()}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">
                        <CheckCircle2 size={14} /> ₹{b.remaining.toLocaleString()} left
                      </span>
                    )}

                    <button
                      onClick={() => handleDelete(b._id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete budget"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="mt-5">
                  <div className="mb-1.5 flex justify-between text-xs font-medium text-slate-600">
                    <span>Utilization</span>
                    <span>{b.percentage}%</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${barColor}`}
                      style={{ width: `${cappedWidth}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
