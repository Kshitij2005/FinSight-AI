import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware.js";
import Transaction from "../models/Transaction.js";
import { transactionSchema } from "../validators/transactionValidator.js";

export const createTransaction = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const data = transactionSchema.parse(req.body);

    const transaction = await Transaction.create({
      ...data,
      userId: req.user!.id,
    });

    res.status(201).json({
      success: true,
      transaction,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getTransactions = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const transactions = await Transaction.find({
      userId: req.user!.id,
    }).sort({ date: -1 });

    res.json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to fetch transactions",
    });
  }
};

export const getTransaction = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user!.id,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    res.json({
      success: true,
      transaction,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Error fetching transaction",
    });
  }
};

export const updateTransaction = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const data = transactionSchema.parse(req.body);

    const transaction = await Transaction.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user!.id,
      },
      data,
      { new: true }
    );

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    res.json({
      success: true,
      transaction,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteTransaction = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user!.id,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    res.json({
      success: true,
      message: "Transaction deleted successfully",
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Error deleting transaction",
    });
  }
};