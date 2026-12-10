import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Sparkles, Send, AlertTriangle, Activity } from "lucide-react";
import api from "../../api/axios";
import PageHeader from "../../components/ui/PageHeader";
import SummaryCard from "../../components/cards/SummaryCard";
import type { TransactionItem } from "../transactions/Transactions";

interface IntelligenceResponse {
  metrics: {
    totalIncome: number;
    totalExpenses: number;
    netBalance: number;
    savingsRate: number;
    healthScore: number;
    dailyBurnRate: number;
    projected30DaySpend: number;
  };
  categoryBreakdown: Array<{ name: string; value: number }>;
  anomalies: Array<{
    id: string;
    category: string;
    description: string;
    amount: number;
    zScore: number;
  }>;
  insights: string[];
}

const PIE_COLORS = ["#2563eb", "#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899"];

export default function Dashboard() {
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [intel, setIntel] = useState<IntelligenceResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const [question, setQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    const loadAll = async () => {
      try {
        const [txRes, intelRes] = await Promise.all([
          api.get("/transactions"),
          api.get("/analytics/insights"),
        ]);
        setTransactions(txRes.data.transactions || []);
        setIntel(intelRes.data);
      } catch (err) {
        console.error("Failed to load dashboard:", err);
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, []);

  const handleAskAI = async (e: React.FormEvent, preset?: string) => {
    e.preventDefault();
    const q = preset || question;
    if (!q.trim()) return;
    setAsking(true);
    if (preset) setQuestion(preset);
    try {
      const res = await api.post("/analytics/ask", { question: q });
      setAiAnswer(res.data.answer);
    } catch {
      setAiAnswer("Unable to analyze query right now.");
    } finally {
      setAsking(false);
    }
  };

  const metrics = intel?.metrics || {
    totalIncome: 0,
    totalExpenses: 0,
    netBalance: 0,
    savingsRate: 0,
    healthScore: 50,
    dailyBurnRate: 0,
    projected30DaySpend: 0,
  };

  const categoryComparison = (() => {
    const map: Record<string, { category: string; income: number; expense: number }> = {};
    transactions.forEach((tx) => {
      if (!map[tx.category]) map[tx.category] = { category: tx.category, income: 0, expense: 0 };
      if (tx.type === "income") map[tx.category].income += tx.amount;
      else map[tx.category].expense += tx.amount;
    });
    return Object.values(map);
  })();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Financial Overview"
        subtitle="Real-time cash flow, quantitative risk scoring, and ledger intelligence."
      />

      {/* Top KPI Row */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Balance"
          value={`₹${metrics.netBalance.toLocaleString()}`}
          percentage={`Burn: ₹${metrics.dailyBurnRate.toLocaleString()}/day`}
          positive={metrics.netBalance >= 0}
        />

        <SummaryCard
          title="Total Income"
          value={`₹${metrics.totalIncome.toLocaleString()}`}
          percentage={`${transactions.filter((t) => t.type === "income").length} inflows`}
        />

        <SummaryCard
          title="Total Expenses"
          value={`₹${metrics.totalExpenses.toLocaleString()}`}
          percentage={`30d est: ₹${metrics.projected30DaySpend.toLocaleString()}`}
          positive={false}
        />

        <SummaryCard
          title="Financial Health Score"
          value={`${metrics.healthScore}/100`}
          percentage={`Savings: ${metrics.savingsRate}%`}
          positive={metrics.healthScore >= 65}
        />
      </div>

      {/* FinSight AI Quantitative Advisor + Interactive Q&A */}
      <div className="rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-blue-700">
            <Sparkles size={20} />
            <h2 className="text-lg font-bold">FinSight Quantitative AI Advisor</h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-blue-700 shadow-xs">
            <Activity size={13} /> Z-Score Anomaly Engine
          </span>
        </div>

        <ul className="space-y-2 text-sm text-slate-700">
          {(intel?.insights || []).map((tip, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>

        {/* Interactive Ledger Q&A */}
        <div className="mt-5 border-t border-blue-100 pt-4">
          <form onSubmit={(e) => handleAskAI(e)} className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              placeholder='Ask about your finances (e.g., "Where can I cut costs?" or "UPI spending")...'
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="flex-1 rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-600"
            />
            <button
              type="submit"
              disabled={asking}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              <Send size={15} />
              {asking ? "Analyzing..." : "Ask FinSight"}
            </button>
          </form>

          <div className="mt-2.5 flex flex-wrap gap-2">
            {[
              "Where can I cut spending?",
              "How much did I spend via UPI?",
              "Give me a full cash-flow summary",
            ].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={(e) => handleAskAI(e, prompt)}
                className="rounded-lg bg-white/80 px-3 py-1 text-xs font-medium text-blue-700 transition hover:bg-white"
              >
                {prompt}
              </button>
            ))}
          </div>

          {aiAnswer && (
            <div className="mt-3 rounded-2xl border border-blue-200 bg-white p-4 text-sm text-slate-800 shadow-xs">
              <span className="font-semibold text-blue-600">FinSight Response: </span>
              {aiAnswer}
            </div>
          )}
        </div>
      </div>

      {/* Charts Row: Bar Chart + Expense Share Donut */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm">
          <h2 className="mb-6 text-xl font-bold text-slate-900">
            Cash Flow by Category
          </h2>

          {loading ? (
            <div className="flex h-72 items-center justify-center text-slate-400">
              Loading chart...
            </div>
          ) : categoryComparison.length === 0 ? (
            <div className="flex h-72 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-400">
              Add transactions to visualize category trends
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={290}>
              <BarChart data={categoryComparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="category" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" name="Expense" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm">
          <h2 className="mb-4 text-xl font-bold text-slate-900">
            Expense Share
          </h2>

          {!intel || intel.categoryBreakdown.length === 0 ? (
            <div className="flex h-72 items-center justify-center text-sm text-slate-400">
              No expense data yet
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>
                  <Pie
                    data={intel.categoryBreakdown}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                  >
                    {intel.categoryBreakdown.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: any) => `₹${Number(v).toLocaleString()}`} />
                </PieChart>
              </ResponsiveContainer>

              <div className="mt-2 space-y-1.5">
                {intel.categoryBreakdown.slice(0, 4).map((item, idx) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-600">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                      />
                      {item.name}
                    </span>
                    <span className="font-semibold text-slate-900">
                      ₹{item.value.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom Row: Recent Activity + Statistical Anomalies */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm">
          <h2 className="mb-6 text-xl font-bold text-slate-900">Recent Activity</h2>
          {transactions.length === 0 ? (
            <p className="text-sm text-slate-400">No recent transactions yet.</p>
          ) : (
            <div className="space-y-4">
              {transactions.slice(0, 5).map((tx) => (
                <div
                  key={tx._id}
                  className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-none"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {tx.description || tx.category}
                    </p>
                    <p className="text-xs text-slate-400">
                      {tx.category} • {tx.paymentMethod} • {new Date(tx.date).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-bold ${
                      tx.type === "income" ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {tx.type === "income" ? "+" : "-"}₹{tx.amount.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-2">
            <AlertTriangle className="text-amber-500" size={20} />
            <h2 className="text-xl font-bold text-slate-900">Spending Anomalies</h2>
          </div>

          {!intel || intel.anomalies.length === 0 ? (
            <p className="text-sm text-slate-500">
              No statistical outliers detected ($Z \ge 1.4$). Your expense sizes are consistent.
            </p>
          ) : (
            <div className="space-y-3">
              {intel.anomalies.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50/60 p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{a.description}</p>
                    <p className="text-xs text-slate-500">
                      {a.category} • Z-Score: +{a.zScore}σ above mean
                    </p>
                  </div>
                  <span className="text-sm font-bold text-amber-700">
                    ₹{a.amount.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
