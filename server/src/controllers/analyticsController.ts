import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware.js";
import Transaction from "../models/Transaction.js";

export const getFinancialIntelligence = async (req: AuthRequest, res: Response) => {
  try {
    const transactions = await Transaction.find({ userId: req.user!.id }).sort({ date: -1 });

    const incomeTxs = transactions.filter((t) => t.type === "income");
    const expenseTxs = transactions.filter((t) => t.type === "expense");

    const totalIncome = incomeTxs.reduce((s, t) => s + t.amount, 0);
    const totalExpenses = expenseTxs.reduce((s, t) => s + t.amount, 0);
    const netBalance = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? (netBalance / totalIncome) * 100 : 0;

    const categoryTotals: Record<string, number> = {};
    expenseTxs.forEach((t) => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });

    const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
    const topCategory = sortedCategories[0] || null;

    let anomalies: Array<{ id: string; category: string; description: string; amount: number; zScore: number }> = [];
    if (expenseTxs.length >= 3) {
      const mean = totalExpenses / expenseTxs.length;
      const variance =
        expenseTxs.reduce((acc, t) => acc + Math.pow(t.amount - mean, 2), 0) / expenseTxs.length;
      const stdDev = Math.sqrt(variance);

      if (stdDev > 0) {
        anomalies = expenseTxs
          .map((t) => ({
            id: String(t._id),
            category: t.category,
            description: t.description || t.category,
            amount: t.amount,
            zScore: Number(((t.amount - mean) / stdDev).toFixed(2)),
          }))
          .filter((item) => item.zScore >= 1.4);
      }
    }

    let healthScore = 50;
    if (transactions.length > 0) {
      const savingsComponent = Math.min(40, Math.max(0, (savingsRate / 30) * 40));
      const diversificationComponent = Math.min(25, Object.keys(categoryTotals).length * 5);
      const anomalyPenalty = Math.min(15, anomalies.length * 5);
      const cashFlowBonus = netBalance > 0 ? 35 : 10;
      healthScore = Math.round(
        Math.min(100, Math.max(15, savingsComponent + diversificationComponent + cashFlowBonus - anomalyPenalty))
      );
    }

    const uniqueDays = Math.max(
      1,
      new Set(expenseTxs.map((t) => new Date(t.date).toISOString().split("T")[0])).size
    );
    const dailyBurnRate = Math.round(totalExpenses / uniqueDays);
    const projected30DaySpend = dailyBurnRate * 30;

    const insights: string[] = [];
    if (transactions.length === 0) {
      insights.push("Log your first income and expense entries to activate Z-score anomaly detection and burn-rate forecasting.");
    } else {
      insights.push(
        `Financial Health Score: ${healthScore}/100 (${healthScore >= 75 ? "Strong" : healthScore >= 50 ? "Balanced" : "Needs Attention"}) based on ${savingsRate.toFixed(1)}% savings retention.`
      );
      if (topCategory && totalExpenses > 0) {
        const share = Math.round((topCategory[1] / totalExpenses) * 100);
        insights.push(
          `Concentration Risk: "${topCategory[0]}" drives ${share}% (₹${topCategory[1].toLocaleString()}) of total outflow.`
        );
      }
      insights.push(
        `Velocity & Forecast: Average active-day spend is ₹${dailyBurnRate.toLocaleString()}/day (₹${projected30DaySpend.toLocaleString()} annualized 30-day run rate).`
      );
      if (anomalies.length > 0) {
        insights.push(
          `Outlier Alert: Detected ${anomalies.length} statistically unusual expense(s) above normal spending variance (e.g., ₹${anomalies[0].amount.toLocaleString()} in ${anomalies[0].category}).`
        );
      }
    }

    res.json({
      success: true,
      metrics: {
        totalIncome,
        totalExpenses,
        netBalance,
        savingsRate: Number(savingsRate.toFixed(1)),
        healthScore,
        dailyBurnRate,
        projected30DaySpend,
      },
      categoryBreakdown: sortedCategories.map(([name, value]) => ({ name, value })),
      anomalies,
      insights,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const askFinancialAssistant = async (req: AuthRequest, res: Response) => {
  try {
    const rawQuestion = String(req.body.question || "").trim();
    const question = rawQuestion.toLowerCase();
    if (!question) {
      return res.status(400).json({ success: false, message: "Question is required" });
    }

    const transactions = await Transaction.find({ userId: req.user!.id }).sort({ date: -1 });
    if (transactions.length === 0) {
      return res.json({
        success: true,
        answer: "You don't have any recorded transactions yet. Add a few income or expense entries first so I can analyze your ledger.",
      });
    }

    const expenses = transactions.filter((t) => t.type === "expense");
    const incomes = transactions.filter((t) => t.type === "income");
    const totalExpense = expenses.reduce((s, t) => s + t.amount, 0);
    const totalIncome = incomes.reduce((s, t) => s + t.amount, 0);
    const net = totalIncome - totalExpense;

    const byCat: Record<string, number> = {};
    expenses.forEach((t) => (byCat[t.category] = (byCat[t.category] || 0) + t.amount));

    const geminiKey = (process.env.GEMINI_API_KEY || "").trim();
    console.log("[AskFinSight] Key present:", Boolean(geminiKey), "Length:", geminiKey.length);

    if (geminiKey) {
      try {
        const ledgerContext = JSON.stringify({
          currency: "INR (₹)",
          totalIncome,
          totalExpense,
          netBalance: net,
          savingsRatePercent: totalIncome > 0 ? Number(((net / totalIncome) * 100).toFixed(1)) : 0,
          expensesByCategory: byCat,
          recentTransactions: transactions.slice(0, 15).map((t) => ({
            type: t.type,
            amount: t.amount,
            category: t.category,
            description: t.description,
            paymentMethod: t.paymentMethod,
            date: new Date(t.date).toISOString().split("T")[0],
          })),
        });

        const llmRes = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": geminiKey,
            },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `You are FinSight AI, a concise, practical personal finance advisor for an Indian user (use ₹ for currency). Answer the user's question in 2-4 crisp sentences using ONLY the verified financial data below. Do not invent transactions.\n\nVerified Financial Ledger:\n${ledgerContext}\n\nUser Question: ${rawQuestion}`,
                    },
                  ],
                },
              ],
            }),
          }
        );

        const rawBody = await llmRes.text();
        if (llmRes.ok) {
          const llmData = JSON.parse(rawBody);
          const text = llmData?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            return res.json({ success: true, source: "gemini", answer: text.trim() });
          }
        } else {
          console.error("[AskFinSight] Gemini HTTP Error:", llmRes.status, rawBody);
        }
      } catch (llmErr) {
        console.error("[AskFinSight] Gemini Fetch Exception:", llmErr);
      }
    }

    for (const method of ["upi", "card", "cash", "bank"]) {
      if (question.includes(method)) {
        const matched = expenses.filter((t) => t.paymentMethod.toLowerCase().includes(method));
        const sum = matched.reduce((s, t) => s + t.amount, 0);
        return res.json({
          success: true,
          source: "quant-engine",
          answer: `You have ${matched.length} expense transaction(s) via ${method.toUpperCase()} totaling ₹${sum.toLocaleString()} (${totalExpense > 0 ? Math.round((sum / totalExpense) * 100) : 0}% of total spending).`,
        });
      }
    }

    const categories = Array.from(new Set(transactions.map((t) => t.category)));
    const matchedCat = categories.find((c) => question.includes(c.toLowerCase().split(" ")[0]));
    if (matchedCat) {
      const catTxs = transactions.filter((t) => t.category === matchedCat);
      const sum = catTxs.reduce((s, t) => s + t.amount, 0);
      return res.json({
        success: true,
        source: "quant-engine",
        answer: `Across ${catTxs.length} transaction(s) in "${matchedCat}", your total volume is ₹${sum.toLocaleString()} with an average transaction size of ₹${Math.round(sum / catTxs.length).toLocaleString()}.`,
      });
    }

    if (question.includes("top") || question.includes("highest") || question.includes("cut") || question.includes("save")) {
      const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
      if (!top) {
        return res.json({ success: true, source: "quant-engine", answer: "No expenses recorded yet—100% of your income is currently retained!" });
      }
      const cut15 = Math.round(top[1] * 0.15);
      return res.json({
        success: true,
        source: "quant-engine",
        answer: `Your highest expense category is "${top[0]}" at ₹${top[1].toLocaleString()}. Reducing "${top[0]}" by 15% would save ₹${cut15.toLocaleString()} immediately.`,
      });
    }

    return res.json({
      success: true,
      source: "quant-engine",
      answer: `Summary across ${transactions.length} entries: Total Income is ₹${totalIncome.toLocaleString()}, Total Expenses are ₹${totalExpense.toLocaleString()}, leaving a Net Surplus of ₹${net.toLocaleString()}.`,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
