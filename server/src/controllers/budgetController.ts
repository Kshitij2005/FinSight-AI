import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware.js";
import Budget from "../models/Budget.js";
import Transaction from "../models/Transaction.js";

export const upsertBudget = async (req: AuthRequest, res: Response) => {
  try {
    const { category, limit } = req.body;
    if (!category || !limit || Number(limit) <= 0) {
      return res.status(400).json({ success: false, message: "Valid category and positive limit required" });
    }

    const budget = await Budget.findOneAndUpdate(
      { userId: req.user!.id, category },
      { limit: Number(limit) },
      { upsert: true, new: true }
    );

    res.json({ success: true, budget });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getBudgetsWithProgress = async (req: AuthRequest, res: Response) => {
  try {
    const [budgets, expenses] = await Promise.all([
      Budget.find({ userId: req.user!.id }),
      Transaction.find({ userId: req.user!.id, type: "expense" }),
    ]);

    const spentByCategory: Record<string, number> = {};
    expenses.forEach((tx) => {
      spentByCategory[tx.category] = (spentByCategory[tx.category] || 0) + tx.amount;
    });

    const items = budgets.map((b) => {
      const spent = spentByCategory[b.category] || 0;
      const percentage = Math.round((spent / b.limit) * 100);
      return {
        _id: b._id,
        category: b.category,
        limit: b.limit,
        spent,
        remaining: b.limit - spent,
        percentage,
        status: percentage >= 100 ? "exceeded" : percentage >= 80 ? "warning" : "on_track",
      };
    });

    res.json({ success: true, budgets: items });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteBudget = async (req: AuthRequest, res: Response) => {
  try {
    await Budget.findOneAndDelete({ _id: req.params.id, userId: req.user!.id });
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
